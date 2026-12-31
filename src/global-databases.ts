/* Global Databases (Lane M, 2026-12-30, base 5c00fee).
 * Database-LEVEL registry extending Lane F categories
 * (src/global-database-categories.ts) — F stays category/source truth,
 * this file adds one row per candidate DATABASE in the owner's 22
 * database categories, splitting F rows where the owner list is finer
 * (cameras vs webcam directories; quakes/fires/oceans out of
 * disaster/environment; population/currencies/security/property/
 * infrastructure/3D-buildings new). No duplicate category catalog.
 * Laws: WIRED only with repo evidence; CATALOG = listed, not wired;
 * FADED = keyed/paid/licence-blocked, inert, owner-tap queue only;
 * GAP = named missing slot (not a source, never counted as coverage).
 * Metadata != observations: a catalog/STAC/index row proves a dataset
 * is listed, never that MTI6 holds its observations. No bulk download
 * that violates licence/rate/usage policy — bulk only where the
 * licence explicitly allows it, else per-query/per-tile/per-item.
 * UNKNOWN licence stays UNKNOWN. Nothing fetched/wired here.
 * Execution DISABLED. */
import { GLOBAL_DB_CATEGORIES } from './global-database-categories.ts';

export const GLOBAL_DATABASES_CAN_EXECUTE = false as const;
export const GLOBAL_DATABASES_DATE = '2026-12-30' as const;

export type DbStatus = 'WIRED' | 'CATALOG' | 'FADED' | 'GAP';
export type DbKind = 'metadata-catalog' | 'observations' | 'both' | 'gap-slot';
export type DbAccess = 'keyless' | 'keyed' | 'paid' | 'licence-blocked' | 'internal' | 'none-yet';

export interface DatabaseRow {
  name: string; kind: DbKind; access: DbAccess; status: DbStatus;
  licence: string; coverage: string; bulkPolicy: string;
  evidence: string; tapQueue: boolean; blocked?: string;
}
export interface DatabaseCategory {
  id: string; label: string;
  /** Lane F category id(s) this extends, or null where owner list is new. */
  laneF: string | null;
  databases: DatabaseRow[]; wholeWorldDone: false;
}
const D = (name: string, kind: DbKind, access: DbAccess, status: DbStatus,
  licence: string, coverage: string, bulkPolicy: string, evidence: string,
  tapQueue = false, blocked?: string): DatabaseRow =>
  ({ name, kind, access, status, licence, coverage, bulkPolicy, evidence, tapQueue, ...(blocked ? { blocked } : {}) });
const C = (id: string, label: string, laneF: string | null, databases: DatabaseRow[]): DatabaseCategory =>
  ({ id, label, laneF, databases, wholeWorldDone: false });
const NO_BULK = 'no bulk mirror; per-query within usage policy/rate limits';
const GAP_BULK = 'n/a — gap slot, nothing to download';

export const GLOBAL_DATABASES: DatabaseCategory[] = [
  C('geography', 'Geography', 'geographic', [
    D('OpenStreetMap planet / Nominatim / Overpass', 'both', 'keyless', 'WIRED', 'ODbL, © OpenStreetMap contributors', 'global, thin where unmapped', 'planet extract is licence-allowed but NOT taken; per-query Overpass/Nominatim only', 'Lane F geographic WIRED; earth-provider-registry OSM row'),
    D('Natural Earth (vendored)', 'observations', 'keyless', 'WIRED', 'public domain', 'global country polygons', 'vendored in-repo already', 'Lane F geographic WIRED'),
    D('GeoNames gazetteer', 'both', 'keyed', 'FADED', 'UNKNOWN in repo (verify before use)', 'global place names', NO_BULK, 'Lane F geographic FADED; free username = owner tap', true),
    D('Overture Maps places/buildings themes', 'both', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'global places', 'bulk themes exist upstream; no download until licence verified', 'Lane F geographic DISCOVERED -> CATALOG here'),
    D('Unified geo hierarchy join (country>state>city>place)', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'cross-category place identity', GAP_BULK, 'Lane F geographic gap; world-geo-entity model exists, join unbuilt'),
  ]),
  C('satellite-catalogs', 'Satellite catalogs', 'satellite', [
    D('NASA GIBS / GOES GeoColor layers', 'observations', 'keyless', 'WIRED', 'NASA public', 'Americas near-live; global dated', 'per-tile only, dated picture never LIVE VIDEO', 'Lane F satellite WIRED'),
    D('Esri World Imagery tiles', 'observations', 'keyless', 'WIRED', 'Esri/Maxar/Earthstar attribution, display only', 'global dated', 'display tiles only; no bulk tile harvest', 'Lane F satellite WIRED'),
    D('Copernicus / Sentinel STAC catalog', 'metadata-catalog', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'global scene index', 'STAC search is metadata; scene download is a separate licence/rate decision', 'Lane F satellite DISCOVERED; src/discovery-stac-registry.ts'),
    D('Cesium ion asset catalog', 'metadata-catalog', 'keyed', 'FADED', 'Cesium ion terms, quota step-down never charge', 'global 3D assets', NO_BULK, 'Lane F satellite FADED (owner token)', true),
    D('Landsat / USGS EarthExplorer catalog', 'metadata-catalog', 'keyed', 'FADED', 'UNKNOWN in repo', 'global scene index', 'catalog search != scene possession', 'no repo leg cited; account = owner tap', true),
    D('Free live satellite video', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'does not exist free', GAP_BULK, 'Lane F satellite gap: still = NEAR-LIVE/dated only'),
  ]),
  C('buildings-3d', '3D buildings', null, [
    D('Cesium OSM Buildings tileset', 'observations', 'keyed', 'FADED', 'UNKNOWN in repo (Cesium ion terms apply)', 'global OSM-derived 3D buildings', 'streamed tiles only; no tileset mirror', 'src/cesium-readiness.ts:47 Cesium OSM Buildings ULTRA_TAP; preview UNMEASURED', true),
    D('Google Photorealistic 3D Tiles', 'observations', 'keyed', 'FADED', 'UNKNOWN in repo; display terms apply', 'metro photoreal mesh', 'streamed only; never stacked under OSM Buildings (double buildings)', 'src/cesium-viewer.ts:268; cesium-readiness ULTRA = Google mesh only', true),
    D('Overture buildings theme', 'both', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'global footprints/heights', 'no bulk download until licence verified', 'named via Lane F geographic Overture row only'),
    D('Microsoft GlobalMLBuildingFootprints', 'both', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'global footprints', 'bulk upstream; not taken, licence unverified in repo', 'no repo leg cited'),
    D('Keyless global 3D building truth', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'height/LOD coverage uneven', GAP_BULK, 'both wired-path options are keyed/ULTRA_TAP'),
  ]),
  C('cameras', 'Cameras', 'camera', [
    D('Gov DOT / 511 still feeds (DriveBC, NYCDOT, Caltrans, UDOT…)', 'observations', 'keyless', 'WIRED', 'per-agency terms; UNKNOWN where unrecorded', 'US/CA + scattered; 129/179 gap countries', 'per-camera still fetch; no archive harvest', 'Lane F camera WIRED; world-camera-engine 179 split'),
    D('511NY / approval-required DOT feeds', 'observations', 'licence-blocked', 'FADED', 'approval-required (repo)', 'NY state', NO_BULK, 'Lane F transport 511 FADED', true),
    D('Private CCTV / enforcement / credential-URL cameras', 'observations', 'licence-blocked', 'FADED', 'not public-authorized', 'n/a', 'never', 'Lane G validator refuses private/enforcement/credential URLs', false, 'DO_NOT_GET: public-authorized only'),
    D('129 gap-country official camera feeds', 'gap-slot', 'none-yet', 'GAP', 'n/a', '129 of 179 traffic countries', GAP_BULK, 'Lane F camera gap; whole-world NOT done'),
  ]),
  C('webcam-directories', 'Webcam directories', 'camera', [
    D('Windy Webcams directory', 'both', 'keyed', 'FADED', 'link-back, visible credit, no cache/archive, stills never live video', 'worldwide listed webcams only', 'no cache/archive per terms', 'Lane F camera FADED; directory listing != camera ownership', true),
    D('Skyline Webcams directory', 'metadata-catalog', 'licence-blocked', 'CATALOG', 'UNKNOWN — licence unverified', 'tourist cams, UNKNOWN coverage', 'link-out only; never embed-as-ours', 'Lane F camera CATALOG'),
    D('EarthCam directory', 'metadata-catalog', 'paid', 'FADED', 'UNKNOWN — no API, embed needs paid licence (repo)', 'landmark cams', NO_BULK, 'Lane F camera FADED', true),
    D('Licence-verified global webcam directory', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'global', GAP_BULK, 'every directory above is keyed/paid/UNKNOWN-licence'),
  ]),
  C('photos', 'Photos', 'photography', [
    D('Openverse image index', 'metadata-catalog', 'keyless', 'WIRED', 'per-work CC as reported; Openverse does not verify licence', 'global CC media', 'per-item fetch with licence ledger; index != image rights', 'Lane F photography WIRED (CONNECTION_TESTED)'),
    D('Wikimedia Commons', 'both', 'keyless', 'CATALOG', 'per-file licence + author; null = UNKNOWN', 'global', 'per-file only; no bulk category harvest', 'Lane F photography DISCOVERED (probe UPSTREAM_ERROR)'),
    D('Flickr', 'both', 'keyed', 'FADED', 'per-photo licence — check every photo, never blanket', 'global', NO_BULK, 'Lane F photography DISCOVERED; keyed = tap queue', true),
    D('Panoramax street-level photos', 'both', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'street-level, partial', NO_BULK, 'Lane F photography DISCOVERED; api-rotation row'),
    D('Per-item licence ledger / media library', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'all photo sources', GAP_BULK, 'Lane F photography gap (capability 4 unbuilt)'),
  ]),
  C('news', 'News', 'news', [
    D('GDELT event/news database', 'both', 'keyless', 'WIRED', 'UNKNOWN licence detail in repo; keyless leg in use', 'global', 'per-query; no full GDELT mirror', 'Lane F news WIRED; Lane H claim-status model applies'),
    D('Official RSS chains (papers/TV/gov)', 'observations', 'keyless', 'CATALOG', 'publisher terms; headline/link-out', 'per-country, gaps named', 'headline/link-out; full-text only where licence allows', 'Lane F news CATALOG'),
    D('Guardian API', 'observations', 'keyed', 'FADED', 'UNKNOWN in repo until key leg tested', 'global', NO_BULK, 'Lane F news FADED; key paste + TEST LIVE owed', true),
    D('NewsAPI.org', 'observations', 'licence-blocked', 'FADED', 'dev-only terms, no production (repo)', 'global headlines', 'never', 'Lane F news DO_NOT_GET', false, 'DO_NOT_GET: dev-only trap'),
    D('Complete per-country local news chains', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'countries without official chain', GAP_BULK, 'Lane F news gap; GDELT named fallback only'),
  ]),
  C('aircraft', 'Aircraft', 'aviation', [
    D('adsb.lol ADS-B database', 'observations', 'keyless', 'WIRED', 'personal use (repo)', 'global receiver coverage, holes exist', 'per-query ~500/day/IP; no bulk track archive', 'Lane F aviation WIRED (40 rows CONNECTION_TESTED)'),
    D('OpenSky Network state vectors', 'observations', 'keyed', 'CATALOG', 'research/personal terms (repo)', 'global', NO_BULK, 'Lane F aviation DISCOVERED (gateway 502, not retried)'),
    D('ADS-B Exchange', 'observations', 'licence-blocked', 'CATALOG', 'UNKNOWN — terms must be checked before any use', 'global receiver network', 'never until terms verified', 'Lane F aviation DISCOVERED, terms trap'),
    D('CelesTrak TLE catalog (spacecraft, not aircraft)', 'metadata-catalog', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'orbital elements', 'element sets are predictions when propagated, never live-measured', 'Lane F space CATALOG; listed to prevent category confusion'),
    D('Receiver-hole coverage (oceans/poles)', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'holes = NO_DATA', GAP_BULK, 'Lane F aviation gap; never invented aircraft'),
  ]),
  C('ships', 'Ships', 'maritime', [
    D('Digitraffic AIS (Fintraffic)', 'observations', 'keyless', 'WIRED', 'CC BY 4.0 Fintraffic', 'Finland/Baltic only', 'per-query; regional only', 'Lane F maritime WIRED'),
    D('AISStream', 'observations', 'licence-blocked', 'FADED', 'provider terms; shutting down Dec 31 2026 (repo)', 'was global', 'never', 'Lane F maritime DO_NOT_GET', false, 'DO_NOT_GET: ends Dec 31 2026, new keys disabled'),
    D('MarineTraffic AIS database', 'both', 'paid', 'FADED', 'UNKNOWN in repo', 'global AIS', NO_BULK, 'Lane F maritime FADED; keyed/paid = tap queue', true),
    D('AISHub / Open Waters', 'observations', 'keyed', 'CATALOG', 'UNKNOWN in repo', 'global, shrinking Jan 1 2027', NO_BULK, 'Lane F maritime DISCOVERED; research30-warnings shrink note'),
    D('Global keyless AIS', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'global', GAP_BULK, 'Lane F maritime gap: Baltic wired, rest NO_DATA'),
  ]),
  C('weather', 'Weather', 'weather', [
    D('Open-Meteo forecast database', 'observations', 'keyless', 'WIRED', 'noncommercial licence label (repo)', 'global forecast', 'per-query; noncommercial label respected', 'Lane F weather WIRED'),
    D('NWS api.weather.gov', 'observations', 'keyless', 'WIRED', 'public domain', 'USA alerts/forecast', 'per-query with User-Agent', 'Lane F weather WIRED'),
    D('RainViewer radar mosaic', 'observations', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'global radar', 'per-tile only', 'Lane F weather CATALOG'),
    D('Windy weather API', 'observations', 'keyed', 'FADED', 'UNKNOWN in repo for weather API', 'global', NO_BULK, 'Lane F weather FADED (not webcam terms)', true),
    D('Official alerts outside US/EU', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'gaps named, not filled', GAP_BULK, 'Lane F weather gap'),
  ]),
  C('quakes', 'Quakes', 'disaster', [
    D('USGS earthquake catalog (FDSN)', 'both', 'keyless', 'WIRED', 'UNKNOWN licence detail in repo; US gov source', 'global quakes', 'per-query; measured zero is real zero', 'Lane F disaster WIRED (usgs.quakes CONNECTION_TESTED)'),
    D('EMSC / GeoNet regional catalogs', 'both', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'Europe / NZ regional', NO_BULK, 'no repo leg cited'),
    D('GDACS disaster alerts', 'observations', 'keyless', 'WIRED', 'UNKNOWN licence detail in repo', 'global disasters', 'per-query alerts', 'Lane F disaster WIRED'),
    D('Local felt-report / damage observations', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'per-event local truth', GAP_BULK, 'catalog magnitude != local impact observation'),
  ]),
  C('fires', 'Fires', 'environment', [
    D('NASA FIRMS active-fire detections', 'observations', 'keyed', 'WIRED', 'UNKNOWN licence detail in repo', 'global fire detections', 'per-query; detection != confirmed fire perimeter', 'Lane F environment WIRED (RECORDED_LIVE 2026-12-26)'),
    D('NASA EONET natural events', 'metadata-catalog', 'keyless', 'WIRED', 'UNKNOWN in repo', 'global natural events index', 'event index != observation payload', 'Lane F disaster WIRED (CONNECTION_TESTED 2026-12-27)'),
    D('Copernicus EMS / EFFIS fire maps', 'both', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'Europe/global mapping', NO_BULK, 'no repo leg cited'),
    D('Local fire-service incident truth', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'per-jurisdiction', GAP_BULK, 'satellite detection never upgraded to incident truth'),
  ]),
  C('oceans', 'Oceans', 'environment', [
    D('Copernicus Marine Service product index', 'metadata-catalog', 'keyed', 'CATALOG', 'UNKNOWN in repo', 'global ocean products index', 'index row != downloaded ocean field', 'src/discovery-stac-registry.ts:360 ocean layers index'),
    D('NOAA tides/currents (CO-OPS)', 'observations', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'US coastal stations', 'per-station query', 'no repo leg cited; api-rotation nowcoast row is weather, not tides'),
    D('Argo / ocean observation floats', 'observations', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'global float profiles', 'no bulk profile mirror', 'no repo leg cited'),
    D('Wired ocean observations in MTI6', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'global', GAP_BULK, 'index/catalog only today; NO_DATA, never invented sea state'),
  ]),
  C('businesses', 'Businesses', 'business', [
    D('FRED / BLS macro series databases', 'observations', 'keyless', 'WIRED', 'UNKNOWN licence detail in repo', 'US macro/labour series', 'per-series; macro != company truth', 'Lane F business WIRED (fred.csv + bls CONNECTION_TESTED)'),
    D('SEC EDGAR filings database', 'both', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'US filers', 'per-filing with UA rules; no bulk filings mirror', 'Lane F business DISCOVERED'),
    D('OpenCorporates registry', 'metadata-catalog', 'keyed', 'FADED', 'UNKNOWN in repo', 'global registries index', NO_BULK, 'Lane F business DISCOVERED; keyed = tap queue', true),
    D('OSM/Overture business POIs', 'observations', 'keyless', 'CATALOG', 'ODbL for OSM; Overture UNKNOWN in repo', 'global POI, uneven', 'per-query; POI presence != verified operating business', 'geography rows above; no business-verification leg'),
    D('Verified global company registry', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'global company-level', GAP_BULK, 'Lane F business gap'),
  ]),
  C('population', 'Population', 'government', [
    D('Census ACS (US)', 'observations', 'keyed', 'FADED', 'UNKNOWN in repo', 'US demographics', 'per-query; key stored untested', 'Lane F government FADED (Census KEY_STORED)', true),
    D('World Bank WDI population indicators', 'observations', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'global indicators', 'per-indicator query', 'Lane F education DISCOVERED (World Bank unverified)'),
    D('UN World Population Prospects', 'observations', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'global estimates/projections', 'estimate/projection labelled, never census truth', 'no repo leg cited'),
    D('WorldPop gridded population', 'observations', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'gridded modelled population', 'modelled grid != counted people; no bulk raster take', 'no repo leg cited'),
    D('Wired population leg with dated probe', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'global', GAP_BULK, 'absent population = null (api-get3-b-keyless), never zero'),
  ]),
  C('currencies', 'Currencies', null, [
    D('Frankfurter / ECB reference rates', 'observations', 'keyless', 'WIRED', 'UNKNOWN licence detail in repo; ECB reference', 'major fiat pairs, daily reference', 'per-query; reference rate != tradable quote', 'api-full-hookup-matrix fx Frankfurter RECORDED; api-get-b duplicate-skip note'),
    D('ECB euro foreign-exchange reference', 'observations', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'EUR reference rates', 'per-query', 'api-full-hookup-matrix ecb leg WIRED_KEYLESS_UNTESTED'),
    D('Commercial FX tick databases', 'observations', 'paid', 'FADED', 'UNKNOWN in repo', 'tick-level FX', NO_BULK, 'no repo leg; paid = tap queue, prepare-only', true),
    D('Rate is never invented', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'pairs/times without a leg', GAP_BULK, 'api-full-hookup-matrix fx: NO_DATA; a rate is never invented'),
  ]),
  C('crypto', 'Crypto', 'crypto-dex-cex', [
    D('CoinGecko market database', 'observations', 'keyed', 'WIRED', 'UNKNOWN licence detail in repo', 'global prices', 'per-query observation only; no bulk price mirror', 'Lane F crypto WIRED (RECORDED 2026-12-26)'),
    D('DefiLlama chains/TVL database', 'both', 'keyless', 'WIRED', 'UNKNOWN in repo', 'chains/TVL/DEX', 'per-query; TVL not a return promise', 'Lane F crypto WIRED (426 chains CONNECTION_TESTED)'),
    D('DexScreener / GeckoTerminal pair indexes', 'metadata-catalog', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'DEX pairs index', 'index row != executable liquidity', 'Lane F crypto CATALOG'),
    D('Exchange public APIs (Coinbase/Kraken/Binance US)', 'observations', 'keyless', 'CATALOG', 'per-exchange terms UNKNOWN in repo', 'CEX spot', 'per-query; availability law: no exchange hooked up = asset faded/inert', 'Lane F crypto CATALOG; CAN_EXECUTE=false'),
    D('On-chain execution / signing database', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'never from catalog', GAP_BULK, 'prepare-only; no signing/trades ever (Lane F crypto gap)'),
  ]),
  C('security', 'Security', null, [
    D('CISA Known Exploited Vulnerabilities catalog', 'metadata-catalog', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'exploited-CVE catalog', 'catalog listing != MTI6 exposure either way', 'research30-warnings cisa-kev-2026-12-29 DISCOVERED_NOT_VERIFIED, only-if-runs-affected'),
    D('NVD CVE database', 'both', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'global CVE records', 'per-query; no bulk CVE mirror', 'api-rotation nvd-cve row (keyless-class)'),
    D('Have I Been Pwned (passwords/breaches)', 'observations', 'keyed', 'FADED', 'UNKNOWN in repo', 'breach/password corpus', 'k-anonymity range query only; never bulk corpus', 'api-rotation pwned-passwords row; keyed breach API = tap queue', true),
    D('Threat-intel / malware feeds (commercial)', 'observations', 'paid', 'FADED', 'UNKNOWN in repo', 'varies', NO_BULK, 'Lane F satellite-adjacent security feeds were CONFIGURED_UNTESTED in Dec 29 build; no dated probe cited here', true),
    D('Verified exposure assessment for owner devices', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'owner estate', GAP_BULK, 'catalog match never claimed as exposure (research30 law)'),
  ]),
  C('government-open-data', 'Government open data', 'government', [
    D('data.gov / Socrata portals (NYC Open Data…)', 'metadata-catalog', 'keyless', 'CATALOG', 'NYC open data terms (repo); others per-portal UNKNOWN', 'US federal + cities catalogs', 'portal catalog != dataset rows; per-dataset licence check', 'Lane F government CATALOG (NYC NOT_CONNECTED)'),
    D('Congress.gov bills database', 'both', 'keyed', 'FADED', 'UNKNOWN in repo', 'US federal bills', NO_BULK, 'Lane F government FADED (KEY_STORED, probe owed)', true),
    D('CourtListener courts database', 'both', 'keyed', 'FADED', 'UNKNOWN in repo', 'US courts', NO_BULK, 'Lane F government DISCOVERED; stored != connected', true),
    D('EU / national open-data portals (data.europa.eu…)', 'metadata-catalog', 'keyless', 'CATALOG', 'UNKNOWN in repo', 'Europe catalogs', 'catalog search only until per-dataset licence read', 'no repo leg cited'),
    D('Non-US government observations wired', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'most of world', GAP_BULK, 'Lane F government gap'),
  ]),
  C('property-cadastral', 'Property / cadastral', null, [
    D('OSM building/address data (not cadastre)', 'observations', 'keyless', 'CATALOG', 'ODbL, © OpenStreetMap contributors', 'global footprints/addresses', 'per-query; footprint != parcel/ownership', 'geography OSM row; no cadastral leg in repo'),
    D('County parcel / assessor databases (US)', 'both', 'licence-blocked', 'CATALOG', 'per-county UNKNOWN; many restrict bulk/commercial use', 'per-county parcels', 'no bulk parcel scrape; per-county terms first', 'no repo leg cited'),
    D('National cadastre portals (INSPIRE etc.)', 'metadata-catalog', 'keyed', 'FADED', 'UNKNOWN in repo', 'per-country parcel indexes', 'index != parcel geometry/owner', 'no repo leg cited; access = owner ruling', true),
    D('Commercial property databases (ATTOM/CoreLogic class)', 'both', 'paid', 'FADED', 'UNKNOWN in repo', 'US property records', NO_BULK, 'no repo leg; paid = tap queue', true),
    D('Ownership truth', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'global', GAP_BULK, 'never infer owner from footprint/address; NO_DATA'),
  ]),
  C('transport-gtfs', 'Transport / GTFS', 'transport', [
    D('Mobility Database GTFS catalog', 'metadata-catalog', 'keyless', 'CATALOG', 'per-agency terms', 'global feed index', 'catalog row != feed rows; download per-agency licence', 'Lane F transport WIRED leg names Mobility Database; catalog split out here'),
    D('Agency GTFS / GTFS-RT feeds (MTA, TfL, SNCF…)', 'observations', 'keyless', 'WIRED', 'per-agency terms', 'cities with published feeds', 'per-feed; schedule-only labelled, never animated as live', 'Lane F transport WIRED (KEYLESS_LIVE)'),
    D('Digitraffic trains/roads (Finland)', 'observations', 'keyless', 'CATALOG', 'rail licence UNKNOWN in repo', 'Finland', 'per-query', 'Lane F transport CATALOG'),
    D('511 / DOT incident feeds', 'observations', 'keyed', 'FADED', 'per-state terms; 511NY approval-required', 'US states', NO_BULK, 'Lane F transport FADED', true),
    D('Global transit truth', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'cities without feeds', GAP_BULK, 'Lane F transport gap: per-city or NO_DATA'),
  ]),
  C('infrastructure', 'Infrastructure', 'energy', [
    D('OSM infrastructure features (power/water/telecom tags)', 'observations', 'keyless', 'CATALOG', 'ODbL, © OpenStreetMap contributors', 'global, mapper-dependent', 'per-query Overpass; tag presence != operational status', 'geography OSM row; no infra-specific leg cited'),
    D('EIA energy database', 'observations', 'keyed', 'FADED', 'UNKNOWN in repo', 'US energy prices/stats', NO_BULK, 'Lane F energy FADED (KEY_STORED, probe owed)', true),
    D('OpenChargeMap EV chargers', 'both', 'keyed', 'FADED', 'UNKNOWN in repo', 'global EV chargers', NO_BULK, 'Lane F energy DISCOVERED; free key = tap queue', true),
    D('ENTSO-E / grid-operator databases', 'observations', 'keyed', 'FADED', 'UNKNOWN in repo', 'Europe grids', NO_BULK, 'Lane F energy DISCOVERED; token = tap queue', true),
    D('Live grid / utility operational truth', 'gap-slot', 'none-yet', 'GAP', 'n/a', 'global', GAP_BULK, 'Lane F energy gap: no live grid truth wired'),
  ]),
];

/* Local database seams. IndexedDB v3 is EXISTING and stays v3 — no
 * bump, no new store without separate v4 proposal (owner gate).
 * Everything else is an honest NOT_CONNECTED seam: named, shaped,
 * inert. Arrow is a columnar format, S3 is object storage — neither
 * is a database; catalog rows about them are metadata, not data. */
export interface LocalDbSeam {
  id: string; label: string;
  state: 'EXISTING_V3_NO_BUMP' | 'NOT_CONNECTED_SEAM';
  role: string; evidence: string; gate: string;
}
export const LOCAL_DB_SEAMS: LocalDbSeam[] = [
  { id: 'indexeddb', label: 'IndexedDB (CockpitDB)', state: 'EXISTING_V3_NO_BUMP',
    role: 'canonical local store for missions/workers/records',
    evidence: 'src/raw-archive.ts:5 CockpitDB stays v3; src/star-workbench.ts:39 v3 gate',
    gate: 'new store needs separate v4 proposal, never automatic bump' },
  { id: 'sqlite', label: 'SQLite (WASM/OPFS)', state: 'NOT_CONNECTED_SEAM',
    role: 'relational local query over exported snapshots',
    evidence: 'no SQLite engine wired in repo (grep 2026-12-30: mentions only)',
    gate: 'owner ruling + bundle-ceiling check before any engine ships' },
  { id: 'postgis', label: 'PostGIS', state: 'NOT_CONNECTED_SEAM',
    role: 'server-side spatial queries (needs a server MTI6 does not run)',
    evidence: 'no PostGIS connection in repo; static Netlify preview only',
    gate: 'server/hosting ruling; never fake a spatial backend in-browser' },
  { id: 'spatialite', label: 'SpatiaLite', state: 'NOT_CONNECTED_SEAM',
    role: 'spatial SQLite extension for offline geo joins',
    evidence: 'no SpatiaLite wiring in repo',
    gate: 'follows SQLite seam decision' },
  { id: 'parquet', label: 'Parquet files', state: 'NOT_CONNECTED_SEAM',
    role: 'columnar snapshot format for licensed bulk extracts',
    evidence: 'no Parquet reader/writer wired in repo',
    gate: 'only for extracts whose licence allows bulk (see bulkPolicy)' },
  { id: 'arrow', label: 'Apache Arrow', state: 'NOT_CONNECTED_SEAM',
    role: 'in-memory columnar interchange format — not a database',
    evidence: 'no Arrow wiring in repo (arrowspace-seam is UI, not Arrow)',
    gate: 'adopt only with a real columnar consumer' },
  { id: 's3-catalog', label: 'S3 / object-storage catalog', state: 'NOT_CONNECTED_SEAM',
    role: 'object listing metadata over snapshots — listing != contents',
    evidence: 'no S3 catalog connected; multi-cloud is NOT_CONNECTED/NO_DATA (memory law)',
    gate: 'cloud account/keys are owner hands; $0-first, quota step-down' },
];

export function globalDatabaseCategory(id: string): DatabaseCategory | null {
  return GLOBAL_DATABASES.find((c) => c.id === id) ?? null;
}
export function globalDatabaseCounts() {
  const perCategory = GLOBAL_DATABASES.map((c) => {
    const counts: Record<DbStatus, number> = { WIRED: 0, CATALOG: 0, FADED: 0, GAP: 0 };
    for (const d of c.databases) counts[d.status]++;
    return { id: c.id, total: c.databases.length, ...counts,
      tapQueue: c.databases.filter((d) => d.tapQueue).length };
  });
  const totals: Record<DbStatus, number> = { WIRED: 0, CATALOG: 0, FADED: 0, GAP: 0 };
  let rows = 0, tapQueue = 0;
  for (const p of perCategory) {
    rows += p.total; tapQueue += p.tapQueue;
    for (const s of ['WIRED', 'CATALOG', 'FADED', 'GAP'] as DbStatus[]) totals[s] += p[s];
  }
  return { categories: GLOBAL_DATABASES.length, rows, totals, tapQueue,
    localSeams: LOCAL_DB_SEAMS.length, perCategory };
}
export function globalDatabaseProblems(): string[] {
  const p: string[] = [];
  if (GLOBAL_DATABASES.length !== 22) p.push('not 22 categories');
  if (new Set(GLOBAL_DATABASES.map((c) => c.id)).size !== 22) p.push('duplicate category id');
  const laneFIds = new Set(GLOBAL_DB_CATEGORIES.map((c) => c.id));
  for (const c of GLOBAL_DATABASES) {
    if (c.wholeWorldDone !== false) p.push(`${c.id} claims whole-world`);
    if (c.laneF !== null && !laneFIds.has(c.laneF)) p.push(`${c.id} laneF ${c.laneF} not a Lane F category`);
    if (!c.databases.some((d) => d.status === 'GAP')) p.push(`${c.id} names no gap`);
    for (const d of c.databases) {
      if (!d.licence || !d.coverage || !d.bulkPolicy || !d.evidence) p.push(`${c.id}/${d.name} missing field`);
      if (d.status === 'GAP' && d.kind !== 'gap-slot') p.push(`${c.id}/${d.name} GAP not gap-slot`);
      if (d.status !== 'GAP' && d.kind === 'gap-slot') p.push(`${c.id}/${d.name} gap-slot not GAP`);
      if (d.status === 'FADED' && !d.tapQueue && !d.blocked) p.push(`${c.id}/${d.name} FADED neither tap-queue nor blocked`);
      if (d.tapQueue && d.status !== 'FADED') p.push(`${c.id}/${d.name} tap-queue not FADED/inert`);
      if (d.blocked && d.tapQueue) p.push(`${c.id}/${d.name} blocked but in tap queue`);
      if (d.kind === 'metadata-catalog' && d.status === 'WIRED' && !/index|catalog/i.test(d.evidence + d.bulkPolicy))
        p.push(`${c.id}/${d.name} metadata WIRED without metadata caveat`);
    }
  }
  const counts = globalDatabaseCounts();
  const sum = counts.totals.WIRED + counts.totals.CATALOG + counts.totals.FADED + counts.totals.GAP;
  if (sum !== counts.rows) p.push('totals do not sum to rows');
  for (const pc of counts.perCategory)
    if (pc.WIRED + pc.CATALOG + pc.FADED + pc.GAP !== pc.total) p.push(`${pc.id} counts do not sum`);
  if (LOCAL_DB_SEAMS.length !== 7) p.push('not 7 local seams');
  const idb = LOCAL_DB_SEAMS.find((s) => s.id === 'indexeddb');
  if (idb?.state !== 'EXISTING_V3_NO_BUMP') p.push('IndexedDB not existing-v3-no-bump');
  if (LOCAL_DB_SEAMS.filter((s) => s.state === 'NOT_CONNECTED_SEAM').length !== 6)
    p.push('non-IndexedDB seams not all NOT_CONNECTED');
  return p;
}
