/* MTI6 provider sweep4 2026-12-31 (Daniel keep sweeping): angles not yet covered legal/patents/trademarks/insurance/demographics/elections/charities/weather-stations/air/water/forests/fisheries/mining/construction/logistics/emergency/museums/music-food/pets/plants/astronomy/chem-bio/linguistics/accessibility. 139 NEW providers, names grep ZERO hits in src at d49203b incl sweeps1-3. Honest CATALOG/NOT_CONNECTED, exact cost, rate sourced-or-UNKNOWN, fallback NO_DATA, execution DISABLED, no signup/key/probe claimed. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { CONNECTOR_PROFILES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
export const PROVIDER_SWEEP4_EXECUTION = 'DISABLED' as const;
export function providerSweep4CanExecute(): false { return false; }
export const PROVIDER_SWEEP4_SECTIONS = ["Legal/court", "Patents/IP", "Trademarks", "Insurance data", "Demographics", "Elections", "Charities", "Weather stations personal", "Air quality", "Water", "Forests", "Fisheries", "Mining", "Construction", "Logistics/freight", "Emergency/disaster", "Museums/libraries/archives", "Music/film/books", "Recipes/food", "Pets/animals", "Plants", "Astronomy", "Chemistry/biology", "Linguistics", "Accessibility"] as const;
export type ProviderSweep4Section = typeof PROVIDER_SWEEP4_SECTIONS[number];
export type ProviderSweep4CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'SELF_HOSTABLE'|'UNKNOWN';
export interface ProviderSweep4Row { id:string; name:string; section:ProviderSweep4Section; hookupMethod:string; authClass:AuthClass; costClass:ProviderSweep4CostClass; rateLimit:string; sourceUrl:string; note:string; state:'CATALOG'|'NOT_CONNECTED'; fallbacks:string[]; canExecute:false; }
const ROWS: Array<[string,ProviderSweep4Section,string,AuthClass,ProviderSweep4CostClass,string,string,string]> = [
 [
  "Caselaw Access Project",
  "Legal/court",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://case.law/docs/",
  "Live API retired; static bulk corpus CC0 attribution requested; historical cases only"
 ],
 [
  "Find Case Law",
  "Legal/court",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://caselaw.nationalarchives.gov.uk/what-you-can-do-freely",
  "UK judgments Open Justice Licence; TRAP bulk/AI computational use needs separate free licence application"
 ],
 [
  "EUR-Lex",
  "Legal/court",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN; search capped 10000 results/query",
  "https://eur-lex.europa.eu/content/help/data-reuse/reuse-contents-eurlex-details.html",
  "Cellar SPARQL+REST keyless; SOAP search needs free registration, no direct document download"
 ],
 [
  "legislation.gov.uk",
  "Legal/court",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://legislation.github.io/data-documentation/api/overview.html",
  "UK statute XML/Atom/SPARQL OGL attribution"
 ],
 [
  "Open States",
  "Legal/court",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN enforced",
  "https://docs.openstates.org/api-v3/",
  "US state bills/legislators X-API-KEY; scraper-sourced may lag official"
 ],
 [
  "PatentsView",
  "Patents/IP",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "45/min per key legacy",
  "https://search.patentsview.org/docs/",
  "TRAP folded into USPTO ODP 2026; ODP key needs account+MFA+ID.me, unused keys deleted"
 ],
 [
  "European Patent Office Open Patent Services",
  "Patents/IP",
  "D:oauth2",
  "C",
  "FREE_WITH_LIMITS",
  "4GB/week free",
  "https://www.epo.org/en/service-support/ordering/fair-use",
  "OPS OAuth2; above 4GB/week paid, no raw redistribution, Espacenet human-only"
 ],
 [
  "Google Patents",
  "Patents/IP",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "1TiB query/month free then billed",
  "https://docs.cloud.google.com/bigquery/public-data",
  "No REST API; BigQuery public datasets; unpartitioned scans bill, full text US-only"
 ],
 [
  "PATENTSCOPE",
  "Patents/IP",
  "D:rest-https",
  "G",
  "FREEMIUM",
  ">10 actions/min/IP excessive",
  "https://www.wipo.int/en/web/patentscope/data/terms_patentscope",
  "TRAP free UI forbids automation/scraping; PCT webservice paid CHF600-2000/yr"
 ],
 [
  "Lens.org",
  "Patents/IP",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN; trial 14 days",
  "https://support.lens.org/knowledge-base/lens-patent-and-scholar-api/",
  "TRAP free is approval-gated 14-day non-commercial trial; continued use paid"
 ],
 [
  "TSDR",
  "Trademarks",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "60/min/key",
  "https://www.uspto.gov/trademarks/apply/check-status-view-documents/trademark-bulk-data",
  "USPTO trademark status by serial number; lookup only no name search"
 ],
 [
  "EUIPO",
  "Trademarks",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "UNKNOWN quotas",
  "https://dev.euipo.europa.eu/product/28099",
  "EU trademark search OAuth2; production approval needs identity docs, EU marks only"
 ],
 [
  "Global Brand Database",
  "Trademarks",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  ">10 actions/min/IP excessive",
  "https://www.wipo.int/en/web/global-brand-database/terms_and_conditions",
  "TRAP no public API, automation forbidden, manual link-out only"
 ],
 [
  "IP Australia",
  "Trademarks",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "UNKNOWN",
  "https://www.ipaustralia.gov.au/tools-and-research/professional-resources/apis",
  "Patent/trademark/design OAuth2 no connection fee; filing actions carry statutory fees, read-only only"
 ],
 [
  "NAIC",
  "Insurance data",
  "D:rest-https",
  "G",
  "UNKNOWN",
  "UNKNOWN",
  "https://content.naic.org/industry/serff/data-hosting",
  "TRAP insurer data sold under licence, no free public API, manual/licensed only"
 ],
 [
  "NFIP Redacted Claims",
  "Insurance data",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.fema.gov/about/openfema/data-sets",
  "OpenFEMA claims/policies; bulk GB-scale, redacted locations, NFIP only, citation required"
 ],
 [
  "Marketplace Public Use Files",
  "Insurance data",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN static",
  "https://www.cms.gov/data-research/statistics-trends-reports/marketplace-products/2026-marketplace-open-enrollment-period-public-use-files",
  "CMS enrollment CSV annual snapshots, HealthCare.gov states, not live premiums"
 ],
 [
  "EIOPA",
  "Insurance data",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN static",
  "https://www.eiopa.europa.eu/tools-and-data/insurance-statistics_en",
  "Solvency II aggregates CSV; no firm-level, provisional quarters revised"
 ],
 [
  "American Community Survey",
  "Demographics",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN; max 50 variables/query",
  "https://api.census.gov/data/2020/acs/acs5.html",
  "Census ACS API key now mandatory; estimates carry margins of error never counts"
 ],
 [
  "Census Reporter",
  "Demographics",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://github.com/censusreporter/censusreporter",
  "Keyless ACS API + self-hostable; small nonprofit, release lag, cite Census"
 ],
 [
  "IPUMS NHGIS",
  "Demographics",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "100/min",
  "https://developer.ipums.org/docs/v2/get-started/",
  "Historical census extracts; per-collection approval required, extracts expire"
 ],
 [
  "Statistics Canada",
  "Demographics",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "25/s/IP",
  "https://www150.statcan.gc.ca/n1/en/catalogue/89230001",
  "Web Data Service REST; not bulk, tables lock 409 during updates"
 ],
 [
  "Office for National Statistics",
  "Demographics",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "120/10s; 200/min",
  "https://developer.ons.gov.uk/bots/",
  "UK beta dataset API OGL; identify bot UA, ignoring 429 can block 1h"
 ],
 [
  "UN Population Division",
  "Demographics",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://population.un.org/dataportal/about/dataapi",
  "Data Portal token required; bulk CSV keyless more robust; projections are scenarios"
 ],
 [
  "OpenFEC",
  "Elections",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "1000/hour registered",
  "https://api.open.fec.gov",
  "Campaign finance REST; DEMO_KEY shared exhausts fast; contributor data no sale/solicitation"
 ],
 [
  "MIT Election Data and Science Lab",
  "Elections",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN bulk",
  "https://github.com/MEDSL/",
  "Returns via Dataverse/GitHub CC0 citation; some files guestbook form; not certified canvass"
 ],
 [
  "Election Assistance Commission",
  "Elections",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN static",
  "https://www.eac.gov/research-and-data/studies-and-reports",
  "EAVS biennial datasets; take highest version+errata, coded schema needs codebook"
 ],
 [
  "Google Civic Information API",
  "Elections",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "25000/day default",
  "https://developers.google.com/civic-information/docs/using_api",
  "Polling/ballot by address; representatives retired 2025, cache limits, data expires after election"
 ],
 [
  "OpenSecrets",
  "Elections",
  "D:rest-https",
  "G",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN bulk",
  "https://www.opensecrets.org/open-data/bulk-data",
  "TRAP API discontinued 2025; bulk CSV educational/non-commercial approved account"
 ],
 [
  "Ballotpedia",
  "Elections",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://ballotpedia.org/Ballotpedia:Buy_Political_Data",
  "TRAP paid subscriptions from $500; free website does not license bulk extraction"
 ],
 [
  "ProPublica Nonprofit Explorer",
  "Charities",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://projects.propublica.org/nonprofits/api",
  "IRS exempt orgs + 990 by EIN; cite, no resale, server-side only no CORS"
 ],
 [
  "Tax Exempt Organization Search",
  "Charities",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN monthly static",
  "https://www.irs.gov/charities-non-profits/tax-exempt-organization-search-bulk-data-downloads",
  "IRS EO master file CSV; filing-address geography; exclude 990-N personal emails"
 ],
 [
  "Charity Navigator",
  "Charities",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "1000/min/key",
  "https://developer.charitynavigator.org/plans",
  "GraphQL ratings; TRAP paid from $25/mo, trial card auto-converts, AI training restricted"
 ],
 [
  "Charity Commission",
  "Charities",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://api-portal.charitycommission.gov.uk/content/API_GET_functions_v1.pdf",
  "England/Wales register API beta + daily extract OGL; per-charity API, extract for bulk"
 ],
 [
  "Every.org",
  "Charities",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://docs.every.org/docs/endpoints/nonprofits",
  "Nonprofit search API; free non-commercial, for-profit enterprise; no programmatic donations"
 ],
 [
  "Candid GuideStar",
  "Charities",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://candid.org/data/explore-apis/",
  "TRAP APIs expensive subscriptions; only Demographics/Taxonomy no-fee; prefer IRS/ProPublica"
 ],
 [
  "WeatherLink",
  "Weather stations personal",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "1000/hour; 10/s",
  "https://weatherlink.github.io/v2-api/rate-limits",
  "Davis own stations; history/refresh gated Pro plan"
 ],
 [
  "Ecowitt",
  "Weather stations personal",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://doc.ecowitt.net/getting-started/getting-started",
  "Own devices keys+MAC; switch-control writes refused read-only"
 ],
 [
  "Ambient Weather Network",
  "Weather stations personal",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "1/s apiKey; 3/s applicationKey",
  "https://github.com/ambient-weather/api-docs",
  "Own devices free; full network paid Data Suite per-call"
 ],
 [
  "WeatherFlow Tempest",
  "Weather stations personal",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN personal volume",
  "https://weatherflow.github.io/Tempest/api/remote-developer-policy.html",
  "Own stations personal/non-commercial; network/commercial subscription"
 ],
 [
  "PurpleAir",
  "Air quality",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "per-endpoint delays 100-1000ms",
  "https://api.purpleair.com/",
  "Points-metered 1M free starting, then purchase; no AQI, PM correction needed"
 ],
 [
  "AirGradient",
  "Air quality",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://www.airgradient.com/documentation/kb/where-do-i-access-the-api-documentation-api-token-and-local-api",
  "Token private, public map keyless, LAN local; currently-free can change"
 ],
 [
  "IQAir AirVisual",
  "Air quality",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "Community 5/min 500/day 10000/month",
  "https://www.iqair.com/ca/air-quality-monitors/api",
  "City AQI free; station/pollutant/history paid sales"
 ],
 [
  "Ambee",
  "Air quality",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN conflicting",
  "https://docs.ambeedata.com/apis/overview",
  "TRAP free is 15-day evaluation then paid/custom, no recurring free tier confirmed"
 ],
 [
  "HydroShare",
  "Water",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://help.hydroshare.org/introduction-to-hydroshare/getting-started/use-the-api/",
  "Public resources keyless; private/write OAuth; old endpoints deprecated"
 ],
 [
  "Water Quality Portal",
  "Water",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN split queries",
  "https://www.waterqualitydata.us/webservices_documentation",
  "USGS/EPA anonymous; partition huge sets; WQX version traps"
 ],
 [
  "GRDC",
  "Water",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://grdc.bafg.de/data/data_portal_guide/",
  "Discharge manual form+declaration email link; non-commercial no redistribution"
 ],
 [
  "StreamStats",
  "Water",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.usgs.gov/streamstats/web-services",
  "USGS watershed services US only; heavy compute cache results"
 ],
 [
  "ForestPlots.net",
  "Forests",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://forestplots.net/en/join-forestplots/working-with-data",
  "Limited open subset CC BY-NC-SA; most data PI approval ~8 weeks"
 ],
 [
  "i-Tree",
  "Forests",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://research.fs.usda.gov/products/dataandtools/i-tree",
  "Free USDA tools; TRAP API per-tree fee paid do not queue; funding continuity uncertain"
 ],
 [
  "Open Foris",
  "Forests",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://www.openforis.org/openforis_portfolio/",
  "FAO open-source monitoring suite; tooling not data API, imagery terms apply"
 ],
 [
  "SEPAL",
  "Forests",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN quota approval",
  "https://docs.sepal.io/en/latest/setup/register.html",
  "FAO cloud platform account+quota evaluated; NICFI free imagery ended 2025"
 ],
 [
  "Sea Around Us",
  "Fisheries",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.seaaroundus.org/tools-guide/",
  "Reconstructed catch CC BY-NC-SA; estimates not official, some endpoints error"
 ],
 [
  "FishStatJ",
  "Fisheries",
  "D:rest-https",
  "G",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.fao.org/fishery/statistics/software/fishstatj/en",
  "FAO stats desktop app no REST; per-workspace downloads"
 ],
 [
  "AquaMaps",
  "Fisheries",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.aquamaps.org/main/AboutAquaMaps.php",
  "Modelled range maps CC BY-NC; predictions never observed occurrence"
 ],
 [
  "FishSource",
  "Fisheries",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.fishsource.org/apipie/v6/stocks_text/index.html",
  "Stock profiles/scores API; salmon/draft excluded"
 ],
 [
  "Mindat",
  "Mining",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://zh.mindat.org/a/how_to_get_my_mindat_api_key",
  "Mineral/locality token after activation CC BY-NC-SA; beta, photos not licensed"
 ],
 [
  "EITI",
  "Mining",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://eiti.org/open-data",
  "Extractive revenues 55+ countries credit/link; fiscal data lags years"
 ],
 [
  "Global Energy Monitor",
  "Mining",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://globalenergymonitor.org/creative-commons-license",
  "Asset trackers CC BY 4.0; workbook registration, partner subsets NC check per file"
 ],
 [
  "ResourceProjects",
  "Mining",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.resourceprojects.org/about",
  "Project payments open data; TRAP collection paused 2021 stale label vintage"
 ],
 [
  "Shovels",
  "Construction",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "500 credits/month",
  "https://docs.shovels.ai/docs/knowledge-base/api/basics/credit-limits",
  "US permits/contractors; paid from $599/mo per-record burns credits"
 ],
 [
  "Procore",
  "Construction",
  "D:oauth2",
  "C",
  "UNKNOWN",
  "UNKNOWN",
  "https://developers.procore.com/documentation/content/quick-start-guide",
  "OAuth2 sandbox free; production needs paid customer company approval"
 ],
 [
  "IfcOpenShell",
  "Construction",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/IfcOpenShell/IfcOpenShell",
  "IFC/BIM library LGPL; tooling only no hosted data"
 ],
 [
  "buildingSMART bSDD",
  "Construction",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://technical.buildingsmart.org/services/bsdd/using-the-bsdd-api/",
  "Dictionary public read; write/private OAuth paid; send UA"
 ],
 [
  "EasyPost",
  "Logistics/freight",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://www.easypost.com/shipping-api/",
  "Test keys free; TRAP postage real money tracker per-shipment, prepare-only never buy"
 ],
 [
  "Shippo",
  "Logistics/freight",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://goshippo.com/pricing/api",
  "30 free labels/mo then per-label; standalone calls metered, postage separate"
 ],
 [
  "Freightos",
  "Logistics/freight",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "10/day free estimate",
  "https://yourCustomFreightosSite.freightos.com/api/shippingCalculator",
  "TRAP placeholder docs host confirm before wiring; estimates not bookable quotes"
 ],
 [
  "Ship24",
  "Logistics/freight",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "10/s; free 10 shipments/month",
  "https://www.ship24.com/pricing?product=s24-prod-track-api-shipment",
  "Tracking free tier; two products cannot both active, paid from $39/mo"
 ],
 [
  "National Interagency Fire Center",
  "Emergency/disaster",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN refresh ~5min",
  "https://data-nifc.opendata.arcgis.com/datasets/nifc::wfigs-interagency-fire-perimeters/about",
  "WFIGS perimeters ArcGIS US only; lag, not sole life-safety basis"
 ],
 [
  "EM-DAT",
  "Emergency/disaster",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://doc.emdat.be/docs/data-accessibility/",
  "Disaster impacts registration non-commercial; commercial paid, API commercial only"
 ],
 [
  "Ushahidi",
  "Emergency/disaster",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://www.ushahidi.com/features",
  "Crisis mapping platform self-host; deployment data owner terms, reports unverified"
 ],
 [
  "DesInventar",
  "Emergency/disaster",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.desinventar.net/",
  "UNDRR loss databases per-country uneven, no single global API"
 ],
 [
  "HathiTrust Bibliographic API",
  "Museums/libraries/archives",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.hathitrust.org/member-libraries/resources-for-librarians/improve-discovery/integrate-records/",
  "Lookup ISBN/LCCN/OCLC max20/call not keyword; OCLC restrictions may apply"
 ],
 [
  "Victoria and Albert Museum Collections API",
  "Museums/libraries/archives",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://developers.vam.ac.uk/",
  "Keyless JSON/CSV+IIIF; bulk by request, check commercial image scope"
 ],
 [
  "Science Museum Group Collection API",
  "Museums/libraries/archives",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.sciencemuseumgroup.org.uk/our-work/our-collection/using-our-collection-api",
  "Open JSON:API heavily rate-limited use bulk; commercial images Picture Library only"
 ],
 [
  "Wellcome Collection Catalogue API",
  "Museums/libraries/archives",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://developers.wellcomecollection.org/docs/catalogue",
  "No auth; third-party per-work licence; harvest via daily snapshot"
 ],
 [
  "Trove API",
  "Museums/libraries/archives",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "200/min key",
  "https://trove.nla.gov.au/about/create-something/using-api",
  "Reviewed application; commercial/full-text/AI needs exemption"
 ],
 [
  "DigitalNZ API",
  "Museums/libraries/archives",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "10000/day",
  "https://digitalnz.org/developers/api-docs-v3",
  "Key optional encouraged; metadata non-commercial unless rights open"
 ],
 [
  "Discogs API",
  "Music/film/books",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "60/min auth",
  "https://www.discogs.com/developers/resources/database",
  "Token/OAuth UA mandatory; some data restricted images need auth"
 ],
 [
  "Genius API",
  "Music/film/books",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "UNKNOWN",
  "https://docs.genius.com/",
  "TRAP lyrics text NOT returned metadata only; scraping lyrics not lawful route"
 ],
 [
  "Deezer API",
  "Music/film/books",
  "D:oauth2",
  "C",
  "UNKNOWN",
  "UNKNOWN",
  "https://developers.deezer.com/termsofuse",
  "TRAP selective approved-developer only, historic keyless not licensed"
 ],
 [
  "Trakt API",
  "Music/film/books",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "500 GET/5min",
  "https://developer.trakt.tv/docs/rate-limiting",
  "Standard free client-id+OAuth; VIP methods 426"
 ],
 [
  "Google Books API",
  "Music/film/books",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN quota",
  "https://developers.google.com/books/docs/v1/using",
  "Key/OAuth required keyless 429; no charging users without permission"
 ],
 [
  "Bandsintown API",
  "Music/film/books",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://help.artists.bandsintown.com/en/articles/9186477-api-documentation",
  "app_id written consent artist-own-events; discovery partner-only"
 ],
 [
  "TheAudioDB API",
  "Music/film/books",
  "D:rest-https",
  "A",
  "FREEMIUM",
  "30/min free",
  "https://www.theaudiodb.com/free_music_api",
  "Shared test key reduced; Premium personal key, artwork licence unstated"
 ],
 [
  "Hardcover API",
  "Music/film/books",
  "A:GRAPHQL",
  "B",
  "FREEMIUM",
  "60/min 5000/day free",
  "https://github.com/hardcoverapp/hardcover-docs/blob/HEAD/src/content/docs/api/Getting-Started.mdx",
  "GraphQL token server-side beta tokens may reset; commercial review limits"
 ],
 [
  "TheCocktailDB API",
  "Recipes/food",
  "D:rest-https",
  "A",
  "FREEMIUM",
  "UNKNOWN",
  "https://www.thecocktaildb.com/documentation",
  "Test key dev/education; production Premium one-off, alcohol labelling"
 ],
 [
  "Untappd API",
  "Recipes/food",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "100/hour/key",
  "https://untappd.com/terms/api",
  "Client id/secret attribution; undocumented private APIs banned"
 ],
 [
  "FatSecret Platform API",
  "Recipes/food",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "5000/day Basic",
  "https://platform.fatsecret.com/api-editions",
  "Basic free US-only attribution; OAuth tokens allowlisted IPs"
 ],
 [
  "Forkify API",
  "Recipes/food",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "100/hour",
  "https://forkify-api.jonas.io/",
  "Course-project API no production SLA/recipe rights stated"
 ],
 [
  "Foodish API",
  "Recipes/food",
  "D:rest-https",
  "F",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://github.com/surhud004/Foodish",
  "MIT code random food photo; image rights unverified hosting risk"
 ],
 [
  "Petfinder API",
  "Pets/animals",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "UNKNOWN conflicting",
  "https://www.petfinder.com/developers/",
  "OAuth2 adoptable US/Canada; verify quota do not hardcode legacy"
 ],
 [
  "RescueGroups.org API",
  "Pets/animals",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://api.rescuegroups.org/v5/public/docs",
  "Public key form; may disable 90d unused; no selling access/leads"
 ],
 [
  "TheCatAPI",
  "Pets/animals",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "10/min free",
  "https://docs.thecatapi.com/docs/authorization",
  "Free hobby key; commercial/full breed paid Startup"
 ],
 [
  "TheDogAPI",
  "Pets/animals",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://docs.thedogapi.com/docs/intro",
  "Free hobby key; commercial/full data paid"
 ],
 [
  "Encyclopedia of Life API",
  "Pets/animals",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://eol.org/docs/what-is-eol/data-services",
  "Classic keyless; trait API key; per-item licence attribution"
 ],
 [
  "Pl@ntNet API",
  "Plants",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "500 IDs/day free",
  "https://my.plantnet.org/pricing",
  "Free commercial within limit; Pro paid, errored IDs consume quota"
 ],
 [
  "Plants of the World Online",
  "Plants",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://powo.science.kew.org/about/",
  "TRAP site API undocumented; lawful dataset download/link-out only"
 ],
 [
  "World Flora Online Plant List API",
  "Plants",
  "A:GRAPHQL",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://list.worldfloraonline.org/",
  "No keys GraphQL+REST CC0; pin semiannual edition"
 ],
 [
  "Tropicos API",
  "Plants",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://services.tropicos.org/",
  "Key by request form; Neotropical bias not global authority alone"
 ],
 [
  "Growstuff",
  "Plants",
  "D:rest-https",
  "F",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.growstuff.org/support",
  "AGPL CC-BY-SA; no stable API feeds may change, share-alike"
 ],
 [
  "Minor Planet Center",
  "Astronomy",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://docs.minorplanetcenter.net/tutorials/notebooks/mpc_tutorial_api_lists/",
  "Asteroid/comet lists no key; limit caps, bulk separate do not crawl"
 ],
 [
  "Aladin Lite",
  "Astronomy",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN tile fair-use",
  "https://cds-astro.github.io/aladin-lite/Aladin.js.html",
  "Sky atlas LGPL; CDS degraded incident, commercial survey consent/cite"
 ],
 [
  "CDS Sesame",
  "Astronomy",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://cds.unistra.fr",
  "Name resolver acknowledge CDS; mirrors, commercial consent"
 ],
 [
  "SkyView",
  "Astronomy",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://heasarc.gsfc.nasa.gov/docs/archive/apis.html",
  "HEASARC cutouts no key; astroquery broken warning cache images"
 ],
 [
  "IRSA",
  "Astronomy",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN sync timeout 5min",
  "https://irsa.ipac.caltech.edu/docs/program_interface/TAP.html",
  "TAP infrared catalogs; large work async never brute-force sync"
 ],
 [
  "NASA ADS",
  "Astronomy",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN conflicting/day",
  "https://github.com/hypergravity/adsabs-dev-api",
  "Free token literature; token exposes private libraries, abstract redistribution restricted"
 ],
 [
  "SDSS",
  "Astronomy",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "60 queries/min stated",
  "https://www.sdss.org/dr20/data_access/status/",
  "Images/spectra; bulk CasJobs/rsync, fetch exact paths only"
 ],
 [
  "ESO Archive",
  "Astronomy",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://archive.eso.org/tap_obs/examples",
  "Anonymous TAP; proprietary downloads account, crawler delay"
 ],
 [
  "Le Systeme Solaire",
  "Astronomy",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://api.le-systeme-solaire.net/en/",
  "Free bearer token mandatory since 2025; French ids use englishName"
 ],
 [
  "KEGG",
  "Chemistry/biology",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "3/s max",
  "https://www.kegg.jp/kegg/rest",
  "TRAP academic-use only; commercial/service licence paid, no bulk"
 ],
 [
  "Reactome",
  "Chemistry/biology",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://reactome.org/dev/content-service",
  "Pathways CC0; illustrations CC BY, bulk via dumps"
 ],
 [
  "ChEBI",
  "Chemistry/biology",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.ebi.ac.uk/chebi/tools",
  "EBI no auth public; check obsolete terms"
 ],
 [
  "QuickGO",
  "Chemistry/biology",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.ebi.ac.uk/QuickGO/api/example.html",
  "GO CC BY; filter/page, IEA not manual curation"
 ],
 [
  "InterPro",
  "Chemistry/biology",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.ebi.ac.uk/about/news/updates-from-data-resources/interpro-110-0-and-interproscan-6-a-re-engineered-pipeline-and-ai-ready-access-to-the-protein-universe/",
  "Protein families CC0 MCP keyless; member licences differ cursor page"
 ],
 [
  "BioGRID",
  "Chemistry/biology",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "10/s/key max4 concurrent",
  "https://wiki.thebiogrid.org/doku.php/biogridrest",
  "Free key interactions; key in query never log URLs, monthly refresh"
 ],
 [
  "UCSC Genome Browser",
  "Chemistry/biology",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "recommended 1 hit/s",
  "https://api.genome.ucsc.edu/FAQ/FAQdownloads.html",
  "Genomes API; BLAT key, liftOver non-commercial, software licence"
 ],
 [
  "BRENDA",
  "Chemistry/biology",
  "D:rest-https",
  "B",
  "FREE_KEY_REQUIRED",
  "max 1/s requested",
  "https://www.brenda-enzymes.de/soap.php",
  "Enzyme SOAP free registration CC BY; email+hash every call"
 ],
 [
  "CompTox",
  "Chemistry/biology",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://www.epa.gov/comptox-tools/computational-toxicology-and-exposure-apis",
  "EPA free key manual email; old host dead use ctx-api"
 ],
 [
  "MGnify",
  "Chemistry/biology",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.ebi.ac.uk/metagenomics/api/v1/",
  "Microbiome public API; submission auth, record pipeline version"
 ],
 [
  "Glottolog",
  "Linguistics",
  "D:rest-https",
  "F",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN download",
  "https://glottolog.org/",
  "Language catalogue CC BY cite release DOI; levels not collapsed"
 ],
 [
  "Lexibank",
  "Linguistics",
  "D:rest-https",
  "F",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN download",
  "https://lexibank.clld.org",
  "Wordlists CC BY; per-dataset citation forms not cognates"
 ],
 [
  "PHOIBLE",
  "Linguistics",
  "D:rest-https",
  "F",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN download",
  "https://phoible.org/download",
  "Phoneme inventories CC BY-SA share-alike; conflicting inventories provenance"
 ],
 [
  "Grambank",
  "Linguistics",
  "D:rest-https",
  "F",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN download",
  "https://github.com/grambank/grambank",
  "Grammar features CC BY; missing is not absent"
 ],
 [
  "Universal Dependencies",
  "Linguistics",
  "D:rest-https",
  "F",
  "FREE_WITH_LIMITS",
  "UNKNOWN download",
  "https://universaldependencies.org/contributing/licensing.html",
  "Treebanks mixed licences some NC/GPL check each LICENSE"
 ],
 [
  "WordNet",
  "Linguistics",
  "D:rest-https",
  "G",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN no official API",
  "https://wordnet.princeton.edu/license-and-commercial-use",
  "Synsets Princeton notice; unmaintained 2011 prefer Open English WordNet"
 ],
 [
  "Common Voice",
  "Linguistics",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN download",
  "https://commonvoice.mozilla.org/oc/datasets",
  "Speech CC0 GB packs quality varies; never speaker identification"
 ],
 [
  "CLDR",
  "Linguistics",
  "D:rest-https",
  "F",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN download",
  "https://cldr.unicode.org/downloads/cldr-49",
  "Locale data Unicode licence; pin version draft incomplete"
 ],
 [
  "Argos Translate",
  "Linguistics",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN local",
  "https://github.com/argosopentech/argos-translate",
  "Offline translation MIT/CC0; per-direction models quality below commercial"
 ],
 [
  "fastText",
  "Linguistics",
  "D:rest-https",
  "F",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN download",
  "https://fasttext.cc/docs/en/pretrained-vectors.html",
  "Vectors CC BY-SA share-alike; Wikipedia bias large files"
 ],
 [
  "axe-core",
  "Accessibility",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN local",
  "https://github.com/dequelabs/axe-core",
  "WCAG rules MPL; automated partial never claim compliance"
 ],
 [
  "Pa11y",
  "Accessibility",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN local",
  "https://github.com/pa11y/pa11y",
  "CLI runner LGPL needs Chromium engine choice changes findings"
 ],
 [
  "Ace by DAISY",
  "Accessibility",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN local",
  "https://github.com/daisy/ace",
  "EPUB checker helper; pass is not conformance"
 ],
 [
  "Thorium Reader",
  "Accessibility",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN local",
  "https://thorium.edrlab.org/en/th3/_print/",
  "Accessible reader BSD; production LCP needs closed component"
 ],
 [
  "Bookshare",
  "Accessibility",
  "D:oauth2",
  "C",
  "FREEMIUM",
  "UNKNOWN",
  "https://apidocs.bookshare.org/",
  "Qualified disability proof; adults paid, new API partners paused"
 ],
 [
  "Spread the Sign",
  "Accessibility",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN no public API",
  "https://spreadthesign.com/en.nz/about/",
  "Sign dictionary personal-use only; research/commercial licence, do not scrape"
 ],
 [
  "Signing Savvy",
  "Accessibility",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN no public API",
  "https://www.signingsavvy.com/features",
  "ASL lookup free ad-supported; full tools membership paywall"
 ],
 [
  "WebAIM",
  "Accessibility",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "max2 simultaneous",
  "https://wave.webaim.org/api/details",
  "WAVE 100 free credits then per-credit; no resale/redistribution"
 ],
 [
  "Color Oracle",
  "Accessibility",
  "D:rest-https",
  "G",
  "SELF_HOSTABLE",
  "UNKNOWN local",
  "https://www.colororacle.org/manualmac.html",
  "CVD simulator only not contrast/WCAG verdict"
 ]
];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const PROVIDER_SWEEP4_20261231: ProviderSweep4Row[] = ROWS.map(([name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note])=>({id:slug(name),name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note,state:authClass==='B'||authClass==='C'?'NOT_CONNECTED':'CATALOG',fallbacks:['same-capability provider','NO_DATA'],canExecute:false}));
const COSTS=new Set(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','SELF_HOSTABLE','UNKNOWN']);
const norm=(s:string)=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function providerSweep4Problems(rows:ProviderSweep4Row[]=PROVIDER_SWEEP4_20261231):string[]{
 const out:string[]=[]; const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const known=new Set<string>([...KEYLESS_420.map(e=>norm(e.name)),...CONNECTOR_PROFILES.map(p=>norm(p.provider)),...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),...PROVIDER_SWEEP_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP2_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP3_THIN_20261231.map(p=>norm(p.name)),...FALLBACK_FEEDS_20261231.map(p=>norm(p.name))]);
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])if(k in raw)out.push(r.id+': forbidden '+k);
  if(ids.has(r.id))out.push('dup-id:'+r.id);ids.add(r.id);
  if(names.has(norm(r.name)))out.push('dup-name:'+r.name);names.add(norm(r.name));
  if(known.has(norm(r.name)))out.push('already-in-repo:'+r.name);
  if(!PROVIDER_SWEEP4_SECTIONS.includes(r.section))out.push('section:'+r.id);
  if(!hookups.has(r.hookupMethod))out.push('hookup-not-in-113:'+r.id+':'+r.hookupMethod);
  if(!'ABCFG'.includes(r.authClass))out.push('auth:'+r.id);
  if(!COSTS.has(r.costClass))out.push('cost:'+r.id);
  if(!r.rateLimit||!r.note)out.push('empty:'+r.id);
  if(!r.sourceUrl.startsWith('https://'))out.push('source:'+r.id);
  const want=r.authClass==='B'||r.authClass==='C'?'NOT_CONNECTED':'CATALOG';
  if(r.state!==want)out.push('state:'+r.id);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.id);
  if(r.canExecute!==false)out.push('execute:'+r.id);}
 for(const s of PROVIDER_SWEEP4_SECTIONS)if(!rows.some(r=>r.section===s))out.push('section-empty:'+s);
 return out;}
export function providerSweep4Counts(rows:ProviderSweep4Row[]=PROVIDER_SWEEP4_20261231){
 const by=(k:(r:ProviderSweep4Row)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 return {total:rows.length,bySection:by(r=>r.section),byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),byState:by(r=>r.state),hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,rateLimitUnknown:rows.filter(r=>r.rateLimit.indexOf('UNKNOWN')===0).length};}
