/* DEX + Intelligence depth-12 packet (Wave35, 2026-12-16,
 * base 5373c23). One evidence object tying together, without
 * changing any of them:
 *  - the depth-10 packet whole (which carries depth-8: DEX58
 *    partition re-derived 53+2+3+0=58 or drift flagged, parked
 *    seats FLAGGED ONLY with flipsApplied 0 and rulings owed,
 *    quote/liquidity evidence, enumerated canExecute proofs),
 *  - depth-12 lane-persistence and dispersion-direction
 *    arithmetic over the depth-10 quote evidence, and a
 *    depth-12 liquidity source partition, measured only from
 *    caller-supplied inputs (absent input reads
 *    NO_LADDER_SUPPLIED / NO_INPUT_SUPPLIED, never zero).
 * PARALLEL-WAVE ASSUMPTION: Wave28 runs in parallel and is
 * assumed to take DEX depth-11, so Wave35 takes the
 * subsequent depth, 12, wrapping depth-10 (the deepest in
 * base) and recording depth-11 as not-in-base; at integration
 * the depth-11 packet must be carried whole the same way —
 * never silently skipped or double-counted.
 * Flips are Daniel's alone: this packet flags, never flips.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no numeric
 * returns, no lane/pool recommendation. Pure: fetches
 * nothing, connects nothing, spawns no worker. */
import {
  dexIntelDepth10Packet, type DexIntelDepth10Input,
  type DexIntelDepth10Packet,
} from './dex-intel-depth10';

export type DexIntelDepth12Input = DexIntelDepth10Input;

export interface DexQuoteDepth12 {
  sizesTotal: number;
  /** Lanes measured at every supplied size, named. */
  lanesMeasuredAtEverySize: string[];
  /** Lanes measured at no supplied size, named. */
  lanesMeasuredAtNoSize: string[];
  /** Lanes measured at some but not every size, named. */
  lanesPartiallyMeasured: string[];
  /** Measured cells / total cells; null when no cells. */
  cellCoverageRatio: number | null;
  dispersionDirection:
    'WIDENING' | 'NARROWING' | 'FLAT' | 'UNMEASURABLE';
}

export interface DexLiquidityDepth12 {
  sourcesTotal: number;
  measuredSources: number;
  concentratedSources: string[];
  suppliedUnmeasuredSources: string[];
  notSuppliedSources: string[];
  /** Named partition sums to sourcesTotal or drift is flagged. */
  partitionExact: boolean;
}

export interface DexIntelDepth12Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  depth11State:
    'NOT_IN_BASE_5373C23_ASSUMED_WAVE28_PARALLEL_RECHECK_AT_INTEGRATION';
  depth10: DexIntelDepth10Packet;
  quote12: DexQuoteDepth12 | null;
  quoteEvidenceState: 'MEASURED_FROM_SUPPLIED_LADDER' | 'NO_LADDER_SUPPLIED';
  liquidity12: DexLiquidityDepth12 | null;
  liquidityRiskState: 'MEASURED_FROM_SUPPLIED_INPUT' | 'NO_INPUT_SUPPLIED';
  parkedFlipsFlagged: {
    flipsApplied: 0;
    flagged: number;
    rulingOwed: string[];
  };
  canExecuteProofs: {
    surface: string;
    execution: string;
    canExecute: false;
  }[];
  violations: string[];
  note: string;
}

function quoteDepth12(depth10: DexIntelDepth10Packet): DexQuoteDepth12 | null {
  const q10 = depth10.quote10;
  const q8 = depth10.depth8.quoteEvidence8;
  if (!q10 || !q8) return null;
  const sizesTotal = q8.sizes.length;
  const every: string[] = [];
  const none: string[] = [];
  const partial: string[] = [];
  for (const l of q8.lanes) {
    const measured = l.above + l.below + l.atMedian;
    if (sizesTotal > 0 && measured === sizesTotal) every.push(l.lane);
    else if (measured === 0) none.push(l.lane);
    else partial.push(l.lane);
  }
  const delta = q10.dispersionTrend.deltaIqrBps;
  return {
    sizesTotal,
    lanesMeasuredAtEverySize: every,
    lanesMeasuredAtNoSize: none,
    lanesPartiallyMeasured: partial,
    cellCoverageRatio: q10.cellsTotal > 0
      ? q10.cellsMeasured / q10.cellsTotal : null,
    dispersionDirection: delta === null ? 'UNMEASURABLE'
      : delta > 0 ? 'WIDENING' : delta < 0 ? 'NARROWING' : 'FLAT',
  };
}

function liquidityDepth12(
  depth10: DexIntelDepth10Packet,
): DexLiquidityDepth12 | null {
  const l10 = depth10.liquidity10;
  const l8 = depth10.depth8.liquidityRisk8;
  if (!l10 || !l8) return null;
  const sourcesTotal = l8.sources.length;
  const named = l10.suppliedUnmeasuredSources.length
    + l10.notSuppliedSources.length + l10.sourcesMeasured;
  return {
    sourcesTotal,
    measuredSources: l10.sourcesMeasured,
    concentratedSources: l10.concentratedSources,
    suppliedUnmeasuredSources: l10.suppliedUnmeasuredSources,
    notSuppliedSources: l10.notSuppliedSources,
    partitionExact: named === sourcesTotal,
  };
}

export function dexIntelDepth12Packet(
  input: DexIntelDepth12Input = {},
): DexIntelDepth12Packet {
  const depth10 = dexIntelDepth10Packet(input);
  const quote12 = quoteDepth12(depth10);
  const liquidity12 = liquidityDepth12(depth10);
  const parked = depth10.parkedFlipsFlagged;

  const violations: string[] = [
    ...depth10.violations.map((v) => `depth10:${v}`),
  ];
  if (parked.flipsApplied !== 0) violations.push('parked-flips-applied');
  if (quote12) {
    const lanes = quote12.lanesMeasuredAtEverySize.length
      + quote12.lanesMeasuredAtNoSize.length
      + quote12.lanesPartiallyMeasured.length;
    if (depth10.quote10
      && lanes !== depth10.quote10.signFlipsByLane.length) {
      violations.push('quote12-lane-partition');
    }
    if (quote12.cellCoverageRatio !== null
      && (quote12.cellCoverageRatio < 0 || quote12.cellCoverageRatio > 1)) {
      violations.push('quote12-coverage-range');
    }
    if (quote12.dispersionDirection !== 'UNMEASURABLE'
      && depth10.quote10?.dispersionTrend.deltaIqrBps === null) {
      violations.push('quote12-direction-invented');
    }
  }
  if (liquidity12 && !liquidity12.partitionExact) {
    violations.push('liquidity12-partition');
  }

  const proof = (
    surfaceName: string, execution: string, canExecute: boolean,
  ) => {
    if (execution !== 'DISABLED' || canExecute !== false) {
      violations.push(`can-execute-proof-failed:${surfaceName}`);
    }
    return { surface: surfaceName, execution, canExecute: false as const };
  };
  const canExecuteProofs = [
    ...depth10.canExecuteProofs,
    proof('dex-intel-depth10-packet', depth10.execution, depth10.canExecute),
  ];

  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth11State:
      'NOT_IN_BASE_5373C23_ASSUMED_WAVE28_PARALLEL_RECHECK_AT_INTEGRATION',
    depth10,
    quote12,
    quoteEvidenceState: input.ladder
      ? 'MEASURED_FROM_SUPPLIED_LADDER' : 'NO_LADDER_SUPPLIED',
    liquidity12,
    liquidityRiskState: input.liquidityRisk
      ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'NO_INPUT_SUPPLIED',
    parkedFlipsFlagged: {
      flipsApplied: 0,
      flagged: parked.flagged,
      rulingOwed: [...parked.rulingOwed],
    },
    canExecuteProofs,
    violations,
    note: 'Depth-12 evidence packet only: depth-10 packet carried whole (DEX58 partition re-derived 53+2+3+0=58 preserved or drift flagged, parked seats flagged with rulings owed and zero flips applied), depth-12 lane persistence, cell coverage and dispersion-direction arithmetic and liquidity source partition measured only from supplied inputs, depth-11 recorded as not in base 5373c23 under the assumed Wave28 parallel pick for integration re-check, and every touched execution surface enumerated with canExecute false. No execution, no numeric returns, no recommendation.',
  };
}

/** Self-check: recompute and compare; tampering is caught. */
export function dexIntelDepth12Violations(
  input: DexIntelDepth12Input = {},
  packet: DexIntelDepth12Packet = dexIntelDepth12Packet(input),
): string[] {
  const bad: string[] = [...packet.violations];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false
    || !packet.observationOnly || packet.signing !== 'DISABLED'
    || packet.broadcast !== 'DISABLED' || packet.workers !== 0) {
    bad.push('depth12-execution-surface');
  }
  if (packet.parkedFlipsFlagged.flipsApplied !== 0) {
    bad.push('depth12-flips-applied');
  }
  const fresh = dexIntelDepth12Packet(input);
  const eq = (a: unknown, b: unknown) =>
    JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.quote12, fresh.quote12)) bad.push('depth12-quote-drift');
  if (!eq(packet.liquidity12, fresh.liquidity12)) {
    bad.push('depth12-liquidity-drift');
  }
  if (!eq(packet.parkedFlipsFlagged, fresh.parkedFlipsFlagged)) {
    bad.push('depth12-parked-flag-drift');
  }
  if (packet.canExecuteProofs.some(
    (p) => p.execution !== 'DISABLED' || p.canExecute !== false)) {
    bad.push('depth12-proof-surface');
  }
  const text = JSON.stringify({
    quote12: packet.quote12, liquidity12: packet.liquidity12,
    note: packet.note,
  });
  if (/guaranteed|win ?rate|expected return|recommended|best pool|best lane|apy|"SAFE"/i
    .test(text)) bad.push('depth12-claim-text');
  return bad;
}
