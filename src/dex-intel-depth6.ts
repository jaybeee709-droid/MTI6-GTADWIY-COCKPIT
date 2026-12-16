/* DEX + Intelligence depth-6 packet (Wave5 DEX-INTEL6,
 * 2026-12-15). One evidence object tying together, without
 * changing any of them:
 *  - the DEX58 partition RE-DERIVED at call time (53 live-leg
 *    + 2 structured + 3 gated/no-feed + 0 no-live-leg = 58 at
 *    base 9693a2b; drift from the recorded derivation is
 *    flagged for Daniel's ruling, never auto-adopted),
 *  - the three parked seats FLAGGED ONLY (flipsApplied 0,
 *    PARKED_NO_FLIP, ruling owed — flips are Daniel's alone),
 *  - depth-5 + depth-6 quote evidence and the depth-6
 *    liquidity/risk census, measured only from caller-supplied
 *    inputs (absent input reads NOT_SUPPLIED, never zero),
 *  - the Intelligence Fabric audit's depth-6 censuses,
 *  - an enumerated canExecute proof list: every sub-surface
 *    this packet touches, read back from the actual objects,
 *    each required DISABLED/false or a violation is raised.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no returns,
 * no lane/pool recommendation. Pure: fetches nothing,
 * connects nothing, spawns no worker. */
import { dex58CountDerivation } from './dex58-count-derivation';
import {
  dex58ParkedFlipPacket, dex58ParkedFlipViolations,
} from './dex58-parked-flips';
import { DEX58_RECORDED_DERIVATION } from './dex-intel-depth5';
import {
  DEXDEPTH_EXECUTION,
  dexLiquidityRiskEvidenceDepth6,
  dexLiquidityRiskEvidenceDepth6Violations,
  dexObservationSurfaceCensus, dexObservationSurfaceViolations,
  dexQuoteEvidenceDepth5, dexQuoteEvidenceDepth5Violations,
  dexQuoteEvidenceDepth6, dexQuoteEvidenceDepth6Violations,
  type DexLiquidityRiskEvidenceDepth6, type DexLiquidityRiskInput,
  type DexQuoteEvidenceDepth5, type DexQuoteEvidenceDepth6,
  type DexQuoteLadderObservation,
} from '../packages/knowledge-data/src/live-data-dexdepth';
import {
  intelEvidenceAudit,
} from '../packages/knowledge-data/src/intel-fabric-audit';
import { INTEL_CAN_EXECUTE } from '../packages/knowledge-data/src/intel-fabric';

export interface DexIntelDepth6Input {
  ladder?: DexQuoteLadderObservation;
  liquidityRisk?: DexLiquidityRiskInput;
}

export interface DexIntelDepth6Packet {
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
  quoteEvidenceState: 'MEASURED_FROM_SUPPLIED_LADDER' | 'NO_LADDER_SUPPLIED';
  liquidityRisk: DexLiquidityRiskEvidenceDepth6 | null;
  liquidityRiskState: 'MEASURED_FROM_SUPPLIED_INPUT' | 'NO_INPUT_SUPPLIED';
  intel: {
    total: number;
    integrity: 'INTACT' | 'VIOLATIONS_FOUND';
    canExecute: false;
    workers: 0;
    liveNotConnected: number;
    quadUnknown: { quad: string; allUnknown: number }[];
    allFiveUnknown: number;
    stateTuplesByLane: ReturnType<
      typeof intelEvidenceAudit>['stateTuplesByLane'];
    rankRuns: ReturnType<typeof intelEvidenceAudit>['rankRuns'];
    deniedActions: { action: string; records: number }[];
    evidenceReuseAcrossComponents: ReturnType<
      typeof intelEvidenceAudit>['evidenceReuseAcrossComponents'];
    truthProfitability: ReturnType<
      typeof intelEvidenceAudit>['truthProfitability'];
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

export function dexIntelDepth6Packet(
  input: DexIntelDepth6Input = {},
): DexIntelDepth6Packet {
  const { ladder, liquidityRisk } = input;
  const derivation = dex58CountDerivation();
  const p = derivation.snapshot.partition;
  const parked = dex58ParkedFlipPacket();
  const surface = dexObservationSurfaceCensus();
  const intel = intelEvidenceAudit();
  const quoteEvidence5 = ladder ? dexQuoteEvidenceDepth5(ladder) : null;
  const quoteEvidence6 = ladder ? dexQuoteEvidenceDepth6(ladder) : null;
  const liquidity = liquidityRisk
    ? dexLiquidityRiskEvidenceDepth6(liquidityRisk) : null;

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
    ...(liquidityRisk
      ? dexLiquidityRiskEvidenceDepth6Violations(
          liquidityRisk, liquidity ?? undefined)
        .map((v) => `liquidity-risk:${v}`)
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
    ...(liquidity ? [proof('liquidity-risk-depth6',
      liquidity.execution, liquidity.canExecute)] : []),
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
    quoteEvidenceState: ladder
      ? 'MEASURED_FROM_SUPPLIED_LADDER' : 'NO_LADDER_SUPPLIED',
    liquidityRisk: liquidity,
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
      violations: intel.violations,
    },
    canExecuteProofs,
    violations,
    note: 'Depth-6 evidence packet only: DEX58 partition re-derived (53+2+3+0=58 preserved or drift flagged), parked seats flagged with rulings owed and zero flips applied, quote/liquidity/risk evidence measured only from supplied inputs, intel censuses are counts of recorded states, and every touched execution surface is enumerated with canExecute false. No execution, no returns, no recommendation.',
  };
}
