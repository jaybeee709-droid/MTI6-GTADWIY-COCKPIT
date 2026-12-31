/* Global Database Categories (Lane F, 2026-12-30, base e97ab0f).
 * Repo-first audit: the 22 owner-spec database categories did NOT
 * exist as one catalog (grep: no global-database-categories module;
 * coverage was scattered across earth-provider-registry,
 * country-sources-data, world-camera-engine/registry,
 * api-full-hookup-matrix, api-acquisition-registry,
 * master-universal-api-registry). Built here ONLY: that missing
 * catalog. Nothing rebuilt, nothing wired, nothing fetched.
 * Laws: DISCOVERED != VERIFIED != WIRED; UNKNOWN licence stays
 * UNKNOWN (never invented); faded = waiting on key/licence and
 * inert; DO_NOT_GET traps stay traps; execution DISABLED. */
export const GLOBAL_DB_CAN_EXECUTE = false as const;
export const GLOBAL_DB_DATE = '2026-12-30' as const;

export type SourceStatus = 'WIRED' | 'CATALOG' | 'FADED' | 'DISCOVERED' | 'DO_NOT_GET' | 'UNKNOWN';
export interface CandidateSource {
  name: string; licence: string; auth: string; coverage: string;
  status: SourceStatus; evidence: string; trap?: string;
}
export interface DbCategory {
  id: string; label: string; repoEvidence: string[];
  sources: CandidateSource[]; gap: string; wholeWorldDone: false;
}
const S = (name: string, licence: string, auth: string, coverage: string,
  status: SourceStatus, evidence: string, trap?: string): CandidateSource =>
  ({ name, licence, auth, coverage, status, evidence, ...(trap ? { trap } : {}) });
const C = (id: string, label: string, repoEvidence: string[],
  sources: CandidateSource[], gap: string): DbCategory =>
  ({ id, label, repoEvidence, sources, gap, wholeWorldDone: false });

export const GLOBAL_DB_CATEGORIES: DbCategory[] = [
  C('geographic', 'Geographic', ['src/country-sources-data.ts (OSM/Nominatim/Overpass leg)', 'src/world-geo-entity.ts (entity model)', 'src/earth-provider-registry.ts (OSM/Natural Earth)'], [
    S('OpenStreetMap + Nominatim + Overpass', 'ODbL, © OpenStreetMap contributors', 'keyless, tile/usage policy', 'global, thin where unmapped', 'WIRED', 'earth-provider-registry OSM row; country-sources mapping leg KEYLESS_LIVE'),
    S('Natural Earth (vendored)', 'public domain', 'none, in-repo', 'global country polygons', 'WIRED', 'earth-provider-registry Natural Earth row'),
    S('GeoNames', 'UNKNOWN in repo (verify before use)', 'free account/username', 'global place names', 'FADED', '18 repo files mention GeoNames; no tested leg cited'),
    S('Overture Maps places', 'UNKNOWN in repo', 'keyless bulk', 'global places', 'DISCOVERED', 'named in country-sources homes leg only'),
  ], 'No single geo hierarchy join across categories yet (capability 2).'),
  C('camera', 'Camera', ['src/world-camera-engine.ts (12 subject categories, 179-country traffic split)', 'src/world-camera-registry.ts', 'src/research30-cameras.ts (DriveBC tested)'], [
    S('Gov DOT / 511 still feeds (DriveBC, NYCDOT, Caltrans, UDOT…)', 'per-agency terms; UNKNOWN where unrecorded', 'keyless mostly', 'US/CA + scattered world; 129 gap countries', 'WIRED', 'world-camera-engine WORLD_TRAFFIC_COVERAGE_179; gateway census:120'),
    S('Windy Webcams', 'Windy Webcams free-tier terms: link-back, visible credit, no cache/archive, stills never live video', 'free key (keyed)', 'worldwide listed webcams only', 'FADED', 'world-camera-registry windy row; dated-probes-2026-12-27 windy CONNECTION_TESTED (dated still)', 'Keyed = faded/inert until key leg proven in current build; Pro tier trap (provider-hookups).'),
    S('Skyline Webcams', 'UNKNOWN — licence unverified', 'UNKNOWN', 'tourist cams, UNKNOWN coverage', 'CATALOG', '20 repo files mention Skyline; no licence record found', 'Licence unverified: link-out/catalog only, never embed-as-ours.'),
    S('EarthCam', 'UNKNOWN — licence unverified; repo: no API, embed needs paid licence', 'paid licence', 'landmark cams', 'FADED', 'provider-hookups EarthCam row; guardian-approvals earthcam', 'Licence unverified: faded until licensed path ruled.'),
  ], '129/179 traffic gap countries; whole-world NOT done.'),
  C('photography', 'Photography', ['src/api-get-b-keyless.ts (commons.search, openverse.images)', 'src/api-full-hookup-matrix.ts:350-353'], [
    S('Wikimedia Commons', 'per-file licence + author; null = UNKNOWN', 'keyless MediaWiki', 'global', 'DISCOVERED', 'api-get-b commons leg; dated probe UPSTREAM_ERROR, direct 200 is not gateway-tested'),
    S('Openverse', 'per-work CC as reported; Openverse does not verify licence', 'anonymous/keyless', 'global CC media', 'WIRED', 'api-full-hookup-matrix openverse CONNECTION_TESTED; api-get-b openverse leg'),
    S('Flickr', 'per-photo licence — check every photo, never blanket', 'API key', 'global', 'DISCOVERED', '0 repo files mention Flickr (grep 2026-12-30)', 'Licence is per-photo; some photos all-rights-reserved.'),
    S('Panoramax', 'UNKNOWN in repo', 'keyless', 'street-level photos, partial', 'DISCOVERED', 'api-rotation panoramax row only'),
  ], 'No media library with per-item licence ledger yet (capability 4).'),
  C('satellite', 'Satellite', ['src/earth-provider-registry.ts (Esri/GIBS/Cesium rows)', 'src/country-sources-data.ts satellite leg', 'src/discovery-stac-registry.ts'], [
    S('NASA GIBS / GOES GeoColor', 'NASA public', 'keyless', 'Americas near-live; global dated layers', 'WIRED', 'earth-provider-registry GIBS row; dated picture, never live video'),
    S('Esri World Imagery', 'Esri/Maxar/Earthstar attribution, display only', 'keyless tiles', 'global dated', 'WIRED', 'earth-provider-registry Esri row'),
    S('Cesium ion', 'Cesium ion terms, Community quota step-down never charge', 'owner token', 'global 3D', 'FADED', 'earth-provider-registry Cesium KEY_REQUIRED'),
    S('Copernicus / Sentinel STAC', 'UNKNOWN in repo', 'UNKNOWN', 'global', 'DISCOVERED', 'discovery-stac-registry exists; no tested Sentinel leg cited'),
  ], 'No free live satellite; still = NEAR-LIVE/dated, never LIVE VIDEO.'),
  C('weather', 'Weather', ['src/country-sources-data.ts weather leg', 'src/universal-network-expansion.ts data.weather', 'src/weather-sky-paint.ts'], [
    S('Open-Meteo', 'noncommercial licence label (repo)', 'keyless', 'global forecast', 'WIRED', 'country-sources weather leg; universal-network-expansion licence note'),
    S('NWS api.weather.gov', 'public domain', 'keyless, User-Agent', 'USA alerts/forecast', 'WIRED', 'earth-provider-registry NWS row'),
    S('RainViewer radar', 'UNKNOWN in repo', 'keyless', 'global radar mosaic', 'CATALOG', 'named in country-sources weather leg only'),
    S('Windy weather', 'UNKNOWN in repo for weather API (webcam terms separate)', 'keyed', 'global', 'FADED', 'Windy keyed legs in api-acquisition-registry', 'Keyed = faded; do not confuse with Windy Webcams terms.'),
  ], 'Official alerts strongest US/EU; gaps elsewhere named, not filled.'),
  C('aviation', 'Aviation', ['src/earth-provider-registry.ts (adsb.lol/OpenSky)', 'src/dated-probes-2026-12-27.ts adsb-lol CONNECTION_TESTED'], [
    S('adsb.lol', 'personal use (repo)', 'keyless, ~500/day/IP', 'global receiver coverage, holes exist', 'WIRED', 'dated-probes-2026-12-27: 40 aircraft rows CONNECTION_TESTED'),
    S('OpenSky Network', 'research/personal terms (repo)', 'anonymous limited / account', 'global', 'DISCOVERED', 'gateway 502 UPSTREAM_ERROR 2026-12-27, not retried; adsb.lol carries'),
    S('ADS-B Exchange', 'UNKNOWN in repo — terms must be checked before any use', 'UNKNOWN', 'global receiver network', 'DISCOVERED', 'not found as a wired leg in repo grep', 'Terms trap: commercial/licence terms unverified — DISCOVERED only, never foundation.'),
  ], 'Receiver coverage holes = NO_DATA, never invented aircraft.'),
  C('maritime', 'Maritime', ['src/earth-provider-registry.ts (Digitraffic/AISStream)', 'src/research30-warnings.ts AIS shrink warning', 'src/fifty-b-lane15-digitraffic-marine.ts'], [
    S('Digitraffic AIS (Fintraffic)', 'CC BY 4.0 Fintraffic', 'keyless', 'Finland/Baltic only', 'WIRED', 'earth-provider-registry Digitraffic row'),
    S('AISStream', 'provider terms', 'API key', 'was global', 'DO_NOT_GET', 'api-acquisition-registry: AISStream DEAD, shutting down Dec 31 2026, new keys disabled', 'Ends Dec 31 2026 — DO NOT GET, never foundation/fallback. Pre-2027 AIS counts stale after shrink.'),
    S('MarineTraffic', 'UNKNOWN in repo', 'keyed/paid tiers', 'global AIS', 'FADED', '1 repo file (master-universal-api-registry) mentions MarineTraffic', 'Keyed = faded; no key fetch without owner ruling.'),
    S('AISHub / Open Waters', 'UNKNOWN in repo', 'keyed', 'global, shrinking Jan 1 2027', 'DISCOVERED', 'research30-warnings: AISHub leaves Open Waters Jan 1 2027'),
  ], 'Global keyless AIS does not exist in repo evidence; Baltic wired, rest NO_DATA.'),
  C('transport', 'Transport', ['src/country-sources-data.ts transport leg', 'src/transit-geo-seams.ts', 'src/api-full-hookup-matrix.ts GTFS legs'], [
    S('Mobility Database GTFS / agency GTFS-RT (MTA, TfL, SNCF…)', 'per-agency terms', 'keyless mostly, some keys', 'cities with published feeds', 'WIRED', 'country-sources transport leg KEYLESS_LIVE; schedule-only labelled, never animated as live'),
    S('Digitraffic trains/roads (Finland)', 'CC BY 4.0 Fintraffic (AIS row evidence; rail licence UNKNOWN in repo)', 'keyless', 'Finland', 'CATALOG', 'country-sources transport leg names Digitraffic ships/trains'),
    S('511 / DOT incident feeds', 'per-state terms; 511NY approval-required', 'mixed', 'US states', 'FADED', 'earth-provider-registry 511NY APPROVAL_REQUIRED'),
  ], 'No global transit truth; per-city feeds or NO_DATA.'),
  C('news', 'News', ['src/local-news.ts (NewsAPI note)', 'src/country-sources-data.ts news leg', 'src/api-acquisition-registry.ts newsapi SKIP'], [
    S('GDELT', 'UNKNOWN licence detail in repo; keyless leg in use', 'keyless', 'global', 'WIRED', 'country-sources news leg GDELT keyless'),
    S('Official RSS (papers/TV/gov)', 'publisher terms; headline/link-out', 'keyless', 'per-country chains, gaps named', 'CATALOG', 'country-sources news leg RSS chain'),
    S('Guardian API', 'UNKNOWN in repo until key leg tested', 'free key, owner tap', 'global', 'FADED', 'country queue: Guardian key paste + TEST LIVE owed'),
    S('NewsAPI.org', 'dev-only terms, no production (repo)', 'free key', 'global headlines', 'DO_NOT_GET', 'api-acquisition-registry: NewsAPI SKIP dev-only; master registry SKIP_DELIBERATE', 'DO-NOT-GET: free tier is a dev-only trap; never queue.'),
  ], 'Local chains incomplete per country; GDELT/world fallback named as fallback.'),
  C('business', 'Business', ['src/api-full-hookup-matrix.ts (FRED/BLS/BOE legs)', '137 repo files mention business (scattered)'], [
    S('FRED (fred.csv keyless / fred.series keyed)', 'UNKNOWN licence detail in repo', 'csv keyless; series key stored', 'US macro series', 'WIRED', 'api-full-hookup-matrix fred: csv CONNECTION_TESTED, keyed leg KEY_STORED not tested'),
    S('BLS series', 'UNKNOWN in repo', 'keyless leg', 'US labour stats', 'WIRED', 'api-full-hookup-matrix bls CONNECTION_TESTED'),
    S('SEC EDGAR / company filings', 'UNKNOWN in repo', 'keyless, UA rules', 'US filers', 'DISCOVERED', 'no tested EDGAR leg cited in matrix grep'),
    S('OpenCorporates', 'UNKNOWN in repo', 'keyed', 'global registries', 'DISCOVERED', 'no repo leg cited'),
  ], 'Company-level global registry is a gap; macro legs wired only.'),
  C('government', 'Government', ['src/api-full-hookup-matrix.ts (congress/census legs)', '41 repo files mention government'], [
    S('Congress.gov', 'UNKNOWN in repo', 'key stored, untested', 'US federal bills', 'FADED', 'api-full-hookup-matrix congress KEY_STORED, dated probe owed'),
    S('Census ACS', 'UNKNOWN in repo', 'key stored, untested', 'US demographics', 'FADED', 'api-full-hookup-matrix header: Census key present, not connected'),
    S('data.gov / Socrata city portals (NYC Open Data)', 'NYC open data terms (repo); others per-portal UNKNOWN', 'keyless / optional token', 'US federal + cities', 'CATALOG', 'earth-provider-registry NYC Open Data row NOT_CONNECTED'),
    S('CourtListener', 'UNKNOWN in repo', 'free account', 'US courts', 'DISCOVERED', 'signup mail noted in memory; stored != connected'),
  ], 'Non-US government data mostly catalog/gap, not wired.'),
  C('environment', 'Environment', ['src/api-full-hookup-matrix.ts (openaq leg)', 'src/discovery-stac-registry.ts', '115 repo files mention environment'], [
    S('OpenAQ', 'UNKNOWN in repo', 'key stored, untested', 'global air quality stations', 'FADED', 'api-full-hookup-matrix openaq KEY_STORED not connected/tested'),
    S('USGS water / volcano HANS', 'UNKNOWN licence detail in repo; US gov source', 'keyless', 'US + volcanoes', 'WIRED', 'api-full-hookup-matrix usgs CONNECTION_TESTED (quakes/volcanoes)'),
    S('NASA FIRMS fires', 'UNKNOWN licence detail in repo', 'keyed leg recorded-live', 'global fire detections', 'WIRED', 'api-full-hookup-matrix nasa FIRMS RECORDED_LIVE basis 2026-12-26'),
    S('Copernicus Atmosphere / CAMS', 'UNKNOWN in repo', 'UNKNOWN', 'global', 'DISCOVERED', 'no tested leg cited'),
  ], 'Air-quality leg faded until dated probe; station gaps = NO_DATA.'),
  C('disaster', 'Disaster', ['src/api-full-hookup-matrix.ts disasters GDACS + usgs legs', 'src/country-sources-data.ts emergency leg'], [
    S('GDACS', 'UNKNOWN licence detail in repo', 'keyless', 'global disasters', 'WIRED', 'api-full-hookup-matrix disasters GDACS RECORDED basis'),
    S('USGS earthquakes', 'UNKNOWN licence detail in repo; US gov source', 'keyless', 'global quakes', 'WIRED', 'api-full-hookup-matrix usgs.quakes CONNECTION_TESTED, measured zero is real zero'),
    S('NASA EONET', 'UNKNOWN in repo', 'keyless', 'global natural events', 'WIRED', 'api-full-hookup-matrix nasa.eonet CONNECTION_TESTED 2026-12-27'),
    S('ReliefWeb', 'UNKNOWN in repo', 'keyless/appname', 'global humanitarian', 'DISCOVERED', 'no tested leg cited'),
  ], 'Local emergency feeds vary; official only, gaps named.'),
  C('energy', 'Energy', ['src/api-full-hookup-matrix.ts (eia/nrel legs)', '31 repo files mention energy'], [
    S('EIA', 'UNKNOWN in repo', 'key stored, untested', 'US energy prices/stats', 'FADED', 'api-full-hookup-matrix eia KEY_STORED, dated probe owed'),
    S('NREL', 'UNKNOWN in repo', 'key stored, untested', 'US renewables/EV', 'FADED', 'api-full-hookup-matrix header NREL key present'),
    S('OpenChargeMap', 'UNKNOWN in repo', 'free key queue', 'global EV chargers', 'DISCOVERED', 'country queue names OpenChargeMap; no tested leg'),
    S('ENTSO-E / grid operators', 'UNKNOWN in repo', 'keyed/token', 'Europe grids', 'DISCOVERED', 'no repo leg cited'),
  ], 'No live grid truth wired; keyed legs faded until probes.'),
  C('health', 'Health', ['src/api-full-hookup-matrix.ts openfda/pubmed legs', '264 repo files mention health (mostly UI, not data)'], [
    S('openFDA enforcement', 'UNKNOWN in repo', 'keyless', 'US recalls/enforcement', 'WIRED', 'api-full-hookup-matrix openfda CONNECTION_TESTED, no substitute verdict'),
    S('PubMed E-utilities', 'UNKNOWN in repo', 'keyless', 'global biomedical literature', 'WIRED', 'api-full-hookup-matrix pubmed CONNECTION_TESTED'),
    S('WHO data / GHO', 'UNKNOWN in repo', 'keyless claimed, unverified', 'global health stats', 'DISCOVERED', 'no tested WHO leg cited'),
    S('CDC WONDER / data.cdc.gov', 'UNKNOWN in repo', 'keyless Socrata claimed, unverified', 'US', 'DISCOVERED', 'no tested leg cited'),
  ], 'No personal health data ever; public stats only, mostly gap.'),
  C('education', 'Education', ['src/api-full-hookup-matrix.ts openlibrary leg', '28 repo files mention education'], [
    S('Open Library', 'catalogue metadata; licence UNKNOWN in repo', 'keyless', 'global books', 'WIRED', 'api-full-hookup-matrix openlibrary.search CONNECTION_TESTED'),
    S('UNESCO UIS', 'UNKNOWN in repo', 'UNKNOWN', 'global education stats', 'DISCOVERED', 'no repo leg cited'),
    S('World Bank EdStats / WDI', 'UNKNOWN in repo', 'keyless claimed, unverified', 'global indicators', 'DISCOVERED', 'no tested leg cited'),
    S('Internet Archive', 'per-item licence UNKNOWN', 'keyless search leg named', 'global', 'CATALOG', 'api-full-hookup-matrix librivox fallback names archive.search'),
  ], 'Education stats are a discovered gap, not wired.'),
  C('tourism', 'Tourism', ['src/api-full-hookup-matrix.ts nps/ridb legs', 'src/landmark-windows.ts', '10 repo files mention tourism'], [
    S('NPS parks API', 'UNKNOWN in repo', 'key stored, untested', 'US national parks', 'FADED', 'api-full-hookup-matrix nps KEY_STORED, probe owed'),
    S('RIDB recreation.gov', 'UNKNOWN in repo', 'phone-required signup, blocked', 'US facilities/campsites', 'FADED', 'api-full-hookup-matrix ridb BLOCKED phone step owner-only'),
    S('Wikivoyage', 'CC licence claimed generally; UNKNOWN in repo', 'keyless', 'global guides', 'DISCOVERED', 'no repo leg cited'),
    S('OpenTripMap', 'UNKNOWN in repo', 'keyed', 'global POI', 'DISCOVERED', 'no repo leg cited'),
  ], 'Tourism cams link-out only; no global POI truth wired.'),
  C('sports', 'Sports', ['src/api-full-hookup-matrix.ts openf1/jolpica legs', 'src/api-rotation.ts sports rows'], [
    S('OpenF1', 'UNKNOWN in repo', 'keyless leg configured', 'F1 sessions', 'DISCOVERED', 'api-full-hookup-matrix openf1 WIRED_KEYLESS_UNTESTED, probe owed'),
    S('Jolpica F1', 'UNKNOWN in repo', 'keyless leg configured', 'F1 results', 'DISCOVERED', 'api-full-hookup-matrix jolpica untested, probe owed'),
    S('TheSportsDB', 'UNKNOWN in repo', 'keyless/free key', 'multi-sport', 'CATALOG', 'api-rotation thesportsdb row only'),
    S('NHL / MLB official stats APIs', 'UNKNOWN in repo', 'keyless claimed, unverified', 'US leagues', 'CATALOG', 'api-rotation nhl row only'),
  ], 'No dated sports probe yet; scores never invented.'),
  C('science', 'Science', ['src/api-full-hookup-matrix.ts crossref/arxiv/openalex/semanticscholar legs'], [
    S('Crossref', 'metadata; licence UNKNOWN in repo', 'keyless', 'global scholarly', 'WIRED', 'api-full-hookup-matrix crossref CONNECTION_TESTED'),
    S('OpenAlex', 'UNKNOWN in repo', 'keyless', 'global scholarly graph', 'WIRED', 'api-full-hookup-matrix openalex CONNECTION_TESTED'),
    S('arXiv', 'per-paper licence; metadata leg only', 'keyless Atom', 'preprints', 'WIRED', 'api-full-hookup-matrix arxiv CONNECTION_TESTED'),
    S('Semantic Scholar', 'UNKNOWN in repo', 'unauthenticated shared pool', 'papers', 'FADED', 'api-full-hookup-matrix semanticscholar RATE_LIMITED 429 hard stop, no retry'),
  ], '429 = hard stop; no fallback hop invented.'),
  C('space', 'Space', ['src/earth-provider-registry.ts WhereTheISS row', 'src/api-full-hookup-matrix.ts launchlibrary leg'], [
    S('WhereTheISS', 'free API (repo)', 'keyless', 'ISS position', 'WIRED', 'earth-provider-registry WhereTheISS LIVE row'),
    S('CelesTrak TLE', 'UNKNOWN in repo', 'keyless', 'satellite elements', 'CATALOG', 'earth-provider-registry fallback + api-rotation celestrak row'),
    S('Launch Library 2', 'UNKNOWN in repo', 'keyless leg configured', 'global launches', 'DISCOVERED', 'api-full-hookup-matrix launchlibrary untested, probe owed'),
    S('NASA APOD / api.nasa.gov', 'UNKNOWN in repo', 'key stored, no leg wired', 'imagery', 'FADED', 'api-full-hookup-matrix nasa: APOD leg not wired, KEY_STORED only'),
  ], 'Propagated TLE position labelled predicted, never live-measured.'),
  C('crypto-dex-cex', 'Crypto / DEX-CEX', ['src/dex-registry.ts', 'src/api-full-hookup-matrix.ts market/crypto/defillama legs', '588 repo files mention crypto'], [
    S('CoinGecko', 'UNKNOWN licence detail in repo', 'keyed leg recorded', 'global prices', 'WIRED', 'api-full-hookup-matrix market/crypto RECORDED 2026-12-26; observation only'),
    S('DefiLlama', 'UNKNOWN in repo', 'keyless', 'chains/TVL/DEX', 'WIRED', 'api-full-hookup-matrix defillama CONNECTION_TESTED 426 chains; TVL not a return promise'),
    S('DexScreener / GeckoTerminal', 'UNKNOWN in repo', 'keyless rows', 'DEX pairs', 'CATALOG', 'api-rotation dexscreener/geckoterminal rows'),
    S('Exchange public APIs (Coinbase/Kraken/Binance US)', 'per-exchange terms UNKNOWN in repo', 'keyless public', 'CEX spot', 'CATALOG', 'api-rotation exchange rows; availability law: no exchange hooked up = asset faded/inert'),
  ], 'Prepare-only, CAN_EXECUTE=false; no signing/trades ever from catalog.'),
  C('bot-ops', 'Bot Ops', ['src/worker-engine.ts / worker-runtime.ts', 'src/tool-router-registry.ts', 'src/worlds/BotOpsDepthPanel.tsx', '25 repo files mention bot ops'], [
    S('Internal worker heartbeat registry', 'internal; WORKERS ACTIVE = fresh heartbeats only (60s)', 'internal', 'MTI6 workforce', 'CATALOG', 'memory law + worker-runtime; ships 0/NOT_CONNECTED until real heartbeats'),
    S('Tool Router registry', 'internal; grants disabled/grant-null until owner confirms', 'internal', 'bot tools', 'FADED', 'tool-router-registry; Router DISABLED pending owner grants'),
    S('Bot DNA / principal registry', 'internal; unknown ids denied', 'internal', 'STAR + 12 Tribes + 7 Angels = 20', 'CATALOG', 'principal-registry via world-engine-blueprint mirror note'),
    S('External bot/agent APIs', 'UNKNOWN per provider', 'keyed mostly', 'varies', 'DISCOVERED', 'no external bot-ops leg wired; never claim worker counts without heartbeats'),
  ], 'No fabricated worker counts; spawn needs owner approval + real mission.'),
];

/* 15 ordered build priorities (repo-first: probe/fade-lift before
 * new signups; traps excluded; keyed steps are owner-tap only). */
export const GLOBAL_DB_PRIORITIES: { rank: number; action: string; category: string; why: string }[] = [
  [1, 'Dated probes for KEY_STORED legs: EIA, Congress, Census, NPS, OpenAQ', 'energy/government/tourism/environment', 'Keys already stored; probe lifts faded honestly, no new signup.'],
  [2, 'Geo hierarchy join (country>state>city>place) over world-geo-entity', 'geographic', 'Every other category hangs off place identity.'],
  [3, 'Global source registry consolidation (this catalog as index, not copy)', 'all', 'One truth for licence/auth/status; duplicates hunted.'],
  [4, 'Camera gap audit next tranche of 129 gap countries', 'camera', 'Whole-world claim owed; official feeds first.'],
  [5, 'Maritime post-AISStream plan: Digitraffic + per-region official AIS', 'maritime', 'AISStream ends Dec 31 2026; never foundation.'],
  [6, 'Photography media library with per-item licence ledger (Openverse/Commons)', 'photography', 'Per-photo licence or UNKNOWN; Flickr only per-photo checked.'],
  [7, 'News local-chain gaps per country (RSS/GDELT), NewsAPI stays DO_NOT_GET', 'news', 'Free lawful chain; dev-only trap excluded.'],
  [8, 'Sports dated probes: OpenF1, Jolpica, TheSportsDB', 'sports', 'Configured untested; one probe each, 429 hard stop.'],
  [9, 'Space: Launch Library probe + CelesTrak TLE labelled predicted', 'space', 'Cheap keyless wins, honest labels.'],
  [10, 'Aviation: OpenSky single-bbox recheck; ADS-B Exchange terms review only', 'aviation', 'adsb.lol carries; terms before any new leg.'],
  [11, 'Satellite STAC discovery (Copernicus) licence/auth verification', 'satellite', 'DISCOVERED until terms proven.'],
  [12, 'Business: SEC EDGAR keyless leg design', 'business', 'Company data gap; official source.'],
  [13, 'Health/education stats: WHO + World Bank licence/auth check', 'health/education', 'DISCOVERED gaps; verify before catalog promotion.'],
  [14, 'Tourism: NPS probe; RIDB stays owner phone-tap blocked', 'tourism', 'No bypass of phone gate.'],
  [15, 'Bot Ops: heartbeat truth surface (0/NOT_CONNECTED until fresh)', 'bot-ops', 'Never fabricated worker counts.'],
].map(([rank, action, category, why]) => ({ rank: rank as number, action: action as string, category: category as string, why: why as string }));

/* Five permanent capabilities — blueprint entries with honest status. */
export const PERMANENT_CAPABILITIES = [
  { id: 'global-source-registry', label: 'Global Source Registry', status: 'CATALOG',
    blueprint: 'One registry row per source: category, licence, auth, coverage, status, evidence, trap, fallback. This file is the category index; earth-provider-registry + api-full-hookup-matrix remain leg truth — consolidate, never duplicate rows.',
    evidence: 'src/earth-provider-registry.ts; src/api-full-hookup-matrix.ts; this catalog (22 categories)' },
  { id: 'geo-hierarchy', label: 'Geo Hierarchy', status: 'DISCOVERED',
    blueprint: 'country > state/region > city > neighborhood > place, stable ids, parent links, coords never invented/swapped, aggregator never verifies. Normalize world-data/town-cameras/camera rows INTO world-geo-entity kinds.',
    evidence: 'src/world-geo-entity.ts kinds + source law; join itself not built' },
  { id: 'camera-network', label: 'Camera Network', status: 'CATALOG',
    blueprint: 'Per-camera rows (not just sources): category (12 subject), geo parent, media still/stream/link-out, status LIVE/NEAR_LIVE/STALE/OFFLINE/UNKNOWN, licence+attribution, broken-link handling. Still never live video.',
    evidence: 'src/world-camera-engine.ts; src/world-camera-registry.ts; 179=12+28+10+129 gap honest' },
  { id: 'media-library', label: 'Media Library', status: 'DISCOVERED',
    blueprint: 'Per-item ledger: source, creator, licence (per-photo for Flickr/Commons), attribution string, captured/published date, geo parent, cache rights (Windy: no cache). UNKNOWN licence = not displayable as ours.',
    evidence: 'openverse/commons legs in src/api-get-b-keyless.ts; no ledger built yet' },
  { id: 'discovery-pipeline', label: 'Discovery Pipeline', status: 'CATALOG',
    blueprint: 'DISCOVERED > licence/auth/coverage check > CATALOG or FADED or DO_NOT_GET > owner-tap key if needed > dated probe > WIRED. Candidates never auto-activate accounts, paid services, or permissions; 429 hard stop.',
    evidence: 'src/complete-stack-architecture.ts discovery note; api-acquisition-registry SKIP/DEAD rows' },
] as const;

export function globalDbCategory(id: string): DbCategory | null {
  return GLOBAL_DB_CATEGORIES.find((c) => c.id === id) ?? null;
}
export function globalDbCounts() {
  const byStatus: Record<string, number> = {};
  let sources = 0;
  for (const c of GLOBAL_DB_CATEGORIES) for (const s of c.sources) {
    sources++; byStatus[s.status] = (byStatus[s.status] ?? 0) + 1;
  }
  return { categories: GLOBAL_DB_CATEGORIES.length, sources, byStatus,
    priorities: GLOBAL_DB_PRIORITIES.length, capabilities: PERMANENT_CAPABILITIES.length };
}
export function globalDbProblems(): string[] {
  const p: string[] = [];
  if (GLOBAL_DB_CATEGORIES.length !== 22) p.push('not 22 categories');
  if (new Set(GLOBAL_DB_CATEGORIES.map((c) => c.id)).size !== 22) p.push('duplicate category id');
  for (const c of GLOBAL_DB_CATEGORIES) {
    if (!c.repoEvidence.length || !c.sources.length || !c.gap) p.push(`${c.id} incomplete`);
    if (c.wholeWorldDone !== false) p.push(`${c.id} claims whole-world`);
    for (const s of c.sources) if (!s.licence || !s.auth || !s.coverage || !s.evidence) p.push(`${c.id}/${s.name} missing field`);
  }
  const trap = (cat: string, name: string) => globalDbCategory(cat)?.sources.find((s) => s.name.includes(name));
  if (trap('news', 'NewsAPI')?.status !== 'DO_NOT_GET') p.push('NewsAPI not DO_NOT_GET');
  if (trap('maritime', 'AISStream')?.status !== 'DO_NOT_GET') p.push('AISStream not DO_NOT_GET');
  if (trap('camera', 'Windy')?.status !== 'FADED') p.push('Windy not FADED');
  if (trap('maritime', 'MarineTraffic')?.status !== 'FADED') p.push('MarineTraffic not FADED');
  if (GLOBAL_DB_PRIORITIES.length !== 15) p.push('not 15 priorities');
  if (GLOBAL_DB_PRIORITIES.some((x, i) => x.rank !== i + 1)) p.push('priorities not ordered 1..15');
  if (PERMANENT_CAPABILITIES.length !== 5) p.push('not 5 capabilities');
  return p;
}
