/* DEX + Intelligence depth-5 packet (Wave4 DEX-INTEL5,
 * 2026-12-15). One evidence object tying together, without
 * changing any of them:
 *  - the DEX58 partition RE-DERIVED at call time from
 *    dex58Partition()/dex58CountDerivation() (53 live-leg +
 *    2 structured + 3 gated/no-feed = 58 at base 37fc125;
 *    the packet reports the derived numbers and flags any
 *    drift from that recorded derivation, it never asserts
 *    the constants as its own truth),
 *  - the three parked seats (ai-compute / modular /
 *    cex-intelligence) FLAGGED ONLY: flipsApplied 0, each
 *    still PARKED_NO_FLIP with Daniel's ruling owed — this
 *    packet flips nothing and cannot flip anything,
 *  - the recorded DEX observation surface census,
 *  - optionally, depth-5 quote evidence over a caller-supplied
 *    ladder observation (null = no ladder handed in, reported
 *    as NO_LADDER_SUPPLIED, never as zero activity),
 *  - the Intelligence Fabric audit's depth-5 censuses.
 * Observation/quote evidence only: execution DISABLED,
 * canExecute false, signing/broadcast DISABLED, no returns,
 * no APY, no lane/opportunity recommendation. Pure: fetches
 * nothing, connects nothing, spawns no worker. */
import {
  dex58CountDerivation,
} from './dex58-count-derivation';
import {
  dex58ParkedFlipPacket, dex58ParkedFlipViolations,
} from './dex58-parked-flips';
import {
  dexObservationSurfaceCensus, dexObservationSurfaceViolations,
  dexQuoteEvidenceDepth5, dexQuoteEvidenceDepth5Violations,
  type DexQuoteEvidenceDepth5, type DexQuoteLadderObservation,
} from '../packages/knowledge-data/src/live-data-dexdepth';
import {
  intelEvidenceAudit,
} from '../packages/knowledge-data/src/intel-fabric-audit';

/** Recorded derivation at base 37fc125, kept ONLY as the
 *  comparison the re-derived partition is checked against.
 *  A mismatch is reported as drift evidence for Daniel's
 *  ruling — never silently adopted, never auto-flipped. */
export const DEX58_RECORDED_DERIVATION = {
  liveLeg: 53, structured: 2, gatedOrNoFeed: 3, noLiveLeg: 0, total: 58,
} as const;

export interface DexIntelDepth5Packet {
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
    /** Derived partition still equals the recorded 53+2+3=58. */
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
  quoteEvidence: DexQuoteEvidenceDepth5 | null;
  quoteEvidenceState: 'MEASURED_FROM_SUPPLIED_LADDER' | 'NO_LADDER_SUPPLIED';
  intel: {
    total: number;
    integrity: 'INTACT' | 'VIOLATIONS_FOUND';
    canExecute: false;
    workers: 0;
    liveNotConnected: number;
    tripleUnknown: { triple: string; allUnknown: number }[];
    stateTuples: {
      records: number; distinct: number;
      sharedRecords: number; largestGroup: number;
    };
    rankAdjacency: {
      adjacentPairs: number; identicalTuplePairs: number;
      firstDiffering: Record<string, number>;
    };
    deniedSets: { records: number; distinct: number; fullRequired: number };
    violations: string[];
  };
  violations: string[];
  note: string;
}

export function dexIntelDepth5Packet(
  ladder?: DexQuoteLadderObservation,
): DexIntelDepth5Packet {
  const derivation = dex58CountDerivation();
  const p = derivation.snapshot.partition;
  const parked = dex58ParkedFlipPacket();
  const surface = dexObservationSurfaceCensus();
  const intel = intelEvidenceAudit();
  const quoteEvidence = ladder ? dexQuoteEvidenceDepth5(ladder) : null;

  const violations: string[] = [
    ...derivation.violations.map((v) => `derivation:${v}`),
    ...dex58ParkedFlipViolations(parked).map((v) => `parked:${v}`),
    ...dexObservationSurfaceViolations(surface).map((v) => `surface:${v}`),
    ...(ladder
      ? dexQuoteEvidenceDepth5Violations(ladder, quoteEvidence ?? undefined)
        .map((v) => `quote:${v}`)
      : []),
    ...intel.violations.map((v) => `intel:${v}`),
  ];
  const derivationPreserved =
    p.liveLeg === DEX58_RECORDED_DERIVATION.liveLeg
    && p.structured === DEX58_RECORDED_DERIVATION.structured
    && p.gatedOrNoFeed === DEX58_RECORDED_DERIVATION.gatedOrNoFeed
    && p.noLiveLeg === DEX58_RECORDED_DERIVATION.noLiveLeg
    && p.total === DEX58_RECORDED_DERIVATION.total;
  if (!derivationPreserved) violations.push('dex58-derivation-drift-from-53+2+3');
  if (parked.flipsApplied !== 0) violations.push('parked-flips-applied');
  if (intel.canExecute !== false || intel.workers !== 0)
    violations.push('intel-execution-surface');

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
    quoteEvidence,
    quoteEvidenceState: ladder
      ? 'MEASURED_FROM_SUPPLIED_LADDER' : 'NO_LADDER_SUPPLIED',
    intel: {
      total: intel.total,
      integrity: intel.integrity,
      canExecute: false,
      workers: 0,
      liveNotConnected: intel.seams.liveNotConnected,
      tripleUnknown: intel.tripleUnknown,
      stateTuples: intel.stateTuples,
      rankAdjacency: intel.rankAdjacency,
      deniedSets: intel.deniedSets,
      violations: intel.violations,
    },
    violations,
    note: 'Depth-5 evidence packet only: DEX58 partition re-derived (53+2+3=58 preserved or drift flagged), parked seats flagged with rulings owed and zero flips applied, quote evidence measured only from a supplied ladder, intel censuses are counts of recorded states. No execution, no returns, no recommendation.',
  };
}
