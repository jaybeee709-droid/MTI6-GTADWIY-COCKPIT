/* DEX + Intelligence depth-11 packet (Wave28 DEX-INTEL
 * DEPTH11, 2026-12-16). One evidence object tying together,
 * without changing any of them:
 *  - the depth-10 packet whole (which carries depth-8 whole:
 *    DEX58 partition re-derived 53+2+3+0=58 or drift flagged,
 *    parked seats FLAGGED ONLY with flipsApplied 0 and
 *    rulings owed, coverage/sign-flip/dispersion-trend and
 *    liquidity concentration flags, enumerated canExecute
 *    proofs),
 *  - the depth-9 packet carried explicitly alongside it.
 *    Depth-10 recorded depth-9 as not in its base; in base
 *    5373c23 depth-9 IS present, so depth-11 records that
 *    state honestly and cross-checks the two packets agree
 *    on the shared depth-8 evidence instead of silently
 *    skipping or double-counting depth-9. Carrying both is
 *    reference, not a count: no seat, lane or source is
 *    counted twice in any depth-11 partition.
 *  - depth-11 partitions measured only from the carried
 *    packets: quote lanes fully/partially/never measured,
 *    dispersion monotonicity flag, and liquidity source
 *    buckets disjointness. Absent input reads
 *    NO_LADDER_SUPPLIED / NO_INPUT_SUPPLIED, never zero.
 * Flips are Daniel's alone: this packet flags, never flips.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no numeric
 * returns, no lane/pool recommendation. Pure: fetches
 * nothing, connects nothing, spawns no worker. */
import {
  dexIntelDepth10Packet, type DexIntelDepth10Input,
  type DexIntelDepth10Packet,
} from './dex-intel-depth10';
import {
  dexIntelDepth9Packet, type DexIntelDepth9Packet,
} from './dex-intel-depth9';

export type DexIntelDepth11Input = DexIntelDepth10Input;

export interface DexQuoteDepth11 {
  lanesTotal: number;
  /** Lanes measured at every size. */
  lanesFullyMeasured: string[];
  /** Lanes measured at some but not every size. */
  lanesPartiallyMeasured: string[];
  /** Lanes measured at no size — named, never dropped. */
  lanesNeverMeasured: string[];
  sizesTotal: number;
  /** Dispersion direction across measurable sizes, flag only:
   *  a shape description, never a quality verdict. Null when
   *  fewer than two measurable sizes — never invented. */
  dispersionMonotonic: boolean | null;
  dispersionState: 'MEASURED' | 'UNMEASURABLE_LT2_MEASURABLE_SIZES';
}

export interface DexLiquidityDepth11 {
  /** The three depth-10 source buckets, re-derived disjoint:
   *  a source in two buckets is a violation, not a merge. */
  bucketsDisjoint: boolean;
  namedSources: string[];
  sourcesSupplied: number;
  sourcesMeasured: number;
}

export interface DexIntelDepth11Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  /** Depth-9 is present in base 5373c23 and carried whole;
   *  depth-10's not-in-base note is superseded, not hidden. */
  depth9State: 'PRESENT_IN_BASE_5373C23_CARRIED_WHOLE';
  depth10: DexIntelDepth10Packet;
  depth9: DexIntelDepth9Packet;
  /** Depth-9 and depth-10 must agree on shared depth-8
   *  evidence (DEX58 derivation, parked flips, violations). */
  depth9Depth10Agree: boolean;
  quote11: DexQuoteDepth11 | null;
  quoteEvidenceState: 'MEASURED_FROM_SUPPLIED_LADDER' | 'NO_LADDER_SUPPLIED';
  liquidity11: DexLiquidityDepth11 | null;
  liquidityRiskState: 'MEASURED_FROM_SUPPLIED_INPUT' | 'NO_INPUT_SUPPLIED';
  /** Parked seats re-flagged from depth-10: flag only. */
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

function quoteDepth11(depth10: DexIntelDepth10Packet): DexQuoteDepth11 | null {
  const q = depth10.depth8.quoteEvidence8;
  if (!q) return null;
  const sizesTotal = q.sizes.length;
  const measuredCount = (l: (typeof q.lanes)[number]) =>
    l.above + l.below + l.atMedian;
  const measurable = q.sizes.filter(
    (s) => s.dispersion.state === 'MEASURABLE'
      && s.dispersion.iqrBpsOfMedian !== null);
  let monotonic: boolean | null = null;
  if (measurable.length >= 2) {
    const vals = measurable.map((s) => s.dispersion.iqrBpsOfMedian as number);
    const nonDecreasing = vals.every((v, i) => i === 0 || v >= vals[i - 1]);
    const nonIncreasing = vals.every((v, i) => i === 0 || v <= vals[i - 1]);
    monotonic = nonDecreasing || nonIncreasing;
  }
  return {
    lanesTotal: q.lanes.length,
    lanesFullyMeasured: q.lanes
      .filter((l) => sizesTotal > 0 && measuredCount(l) === sizesTotal)
      .map((l) => l.lane),
    lanesPartiallyMeasured: q.lanes
      .filter((l) => measuredCount(l) > 0 && measuredCount(l) < sizesTotal)
      .map((l) => l.lane),
    lanesNeverMeasured: q.lanes
      .filter((l) => measuredCount(l) === 0).map((l) => l.lane),
    sizesTotal,
    dispersionMonotonic: monotonic,
    dispersionState: measurable.length >= 2
      ? 'MEASURED' : 'UNMEASURABLE_LT2_MEASURABLE_SIZES',
  };
}

function liquidityDepth11(
  depth10: DexIntelDepth10Packet,
): DexLiquidityDepth11 | null {
  const l = depth10.liquidity10;
  if (!l) return null;
  const named = [
    ...l.concentratedSources,
    ...l.suppliedUnmeasuredSources,
    ...l.notSuppliedSources,
  ];
  return {
    bucketsDisjoint: new Set(named).size === named.length,
    namedSources: [...new Set(named)].sort(),
    sourcesSupplied: l.sourcesSupplied,
    sourcesMeasured: l.sourcesMeasured,
  };
}

export function dexIntelDepth11Packet(
  input: DexIntelDepth11Input = {},
): DexIntelDepth11Packet {
  const depth10 = dexIntelDepth10Packet(input);
  const depth9 = dexIntelDepth9Packet(input);
  const quote11 = quoteDepth11(depth10);
  const liquidity11 = liquidityDepth11(depth10);
  const parked = depth10.parkedFlipsFlagged;

  const agree =
    depth9.depth8.depth7.dex58.derivationPreserved
      === depth10.depth8.depth7.dex58.derivationPreserved
    && depth9.depth8.depth7.parkedFlips.flipsApplied === 0
    && depth9.depth8.depth7.parkedFlips.rows.length === parked.flagged
    && JSON.stringify(depth9.depth8.violations)
      === JSON.stringify(depth10.depth8.violations);

  const violations: string[] = [
    ...depth10.violations.map((v) => `depth10:${v}`),
    ...depth9.violations.map((v) => `depth9:${v}`),
  ];
  if (!agree) violations.push('depth9-depth10-shared-evidence-disagree');
  if (parked.flipsApplied !== 0) violations.push('parked-flips-applied');
  if (!depth10.depth8.depth7.dex58.derivationPreserved)
    violations.push('dex58-derivation-drift-from-53+2+3+0');
  if (quote11) {
    const partition = quote11.lanesFullyMeasured.length
      + quote11.lanesPartiallyMeasured.length
      + quote11.lanesNeverMeasured.length;
    if (partition !== quote11.lanesTotal)
      violations.push('quote11-lane-partition');
    if (depth10.quote10
      && JSON.stringify([...quote11.lanesNeverMeasured].sort())
        !== JSON.stringify([...depth10.quote10.lanesNeverMeasured].sort()))
      violations.push('quote11-never-measured-disagrees-depth10');
    if (quote11.dispersionState === 'UNMEASURABLE_LT2_MEASURABLE_SIZES'
      && quote11.dispersionMonotonic !== null)
      violations.push('quote11-monotonicity-invented');
  }
  if (liquidity11) {
    if (!liquidity11.bucketsDisjoint)
      violations.push('liquidity11-buckets-overlap');
    if (liquidity11.sourcesMeasured > liquidity11.sourcesSupplied)
      violations.push('liquidity11-measured-exceeds-supplied');
  }

  const proof = (
    surfaceName: string, execution: string, canExecute: boolean,
  ) => {
    if (execution !== 'DISABLED' || canExecute !== false)
      violations.push(`can-execute-proof-failed:${surfaceName}`);
    return { surface: surfaceName, execution, canExecute: false as const };
  };
  const canExecuteProofs = [
    ...depth10.canExecuteProofs,
    proof('dex-intel-depth10-packet', depth10.execution, depth10.canExecute),
    proof('dex-intel-depth9-packet', depth9.execution, depth9.canExecute),
  ];

  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    depth9State: 'PRESENT_IN_BASE_5373C23_CARRIED_WHOLE',
    depth10,
    depth9,
    depth9Depth10Agree: agree,
    quote11,
    quoteEvidenceState: input.ladder
      ? 'MEASURED_FROM_SUPPLIED_LADDER' : 'NO_LADDER_SUPPLIED',
    liquidity11,
    liquidityRiskState: input.liquidityRisk
      ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'NO_INPUT_SUPPLIED',
    parkedFlipsFlagged: {
      flipsApplied: 0,
      flagged: parked.flagged,
      rulingOwed: [...parked.rulingOwed],
    },
    canExecuteProofs,
    violations,
    note: 'Depth-11 evidence packet only: depth-10 and depth-9 packets carried whole and cross-checked for agreement on shared depth-8 evidence (DEX58 partition re-derived 53+2+3+0=58 preserved or drift flagged, parked seats flagged with rulings owed and zero flips applied), depth-11 lane-measurement partition, dispersion monotonicity flag and liquidity bucket disjointness measured only from supplied inputs, and every touched execution surface enumerated with canExecute false. No execution, no numeric returns, no recommendation.',
  };
}

/** Self-check: recompute and compare; tampering is caught. */
export function dexIntelDepth11Violations(
  input: DexIntelDepth11Input = {},
  packet: DexIntelDepth11Packet = dexIntelDepth11Packet(input),
): string[] {
  const bad: string[] = [...packet.violations];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false
    || !packet.observationOnly || packet.signing !== 'DISABLED'
    || packet.broadcast !== 'DISABLED' || packet.workers !== 0)
    bad.push('depth11-execution-surface');
  if (packet.parkedFlipsFlagged.flipsApplied !== 0)
    bad.push('depth11-flips-applied');
  if (packet.depth9State !== 'PRESENT_IN_BASE_5373C23_CARRIED_WHOLE')
    bad.push('depth11-depth9-state');
  const fresh = dexIntelDepth11Packet(input);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.quote11, fresh.quote11)) bad.push('depth11-quote-drift');
  if (!eq(packet.liquidity11, fresh.liquidity11))
    bad.push('depth11-liquidity-drift');
  if (!eq(packet.parkedFlipsFlagged, fresh.parkedFlipsFlagged))
    bad.push('depth11-parked-flag-drift');
  if (packet.depth9Depth10Agree !== fresh.depth9Depth10Agree)
    bad.push('depth11-agreement-drift');
  if (packet.canExecuteProofs.some(
    (p) => p.execution !== 'DISABLED' || p.canExecute !== false))
    bad.push('depth11-proof-surface');
  const text = JSON.stringify({
    quote11: packet.quote11, liquidity11: packet.liquidity11, note: packet.note,
  });
  if (/guaranteed|win ?rate|expected return|recommended|best pool|best lane|apy|"SAFE"/i.test(text))
    bad.push('depth11-claim-text');
  return bad;
}
