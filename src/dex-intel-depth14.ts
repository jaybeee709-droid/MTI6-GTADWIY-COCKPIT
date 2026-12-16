/* DEX + Intelligence depth-14 packet (Wave49, 2026-12-16,
 * base 3f35e5f). One evidence object tying together, without
 * changing any of them:
 *  - the depth-12 packet whole (which carries depth-10/8:
 *    DEX58 partition re-derived or drift flagged, parked
 *    seats FLAGGED ONLY with flipsApplied 0 and rulings owed,
 *    quote/liquidity evidence, enumerated canExecute proofs),
 *  - depth-14 coverage-band and lane-partition agreement
 *    arithmetic over the depth-12 quote evidence, and a
 *    depth-14 liquidity concentration share, measured only
 *    from caller-supplied inputs (absent input reads
 *    NO_LADDER_SUPPLIED / NO_INPUT_SUPPLIED, never zero).
 * PARALLEL-WAVE ASSUMPTION: Wave42 runs in parallel and is
 * assumed to take DEX depth-13, so Wave49 takes the
 * subsequent depth, 14, wrapping depth-12 (the deepest in
 * base 3f35e5f) and recording depth-13 as not-in-base; at
 * integration the depth-13 packet must be carried whole the
 * same way — never silently skipped or double-counted.
 * Flips are Daniel's alone: this packet flags, never flips.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no numeric
 * returns, no lane/pool recommendation. A coverage band is
 * a description of measured cells, never a quality score.
 * Pure: fetches nothing, connects nothing, spawns no worker. */
import {
  dexIntelDepth12Packet, type DexIntelDepth12Input,
  type DexIntelDepth12Packet,
} from './dex-intel-depth12';

export type DexIntelDepth14Input = DexIntelDepth12Input;

export interface DexQuoteDepth14 {
  /** Band over depth-12 cellCoverageRatio; null ratio stays
   *  UNMEASURABLE, never banded as zero coverage. */
  coverageBand:
    'FULL' | 'HIGH' | 'PARTIAL' | 'SPARSE' | 'NONE_MEASURED'
    | 'UNMEASURABLE';
  /** Lane partition counts carried from depth-12, re-summed. */
  lanesEvery: number;
  lanesNone: number;
  lanesPartial: number;
  lanesTotal: number;
  /** Partition re-sum agrees with depth-12 lane universe. */
  partitionAgrees: boolean;
  /** Direction carried verbatim from depth-12, never re-derived
   *  into a different claim here. */
  dispersionDirection: string;
}

export interface DexLiquidityDepth14 {
  sourcesTotal: number;
  measuredSources: number;
  concentratedSources: string[];
  /** Concentrated / measured; null when nothing measured —
   *  UNKNOWN share, never 0. */
  concentratedShareOfMeasured: number | null;
  partitionExact: boolean;
}

export interface DexIntelDepth14Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  depth13State:
    'NOT_IN_BASE_3F35E5F_ASSUMED_WAVE42_PARALLEL_RECHECK_AT_INTEGRATION';
  depth12: DexIntelDepth12Packet;
  quote14: DexQuoteDepth14 | null;
  quoteEvidenceState: 'MEASURED_FROM_SUPPLIED_LADDER' | 'NO_LADDER_SUPPLIED';
  liquidity14: DexLiquidityDepth14 | null;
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

function coverageBand(ratio: number | null): DexQuoteDepth14['coverageBand'] {
  if (ratio === null) return 'UNMEASURABLE';
  if (ratio === 1) return 'FULL';
  if (ratio >= 0.75) return 'HIGH';
  if (ratio >= 0.4) return 'PARTIAL';
  if (ratio > 0) return 'SPARSE';
  return 'NONE_MEASURED';
}

function quoteDepth14(depth12: DexIntelDepth12Packet): DexQuoteDepth14 | null {
  const q12 = depth12.quote12;
  if (!q12) return null;
  const lanesEvery = q12.lanesMeasuredAtEverySize.length;
  const lanesNone = q12.lanesMeasuredAtNoSize.length;
  const lanesPartial = q12.lanesPartiallyMeasured.length;
  const lanesTotal = lanesEvery + lanesNone + lanesPartial;
  const universe = depth12.depth10.quote10?.signFlipsByLane.length ?? null;
  return {
    coverageBand: coverageBand(q12.cellCoverageRatio),
    lanesEvery, lanesNone, lanesPartial, lanesTotal,
    partitionAgrees: universe === null ? false : lanesTotal === universe,
    dispersionDirection: q12.dispersionDirection,
  };
}

function liquidityDepth14(
  depth12: DexIntelDepth12Packet,
): DexLiquidityDepth14 | null {
  const l12 = depth12.liquidity12;
  if (!l12) return null;
  return {
    sourcesTotal: l12.sourcesTotal,
    measuredSources: l12.measuredSources,
    concentratedSources: [...l12.concentratedSources],
    concentratedShareOfMeasured: l12.measuredSources > 0
      ? l12.concentratedSources.length / l12.measuredSources : null,
    partitionExact: l12.partitionExact,
  };
}

export function dexIntelDepth14Packet(
  input: DexIntelDepth14Input = {},
): DexIntelDepth14Packet {
  const depth12 = dexIntelDepth12Packet(input);
  const quote14 = quoteDepth14(depth12);
  const liquidity14 = liquidityDepth14(depth12);
  const parked = depth12.parkedFlipsFlagged;

  const violations: string[] = [
    ...depth12.violations.map((v) => `depth12:${v}`),
  ];
  if (parked.flipsApplied !== 0) violations.push('parked-flips-applied');
  if (quote14 && !quote14.partitionAgrees) {
    violations.push('quote14-lane-partition-disagrees');
  }
  if (quote14 && depth12.quote12
    && quote14.dispersionDirection !== depth12.quote12.dispersionDirection) {
    violations.push('quote14-direction-not-carried');
  }
  if (liquidity14 && !liquidity14.partitionExact) {
    violations.push('liquidity14-partition');
  }
  if (liquidity14?.concentratedShareOfMeasured !== null
    && liquidity14?.concentratedShareOfMeasured !== undefined
    && (liquidity14.concentratedShareOfMeasured < 0
      || liquidity14.concentratedShareOfMeasured > 1)) {
    violations.push('liquidity14-share-range');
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
    ...depth12.canExecuteProofs,
    proof('dex-intel-depth12-packet', depth12.execution, depth12.canExecute),
  ];

  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth13State:
      'NOT_IN_BASE_3F35E5F_ASSUMED_WAVE42_PARALLEL_RECHECK_AT_INTEGRATION',
    depth12,
    quote14,
    quoteEvidenceState: input.ladder
      ? 'MEASURED_FROM_SUPPLIED_LADDER' : 'NO_LADDER_SUPPLIED',
    liquidity14,
    liquidityRiskState: input.liquidityRisk
      ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'NO_INPUT_SUPPLIED',
    parkedFlipsFlagged: {
      flipsApplied: 0,
      flagged: parked.flagged,
      rulingOwed: [...parked.rulingOwed],
    },
    canExecuteProofs,
    violations,
    note: 'Depth-14 evidence packet only: depth-12 packet carried whole (DEX58 partition preserved or drift flagged, parked seats flagged with rulings owed and zero flips applied), depth-14 coverage band, lane-partition agreement and liquidity concentration share measured only from supplied inputs, depth-13 recorded as not in base 3f35e5f under the assumed Wave42 parallel pick for integration re-check, and every touched execution surface enumerated with canExecute false. No execution, no numeric returns, no recommendation.',
  };
}

/** Self-check: recompute and compare; tampering is caught. */
export function dexIntelDepth14Violations(
  input: DexIntelDepth14Input = {},
): string[] {
  const p = dexIntelDepth14Packet(input);
  const bad: string[] = [...p.violations];
  if (p.execution !== 'DISABLED' || p.canExecute !== false) bad.push('execution-not-disabled');
  if (p.signing !== 'DISABLED' || p.broadcast !== 'DISABLED') bad.push('signing-broadcast-not-disabled');
  if (p.workers !== 0) bad.push('workers-not-zero');
  if (p.parkedFlipsFlagged.flipsApplied !== 0) bad.push('flips-applied');
  if (!p.depth13State.includes('ASSUMED_WAVE42')) bad.push('depth13-assumption-unrecorded');
  if (p.canExecuteProofs.some((x) => x.canExecute !== false)) bad.push('proof-can-execute');
  if (!input.ladder && p.quoteEvidenceState !== 'NO_LADDER_SUPPLIED') bad.push('ladder-absent-mislabelled');
  if (!input.liquidityRisk && p.liquidityRiskState !== 'NO_INPUT_SUPPLIED') bad.push('liquidity-absent-mislabelled');
  return bad;
}
