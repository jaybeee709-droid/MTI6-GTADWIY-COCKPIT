/* Universal Data Discovery Engine + STAC registry
 * (owner Dec 26, go-ahead tap Dec 26 23:08 EST).
 *
 * Catalogs discover providers; a catalog listing is NOT a
 * connected live feed. Every entry carries an access class
 * AND a freshness class independently, Guardian validation
 * requirements, a build lane, and complement-vs-fallback
 * relation. Connection status starts NOT_CONNECTED unless a
 * dated probe in this repo already proved a consumer.
 * Execution DISABLED everywhere; no scraping, no private
 * data, commercial/paid only with Daniel's specific yes. */

export type AccessClass =
  | 'KEYLESS' | 'FREE_SIGNUP' | 'FREE_DOWNLOAD' | 'SELF_HOSTED'
  | 'RESTRICTED' | 'PAID' | 'UNVERIFIED';
export type FreshnessClass =
  | 'LIVE' | 'DELAYED' | 'HISTORICAL' | 'STATIC' | 'STALE'
  | 'NOT_CONNECTED';
export type DiscoveryLane =
  | 'World Globe' | 'Free-Roam/Drone' | 'Crypto World'
  | 'Earnings' | 'STAR/Tribes/Workers/Angels' | 'Guardian'
  | 'Transit' | 'Universal Connectors';
export type Relation = 'COMPLEMENT' | 'FALLBACK';
export type ConnectionStatus =
  | 'NOT_CONNECTED' | 'WIRED_KEYLESS_UNTESTED'
  | 'RECORDED_LIVE_DATED' | 'KEY_STORED_NOT_TESTED';

export interface DiscoveryCatalog {
  id: string;
  name: string;
  /** One sentence: what it discovers for MTI6. */
  discovers: string;
  /** How MTI6 would connect: API, download, STAC, registry. */
  method: string;
  access: AccessClass;
  freshness: FreshnessClass;
  lane: DiscoveryLane;
  relation: Relation;
  /** Fallback group + next catalog, or complement note. */
  fallbackGroup: string;
  nextCatalog: string | null;
  licence: string;
  guardian: string;
  status: ConnectionStatus;
  sourceUrl: string;
  execution: 'DISABLED';
}

const G = {
  perFeed: 'Guardian: check each feed licence_url + authentication_type before counting or wiring; catalog metadata licence does not cover feed contents.',
  perDataset: 'Guardian: check per-dataset licence field before use; attribution recorded; no earnings/profit claim from catalog data.',
  perCollection: 'Guardian: check per-collection licence/providers before use; dated imagery never labelled live.',
  signup: 'Guardian: free sign-up only under Daniel identity, email-only-or-skip, key to Netlify secret only, never chat/GitHub.',
  paid: 'Guardian: PAID — needs Daniel specific yes for named service + exact terms; spend DISABLED until then.',
  keyless: 'Guardian: keyless discovery only; respect rate limits/usage policy, 429 = hard stop for that provider this run.',
};

type Row = Omit<DiscoveryCatalog, 'execution'>;
const row = (r: Row): DiscoveryCatalog => ({ ...r, execution: 'DISABLED' });

/* Master Database Discovery Network — top catalogs first
 * (Daniel paste Dec 26), access verified Dec 26. */
export const DISCOVERY_CATALOGS: DiscoveryCatalog[] = [
  row({ id: 'mobility-database', name: 'Mobility Database',
    discovers: 'Discovers worldwide transit schedules, realtime vehicle feeds and bikeshare systems (8,204 feeds catalogued, complements not fallbacks).',
    method: 'Catalog CSV/GitHub download keyless; hosted REST API with free account token',
    access: 'FREE_DOWNLOAD', freshness: 'DELAYED', lane: 'Transit',
    relation: 'COMPLEMENT', fallbackGroup: 'transit-discovery',
    nextCatalog: 'Transitland Atlas',
    licence: 'Catalog metadata CC0 1.0; each feed under its provider terms.',
    guardian: `${G.perFeed} Hosted API is FREE_SIGNUP. ${G.signup}`,
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://github.com/MobilityData/mobility-database-catalogs' }),
  row({ id: 'transitland-atlas', name: 'Transitland Atlas',
    discovers: 'Open registry of GTFS, GTFS-Realtime and GBFS feeds and operators worldwide.',
    method: 'GitHub DMFR JSON registry download; hosted REST API needs free key',
    access: 'FREE_DOWNLOAD', freshness: 'DELAYED', lane: 'Transit',
    relation: 'FALLBACK', fallbackGroup: 'transit-discovery',
    nextCatalog: 'OpenStreetMap transportation data',
    licence: 'Atlas data CC-BY 4.0; feed contents per operator.',
    guardian: `${G.perFeed} REST API key = FREE_SIGNUP, GraphQL/paid gated. ${G.paid}`,
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://github.com/transitland/transitland-atlas' }),
  row({ id: 'overture-maps', name: 'Overture Maps',
    discovers: 'Worldwide buildings, places, addresses, divisions, transportation and land/water themes for Free-Roam and Drone.',
    method: 'STAC index to GeoParquet read in place from S3/Azure; no account or server',
    access: 'FREE_DOWNLOAD', freshness: 'DELAYED', lane: 'Free-Roam/Drone',
    relation: 'COMPLEMENT', fallbackGroup: 'geo-foundation',
    nextCatalog: 'OpenStreetMap',
    licence: 'Per theme: Buildings/Base/Divisions/Transportation ODbL share-alike; Places CDLA-Permissive 2.0 + Apache 2.0; attribution per theme.',
    guardian: 'Guardian: ODbL share-alike recorded per theme; building footprints are not interiors, private homes never inferred.',
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://docs.overturemaps.org/getting-data/cloud-sources/' }),
  row({ id: 'openstreetmap', name: 'OpenStreetMap',
    discovers: 'Streets, buildings, businesses, landmarks and transport infrastructure detail worldwide.',
    method: 'Planet/extract downloads, Overpass queries, Nominatim geocoding; no API keys issued',
    access: 'KEYLESS', freshness: 'LIVE', lane: 'World Globe',
    relation: 'COMPLEMENT', fallbackGroup: 'geo-foundation',
    nextCatalog: 'Geofabrik',
    licence: 'Data ODbL 1.0, credit OpenStreetMap contributors; tiles CC BY-SA + usage policy, not a free CDN.',
    guardian: G.keyless,
    status: 'WIRED_KEYLESS_UNTESTED',
    sourceUrl: 'https://www.openstreetmap.org' }),
  row({ id: 'geofabrik', name: 'Geofabrik',
    discovers: 'Downloadable OpenStreetMap extracts organised by country and region.',
    method: 'Regional .osm.pbf/shapefile/GPKG downloads + index JSON',
    access: 'FREE_DOWNLOAD', freshness: 'DELAYED', lane: 'Free-Roam/Drone',
    relation: 'FALLBACK', fallbackGroup: 'geo-foundation',
    nextCatalog: 'BBBike Extract Service',
    licence: 'ODbL 1.0; derived databases retain ODbL.',
    guardian: 'Guardian: daily extracts are DELAYED, never live; ODbL attribution recorded.',
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://www.geofabrik.de/data/download.html' }),
  row({ id: 'planetary-computer', name: 'Microsoft Planetary Computer',
    discovers: 'Searchable satellite, terrain and environmental STAC collections by place and time.',
    method: 'STAC API search keyless; assets via short-lived SAS signing, no key required',
    access: 'KEYLESS', freshness: 'HISTORICAL', lane: 'World Globe',
    relation: 'COMPLEMENT', fallbackGroup: 'earth-observation',
    nextCatalog: 'NASA Earthdata / CMR',
    licence: 'Per-collection licence from upstream provider; check before use. Planetary Computer Pro is a separate PAID product.',
    guardian: `${G.perCollection} ${G.paid}`,
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://planetarycomputer.microsoft.com/docs/quickstarts/reading-stac/' }),
  row({ id: 'nasa-earthdata-cmr', name: 'NASA Earthdata / CMR',
    discovers: 'Discovery of Earth-observation and satellite datasets and granules.',
    method: 'CMR search API keyless; granule download needs free Earthdata Login',
    access: 'KEYLESS', freshness: 'HISTORICAL', lane: 'World Globe',
    relation: 'FALLBACK', fallbackGroup: 'earth-observation',
    nextCatalog: 'USGS National Map',
    licence: 'NASA-led mission data CC0 unless marked restricted; non-NASA under sponsor licence.',
    guardian: `${G.perCollection} Download sign-up: ${G.signup}`,
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://www.earthdata.nasa.gov' }),
  row({ id: 'usgs-national-map', name: 'USGS National Map',
    discovers: 'Elevation, terrain, waterways, structures and geographic datasets, incl. 3DEP lidar/DEM.',
    method: 'TNM Access API keyless + staged cloud downloads and web services',
    access: 'KEYLESS', freshness: 'STATIC', lane: 'Free-Roam/Drone',
    relation: 'COMPLEMENT', fallbackGroup: 'terrain',
    nextCatalog: 'NASA SRTM / Copernicus DEM',
    licence: 'Public domain, no restrictions; acknowledgment requested.',
    guardian: 'Guardian: versioned products are STATIC/HISTORICAL, never live terrain.',
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://www.usgs.gov/faqs/does-usgs-have-apis' }),
  row({ id: 'world-bank-catalog', name: 'World Bank Data Catalog',
    discovers: 'Economic, development, financial and energy datasets by country for Earnings World.',
    method: 'Indicators API v2 REST keyless; catalog metadata',
    access: 'KEYLESS', freshness: 'HISTORICAL', lane: 'Earnings',
    relation: 'COMPLEMENT', fallbackGroup: 'economic-intelligence',
    nextCatalog: 'Data.gov',
    licence: 'CC BY 4.0 default for World Bank open datasets; third-party datasets may differ.',
    guardian: G.perDataset,
    status: 'WIRED_KEYLESS_UNTESTED',
    sourceUrl: 'https://datahelpdesk.worldbank.org/knowledgebase/articles/889392' }),
  row({ id: 'data-gov', name: 'Data.gov',
    discovers: 'US federal, state, local and tribal government datasets and programs.',
    method: 'Catalog API v4 with free api.data.gov key; files live with publishers',
    access: 'FREE_SIGNUP', freshness: 'DELAYED', lane: 'Earnings',
    relation: 'FALLBACK', fallbackGroup: 'economic-intelligence',
    nextCatalog: 'NYC Open Data',
    licence: 'Per-dataset licence field; US Government works public domain, others may need open licences.',
    guardian: `${G.perDataset} ${G.signup} DEMO_KEY is trial only, never production.`,
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://resources.data.gov/catalog-api/' }),
  row({ id: 'nyc-open-data', name: 'NYC Open Data',
    discovers: 'Bronx and NYC buildings, businesses, transportation, property and infrastructure datasets.',
    method: 'Socrata SODA REST per dataset keyless anonymous; optional free app token for volume',
    access: 'KEYLESS', freshness: 'DELAYED', lane: 'Earnings',
    relation: 'COMPLEMENT', fallbackGroup: 'local-open-data',
    nextCatalog: 'Data.gov',
    licence: 'Ambiguous: portal says no restrictions but most datasets carry no licence statement; record per-dataset licence, attribute NYC/agency, never assume CC0.',
    guardian: G.perDataset,
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://www.nyc.gov/opendata' }),
  row({ id: 'openalex', name: 'OpenAlex',
    discovers: 'Scientific research, institutions, publications and knowledge relationships for STAR and Tribes.',
    method: 'REST API keyless casual budget; free key raises budget 10x; snapshot bulk download',
    access: 'KEYLESS', freshness: 'DELAYED', lane: 'STAR/Tribes/Workers/Angels',
    relation: 'COMPLEMENT', fallbackGroup: 'knowledge',
    nextCatalog: 'Crossref',
    licence: 'CC0, including commercial use.',
    guardian: `${G.keyless} Scale needs free key: ${G.signup}`,
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://help.openalex.org/api/authentication/' }),
  row({ id: 'crossref', name: 'Crossref',
    discovers: 'Research publication metadata and citations supporting STAR knowledge retrieval.',
    method: 'REST API keyless public pool; polite pool via mailto; Metadata Plus is PAID',
    access: 'KEYLESS', freshness: 'DELAYED', lane: 'STAR/Tribes/Workers/Angels',
    relation: 'FALLBACK', fallbackGroup: 'knowledge',
    nextCatalog: 'OpenAlex',
    licence: 'Metadata largely not copyright-subject, usable for any purpose; abstracts/full text may carry publisher terms.',
    guardian: `${G.keyless} ${G.paid}`,
    status: 'WIRED_KEYLESS_UNTESTED',
    sourceUrl: 'https://www.crossref.org/documentation/retrieve-metadata/rest-api/access-and-authentication' }),
  row({ id: 'defillama', name: 'DefiLlama',
    discovers: 'DeFi protocols, chains, TVL, stablecoins, volumes, fees and yields for Crypto World.',
    method: 'Free REST endpoints keyless; Pro API endpoints PAID with key',
    access: 'KEYLESS', freshness: 'LIVE', lane: 'Crypto World',
    relation: 'COMPLEMENT', fallbackGroup: 'crypto-intelligence',
    nextCatalog: 'DexScreener / GeckoTerminal public APIs',
    licence: 'RESTRICTED despite free access: personal non-commercial use, no resell/republish without permission; paid key alone grants no republication licence.',
    guardian: 'Guardian: observation only, never trading/signing; commercial display needs written permission; Pro API needs Daniel specific yes.',
    status: 'RECORDED_LIVE_DATED',
    sourceUrl: 'https://api-docs.defillama.com/' }),
  row({ id: 'aws-open-data', name: 'AWS Open Data Registry',
    discovers: 'Catalog of public datasets hosted on AWS, incl. satellite and geospatial collections.',
    method: 'Registry web/JSON discovery; dataset access per publisher, often S3 requester-pays checks',
    access: 'UNVERIFIED', freshness: 'HISTORICAL', lane: 'World Globe',
    relation: 'FALLBACK', fallbackGroup: 'earth-observation',
    nextCatalog: 'STAC Index',
    licence: 'Per-dataset licence; some buckets requester-pays — cost check before any fetch.',
    guardian: 'Guardian: UNVERIFIED until per-dataset access + cost checked; unknown cost is never spent blind.',
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://registry.opendata.aws' }),
  row({ id: 'google-earth-engine-catalog', name: 'Google Earth Engine Data Catalog',
    discovers: 'Earth-observation dataset catalog for satellite imagery and environmental layers.',
    method: 'Catalog discovery public; processing/access under Earth Engine terms and account',
    access: 'RESTRICTED', freshness: 'HISTORICAL', lane: 'World Globe',
    relation: 'FALLBACK', fallbackGroup: 'earth-observation',
    nextCatalog: 'Microsoft Planetary Computer',
    licence: 'Per-dataset licence plus Earth Engine terms; commercial use restricted.',
    guardian: 'Guardian: RESTRICTED — no wiring without terms check and Daniel ruling on account/commercial terms.',
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://developers.google.com/earth-engine/datasets' }),
  row({ id: 'stac-index', name: 'STAC Index',
    discovers: 'Index of public STAC APIs and catalogs worldwide.',
    method: 'Web/JSON index discovery; each listed catalog checked individually',
    access: 'KEYLESS', freshness: 'DELAYED', lane: 'Universal Connectors',
    relation: 'COMPLEMENT', fallbackGroup: 'catalog-of-catalogs',
    nextCatalog: 'OpenGeos Geospatial Data Catalogs',
    licence: 'Index listing grants no data licence; per-catalog terms govern.',
    guardian: G.perCollection,
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://stacindex.org' }),
  row({ id: 'copernicus-catalogs', name: 'Copernicus Data Space Catalogs',
    discovers: 'Sentinel Earth-observation products and Copernicus service catalogs.',
    method: 'STAC/OData catalog search; download under free Copernicus account terms',
    access: 'FREE_SIGNUP', freshness: 'DELAYED', lane: 'World Globe',
    relation: 'FALLBACK', fallbackGroup: 'earth-observation',
    nextCatalog: 'EUMETSAT catalogs',
    licence: 'Copernicus free/open licence with attribution; per-product terms apply.',
    guardian: `${G.perCollection} ${G.signup}`,
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://dataspace.copernicus.eu' }),
  row({ id: 'eumetsat-catalogs', name: 'EUMETSAT Catalogs',
    discovers: 'Meteorological satellite imagery and products for weather layers.',
    method: 'Data Store/catalog discovery; access under EUMETSAT licence tiers',
    access: 'UNVERIFIED', freshness: 'DELAYED', lane: 'World Globe',
    relation: 'FALLBACK', fallbackGroup: 'earth-observation',
    nextCatalog: 'NOAA GOES public data',
    licence: 'Per-product EUMETSAT licence; some products restricted.',
    guardian: 'Guardian: UNVERIFIED until licence tier per product is checked.',
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://www.eumetsat.int' }),
  row({ id: 'opengeos-catalogs', name: 'OpenGeos Geospatial Data Catalogs',
    discovers: 'Catalog of catalogs: downloadable JSON/TSV indexes over STAC Index, AWS, NASA CMR, Planetary Computer, Earth Engine and Copernicus.',
    method: 'JSON/TSV download from GitHub; upstream catalogs linked, not copied',
    access: 'FREE_DOWNLOAD', freshness: 'DELAYED', lane: 'Universal Connectors',
    relation: 'COMPLEMENT', fallbackGroup: 'catalog-of-catalogs',
    nextCatalog: 'STAC Index',
    licence: 'Index files per repo licence; underlying datasets keep their own licences.',
    guardian: 'Guardian: importing an index row never marks a dataset connected or live; each source validated before wiring.',
    status: 'NOT_CONNECTED',
    sourceUrl: 'https://github.com/opengeos/geospatial-data-catalogs' }),
];

/* ---- STAC registry: 22 entries = 12 upstream catalog
 * collections (JSON+TSV indexes via OpenGeos) + 10 STAC
 * API/catalog roots. Master indexes link upstream; the
 * datasets inside are NOT downloaded or connected. ---- */
export interface StacEntry {
  n: number;
  name: string;
  kind: 'UPSTREAM_COLLECTION_INDEX' | 'STAC_API_ROOT';
  /** One sentence. */
  function: string;
  formats: string;
  access: AccessClass;
  freshness: FreshnessClass;
  lane: DiscoveryLane;
  licence: string;
  guardian: string;
  status: ConnectionStatus;
  sourceUrl: string;
  execution: 'DISABLED';
}
type SRow = Omit<StacEntry, 'execution'>;
const srow = (r: SRow): StacEntry => ({ ...r, execution: 'DISABLED' });
const STAC_G = 'Guardian: verify collection licence + access before wiring; dated satellite imagery is never live video; status stays NOT_CONNECTED until a dated probe answers.';
const OG = 'https://github.com/opengeos/geospatial-data-catalogs/blob/master';
export const STAC_22: StacEntry[] = [
  srow({ n: 1, name: 'AWS Open Data index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of open datasets on AWS for satellite and geospatial discovery.',
    formats: 'JSON + TSV (aws_open_datasets)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'World Globe',
    licence: 'Index MIT; per-dataset licence governs, some buckets requester-pays.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/aws_open_datasets.tsv` }),
  srow({ n: 2, name: 'AWS Open Geospatial Data index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of open geospatial datasets on AWS for World Globe layers.',
    formats: 'JSON + TSV (aws_geo_datasets)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'World Globe',
    licence: 'Index MIT; per-dataset licence governs.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/aws_geo_datasets.tsv` }),
  srow({ n: 3, name: 'AWS STAC catalogs index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of AWS geospatial datasets that expose a STAC endpoint.',
    formats: 'JSON + TSV (aws_stac_catalogs)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'World Globe',
    licence: 'Index MIT; per-catalog licence governs.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/aws_stac_catalogs.tsv` }),
  srow({ n: 4, name: 'STAC Index catalogs index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of public STAC catalogs listed on stacindex.org worldwide.',
    formats: 'JSON + TSV (stac_catalogs)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'Universal Connectors',
    licence: 'Index MIT; listing grants no data licence.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/stac_catalogs.tsv` }),
  srow({ n: 5, name: 'Earth Engine Catalog index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of Google Earth Engine datasets for satellite and environmental layers.',
    formats: 'JSON + TSV (gee_catalog)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'World Globe',
    licence: 'Index MIT; Earth Engine and per-dataset terms restrict use.',
    guardian: `${STAC_G} Earth Engine access itself is RESTRICTED.`,
    status: 'NOT_CONNECTED', sourceUrl: `${OG}/gee_catalog.tsv` }),
  srow({ n: 6, name: 'Planetary Computer Catalog index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of Microsoft Planetary Computer STAC collections by theme.',
    formats: 'JSON + TSV (pc_catalog)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'World Globe',
    licence: 'Index MIT; per-collection licence governs.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/pc_catalog.tsv` }),
  srow({ n: 7, name: 'NASA CMR STAC Catalog index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of NASA Common Metadata Repository collections exposed as STAC.',
    formats: 'JSON + TSV (nasa_cmr_catalog)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'World Globe',
    licence: 'Index MIT; NASA-led data CC0 unless restricted, downloads need Earthdata Login.',
    guardian: STAC_G, status: 'NOT_CONNECTED',
    sourceUrl: 'https://github.com/opengeos/NASA-CMR-STAC/blob/master/nasa_cmr_catalog.tsv' }),
  srow({ n: 8, name: 'Copernicus Atmosphere products index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of Copernicus Atmosphere Monitoring Service products for air and atmosphere layers.',
    formats: 'JSON + TSV (copernicus_atmosphere)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'World Globe',
    licence: 'Copernicus free/open licence with attribution; per-product terms apply.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/copernicus_atmosphere.tsv` }),
  srow({ n: 9, name: 'Copernicus Climate products index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of Copernicus Climate Change Service products for climate layers.',
    formats: 'JSON + TSV (copernicus_climate)', access: 'FREE_DOWNLOAD',
    freshness: 'HISTORICAL', lane: 'World Globe',
    licence: 'Copernicus free/open licence with attribution; per-product terms apply.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/copernicus_climate.tsv` }),
  srow({ n: 10, name: 'Copernicus Emergency products index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of Copernicus Emergency Management Service products for disaster layers.',
    formats: 'JSON + TSV (copernicus_emergency)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'Guardian',
    licence: 'Copernicus free/open licence with attribution; per-product terms apply.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/copernicus_emergency.tsv` }),
  srow({ n: 11, name: 'Copernicus Land products index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of Copernicus Land Monitoring Service products for land-cover layers.',
    formats: 'JSON + TSV (copernicus_land)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'Free-Roam/Drone',
    licence: 'Copernicus free/open licence with attribution; per-product terms apply.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/copernicus_land.tsv` }),
  srow({ n: 12, name: 'Copernicus Marine products index', kind: 'UPSTREAM_COLLECTION_INDEX',
    function: 'Index of Copernicus Marine Service products for ocean layers.',
    formats: 'JSON + TSV (copernicus_marine)', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'World Globe',
    licence: 'Copernicus Marine licence with attribution; per-product terms apply.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: `${OG}/copernicus_marine.tsv` }),
  srow({ n: 13, name: 'Microsoft Planetary Computer STAC API', kind: 'STAC_API_ROOT',
    function: 'STAC API root for searching satellite, terrain and environmental collections by place and time.',
    formats: 'STAC API JSON', access: 'KEYLESS', freshness: 'HISTORICAL',
    lane: 'World Globe', licence: 'Per-collection licence; assets via SAS signing.',
    guardian: STAC_G, status: 'NOT_CONNECTED',
    sourceUrl: 'https://planetarycomputer.microsoft.com/api/stac/v1' }),
  srow({ n: 14, name: 'NASA CMR STAC API', kind: 'STAC_API_ROOT',
    function: 'STAC API root over NASA Earthdata collections and granules.',
    formats: 'STAC API JSON', access: 'KEYLESS', freshness: 'HISTORICAL',
    lane: 'World Globe',
    licence: 'NASA-led data CC0 unless restricted; download needs free Earthdata Login.',
    guardian: STAC_G, status: 'NOT_CONNECTED',
    sourceUrl: 'https://cmr.earthdata.nasa.gov/stac' }),
  srow({ n: 15, name: 'Element 84 Earth Search STAC API', kind: 'STAC_API_ROOT',
    function: 'STAC API root for Sentinel, Landsat and other public Earth-observation collections on AWS.',
    formats: 'STAC API JSON', access: 'KEYLESS', freshness: 'DELAYED',
    lane: 'World Globe', licence: 'Per-collection licence (Copernicus/USGS terms).',
    guardian: STAC_G, status: 'NOT_CONNECTED',
    sourceUrl: 'https://earth-search.aws.element84.com/v1' }),
  srow({ n: 16, name: 'Copernicus Data Space STAC API', kind: 'STAC_API_ROOT',
    function: 'STAC API root for Sentinel and Copernicus Data Space products.',
    formats: 'STAC API JSON', access: 'FREE_SIGNUP', freshness: 'DELAYED',
    lane: 'World Globe', licence: 'Copernicus free/open licence with attribution.',
    guardian: STAC_G, status: 'NOT_CONNECTED',
    sourceUrl: 'https://stac.dataspace.copernicus.eu/v1/' }),
  srow({ n: 17, name: 'USGS Landsat STAC API', kind: 'STAC_API_ROOT',
    function: 'STAC API root for USGS Landsat scene discovery.',
    formats: 'STAC API JSON', access: 'KEYLESS', freshness: 'HISTORICAL',
    lane: 'World Globe', licence: 'Public domain USGS data; acknowledgment requested.',
    guardian: STAC_G, status: 'NOT_CONNECTED',
    sourceUrl: 'https://landsatlook.usgs.gov/stac-server' }),
  srow({ n: 18, name: 'Overture Maps STAC catalog', kind: 'STAC_API_ROOT',
    function: 'STAC catalog root indexing Overture GeoParquet themes and releases.',
    formats: 'STAC catalog JSON + GeoParquet', access: 'FREE_DOWNLOAD',
    freshness: 'DELAYED', lane: 'Free-Roam/Drone',
    licence: 'Per-theme ODbL / CDLA-Permissive; attribution per theme.',
    guardian: STAC_G, status: 'NOT_CONNECTED',
    sourceUrl: 'https://docs.overturemaps.org/getting-data/cloud-sources/' }),
  srow({ n: 19, name: 'STAC Index root', kind: 'STAC_API_ROOT',
    function: 'Root index for discovering public STAC APIs and catalogs worldwide.',
    formats: 'Web + JSON index', access: 'KEYLESS', freshness: 'DELAYED',
    lane: 'Universal Connectors', licence: 'Listing grants no data licence.',
    guardian: STAC_G, status: 'NOT_CONNECTED', sourceUrl: 'https://stacindex.org' }),
  srow({ n: 20, name: 'Digital Earth Africa STAC', kind: 'STAC_API_ROOT',
    function: 'STAC root for Digital Earth Africa Earth-observation collections.',
    formats: 'STAC API JSON', access: 'KEYLESS', freshness: 'HISTORICAL',
    lane: 'World Globe', licence: 'Per-collection licence; free public S3 access reported Dec 26, collections endpoint error reported — re-verify before relying.',
    guardian: STAC_G,
    status: 'NOT_CONNECTED', sourceUrl: 'https://explorer.digitalearth.africa/stac/' }),
  srow({ n: 21, name: 'Brazil Data Cube STAC (INPE)', kind: 'STAC_API_ROOT',
    function: 'STAC root for INPE Brazil Data Cube satellite image collections.',
    formats: 'STAC API JSON', access: 'KEYLESS', freshness: 'HISTORICAL',
    lane: 'World Globe', licence: 'Per-collection licence; some collections proprietary — verify per collection.',
    guardian: STAC_G,
    status: 'NOT_CONNECTED', sourceUrl: 'https://data.inpe.br/bdc/stac/v1/' }),
  srow({ n: 22, name: 'EUMETSAT Data Store STAC', kind: 'STAC_API_ROOT',
    function: 'EUMETSAT meteorological satellite products; no public native STAC root verified Dec 26, collections also via NASA CMR.',
    formats: 'STAC API JSON', access: 'UNVERIFIED', freshness: 'DELAYED',
    lane: 'World Globe', licence: 'Per-product EUMETSAT licence tiers; some restricted.',
    guardian: `${STAC_G} Licence tier UNVERIFIED in this lane.`,
    status: 'NOT_CONNECTED', sourceUrl: 'https://cmr.earthdata.nasa.gov/stac/EUMETSAT/collections' }),
];

/* ---- Guardian validation + capability router ---- */
export type GuardianDecision =
  | 'ALLOW_DISCOVERY' | 'NEEDS_FREE_SIGNUP' | 'NEEDS_LICENCE_CHECK'
  | 'PAID_NEEDS_DANIEL_YES' | 'BLOCKED_RESTRICTED' | 'UNVERIFIED_CHECK_FIRST';

export function guardianValidate(e: { access: AccessClass; licence: string }):
  GuardianDecision {
  if (e.access === 'PAID') return 'PAID_NEEDS_DANIEL_YES';
  if (e.access === 'RESTRICTED') return 'BLOCKED_RESTRICTED';
  if (e.access === 'UNVERIFIED') return 'UNVERIFIED_CHECK_FIRST';
  if (e.access === 'FREE_SIGNUP') return 'NEEDS_FREE_SIGNUP';
  if (/per-|share-alike|non-commercial|ambiguous/i.test(e.licence))
    return 'NEEDS_LICENCE_CHECK';
  return 'ALLOW_DISCOVERY';
}

/** Ordered catalogs for a lane: complements first (they add
 * different data), then fallbacks in registry order. A
 * route is a discovery plan, never a live connection. */
export function routeDiscovery(lane: DiscoveryLane): DiscoveryCatalog[] {
  const inLane = DISCOVERY_CATALOGS.filter((e) => e.lane === lane);
  return [...inLane.filter((e) => e.relation === 'COMPLEMENT'),
    ...inLane.filter((e) => e.relation === 'FALLBACK')];
}

export function discoveryStacCounts() {
  const byAccess: Record<AccessClass, number> = {
    KEYLESS: 0, FREE_SIGNUP: 0, FREE_DOWNLOAD: 0, SELF_HOSTED: 0,
    RESTRICTED: 0, PAID: 0, UNVERIFIED: 0,
  };
  const byFreshness: Record<FreshnessClass, number> = {
    LIVE: 0, DELAYED: 0, HISTORICAL: 0, STATIC: 0, STALE: 0,
    NOT_CONNECTED: 0,
  };
  let notConnected = 0, wiredUntested = 0, recordedLive = 0;
  for (const e of [...DISCOVERY_CATALOGS, ...STAC_22]) {
    byAccess[e.access] += 1;
    byFreshness[e.freshness] += 1;
    if (e.status === 'NOT_CONNECTED') notConnected += 1;
    if (e.status === 'WIRED_KEYLESS_UNTESTED') wiredUntested += 1;
    if (e.status === 'RECORDED_LIVE_DATED') recordedLive += 1;
  }
  return {
    catalogs: DISCOVERY_CATALOGS.length,
    stac: STAC_22.length,
    stacCollections: STAC_22.filter(
      (e) => e.kind === 'UPSTREAM_COLLECTION_INDEX').length,
    stacRoots: STAC_22.filter((e) => e.kind === 'STAC_API_ROOT').length,
    total: DISCOVERY_CATALOGS.length + STAC_22.length,
    byAccess, byFreshness, notConnected, wiredUntested, recordedLive,
  };
}

export function discoveryStacProblems(): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const e of DISCOVERY_CATALOGS) {
    if (ids.has(e.id)) out.push(`duplicate catalog: ${e.id}`);
    ids.add(e.id);
    if (!e.name || !e.method || !e.licence || !e.guardian || !e.sourceUrl)
      out.push(`missing field: ${e.name}`);
    if ((e.discovers.match(/\./g) ?? []).length < 1)
      out.push(`discovers not a sentence: ${e.name}`);
    if (/deepseek/i.test(e.name)) out.push('excluded provider present');
    if (e.execution !== 'DISABLED') out.push(`execution: ${e.name}`);
    if (e.status === 'RECORDED_LIVE_DATED' && e.freshness !== 'LIVE')
      out.push(`recorded live but not LIVE freshness: ${e.name}`);
  }
  if (STAC_22.length !== 22) out.push(`STAC entries ${STAC_22.length} != 22`);
  STAC_22.forEach((e, i) => {
    if (e.n !== i + 1) out.push(`STAC numbering broken at ${e.name}`);
    if (e.status !== 'NOT_CONNECTED')
      out.push(`STAC entry claimed connected without probe: ${e.name}`);
    if (e.execution !== 'DISABLED') out.push(`execution: ${e.name}`);
    if (!e.sourceUrl.startsWith('https://'))
      out.push(`STAC source not https: ${e.name}`);
  });
  const c = discoveryStacCounts();
  if (c.stacCollections !== 12 || c.stacRoots !== 10)
    out.push(`STAC split ${c.stacCollections}+${c.stacRoots} != 12+10`);
  if (Object.values(c.byAccess).reduce((a, b) => a + b, 0) !== c.total)
    out.push('access counts do not sum to total');
  if (c.notConnected + c.wiredUntested + c.recordedLive !== c.total)
    out.push('status counts do not sum to total');
  return out;
}

export function discoveryStacCanExecute(): false { return false; }
