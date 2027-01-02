/* Lane K scaleup (2027-01-02): transport nodes everywhere
 * (airports / stations / bus stops) + place history 1950s-now.
 *
 * STANDALONE: no imports, no network, no keys, no execution.
 * Integrator drops this file in as-is; renderers consume the
 * pure functions at the bottom.
 *
 * HONESTY LAW (same as every MTI6 lane):
 * - Counts are ROWS IN THIS CATALOG, never world totals.
 *   "Every airport/station/bus stop on Earth" is a GAP row,
 *   named as a gap, never a claim. UNKNOWN is never zero.
 * - wired  = already in the repo with dated evidence (named).
 * - catalog= known public source, link-out / bulk download,
 *            NOT fetched or verified live by this lane.
 * - faded  = waiting on a key / licence / agreement / probe;
 *            fully inert, tap explains what turns it on.
 * - gap    = no lawful complete source known; NO_DATA.
 * - History: NO invented stories, NO invented photos. An item
 *   exists only with archive + licence + credit + date +
 *   source URL. A decade with no verified item is NO_DATA,
 *   with the archive routes a bot/owner would search next.
 *   A search route is not a photo and proves nothing exists.
 *
 * REPO-FIRST (nothing rebuilt, nothing upgraded):
 * - MTA subway GTFS-RT wired keyless, PREDICTED arrivals only
 *   (gateway mta.gtfsRt; lane B transit-decode-20270102).
 * - BART GTFS-RT wired, predicted-only permanently; MBTA
 *   GTFS-RT faded, observed paint BLOCKED (decode+join+probe).
 * - Sofia GTFS surface CONNECTION_TESTED_DIRECT 2027-01-01,
 *   terms owed -> catalog, never LIVE.
 * - Transitland Atlas DMFR consumer exists
 *   (src/lanes13-16-transitland-atlas.ts, CC-BY catalog,
 *   hosted REST key-gated, NOT_CONNECTED).
 * - Credited real photos wired: src/real-photo-pack.ts
 *   (25 Wikimedia Commons stills, attribution verbatim).
 * - Union Square node exists (src/nyc-unionsquare-media-
 *   20270102.ts) with measured 0 pics in the pack: gap kept.
 * This lane fetched NOTHING itself; two facts below carry a
 * dated web check (2027-01-02) and say so in their note.
 */

export const PLACE_HISTORY_DATE = '2027-01-02' as const;
export const PLACE_HISTORY_CAN_EXECUTE = false as const;
export const NO_DATA = 'NO_DATA' as const;

export type Bucket = 'wired' | 'catalog' | 'faded' | 'gap';
export type Scope = 'NYC' | 'US' | 'WORLD';

/* ------------------------------------------------------------------ */
/* Part 1 — transport nodes: airports / stations / bus stops          */
/* ------------------------------------------------------------------ */

export type NodeCategory =
  | 'airport-large'        // scheduled-service international/major
  | 'airport-medium'       // regional scheduled service
  | 'airport-small'        // GA fields, strips, closed fields
  | 'heliport-seaplane'    // heliports, seaplane bases, balloonports
  | 'rail-station'         // intercity / commuter rail station
  | 'metro-station'        // subway / metro station
  | 'tram-lightrail-stop'  // tram, streetcar, light-rail stop
  | 'bus-terminal'         // intercity bus terminal / coach station
  | 'bus-stop'             // local bus stop (the long tail)
  | 'intermodal-hub';      // combined airport+rail+bus complex

export const NODE_CATEGORIES: readonly NodeCategory[] = [
  'airport-large', 'airport-medium', 'airport-small',
  'heliport-seaplane', 'rail-station', 'metro-station',
  'tram-lightrail-stop', 'bus-terminal', 'bus-stop',
  'intermodal-hub',
] as const;

export interface TransportNodeRow {
  id: string;
  label: string;
  category: NodeCategory;
  scope: Scope;
  bucket: Bucket;
  /** Official/public homepage or download page; null for gap. */
  link: string | null;
  /** Licence of the node data itself; 'UNKNOWN' if unstated. */
  licence: string;
  access: 'keyless' | 'key-required' | 'paid-licence' | 'agreement' | 'none';
  /** What the row actually gives the map (pins? arrivals?). */
  gives: string;
  /** Repo evidence for wired; dated check for catalog; else ''. */
  evidence: string;
  /** What would change this row's bucket. */
  turnsOn: string;
  isLive: false; // a node catalog is never a live claim
}

type NodeIn = Omit<TransportNodeRow, 'isLive'>;
const node = (r: NodeIn): TransportNodeRow => ({ ...r, isLive: false });

export const TRANSPORT_NODE_ROWS: TransportNodeRow[] = [
  /* --- airports --- */
  node({ id: 'ourairports-world', label: 'OurAirports open data (all sizes, worldwide)',
    category: 'airport-large', scope: 'WORLD', bucket: 'catalog',
    link: 'https://ourairports.com/data/', licence: 'Public domain (credit requested, not required)',
    access: 'keyless', gives: 'Nightly CSV of airports/heliports/seaplane bases: codes, lat/lng, type, scheduled-service flag',
    evidence: 'Checked 2027-01-02: public-domain nightly CSVs (airports/runways/frequencies/navaids); no accuracy guarantee',
    turnsOn: 'Bulk-import the CSV as a dated snapshot + count pins per type; then wired as dated stills, never LIVE.' }),
  node({ id: 'ourairports-medium-small', label: 'OurAirports medium/small/closed fields',
    category: 'airport-medium', scope: 'WORLD', bucket: 'catalog',
    link: 'https://ourairports.com/data/', licence: 'Public domain (credit requested, not required)',
    access: 'keyless', gives: 'Regional + GA + closed fields in the same CSV, split by type field',
    evidence: 'Same dated check as ourairports-world; type split not yet imported or counted here',
    turnsOn: 'Same import; render medium/small faded-readable until scheduled-service flag is shown per pin.' }),
  node({ id: 'faa-nasr-us', label: 'FAA NASR / 5010 airport data (US)',
    category: 'airport-small', scope: 'US', bucket: 'catalog',
    link: 'https://www.faa.gov/air_traffic/flight_info/aeronav/aero_data/NASR_Subscription/',
    licence: 'US government data; terms per FAA page', access: 'keyless',
    gives: 'Authoritative US airport/heliport records incl. small private fields',
    evidence: '', turnsOn: 'Dated bulk download + licence note recorded; cross-check against OurAirports, never summed with it.' }),
  node({ id: 'openflights-airports', label: 'OpenFlights airport database',
    category: 'airport-large', scope: 'WORLD', bucket: 'catalog',
    link: 'https://openflights.org/data.html', licence: 'ODbL (attribution + share-alike)',
    access: 'keyless', gives: 'Airport codes/names/coords; older snapshot, route data stale',
    evidence: '', turnsOn: 'Only as a cross-check; ODbL share-alike must be ruled on before merging into MTI6 data.' }),
  node({ id: 'wikidata-airports', label: 'Wikidata airports (SPARQL)',
    category: 'airport-medium', scope: 'WORLD', bucket: 'catalog',
    link: 'https://query.wikidata.org/', licence: 'CC0 (structured data)',
    access: 'keyless', gives: 'Airports with IATA/ICAO, coords, inception dates — also feeds history decades',
    evidence: '', turnsOn: 'Dated SPARQL snapshot with query recorded; inception date is a claim, not a photo.' }),
  node({ id: 'gap-airport-completeness', label: 'Every airstrip on Earth, verified complete',
    category: 'airport-small', scope: 'WORLD', bucket: 'gap',
    link: null, licence: 'UNKNOWN', access: 'none',
    gives: 'Nothing — no registry proves completeness; private/unregistered strips are unknowable',
    evidence: '', turnsOn: 'Never fully; shrink the gap per country with national registers, labelled per source.' }),
  node({ id: 'faded-airport-live-boards', label: 'Live departure/arrival boards per airport',
    category: 'airport-large', scope: 'WORLD', bucket: 'faded',
    link: null, licence: 'Per-provider, mostly paid/keyed', access: 'key-required',
    gives: 'Nothing until a keyed provider is owner-tapped; schedule playback stays SCHEDULED',
    evidence: 'Repo state: planes move by timetable playback (src/planes-boats-20270102.ts), never LIVE',
    turnsOn: 'Owner taps a free-tier flight-data key into the secure box, then dated TEST LIVE.' }),

  /* --- heliport / seaplane --- */
  node({ id: 'ourairports-heli-seaplane', label: 'OurAirports heliports + seaplane bases',
    category: 'heliport-seaplane', scope: 'WORLD', bucket: 'catalog',
    link: 'https://ourairports.com/data/', licence: 'Public domain (credit requested, not required)',
    access: 'keyless', gives: 'Heliport/seaplane/balloonport rows in the same nightly CSV',
    evidence: 'Same dated check as ourairports-world',
    turnsOn: 'Same bulk import, own map layer; hospital/police heliports labelled, no live traffic implied.' }),

  /* --- rail stations --- */
  node({ id: 'osm-rail-stations', label: 'OpenStreetMap rail stations (Overpass/extracts)',
    category: 'rail-station', scope: 'WORLD', bucket: 'catalog',
    link: 'https://www.openstreetmap.org/', licence: 'ODbL (attribution + share-alike)',
    access: 'keyless', gives: 'Station pins worldwide where mappers added them; coverage uneven',
    evidence: '', turnsOn: 'Dated regional extracts (not planet scrape); ODbL attribution rendered with pins.' }),
  node({ id: 'amtrak-gtfs-stations', label: 'Amtrak GTFS static (US rail stations)',
    category: 'rail-station', scope: 'US', bucket: 'catalog',
    link: 'https://www.amtrak.com/', licence: 'UNKNOWN until feed terms recorded',
    access: 'keyless', gives: 'Amtrak stops.txt station pins + scheduled times (SCHEDULED, never observed)',
    evidence: '', turnsOn: 'Record feed URL + terms from official page, dated download, then catalog pins.' }),
  node({ id: 'digitraffic-fi-stations', label: 'Digitraffic Finland rail stations',
    category: 'rail-station', scope: 'WORLD', bucket: 'catalog',
    link: 'https://www.digitraffic.fi/en/railway-traffic/', licence: 'CC BY 4.0 (Fintraffic, per Digitraffic terms)',
    access: 'keyless', gives: 'Finnish station metadata; repo probe read station HKI train array',
    evidence: 'Repo gateway-probes-20270101: GET rata.digitraffic.fi station HKI -> array[20]; never LIVE label',
    turnsOn: 'Gateway leg + dated preview probe past the 401 wall.' }),
  node({ id: 'gap-world-rail-stations', label: 'Every rail station worldwide, one registry',
    category: 'rail-station', scope: 'WORLD', bucket: 'gap',
    link: null, licence: 'UNKNOWN', access: 'none',
    gives: 'Nothing — no single lawful complete registry; per-country/operator GTFS + OSM only',
    evidence: '', turnsOn: 'Shrink per country as feeds are catalogued; the world row stays gap.' }),

  /* --- metro stations --- */
  node({ id: 'mta-subway-stations', label: 'MTA subway stations + GTFS-RT arrivals (NYC)',
    category: 'metro-station', scope: 'NYC', bucket: 'wired',
    link: 'https://www.mta.info/', licence: 'MTA open data terms (recorded in repo)',
    access: 'keyless', gives: 'Station pins + PREDICTED arrivals only — never train positions, never LIVE',
    evidence: 'Repo: gateway mta.gtfsRt wired keyless, bytes measured; lane B transit-decode-20270102',
    turnsOn: 'Already wired; dated preview probe owed past the 401 wall.' }),
  node({ id: 'bart-stations', label: 'BART stations + GTFS-RT (SF Bay Area)',
    category: 'metro-station', scope: 'US', bucket: 'wired',
    link: 'https://www.bart.gov/', licence: 'BART open data terms (recorded in repo)',
    access: 'keyless', gives: 'Station pins + PREDICTED arrivals only, permanently — BART feed has no positions',
    evidence: 'Repo: gateway bart.gtfsRt wired; predicted-only recorded in handler',
    turnsOn: 'Already wired; dated preview probe owed past the 401 wall.' }),
  node({ id: 'mbta-stations', label: 'MBTA stations + GTFS-RT (Boston)',
    category: 'metro-station', scope: 'US', bucket: 'faded',
    link: 'https://www.mbta.com/', licence: 'MBTA open data terms (recorded in repo)',
    access: 'keyless', gives: 'Nothing painted yet: observed-position candidate, paint BLOCKED',
    evidence: 'Repo: gateway mbta.gtfsRt configured; decode+static join+probe still owed',
    turnsOn: 'Protobuf entity decode + static GTFS join + dated gateway probe; then observed paint.' }),
  node({ id: 'sofia-metro-gtfs', label: 'Sofia GTFS surface (Bulgaria)',
    category: 'metro-station', scope: 'WORLD', bucket: 'catalog',
    link: null, licence: 'UNKNOWN — terms owed', access: 'keyless',
    gives: 'Feed surface only; no station pins claimed until terms + join recorded',
    evidence: 'Repo: sofia.gtfs CONNECTION_TESTED_DIRECT 2027-01-01, surface-only, terms owed',
    turnsOn: 'Record licence terms, then static stops join with dated probe.' }),
  node({ id: 'gap-world-metro-stations', label: 'Every metro station worldwide, one registry',
    category: 'metro-station', scope: 'WORLD', bucket: 'gap',
    link: null, licence: 'UNKNOWN', access: 'none',
    gives: 'Nothing — per-city GTFS/OSM only; many systems publish no feed',
    evidence: '', turnsOn: 'Shrink city by city; world row stays gap.' }),

  /* --- tram / light rail --- */
  node({ id: 'osm-tram-stops', label: 'OpenStreetMap tram/light-rail stops',
    category: 'tram-lightrail-stop', scope: 'WORLD', bucket: 'catalog',
    link: 'https://www.openstreetmap.org/', licence: 'ODbL (attribution + share-alike)',
    access: 'keyless', gives: 'Tram/light-rail stop pins where mapped; uneven outside Europe',
    evidence: '', turnsOn: 'Dated regional extracts with ODbL attribution; per-city GTFS preferred where published.' }),
  node({ id: 'gap-tram-feeds', label: 'Tram/light-rail GTFS for most cities',
    category: 'tram-lightrail-stop', scope: 'WORLD', bucket: 'gap',
    link: null, licence: 'UNKNOWN', access: 'none',
    gives: 'Nothing — many tram operators publish no open feed; OSM pins are the fallback',
    evidence: '', turnsOn: 'Catalogue operator feeds as found (MobilityData/Transitland Atlas triage).' }),

  /* --- bus terminals --- */
  node({ id: 'osm-bus-terminals', label: 'OpenStreetMap bus terminals / coach stations',
    category: 'bus-terminal', scope: 'WORLD', bucket: 'catalog',
    link: 'https://www.openstreetmap.org/', licence: 'ODbL (attribution + share-alike)',
    access: 'keyless', gives: 'Terminal pins (amenity=bus_station) where mapped',
    evidence: '', turnsOn: 'Dated regional extracts; verify big terminals against operator pages before labelling.' }),
  node({ id: 'faded-intercity-bus-aggregators', label: 'Intercity bus schedules (aggregator APIs)',
    category: 'bus-terminal', scope: 'WORLD', bucket: 'faded',
    link: null, licence: 'Paid/keyed per provider', access: 'paid-licence',
    gives: 'Nothing — no free lawful worldwide coach timetable; link-out to operators only',
    evidence: '', turnsOn: 'Owner ruling on a paid/keyed provider, or per-operator GTFS where published.' }),
  node({ id: 'gap-bus-terminal-registry', label: 'Every bus terminal worldwide, one registry',
    category: 'bus-terminal', scope: 'WORLD', bucket: 'gap',
    link: null, licence: 'UNKNOWN', access: 'none',
    gives: 'Nothing — no global registry exists; OSM + operator pages only',
    evidence: '', turnsOn: 'Shrink per country; world row stays gap.' }),

  /* --- bus stops (the long tail) --- */
  node({ id: 'mta-bus-stops-gtfs', label: 'MTA bus stops (GTFS static stops.txt, NYC)',
    category: 'bus-stop', scope: 'NYC', bucket: 'catalog',
    link: 'https://www.mta.info/developers', licence: 'MTA open data terms (record terms on import)',
    access: 'keyless', gives: 'NYC bus stop pins from static GTFS; arrivals stay predicted/scheduled-labelled',
    evidence: '', turnsOn: 'Dated static GTFS download + stops count recorded; join to wired realtime leg.' }),
  node({ id: 'transitland-atlas-stops', label: 'Transitland Atlas feed catalog (stops via operator GTFS)',
    category: 'bus-stop', scope: 'WORLD', bucket: 'catalog',
    link: 'https://www.transit.land/', licence: 'Atlas CC-BY 4.0; each feed keeps its own licence stanza',
    access: 'keyless', gives: 'Catalog of operator feeds whose stops.txt holds the bus stops; triage before use',
    evidence: 'Repo: DMFR consumer src/lanes13-16-transitland-atlas.ts; hosted REST NOT_CONNECTED',
    turnsOn: 'Per-feed licence triage (existing consumer) + dated stops import per operator.' }),
  node({ id: 'faded-transitland-rest', label: 'Transitland hosted REST (stops/departures API)',
    category: 'bus-stop', scope: 'WORLD', bucket: 'faded',
    link: 'https://www.transit.land/', licence: 'Free key tier; terms per Transitland',
    access: 'key-required', gives: 'Nothing — key stored by name only in repo, stops/departures NOT_CONNECTED',
    evidence: 'Repo: transit-geo-seams records TRANSITLAND_API_KEY by NAME only; KEY STORED != CONNECTED',
    turnsOn: 'Owner secure-box key paste + dated TEST LIVE; never fetch the key for him.' }),
  node({ id: 'osm-bus-stops', label: 'OpenStreetMap bus stops',
    category: 'bus-stop', scope: 'WORLD', bucket: 'catalog',
    link: 'https://www.openstreetmap.org/', licence: 'ODbL (attribution + share-alike)',
    access: 'keyless', gives: 'Bus stop pins where mapped; dense in some cities, absent in others — never "all"',
    evidence: '', turnsOn: 'Dated regional extracts; label coverage per city, NO_DATA where unmapped.' }),
  node({ id: 'gap-world-bus-stops', label: 'Every bus stop on Earth',
    category: 'bus-stop', scope: 'WORLD', bucket: 'gap',
    link: null, licence: 'UNKNOWN', access: 'none',
    gives: 'Nothing — no complete registry exists anywhere; informal stops worldwide are unrecorded',
    evidence: '', turnsOn: 'Never fully; shrink per city via GTFS/OSM, labelled per source and date.' }),

  /* --- intermodal hubs --- */
  node({ id: 'wikidata-intermodal-hubs', label: 'Wikidata intermodal hubs (airport+rail+bus)',
    category: 'intermodal-hub', scope: 'WORLD', bucket: 'catalog',
    link: 'https://query.wikidata.org/', licence: 'CC0 (structured data)',
    access: 'keyless', gives: 'Major combined complexes with coords + inception dates',
    evidence: '', turnsOn: 'Dated SPARQL snapshot; hub pin links child airport/station/bus rows, never double-counted.' }),
  node({ id: 'gap-hub-child-links', label: 'Hub-to-child node linking (which stops belong to which hub)',
    category: 'intermodal-hub', scope: 'WORLD', bucket: 'gap',
    link: null, licence: 'UNKNOWN', access: 'none',
    gives: 'Nothing — no source publishes hub membership; proximity guessing would invent facts',
    evidence: '', turnsOn: 'Manual verified links for major hubs first, each with source + date.' }),
];

/* ------------------------------------------------------------------ */
/* Part 2 — place history 1950s-now: archives + decade buckets        */
/* ------------------------------------------------------------------ */

export const DECADES = [
  '1950s', '1960s', '1970s', '1980s',
  '1990s', '2000s', '2010s', '2020s',
] as const;
export type Decade = (typeof DECADES)[number];

export const decadeOf = (year: number): Decade | null => {
  if (!Number.isInteger(year) || year < 1950 || year > 2029) return null;
  return DECADES[Math.floor((year - 1950) / 10)];
};

export type ArchiveId = 'wikimedia-commons' | 'loc' | 'nara' | 'nypl';

export interface ArchiveSource {
  id: ArchiveId;
  label: string;
  bucket: Bucket;
  link: string;
  /** How rights work there — per item, never assumed. */
  licenceRule: string;
  /** Credit line shape the renderer must show verbatim. */
  creditRule: string;
  access: 'keyless' | 'key-required';
  evidence: string;
  turnsOn: string;
}

export const ARCHIVE_SOURCES: ArchiveSource[] = [
  { id: 'wikimedia-commons', label: 'Wikimedia Commons', bucket: 'wired',
    link: 'https://commons.wikimedia.org/',
    licenceRule: 'Per file: CC0 / CC BY / CC BY-SA / public domain; read extmetadata, never assume',
    creditRule: 'Attribution line + licence + link to Commons file page, rendered with the image',
    access: 'keyless',
    evidence: 'Repo: src/real-photo-pack.ts, 25 credited dated stills wired; Harlem + Union Square measured 0 in pack',
    turnsOn: 'Already wired; new places/decades added file by file with extmetadata check.' },
  { id: 'loc', label: 'Library of Congress (loc.gov)', bucket: 'catalog',
    link: 'https://www.loc.gov/',
    licenceRule: 'Per item: much is public domain / no known restrictions, some is rights-restricted; item rights field decides',
    creditRule: 'LOC item title + creator if named + loc.gov item URL + rights statement verbatim',
    access: 'keyless',
    evidence: '', turnsOn: 'Dated item-level pulls via loc.gov JSON; rights field recorded per item before any image ships.' },
  { id: 'nara', label: 'National Archives Catalog (NARA)', bucket: 'catalog',
    link: 'https://catalog.archives.gov/',
    licenceRule: 'Federal records mostly public domain; donated/private material varies — item use-restriction field decides',
    creditRule: 'NARA catalog ID + title + National Archives credit + catalog URL',
    access: 'keyless',
    evidence: '', turnsOn: 'Dated catalog pulls; restriction field recorded per item; strong for airports/stations/federal projects.' },
  { id: 'nypl', label: 'NYPL Digital Collections', bucket: 'faded',
    link: 'https://digitalcollections.nypl.org/',
    licenceRule: 'Public-domain filter exists; PD items free to use, others restricted — item rights statement decides',
    creditRule: 'NYPL citation line from the item page (division + title) + item URL',
    access: 'key-required',
    evidence: 'Checked 2027-01-02: Union Square items exist in Digital Collections with per-item PD rights statements (mostly pre-1950)',
    turnsOn: 'Link-out catalog now; API needs a free key = owner secure-box tap, then dated TEST LIVE.' },
];

export interface HistoryItem {
  id: string;
  kind: 'photo' | 'story';
  /** Year the photo was taken / the event happened. */
  year: number;
  title: string;
  /** One plain sentence, only what the source supports. */
  summary: string;
  archive: ArchiveId | 'web-source';
  /** Exact licence/rights of THIS item; never 'UNKNOWN' shipped. */
  licence: string;
  /** Credit line rendered verbatim next to the item. */
  credit: string;
  /** Item page URL (not a search page). */
  sourceUrl: string;
  /** Date this item was checked against its source. */
  checkedDate: string;
}

export interface DecadeBucket {
  decade: Decade;
  /** NO_DATA when no verified item; never an invented filler. */
  status: 'HAS_ITEMS' | typeof NO_DATA;
  items: HistoryItem[];
  /** Archive search routes for the next hunt; not evidence. */
  searchRoutes: string[];
}

export interface PlaceHistory {
  placeId: string;
  label: string;
  pickerPath: string[];
  buckets: DecadeBucket[];
  canExecute: false;
}

/** Build the 8 decade buckets for any place. Items are placed
 * by their year; decades without verified items stay NO_DATA
 * with search routes. Pure: same input, same output. */
export function buildPlaceHistory(
  placeId: string, label: string, pickerPath: string[],
  items: HistoryItem[], routesByDecade: Partial<Record<Decade, string[]>> = {},
): PlaceHistory {
  const buckets = DECADES.map((decade): DecadeBucket => {
    const mine = items.filter((i) => decadeOf(i.year) === decade)
      .sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));
    return {
      decade,
      status: mine.length ? 'HAS_ITEMS' : NO_DATA,
      items: mine,
      searchRoutes: routesByDecade[decade] ?? defaultRoutes(label, decade),
    };
  });
  return { placeId, label, pickerPath, buckets, canExecute: false };
}

export function defaultRoutes(label: string, decade: Decade): string[] {
  const start = 1950 + DECADES.indexOf(decade) * 10;
  return [
    `Wikimedia Commons: search "${label}" + category browse, filter ${start}-${start + 9}, check extmetadata licence`,
    `LOC loc.gov: search "${label}", filter date ${start}-${start + 9}, read item rights field`,
    `NARA catalog.archives.gov: search "${label}", filter ${start}-${start + 9}, read use-restriction field`,
    `NYPL Digital Collections: search "${label}", public-domain filter, ${start}-${start + 9} (NYC places)`,
  ];
}

/* --- Worked example: NYC / Union Square / 14th St -------------
 * Only two items are verified; both are stories, zero photos.
 * Every other decade is NO_DATA with routes. That emptiness is
 * the honest state: repo pack measured 0 Union Square pics,
 * and NYPL Union Square holdings found 2027-01-02 are mostly
 * pre-1950. Nothing below was invented to fill a decade. */
export const UNION_SQUARE_ITEMS: HistoryItem[] = [
  { id: 'usq-greenmarket-1976', kind: 'story', year: 1976,
    title: 'Union Square Greenmarket opens',
    summary: 'The Union Square Greenmarket opened on August 30, 1976, the second Greenmarket in NYC after 59th St that July.',
    archive: 'web-source', licence: 'CC BY-SA (Wikipedia text; facts cited, not copied)',
    credit: 'Farmers\' markets in New York City, Wikipedia contributors',
    sourceUrl: 'https://en.wikipedia.org/wiki/Farmers\'_markets_in_New_York_City',
    checkedDate: '2027-01-02' },
  { id: 'usq-union-square-cafe-1985', kind: 'story', year: 1985,
    title: 'Union Square Cafe opens',
    summary: 'Danny Meyer\'s Union Square Cafe opened in 1985, part of the square\'s revival alongside the Greenmarket.',
    archive: 'web-source', licence: 'All rights reserved (Edible Manhattan); fact cited, text not copied',
    credit: 'Edible Manhattan, "Feeding the City: Celebrating 50 Years of Greenmarkets"',
    sourceUrl: 'https://ediblemanhattan.com/food-for-thought/feeding-the-city-celebrating-greenmarkets/',
    checkedDate: '2027-01-02' },
];

export const UNION_SQUARE_HISTORY: PlaceHistory = buildPlaceHistory(
  'union-square-14th', 'Union Square / 14th Street',
  ['World', 'United States', 'New York', 'New York City', 'Manhattan', 'Union Square / 14th Street'],
  UNION_SQUARE_ITEMS,
);

/* ------------------------------------------------------------------ */
/* Counts + validation (counts must sum, every time)                  */
/* ------------------------------------------------------------------ */

export interface BucketCounts {
  total: number; wired: number; catalog: number; faded: number; gap: number;
}
export const countsSum = (c: BucketCounts): boolean =>
  c.wired + c.catalog + c.faded + c.gap === c.total;

const bucketCounts = <T extends { bucket: Bucket }>(rows: T[]): BucketCounts => ({
  total: rows.length,
  wired: rows.filter((r) => r.bucket === 'wired').length,
  catalog: rows.filter((r) => r.bucket === 'catalog').length,
  faded: rows.filter((r) => r.bucket === 'faded').length,
  gap: rows.filter((r) => r.bucket === 'gap').length,
});

export interface TransportCounts extends BucketCounts {
  byCategory: Record<NodeCategory, BucketCounts>;
  byScope: Record<Scope, number>;
}
export function transportCounts(rows = TRANSPORT_NODE_ROWS): TransportCounts {
  const byCategory = {} as Record<NodeCategory, BucketCounts>;
  for (const cat of NODE_CATEGORIES)
    byCategory[cat] = bucketCounts(rows.filter((r) => r.category === cat));
  return {
    ...bucketCounts(rows), byCategory,
    byScope: {
      NYC: rows.filter((r) => r.scope === 'NYC').length,
      US: rows.filter((r) => r.scope === 'US').length,
      WORLD: rows.filter((r) => r.scope === 'WORLD').length,
    },
  };
}

export interface HistoryCounts {
  archives: BucketCounts;
  decades: number; decadesWithItems: number; decadesNoData: number;
  items: number; photos: number; stories: number;
}
export function historyCounts(place: PlaceHistory = UNION_SQUARE_HISTORY): HistoryCounts {
  const items = place.buckets.flatMap((b) => b.items);
  const withItems = place.buckets.filter((b) => b.status === 'HAS_ITEMS').length;
  return {
    archives: bucketCounts(ARCHIVE_SOURCES),
    decades: place.buckets.length,
    decadesWithItems: withItems,
    decadesNoData: place.buckets.length - withItems,
    items: items.length,
    photos: items.filter((i) => i.kind === 'photo').length,
    stories: items.filter((i) => i.kind === 'story').length,
  };
}

/** Item gate: nothing ships without licence+credit+date+URL,
 * a real archive, and a year inside 1950-2029. */
export function historyItemProblems(i: HistoryItem): string[] {
  const out: string[] = [];
  if (!decadeOf(i.year)) out.push(`${i.id}: year ${i.year} outside 1950-2029`);
  if (!i.licence || i.licence === 'UNKNOWN') out.push(`${i.id}: licence missing/UNKNOWN`);
  if (!i.credit) out.push(`${i.id}: credit missing`);
  if (!/^https:\/\//.test(i.sourceUrl)) out.push(`${i.id}: sourceUrl must be https item page`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(i.checkedDate)) out.push(`${i.id}: checkedDate must be YYYY-MM-DD`);
  if (i.kind === 'photo' && i.archive === 'web-source')
    out.push(`${i.id}: photos must come from a named archive, not web-source`);
  return out;
}

export function placeHistoryProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const r of TRANSPORT_NODE_ROWS) {
    if (ids.has(r.id)) out.push(`duplicate node id ${r.id}`);
    ids.add(r.id);
    if (r.bucket === 'gap' && r.link !== null) out.push(`${r.id}: gap must have link null`);
    if (r.bucket !== 'gap' && r.access !== 'key-required' && r.access !== 'paid-licence' && !r.link && !r.evidence)
      out.push(`${r.id}: non-gap keyless row needs a link or repo evidence (never an invented URL)`);
    if (r.bucket === 'wired' && !r.evidence) out.push(`${r.id}: wired needs repo evidence`);
    if (r.bucket === 'faded' && r.turnsOn.length < 10) out.push(`${r.id}: faded must say what turns it on`);
    if (!r.licence) out.push(`${r.id}: licence missing (use UNKNOWN)`);
  }
  const tc = transportCounts();
  if (!countsSum(tc)) out.push('transport counts do not sum');
  for (const cat of NODE_CATEGORIES) {
    if (tc.byCategory[cat].total < 1) out.push(`category ${cat} has no rows`);
    if (!countsSum(tc.byCategory[cat])) out.push(`category ${cat} counts do not sum`);
  }
  if (tc.byScope.NYC + tc.byScope.US + tc.byScope.WORLD !== tc.total)
    out.push('scope counts do not sum to total');
  const ac = bucketCounts(ARCHIVE_SOURCES);
  if (!countsSum(ac)) out.push('archive counts do not sum');
  for (const a of ARCHIVE_SOURCES)
    if (a.bucket === 'wired' && !a.evidence) out.push(`archive ${a.id}: wired needs evidence`);
  for (const item of UNION_SQUARE_ITEMS) out.push(...historyItemProblems(item));
  const hc = historyCounts();
  if (hc.decades !== 8) out.push('must be exactly 8 decade buckets 1950s-2020s');
  if (hc.decadesWithItems + hc.decadesNoData !== hc.decades)
    out.push('decade counts do not sum');
  if (hc.photos + hc.stories !== hc.items) out.push('item kind counts do not sum');
  for (const b of UNION_SQUARE_HISTORY.buckets) {
    if (b.status === NO_DATA && b.items.length) out.push(`${b.decade}: NO_DATA with items`);
    if (b.status === 'HAS_ITEMS' && !b.items.length) out.push(`${b.decade}: HAS_ITEMS empty`);
    if (!b.searchRoutes.length) out.push(`${b.decade}: missing search routes`);
    for (const i of b.items)
      if (decadeOf(i.year) !== b.decade) out.push(`${i.id}: in wrong decade bucket`);
  }
  return out;
}

/** Plain-language label a renderer can show verbatim. */
export function nodeLabel(r: TransportNodeRow): string {
  switch (r.bucket) {
    case 'wired': return `${r.label} — wired (dated evidence, never LIVE)`;
    case 'catalog': return `${r.label} — catalog source, not fetched yet`;
    case 'faded': return `${r.label} — waiting: ${r.turnsOn}`;
    case 'gap': return `${r.label} — NO_DATA gap, no complete source known`;
  }
}
export function decadeLabel(b: DecadeBucket): string {
  return b.status === NO_DATA
    ? `${b.decade}: NO_DATA yet — no verified photo or story; archive routes ready`
    : `${b.decade}: ${b.items.length} verified item(s), credited + dated`;
}
