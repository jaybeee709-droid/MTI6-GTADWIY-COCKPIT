/* Lane L scaleup (2027-01-02): one BUILDING entity — its history,
 * public cams on/around it, businesses + homes inside it,
 * property-platform routes, and public occupants only.
 *
 * STANDALONE: no imports, no network, no keys, no execution.
 * Integrator drops this file in as-is; renderers consume the
 * pure functions at the bottom.
 *
 * REPO-FIRST (join by reference, rebuild nothing, upgrade nothing):
 * - Place node + media rows: lane A nyc-unionsquare-media-20270102
 *   (union-square-14th node; EarthCam catalog LINK_OUT; NYCDOT
 *   BLOCKED_AGREEMENT; 511NY BLOCKED_APPROVAL do-not-re-apply;
 *   Windy gateway dated stills; 0 Union Square pics in the pack).
 * - Decade/archive method: lane K place-history-1950s-20270102
 *   (1950s-2020s buckets, archive + licence + credit or NO_DATA).
 * - Exterior/interior labels: src/exterior-search-bots.ts
 *   (VERIFIED / RECONSTRUCTED / FICTIONAL; private-home interior
 *   never claimed real from a listing) and src/botbuilt-floorplan.ts
 *   (BOT_BUILT, showAsReal=false, confidence ceiling 85).
 * - Property platforms: src/property-platforms.ts (Trulia /
 *   HotPads / Zillow / Realtor.com / Redfin / Apartments.com are
 *   catalogued there; here they are official LINK_OUT routes for
 *   one building, never scraped, no listing claimed).
 * This lane fetched NOTHING itself and identifies NO specific
 * Union Square building: the worked example is an empty slot.
 *
 * HONESTY LAW:
 * - Counts are ROWS IN THIS CATALOG, never building/world totals.
 *   wired   = consumer leg already in repo, dated evidence named.
 *   catalog = known public source, official link-out only.
 *   faded   = waiting on a key / licence / probe; inert, tap
 *             explains what turns it on.
 *   gap     = no lawful source / no verified item yet; NO_DATA.
 *   blocked = agreement/approval gate OR refused-by-law-of-this-
 *             module (private/security cams, private residents).
 *             Blocked is a gate, not a failure, and never a hunt.
 *   wired + catalog + faded + gap + blocked = total, always.
 * - UNKNOWN / NO_DATA is never zero. An empty list here means
 *   "none claimed", with a NO_DATA status beside it — never
 *   "there are none in the real building".
 * - History: no invented stories/photos/dates. An item exists
 *   only with archive + licence (never UNKNOWN) + credit +
 *   https item page + year + checked date. Empty decade = NO_DATA
 *   plus the archive routes to search next (a route proves
 *   nothing exists).
 * - Cams: PUBLIC only — street / landmark / EarthCam-catalog
 *   style feeds published for the public. Private, security,
 *   doorbell, interior, enforcement and credential-gated cams
 *   are REFUSED, not catalogued as targets.
 * - Occupants: public only — a business, public office or other
 *   occupant that publishes itself, with a public source.
 *   Private residents are never listed, named or inferred.
 * - Spaces (business/home, exterior/interior): VERIFIED only
 *   with named, dated, licensed/official evidence of THIS space;
 *   RECONSTRUCTED from footprint + public facts, confidence
 *   capped at 85, never shown as real; otherwise FICTIONAL.
 *   A private home's real interior is never VERIFIED from a
 *   listing — link out, or a labelled reconstruction only.
 */

export const BUILDING_HISTORY_DATE = '2027-01-02' as const;
export const BUILDING_CAN_EXECUTE = false as const;
export const NO_DATA = 'NO_DATA' as const;
export const RECONSTRUCTION_CONFIDENCE_CEILING = 85 as const;

export type Bucket = 'wired' | 'catalog' | 'faded' | 'gap' | 'blocked';
export const BUCKETS: readonly Bucket[] =
  ['wired', 'catalog', 'faded', 'gap', 'blocked'] as const;

export type BuildingSection =
  | 'history-archive' | 'cam' | 'business' | 'home'
  | 'property-platform' | 'occupant';
export const BUILDING_SECTIONS: readonly BuildingSection[] = [
  'history-archive', 'cam', 'business', 'home',
  'property-platform', 'occupant',
] as const;

/* ------------------------------------------------------------------ */
/* Part 1 — history timeline: decade buckets 1950s-2020s              */
/* ------------------------------------------------------------------ */

export const DECADES = [
  '1950s', '1960s', '1970s', '1980s',
  '1990s', '2000s', '2010s', '2020s',
] as const;
export type Decade = (typeof DECADES)[number];

/** Decade bucket for a year, or null outside 1950-2029. */
export function decadeOf(year: number): Decade | null {
  if (!Number.isInteger(year) || year < 1950 || year > 2029) return null;
  return DECADES[Math.floor((year - 1950) / 10)];
}

export type ArchiveId =
  | 'wikimedia-commons' | 'loc' | 'nara' | 'nypl' | 'nyc-records';

export interface HistoryItem {
  id: string;
  kind: 'photo' | 'story';
  /** Year the photo was taken / the event happened. */
  year: number;
  summary: string;
  archive: ArchiveId;
  /** Licence of THIS item, read off its item page. Never UNKNOWN. */
  licence: string;
  /** Credit line, rendered verbatim beside the item. */
  credit: string;
  /** https item page (never a search-results page). */
  sourceUrl: string;
  /** Date a human/bot checked the item page (YYYY-MM-DD). */
  checkedDate: string;
}

/** Gate every history item must pass before it may render. */
export function historyItemProblems(i: HistoryItem): string[] {
  const out: string[] = [];
  if (!i.id || !i.summary) out.push('id + summary required');
  if (decadeOf(i.year) === null) out.push(`year ${i.year} outside 1950-2029`);
  if (!i.licence || i.licence.toUpperCase() === 'UNKNOWN')
    out.push('licence must be stated per item, never UNKNOWN');
  if (!i.credit) out.push('credit line required (public archives are credited)');
  if (!i.sourceUrl.startsWith('https://')) out.push('https item-page sourceUrl required');
  if (/[?&](q|query|search)=|\/search\b/i.test(i.sourceUrl))
    out.push('sourceUrl must be an item page, not a search page');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.checkedDate)) out.push('checkedDate YYYY-MM-DD required');
  return out;
}

export interface DecadeBucket {
  decade: Decade;
  status: 'HAS_ITEMS' | typeof NO_DATA;
  items: HistoryItem[];
  /** Archive routes to search for this decade. A route is a hunt
   *  plan, never evidence that an item exists. */
  searchRoutes: ArchiveId[];
}

const ALL_ARCHIVES: ArchiveId[] =
  ['wikimedia-commons', 'loc', 'nara', 'nypl', 'nyc-records'];

/** Eight buckets, always. Items failing the gate are dropped to
 *  NO_DATA (and reported by buildingProblems on the example),
 *  never rendered half-credited. */
export function buildTimeline(items: HistoryItem[] = []): DecadeBucket[] {
  const ok = items.filter((i) => historyItemProblems(i).length === 0);
  return DECADES.map((decade) => {
    const inDecade = ok.filter((i) => decadeOf(i.year) === decade)
      .sort((a, b) => a.year - b.year);
    return {
      decade,
      status: inDecade.length > 0 ? 'HAS_ITEMS' : NO_DATA,
      items: inDecade,
      searchRoutes: [...ALL_ARCHIVES],
    };
  });
}

export const decadeLabel = (b: DecadeBucket): string =>
  b.status === NO_DATA
    ? `${b.decade}: NO_DATA yet — no verified, credited item for this building; search the public archives listed.`
    : `${b.decade}: ${b.items.length} verified item(s), each credited to its archive.`;

/* ------------------------------------------------------------------ */
/* Part 2 — cams on/around a building: PUBLIC only                    */
/* ------------------------------------------------------------------ */

export type CamKind =
  | 'street-public'      // official traffic/street cam published for the public
  | 'landmark-public'    // landmark/place cam published for the public
  | 'earthcam-catalog'   // commercial catalog, link-out only
  | 'private' | 'security' | 'doorbell' | 'interior-private'
  | 'enforcement' | 'credential-gated' | 'pirate-restream';

export type CamDecision =
  | { decision: 'ALLOW_PUBLIC_CATALOG'; reason: string }
  | { decision: 'REFUSED'; reason: string };

const REFUSED_CAMS: ReadonlySet<CamKind> = new Set([
  'private', 'security', 'doorbell', 'interior-private',
  'enforcement', 'credential-gated', 'pirate-restream',
]);

/** The only cam gate. Public street/landmark/catalog feeds may be
 *  catalogued (still subject to their licence/agreement rows);
 *  everything else is refused outright, not queued. */
export function camDecision(kind: CamKind): CamDecision {
  if (REFUSED_CAMS.has(kind))
    return { decision: 'REFUSED',
      reason: `${kind} cams are never hunted, listed or linked — public cams only.` };
  return { decision: 'ALLOW_PUBLIC_CATALOG',
    reason: `${kind} cam may be catalogued if published for the public with licence/agreement recorded; link-out until then.` };
}

/* ------------------------------------------------------------------ */
/* Part 3 — businesses + homes: exterior/interior authenticity        */
/* ------------------------------------------------------------------ */

export type SpaceKind = 'business' | 'home';
export type SpaceView = 'exterior' | 'interior';
export type Authenticity = 'VERIFIED' | 'RECONSTRUCTED' | 'FICTIONAL';

export interface SpaceEvidence {
  space: SpaceKind;
  view: SpaceView;
  /** Named, dated, licensed/official evidence of THIS space. */
  hasVerifiedEvidence: boolean;
  evidenceNote: string; // '' when none
  /** Footprint / public facts to reconstruct from. */
  hasFootprintOrFacts: boolean;
  /** Private home interior seen only via a sale/rental listing. */
  fromListingOnly?: boolean;
}

export interface SpaceLabel {
  authenticity: Authenticity;
  showAsReal: boolean;
  confidenceCeiling: number;
  label: string;
}

/** Never upgrades itself: VERIFIED needs evidence of this space;
 *  facts alone reconstruct; nothing at all is fictional. A private
 *  home's interior from a listing is never VERIFIED here. */
export function spaceLabel(ev: SpaceEvidence): SpaceLabel {
  const privateHomeInterior = ev.space === 'home' && ev.view === 'interior';
  if (ev.hasVerifiedEvidence && ev.evidenceNote && !ev.fromListingOnly
      && !privateHomeInterior)
    return { authenticity: 'VERIFIED', showAsReal: true, confidenceCeiling: 100,
      label: `VERIFIED ${ev.space} ${ev.view} — ${ev.evidenceNote}` };
  if (ev.hasFootprintOrFacts || ev.hasVerifiedEvidence || ev.fromListingOnly)
    return { authenticity: 'RECONSTRUCTED', showAsReal: false,
      confidenceCeiling: RECONSTRUCTION_CONFIDENCE_CEILING,
      label: `RECONSTRUCTED ${ev.space} ${ev.view} — built from footprint/public facts`
        + `${privateHomeInterior ? '; a private home interior is never shown as real' : ''}`
        + '. Not a photo of the real space.' };
  return { authenticity: 'FICTIONAL', showAsReal: false, confidenceCeiling: 0,
    label: `FICTIONAL ${ev.space} ${ev.view} — bots invented this; no record of the real space was found.` };
}

export interface BuildingSpace {
  id: string;
  space: SpaceKind;
  view: SpaceView;
  /** Public name only (a business that publishes itself); homes
   *  are never named for their residents. */
  publicName: string | typeof NO_DATA;
  authenticity: Authenticity;
  showAsReal: boolean;
  confidence: number; // 0-100; RECONSTRUCTED capped at 85
  credit: string;
  sourceUrl: string | null;
}

export function spaceProblems(s: BuildingSpace): string[] {
  const out: string[] = [];
  if (s.authenticity === 'VERIFIED') {
    if (!s.showAsReal) out.push(`${s.id}: VERIFIED must showAsReal`);
    if (!s.credit || !s.sourceUrl?.startsWith('https://'))
      out.push(`${s.id}: VERIFIED needs credit + https source`);
    if (s.space === 'home' && s.view === 'interior')
      out.push(`${s.id}: private home interior is never VERIFIED here`);
  }
  if (s.authenticity !== 'VERIFIED' && s.showAsReal)
    out.push(`${s.id}: ${s.authenticity} must never showAsReal`);
  if (s.authenticity === 'RECONSTRUCTED'
      && s.confidence > RECONSTRUCTION_CONFIDENCE_CEILING)
    out.push(`${s.id}: RECONSTRUCTED confidence capped at 85`);
  return out;
}

/* ------------------------------------------------------------------ */
/* Part 4 — occupants: public only                                    */
/* ------------------------------------------------------------------ */

export type OccupantKind =
  | 'business-public' | 'public-office' | 'public-venue'
  | 'private-resident' | 'private-individual';

export interface Occupant {
  id: string;
  kind: OccupantKind;
  /** Name the occupant publishes itself under. */
  publicName: string;
  /** Public source where the occupant publishes itself. */
  sourceUrl: string;
  credit: string;
}

export function occupantDecision(kind: OccupantKind):
  { decision: 'ALLOW_PUBLIC' | 'REFUSED'; reason: string } {
  if (kind === 'private-resident' || kind === 'private-individual')
    return { decision: 'REFUSED',
      reason: 'Private residents/individuals are never listed, named or inferred.' };
  return { decision: 'ALLOW_PUBLIC',
    reason: 'May be listed only with the public source where it publishes itself.' };
}

export function occupantProblems(o: Occupant): string[] {
  const out: string[] = [];
  if (occupantDecision(o.kind).decision === 'REFUSED')
    out.push(`${o.id}: ${o.kind} occupants are refused`);
  if (!o.publicName || !o.credit) out.push(`${o.id}: publicName + credit required`);
  if (!o.sourceUrl.startsWith('https://'))
    out.push(`${o.id}: https public source required`);
  return out;
}

/* ------------------------------------------------------------------ */
/* Part 5 — source rows for one building (the counted catalog)        */
/* ------------------------------------------------------------------ */

export interface BuildingSourceRow {
  id: string;
  label: string;
  section: BuildingSection;
  bucket: Bucket;
  /** Official https link-out; null for gap/blocked-refused rows. */
  link: string | null;
  credit: string;
  /** Repo evidence (wired) / provenance (catalog) / gate (blocked). */
  evidence: string;
  /** What turns it on (faded/gap/blocked) or its honest limit. */
  turnsOn: string;
  isLive: false; // a building catalog row is never a live claim
}

type RowIn = Omit<BuildingSourceRow, 'isLive'>;
const row = (r: RowIn): BuildingSourceRow => ({ ...r, isLive: false });

export const BUILDING_SOURCE_ROWS: BuildingSourceRow[] = [
  /* --- history archives: public, credited, per-item licence --- */
  row({ id: 'archive-wikimedia-commons', label: 'Wikimedia Commons (credited photo pack)',
    section: 'history-archive', bucket: 'wired', link: 'https://commons.wikimedia.org/',
    credit: 'Per-file attribution + licence + file-page link, rendered verbatim',
    evidence: 'Repo src/real-photo-pack.ts: 25 credited Commons stills wired; measured 0 for Union Square (lane A)',
    turnsOn: 'Already wired as a pack; a building photo joins only per-file verified + credited, dated still, never LIVE.' }),
  row({ id: 'archive-loc', label: 'Library of Congress (public archive)',
    section: 'history-archive', bucket: 'catalog', link: 'https://www.loc.gov/',
    credit: 'Library of Congress; item rights field decides per item',
    evidence: 'Lane K archive route; nothing fetched by this lane',
    turnsOn: 'Per-item rights check + credit + checked date before any item renders.' }),
  row({ id: 'archive-nara', label: 'National Archives (NARA, public archive)',
    section: 'history-archive', bucket: 'catalog', link: 'https://www.archives.gov/',
    credit: 'National Archives; federal records mostly public domain, donated material varies',
    evidence: 'Lane K archive route; nothing fetched by this lane',
    turnsOn: 'Per-item rights check + credit + checked date before any item renders.' }),
  row({ id: 'archive-nyc-records', label: 'NYC Municipal Archives / Dept. of Records (public archive)',
    section: 'history-archive', bucket: 'catalog', link: 'https://www.nyc.gov/site/records/index.page',
    credit: 'NYC Department of Records and Information Services; per-item terms',
    evidence: 'Official city archive route for a NYC building; nothing fetched by this lane',
    turnsOn: 'Per-item terms + credit + checked date; building-specific holdings are UNKNOWN until searched.' }),
  row({ id: 'archive-nypl', label: 'NYPL Digital Collections (public archive)',
    section: 'history-archive', bucket: 'faded', link: 'https://digitalcollections.nypl.org/',
    credit: 'NYPL; per-item rights statement decides',
    evidence: 'Lane K: link-out now, API key is an owner tap; Union Square holdings checked 2027-01-02 mostly pre-1950',
    turnsOn: 'Owner taps a free NYPL API key into the secure box, then dated TEST LIVE; link-out meanwhile.' }),
  row({ id: 'gap-building-history-items', label: 'Verified history items for this building, 1950s-2020s',
    section: 'history-archive', bucket: 'gap', link: null,
    credit: 'Credit per archive item when one is verified',
    evidence: 'Example building is an unidentified slot: 0 items claimed, all 8 decades NO_DATA',
    turnsOn: 'Identify a real building, then verify items decade by decade through the archive rows above.' }),

  /* --- cams on/around the building: PUBLIC only --- */
  row({ id: 'cam-windy-stills', label: 'Windy public webcams (gateway dated stills)',
    section: 'cam', bucket: 'wired', link: 'https://api.windy.com/webcams/docs',
    credit: 'Webcams provided by windy.com',
    evidence: 'Repo world-camera-registry windy RECORDED_LIVE_DATED 2026-12-18; lane A: UNMEASURED per node',
    turnsOn: 'Already wired for dated stills, never live video; coverage at this building UNMEASURED until a dated fetch.' }),
  row({ id: 'cam-earthcam-catalog', label: 'EarthCam (landmark cam catalog)',
    section: 'cam', bucket: 'catalog', link: 'https://www.earthcam.com/',
    credit: 'EarthCam',
    evidence: 'Repo world-camera-registry earthcam LINK_OUT; lane A catalog row',
    turnsOn: 'Link-out only; embed/rebroadcast needs EarthCam permission + owner yes. No cam at this building claimed.' }),
  row({ id: 'cam-official-street-landmark', label: 'Official street / landmark public cam (per building)',
    section: 'cam', bucket: 'catalog', link: null,
    credit: 'The publishing city/landmark, named per feed when found',
    evidence: 'Route only: a feed joins when an official public page for it is recorded',
    turnsOn: 'Record the official feed page + licence; until then this row links nowhere and claims no feed.' }),
  row({ id: 'cam-nycdot', label: 'NYCDOT traffic cameras (around the building)',
    section: 'cam', bucket: 'blocked', link: null, credit: 'NYCDOT',
    evidence: 'Repo world-camera-registry nycdot BLOCKED_AGREEMENT; lane A faded/blocked row',
    turnsOn: 'Signed NYC DOT data-sharing agreement (requested 2026-12-18). Reachability is not rights.' }),
  row({ id: 'cam-511ny', label: '511NY cameras (around the building)',
    section: 'cam', bucket: 'blocked', link: 'https://511ny.org/', credit: 'powered by 511NY',
    evidence: 'Repo world-camera-registry 511ny BLOCKED_APPROVAL; lane A row',
    turnsOn: 'Existing application approval only — do NOT re-apply; official portal link-out meanwhile.' }),
  row({ id: 'cam-private-security-refused', label: 'Private / security / doorbell / interior cams',
    section: 'cam', bucket: 'blocked', link: null, credit: 'Nobody — refused',
    evidence: 'camDecision() refuses private/security/doorbell/interior/enforcement/credential-gated/pirate kinds',
    turnsOn: 'Never turns on. Public street/landmark/catalog cams only.' }),
  row({ id: 'gap-cam-on-building', label: 'Lawful public cam on this building itself',
    section: 'cam', bucket: 'gap', link: null,
    credit: 'UNKNOWN until a public source is recorded',
    evidence: 'Lane A gap-union-square-live: no lawful public feed catalogued for the square itself',
    turnsOn: 'An official public feed with recorded licence, or the NYCDOT/511NY gates above landing.' }),

  /* --- businesses in the building --- */
  row({ id: 'business-exterior-route', label: 'Business exterior (official business / public source)',
    section: 'business', bucket: 'catalog', link: null,
    credit: 'The business / official source, named per space when verified',
    evidence: 'spaceLabel(): VERIFIED only with named dated evidence of this space',
    turnsOn: 'Verify per business; otherwise RECONSTRUCTED (<=85, not real) or FICTIONAL, labelled.' }),
  row({ id: 'business-interior-public-route', label: 'Business interior (public tour / official photos)',
    section: 'business', bucket: 'catalog', link: null,
    credit: 'The business / official source, named per space when verified',
    evidence: 'Public interiors only; staff-only/private areas are not hunted',
    turnsOn: 'Verify per business from its own public material; otherwise labelled reconstruction/fictional.' }),
  row({ id: 'business-directory-api', label: 'Business directory API (keyed provider)',
    section: 'business', bucket: 'faded', link: null,
    credit: 'Per-provider, keyed',
    evidence: 'No key fetched, no provider chosen by this lane',
    turnsOn: 'Owner taps a free-tier key into the secure box, then dated TEST LIVE; official link-outs meanwhile.' }),
  row({ id: 'gap-businesses-in-building', label: 'Businesses in this building (identified list)',
    section: 'business', bucket: 'gap', link: null,
    credit: 'Credit per public source when a business is verified',
    evidence: 'Example slot identifies no building, so no business is claimed: NO_DATA, not zero',
    turnsOn: 'Identify a real building, then list only businesses that publish themselves there.' }),

  /* --- homes in the building --- */
  row({ id: 'home-exterior-route', label: 'Home exterior (public facts / footprint)',
    section: 'home', bucket: 'catalog', link: null,
    credit: 'Public source named per space; residents never named',
    evidence: 'src/exterior-search-bots.ts labels; private homes get extra caution',
    turnsOn: 'RECONSTRUCTED from footprint/public facts unless licensed evidence of this home is recorded.' }),
  row({ id: 'home-interior-reconstruction', label: 'Home interior (labelled BOT_BUILT reconstruction)',
    section: 'home', bucket: 'catalog', link: null,
    credit: 'MTI6 BOT_BUILT — bots built this, not the real interior',
    evidence: 'Repo src/botbuilt-floorplan.ts: BOT_BUILT, showAsReal=false, confidence ceiling 85',
    turnsOn: 'Renders only as a labelled reconstruction; a listing is link-out only, never copied as real.' }),
  row({ id: 'home-interior-private-refused', label: 'Real private home interior (from listings/photos)',
    section: 'home', bucket: 'blocked', link: null, credit: 'Nobody — refused',
    evidence: 'spaceProblems() rejects VERIFIED home interior; listing photos stay at the platform',
    turnsOn: 'Never turns on as VERIFIED here. Official platform link-out or labelled reconstruction only.' }),
  row({ id: 'gap-homes-in-building', label: 'Homes in this building (count / layout)',
    section: 'home', bucket: 'gap', link: null,
    credit: 'Credit per public source when verified',
    evidence: 'Example slot identifies no building: home count/layout UNKNOWN, never zero',
    turnsOn: 'Identify a real building, then public records / platform link-outs; residents stay private.' }),

  /* --- property platforms: official link-outs only --- */
  ...([
    ['platform-trulia', 'Trulia', 'https://www.trulia.com/'],
    ['platform-hotpads', 'HotPads', 'https://hotpads.com/'],
    ['platform-zillow', 'Zillow', 'https://www.zillow.com/'],
    ['platform-realtor', 'Realtor.com', 'https://www.realtor.com/'],
    ['platform-redfin', 'Redfin', 'https://www.redfin.com/'],
    ['platform-apartments', 'Apartments.com', 'https://www.apartments.com/'],
  ] as const).map(([id, name, link]) => row({
    id, label: `${name} (property platform, official link-out)`,
    section: 'property-platform', bucket: 'catalog', link,
    credit: name,
    evidence: 'Catalogued in repo src/property-platforms.ts; official homepage link-out only',
    turnsOn: 'Link-out only: no scraping, no copied listing/photos, no listing at this building claimed.',
  })),

  /* --- occupants: public only --- */
  row({ id: 'occupant-public-route', label: 'Public occupants (business / office / venue that publishes itself)',
    section: 'occupant', bucket: 'catalog', link: null,
    credit: 'The occupant\'s own public source, named per occupant',
    evidence: 'occupantDecision()/occupantProblems() gate every listed occupant',
    turnsOn: 'List only with the https public source where the occupant publishes itself.' }),
  row({ id: 'occupant-private-refused', label: 'Private residents / individuals',
    section: 'occupant', bucket: 'blocked', link: null, credit: 'Nobody — refused',
    evidence: 'occupantDecision() refuses private-resident and private-individual kinds',
    turnsOn: 'Never turns on. Private residents are never listed, named or inferred.' }),
  row({ id: 'gap-occupants', label: 'Occupants of this building (identified list)',
    section: 'occupant', bucket: 'gap', link: null,
    credit: 'Credit per public source when an occupant is verified',
    evidence: 'Example slot identifies no building, so no occupant is claimed: NO_DATA, not zero',
    turnsOn: 'Identify a real building, then public occupants only, each with its public source.' }),
];

/* ------------------------------------------------------------------ */
/* Part 6 — the building entity + Union Square example (no facts)     */
/* ------------------------------------------------------------------ */

export interface BuildingEntity {
  id: string;
  label: string;
  /** Place node this building sits in (lane A/K picker node). */
  placeRef: string;
  /** Every factual field is NO_DATA until a real building is
   *  identified and verified — never invented, never zero. */
  address: string | typeof NO_DATA;
  yearBuilt: number | typeof NO_DATA;
  floors: number | typeof NO_DATA;
  kind: string | typeof NO_DATA;
  timeline: DecadeBucket[];
  /** Source-row ids that apply to this building, per section. */
  camRowIds: string[];
  propertyPlatformIds: string[];
  spaces: BuildingSpace[];
  spacesStatus: typeof NO_DATA | 'HAS_SPACES';
  occupants: Occupant[];
  occupantsStatus: typeof NO_DATA | 'HAS_OCCUPANTS';
  canExecute: false;
  isLive: false;
}

/** Worked example: a building SLOT at Union Square / 14th St.
 *  No specific building is identified, so no address, year,
 *  business, home or occupant is claimed — every decade is
 *  NO_DATA and the routes/gates around it are the real content. */
export const UNION_SQUARE_BUILDING_EXAMPLE: BuildingEntity = {
  id: 'union-square-building-example',
  label: 'Union Square building (example slot — no specific building identified)',
  placeRef: 'union-square-14th',
  address: NO_DATA,
  yearBuilt: NO_DATA,
  floors: NO_DATA,
  kind: NO_DATA,
  timeline: buildTimeline([]),
  camRowIds: BUILDING_SOURCE_ROWS.filter((r) => r.section === 'cam').map((r) => r.id),
  propertyPlatformIds: BUILDING_SOURCE_ROWS
    .filter((r) => r.section === 'property-platform').map((r) => r.id),
  spaces: [],
  spacesStatus: NO_DATA,
  occupants: [],
  occupantsStatus: NO_DATA,
  canExecute: false,
  isLive: false,
};

/* ------------------------------------------------------------------ */
/* Counts + labels + validator                                        */
/* ------------------------------------------------------------------ */

export interface BucketCounts {
  wired: number; catalog: number; faded: number;
  gap: number; blocked: number; total: number;
}

export const countsSum = (c: BucketCounts): boolean =>
  c.wired + c.catalog + c.faded + c.gap + c.blocked === c.total;

const countRows = (rows: BuildingSourceRow[]): BucketCounts => ({
  wired: rows.filter((r) => r.bucket === 'wired').length,
  catalog: rows.filter((r) => r.bucket === 'catalog').length,
  faded: rows.filter((r) => r.bucket === 'faded').length,
  gap: rows.filter((r) => r.bucket === 'gap').length,
  blocked: rows.filter((r) => r.bucket === 'blocked').length,
  total: rows.length,
});

/** Rows in this catalog. wired+catalog+faded+gap+blocked = total. */
export const buildingCounts = (
  rows: BuildingSourceRow[] = BUILDING_SOURCE_ROWS,
): BucketCounts & { bySection: Record<BuildingSection, BucketCounts> } => ({
  ...countRows(rows),
  bySection: Object.fromEntries(BUILDING_SECTIONS.map(
    (s) => [s, countRows(rows.filter((r) => r.section === s))],
  )) as Record<BuildingSection, BucketCounts>,
});

export function timelineCounts(t: DecadeBucket[] = UNION_SQUARE_BUILDING_EXAMPLE.timeline) {
  const items = t.flatMap((b) => b.items);
  return {
    decades: t.length,
    decadesWithItems: t.filter((b) => b.status === 'HAS_ITEMS').length,
    decadesNoData: t.filter((b) => b.status === NO_DATA).length,
    items: items.length,
    photos: items.filter((i) => i.kind === 'photo').length,
    stories: items.filter((i) => i.kind === 'story').length,
  };
}

/** Tap text: faded/blocked/gap rows explain themselves, inert. */
export const rowLabel = (r: BuildingSourceRow): string => {
  switch (r.bucket) {
    case 'wired': return `${r.label} — wired in repo, dated evidence; not a live claim.`;
    case 'catalog': return `${r.label} — catalog, official link-out only.`;
    case 'faded': return `${r.label} — waiting: ${r.turnsOn}`;
    case 'gap': return `${r.label} — NO_DATA gap: ${r.turnsOn}`;
    case 'blocked': return `${r.label} — blocked gate: ${r.turnsOn}`;
  }
};

export function buildingProblems(
  rows: BuildingSourceRow[] = BUILDING_SOURCE_ROWS,
  b: BuildingEntity = UNION_SQUARE_BUILDING_EXAMPLE,
): string[] {
  const out: string[] = [];
  const ids = rows.map((r) => r.id);
  if (new Set(ids).size !== ids.length) out.push('source row ids must be unique');
  const c = buildingCounts(rows);
  if (!countsSum(c)) out.push('wired+catalog+faded+gap+blocked must equal total');
  for (const s of BUILDING_SECTIONS) {
    if (!countsSum(c.bySection[s])) out.push(`${s}: section counts must sum`);
    if (c.bySection[s].total < 1) out.push(`${s}: section must have rows`);
  }
  const sectionSum = BUILDING_SECTIONS.reduce((n, s) => n + c.bySection[s].total, 0);
  if (sectionSum !== c.total) out.push('section totals must sum to total');
  for (const r of rows) {
    if (r.link !== null && !r.link.startsWith('https://'))
      out.push(`${r.id}: official https link or null only`);
    if (!r.credit || !r.evidence || !r.turnsOn)
      out.push(`${r.id}: credit + evidence + turnsOn required`);
    if (r.isLive !== false) out.push(`${r.id}: isLive must be false`);
    if (r.bucket === 'gap' && r.link !== null)
      out.push(`${r.id}: gap rows link nowhere`);
  }
  // Gates stay gates; refusals stay refused.
  const byId = (id: string) => rows.find((r) => r.id === id);
  if (byId('cam-nycdot')?.bucket !== 'blocked') out.push('nycdot must stay blocked (agreement)');
  if (!byId('cam-511ny')?.turnsOn.includes('do NOT re-apply'))
    out.push('511ny must stay blocked, do not re-apply');
  if (byId('cam-earthcam-catalog')?.bucket !== 'catalog')
    out.push('earthcam must stay catalog link-out');
  for (const id of ['cam-private-security-refused', 'home-interior-private-refused',
    'occupant-private-refused'])
    if (byId(id)?.bucket !== 'blocked' || byId(id)?.link !== null)
      out.push(`${id} must stay blocked with no link`);
  for (const r of rows.filter((x) => x.section === 'property-platform'))
    if (r.bucket !== 'catalog' || !r.link?.startsWith('https://'))
      out.push(`${r.id}: property platforms are catalog official link-outs only`);
  // Example invents nothing.
  if (b.address !== NO_DATA || b.yearBuilt !== NO_DATA
      || b.floors !== NO_DATA || b.kind !== NO_DATA)
    out.push('example building must claim no address/year/floors/kind');
  if (b.timeline.length !== 8
      || b.timeline.some((t, i) => t.decade !== DECADES[i]))
    out.push('timeline must be the 8 decades 1950s-2020s in order');
  const tc = timelineCounts(b.timeline);
  if (tc.decadesWithItems + tc.decadesNoData !== 8)
    out.push('decades with items + NO_DATA decades must equal 8');
  for (const t of b.timeline) {
    if (t.status === NO_DATA && t.items.length !== 0)
      out.push(`${t.decade}: NO_DATA bucket must hold no items`);
    if (t.searchRoutes.length < 1)
      out.push(`${t.decade}: archive search routes required`);
    for (const i of t.items) out.push(...historyItemProblems(i));
  }
  if (b.spacesStatus === NO_DATA && b.spaces.length !== 0)
    out.push('NO_DATA spaces status must claim no spaces');
  if (b.occupantsStatus === NO_DATA && b.occupants.length !== 0)
    out.push('NO_DATA occupants status must claim no occupants');
  for (const s of b.spaces) out.push(...spaceProblems(s));
  for (const o of b.occupants) out.push(...occupantProblems(o));
  for (const id of [...b.camRowIds, ...b.propertyPlatformIds])
    if (!byId(id)) out.push(`example references unknown row ${id}`);
  if (b.canExecute !== false || b.isLive !== false || BUILDING_CAN_EXECUTE !== false)
    out.push('execution must stay DISABLED and nothing claimed live');
  return out;
}

export const buildingSummary = () => ({
  date: BUILDING_HISTORY_DATE,
  counts: buildingCounts(),
  timeline: timelineCounts(),
  example: {
    id: UNION_SQUARE_BUILDING_EXAMPLE.id,
    placeRef: UNION_SQUARE_BUILDING_EXAMPLE.placeRef,
    address: UNION_SQUARE_BUILDING_EXAMPLE.address,
    spacesStatus: UNION_SQUARE_BUILDING_EXAMPLE.spacesStatus,
    occupantsStatus: UNION_SQUARE_BUILDING_EXAMPLE.occupantsStatus,
  },
  live: 0,
  execution: 'DISABLED' as const,
});

export const BUILDING_RULES = [
  'ONE BUILDING ENTITY: history timeline + public cams on/around it + businesses/homes + property-platform link-outs + public occupants, joined by reference to repo/lane rows, nothing rebuilt.',
  'HISTORY 1950s-2020s: 8 decade buckets; an item needs archive + licence (never UNKNOWN) + credit + https item page + year + checked date, else the decade is NO_DATA with archive search routes.',
  'CAMS PUBLIC ONLY: street / landmark / EarthCam-catalog feeds may be catalogued under their licence/agreement; private/security/doorbell/interior/enforcement/credential-gated/pirate cams are REFUSED. NYCDOT agreement + 511NY approval (do not re-apply) stay blocked gates.',
  'BUSINESSES + HOMES: exterior/interior labelled VERIFIED (named dated evidence of this space) / RECONSTRUCTED (footprint+facts, confidence <=85, never shown as real) / FICTIONAL; a private home interior is never VERIFIED from a listing.',
  'PROPERTY PLATFORMS: Trulia/HotPads/Zillow/Realtor.com/Redfin/Apartments.com official link-outs only — no scraping, no copied listings, no listing claimed.',
  'OCCUPANTS PUBLIC ONLY: businesses/offices/venues that publish themselves, with their public source; private residents are never listed, named or inferred.',
  'COUNTS: wired+catalog+faded+gap+blocked = total rows in this catalog (never world totals); NO_DATA/UNKNOWN is never zero; execution DISABLED; nothing claimed LIVE.',
] as const;
