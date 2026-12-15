/** Earnings World Engine expansion (Track E, Daniel 2026-12-13
 *  9:34 PM + worldwide-opportunity, build-it-ourselves, and
 *  Trust & Verification upgrades; screens first). Single home:
 *  web src/earnings-engine.ts is a shim; Expo mobile/tablet
 *  imports this same file — no copy, no drift.
 *
 *  Doctrine in one breath: Earnings is EVERY opportunity the
 *  bots lawfully find worldwide — not only what Daniel owns.
 *  Discovery records; it never invents. A pin exists only for a
 *  sourced record with provenance and a real recorded location
 *  (D4 untouched; canonical Earnings 20 untouched — this layer
 *  sits beneath them). No invented listings, counts,
 *  opportunities, income, APY, guarantees, or 0-100 scores:
 *  intelligence is qualitative bands, UNKNOWN is never zero,
 *  and absence states never render green. Green is owned
 *  VERIFIED / recorded verified profit only; red is CONFIRMED
 *  active time-sensitive only (never density alone). Trust &
 *  Verification INTEGRATES the existing Bot Verification
 *  Pipeline (bot-verification-pipeline.ts) — it does not
 *  duplicate it: confidence here is a qualitative reading of
 *  that pipeline's state + evidence, premium presentation only
 *  after verification, and no single bot can approve anything.
 *  Bots prepare and recommend; Daniel approves, decides, and
 *  signs. No execution, signing, spending, or keys anywhere. */
import {
  VERIFICATION_STAGES,
  type VerificationStage,
  type VerificationState,
} from './bot-verification-pipeline';
import { hasRecordProvenance } from './earnings-world';

// ------------------------------------------------------- zoom ladder
/** World Earnings Map zoom ladder, widest to deepest. Zooming
 *  narrows recorded scope; it never manufactures pins. A level
 *  with no sourced recorded locations reads NO_PINS. */
export const EARNINGS_ZOOM_LADDER = [
  'WORLD', 'CONTINENT', 'COUNTRY', 'STATE', 'COUNTY', 'CITY',
  'TOWN', 'NEIGHBORHOOD', 'STREET', 'PROPERTY_BUSINESS',
] as const;
export type EarningsZoomLevel = (typeof EARNINGS_ZOOM_LADDER)[number];

export interface ZoomLevelRule {
  level: EarningsZoomLevel;
  label: string;
  /** What a recorded location must carry to appear at this level. */
  requires: string;
  emptyState: 'NO_PINS';
}

export const EARNINGS_ZOOM_RULES: ZoomLevelRule[] = EARNINGS_ZOOM_LADDER.map(
  (level) => ({
    level,
    label: level === 'PROPERTY_BUSINESS' ? 'Property / Business'
      : level.charAt(0) + level.slice(1).toLowerCase(),
    requires: level === 'WORLD'
      ? 'Recorded locations only — unsourced places never pin.'
      : `Recorded ${level.toLowerCase().replace('_', '/')} identity with provenance on the record; otherwise NO_PINS.`,
    emptyState: 'NO_PINS' as const,
  }),
);

/** Texas is a STRUCTURE example only: the ladder shape a state
 *  drill-down takes. It carries no listings, counts, or
 *  opportunities — every level is NO_PINS until sourced records
 *  exist. */
export const TEXAS_STRUCTURE_EXAMPLE = {
  label: 'Texas (structure example only)',
  path: ['WORLD', 'CONTINENT', 'COUNTRY', 'STATE'] as EarningsZoomLevel[],
  place: 'Texas, United States',
  state: 'NO_PINS' as const,
  note: 'Shape of a state drill-down only. No Texas listings, counts, or opportunities are recorded or implied.',
};

// ---------------------------------------------------------- pin types
/** Earnings pin type registry. A type is a classification, not
 *  a claim: pins of any type exist only from sourced records
 *  with provenance + real recorded location. */
export const EARNINGS_PIN_TYPES = [
  'RENTAL_HOUSE', 'HOTEL', 'FARM', 'RESTAURANT', 'CAR_RENTAL',
  'BOAT_RENTAL', 'AMAZON_STORE', 'SHOPIFY_STORE', 'WAREHOUSE',
  'FACTORY', 'DIAMOND', 'GOLD', 'LAND', 'APARTMENT',
  'MOBILE_ASSET', 'AI_BUSINESS',
] as const;
export type EarningsPinType = (typeof EARNINGS_PIN_TYPES)[number];

export const EARNINGS_PIN_TYPE_LABELS: Record<EarningsPinType, string> = {
  RENTAL_HOUSE: 'Rental house', HOTEL: 'Hotel', FARM: 'Farm',
  RESTAURANT: 'Restaurant', CAR_RENTAL: 'Car rental',
  BOAT_RENTAL: 'Boat rental', AMAZON_STORE: 'Amazon store',
  SHOPIFY_STORE: 'Shopify store', WAREHOUSE: 'Warehouse',
  FACTORY: 'Factory', DIAMOND: 'Diamond', GOLD: 'Gold',
  LAND: 'Land', APARTMENT: 'Apartment',
  MOBILE_ASSET: 'Mobile asset', AI_BUSINESS: 'AI business',
};

// ---------------------------------------------- discovery + ownership
/** Discovery layer (map colour law). Green is owned VERIFIED
 *  only; blue potential; amber investigating; red urgent =
 *  CONFIRMED active time-sensitive only. Absence never green. */
export const DISCOVERY_LAYERS = [
  'OWNED', 'POTENTIAL', 'INVESTIGATING', 'URGENT',
] as const;
export type DiscoveryLayer = (typeof DISCOVERY_LAYERS)[number];

export const DISCOVERY_LAYER_RULES: Record<DiscoveryLayer, {
  label: string; colour: string; gate: string;
}> = {
  OWNED: { label: 'Owned', colour: '#32D74B',
    gate: 'Green only when ownership is VERIFIED on the record. Unverified ownership is never green.' },
  POTENTIAL: { label: 'Potential', colour: '#00B7FF',
    gate: 'Sourced opportunity found worldwide; not owned, not verified income.' },
  INVESTIGATING: { label: 'Investigating', colour: '#FFB020',
    gate: 'Under active bot investigation with provenance; findings not yet verified.' },
  URGENT: { label: 'Urgent', colour: '#FF3B30',
    gate: 'Red only for CONFIRMED active time-sensitive items. Density, age, or excitement never make red.' },
};

/** Ownership badges. PRODUCING_INCOME only from recorded
 *  verified income (green profits law) — never projected. */
export const OWNERSHIP_BADGES = [
  'OWNED', 'OPPORTUNITY_FOUND', 'UNDER_INVESTIGATION',
  'PROPOSED_PROJECT', 'IN_DEVELOPMENT', 'PRODUCING_INCOME',
] as const;
export type OwnershipBadge = (typeof OWNERSHIP_BADGES)[number];

export const OWNERSHIP_BADGE_LABELS: Record<OwnershipBadge, string> = {
  OWNED: 'Owned', OPPORTUNITY_FOUND: 'Opportunity Found',
  UNDER_INVESTIGATION: 'Under Investigation',
  PROPOSED_PROJECT: 'Proposed Project',
  IN_DEVELOPMENT: 'In Development',
  PRODUCING_INCOME: 'Producing Income',
};

// ------------------------------------------------- build-it-ourselves
/** Build-it-ourselves layer: bots may recommend creating what
 *  does not exist yet, always labelled PROPOSED. A proposal is
 *  not a listing, not owned, and earns nothing until Daniel
 *  approves, it is built, and income is recorded verified. */
export const BUILD_PATH = [
  'LAND_FOUND', 'BUY', 'BUILD', 'OPERATE', 'EARN',
] as const;
export type BuildPathStep = (typeof BUILD_PATH)[number];

export const BUILDABLE_KINDS = [
  'HOUSES', 'APARTMENTS', 'HOTELS', 'WAREHOUSES', 'FARMS',
  'RESTAURANTS', 'MANUFACTURING', 'ROBOTICS',
] as const;
export type BuildableKind = (typeof BUILDABLE_KINDS)[number];

export const BUILD_LAYER_RULE =
  'PROPOSED until Daniel approves each step. BUY/BUILD/OPERATE never happen autonomously; EARN only from recorded verified income.';

// ------------------------------------------------------- intelligence
/** Qualitative bands only. No numeric score, percent, APY, or
 *  guarantee field exists in this contract. UNKNOWN never zero. */
export const QUALITATIVE_BANDS = [
  'UNKNOWN', 'LOW', 'MEDIUM', 'HIGH', 'EXCEPTIONAL',
] as const;
export type QualitativeBand = (typeof QUALITATIVE_BANDS)[number];

export const INTELLIGENCE_DIMENSIONS = [
  'PROJECTED_INCOME', 'STARTUP_COST', 'RISK', 'COMPETITION',
  'EXPANSION', 'AUTOMATION', 'ROI', 'PAYBACK', 'PROFIT',
  'DIFFICULTY', 'PRIORITY', 'BOT_RECOMMENDATION',
] as const;
export type IntelligenceDimension = (typeof INTELLIGENCE_DIMENSIONS)[number];

export type OpportunityIntelligence = Record<IntelligenceDimension, QualitativeBand>;

export const unknownIntelligence = (): OpportunityIntelligence =>
  Object.fromEntries(INTELLIGENCE_DIMENSIONS.map((d) => [d, 'UNKNOWN'])) as OpportunityIntelligence;

// ---------------------------------------------------------- ecosystem
/** Ecosystem view: a PLANNED chain. Arrows are design intent,
 *  not recorded connections; a link lights only when a recorded
 *  connection with provenance exists. */
export const ECOSYSTEM_CHAIN = [
  'LAND', 'FARM', 'FOOD', 'RESTAURANT', 'REVENUE', 'MORE_LAND',
  'HOUSES', 'RENTAL', 'HOTELS', 'TOURISM', 'MANUFACTURING',
] as const;
export const ECOSYSTEM_STATE = 'PLANNED' as const;

// ---------------------------------------------------- bot scan lanes
/** Lawful discovery categories STAR + Earnings bots scan.
 *  Official/permitted sources only, provenance on every record,
 *  owner review before anything is pursued. No scraping bypass,
 *  no CAPTCHA/auth/paywall evasion, no fake listings. */
export const BOT_SCAN_CATEGORIES = [
  'HOUSES_FOR_RENT', 'HOUSES_FOR_SALE', 'APARTMENTS', 'HOTELS',
  'CAMPGROUNDS', 'FARM_LAND', 'RAW_LAND', 'VEHICLE_RENTAL',
  'BOAT_RENTAL', 'RESTAURANTS', 'ECOMMERCE', 'WAREHOUSES',
  'MANUFACTURING', 'AI_BUSINESSES', 'DIGITAL_SERVICES',
  'MOBILE_ASSETS', 'GOLD', 'SMALL_BUSINESSES', 'DEVELOPMENT',
  'FRANCHISES', 'PARTNERSHIPS', 'SERVICES', 'BUSINESSES',
] as const;
export type BotScanCategory = (typeof BOT_SCAN_CATEGORIES)[number];

export const SCAN_LAW =
  'Lawful sources only, provenance + owner review on every record. No bypass, no fake activity; a scan lane with no connected lawful source reads NOT_CONNECTED.';

// ------------------------------------------- trust & verification
/** Confidence is a qualitative reading of the EXISTING Bot
 *  Verification Pipeline state + evidence — never a percent,
 *  never a second pipeline. Premium presentation (featured /
 *  premium pin treatment) only after verification. */
export const CONFIDENCE_LEVELS = [
  'VERIFIED', 'LIKELY', 'UNCONFIRMED', 'HIGH_RISK', 'REJECTED',
] as const;
export type ConfidenceLevel = (typeof CONFIDENCE_LEVELS)[number];

export const CONFIDENCE_RULES: Record<ConfidenceLevel, string> = {
  VERIFIED: 'Pipeline VERIFIED or beyond with two independent evidence references. Premium presentation allowed only from here.',
  LIKELY: 'Reputation/analysis/risk stages passed with sourced evidence; verification incomplete. No premium treatment.',
  UNCONFIRMED: 'Discovered with provenance only. The honest default; never dressed up.',
  HIGH_RISK: 'Risk assessed HIGH or scam checks flagged. Shown plainly, never premium, red only if CONFIRMED active time-sensitive.',
  REJECTED: 'Rejected in pipeline / by Daniel. Kept in the Vault as Rejected/Historical with provenance; never resurfaced as live.',
};

export function confidenceFor(
  state: VerificationState,
  evidenceCount: number,
  riskBand: QualitativeBand = 'UNKNOWN',
  scamFlagged = false,
): ConfidenceLevel {
  if (state === 'REJECTED') return 'REJECTED';
  if (scamFlagged || riskBand === 'HIGH') return 'HIGH_RISK';
  const idx = (VERIFICATION_STAGES as readonly string[]).indexOf(state);
  const verifiedIdx = VERIFICATION_STAGES.indexOf('VERIFIED');
  if (idx >= verifiedIdx && evidenceCount >= 2) return 'VERIFIED';
  if (idx >= VERIFICATION_STAGES.indexOf('REPUTATION_CHECKED')) return 'LIKELY';
  return 'UNCONFIRMED';
}

export const premiumAllowed = (c: ConfidenceLevel): boolean => c === 'VERIFIED';

/** Scam checks run before any premium or pursuit. A failed or
 *  unrun check is named, never assumed passed. */
export const SCAM_CHECKS = [
  'SELLER_IDENTITY', 'OWNERSHIP_OR_RIGHT_TO_SELL', 'PRICE_SANITY',
  'DUPLICATE_LISTING', 'PAYMENT_RAIL_SAFETY', 'SOURCE_REPUTATION',
  'DOCUMENT_CONSISTENCY', 'TOO_GOOD_TO_BE_TRUE',
] as const;
export type ScamCheck = (typeof SCAM_CHECKS)[number];

/** Multi-bot chain: Discovery > Research > Verification > Risk
 *  > STAR, staffed by canonical Tribe principals (assignments,
 *  never renames; Angels are a separate registry). No single
 *  bot approves — approval is Daniel's alone. */
export const VERIFICATION_CHAIN = [
  'DISCOVERY', 'RESEARCH', 'VERIFICATION', 'RISK', 'STAR',
] as const;
export const CHAIN_LAW =
  'Each step is a different recorded actor where possible; the discoverer never verifies its own find alone, and no bot approves — Daniel only.';

// --------------------------------------------------------- workflow
/** Opportunity workflow. No jumps: each state is entered only
 *  from its predecessor, APPROVED is Daniel only. */
export const OPPORTUNITY_WORKFLOW = [
  'DISCOVERED', 'INVESTIGATING', 'VERIFYING', 'RISK_REVIEW',
  'APPROVED', 'WATCHLIST', 'PURSUED',
] as const;
export type OpportunityWorkflowState = (typeof OPPORTUNITY_WORKFLOW)[number];

export function workflowTransitionAllowed(
  from: OpportunityWorkflowState,
  to: OpportunityWorkflowState,
  actor: string,
): { ok: boolean; reason: string } {
  const fi = OPPORTUNITY_WORKFLOW.indexOf(from);
  const ti = OPPORTUNITY_WORKFLOW.indexOf(to);
  if (ti !== fi + 1)
    return { ok: false, reason: `No jumps: ${from} -> ${to} skips the governed workflow.` };
  if (to === 'APPROVED' && actor !== 'Daniel')
    return { ok: false, reason: 'APPROVED is Daniel only. Bots prepare; Daniel approves.' };
  if (to === 'PURSUED' && actor !== 'Daniel')
    return { ok: false, reason: 'PURSUED follows Daniel approval only; bots never pursue alone.' };
  return { ok: true, reason: 'Sequential governed transition.' };
}

// ------------------------------------------------------------- vault
/** Opportunity Vault: permanent provenance. Records are kept,
 *  never deleted to look clean; a vaulted opportunity
 *  resurfaces only when funds are RECORDED (never assumed). */
export const VAULT_SECTIONS = [
  'ACTIVE', 'WATCHLIST', 'FUTURE', 'HIGH_CAPITAL', 'REJECTED',
  'HISTORICAL', 'COMPLETED',
] as const;
export type VaultSection = (typeof VAULT_SECTIONS)[number];

export const VAULT_LAW =
  'Permanent provenance; resurface only when funds are recorded on the record, and only back through owner review — never auto-pursued.';

// ---------------------------------------------------------- heat map
/** Heat map = measured density of recorded pins only. No
 *  recorded pins = UNKNOWN (never a fake glow); red is never
 *  density alone — red stays CONFIRMED active time-sensitive. */
export function heatState(recordedPinCount: number | null): 'UNKNOWN' | 'MEASURED' {
  return recordedPinCount === null ? 'UNKNOWN' : 'MEASURED';
}

// ------------------------------------------------------------ record
/** One recorded earnings opportunity in this layer. Counts in
 *  every panel/feed derive from records like these and nothing
 *  else; the store starts empty, so panels honestly read
 *  NO_PINS / NO_DATA until discovery records real finds. */
export interface EarningsEngineRecord {
  id: string;
  title: string;
  pinType: EarningsPinType;
  badge: OwnershipBadge;
  layer: DiscoveryLayer;
  workflow: OpportunityWorkflowState;
  vault: VaultSection;
  confidence: ConfidenceLevel;
  intelligence: OpportunityIntelligence;
  /** Provenance — required, never backfilled. */
  source: string;
  discoveredBy: string; // STAR / canonical Tribe / Daniel
  recordedAt: string;
  placeLabel?: string;
  lat?: number;
  lon?: number;
  zoomLevel?: EarningsZoomLevel;
  /** Only recorded verified income may set this. */
  verifiedIncomeRecorded?: boolean;
  ownershipVerified?: boolean;
  confirmedUrgent?: boolean;
}

/** A record pins only with provenance + real recorded location.
 *  Unsourced = NO_PINS, always. */
export function enginePinFor(
  rec: EarningsEngineRecord,
): { lat: number; lon: number } | null {
  // D5: the one shared provenance gate (source + recordedAt).
  if (!hasRecordProvenance(rec)) return null;
  if (typeof rec.lat !== 'number' || typeof rec.lon !== 'number') return null;
  if (!Number.isFinite(rec.lat) || !Number.isFinite(rec.lon)) return null;
  if (rec.lat < -90 || rec.lat > 90 || rec.lon < -180 || rec.lon > 180) return null;
  return { lat: rec.lat, lon: rec.lon };
}

/** Colour-law guard: the layer a record may render as. Green
 *  OWNED requires verified ownership; red URGENT requires
 *  confirmed time-sensitive; PRODUCING_INCOME requires recorded
 *  verified income. Anything else is demoted honestly. */
export function renderLayerFor(rec: EarningsEngineRecord): DiscoveryLayer {
  if (rec.layer === 'OWNED' && !rec.ownershipVerified) return 'POTENTIAL';
  if (rec.layer === 'URGENT' && !rec.confirmedUrgent) return 'INVESTIGATING';
  return rec.layer;
}

export function badgeAllowed(rec: EarningsEngineRecord): boolean {
  if (rec.badge === 'PRODUCING_INCOME') return rec.verifiedIncomeRecorded === true;
  if (rec.badge === 'OWNED') return rec.ownershipVerified === true;
  return true;
}

// ------------------------------------------------- scanner + feed
/** Opportunity Scanner + Bot Discovery Feed: recorded counts
 *  only. Clicking a count/card jumps to the map seam
 *  (jumpToMap) — the panel never invents a destination. */
export interface ScannerCounts {
  total: number;
  byLayer: Record<DiscoveryLayer, number>;
  byBadge: Record<OwnershipBadge, number>;
  byConfidence: Record<ConfidenceLevel, number>;
  byVault: Record<VaultSection, number>;
  pins: number;
  state: 'NO_DATA' | 'RECORDED';
}

export function scannerCounts(records: EarningsEngineRecord[]): ScannerCounts {
  const zero = <T extends string>(keys: readonly T[]) =>
    Object.fromEntries(keys.map((k) => [k, 0])) as Record<T, number>;
  const counts: ScannerCounts = {
    total: records.length,
    byLayer: zero(DISCOVERY_LAYERS),
    byBadge: zero(OWNERSHIP_BADGES),
    byConfidence: zero(CONFIDENCE_LEVELS),
    byVault: zero(VAULT_SECTIONS),
    pins: 0,
    state: records.length === 0 ? 'NO_DATA' : 'RECORDED',
  };
  for (const rec of records) {
    counts.byLayer[renderLayerFor(rec)] += 1;
    counts.byBadge[rec.badge] += 1;
    counts.byConfidence[rec.confidence] += 1;
    counts.byVault[rec.vault] += 1;
    if (enginePinFor(rec)) counts.pins += 1;
  }
  return counts;
}

export interface DiscoveryFeedFilter {
  layer?: DiscoveryLayer;
  badge?: OwnershipBadge;
  confidence?: ConfidenceLevel;
  pinType?: EarningsPinType;
  vault?: VaultSection;
}

export function discoveryFeed(
  records: EarningsEngineRecord[],
  filter: DiscoveryFeedFilter = {},
): EarningsEngineRecord[] {
  return records.filter((r) =>
    (!filter.layer || renderLayerFor(r) === filter.layer) &&
    (!filter.badge || r.badge === filter.badge) &&
    (!filter.confidence || r.confidence === filter.confidence) &&
    (!filter.pinType || r.pinType === filter.pinType) &&
    (!filter.vault || r.vault === filter.vault));
}

/** STAR Command View: recorded-today counts + qualitative
 *  priority ranking. Ranking is by recorded priority band only
 *  (UNKNOWN last); no numeric score is computed or shown. */
export function starCommandView(
  records: EarningsEngineRecord[],
  todayIsoDate: string,
): { recordedToday: number; ranked: EarningsEngineRecord[]; state: 'NO_DATA' | 'RECORDED' } {
  const order: QualitativeBand[] = ['EXCEPTIONAL', 'HIGH', 'MEDIUM', 'LOW', 'UNKNOWN'];
  const ranked = [...records].sort(
    (a, b) => order.indexOf(a.intelligence.PRIORITY) - order.indexOf(b.intelligence.PRIORITY),
  );
  return {
    recordedToday: records.filter((r) => r.recordedAt.startsWith(todayIsoDate)).length,
    ranked,
    state: records.length === 0 ? 'NO_DATA' : 'RECORDED',
  };
}

// ------------------------------------------------- intelligence system
/** Opportunity Intelligence System flow, screens first:
 *  Map > Feed > Verification > Risk > Vault > Action Planner.
 *  The Action Planner prepares steps for Daniel; it never
 *  executes, signs, or spends. */
export const OIS_FLOW = [
  'MAP', 'FEED', 'VERIFICATION', 'RISK', 'VAULT', 'ACTION_PLANNER',
] as const;

export const EARNINGS_ENGINE_LAWS = [
  'Worldwide opportunity discovery, not owned-only; badges say which.',
  'Pins only from sourced records with provenance + real recorded location; otherwise NO_PINS.',
  'D4 and canonical Earnings 20 untouched; this layer sits beneath them.',
  'Green = owned VERIFIED / recorded verified profit only. Red = CONFIRMED active time-sensitive only. Absence never green.',
  'Qualitative bands only; UNKNOWN never zero; no scores, percents, APY, or guarantees.',
  'PROPOSED build-it-ourselves recommendations are labelled proposals, never listings.',
  'Trust integrates the Bot Verification Pipeline; premium only after verification; no single bot approves.',
  'Workflow has no jumps; APPROVED and PURSUED are Daniel only.',
  'Vault keeps permanent provenance; resurface only on recorded funds + owner review.',
  'Heat map is measured recorded density only, UNKNOWN otherwise; red is not density.',
  'Lawful discovery only: no bypass, no fake listings/activity; bots prepare, Daniel signs.',
] as const;
