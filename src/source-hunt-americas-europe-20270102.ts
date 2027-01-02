/* Lane C — World source hunt: Americas + Europe (2027-01-02).
 *
 * Base: cycle8 read-only (Universal Connector auth A-G in
 * src/universal-connector-registry.ts; seed 2,100 in
 * src/provider-registry-2100.ts). Nothing in cycle8 was edited,
 * run, or imported by this file.
 *
 * TRUTH / DENOMINATOR: this is a DISCOVERY catalog, its own
 * denominator. wired = 0 for every row: nothing here is connected,
 * probed, signed up for, downloaded, or claimed LIVE. Rows must be
 * deduped by normalized provider name against the seed-2100 before
 * any integrator counts them toward it — never added blindly.
 *   CATALOG = lawful source identified, official link recorded,
 *             not wired; a dated probe is still owed before LIVE.
 *   FADED   = waiting on owner tap / key / OAuth / ruling /
 *             permission; fully inert (no paper, alerts, bots).
 *   GAP     = a real category/region need with NO verified lawful
 *             source yet; officialUrl is null on purpose — a gap
 *             row is a hunt target, never a fake provider.
 * Licence flags are conservative: UNKNOWN_NOT_RECORDED means the
 * licence was not read in this hunt, not that reuse is allowed.
 * PER_ITEM_CHECK (torrent/archive rows) means rights vary item by
 * item and must be read per item before any use.
 *
 * TORRENT / TOR RULES (hard): metadata-only categories. No magnet
 * links, no infohashes, no .torrent files, no downloads, no
 * seeding, no pirate/private trackers, no indexes of infringing
 * content. Only publisher-official or public-domain/open-licence
 * dataset categories. Onion rows are official services only,
 * verified via the operator's clearnet site, link-out by the owner
 * in Tor Browser only — MTI6 never fetches, scrapes, logs in, or
 * submits anything (SecureDrop rows are directory metadata only;
 * sending a tip is never an MTI6 action).
 * Execution DISABLED. canExecute false everywhere. Erasable TS. */

export const LANE_C_EXECUTION = 'DISABLED' as const;
export const LANE_C_WIRED = 0 as const;
export const LANE_C_SEED_RELATION =
  'Own discovery denominator; dedupe by normalized name against seed-2100 before counting toward it.' as const;

/* Universal Connector auth A-G (cycle8 definitions, summarized). */
export type AuthClass = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
export const AUTH_CLASS_LABELS: Record<AuthClass, string> = {
  A: 'Public, no key — wire keyless, dated probe owed',
  B: 'Free key, owner tap — key in Netlify env only, name only here',
  C: 'OAuth, owner authorize — secret/token server-side only',
  D: 'Paid, owner ruling — no spend/card/trial without ruling',
  E: 'Local device — owner permission tap; selection is not connection',
  F: 'Repository — discovery/code only, never live data',
  G: 'Manual import / official link-out — owner supplies or follows link',
};

export type LaneCRegion =
  | 'NORTH_AMERICA' | 'CENTRAL_AMERICA_CARIBBEAN' | 'SOUTH_AMERICA'
  | 'EUROPE_WEST_NORTH' | 'EUROPE_EAST_SOUTH' | 'AMERICAS_EUROPE';
export type LaneCState = 'CATALOG' | 'FADED' | 'GAP';
export type LaneCFamily =
  | 'PUBLIC_API_FEED' | 'STREAMING_SOCKET' | 'FILE_DATASET'
  | 'REPOSITORY_CODE' | 'DEVICE_LOCAL' | 'MANUAL_IMPORT';
export type LaneCLicence =
  | 'OPEN_LICENCE' | 'PROVIDER_TERMS' | 'NONCOMMERCIAL_ONLY'
  | 'PER_ITEM_CHECK' | 'UNKNOWN_NOT_RECORDED';
export type LaneCCommercial = 'ALLOWED' | 'NOT_ALLOWED' | 'UNKNOWN_NOT_RECORDED';
export type LaneCTransport =
  | 'HTTPS' | 'FILE_DOWNLOAD_CATEGORY' | 'BITTORRENT_METADATA_ONLY'
  | 'ONION_SERVICE_METADATA_ONLY' | 'DEVICE' | 'REPO' | 'NONE_GAP';

export interface LaneCSource {
  id: string;
  name: string;
  slice: string;
  region: LaneCRegion;
  country: string;
  category: string; // cycle8 provider-category id, or torrent/onion subcat
  state: LaneCState;
  wired: false;
  authClass: AuthClass | 'UNKNOWN_GAP';
  family: LaneCFamily;
  transport: LaneCTransport;
  officialUrl: string | null; // null only for GAP
  licence: LaneCLicence;
  commercialUse: LaneCCommercial;
  note: string;
  canExecute: false;
}

const r = (
  id: string, name: string, slice: string, region: LaneCRegion,
  country: string, category: string, state: LaneCState,
  authClass: AuthClass | 'UNKNOWN_GAP', family: LaneCFamily,
  transport: LaneCTransport, officialUrl: string | null,
  licence: LaneCLicence, commercialUse: LaneCCommercial, note: string,
): LaneCSource => ({
  id, name, slice, region, country, category, state, wired: false,
  authClass, family, transport, officialUrl, licence, commercialUse,
  note, canExecute: false,
});

/* Slice 1 — North America (incl. Mexico). Worker: lead, slice A. */
const NORTH_AMERICA: LaneCSource[] = [
  r('noaa-nws-api', 'NOAA National Weather Service API', 'NA', 'NORTH_AMERICA', 'US', 'weather-climate', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://api.weather.gov/', 'OPEN_LICENCE', 'ALLOWED', 'US gov public domain; identify app in User-Agent per docs; dated probe owed.'),
  r('noaa-coops', 'NOAA CO-OPS tides and currents', 'NA', 'NORTH_AMERICA', 'US', 'energy-environment', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://tidesandcurrents.noaa.gov/', 'OPEN_LICENCE', 'ALLOWED', 'Tide/water-level stations; vintage label per station.'),
  r('usgs-earthquake', 'USGS Earthquake Hazards feeds', 'NA', 'NORTH_AMERICA', 'US', 'energy-environment', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://earthquake.usgs.gov/', 'OPEN_LICENCE', 'ALLOWED', 'GeoJSON feeds; never globe-red without verified alert rule.'),
  r('usgs-water', 'USGS Water Services', 'NA', 'NORTH_AMERICA', 'US', 'energy-environment', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://waterservices.usgs.gov/', 'OPEN_LICENCE', 'ALLOWED', 'Stream gauges; provisional data labelled provisional.'),
  r('nasa-open-apis', 'NASA Open APIs', 'NA', 'NORTH_AMERICA', 'US', 'space-earth', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://api.nasa.gov/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Free key owner tap; stored is not connected; DEMO_KEY never production.'),
  r('nasa-earthdata', 'NASA Earthdata', 'NA', 'NORTH_AMERICA', 'US', 'space-earth', 'FADED', 'B', 'FILE_DATASET', 'HTTPS', 'https://www.earthdata.nasa.gov/', 'OPEN_LICENCE', 'ALLOWED', 'Free account owner tap; dataset vintage always labelled, never live.'),
  r('data-gov-us', 'Data.gov catalog', 'NA', 'NORTH_AMERICA', 'US', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://catalog.data.gov/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Catalog of datasets; licence is per dataset, read before reuse.'),
  r('us-census-api', 'US Census Bureau API', 'NA', 'NORTH_AMERICA', 'US', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://api.census.gov/', 'OPEN_LICENCE', 'ALLOWED', 'Keyless at low volume; optional free key raises limit (B path).'),
  r('fred', 'FRED (Federal Reserve Economic Data)', 'NA', 'NORTH_AMERICA', 'US', 'finance-markets', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://fred.stlouisfed.org/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Free key owner tap; series-level copyright notes apply.'),
  r('sec-edgar', 'SEC EDGAR full-text and submissions', 'NA', 'NORTH_AMERICA', 'US', 'finance-markets', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.sec.gov/edgar', 'OPEN_LICENCE', 'ALLOWED', 'Fair-access rate limit and declared User-Agent required; prepare-only, no execution.'),
  r('bls-api', 'Bureau of Labor Statistics API', 'NA', 'NORTH_AMERICA', 'US', 'finance-markets', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://api.bls.gov/', 'OPEN_LICENCE', 'ALLOWED', 'Registration key raises limits; owner tap.'),
  r('eia-api', 'US EIA open data API', 'NA', 'NORTH_AMERICA', 'US', 'energy-environment', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://api.eia.gov/', 'OPEN_LICENCE', 'ALLOWED', 'Free key owner tap; energy series dated, never live-claimed.'),
  r('epa-envirofacts', 'EPA Envirofacts', 'NA', 'NORTH_AMERICA', 'US', 'energy-environment', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.epa.gov/enviro', 'OPEN_LICENCE', 'ALLOWED', 'Environmental facility data; reporting lag labelled.'),
  r('faa-asdi', 'FAA ASDI / SWIM aviation data', 'NA', 'NORTH_AMERICA', 'US', 'maritime-aviation', 'FADED', 'D', 'STREAMING_SOCKET', 'HTTPS', 'https://www.faa.gov/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Approval/paid paths exist; owner ruling before any spend or agreement.'),
  r('mta-developer', 'MTA developer feeds (NY)', 'NA', 'NORTH_AMERICA', 'US', 'transport-mobility', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://developer.mta.info/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'GTFS/GTFS-RT; key/terms per feed; example class for dispatcher sources.'),
  r('mbta-api', 'MBTA V3 API (Boston)', 'NA', 'NORTH_AMERICA', 'US', 'transport-mobility', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://api-v3.mbta.com/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Key recommended for rate limits; predicted vs actual labelled.'),
  r('bart-api', 'BART API (Bay Area)', 'NA', 'NORTH_AMERICA', 'US', 'transport-mobility', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://api.bart.gov/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Free key owner tap; predictions are predicted-only, never actuals.'),
  r('eccc-msc-datamart', 'Environment and Climate Change Canada MSC Datamart', 'NA', 'NORTH_AMERICA', 'CA', 'weather-climate', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://weather.gc.ca/', 'OPEN_LICENCE', 'ALLOWED', 'Open Government Licence Canada; file vintage labelled.'),
  r('statcan-wds', 'Statistics Canada Web Data Service', 'NA', 'NORTH_AMERICA', 'CA', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www150.statcan.gc.ca/', 'OPEN_LICENCE', 'ALLOWED', 'Open Government Licence Canada.'),
  r('open-canada', 'Open Government Canada portal', 'NA', 'NORTH_AMERICA', 'CA', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://open.canada.ca/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence; most OGL-Canada, read before reuse.'),
  r('nrcan-geogratis', 'Natural Resources Canada GeoGratis', 'NA', 'NORTH_AMERICA', 'CA', 'maps-geo', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://natural-resources.canada.ca/', 'OPEN_LICENCE', 'ALLOWED', 'Topographic/geospatial datasets; vintage labelled.'),
  r('inegi-mexico', 'INEGI Mexico data services', 'NA', 'NORTH_AMERICA', 'MX', 'government-open-data', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.inegi.org.mx/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Token for some services; owner tap; Spanish terms read first.'),
  r('conabio-geoportal', 'CONABIO geoportal (Mexico biodiversity)', 'NA', 'NORTH_AMERICA', 'MX', 'energy-environment', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://www.gob.mx/conabio', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Licence not read in this hunt; do not reuse until read.'),
  r('openaq', 'OpenAQ air quality', 'NA', 'NORTH_AMERICA', 'US/global', 'energy-environment', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://openaq.org/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'API key required on current version; source licences vary per station.'),
  r('geofabrik-extracts', 'Geofabrik OpenStreetMap extracts', 'NA', 'AMERICAS_EUROPE', 'DE/global', 'maps-geo', 'CATALOG', 'A', 'FILE_DATASET', 'FILE_DOWNLOAD_CATEGORY', 'https://download.geofabrik.de/', 'OPEN_LICENCE', 'ALLOWED', 'ODbL; attribution and share-alike; extract date labelled, never live.'),
  r('device-geolocation-na', 'Browser one-shot geolocation (owner device)', 'NA', 'NORTH_AMERICA', 'owner device', 'iot-device-wireless', 'FADED', 'E', 'DEVICE_LOCAL', 'DEVICE', null, 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Owner permission tap, one-shot only, never tracking; GAP-style null URL because no provider site.'),
  r('usagov-repo-discovery', 'US federal GitHub discovery (code only)', 'NA', 'NORTH_AMERICA', 'US', 'code-dev', 'CATALOG', 'F', 'REPOSITORY_CODE', 'REPO', 'https://github.com/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Repo proves code exists, never a live API; licence per repo.'),
  r('manual-import-na', 'Owner manual import: NA municipal PDFs/CSVs', 'NA', 'NORTH_AMERICA', 'US/CA/MX', 'government-open-data', 'FADED', 'G', 'MANUAL_IMPORT', 'HTTPS', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Honest path where no API: owner supplies file; freshness = import date.'),
];

/* Slice 2 — Central America, Caribbean, South America. */
const CENTRAL_SOUTH: LaneCSource[] = [
  r('ibge-brasil', 'IBGE Brazil data services', 'CS', 'SOUTH_AMERICA', 'BR', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://servicodados.ibge.gov.br/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Statistics/geography APIs; licence read owed.'),
  r('inpe-terrabrasilis', 'INPE TerraBrasilis (deforestation)', 'CS', 'SOUTH_AMERICA', 'BR', 'space-earth', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://terrabrasilis.dpi.inpe.br/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'DETER/PRODES products dated; never near-live without dated evidence.'),
  r('dados-gov-br', 'Brazil open data portal', 'CS', 'SOUTH_AMERICA', 'BR', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://dados.gov.br/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('datos-gob-ar', 'Argentina open data portal', 'CS', 'SOUTH_AMERICA', 'AR', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://datos.gob.ar/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('smn-argentina', 'Servicio Meteorologico Nacional Argentina', 'CS', 'SOUTH_AMERICA', 'AR', 'weather-climate', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.smn.gob.ar/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Licence/API terms read owed.'),
  r('datos-gob-cl', 'Chile open data portal', 'CS', 'SOUTH_AMERICA', 'CL', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://datos.gob.cl/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('datos-gov-co', 'Colombia open data portal', 'CS', 'SOUTH_AMERICA', 'CO', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.datos.gov.co/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Socrata-style API; per-dataset licence.'),
  r('datosabiertos-pe', 'Peru open data portal', 'CS', 'SOUTH_AMERICA', 'PE', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.datosabiertos.gob.pe/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('catalogodatos-uy', 'Uruguay open data catalog', 'CS', 'SOUTH_AMERICA', 'UY', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://catalogodatos.gub.uy/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('datos-gov-py', 'Paraguay open data portal', 'CS', 'SOUTH_AMERICA', 'PY', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.datos.gov.py/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('datosabiertos-ec', 'Ecuador open data portal', 'CS', 'SOUTH_AMERICA', 'EC', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://datosabiertos.gob.ec/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('ine-bolivia', 'Bolivia INE statistics', 'CS', 'SOUTH_AMERICA', 'BO', 'government-open-data', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://www.ine.gob.bo/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Mostly file releases; licence read owed.'),
  r('ine-venezuela', 'Venezuela INE statistics', 'CS', 'SOUTH_AMERICA', 'VE', 'government-open-data', 'FADED', 'A', 'FILE_DATASET', 'HTTPS', 'https://www.ine.gov.ve/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Access/reliability unverified in this hunt; inert until verified.'),
  r('inec-costa-rica', 'Costa Rica INEC statistics', 'CS', 'CENTRAL_AMERICA_CARIBBEAN', 'CR', 'government-open-data', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://inec.cr/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Licence read owed.'),
  r('datosabiertos-pa', 'Panama open data portal', 'CS', 'CENTRAL_AMERICA_CARIBBEAN', 'PA', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://datosabiertos.gob.pa/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('datos-gob-do', 'Dominican Republic open data', 'CS', 'CENTRAL_AMERICA_CARIBBEAN', 'DO', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://datos.gob.do/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-gov-jm', 'Jamaica open data portal', 'CS', 'CENTRAL_AMERICA_CARIBBEAN', 'JM', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.jm/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence; portal liveness probe owed.'),
  r('onei-cuba', 'Cuba ONEI statistics', 'CS', 'CENTRAL_AMERICA_CARIBBEAN', 'CU', 'government-open-data', 'FADED', 'A', 'FILE_DATASET', 'HTTPS', 'https://www.onei.gob.cu/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Access/sanctions/terms check owed; inert, no bypass.'),
  r('ihsi-haiti', 'Haiti IHSI statistics', 'CS', 'CENTRAL_AMERICA_CARIBBEAN', 'HT', 'government-open-data', 'FADED', 'A', 'FILE_DATASET', 'HTTPS', 'https://ihsi.ht/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Liveness/licence unverified; inert until verified.'),
  r('guyana-stats', 'Guyana Bureau of Statistics', 'CS', 'SOUTH_AMERICA', 'GY', 'government-open-data', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://statisticsguyana.gov.gy/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'File releases; licence read owed.'),
  r('suriname-abs', 'Suriname ABS statistics', 'CS', 'SOUTH_AMERICA', 'SR', 'government-open-data', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://statistics-suriname.org/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'File releases; licence read owed.'),
  r('cepalstat', 'ECLAC CEPALSTAT', 'CS', 'SOUTH_AMERICA', 'regional', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://statistics.cepal.org/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Regional indicators; terms read owed.'),
  r('idb-open-data', 'Inter-American Development Bank open data', 'CS', 'SOUTH_AMERICA', 'regional', 'finance-markets', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.iadb.org/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Terms read owed; prepare-only.'),
  r('manual-import-cs', 'Owner manual import: CS gazettes/bulletins', 'CS', 'SOUTH_AMERICA', 'regional', 'government-open-data', 'FADED', 'G', 'MANUAL_IMPORT', 'HTTPS', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Where portals are file-only: owner import, import-date freshness.'),
];

/* Slice 3 — Europe West/North. */
const EUROPE_WEST_NORTH: LaneCSource[] = [
  r('data-europa', 'data.europa.eu', 'EWN', 'EUROPE_WEST_NORTH', 'EU', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.europa.eu/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'EU catalog harvest; licence per dataset.'),
  r('eurostat', 'Eurostat dissemination API', 'EWN', 'EUROPE_WEST_NORTH', 'EU', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://ec.europa.eu/eurostat', 'OPEN_LICENCE', 'ALLOWED', 'Commission reuse policy; attribution.'),
  r('copernicus-dataspace', 'Copernicus Data Space Ecosystem', 'EWN', 'EUROPE_WEST_NORTH', 'EU', 'space-earth', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://dataspace.copernicus.eu/', 'OPEN_LICENCE', 'ALLOWED', 'Free registration owner tap; Sentinel free/full/open with terms; quota steps down.'),
  r('eumetsat-data-store', 'EUMETSAT Data Store', 'EWN', 'EUROPE_WEST_NORTH', 'EU', 'space-earth', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.eumetsat.int/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Account owner tap; near-real-time products have licence classes — read per product.'),
  r('ecmwf-open-data', 'ECMWF open data forecasts', 'EWN', 'EUROPE_WEST_NORTH', 'EU', 'weather-climate', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://www.ecmwf.int/', 'OPEN_LICENCE', 'ALLOWED', 'CC BY 4.0 open subset; model run vintage labelled.'),
  r('met-norway-api', 'MET Norway api.met.no', 'EWN', 'EUROPE_WEST_NORTH', 'NO', 'weather-climate', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://api.met.no/', 'OPEN_LICENCE', 'ALLOWED', 'NLOD/CC BY; declared User-Agent and cache rules required.'),
  r('dwd-opendata', 'Deutscher Wetterdienst open data', 'EWN', 'EUROPE_WEST_NORTH', 'DE', 'weather-climate', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://opendata.dwd.de/', 'OPEN_LICENCE', 'ALLOWED', 'CC BY 4.0; file vintage labelled.'),
  r('meteo-france-open', 'Meteo-France public data', 'EWN', 'EUROPE_WEST_NORTH', 'FR', 'weather-climate', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://donneespubliques.meteofrance.fr/', 'OPEN_LICENCE', 'ALLOWED', 'Licence Ouverte; API key/registration for some products, owner tap.'),
  r('uk-metoffice-datahub', 'UK Met Office DataHub', 'EWN', 'EUROPE_WEST_NORTH', 'GB', 'weather-climate', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://datahub.metoffice.gov.uk/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Free key owner tap; plan limits read first.'),
  r('data-gov-uk', 'data.gov.uk', 'EWN', 'EUROPE_WEST_NORTH', 'GB', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.data.gov.uk/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Mostly OGL; per-dataset licence.'),
  r('ons-uk', 'UK Office for National Statistics', 'EWN', 'EUROPE_WEST_NORTH', 'GB', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.ons.gov.uk/', 'OPEN_LICENCE', 'ALLOWED', 'OGL with attribution.'),
  r('tfl-api', 'Transport for London API', 'EWN', 'EUROPE_WEST_NORTH', 'GB', 'transport-mobility', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://api.tfl.gov.uk/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Free key owner tap; attribution terms.'),
  r('network-rail-feeds', 'Network Rail data feeds (GB)', 'EWN', 'EUROPE_WEST_NORTH', 'GB', 'transport-mobility', 'FADED', 'C', 'STREAMING_SOCKET', 'HTTPS', 'https://datafeeds.networkrail.co.uk/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Account/credential owner authorize; subscribe-read only.'),
  r('data-gov-ie', 'Ireland open data portal', 'EWN', 'EUROPE_WEST_NORTH', 'IE', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.ie/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Mostly CC BY; per-dataset licence.'),
  r('data-overheid-nl', 'Netherlands open data portal', 'EWN', 'EUROPE_WEST_NORTH', 'NL', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.overheid.nl/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('knmi-data-platform', 'KNMI Data Platform (NL weather)', 'EWN', 'EUROPE_WEST_NORTH', 'NL', 'weather-climate', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://dataplatform.knmi.nl/', 'OPEN_LICENCE', 'ALLOWED', 'API key owner tap; CC BY datasets.'),
  r('data-gov-be', 'Belgium open data portal', 'EWN', 'EUROPE_WEST_NORTH', 'BE', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.be/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-public-lu', 'Luxembourg open data portal', 'EWN', 'EUROPE_WEST_NORTH', 'LU', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.public.lu/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('govdata-de', 'GovData Germany', 'EWN', 'EUROPE_WEST_NORTH', 'DE', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.govdata.de/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence (often DL-DE).'),
  r('data-gouv-fr', 'data.gouv.fr', 'EWN', 'EUROPE_WEST_NORTH', 'FR', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.data.gouv.fr/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Mostly Licence Ouverte; per-dataset licence.'),
  r('datos-gob-es', 'Spain datos.gob.es', 'EWN', 'EUROPE_WEST_NORTH', 'ES', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://datos.gob.es/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('aemet-opendata', 'AEMET OpenData (Spain weather)', 'EWN', 'EUROPE_WEST_NORTH', 'ES', 'weather-climate', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://opendata.aemet.es/', 'OPEN_LICENCE', 'ALLOWED', 'Free API key owner tap; attribution, no implied endorsement.'),
  r('dados-gov-pt', 'Portugal dados.gov.pt', 'EWN', 'EUROPE_WEST_NORTH', 'PT', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://dados.gov.pt/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('opendata-swiss', 'opendata.swiss', 'EWN', 'EUROPE_WEST_NORTH', 'CH', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://opendata.swiss/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset terms of use.'),
  r('data-gv-at', 'Austria data.gv.at', 'EWN', 'EUROPE_WEST_NORTH', 'AT', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.data.gv.at/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Mostly CC BY; per-dataset licence.'),
  r('dmi-opendata', 'Danish Meteorological Institute open data', 'EWN', 'EUROPE_WEST_NORTH', 'DK', 'weather-climate', 'FADED', 'B', 'PUBLIC_API_FEED', 'HTTPS', 'https://opendataapi.dmi.dk/', 'OPEN_LICENCE', 'ALLOWED', 'API key owner tap; CC BY.'),
  r('smhi-opendata', 'SMHI open data (Sweden weather/hydro)', 'EWN', 'EUROPE_WEST_NORTH', 'SE', 'weather-climate', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://opendata.smhi.se/', 'OPEN_LICENCE', 'ALLOWED', 'CC BY; station vintage labelled.'),
  r('dataportal-se', 'Sweden dataportal.se', 'EWN', 'EUROPE_WEST_NORTH', 'SE', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.dataportal.se/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-norge-no', 'Norway data.norge.no', 'EWN', 'EUROPE_WEST_NORTH', 'NO', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.norge.no/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence (often NLOD/CC BY).'),
  r('kartverket-no', 'Kartverket Norway mapping authority', 'EWN', 'EUROPE_WEST_NORTH', 'NO', 'maps-geo', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.kartverket.no/', 'OPEN_LICENCE', 'ALLOWED', 'CC BY datasets; attribution.'),
  r('avoindata-fi', 'Finland avoindata.fi', 'EWN', 'EUROPE_WEST_NORTH', 'FI', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.avoindata.fi/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('fmi-open-data', 'Finnish Meteorological Institute open data', 'EWN', 'EUROPE_WEST_NORTH', 'FI', 'weather-climate', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://en.ilmatieteenlaitos.fi/open-data', 'OPEN_LICENCE', 'ALLOWED', 'CC BY; WFS vintage labelled.'),
  r('imo-iceland', 'Icelandic Meteorological Office', 'EWN', 'EUROPE_WEST_NORTH', 'IS', 'weather-climate', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://en.vedur.is/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Volcano/weather; licence read owed, alerts verified-only.'),
  r('device-local-eu', 'Browser device sensors EU (owner device)', 'EWN', 'EUROPE_WEST_NORTH', 'owner device', 'iot-device-wireless', 'FADED', 'E', 'DEVICE_LOCAL', 'DEVICE', null, 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Permission tap; selection is not connection; no provider URL.'),
];

/* Slice 4 — Europe East/South. */
const EUROPE_EAST_SOUTH: LaneCSource[] = [
  r('dane-gov-pl', 'Poland dane.gov.pl', 'EES', 'EUROPE_EAST_SOUTH', 'PL', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://dane.gov.pl/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('imgw-pl', 'IMGW Poland public hydro/meteo data', 'EES', 'EUROPE_EAST_SOUTH', 'PL', 'weather-climate', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://danepubliczne.imgw.pl/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Licence read owed.'),
  r('data-gov-cz', 'Czech data.gov.cz', 'EES', 'EUROPE_EAST_SOUTH', 'CZ', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.cz/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('chmi-cz', 'Czech Hydrometeorological Institute open data', 'EES', 'EUROPE_EAST_SOUTH', 'CZ', 'weather-climate', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://opendata.chmi.cz/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Licence read owed.'),
  r('data-gov-sk', 'Slovakia data.gov.sk', 'EES', 'EUROPE_EAST_SOUTH', 'SK', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.sk/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('hungaromet', 'HungaroMet (Hungary weather)', 'EES', 'EUROPE_EAST_SOUTH', 'HU', 'weather-climate', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://www.met.hu/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Open-data terms read owed.'),
  r('data-gov-ro', 'Romania data.gov.ro', 'EES', 'EUROPE_EAST_SOUTH', 'RO', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.ro/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-egov-bg', 'Bulgaria open data portal', 'EES', 'EUROPE_EAST_SOUTH', 'BG', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.egov.bg/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-gov-hr', 'Croatia data.gov.hr', 'EES', 'EUROPE_EAST_SOUTH', 'HR', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.hr/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('podatki-gov-si', 'Slovenia podatki.gov.si', 'EES', 'EUROPE_EAST_SOUTH', 'SI', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://podatki.gov.si/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('arso-si', 'ARSO Slovenia environment/meteo', 'EES', 'EUROPE_EAST_SOUTH', 'SI', 'weather-climate', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://meteo.arso.gov.si/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Licence read owed.'),
  r('data-gov-rs', 'Serbia data.gov.rs', 'EES', 'EUROPE_EAST_SOUTH', 'RS', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.rs/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-gov-gr', 'Greece data.gov.gr', 'EES', 'EUROPE_EAST_SOUTH', 'GR', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.gr/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('dati-gov-it', 'Italy dati.gov.it', 'EES', 'EUROPE_EAST_SOUTH', 'IT', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://dati.gov.it/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence (often CC BY / IODL).'),
  r('ispra-it', 'ISPRA Italy environment institute', 'EES', 'EUROPE_EAST_SOUTH', 'IT', 'energy-environment', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://www.isprambiente.gov.it/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Licence read owed.'),
  r('nso-malta', 'Malta National Statistics Office', 'EES', 'EUROPE_EAST_SOUTH', 'MT', 'government-open-data', 'CATALOG', 'A', 'FILE_DATASET', 'HTTPS', 'https://nso.gov.mt/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Licence read owed.'),
  r('data-gov-cy', 'Cyprus data.gov.cy', 'EES', 'EUROPE_EAST_SOUTH', 'CY', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://www.data.gov.cy/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('avaandmed-ee', 'Estonia avaandmed.eesti.ee', 'EES', 'EUROPE_EAST_SOUTH', 'EE', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://avaandmed.eesti.ee/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-gov-lv', 'Latvia data.gov.lv', 'EES', 'EUROPE_EAST_SOUTH', 'LV', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.lv/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-gov-lt', 'Lithuania data.gov.lt', 'EES', 'EUROPE_EAST_SOUTH', 'LT', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.lt/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-gov-ua', 'Ukraine data.gov.ua', 'EES', 'EUROPE_EAST_SOUTH', 'UA', 'government-open-data', 'FADED', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.ua/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Wartime access/continuity unverified; inert until verified, no bypass.'),
  r('date-gov-md', 'Moldova date.gov.md', 'EES', 'EUROPE_EAST_SOUTH', 'MD', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://date.gov.md/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('data-gov-mk', 'North Macedonia data.gov.mk', 'EES', 'EUROPE_EAST_SOUTH', 'MK', 'government-open-data', 'CATALOG', 'A', 'PUBLIC_API_FEED', 'HTTPS', 'https://data.gov.mk/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Per-dataset licence.'),
  r('belstat-by', 'Belarus Belstat', 'EES', 'EUROPE_EAST_SOUTH', 'BY', 'government-open-data', 'FADED', 'A', 'FILE_DATASET', 'HTTPS', 'https://www.belstat.gov.by/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Sanctions/terms/reliability check owed; inert, no bypass.'),
  r('rosstat-ru', 'Russia Rosstat', 'EES', 'EUROPE_EAST_SOUTH', 'RU', 'government-open-data', 'FADED', 'D', 'FILE_DATASET', 'HTTPS', 'https://rosstat.gov.ru/', 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Owner ruling plus sanctions/terms check; inert, no bypass, no spend.'),
  r('eu-repo-discovery', 'EU open-source repo discovery (code only)', 'EES', 'EUROPE_EAST_SOUTH', 'EU', 'code-dev', 'CATALOG', 'F', 'REPOSITORY_CODE', 'REPO', 'https://code.europa.eu/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Discovery only; repo is never a live API; licence per project.'),
];

/* Slice 5 — Lawful torrent / public-dataset categories.
 * METADATA ONLY: no magnet, infohash, .torrent, download, seed. */
const TORRENT_LAWFUL: LaneCSource[] = [
  r('torrent-internet-archive', 'Internet Archive BitTorrent collection category', 'TORRENT', 'AMERICAS_EUROPE', 'US/global', 'lawful-torrent-datasets', 'CATALOG', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://archive.org/details/bittorrent', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Archive-generated torrents; rights vary per item — read item licence before any use. No download in MTI6.'),
  r('torrent-academic', 'Academic Torrents research dataset category', 'TORRENT', 'AMERICAS_EUROPE', 'US/global', 'lawful-torrent-datasets', 'CATALOG', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://academictorrents.com/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Dataset licence per entry, some noncommercial-only; metadata only.'),
  r('torrent-public-domain-films', 'Public Domain Torrents film category', 'TORRENT', 'AMERICAS_EUROPE', 'US', 'lawful-torrent-datasets', 'FADED', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://www.publicdomaintorrents.info/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Believed-public-domain is not proof; per-title rights check by country before any use. Inert.'),
  r('torrent-ubuntu-official', 'Ubuntu official ISO torrent category', 'TORRENT', 'AMERICAS_EUROPE', 'GB/global', 'lawful-torrent-datasets', 'CATALOG', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://ubuntu.com/download', 'OPEN_LICENCE', 'ALLOWED', 'Publisher-official; verify signed checksums if owner ever downloads outside MTI6.'),
  r('torrent-debian-official', 'Debian official ISO torrent category', 'TORRENT', 'AMERICAS_EUROPE', 'global', 'lawful-torrent-datasets', 'CATALOG', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://www.debian.org/CD/torrent-cd/', 'OPEN_LICENCE', 'ALLOWED', 'Publisher-official; signed checksum verification category.'),
  r('torrent-fedora-official', 'Fedora official ISO torrent category', 'TORRENT', 'AMERICAS_EUROPE', 'US/global', 'lawful-torrent-datasets', 'CATALOG', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://fedoraproject.org/', 'OPEN_LICENCE', 'ALLOWED', 'Publisher-official category only.'),
  r('torrent-arch-official', 'Arch Linux official ISO torrent category', 'TORRENT', 'AMERICAS_EUROPE', 'global', 'lawful-torrent-datasets', 'CATALOG', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://archlinux.org/download/', 'OPEN_LICENCE', 'ALLOWED', 'Publisher-official; signature/checksum category.'),
  r('torrent-opensuse-official', 'openSUSE official ISO torrent category', 'TORRENT', 'AMERICAS_EUROPE', 'DE/global', 'lawful-torrent-datasets', 'CATALOG', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://get.opensuse.org/', 'OPEN_LICENCE', 'ALLOWED', 'Publisher-official category only.'),
  r('torrent-mint-official', 'Linux Mint official ISO torrent category', 'TORRENT', 'AMERICAS_EUROPE', 'IE/global', 'lawful-torrent-datasets', 'CATALOG', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://linuxmint.com/', 'OPEN_LICENCE', 'ALLOWED', 'Publisher-official category only.'),
  r('dataset-blender-studio', 'Blender Studio open films category', 'TORRENT', 'AMERICAS_EUROPE', 'NL/global', 'lawful-torrent-datasets', 'CATALOG', 'A', 'FILE_DATASET', 'BITTORRENT_METADATA_ONLY', 'https://studio.blender.org/', 'OPEN_LICENCE', 'ALLOWED', 'Creative Commons open movies; per-film CC variant read first.'),
  r('dataset-wikimedia-dumps', 'Wikimedia dumps dataset category', 'TORRENT', 'AMERICAS_EUROPE', 'US/global', 'knowledge-education', 'CATALOG', 'A', 'FILE_DATASET', 'FILE_DOWNLOAD_CATEGORY', 'https://dumps.wikimedia.org/', 'OPEN_LICENCE', 'ALLOWED', 'CC BY-SA / GFDL per project; dump date labelled, never live.'),
  r('dataset-common-crawl', 'Common Crawl open crawl dataset category', 'TORRENT', 'AMERICAS_EUROPE', 'US/global', 'knowledge-education', 'CATALOG', 'A', 'FILE_DATASET', 'FILE_DOWNLOAD_CATEGORY', 'https://commoncrawl.org/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'Crawl contains third-party pages; reuse rights per page, robots/terms respected.'),
  r('dataset-osm-planet', 'OpenStreetMap planet file category', 'TORRENT', 'AMERICAS_EUROPE', 'GB/global', 'maps-geo', 'CATALOG', 'A', 'FILE_DATASET', 'FILE_DOWNLOAD_CATEGORY', 'https://planet.openstreetmap.org/', 'OPEN_LICENCE', 'ALLOWED', 'ODbL; weekly vintage labelled, never live.'),
  r('dataset-gutenberg', 'Project Gutenberg public-domain texts', 'TORRENT', 'AMERICAS_EUROPE', 'US/global', 'knowledge-education', 'CATALOG', 'A', 'FILE_DATASET', 'FILE_DOWNLOAD_CATEGORY', 'https://www.gutenberg.org/', 'PER_ITEM_CHECK', 'UNKNOWN_NOT_RECORDED', 'US public domain; status differs by country — per-title check.'),
  r('dataset-librivox', 'LibriVox public-domain audiobooks', 'TORRENT', 'AMERICAS_EUROPE', 'US/global', 'knowledge-education', 'CATALOG', 'A', 'FILE_DATASET', 'FILE_DOWNLOAD_CATEGORY', 'https://librivox.org/', 'OPEN_LICENCE', 'ALLOWED', 'Recordings public domain; underlying text status per country.'),
  r('torrent-legal-list-repo', 'Torrust awesome-legal-torrent-sources list (discovery)', 'TORRENT', 'AMERICAS_EUROPE', 'global', 'lawful-torrent-datasets', 'CATALOG', 'F', 'REPOSITORY_CODE', 'REPO', 'https://github.com/torrust/awesome-legal-torrent-sources', 'OPEN_LICENCE', 'ALLOWED', 'Curated discovery list only; every entry re-verified at publisher before cataloguing.'),
];

/* Slice 6 — Official onion services, metadata only.
 * officialUrl = operator clearnet verification page. Onion address
 * recorded ONLY where the operator publishes it (note field);
 * verify on clearnet before any owner use. MTI6 never fetches. */
const ONION_OFFICIAL: LaneCSource[] = [
  r('onion-tor-project', 'Tor Project official onion service', 'ONION', 'AMERICAS_EUROPE', 'US/global', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://www.torproject.org/', 'OPEN_LICENCE', 'ALLOWED', 'Operator-published onion: 2gzyxa5ihm7nsggfxnu52rck2vv4rvmdlkiu3zzui5du4xyclen53wid.onion — verify via onion.torproject.org. Owner Tor Browser link-out only.'),
  r('onion-bbc-news', 'BBC News official onion service', 'ONION', 'EUROPE_WEST_NORTH', 'GB', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://www.bbc.com/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Operator-published onion: bbcnewsd73hkzno2ini43t4gblxvycyac5aw4gnv7t2rccijh7745uqd.onion — verify on BBC site. Link-out only, no scraping.'),
  r('onion-guardian', 'The Guardian official onion service', 'ONION', 'EUROPE_WEST_NORTH', 'GB', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://www.theguardian.com/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Operator-published onion: guardian2zotagl6tmjucg3lrhxdk4dw3lhbqnkvvkywawy3oqfoprid.onion — verify via Onion-Location. Link-out only.'),
  r('onion-deutsche-welle', 'Deutsche Welle official onion service', 'ONION', 'EUROPE_WEST_NORTH', 'DE', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://www.dw.com/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Operator-published onion: dwnewsgngmhlplxy6o2twtfgjnrnjxbegbwqx6wnotdhkzt562tszfid.onion — verify via Onion-Location. Link-out only.'),
  r('onion-propublica', 'ProPublica official onion service', 'ONION', 'NORTH_AMERICA', 'US', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://www.propublica.org/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Operator-published onion: p53lf57qovyuvwsc6xnrppyply3vtqm7l6pcobkmyqsiofyeznfu5uqd.onion — verify on ProPublica site. Link-out only.'),
  r('onion-duckduckgo', 'DuckDuckGo official onion service', 'ONION', 'NORTH_AMERICA', 'US', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://duckduckgo.com/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Operator-published onion: duckduckgogg42xjoc72x3sjasowoarfbgcmvfimaftt6twagswzczad.onion — verify on DuckDuckGo site. Owner search link-out only.'),
  r('onion-securedrop-directory', 'SecureDrop official directory (metadata)', 'ONION', 'AMERICAS_EUROPE', 'US/global', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://securedrop.org/', 'OPEN_LICENCE', 'ALLOWED', 'Directory onion: sdolvtfhatvsysc6l34d65ymdwxcujausv7k5jk4cy5ttzhjoi6fzvyd.onion — verify via securedrop.org. Directory metadata only; MTI6 never submits tips.'),
  r('onion-nyt-securedrop', 'NYT SecureDrop instance (metadata)', 'ONION', 'NORTH_AMERICA', 'US', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://www.nytimes.com/tips', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Operator-published onion: ej3kv4ebuugcmuwxctx5ic7zxh73rnxt42soi3tdneu2c2em55thufqd.onion — verify on NYT tips page. Metadata only; never an MTI6 submission path.'),
  r('onion-guardian-securedrop', 'Guardian SecureDrop instance (metadata)', 'ONION', 'EUROPE_WEST_NORTH', 'GB', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://www.theguardian.com/securedrop', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Operator-published onion: xp44cagis447k3lpb4wwhcqukix6cgqokbuys24vmxmbzmaq2gjvc2yd.onion — verify on Guardian page. Metadata only.'),
  r('onion-eff-category', 'EFF official onion category (verify address)', 'ONION', 'NORTH_AMERICA', 'US', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://www.eff.org/', 'OPEN_LICENCE', 'ALLOWED', 'Address NOT recorded here — take only from eff.org / Onion-Location at owner-use time.'),
  r('onion-proton-category', 'Proton official onion category (verify address)', 'ONION', 'EUROPE_WEST_NORTH', 'CH', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://proton.me/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Address NOT recorded here — take only from proton.me at owner-use time; account actions are owner-only.'),
  r('onion-facebook-category', 'Facebook official onion category (verify address)', 'ONION', 'NORTH_AMERICA', 'US', 'official-onion-services', 'FADED', 'G', 'MANUAL_IMPORT', 'ONION_SERVICE_METADATA_ONLY', 'https://www.facebook.com/', 'PROVIDER_TERMS', 'UNKNOWN_NOT_RECORDED', 'Address NOT recorded here — verify via operator page; login is owner-only, never MTI6.'),
];

/* Slice 7 — Gaps: hunt targets, no fake provider, url null. */
const GAPS: LaneCSource[] = [
  r('gap-na-rural-transit-gtfsrt', 'GAP: NA rural/small-city GTFS-Realtime coverage', 'GAP', 'NORTH_AMERICA', 'US/CA', 'transport-mobility', 'GAP', 'UNKNOWN_GAP', 'PUBLIC_API_FEED', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'No unified lawful feed found; hunt state DOT / agency registries town by town.'),
  r('gap-tribal-nations-data', 'GAP: Tribal nations data (sovereign permission)', 'GAP', 'NORTH_AMERICA', 'US/CA', 'government-open-data', 'GAP', 'UNKNOWN_GAP', 'MANUAL_IMPORT', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Sovereign data: only with each nation explicit permission; never scrape or assume open.'),
  r('gap-caribbean-radar', 'GAP: Caribbean island weather radar API', 'GAP', 'CENTRAL_AMERICA_CARIBBEAN', 'Caribbean', 'weather-climate', 'GAP', 'UNKNOWN_GAP', 'PUBLIC_API_FEED', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Hunt CIMH / national met services for lawful API or file feed.'),
  r('gap-central-america-air', 'GAP: Central America unified air-quality API', 'GAP', 'CENTRAL_AMERICA_CARIBBEAN', 'regional', 'energy-environment', 'GAP', 'UNKNOWN_GAP', 'PUBLIC_API_FEED', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Station licences/coverage unverified; hunt national environment ministries.'),
  r('gap-south-america-river-gauges', 'GAP: South America unified river-gauge API', 'GAP', 'SOUTH_AMERICA', 'regional', 'energy-environment', 'GAP', 'UNKNOWN_GAP', 'PUBLIC_API_FEED', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Hunt ANA/IDEAM/SENAMHI-class agencies; vintage and provisional labels required.'),
  r('gap-andes-volcano-unified', 'GAP: Andes volcano unified official feed', 'GAP', 'SOUTH_AMERICA', 'regional', 'energy-environment', 'GAP', 'UNKNOWN_GAP', 'PUBLIC_API_FEED', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Hunt SERNAGEOMIN/IGP/INGEOMINAS-class bulletins; alerts verified-only.'),
  r('gap-eu-smalltown-bus-gtfsrt', 'GAP: Europe small-town bus GTFS-Realtime', 'GAP', 'EUROPE_WEST_NORTH', 'EU', 'transport-mobility', 'GAP', 'UNKNOWN_GAP', 'PUBLIC_API_FEED', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'National Access Points vary; hunt per country, licence per operator.'),
  r('gap-east-europe-air-unified', 'GAP: East Europe unified air-quality API', 'GAP', 'EUROPE_EAST_SOUTH', 'regional', 'energy-environment', 'GAP', 'UNKNOWN_GAP', 'PUBLIC_API_FEED', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'EEA coverage partial; hunt national agencies, per-station licence.'),
  r('gap-balkans-hydrology', 'GAP: Balkans hydrology unified feed', 'GAP', 'EUROPE_EAST_SOUTH', 'Balkans', 'energy-environment', 'GAP', 'UNKNOWN_GAP', 'PUBLIC_API_FEED', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Hunt national hydro-met services incl. Bosnia/Albania/Montenegro portals not verified here.'),
  r('gap-eu-building-footprints', 'GAP: Europe licence-clean building footprints', 'GAP', 'EUROPE_WEST_NORTH', 'EU', 'maps-geo', 'GAP', 'UNKNOWN_GAP', 'FILE_DATASET', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Cadastre licences differ per country; OSM is fallback, never fake-complete.'),
  r('gap-americas-property-floorplan', 'GAP: Americas lawful property/floor-plan source', 'GAP', 'AMERICAS_EUROPE', 'Americas', 'commerce-selling', 'GAP', 'UNKNOWN_GAP', 'MANUAL_IMPORT', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Official links / lawful facts only, no scraping listings; else labelled bot-built reconstruction.'),
  r('gap-public-camera-registry', 'GAP: Americas+Europe lawful public-camera registry per town', 'GAP', 'AMERICAS_EUROPE', 'Americas/Europe', 'news-media', 'GAP', 'UNKNOWN_GAP', 'PUBLIC_API_FEED', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Public official cameras only, no identity/face/plate; hunt DOT/city feeds, never private cams.'),
  r('gap-pd-film-rights-registry', 'GAP: Per-country public-domain film rights registry', 'GAP', 'AMERICAS_EUROPE', 'Americas/Europe', 'lawful-torrent-datasets', 'GAP', 'UNKNOWN_GAP', 'FILE_DATASET', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'No authoritative per-country registry found; torrent film rows stay FADED per-title check.'),
  r('gap-signed-onion-directory', 'GAP: Signed official onion-service directory', 'GAP', 'AMERICAS_EUROPE', 'global', 'official-onion-services', 'GAP', 'UNKNOWN_GAP', 'MANUAL_IMPORT', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'No single signed directory verified; per-operator clearnet verification remains the rule.'),
  r('gap-dispatcher-radio-world', 'GAP: Dispatcher-radio public streams Americas+Europe', 'GAP', 'AMERICAS_EUROPE', 'Americas/Europe', 'transport-mobility', 'GAP', 'UNKNOWN_GAP', 'STREAMING_SOCKET', 'NONE_GAP', null, 'UNKNOWN_NOT_RECORDED', 'UNKNOWN_NOT_RECORDED', 'Public lawful streams only per place; legality varies by country — hunt official transit/agency audio.'),
];

export const LANE_C_SOURCES: LaneCSource[] = [
  ...NORTH_AMERICA, ...CENTRAL_SOUTH, ...EUROPE_WEST_NORTH,
  ...EUROPE_EAST_SOUTH, ...TORRENT_LAWFUL, ...ONION_OFFICIAL, ...GAPS,
];

export interface LaneCCounts {
  total: number; wired: 0; catalog: number; faded: number; gap: number;
  bySlice: Record<string, number>;
  byRegion: Record<string, number>;
  byCategory: Record<string, number>;
  byAuthClass: Record<string, number>;
  torrentMetadataOnly: number; onionMetadataOnly: number;
}
const tally = (rows: LaneCSource[], k: (x: LaneCSource) => string): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const x of rows) out[k(x)] = (out[k(x)] ?? 0) + 1;
  return out;
};
export function laneCCounts(rows: LaneCSource[] = LANE_C_SOURCES): LaneCCounts {
  return {
    total: rows.length, wired: 0,
    catalog: rows.filter((x) => x.state === 'CATALOG').length,
    faded: rows.filter((x) => x.state === 'FADED').length,
    gap: rows.filter((x) => x.state === 'GAP').length,
    bySlice: tally(rows, (x) => x.slice),
    byRegion: tally(rows, (x) => x.region),
    byCategory: tally(rows, (x) => x.category),
    byAuthClass: tally(rows, (x) => x.authClass),
    torrentMetadataOnly: rows.filter((x) => x.transport === 'BITTORRENT_METADATA_ONLY').length,
    onionMetadataOnly: rows.filter((x) => x.transport === 'ONION_SERVICE_METADATA_ONLY').length,
  };
}

export function validateLaneC(rows: LaneCSource[] = LANE_C_SOURCES): string[] {
  const errs: string[] = [];
  const ids = new Set<string>();
  for (const x of rows) {
    if (ids.has(x.id)) errs.push(`duplicate id ${x.id}`);
    ids.add(x.id);
    if (x.wired !== false || x.canExecute !== false) errs.push(`${x.id}: wired/canExecute must be false`);
    if (x.state === 'GAP' && x.officialUrl !== null) errs.push(`${x.id}: GAP must have null officialUrl`);
    if ((x.state === 'CATALOG' || x.state === 'FADED') && x.officialUrl !== null
      && !x.officialUrl.startsWith('https://')) errs.push(`${x.id}: officialUrl must be https clearnet`);
    if ((x.transport === 'BITTORRENT_METADATA_ONLY' || x.transport === 'ONION_SERVICE_METADATA_ONLY')
      && x.state === 'CATALOG' && x.category === 'official-onion-services')
      errs.push(`${x.id}: onion rows are never CATALOG-bright, FADED link-out only`);
    const blob = `${x.name} ${x.note} ${x.officialUrl ?? ''}`.toLowerCase();
    if (blob.includes('magnet:') || blob.includes('infohash') || blob.includes('.torrent'))
      errs.push(`${x.id}: magnet/infohash/.torrent forbidden (metadata only)`);
  }
  const c = laneCCounts(rows);
  if (c.catalog + c.faded + c.gap !== c.total) errs.push('catalog+faded+gap must equal total');
  if (c.wired !== 0) errs.push('wired must be 0');
  for (const a of ['A', 'B', 'C', 'D', 'E', 'F', 'G'])
    if (!c.byAuthClass[a]) errs.push(`auth class ${a} missing`);
  return errs;
}
