/* DEX + Intelligence depth-7 packet (Wave6 DEX-INTEL
 * DEPTH7, 2026-12-15). One evidence object tying together,
 * without changing any of them:
 *  - the DEX58 partition RE-DERIVED at call time (53 live-leg
 *    + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58 at
 *    base e2056f6; drift from the recorded derivation is
 *    flagged for Daniel's ruling, never auto-adopted),
 *  - the three parked seats FLAGGED ONLY (flipsApplied 0,
 *    PARKED_NO_FLIP, ruling owed — flips are Daniel's alone),
 *  - depth-5/6/7 quote evidence and the depth-6/7
 *    liquidity/risk censuses, measured only from
 *    caller-supplied inputs (absent input reads NOT_SUPPLIED
 *    / NO_LADDER_SUPPLIED, never zero),
 *  - the Intelligence Fabric audit's depth-6 + depth-7
 *    censuses (counts of recorded states only),
 *  - an enumerated canExecute proof list: every sub-surface
 *    this packet touches, read back from the actual objects,
 *    each required DISABLED/false or a violation is raised.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no numeric
 * returns, no lane/pool recommendation. Pure: fetches
 * nothing, connects nothing, spawns no worker. */
import { dex58CountDerivation } from './dex58-count-derivation';
import {
  dex58ParkedFlipPacket, dex58ParkedFlipViolations,
} from './dex58-parked-flips';
import { DEX58_RECORDED_DERIVATION } from './dex-intel-depth5';
import {
  DEXDEPTH_EXECUTION,
  dexLiquidityRiskEvidenceDepth6,
  dexLiquidityRiskEvidenceDepth6Violations,
  dexLiquidityRiskEvidenceDepth7,
  dexLiquidityRiskEvidenceDepth7Violations,
  dexObservationSurfaceCensus, dexObservationSurfaceViolations,
  dexQuoteEvidenceDepth5, dexQuoteEvidenceDepth5Violations,
  dexQuoteEvidenceDepth6, dexQuoteEvidenceDepth6Violations,
  dexQuoteEvidenceDepth7, dexQuoteEvidenceDepth7Violations,
  type DexLiquidityRiskEvidenceDepth6,
  type DexLiquidityRiskEvidenceDepth7, type DexLiquidityRiskInput,
  type DexQuoteEvidenceDepth5, type DexQuoteEvidenceDepth6,
  type DexQuoteEvidenceDepth7, type DexQuoteLadderObservation,
} from '../packages/knowledge-data/src/live-data-dexdepth';
import {
  intelEvidenceAudit,
} from '../packages/knowledge-data/src/intel-fabric-audit';
import { INTEL_CAN_EXECUTE } from '../packages/knowledge-data/src/intel-fabric';

export interface DexIntelDepth7Input {
  ladder?: DexQuoteLadderObservation;
  liquidityRisk?: DexLiquidityRiskInput;
}

type IntelAudit = ReturnType<typeof intelEvidenceAudit>;

export interface DexIntelDepth7Packet {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  workers: 0;
  dex58: {
    derived: {
      liveLeg: number; structured: number; gated: number;
      noFeed: number; gatedOrNoFeed: number; noLiveLeg: number;
      total: number;
    };
    recorded: typeof DEX58_RECORDED_DERIVATION;
    derivationPreserved: boolean;
    derivationViolations: string[];
  };
  parkedFlips: {
    flipsApplied: 0;
    rows: {
      workspaceId: string; seatClass: string;
      flipState: 'PARKED_NO_FLIP'; rulingOwed: string;
      canExecute: false;
    }[];
    violations: string[];
  };
  surface: ReturnType<typeof dexObservationSurfaceCensus>;
  quoteEvidence5: DexQuoteEvidenceDepth5 | null;
  quoteEvidence6: DexQuoteEvidenceDepth6 | null;
  quoteEvidence7: DexQuoteEvidenceDepth7 | null;
  quoteEvidenceState: 'MEASURED_FROM_SUPPLIED_LADDER' | 'NO_LADDER_SUPPLIED';
  liquidityRisk6: DexLiquidityRiskEvidenceDepth6 | null;
  liquidityRisk7: DexLiquidityRiskEvidenceDepth7 | null;
  liquidityRiskState: 'MEASURED_FROM_SUPPLIED_INPUT' | 'NO_INPUT_SUPPLIED';
  intel: {
    total: number;
    integrity: 'INTACT' | 'VIOLATIONS_FOUND';
    canExecute: false;
    workers: 0;
    liveNotConnected: number;
    quadUnknown: { quad: string; allUnknown: number }[];
    allFiveUnknown: number;
    stateTuplesByLane: IntelAudit['stateTuplesByLane'];
    rankRuns: IntelAudit['rankRuns'];
    deniedActions: { action: string; records: number }[];
    evidenceReuseAcrossComponents:
      IntelAudit['evidenceReuseAcrossComponents'];
    truthProfitability: IntelAudit['truthProfitability'];
    blockedHistogram: number[];
    coBlocked: { pair: string; bothBlocked: number }[];
    nonMeasuredHistogram: number[];
    truthByLane: IntelAudit['truthByLane'];
    tribeByLane: IntelAudit['tribeByLane'];
    tupleGroupSizes: IntelAudit['tupleGroupSizes'];
    evidenceLengthShape: IntelAudit['evidenceLengthShape'];
    deniedExtraActions: { action: string; records: number }[];
    violations: string[];
  };
  /** Every execution surface touched, read from the objects
   *  themselves. canExecute is the literal false each carries;
   *  a surface that cannot produce it raises a violation. */
  canExecuteProofs: {
    surface: string;
    execution: string;
    canExecute: false;
  }[];
  violations: string[];
  note: string;
}

export function dexIntelDepth7Packet(
  input: DexIntelDepth7Input = {},
): DexIntelDepth7Packet {
  const { ladder, liquidityRisk } = input;
  const derivation = dex58CountDerivation();
  const p = derivation.snapshot.partition;
  const parked = dex58ParkedFlipPacket();
  const surface = dexObservationSurfaceCensus();
  const intel = intelEvidenceAudit();
  const quoteEvidence5 = ladder ? dexQuoteEvidenceDepth5(ladder) : null;
  const quoteEvidence6 = ladder ? dexQuoteEvidenceDepth6(ladder) : null;
  const quoteEvidence7 = ladder ? dexQuoteEvidenceDepth7(ladder) : null;
  const liquidity6 = liquidityRisk
    ? dexLiquidityRiskEvidenceDepth6(liquidityRisk) : null;
  const liquidity7 = liquidityRisk
    ? dexLiquidityRiskEvidenceDepth7(liquidityRisk) : null;

  const violations: string[] = [
    ...derivation.violations.map((v) => `derivation:${v}`),
    ...dex58ParkedFlipViolations(parked).map((v) => `parked:${v}`),
    ...dexObservationSurfaceViolations(surface).map((v) => `surface:${v}`),
    ...(ladder
      ? dexQuoteEvidenceDepth5Violations(ladder, quoteEvidence5 ?? undefined)
        .map((v) => `quote5:${v}`)
      : []),
    ...(ladder
      ? dexQuoteEvidenceDepth6Violations(ladder, quoteEvidence6 ?? undefined)
        .map((v) => `quote6:${v}`)
      : []),
    ...(ladder
      ? dexQuoteEvidenceDepth7Violations(ladder, quoteEvidence7 ?? undefined)
        .map((v) => `quote7:${v}`)
      : []),
    ...(liquidityRisk
      ? dexLiquidityRiskEvidenceDepth6Violations(
          liquidityRisk, liquidity6 ?? undefined)
        .map((v) => `liquidity-risk6:${v}`)
      : []),
    ...(liquidityRisk
      ? dexLiquidityRiskEvidenceDepth7Violations(
          liquidityRisk, liquidity7 ?? undefined)
        .map((v) => `liquidity-risk7:${v}`)
      : []),
    ...intel.violations.map((v) => `intel:${v}`),
  ];
  const derivationPreserved =
    p.liveLeg === DEX58_RECORDED_DERIVATION.liveLeg
    && p.structured === DEX58_RECORDED_DERIVATION.structured
    && p.gatedOrNoFeed === DEX58_RECORDED_DERIVATION.gatedOrNoFeed
    && p.noLiveLeg === DEX58_RECORDED_DERIVATION.noLiveLeg
    && p.total === DEX58_RECORDED_DERIVATION.total;
  if (!derivationPreserved) violations.push('dex58-derivation-drift-from-53+2+3+0');
  if (parked.flipsApplied !== 0) violations.push('parked-flips-applied');
  if (intel.canExecute !== false || intel.workers !== 0)
    violations.push('intel-execution-surface');
  if (INTEL_CAN_EXECUTE !== false) violations.push('intel-can-execute-constant');

  const proof = (
    surfaceName: string, execution: string, canExecute: boolean,
  ) => {
    if (execution !== 'DISABLED' || canExecute !== false)
      violations.push(`can-execute-proof-failed:${surfaceName}`);
    return { surface: surfaceName, execution, canExecute: false as const };
  };
  const canExecuteProofs = [
    proof('dexdepth-execution-constant',
      DEXDEPTH_EXECUTION.execution, DEXDEPTH_EXECUTION.canExecute),
    proof('dex58-count-derivation',
      derivation.execution, derivation.canExecute),
    proof('dex58-parked-flips', parked.execution, parked.canExecute),
    ...parked.rows.map((r) => proof(
      `parked-seat:${r.workspaceId}`, r.execution, r.canExecute)),
    proof('dex-observation-surface', surface.execution, surface.canExecute),
    ...(quoteEvidence5 ? [proof('quote-evidence-depth5',
      quoteEvidence5.execution, quoteEvidence5.canExecute)] : []),
    ...(quoteEvidence6 ? [proof('quote-evidence-depth6',
      quoteEvidence6.execution, quoteEvidence6.canExecute)] : []),
    ...(quoteEvidence7 ? [proof('quote-evidence-depth7',
      quoteEvidence7.execution, quoteEvidence7.canExecute)] : []),
    ...(liquidity6 ? [proof('liquidity-risk-depth6',
      liquidity6.execution, liquidity6.canExecute)] : []),
    ...(liquidity7 ? [proof('liquidity-risk-depth7',
      liquidity7.execution, liquidity7.canExecute)] : []),
    proof('intel-evidence-audit', 'DISABLED', intel.canExecute),
    proof('intel-can-execute-constant', 'DISABLED', INTEL_CAN_EXECUTE),
  ];

  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    signing: 'DISABLED', broadcast: 'DISABLED', workers: 0,
    dex58: {
      derived: {
        liveLeg: p.liveLeg, structured: p.structured,
        gated: p.gated, noFeed: p.noFeed,
        gatedOrNoFeed: p.gatedOrNoFeed, noLiveLeg: p.noLiveLeg,
        total: p.total,
      },
      recorded: DEX58_RECORDED_DERIVATION,
      derivationPreserved,
      derivationViolations: derivation.violations,
    },
    parkedFlips: {
      flipsApplied: 0,
      rows: parked.rows.map((r) => ({
        workspaceId: r.workspaceId, seatClass: r.seatClass,
        flipState: 'PARKED_NO_FLIP' as const, rulingOwed: r.rulingOwed,
        canExecute: false as const,
      })),
      violations: dex58ParkedFlipViolations(parked),
    },
    surface,
    quoteEvidence5,
    quoteEvidence6,
    quoteEvidence7,
    quoteEvidenceState: ladder
      ? 'MEASURED_FROM_SUPPLIED_LADDER' : 'NO_LADDER_SUPPLIED',
    liquidityRisk6: liquidity6,
    liquidityRisk7: liquidity7,
    liquidityRiskState: liquidityRisk
      ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'NO_INPUT_SUPPLIED',
    intel: {
      total: intel.total,
      integrity: intel.integrity,
      canExecute: false,
      workers: 0,
      liveNotConnected: intel.seams.liveNotConnected,
      quadUnknown: intel.quadUnknown,
      allFiveUnknown: intel.allFiveUnknown,
      stateTuplesByLane: intel.stateTuplesByLane,
      rankRuns: intel.rankRuns,
      deniedActions: intel.deniedActions,
      evidenceReuseAcrossComponents: intel.evidenceReuseAcrossComponents,
      truthProfitability: intel.truthProfitability,
      blockedHistogram: intel.blockedHistogram,
      coBlocked: intel.coBlocked,
      nonMeasuredHistogram: intel.nonMeasuredHistogram,
      truthByLane: intel.truthByLane,
      tribeByLane: intel.tribeByLane,
      tupleGroupSizes: intel.tupleGroupSizes,
      evidenceLengthShape: intel.evidenceLengthShape,
      deniedExtraActions: intel.deniedExtraActions,
      violations: intel.violations,
    },
    canExecuteProofs,
    violations,
    note: 'Depth-7 evidence packet only: DEX58 partition re-derived (53+2+3+0=58 preserved or drift flagged), parked seats flagged with rulings owed and zero flips applied, quote/liquidity/risk evidence measured only from supplied inputs, intel censuses are counts of recorded states, and every touched execution surface is enumerated with canExecute false. No execution, no numeric returns, no recommendation.',
  };
}
