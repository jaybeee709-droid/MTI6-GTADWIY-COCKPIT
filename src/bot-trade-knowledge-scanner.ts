/* Bot trade-knowledge scanner — multi-asset simultaneous PREPARE logic.
 *
 * What this is: one pure scan tick that evaluates many assets at the same
 * instant (the caller ticks it once per second; see SCAN_INTERVAL_MS /
 * isScanDue) and, per asset, walks OBSERVE -> PREPARE -> PREPARED_GATED.
 * The only output a passing asset can produce is a PREPARED PROPOSAL.
 *
 * What this is NOT: it never places, signs, or submits a trade. There is
 * no order path in this file. Execution is DISABLED by owner gate and
 * canExecuteTransaction() always returns false. A prepared proposal is
 * knowledge for the owner, not an instruction to any venue.
 *
 * Truth rules:
 *  - Pure functions over INJECTED measured inputs only. No network, no
 *    clock reads, no fabricated prices — this module never sees a price,
 *    only caller-measured basis-point figures with provenance.
 *  - Edge filter: expectedMoveBps must STRICTLY exceed
 *    fees + spread + slippage + buffer, else SKIP_EDGE. Equality skips:
 *    breaking even after costs is not an edge.
 *  - Any unknown / unmeasured / invalid cost (or expected move, or daily
 *    loss) is REJECT_UNMEASURED. UNKNOWN is never treated as 0 — a null
 *    fee is not a free trade. Net edge is null (not 0) when unmeasured.
 *  - Stale or unprovenanced inputs are rejected, never silently used.
 *  - Risk caps (per-asset, total, daily loss) are explicit records the
 *    caller injects; a proposal that would breach any cap is skipped.
 *  - After a prepare, the asset enters COOLDOWN; it cannot re-prepare
 *    until the cooldown expires, however good the next tick looks.
 *  - guaranteedProfit is false on every proposal. An expected move is an
 *    estimate, not a promise; this module claims no profit, ever.
 */

export const SCANNER_EXECUTION = 'DISABLED' as const;
/** Caller ticks the scanner at this cadence; the tick itself is pure. */
export const SCAN_INTERVAL_MS = 1000 as const;

/** Owner gate: execution is disabled by design. Always false. */
export function canExecuteTransaction(): false {
  return false;
}

/** True when at least one scan interval has elapsed since the last tick.
 *  A first tick (null) is always due. Backwards clocks are not due. */
export function isScanDue(lastScanAtMs: number | null, nowMs: number): boolean {
  if (lastScanAtMs === null) return true;
  if (!Number.isFinite(lastScanAtMs) || !Number.isFinite(nowMs)) return false;
  return nowMs - lastScanAtMs >= SCAN_INTERVAL_MS;
}

/* ---- Injected measured inputs -------------------------------------- */

/** One asset's measured figures for one tick. Every bps field is
 *  `number | null`: null means UNMEASURED and forces REJECT_UNMEASURED.
 *  There is deliberately no price field — nothing here is fabricated. */
export interface AssetScanInput {
  assetId: string;
  /** Caller-measured expected move, basis points. Null = unmeasured. */
  expectedMoveBps: number | null;
  feesBps: number | null;
  spreadBps: number | null;
  slippageBps: number | null;
  /** Proposed notional if prepared, USD. Injected, never derived here. */
  proposedNotionalUsd: number | null;
  /** When the figures were measured (epoch ms). Required, dated. */
  observedAtMs: number | null;
  /** Where the figures came from, e.g. a named measured feed. Required. */
  source: string | null;
}

/** Risk caps as an explicit caller-owned record. All values USD. */
export interface RiskCaps {
  perAssetCapUsd: number;
  totalCapUsd: number;
  dailyLossCapUsd: number;
}

export interface ScannerConfig {
  caps: RiskCaps;
  /** Extra safety margin added to costs in the edge filter, bps. */
  bufferBps: number;
  /** How long an asset rests after a prepare before it may re-prepare. */
  cooldownMs: number;
  /** Inputs older than this at tick time are stale and rejected. */
  maxInputAgeMs: number;
}

/** Caller-maintained exposure/loss ledger snapshot for this tick.
 *  dailyRealizedLossUsd null = UNMEASURED: nothing may prepare, because
 *  "we don't know today's loss" is not "today's loss is zero". */
export interface RiskLedger {
  /** Already-prepared exposure per assetId, USD. Missing key = 0 used. */
  preparedExposureByAssetUsd: Record<string, number>;
  dailyRealizedLossUsd: number | null;
}

/** One cap rendered as a record: limit, usage, headroom, breach flag. */
export interface RiskCapRecord {
  scope: 'PER_ASSET' | 'TOTAL' | 'DAILY_LOSS';
  assetId: string | null;
  capUsd: number;
  usedUsd: number;
  remainingUsd: number;
  breached: boolean;
}

/* ---- Per-asset state machine --------------------------------------- */

/** OBSERVE: watching. PREPARE: transient, inside the tick that passes.
 *  PREPARED_GATED: proposal emitted, execution gated off. COOLDOWN:
 *  resting after a prepare. SKIP/REJECT are outcomes, not phases — the
 *  asset stays in OBSERVE (or COOLDOWN) and is rescanned next tick. */
export type ScannerPhase = 'OBSERVE' | 'PREPARE' | 'PREPARED_GATED' | 'COOLDOWN';

export interface AssetScannerState {
  assetId: string;
  phase: 'OBSERVE' | 'COOLDOWN';
  cooldownUntilMs: number | null;
  lastScanAtMs: number | null;
  lastOutcome: ScanOutcome | null;
  prepareCount: number;
}

export const initialAssetState = (assetId: string): AssetScannerState => ({
  assetId, phase: 'OBSERVE', cooldownUntilMs: null,
  lastScanAtMs: null, lastOutcome: null, prepareCount: 0,
});

export type ScanOutcome =
  | 'PREPARED_PROPOSAL_ONLY'
  | 'SKIP_EDGE'
  | 'SKIP_COOLDOWN'
  | 'SKIP_RISK_CAP'
  | 'REJECT_UNMEASURED'
  | 'REJECT_STALE'
  | 'REJECT_DUPLICATE_ASSET'
  | 'REJECT_INVALID_CONFIG';

/** The only thing a passing asset produces. Never an order. */
export interface PreparedProposal {
  assetId: string;
  status: 'PREPARED_PROPOSAL_ONLY';
  phase: 'PREPARED_GATED';
  proposedNotionalUsd: number;
  expectedMoveBps: number;
  totalCostBps: number;
  netEdgeBps: number;
  preparedAtMs: number;
  source: string;
  execution: typeof SCANNER_EXECUTION;
  canExecuteTransaction: false;
  guaranteedProfit: false;
  /** Always false: nothing was placed, signed, or submitted. */
  placed: false;
  label: string;
}

export interface AssetScanResult {
  assetId: string;
  outcome: ScanOutcome;
  /** Phase path walked this tick, e.g. OBSERVE->PREPARE->PREPARED_GATED->COOLDOWN. */
  transitions: ScannerPhase[];
  /** Null when unmeasured — UNKNOWN is not 0. */
  netEdgeBps: number | null;
  totalCostBps: number | null;
  proposal: PreparedProposal | null;
  reasons: string[];
  nextState: AssetScannerState;
}

export interface ScanTickResult {
  scannedAtMs: number;
  /** How many assets were evaluated in this one simultaneous tick. */
  assetsScanned: number;
  results: AssetScanResult[];
  proposals: PreparedProposal[];
  capRecords: RiskCapRecord[];
  execution: typeof SCANNER_EXECUTION;
  canExecuteTransaction: false;
  guaranteedProfit: false;
  label: string;
}

/* ---- Validation helpers -------------------------------------------- */

const isMeasured = (v: number | null | undefined): v is number =>
  typeof v === 'number' && Number.isFinite(v);

export function validateScannerConfig(config: ScannerConfig): string[] {
  const reasons: string[] = [];
  const { caps } = config;
  for (const [name, v] of [
    ['perAssetCapUsd', caps?.perAssetCapUsd],
    ['totalCapUsd', caps?.totalCapUsd],
    ['dailyLossCapUsd', caps?.dailyLossCapUsd],
  ] as const) {
    if (!isMeasured(v) || v < 0) reasons.push(`${name} must be a finite number >= 0`);
  }
  if (!isMeasured(config.bufferBps) || config.bufferBps < 0) {
    reasons.push('bufferBps must be a finite number >= 0');
  }
  if (!isMeasured(config.cooldownMs) || config.cooldownMs < 0) {
    reasons.push('cooldownMs must be a finite number >= 0');
  }
  if (!isMeasured(config.maxInputAgeMs) || config.maxInputAgeMs < 0) {
    reasons.push('maxInputAgeMs must be a finite number >= 0');
  }
  return reasons;
}

/** Named reasons an input is unmeasured/invalid; empty = fully measured.
 *  Negative costs are invalid measurements, not negative fees. */
function unmeasuredReasons(input: AssetScanInput): string[] {
  const reasons: string[] = [];
  if (!input.assetId?.trim()) reasons.push('missing assetId');
  const bps: [string, number | null][] = [
    ['expectedMoveBps', input.expectedMoveBps],
    ['feesBps', input.feesBps],
    ['spreadBps', input.spreadBps],
    ['slippageBps', input.slippageBps],
  ];
  for (const [name, v] of bps) {
    if (!isMeasured(v)) reasons.push(`${name} UNMEASURED`);
    else if (name !== 'expectedMoveBps' && v < 0) reasons.push(`${name} negative — invalid measurement`);
  }
  if (!isMeasured(input.proposedNotionalUsd)) reasons.push('proposedNotionalUsd UNMEASURED');
  else if (input.proposedNotionalUsd <= 0) reasons.push('proposedNotionalUsd must be > 0');
  if (!isMeasured(input.observedAtMs)) reasons.push('observedAtMs UNMEASURED — dated input required');
  if (!input.source?.trim()) reasons.push('source UNMEASURED — provenance required');
  return reasons;
}

/* ---- The simultaneous tick ----------------------------------------- */

/**
 * Evaluate every asset at the same instant `nowMs` (one per-second tick).
 * Deterministic and pure: same inputs, same outputs; prior states and
 * the ledger are read, never mutated — `nextState` per asset is the
 * caller's to persist for the next tick.
 *
 * Total-cap allocation across simultaneous passes is by descending net
 * edge (ties: assetId ascending), so the strongest measured edge gets
 * the shared headroom first and the result never depends on input order.
 * Results are returned in input order regardless.
 */
export function scanAssets(
  inputs: AssetScanInput[],
  config: ScannerConfig,
  ledger: RiskLedger,
  priorStates: Record<string, AssetScannerState>,
  nowMs: number,
): ScanTickResult {
  const configReasons = validateScannerConfig(config);
  const seen = new Set<string>();

  interface Draft {
    input: AssetScanInput;
    prior: AssetScannerState;
    outcome: ScanOutcome | null;
    reasons: string[];
    netEdgeBps: number | null;
    totalCostBps: number | null;
    transitions: ScannerPhase[];
  }
  const drafts: Draft[] = inputs.map((input) => {
    const prior = priorStates[input.assetId] ?? initialAssetState(input.assetId);
    const d: Draft = {
      input, prior, outcome: null, reasons: [],
      netEdgeBps: null, totalCostBps: null, transitions: [],
    };
    if (configReasons.length) {
      d.outcome = 'REJECT_INVALID_CONFIG'; d.reasons = [...configReasons]; return d;
    }
    if (seen.has(input.assetId)) {
      d.outcome = 'REJECT_DUPLICATE_ASSET';
      d.reasons = [`duplicate assetId "${input.assetId}" in one tick — counted once, never double-prepared`];
      return d;
    }
    seen.add(input.assetId);

    // Cooldown gate first: a resting asset is not re-evaluated for edge.
    if (prior.phase === 'COOLDOWN' && prior.cooldownUntilMs !== null && nowMs < prior.cooldownUntilMs) {
      d.outcome = 'SKIP_COOLDOWN';
      d.transitions = ['COOLDOWN'];
      d.reasons = [`in cooldown until ${prior.cooldownUntilMs} (now ${nowMs}) after previous prepare`];
      return d;
    }
    d.transitions = ['OBSERVE'];

    const unmeasured = unmeasuredReasons(input);
    if (!isMeasured(ledger.dailyRealizedLossUsd)) {
      unmeasured.push('dailyRealizedLossUsd UNMEASURED — unknown loss is not zero loss');
    } else if (ledger.dailyRealizedLossUsd < 0) {
      unmeasured.push('dailyRealizedLossUsd negative — invalid measurement');
    }
    if (unmeasured.length) {
      d.outcome = 'REJECT_UNMEASURED'; d.reasons = unmeasured; return d;
    }
    // Fully measured from here; narrow for the compiler.
    const observedAtMs = input.observedAtMs as number;
    if (observedAtMs > nowMs || nowMs - observedAtMs > config.maxInputAgeMs) {
      d.outcome = 'REJECT_STALE';
      d.reasons = [observedAtMs > nowMs
        ? `observedAtMs ${observedAtMs} is in the future (now ${nowMs})`
        : `input age ${nowMs - observedAtMs}ms exceeds maxInputAgeMs ${config.maxInputAgeMs} — stale measurement`];
      return d;
    }

    const totalCostBps = (input.feesBps as number) + (input.spreadBps as number)
      + (input.slippageBps as number) + config.bufferBps;
    d.totalCostBps = totalCostBps;
    d.netEdgeBps = (input.expectedMoveBps as number) - totalCostBps;
    if ((input.expectedMoveBps as number) <= totalCostBps) {
      d.outcome = 'SKIP_EDGE';
      d.reasons = [`expected move ${input.expectedMoveBps}bps does not exceed fees+spread+slippage+buffer ${totalCostBps}bps — no edge after costs`];
      return d;
    }
    return d; // candidate: risk caps decide below
  });

  /* Risk caps. Existing exposure counts first; candidates then allocate
   * shared total headroom strongest-edge-first. */
  const { caps } = config;
  const existingTotal = Object.values(ledger.preparedExposureByAssetUsd ?? {})
    .filter(isMeasured).reduce((a, b) => a + b, 0);
  let allocatedTotal = existingTotal;
  const allocatedByAsset: Record<string, number> = {};
  const dailyLoss = isMeasured(ledger.dailyRealizedLossUsd) ? ledger.dailyRealizedLossUsd : null;

  const candidates = drafts
    .filter((d) => d.outcome === null)
    .sort((a, b) => ((b.netEdgeBps as number) - (a.netEdgeBps as number))
      || a.input.assetId.localeCompare(b.input.assetId));

  for (const d of candidates) {
    const notional = d.input.proposedNotionalUsd as number;
    const assetUsed = (ledger.preparedExposureByAssetUsd?.[d.input.assetId] ?? 0)
      + (allocatedByAsset[d.input.assetId] ?? 0);
    const breaches: string[] = [];
    if (dailyLoss !== null && dailyLoss >= caps.dailyLossCapUsd) {
      breaches.push(`daily loss ${dailyLoss} USD has reached dailyLossCap ${caps.dailyLossCapUsd} USD`);
    }
    if (assetUsed + notional > caps.perAssetCapUsd) {
      breaches.push(`per-asset cap: ${assetUsed} + ${notional} USD exceeds perAssetCap ${caps.perAssetCapUsd} USD`);
    }
    if (allocatedTotal + notional > caps.totalCapUsd) {
      breaches.push(`total cap: ${allocatedTotal} + ${notional} USD exceeds totalCap ${caps.totalCapUsd} USD`);
    }
    if (breaches.length) {
      d.outcome = 'SKIP_RISK_CAP'; d.reasons = breaches; continue;
    }
    d.outcome = 'PREPARED_PROPOSAL_ONLY';
    d.transitions = ['OBSERVE', 'PREPARE', 'PREPARED_GATED', 'COOLDOWN'];
    d.reasons = [`net edge ${d.netEdgeBps}bps after all costs+buffer; proposal prepared, execution DISABLED (owner gate)`];
    allocatedTotal += notional;
    allocatedByAsset[d.input.assetId] = (allocatedByAsset[d.input.assetId] ?? 0) + notional;
  }

  const results: AssetScanResult[] = drafts.map((d) => {
    const outcome = d.outcome as ScanOutcome;
    const prepared = outcome === 'PREPARED_PROPOSAL_ONLY';
    const proposal: PreparedProposal | null = prepared ? {
      assetId: d.input.assetId,
      status: 'PREPARED_PROPOSAL_ONLY',
      phase: 'PREPARED_GATED',
      proposedNotionalUsd: d.input.proposedNotionalUsd as number,
      expectedMoveBps: d.input.expectedMoveBps as number,
      totalCostBps: d.totalCostBps as number,
      netEdgeBps: d.netEdgeBps as number,
      preparedAtMs: nowMs,
      source: d.input.source as string,
      execution: SCANNER_EXECUTION,
      canExecuteTransaction: false,
      guaranteedProfit: false,
      placed: false,
      label: `PREPARED PROPOSAL ONLY for ${d.input.assetId} — not placed, execution DISABLED, profit not guaranteed`,
    } : null;
    const nextState: AssetScannerState = {
      assetId: d.input.assetId,
      phase: prepared ? 'COOLDOWN'
        : (outcome === 'SKIP_COOLDOWN' ? 'COOLDOWN' : 'OBSERVE'),
      cooldownUntilMs: prepared ? nowMs + config.cooldownMs
        : (outcome === 'SKIP_COOLDOWN' ? d.prior.cooldownUntilMs : null),
      lastScanAtMs: nowMs,
      lastOutcome: outcome,
      prepareCount: d.prior.prepareCount + (prepared ? 1 : 0),
    };
    return {
      assetId: d.input.assetId, outcome, transitions: d.transitions,
      netEdgeBps: d.netEdgeBps, totalCostBps: d.totalCostBps,
      proposal, reasons: d.reasons, nextState,
    };
  });

  const proposals = results.flatMap((r) => (r.proposal ? [r.proposal] : []));
  const capRecords: RiskCapRecord[] = configReasons.length ? [] : [
    ...results.filter((r) => r.proposal).map((r): RiskCapRecord => {
      const used = (ledger.preparedExposureByAssetUsd?.[r.assetId] ?? 0)
        + (allocatedByAsset[r.assetId] ?? 0);
      return { scope: 'PER_ASSET', assetId: r.assetId, capUsd: caps.perAssetCapUsd,
        usedUsd: used, remainingUsd: caps.perAssetCapUsd - used,
        breached: used > caps.perAssetCapUsd };
    }),
    { scope: 'TOTAL', assetId: null, capUsd: caps.totalCapUsd,
      usedUsd: allocatedTotal, remainingUsd: caps.totalCapUsd - allocatedTotal,
      breached: allocatedTotal > caps.totalCapUsd },
    { scope: 'DAILY_LOSS', assetId: null, capUsd: caps.dailyLossCapUsd,
      usedUsd: dailyLoss ?? Number.NaN,
      remainingUsd: dailyLoss === null ? Number.NaN : caps.dailyLossCapUsd - dailyLoss,
      breached: dailyLoss !== null && dailyLoss >= caps.dailyLossCapUsd },
  ];

  return {
    scannedAtMs: nowMs,
    assetsScanned: inputs.length,
    results,
    proposals,
    capRecords,
    execution: SCANNER_EXECUTION,
    canExecuteTransaction: false,
    guaranteedProfit: false,
    label: `scanned ${inputs.length} asset(s) simultaneously at ${nowMs}; `
      + `${proposals.length} prepared proposal(s) only — nothing placed, `
      + 'execution DISABLED, profit not guaranteed',
  };
}

/** Gate summary: the whole module in one honest record. */
export function scannerGate() {
  return {
    execution: SCANNER_EXECUTION,
    canExecuteTransaction: canExecuteTransaction(),
    guaranteedProfit: false as const,
    placesTrades: false as const,
    output: 'PREPARED_PROPOSAL_ONLY' as const,
    scanIntervalMs: SCAN_INTERVAL_MS,
    unmeasuredCostsTreatedAsZero: false as const,
  };
}
