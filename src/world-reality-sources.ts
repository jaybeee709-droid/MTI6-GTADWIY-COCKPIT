/* World-reality sources + tracker discovery + Angel coverage
 * register (Lane D, 2026-12-30, base c4fbd33).
 *
 * REPO-FIRST (checked before building, cited per row below):
 * - src/global-databases.ts: Mobility Database CATALOG (per-agency
 *   terms), agency GTFS/GTFS-RT incl. MTA WIRED, OpenSky CATALOG
 *   (keyed row; research/personal terms; gateway 502), MarineTraffic
 *   FADED paid (licence UNKNOWN in repo).
 * - src/miss-nothing-checklist.ts: Mobility+MTA combined row WIRED,
 *   OpenSky OWED, MarineTraffic TAP_QUEUE (owner tap #58,
 *   PAID_RULING), Google Maps/Places AVOID (billing/card gate).
 * - src/transport-live-layers.ts: Mobility Database KEYLESS_CATALOG
 *   (CC0 metadata, catalog-only), MTA GTFS-RT KEYLESS_WIRED but
 *   PREDICTED_ARRIVAL not positions (feed bytes CONNECTION_TESTED
 *   2026-12-27), MTA Bus FADED_TAP_QUEUE (keyless path unverified),
 *   OpenSky KEYLESS_CATALOG anonymous (502 UPSTREAM_ERROR
 *   2026-12-27, not retried).
 * - VesselFinder / Uber Direct / DoorDash Drive: NO row in those
 *   three files at base c4fbd33 (grep 2026-12-30) — added here as
 *   DISCOVERED/faded only, licence UNKNOWN, nothing verified live.
 *
 * LAWS: catalog != wired != live; a catalog row is discovery, never
 * a vehicle/place painted. Keyed/partner/paid = faded + owner tap
 * queue, inert, NO signup/key-fetch/partner application by Muse.
 * Licence UNKNOWN stays UNKNOWN until terms are read. Public or
 * owner-authorized data only — never worker commute, driver,
 * passenger, customer, patient or other private-person tracking.
 * CAN_EXECUTE=false: nothing here dispatches, orders, or moves
 * anything; Uber Direct / DoorDash Drive are partner seams for the
 * owner's own authorized merchant orders only, if ever ruled in. */

export const WORLD_REALITY_CAN_EXECUTE = false as const;
export const WORLD_REALITY_DATE = '2026-12-30' as const;
export const WORLD_REALITY_BASE = 'c4fbd33' as const;
export const WORLD_REALITY_CHECKED_FILES = [
  'src/global-databases.ts',
  'src/miss-nothing-checklist.ts',
  'src/transport-live-layers.ts',
] as const;

/* ------------------------------------------------------------------ */
/* 1. Source registry additions                                        */
/* ------------------------------------------------------------------ */

/** How access is obtained. 'catalog' = a discovery index, not data. */
export type SourceAuthClass =
  | 'keyless' | 'catalog' | 'keyed' | 'partner' | 'paid';

/** wired = dated repo evidence; catalog = listed/discovery only;
 *  faded-tap = inert until owner tap/ruling; do-not-get = refused. */
export type SourceStatus =
  | 'wired' | 'catalog' | 'faded-tap' | 'do-not-get';

export interface WorldRealitySource {
  id: string;
  label: string;
  operator: string;
  /** What information it carries (never more than evidenced). */
  info: string;
  coverage: string;
  authClass: SourceAuthClass;
  /** Auth detail: anonymous limits, billing gate, partner approval… */
  authNote: string;
  /** Exact licence where repo-verified, else UNKNOWN — never guessed. */
  licence: string;
  status: SourceStatus;
  /** Existing status in the checked repo files, cited. */
  repoEvidence: string;
  /** Faded rows: the owner's one tap/ruling. Wired/catalog: next step. */
  tapStep: string;
  /** True only for faded-tap rows awaiting the owner. */
  ownerTapQueue: boolean;
  signupByClaude: false;
  canExecute: false;
}

const S = (s: Omit<WorldRealitySource, 'signupByClaude' | 'canExecute'>):
  WorldRealitySource => ({ ...s, signupByClaude: false, canExecute: false });

export const WORLD_REALITY_SOURCES: WorldRealitySource[] = [
  S({ id: 'mobility-database', label: 'Mobility Database',
    operator: 'MobilityData',
    info: 'GTFS / GTFS-RT feed catalog (feed discovery metadata); a catalog row is not a schedule, arrival, or vehicle position',
    coverage: 'global feed index (8,204 GTFS feeds in repo note); per-agency coverage only where a feed is published',
    authClass: 'catalog',
    authNote: 'catalog access keyless in repo triage; each discovered agency feed carries its own auth',
    licence: 'CC0 catalog metadata (transport cite); per-agency feed terms govern any feed downloaded',
    status: 'catalog',
    repoEvidence: 'global-databases CATALOG; transport-live-layers KEYLESS_CATALOG/CATALOG_ONLY; miss-nothing combined Mobility+MTA row WIRED (split here: catalog != wired feed)',
    tapStep: 'No owner tap. Discover an agency feed here, then probe that feed itself (terms + dated test) before anything paints.',
    ownerTapQueue: false }),
  S({ id: 'mta', label: 'MTA (NYC transit feeds)',
    operator: 'Metropolitan Transportation Authority (MTA)',
    info: 'GTFS schedule + GTFS-RT subway/LIRR/Metro-North PREDICTED arrivals (not live train positions); MTA Bus vehicle positions are a separate, unverified leg',
    coverage: 'New York City subway and bus, LIRR, Metro-North — NYC region only, never global transit',
    authClass: 'keyless',
    authNote: 'GTFS-RT rail leg keyless/wired in repo; exact keyless MTA Bus path unverified in repo (guardian note)',
    licence: 'per-agency terms (repo); exact licence text UNKNOWN — read before reuse beyond display',
    status: 'wired',
    repoEvidence: 'transport-live-layers mta-gtfs-rt KEYLESS_WIRED/PREDICTED_ARRIVAL, feed bytes CONNECTION_TESTED 2026-12-27, gateway mta.gtfsRt; mta-bus FADED_TAP_QUEUE; global-databases agency GTFS/GTFS-RT WIRED; miss-nothing combined row WIRED',
    tapStep: 'None for predicted arrivals. Bus positions: owner tap to verify keyless path or sign up for the bus key via secure box, then dated probe — no train/bus painted from predicted arrivals.',
    ownerTapQueue: false }),
  S({ id: 'opensky', label: 'OpenSky Network',
    operator: 'OpenSky Network',
    info: 'ADS-B aircraft state vectors (observed positions where receivers hear them)',
    coverage: 'global receiver coverage with holes (oceans/poles = NO_DATA); anonymous quota small',
    authClass: 'keyless',
    authNote: 'anonymous keyless leg catalogued; registered/account quota is a keyed upgrade = owner tap, not signed up',
    licence: 'research/personal terms (repo) — not a blanket commercial licence',
    status: 'catalog',
    repoEvidence: 'global-databases CATALOG (keyed row, gateway 502); miss-nothing OWED (single-bbox recheck); transport-live-layers KEYLESS_CATALOG, gateway opensky.states 502 UPSTREAM_ERROR 2026-12-27 not retried; adsb.lol carries wired planes',
    tapStep: 'One later single-bbox recheck only; 429 is a hard stop. Account/quota upgrade only by owner tap via secure box.',
    ownerTapQueue: false }),
  S({ id: 'marinetraffic', label: 'MarineTraffic',
    operator: 'MarineTraffic',
    info: 'AIS vessel positions/history database (public MMSI unit data; no crew/person data)',
    coverage: 'global AIS where receivers/partners report; coverage completeness UNKNOWN until terms/coverage read',
    authClass: 'paid',
    authNote: 'keyed/paid tiers; no key fetch, trial, or card without an owner ruling naming provider + ceiling',
    licence: 'UNKNOWN in repo — unverified, do not assume redistribution/display rights',
    status: 'faded-tap',
    repoEvidence: 'global-databases FADED paid, licence UNKNOWN; miss-nothing TAP_QUEUE, owner tap #58 [PAID_RULING]; absent from transport-live-layers feed catalog',
    tapStep: 'Owner ruling first (provider + ceiling + licence read), then owner signup/key via secure box, then dated probe. Faded/inert until then.',
    ownerTapQueue: true }),
  S({ id: 'vesselfinder', label: 'VesselFinder',
    operator: 'VesselFinder',
    info: 'AIS vessel tracking / vessel database (public MMSI unit data; no crew/person data)',
    coverage: 'global AIS claimed by category; actual coverage/refresh UNKNOWN — unverified in repo',
    authClass: 'paid',
    authNote: 'keyed/paid API class assumed for safety until terms read; no signup/key fetch by Muse',
    licence: 'UNKNOWN — not read in repo; display/redistribution rights unverified',
    status: 'faded-tap',
    repoEvidence: 'NO row in global-databases / miss-nothing-checklist / transport-live-layers at c4fbd33 (grep 2026-12-30) — DISCOVERED here only, never verified live',
    tapStep: 'Owner tap queue: read terms/licence + price first, owner ruling naming provider + ceiling, owner signup/key via secure box, dated probe. Faded/inert until then.',
    ownerTapQueue: true }),
  S({ id: 'google-places', label: 'Google Places',
    operator: 'Google',
    info: 'Place/POI search and place details (business/place data, not live tracking)',
    coverage: 'global places database; exact coverage/fields UNKNOWN in repo',
    authClass: 'keyed',
    authNote: 'API key with billing/card gate (repo AVOID row); no key, card, or workaround',
    licence: 'UNKNOWN in repo — provider terms not read; caching/display limits unverified',
    status: 'do-not-get',
    repoEvidence: 'miss-nothing avoid-traps: Google Maps/Places AVOID (billing/card gate), fallback = keyless/catalog/NO_DATA; no row in global-databases or transport-live-layers at c4fbd33',
    tapStep: 'None. Do not get. Use keyless/catalog place sources or NO_DATA; revisit only on an explicit owner ruling reversing the AVOID.',
    ownerTapQueue: false }),
  S({ id: 'uber-direct', label: 'Uber Direct',
    operator: 'Uber',
    info: 'Partner delivery API: a merchant creates/tracks deliveries for its OWN authorized orders; it is not a public courier-tracking feed',
    coverage: 'only where Uber Direct operates for approved partners; exact coverage UNKNOWN — unverified in repo',
    authClass: 'partner',
    authNote: 'partner/business approval + credentials; no application, signup, or credential fetch by Muse; dispatching a delivery would be execution and stays disabled',
    licence: 'UNKNOWN — partner terms not read in repo',
    status: 'faded-tap',
    repoEvidence: 'NO row in global-databases / miss-nothing-checklist / transport-live-layers at c4fbd33 (grep 2026-12-30) — DISCOVERED here only',
    tapStep: 'Owner tap queue: owner partner approval/signup via secure box only if he rules a merchant use case in; prepare-only seam, CAN_EXECUTE stays false, no public courier/driver tracking ever.',
    ownerTapQueue: true }),
  S({ id: 'doordash-drive', label: 'DoorDash Drive',
    operator: 'DoorDash',
    info: 'Partner white-label delivery API: a merchant creates/tracks deliveries for its OWN authorized orders; not a public courier-tracking feed',
    coverage: 'only where DoorDash Drive operates for approved partners; exact coverage UNKNOWN — unverified in repo',
    authClass: 'partner',
    authNote: 'partner/business approval + credentials; no application, signup, or credential fetch by Muse; dispatching a delivery would be execution and stays disabled',
    licence: 'UNKNOWN — partner terms not read in repo',
    status: 'faded-tap',
    repoEvidence: 'NO row in global-databases / miss-nothing-checklist / transport-live-layers at c4fbd33 (grep 2026-12-30) — DISCOVERED here only',
    tapStep: 'Owner tap queue: owner partner approval/signup via secure box only if he rules a merchant use case in; prepare-only seam, CAN_EXECUTE stays false, no public courier/driver tracking ever.',
    ownerTapQueue: true }),
];

export const worldRealitySource = (id: string): WorldRealitySource | null =>
  WORLD_REALITY_SOURCES.find(s => s.id === id) ?? null;

/** Faded keyed/partner/paid rows awaiting the owner — inert, no signup. */
export const ownerTapQueueSources = (): WorldRealitySource[] =>
  WORLD_REALITY_SOURCES.filter(s => s.ownerTapQueue);

export interface SourceCounts {
  total: number;
  byStatus: Record<SourceStatus, number>;
  byAuthClass: Record<SourceAuthClass, number>;
  ownerTapQueue: number;
}
export function worldRealitySourceCounts(): SourceCounts {
  const byStatus: Record<SourceStatus, number> =
    { wired: 0, catalog: 0, 'faded-tap': 0, 'do-not-get': 0 };
  const byAuthClass: Record<SourceAuthClass, number> =
    { keyless: 0, catalog: 0, keyed: 0, partner: 0, paid: 0 };
  for (const s of WORLD_REALITY_SOURCES) {
    byStatus[s.status] += 1;
    byAuthClass[s.authClass] += 1;
  }
  return { total: WORLD_REALITY_SOURCES.length, byStatus, byAuthClass,
    ownerTapQueue: ownerTapQueueSources().length };
}

/** Structural honesty checks; returns issue strings, [] = valid. */
export function validateWorldRealitySources(
  rows: WorldRealitySource[] = WORLD_REALITY_SOURCES,
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const s of rows) {
    if (ids.has(s.id)) issues.push(`duplicate source id: ${s.id}`);
    ids.add(s.id);
    for (const f of ['label', 'operator', 'info', 'coverage', 'authNote',
      'licence', 'repoEvidence', 'tapStep'] as const) {
      if (!s[f]?.trim()) issues.push(`${s.id}: missing ${f}`);
    }
    if (s.signupByClaude !== false) issues.push(`${s.id}: signupByClaude must be false`);
    if (s.canExecute !== false) issues.push(`${s.id}: canExecute must be false`);
    /* Keyed/partner/paid can never present as wired/catalog without
     * an owner tap having happened — in this registry they are
     * faded-tap or do-not-get, full stop. */
    if (['keyed', 'partner', 'paid'].includes(s.authClass)
      && !['faded-tap', 'do-not-get'].includes(s.status)) {
      issues.push(`${s.id}: ${s.authClass} source must be faded-tap or do-not-get, not ${s.status}`);
    }
    if (s.status === 'faded-tap' && !s.ownerTapQueue) {
      issues.push(`${s.id}: faded-tap must sit in the owner tap queue`);
    }
    if (s.status !== 'faded-tap' && s.ownerTapQueue) {
      issues.push(`${s.id}: only faded-tap rows belong in the owner tap queue`);
    }
    if (s.status === 'do-not-get' && s.ownerTapQueue) {
      issues.push(`${s.id}: do-not-get must never be queued for a tap`);
    }
  }
  return issues;
}

/* ------------------------------------------------------------------ */
/* 2. Tracker discovery categories (10)                                */
/* Public feeds or owner-authorized fleets/orders ONLY. A category    */
/* being listed discovers nothing by itself: each concrete feed      */
/* still needs operator/licence/auth/dated-probe evidence in the     */
/* Angel register below before anything paints. Worker commute and   */
/* private-person tracking are refused in every category.            */
/* ------------------------------------------------------------------ */

export type TrackerCategoryId =
  | 'trucking' | 'postal' | 'food-grocery' | 'taxi-rideshare'
  | 'bus-rail' | 'airlines' | 'shipping-fishing'
  | 'construction-agriculture' | 'utility' | 'emergency-municipal';

export interface TrackerDiscoveryCategory {
  id: TrackerCategoryId;
  label: string;
  /** Feed kinds anyone may use where an operator publishes them. */
  publicFeedKinds: string[];
  /** Feed kinds only with the fleet/merchant/owner's authorization. */
  authorizedFeedKinds: string[];
  /** Registry source ids that serve this category, if any. */
  sourceIds: string[];
  /** Unit-level fields allowed (public unit ids, never people). */
  allowedUnitFields: string[];
  /** Always stripped/refused, even if a feed offers them. */
  forbiddenFields: string[];
  privacyRule: string;
  /** Honest starting state before a concrete feed is verified. */
  discoveryState: 'PUBLIC_FEEDS_KNOWN' | 'AUTHORIZED_ONLY' | 'MIXED';
}

const NO_PEOPLE = ['driver name', 'worker commute / home location',
  'passenger identity', 'personal phone', 'license plate', 'VIN'];

export const TRACKER_DISCOVERY_CATEGORIES: TrackerDiscoveryCategory[] = [
  { id: 'trucking', label: 'Trucking / freight',
    publicFeedKinds: ['DOT road/incident and weigh-station feeds', 'public port/terminal status'],
    authorizedFeedKinds: ['owner-authorized own-fleet telematics/ELD unit positions'],
    sourceIds: [],
    allowedUnitFields: ['fleet unit id', 'vehicle class', 'route/corridor'],
    forbiddenFields: [...NO_PEOPLE, 'cargo customer identity'],
    privacyRule: 'Public road truth or the owner\u2019s own authorized fleet only; no other company\u2019s trucks, no driver tracking.',
    discoveryState: 'MIXED' },
  { id: 'postal', label: 'Postal / parcel',
    publicFeedKinds: ['postal service alerts', 'public facility hours/locations'],
    authorizedFeedKinds: ['tracking for the owner\u2019s own shipments only'],
    sourceIds: [],
    allowedUnitFields: ['own shipment status', 'facility id'],
    forbiddenFields: [...NO_PEOPLE, 'recipient name/address', 'other people\u2019s mail'],
    privacyRule: 'Service-level public data plus the owner\u2019s own parcels; never carrier-driver or recipient tracking.',
    discoveryState: 'MIXED' },
  { id: 'food-grocery', label: 'Food / grocery delivery',
    publicFeedKinds: ['public store/restaurant hours and locations'],
    authorizedFeedKinds: ['partner delivery status for the owner\u2019s own merchant orders (Uber Direct / DoorDash Drive seams)'],
    sourceIds: ['uber-direct', 'doordash-drive', 'google-places'],
    allowedUnitFields: ['own order status', 'store id'],
    forbiddenFields: [...NO_PEOPLE, 'customer name/address', 'courier personal location history'],
    privacyRule: 'Partner seams are faded and prepare-only; no public courier map, no customer data, no dispatch execution.',
    discoveryState: 'AUTHORIZED_ONLY' },
  { id: 'taxi-rideshare', label: 'Taxi / rideshare',
    publicFeedKinds: ['agency-published public taxi unit feed, only where a city publishes one'],
    authorizedFeedKinds: ['the owner\u2019s own trip status, if he connects it'],
    sourceIds: [],
    allowedUnitFields: ['public fleet unit id', 'service zone'],
    forbiddenFields: [...NO_PEOPLE, 'rider identity', 'trip origin/destination of others'],
    privacyRule: 'No agency public-unit feed = faded, zero painted taxis; rideshare driver/passenger tracking refused.',
    discoveryState: 'MIXED' },
  { id: 'bus-rail', label: 'Bus / rail transit',
    publicFeedKinds: ['agency GTFS schedule', 'agency GTFS-RT predicted arrivals / vehicle positions where published'],
    authorizedFeedKinds: [],
    sourceIds: ['mobility-database', 'mta'],
    allowedUnitFields: ['agency vehicle/trainset id', 'route', 'trip id'],
    forbiddenFields: [...NO_PEOPLE],
    privacyRule: 'Agency-published unit data only; predicted arrivals are labelled predicted, never painted as live positions.',
    discoveryState: 'PUBLIC_FEEDS_KNOWN' },
  { id: 'airlines', label: 'Airlines / aviation',
    publicFeedKinds: ['public ADS-B state vectors', 'published schedules'],
    authorizedFeedKinds: [],
    sourceIds: ['opensky'],
    allowedUnitFields: ['callsign', 'ICAO hex', 'aircraft type class'],
    forbiddenFields: [...NO_PEOPLE, 'passenger manifest'],
    privacyRule: 'Public broadcast aircraft only; receiver holes are NO_DATA, never invented aircraft.',
    discoveryState: 'PUBLIC_FEEDS_KNOWN' },
  { id: 'shipping-fishing', label: 'Shipping / fishing vessels',
    publicFeedKinds: ['public AIS vessel broadcasts (MMSI) where licence allows'],
    authorizedFeedKinds: ['owner-authorized own-vessel tracker'],
    sourceIds: ['marinetraffic', 'vesselfinder'],
    allowedUnitFields: ['MMSI', 'vessel name/type class', 'destination as broadcast'],
    forbiddenFields: [...NO_PEOPLE, 'crew identity'],
    privacyRule: 'Public AIS unit data only, licence-checked; paid AIS rows stay faded until owner ruling; no crew tracking.',
    discoveryState: 'MIXED' },
  { id: 'construction-agriculture', label: 'Construction / agriculture equipment',
    publicFeedKinds: ['DOT roadwork/project feeds', 'public permit/project notices'],
    authorizedFeedKinds: ['owner-authorized own-equipment telematics'],
    sourceIds: [],
    allowedUnitFields: ['own equipment unit id', 'project id'],
    forbiddenFields: [...NO_PEOPLE, 'other contractors\u2019 equipment'],
    privacyRule: 'Public project truth or the owner\u2019s own machines only; never worker/operator location.',
    discoveryState: 'MIXED' },
  { id: 'utility', label: 'Utility',
    publicFeedKinds: ['public outage maps (aggregate area level)', 'official service alerts'],
    authorizedFeedKinds: ['owner-authorized own-fleet/crew-unit seam'],
    sourceIds: [],
    allowedUnitFields: ['outage area', 'own fleet unit id'],
    forbiddenFields: [...NO_PEOPLE, 'household meter/account data'],
    privacyRule: 'Aggregate public outage truth only; no household, account, or worker tracking.',
    discoveryState: 'MIXED' },
  { id: 'emergency-municipal', label: 'Emergency / municipal',
    publicFeedKinds: ['agency-published incident/alert feeds', 'municipal fleet data only where the agency publishes it'],
    authorizedFeedKinds: [],
    sourceIds: [],
    allowedUnitFields: ['incident type/area as published', 'public unit id where published'],
    forbiddenFields: [...NO_PEOPLE, 'patient/victim identity', 'unpublished exact incident address'],
    privacyRule: 'Only what the agency itself publishes, at the precision it publishes; never patient, victim, or responder-person tracking.',
    discoveryState: 'PUBLIC_FEEDS_KNOWN' },
];

export const trackerCategory = (id: string): TrackerDiscoveryCategory | null =>
  TRACKER_DISCOVERY_CATEGORIES.find(c => c.id === id) ?? null;

export function validateTrackerCategories(
  rows: TrackerDiscoveryCategory[] = TRACKER_DISCOVERY_CATEGORIES,
): string[] {
  const issues: string[] = [];
  if (rows.length !== 10) issues.push(`expected 10 tracker categories, got ${rows.length}`);
  const ids = new Set<string>();
  for (const c of rows) {
    if (ids.has(c.id)) issues.push(`duplicate tracker category: ${c.id}`);
    ids.add(c.id);
    if (!c.publicFeedKinds.length && !c.authorizedFeedKinds.length) {
      issues.push(`${c.id}: no public or authorized feed kind named`);
    }
    if (!c.forbiddenFields.some(f => /commute/i.test(f))) {
      issues.push(`${c.id}: worker-commute refusal missing`);
    }
    for (const sid of c.sourceIds) {
      if (!worldRealitySource(sid)) issues.push(`${c.id}: unknown source id ${sid}`);
    }
  }
  return issues;
}

/* ------------------------------------------------------------------ */
/* 3. Angel coverage register                                          */
/* One record per place (country/state/city/town) x category/feed.   */
/* Angels maintain this register: a place with no verified feed is   */
/* NO_VERIFIED_FEED (named gap), never silently covered.             */
/* ------------------------------------------------------------------ */

export type CoverageGeoLevel = 'country' | 'state' | 'city' | 'town';

export type CoverageState =
  | 'CONNECTED_LIVE' | 'DISCOVERED' | 'SCHEDULE_ONLY'
  | 'NO_VERIFIED_FEED' | 'FAILED_OUTDATED' | 'RESTRICTED';

export interface AngelCoverageRecord {
  id: string;
  level: CoverageGeoLevel;
  country: string;
  /** State/province/region, or null where the level/country has none. */
  state: string | null;
  city: string | null;
  town: string | null;
  categoryId: TrackerCategoryId;
  /** Registry source id, or null for a pure gap slot. */
  sourceId: string | null;
  operator: string;
  coverage: string;
  licence: string;
  authClass: SourceAuthClass | 'none-yet';
  /** e.g. 'GTFS-RT seconds-minutes', 'daily', 'UNKNOWN'. */
  updateCadence: string;
  /** ISO date of last dated verification, or null = never verified. */
  lastVerified: string | null;
  state_: CoverageState;
  evidence: string;
  nextStep: string;
}

/* `state_` avoids colliding with the geographic `state` field. */
const R = (r: AngelCoverageRecord): AngelCoverageRecord => r;

/** Seed records grounded in repo evidence only — a starting register,
 *  NOT a world census. Unnamed slots stay UNKNOWN/NO_VERIFIED_FEED. */
export const ANGEL_COVERAGE_SEED: AngelCoverageRecord[] = [
  R({ id: 'us-ny-nyc-mta-bus-rail', level: 'city', country: 'United States',
    state: 'New York', city: 'New York City', town: null,
    categoryId: 'bus-rail', sourceId: 'mta', operator: 'MTA',
    coverage: 'subway/LIRR/Metro-North predicted arrivals; bus positions not in this record',
    licence: 'per-agency terms (repo); exact licence UNKNOWN',
    authClass: 'keyless', updateCadence: 'GTFS-RT realtime (predicted arrivals)',
    lastVerified: '2026-12-27', state_: 'CONNECTED_LIVE',
    evidence: 'transport-live-layers: mta.gtfsRt feed bytes CONNECTION_TESTED 2026-12-27; PREDICTED_ARRIVAL, not positions',
    nextStep: 'Label predicted; bus vehicle-position leg stays faded until verified.' }),
  R({ id: 'us-country-amtrak-schedule', level: 'country', country: 'United States',
    state: null, city: null, town: null,
    categoryId: 'bus-rail', sourceId: null, operator: 'Amtrak',
    coverage: 'national rail schedule shape/routes only',
    licence: 'UNKNOWN in repo', authClass: 'catalog',
    updateCadence: 'schedule releases (cadence UNKNOWN)',
    lastVerified: null, state_: 'SCHEDULE_ONLY',
    evidence: 'transport-live-layers amtrak-gtfs KEYLESS_CATALOG/SCHEDULE_ONLY; no live API in repo',
    nextStep: 'Schedule labelled SCHEDULED, never animated as live; dated probe before any upgrade.' }),
  R({ id: 'fi-country-digitraffic-ais', level: 'country', country: 'Finland',
    state: null, city: null, town: null,
    categoryId: 'shipping-fishing', sourceId: null,
    operator: 'Fintraffic / Digitraffic',
    coverage: 'Finland/Baltic AIS aggregate only — never global shipping',
    licence: 'CC BY 4.0 Fintraffic', authClass: 'keyless',
    updateCadence: 'AIS realtime aggregate (exact cadence UNKNOWN)',
    lastVerified: '2026-12-25', state_: 'DISCOVERED',
    evidence: 'global-databases Digitraffic AIS WIRED (database row) BUT transport-live-layers KEYLESS_CATALOG/AGGREGATE_ONLY, REST aggregate NOT_CONNECTED, no paint leg — not CONNECTED_LIVE in app',
    nextStep: 'Aggregates only until a public-MMSI paint decision + dated probe.' }),
  R({ id: 'global-opensky-discovered', level: 'country', country: 'UNKNOWN (global receiver network)',
    state: null, city: null, town: null,
    categoryId: 'airlines', sourceId: 'opensky', operator: 'OpenSky Network',
    coverage: 'global ADS-B with receiver holes; anonymous quota small',
    licence: 'research/personal terms (repo)', authClass: 'keyless',
    updateCadence: 'state vectors (cadence UNKNOWN until rechecked)',
    lastVerified: '2026-12-27', state_: 'FAILED_OUTDATED',
    evidence: 'gateway opensky.states 502 UPSTREAM_ERROR 2026-12-27, deliberately not retried; adsb.lol carries',
    nextStep: 'One single-bbox recheck later; 429 hard stop; account quota is owner tap only.' }),
  R({ id: 'us-country-marinetraffic-restricted', level: 'country', country: 'United States',
    state: null, city: null, town: null,
    categoryId: 'shipping-fishing', sourceId: 'marinetraffic', operator: 'MarineTraffic',
    coverage: 'global AIS database (US waters included); completeness UNKNOWN',
    licence: 'UNKNOWN in repo', authClass: 'paid',
    updateCadence: 'UNKNOWN until terms read', lastVerified: null,
    state_: 'RESTRICTED',
    evidence: 'global-databases FADED paid; miss-nothing owner tap #58 [PAID_RULING]',
    nextStep: 'Owner ruling naming provider + ceiling before any card/trial/signup.' }),
  R({ id: 'mobility-database-catalog-discovered', level: 'country',
    country: 'UNKNOWN (global feed index)', state: null, city: null, town: null,
    categoryId: 'bus-rail', sourceId: 'mobility-database', operator: 'MobilityData',
    coverage: 'global GTFS feed index; each city feed separate',
    licence: 'CC0 catalog metadata; per-agency feed terms',
    authClass: 'catalog', updateCadence: 'catalog updates (cadence UNKNOWN)',
    lastVerified: null, state_: 'DISCOVERED',
    evidence: 'global-databases CATALOG; transport-live-layers CATALOG_ONLY — discovery, not coverage',
    nextStep: 'Per city: pick agency feed, read terms, dated probe, then add its own city record.' }),
  R({ id: 'unknown-state-no-verified-feed', level: 'state', country: 'UNKNOWN',
    state: 'UNKNOWN', city: null, town: null,
    categoryId: 'trucking', sourceId: null, operator: 'UNKNOWN',
    coverage: 'no verified public/authorized trucking feed recorded for this slot',
    licence: 'UNKNOWN', authClass: 'none-yet', updateCadence: 'UNKNOWN',
    lastVerified: null, state_: 'NO_VERIFIED_FEED',
    evidence: 'gap slot: no repo evidence; named gap, never counted as coverage',
    nextStep: 'Angel discovery: find DOT public feed or owner-authorized fleet seam, then verify.' }),
  R({ id: 'unknown-town-no-verified-feed', level: 'town', country: 'UNKNOWN',
    state: null, city: 'UNKNOWN', town: 'UNKNOWN',
    categoryId: 'emergency-municipal', sourceId: null, operator: 'UNKNOWN',
    coverage: 'no verified agency-published municipal/emergency feed recorded for this slot',
    licence: 'UNKNOWN', authClass: 'none-yet', updateCadence: 'UNKNOWN',
    lastVerified: null, state_: 'NO_VERIFIED_FEED',
    evidence: 'gap slot: town-level coverage is per-town or NO_DATA; nothing invented',
    nextStep: 'Angel discovery per town: agency-published feed only, at published precision.' }),
];

export interface CoverageSummary {
  total: number;
  byState: Record<CoverageState, number>;
  byLevel: Record<CoverageGeoLevel, number>;
  /** CONNECTED_LIVE share is reported as counts, never a % of world. */
  connectedLive: number;
  gaps: number;
}
export function angelCoverageSummary(
  records: AngelCoverageRecord[] = ANGEL_COVERAGE_SEED,
): CoverageSummary {
  const byState: Record<CoverageState, number> = {
    CONNECTED_LIVE: 0, DISCOVERED: 0, SCHEDULE_ONLY: 0,
    NO_VERIFIED_FEED: 0, FAILED_OUTDATED: 0, RESTRICTED: 0,
  };
  const byLevel: Record<CoverageGeoLevel, number> =
    { country: 0, state: 0, city: 0, town: 0 };
  for (const r of records) {
    byState[r.state_] += 1;
    byLevel[r.level] += 1;
  }
  return { total: records.length, byState, byLevel,
    connectedLive: byState.CONNECTED_LIVE,
    gaps: byState.NO_VERIFIED_FEED };
}

export const coverageForLevel = (
  level: CoverageGeoLevel,
  records: AngelCoverageRecord[] = ANGEL_COVERAGE_SEED,
): AngelCoverageRecord[] => records.filter(r => r.level === level);

/** Register honesty checks; `asOf` ISO date bounds lastVerified. */
export function validateAngelCoverage(
  records: AngelCoverageRecord[] = ANGEL_COVERAGE_SEED,
  asOf: string = WORLD_REALITY_DATE,
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  for (const r of records) {
    if (ids.has(r.id)) issues.push(`duplicate coverage id: ${r.id}`);
    ids.add(r.id);
    if (!r.country?.trim()) issues.push(`${r.id}: country required`);
    if (r.level === 'state' && !r.state) issues.push(`${r.id}: state level needs a state`);
    if (r.level === 'city' && !r.city) issues.push(`${r.id}: city level needs a city`);
    if (r.level === 'town' && (!r.town || !r.city)) {
      issues.push(`${r.id}: town level needs town + city`);
    }
    if (!trackerCategory(r.categoryId)) issues.push(`${r.id}: unknown category ${r.categoryId}`);
    if (r.sourceId !== null && !worldRealitySource(r.sourceId)) {
      issues.push(`${r.id}: unknown source id ${r.sourceId}`);
    }
    for (const f of ['operator', 'coverage', 'licence', 'updateCadence',
      'evidence', 'nextStep'] as const) {
      if (!r[f]?.trim()) issues.push(`${r.id}: missing ${f}`);
    }
    if (r.lastVerified !== null) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(r.lastVerified)) {
        issues.push(`${r.id}: lastVerified must be YYYY-MM-DD or null`);
      } else if (r.lastVerified > asOf) {
        issues.push(`${r.id}: lastVerified ${r.lastVerified} is after asOf ${asOf}`);
      }
    }
    /* CONNECTED_LIVE is the strongest claim in the register: it
     * needs a dated verification, a named operator, and evidence.
     * Licence may be per-agency/UNKNOWN only when evidence says so
     * explicitly — it is never silently assumed. */
    if (r.state_ === 'CONNECTED_LIVE') {
      if (r.lastVerified === null) issues.push(`${r.id}: CONNECTED_LIVE needs lastVerified`);
      if (/^UNKNOWN$/i.test(r.operator.trim())) {
        issues.push(`${r.id}: CONNECTED_LIVE needs a named operator`);
      }
      if (r.authClass === 'none-yet') issues.push(`${r.id}: CONNECTED_LIVE cannot be auth none-yet`);
    }
    if (r.state_ === 'NO_VERIFIED_FEED' && r.sourceId !== null
      && worldRealitySource(r.sourceId)?.status === 'wired') {
      issues.push(`${r.id}: NO_VERIFIED_FEED cannot cite a wired source`);
    }
    if (r.state_ === 'RESTRICTED'
      && !['keyed', 'partner', 'paid'].includes(r.authClass)) {
      issues.push(`${r.id}: RESTRICTED expects keyed/partner/paid auth, got ${r.authClass}`);
    }
  }
  return issues;
}

/** Whole-module validation rollup for integrator/test use. */
export function validateWorldReality(): string[] {
  return [
    ...validateWorldRealitySources(),
    ...validateTrackerCategories(),
    ...validateAngelCoverage(),
  ];
}
