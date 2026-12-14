/** Earnings discovery seams + vault depth + ventures progress +
 *  STAR earnings summary (Wave 2 Lane 4, 2026-12-14, owner
 *  parallel-build mandate). Single home: web
 *  src/earnings-discovery-seams.ts is a shim; Expo mobile/tablet
 *  imports this same file — phone = tablet, no copy, no drift.
 *
 *  What this adds beneath the Track E engine contract
 *  (earnings-engine.ts, untouched): every BOT_SCAN_CATEGORY gets
 *  a named lawful-discovery pipeline seam — candidate source
 *  class, access class, cost class, provenance fields, fallback
 *  chain (primary + 2), cache TTL, down-state truth, and the
 *  probe-first registry step. A seam is a PIPELINE, not a mount:
 *  every candidate is NOT_CONNECTED until recorded in the
 *  registry for that lane and probed; naming a candidate is
 *  never coverage, and the Scanner/Feed stay NO_DATA until
 *  sourced discovery records real finds. No fake listings, no
 *  scraping bypass, no CAPTCHA/auth/paywall evasion, no signups,
 *  no keys. UNKNOWN never zero; qualitative bands only; counts
 *  51/58 live + 7 structured, modes 31, bots 58/58. Bots prepare,
 *  Daniel approves and signs. IndexedDB stays v3. */
import {
  BOT_SCAN_CATEGORIES, SCAM_CHECKS, VAULT_SECTIONS,
  scannerCounts, starCommandView,
  type BotScanCategory, type EarningsEngineRecord, type ScamCheck,
  type VaultSection,
} from './earnings-engine';
import {
  VENTURE_MISSIONS, VENTURE_TASKS, venturesSummary,
} from './earnings-ventures';
import type { MissionTask } from './mission-control';

// ------------------------------------------------- discovery seams
export type SeamAccess = 'KEYLESS_PUBLIC' | 'OWNER_RECORDS' | 'EVIDENCE_ONLY';
export type SeamCostClass = 'FREE' | 'FREE_WITH_LIMITS' | 'UNKNOWN';
export type SeamDownState = 'NOT_CONNECTED' | 'NO_DATA';

export interface DiscoverySeam {
  category: BotScanCategory;
  /** Lawful candidate source class — a class, never a claim of
   *  connection. Specific providers enter only via registry +
   *  probe, per the automatic-API workflow. */
  candidateSource: string;
  /** What it would observe — the subject itself, never a lens. */
  observes: string;
  access: SeamAccess;
  costClass: SeamCostClass;
  /** Fields every discovered row must carry before it may render
   *  in Scanner/Feed or pin. */
  provenanceFields: string[];
  /** Fallback chain after the candidate (primary + 2 rule). */
  fallback: string;
  cacheTtlSeconds: number;
  /** Truth state while the seam is down. */
  downState: SeamDownState;
  /** Probe/registry step required before any mount. */
  probeFirst: string;
  state: 'PIPELINE_DRAFT_NOT_CONNECTED';
}

const PROVENANCE = ['source', 'sourceUrlOrRecordId', 'discoveredBy', 'recordedAt', 'placeLabel'];
const FALLBACK = 'Recorded owner finds board → honest NO_DATA lane; never a synthesized listing.';
const PROBE = 'Registry-record the specific lawful provider for this lane, probe it keyless/public, verify terms allow the read, then mount behind owner review.';

const seam = (
  category: BotScanCategory, candidateSource: string, observes: string,
  access: SeamAccess = 'KEYLESS_PUBLIC', costClass: SeamCostClass = 'UNKNOWN',
  cacheTtlSeconds = 86400,
): DiscoverySeam => ({
  category, candidateSource, observes, access, costClass,
  provenanceFields: PROVENANCE, fallback: FALLBACK, cacheTtlSeconds,
  downState: 'NOT_CONNECTED', probeFirst: PROBE,
  state: 'PIPELINE_DRAFT_NOT_CONNECTED',
});

/** One seam per scan category. Candidate classes are lawful
 *  public/official routes only; marketplaces with no public API
 *  stay OWNER_RECORDS (Daniel pastes/records finds) rather than
 *  scraped. */
export const DISCOVERY_SEAMS: DiscoverySeam[] = [
  seam('HOUSES_FOR_RENT', 'Official housing-authority / public rental registries where published; owner-recorded listings otherwise', 'Rental houses offered, with recorded place'),
  seam('HOUSES_FOR_SALE', 'Public property-record / assessor datasets where published; owner-recorded listings otherwise', 'Houses offered for sale, with recorded place'),
  seam('APARTMENTS', 'Public housing registries where published; owner-recorded listings otherwise', 'Apartment buildings/units offered'),
  seam('HOTELS', 'Public lodging registries / official tourism datasets', 'Hotels offered or operating, recorded place only'),
  seam('CAMPGROUNDS', 'Official parks/recreation public datasets (e.g. federal recreation data)', 'Campgrounds and recreation sites'),
  seam('FARM_LAND', 'Public agricultural land datasets / county records where published', 'Farm land offered or recorded'),
  seam('RAW_LAND', 'Public parcel/assessor datasets where published', 'Raw land parcels recorded'),
  seam('VEHICLE_RENTAL', 'Owner-recorded fleet opportunities; public business registries as existence evidence', 'Vehicle-rental business opportunities', 'OWNER_RECORDS'),
  seam('BOAT_RENTAL', 'Owner-recorded marina/rental opportunities; public registries as existence evidence', 'Boat-rental opportunities', 'OWNER_RECORDS'),
  seam('RESTAURANTS', 'Public business/health-inspection registries as existence evidence; owner-recorded offers', 'Restaurants recorded or offered'),
  seam('ECOMMERCE', 'Owner-recorded store opportunities; platform public pages only where terms allow', 'E-commerce store opportunities', 'OWNER_RECORDS'),
  seam('WAREHOUSES', 'Public property/industrial datasets where published; owner-recorded offers', 'Warehouses offered or recorded'),
  seam('MANUFACTURING', 'Public business registries / official industry datasets as existence evidence', 'Manufacturing businesses recorded'),
  seam('AI_BUSINESSES', 'Owner-recorded proposals (build-it-ourselves, labelled PROPOSED)', 'AI business proposals, never listings', 'OWNER_RECORDS'),
  seam('DIGITAL_SERVICES', 'Owner-recorded service proposals (labelled PROPOSED)', 'Digital service proposals', 'OWNER_RECORDS'),
  seam('MOBILE_ASSETS', 'Owner-recorded mobile-asset opportunities', 'Mobile assets recorded', 'OWNER_RECORDS'),
  seam('GOLD', 'Keyless public spot-price feeds already governed in the API panel (price context only, never a holding)', 'Gold price context; holdings only from owner records', 'KEYLESS_PUBLIC', 'FREE_WITH_LIMITS', 3600),
  seam('SMALL_BUSINESSES', 'Public business registries as existence evidence; owner-recorded offers', 'Small businesses recorded or offered'),
  seam('DEVELOPMENT', 'Public planning/permits datasets where published', 'Development projects recorded in public permits'),
  seam('FRANCHISES', 'Official franchise disclosure documents (public filings) as evidence; owner review before any pursuit', 'Franchise offerings from public disclosures', 'EVIDENCE_ONLY'),
  seam('PARTNERSHIPS', 'Owner-recorded partnership proposals only', 'Partnership proposals', 'OWNER_RECORDS'),
  seam('SERVICES', 'Owner-recorded service opportunities', 'Service opportunities', 'OWNER_RECORDS'),
  seam('BUSINESSES', 'Public business registries as existence evidence; owner-recorded offers', 'Businesses recorded or offered'),
];

export const discoverySeamFor = (c: BotScanCategory): DiscoverySeam | null =>
  DISCOVERY_SEAMS.find((s) => s.category === c) ?? null;

/** Seam readiness is a qualitative band from recorded evidence
 *  only: no recorded finds = NO_DATA; recorded finds exist but
 *  seam unmounted = RECORDED_BASE_ONLY. A seam never reads
 *  CONNECTED from this contract — connection is a registry fact. */
export type SeamReadiness = 'NO_DATA' | 'RECORDED_BASE_ONLY';
export function seamReadiness(
  category: BotScanCategory,
  records: EarningsEngineRecord[],
): { readiness: SeamReadiness; recordedFinds: number; state: 'NOT_CONNECTED' } {
  const recordedFinds = records.filter((r) => r.source?.trim()).length;
  void category;
  return {
    readiness: recordedFinds === 0 ? 'NO_DATA' : 'RECORDED_BASE_ONLY',
    recordedFinds,
    state: 'NOT_CONNECTED',
  };
}

// ------------------------------------------------------ vault depth
export type ScamCheckState = 'NOT_RUN' | 'PASSED' | 'FLAGGED';
export type ChecklistBand = 'UNRUN' | 'PARTIAL' | 'COMPLETE' | 'FLAGGED';

export interface VaultAssessment {
  section: VaultSection;
  checklist: ChecklistBand;
  checksRun: number;
  checksTotal: number;
  flaggedChecks: ScamCheck[];
  /** Resurface gate: recorded funds + owner review + no flags +
   *  confidence not REJECTED/HIGH_RISK. Never auto-pursued. */
  resurfaceEligible: boolean;
  resurfaceReason: string;
}

export function vaultAssessment(
  rec: EarningsEngineRecord,
  scamStates: Partial<Record<ScamCheck, ScamCheckState>> = {},
  fundsRecorded = false,
  ownerReviewRecorded = false,
): VaultAssessment {
  const flaggedChecks = SCAM_CHECKS.filter((c) => scamStates[c] === 'FLAGGED');
  const checksRun = SCAM_CHECKS.filter((c) => scamStates[c] && scamStates[c] !== 'NOT_RUN').length;
  const checklist: ChecklistBand = flaggedChecks.length > 0 ? 'FLAGGED'
    : checksRun === 0 ? 'UNRUN'
    : checksRun < SCAM_CHECKS.length ? 'PARTIAL' : 'COMPLETE';
  const section: VaultSection = rec.confidence === 'REJECTED' ? 'REJECTED' : rec.vault;
  const blockers: string[] = [];
  if (!fundsRecorded) blockers.push('funds not recorded');
  if (!ownerReviewRecorded) blockers.push('owner review not recorded');
  if (flaggedChecks.length > 0) blockers.push(`scam checks flagged: ${flaggedChecks.join(', ')}`);
  if (rec.confidence === 'REJECTED' || rec.confidence === 'HIGH_RISK')
    blockers.push(`confidence ${rec.confidence}`);
  if (section === 'COMPLETED' || section === 'HISTORICAL')
    blockers.push(`section ${section} is terminal`);
  return {
    section, checklist, checksRun, checksTotal: SCAM_CHECKS.length, flaggedChecks,
    resurfaceEligible: blockers.length === 0,
    resurfaceReason: blockers.length === 0
      ? 'Recorded funds + owner review + clean checklist: may resurface to WATCHLIST for Daniel. Never auto-pursued.'
      : `Held in vault: ${blockers.join('; ')}.`,
  };
}

/** Vault census by section from recorded entries only. Empty
 *  vault reads NO_DATA per section, never a dressed-up zero. */
export function vaultCensus(records: EarningsEngineRecord[]) {
  const counts = scannerCounts(records);
  return {
    state: counts.state,
    sections: VAULT_SECTIONS.map((s) => ({
      section: s,
      recorded: counts.byVault[s],
      display: counts.state === 'NO_DATA' ? 'NO_DATA' : String(counts.byVault[s]),
    })),
  };
}

// ------------------------------------------------ ventures progress
/** Recorded progress as a qualitative band from task states.
 *  No percentage is computed or shown as truth; counts of
 *  recorded task states are measured facts. */
export type ProgressBand = 'NOT_STARTED' | 'IN_PROGRESS' | 'BLOCKED' | 'COMPLETE_RECORDED';

export function ventureProgress(tasks: MissionTask[]): {
  band: ProgressBand;
  recorded: { total: number; byStatus: Record<string, number> };
  awaitingDaniel: number;
} {
  const byStatus: Record<string, number> = {};
  for (const t of tasks) byStatus[t.status] = (byStatus[t.status] ?? 0) + 1;
  const done = tasks.filter((t) => /COMPLETE|DONE/.test(t.status)).length;
  const blocked = tasks.filter((t) => /BLOCKED|LOCKED/.test(t.status)).length;
  const active = tasks.filter((t) => /PROGRESS|ACTIVE|READY/.test(t.status)).length;
  const band: ProgressBand = tasks.length > 0 && done === tasks.length ? 'COMPLETE_RECORDED'
    : blocked > 0 && active === 0 && done === 0 ? 'BLOCKED'
    : done > 0 || active > 0 ? 'IN_PROGRESS' : 'NOT_STARTED';
  return {
    band,
    recorded: { total: tasks.length, byStatus },
    awaitingDaniel: tasks.filter((t) => t.requiresDanielApproval).length,
  };
}

// ------------------------------------------- STAR earnings summary
/** STAR Command View earnings summary seam: one honest reading
 *  across scanner, vault, ventures, and discovery seams. Every
 *  figure derives from recorded records; empty inputs read
 *  NO_DATA, never zero-as-achievement. */
export function starEarningsSummary(
  records: EarningsEngineRecord[],
  todayIsoDate: string,
) {
  const counts = scannerCounts(records);
  const star = starCommandView(records, todayIsoDate);
  const ventures = venturesSummary();
  const progress = ventureProgress(VENTURE_TASKS);
  return {
    state: counts.state,
    recordedToday: star.recordedToday,
    scanner: {
      total: counts.total, pins: counts.pins,
      display: counts.state === 'NO_DATA' ? 'NO_DATA · NO_PINS' : `${counts.total} recorded · ${counts.pins} pinned`,
    },
    vault: vaultCensus(records),
    discoverySeams: {
      lanes: DISCOVERY_SEAMS.length,
      connected: 0,
      display: 'NOT_CONNECTED — seams drafted, no lawful source mounted yet; Scanner/Feed NO_DATA until sourced discovery.',
    },
    ventures: {
      summary: ventures,
      missions: VENTURE_MISSIONS.length,
      progressBand: progress.band,
      awaitingDaniel: progress.awaitingDaniel,
    },
    law: 'Bots prepare and recommend; Daniel approves, decides, and signs. No execution anywhere in Earnings.',
  };
}

export const EARNINGS_SEAM_LAWS = [
  'A discovery seam is a pipeline draft, never coverage: NOT_CONNECTED until registry-recorded + probed + owner-reviewed.',
  'Lawful sources only; marketplaces without a public API are OWNER_RECORDS, never scraped.',
  'Scanner/Feed/Vault read NO_DATA until sourced records exist; absence never renders green or as achievement-zero.',
  'Vault resurface needs recorded funds + recorded owner review + clean scam checklist; never auto-pursued.',
  'Ventures progress is a qualitative band from recorded task states; no percentage-as-truth.',
  'STAR summary derives only from recorded records; bots prepare, Daniel approves and signs.',
] as const;
