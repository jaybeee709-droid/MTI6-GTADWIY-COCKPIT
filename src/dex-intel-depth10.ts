/* DEX + Intelligence depth-10 packet (Wave18 DEX-INTEL
 * DEPTH10, 2026-12-16). One evidence object tying together,
 * without changing any of them:
 *  - the depth-8 packet whole (DEX58 partition re-derived
 *    53+2+3+0=58 or drift flagged, parked seats FLAGGED ONLY
 *    with flipsApplied 0 and rulings owed, depth-5..8 quote
 *    and liquidity evidence, intel censuses, enumerated
 *    canExecute proofs),
 *  - depth-10 coverage/sign-flip/dispersion-trend arithmetic
 *    over the depth-8 quote evidence, and depth-10 liquidity
 *    concentration flags over the depth-8 liquidity census,
 *    measured only from caller-supplied inputs (absent input
 *    reads NO_LADDER_SUPPLIED / NO_INPUT_SUPPLIED, never zero).
 * Depth-9 is a parallel wave not in base a237276: this packet
 * wraps depth-8 and records that state explicitly; at
 * integration the depth-9 packet must be carried whole the
 * same way — never silently skipped or double-counted.
 * Flips are Daniel's alone: this packet flags, never flips.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no numeric
 * returns, no lane/pool recommendation. Pure: fetches
 * nothing, connects nothing, spawns no worker. */
import {
  dexIntelDepth8Packet, type DexIntelDepth8Input,
  type DexIntelDepth8Packet,
} from './dex-intel-depth8';

export type DexIntelDepth10Input = DexIntelDepth8Input;

export interface DexQuoteDepth10 {
  /** Lane-cells across all sizes: measured + NO_DATA = total. */
  cellsTotal: number;
  cellsMeasured: number;
  cellsNoData: number;
  /** Lanes with zero measured sizes — named, never dropped. */
  lanesNeverMeasured: string[];
  /** Per lane: adjacent non-flat sign changes (ABOVE<->BELOW);
   *  AT_MEDIAN/NO_DATA break adjacency and are not flips. */
  signFlipsByLane: { lane: string; flips: number; measuredSigns: number }[];
  totalSignFlips: number;
  /** IQR bps at first/last measurable size and their delta;
   *  null when fewer than two measurable sizes — never 0. */
  dispersionTrend: {
    measurableSizes: number[];
    firstIqrBps: number | null;
    lastIqrBps: number | null;
    deltaIqrBps: number | null;
    state: 'MEASURED' | 'UNMEASURABLE_LT2_MEASURABLE_SIZES';
  };
}

export interface DexLiquidityDepth10 {
  sourcesSupplied: number;
  sourcesMeasured: number;
  /** Sources whose top record exceeds half the measured sum:
   *  concentration flags to re-check, not a quality verdict. */
  concentratedSources: string[];
  /** Sources supplied but with no measured records, named. */
  suppliedUnmeasuredSources: string[];
  notSuppliedSources: string[];
}

export interface DexIntelDepth10Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  depth9State: 'NOT_IN_BASE_A237276_RECHECK_AT_INTEGRATION';
  depth8: DexIntelDepth8Packet;
  quote10: DexQuoteDepth10 | null;
  quoteEvidenceState: 'MEASURED_FROM_SUPPLIED_LADDER' | 'NO_LADDER_SUPPLIED';
  liquidity10: DexLiquidityDepth10 | null;
  liquidityRiskState: 'MEASURED_FROM_SUPPLIED_INPUT' | 'NO_INPUT_SUPPLIED';
  /** Parked seats re-flagged from depth-8: flag only. */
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

function quoteDepth10(depth8: DexIntelDepth8Packet): DexQuoteDepth10 | null {
  const q = depth8.quoteEvidence8;
  if (!q) return null;
  const cellsMeasured = q.sizes.reduce((n, s) => n + s.measuredLanes, 0);
  const cellsNoData = q.sizes.reduce((n, s) => n + s.noDataLanes, 0);
  const signFlipsByLane = q.lanes.map((l) => {
    let flips = 0;
    let prev: string | null = null;
    for (const s of l.signs) {
      if (s.sign === 'ABOVE_MEDIAN' || s.sign === 'BELOW_MEDIAN') {
        if (prev !== null && prev !== s.sign) flips += 1;
        prev = s.sign;
      } else {
        prev = null;
      }
    }
    return { lane: l.lane, flips, measuredSigns: l.above + l.below };
  });
  const measurable = q.sizes.filter(
    (s) => s.dispersion.state === 'MEASURABLE' && s.dispersion.iqrBpsOfMedian !== null);
  const first = measurable[0]?.dispersion.iqrBpsOfMedian ?? null;
  const last = measurable[measurable.length - 1]?.dispersion.iqrBpsOfMedian ?? null;
  return {
    cellsTotal: cellsMeasured + cellsNoData,
    cellsMeasured,
    cellsNoData,
    lanesNeverMeasured: q.lanes
      .filter((l) => l.above + l.below + l.atMedian === 0).map((l) => l.lane),
    signFlipsByLane,
    totalSignFlips: signFlipsByLane.reduce((n, l) => n + l.flips, 0),
    dispersionTrend: {
      measurableSizes: measurable.map((s) => s.sizeUsd),
      firstIqrBps: measurable.length >= 2 ? first : null,
      lastIqrBps: measurable.length >= 2 ? last : null,
      deltaIqrBps: measurable.length >= 2 && first !== null && last !== null
        ? last - first : null,
      state: measurable.length >= 2
        ? 'MEASURED' : 'UNMEASURABLE_LT2_MEASURABLE_SIZES',
    },
  };
}

function liquidityDepth10(
  depth8: DexIntelDepth8Packet,
): DexLiquidityDepth10 | null {
  const l = depth8.liquidityRisk8;
  if (!l) return null;
  return {
    sourcesSupplied: l.sourcesSupplied,
    sourcesMeasured: l.sourcesMeasured,
    concentratedSources: l.sources
      .filter((s) => s.topOneShareOfMeasured !== null && s.topOneShareOfMeasured > 0.5)
      .map((s) => s.source),
    suppliedUnmeasuredSources: l.sources
      .filter((s) => s.state === 'NO_MEASURED_RECORDS').map((s) => s.source),
    notSuppliedSources: l.sources
      .filter((s) => s.state === 'NOT_SUPPLIED').map((s) => s.source),
  };
}

export function dexIntelDepth10Packet(
  input: DexIntelDepth10Input = {},
): DexIntelDepth10Packet {
  const depth8 = dexIntelDepth8Packet(input);
  const quote10 = quoteDepth10(depth8);
  const liquidity10 = liquidityDepth10(depth8);
  const parked = depth8.depth7.parkedFlips;

  const violations: string[] = [
    ...depth8.violations.map((v) => `depth8:${v}`),
  ];
  if (parked.flipsApplied !== 0) violations.push('parked-flips-applied');
  if (!depth8.depth7.dex58.derivationPreserved)
    violations.push('dex58-derivation-drift-from-53+2+3+0');
  if (quote10) {
    if (quote10.cellsMeasured + quote10.cellsNoData !== quote10.cellsTotal)
      violations.push('quote10-cell-partition');
    if (quote10.totalSignFlips
      !== quote10.signFlipsByLane.reduce((n, l) => n + l.flips, 0))
      violations.push('quote10-flip-sum');
    for (const l of quote10.signFlipsByLane) {
      if (l.flips > Math.max(0, l.measuredSigns - 1))
        violations.push(`quote10-flips-exceed-measured:${l.lane}`);
    }
    const t = quote10.dispersionTrend;
    if (t.state === 'UNMEASURABLE_LT2_MEASURABLE_SIZES'
      && (t.firstIqrBps !== null || t.lastIqrBps !== null || t.deltaIqrBps !== null))
      violations.push('quote10-trend-invented');
    if (t.state === 'MEASURED' && t.deltaIqrBps !== null
      && t.firstIqrBps !== null && t.lastIqrBps !== null
      && Math.abs(t.deltaIqrBps - (t.lastIqrBps - t.firstIqrBps)) > 1e-9)
      violations.push('quote10-trend-arithmetic');
  }
  if (liquidity10) {
    const named = liquidity10.concentratedSources.length
      + liquidity10.suppliedUnmeasuredSources.length
      + liquidity10.notSuppliedSources.length;
    if (named > 3) violations.push('liquidity10-source-partition');
    if (liquidity10.sourcesMeasured > liquidity10.sourcesSupplied)
      violations.push('liquidity10-measured-exceeds-supplied');
  }

  const proof = (
    surfaceName: string, execution: string, canExecute: boolean,
  ) => {
    if (execution !== 'DISABLED' || canExecute !== false)
      violations.push(`can-execute-proof-failed:${surfaceName}`);
    return { surface: surfaceName, execution, canExecute: false as const };
  };
  const canExecuteProofs = [
    ...depth8.canExecuteProofs,
    proof('dex-intel-depth8-packet', depth8.execution, depth8.canExecute),
  ];

  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth9State: 'NOT_IN_BASE_A237276_RECHECK_AT_INTEGRATION',
    depth8,
    quote10,
    quoteEvidenceState: input.ladder
      ? 'MEASURED_FROM_SUPPLIED_LADDER' : 'NO_LADDER_SUPPLIED',
    liquidity10,
    liquidityRiskState: input.liquidityRisk
      ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'NO_INPUT_SUPPLIED',
    parkedFlipsFlagged: {
      flipsApplied: 0,
      flagged: parked.rows.length,
      rulingOwed: parked.rows.map((r) => `${r.workspaceId}: ${r.rulingOwed}`),
    },
    canExecuteProofs,
    violations,
    note: 'Depth-10 evidence packet only: depth-8 packet carried whole (DEX58 partition re-derived 53+2+3+0=58 preserved or drift flagged, parked seats flagged with rulings owed and zero flips applied), depth-10 cell coverage, sign-flip and dispersion-trend arithmetic and liquidity concentration flags measured only from supplied inputs, depth-9 recorded as not in base a237276 for integration re-check, and every touched execution surface enumerated with canExecute false. No execution, no numeric returns, no recommendation.',
  };
}

/** Self-check: recompute and compare; tampering is caught. */
export function dexIntelDepth10Violations(
  input: DexIntelDepth10Input = {},
  packet: DexIntelDepth10Packet = dexIntelDepth10Packet(input),
): string[] {
  const bad: string[] = [...packet.violations];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false
    || !packet.observationOnly || packet.signing !== 'DISABLED'
    || packet.broadcast !== 'DISABLED' || packet.workers !== 0)
    bad.push('depth10-execution-surface');
  if (packet.parkedFlipsFlagged.flipsApplied !== 0)
    bad.push('depth10-flips-applied');
  const fresh = dexIntelDepth10Packet(input);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.quote10, fresh.quote10)) bad.push('depth10-quote-drift');
  if (!eq(packet.liquidity10, fresh.liquidity10)) bad.push('depth10-liquidity-drift');
  if (!eq(packet.parkedFlipsFlagged, fresh.parkedFlipsFlagged))
    bad.push('depth10-parked-flag-drift');
  if (packet.canExecuteProofs.some(
    (p) => p.execution !== 'DISABLED' || p.canExecute !== false))
    bad.push('depth10-proof-surface');
  const text = JSON.stringify({
    quote10: packet.quote10, liquidity10: packet.liquidity10, note: packet.note,
  });
  if (/guaranteed|win ?rate|expected return|recommended|best pool|best lane|apy|"SAFE"/i.test(text))
    bad.push('depth10-claim-text');
  return bad;
}
