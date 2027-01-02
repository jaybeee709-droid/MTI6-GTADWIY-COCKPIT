/* Lane D (2027-01-02): Union Square / 14th St deep node, whole-NYC
 * build. Catalog only: lawful public sources, official link-outs,
 * NO fetch, NO sign-up, NO shared edits. Nothing here is measured
 * at this node today; every row says so (UNMEASURED / NO_DATA),
 * and absence is never zero and never invented.
 *
 * REUSE, no duplicate engines: MTA predicted-only decoder +
 * bus tap-queue row (mta-arrivals.ts), enterable categories +
 * labels (enterable-places.ts), interior VERIFIED/RECONSTRUCTED/
 * FICTIONAL classifier (world-reality-buildings.ts), property
 * platforms (exterior-town-fill.ts), NYC dispatcher-radio catalog
 * (dispatcher-radio.ts). Camera blocks as recorded in-repo:
 * NYCDOT BLOCKED_AGREEMENT (guardian-approvals, 2026-12-18),
 * 511NY BLOCKED_APPROVAL already submitted, do NOT re-apply,
 * EarthCam link-out only, embed needs paid licence.
 * Execution DISABLED. */
import { MTA_BUS_TAP_QUEUE_ROW, MTA_GTFS_RT_FEED_IDS } from './mta-arrivals.ts';
import {
  ENTERABLE_PLACE_CATEGORIES, enterableInfoLabel,
  type EnterableInfoLabel,
} from './enterable-places.ts';
import { classifyInterior, type InteriorClass } from './world-reality-buildings.ts';
import { EXTERIOR_PLATFORMS } from './exterior-town-fill.ts';
import { DISPATCHER_RADIO_ROWS } from './dispatcher-radio.ts';

export const NYC_UNION_SQUARE_EXECUTION = 'DISABLED' as const;
export const nycUnionSquareCanExecute = (): false => false;
export const NYC_UNION_SQUARE_DATE = '2027-01-02' as const;

export const NYC_UNION_SQUARE_NODE = {
  id: 'usa:new-york:new-york-city:manhattan:union-square-14th-st',
  path: ['USA', 'New York', 'New York City', 'Manhattan', 'Union Square/14th St'],
  label: 'Union Square / 14th St, Manhattan, New York City',
  /** Approx catalog centroid for the square — a map pin, NOT a
   *  surveyed point, NOT any camera/place coordinate. */
  lat: 40.7359, lon: -73.9911,
  coordLabel: 'CATALOG_CENTROID_APPROX' as const,
  coordNote: 'Approx catalog centroid (40.7359,-73.9911) labelled as such; per-place coordinates UNKNOWN until a lawful measured source records them.',
} as const;

export type UnionSquareBucket = 'WIRED' | 'CATALOG' | 'FADED' | 'GAP';
export interface UnionSquareRow {
  id: string;
  section: 'media' | 'transit-subway' | 'transit-bus' | 'places'
    | 'property' | 'radio' | 'environment';
  name: string;
  bucket: UnionSquareBucket;
  /** Honest state label; never LIVE without dated evidence. */
  state: string;
  temporal: 'PREDICTED' | 'SCHEDULED' | 'DATED_SNAPSHOT' | 'NO_DATA' | 'LINK_OUT';
  measured: 'UNMEASURED' | 'DATED_ELSEWHERE' | 'NO_DATA';
  /** Official https link-out, or null = no tap (blocked/gap). */
  officialUrl: string | null;
  note: string;
  canExecute: false;
}
const R = (r: Omit<UnionSquareRow, 'canExecute'>): UnionSquareRow =>
  ({ ...r, canExecute: false });

/* ---- Media: cameras / pics / videos, lawful public only ---- */
const MEDIA: UnionSquareRow[] = [
  R({ id: 'media-earthcam', section: 'media', name: 'EarthCam (Union Square area cams)',
    bucket: 'CATALOG', state: 'LINK_OUT_CATALOG_UNMEASURED', temporal: 'LINK_OUT',
    measured: 'UNMEASURED', officialUrl: 'https://www.earthcam.com/',
    note: 'Link-out catalog only: no API, embed needs paid licence (repo record); no cam at this node verified, none embedded/hotlinked, never LIVE here.' }),
  R({ id: 'media-nycdot', section: 'media', name: 'NYCDOT cameras (cameras.nyc)',
    bucket: 'FADED', state: 'BLOCKED_AGREEMENT', temporal: 'NO_DATA',
    measured: 'NO_DATA', officialUrl: null,
    note: 'Faded/inert: data-sharing agreement requested 2026-12-18 awaiting signature; gateway returns BLOCKED_AGREEMENT before upstream fetch. Reachability is not rights; no ingest, no scrape-around.' }),
  R({ id: 'media-511ny', section: 'media', name: '511NY cameras + traffic',
    bucket: 'FADED', state: 'BLOCKED_APPROVAL', temporal: 'NO_DATA',
    measured: 'NO_DATA', officialUrl: null,
    note: 'Faded/inert: application already submitted, manual review — do NOT re-apply. Key (if approved) to secure store only, never chat/frontend.' }),
  R({ id: 'media-pics', section: 'media', name: 'Photos of Union Square/14th St',
    bucket: 'GAP', state: 'NO_DATA_GAP', temporal: 'NO_DATA',
    measured: 'NO_DATA', officialUrl: null,
    note: 'Gap: no lawful measured photo source on record for this node; hunt owed (official/NYC Open Data/CC with licence+attribution). No copied photos, no invented imagery labelled real.' }),
  R({ id: 'media-videos', section: 'media', name: 'Videos of Union Square/14th St',
    bucket: 'GAP', state: 'NO_DATA_GAP', temporal: 'NO_DATA',
    measured: 'NO_DATA', officialUrl: null,
    note: 'Gap: no embed-licensed video source on record; official-channel link-out hunt owed. Never scraped streams, never private/enforcement CCTV.' }),
];

/* ---- Transit: subway predicted-only, bus faded tap-queue ---- */
const SUBWAY: [string, string][] = [
  ['L', 'subway-l'], ['N', 'subway-nqrw'], ['Q', 'subway-nqrw'],
  ['R', 'subway-nqrw'], ['W', 'subway-nqrw'], ['4', 'subway-1234567'],
  ['5', 'subway-1234567'], ['6', 'subway-1234567'],
];
const SUBWAY_ROWS: UnionSquareRow[] = SUBWAY.map(([line, feed]) => R({
  id: `subway-${line.toLowerCase()}`, section: 'transit-subway',
  name: `${line} train — 14 St-Union Sq`,
  bucket: 'WIRED', state: 'PREDICTED_ROUTE_WIRED_UNMEASURED',
  temporal: 'PREDICTED', measured: 'UNMEASURED',
  officialUrl: 'https://www.mta.info/',
  note: `Gateway mta.gtfsRt feed ${feed} is surface-only today (byte length, no bytes surfaced); src/mta-arrivals.ts decodes TripUpdate predictions only, vehicle positions dropped unread. Board = NO_DATA until integrator surfaces bytes + dated probe. Scheduled times not ingested (NO_DATA, never invented). Never LIVE, never a vehicle on a map.`,
}));
const BUSES = ['M14A', 'M14D', 'M1', 'M2', 'M3', 'M5', 'M7', 'M9', 'M101', 'M102', 'M103'];
const BUS_ROWS: UnionSquareRow[] = BUSES.map((route) => R({
  id: `bus-${route.toLowerCase()}`, section: 'transit-bus',
  name: `${route} bus — Union Square/14th St`,
  bucket: 'FADED', state: 'FADED_TAP_QUEUE', temporal: 'NO_DATA',
  measured: 'NO_DATA', officialUrl: null,
  note: `${MTA_BUS_TAP_QUEUE_ROW.reason} Unlock: ${MTA_BUS_TAP_QUEUE_ROW.unlock} Scheduled/predicted both NO_DATA here until then; route presence is catalog, stops/times never invented.`,
}));

/* ---- Places: official links only, hours/facts NO_DATA ---- */
const PLACES: [string, string, string][] = [
  ['union-square-park', 'Union Square Park', 'https://www.nycgovparks.org/parks/union-square-park'],
  ['greenmarket', 'Union Square Greenmarket (GrowNYC)', 'https://www.grownyc.org/greenmarket'],
  ['strand', 'Strand Book Store', 'https://www.strandbooks.com/'],
  ['union-square-partnership', 'Union Square Partnership', 'https://www.unionsquarenyc.org/'],
  ['mta-station', 'MTA 14 St-Union Sq station info', 'https://www.mta.info/'],
  ['nypl', 'NYPL (nearby branches via official site)', 'https://www.nypl.org/'],
];
const PLACE_ROWS: UnionSquareRow[] = PLACES.map(([id, name, url]) => R({
  id: `place-${id}`, section: 'places', name, bucket: 'CATALOG',
  state: 'OFFICIAL_LINK_OUT_CATALOG', temporal: 'LINK_OUT',
  measured: 'UNMEASURED', officialUrl: url,
  note: 'Official link only; hours/prices/events NO_DATA here (read them on the official page), nothing copied in.',
}));

/* ---- Property: official-link platforms (US set, reused) ---- */
const US_PLATFORM_IDS = ['trulia', 'hotpads', 'zillow', 'redfin', 'realtor', 'rentals-com', 'apartments-com'];
const PROPERTY_ROWS: UnionSquareRow[] = EXTERIOR_PLATFORMS
  .filter((p) => US_PLATFORM_IDS.includes(p.id))
  .map((p) => R({
    id: `property-${p.id}`, section: 'property',
    name: `${p.provider} — Union Square/14th St search`,
    bucket: 'CATALOG', state: 'OFFICIAL_LINK_OUT_CATALOG',
    temporal: 'LINK_OUT', measured: 'UNMEASURED', officialUrl: p.url,
    note: `${p.note} Search happens on the official site; no listing/price/photo copied into MTI6. Rate/limit UNKNOWN.`,
  }));

/* ---- Radio: NYC rows from dispatcher-radio catalog, link-out ---- */
const RADIO_ROWS: UnionSquareRow[] = DISPATCHER_RADIO_ROWS
  .filter((r) => /new york|nyc/i.test(r.place))
  .map((r) => R({
    id: `radio-${r.id}`, section: 'radio', name: r.name,
    bucket: r.status === 'FADED' ? 'FADED'
      : (r.status === 'GAP' || r.status === 'BLOCKED_NEVER') ? 'GAP' : 'CATALOG',
    state: `RADIO_${r.status}`,
    temporal: r.pageUrl?.startsWith('https://') ? 'LINK_OUT' : 'NO_DATA',
    measured: 'UNMEASURED',
    officialUrl: r.pageUrl?.startsWith('https://') ? r.pageUrl : null,
    note: `${r.place} · ${r.category} · ${r.officialness}. Play on provider/agency page only, never embedded/recorded/rebroadcast; feed up/down UNKNOWN until tap; encrypted/tactical never.`,
  }));

/* ---- Environment: wired-route labels, honestly dated ---- */
const ENV_ROWS: UnionSquareRow[] = [
  R({ id: 'env-weather', section: 'environment', name: 'Weather — Open-Meteo current (gateway openmeteo.current)',
    bucket: 'WIRED', state: 'WIRED_ROUTE_DATED_ELSEWHERE', temporal: 'DATED_SNAPSHOT',
    measured: 'DATED_ELSEWHERE', officialUrl: null,
    note: 'Keyless gateway route; matrix record: answered 2026-12-27 (not at this node, not remeasured). Forecast = PREDICTED, current = dated snapshot, never invented; NO_DATA on failure. NWS nws.forecast is the wired fallback route.' }),
  R({ id: 'env-air', section: 'environment', name: 'Air quality — Open-Meteo (gateway openmeteo.airQuality)',
    bucket: 'WIRED', state: 'WIRED_ROUTE_CONFIGURED_UNTESTED', temporal: 'NO_DATA',
    measured: 'UNMEASURED', officialUrl: null,
    note: 'Keyless gateway route wired 2026-12-27 CONFIGURED_UNTESTED, dated probe owed; values NO_DATA here until probed, never invented AQI.' }),
  R({ id: 'env-tide', section: 'environment', name: 'Tide — NOAA CO-OPS The Battery 8518750 (nearest catalog station)',
    bucket: 'CATALOG', state: 'CATALOG_ROUTE_UNMEASURED', temporal: 'NO_DATA',
    measured: 'UNMEASURED', officialUrl: 'https://tidesandcurrents.noaa.gov/',
    note: 'Keyless NOAA route catalogued in live-feeds-keyless (noaa-tide-battery, station 8518750); no gateway action on record, not node-local (Union Square is inland — Battery is the reference station), values NO_DATA here until wired+probed.' }),
];

export const NYC_UNION_SQUARE_ROWS: UnionSquareRow[] = [
  ...MEDIA, ...SUBWAY_ROWS, ...BUS_ROWS, ...PLACE_ROWS,
  ...PROPERTY_ROWS, ...RADIO_ROWS, ...ENV_ROWS,
];

/* ---- Exterior/interior truth labels per named place ----
 * VERIFIED needs a verified source on record (none today = 0);
 * RECONSTRUCTED needs a real footprint on record (none today, so
 * classifier honestly returns NO_DATA); FICTIONAL is story-only.
 * Labels come only from classifyInterior, never hand-assigned. */
export interface UnionSquarePlaceTruth {
  placeId: string; name: string;
  exteriorLabel: InteriorClass | 'NO_DATA';
  interiorLabel: InteriorClass | 'NO_DATA';
  fictionalLabel: InteriorClass | 'NO_DATA';
  reason: string;
}
export const NYC_UNION_SQUARE_PLACE_TRUTH: UnionSquarePlaceTruth[] =
  PLACES.map(([id, name]) => {
    const ext = classifyInterior({ requestedClass: 'RECONSTRUCTED', sensitivity: 'PUBLIC' });
    const fic = classifyInterior({ requestedClass: 'FICTIONAL', sensitivity: 'PUBLIC', fictionalPlace: true });
    const lab = (c: InteriorClass | 'NONE'): InteriorClass | 'NO_DATA' =>
      c === 'NONE' ? 'NO_DATA' : c;
    return {
      placeId: id, name,
      exteriorLabel: lab(ext.effectiveClass),
      interiorLabel: lab(ext.effectiveClass),
      fictionalLabel: lab(fic.effectiveClass),
      reason: `No verified plan/photo/footprint on record for ${name}: exterior+interior NO_DATA today (VERIFIED 0, RECONSTRUCTED only once a lawful footprint lands, labelled BOT_BUILT, never shown as real). FICTIONAL only in story/free-roam, labelled. Private/restricted parts refused NO_DATA.`,
    };
  });

/* ---- Enterable categories: reused registry + labels ---- */
export const NYC_UNION_SQUARE_ENTERABLE = ENTERABLE_PLACE_CATEGORIES.map((c) => {
  const pattern = enterableInfoLabel({ categoryId: c.id });
  const priv = enterableInfoLabel({ categoryId: c.id, sensitivity: 'PRIVATE' });
  return {
    categoryId: c.id, label: c.label, botCreator: c.botCreator,
    nodeCount: 'UNKNOWN' as const,
    patternLabel: pattern.label, privateLabel: priv.label,
    huntOwed: `Union Square ${c.label}: lawful public source hunt owed before any exact/VERIFIED claim; until then RECONSTRUCTION labelled in info.`,
    fallback: ['official-open-source', 'official-link-out', 'bot-reconstruction-labelled', 'NO_DATA'],
    canExecute: false as const,
  };
});

export function nycUnionSquareCounts() {
  const byBucket: Record<UnionSquareBucket, number> =
    { WIRED: 0, CATALOG: 0, FADED: 0, GAP: 0 };
  const bySection: Record<string, number> = {};
  for (const r of NYC_UNION_SQUARE_ROWS) {
    byBucket[r.bucket]++;
    bySection[r.section] = (bySection[r.section] ?? 0) + 1;
  }
  const labelSplit: Record<EnterableInfoLabel, number> =
    { VERIFIED: 0, RECONSTRUCTION: 0, FICTIONAL: 0, NO_DATA: 0 };
  for (const r of NYC_UNION_SQUARE_ENTERABLE) labelSplit[r.patternLabel]++;
  return {
    node: NYC_UNION_SQUARE_NODE.id,
    total: NYC_UNION_SQUARE_ROWS.length,
    wired: byBucket.WIRED, catalog: byBucket.CATALOG,
    faded: byBucket.FADED, gap: byBucket.GAP,
    partsSum: byBucket.WIRED + byBucket.CATALOG + byBucket.FADED + byBucket.GAP,
    bySection,
    subwayLines: SUBWAY_ROWS.length, busRoutes: BUS_ROWS.length,
    enterableCategories: NYC_UNION_SQUARE_ENTERABLE.length,
    labelSplit, verifiedToday: labelSplit.VERIFIED,
    connected: 0, live: 0, execution: NYC_UNION_SQUARE_EXECUTION,
  };
}

export function nycUnionSquareProblems(): string[] {
  const out: string[] = [];
  const c = nycUnionSquareCounts();
  if (c.partsSum !== c.total) out.push('wired+catalog+faded+gap must sum to total');
  if (new Set(NYC_UNION_SQUARE_ROWS.map((r) => r.id)).size !== c.total)
    out.push('row ids must be unique');
  if (NYC_UNION_SQUARE_NODE.path.join('>') !==
    'USA>New York>New York City>Manhattan>Union Square/14th St')
    out.push('node path must be USA>New York>New York City>Manhattan>Union Square/14th St');
  if (NYC_UNION_SQUARE_NODE.coordLabel !== 'CATALOG_CENTROID_APPROX')
    out.push('coords must stay labelled catalog centroid approx');
  const subway = NYC_UNION_SQUARE_ROWS.filter((r) => r.section === 'transit-subway');
  if (subway.map((r) => r.name[0]).join('') !== 'LNQRW456')
    out.push('subway lines must be exactly L N Q R W 4 5 6');
  for (const r of subway) {
    if (r.temporal !== 'PREDICTED') out.push(`${r.id}: subway temporal must be PREDICTED`);
    const feed = /feed (\S+)/.exec(r.note)?.[1] ?? '';
    if (!(MTA_GTFS_RT_FEED_IDS as readonly string[]).includes(feed))
      out.push(`${r.id}: feed ${feed} not a gateway mta.gtfsRt feed id`);
  }
  const buses = NYC_UNION_SQUARE_ROWS.filter((r) => r.section === 'transit-bus');
  if (buses.length !== 11) out.push('bus routes must be 11 (M14A/M14D/M1/M2/M3/M5/M7/M9/M101/M102/M103)');
  for (const r of buses)
    if (r.bucket !== 'FADED' || r.officialUrl !== null)
      out.push(`${r.id}: bus must stay faded tap-queue, no tap`);
  const byId = (id: string) => NYC_UNION_SQUARE_ROWS.find((r) => r.id === id);
  if (byId('media-earthcam')?.bucket !== 'CATALOG'
    || !byId('media-earthcam')?.state.includes('UNMEASURED'))
    out.push('EarthCam must be catalog link-out UNMEASURED');
  if (byId('media-nycdot')?.state !== 'BLOCKED_AGREEMENT' || byId('media-nycdot')?.bucket !== 'FADED')
    out.push('NYCDOT must be faded BLOCKED_AGREEMENT');
  if (byId('media-511ny')?.state !== 'BLOCKED_APPROVAL' || byId('media-511ny')?.bucket !== 'FADED'
    || !byId('media-511ny')?.note.includes('do NOT re-apply'))
    out.push('511NY must be faded BLOCKED_APPROVAL, no re-apply');
  for (const r of NYC_UNION_SQUARE_ROWS) {
    if (r.canExecute !== false) out.push(`${r.id}: canExecute must be false`);
    if (/\bLIVE\b/.test(r.state)) out.push(`${r.id}: no LIVE state without dated evidence`);
    if (r.bucket === 'FADED' && r.officialUrl !== null && r.section !== 'radio')
      out.push(`${r.id}: faded rows are inert, no tap`);
    if (r.officialUrl !== null && !r.officialUrl.startsWith('https://'))
      out.push(`${r.id}: official link must be https`);
    if ((r.bucket === 'GAP') && r.temporal !== 'NO_DATA')
      out.push(`${r.id}: gap rows are NO_DATA`);
  }
  if (PROPERTY_ROWS.length !== 7) out.push('US property platforms must be 7');
  if (RADIO_ROWS.length === 0) out.push('NYC radio catalog rows must be present');
  for (const t of NYC_UNION_SQUARE_PLACE_TRUTH)
    if (t.exteriorLabel === 'VERIFIED' || t.interiorLabel === 'VERIFIED')
      out.push(`${t.placeId}: VERIFIED without verified source on record`);
  if (c.verifiedToday !== 0) out.push('verifiedToday must be honest 0');
  for (const r of NYC_UNION_SQUARE_ENTERABLE) {
    if (r.nodeCount !== 'UNKNOWN') out.push(`${r.categoryId}: node count UNKNOWN until measured`);
    if (r.privateLabel !== 'NO_DATA') out.push(`${r.categoryId}: private must refuse NO_DATA`);
    if (r.fallback[r.fallback.length - 1] !== 'NO_DATA')
      out.push(`${r.categoryId}: fallback must end NO_DATA`);
  }
  if (nycUnionSquareCanExecute() !== false) out.push('execution must stay DISABLED');
  return out;
}

export const NYC_UNION_SQUARE_RULES = [
  'DEEP NODE, CATALOG ONLY: USA>New York>New York City>Manhattan>Union Square/14th St; coords approx catalog centroid labelled, per-place coords UNKNOWN.',
  'MEDIA LAWFUL PUBLIC ONLY: EarthCam link-out catalog UNMEASURED, NYCDOT faded BLOCKED_AGREEMENT, 511NY faded BLOCKED_APPROVAL do-not-re-apply, pics/videos NO_DATA gap until lawful licensed source.',
  'TRANSIT PREDICTED-ONLY: L N Q R W 4 5 6 via gateway mta.gtfsRt + mta-arrivals decoder (positions dropped, NO_DATA until bytes surfaced + dated probe); buses M14A/M14D/M1/M2/M3/M5/M7/M9/M101/M102/M103 faded tap-queue; scheduled NO_DATA, never invented, never LIVE.',
  'PLACES/PROPERTY/RADIO OFFICIAL LINK-OUT ONLY: nothing copied in, hours/prices/listings NO_DATA here, radio plays on provider page only.',
  'ENVIRONMENT WIRED-ROUTE LABELS HONEST: weather dated-elsewhere, air configured-untested, tide catalog route (Battery reference, inland node) — values NO_DATA here until probed at node.',
  'TRUTH LABELS REUSED: exterior/interior VERIFIED 0 today, RECONSTRUCTED only with footprint (BOT_BUILT), FICTIONAL story-only, private NO_DATA; enterable labels via enterableInfoLabel.',
  'Counts wired/catalog/faded/gap are parts that sum to total; NO_DATA never zero-for-absence, never invented; execution DISABLED.',
] as const;
