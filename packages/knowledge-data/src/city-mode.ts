/* City Mode + Scraping Readiness — single home, shared web +
 * Expo mobile (owner Dec 14-15, 2026: City Mode mini-worlds,
 * STAR earnings guidance, "be ready to scrape for searching
 * information the way we discuss it").
 * Honesty: a city/building/business renders as content only if
 * a sourced record exists; otherwise labelled shell
 * NOT_CONNECTED / NONE_RECORDED. Interiors NOT_CONNECTED.
 * Beacons: every record UNVERIFIED today, so blue Researching
 * is the only class that can exist; green/red NONE_RECORDED.
 * STAR guidance templated from recorded counts only.
 * Scraping readiness = seams + rules, NOT an active scraper:
 * ladder API -> feed -> public scrape; robots/terms respected;
 * no login/paywall/captcha/bot-check bypass ever; global
 * scrape switch default OFF until owner ruling; refusals are
 * first-class auditable states, never folded into ERROR.
 * CAN_EXECUTE=false; bots prepare, owner decides. */

export type CitySectionState = 'LIVE' | 'PARTIAL' | 'NOT_CONNECTED';
export type CityEntityKind = 'building' | 'business' | 'store' | 'service' | 'opportunity' | 'place';

export interface CityShell {
  id: string;
  name: string;
  country: string;
  /** Named recorded places only; empty = shell, no invented pins. */
  recordedPlaces: string[];
  note: string;
}

export const CITY_SHELLS: CityShell[] = [
  { id: 'new-york', name: 'New York', country: 'United States',
    recordedPlaces: ['Bronx', 'Manhattan', 'Brooklyn Bridge', 'STAR HQ', 'Research Tower'],
    note: 'Named starting places only; every interior NOT_CONNECTED until recorded.' },
  { id: 'miami', name: 'Miami', country: 'United States', recordedPlaces: [],
    note: 'City shell: NO_PINS, businesses NONE_RECORDED.' },
  { id: 'london', name: 'London', country: 'United Kingdom', recordedPlaces: [],
    note: 'City shell: NO_PINS, businesses NONE_RECORDED.' },
  { id: 'tokyo', name: 'Tokyo', country: 'Japan', recordedPlaces: [],
    note: 'City shell: NO_PINS, businesses NONE_RECORDED.' },
];

export interface CitySection {
  id: string;
  label: string;
  state: CitySectionState;
  detail: string;
}

export const CITY_SECTIONS: CitySection[] = [
  { id: 'buildings', label: 'Buildings', state: 'PARTIAL', detail: 'Recorded buildings only; unrecorded interior reads INTERIOR NOT_CONNECTED.' },
  { id: 'businesses', label: 'Businesses', state: 'NOT_CONNECTED', detail: 'No recorded business registry connected; NONE_RECORDED, never invented.' },
  { id: 'stores', label: 'Stores', state: 'NOT_CONNECTED', detail: 'Visit Store / Shop / Delivery NOT_CONNECTED until a real merchant is recorded; then link-out only.' },
  { id: 'services', label: 'Services', state: 'NOT_CONNECTED', detail: 'Recorded services only; none recorded yet.' },
  { id: 'opportunities', label: 'Opportunities', state: 'PARTIAL', detail: 'Recorded opportunities pinned by place label; all UNVERIFIED, blue Researching beacons only.' },
  { id: 'saved', label: 'Saved / Bookmarks', state: 'PARTIAL', detail: 'Owner-saved shells/entities, local-recorded; saving never upgrades state.' },
  { id: 'presence', label: 'STAR / Tribe Presence', state: 'PARTIAL', detail: 'Named HQ panels, assignment labels; STAR roaming is a visual representation of operations.' },
];

export type BeaconClass = 'VERIFIED_ACTIVE' | 'HIGH_POTENTIAL' | 'RESEARCHING' | 'STAR_RECOMMENDED' | 'VERIFIED_RISK';

export interface BeaconLegendRow {
  beacon: BeaconClass;
  label: string;
  colour: string;
  /** Derived from recorded records; null = NONE_RECORDED. */
  count: number | null;
}

export interface RecordedCityOpportunity {
  placeLabel?: string;
  truthState: string;
}

/** Beacon counts derived ONLY from recorded opportunities.
 *  UNVERIFIED records are blue Researching; every other class
 *  is NONE_RECORDED until verification evidence exists. */
export function beaconLegend(records: RecordedCityOpportunity[]): BeaconLegendRow[] {
  const researching = records.filter((r) => r.truthState === 'UNVERIFIED').length;
  return [
    { beacon: 'VERIFIED_ACTIVE', label: 'Verified Active', colour: '#32D74B', count: null },
    { beacon: 'HIGH_POTENTIAL', label: 'High Potential', colour: '#D4AF37', count: null },
    { beacon: 'RESEARCHING', label: 'Researching', colour: '#00B7FF', count: researching },
    { beacon: 'STAR_RECOMMENDED', label: 'STAR Recommended', colour: '#8B5CFF', count: null },
    { beacon: 'VERIFIED_RISK', label: 'Verified Risk', colour: '#FF3B30', count: null },
  ];
}

export function cityOpportunities(city: CityShell, records: RecordedCityOpportunity[]): number {
  const key = city.name.toLowerCase();
  return records.filter((r) => (r.placeLabel ?? '').toLowerCase().includes(key)).length;
}

/* ---------- STAR earnings guidance: recorded counts only ---------- */

export interface StarGuidanceInput {
  recordedOpportunities: number;
  discoverySeams: number;
  earningSources: number;
  miningSources: number;
  workersActive: number;
}

export interface StarGuidanceLine { id: string; text: string; next: string }

export function starEarningsGuidance(input: StarGuidanceInput): StarGuidanceLine[] {
  return [
    { id: 'opportunities',
      text: `${input.recordedOpportunities} recorded opportunities, all UNVERIFIED (blue Researching).`,
      next: 'Verify one before any pursuit.' },
    { id: 'seams',
      text: `${input.discoverySeams} discovery seams recorded; connected seams: NONE_RECORDED.`,
      next: 'Connect one lawful seam.' },
    { id: 'sources',
      text: `${input.earningSources} earning sources and ${input.miningSources} mining sources catalogued DISCOVERED.`,
      next: 'Owner joins himself, one by one; record real payouts as evidence.' },
    { id: 'workers',
      text: `WORKERS ACTIVE ${input.workersActive} by fresh-heartbeat rule.`,
      next: 'Guidance is from recorded structure, not live workers.' },
  ];
}

/* ---------- Scraping readiness: ladder, gates, queue seams ---------- */

export type LadderRung = 'API' | 'FEED' | 'PUBLIC_SCRAPE';

export const SOURCE_LADDER: { rung: LadderRung; label: string; rule: string }[] = [
  { rung: 'API', label: '1. Official API', rule: 'Documented API first, keyed or keyless; respect quota, cache, 429 is a hard stop for that provider in that run.' },
  { rung: 'FEED', label: '2. Feed', rule: 'RSS/Atom/sitemap/official export; unofficial feeds are tripwires, not contracts.' },
  { rung: 'PUBLIC_SCRAPE', label: '3. Public scrape', rule: 'Last resort, public pages only, all gates pass; a NOT_CONNECTED seam is never scraped around.' },
];

export const SCRAPE_HARD_GATES: string[] = [
  'robots.txt respected including crawl-delay; terms checked and recorded — ToS prohibiting automated access stops the fetch.',
  'No login, paywall, CAPTCHA or bot-check bypass; no credential use, session reuse, fingerprint spoofing or proxy rotation.',
  'A challenge page is terminal BLOCKED for that source, reported honestly.',
  'Rate and volume near human use; identifiable user-agent; cache aggressively; conditional requests.',
  'No personal-data harvesting; secrets never in requests, logs or storage.',
  'Records land DISCOVERED / UNVERIFIED with timestamped provenance; fetching is not verification.',
];

/** Global scrape switch: default OFF until owner ruling. */
export const SCRAPE_GLOBAL_STATE = 'OFF_UNTIL_OWNER_RULING' as const;

export type ScrapeJobState =
  | 'QUEUED' | 'FETCHING' | 'PARSED' | 'REFUSED_ROBOTS' | 'REFUSED_TERMS'
  | 'BLOCKED_CHALLENGE' | 'FAILED' | 'RECORDED' | 'REFUSED_BYPASS' | 'REFUSED_GLOBAL_OFF';

export interface ScrapeJobRequest {
  seamId: string;
  cityId?: string;
  targetKind: CityEntityKind;
  rung: LadderRung;
  sourceUrl: string;
  robotsChecked: boolean;
  termsChecked: boolean;
  requiresLogin?: boolean;
  requiresPaywallBypass?: boolean;
  requiresCaptchaBypass?: boolean;
}

export interface ScrapeJobDecision {
  state: ScrapeJobState;
  reason: string;
  provenanceRequired: string[];
}

const PROVENANCE_FIELDS = [
  'sourceId', 'ladderRung', 'sourceUrl', 'fetchedAt', 'robotsCheckedAt',
  'termsCheckedAt', 'httpStatus', 'contentHash', 'parserVersion', 'verification=UNVERIFIED',
];

/** Prepare-only gate: validates a scrape job request and
 *  refuses bypass shapes, unchecked robots/terms, and any job
 *  while the global switch is OFF. Never fetches. */
export function prepareScrapeJob(req: ScrapeJobRequest): ScrapeJobDecision {
  if (req.requiresLogin || req.requiresPaywallBypass || req.requiresCaptchaBypass) {
    return { state: 'REFUSED_BYPASS', reason: 'Login/paywall/captcha bypass is never permitted.', provenanceRequired: PROVENANCE_FIELDS };
  }
  if (!/^https:\/\//.test(req.sourceUrl)) {
    return { state: 'REFUSED_TERMS', reason: 'Source must be a public https URL with provenance.', provenanceRequired: PROVENANCE_FIELDS };
  }
  if (!req.robotsChecked) {
    return { state: 'REFUSED_ROBOTS', reason: 'robots.txt not checked and recorded.', provenanceRequired: PROVENANCE_FIELDS };
  }
  if (!req.termsChecked) {
    return { state: 'REFUSED_TERMS', reason: 'Terms of service not checked and recorded.', provenanceRequired: PROVENANCE_FIELDS };
  }
  return {
    state: 'REFUSED_GLOBAL_OFF',
    reason: 'Job shape is lawful and queued-ready, but global scrape switch is OFF until owner ruling; nothing fetched.',
    provenanceRequired: PROVENANCE_FIELDS,
  };
}

export function cityModeSummary() {
  return {
    cities: CITY_SHELLS.length,
    citiesWithRecordedPlaces: CITY_SHELLS.filter((c) => c.recordedPlaces.length > 0).length,
    recordedPlaces: CITY_SHELLS.reduce((n, c) => n + c.recordedPlaces.length, 0),
    sections: CITY_SECTIONS.length,
    sectionsNotConnected: CITY_SECTIONS.filter((s) => s.state === 'NOT_CONNECTED').length,
    ladderRungs: SOURCE_LADDER.length,
    hardGates: SCRAPE_HARD_GATES.length,
    scrapeGlobalState: SCRAPE_GLOBAL_STATE,
    interiors: 'NOT_CONNECTED' as const,
  };
}
