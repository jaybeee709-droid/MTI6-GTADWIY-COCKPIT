/* MTI6 provider sweep2 2026-12-31 (Daniel: keep adding, keep
 * sweeping). 123 NEW providers deeper angles batch1 missed:
 * gov open data, transit agencies, weather stations, space,
 * health/public, education, jobs/gig, real estate, agriculture,
 * energy, maritime/aviation, sports, games, AI tools, dev infra,
 * federation. Every name grep ZERO hits in src at 66ea6d5 incl
 * sweep1/fallback/profiles. API-Football excluded duplicate family
 * of API-Sports already in src. Honest CATALOG/NOT_CONNECTED,
 * exact cost, rate sourced-or-UNKNOWN, fallback NO_DATA,
 * execution DISABLED, no signup/key/probe claimed. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { CONNECTOR_PROFILES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
export const PROVIDER_SWEEP2_20261231_EXECUTION = 'DISABLED' as const;
export function providerSweep2CanExecute(): false { return false; }
export const PROVIDER_SWEEP2_SECTIONS = ["Government open data", "Transit agencies worldwide", "Cameras/weather stations", "Space/earth observation", "Health/public data", "Education", "Jobs/gig", "Real estate", "Agriculture/food", "Energy/grid", "Maritime/aviation", "Sports", "Games", "AI models/tools", "Dev infra", "Messaging/social federation"] as const;
export type ProviderSweep2Section = typeof PROVIDER_SWEEP2_SECTIONS[number];
export type ProviderSweep2CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'SELF_HOSTABLE'|'UNKNOWN';
export interface ProviderSweep2Row { id:string; name:string; section:ProviderSweep2Section; hookupMethod:string; authClass:AuthClass; costClass:ProviderSweep2CostClass; rateLimit:string; sourceUrl:string; note:string; state:'CATALOG'|'NOT_CONNECTED'; fallbacks:string[]; canExecute:false; }
const ROWS: Array<[string,ProviderSweep2Section,string,AuthClass,ProviderSweep2CostClass,string,string,string]> = [
 [
  "datos.gob.es",
  "Government open data",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://datos.gob.es/en/accessible-apidata",
  "Spain national catalogue Linked Data API; pageSize max 50; licence per dataset"
 ],
 [
  "data.gov.au",
  "Government open data",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://data.gov.au/data/api/1/util/snippet/api_info.html?resource_id=a371918f-b531-4a54-85ee-820f8252ca55",
  "Australia CKAN under /data/api/3/action/; token only write ops; licence per package"
 ],
 [
  "data.gov.ie",
  "Government open data",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://data.gov.ie/how-to-guides/developer-resources",
  "Ireland CKAN catalogue; CC-BY minimum; check per-dataset licence"
 ],
 [
  "IBGE",
  "Government open data",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://servicodados.ibge.gov.br/api/docs/",
  "Brazil statistics/geography; aggregates capped 100000 values/request; docs Portuguese"
 ],
 [
  "StatFin",
  "Government open data",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "30 queries/10 seconds",
  "https://pxdata.stat.fi/api1.html",
  "Finland PxWeb CC BY 4.0; ~100000-cell cap; verify limits via config"
 ],
 [
  "CBS StatLine",
  "Government open data",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.cbs.nl/en-gb/our-services/open-data/statline-as-open-data/quick-start-guide",
  "Netherlands OData statistics CC BY; v3/v4 shapes differ pick one"
 ],
 [
  "Destatis GENESIS-Online",
  "Government open data",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://www.destatis.de/EN/Service/OpenData/api-webservice.html",
  "German federal statistics; API needs account token POST headers"
 ],
 [
  "Rejseplanen",
  "Transit agencies worldwide",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "50000 calls/month free non-commercial",
  "https://labs.rejseplanen.dk",
  "Denmark HAFAS journey planner; accessId by application; commercial paid"
 ],
 [
  "Trafiklab",
  "Transit agencies worldwide",
  "C:gtfs-realtime",
  "B",
  "FREE_WITH_ATTRIBUTION",
  "Bronze realtime 25/min, 100000/month",
  "https://www.trafiklab.se/api/our-apis/trafiklab-realtime-apis/",
  "Sweden realtime GTFS NeTEx CC-BY; separate key per API"
 ],
 [
  "Transperth",
  "Transit agencies worldwide",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.transperth.wa.gov.au/About/Spatial-Data-Access",
  "Perth static GTFS only no realtime; custom licence attribution; do not scrape"
 ],
 [
  "Public Transport Victoria",
  "Transit agencies worldwide",
  "C:gtfs-realtime",
  "B",
  "FREE_KEY_REQUIRED",
  "24 calls/60 seconds per mode feed",
  "https://opendata.transport.vic.gov.au/dataset/gtfs-realtime",
  "Melbourne GTFS-R protobuf KeyID header"
 ],
 [
  "Transport for Ireland",
  "Transit agencies worldwide",
  "C:gtfs-realtime",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://developer.nationaltransport.ie/",
  "Ireland NTA GTFS-R; x-api-key header"
 ],
 [
  "Olho Vivo",
  "Transit agencies worldwide",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://api.olhovivo.sptrans.com.br/v2.1",
  "Sao Paulo SPTrans realtime buses; token then cookie session HTTPS only"
 ],
 [
  "ODPT",
  "Transit agencies worldwide",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://developer.odpt.org/",
  "Tokyo rail+bus JSON-LD; registration manually approved; consumerKey query"
 ],
 [
  "BKK FUTAR",
  "Transit agencies worldwide",
  "C:gtfs-realtime",
  "B",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://opendata.bkk.hu/data-sources",
  "Budapest realtime GTFS-R CC BY 4.0; refresh no faster than 5s"
 ],
 [
  "AEMET OpenData",
  "Cameras/weather stations",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "50 requests/minute",
  "https://www.aemet.es/en/datos_abiertos/AEMET_OpenData",
  "Spain stations forecasts warnings; two-call temporary data URL"
 ],
 [
  "KNMI Data Platform",
  "Cameras/weather stations",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "Registered 200/sec + 1000/hour; anonymous shared 50/min + 3000/hour",
  "https://developer.dataplatform.knmi.nl/open-data-api",
  "Netherlands station radar forecast; anonymous key shared rotates"
 ],
 [
  "GeoSphere Austria",
  "Cameras/weather stations",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "5/second, 240/hour",
  "https://dataset.api.hub.geosphere.at/v1/docs/",
  "Austria station grid forecast CC BY 4.0; 1M value cap"
 ],
 [
  "Met Office Weather DataHub",
  "Cameras/weather stations",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "Site-specific free plan 360 calls/day",
  "https://datahub.metoffice.gov.uk/pricing/site-specific",
  "UK point forecasts; quotas per product paid above"
 ],
 [
  "Hong Kong Observatory",
  "Cameras/weather stations",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://data.gov.hk/en-data/dataset/hk-hko-rss-local-weather-forecast",
  "HK weather rainfall warnings; invalid dataType may return 200 error text"
 ],
 [
  "IMGW-PIB",
  "Cameras/weather stations",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://danepubliczne.imgw.pl/api/data/synop",
  "Poland synoptic hydro latest only; non-commercial attribution"
 ],
 [
  "openSenseMap",
  "Cameras/weather stations",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://docs.opensensemap.org/",
  "Citizen senseBox stations quality varies; always bbox filter"
 ],
 [
  "DriveTexas",
  "Cameras/weather stations",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://api.drivetexas.org/",
  "Texas road conditions WZDx; key by justified application; NO live camera feeds trap"
 ],
 [
  "Bhuvan",
  "Space/earth observation",
  "C:wms-wmts",
  "A",
  "UNKNOWN",
  "UNKNOWN",
  "https://bhuvan-app1.nrsc.gov.in/api/",
  "ISRO thematic OGC layers; not satellite archive; downloads separate tiers"
 ],
 [
  "ESA Gaia Archive",
  "Space/earth observation",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.cosmos.esa.int/web/gaia-users/archive/programmatic-access",
  "Gaia TAP ADQL anonymous 30s 3M rows; no CORS server-side"
 ],
 [
  "HEASARC",
  "Space/earth observation",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://heasarc.gsfc.nasa.gov/docs/archive/apis.html",
  "NASA high-energy astrophysics catalogs VO TAP cone SIA"
 ],
 [
  "SIMBAD",
  "Space/earth observation",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://cds.unistra.fr",
  "CDS astronomical objects TAP ADQL acknowledgement requested"
 ],
 [
  "VizieR",
  "Space/earth observation",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://cds.unistra.fr/help/documentation/vizier-more/adql-vizier",
  "CDS catalogues TAPVizieR max two tables per query"
 ],
 [
  "NASA Exoplanet Archive",
  "Space/earth observation",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://exoplanetarchive.ipac.caltech.edu/docs/TAP/usingTAP.html",
  "Exoplanets TAP; filter default_flag=1; legacy API retiring"
 ],
 [
  "JPL Horizons",
  "Space/earth observation",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "One request at a time per usage policy",
  "https://ssd-api.jpl.nasa.gov/doc/horizons.html",
  "Ephemerides text table in JSON; server-side only"
 ],
 [
  "UKHSA Data Dashboard",
  "Health/public data",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://ukhsa-dashboard.data.gov.uk/",
  "UK health security dashboard API OGL v3; public aggregates only not medical advice"
 ],
 [
  "Food Hygiene Rating",
  "Health/public data",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://ratings.food.gov.uk/",
  "UK FSA food hygiene ratings JSON XML no key"
 ],
 [
  "NHS Scotland Open Data",
  "Health/public data",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.opendata.nhs.scot/",
  "Hospital activity waiting prescribing CKAN no key aggregates"
 ],
 [
  "ISRCTN Registry",
  "Health/public data",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.isrctn.com/",
  "Clinical trials registry WHO ICTRP format export"
 ],
 [
  "HealthCare.gov",
  "Health/public data",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.healthcare.gov/",
  "US insurance glossary articles structured JSON no key"
 ],
 [
  "OMOPHub",
  "Health/public data",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "Free plan 3000 calls/month no card",
  "https://omophub.com/",
  "OMOP vocabulary API; blocked at limit never charged per listing"
 ],
 [
  "CMS Provider Data Catalog",
  "Health/public data",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://data.cms.gov/provider-data/",
  "US provider quality datasets public aggregates"
 ],
 [
  "OER Commons",
  "Education",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://www.oercommons.org/",
  "Open educational resources metadata token search by subject grade licence"
 ],
 [
  "Hipolabs",
  "Education",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://github.com/Hipo/university-domains-list",
  "University domains names list API open dataset"
 ],
 [
  "DegreeAtlas",
  "Education",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "Free beta 1000/day 30000/month per key",
  "https://degreeatlas.org/developers/",
  "22000 institution identities; key issued by person after request; eligibility held 503"
 ],
 [
  "Univs",
  "Education",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "120/minute 2000/hour",
  "https://univs.com/api-terms/",
  "Universities programmes agencies catalogue REST+MCP no key today; may introduce keys"
 ],
 [
  "University2u",
  "Education",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "60/minute 2000/day free v1",
  "https://university2u.com/api/",
  "Lessons subjects languages JSON; do not republish bulk; paid may follow"
 ],
 [
  "Education Data Portal",
  "Education",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://educationdata.urban.org/",
  "Urban Institute joined US CCD CRDC IPEDS Scorecard school district college API"
 ],
 [
  "Get Information about Schools",
  "Education",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://get-information-schools.service.gov.uk/",
  "England schools colleges register downloads; API shape check per dataset"
 ],
 [
  "Headcount Labs",
  "Jobs/gig",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "100000 records/month free then paid",
  "https://headcountlabs.com/guides/free-job-postings-api/",
  "Employer career site postings; public use name source; keyless MCP endpoint"
 ],
 [
  "Camide",
  "Jobs/gig",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "1000 jobs/month 30 requests/minute no card",
  "https://camide.ai/blog/free-job-apis",
  "LinkedIn Indeed SEEK included per provider; counts checks free"
 ],
 [
  "TheirStack",
  "Jobs/gig",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "350 credits/month 1 credit per job",
  "https://theirstack.com/",
  "Job postings credits allowance; check commercial terms"
 ],
 [
  "Hirebase",
  "Jobs/gig",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "1000 jobs and 100 companies once",
  "https://hirebase.org/",
  "One-time free allowance trap not recurring; daily refresh free"
 ],
 [
  "Ashby",
  "Jobs/gig",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.ashbyhq.com/",
  "Public job board API per company board; employer postings only"
 ],
 [
  "Workable",
  "Jobs/gig",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.workable.com/",
  "Public jobs widget/API per company account; terms per board"
 ],
 [
  "SmartRecruiters",
  "Jobs/gig",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.smartrecruiters.com/",
  "Public postings API per company; no bulk redistribution assumed"
 ],
 [
  "RentCast",
  "Real estate",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "50 calls/month free",
  "https://www.rentcast.io/",
  "US property records value rent AVM listings; paid from 74/mo"
 ],
 [
  "Redfin Data Center",
  "Real estate",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.redfin.com/news/data-center",
  "Free bulk market downloads TSV; aggregate stats not listings API"
 ],
 [
  "HouseData",
  "Real estate",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "1000 lookups/month no card",
  "https://housedata.com/",
  "US property lookups free tier resets monthly per Dec29 check"
 ],
 [
  "Parceled",
  "Real estate",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "100 calls/month no bulk search",
  "https://parceled.com/",
  "County parcels taxes permits passwordless email"
 ],
 [
  "RateDeed",
  "Real estate",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.ratedeed.com/developers/city-data",
  "724 US city home facts Census NOAA BLS CC BY 4.0 attribution link"
 ],
 [
  "Walk Score",
  "Real estate",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "5000 requests/day free",
  "https://www.walkscore.com/professional/api.php",
  "Walk Transit Bike scores by lat lng free key limited"
 ],
 [
  "Eviction Lab",
  "Real estate",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://evictionlab.org/",
  "Eviction filing rates geography bulk download"
 ],
 [
  "FHFA HPI",
  "Real estate",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.fhfa.gov/data/hpi",
  "House Price Index MSA state ZIP bulk CSV Excel no API"
 ],
 [
  "National Zoning Atlas",
  "Real estate",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.zoningatlas.org/",
  "Statewide zoning maps GeoJSON growing coverage"
 ],
 [
  "PropertyAPIHub",
  "Real estate",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "100 never-expiring credits + 14-day monitor",
  "https://propertyapihub.com/blog/free-real-estate-apis/",
  "Normalized US portals; credits trap check billing tab signup day"
 ],
 [
  "RealtyAPI",
  "Real estate",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "250 requests/month free",
  "https://realtyapi.io/",
  "Scraped sources unnormalized per Dec29 check; verify terms"
 ],
 [
  "ZillAPI",
  "Real estate",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "100 credits ~90-day expiry",
  "https://zillapi.com/",
  "Zillow only credits expire trap"
 ],
 [
  "FAOSTAT",
  "Agriculture/food",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://www.fao.org/faostat/",
  "UN food agri stats CC-BY; bulk keyless API account"
 ],
 [
  "Trefle",
  "Agriculture/food",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "60 req/min",
  "https://docs.trefle.io/docs/guides/getting-started/",
  "450k plants CC-BY token required"
 ],
 [
  "Perenual",
  "Agriculture/food",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "100 req/day free",
  "https://www.perenual.com/subscription-api-pricing",
  "Plant care free species 1-3000 personal licence trap"
 ],
 [
  "Agromonitoring",
  "Agriculture/food",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://agromonitoring.com/api/get",
  "Satellite NDVI soil weather field polygon history paid"
 ],
 [
  "Spoonacular",
  "Agriculture/food",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "50 points/day 1 req/s free",
  "https://spoonacular.com/food-api/pricing",
  "Recipes points not requests backlink cache 1h 402 spent"
 ],
 [
  "TheMealDB",
  "Agriculture/food",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.themealdb.com/api.php",
  "Shared test key; production app-store needs paid supporter"
 ],
 [
  "CropScape",
  "Agriculture/food",
  "C:wms-wmts",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://nassgeodata.gmu.edu/CropScape/",
  "USDA Cropland Data Layer public domain annual US only"
 ],
 [
  "farmOS",
  "Agriculture/food",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/farmOS/farmOS",
  "GPL farm records JSON API self-host only"
 ],
 [
  "Energy-Charts",
  "Energy/grid",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "2 req/min/IP/endpoint burst 4 signal 20/min",
  "https://api.energy-charts.info",
  "Fraunhofer EU generation prices CC-BY CORS restricted cache"
 ],
 [
  "Elexon",
  "Energy/grid",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "5000 req/min/user",
  "https://bmrs.elexon.co.uk/api-documentation/guidance",
  "GB BMRS balancing generation demand licence attribution"
 ],
 [
  "Fingrid",
  "Energy/grid",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "10000 req/24h and 1 req/2s per key",
  "https://data.fingrid.fi/en/instructions",
  "Finland TSO CC-BY x-api-key breaches can close account"
 ],
 [
  "PVGIS",
  "Energy/grid",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "30 calls/s/IP",
  "https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/api-non-interactive-service_en",
  "EU solar PV yield server-side only overload 529"
 ],
 [
  "SMARD",
  "Energy/grid",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.smard.de/en/datennutzung",
  "German market CC-BY chart JSON undocumented official downloads"
 ],
 [
  "Energinet",
  "Energy/grid",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN dataset-specific",
  "https://Energidataservice.dk/guides/api-guides",
  "Danish prices production CO2 CC-BY cache not app backend"
 ],
 [
  "Renewables.ninja",
  "Energy/grid",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "50 req/hour registered 5/day anonymous",
  "https://www.renewables.ninja/documentation/api",
  "Simulated wind PV CC-BY-NC modelled not measured"
 ],
 [
  "REData",
  "Energy/grid",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.ree.es/en/datos/apidata",
  "Spain balance demand generation non-commercial source date"
 ],
 [
  "OpenAIP",
  "Maritime/aviation",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://docs.openaip.net/",
  "Community airports airspaces CC-BY-NC not official AIP"
 ],
 [
  "Aviationstack",
  "Maritime/aviation",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "100 req/month free",
  "https://aviationstack.com/pricing",
  "Flights free personal non-commercial historical paid"
 ],
 [
  "SeaDataNet",
  "Maritime/aviation",
  "B:sql",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.seadatanet.org/Data-Access/Data-policy",
  "European marine in-situ registration basket download model"
 ],
 [
  "FishBase",
  "Maritime/aviation",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://fishbase.se",
  "30k fish species CC-BY-NC cite refs"
 ],
 [
  "SeaLifeBase",
  "Maritime/aviation",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://sealifebase.org/search.php",
  "Non-fish marine species CC-BY-NC experimental access"
 ],
 [
  "Stormglass",
  "Maritime/aviation",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "10 req/day free",
  "https://stormglass.io/pricing/",
  "Marine weather waves tides free evaluation non-commercial"
 ],
 [
  "AirportDB",
  "Maritime/aviation",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://airportdb.io",
  "60k airports runways frequencies token not for flight use"
 ],
 [
  "OpenCPN",
  "Maritime/aviation",
  "E:ais",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/opencpn/OpenCPN",
  "GPL chartplotter AIS GPS software charts feed not included"
 ],
 [
  "balldontlie",
  "Sports",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "5 req/min free",
  "https://nba.balldontlie.io/",
  "Multi-league basic free paid per league"
 ],
 [
  "football-data.org",
  "Sports",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "10 calls/min free",
  "https://www.football-data.org/pricing",
  "12 competitions free scores delayed live paid"
 ],
 [
  "Sleeper",
  "Sports",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "stay under 1000 calls/min",
  "https://docs.sleeper.com/",
  "Fantasy read-only non-commercial only"
 ],
 [
  "PandaScore",
  "Sports",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "1000 req/hour free",
  "https://www.pandascore.co/pricing",
  "Esports schedules free stats live paid betting restrictions"
 ],
 [
  "Sportmonks",
  "Sports",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "180 req/hour free",
  "https://www.sportmonks.com/football-api/free-plan/",
  "Free Danish Scottish plus rotating leagues no card"
 ],
 [
  "Squiggle",
  "Sports",
  "D:sse",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://api.squiggle.com.au/",
  "AFL fixtures REST SSE non-commercial identifying UA"
 ],
 [
  "IGDB",
  "Games",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "4 req/s max 8 open",
  "https://api-docs.igdb.com/",
  "Non-commercial only Twitch 2FA token 60-day POST Apicalypse"
 ],
 [
  "YGOPRODeck",
  "Games",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "20 req/s per IP",
  "https://ygoprodeck.com/api-guide/",
  "Yu-Gi-Oh cards cache re-host images hotlink blacklist"
 ],
 [
  "Speedrun.com",
  "Games",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "100 req/min per IP",
  "https://github.com/speedruncomorg/api",
  "Leaderboards anonymous rate signal HTTP 420 writes key"
 ],
 [
  "CheapShark",
  "Games",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "UNKNOWN 429 Retry-After",
  "https://apidocs.cheapshark.com/",
  "PC deals must use deal links bulk block UA required"
 ],
 [
  "FreeToGame",
  "Games",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "avoid over 10 req/s",
  "https://www.freetogame.com/api-doc",
  "Free-to-play catalogue hyperlink attribution CORS unreliable"
 ],
 [
  "Universalis",
  "Games",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "25 req/s 50 burst",
  "https://universalis.app/docs/index.html",
  "FFXIV market crowdsourced stale incomplete"
 ],
 [
  "Riot Games",
  "Games",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN per key method region",
  "https://developer.riotgames.com/docs/portal",
  "Dev key deactivates 24h production approval backlog"
 ],
 [
  "RetroAchievements",
  "Games",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN unpublished",
  "https://api-docs.retroachievements.org",
  "Account key query params never log cache static"
 ],
 [
  "Jina AI",
  "AI models/tools",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "Reader keyless 20/min key 500/min",
  "https://jina.ai/api-dashboard/pricing",
  "10M tokens one-time credit non-commercial not tier Elastic-owned"
 ],
 [
  "OCR.space",
  "AI models/tools",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "25000 req/mo 500/day per IP",
  "https://ocr.space/ocrapi",
  "Free 1MB 3 PDF pages watermark demo key shared"
 ],
 [
  "Microlink",
  "AI models/tools",
  "D:rest-https",
  "A",
  "FREEMIUM",
  "5 req/day free 2 concurrent",
  "https://microlink.io/pricing",
  "Screenshot PDF metadata quota cut 25 to 5 Dec2026 MIT self-host"
 ],
 [
  "Serper",
  "AI models/tools",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN free grant",
  "https://serper.dev/",
  "2500 queries once credits not tier paid expire 6mo"
 ],
 [
  "LangSmith",
  "AI models/tools",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "5000 traces/mo 1 seat",
  "https://langchain.com/pricing",
  "14-day retention card turns overage paid self-host Enterprise"
 ],
 [
  "Roboflow",
  "AI models/tools",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "10 credits/mo shared pool",
  "https://roboflow.com/pricing",
  "Credits no rollover projects public default self-host no credits"
 ],
 [
  "Promptfoo",
  "AI models/tools",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://www.promptfoo.dev/docs/intro",
  "MIT LLM eval telemetry default results server no auth"
 ],
 [
  "Turso",
  "Dev infra",
  "B:sql",
  "B",
  "FREEMIUM",
  "100 DB 5GB 500M rows read/mo",
  "https://turso.tech/pricing?frequency=monthly",
  "Rows scanned count exceed blocks all free archive inactive"
 ],
 [
  "Upstash",
  "Dev infra",
  "D:rest-https",
  "B",
  "FREEMIUM",
  "Redis 500K commands/mo QStash 1000/day",
  "https://upstash.com/pricing/redis",
  "Per product meters retries count payg ends free"
 ],
 [
  "Appwrite",
  "Dev infra",
  "D:rest-https",
  "B",
  "FREEMIUM",
  "2 projects 75K MAU 5GB bandwidth",
  "https://appwrite.io/pricing",
  "Free pause 1 week inactive limits freeze self-host own ops"
 ],
 [
  "Cloudinary",
  "Dev infra",
  "D:rest-https",
  "B",
  "FREEMIUM",
  "25 credits/mo shared pool",
  "https://cloudinary.com/pricing",
  "Credit transforms storage bandwidth storage eats pool"
 ],
 [
  "Pusher",
  "Dev infra",
  "D:websocket",
  "B",
  "FREEMIUM",
  "200000 messages/day 100 connections",
  "https://pusher.com/channels/pricing",
  "Fan-out counts per subscriber fixed ceilings"
 ],
 [
  "Doppler",
  "Dev infra",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "3 users 10 projects free",
  "https://doppler.com/pricing",
  "Secrets manager free no RBAC everyone sees everything"
 ],
 [
  "Trigger.dev",
  "Dev infra",
  "D:rest-https",
  "B",
  "FREEMIUM",
  "5 dollar credits/mo 20 concurrent",
  "https://trigger.dev/pricing",
  "Credit allowance tasks stop when used Apache self-host"
 ],
 [
  "Web3Forms",
  "Dev infra",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "250 submissions/mo",
  "https://web3forms.com/pricing",
  "Access key public identifier no uploads webhooks free lookalike trap"
 ],
 [
  "GoToSocial",
  "Messaging/social federation",
  "E:activitypub",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own server",
  "https://docs.gotosocial.org/",
  "AGPL ActivityPub beta backend only repo Codeberg"
 ],
 [
  "BookWyrm",
  "Messaging/social federation",
  "E:activitypub",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN own server",
  "https://github.com/bookwyrm-social/bookwyrm",
  "Reading tracker ACSL licence not OSI commercial restrict"
 ],
 [
  "Neynar",
  "Messaging/social federation",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "10M credits/mo 600 RPM most",
  "https://docs.neynar.com/reference/what-are-the-rate-limits-on-neynar-apis",
  "Farcaster credits per endpoint signer costly owns protocol"
 ],
 [
  "SimpleX",
  "Messaging/social federation",
  "F:tcp-raw",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN preset relays",
  "https://SimpleX.chat/docs/server.html",
  "No identifiers self-host SMP XFTP single server SPOF"
 ],
 [
  "ntfy",
  "Messaging/social federation",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "250/day per IP burst 60",
  "https://ntfy.sh/",
  "Push HTTP public topics guessable never sensitive"
 ],
 [
  "FediDB",
  "Messaging/social federation",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://fedidb.com/resources/api-docs",
  "Fediverse stats daily crawl opt-out floor CC BY datasets"
 ],
 [
  "Delta Chat",
  "Messaging/social federation",
  "E:smtp",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN relay rules",
  "https://delta.chat",
  "E2E chatmail relays no phone anyone run relay"
 ]
];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const PROVIDER_SWEEP2_20261231: ProviderSweep2Row[] = ROWS.map(([name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note])=>({id:slug(name),name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note,state:authClass==='B'||authClass==='C'?'NOT_CONNECTED':'CATALOG',fallbacks:['same-capability provider','NO_DATA'],canExecute:false}));
const COSTS=new Set(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','SELF_HOSTABLE','UNKNOWN']);
const norm=(s:string)=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function providerSweep2Problems(rows:ProviderSweep2Row[]=PROVIDER_SWEEP2_20261231):string[]{
 const out:string[]=[]; const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const known=new Set<string>([...KEYLESS_420.map(e=>norm(e.name)),...CONNECTOR_PROFILES.map(p=>norm(p.provider)),...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),...PROVIDER_SWEEP_20261231.map(p=>norm(p.name)),...FALLBACK_FEEDS_20261231.map(p=>norm(p.name))]);
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])if(k in raw)out.push(r.id+': forbidden '+k);
  if(ids.has(r.id))out.push('dup-id:'+r.id);ids.add(r.id);
  if(names.has(norm(r.name)))out.push('dup-name:'+r.name);names.add(norm(r.name));
  if(known.has(norm(r.name)))out.push('already-in-repo:'+r.name);
  if(!PROVIDER_SWEEP2_SECTIONS.includes(r.section))out.push('section:'+r.id);
  if(!hookups.has(r.hookupMethod))out.push('hookup-not-in-113:'+r.id+':'+r.hookupMethod);
  if(!'ABCF'.includes(r.authClass))out.push('auth:'+r.id);
  if(!COSTS.has(r.costClass))out.push('cost:'+r.id);
  if(!r.rateLimit||!r.note)out.push('empty:'+r.id);
  if(!r.sourceUrl.startsWith('https://'))out.push('source:'+r.id);
  const want=r.authClass==='B'||r.authClass==='C'?'NOT_CONNECTED':'CATALOG';
  if(r.state!==want)out.push('state:'+r.id);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.id);
  if(r.canExecute!==false)out.push('execute:'+r.id);}
 for(const s of PROVIDER_SWEEP2_SECTIONS)if(!rows.some(r=>r.section===s))out.push('section-empty:'+s);
 return out;}
export function providerSweep2Counts(rows:ProviderSweep2Row[]=PROVIDER_SWEEP2_20261231){
 const by=(k:(r:ProviderSweep2Row)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 return {total:rows.length,bySection:by(r=>r.section),byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),byState:by(r=>r.state),hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,rateLimitUnknown:rows.filter(r=>r.rateLimit==='UNKNOWN').length};}
