/* Jan2 2027 cycle8 Lane A: frozen DISCOVERED sweep-rows
 * snapshot for the provider-registry fold.
 *
 * Why a snapshot: sweeps 1-12 import connector-profile batches
 * that import provider-registry-2100, so the registry cannot
 * import the sweeps (circular, verified cycle8: seed-batch
 * reads PROVIDER_REGISTRY_SEED at module load). These 1,430
 * rows are the sweep rows exactly as ranked/deduped by
 * provider-discovered-pool at fold time (name|section|auth|
 * hookupMethod|costClass|sourceUrl|sourceFile), keyless-first
 * ranked order preserved within each auth class.
 * cycle4-seed-merge validator re-derives the pool from the
 * live sweeps + candidates and FAILS on any drift from this
 * snapshot; regenerating it is owed if sweeps 1-12 change.
 * DISCOVERED only: faded/inert, connected/live 0, execution
 * DISABLED; listing connects/signs up nothing. */
export const DISCOVERED_SWEEP_ROWS_SNAPSHOT: string[] = `Postcodes.io|World Globe/maps/cameras|A|D:rest-https|FREE_KEYLESS|https://postcodes.io/docs/api/api-reference-postcodes-io/|src/provider-sweep-20261231.ts
Waymorphic Map|World Globe/maps/cameras|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://waymorphic.com/|src/provider-sweep-20261231.ts
OpenZenith|World Globe/maps/cameras|A|D:rest-https|FREE_KEYLESS|https://www.openzenith.org/|src/provider-sweep-20261231.ts
Mapterhorn|World Globe/maps/cameras|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://makewithmaplibre.com/basemaps/styles/mapterhorn/|src/provider-sweep-20261231.ts
Maptoolkit|World Globe/maps/cameras|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.maptoolkit.org/|src/provider-sweep-20261231.ts
Re:Earth Terrain|World Globe/maps/cameras|A|C:3d-tiles|FREE_WITH_ATTRIBUTION|https://terrain.reearth.land/|src/provider-sweep-20261231.ts
iRail|Transit/transport|A|D:rest-https|FREE_KEYLESS|https://github.com/iRail/iRail|src/provider-sweep-20261231.ts
transport.data.gouv.fr|Transit/transport|A|D:rest-https|UNKNOWN|https://transport.data.gouv.fr/datasets|src/provider-sweep-20261231.ts
BusOne MVG Munich|Transit/transport|A|C:gtfs-realtime|FREE_WITH_ATTRIBUTION|https://proxy.busone.app/mvg/|src/provider-sweep-20261231.ts
Sofia Traffic GTFS|Transit/transport|A|C:gtfs-realtime|FREE_WITH_ATTRIBUTION|https://www.thenextgentechinsider.com/posts/sofias-open-transit-data-covers-surface-vehicles-well-but-ignores-the-metro-entirely|src/provider-sweep-20261231.ts
adsbdb|Transit/transport|A|D:rest-https|FREE_KEYLESS|https://github.com/mrjackwills/adsbdb|src/provider-sweep-20261231.ts
BC Ferries API|Transit/transport|A|D:rest-https|FREE_KEYLESS|https://pkg.go.dev/github.com/samuel-pratt/bc-ferries-api|src/provider-sweep-20261231.ts
Open Glider Network|Transit/transport|A|D:websocket|FREE_WITH_ATTRIBUTION|https://www.glidernet.org/developers/using-ogn-data/|src/provider-sweep-20261231.ts
PEGELONLINE|Weather/earth|A|D:rest-https|FREE_KEYLESS|https://signal-lab.qdt.ai/datasets/pegelonline-wsv-water-levels|src/provider-sweep-20261231.ts
Environment Agency flood-monitoring|Weather/earth|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://environment.data.gov.uk/flood-monitoring/doc/reference|src/provider-sweep-20261231.ts
SMHI Open Data|Weather/earth|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://opendata.smhi.se/metobs/introduction|src/provider-sweep-20261231.ts
SNOTEL / AWDB|Weather/earth|A|D:rest-https|FREE_KEYLESS|https://www.nrcs.usda.gov/state-offices/nevada/what-is-a-snotel-station|src/provider-sweep-20261231.ts
Gillby|Weather/earth|A|B:mcp|FREE_WITH_LIMITS|https://www.gillby.com/developers|src/provider-sweep-20261231.ts
SwapAPI|Crypto/DEX|A|D:rest-https|FREE_KEYLESS|https://github.com/swap-api/bankrbot-skills/blob/HEAD/swap-api/SKILL.md|src/provider-sweep-20261231.ts
AlphaGrowth MCP|Crypto/DEX|A|B:mcp|FREE_KEYLESS|https://github.com/alphagrowth/alphagrowth-mcp|src/provider-sweep-20261231.ts
Free Crypto News API|Crypto/DEX|A|D:rest-https|FREE_WITH_LIMITS|https://github.com/nirholas/cryptocurrency.cv|src/provider-sweep-20261231.ts
Coin Metrics Community API|Crypto/DEX|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://kb.talostrading.com/coinmetrics/packages/coin-metrics-community-data|src/provider-sweep-20261231.ts
Stocks On Chain|Crypto/DEX|A|B:mcp|FREE_WITH_ATTRIBUTION|https://stocksonchain.io/data|src/provider-sweep-20261231.ts
goldprice.dev|Finance/markets|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://goldprice.dev/comparison/best-free-gold-price-api|src/provider-sweep-20261231.ts
ExchangeRate.fun|Finance/markets|A|D:rest-https|FREE_KEYLESS|https://github.com/haxqer/FreeExchangeRateApi|src/provider-sweep-20261231.ts
Xoomar Earnings API|Earnings/commerce|A|D:rest-https|FREE_KEYLESS|https://xoomar.com/markets/api/earnings|src/provider-sweep-20261231.ts
Fizland MCP|Finance/markets|A|B:mcp|FREE_KEYLESS|https://github.com/fizland-com/fizland-mcp|src/provider-sweep-20261231.ts
Finquest US Stock MCP|Finance/markets|A|B:mcp|FREE_KEYLESS|https://github.com/finquest-kr/us-stock-mcp|src/provider-sweep-20261231.ts
UPCitemdb|Earnings/commerce|A|D:rest-https|FREE_KEYLESS|https://www.upcitemdb.com/api|src/provider-sweep-20261231.ts
OVHcloud AI Endpoints|Bots/brains|A|D:rest-https|FREE_KEYLESS|https://docs.ovhcloud.com/en/guides/public-cloud/ai-machine-learning/ai-endpoints-troubleshooting|src/provider-sweep-20261231.ts
Pollinations Classic|Bots/brains|A|D:rest-https|FREE_KEYLESS|https://github.com/pollinations/pollinations/blob/master/APIDOCS.md|src/provider-sweep-20261231.ts
ConceptNet|Encyclopedia/knowledge|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://conceptnet.io/|src/provider-sweep-20261231.ts
Rijksmuseum|Encyclopedia/knowledge|A|D:rest-https|FREE_KEYLESS|https://data.rijksmuseum.nl/docs/search|src/provider-sweep-20261231.ts
Cooper Hewitt|Encyclopedia/knowledge|A|A:GRAPHQL|FREE_WITH_LIMITS|https://apidocs.cooperhewitt.org/getting-started/|src/provider-sweep-20261231.ts
Unpaywall|Encyclopedia/knowledge|A|D:rest-https|FREE_WITH_LIMITS|https://unpaywall.org/api|src/provider-sweep-20261231.ts
OpenCitations|Encyclopedia/knowledge|A|D:rest-https|FREE_KEYLESS|https://opencitations.net/index/api/v1|src/provider-sweep-20261231.ts
INSPIRE-HEP|Encyclopedia/knowledge|A|D:rest-https|FREE_KEYLESS|https://github.com/inspirehep/rest-api-doc/blob/HEAD/README.md|src/provider-sweep-20261231.ts
zbMATH Open|Encyclopedia/knowledge|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://oai.zbmath.org/static/terms-and-conditions.html|src/provider-sweep-20261231.ts
CEV-OS|News/media|A|B:mcp|FREE_WITH_ATTRIBUTION|https://cev-os.com/data-api|src/provider-sweep-20261231.ts
IPsum|News/media|A|D:rest-https|FREE_KEYLESS|https://github.com/stamparm/ipsum|src/provider-sweep-20261231.ts
rss2json|News/media|A|D:rest-https|FREEMIUM|https://rss2json.com/docs|src/provider-sweep-20261231.ts
Jikan|News/media|A|D:rest-https|FREE_KEYLESS|https://docs.api.jikan.moe/|src/provider-sweep-20261231.ts
Audius|News/media|A|D:rest-https|FREE_WITH_LIMITS|https://docs.audius.co/sdk/|src/provider-sweep-20261231.ts
LRCLIB|News/media|A|D:rest-https|FREE_KEYLESS|https://lrclib.net/docs.txt|src/provider-sweep-20261231.ts
datos.gob.es|Government open data|A|D:rest-https|FREE_KEYLESS|https://datos.gob.es/en/accessible-apidata|src/provider-sweep2-20261231.ts
data.gov.au|Government open data|A|D:rest-https|FREE_KEYLESS|https://data.gov.au/data/api/1/util/snippet/api_info.html?resource_id=a371918f-b531-4a54-85ee-820f8252ca55|src/provider-sweep2-20261231.ts
data.gov.ie|Government open data|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://data.gov.ie/how-to-guides/developer-resources|src/provider-sweep2-20261231.ts
IBGE|Government open data|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://servicodados.ibge.gov.br/api/docs/|src/provider-sweep2-20261231.ts
StatFin|Government open data|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://pxdata.stat.fi/api1.html|src/provider-sweep2-20261231.ts
CBS StatLine|Government open data|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.cbs.nl/en-gb/our-services/open-data/statline-as-open-data/quick-start-guide|src/provider-sweep2-20261231.ts
Transperth|Transit agencies worldwide|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.transperth.wa.gov.au/About/Spatial-Data-Access|src/provider-sweep2-20261231.ts
GeoSphere Austria|Cameras/weather stations|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://dataset.api.hub.geosphere.at/v1/docs/|src/provider-sweep2-20261231.ts
Hong Kong Observatory|Cameras/weather stations|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://data.gov.hk/en-data/dataset/hk-hko-rss-local-weather-forecast|src/provider-sweep2-20261231.ts
IMGW-PIB|Cameras/weather stations|A|D:rest-https|FREE_WITH_LIMITS|https://danepubliczne.imgw.pl/api/data/synop|src/provider-sweep2-20261231.ts
openSenseMap|Cameras/weather stations|A|D:rest-https|FREE_KEYLESS|https://docs.opensensemap.org/|src/provider-sweep2-20261231.ts
Bhuvan|Space/earth observation|A|C:wms-wmts|UNKNOWN|https://bhuvan-app1.nrsc.gov.in/api/|src/provider-sweep2-20261231.ts
ESA Gaia Archive|Space/earth observation|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.cosmos.esa.int/web/gaia-users/archive/programmatic-access|src/provider-sweep2-20261231.ts
HEASARC|Space/earth observation|A|D:rest-https|FREE_KEYLESS|https://heasarc.gsfc.nasa.gov/docs/archive/apis.html|src/provider-sweep2-20261231.ts
SIMBAD|Space/earth observation|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://cds.unistra.fr|src/provider-sweep2-20261231.ts
VizieR|Space/earth observation|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://cds.unistra.fr/help/documentation/vizier-more/adql-vizier|src/provider-sweep2-20261231.ts
NASA Exoplanet Archive|Space/earth observation|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://exoplanetarchive.ipac.caltech.edu/docs/TAP/usingTAP.html|src/provider-sweep2-20261231.ts
JPL Horizons|Space/earth observation|A|D:rest-https|FREE_KEYLESS|https://ssd-api.jpl.nasa.gov/doc/horizons.html|src/provider-sweep2-20261231.ts
UKHSA Data Dashboard|Health/public data|A|D:rest-https|FREE_KEYLESS|https://ukhsa-dashboard.data.gov.uk/|src/provider-sweep2-20261231.ts
Food Hygiene Rating|Health/public data|A|D:rest-https|FREE_KEYLESS|https://ratings.food.gov.uk/|src/provider-sweep2-20261231.ts
NHS Scotland Open Data|Health/public data|A|D:rest-https|FREE_KEYLESS|https://www.opendata.nhs.scot/|src/provider-sweep2-20261231.ts
ISRCTN Registry|Health/public data|A|D:rest-https|FREE_KEYLESS|https://www.isrctn.com/|src/provider-sweep2-20261231.ts
HealthCare.gov|Health/public data|A|D:rest-https|FREE_KEYLESS|https://www.healthcare.gov/|src/provider-sweep2-20261231.ts
CMS Provider Data Catalog|Health/public data|A|D:rest-https|FREE_KEYLESS|https://data.cms.gov/provider-data/|src/provider-sweep2-20261231.ts
Hipolabs|Education|A|D:rest-https|FREE_KEYLESS|https://github.com/Hipo/university-domains-list|src/provider-sweep2-20261231.ts
Univs|Education|A|D:rest-https|FREE_WITH_LIMITS|https://univs.com/api-terms/|src/provider-sweep2-20261231.ts
University2u|Education|A|D:rest-https|FREE_WITH_LIMITS|https://university2u.com/api/|src/provider-sweep2-20261231.ts
Education Data Portal|Education|A|D:rest-https|FREE_KEYLESS|https://educationdata.urban.org/|src/provider-sweep2-20261231.ts
Get Information about Schools|Education|A|D:rest-https|FREE_KEYLESS|https://get-information-schools.service.gov.uk/|src/provider-sweep2-20261231.ts
Ashby|Jobs/gig|A|D:rest-https|FREE_KEYLESS|https://www.ashbyhq.com/|src/provider-sweep2-20261231.ts
Workable|Jobs/gig|A|D:rest-https|FREE_KEYLESS|https://www.workable.com/|src/provider-sweep2-20261231.ts
SmartRecruiters|Jobs/gig|A|D:rest-https|FREE_KEYLESS|https://www.smartrecruiters.com/|src/provider-sweep2-20261231.ts
Redfin Data Center|Real estate|A|D:rest-https|FREE_KEYLESS|https://www.redfin.com/news/data-center|src/provider-sweep2-20261231.ts
RateDeed|Real estate|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.ratedeed.com/developers/city-data|src/provider-sweep2-20261231.ts
Eviction Lab|Real estate|A|D:rest-https|FREE_KEYLESS|https://evictionlab.org/|src/provider-sweep2-20261231.ts
FHFA HPI|Real estate|A|D:rest-https|FREE_KEYLESS|https://www.fhfa.gov/data/hpi|src/provider-sweep2-20261231.ts
National Zoning Atlas|Real estate|A|D:rest-https|FREE_KEYLESS|https://www.zoningatlas.org/|src/provider-sweep2-20261231.ts
TheMealDB|Agriculture/food|A|D:rest-https|FREE_WITH_LIMITS|https://www.themealdb.com/api.php|src/provider-sweep2-20261231.ts
CropScape|Agriculture/food|A|C:wms-wmts|FREE_KEYLESS|https://nassgeodata.gmu.edu/CropScape/|src/provider-sweep2-20261231.ts
Energy-Charts|Energy/grid|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://api.energy-charts.info|src/provider-sweep2-20261231.ts
Elexon|Energy/grid|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://bmrs.elexon.co.uk/api-documentation/guidance|src/provider-sweep2-20261231.ts
PVGIS|Energy/grid|A|D:rest-https|FREE_KEYLESS|https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/api-non-interactive-service_en|src/provider-sweep2-20261231.ts
SMARD|Energy/grid|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.smard.de/en/datennutzung|src/provider-sweep2-20261231.ts
Energinet|Energy/grid|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://Energidataservice.dk/guides/api-guides|src/provider-sweep2-20261231.ts
REData|Energy/grid|A|D:rest-https|FREE_KEYLESS|https://www.ree.es/en/datos/apidata|src/provider-sweep2-20261231.ts
FishBase|Maritime/aviation|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://fishbase.se|src/provider-sweep2-20261231.ts
SeaLifeBase|Maritime/aviation|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://sealifebase.org/search.php|src/provider-sweep2-20261231.ts
Sleeper|Sports|A|D:rest-https|FREE_KEYLESS|https://docs.sleeper.com/|src/provider-sweep2-20261231.ts
Squiggle|Sports|A|D:sse|FREE_KEYLESS|https://api.squiggle.com.au/|src/provider-sweep2-20261231.ts
YGOPRODeck|Games|A|D:rest-https|FREE_KEYLESS|https://ygoprodeck.com/api-guide/|src/provider-sweep2-20261231.ts
Speedrun.com|Games|A|D:rest-https|FREE_KEYLESS|https://github.com/speedruncomorg/api|src/provider-sweep2-20261231.ts
CheapShark|Games|A|D:rest-https|FREE_WITH_LIMITS|https://apidocs.cheapshark.com/|src/provider-sweep2-20261231.ts
FreeToGame|Games|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.freetogame.com/api-doc|src/provider-sweep2-20261231.ts
Universalis|Games|A|D:rest-https|FREE_KEYLESS|https://universalis.app/docs/index.html|src/provider-sweep2-20261231.ts
Jina AI|AI models/tools|A|D:rest-https|FREE_WITH_LIMITS|https://jina.ai/api-dashboard/pricing|src/provider-sweep2-20261231.ts
Microlink|AI models/tools|A|D:rest-https|FREEMIUM|https://microlink.io/pricing|src/provider-sweep2-20261231.ts
ntfy|Messaging/social federation|A|D:rest-https|FREE_WITH_LIMITS|https://ntfy.sh/|src/provider-sweep2-20261231.ts
FediDB|Messaging/social federation|A|D:rest-https|FREE_KEYLESS|https://fedidb.com/resources/api-docs|src/provider-sweep2-20261231.ts
Raptor|Crypto/DEX|A|D:rest-https|FREE_KEYLESS|https://docs.solanatracker.io/raptor/overview|src/provider-sweep3-thin-20261231.ts
RugCheck|Crypto/DEX|A|D:rest-https|FREE_KEYLESS|https://fluxrpc.com/docs/rugcheck|src/provider-sweep3-thin-20261231.ts
Meteora|Crypto/DEX|A|D:rest-https|FREE_KEYLESS|https://docs.meteora.ag/get-started|src/provider-sweep3-thin-20261231.ts
PumpPortal|Crypto/DEX|A|D:websocket|FREE_WITH_LIMITS|https://github.com/thetateman/Trading-API|src/provider-sweep3-thin-20261231.ts
Subsquid|Crypto/DEX|A|A:GRAPHQL|FREE_KEYLESS|https://docs.sqd.dev/en/other/faq|src/provider-sweep3-thin-20261231.ts
TonAPI|Crypto/DEX|A|D:sse|FREE_KEYLESS|https://docs.tonconsole.com/tonapi/|src/provider-sweep3-thin-20261231.ts
BlockRun|Bots/brains|A|D:rest-https|FREE_KEYLESS|https://blockrun.ai/free-nemotron|src/provider-sweep3-thin-20261231.ts
EarthScope|Weather/earth|A|D:rest-https|FREE_WITH_LIMITS|https://ngf.earthscope.org/news/update-to-user-authentication-requirement-and-download-quotas|src/provider-sweep3-thin-20261231.ts
GEOFON|Weather/earth|A|D:rest-https|FREE_KEYLESS|https://geofon.gfz.de/waveform/webservices/fdsnws.php|src/provider-sweep3-thin-20261231.ts
Global Wildfire Information System (GWIS)|Weather/earth|A|C:wms-wmts|FREE_WITH_ATTRIBUTION|https://gwis.jrc.ec.europa.eu/|src/provider-sweep3-thin-20261231.ts
ThinkHazard!|Weather/earth|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://gfdrr.github.io/thinkhazard/api/|src/provider-sweep3-thin-20261231.ts
Fingertips|Health|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://fingertips.phe.org.uk/api|src/provider-sweep3-thin-20261231.ts
NPPES NPI Registry|Health|A|D:rest-https|FREE_KEYLESS|https://npiregistry.cms.hhs.gov/api-page|src/provider-sweep3-thin-20261231.ts
HRSA Data Warehouse|Health|A|D:rest-https|FREE_KEYLESS|https://data.hrsa.gov/data/download|src/provider-sweep3-thin-20261231.ts
Malaria Atlas Project|Health|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://data.malariaatlas.org/|src/provider-sweep3-thin-20261231.ts
OpenPrescribing|Health|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://openprescribing.net/api/|src/provider-sweep3-thin-20261231.ts
Nextstrain|Health|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://docs.nextstrain.org/projects/ncov/en/v14/reference/remote_inputs.html|src/provider-sweep3-thin-20261231.ts
Monarch Initiative|Health|A|D:rest-https|FREE_KEYLESS|https://api.monarchinitiative.org/v3/api|src/provider-sweep3-thin-20261231.ts
ECDC|Health|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.ecdc.europa.eu/en/publications-data/access-eueea-surveillance-data-third-parties|src/provider-sweep3-thin-20261231.ts
Baseball Savant (Statcast)|Sports-entertainment|A|D:rest-https|FREE_WITH_LIMITS|https://baseballsavant.mlb.com/statcast_search|src/provider-sweep3-thin-20261231.ts
NHL API|Sports-entertainment|A|D:rest-https|FREE_KEYLESS|https://api-web.nhle.com/v1|src/provider-sweep3-thin-20261231.ts
Cricsheet|Sports-entertainment|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.cricsheet.org/licensing/|src/provider-sweep3-thin-20261231.ts
XMTP|Communication-social|A|D:rest-https|FREE_KEYLESS|https://xmtp.org/|src/provider-sweep3-thin-20261231.ts
Caselaw Access Project|Legal/court|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://case.law/docs/|src/provider-sweep4-20261231.ts
EUR-Lex|Legal/court|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://eur-lex.europa.eu/content/help/data-reuse/reuse-contents-eurlex-details.html|src/provider-sweep4-20261231.ts
legislation.gov.uk|Legal/court|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://legislation.github.io/data-documentation/api/overview.html|src/provider-sweep4-20261231.ts
NFIP Redacted Claims|Insurance data|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.fema.gov/about/openfema/data-sets|src/provider-sweep4-20261231.ts
Marketplace Public Use Files|Insurance data|A|D:rest-https|FREE_KEYLESS|https://www.cms.gov/data-research/statistics-trends-reports/marketplace-products/2026-marketplace-open-enrollment-period-public-use-files|src/provider-sweep4-20261231.ts
EIOPA|Insurance data|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.eiopa.europa.eu/tools-and-data/insurance-statistics_en|src/provider-sweep4-20261231.ts
Census Reporter|Demographics|A|D:rest-https|FREE_KEYLESS|https://github.com/censusreporter/censusreporter|src/provider-sweep4-20261231.ts
Statistics Canada|Demographics|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www150.statcan.gc.ca/n1/en/catalogue/89230001|src/provider-sweep4-20261231.ts
Office for National Statistics|Demographics|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://developer.ons.gov.uk/bots/|src/provider-sweep4-20261231.ts
MIT Election Data and Science Lab|Elections|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://github.com/MEDSL/|src/provider-sweep4-20261231.ts
Election Assistance Commission|Elections|A|D:rest-https|FREE_KEYLESS|https://www.eac.gov/research-and-data/studies-and-reports|src/provider-sweep4-20261231.ts
ProPublica Nonprofit Explorer|Charities|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://projects.propublica.org/nonprofits/api|src/provider-sweep4-20261231.ts
Tax Exempt Organization Search|Charities|A|D:rest-https|FREE_KEYLESS|https://www.irs.gov/charities-non-profits/tax-exempt-organization-search-bulk-data-downloads|src/provider-sweep4-20261231.ts
HydroShare|Water|A|D:rest-https|FREE_KEYLESS|https://help.hydroshare.org/introduction-to-hydroshare/getting-started/use-the-api/|src/provider-sweep4-20261231.ts
Water Quality Portal|Water|A|D:rest-https|FREE_KEYLESS|https://www.waterqualitydata.us/webservices_documentation|src/provider-sweep4-20261231.ts
StreamStats|Water|A|D:rest-https|FREE_KEYLESS|https://www.usgs.gov/streamstats/web-services|src/provider-sweep4-20261231.ts
Sea Around Us|Fisheries|A|D:rest-https|FREE_WITH_LIMITS|https://www.seaaroundus.org/tools-guide/|src/provider-sweep4-20261231.ts
AquaMaps|Fisheries|A|D:rest-https|FREE_WITH_LIMITS|https://www.aquamaps.org/main/AboutAquaMaps.php|src/provider-sweep4-20261231.ts
FishSource|Fisheries|A|D:rest-https|FREE_KEYLESS|https://www.fishsource.org/apipie/v6/stocks_text/index.html|src/provider-sweep4-20261231.ts
EITI|Mining|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://eiti.org/open-data|src/provider-sweep4-20261231.ts
Global Energy Monitor|Mining|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://globalenergymonitor.org/creative-commons-license|src/provider-sweep4-20261231.ts
ResourceProjects|Mining|A|D:rest-https|FREE_KEYLESS|https://www.resourceprojects.org/about|src/provider-sweep4-20261231.ts
buildingSMART bSDD|Construction|A|D:rest-https|FREE_KEYLESS|https://technical.buildingsmart.org/services/bsdd/using-the-bsdd-api/|src/provider-sweep4-20261231.ts
National Interagency Fire Center|Emergency/disaster|A|D:rest-https|FREE_KEYLESS|https://data-nifc.opendata.arcgis.com/datasets/nifc::wfigs-interagency-fire-perimeters/about|src/provider-sweep4-20261231.ts
HathiTrust Bibliographic API|Museums/libraries/archives|A|D:rest-https|FREE_KEYLESS|https://www.hathitrust.org/member-libraries/resources-for-librarians/improve-discovery/integrate-records/|src/provider-sweep4-20261231.ts
Victoria and Albert Museum Collections API|Museums/libraries/archives|A|D:rest-https|FREE_KEYLESS|https://developers.vam.ac.uk/|src/provider-sweep4-20261231.ts
Science Museum Group Collection API|Museums/libraries/archives|A|D:rest-https|FREE_KEYLESS|https://www.sciencemuseumgroup.org.uk/our-work/our-collection/using-our-collection-api|src/provider-sweep4-20261231.ts
Wellcome Collection Catalogue API|Museums/libraries/archives|A|D:rest-https|FREE_KEYLESS|https://developers.wellcomecollection.org/docs/catalogue|src/provider-sweep4-20261231.ts
DigitalNZ API|Museums/libraries/archives|A|D:rest-https|FREE_KEYLESS|https://digitalnz.org/developers/api-docs-v3|src/provider-sweep4-20261231.ts
TheAudioDB API|Music/film/books|A|D:rest-https|FREEMIUM|https://www.theaudiodb.com/free_music_api|src/provider-sweep4-20261231.ts
TheCocktailDB API|Recipes/food|A|D:rest-https|FREEMIUM|https://www.thecocktaildb.com/documentation|src/provider-sweep4-20261231.ts
Forkify API|Recipes/food|A|D:rest-https|FREE_KEYLESS|https://forkify-api.jonas.io/|src/provider-sweep4-20261231.ts
Encyclopedia of Life API|Pets/animals|A|D:rest-https|FREE_KEYLESS|https://eol.org/docs/what-is-eol/data-services|src/provider-sweep4-20261231.ts
World Flora Online Plant List API|Plants|A|A:GRAPHQL|FREE_KEYLESS|https://list.worldfloraonline.org/|src/provider-sweep4-20261231.ts
Minor Planet Center|Astronomy|A|D:rest-https|FREE_KEYLESS|https://docs.minorplanetcenter.net/tutorials/notebooks/mpc_tutorial_api_lists/|src/provider-sweep4-20261231.ts
CDS Sesame|Astronomy|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://cds.unistra.fr|src/provider-sweep4-20261231.ts
SkyView|Astronomy|A|D:rest-https|FREE_KEYLESS|https://heasarc.gsfc.nasa.gov/docs/archive/apis.html|src/provider-sweep4-20261231.ts
IRSA|Astronomy|A|D:rest-https|FREE_KEYLESS|https://irsa.ipac.caltech.edu/docs/program_interface/TAP.html|src/provider-sweep4-20261231.ts
SDSS|Astronomy|A|D:rest-https|FREE_KEYLESS|https://www.sdss.org/dr20/data_access/status/|src/provider-sweep4-20261231.ts
ESO Archive|Astronomy|A|D:rest-https|FREE_KEYLESS|https://archive.eso.org/tap_obs/examples|src/provider-sweep4-20261231.ts
KEGG|Chemistry/biology|A|D:rest-https|FREE_WITH_LIMITS|https://www.kegg.jp/kegg/rest|src/provider-sweep4-20261231.ts
Reactome|Chemistry/biology|A|D:rest-https|FREE_KEYLESS|https://reactome.org/dev/content-service|src/provider-sweep4-20261231.ts
ChEBI|Chemistry/biology|A|D:rest-https|FREE_KEYLESS|https://www.ebi.ac.uk/chebi/tools|src/provider-sweep4-20261231.ts
QuickGO|Chemistry/biology|A|D:rest-https|FREE_KEYLESS|https://www.ebi.ac.uk/QuickGO/api/example.html|src/provider-sweep4-20261231.ts
InterPro|Chemistry/biology|A|D:rest-https|FREE_KEYLESS|https://www.ebi.ac.uk/about/news/updates-from-data-resources/interpro-110-0-and-interproscan-6-a-re-engineered-pipeline-and-ai-ready-access-to-the-protein-universe/|src/provider-sweep4-20261231.ts
UCSC Genome Browser|Chemistry/biology|A|D:rest-https|FREE_KEYLESS|https://api.genome.ucsc.edu/FAQ/FAQdownloads.html|src/provider-sweep4-20261231.ts
MGnify|Chemistry/biology|A|D:rest-https|FREE_KEYLESS|https://www.ebi.ac.uk/metagenomics/api/v1/|src/provider-sweep4-20261231.ts
OceanOPS|Tides/ocean|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.ocean-ops.org/api/help/|src/provider-sweep5-20261231.ts
Argo GDAC|Tides/ocean|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://argo.ucsd.edu/data/data-from-gdacs/|src/provider-sweep5-20261231.ts
Raspberry Shake|Earthquakes/volcano|A|D:rest-https|FREE_WITH_LIMITS|https://manual.raspberryshake.org/fdsn.html|src/provider-sweep5-20261231.ts
CWFIS|Wildfire|A|C:wms-wmts|FREE_WITH_ATTRIBUTION|https://cwfis.cfs.nrcan.gc.ca/downloads/docs/en/how-tos/how-to-access-cwfis-data-services.pdf|src/provider-sweep5-20261231.ts
DEA Hotspots|Wildfire|A|C:wms-wmts|UNKNOWN|https://knowledge.dea.ga.gov.au/data/product/dea-hotspots/|src/provider-sweep5-20261231.ts
SILAM|Pollen|A|D:rest-https|UNKNOWN|https://thredds.silam.fmi.fi/thredds/catalog/catalog.html|src/provider-sweep5-20261231.ts
ARPANSA|UV index|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.arpansa.gov.au/our-services/monitoring/ultraviolet-radiation-monitoring/ultraviolet-radation-data-information|src/provider-sweep5-20261231.ts
WOUDC|UV index|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://woudc.org/en/news|src/provider-sweep5-20261231.ts
SSURGO|Soil|A|B:sql|FREE_KEYLESS|https://catalog.data.gov/dataset/soil-survey-geographic-database-ssurgo|src/provider-sweep5-20261231.ts
OpenLandMap|Soil|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://openlandmap.github.io/compiled-ess-point-data-sets/index.html|src/provider-sweep5-20261231.ts
WoSIS|Soil|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://docs.isric.org/globaldata/wosis/|src/provider-sweep5-20261231.ts
iSDAsoil|Soil|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.isda-africa.com/isdasoil/isdasoil-on-aws/|src/provider-sweep5-20261231.ts
WikiTree|Genealogy|A|D:rest-https|FREE_KEYLESS|https://www.wikitree.com/wiki/Help:App_Policies|src/provider-sweep5-20261231.ts
Chronicling America|Genealogy|A|D:rest-https|FREE_KEYLESS|https://libraryofcongress.github.io/data-exploration/loc.gov%20JSON%20API/Chronicling_America/README.html|src/provider-sweep5-20261231.ts
Open Drinks|Cocktails|A|D:rest-https|FREE_KEYLESS|https://opendrinks.io/|src/provider-sweep5-20261231.ts
Grand Comics Database|Comics/anime|A|D:rest-https|FREE_KEYLESS|https://github.com/GrandComicsDatabase/gcd-django/wiki/API|src/provider-sweep5-20261231.ts
Anime News Network|Comics/anime|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.animenewsnetwork.com/encyclopedia/api.php|src/provider-sweep5-20261231.ts
Icecast|Radio stations|A|D:rest-https|FREE_KEYLESS|https://www.icecast.org/docs/icecast-trunk/yp/|src/provider-sweep5-20261231.ts
KinoCheck|Movies/showtimes|A|D:api-keys|FREE_WITH_LIMITS|https://api.kinocheck.com/|src/provider-sweep5-20261231.ts
Federal Aviation Administration|Aviation charts|A|D:rest-https|FREE_KEYLESS|https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/|src/provider-sweep5-20261231.ts
Office of Coast Survey|Nautical charts|A|C:wms-wmts|FREE_KEYLESS|https://charts.noaa.gov/ENCs/ENCs.shtml|src/provider-sweep5-20261231.ts
Open Notify|ISS|A|D:rest-https|FREE_KEYLESS|https://www.open-notify.org/|src/provider-sweep5-20261231.ts
NEODyS|Asteroids|A|D:rest-https|FREE_KEYLESS|https://newton.spacedys.com/neodys/|src/provider-sweep5-20261231.ts
exoplanet.eu|Exoplanets|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://exoplanet.eu/home/|src/provider-sweep5-20261231.ts
Quotable|Quotes|A|D:rest-https|FREE_KEYLESS|https://github.com/lukePeavey/quotable|src/provider-sweep6-20261231.ts
ZenQuotes|Quotes|A|D:rest-https|FREE_WITH_LIMITS|https://zenquotes.io/|src/provider-sweep6-20261231.ts
Quote Garden|Quotes|A|D:rest-https|FREE_KEYLESS|https://pprathameshmore.github.io/QuoteGarden/|src/provider-sweep6-20261231.ts
icanhazdadjoke|Jokes|A|D:rest-https|FREE_KEYLESS|https://icanhazdadjoke.com/api|src/provider-sweep6-20261231.ts
Chuck Norris API|Jokes|A|D:rest-https|FREE_KEYLESS|https://api.chucknorris.io/|src/provider-sweep6-20261231.ts
Official Joke API|Jokes|A|D:rest-https|FREE_KEYLESS|https://official-joke-api.appspot.com/|src/provider-sweep6-20261231.ts
The Trivia API|Trivia|A|D:rest-https|FREE_KEYLESS|https://the-trivia-api.com/|src/provider-sweep6-20261231.ts
jService|Trivia|A|D:rest-https|FREE_KEYLESS|https://jservice.io/|src/provider-sweep6-20261231.ts
Flagpedia|Flags/emblems|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://flagpedia.net/|src/provider-sweep6-20261231.ts
FlagCDN|Flags/emblems|A|D:rest-https|FREE_KEYLESS|https://flagcdn.com/|src/provider-sweep6-20261231.ts
Country Flags API|Flags/emblems|A|D:rest-https|FREE_KEYLESS|https://flagsapi.com/|src/provider-sweep6-20261231.ts
UK Postcode API|Postcodes|A|D:rest-https|FREE_KEYLESS|https://api.postcodes.io/|src/provider-sweep6-20261231.ts
WorldTimeAPI|Time zones|A|D:rest-https|FREE_KEYLESS|https://worldtimeapi.org/|src/provider-sweep6-20261231.ts
TimeAPI.io|Time zones|A|D:rest-https|FREE_KEYLESS|https://timeapi.io/|src/provider-sweep6-20261231.ts
SSA Baby Names|Names/baby|A|D:rest-https|FREE_KEYLESS|https://www.ssa.gov/oact/babynames/|src/provider-sweep6-20261231.ts
Aztro|Horoscopes|A|D:rest-https|FREE_KEYLESS|https://aztro.sameerkumar.website/|src/provider-sweep6-20261231.ts
Tarot API|Tarot|A|D:rest-https|FREE_KEYLESS|https://tarotapi.dev/|src/provider-sweep6-20261231.ts
Bunny Fonts|Fonts|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://fonts.bunny.net/|src/provider-sweep6-20261231.ts
Fontshare|Fonts|A|D:rest-https|FREE_WITH_LIMITS|https://www.fontshare.com/|src/provider-sweep6-20261231.ts
Iconify|Icons|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://iconify.design/|src/provider-sweep6-20261231.ts
WebGradients|Gradients|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://webgradients.com/|src/provider-sweep6-20261231.ts
Texture Haven|Textures|A|D:rest-https|FREE_KEYLESS|https://polyhaven.com/textures|src/provider-sweep6-20261231.ts
3DTextures.me|Textures|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://3dtextures.me/|src/provider-sweep6-20261231.ts
TextureCan|Textures|A|D:rest-https|FREE_WITH_LIMITS|https://www.texturecan.com/|src/provider-sweep6-20261231.ts
ShareTextures|Textures|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.sharetextures.com/|src/provider-sweep6-20261231.ts
SoundBible|Sound effects|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://soundbible.com/|src/provider-sweep6-20261231.ts
99Sounds|Sound effects|A|D:rest-https|FREE_WITH_LIMITS|https://99sounds.org/|src/provider-sweep6-20261231.ts
Orange Free Sounds|Sound effects|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://orangefreesounds.com/|src/provider-sweep6-20261231.ts
Coverr|Stock photos/video|A|D:rest-https|FREE_WITH_LIMITS|https://coverr.co/|src/provider-sweep6-20261231.ts
Mixkit|Stock photos/video|A|D:rest-https|FREE_WITH_LIMITS|https://mixkit.co/|src/provider-sweep6-20261231.ts
StockSnap|Stock photos/video|A|D:rest-https|FREE_KEYLESS|https://stocksnap.io/|src/provider-sweep6-20261231.ts
unDraw|Illustrations|A|D:rest-https|FREE_WITH_LIMITS|https://undraw.co/illustrations|src/provider-sweep6-20261231.ts
Open Doodles|Illustrations|A|D:rest-https|FREE_KEYLESS|https://www.opendoodles.com/|src/provider-sweep6-20261231.ts
Humaaans|Illustrations|A|D:rest-https|FREE_WITH_LIMITS|https://www.humaaans.com/|src/provider-sweep6-20261231.ts
Storyset|Illustrations|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://storyset.com/|src/provider-sweep6-20261231.ts
EmojiHub|Emojis|A|D:rest-https|FREE_KEYLESS|https://emojihub.yurace.pro/|src/provider-sweep6-20261231.ts
Meme API|Memes|A|D:rest-https|FREE_KEYLESS|https://meme-api.com/|src/provider-sweep6-20261231.ts
MobilityData GBFS|Bike/scooter share|A|D:rest-https|FREE_KEYLESS|https://github.com/MobilityData/gbfs|src/provider-sweep7-20261231.ts
Nextbike|Bike/scooter share|A|D:rest-https|FREE_KEYLESS|https://www.nextbike.com|src/provider-sweep7-20261231.ts
Voi Technology|Bike/scooter share|A|D:rest-https|FREE_KEYLESS|https://www.voi.com|src/provider-sweep7-20261231.ts
Autobahn API|Traffic incidents|A|D:rest-https|FREE_KEYLESS|https://verkehr.autobahn.de|src/provider-sweep7-20261231.ts
Global Solar Atlas|Solar/rooftop|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://globalsolaratlas.info|src/provider-sweep7-20261231.ts
Forecast.Solar|Solar/rooftop|A|D:rest-https|FREE_WITH_LIMITS|https://forecast.solar|src/provider-sweep7-20261231.ts
Shelly|Smart home|A|D:rest-https|FREE_KEYLESS|https://shelly-api-docs.shelly.cloud|src/provider-sweep7-20261231.ts
MSRB EMMA|Bonds/treasuries|A|D:rest-https|FREE_KEYLESS|https://emma.msrb.org|src/provider-sweep7-20261231.ts
World Gold Council|Commodities/metals|A|D:rest-https|FREE_WITH_LIMITS|https://www.gold.org/goldhub/data/gold-prices|src/provider-sweep7-20261231.ts
ICANN Lookup|Domains/hosting|A|D:rest-https|FREE_KEYLESS|https://lookup.icann.org|src/provider-sweep7-20261231.ts
ChildCare.gov|Childcare/eldercare|A|D:rest-https|FREE_KEYLESS|https://childcare.gov|src/provider-sweep7-20261231.ts
NSOPW|Dating safety|A|D:rest-https|FREE_KEYLESS|https://www.nsopw.gov|src/provider-sweep7-20261231.ts
Desmos|Calculators|A|D:rest-https|FREE_KEYLESS|https://www.desmos.com/|src/provider-sweep7-20261231.ts
ConvertUnits|Calculators|A|D:rest-https|FREE_KEYLESS|https://www.convertunits.com/|src/provider-sweep7-20261231.ts
RapidTables|Calculators|A|D:rest-https|FREE_KEYLESS|https://www.rapidtables.com/|src/provider-sweep7-20261231.ts
MathWorld|Math/science reference|A|D:rest-https|FREE_KEYLESS|https://mathworld.wolfram.com/|src/provider-sweep7-20261231.ts
OEIS|Math/science reference|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://oeis.org/|src/provider-sweep7-20261231.ts
HyperPhysics|Math/science reference|A|D:rest-https|FREE_KEYLESS|https://hyperphysics.phy-astr.gsu.edu/|src/provider-sweep7-20261231.ts
musictheory.net|Music theory|A|D:rest-https|FREE_KEYLESS|https://www.musictheory.net/|src/provider-sweep7-20261231.ts
Photopea|Art/design tools|A|D:rest-https|FREEMIUM|https://www.photopea.com/|src/provider-sweep7-20261231.ts
DaFont|Art/design tools|A|D:rest-https|FREE_WITH_LIMITS|https://www.dafont.com/|src/provider-sweep7-20261231.ts
Histography|History timelines|A|D:rest-https|FREE_KEYLESS|https://histography.io/|src/provider-sweep7-20261231.ts
Webmineral|Rock/mineral|A|D:rest-https|FREE_KEYLESS|https://webmineral.com/|src/provider-sweep7-20261231.ts
Global Yield Gap Atlas|Agriculture/crops|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.globalyieldgap.org/coverage-and-data-download|src/provider-sweep8-20261231.ts
MapSPAM|Agriculture/crops|A|D:rest-https|FREE_KEYLESS|https://mapspam.info|src/provider-sweep8-20261231.ts
OpenFoodTox|Food safety/recalls|A|D:rest-https|FREE_KEYLESS|https://www.efsa.europa.eu/en/topics/topic/data|src/provider-sweep8-20261231.ts
MPAtlas|Marine/fishing/tides|A|D:rest-https|FREE_KEYLESS|https://mpatlas.org/|src/provider-sweep8-20261231.ts
SOCIB|Marine/fishing/tides|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.socib.es/data/data-repository/|src/provider-sweep8-20261231.ts
Transitous|Rail/transit|A|D:rest-https|FREE_WITH_LIMITS|https://transitous.org/api/|src/provider-sweep8-20261231.ts
OVapi|Rail/transit|A|D:rest-https|FREE_WITH_LIMITS|https://gtfs.ovapi.nl/|src/provider-sweep8-20261231.ts
NASA CNEOS|Space/satellites|A|D:rest-https|FREE_KEYLESS|https://ssd-api.jpl.nasa.gov/|src/provider-sweep8-20261231.ts
ACAPS|Climate/disasters|A|D:rest-https|FREE_KEYLESS|https://www.acaps.org/en/thematics/all-topics/inform-severity-index|src/provider-sweep8-20261231.ts
Berkeley Earth|Climate/disasters|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://berkeleyearth.org/data/|src/provider-sweep8-20261231.ts
HadCRUT|Climate/disasters|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://hadleyserver.metoffice.gov.uk/hadcrut5/|src/provider-sweep8-20261231.ts
HydroLAKES|Water/rivers|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.hydrosheds.org/products/hydrolakes|src/provider-sweep8-20261231.ts
WRI Aqueduct|Water/rivers|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.wri.org/data/aqueduct-global-maps-40-data|src/provider-sweep8-20261231.ts
AQUASTAT|Water/rivers|A|D:rest-https|FREE_KEYLESS|https://data.apps.fao.org/aquastat|src/provider-sweep8-20261231.ts
Vigicrues|Water/rivers|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.vigicrues.gouv.fr/|src/provider-sweep8-20261231.ts
What a Waste|Waste/recycling|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.worldbank.org/en/publication/what-a-waste|src/provider-sweep8-20261231.ts
OpenLitterMap|Waste/recycling|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://openlittermap.com|src/provider-sweep8-20261231.ts
AERONET|Air quality|A|D:rest-https|FREE_KEYLESS|https://aeronet.gsfc.nasa.gov/new_web/index.html|src/provider-sweep8-20261231.ts
Luchtmeetnet|Air quality|A|D:rest-https|FREE_WITH_LIMITS|https://api-docs.luchtmeetnet.nl/|src/provider-sweep8-20261231.ts
IPU Parline|Elections/voting|A|D:rest-https|FREE_KEYLESS|https://data.ipu.org|src/provider-sweep8-20261231.ts
M-Lab|Internet speed/outages|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.measurementlab.net|src/provider-sweep8-20261231.ts
NIST NVD|Cybersecurity/threat intel|A|D:rest-https|FREE_WITH_LIMITS|https://nvd.nist.gov|src/provider-sweep8-20261231.ts
nflverse|Sports scores/stats|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://github.com/nflverse|src/provider-sweep8-20261231.ts
Wolne Lektury|Books/comics/manga|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://wolnelektury.pl/api/|src/provider-sweep8-20261231.ts
dBooks|Books/comics/manga|A|D:rest-https|FREE_KEYLESS|https://www.dbooks.org/api/|src/provider-sweep8-20261231.ts
Standard Ebooks|Books/comics/manga|A|D:rest-https|FREE_KEYLESS|https://standardebooks.org/|src/provider-sweep8-20261231.ts
VNDB|Books/comics/manga|A|D:rest-https|FREE_WITH_LIMITS|https://vndb.org/|src/provider-sweep8-20261231.ts
Bangumi|Books/comics/manga|A|D:rest-https|FREE_WITH_LIMITS|https://api.bgm.tv/v0|src/provider-sweep8-20261231.ts
OpenGames|Games|A|D:rest-https|FREE_KEYLESS|https://www.open-source-games.com/api|src/provider-sweep8-20261231.ts
AmiiboAPI|Games|A|D:rest-https|FREE_KEYLESS|https://amiiboapi.com/|src/provider-sweep8-20261231.ts
Barter.VG|Games|A|D:rest-https|FREE_KEYLESS|https://github.com/bartervg/barter.vg/wiki|src/provider-sweep8-20261231.ts
Deckodex|Games|A|D:rest-https|FREE_KEYLESS|https://deckodex.com/developers|src/provider-sweep8-20261231.ts
RoleWeek|Jobs/careers/salaries|A|D:rest-https|FREE_KEYLESS|https://roleweek.com/jobs-api/|src/provider-sweep8-20261231.ts
Open Dictionary API|Translation/dictionaries|A|D:rest-https|FREE_KEYLESS|https://api.opendictionary.dev|src/provider-sweep8-20261231.ts
Openjam|Translation/dictionaries|A|D:rest-https|FREE_KEYLESS|https://github.com/amirj4m/openjam|src/provider-sweep8-20261231.ts
Pawsitive|Pets/veterinary|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://pawsitive.ca/api/|src/provider-sweep8-20261231.ts
Cat Facts|Pets/veterinary|A|D:rest-https|FREE_KEYLESS|https://catfact.ninja|src/provider-sweep8-20261231.ts
PlantSolve|Plants/gardening|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.plantsolve.com/developers/|src/provider-sweep8-20261231.ts
Rootfast|Plants/gardening|A|D:rest-https|FREE_KEYLESS|https://api.rootfast.org/v1/docs|src/provider-sweep8-20261231.ts
TreeMax|Plants/gardening|A|D:rest-https|FREE_KEYLESS|https://treemax.app/developers|src/provider-sweep8-20261231.ts
OpenAIRE|Research/academic|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://connect.openaire.eu/support/apis.html|src/provider-sweep9-20261231.ts
bioRxiv|Research/academic|A|D:rest-https|FREE_KEYLESS|https://api.biorxiv.org/|src/provider-sweep9-20261231.ts
Gallica|Libraries/archives|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://api.bnf.fr/fr/api-sru-catalogue-general|src/provider-sweep9-20261231.ts
Statens Museum for Kunst|Museums/culture|A|D:rest-https|FREE_KEYLESS|https://open.smk.dk/en/|src/provider-sweep9-20261231.ts
Walters Art Museum|Museums/culture|A|D:rest-https|FREE_KEYLESS|https://api.thewalters.org/|src/provider-sweep9-20261231.ts
MyHealthfinder API|Health/wellness tools|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://odphp.health.gov/our-work/national-health-initiatives/health-literacy/consumer-health-content/free-web-content/api-developers|src/provider-sweep9-20261231.ts
NIH RePORTER API|Health/wellness tools|A|D:rest-https|FREE_KEYLESS|https://api.reporter.nih.gov/|src/provider-sweep9-20261231.ts
FuelEconomy.gov|Automotive|A|D:rest-https|FREE_KEYLESS|https://www.fueleconomy.gov/feg/ws/|src/provider-sweep9-20261231.ts
Hebcal API|Religion/community|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.hebcal.com/home/developer-apis|src/provider-sweep9-20261231.ts
Aladhan API|Religion/community|A|D:rest-https|FREE_KEYLESS|https://aladhan.com/calculation-methods|src/provider-sweep9-20261231.ts
Open Legal Data|Legal/courts tools|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://de.openlegaldata.io/|src/provider-sweep10-20261231.ts
Oyez|Legal/courts tools|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.oyez.org/|src/provider-sweep10-20261231.ts
UK Parliament|Government/civic|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://developer.parliament.uk/|src/provider-sweep10-20261231.ts
CAISO|Energy/grid|A|D:rest-https|FREE_KEYLESS|https://www.caiso.com/documents/oasisapispecification.pdf|src/provider-sweep10-20261231.ts
Flood Monitoring API|Water/waste|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://environment.data.gov.uk/flood-monitoring/doc/reference|src/provider-sweep10-20261231.ts
Hydrology API|Water/waste|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://environment.data.gov.uk/hydrology/doc/reference|src/provider-sweep10-20261231.ts
Envirofacts|Water/waste|A|D:rest-https|FREE_KEYLESS|https://www.epa.gov/data/application-programming-interface-api|src/provider-sweep10-20261231.ts
Small-Body Database|Space/satellite|A|D:rest-https|FREE_KEYLESS|https://ssd-api.jpl.nasa.gov/doc/sbdb.html|src/provider-sweep10-20261231.ts
Planetary Data System|Space/satellite|A|D:rest-https|FREE_KEYLESS|https://pds.nasa.gov/datasearch/keyword-search/|src/provider-sweep10-20261231.ts
Coral Reef Watch|Ocean/marine|A|D:rest-https|FREE_KEYLESS|https://coralreefwatch.noaa.gov/product/index.php|src/provider-sweep10-20261231.ts
National Phenology Network|Agriculture/food production|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.usanpn.org/data/code|src/provider-sweep10-20261231.ts
Macrostrat|Forestry/mining|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://Macrostrat.org/docs/data-services|src/provider-sweep10-20261231.ts
British Geological Survey|Forestry/mining|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.api.gov.uk/bgs/bgs-opengeoscience-ogcapi-server/|src/provider-sweep10-20261231.ts
VATSIM|Aviation ops|A|D:rest-https|FREE_KEYLESS|https://vatsim.dev/services/apis/|src/provider-sweep10-20261231.ts
HexDB|Aviation ops|A|D:rest-https|FREE_WITH_LIMITS|https://hexdb.io/|src/provider-sweep10-20261231.ts
gnomAD|Genomics/biotech|A|D:rest-https|FREE_KEYLESS|https://gnomad.broadinstitute.org/|src/provider-sweep10-20261231.ts
ClinVar|Genomics/biotech|A|D:rest-https|FREE_KEYLESS|https://www.ncbi.nlm.nih.gov/clinvar/docs/programmatic_access/|src/provider-sweep10-20261231.ts
PharmGKB|Pharma/clinical|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://api.clinpgx.org/|src/provider-sweep10-20261231.ts
Ogimet|Weather/climate|A|D:rest-https|FREE_WITH_LIMITS|https://www.ogimet.com/getsynop_help.phtml.en|src/provider-sweep11-20270101.ts
BookBrainz|Books/publishing|A|D:rest-https|FREE_KEYLESS|https://bookbrainz.org/about|src/provider-sweep11-20270101.ts
Open311|Civic/government|A|D:rest-https|FREE_KEYLESS|https://wiki.open311.org/GeoReport_v2.1_Draft/|src/provider-sweep12-20270101.ts
SeeClickFix|Civic/government|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://dev.seeclickfix.com/|src/provider-sweep12-20270101.ts
CAISO OASIS|Energy/utilities|A|D:rest-https|FREE_KEYLESS|https://www.caiso.com/documents/oasisapispecification.pdf|src/provider-sweep12-20270101.ts
CUAHSI|Water/environment|A|D:rest-https|FREE_KEYLESS|https://www.cuahsi.org/data-services/hydrologic-information-system|src/provider-sweep12-20270101.ts
Where The ISS At|Space/astronomy|A|D:rest-https|FREE_KEYLESS|https://wheretheiss.at/w/developer|src/provider-sweep12-20270101.ts
SDSS SkyServer|Space/astronomy|A|D:rest-https|FREE_WITH_LIMITS|https://casjobs.sdss.org/dr18/Support/Api|src/provider-sweep12-20270101.ts
PANGAEA|Ocean/marine|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.pangaea.de/about/services.php|src/provider-sweep12-20270101.ts
SOCAT|Ocean/marine|A|D:rest-https|FREE_WITH_ATTRIBUTION|https://socat.info/index.php/version-2026/|src/provider-sweep12-20270101.ts
Integrated Ocean Observing System|Ocean/marine|A|D:rest-https|FREE_KEYLESS|https://erddap.ioos.us/erddap/rest.html|src/provider-sweep12-20270101.ts
Globescope|World Globe/maps/cameras|F|C:hls|SELF_HOSTABLE|https://github.com/thevibegarage/globescope|src/provider-sweep-20261231.ts
OpenTrafficCamMap|World Globe/maps/cameras|F|C:hls|SELF_HOSTABLE|https://github.com/AidanWelch/OpenTrafficCamMap|src/provider-sweep-20261231.ts
VersaTiles|World Globe/maps/cameras|F|D:rest-https|SELF_HOSTABLE|https://versatiles.org/|src/provider-sweep-20261231.ts
Crypto Vision|Crypto/DEX|F|D:rest-https|SELF_HOSTABLE|https://github.com/nirholas/crypto-vision|src/provider-sweep-20261231.ts
Medusa|Earnings/commerce|F|D:rest-https|SELF_HOSTABLE|https://medusajs.com/kb/migrations-and-platforms/medusa-vs-shopify|src/provider-sweep-20261231.ts
Saleor|Earnings/commerce|F|A:GRAPHQL|SELF_HOSTABLE|https://saleor.io/open-source|src/provider-sweep-20261231.ts
Vendure|Earnings/commerce|F|A:GRAPHQL|SELF_HOSTABLE|https://vendure.io/core|src/provider-sweep-20261231.ts
WooCommerce|Earnings/commerce|F|D:api-keys|SELF_HOSTABLE|https://developer.woocommerce.com/docs/apis/rest-api/|src/provider-sweep-20261231.ts
Sylius|Earnings/commerce|F|D:rest-https|SELF_HOSTABLE|https://old-docs.sylius.com/en/1.6/book/introduction/introduction.html|src/provider-sweep-20261231.ts
MuseTalk|Voice/avatar|F|D:rest-https|SELF_HOSTABLE|https://github.com/TMElyralab/MuseTalk|src/provider-sweep-20261231.ts
Casdoor|Identity/security|F|E:oidc|SELF_HOSTABLE|https://github.com/casdoor/casdoor|src/provider-sweep-20261231.ts
OpenFGA|Identity/security|F|D:rest-https|SELF_HOSTABLE|https://github.com/openfga/openfga|src/provider-sweep-20261231.ts
Kiwix|Encyclopedia/knowledge|F|D:rest-https|SELF_HOSTABLE|https://get.kiwix.org/en/faq/|src/provider-sweep-20261231.ts
ownCloud|Files/productivity|F|D:rest-https|SELF_HOSTABLE|https://github.com/owncloud/ocis|src/provider-sweep-20261231.ts
Gotenberg|Files/productivity|F|D:rest-https|SELF_HOSTABLE|https://gotenberg.dev/docs/about|src/provider-sweep-20261231.ts
ONLYOFFICE Docs|Files/productivity|F|D:rest-https|SELF_HOSTABLE|https://www.onlyoffice.com/compare-editions|src/provider-sweep-20261231.ts
Etherpad|Files/productivity|F|D:rest-https|SELF_HOSTABLE|https://etherpad.org/docs/httpAPI|src/provider-sweep-20261231.ts
CryptPad|Files/productivity|F|D:rest-https|SELF_HOSTABLE|https://cryptpad.org|src/provider-sweep-20261231.ts
AFFiNE|Files/productivity|F|D:rest-https|SELF_HOSTABLE|https://affine.pro/self-host|src/provider-sweep-20261231.ts
rclone|Files/productivity|F|B:sftp|SELF_HOSTABLE|https://rclone.org/docs/|src/provider-sweep-20261231.ts
Radicale|Files/productivity|F|D:rest-https|SELF_HOSTABLE|https://radicale.org/v3.html|src/provider-sweep-20261231.ts
farmOS|Agriculture/food|F|D:rest-https|SELF_HOSTABLE|https://github.com/farmOS/farmOS|src/provider-sweep2-20261231.ts
OpenCPN|Maritime/aviation|F|E:ais|SELF_HOSTABLE|https://github.com/opencpn/OpenCPN|src/provider-sweep2-20261231.ts
Promptfoo|AI models/tools|F|D:rest-https|SELF_HOSTABLE|https://www.promptfoo.dev/docs/intro|src/provider-sweep2-20261231.ts
GoToSocial|Messaging/social federation|F|E:activitypub|SELF_HOSTABLE|https://docs.gotosocial.org/|src/provider-sweep2-20261231.ts
BookWyrm|Messaging/social federation|F|E:activitypub|SELF_HOSTABLE|https://github.com/bookwyrm-social/bookwyrm|src/provider-sweep2-20261231.ts
SimpleX|Messaging/social federation|F|F:tcp-raw|SELF_HOSTABLE|https://SimpleX.chat/docs/server.html|src/provider-sweep2-20261231.ts
Delta Chat|Messaging/social federation|F|E:smtp|SELF_HOSTABLE|https://delta.chat|src/provider-sweep2-20261231.ts
Helicone|Bots/brains|F|D:rest-https|SELF_HOSTABLE|https://docs.helicone.ai/getting-started/self-host/overview|src/provider-sweep3-thin-20261231.ts
LanceDB|Bots/brains|F|B:sql|SELF_HOSTABLE|https://github.com/lancedb/lancedb|src/provider-sweep3-thin-20261231.ts
SGLang|Bots/brains|F|D:rest-https|SELF_HOSTABLE|https://docs.sglang.io/docs/get-started/install|src/provider-sweep3-thin-20261231.ts
DHIS2|Health|F|D:rest-https|SELF_HOSTABLE|https://docs.dhis2.org/en/full/develop/dhis-core-version-240/developer-manual.html|src/provider-sweep3-thin-20261231.ts
HAPI FHIR|Health|F|D:rest-https|SELF_HOSTABLE|https://github.com/hapifhir/hapi-fhir-jpaserver-starter|src/provider-sweep3-thin-20261231.ts
StatsBomb Open Data|Sports-entertainment|F|D:rest-https|FREE_WITH_ATTRIBUTION|https://github.com/hudl/open-data|src/provider-sweep3-thin-20261231.ts
FastF1|Sports-entertainment|F|D:rest-https|SELF_HOSTABLE|https://github.com/theoehrly/fast-f1|src/provider-sweep3-thin-20261231.ts
Akkoma|Communication-social|F|E:activitypub|SELF_HOSTABLE|https://docs.akkoma.dev/stable/|src/provider-sweep3-thin-20261231.ts
Apprise|Communication-social|F|D:rest-https|SELF_HOSTABLE|https://github.com/caronc/apprise|src/provider-sweep3-thin-20261231.ts
Gotify|Communication-social|F|D:websocket|SELF_HOSTABLE|https://github.com/gotify/server|src/provider-sweep3-thin-20261231.ts
Misskey|Communication-social|F|E:activitypub|SELF_HOSTABLE|https://misskey-hub.net/|src/provider-sweep3-thin-20261231.ts
PocketBase|Code-dev|F|D:rest-https|SELF_HOSTABLE|https://pocketbase.io/docs/authentication/|src/provider-sweep3-thin-20261231.ts
SigNoz|Code-dev|F|D:rest-https|SELF_HOSTABLE|https://signoz.io/blog/open-source-datadog-alternative/|src/provider-sweep3-thin-20261231.ts
Xata|Code-dev|F|B:sql|SELF_HOSTABLE|https://xata.io/blog/xata-is-now-open-source/|src/provider-sweep3-thin-20261231.ts
Open Foris|Forests|F|D:rest-https|SELF_HOSTABLE|https://www.openforis.org/openforis_portfolio/|src/provider-sweep4-20261231.ts
IfcOpenShell|Construction|F|D:rest-https|SELF_HOSTABLE|https://github.com/IfcOpenShell/IfcOpenShell|src/provider-sweep4-20261231.ts
Ushahidi|Emergency/disaster|F|D:rest-https|SELF_HOSTABLE|https://www.ushahidi.com/features|src/provider-sweep4-20261231.ts
Foodish API|Recipes/food|F|D:rest-https|FREE_KEYLESS|https://github.com/surhud004/Foodish|src/provider-sweep4-20261231.ts
Growstuff|Plants|F|D:rest-https|FREE_KEYLESS|https://www.growstuff.org/support|src/provider-sweep4-20261231.ts
Aladin Lite|Astronomy|F|D:rest-https|SELF_HOSTABLE|https://cds-astro.github.io/aladin-lite/Aladin.js.html|src/provider-sweep4-20261231.ts
Glottolog|Linguistics|F|D:rest-https|FREE_WITH_ATTRIBUTION|https://glottolog.org/|src/provider-sweep4-20261231.ts
Lexibank|Linguistics|F|D:rest-https|FREE_WITH_ATTRIBUTION|https://lexibank.clld.org|src/provider-sweep4-20261231.ts
PHOIBLE|Linguistics|F|D:rest-https|FREE_WITH_ATTRIBUTION|https://phoible.org/download|src/provider-sweep4-20261231.ts
Grambank|Linguistics|F|D:rest-https|FREE_WITH_ATTRIBUTION|https://github.com/grambank/grambank|src/provider-sweep4-20261231.ts
Universal Dependencies|Linguistics|F|D:rest-https|FREE_WITH_LIMITS|https://universaldependencies.org/contributing/licensing.html|src/provider-sweep4-20261231.ts
CLDR|Linguistics|F|D:rest-https|FREE_WITH_ATTRIBUTION|https://cldr.unicode.org/downloads/cldr-49|src/provider-sweep4-20261231.ts
Argos Translate|Linguistics|F|D:rest-https|SELF_HOSTABLE|https://github.com/argosopentech/argos-translate|src/provider-sweep4-20261231.ts
fastText|Linguistics|F|D:rest-https|FREE_WITH_ATTRIBUTION|https://fasttext.cc/docs/en/pretrained-vectors.html|src/provider-sweep4-20261231.ts
axe-core|Accessibility|F|D:rest-https|SELF_HOSTABLE|https://github.com/dequelabs/axe-core|src/provider-sweep4-20261231.ts
Pa11y|Accessibility|F|D:rest-https|SELF_HOSTABLE|https://github.com/pa11y/pa11y|src/provider-sweep4-20261231.ts
Ace by DAISY|Accessibility|F|D:rest-https|SELF_HOSTABLE|https://github.com/daisy/ace|src/provider-sweep4-20261231.ts
Thorium Reader|Accessibility|F|D:rest-https|SELF_HOSTABLE|https://thorium.edrlab.org/en/th3/_print/|src/provider-sweep4-20261231.ts
GRIN-Global|Seeds/gardening|F|D:rest-https|SELF_HOSTABLE|https://www.grin-global.org/docs/gg_what_is_GG_2pp.pdf|src/provider-sweep5-20261231.ts
Bar Assistant|Cocktails|F|D:rest-https|SELF_HOSTABLE|https://docs.barassistant.app/|src/provider-sweep5-20261231.ts
Vassal Engine|Board games|F|D:rest-https|SELF_HOSTABLE|https://vassalengine.org/doc/3.8.0/ReferenceManual/Concepts.html|src/provider-sweep5-20261231.ts
gPodder|Podcasts|F|D:rest-https|SELF_HOSTABLE|https://gpodder.net/|src/provider-sweep5-20261231.ts
AzuraCast|Radio stations|F|D:api-keys|SELF_HOSTABLE|https://azuracast.com/docs/|src/provider-sweep5-20261231.ts
XMLTV|TV guides|F|D:rest-https|SELF_HOSTABLE|https://github.com/XMLTV/xmltv|src/provider-sweep5-20261231.ts
iptv-org|TV guides|F|D:rest-https|SELF_HOSTABLE|https://github.com/iptv-org/epg|src/provider-sweep5-20261231.ts
KeepTrack|Satellite tracking|F|D:rest-https|SELF_HOSTABLE|https://keeptrack.space/features|src/provider-sweep5-20261231.ts
Open Exoplanet Catalogue|Exoplanets|F|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.openexoplanetcatalogue.com/|src/provider-sweep5-20261231.ts
libphonenumber|Phone codes|F|D:rest-https|SELF_HOSTABLE|https://github.com/google/libphonenumber|src/provider-sweep6-20261231.ts
IANA Time Zone Database|Time zones|F|D:rest-https|FREE_KEYLESS|https://www.iana.org/time-zones|src/provider-sweep6-20261231.ts
Fontsource|Fonts|F|D:rest-https|SELF_HOSTABLE|https://fontsource.org/|src/provider-sweep6-20261231.ts
Tabler Icons|Icons|F|D:rest-https|SELF_HOSTABLE|https://tabler.io/icons|src/provider-sweep6-20261231.ts
Heroicons|Icons|F|D:rest-https|SELF_HOSTABLE|https://heroicons.com/|src/provider-sweep6-20261231.ts
Phosphor Icons|Icons|F|D:rest-https|SELF_HOSTABLE|https://phosphoricons.com/|src/provider-sweep6-20261231.ts
Remix Icon|Icons|F|D:rest-https|SELF_HOSTABLE|https://remixicon.com/|src/provider-sweep6-20261231.ts
Simple Icons|Icons|F|D:rest-https|SELF_HOSTABLE|https://simpleicons.org/|src/provider-sweep6-20261231.ts
uiGradients|Gradients|F|D:rest-https|SELF_HOSTABLE|https://uigradients.com/|src/provider-sweep6-20261231.ts
OpenMoji|Emojis|F|D:rest-https|SELF_HOSTABLE|https://openmoji.org/|src/provider-sweep6-20261231.ts
Twemoji|Emojis|F|D:rest-https|SELF_HOSTABLE|https://github.com/twitter/twemoji|src/provider-sweep6-20261231.ts
Noto Emoji|Emojis|F|D:rest-https|SELF_HOSTABLE|https://github.com/googlefonts/noto-emoji|src/provider-sweep6-20261231.ts
Memegen|Memes|F|D:rest-https|SELF_HOSTABLE|https://memegen.link/|src/provider-sweep6-20261231.ts
ParkAPI|Parking data|F|D:rest-https|SELF_HOSTABLE|https://github.com/ParkenDD/park-api-v3|src/provider-sweep7-20261231.ts
Philips Hue|Smart home|F|D:rest-https|FREE_WITH_LIMITS|https://developers.meethue.com|src/provider-sweep7-20261231.ts
AnkiWeb|Flashcards/study|F|D:rest-https|SELF_HOSTABLE|https://apps.ankiweb.net/|src/provider-sweep7-20261231.ts
MuseScore|Music theory|F|D:rest-https|SELF_HOSTABLE|https://musescore.org/|src/provider-sweep7-20261231.ts
TimelineJS|History timelines|F|D:rest-https|SELF_HOSTABLE|https://timeline.knightlab.com/|src/provider-sweep7-20261231.ts
AquaCrop|Agriculture/crops|F|D:rest-https|SELF_HOSTABLE|https://www.fao.org/aquacrop/software/|src/provider-sweep8-20261231.ts
WebODM|Aviation/drones/airports|F|D:rest-https|SELF_HOSTABLE|https://webodm.org|src/provider-sweep8-20261231.ts
MOTIS|Rail/transit|F|D:rest-https|SELF_HOSTABLE|https://github.com/motis-project/motis|src/provider-sweep8-20261231.ts
TinyGS|Space/satellites|F|D:rest-https|SELF_HOSTABLE|https://tinygs.com|src/provider-sweep8-20261231.ts
Orekit|Space/satellites|F|D:rest-https|SELF_HOSTABLE|https://gitlab.orekit.org|src/provider-sweep8-20261231.ts
Translateer|Translation/dictionaries|F|D:rest-https|SELF_HOSTABLE|https://github.com/songkeys/translateer|src/provider-sweep8-20261231.ts
UniversalSpeech|Accessibility|F|D:rest-https|SELF_HOSTABLE|https://github.com/qtnc/UniversalSpeech|src/provider-sweep8-20261231.ts
Accessible Output 3|Accessibility|F|D:rest-https|SELF_HOSTABLE|https://github.com/lower-elements/accessible_output3|src/provider-sweep8-20261231.ts
SuiteCRM|CRM/marketing|F|D:rest-https|SELF_HOSTABLE|https://docs.suitecrm.com/admin/installation-guide/downloading-installing/|src/provider-sweep9-20261231.ts
PrestaShop|Ecommerce/shipping tools|F|D:rest-https|SELF_HOSTABLE|https://github.com/PrestaShop/PrestaShop|src/provider-sweep9-20261231.ts
Moodle|Education/courses|F|D:api-keys|SELF_HOSTABLE|https://supportus.moodle.com/support/solutions/articles/80001016973|src/provider-sweep9-20261231.ts
Omeka|Libraries/archives|F|D:api-keys|SELF_HOSTABLE|https://omeka.org/classic/docs/Admin/Settings/API_Settings/|src/provider-sweep9-20261231.ts
Koha|Libraries/archives|F|D:oauth2|SELF_HOSTABLE|https://kohasolutions.com/knowledge-base/koha-rest-api-key|src/provider-sweep9-20261231.ts
Friendica|Social/community tools|F|D:rest-https|SELF_HOSTABLE|https://wiki.friendi.ca/_export/xhtml/docs/api-authentication|src/provider-sweep9-20261231.ts
Hubzilla|Social/community tools|F|D:rest-https|SELF_HOSTABLE|https://hubzilla.org/cloud/documentation_latest/en/print.html|src/provider-sweep9-20261231.ts
Pleroma|Social/community tools|F|D:oauth2|SELF_HOSTABLE|https://docs.pleroma.social/backend/|src/provider-sweep9-20261231.ts
WriteFreely|Social/community tools|F|D:api-keys|SELF_HOSTABLE|https://developers.write.as/docs/api/|src/provider-sweep9-20261231.ts
PX4|Robotics/drones|F|D:rest-https|SELF_HOSTABLE|https://px4.io/|src/provider-sweep10-20261231.ts
ArduPilot|Robotics/drones|F|D:rest-https|SELF_HOSTABLE|https://ardupilot.org/|src/provider-sweep10-20261231.ts
Hubitat|IoT/smart home|F|D:api-keys|UNKNOWN|https://docs2.hubitat.com/en/apps/maker-api|src/provider-sweep10-20261231.ts
FarmBot|Gardening/plants|F|D:api-keys|SELF_HOSTABLE|https://developer.farm.bot/v8/Documentation/web-app/rest-api|src/provider-sweep10-20261231.ts
Shopware|Retail/ecommerce tools|F|D:oauth2|SELF_HOSTABLE|https://developer.shopware.com/docs/guides/development/integrations-api/auth-api-requests.html|src/provider-sweep11-20270101.ts
Bagisto|Retail/ecommerce tools|F|D:api-keys|SELF_HOSTABLE|https://api-docs.bagisto.com/api/authentication|src/provider-sweep11-20270101.ts
Hoppscotch|Developer tools|F|D:rest-https|SELF_HOSTABLE|https://hoppscotch.io/|src/provider-sweep11-20270101.ts
SurrealDB|Databases/data infra|F|D:rest-https|SELF_HOSTABLE|https://surrealdb.com/pricing|src/provider-sweep11-20270101.ts
Directus|Databases/data infra|F|D:rest-https|SELF_HOSTABLE|https://directus.io/pricing|src/provider-sweep11-20270101.ts
Weblate|Translation/language|F|D:api-keys|SELF_HOSTABLE|https://docs.weblate.org/en/latest/api.html|src/provider-sweep11-20270101.ts
FixMyStreet|Civic/government|F|D:rest-https|SELF_HOSTABLE|https://fixmystreet.org/customising/integration/|src/provider-sweep12-20270101.ts
HydroServer|Water/environment|F|D:api-keys|SELF_HOSTABLE|https://hydroserver.org/references/hydroserver-apis.html|src/provider-sweep12-20270101.ts
SuperTokens|Identity/auth|F|D:rest-https|SELF_HOSTABLE|https://supertokens.com/blog/auth0-alternatives|src/provider-sweep12-20270101.ts
FusionAuth|Identity/auth|F|D:rest-https|SELF_HOSTABLE|https://fusionauth.io/pricing|src/provider-sweep12-20270101.ts
OpenClinica|Pharma/clinical|F|D:rest-https|SELF_HOSTABLE|https://www.openclinica.com/get-free-community-edition-software/|src/provider-sweep12-20270101.ts
Find Case Law|Legal/court|G|D:rest-https|FREE_WITH_LIMITS|https://caselaw.nationalarchives.gov.uk/what-you-can-do-freely|src/provider-sweep4-20261231.ts
PATENTSCOPE|Patents/IP|G|D:rest-https|FREEMIUM|https://www.wipo.int/en/web/patentscope/data/terms_patentscope|src/provider-sweep4-20261231.ts
Global Brand Database|Trademarks|G|D:rest-https|FREE_WITH_LIMITS|https://www.wipo.int/en/web/global-brand-database/terms_and_conditions|src/provider-sweep4-20261231.ts
NAIC|Insurance data|G|D:rest-https|UNKNOWN|https://content.naic.org/industry/serff/data-hosting|src/provider-sweep4-20261231.ts
OpenSecrets|Elections|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.opensecrets.org/open-data/bulk-data|src/provider-sweep4-20261231.ts
GRDC|Water|G|D:rest-https|FREE_WITH_LIMITS|https://grdc.bafg.de/data/data_portal_guide/|src/provider-sweep4-20261231.ts
ForestPlots.net|Forests|G|D:rest-https|FREE_WITH_LIMITS|https://forestplots.net/en/join-forestplots/working-with-data|src/provider-sweep4-20261231.ts
i-Tree|Forests|G|D:rest-https|FREE_WITH_LIMITS|https://research.fs.usda.gov/products/dataandtools/i-tree|src/provider-sweep4-20261231.ts
SEPAL|Forests|G|D:rest-https|FREE_WITH_LIMITS|https://docs.sepal.io/en/latest/setup/register.html|src/provider-sweep4-20261231.ts
FishStatJ|Fisheries|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.fao.org/fishery/statistics/software/fishstatj/en|src/provider-sweep4-20261231.ts
EM-DAT|Emergency/disaster|G|D:rest-https|FREE_WITH_LIMITS|https://doc.emdat.be/docs/data-accessibility/|src/provider-sweep4-20261231.ts
DesInventar|Emergency/disaster|G|D:rest-https|FREE_WITH_LIMITS|https://www.desinventar.net/|src/provider-sweep4-20261231.ts
Plants of the World Online|Plants|G|D:rest-https|FREE_KEYLESS|https://powo.science.kew.org/about/|src/provider-sweep4-20261231.ts
WordNet|Linguistics|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://wordnet.princeton.edu/license-and-commercial-use|src/provider-sweep4-20261231.ts
Common Voice|Linguistics|G|D:rest-https|FREE_KEYLESS|https://commonvoice.mozilla.org/oc/datasets|src/provider-sweep4-20261231.ts
Spread the Sign|Accessibility|G|D:rest-https|FREEMIUM|https://spreadthesign.com/en.nz/about/|src/provider-sweep4-20261231.ts
Signing Savvy|Accessibility|G|D:rest-https|FREEMIUM|https://www.signingsavvy.com/features|src/provider-sweep4-20261231.ts
Color Oracle|Accessibility|G|D:rest-https|SELF_HOSTABLE|https://www.colororacle.org/manualmac.html|src/provider-sweep4-20261231.ts
ESWD|Weather radar/satellite|G|D:rest-https|FREE_WITH_LIMITS|https://eswd.eu/en/signup|src/provider-sweep5-20261231.ts
PHIVOLCS|Earthquakes/volcano|G|D:rest-https|FREE_KEYLESS|https://www.phivolcs.dost.gov.ph|src/provider-sweep5-20261231.ts
Kandilli|Earthquakes/volcano|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.koeri.boun.edu.tr/scripts/lst0.asp|src/provider-sweep5-20261231.ts
MIROVA|Earthquakes/volcano|G|D:rest-https|UNKNOWN|https://www.mirovaweb.it/NRT/about.php|src/provider-sweep5-20261231.ts
InciWeb|Wildfire|G|D:rest-https|FREE_KEYLESS|https://inciweb.wildfire.gov/|src/provider-sweep5-20261231.ts
Polleninfo|Pollen|G|D:rest-https|UNKNOWN|https://www.polleninfo.org|src/provider-sweep5-20261231.ts
Atmo France|Pollen|G|D:rest-https|FREE_KEYLESS|https://www.pollens.fr/|src/provider-sweep5-20261231.ts
ESDAC|Soil|G|D:rest-https|FREE_WITH_LIMITS|https://esdac.jrc.ec.europa.eu/resource-type/datasets|src/provider-sweep5-20261231.ts
USDA PLANTS|Seeds/gardening|G|D:rest-https|FREE_KEYLESS|https://plants.sc.egov.usda.gov/help|src/provider-sweep5-20261231.ts
Seed Savers Exchange|Seeds/gardening|G|D:rest-https|FREE_WITH_LIMITS|https://seedsavers.org/preservation/|src/provider-sweep5-20261231.ts
International Bartenders Association|Cocktails|G|D:rest-https|FREE_KEYLESS|https://iba-world.com/cocktails/|src/provider-sweep5-20261231.ts
Kindred Cocktails|Cocktails|G|D:rest-https|FREE_KEYLESS|https://kindredcocktails.com/|src/provider-sweep5-20261231.ts
Board Game Arena|Board games|G|D:rest-https|FREEMIUM|https://en.boardgamearena.com/?sp=1jcfu6|src/provider-sweep5-20261231.ts
Tabletopia|Board games|G|D:rest-https|FREEMIUM|https://help.tabletopia.com/knowledge-base/main-tabletopia-concepts/|src/provider-sweep5-20261231.ts
Ludopedia|Board games|G|D:rest-https|UNKNOWN|https://ludopedia.com.br/|src/provider-sweep5-20261231.ts
Radio Garden|Radio stations|G|D:rest-https|FREE_WITH_LIMITS|https://radio.garden|src/provider-sweep5-20261231.ts
Streema|Radio stations|G|D:rest-https|FREE_WITH_LIMITS|https://streema.com/about/|src/provider-sweep5-20261231.ts
FestivalNet|Festivals|G|D:rest-https|FREEMIUM|https://direct.festivalnet.com/|src/provider-sweep5-20261231.ts
Music Festival Wizard|Festivals|G|D:rest-https|FREE_WITH_LIMITS|https://www.musicfestivalwizard.com/festival-guide/north-america/|src/provider-sweep5-20261231.ts
See Tickets|Festivals|G|D:rest-https|UNKNOWN|https://www.seetickets.com|src/provider-sweep5-20261231.ts
Race Roster|Marathons/races|G|D:rest-https|UNKNOWN|https://raceroster.com|src/provider-sweep5-20261231.ts
World Athletics|Marathons/races|G|D:rest-https|FREE_KEYLESS|https://worldathletics.org|src/provider-sweep5-20261231.ts
parkrun|Marathons/races|G|D:rest-https|FREE_KEYLESS|https://www.parkrun.org.uk/|src/provider-sweep5-20261231.ts
UltraSignup|Marathons/races|G|D:rest-https|FREE_WITH_LIMITS|https://trailhead.ultrasignup.com/races/registration-opens-2027/|src/provider-sweep5-20261231.ts
eRegulations|Fishing/hunting regs|G|D:rest-https|FREE_WITH_LIMITS|https://www.eregulations.com/southcarolina/fishing|src/provider-sweep5-20261231.ts
Fishbrain|Fishing/hunting regs|G|D:rest-https|FREEMIUM|https://www.fishbrain.com/|src/provider-sweep5-20261231.ts
U.S. Fish & Wildlife Service|Fishing/hunting regs|G|D:rest-https|FREE_KEYLESS|https://www.fws.gov/locations/bosque-del-apache-national-wildlife-refuge/hunting|src/provider-sweep5-20261231.ts
The Dyrt|Camping/parks|G|D:rest-https|FREEMIUM|https://thedyrt.com/|src/provider-sweep5-20261231.ts
Parks Canada|Camping/parks|G|D:rest-https|FREE_WITH_LIMITS|https://parks.canada.ca/voyage-travel/reserve|src/provider-sweep5-20261231.ts
AllTrails|Trails|G|D:rest-https|FREEMIUM|https://www.alltrails.com/|src/provider-sweep5-20261231.ts
OpenSnow|Ski|G|D:rest-https|FREEMIUM|https://opensnow.com/subscription|src/provider-sweep5-20261231.ts
Surf-Forecast|Surf|G|D:rest-https|FREE_WITH_LIMITS|https://www.surf-forecast.com/|src/provider-sweep5-20261231.ts
Swellnet|Surf|G|D:rest-https|FREEMIUM|https://www.swellnet.com/|src/provider-sweep5-20261231.ts
PADI|Diving|G|D:rest-https|FREEMIUM|https://www.padi.com/explore/|src/provider-sweep5-20261231.ts
Divers Alert Network|Diving|G|D:rest-https|FREEMIUM|https://world.dan.org/about-dan-world/|src/provider-sweep5-20261231.ts
SkyVector|Aviation charts|G|D:rest-https|FREE_KEYLESS|https://skyvector.com/|src/provider-sweep5-20261231.ts
AirNav|Aviation charts|G|D:rest-https|FREE_KEYLESS|https://www.airnav.com/airport/KHXD|src/provider-sweep5-20261231.ts
Navionics|Nautical charts|G|D:rest-https|FREEMIUM|https://www.garmin.com/en-US/p/1074749|src/provider-sweep5-20261231.ts
UK Hydrographic Office|Nautical charts|G|D:rest-https|UNKNOWN|https://www.admiralty.co.uk/charts/additional-information|src/provider-sweep5-20261231.ts
EchoLink|Ham repeaters|G|F:ham-radio|FREE_KEYLESS|https://www.echolink.org/faq.htm|src/provider-sweep5-20261231.ts
Heavens-Above|Satellite tracking|G|D:rest-https|FREE_KEYLESS|https://www.heavens-above.com/|src/provider-sweep5-20261231.ts
AMSAT|Satellite tracking|G|F:ham-radio|FREE_WITH_LIMITS|https://www.amsat.org/what-is-asmat/|src/provider-sweep5-20261231.ts
Spot The Station|ISS|G|D:rest-https|FREE_KEYLESS|https://www.nasa.gov/humans-in-space/spot-the-station/|src/provider-sweep5-20261231.ts
ARISS|ISS|G|F:ham-radio|FREE_KEYLESS|https://www.ariss.org/contact-the-iss.html|src/provider-sweep5-20261231.ts
NEOCC|Asteroids|G|D:rest-https|FREE_KEYLESS|https://www.esa.int/articles/near-earth-object-coordination-centre|src/provider-sweep5-20261231.ts
Catalina Sky Survey|Asteroids|G|D:rest-https|FREE_KEYLESS|https://catalina.lpl.arizona.edu/|src/provider-sweep5-20261231.ts
ExoFOP|Exoplanets|G|D:rest-https|FREE_WITH_LIMITS|https://exofop.ipac.caltech.edu/|src/provider-sweep5-20261231.ts
Linguee|Dictionaries/thesaurus|G|D:rest-https|UNKNOWN|https://www.linguee.com/|src/provider-sweep6-20261231.ts
NGC Coin Explorer|Currencies/coins|G|D:rest-https|UNKNOWN|https://www.ngccoin.com/coin-explorer/|src/provider-sweep6-20261231.ts
Colnect|Stamps|G|D:rest-https|FREEMIUM|https://colnect.com/en/stamps|src/provider-sweep6-20261231.ts
StampWorld|Stamps|G|D:rest-https|FREEMIUM|https://www.stampworld.com/en/|src/provider-sweep6-20261231.ts
Delcampe|Stamps|G|D:rest-https|UNKNOWN|https://www.delcampe.net/en_GB/collectables/stamps/|src/provider-sweep6-20261231.ts
Behind the Name|Names/baby|G|D:rest-https|UNKNOWN|https://www.behindthename.com/|src/provider-sweep6-20261231.ts
Nameberry|Names/baby|G|D:rest-https|UNKNOWN|https://nameberry.com/|src/provider-sweep6-20261231.ts
Sacred Texts Tarot|Tarot|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://sacred-texts.com/tarot/|src/provider-sweep6-20261231.ts
DreamMoods|Dream dictionary|G|D:rest-https|UNKNOWN|https://www.dreammoods.com/dreamdictionary/|src/provider-sweep6-20261231.ts
MyDreamDictionary|Dream dictionary|G|D:rest-https|UNKNOWN|https://mydreamdictionary.com/|src/provider-sweep6-20261231.ts
Fontpair|Fonts|G|D:rest-https|UNKNOWN|https://www.fontpair.co/|src/provider-sweep6-20261231.ts
Coolors|Color palettes|G|D:rest-https|FREEMIUM|https://coolors.co/|src/provider-sweep6-20261231.ts
Color Hunt|Color palettes|G|D:rest-https|UNKNOWN|https://colorhunt.co/|src/provider-sweep6-20261231.ts
Adobe Color|Color palettes|G|D:rest-https|FREEMIUM|https://color.adobe.com/|src/provider-sweep6-20261231.ts
Khroma|Color palettes|G|D:rest-https|UNKNOWN|https://www.khroma.co/|src/provider-sweep6-20261231.ts
Gradient Hunt|Gradients|G|D:rest-https|UNKNOWN|https://gradienthunt.com/|src/provider-sweep6-20261231.ts
Grabient|Gradients|G|D:rest-https|UNKNOWN|https://www.grabient.com/|src/provider-sweep6-20261231.ts
CGTrader|3D models|G|D:rest-https|UNKNOWN|https://www.cgtrader.com/|src/provider-sweep6-20261231.ts
Free3D|3D models|G|D:rest-https|FREEMIUM|https://free3d.com/|src/provider-sweep6-20261231.ts
Zapsplat|Sound effects|G|D:rest-https|FREEMIUM|https://www.zapsplat.com/|src/provider-sweep6-20261231.ts
Videvo|Stock photos/video|G|D:rest-https|FREEMIUM|https://www.videvo.net/|src/provider-sweep6-20261231.ts
DrawKit|Illustrations|G|D:rest-https|FREEMIUM|https://www.drawkit.com/|src/provider-sweep6-20261231.ts
Know Your Meme|Memes|G|D:rest-https|UNKNOWN|https://knowyourmeme.com/|src/provider-sweep6-20261231.ts
Stickerly|Stickers|G|D:rest-https|UNKNOWN|https://sticker.ly/|src/provider-sweep6-20261231.ts
Signal Stickers|Stickers|G|D:rest-https|UNKNOWN|https://signalstickers.org/|src/provider-sweep6-20261231.ts
WallpapersCraft|Wallpapers|G|D:rest-https|UNKNOWN|https://wallpaperscraft.com/|src/provider-sweep6-20261231.ts
Zedge|Wallpapers|G|D:rest-https|FREEMIUM|https://www.zedge.net/|src/provider-sweep6-20261231.ts
Audiko|Ringtones|G|D:rest-https|FREEMIUM|https://audiko.net/|src/provider-sweep6-20261231.ts
Mobile9|Ringtones|G|D:rest-https|UNKNOWN|https://www.mobile9.com/|src/provider-sweep6-20261231.ts
itch.io Game Assets|3D models|G|D:rest-https|FREEMIUM|https://itch.io/game-assets|src/provider-sweep6-20261231.ts
Zap-Map|EV charging|G|D:rest-https|UNKNOWN|https://www.zapmap.com|src/provider-sweep7-20261231.ts
SpotHero|Parking data|G|D:rest-https|UNKNOWN|https://spothero.com|src/provider-sweep7-20261231.ts
Telepass|Tolls|G|D:rest-https|UNKNOWN|https://www.telepass.com|src/provider-sweep7-20261231.ts
Kelley Blue Book|Car specs/VIN|G|D:rest-https|UNKNOWN|https://www.kbb.com|src/provider-sweep7-20261231.ts
carVertical|Vehicle history|G|D:rest-https|UNKNOWN|https://www.carvertical.com|src/provider-sweep7-20261231.ts
MiDrive|Traffic incidents|G|D:rest-https|FREE_KEYLESS|https://www.michigan.gov/midrive|src/provider-sweep7-20261231.ts
EnergySage|Home energy|G|D:rest-https|UNKNOWN|https://www.energysage.com|src/provider-sweep7-20261231.ts
Houzz|Contractors/home services|G|D:rest-https|UNKNOWN|https://www.houzz.com|src/provider-sweep7-20261231.ts
HomeAdvisor|Contractors/home services|G|D:rest-https|UNKNOWN|https://www.homeadvisor.com|src/provider-sweep7-20261231.ts
CubeSmart|Moving/storage|G|D:rest-https|UNKNOWN|https://www.cubesmart.com|src/provider-sweep7-20261231.ts
U-Pack|Moving/storage|G|D:rest-https|UNKNOWN|https://www.upack.com|src/provider-sweep7-20261231.ts
HireAHelper|Moving/storage|G|D:rest-https|UNKNOWN|https://www.hireahelper.com|src/provider-sweep7-20261231.ts
SmartAsset|Tax data|G|D:rest-https|FREE_WITH_LIMITS|https://smartasset.com/taxes|src/provider-sweep7-20261231.ts
Bankrate|Mortgage/loan rates|G|D:rest-https|FREE_WITH_LIMITS|https://www.bankrate.com/mortgages/mortgage-rates/|src/provider-sweep7-20261231.ts
NerdWallet|Mortgage/loan rates|G|D:rest-https|FREE_WITH_LIMITS|https://www.nerdwallet.com|src/provider-sweep7-20261231.ts
AnnualCreditReport|Credit|G|D:rest-https|FREE_WITH_LIMITS|https://www.annualcreditreport.com|src/provider-sweep7-20261231.ts
CreditKarma|Credit|G|D:rest-https|FREE_WITH_LIMITS|https://www.creditkarma.com|src/provider-sweep7-20261231.ts
Experian|Credit|G|D:rest-https|FREEMIUM|https://www.experian.com|src/provider-sweep7-20261231.ts
TreasuryDirect|Bonds/treasuries|G|D:rest-https|FREE_KEYLESS|https://www.treasurydirect.gov|src/provider-sweep7-20261231.ts
Wave Accounting|Accounting/invoicing|G|D:rest-https|FREEMIUM|https://www.waveapps.com|src/provider-sweep7-20261231.ts
FreshBooks|Accounting/invoicing|G|D:rest-https|FREEMIUM|https://www.freshbooks.com|src/provider-sweep7-20261231.ts
Zoho Invoice|Accounting/invoicing|G|D:rest-https|FREE_WITH_LIMITS|https://www.zoho.com/invoice/|src/provider-sweep7-20261231.ts
Gusto|Payroll/HR|G|D:rest-https|UNKNOWN|https://gusto.com|src/provider-sweep7-20261231.ts
Rippling|Payroll/HR|G|D:rest-https|UNKNOWN|https://www.rippling.com|src/provider-sweep7-20261231.ts
Deel|Payroll/HR|G|D:rest-https|FREEMIUM|https://www.deel.com|src/provider-sweep7-20261231.ts
LegalZoom|Company data|G|D:rest-https|FREEMIUM|https://www.legalzoom.com|src/provider-sweep7-20261231.ts
ZenBusiness|Company data|G|D:rest-https|FREEMIUM|https://www.zenbusiness.com|src/provider-sweep7-20261231.ts
Pirate Ship|Shipping rates|G|D:rest-https|FREE_WITH_LIMITS|https://www.pirateship.com|src/provider-sweep7-20261231.ts
ParcelMonkey|Shipping rates|G|D:rest-https|FREE_WITH_LIMITS|https://www.parcelmonkey.com|src/provider-sweep7-20261231.ts
The Knot|Wedding/events|G|D:rest-https|FREE_WITH_LIMITS|https://www.theknot.com|src/provider-sweep7-20261231.ts
Zola|Wedding/events|G|D:rest-https|FREE_WITH_LIMITS|https://www.zola.com|src/provider-sweep7-20261231.ts
WeddingWire|Wedding/events|G|D:rest-https|FREE_WITH_LIMITS|https://www.weddingwire.com|src/provider-sweep7-20261231.ts
Winnie|Childcare/eldercare|G|D:rest-https|FREEMIUM|https://winnie.com|src/provider-sweep7-20261231.ts
AgingCare|Childcare/eldercare|G|D:rest-https|FREE_WITH_LIMITS|https://www.agingcare.com|src/provider-sweep7-20261231.ts
Seniorly|Childcare/eldercare|G|D:rest-https|FREE_WITH_LIMITS|https://www.seniorly.com|src/provider-sweep7-20261231.ts
Legacy.com|Funeral/memorial|G|D:rest-https|FREEMIUM|https://www.legacy.com|src/provider-sweep7-20261231.ts
Ever Loved|Funeral/memorial|G|D:rest-https|FREEMIUM|https://everloved.com|src/provider-sweep7-20261231.ts
MyFitnessPal|Fitness/nutrition|G|D:rest-https|FREEMIUM|https://www.myfitnesspal.com|src/provider-sweep7-20261231.ts
Cronometer|Fitness/nutrition|G|D:rest-https|FREEMIUM|https://cronometer.com|src/provider-sweep7-20261231.ts
BeenVerified|Dating safety|G|D:rest-https|UNKNOWN|https://www.beenverified.com|src/provider-sweep7-20261231.ts
OpenStax|Textbooks/open courseware|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://openstax.org/|src/provider-sweep7-20261231.ts
MIT OpenCourseWare|Textbooks/open courseware|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://ocw.mit.edu/|src/provider-sweep7-20261231.ts
LibreTexts|Textbooks/open courseware|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://libretexts.org/|src/provider-sweep7-20261231.ts
Open Textbook Library|Textbooks/open courseware|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://open.umn.edu/opentextbooks/|src/provider-sweep7-20261231.ts
CK-12|Textbooks/open courseware|G|D:rest-https|FREE_WITH_LIMITS|https://www.ck12.org/|src/provider-sweep7-20261231.ts
Quizlet|Flashcards/study|G|D:rest-https|FREEMIUM|https://quizlet.com/|src/provider-sweep7-20261231.ts
Brainscape|Flashcards/study|G|D:rest-https|FREEMIUM|https://www.brainscape.com/|src/provider-sweep7-20261231.ts
GeoGebra|Calculators|G|D:rest-https|FREE_WITH_LIMITS|https://www.geogebra.org/|src/provider-sweep7-20261231.ts
Omni Calculator|Calculators|G|D:rest-https|FREE_KEYLESS|https://www.omnicalculator.com/|src/provider-sweep7-20261231.ts
LeetCode|Coding challenges|G|D:rest-https|FREEMIUM|https://leetcode.com/|src/provider-sweep7-20261231.ts
Codewars|Coding challenges|G|D:rest-https|FREEMIUM|https://www.codewars.com/|src/provider-sweep7-20261231.ts
Exercism|Coding challenges|G|D:rest-https|FREE_WITH_LIMITS|https://exercism.org/|src/provider-sweep7-20261231.ts
Project Euler|Coding challenges|G|D:rest-https|FREE_KEYLESS|https://projecteuler.net/|src/provider-sweep7-20261231.ts
Duolingo|Language learning|G|D:rest-https|FREEMIUM|https://www.duolingo.com/|src/provider-sweep7-20261231.ts
Babbel|Language learning|G|D:rest-https|FREEMIUM|https://www.babbel.com/|src/provider-sweep7-20261231.ts
Clozemaster|Language learning|G|D:rest-https|FREEMIUM|https://www.clozemaster.com/|src/provider-sweep7-20261231.ts
Hooktheory|Music theory|G|D:rest-https|FREEMIUM|https://www.hooktheory.com/|src/provider-sweep7-20261231.ts
Pixlr|Art/design tools|G|D:rest-https|FREEMIUM|https://pixlr.com/|src/provider-sweep7-20261231.ts
Findmypast|Genealogy archives|G|D:rest-https|FREEMIUM|https://www.findmypast.com/|src/provider-sweep7-20261231.ts
MyHeritage|Genealogy archives|G|D:rest-https|FREEMIUM|https://www.myheritage.com/|src/provider-sweep7-20261231.ts
BillionGraves|Genealogy archives|G|D:rest-https|FREEMIUM|https://billiongraves.com/|src/provider-sweep7-20261231.ts
World History Encyclopedia|History timelines|G|D:rest-https|FREE_WITH_LIMITS|https://www.worldhistory.org/|src/provider-sweep7-20261231.ts
Seterra|Geography quizzes|G|D:rest-https|FREE_WITH_LIMITS|https://www.geoguessr.com/quiz/seterra|src/provider-sweep7-20261231.ts
GeoGuessr|Geography quizzes|G|D:rest-https|FREEMIUM|https://www.geoguessr.com/|src/provider-sweep7-20261231.ts
Sporcle|Geography quizzes|G|D:rest-https|FREEMIUM|https://www.sporcle.com/|src/provider-sweep7-20261231.ts
Merlin Bird ID|Birding/nature ID|G|D:rest-https|FREE_KEYLESS|https://merlin.allaboutbirds.org/|src/provider-sweep7-20261231.ts
Audubon Bird Guide|Birding/nature ID|G|D:rest-https|FREE_KEYLESS|https://www.audubon.org/|src/provider-sweep7-20261231.ts
Old Farmer's Almanac|Almanacs|G|D:rest-https|FREEMIUM|https://www.almanac.com/|src/provider-sweep7-20261231.ts
MDCalc|Health calculators|G|D:rest-https|FREE_WITH_LIMITS|https://www.mdcalc.com/|src/provider-sweep7-20261231.ts
AgWeatherNet|Agriculture/crops|G|D:rest-https|FREE_WITH_LIMITS|https://csanr.wsu.edu/agweathernet-washingtons-agricultural-weather-network/|src/provider-sweep8-20261231.ts
RASFF Window|Food safety/recalls|G|D:rest-https|FREE_KEYLESS|https://webgate.ec.europa.eu/imsoc-guide/rasff-window-help/en/what-is-rasff-window-.html|src/provider-sweep8-20261231.ts
GenomeTrakr|Food safety/recalls|G|D:rest-https|FREE_KEYLESS|https://www.fda.gov/food/whole-genome-sequencing-wgs-program/genometrakr-network|src/provider-sweep8-20261231.ts
Puertos del Estado|Marine/fishing/tides|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.puertos.es/en/services/oceanography|src/provider-sweep8-20261231.ts
ADMIRALTY EasyTide|Marine/fishing/tides|G|D:rest-https|FREE_WITH_LIMITS|https://www.admiralty.co.uk/access-data/tidal-data/easy-tide|src/provider-sweep8-20261231.ts
Aloft Air Control|Aviation/drones/airports|G|D:rest-https|FREEMIUM|https://aloft.ai|src/provider-sweep8-20261231.ts
PreventionWeb|Climate/disasters|G|D:rest-https|FREE_KEYLESS|https://www.preventionweb.net|src/provider-sweep8-20261231.ts
Justia|Legal/courts|G|D:rest-https|FREE_WITH_LIMITS|https://www.justia.com|src/provider-sweep8-20261231.ts
BAILII|Legal/courts|G|D:rest-https|FREE_WITH_LIMITS|https://www.bailii.org|src/provider-sweep8-20261231.ts
CanLII|Legal/courts|G|D:rest-https|FREE_WITH_LIMITS|https://www.canlii.org/en/|src/provider-sweep8-20261231.ts
BenefitsCheckUp|Government benefits|G|D:rest-https|FREE_WITH_LIMITS|https://www.benefitscheckup.org|src/provider-sweep8-20261231.ts
NeedyMeds|Government benefits|G|D:rest-https|FREE_WITH_LIMITS|https://www.needymeds.org|src/provider-sweep8-20261231.ts
Social Security Administration|Government benefits|G|D:rest-https|FREE_WITH_LIMITS|https://www.ssa.gov|src/provider-sweep8-20261231.ts
Medicaid.gov|Government benefits|G|D:rest-https|FREE_WITH_LIMITS|https://www.medicaid.gov|src/provider-sweep8-20261231.ts
Visa Bulletin|Immigration/visas|G|D:rest-https|FREE_WITH_LIMITS|https://travel.state.gov|src/provider-sweep8-20261231.ts
Passport Index|Immigration/visas|G|D:rest-https|FREE_WITH_LIMITS|https://www.passportindex.org|src/provider-sweep8-20261231.ts
Henley Passport|Immigration/visas|G|D:rest-https|FREE_WITH_LIMITS|https://www.henleyglobal.com/passport-index|src/provider-sweep8-20261231.ts
WIPO PATENTSCOPE|Patents/trademarks|G|D:rest-https|FREE_WITH_LIMITS|https://patentscope.wipo.int|src/provider-sweep8-20261231.ts
WIPO Global Brand|Patents/trademarks|G|D:rest-https|FREE_WITH_LIMITS|https://branddb.wipo.int|src/provider-sweep8-20261231.ts
PQAI|Patents/trademarks|G|D:rest-https|FREE_WITH_LIMITS|https://projectpq.ai|src/provider-sweep8-20261231.ts
OpenElections|Elections/voting|G|D:rest-https|FREE_WITH_LIMITS|https://openelections.net|src/provider-sweep8-20261231.ts
TurboVote|Elections/voting|G|D:rest-https|FREE_WITH_LIMITS|https://turbovote.org|src/provider-sweep8-20261231.ts
Speedtest|Internet speed/outages|G|D:rest-https|FREEMIUM|https://www.speedtest.net|src/provider-sweep8-20261231.ts
Downdetector|Internet speed/outages|G|D:rest-https|FREE_WITH_LIMITS|https://downdetector.com|src/provider-sweep8-20261231.ts
Mozilla Monitor|Privacy/breach check|G|D:rest-https|FREE_WITH_LIMITS|https://monitor.mozilla.org|src/provider-sweep8-20261231.ts
Fantlab|Books/comics/manga|G|D:rest-https|UNKNOWN|https://fantlab.ru|src/provider-sweep8-20261231.ts
Jobs Every Hour|Jobs/careers/salaries|G|D:rest-https|UNKNOWN|https://jobseveryhour.com/salaries/api-developer/|src/provider-sweep8-20261231.ts
SudoGetJob|Jobs/careers/salaries|G|D:rest-https|UNKNOWN|https://sudogetjob.com/jobs/skill/rest-api|src/provider-sweep8-20261231.ts
PermitFlow|Construction/building permits|G|D:rest-https|UNKNOWN|https://www.permitflow.com/|src/provider-sweep9-20261231.ts
Buildertrend|Construction/building permits|G|D:rest-https|UNKNOWN|https://buildertrend.com/frequently-asked-questions/|src/provider-sweep9-20261231.ts
PropStream|Real estate records|G|D:rest-https|UNKNOWN|https://www.propstream.com/pricing|src/provider-sweep9-20261231.ts
ParcelQuest|Real estate records|G|D:rest-https|UNKNOWN|https://www.parcelquest.com/products/bulk-data/|src/provider-sweep9-20261231.ts
Crexi|Real estate records|G|D:rest-https|UNKNOWN|https://www.crexi.com/|src/provider-sweep9-20261231.ts
Urjanet|Utilities|G|D:rest-https|UNKNOWN|https://urjanet.com/utility-bill-capture-payments/|src/provider-sweep9-20261231.ts
Voltus|Utilities|G|D:rest-https|UNKNOWN|https://volt.us/|src/provider-sweep9-20261231.ts
Next Insurance|Insurance|G|D:rest-https|UNKNOWN|https://www.nextinsurance.com/become-a-partner/|src/provider-sweep9-20261231.ts
Bluevine|Banking/fintech tools|G|D:rest-https|FREEMIUM|https://www.bluevine.com/business-checking/plans-and-pricing|src/provider-sweep9-20261231.ts
FreeTaxUSA|Accounting/tax tools|G|D:rest-https|FREEMIUM|https://www.freetaxusa.com/|src/provider-sweep9-20261231.ts
Justworks|HR/payroll|G|D:rest-https|UNKNOWN|https://www.justworks.com/|src/provider-sweep9-20261231.ts
Class Central|Education/courses|G|D:rest-https|FREE_WITH_LIMITS|https://www.classcentral.com/about|src/provider-sweep9-20261231.ts
FutureLearn|Education/courses|G|D:rest-https|FREEMIUM|https://www.futurelearn.com/|src/provider-sweep9-20261231.ts
Brightwheel|Childcare/eldercare|G|D:rest-https|UNKNOWN|https://5lime.com/systems/brightwheel/|src/provider-sweep9-20261231.ts
Veterans Legacy Memorial|Funeral/memorial|G|D:rest-https|UNKNOWN|https://catalog.data.gov/dataset/veterans-who-used-va-memorial-benefits-9e28e|src/provider-sweep9-20261231.ts
Legal Information Institute|Legal/courts tools|G|D:rest-https|UNKNOWN|https://www.law.cornell.edu/|src/provider-sweep10-20261231.ts
ESASky|Space/satellite|G|D:rest-https|UNKNOWN|https://www.cosmos.esa.int/web/esdc/esasky-help|src/provider-sweep10-20261231.ts
World Ocean Database|Ocean/marine|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.ncei.noaa.gov/access/world-ocean-database-select/dbsearch.html|src/provider-sweep10-20261231.ts
PSMSL|Ocean/marine|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://psmsl.org/|src/provider-sweep10-20261231.ts
AgriMet|Agriculture/food production|G|D:rest-https|UNKNOWN|https://www.usbr.gov/main/agrihydro.html|src/provider-sweep10-20261231.ts
VegScape|Agriculture/food production|G|D:rest-https|UNKNOWN|https://www.nass.usda.gov/developer|src/provider-sweep10-20261231.ts
FIA DataMart|Forestry/mining|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://research.fs.usda.gov/products/dataandtools/fia-datamart|src/provider-sweep10-20261231.ts
Open Timber Portal|Forestry/mining|G|D:rest-https|UNKNOWN|https://opentimberportal.org/about|src/provider-sweep10-20261231.ts
Plane Finder|Aviation ops|G|D:rest-https|UNKNOWN|https://planefinder.net/|src/provider-sweep10-20261231.ts
Passio Technologies|Rail/transit ops|G|D:rest-https|UNKNOWN|https://www.passiotech.com/|src/provider-sweep10-20261231.ts
Icomera|Rail/transit ops|G|D:rest-https|UNKNOWN|https://icomera.com/|src/provider-sweep10-20261231.ts
Genasys|Emergency/public safety|G|D:rest-https|UNKNOWN|https://genasys.com/|src/provider-sweep10-20261231.ts
Dragos|Cybersecurity tools|G|D:rest-https|UNKNOWN|https://www.dragos.com/|src/provider-sweep10-20261231.ts
Corelight|Cybersecurity tools|G|D:rest-https|UNKNOWN|https://corelight.com/|src/provider-sweep10-20261231.ts
Freetrade|Wealth/investing tools|G|D:rest-https|FREEMIUM|https://freetrade.io/|src/provider-sweep10-20261231.ts
Syfe|Wealth/investing tools|G|D:rest-https|FREEMIUM|https://www.syfe.com/|src/provider-sweep10-20261231.ts
Stan Store|Creator economy|G|D:rest-https|FREEMIUM|https://stan.store/|src/provider-sweep10-20261231.ts
Substack|Creator economy|G|D:rest-https|FREE_WITH_LIMITS|https://substack.com/|src/provider-sweep10-20261231.ts
Rawpixel|Photography/stock media|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.rawpixel.com/|src/provider-sweep10-20261231.ts
Gratisography|Photography/stock media|G|D:rest-https|FREE_WITH_LIMITS|https://gratisography.com/|src/provider-sweep10-20261231.ts
Kaboompics|Photography/stock media|G|D:rest-https|FREE_WITH_LIMITS|https://kaboompics.com/|src/provider-sweep10-20261231.ts
Vectary|3D/AR/VR tools|G|D:rest-https|FREEMIUM|https://www.vectary.com/|src/provider-sweep10-20261231.ts
Spline|3D/AR/VR tools|G|D:rest-https|FREEMIUM|https://spline.design/pricing|src/provider-sweep10-20261231.ts
VigiAccess|Pharma/clinical|G|D:rest-https|FREE_WITH_LIMITS|https://www.vigiaccess.org/|src/provider-sweep10-20261231.ts
EudraVigilance|Pharma/clinical|G|D:rest-https|FREE_WITH_LIMITS|https://www.adrreports.eu/|src/provider-sweep10-20261231.ts
Chewy|Veterinary/pets|G|D:rest-https|UNKNOWN|https://www.chewy.com/|src/provider-sweep10-20261231.ts
Vetster|Veterinary/pets|G|D:rest-https|UNKNOWN|https://vetster.com/|src/provider-sweep10-20261231.ts
Pawp|Veterinary/pets|G|D:rest-https|UNKNOWN|https://pawp.com/|src/provider-sweep10-20261231.ts
Airvet|Veterinary/pets|G|D:rest-https|UNKNOWN|https://www.airvet.com/|src/provider-sweep10-20261231.ts
PictureThis|Gardening/plants|G|D:rest-https|FREEMIUM|https://www.picturethisai.com/|src/provider-sweep10-20261231.ts
Gardenate|Gardening/plants|G|D:rest-https|FREE_WITH_LIMITS|https://www.gardenate.com/|src/provider-sweep10-20261231.ts
SevenRooms|Food/restaurants|G|D:rest-https|UNKNOWN|https://sevenrooms.com/search-integrations-api/|src/provider-sweep11-20270101.ts
CoStar|Real estate/property|G|D:rest-https|UNKNOWN|https://housingfeed.com/guides/does-costar-have-an-api|src/provider-sweep11-20270101.ts
Black Knight|Real estate/property|G|D:rest-https|UNKNOWN|https://providers.apievangelist.com/providers/black-knight/|src/provider-sweep11-20270101.ts
Xometry|Manufacturing/supply|G|D:rest-https|UNKNOWN|https://www.xometry.com/how-xometry-works/|src/provider-sweep11-20270101.ts
Euronews|News/media|G|D:rest-https|FREE_WITH_LIMITS|https://www.euronews.com|src/provider-sweep11-20270101.ts
Spoutible|Social/community|G|D:rest-https|FREE_WITH_LIMITS|https://spoutible.com/|src/provider-sweep11-20270101.ts
Nextdoor|Social/community|G|D:rest-https|UNKNOWN|https://nextdoor.com/|src/provider-sweep11-20270101.ts
BeReal|Social/community|G|D:rest-https|FREE_WITH_LIMITS|https://bereal.com/|src/provider-sweep11-20270101.ts
Fantastical|Productivity/calendar|G|D:rest-https|FREEMIUM|https://flexibits.com/fantastical|src/provider-sweep11-20270101.ts
OpenCritic|Games/entertainment|G|D:rest-https|UNKNOWN|https://opencritic.com/|src/provider-sweep11-20270101.ts
HowLongToBeat|Games/entertainment|G|D:rest-https|UNKNOWN|https://howlongtobeat.com/|src/provider-sweep11-20270101.ts
The StoryGraph|Books/publishing|G|D:rest-https|UNKNOWN|https://app.thestorygraph.com/privacy|src/provider-sweep11-20270101.ts
accessiBe|Accessibility/inclusion|G|D:rest-https|UNKNOWN|https://accessibe.com/pricing/accesswidget|src/provider-sweep11-20270101.ts
UserWay|Accessibility/inclusion|G|D:rest-https|FREEMIUM|https://userway.org/pricing/|src/provider-sweep11-20270101.ts
EqualWeb|Accessibility/inclusion|G|D:rest-https|FREEMIUM|https://www.equalweb.com/platform/accessibility_widget/pricing.html|src/provider-sweep11-20270101.ts
AudioEye|Accessibility/inclusion|G|D:rest-https|UNKNOWN|https://www.audioeye.com/|src/provider-sweep11-20270101.ts
MyBuilder|Home/services|G|D:rest-https|UNKNOWN|https://www.mybuilder.com/|src/provider-sweep11-20270101.ts
Lutron|Home/services|G|D:rest-https|UNKNOWN|https://www.lutroncaseta.com/lutron-caseta-products|src/provider-sweep11-20270101.ts
Josh.ai|Home/services|G|D:rest-https|UNKNOWN|https://josh.ai/faq/|src/provider-sweep11-20270101.ts
IONITY|Automotive/transport|G|D:rest-https|UNKNOWN|https://www.ionity.eu/network|src/provider-sweep11-20270101.ts
Fastned|Automotive/transport|G|D:rest-https|UNKNOWN|https://www.fastnedcharging.com/|src/provider-sweep11-20270101.ts
Aqueduct Water Risk Atlas|Water/environment|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://www.wri.org/aqueduct|src/provider-sweep12-20270101.ts
Global Mangrove Watch|Ocean/marine|G|D:rest-https|FREE_WITH_ATTRIBUTION|https://docs.digitalearthafrica.org/en/latest/data_specs/Global_Mangrove_Watch_specs.html|src/provider-sweep12-20270101.ts
CropX|Agriculture/food supply|G|D:rest-https|UNKNOWN|https://cropx.com/cropx-platform/farmlook/|src/provider-sweep12-20270101.ts
Watch Duty|Emergency/safety|G|D:rest-https|UNKNOWN|https://support.watchduty.org/hc/en-us/articles/49118841313549-API-Data-Access-and-Using-Watch-Duty-in-Other-Tools|src/provider-sweep12-20270101.ts
SigFig|Wealth/investing|G|D:rest-https|UNKNOWN|https://www.sigfig.com/site/|src/provider-sweep12-20270101.ts
Shikenso|Gaming/esports|G|D:rest-https|UNKNOWN|https://shikenso.com/esports|src/provider-sweep12-20270101.ts
Supercast|Creator economy|G|D:rest-https|UNKNOWN|https://www.supercast.com/pricing|src/provider-sweep12-20270101.ts
LottieFiles|Stock media/design|G|D:rest-https|FREEMIUM|https://lottiefiles.com/pricing|src/provider-sweep12-20270101.ts
Empatica|Wearables/health devices|G|D:rest-https|UNKNOWN|https://www.empatica.com/cloud-api|src/provider-sweep12-20270101.ts
Quartzy|Genomics/biotech|G|D:rest-https|UNKNOWN|https://support.quartzy.com/hc/en-us/articles/4405994277147-Quartzy-Subscription-FAQs|src/provider-sweep12-20270101.ts
Medidata|Pharma/clinical|G|D:rest-https|UNKNOWN|https://www.medidata.com/en/data-experience/edc-systems/|src/provider-sweep12-20270101.ts
IDEXX|Veterinary/pets|G|D:rest-https|UNKNOWN|https://software.idexx.com/products|src/provider-sweep12-20270101.ts
Zoetis|Veterinary/pets|G|D:rest-https|UNKNOWN|https://www.zoetis.com/products-and-science/diagnostics|src/provider-sweep12-20270101.ts
Petcube|Veterinary/pets|G|D:rest-https|FREEMIUM|https://petcube.com/care-bundle/|src/provider-sweep12-20270101.ts
Planta|Gardening/plants|G|D:rest-https|FREEMIUM|https://getplanta.com/llms.txt|src/provider-sweep12-20270101.ts
Gardenize|Gardening/plants|G|D:rest-https|FREEMIUM|https://gardenize.com/faq-gardenize/|src/provider-sweep12-20270101.ts
Rain Bird|Gardening/plants|G|D:rest-https|UNKNOWN|https://store.rainbird.com/arc8-120v-8-station-cp.html|src/provider-sweep12-20270101.ts
Flora Incognita|Gardening/plants|G|D:rest-https|FREE_WITH_LIMITS|https://floraincognita.com/faq/|src/provider-sweep12-20270101.ts
Glassdoor|Jobs/hiring|G|D:rest-https|UNKNOWN|https://help.glassdoor.com/s/article/Glassdoor-API?language=en_US|src/provider-sweep12-20270101.ts
Stadia Maps|World Globe/maps/cameras|B|D:api-keys|FREEMIUM|https://stadiamaps.com/pricing|src/provider-sweep-20261231.ts
OpenWebcamDB|World Globe/maps/cameras|B|D:api-keys|FREEMIUM|https://openwebcamdb.com/api|src/provider-sweep-20261231.ts
NTA Ireland GTFS-Realtime|Transit/transport|B|C:gtfs-realtime|FREE_KEY_REQUIRED|https://developer.nationaltransport.ie/usagepolicy|src/provider-sweep-20261231.ts
Navitia|Transit/transport|B|D:api-keys|FREEMIUM|https://doc.navitia.io/|src/provider-sweep-20261231.ts
AeroDataBox|Transit/transport|B|D:api-keys|FREEMIUM|https://aerodatabox.com/api|src/provider-sweep-20261231.ts
ADSBiq|Transit/transport|B|D:websocket|FREE_WITH_LIMITS|https://adsbiq.com/api/docs|src/provider-sweep-20261231.ts
opentransportdata.swiss|Transit/transport|B|C:gtfs-realtime|FREEMIUM|https://signal-lab.qdt.ai/datasets/opentransportdata-swiss|src/provider-sweep-20261231.ts
DB API Marketplace Timetables|Transit/transport|B|D:api-keys|FREE_KEY_REQUIRED|https://gladysassistant.com/docs/integrations/external/deutsche-bahn/|src/provider-sweep-20261231.ts
Santiment|Crypto/DEX|B|A:GRAPHQL|FREE_KEY_REQUIRED|https://academy.santiment.net/products-and-plans/sanapi-plans/|src/provider-sweep-20261231.ts
Nansen|Crypto/DEX|B|D:api-keys|FREE_WITH_LIMITS|https://nansen.ai/post/blockchain-data-api-pricing-2026|src/provider-sweep-20261231.ts
CryptoQuant|Crypto/DEX|B|D:api-keys|FREE_WITH_LIMITS|https://cryptoquant.com/apis|src/provider-sweep-20261231.ts
Figenn|Finance/markets|B|B:mcp|FREE_KEY_REQUIRED|https://figenn.com/en/blog/best-free-stock-market-apis/|src/provider-sweep-20261231.ts
Narwhal API|Finance/markets|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://narwhalapi.com/llms-full.txt|src/provider-sweep-20261231.ts
Tiingo|Finance/markets|B|D:api-keys|FREE_WITH_LIMITS|https://www.tiingo.com/blog/best-stock-price-api|src/provider-sweep-20261231.ts
EODHD|Finance/markets|B|D:api-keys|FREE_WITH_LIMITS|https://eodhd.com/llms-full.txt|src/provider-sweep-20261231.ts
CurrencyBeacon|Finance/markets|B|D:api-keys|FREE_WITH_LIMITS|https://currencybeacon.com/pricing|src/provider-sweep-20261231.ts
Marketstack|Finance/markets|B|D:api-keys|FREE_WITH_LIMITS|https://marketstack.com/pricing|src/provider-sweep-20261231.ts
EarningsFeed|Earnings/commerce|B|D:api-keys|FREE_WITH_LIMITS|https://earningsfeed.com/pricing|src/provider-sweep-20261231.ts
Crystallize|Earnings/commerce|B|A:GRAPHQL|FREE_WITH_LIMITS|https://crystallize.com/pricing|src/provider-sweep-20261231.ts
Headless Commerce|Earnings/commerce|B|D:api-keys|FREE_WITH_LIMITS|https://docs.headlesscommerce.io/pricing|src/provider-sweep-20261231.ts
Creem|Earnings/commerce|B|D:api-keys|FREEMIUM|https://docs.creem.io/|src/provider-sweep-20261231.ts
Dodo Payments|Earnings/commerce|B|D:api-keys|FREEMIUM|https://dodopayments.com/compare/dodopayments-vs-polar|src/provider-sweep-20261231.ts
Payhip|Earnings/commerce|B|B:webhooks|FREEMIUM|https://help.payhip.com/article/102-payhip-pricing-plans|src/provider-sweep-20261231.ts
Z.ai|Bots/brains|B|D:api-keys|FREE_WITH_LIMITS|https://docs.z.ai/guides/overview/pricing|src/provider-sweep-20261231.ts
SiliconFlow|Bots/brains|B|D:api-keys|FREE_WITH_LIMITS|https://www.siliconflow.com/pricing|src/provider-sweep-20261231.ts
Composio|Bots/brains|B|B:mcp|FREE_WITH_LIMITS|https://composio.dev/pricing/platform|src/provider-sweep-20261231.ts
Browserbase|Bots/brains|B|B:mcp|FREE_WITH_LIMITS|https://docs.browserbase.com/account/billing/plans|src/provider-sweep-20261231.ts
Langfuse|Bots/brains|B|D:api-keys|FREE_WITH_LIMITS|https://langfuse.com/pricing|src/provider-sweep-20261231.ts
Pipedream|Bots/brains|B|B:mcp|FREE_WITH_LIMITS|https://pipedream.com/pricing|src/provider-sweep-20261231.ts
Inngest|Bots/brains|B|B:webhooks|FREE_WITH_LIMITS|https://www.inngest.com/pricing|src/provider-sweep-20261231.ts
SpeechifyAI API|Voice/avatar|B|D:api-keys|FREE_WITH_LIMITS|https://speechify.ai/pricing|src/provider-sweep-20261231.ts
Fish Audio|Voice/avatar|B|D:rest-https|FREE_WITH_LIMITS|https://docs.fish.audio/developer-guide/models-pricing/models/s3-pro|src/provider-sweep-20261231.ts
Gradium|Voice/avatar|B|D:websocket|FREE_WITH_LIMITS|https://gradium.ai/pricing|src/provider-sweep-20261231.ts
Vapi|Voice/avatar|B|A:WEBRTC|FREEMIUM|https://vapi.ai/pricing|src/provider-sweep-20261231.ts
Retell AI|Voice/avatar|B|A:WEBRTC|FREEMIUM|https://appear.retellai.com/pricing|src/provider-sweep-20261231.ts
Gladia|Voice/avatar|B|D:websocket|FREE_WITH_LIMITS|https://www.gladia.io/pricing|src/provider-sweep-20261231.ts
Unreal Speech|Voice/avatar|B|D:rest-https|FREE_WITH_LIMITS|https://unrealspeech.com/pricing|src/provider-sweep-20261231.ts
Beyond Presence|Voice/avatar|B|A:WEBRTC|FREE_WITH_LIMITS|https://www.beyondpresence.ai/pricing|src/provider-sweep-20261231.ts
LemonFox.ai|Voice/avatar|B|D:rest-https|FREEMIUM|https://www.lemonfox.ai/blog/best-ai-voice-generator|src/provider-sweep-20261231.ts
hCaptcha|Identity/security|B|D:api-keys|FREE_WITH_LIMITS|https://www.hcaptcha.com/pricing|src/provider-sweep-20261231.ts
Infisical|Identity/security|B|D:api-keys|FREE_WITH_LIMITS|https://infisical.com/pricing|src/provider-sweep-20261231.ts
Friendly Captcha|Identity/security|B|D:api-keys|FREE_WITH_LIMITS|https://friendlycaptcha.com/|src/provider-sweep-20261231.ts
Harvard Art Museums|Encyclopedia/knowledge|B|D:api-keys|FREE_KEY_REQUIRED|https://www.harvardartmuseums.org/collections/api|src/provider-sweep-20261231.ts
Xeno-canto|Encyclopedia/knowledge|B|D:api-keys|FREE_KEY_REQUIRED|https://xeno-canto.org/explore/api|src/provider-sweep-20261231.ts
Wordnik|Encyclopedia/knowledge|B|D:api-keys|FREEMIUM|https://developer.wordnik.com/gettingstarted|src/provider-sweep-20261231.ts
Currents API|News/media|B|D:api-keys|FREEMIUM|https://currentsapi.services/en/docs/|src/provider-sweep-20261231.ts
Pixabay|News/media|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://pixabay.com/api/docs|src/provider-sweep-20261231.ts
Freesound|News/media|B|D:api-keys|FREE_KEY_REQUIRED|https://freesound.org/docs/api/overview.html|src/provider-sweep-20261231.ts
Podcast Index|News/media|B|D:api-keys|FREE_KEY_REQUIRED|https://api.podcastindex.org/|src/provider-sweep-20261231.ts
Jamendo|News/media|B|D:api-keys|FREE_WITH_LIMITS|https://developer.jamendo.com/v3.0|src/provider-sweep-20261231.ts
Cal.com|Files/productivity|B|D:api-keys|FREEMIUM|https://cal.com/pricing|src/provider-sweep-20261231.ts
Airtable|Files/productivity|B|D:api-keys|FREEMIUM|https://support.airtable.com/docs/managing-api-call-limits-in-airtable|src/provider-sweep-20261231.ts
Destatis GENESIS-Online|Government open data|B|D:api-keys|FREE_KEY_REQUIRED|https://www.destatis.de/EN/Service/OpenData/api-webservice.html|src/provider-sweep2-20261231.ts
Rejseplanen|Transit agencies worldwide|B|D:api-keys|FREE_WITH_LIMITS|https://labs.rejseplanen.dk|src/provider-sweep2-20261231.ts
Trafiklab|Transit agencies worldwide|B|C:gtfs-realtime|FREE_WITH_ATTRIBUTION|https://www.trafiklab.se/api/our-apis/trafiklab-realtime-apis/|src/provider-sweep2-20261231.ts
Public Transport Victoria|Transit agencies worldwide|B|C:gtfs-realtime|FREE_KEY_REQUIRED|https://opendata.transport.vic.gov.au/dataset/gtfs-realtime|src/provider-sweep2-20261231.ts
Transport for Ireland|Transit agencies worldwide|B|C:gtfs-realtime|FREE_KEY_REQUIRED|https://developer.nationaltransport.ie/|src/provider-sweep2-20261231.ts
Olho Vivo|Transit agencies worldwide|B|D:api-keys|FREE_KEY_REQUIRED|https://api.olhovivo.sptrans.com.br/v2.1|src/provider-sweep2-20261231.ts
ODPT|Transit agencies worldwide|B|D:api-keys|FREE_KEY_REQUIRED|https://developer.odpt.org/|src/provider-sweep2-20261231.ts
BKK FUTAR|Transit agencies worldwide|B|C:gtfs-realtime|FREE_WITH_ATTRIBUTION|https://opendata.bkk.hu/data-sources|src/provider-sweep2-20261231.ts
AEMET OpenData|Cameras/weather stations|B|D:api-keys|FREE_KEY_REQUIRED|https://www.aemet.es/en/datos_abiertos/AEMET_OpenData|src/provider-sweep2-20261231.ts
KNMI Data Platform|Cameras/weather stations|B|D:api-keys|FREE_KEY_REQUIRED|https://developer.dataplatform.knmi.nl/open-data-api|src/provider-sweep2-20261231.ts
Met Office Weather DataHub|Cameras/weather stations|B|D:api-keys|FREEMIUM|https://datahub.metoffice.gov.uk/pricing/site-specific|src/provider-sweep2-20261231.ts
DriveTexas|Cameras/weather stations|B|D:api-keys|UNKNOWN|https://api.drivetexas.org/|src/provider-sweep2-20261231.ts
OMOPHub|Health/public data|B|D:api-keys|FREEMIUM|https://omophub.com/|src/provider-sweep2-20261231.ts
OER Commons|Education|B|D:api-keys|FREE_KEY_REQUIRED|https://www.oercommons.org/|src/provider-sweep2-20261231.ts
DegreeAtlas|Education|B|D:api-keys|FREE_WITH_LIMITS|https://degreeatlas.org/developers/|src/provider-sweep2-20261231.ts
Headcount Labs|Jobs/gig|B|D:api-keys|FREEMIUM|https://headcountlabs.com/guides/free-job-postings-api/|src/provider-sweep2-20261231.ts
Camide|Jobs/gig|B|D:api-keys|FREEMIUM|https://camide.ai/blog/free-job-apis|src/provider-sweep2-20261231.ts
TheirStack|Jobs/gig|B|D:api-keys|FREEMIUM|https://theirstack.com/|src/provider-sweep2-20261231.ts
Hirebase|Jobs/gig|B|D:api-keys|FREEMIUM|https://hirebase.org/|src/provider-sweep2-20261231.ts
RentCast|Real estate|B|D:api-keys|FREEMIUM|https://www.rentcast.io/|src/provider-sweep2-20261231.ts
HouseData|Real estate|B|D:api-keys|FREEMIUM|https://housedata.com/|src/provider-sweep2-20261231.ts
Parceled|Real estate|B|D:api-keys|FREEMIUM|https://parceled.com/|src/provider-sweep2-20261231.ts
Walk Score|Real estate|B|D:api-keys|FREE_WITH_LIMITS|https://www.walkscore.com/professional/api.php|src/provider-sweep2-20261231.ts
PropertyAPIHub|Real estate|B|D:api-keys|FREEMIUM|https://propertyapihub.com/blog/free-real-estate-apis/|src/provider-sweep2-20261231.ts
RealtyAPI|Real estate|B|D:api-keys|FREEMIUM|https://realtyapi.io/|src/provider-sweep2-20261231.ts
ZillAPI|Real estate|B|D:api-keys|FREEMIUM|https://zillapi.com/|src/provider-sweep2-20261231.ts
FAOSTAT|Agriculture/food|B|D:api-keys|FREE_KEY_REQUIRED|https://www.fao.org/faostat/|src/provider-sweep2-20261231.ts
Trefle|Agriculture/food|B|D:api-keys|FREE_KEY_REQUIRED|https://docs.trefle.io/docs/guides/getting-started/|src/provider-sweep2-20261231.ts
Perenual|Agriculture/food|B|D:api-keys|FREEMIUM|https://www.perenual.com/subscription-api-pricing|src/provider-sweep2-20261231.ts
Agromonitoring|Agriculture/food|B|D:api-keys|FREEMIUM|https://agromonitoring.com/api/get|src/provider-sweep2-20261231.ts
Spoonacular|Agriculture/food|B|D:api-keys|FREEMIUM|https://spoonacular.com/food-api/pricing|src/provider-sweep2-20261231.ts
Fingrid|Energy/grid|B|D:api-keys|FREE_KEY_REQUIRED|https://data.fingrid.fi/en/instructions|src/provider-sweep2-20261231.ts
Renewables.ninja|Energy/grid|B|D:api-keys|FREE_WITH_LIMITS|https://www.renewables.ninja/documentation/api|src/provider-sweep2-20261231.ts
OpenAIP|Maritime/aviation|B|D:api-keys|FREE_KEY_REQUIRED|https://docs.openaip.net/|src/provider-sweep2-20261231.ts
Aviationstack|Maritime/aviation|B|D:api-keys|FREEMIUM|https://aviationstack.com/pricing|src/provider-sweep2-20261231.ts
SeaDataNet|Maritime/aviation|B|B:sql|FREE_WITH_LIMITS|https://www.seadatanet.org/Data-Access/Data-policy|src/provider-sweep2-20261231.ts
Stormglass|Maritime/aviation|B|D:api-keys|FREEMIUM|https://stormglass.io/pricing/|src/provider-sweep2-20261231.ts
AirportDB|Maritime/aviation|B|D:api-keys|FREE_KEY_REQUIRED|https://airportdb.io|src/provider-sweep2-20261231.ts
balldontlie|Sports|B|D:api-keys|FREEMIUM|https://nba.balldontlie.io/|src/provider-sweep2-20261231.ts
football-data.org|Sports|B|D:api-keys|FREEMIUM|https://www.football-data.org/pricing|src/provider-sweep2-20261231.ts
PandaScore|Sports|B|D:api-keys|FREEMIUM|https://www.pandascore.co/pricing|src/provider-sweep2-20261231.ts
Sportmonks|Sports|B|D:api-keys|FREEMIUM|https://www.sportmonks.com/football-api/free-plan/|src/provider-sweep2-20261231.ts
Riot Games|Games|B|D:api-keys|FREE_KEY_REQUIRED|https://developer.riotgames.com/docs/portal|src/provider-sweep2-20261231.ts
RetroAchievements|Games|B|D:api-keys|FREE_KEY_REQUIRED|https://api-docs.retroachievements.org|src/provider-sweep2-20261231.ts
OCR.space|AI models/tools|B|D:api-keys|FREEMIUM|https://ocr.space/ocrapi|src/provider-sweep2-20261231.ts
Serper|AI models/tools|B|D:api-keys|FREE_WITH_LIMITS|https://serper.dev/|src/provider-sweep2-20261231.ts
LangSmith|AI models/tools|B|D:api-keys|FREEMIUM|https://langchain.com/pricing|src/provider-sweep2-20261231.ts
Roboflow|AI models/tools|B|D:api-keys|FREEMIUM|https://roboflow.com/pricing|src/provider-sweep2-20261231.ts
Turso|Dev infra|B|B:sql|FREEMIUM|https://turso.tech/pricing?frequency=monthly|src/provider-sweep2-20261231.ts
Upstash|Dev infra|B|D:rest-https|FREEMIUM|https://upstash.com/pricing/redis|src/provider-sweep2-20261231.ts
Appwrite|Dev infra|B|D:rest-https|FREEMIUM|https://appwrite.io/pricing|src/provider-sweep2-20261231.ts
Cloudinary|Dev infra|B|D:rest-https|FREEMIUM|https://cloudinary.com/pricing|src/provider-sweep2-20261231.ts
Pusher|Dev infra|B|D:websocket|FREEMIUM|https://pusher.com/channels/pricing|src/provider-sweep2-20261231.ts
Doppler|Dev infra|B|D:api-keys|FREEMIUM|https://doppler.com/pricing|src/provider-sweep2-20261231.ts
Trigger.dev|Dev infra|B|D:rest-https|FREEMIUM|https://trigger.dev/pricing|src/provider-sweep2-20261231.ts
Web3Forms|Dev infra|B|D:api-keys|FREEMIUM|https://web3forms.com/pricing|src/provider-sweep2-20261231.ts
Neynar|Messaging/social federation|B|D:api-keys|FREEMIUM|https://docs.neynar.com/reference/what-are-the-rate-limits-on-neynar-apis|src/provider-sweep2-20261231.ts
Solana Tracker|Crypto/DEX|B|D:api-keys|FREE_WITH_LIMITS|https://docs.solanatracker.io/pricing|src/provider-sweep3-thin-20261231.ts
Nodit|Crypto/DEX|B|D:api-keys|FREE_WITH_LIMITS|https://developer.nodit.io/en/guides/plans/|src/provider-sweep3-thin-20261231.ts
Goldsky|Crypto/DEX|B|D:api-keys|FREEMIUM|https://docs.goldsky.com/pricing/summary#feeds|src/provider-sweep3-thin-20261231.ts
Envio|Crypto/DEX|B|D:api-keys|FREE_WITH_LIMITS|https://Envio.dev/pricing/hypersync|src/provider-sweep3-thin-20261231.ts
Bitquery|Crypto/DEX|B|A:GRAPHQL|FREE_WITH_LIMITS|https://docs.bitquery.io/docs/plans/how-billing-works/|src/provider-sweep3-thin-20261231.ts
Zerion|Crypto/DEX|B|D:api-keys|FREE_WITH_LIMITS|https://developers.zerion.io/rate-limits|src/provider-sweep3-thin-20261231.ts
Inpherio|Bots/brains|B|D:api-keys|FREE_WITH_LIMITS|https://www.inpherio.co.uk/free-models|src/provider-sweep3-thin-20261231.ts
FreeInference|Bots/brains|B|D:api-keys|FREE_WITH_LIMITS|https://freeinference.org/|src/provider-sweep3-thin-20261231.ts
AnyAPI|Bots/brains|B|D:api-keys|FREE_WITH_LIMITS|https://docs.anyapi.ai/get-started/faq|src/provider-sweep3-thin-20261231.ts
Mixedbread|Bots/brains|B|D:api-keys|FREEMIUM|https://www.mixedbread.com/api-reference/rate-limits|src/provider-sweep3-thin-20261231.ts
TwelveLabs|Bots/brains|B|D:api-keys|FREE_WITH_LIMITS|https://docs.twelvelabs.io/docs/get-started/plans-and-billing/rate-limits/new-billing|src/provider-sweep3-thin-20261231.ts
Requesty|Bots/brains|B|D:api-keys|FREE_WITH_LIMITS|https://docs.requesty.ai/quickstart|src/provider-sweep3-thin-20261231.ts
Pinecone|Bots/brains|B|D:api-keys|FREE_WITH_LIMITS|https://docs.pinecone.io/reference/api/database-limits/rate-limits|src/provider-sweep3-thin-20261231.ts
Pirate Weather|Weather/earth|B|D:api-keys|FREEMIUM|https://docs.pirateweather.net/en/latest/API/air-quality/|src/provider-sweep3-thin-20261231.ts
WAQI (World Air Quality Index)|Weather/earth|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://aqicn.org/api/|src/provider-sweep3-thin-20261231.ts
Met Office DataHub|Weather/earth|B|D:api-keys|FREEMIUM|https://datahub.metoffice.gov.uk/pricing/observations|src/provider-sweep3-thin-20261231.ts
Meteostat|Weather/earth|B|D:api-keys|FREEMIUM|https://dev.meteostat.net/api/|src/provider-sweep3-thin-20261231.ts
NASA DONKI|Weather/earth|B|D:api-keys|FREE_KEY_REQUIRED|https://api.nasa.gov/|src/provider-sweep3-thin-20261231.ts
The Odds API|Sports-entertainment|B|D:api-keys|FREEMIUM|https://the-odds-api.com/liveapi/guides/v4/|src/provider-sweep3-thin-20261231.ts
SeatGeek|Sports-entertainment|B|D:api-keys|UNKNOWN|https://seatgeek.com/api-terms|src/provider-sweep3-thin-20261231.ts
setlist.fm|Sports-entertainment|B|D:api-keys|FREE_WITH_LIMITS|https://api.setlist.fm/docs/1.0/index.html|src/provider-sweep3-thin-20261231.ts
BoardGameGeek|Sports-entertainment|B|D:api-keys|FREE_WITH_LIMITS|https://boardgamegeek.com/using_the_xml_api|src/provider-sweep3-thin-20261231.ts
EmailOctopus|Communication-social|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://emailoctopus.com/the-facts|src/provider-sweep3-thin-20261231.ts
Novu|Communication-social|B|D:api-keys|FREEMIUM|https://www.novu.co/pricing/|src/provider-sweep3-thin-20261231.ts
Plivo|Communication-social|B|D:api-keys|FREE_WITH_LIMITS|https://www.plivo.com/pricing/|src/provider-sweep3-thin-20261231.ts
PubNub|Communication-social|B|D:api-keys|FREEMIUM|https://www.pubnub.com/pricing/|src/provider-sweep3-thin-20261231.ts
SMTP2GO|Communication-social|B|E:smtp|FREE_WITH_LIMITS|https://www.smtp2go.com/blog/free-smtp-server-offered-smtp2go/|src/provider-sweep3-thin-20261231.ts
Telnyx|Communication-social|B|D:api-keys|FREE_WITH_LIMITS|https://developers.telnyx.com/docs/account-setup/levels-and-capabilities/trial|src/provider-sweep3-thin-20261231.ts
Vonage|Communication-social|B|D:api-keys|FREE_WITH_LIMITS|https://www.vonage.com/communications-apis/sms/pricing/|src/provider-sweep3-thin-20261231.ts
Aiven|Code-dev|B|B:sql|FREE_WITH_LIMITS|https://aiven.io/docs/products/postgresql/concepts/pg-free-tier|src/provider-sweep3-thin-20261231.ts
Axiom|Code-dev|B|D:api-keys|FREEMIUM|https://axiom.co/pricing|src/provider-sweep3-thin-20261231.ts
Honeycomb|Code-dev|B|D:api-keys|FREEMIUM|https://www.honeycomb.io/pricing|src/provider-sweep3-thin-20261231.ts
ngrok|Code-dev|B|D:api-keys|FREEMIUM|https://ngrok.com/pricing|src/provider-sweep3-thin-20261231.ts
Open States|Legal/court|B|D:api-keys|FREE_KEY_REQUIRED|https://docs.openstates.org/api-v3/|src/provider-sweep4-20261231.ts
PatentsView|Patents/IP|B|D:api-keys|FREE_KEY_REQUIRED|https://search.patentsview.org/docs/|src/provider-sweep4-20261231.ts
Lens.org|Patents/IP|B|D:api-keys|FREEMIUM|https://support.lens.org/knowledge-base/lens-patent-and-scholar-api/|src/provider-sweep4-20261231.ts
TSDR|Trademarks|B|D:api-keys|FREE_KEY_REQUIRED|https://www.uspto.gov/trademarks/apply/check-status-view-documents/trademark-bulk-data|src/provider-sweep4-20261231.ts
American Community Survey|Demographics|B|D:api-keys|FREE_KEY_REQUIRED|https://api.census.gov/data/2020/acs/acs5.html|src/provider-sweep4-20261231.ts
IPUMS NHGIS|Demographics|B|D:api-keys|FREE_KEY_REQUIRED|https://developer.ipums.org/docs/v2/get-started/|src/provider-sweep4-20261231.ts
UN Population Division|Demographics|B|D:api-keys|FREE_KEY_REQUIRED|https://population.un.org/dataportal/about/dataapi|src/provider-sweep4-20261231.ts
OpenFEC|Elections|B|D:api-keys|FREE_KEY_REQUIRED|https://api.open.fec.gov|src/provider-sweep4-20261231.ts
Google Civic Information API|Elections|B|D:api-keys|FREE_KEY_REQUIRED|https://developers.google.com/civic-information/docs/using_api|src/provider-sweep4-20261231.ts
Ballotpedia|Elections|B|D:api-keys|UNKNOWN|https://ballotpedia.org/Ballotpedia:Buy_Political_Data|src/provider-sweep4-20261231.ts
Charity Navigator|Charities|B|D:api-keys|FREEMIUM|https://developer.charitynavigator.org/plans|src/provider-sweep4-20261231.ts
Charity Commission|Charities|B|D:api-keys|FREE_KEY_REQUIRED|https://api-portal.charitycommission.gov.uk/content/API_GET_functions_v1.pdf|src/provider-sweep4-20261231.ts
Every.org|Charities|B|D:api-keys|FREE_WITH_LIMITS|https://docs.every.org/docs/endpoints/nonprofits|src/provider-sweep4-20261231.ts
Candid GuideStar|Charities|B|D:api-keys|FREEMIUM|https://candid.org/data/explore-apis/|src/provider-sweep4-20261231.ts
WeatherLink|Weather stations personal|B|D:api-keys|FREEMIUM|https://weatherlink.github.io/v2-api/rate-limits|src/provider-sweep4-20261231.ts
Ecowitt|Weather stations personal|B|D:api-keys|FREE_KEY_REQUIRED|https://doc.ecowitt.net/getting-started/getting-started|src/provider-sweep4-20261231.ts
Ambient Weather Network|Weather stations personal|B|D:api-keys|FREEMIUM|https://github.com/ambient-weather/api-docs|src/provider-sweep4-20261231.ts
WeatherFlow Tempest|Weather stations personal|B|D:api-keys|FREE_WITH_LIMITS|https://weatherflow.github.io/Tempest/api/remote-developer-policy.html|src/provider-sweep4-20261231.ts
PurpleAir|Air quality|B|D:api-keys|FREEMIUM|https://api.purpleair.com/|src/provider-sweep4-20261231.ts
AirGradient|Air quality|B|D:api-keys|FREE_KEY_REQUIRED|https://www.airgradient.com/documentation/kb/where-do-i-access-the-api-documentation-api-token-and-local-api|src/provider-sweep4-20261231.ts
IQAir AirVisual|Air quality|B|D:api-keys|FREEMIUM|https://www.iqair.com/ca/air-quality-monitors/api|src/provider-sweep4-20261231.ts
Ambee|Air quality|B|D:api-keys|FREEMIUM|https://docs.ambeedata.com/apis/overview|src/provider-sweep4-20261231.ts
Mindat|Mining|B|D:api-keys|FREE_WITH_LIMITS|https://zh.mindat.org/a/how_to_get_my_mindat_api_key|src/provider-sweep4-20261231.ts
Shovels|Construction|B|D:api-keys|FREEMIUM|https://docs.shovels.ai/docs/knowledge-base/api/basics/credit-limits|src/provider-sweep4-20261231.ts
EasyPost|Logistics/freight|B|D:api-keys|FREEMIUM|https://www.easypost.com/shipping-api/|src/provider-sweep4-20261231.ts
Shippo|Logistics/freight|B|D:api-keys|FREEMIUM|https://goshippo.com/pricing/api|src/provider-sweep4-20261231.ts
Freightos|Logistics/freight|B|D:api-keys|FREE_WITH_LIMITS|https://yourCustomFreightosSite.freightos.com/api/shippingCalculator|src/provider-sweep4-20261231.ts
Ship24|Logistics/freight|B|D:api-keys|FREEMIUM|https://www.ship24.com/pricing?product=s24-prod-track-api-shipment|src/provider-sweep4-20261231.ts
Trove API|Museums/libraries/archives|B|D:api-keys|FREE_KEY_REQUIRED|https://trove.nla.gov.au/about/create-something/using-api|src/provider-sweep4-20261231.ts
Google Books API|Music/film/books|B|D:api-keys|FREE_KEY_REQUIRED|https://developers.google.com/books/docs/v1/using|src/provider-sweep4-20261231.ts
Bandsintown API|Music/film/books|B|D:api-keys|UNKNOWN|https://help.artists.bandsintown.com/en/articles/9186477-api-documentation|src/provider-sweep4-20261231.ts
Hardcover API|Music/film/books|B|A:GRAPHQL|FREEMIUM|https://github.com/hardcoverapp/hardcover-docs/blob/HEAD/src/content/docs/api/Getting-Started.mdx|src/provider-sweep4-20261231.ts
Untappd API|Recipes/food|B|D:api-keys|FREE_KEY_REQUIRED|https://untappd.com/terms/api|src/provider-sweep4-20261231.ts
RescueGroups.org API|Pets/animals|B|D:api-keys|FREE_KEY_REQUIRED|https://api.rescuegroups.org/v5/public/docs|src/provider-sweep4-20261231.ts
TheCatAPI|Pets/animals|B|D:api-keys|FREEMIUM|https://docs.thecatapi.com/docs/authorization|src/provider-sweep4-20261231.ts
TheDogAPI|Pets/animals|B|D:api-keys|FREEMIUM|https://docs.thedogapi.com/docs/intro|src/provider-sweep4-20261231.ts
Pl@ntNet API|Plants|B|D:api-keys|FREEMIUM|https://my.plantnet.org/pricing|src/provider-sweep4-20261231.ts
Tropicos API|Plants|B|D:api-keys|FREE_KEY_REQUIRED|https://services.tropicos.org/|src/provider-sweep4-20261231.ts
NASA ADS|Astronomy|B|D:api-keys|FREE_KEY_REQUIRED|https://github.com/hypergravity/adsabs-dev-api|src/provider-sweep4-20261231.ts
Le Systeme Solaire|Astronomy|B|D:api-keys|FREE_KEY_REQUIRED|https://api.le-systeme-solaire.net/en/|src/provider-sweep4-20261231.ts
BioGRID|Chemistry/biology|B|D:api-keys|FREE_KEY_REQUIRED|https://wiki.thebiogrid.org/doku.php/biogridrest|src/provider-sweep4-20261231.ts
BRENDA|Chemistry/biology|B|D:rest-https|FREE_KEY_REQUIRED|https://www.brenda-enzymes.de/soap.php|src/provider-sweep4-20261231.ts
CompTox|Chemistry/biology|B|D:api-keys|FREE_KEY_REQUIRED|https://www.epa.gov/comptox-tools/computational-toxicology-and-exposure-apis|src/provider-sweep4-20261231.ts
WebAIM|Accessibility|B|D:api-keys|FREEMIUM|https://wave.webaim.org/api/details|src/provider-sweep4-20261231.ts
Xweather|Weather radar/satellite|B|D:api-keys|FREEMIUM|https://www.xweather.com/products/weather-api|src/provider-sweep5-20261231.ts
Meteomatics|Weather radar/satellite|B|D:api-keys|UNKNOWN|https://www.meteomatics.com/en/weather-api/|src/provider-sweep5-20261231.ts
meteoblue|Weather radar/satellite|B|D:api-keys|FREEMIUM|https://business.meteoblue.com/products/weather-apis/free-weather-api|src/provider-sweep5-20261231.ts
Weatherbit|Weather radar/satellite|B|D:api-keys|FREEMIUM|https://www.weatherbit.io/pricing|src/provider-sweep5-20261231.ts
Admiralty Tidal|Tides/ocean|B|D:api-keys|FREEMIUM|https://developer.admiralty.co.uk/apis|src/provider-sweep5-20261231.ts
WorldTides|Tides/ocean|B|D:api-keys|FREEMIUM|https://www.worldtides.info/apidocs|src/provider-sweep5-20261231.ts
GFAS|Wildfire|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://confluence.ecmwf.int/spaces/CKB/pages/601301528/CAMS+global+biomass+burning+emissions+GFAS+data+documentation|src/provider-sweep5-20261231.ts
Google Pollen|Pollen|B|D:api-keys|FREEMIUM|https://developers.google.com/maps/documentation/pollen/usage-and-billing|src/provider-sweep5-20261231.ts
OpenUV|UV index|B|D:api-keys|FREEMIUM|https://www.openuv.io/|src/provider-sweep5-20261231.ts
NIWA|UV index|B|D:api-keys|UNKNOWN|https://developer.niwa.co.nz/docs/uv-api/latest/routes/data/get|src/provider-sweep5-20261231.ts
National Archives Catalog|Genealogy|B|D:api-keys|FREE_KEY_REQUIRED|https://www.archives.gov/research/catalog/help/api|src/provider-sweep5-20261231.ts
Permapeople|Seeds/gardening|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://permapeople.org/knowledgebase/api-docs/|src/provider-sweep5-20261231.ts
Edamam|Recipes/nutrition|B|D:api-keys|FREEMIUM|https://developer.edamam.com/recipe-api|src/provider-sweep5-20261231.ts
Nutritionix|Recipes/nutrition|B|D:api-keys|FREEMIUM|https://developer.nutritionix.com/docs/v2/search|src/provider-sweep5-20261231.ts
CalorieNinjas|Recipes/nutrition|B|D:api-keys|FREEMIUM|https://www.calorieninjas.com/api|src/provider-sweep5-20261231.ts
LogMeal|Recipes/nutrition|B|D:api-keys|FREEMIUM|https://docs.logmeal.com/docs/guides-essential-concepts-plans-limits|src/provider-sweep5-20261231.ts
Comic Vine|Comics/anime|B|D:api-keys|FREE_WITH_LIMITS|https://comicvine.gamespot.com/api|src/provider-sweep5-20261231.ts
Listen Notes|Podcasts|B|D:api-keys|FREEMIUM|https://www.listennotes.com/api/pricing/|src/provider-sweep5-20261231.ts
Podchaser|Podcasts|B|D:api-keys|FREEMIUM|https://www.podchaser.com/api|src/provider-sweep5-20261231.ts
Taddy|Podcasts|B|D:api-keys|FREEMIUM|https://taddy.org/developers/podcast-api|src/provider-sweep5-20261231.ts
TuneIn|Radio stations|B|D:api-keys|UNKNOWN|https://tunein.com/broadcasters/api/|src/provider-sweep5-20261231.ts
TheTVDB|TV guides|B|D:api-keys|FREEMIUM|https://support.thetvdb.com/kb/faq.php?id=62|src/provider-sweep5-20261231.ts
Gracenote|TV guides|B|D:api-keys|UNKNOWN|https://documentation.gracenote.com/on-api/html/Content/on-api-schema-docs/on-api-dev-guide.pdf|src/provider-sweep5-20261231.ts
Schedules Direct|TV guides|B|D:api-keys|FREEMIUM|https://schedulesdirect.org/membershiplevels|src/provider-sweep5-20261231.ts
Watchmode|Movies/showtimes|B|D:api-keys|FREEMIUM|https://api.watchmode.com/pricing|src/provider-sweep5-20261231.ts
Fandango|Movies/showtimes|B|D:api-keys|UNKNOWN|https://developer.iva-api.com/origin/apis-all/fandango-api-docs|src/provider-sweep5-20261231.ts
JustWatch|Movies/showtimes|B|D:api-keys|UNKNOWN|https://apis.justwatch.com/docs/api|src/provider-sweep5-20261231.ts
Songkick|Concerts|B|D:api-keys|UNKNOWN|https://support.songkick.com/hc/en-us/articles/360012423194-Access-the-Songkick-API|src/provider-sweep5-20261231.ts
JamBase|Concerts|B|D:api-keys|FREEMIUM|https://data.jambase.com/pricing|src/provider-sweep5-20261231.ts
Pollstar|Concerts|B|D:api-keys|UNKNOWN|https://data.pollstar.com/|src/provider-sweep5-20261231.ts
Skiddle|Festivals|B|D:api-keys|FREE_WITH_LIMITS|https://www.skiddle.com/api/join.php|src/provider-sweep5-20261231.ts
Humanitix|Festivals|B|D:api-keys|FREE_KEY_REQUIRED|https://help.humanitix.com/en/articles/8888275-create-and-manage-api-keys-for-the-humanitix-public-api|src/provider-sweep5-20261231.ts
RunSignup|Marathons/races|B|D:api-keys|FREE_KEY_REQUIRED|https://runsignup.com/API/Methods|src/provider-sweep5-20261231.ts
Trailforks|Trails|B|D:api-keys|FREE_WITH_LIMITS|https://www.trailforks.com/about/api/|src/provider-sweep5-20261231.ts
OnTheSnow|Ski|B|D:api-keys|UNKNOWN|https://partner.docs.onthesnow.com/|src/provider-sweep5-20261231.ts
RepeaterBook|Ham repeaters|B|D:api-keys|FREE_WITH_LIMITS|https://www.repeaterbook.com/wiki/doku.php?id=api|src/provider-sweep5-20261231.ts
HamQTH|Ham repeaters|B|D:api-keys|FREE_KEY_REQUIRED|https://www.hamqth.com/developers|src/provider-sweep5-20261231.ts
Merriam-Webster|Dictionaries/thesaurus|B|D:api-keys|FREEMIUM|https://dictionaryapi.com/|src/provider-sweep6-20261231.ts
WordsAPI|Dictionaries/thesaurus|B|D:api-keys|FREEMIUM|https://www.wordsapi.com/|src/provider-sweep6-20261231.ts
Big Huge Thesaurus|Dictionaries/thesaurus|B|D:api-keys|FREEMIUM|https://words.bighugelabs.com/api.php|src/provider-sweep6-20261231.ts
FavQs|Quotes|B|D:api-keys|FREEMIUM|https://favqs.com/api|src/provider-sweep6-20261231.ts
Humor API|Jokes|B|D:api-keys|FREEMIUM|https://humorapi.com/|src/provider-sweep6-20261231.ts
QuizAPI|Trivia|B|D:api-keys|FREEMIUM|https://quizapi.io/|src/provider-sweep6-20261231.ts
Numista|Currencies/coins|B|D:api-keys|FREEMIUM|https://en.numista.com/api/|src/provider-sweep6-20261231.ts
CoinAPI|Currencies/coins|B|D:api-keys|FREEMIUM|https://www.coinapi.io/|src/provider-sweep6-20261231.ts
GeoNames Postal|Postcodes|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://www.geonames.org/export/|src/provider-sweep6-20261231.ts
SmartyStreets|Postcodes|B|D:api-keys|FREEMIUM|https://www.smarty.com/products/apis/us-zipcode-api|src/provider-sweep6-20261231.ts
Numverify|Phone codes|B|D:api-keys|FREEMIUM|https://numverify.com/|src/provider-sweep6-20261231.ts
Abstract Phone Validation|Phone codes|B|D:api-keys|FREEMIUM|https://www.abstractapi.com/api/phone-validation-api|src/provider-sweep6-20261231.ts
TimeZoneDB|Time zones|B|D:api-keys|FREEMIUM|https://timezonedb.com/api|src/provider-sweep6-20261231.ts
Calendarific|Holidays world|B|D:api-keys|FREEMIUM|https://calendarific.com/api-documentation|src/provider-sweep6-20261231.ts
Abstract Holidays|Holidays world|B|D:api-keys|FREEMIUM|https://www.abstractapi.com/api/holidays-api|src/provider-sweep6-20261231.ts
HolidayAPI|Holidays world|B|D:api-keys|FREEMIUM|https://holidayapi.com/|src/provider-sweep6-20261231.ts
Astrology API|Horoscopes|B|D:api-keys|FREEMIUM|https://www.astrologyapi.com/|src/provider-sweep6-20261231.ts
Flaticon|Icons|B|D:api-keys|FREEMIUM|https://www.flaticon.com/api|src/provider-sweep6-20261231.ts
IconScout|Icons|B|D:api-keys|FREEMIUM|https://iconscout.com/api|src/provider-sweep6-20261231.ts
Poly Pizza|3D models|B|D:api-keys|FREEMIUM|https://poly.pizza/|src/provider-sweep6-20261231.ts
JoyPixels|Emojis|B|D:api-keys|FREEMIUM|https://www.joypixels.com/|src/provider-sweep6-20261231.ts
Imgflip|Memes|B|D:api-keys|FREEMIUM|https://imgflip.com/api|src/provider-sweep6-20261231.ts
GIPHY|GIFs|B|D:api-keys|FREEMIUM|https://developers.giphy.com/|src/provider-sweep6-20261231.ts
Klipy|GIFs|B|D:api-keys|FREEMIUM|https://klipy.com/|src/provider-sweep6-20261231.ts
Telegram Stickers|Stickers|B|D:api-keys|FREE_WITH_LIMITS|https://core.telegram.org/bots/api|src/provider-sweep6-20261231.ts
Wallhaven|Wallpapers|B|D:api-keys|FREEMIUM|https://wallhaven.cc/help/api|src/provider-sweep6-20261231.ts
PlugShare|EV charging|B|D:api-keys|UNKNOWN|https://company.plugshare.com/api.html|src/provider-sweep7-20261231.ts
Chargeprice|EV charging|B|D:api-keys|FREEMIUM|https://chargeprice.github.io/chargeprice-api-docs/|src/provider-sweep7-20261231.ts
A Better Routeplanner|EV charging|B|D:api-keys|FREEMIUM|https://abetterrouteplanner.com|src/provider-sweep7-20261231.ts
EV Database|EV charging|B|D:api-keys|UNKNOWN|https://ev-database.org/data-services-api|src/provider-sweep7-20261231.ts
Hubject|EV charging|B|D:api-keys|UNKNOWN|https://www.hubject.com|src/provider-sweep7-20261231.ts
Tankerkoenig|Fuel prices|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://creativecommons.tankerkoenig.de|src/provider-sweep7-20261231.ts
OilPriceAPI|Fuel prices|B|D:api-keys|FREEMIUM|https://docs.oilpriceapi.com|src/provider-sweep7-20261231.ts
Parkopedia|Parking data|B|D:api-keys|UNKNOWN|https://business.parkopedia.com/parking-data|src/provider-sweep7-20261231.ts
TollGuru|Tolls|B|D:api-keys|UNKNOWN|https://tollguru.com|src/provider-sweep7-20261231.ts
MarketCheck|Car specs/VIN|B|D:api-keys|FREEMIUM|https://www.marketcheck.com|src/provider-sweep7-20261231.ts
VinAudit|Car specs/VIN|B|D:api-keys|FREEMIUM|https://www.vinaudit.com|src/provider-sweep7-20261231.ts
CarsXE|Car specs/VIN|B|D:api-keys|FREEMIUM|https://carsxe.com|src/provider-sweep7-20261231.ts
Auto.dev|Car specs/VIN|B|D:api-keys|FREEMIUM|https://www.auto.dev|src/provider-sweep7-20261231.ts
Solcast|Solar/rooftop|B|D:api-keys|FREEMIUM|https://solcast.com|src/provider-sweep7-20261231.ts
PVOutput|Solar/rooftop|B|D:api-keys|FREE_WITH_LIMITS|https://pvoutput.org/help/api_specification.html|src/provider-sweep7-20261231.ts
Octopus Energy|Home energy|B|D:api-keys|FREE_WITH_LIMITS|https://developer.octopus.energy/docs/api/|src/provider-sweep7-20261231.ts
Tuya|Smart home|B|D:api-keys|FREEMIUM|https://developer.tuya.com|src/provider-sweep7-20261231.ts
TaxJar|Tax data|B|D:api-keys|FREEMIUM|https://developers.taxjar.com/api/reference/|src/provider-sweep7-20261231.ts
Avalara|Tax data|B|D:api-keys|UNKNOWN|https://developer.avalara.com|src/provider-sweep7-20261231.ts
Nasdaq Data Link|Bonds/treasuries|B|D:api-keys|FREEMIUM|https://data.nasdaq.com|src/provider-sweep7-20261231.ts
MetalpriceAPI|Commodities/metals|B|D:api-keys|FREEMIUM|https://metalpriceapi.com|src/provider-sweep7-20261231.ts
GoldAPI|Commodities/metals|B|D:api-keys|FREEMIUM|https://www.goldapi.io|src/provider-sweep7-20261231.ts
BambooHR|Payroll/HR|B|D:api-keys|UNKNOWN|https://www.bamboohr.com|src/provider-sweep7-20261231.ts
Crunchbase|Company data|B|D:api-keys|UNKNOWN|https://data.crunchbase.com|src/provider-sweep7-20261231.ts
ShipEngine|Shipping rates|B|D:api-keys|FREEMIUM|https://www.shipstation.com/api|src/provider-sweep7-20261231.ts
Porkbun|Domains/hosting|B|D:api-keys|FREEMIUM|https://porkbun.com|src/provider-sweep7-20261231.ts
Namecheap|Domains/hosting|B|D:api-keys|FREEMIUM|https://www.namecheap.com|src/provider-sweep7-20261231.ts
Plantwise Knowledge Bank|Agriculture/crops|B|D:api-keys|UNKNOWN|https://plantwiseplusknowledgebank.org/access-pest-management-guidance|src/provider-sweep8-20261231.ts
SHOM|Marine/fishing/tides|B|D:api-keys|UNKNOWN|https://services.data.shom.fr/support/en/node/4|src/provider-sweep8-20261231.ts
CheckWX|Aviation/drones/airports|B|D:api-keys|FREEMIUM|https://www.checkwxapi.com/pricing|src/provider-sweep8-20261231.ts
AVWX|Aviation/drones/airports|B|D:api-keys|FREEMIUM|https://info.avwx.rest/|src/provider-sweep8-20261231.ts
ESA DISCOS|Space/satellites|B|D:api-keys|FREE_KEY_REQUIRED|https://sdo.esoc.esa.int/|src/provider-sweep8-20261231.ts
Greyparrot|Waste/recycling|B|D:api-keys|UNKNOWN|https://www.greyparrot.ai|src/provider-sweep8-20261231.ts
Madaster|Waste/recycling|B|D:api-keys|UNKNOWN|https://madaster.com/pricing/|src/provider-sweep8-20261231.ts
BreezoMeter|Air quality|B|D:api-keys|FREEMIUM|https://developers.google.com/maps/documentation/air-quality/usage-and-billing|src/provider-sweep8-20261231.ts
AirKorea|Air quality|B|D:api-keys|FREE_KEY_REQUIRED|https://www.data.go.kr/data/15073861/openapi.do|src/provider-sweep8-20261231.ts
LegiScan|Legal/courts|B|D:api-keys|FREE_KEY_REQUIRED|https://legiscan.com/legiscan|src/provider-sweep8-20261231.ts
Democracy Works|Elections/voting|B|D:api-keys|FREE_WITH_LIMITS|https://www.democracy.works|src/provider-sweep8-20261231.ts
DHL Developer|Postal/tracking|B|D:api-keys|FREE_KEY_REQUIRED|https://developer.dhl.com|src/provider-sweep8-20261231.ts
Twilio Lookup|Telecom/phone|B|D:api-keys|FREEMIUM|https://twilio.com/docs/lookup/v2-api|src/provider-sweep8-20261231.ts
Vonage Number Insight|Telecom/phone|B|D:api-keys|FREEMIUM|https://developer.vonage.com|src/provider-sweep8-20261231.ts
Telnyx Number Lookup|Telecom/phone|B|D:api-keys|FREEMIUM|https://telnyx.com|src/provider-sweep8-20261231.ts
Veriphone|Telecom/phone|B|D:api-keys|FREEMIUM|https://veriphone.io|src/provider-sweep8-20261231.ts
RIPE Atlas|Internet speed/outages|B|D:api-keys|FREE_WITH_LIMITS|https://atlas.ripe.net|src/provider-sweep8-20261231.ts
GreyNoise|Cybersecurity/threat intel|B|D:api-keys|FREEMIUM|https://greynoise.io|src/provider-sweep8-20261231.ts
Shodan|Cybersecurity/threat intel|B|D:api-keys|FREEMIUM|https://www.shodan.io|src/provider-sweep8-20261231.ts
Censys|Cybersecurity/threat intel|B|D:api-keys|FREEMIUM|https://censys.com|src/provider-sweep8-20261231.ts
AlienVault OTX|Cybersecurity/threat intel|B|D:api-keys|FREE_KEY_REQUIRED|https://otx.alienvault.com|src/provider-sweep8-20261231.ts
DeHashed|Privacy/breach check|B|D:api-keys|FREEMIUM|https://dehashed.com|src/provider-sweep8-20261231.ts
Intelligence X|Privacy/breach check|B|D:api-keys|FREEMIUM|https://intelx.io|src/provider-sweep8-20261231.ts
LeakCheck|Privacy/breach check|B|D:api-keys|FREEMIUM|https://leakcheck.io|src/provider-sweep8-20261231.ts
SportStatsAPI|Sports scores/stats|B|D:api-keys|FREE_WITH_LIMITS|https://sportstatsapi.com/free-sports-api/|src/provider-sweep8-20261231.ts
Highlightly|Sports scores/stats|B|D:api-keys|FREEMIUM|https://highlightly.net/sport-api/documentation/|src/provider-sweep8-20261231.ts
TasteDive|Movies/TV|B|D:api-keys|FREE_KEY_REQUIRED|https://tastedive.com/read/api|src/provider-sweep8-20261231.ts
MovieGlu|Movies/TV|B|D:api-keys|FREEMIUM|https://developer.movieglu.com|src/provider-sweep8-20261231.ts
GameBrain|Games|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://gamebrain.co/api|src/provider-sweep8-20261231.ts
IsThereAnyDeal|Games|B|D:api-keys|FREE_KEY_REQUIRED|https://docs.isthereanydeal.com/|src/provider-sweep8-20261231.ts
LiteAPI|Travel/hotels/flights|B|D:api-keys|FREEMIUM|https://docs.nuitee.com/reference/api-pricing-usage-costs|src/provider-sweep8-20261231.ts
Tripgic|Travel/hotels/flights|B|D:api-keys|FREEMIUM|https://www.tripgic.com/playbook/free-travel-api/|src/provider-sweep8-20261231.ts
Ignav|Travel/hotels/flights|B|D:api-keys|FREE_WITH_LIMITS|https://ignav.com/docs|src/provider-sweep8-20261231.ts
StayingAPI|Travel/hotels/flights|B|D:api-keys|FREE_WITH_LIMITS|https://stayingapi.com/|src/provider-sweep8-20261231.ts
NeverApply|Jobs/careers/salaries|B|D:api-keys|FREE_WITH_LIMITS|https://neverapply.co/developers|src/provider-sweep8-20261231.ts
HiredNow AI|Jobs/careers/salaries|B|D:api-keys|FREE_WITH_LIMITS|https://www.hirednowai.com/jobs-api|src/provider-sweep8-20261231.ts
FreeDict|Translation/dictionaries|B|D:api-keys|FREE_WITH_LIMITS|https://freedict.com/api/docs|src/provider-sweep8-20261231.ts
Ik ben vermist|Pets/veterinary|B|D:api-keys|FREE_KEY_REQUIRED|https://ikbenvermist.be/en/api/|src/provider-sweep8-20261231.ts
Fieldwire|Construction/building permits|B|D:api-keys|UNKNOWN|https://help.fieldwire.com/hc/en-us/articles/205097173-Introduction-to-the-Fieldwire-API|src/provider-sweep9-20261231.ts
Reonomy|Real estate records|B|D:api-keys|UNKNOWN|https://api.reonomy.com/v2/docs/guides/getting-started/|src/provider-sweep9-20261231.ts
Bidgely|Utilities|B|D:api-keys|UNKNOWN|https://www.bidgely.com/|src/provider-sweep9-20261231.ts
Lemonade|Insurance|B|D:api-keys|UNKNOWN|https://www.lemonade.com/api|src/provider-sweep9-20261231.ts
Coterie|Insurance|B|D:api-keys|UNKNOWN|https://docs.coterieinsurance.com/|src/provider-sweep9-20261231.ts
Brex|Banking/fintech tools|B|D:api-keys|UNKNOWN|https://developer.brex.com/|src/provider-sweep9-20261231.ts
Lithic|Banking/fintech tools|B|D:api-keys|UNKNOWN|https://docs.lithic.com/docs/revolving-credit|src/provider-sweep9-20261231.ts
Marqeta|Banking/fintech tools|B|D:api-keys|UNKNOWN|https://www.marqeta.com/docs/developer-guides/core-api-quick-start|src/provider-sweep9-20261231.ts
Sovos|Accounting/tax tools|B|D:api-keys|UNKNOWN|https://docs.sovos.com/en/e-invoicing/indirect-tax-api/connect-to-sovos|src/provider-sweep9-20261231.ts
Papaya Global|HR/payroll|B|D:api-keys|UNKNOWN|https://docs.papayaglobal.com/api-reference/wallets-management|src/provider-sweep9-20261231.ts
Pipedrive|CRM/marketing|B|D:api-keys|UNKNOWN|https://developers.pipedrive.com/tutorials/create-a-deal-pipedrive-api|src/provider-sweep9-20261231.ts
Insightly|CRM/marketing|B|D:api-keys|UNKNOWN|https://www.insightly.com/|src/provider-sweep9-20261231.ts
Klaviyo|CRM/marketing|B|D:api-keys|FREEMIUM|https://www.klaviyo.com/pricing|src/provider-sweep9-20261231.ts
Sendcloud|Ecommerce/shipping tools|B|D:api-keys|FREEMIUM|https://www.sendcloud.com/pricing/|src/provider-sweep9-20261231.ts
ShipBob|Ecommerce/shipping tools|B|D:api-keys|UNKNOWN|https://support.shipbob.com/s/article/United-States-Fulfillment-Center-B2C-Pricing|src/provider-sweep9-20261231.ts
Tulip|Manufacturing/industrial|B|D:api-keys|UNKNOWN|https://www.tulip.co/plans/|src/provider-sweep9-20261231.ts
MachineMetrics|Manufacturing/industrial|B|D:api-keys|UNKNOWN|https://www.machinemetrics.com/pricing|src/provider-sweep9-20261231.ts
MaintainX|Manufacturing/industrial|B|D:api-keys|FREEMIUM|https://www.getmaintainx.com/pricing|src/provider-sweep9-20261231.ts
MRPeasy|Manufacturing/industrial|B|D:api-keys|UNKNOWN|https://www.mrpeasy.com/|src/provider-sweep9-20261231.ts
Zotero|Research/academic|B|D:api-keys|FREE_KEY_REQUIRED|https://www.zotero.org/support/dev/web_api/v2/file_upload|src/provider-sweep9-20261231.ts
Digital Public Library of America|Libraries/archives|B|D:api-keys|FREE_KEY_REQUIRED|https://pro.dp.la/developers|src/provider-sweep9-20261231.ts
Brooklyn Museum|Museums/culture|B|D:api-keys|UNKNOWN|https://techblog.brooklynmuseum.org/index.html@p=304.html|src/provider-sweep9-20261231.ts
Ateneum|Museums/culture|B|D:api-keys|FREE_KEY_REQUIRED|https://hack4.fi/hack4fi-2017/open-data-content/|src/provider-sweep9-20261231.ts
ListenBrainz|Music/audio tools|B|D:api-keys|FREE_KEY_REQUIRED|https://listenbrainz.readthedocs.io/en/latest/users/api-usage.html|src/provider-sweep9-20261231.ts
Last.fm|Music/audio tools|B|D:api-keys|UNKNOWN|https://support.last.fm/t/api-keys-will-require-pro-from-1st-december/121030|src/provider-sweep9-20261231.ts
Musixmatch|Music/audio tools|B|D:api-keys|UNKNOWN|https://musixmatch.mintlify.app/enterprises/distribution/overview|src/provider-sweep9-20261231.ts
JW Player|Video/streaming tools|B|D:api-keys|UNKNOWN|https://docs.jwplayer.com/platform/reference/authentication|src/provider-sweep9-20261231.ts
Bunny Stream|Video/streaming tools|B|D:api-keys|UNKNOWN|https://bunny.net/docs/api-reference/stream|src/provider-sweep9-20261231.ts
Noun Project|Photography/design|B|D:api-keys|FREEMIUM|https://api.thenounproject.com/getting_started.html|src/provider-sweep9-20261231.ts
Font Awesome|Photography/design|B|D:api-keys|FREEMIUM|https://docs.fontawesome.com/web/dig-deeper/tokens|src/provider-sweep9-20261231.ts
Brandfetch|Photography/design|B|D:api-keys|FREEMIUM|https://docs.brandfetch.com/concepts/authentication|src/provider-sweep9-20261231.ts
Datawrapper|Photography/design|B|D:api-keys|FREE_WITH_LIMITS|https://www.datawrapper.de/docs/what-you-can-do-with-our-api-and-how-to-use-it|src/provider-sweep9-20261231.ts
Write.as|Writing/publishing|B|D:api-keys|FREEMIUM|https://developers.write.as/docs/api/|src/provider-sweep9-20261231.ts
Neocities|Writing/publishing|B|D:api-keys|FREEMIUM|https://neocities.org/api|src/provider-sweep9-20261231.ts
TheNewsAPI|News/media tools|B|D:api-keys|FREEMIUM|https://www.thenewsapi.com/documentation|src/provider-sweep9-20261231.ts
Event Registry|News/media tools|B|D:api-keys|FREEMIUM|https://newsapi.ai/llms.txt|src/provider-sweep9-20261231.ts
Diffbot|News/media tools|B|D:api-keys|FREEMIUM|https://www.diffbot.com/docs/authentication|src/provider-sweep9-20261231.ts
Infermedica API|Health/wellness tools|B|D:api-keys|UNKNOWN|https://developer.infermedica.com/documentation/overview/faq|src/provider-sweep9-20261231.ts
Intervals.icu API|Fitness/sports tools|B|D:api-keys|FREE_KEY_REQUIRED|https://forum.intervals.icu/t/intervals-icu-oauth-support/2759|src/provider-sweep9-20261231.ts
Tripadvisor Terra API|Food/restaurants|B|D:api-keys|FREEMIUM|https://reviewlake.io/blog/tripadvisor-api|src/provider-sweep9-20261231.ts
Tandoor Recipes|Food/restaurants|B|D:api-keys|SELF_HOSTABLE|https://docs.tandoor.dev/install/docker/|src/provider-sweep9-20261231.ts
SinglePlatform|Food/restaurants|B|D:api-keys|UNKNOWN|https://docs.singleplatform.com/spv3/|src/provider-sweep9-20261231.ts
Barcode Spider|Retail/shopping tools|B|D:api-keys|FREEMIUM|https://www.barcodespider.com/api|src/provider-sweep9-20261231.ts
Fleetio API|Automotive|B|D:api-keys|UNKNOWN|https://help.fleetio.com/en_US/telematicsgps/fleetlocate-integration|src/provider-sweep9-20261231.ts
Alternative Fuels Data Center API|Automotive|B|D:api-keys|FREE_KEY_REQUIRED|https://developer.nlr.gov/docs/transportation/alt-fuel-stations-v1/|src/provider-sweep9-20261231.ts
Housecall Pro API|Home services|B|D:api-keys|UNKNOWN|https://docs.housecallpro.com/docs/housecall-public-api/b87d37ae48a0d-authentication|src/provider-sweep9-20261231.ts
Workiz API|Home services|B|D:api-keys|UNKNOWN|https://help.workiz.com/hc/en-us/articles/50737427251473-Accessing-your-Workiz-API-credentials|src/provider-sweep9-20261231.ts
AxisCare API|Childcare/eldercare|B|D:api-keys|UNKNOWN|https://rexautomaton.com/blog/axiscare-api-integration-automation|src/provider-sweep9-20261231.ts
Passare|Funeral/memorial|B|D:api-keys|UNKNOWN|https://support.passare.com/integrations|src/provider-sweep9-20261231.ts
Tribute Technology|Funeral/memorial|B|D:api-keys|UNKNOWN|https://support.tributetech.com/tributemanagementsoftware/integrations|src/provider-sweep9-20261231.ts
FuneralOne|Funeral/memorial|B|D:api-keys|UNKNOWN|https://providers.apievangelist.com/providers/funeralone/|src/provider-sweep9-20261231.ts
API.Bible|Religion/community|B|D:api-keys|FREEMIUM|https://www.api.bible/|src/provider-sweep9-20261231.ts
GlobalGiving API|Charity/volunteering|B|D:api-keys|FREE_KEY_REQUIRED|https://www.globalgiving.org/api/overview/|src/provider-sweep9-20261231.ts
JustGiving API|Charity/volunteering|B|D:api-keys|FREE_KEY_REQUIRED|https://developer.justgiving.com/apidocs/documentation|src/provider-sweep9-20261231.ts
Donorbox API|Charity/volunteering|B|D:api-keys|UNKNOWN|https://donorbox.zendesk.com/hc/en-us/articles/360061902812-How-to-set-up-your-Donorbox-API-for-the-API-Zapier-Integration|src/provider-sweep9-20261231.ts
Indian Kanoon|Legal/courts tools|B|D:api-keys|FREEMIUM|https://api.indiankanoon.org/documentation/|src/provider-sweep10-20261231.ts
TheyWorkForYou|Government/civic|B|D:api-keys|FREEMIUM|https://www.theyworkforyou.com/help/|src/provider-sweep10-20261231.ts
Democracy Club|Government/civic|B|D:api-keys|FREEMIUM|https://democracyclub.org.uk/data_apis/voting_information_api/|src/provider-sweep10-20261231.ts
Vote Smart|Government/civic|B|D:api-keys|UNKNOWN|https://justfacts.votesmart.org/share/|src/provider-sweep10-20261231.ts
WattTime|Energy/grid|B|D:api-keys|FREEMIUM|https://legacy-docs.watttime.org/|src/provider-sweep10-20261231.ts
GridStatus|Energy/grid|B|D:api-keys|FREEMIUM|https://www.gridstatus.io/platform/api|src/provider-sweep10-20261231.ts
ERCOT|Energy/grid|B|D:api-keys|FREE_KEY_REQUIRED|https://developer.ercot.com/applications/pubapi/user-guide/using-api/|src/provider-sweep10-20261231.ts
RCRAInfo|Water/waste|B|D:api-keys|FREE_KEY_REQUIRED|https://rcrapublic.epa.gov/rcra-hwip/data-access/public-apis|src/provider-sweep10-20261231.ts
RocketLaunch.live|Space/satellite|B|D:api-keys|FREEMIUM|https://www.rocketlaunch.live/api|src/provider-sweep10-20261231.ts
Ocean Networks Canada|Ocean/marine|B|D:api-keys|FREE_KEY_REQUIRED|https://data.oceannetworks.ca/OpenAPI|src/provider-sweep10-20261231.ts
MyMarketNews|Agriculture/food production|B|D:api-keys|FREE_KEY_REQUIRED|https://mymarketnews.ams.usda.gov/mars-api/getting-started/basic-instructions|src/provider-sweep10-20261231.ts
AfterShip|Logistics/freight|B|D:api-keys|UNKNOWN|https://www.aftership.com/docs/tracking/2025-07/quickstart/api-quick-start|src/provider-sweep10-20261231.ts
17TRACK|Logistics/freight|B|D:api-keys|FREEMIUM|https://asset.17track.net/api/document/v1_en/index.html|src/provider-sweep10-20261231.ts
Open Supply Hub|Logistics/freight|B|D:api-keys|FREEMIUM|https://info.opensupplyhub.org/developer-resources|src/provider-sweep10-20261231.ts
Swiftly|Rail/transit ops|B|D:api-keys|UNKNOWN|https://www.goswift.ly/|src/provider-sweep10-20261231.ts
Optibus|Rail/transit ops|B|D:api-keys|UNKNOWN|https://optibus.com/|src/provider-sweep10-20261231.ts
Everbridge|Emergency/public safety|B|D:api-keys|UNKNOWN|https://www.everbridge.com/|src/provider-sweep10-20261231.ts
AlertMedia|Emergency/public safety|B|D:api-keys|UNKNOWN|https://www.alertmedia.com/|src/provider-sweep10-20261231.ts
Huntress|Cybersecurity tools|B|D:api-keys|FREEMIUM|https://www.huntress.com/|src/provider-sweep10-20261231.ts
Arctic Wolf|Cybersecurity tools|B|D:api-keys|UNKNOWN|https://arcticwolf.com/|src/provider-sweep10-20261231.ts
Veriff|Identity/verification|B|D:api-keys|FREEMIUM|https://www.veriff.com/|src/provider-sweep10-20261231.ts
Socure|Identity/verification|B|D:api-keys|UNKNOWN|https://www.socure.com/|src/provider-sweep10-20261231.ts
Trulioo|Identity/verification|B|D:api-keys|UNKNOWN|https://www.trulioo.com/|src/provider-sweep10-20261231.ts
Ekata|Identity/verification|B|D:api-keys|UNKNOWN|https://ekata.com/|src/provider-sweep10-20261231.ts
Rapyd|Payments infrastructure|B|D:api-keys|UNKNOWN|https://www.rapyd.net/|src/provider-sweep10-20261231.ts
EBANX|Payments infrastructure|B|D:api-keys|UNKNOWN|https://www.ebanx.com/|src/provider-sweep10-20261231.ts
Nuvei|Payments infrastructure|B|D:api-keys|UNKNOWN|https://nuvei.com/|src/provider-sweep10-20261231.ts
Shift4|Payments infrastructure|B|D:api-keys|UNKNOWN|https://www.shift4.com/|src/provider-sweep10-20261231.ts
Nova Credit|Lending/credit|B|D:api-keys|UNKNOWN|https://www.novacredit.com/|src/provider-sweep10-20261231.ts
Salt Edge|Lending/credit|B|D:api-keys|FREEMIUM|https://www.saltedge.com/|src/provider-sweep10-20261231.ts
DriveWealth|Wealth/investing tools|B|D:api-keys|UNKNOWN|https://www.drivewealth.com/|src/provider-sweep10-20261231.ts
Komainu|Crypto custody/compliance|B|D:api-keys|UNKNOWN|https://komainu.com/|src/provider-sweep10-20261231.ts
Hex Trust|Crypto custody/compliance|B|D:api-keys|UNKNOWN|https://hextrust.com/|src/provider-sweep10-20261231.ts
Safeheron|Crypto custody/compliance|B|D:api-keys|FREEMIUM|https://www.safeheron.com/|src/provider-sweep10-20261231.ts
Notabene|Crypto custody/compliance|B|D:api-keys|UNKNOWN|https://notabene.id/|src/provider-sweep10-20261231.ts
Crossmint|NFT/gaming infra|B|D:api-keys|FREEMIUM|https://www.crossmint.com/|src/provider-sweep10-20261231.ts
Particle Network|NFT/gaming infra|B|D:api-keys|FREEMIUM|https://particle.network/|src/provider-sweep10-20261231.ts
AccelByte|NFT/gaming infra|B|D:api-keys|FREEMIUM|https://accelbyte.io/|src/provider-sweep10-20261231.ts
LootLocker|NFT/gaming infra|B|D:api-keys|FREEMIUM|https://lootlocker.com/|src/provider-sweep10-20261231.ts
FastSpring|Creator economy|B|D:api-keys|UNKNOWN|https://fastspring.com/|src/provider-sweep10-20261231.ts
ConvertKit|Creator economy|B|D:api-keys|FREEMIUM|https://convertkit.com/|src/provider-sweep10-20261231.ts
Auphonic|Podcast/audio production|B|D:api-keys|FREEMIUM|https://auphonic.com/developers|src/provider-sweep10-20261231.ts
Cleanvoice|Podcast/audio production|B|D:api-keys|FREEMIUM|https://docs.cleanvoice.ai/docs/v2|src/provider-sweep10-20261231.ts
Buzzsprout|Podcast/audio production|B|D:api-keys|FREEMIUM|https://www.buzzsprout.com/api|src/provider-sweep10-20261231.ts
Transistor|Podcast/audio production|B|D:api-keys|UNKNOWN|https://developers.transistor.fm/|src/provider-sweep10-20261231.ts
Vecteezy|Photography/stock media|B|D:api-keys|FREEMIUM|https://www.vecteezy.com/developers|src/provider-sweep10-20261231.ts
echo3D|3D/AR/VR tools|B|D:api-keys|FREEMIUM|https://www.echo3d.com/pricing|src/provider-sweep10-20261231.ts
Zappar|3D/AR/VR tools|B|D:api-keys|UNKNOWN|https://docs.zap.works/workspaces/workspace-plans/|src/provider-sweep10-20261231.ts
Skydio|Robotics/drones|B|D:api-keys|UNKNOWN|https://apidocs.skydio.com/docs/exploring-the-skydio-cloud-api|src/provider-sweep10-20261231.ts
SwitchBot|IoT/smart home|B|D:api-keys|FREE_KEY_REQUIRED|https://github.com/OpenWonderLabs/SwitchBotAPI|src/provider-sweep10-20261231.ts
Govee|IoT/smart home|B|D:api-keys|FREE_KEY_REQUIRED|https://govee.readme.io/reference/authentication|src/provider-sweep10-20261231.ts
Ultrahuman|Wearables/health devices|B|D:api-keys|UNKNOWN|https://www.ultrahuman.com/developers/api/?api=ppg|src/provider-sweep10-20261231.ts
Benchling|Genomics/biotech|B|D:api-keys|UNKNOWN|https://docs.benchling.com/docs/getting-started-1|src/provider-sweep10-20261231.ts
Seqera|Genomics/biotech|B|D:api-keys|FREEMIUM|https://docs.seqera.io/platform-api|src/provider-sweep10-20261231.ts
DrugBank|Pharma/clinical|B|D:api-keys|UNKNOWN|https://go.drugbank.com/pricing/|src/provider-sweep10-20261231.ts
Plant.id|Gardening/plants|B|D:api-keys|FREEMIUM|https://www.kindwise.com/faq|src/provider-sweep10-20261231.ts
Padlet|Education/learning|B|D:api-keys|FREEMIUM|https://docs.padlet.dev/reference/introduction|src/provider-sweep11-20270101.ts
ZipRecruiter|Jobs/hiring|B|D:api-keys|UNKNOWN|https://www.ziprecruiter.com/partner/documentation/authentication/|src/provider-sweep11-20270101.ts
Recruitee|Jobs/hiring|B|D:api-keys|FREEMIUM|https://docs.recruitee.com/reference/getting-started|src/provider-sweep11-20270101.ts
Teamtailor|Jobs/hiring|B|D:api-keys|FREEMIUM|https://docs.teamtailor.com/|src/provider-sweep11-20270101.ts
Expedia|Travel/booking|B|D:api-keys|UNKNOWN|https://developers.expediagroup.com/rapid|src/provider-sweep11-20270101.ts
Skyscanner|Travel/booking|B|D:api-keys|UNKNOWN|https://developers.skyscanner.net/docs/intro|src/provider-sweep11-20270101.ts
Viator|Travel/booking|B|D:api-keys|FREE_KEY_REQUIRED|https://docs.viator.com/partner-api/|src/provider-sweep11-20270101.ts
Snipcart|Retail/ecommerce tools|B|D:api-keys|FREEMIUM|https://docs.snipcart.com/v3/api-reference/authentication|src/provider-sweep11-20270101.ts
HouseCanary|Real estate/property|B|D:api-keys|UNKNOWN|https://www.housecanary.com/blog/real-estate-data-api-for-developers|src/provider-sweep11-20270101.ts
PropMix|Real estate/property|B|D:api-keys|FREE_WITH_LIMITS|https://www.propmix.io/|src/provider-sweep11-20270101.ts
Katana MRP|Manufacturing/supply|B|D:api-keys|FREEMIUM|https://developer.katanamrp.com/llms.txt|src/provider-sweep11-20270101.ts
Cin7|Manufacturing/supply|B|D:api-keys|UNKNOWN|https://api.cin7.com/api|src/provider-sweep11-20270101.ts
Plex Systems|Manufacturing/supply|B|D:api-keys|UNKNOWN|https://developers.plex.com/getstarted|src/provider-sweep11-20270101.ts
Associated Press|News/media|B|D:api-keys|UNKNOWN|https://developer.ap.org/|src/provider-sweep11-20270101.ts
Qobuz|Music/audio|B|D:api-keys|UNKNOWN|https://www.qobuz.com/|src/provider-sweep11-20270101.ts
Gumlet|Video/streaming|B|D:api-keys|FREEMIUM|https://docs.gumlet.com/reference/getting-started|src/provider-sweep11-20270101.ts
api.video|Video/streaming|B|D:api-keys|FREEMIUM|https://api.video/pricing|src/provider-sweep11-20270101.ts
Dacast|Video/streaming|B|D:api-keys|UNKNOWN|https://www.dacast.com/video-api|src/provider-sweep11-20270101.ts
Kaltura|Video/streaming|B|D:api-keys|UNKNOWN|https://corp.kaltura.com/pricing/media-services/|src/provider-sweep11-20270101.ts
Threema|Messaging/comms|B|D:api-keys|UNKNOWN|https://threema.ch/|src/provider-sweep11-20270101.ts
Viber|Messaging/comms|B|D:api-keys|UNKNOWN|https://www.viber.com/|src/provider-sweep11-20270101.ts
Moosend|Email/marketing|B|D:api-keys|UNKNOWN|https://moosend.com/|src/provider-sweep11-20270101.ts
Mailjet|Email/marketing|B|D:api-keys|FREEMIUM|https://www.mailjet.com/pricing/|src/provider-sweep11-20270101.ts
SparkPost|Email/marketing|B|D:api-keys|FREEMIUM|https://www.sparkpost.com/pricing/|src/provider-sweep11-20270101.ts
Elastic Email|Email/marketing|B|D:api-keys|FREEMIUM|https://elasticemail.com/pricing/|src/provider-sweep11-20270101.ts
Sourcegraph|Developer tools|B|D:api-keys|FREEMIUM|https://sourcegraph.com/pricing|src/provider-sweep11-20270101.ts
CodeRabbit|Developer tools|B|D:api-keys|FREEMIUM|https://www.coderabbit.ai/pricing|src/provider-sweep11-20270101.ts
Scaleway|Cloud/hosting|B|D:api-keys|UNKNOWN|https://www.scaleway.com/en/pricing/|src/provider-sweep11-20270101.ts
UpCloud|Cloud/hosting|B|D:api-keys|UNKNOWN|https://upcloud.com/pricing/|src/provider-sweep11-20270101.ts
Kamatera|Cloud/hosting|B|D:api-keys|UNKNOWN|https://www.kamatera.com/pricing/|src/provider-sweep11-20270101.ts
MotherDuck|Databases/data infra|B|D:api-keys|FREEMIUM|https://motherduck.com/pricing/|src/provider-sweep11-20270101.ts
Tinybird|Databases/data infra|B|D:api-keys|FREEMIUM|https://www.tinybird.co/pricing|src/provider-sweep11-20270101.ts
Granola|AI/ML platforms|B|D:api-keys|FREEMIUM|https://www.granola.ai/pricing|src/provider-sweep11-20270101.ts
Krisp|AI/ML platforms|B|D:api-keys|UNKNOWN|https://krisp.ai/pricing/|src/provider-sweep11-20270101.ts
Pictory|AI/ML platforms|B|D:api-keys|UNKNOWN|https://pictory.ai/pricing|src/provider-sweep11-20270101.ts
Fliki|AI/ML platforms|B|D:api-keys|FREEMIUM|https://fliki.ai/pricing|src/provider-sweep11-20270101.ts
Jawg|Maps/location|B|D:api-keys|FREEMIUM|https://www.jawg.io/en/pricing|src/provider-sweep11-20270101.ts
OpenCage|Maps/location|B|D:api-keys|UNKNOWN|https://opencagedata.com/pricing|src/provider-sweep11-20270101.ts
MapQuest|Maps/location|B|D:api-keys|UNKNOWN|https://developer.mapquest.com/|src/provider-sweep11-20270101.ts
what3words|Maps/location|B|D:api-keys|FREEMIUM|https://accounts.what3words.com/select-plan|src/provider-sweep11-20270101.ts
Visual Crossing|Weather/climate|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://www.visualcrossing.com/weather-data-pricing/|src/provider-sweep11-20270101.ts
AccuWeather|Weather/climate|B|D:api-keys|FREEMIUM|https://developer.accuweather.com/pricing|src/provider-sweep11-20270101.ts
SimFin|Finance/market data|B|D:api-keys|FREEMIUM|https://www.simfin.com|src/provider-sweep11-20270101.ts
Intrinio|Finance/market data|B|D:api-keys|UNKNOWN|https://intrinio.com/pricing|src/provider-sweep11-20270101.ts
TraderMade|Finance/market data|B|D:api-keys|UNKNOWN|https://www.tradermade.com/pricing|src/provider-sweep11-20270101.ts
Fixer|Finance/market data|B|D:api-keys|FREEMIUM|https://fixer.io/pricing|src/provider-sweep11-20270101.ts
Messari|Crypto data/tools|B|D:api-keys|UNKNOWN|https://docs.messari.io/api-reference/x402-payments|src/provider-sweep11-20270101.ts
Glassnode|Crypto data/tools|B|D:api-keys|UNKNOWN|https://docs.glassnode.com/|src/provider-sweep11-20270101.ts
LunarCrush|Crypto data/tools|B|D:api-keys|UNKNOWN|https://lunarcrush.com/pricing|src/provider-sweep11-20270101.ts
Moralis|Crypto data/tools|B|D:api-keys|UNKNOWN|https://moralis.com/pricing/|src/provider-sweep11-20270101.ts
Sportradar|Sports/fitness|B|D:api-keys|FREEMIUM|https://developer.sportradar.com/getting-started/docs/make-your-first-call|src/provider-sweep11-20270101.ts
SportsDataIO|Sports/fitness|B|D:api-keys|FREEMIUM|https://sportsdata.io/developers|src/provider-sweep11-20270101.ts
Giant Bomb|Games/entertainment|B|D:api-keys|FREE_KEY_REQUIRED|https://www.giantbomb.com/api/documentation|src/provider-sweep11-20270101.ts
MobyGames|Games/entertainment|B|D:api-keys|UNKNOWN|https://www.mobygames.com/api/subscribe/|src/provider-sweep11-20270101.ts
ISBNdb|Books/publishing|B|D:api-keys|FREEMIUM|https://isbndb.com/isbn-database|src/provider-sweep11-20270101.ts
LibraryThing|Books/publishing|B|D:api-keys|FREE_WITH_LIMITS|https://www.librarything.com/developer/documentation/talpa|src/provider-sweep11-20270101.ts
Papago|Translation/language|B|D:api-keys|UNKNOWN|https://api.ncloud-docs.com/docs/en/ai-naver-papagonmt|src/provider-sweep11-20270101.ts
SYSTRAN|Translation/language|B|D:api-keys|FREEMIUM|https://www.systransoft.com/pricing/developers/|src/provider-sweep11-20270101.ts
ModernMT|Translation/language|B|D:api-keys|UNKNOWN|https://www.modernmt.com/|src/provider-sweep11-20270101.ts
Wyze|Home/services|B|D:api-keys|UNKNOWN|https://developer-api-console.wyze.com/|src/provider-sweep11-20270101.ts
ChargeHub|Automotive/transport|B|D:api-keys|UNKNOWN|https://developer.chargehub.com/|src/provider-sweep11-20270101.ts
Moovit|Automotive/transport|B|D:api-keys|UNKNOWN|https://api-docs.moovit.com/|src/provider-sweep11-20270101.ts
UniCourt|Legal/compliance|B|D:api-keys|UNKNOWN|https://unicourt.com/blog/enterprise-api/|src/provider-sweep12-20270101.ts
Trellis|Legal/compliance|B|D:api-keys|UNKNOWN|https://support.trellis.law/trellis-api|src/provider-sweep12-20270101.ts
CivicPlus|Civic/government|B|D:api-keys|UNKNOWN|https://www.civicplus.help/municipal-websites-central/docs/api-and-web-central|src/provider-sweep12-20270101.ts
Electricity Maps|Energy/utilities|B|D:api-keys|FREEMIUM|https://www.electricitymaps.com/pricing|src/provider-sweep12-20270101.ts
PJM Data Miner|Energy/utilities|B|D:api-keys|FREE_WITH_LIMITS|https://www.pjm.com/markets-and-operations/etools/data-miner-2|src/provider-sweep12-20270101.ts
Global Flood Awareness System|Water/environment|B|D:api-keys|FREE_KEY_REQUIRED|https://confluence.ecmwf.int/spaces/CEMS/pages/242067481/Open+CEMS-Flood+Data|src/provider-sweep12-20270101.ts
AstronomyAPI|Space/astronomy|B|D:api-keys|FREE_KEY_REQUIRED|https://github.com/AstronomyAPI/Documentation/|src/provider-sweep12-20270101.ts
Semios|Agriculture/food supply|B|D:api-keys|UNKNOWN|https://www.semios.com/resources/blog/semios-wiseconn-integration/|src/provider-sweep12-20270101.ts
FourKites|Logistics/shipping|B|D:api-keys|UNKNOWN|https://fourkites.my.site.com/publicKB/s/tms-status-updates-api-integration|src/provider-sweep12-20270101.ts
Terminal49|Logistics/shipping|B|D:api-keys|FREEMIUM|https://terminal49.com/docs/api-docs/useful-info/entitlements|src/provider-sweep12-20270101.ts
Xeneta|Logistics/shipping|B|D:api-keys|UNKNOWN|https://www.xeneta.com/products/api|src/provider-sweep12-20270101.ts
Aviation Edge|Aviation/flight|B|D:api-keys|UNKNOWN|https://aviation-edge.com/aviation-api-list/|src/provider-sweep12-20270101.ts
ForeFlight|Aviation/flight|B|D:api-keys|UNKNOWN|https://ba.foreflight.com/all-integrations|src/provider-sweep12-20270101.ts
FlightRadar24|Aviation/flight|B|D:api-keys|UNKNOWN|https://fr24api.flightradar24.com/docs/credit-overview|src/provider-sweep12-20270101.ts
Noonlight|Emergency/safety|B|D:api-keys|UNKNOWN|https://www.noonlight.com/resources/faq|src/provider-sweep12-20270101.ts
Rave Mobile Safety|Emergency/safety|B|D:rest-https|UNKNOWN|https://www.avigilon.com/fs/documents/rave-alert-datasheet-en.pdf|src/provider-sweep12-20270101.ts
CodeRED|Emergency/safety|B|D:rest-https|UNKNOWN|https://codered.crisis24.com/articles/emergency-notification|src/provider-sweep12-20270101.ts
Validin|Cybersecurity|B|D:api-keys|FREEMIUM|https://www.validin.com/platform/api-access/|src/provider-sweep12-20270101.ts
LeakIX|Cybersecurity|B|D:api-keys|UNKNOWN|https://docs.leakix.net|src/provider-sweep12-20270101.ts
Criminal IP|Cybersecurity|B|D:api-keys|FREEMIUM|https://search.criminalip.io/pricing|src/provider-sweep12-20270101.ts
Netlas|Cybersecurity|B|D:api-keys|FREEMIUM|https://netlas.io/pricing/|src/provider-sweep12-20270101.ts
Chargebee|Payments/billing|B|D:api-keys|FREEMIUM|https://www.chargebee.com/pricing/|src/provider-sweep12-20270101.ts
Recurly|Payments/billing|B|D:api-keys|UNKNOWN|https://recurly.com/pricing/|src/provider-sweep12-20270101.ts
Maxio|Payments/billing|B|D:api-keys|UNKNOWN|https://www.maxio.com/llms.txt|src/provider-sweep12-20270101.ts
Metronome|Payments/billing|B|D:api-keys|UNKNOWN|https://docs.metronome.com/guides/implement-metronome/core-concepts/packages-overview|src/provider-sweep12-20270101.ts
Bloom Credit|Lending/credit|B|D:api-keys|UNKNOWN|https://bloomcredit.io/faqs/|src/provider-sweep12-20270101.ts
Spinwheel|Lending/credit|B|D:api-keys|UNKNOWN|https://docs.spinwheel.io/docs/quick-start|src/provider-sweep12-20270101.ts
MeasureOne|Lending/credit|B|D:api-keys|UNKNOWN|https://docs.measureone.com/api/openapi_3.2/openapi|src/provider-sweep12-20270101.ts
Truv|Lending/credit|B|D:api-keys|UNKNOWN|https://www.truv.com/order/consumer-lending|src/provider-sweep12-20270101.ts
Atomic Invest|Wealth/investing|B|D:api-keys|UNKNOWN|https://www.atomicvest.com/|src/provider-sweep12-20270101.ts
Apex Fintech Solutions|Wealth/investing|B|D:api-keys|UNKNOWN|https://docs.extend.apexclearing.com|src/provider-sweep12-20270101.ts
Dfns|Crypto custody/wallets|B|D:api-keys|UNKNOWN|https://docs.dfns.co/_llms/api-reference.txt|src/provider-sweep12-20270101.ts
Zodia Custody|Crypto custody/wallets|B|D:api-keys|UNKNOWN|https://zodia-custody.com/enabling-collateral-mobility-the-next-test-for-digital-asset-custody/|src/provider-sweep12-20270101.ts
Fireblocks|Crypto custody/wallets|B|D:api-keys|UNKNOWN|https://developers.fireblocks.com/api-reference/trading/get-rates|src/provider-sweep12-20270101.ts
BitGo|Crypto custody/wallets|B|D:api-keys|UNKNOWN|https://developers.bitgo.com/reference|src/provider-sweep12-20270101.ts
Abios|Gaming/esports|B|D:api-keys|UNKNOWN|https://abiosgaming.com/docs/en|src/provider-sweep12-20270101.ts
Challengermode|Gaming/esports|B|D:api-keys|UNKNOWN|https://www.challengermode.com/developers/docs|src/provider-sweep12-20270101.ts
Ayrshare|Creator economy|B|D:api-keys|UNKNOWN|https://www.ayrshare.com/pricing/|src/provider-sweep12-20270101.ts
Publer|Creator economy|B|D:api-keys|FREEMIUM|https://publer.com/blog/publer-api-for-marketers-and-developers/|src/provider-sweep12-20270101.ts
Metricool|Creator economy|B|D:api-keys|FREEMIUM|https://metricool.com/metricool-premium/|src/provider-sweep12-20270101.ts
Podscan|Podcast/audio|B|D:api-keys|FREEMIUM|https://podscan.fm/pricing|src/provider-sweep12-20270101.ts
Rephonic|Podcast/audio|B|D:api-keys|UNKNOWN|https://rephonic.com/developers|src/provider-sweep12-20270101.ts
Pinecast|Podcast/audio|B|D:api-keys|FREEMIUM|https://help.pinecast.com/article/130-whats-included-in-the-starter-plan|src/provider-sweep12-20270101.ts
Castos|Podcast/audio|B|D:api-keys|UNKNOWN|https://castos.com/pricing/|src/provider-sweep12-20270101.ts
Icons8|Stock media/design|B|D:api-keys|UNKNOWN|https://developers.icons8.com/pricing|src/provider-sweep12-20270101.ts
Logo.dev|Stock media/design|B|D:api-keys|FREE_WITH_ATTRIBUTION|https://www.logo.dev/pricing|src/provider-sweep12-20270101.ts
Google Fonts|Stock media/design|B|D:api-keys|FREE_KEY_REQUIRED|https://developers.google.com/fonts/docs/developer_api|src/provider-sweep12-20270101.ts
Vuforia|3D/AR/VR|B|D:api-keys|FREEMIUM|https://library.vuforia.com/library/faqs/pricing-and-licensing-options|src/provider-sweep12-20270101.ts
DeepAR|3D/AR/VR|B|D:api-keys|FREEMIUM|https://docs.deepar.ai/deepar-sdk/pricing/|src/provider-sweep12-20270101.ts
Meshy|3D/AR/VR|B|D:api-keys|FREEMIUM|https://www.meshy.ai/developers/blog/developer-platform-one-task/|src/provider-sweep12-20270101.ts
Banuba|3D/AR/VR|B|D:api-keys|UNKNOWN|https://www.banuba.com/pricing|src/provider-sweep12-20270101.ts
Foxglove|Robotics/automation|B|D:api-keys|FREEMIUM|https://foxglove.dev/pricing|src/provider-sweep12-20270101.ts
Formant|Robotics/automation|B|D:api-keys|UNKNOWN|https://www.formant.ai/how-it-works|src/provider-sweep12-20270101.ts
Viam|Robotics/automation|B|D:api-keys|FREEMIUM|https://www.viam.com/pricing|src/provider-sweep12-20270101.ts
InOrbit|Robotics/automation|B|D:api-keys|FREEMIUM|https://developer.inorbit.ai/api|src/provider-sweep12-20270101.ts
ThingSpeak|IoT/sensors|B|D:api-keys|FREE_WITH_LIMITS|https://thingspeak.mathworks.com:443/pages/license_faq|src/provider-sweep12-20270101.ts
Blynk|IoT/sensors|B|D:api-keys|FREEMIUM|https://www.blynk.io/blog/introducing-production-tier-more-room-for-growing-deployments|src/provider-sweep12-20270101.ts
Ubidots|IoT/sensors|B|D:api-keys|FREEMIUM|https://ubidots.com/pricing|src/provider-sweep12-20270101.ts
Losant|IoT/sensors|B|D:api-keys|FREEMIUM|https://docs.losant.com/rest-api/device/|src/provider-sweep12-20270101.ts
Validic|Wearables/health devices|B|D:api-keys|FREEMIUM|https://validic.com/blog/Validic-Inform-Is-Now-Free/|src/provider-sweep12-20270101.ts
DNAnexus|Genomics/biotech|B|D:api-keys|UNKNOWN|https://documentation.dnanexus.com/developer/workflows|src/provider-sweep12-20270101.ts
REDCap|Pharma/clinical|B|D:api-keys|SELF_HOSTABLE|https://projectredcap.org/about/faq/|src/provider-sweep12-20270101.ts
Shelterluv|Veterinary/pets|B|D:api-keys|UNKNOWN|https://www.shelterluv.com/faq|src/provider-sweep12-20270101.ts
TalentLMS|Education/learning|B|D:api-keys|FREEMIUM|https://help.talentlms.com/hc/en-us/articles/24874457011356-TalentLMS-API-V2|src/provider-sweep12-20270101.ts
HackerRank|Jobs/hiring|B|D:api-keys|UNKNOWN|https://www.hackerrank.com/frequently-asked-questions|src/provider-sweep12-20270101.ts
CodeSignal|Jobs/hiring|B|D:api-keys|UNKNOWN|https://codesignal.com/pricing/|src/provider-sweep12-20270101.ts
Schiphol Public Flight API|Transit/transport|C|D:rest-https|FREE_OAUTH|https://developer.schiphol.nl/news-and-updates/api-consumer-getting-started-guide|src/provider-sweep-20261231.ts
BarentsWatch AIS|Transit/transport|C|D:sse|FREE_OAUTH|https://www.barentswatch.no/en/articles/open-data-via-barentswatch/|src/provider-sweep-20261231.ts
Veritas Data|Earnings/commerce|C|B:mcp|FREE_OAUTH|https://veritasdata.dev/|src/provider-sweep-20261231.ts
Commerce Layer|Earnings/commerce|C|D:api-keys|FREE_WITH_LIMITS|https://commercelayer.io/llms.txt|src/provider-sweep-20261231.ts
Auth0|Identity/security|C|E:oidc|FREE_WITH_LIMITS|https://auth0.com/pricing|src/provider-sweep-20261231.ts
WorkOS AuthKit|Identity/security|C|E:oidc|FREE_WITH_LIMITS|https://workos.com/docs/authkit/environments|src/provider-sweep-20261231.ts
Stytch|Identity/security|C|E:oidc|FREE_WITH_LIMITS|https://stytch.com:443/pricing|src/provider-sweep-20261231.ts
Descope|Identity/security|C|E:oidc|FREE_WITH_LIMITS|https://www.descope.com/pricing|src/provider-sweep-20261231.ts
Hanko|Identity/security|C|D:rest-https|FREE_WITH_LIMITS|https://www.hanko.io/pricing|src/provider-sweep-20261231.ts
Logto|Identity/security|C|E:oidc|FREE_WITH_LIMITS|https://logto.io/pricing|src/provider-sweep-20261231.ts
Todoist|Files/productivity|C|D:oauth2|FREEMIUM|https://developer.todoist.com/appconsole.html|src/provider-sweep-20261231.ts
IGDB|Games|C|D:oauth2|FREE_OAUTH|https://api-docs.igdb.com/|src/provider-sweep2-20261231.ts
SEA-LION|Bots/brains|C|D:oauth2|FREE_WITH_LIMITS|https://github.com/aisingapore/sealion/blob/main/overview/faq.md|src/provider-sweep3-thin-20261231.ts
Sentinel Hub|Weather/earth|C|D:oauth2|FREE_OAUTH|https://documentation.v1.dataspace.copernicus.eu/Quotas.html|src/provider-sweep3-thin-20261231.ts
Buildkite|Code-dev|C|D:oauth2|FREEMIUM|https://buildkite.com/pricing/|src/provider-sweep3-thin-20261231.ts
CircleCI|Code-dev|C|D:oauth2|FREEMIUM|https://circleci.com/pricing/?utm_source=stackcompare&utm_medium=directory|src/provider-sweep3-thin-20261231.ts
Codecov|Code-dev|C|D:oauth2|FREEMIUM|https://about.codecov.io/pricing/|src/provider-sweep3-thin-20261231.ts
Northflank|Code-dev|C|D:oauth2|FREEMIUM|https://northflank.com/pricing|src/provider-sweep3-thin-20261231.ts
SonarQube Cloud|Code-dev|C|D:oauth2|FREEMIUM|https://www.sonarsource.com/products/sonarqube/cloud/new-pricing-plans-old/|src/provider-sweep3-thin-20261231.ts
European Patent Office Open Patent Services|Patents/IP|C|D:oauth2|FREE_WITH_LIMITS|https://www.epo.org/en/service-support/ordering/fair-use|src/provider-sweep4-20261231.ts
Google Patents|Patents/IP|C|D:oauth2|FREEMIUM|https://docs.cloud.google.com/bigquery/public-data|src/provider-sweep4-20261231.ts
EUIPO|Trademarks|C|D:oauth2|FREE_OAUTH|https://dev.euipo.europa.eu/product/28099|src/provider-sweep4-20261231.ts
IP Australia|Trademarks|C|D:oauth2|FREE_OAUTH|https://www.ipaustralia.gov.au/tools-and-research/professional-resources/apis|src/provider-sweep4-20261231.ts
Procore|Construction|C|D:oauth2|UNKNOWN|https://developers.procore.com/documentation/content/quick-start-guide|src/provider-sweep4-20261231.ts
Discogs API|Music/film/books|C|D:oauth2|FREE_OAUTH|https://www.discogs.com/developers/resources/database|src/provider-sweep4-20261231.ts
Genius API|Music/film/books|C|D:oauth2|FREE_OAUTH|https://docs.genius.com/|src/provider-sweep4-20261231.ts
Deezer API|Music/film/books|C|D:oauth2|UNKNOWN|https://developers.deezer.com/termsofuse|src/provider-sweep4-20261231.ts
Trakt API|Music/film/books|C|D:oauth2|FREEMIUM|https://developer.trakt.tv/docs/rate-limiting|src/provider-sweep4-20261231.ts
FatSecret Platform API|Recipes/food|C|D:oauth2|FREEMIUM|https://platform.fatsecret.com/api-editions|src/provider-sweep4-20261231.ts
Petfinder API|Pets/animals|C|D:oauth2|FREE_OAUTH|https://www.petfinder.com/developers/|src/provider-sweep4-20261231.ts
Bookshare|Accessibility|C|D:oauth2|FREEMIUM|https://apidocs.bookshare.org/|src/provider-sweep4-20261231.ts
FamilySearch|Genealogy|C|D:oauth2|FREE_OAUTH|https://developers.familysearch.org/main/docs/throttling|src/provider-sweep5-20261231.ts
Genesys PGR|Seeds/gardening|C|D:oauth2|FREE_OAUTH|https://docs.genesys-pgr.org/docs/api/|src/provider-sweep5-20261231.ts
Shikimori|Comics/anime|C|D:oauth2|FREE_OAUTH|https://shikimori.one/api/doc|src/provider-sweep5-20261231.ts
Letterboxd|Movies/showtimes|C|D:oauth2|UNKNOWN|https://api-docs.letterboxd.com/|src/provider-sweep5-20261231.ts
Eventbrite|Concerts|C|D:oauth2|FREE_OAUTH|https://support.eventbrite.com/hc/en-us/articles/34883396218386-Generate-an-API-key|src/provider-sweep5-20261231.ts
StubHub|Concerts|C|D:oauth2|UNKNOWN|https://developer.stubhub.com/|src/provider-sweep5-20261231.ts
Prokerala Astrology|Horoscopes|C|D:oauth2|FREEMIUM|https://api.prokerala.com/|src/provider-sweep6-20261231.ts
DVSA MOT|Vehicle history|C|D:oauth2|FREE_WITH_LIMITS|https://documentation.history.mot.api.gov.uk|src/provider-sweep7-20261231.ts
SolarEdge|Home energy|C|D:oauth2|FREE_WITH_LIMITS|https://www.solaredge.com|src/provider-sweep7-20261231.ts
Enphase|Home energy|C|D:oauth2|FREE_WITH_LIMITS|https://developer-v4.enphase.com/docs/quickstart.html|src/provider-sweep7-20261231.ts
UtilityAPI|Home energy|C|D:oauth2|UNKNOWN|https://utilityapi.com|src/provider-sweep7-20261231.ts
Rachio|Smart home|C|D:oauth2|FREE_WITH_LIMITS|https://rachio.com|src/provider-sweep7-20261231.ts
SmartThings|Smart home|C|D:oauth2|UNKNOWN|https://developer.smartthings.com/docs/getting-started/quickstart|src/provider-sweep7-20261231.ts
ecobee|Smart home|C|D:oauth2|FREE_WITH_LIMITS|https://www.ecobee.com|src/provider-sweep7-20261231.ts
Xero|Accounting/invoicing|C|D:oauth2|FREEMIUM|https://www.xero.com|src/provider-sweep7-20261231.ts
Strava|Fitness/nutrition|C|D:oauth2|FREEMIUM|https://www.strava.com|src/provider-sweep7-20261231.ts
USCIS Torch|Immigration/visas|C|D:oauth2|FREE_OAUTH|https://developer.uscis.gov/faqs|src/provider-sweep8-20261231.ts
EPO Open Patent Services|Patents/trademarks|C|D:oauth2|FREE_OAUTH|https://www.epo.org|src/provider-sweep8-20261231.ts
USPS Developer|Postal/tracking|C|D:oauth2|FREE_OAUTH|https://www.usps.com/business/web-tools-apis/|src/provider-sweep8-20261231.ts
UPS Developer|Postal/tracking|C|D:oauth2|FREE_OAUTH|https://developer.ups.com|src/provider-sweep8-20261231.ts
FedEx Developer|Postal/tracking|C|D:oauth2|FREE_OAUTH|https://developer.fedex.com|src/provider-sweep8-20261231.ts
Simkl|Movies/TV|C|D:oauth2|FREE_WITH_LIMITS|https://api.simkl.org/|src/provider-sweep8-20261231.ts
MangaBaka|Books/comics/manga|C|D:oauth2|FREE_OAUTH|https://mangabaka.org/developers/concepts/oauth-reference|src/provider-sweep8-20261231.ts
Accela|Construction/building permits|C|D:oauth2|UNKNOWN|https://developer.accela.com/docs/api_reference/api-index.html|src/provider-sweep9-20261231.ts
Arcadia|Utilities|C|D:oauth2|UNKNOWN|https://docs.arcadia.com/docs/api-quick-start-guide|src/provider-sweep9-20261231.ts
Bold Penguin|Insurance|C|D:oauth2|UNKNOWN|https://developers.boldpenguin.com/docs/terminal/terminal_overview/|src/provider-sweep9-20261231.ts
Vertex|Accounting/tax tools|C|D:oauth2|UNKNOWN|https://developer.vertexinc.com/oseries/docs/get-started-calculation|src/provider-sweep9-20261231.ts
Zoho Books|Accounting/tax tools|C|D:oauth2|FREEMIUM|https://www.zohohelp.com/books/pricing/pricing-comparison.html|src/provider-sweep9-20261231.ts
Paylocity|HR/payroll|C|D:oauth2|UNKNOWN|https://developer.paylocity.com/|src/provider-sweep9-20261231.ts
Culture Amp|HR/payroll|C|D:oauth2|UNKNOWN|https://support.cultureamp.com/en/articles/8675294-faq-culture-amp-api|src/provider-sweep9-20261231.ts
BigCommerce|Ecommerce/shipping tools|C|D:oauth2|UNKNOWN|https://support.bigcommerce.com/articles/en_US/Knowledge/Pricing|src/provider-sweep9-20261231.ts
Canvas LMS|Education/courses|C|D:oauth2|SELF_HOSTABLE|https://u46.instructure.com/doc/api/file.oauth.html|src/provider-sweep9-20261231.ts
Figshare|Research/academic|C|D:oauth2|FREE_OAUTH|https://docs.figshare.com/old_docs/oauth/|src/provider-sweep9-20261231.ts
Flat.io|Music/audio tools|C|D:oauth2|FREEMIUM|https://flat.io/developers/docs/api/authentication|src/provider-sweep9-20261231.ts
Wistia|Video/streaming tools|C|D:oauth2|FREEMIUM|https://docs.wistia.com/docs/authenticating-with-oauth2|src/provider-sweep9-20261231.ts
Brightcove|Video/streaming tools|C|D:oauth2|UNKNOWN|https://apis.support.brightcove.com/oauth/guides/getting-access-tokens.html|src/provider-sweep9-20261231.ts
Tumblr|Writing/publishing|C|D:oauth2|FREE_OAUTH|https://github.com/tumblr/docs/blob/HEAD/api.md|src/provider-sweep9-20261231.ts
Micro.blog|Writing/publishing|C|D:oauth2|FREEMIUM|https://help.micro.blog/t/oauth-in-micro-blog/1620|src/provider-sweep9-20261231.ts
Feedly|News/media tools|C|D:oauth2|UNKNOWN|https://docs.feedly.com/reference/authorization|src/provider-sweep9-20261231.ts
Withings API|Health/wellness tools|C|D:oauth2|FREE_OAUTH|https://oauth.withings.com/developer-guide/v3/integration-guide/public-health-data-api/get-access/oauth-authorization-url/|src/provider-sweep9-20261231.ts
Google Health API|Fitness/sports tools|C|D:oauth2|FREE_OAUTH|https://developers.google.com/health/migration|src/provider-sweep9-20261231.ts
Concept2 Logbook API|Fitness/sports tools|C|D:oauth2|FREE_OAUTH|https://log.concept2.com/developers/documentation/|src/provider-sweep9-20261231.ts
TrainingPeaks API|Fitness/sports tools|C|D:oauth2|UNKNOWN|https://help.trainingpeaks.com/hc/en-us/articles/234441128-TrainingPeaks-API|src/provider-sweep9-20261231.ts
Toast API|Food/restaurants|C|D:oauth2|UNKNOWN|https://doc.toasttab.com/doc/devguide/authentication.html|src/provider-sweep9-20261231.ts
Ecwid API|Retail/shopping tools|C|D:oauth2|UNKNOWN|https://www.zikkio.com/guides/ecwid-api|src/provider-sweep9-20261231.ts
Allegro API|Retail/shopping tools|C|D:oauth2|FREE_OAUTH|https://developer.allegro.pl/docs/flexible-bundles-api|src/provider-sweep9-20261231.ts
Smartcar API|Automotive|C|D:oauth2|FREEMIUM|https://smartcar.com/docs/getting-started/introduction|src/provider-sweep9-20261231.ts
Jobber API|Home services|C|D:oauth2|UNKNOWN|https://developer.getjobber.com/docs/building_your_app/app_authorization/|src/provider-sweep9-20261231.ts
CompanyCam API|Home services|C|D:oauth2|UNKNOWN|https://developers.companycam.com/oauth|src/provider-sweep9-20261231.ts
Procare Solutions|Childcare/eldercare|C|D:oauth2|UNKNOWN|https://supergood.ai/api-report-card/procare-solutions/llms.txt|src/provider-sweep9-20261231.ts
PointClickCare API|Childcare/eldercare|C|D:oauth2|UNKNOWN|https://dlthub.com/context/source/pointclickcare|src/provider-sweep9-20261231.ts
Planning Center API|Religion/community|C|D:oauth2|UNKNOWN|https://developer.planning.center/docs/#/overview/authentication|src/provider-sweep9-20261231.ts
Tiltify API|Charity/volunteering|C|D:oauth2|FREE_OAUTH|https://developers.tiltify.com/api-reference|src/provider-sweep9-20261231.ts
UK Trade Tariff|Logistics/freight|C|D:oauth2|FREE_OAUTH|https://docs.trade-tariff.service.gov.uk/the-trade-tariff-api.html|src/provider-sweep10-20261231.ts
IVAO|Aviation ops|C|D:oauth2|FREE_OAUTH|https://wiki.ivao.aero/en/home/devops/api/whazuup/file-format-v2|src/provider-sweep10-20261231.ts
RapidSOS|Emergency/public safety|C|D:oauth2|UNKNOWN|https://rapidsos.com/|src/provider-sweep10-20261231.ts
Atomic Financial|Lending/credit|C|D:oauth2|UNKNOWN|https://www.atomicfi.com/|src/provider-sweep10-20261231.ts
Argyle|Lending/credit|C|D:oauth2|FREEMIUM|https://argyle.com/|src/provider-sweep10-20261231.ts
Tradier|Wealth/investing tools|C|D:oauth2|FREEMIUM|https://tradier.com/|src/provider-sweep10-20261231.ts
DroneDeploy|Robotics/drones|C|D:oauth2|UNKNOWN|https://developer-docs.dronedeploy.com/api/introduction|src/provider-sweep10-20261231.ts
Aqara|IoT/smart home|C|D:oauth2|FREE_OAUTH|https://opendoc.aqara.cn/en/docs/developmanual/authManagement/aqaraauthMode.html|src/provider-sweep10-20261231.ts
Suunto|Wearables/health devices|C|D:oauth2|FREE_OAUTH|https://apizone.suunto.com/how-to-start|src/provider-sweep10-20261231.ts
COROS|Wearables/health devices|C|D:oauth2|UNKNOWN|https://support.coros.com/hc/en-us/articles/53181766856724-Partner-API-Access|src/provider-sweep10-20261231.ts
Whoop|Wearables/health devices|C|D:oauth2|FREE_OAUTH|https://developer.whoop.com/docs/developing/oauth/|src/provider-sweep10-20261231.ts
LearnWorlds|Education/learning|C|D:oauth2|FREEMIUM|https://www.learnworlds.dev/docs/api/b6b6c2d4906e9-authentication|src/provider-sweep11-20270101.ts
Schoology|Education/learning|C|D:oauth2|UNKNOWN|https://developers.schoology.com/api-documentation/rest-api-v1/search|src/provider-sweep11-20270101.ts
PowerSchool|Education/learning|C|D:oauth2|UNKNOWN|https://ps.powerschool-docs.com/pssis-admin/25.1/view-oauth-client-credentials|src/provider-sweep11-20270101.ts
Personio|Jobs/hiring|C|D:oauth2|FREEMIUM|https://developer.personio.de/docs/getting-started-with-the-personio-api|src/provider-sweep11-20270101.ts
Travelport|Travel/booking|C|D:oauth2|UNKNOWN|https://support.travelport.com/webhelp/jsonapis/airv9/content/GeneralProject/Oauth.htm|src/provider-sweep11-20270101.ts
OpenTable|Food/restaurants|C|D:oauth2|UNKNOWN|https://docs.opentable.com/|src/provider-sweep11-20270101.ts
ChowNow|Food/restaurants|C|D:oauth2|UNKNOWN|https://developer.chownow.com/docs/authentication|src/provider-sweep11-20270101.ts
Lightspeed|Food/restaurants|C|D:oauth2|FREEMIUM|https://developers.lightspeedhq.com/retail/introduction/authentication/|src/provider-sweep11-20270101.ts
commercetools|Retail/ecommerce tools|C|D:oauth2|UNKNOWN|https://docs.commercetools.com/api/authorization|src/provider-sweep11-20270101.ts
Autodesk|Construction/engineering|C|D:oauth2|FREE_WITH_LIMITS|https://aps.autodesk.com/en/docs/oauth/v2/overview/basics|src/provider-sweep11-20270101.ts
Bluebeam|Construction/engineering|C|D:oauth2|UNKNOWN|https://support.bluebeam.com/developer/authentication-guide.html|src/provider-sweep11-20270101.ts
Bentley Systems|Construction/engineering|C|D:oauth2|FREE_WITH_LIMITS|https://developer.bentley.com/apis/overview/authorization/web-app/|src/provider-sweep11-20270101.ts
Trimble|Construction/engineering|C|D:oauth2|UNKNOWN|https://developer.trimble.com/docs/connect/guides/integrate/legacy|src/provider-sweep11-20270101.ts
Inoreader|News/media|C|D:oauth2|FREEMIUM|https://www.inoreader.com/developers/index|src/provider-sweep11-20270101.ts
NewsBlur|News/media|C|D:oauth2|FREE_WITH_ATTRIBUTION|https://newsblur.com/api|src/provider-sweep11-20270101.ts
SoundCloud|Music/audio|C|D:oauth2|FREEMIUM|https://developers.soundcloud.com/docs/api/guide|src/provider-sweep11-20270101.ts
Bandcamp|Music/audio|C|D:oauth2|UNKNOWN|https://bandcamp.com/developer|src/provider-sweep11-20270101.ts
Mixcloud|Music/audio|C|D:oauth2|FREE_OAUTH|https://www.mixcloud.com/developers/|src/provider-sweep11-20270101.ts
Pinterest|Social/community|C|D:oauth2|FREE_OAUTH|https://developers.pinterest.com/docs/|src/provider-sweep11-20270101.ts
KakaoTalk|Messaging/comms|C|D:oauth2|FREE_OAUTH|https://developers.kakao.com/|src/provider-sweep11-20270101.ts
Zalo|Messaging/comms|C|D:oauth2|UNKNOWN|https://developers.zalo.me/|src/provider-sweep11-20270101.ts
TickTick|Productivity/calendar|C|D:oauth2|FREEMIUM|https://developer.ticktick.com/|src/provider-sweep11-20270101.ts
SavvyCal|Productivity/calendar|C|D:oauth2|FREEMIUM|https://docs.savvycal.com/plans-and-pricing|src/provider-sweep11-20270101.ts
Sunsama|Productivity/calendar|C|D:oauth2|UNKNOWN|https://www.sunsama.com/pricing|src/provider-sweep11-20270101.ts
StackBlitz|Developer tools|C|D:oauth2|FREEMIUM|https://stackblitz.com/|src/provider-sweep11-20270101.ts
Contabo|Cloud/hosting|C|D:oauth2|UNKNOWN|https://contabo.com/en/|src/provider-sweep11-20270101.ts
Netatmo|Weather/climate|C|D:oauth2|FREE_OAUTH|https://dev.netatmo.com/apidocumentation/oauth|src/provider-sweep11-20270101.ts
Runalyze|Sports/fitness|C|D:oauth2|FREEMIUM|https://runalyze.com/doc-api|src/provider-sweep11-20270101.ts
Smashrun|Sports/fitness|C|D:oauth2|FREE_OAUTH|https://api.smashrun.com/v1/documentation|src/provider-sweep11-20270101.ts
Clio|Legal/compliance|C|D:oauth2|UNKNOWN|https://developers.support.clio.com/hc/en-us/articles/360004691033-Obtaining-authorization-as-a-developer-North-American-instance|src/provider-sweep12-20270101.ts
PracticePanther|Legal/compliance|C|D:oauth2|UNKNOWN|https://support.practicepanther.com/en/articles/479897-practicepanther-api|src/provider-sweep12-20270101.ts
Tibber|Energy/utilities|C|D:oauth2|UNKNOWN|https://developer.tibber.com/docs/guides/calling-api|src/provider-sweep12-20270101.ts
Zooniverse|Space/astronomy|C|D:oauth2|FREE_OAUTH|https://github.com/zooniverse/panoptes-cli/|src/provider-sweep12-20270101.ts
Climate FieldView|Agriculture/food supply|C|D:oauth2|UNKNOWN|https://dev.fieldview.com/technical-documentation|src/provider-sweep12-20270101.ts
John Deere Operations Center|Agriculture/food supply|C|D:oauth2|FREE_WITH_LIMITS|https://developer.deere.com/dev-docs/boundaries|src/provider-sweep12-20270101.ts
project44|Logistics/shipping|C|D:oauth2|UNKNOWN|https://developers.project44.com/api-reference/api-docs|src/provider-sweep12-20270101.ts
Lufthansa Open API|Aviation/flight|C|D:oauth2|FREE_WITH_LIMITS|https://developer.lufthansa.com/docs|src/provider-sweep12-20270101.ts
Frontegg|Identity/auth|C|D:oauth2|FREEMIUM|https://frontegg.com/pricing|src/provider-sweep12-20270101.ts
PropelAuth|Identity/auth|C|D:oauth2|FREEMIUM|https://www.propelauth.com/post/best-managed-auth-for-startups-in-2026|src/provider-sweep12-20270101.ts
Addepar|Wealth/investing|C|D:oauth2|UNKNOWN|https://developers.addepar.com/docs/resource-overview|src/provider-sweep12-20270101.ts
Toornament|Gaming/esports|C|D:oauth2|UNKNOWN|https://developer.toornament.com/v2/security/authorization|src/provider-sweep12-20270101.ts
Dexcom|Wearables/health devices|C|D:oauth2|FREE_OAUTH|https://developer.dexcom.com/docs/dexcom/authentication|src/provider-sweep12-20270101.ts
Sahha|Wearables/health devices|C|D:oauth2|FREEMIUM|https://sahha.ai/pricing/|src/provider-sweep12-20270101.ts
SciNote|Genomics/biotech|C|D:oauth2|FREEMIUM|https://www.scinote.net/product/integrations-and-api/|src/provider-sweep12-20270101.ts
protocols.io|Genomics/biotech|C|D:oauth2|FREEMIUM|https://www.protocols.io/plans/academia|src/provider-sweep12-20270101.ts
Veeva|Pharma/clinical|C|D:oauth2|UNKNOWN|https://general.veevavault.dev/qualityone/vault-api/api-reference/26.3/authentication|src/provider-sweep12-20270101.ts
Brightspace|Education/learning|C|D:oauth2|UNKNOWN|https://docs.valence.desire2learn.com/basic/oauth2.html|src/provider-sweep12-20270101.ts
Docebo|Education/learning|C|D:oauth2|UNKNOWN|https://developer.docebo.com/docs/apis-authentication|src/provider-sweep12-20270101.ts
Kahoot|Education/learning|C|D:oauth2|UNKNOWN|https://support.kahoot.com/hc/en-us/articles/11735948502931-Guide-to-Kahoot-reports-API|src/provider-sweep12-20270101.ts
iCIMS|Jobs/hiring|C|D:oauth2|UNKNOWN|https://developer-community.icims.com/faq|src/provider-sweep12-20270101.ts`.split('\n');
