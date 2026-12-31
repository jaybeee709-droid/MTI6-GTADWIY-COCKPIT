/* MTI6 provider sweep5 2026-12-31 (Daniel keep sweeping): remaining angles genealogy/seeds/recipes-nutrition/cocktails/board-games/comics-anime/podcasts/radio/TV-guides/movies-showtimes/concerts/festivals/marathons/weather-radar-satellite/tides-ocean/earthquakes-volcano/wildfire/pollen/UV/soil/fishing-hunting-regs/camping-parks/trails/ski/surf/diving/aviation-charts/nautical-charts/ham-repeaters/satellite-tracking/ISS/asteroids/exoplanets. 123 NEW providers, names grep ZERO hits in src at 9744de7 incl sweeps1-4. Honest CATALOG/NOT_CONNECTED, exact cost, rate sourced-or-UNKNOWN, fallback NO_DATA, execution DISABLED, no signup/key/probe claimed. Regs/charts rows official-source link-out, never advice/navigation. */
import { KEYLESS_420 } from './keyless-420-registry.ts';
import { CONNECTOR_PROFILES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { CONNECTOR_PROFILES_BATCH5 } from './connector-profiles-batch5.ts';
import { CONNECTOR_PROFILES_BATCH6 } from './connector-profiles-batch6.ts';
import { PROVIDER_SWEEP_20261231 } from './provider-sweep-20261231.ts';
import { PROVIDER_SWEEP2_20261231 } from './provider-sweep2-20261231.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231.ts';
import { FALLBACK_FEEDS_20261231 } from './fallback-feeds-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';
export const PROVIDER_SWEEP5_EXECUTION = 'DISABLED' as const;
export function providerSweep5CanExecute(): false { return false; }
export const PROVIDER_SWEEP5_SECTIONS = ["Weather radar/satellite", "Tides/ocean", "Earthquakes/volcano", "Wildfire", "Pollen", "UV index", "Soil", "Genealogy", "Seeds/gardening", "Recipes/nutrition", "Cocktails", "Board games", "Comics/anime", "Podcasts", "Radio stations", "TV guides", "Movies/showtimes", "Concerts", "Festivals", "Marathons/races", "Fishing/hunting regs", "Camping/parks", "Trails", "Ski", "Surf", "Diving", "Aviation charts", "Nautical charts", "Ham repeaters", "Satellite tracking", "ISS", "Asteroids", "Exoplanets"] as const;
export type ProviderSweep5Section = typeof PROVIDER_SWEEP5_SECTIONS[number];
export type ProviderSweep5CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'SELF_HOSTABLE'|'UNKNOWN';
export interface ProviderSweep5Row { id:string; name:string; section:ProviderSweep5Section; hookupMethod:string; authClass:AuthClass; costClass:ProviderSweep5CostClass; rateLimit:string; sourceUrl:string; note:string; state:'CATALOG'|'NOT_CONNECTED'; fallbacks:string[]; canExecute:false; }
const ROWS: Array<[string,ProviderSweep5Section,string,AuthClass,ProviderSweep5CostClass,string,string,string]> = [
 [
  "Xweather",
  "Weather radar/satellite",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "15000 accesses/month free; per-minute UNKNOWN",
  "https://www.xweather.com/products/weather-api",
  "Radar/satellite layers, lightning, alerts, tides via client_id+secret; TRAP free tier terms testing/non-commercial, endpoint access multipliers (lightning 10x), no spending cap on pay-as-you-go"
 ],
 [
  "Meteomatics",
  "Weather radar/satellite",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://www.meteomatics.com/en/weather-api/",
  "1800+ params, radar/satellite/station obs, multi-model REST; TRAP quote-only sales contract, no public price or free tier found, credentials issued after sales contact"
 ],
 [
  "meteoblue",
  "Weather radar/satellite",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "10M credits free for 1 year (~1250-2500 calls)",
  "https://business.meteoblue.com/products/weather-apis/free-weather-api",
  "Forecast packages incl. radar/satellite-blended models; TRAP credits-not-calls accounting, free credits expire after 1 year, key in query string"
 ],
 [
  "ESWD",
  "Weather radar/satellite",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "25 reports at a time public account",
  "https://eswd.eu/en/signup",
  "European Severe Weather Database QC'd tornado/hail/flood reports; TRAP non-commercial public tier, no CSV/bulk, manual registration review up to 7 working days, commercial use by arrangement"
 ],
 [
  "Weatherbit",
  "Weather radar/satellite",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "50 requests/day free, 1 req/sec",
  "https://www.weatherbit.io/pricing",
  "Current/forecast/ag-weather/soil APIs; TRAP free tier non-commercial only (CC BY-NC), tiny 50/day cap, paid tiers by daily calls"
 ],
 [
  "Admiralty Tidal",
  "Tides/ocean",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://developer.admiralty.co.uk/apis",
  "UKHO authoritative tidal height/stream predictions UK+Ireland; TRAP Discovery free tier limited horizon (current+6 days), Foundation/Premium paid 1-year subscriptions, Crown copyright attribution"
 ],
 [
  "WorldTides",
  "Tides/ocean",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "Credit-based: 1 credit per 7 days extremes/heights",
  "https://www.worldtides.info/apidocs",
  "Global tide heights/extremes/datums/stations/plots; TRAP paid credits after small trial allowance, licence splits Individual/Mobile vs Website plans, caching/sharing restricted by plan"
 ],
 [
  "OceanOPS",
  "Tides/ocean",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.ocean-ops.org/api/help/",
  "GOOS ocean observing platform metadata (buoys, floats, gliders, tide gauges) JSON/XML REST; TRAP metadata not observations, free only educational/non-commercial with acknowledgement, other use needs permission"
 ],
 [
  "Argo GDAC",
  "Tides/ocean",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://argo.ucsd.edu/data/data-from-gdacs/",
  "Global profiling-float temperature/salinity NetCDF via HTTPS/FTP/rsync, CC-BY; TRAP delayed-mode QC up to 6 months, archive changes daily so cite monthly DOI snapshot"
 ],
 [
  "Raspberry Shake",
  "Earthquakes/volcano",
  "D:rest-https",
  "A",
  "FREE_WITH_LIMITS",
  "Max 24h data per FDSN request",
  "https://manual.raspberryshake.org/fdsn.html",
  "Citizen seismometer network waveforms/metadata via FDSNWS miniSEED/StationXML; TRAP data T-30min delayed, no event service, real-time streaming paid, commercial archive access negotiated"
 ],
 [
  "PHIVOLCS",
  "Earthquakes/volcano",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.phivolcs.dost.gov.ph",
  "Philippines official earthquake/volcano bulletins with magnitude/depth/intensities; TRAP link-out only, no documented public API/feed found, bulletin pages not machine-structured"
 ],
 [
  "Kandilli",
  "Earthquakes/volcano",
  "D:rest-https",
  "G",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.koeri.boun.edu.tr/scripts/lst0.asp",
  "Türkiye KOERI recent earthquake list and catalog since 1900; TRAP HTML table only, scientific/non-commercial use with attribution, commercial use needs written permission, preliminary solutions"
 ],
 [
  "MIROVA",
  "Earthquakes/volcano",
  "D:rest-https",
  "G",
  "UNKNOWN",
  "UNKNOWN",
  "https://www.mirovaweb.it/NRT/about.php",
  "Near-real-time volcanic thermal anomalies/Volcanic Radiative Power from MODIS/VIIRS/Sentinel-2/Landsat, hours after overpass; TRAP website/link-out, data-use terms must be checked before redistribution"
 ],
 [
  "CWFIS",
  "Wildfire",
  "C:wms-wmts",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://cwfis.cfs.nrcan.gc.ca/downloads/docs/en/how-tos/how-to-access-cwfis-data-services.pdf",
  "Canada wildland fire hotspots, active fires, fire danger/weather via GeoServer WMS/WFS/WCS + CSV downloads, Open Government Licence Canada; TRAP seasonal update cadence, approximations not for safety decisions"
 ],
 [
  "DEA Hotspots",
  "Wildfire",
  "C:wms-wmts",
  "A",
  "UNKNOWN",
  "UNKNOWN",
  "https://knowledge.dea.ga.gov.au/data/product/dea-hotspots/",
  "Australia thermal hotspots (MODIS/VIIRS/Himawari) WMS/WFS/KML/GeoJSON updated every 10 min; TRAP not real-time, not for safety-of-life, false positives (industry/gas flares), secure service restricted to gov emergency orgs"
 ],
 [
  "InciWeb",
  "Wildfire",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://inciweb.wildfire.gov/",
  "US interagency incident pages: size, containment, closures, maps, announcements; TRAP link-out/narrative source, no documented public API, evacuation orders live with county agencies not here"
 ],
 [
  "GFAS",
  "Wildfire",
  "D:api-keys",
  "B",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://confluence.ecmwf.int/spaces/CKB/pages/601301528/CAMS+global+biomass+burning+emissions+GFAS+data+documentation",
  "CAMS global fire radiative power and biomass-burning emissions 0.1deg GRIB via Atmosphere Data Store CDS API; TRAP ECMWF account + licence acceptance required, attribution mandatory, near-real-time via separate data-portal application"
 ],
 [
  "Google Pollen",
  "Pollen",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "6000 queries/minute; 5000 free requests/month then pay-as-you-go",
  "https://developers.google.com/maps/documentation/pollen/usage-and-billing",
  "5-day pollen forecast by type/species + heatmap tiles; TRAP valid billing account/card required even for free quota, Pro SKU pricing after free tier"
 ],
 [
  "Polleninfo",
  "Pollen",
  "D:rest-https",
  "G",
  "UNKNOWN",
  "UNKNOWN",
  "https://www.polleninfo.org",
  "European pollen information portal aggregating national network forecasts; TRAP link-out portal, underlying EAN database access restricted to contributors/defined user group, no public API found"
 ],
 [
  "Atmo France",
  "Pollen",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.pollens.fr/",
  "France official daily pollen allergy risk index 0-5 by department and pollen family; TRAP link-out only, no documented public API, French-language bulletin"
 ],
 [
  "SILAM",
  "Pollen",
  "D:rest-https",
  "A",
  "UNKNOWN",
  "UNKNOWN",
  "https://thredds.silam.fmi.fi/thredds/catalog/catalog.html",
  "FMI SILAM pollen concentration/index forecasts Europe/Northern Europe/Finland via THREDDS NetCDF/OPeNDAP subsetting; TRAP unverified model forecast for scientific use, multi-GB files, licence terms not verified"
 ],
 [
  "OpenUV",
  "UV index",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "50 requests/day free",
  "https://www.openuv.io/",
  "Global real-time/forecast UV index, ozone, safe exposure by skin type; TRAP tiny free daily quota, commercial rights on free tier unclear, 403 on quota exhaustion"
 ],
 [
  "ARPANSA",
  "UV index",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN; XML updated ~every minute",
  "https://www.arpansa.gov.au/our-services/monitoring/ultraviolet-radiation-monitoring/ultraviolet-radation-data-information",
  "Measured UV index Australian cities + Antarctic stations as keyless XML feed; TRAP acknowledgement required, no commercial/advertising association without prior written authorisation, developers asked to notify ARPANSA"
 ],
 [
  "NIWA",
  "UV index",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://developer.niwa.co.nz/docs/uv-api/latest/routes/data/get",
  "NZ clear/cloudy-sky UV index forecast API by lat/long, x-apikey header; TRAP pricing/quota not published on docs page checked, NZ/Pacific-focused coverage"
 ],
 [
  "WOUDC",
  "UV index",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://woudc.org/en/news",
  "WMO World Ozone/UV Data Centre hourly UV index and ozone archive via public OGC APIs; TRAP GAW terms: acknowledgement required, co-authorship offer expected for substantial use, archive/station data not live forecast"
 ],
 [
  "SSURGO",
  "Soil",
  "B:sql",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://catalog.data.gov/dataset/soil-survey-geographic-database-ssurgo",
  "USDA detailed soil survey spatial+tabular data via Soil Data Access SQL REST service, public domain; TRAP US/territories only, T-SQL dialect, annual refresh"
 ],
 [
  "OpenLandMap",
  "Soil",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://openlandmap.github.io/compiled-ess-point-data-sets/index.html",
  "Global 250m soil properties (clay, bulk density, SOC, pH, water content) at 6 depths, downloads/Earth Engine; TRAP CC-BY-SA 4.0 share-alike, ML predictions 1950-2018 vintage, no Antarctica"
 ],
 [
  "ESDAC",
  "Soil",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://esdac.jrc.ec.europa.eu/resource-type/datasets",
  "European Soil Data Centre datasets: ESDB, LUCAS topsoil, erosion, hydraulic properties; TRAP many datasets require registration/request form before download, Europe-scale only"
 ],
 [
  "WoSIS",
  "Soil",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://docs.isric.org/globaldata/wosis/",
  "ISRIC standardised global soil profiles (~228k points) via WFS and GraphQL API; TRAP licence is per-profile from each provider (mixed CC-BY and CC-BY-NC), must filter/check licence per record and cite provider+ISRIC"
 ],
 [
  "iSDAsoil",
  "Soil",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.isda-africa.com/isdasoil/isdasoil-on-aws/",
  "Africa 30m soil property/nutrient maps CC-BY-4.0 as cloud-optimised GeoTIFFs on public S3/STAC plus free lat/long API signup; TRAP Africa only, some layers need back-transformation, large files subset via range reads"
 ],
 [
  "FamilySearch",
  "Genealogy",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "per-user processing-time throttling, 429+Retry-After; numeric UNKNOWN",
  "https://developers.familysearch.org/main/docs/throttling",
  "Family tree/person/place APIs. TRAP: app approval gate, personal/read-only projects may be rejected; public/deceased records only, no living-person harvesting."
 ],
 [
  "WikiTree",
  "Genealogy",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "200/min, 4000/hour per user",
  "https://www.wikitree.com/wiki/Help:App_Policies",
  "Read-only public profiles/ancestors with self-chosen appId. TRAP: private/living profiles need member auth; do not harvest living people."
 ],
 [
  "Chronicling America",
  "Genealogy",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "20 req/min loc.gov JSON API",
  "https://libraryofcongress.github.io/data-exploration/loc.gov%20JSON%20API/Chronicling_America/README.html",
  "Historic US newspaper full-text/OCR via loc.gov fo=json. TRAP: legacy chroniclingamerica API retired 2025, use loc.gov; bulk OCR preferred over scraping."
 ],
 [
  "National Archives Catalog",
  "Genealogy",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "10000 queries/month per key default",
  "https://www.archives.gov/research/catalog/help/api",
  "NARA catalog records/digital objects incl. genealogy holdings. TRAP: key requested by email, attribution notice required, keys deactivated after 12 months unused; public records only."
 ],
 [
  "Genesys PGR",
  "Seeds/gardening",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "UNKNOWN",
  "https://docs.genesys-pgr.org/docs/api/",
  "Global genebank accession/passport data. TRAP: API token/OAuth client issued via helpdesk approval; attribution, no third-party redistribution of raw data."
 ],
 [
  "Permapeople",
  "Seeds/gardening",
  "D:api-keys",
  "B",
  "FREE_WITH_ATTRIBUTION",
  "read 180/min burst, 2500/hour sustained per account",
  "https://permapeople.org/knowledgebase/api-docs/",
  "Plant/variety/companion data, self-service keys. TRAP: CC BY-SA 4.0 + link-back attribution; commercial projects do not get free API access."
 ],
 [
  "USDA PLANTS",
  "Seeds/gardening",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://plants.sc.egov.usda.gov/help",
  "US plant names/symbols/distribution/characteristics, cite NRCS. TRAP: no documented public REST API found, link-out/downloads only, do not scrape."
 ],
 [
  "Seed Savers Exchange",
  "Seeds/gardening",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://seedsavers.org/preservation/",
  "Heirloom seed Exchange browsing, 20000+ variety seed bank. TRAP: free account to request/list, listers charge shipping/packing; no API, link-out only."
 ],
 [
  "GRIN-Global",
  "Seeds/gardening",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://www.grin-global.org/docs/gg_what_is_GG_2pp.pdf",
  "Open-source genebank/germplasm management system used by USDA NPGS. TRAP: software to self-host, not a hosted seed API; germplasm requests subject to genebank/SMTA terms."
 ],
 [
  "Edamam",
  "Recipes/nutrition",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "plan-dependent; entry Recipe Search 10000 calls/month reported",
  "https://developer.edamam.com/recipe-api",
  "Recipe search/nutrition/food database APIs. TRAP: no permanent free plan on main APIs, trials only; attribution badge required, caching restricted, human end-user-driven requests only."
 ],
 [
  "Nutritionix",
  "Recipes/nutrition",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN; capped by monthly active users",
  "https://developer.nutritionix.com/docs/v2/search",
  "Natural-language nutrition, branded/restaurant/USDA foods, app-id+app-key headers. TRAP: public free tier discontinued, sales/business trial only, paid plans billed annually, attribution required."
 ],
 [
  "CalorieNinjas",
  "Recipes/nutrition",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://www.calorieninjas.com/api",
  "Nutrition from free text and recipe search, X-Api-Key. TRAP: being turned down/migrated to API Ninjas, free use noncommercial/evaluation only, verify before building."
 ],
 [
  "LogMeal",
  "Recipes/nutrition",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "standard plans 20 images/day and 1 image/sec per end user; credits per call",
  "https://docs.logmeal.com/docs/guides-essential-concepts-plans-limits",
  "Food-photo recognition with ingredients/nutrition/recipe data. TRAP: 30-day/200-query trial then paid credits, plan prices not fully public, submitted images may be retained for model development."
 ],
 [
  "Bar Assistant",
  "Cocktails",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "1000 req/min per IP/user; export 1/min, import 2/min on cloud",
  "https://docs.barassistant.app/",
  "MIT self-hosted cocktail recipe/home-bar API, 500+ recipes. TRAP: API server only, separate Salt Rim client needed; managed cloud is freemium."
 ],
 [
  "Open Drinks",
  "Cocktails",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://opendrinks.io/",
  "Community cocktail recipes as JSON in MIT repo/site. TRAP: no hosted API, consume repo dataset lawfully; contributed content quality varies."
 ],
 [
  "International Bartenders Association",
  "Cocktails",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://iba-world.com/cocktails/",
  "Official IBA cocktail list/specs link-out. TRAP: no API/feed, do not scrape or republish full specs as own data."
 ],
 [
  "Kindred Cocktails",
  "Cocktails",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://kindredcocktails.com/",
  "Curated cocktail database with creator/source/ratings. TRAP: no documented API, link-out only, recipes remain creators' content, no scraping."
 ],
 [
  "Board Game Arena",
  "Board games",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://en.boardgamearena.com/?sp=1jcfu6",
  "1100+ licensed board games playable in browser. TRAP: no public data API, link-out only; creating Premium-game tables needs Premium, free users can join."
 ],
 [
  "Tabletopia",
  "Board games",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN; free Bronze 2 simultaneous games",
  "https://help.tabletopia.com/knowledge-base/main-tabletopia-concepts/",
  "Licensed virtual tabletop catalog, free basic + Premium setups. TRAP: sandbox with no rules enforcement; no public API, link-out only."
 ],
 [
  "Ludopedia",
  "Board games",
  "D:rest-https",
  "G",
  "UNKNOWN",
  "UNKNOWN",
  "https://ludopedia.com.br/",
  "Brazilian Portuguese board-game/RPG database, ratings, market. TRAP: no documented public API found, link-out only, do not scrape; user data via OAuth-style consent only."
 ],
 [
  "Vassal Engine",
  "Board games",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://vassalengine.org/doc/3.8.0/ReferenceManual/Concepts.html",
  "Free LGPL engine + 3200+ board/card game modules, live or play-by-email. TRAP: module art/rules belong to publishers, permission varies per module."
 ],
 [
  "Comic Vine",
  "Comics/anime",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "200 requests/resource/hour",
  "https://comicvine.gamespot.com/api",
  "Comics characters/volumes/issues structured wiki JSON/XML. TRAP: strictly noncommercial, key per site, link-back required, no CORS so proxy server-side."
 ],
 [
  "Grand Comics Database",
  "Comics/anime",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "anonymous 30/hour per IP; token/basic 2000/day",
  "https://github.com/GrandComicsDatabase/gcd-django/wiki/API",
  "Public comics catalog API v2, series/issues/creators. TRAP: read-only public catalog only, no personal collections; v1 legacy/deprecation proposed."
 ],
 [
  "Anime News Network",
  "Comics/anime",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "1 req/sec per IP, batch max 50 titles",
  "https://www.animenewsnetwork.com/encyclopedia/api.php",
  "Anime/manga encyclopedia XML feed, staff/cast/genres. TRAP: must credit source and link each entry; XML only, cache, do not hammer."
 ],
 [
  "Shikimori",
  "Comics/anime",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "5 req/sec, 90 req/min",
  "https://shikimori.one/api/doc",
  "Anime/manga database and user lists, OAuth2 for user actions. TRAP: real User-Agent with app name required or IP may be banned; content largely Russian-localized."
 ],
 [
  "Listen Notes",
  "Podcasts",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "free 150 requests/month, search 2/sec and 20/min",
  "https://www.listennotes.com/api/pricing/",
  "Podcast/episode search and metadata API. TRAP: free quota suspends until next month, human approval may apply, Pro is paid monthly base fee."
 ],
 [
  "Podchaser",
  "Podcasts",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "Starter 1000 requests/month; per-second limit unpublished as numeric",
  "https://www.podchaser.com/api",
  "Podcast data, credits, charts, transcripts, contacts REST/GraphQL. TRAP: no free API tier found, Starter paid; Enterprise GraphQL via sales, delete API content after cancellation per terms."
 ],
 [
  "gPodder",
  "Podcasts",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://gpodder.net/",
  "Libre podcast directory/search/toplist and subscription sync API, mygpo self-hostable. TRAP: sync endpoints need user Basic Auth and expose personal subscriptions; public reads only for directory."
 ],
 [
  "Taddy",
  "Podcasts",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "free 500 requests/month",
  "https://taddy.org/developers/podcast-api",
  "GraphQL podcast/episode search, transcripts, webhooks on paid tiers. TRAP: user-id+API-key headers required, transcript credits metered separately, do not re-upload audio/images."
 ],
 [
  "AzuraCast",
  "Radio stations",
  "D:api-keys",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://azuracast.com/docs/",
  "Self-hosted station suite with public now-playing endpoints and authenticated REST API; TRAP: own stations only, AGPL licence and music rights remain operator's"
 ],
 [
  "Icecast",
  "Radio stations",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.icecast.org/docs/icecast-trunk/yp/",
  "Xiph YellowPages stream directory with machine-readable XML export; TRAP: opt-in listings only, stream availability and rights vary by station"
 ],
 [
  "TuneIn",
  "Radio stations",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://tunein.com/broadcasters/api/",
  "AIR broadcaster API for now-playing metadata; TRAP: partner ID/key by approval, not a station-catalogue or playback licence"
 ],
 [
  "Radio Garden",
  "Radio stations",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://radio.garden",
  "Globe-based live-radio discovery link-out; TRAP: no public API verified, premium tier and country restrictions apply"
 ],
 [
  "Streema",
  "Radio stations",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://streema.com/about/",
  "Large AM/FM/internet radio directory link-out; TRAP: no public API verified, do not scrape directory or stream URLs"
 ],
 [
  "TheTVDB",
  "TV guides",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://support.thetvdb.com/kb/faq.php?id=62",
  "Series/episode metadata API v4; TRAP: negotiated licence or end-user subscriber PIN, attribution and revenue tiers apply, not linear EPG"
 ],
 [
  "Gracenote",
  "TV guides",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://documentation.gracenote.com/on-api/html/Content/on-api-schema-docs/on-api-dev-guide.pdf",
  "On API linear schedules, lineups and metadata; TRAP: licensed entitlement via sales only, no self-serve key or published price"
 ],
 [
  "Schedules Direct",
  "TV guides",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "UNKNOWN",
  "https://schedulesdirect.org/membershiplevels",
  "Raw US/Canadian listings XML/JSON, US$35/year after 7-day trial; TRAP: approved noncommercial/open-source applications only"
 ],
 [
  "XMLTV",
  "TV guides",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/XMLTV/xmltv",
  "Open listings format plus self-hosted grabbers by country; TRAP: each grabber source's terms govern legality, some sources paid or scraping-restricted"
 ],
 [
  "iptv-org",
  "TV guides",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://github.com/iptv-org/epg",
  "Self-hosted EPG downloader for thousands of channels from hundreds of sources; TRAP: upstream source terms apply and heavy grabbing can get blocked"
 ],
 [
  "Watchmode",
  "Movies/showtimes",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "2500 credits/month free",
  "https://api.watchmode.com/pricing",
  "Streaming availability, deeplinks and TV listings; TRAP: free tier noncommercial with attribution and 3 countries, credits vary by endpoint, no cinema showtimes"
 ],
 [
  "KinoCheck",
  "Movies/showtimes",
  "D:api-keys",
  "A",
  "FREE_WITH_LIMITS",
  "1000 requests/day",
  "https://api.kinocheck.com/",
  "Official trailers, clips and movie metadata; TRAP: free account/key needed for higher limits, footage rights remain with distributors"
 ],
 [
  "Letterboxd",
  "Movies/showtimes",
  "D:oauth2",
  "C",
  "UNKNOWN",
  "UNKNOWN",
  "https://api-docs.letterboxd.com/",
  "Film diary, ratings and lists via OAuth2 API; TRAP: private beta approval only, scraping prohibited, some endpoints first-party only"
 ],
 [
  "Fandango",
  "Movies/showtimes",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://developer.iva-api.com/origin/apis-all/fandango-api-docs",
  "US theatre showtimes and ticketing endpoints via Fabric Origin; TRAP: paid subscription plus Fandango approval and brand rules, showtimes licence, no free trial"
 ],
 [
  "JustWatch",
  "Movies/showtimes",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://apis.justwatch.com/docs/api",
  "Where-to-watch offers and streaming charts partner API; TRAP: contract-issued partner token only, mandatory branded link-back"
 ],
 [
  "Songkick",
  "Concerts",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://support.songkick.com/hc/en-us/articles/360012423194-Access-the-Songkick-API",
  "Concert/festival, artist, venue and gigography data; TRAP: partnership agreement and licence fee, student/hobby use not approved, scraping banned"
 ],
 [
  "JamBase",
  "Concerts",
  "D:api-keys",
  "B",
  "FREEMIUM",
  "1000 requests/month free; 3600/hour",
  "https://data.jambase.com/pricing",
  "25+ years concert/festival/artist/venue REST data; TRAP: free tier noncommercial with attribution, overage billed per call"
 ],
 [
  "Eventbrite",
  "Concerts",
  "D:oauth2",
  "C",
  "FREE_OAUTH",
  "2000 calls/hour; 48000/day",
  "https://support.eventbrite.com/hc/en-us/articles/34883396218386-Generate-an-API-key",
  "OAuth event/ticket management API; TRAP: own organisation's events only, no public platform-wide event search"
 ],
 [
  "StubHub",
  "Concerts",
  "D:oauth2",
  "C",
  "UNKNOWN",
  "UNKNOWN",
  "https://developer.stubhub.com/",
  "Ticket marketplace catalog/inventory API; TRAP: affiliate or seller partner approval required, not self-serve"
 ],
 [
  "Pollstar",
  "Concerts",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "UNKNOWN",
  "https://data.pollstar.com/",
  "Boxoffice, Route Book tour histories and event data API; TRAP: paid subscription/data licensing, API price unpublished"
 ],
 [
  "FestivalNet",
  "Festivals",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://direct.festivalnet.com/",
  "North American festival/fair directory, 26000+ events; TRAP: basic free/pro paid membership, no public API verified, link-out only"
 ],
 [
  "Skiddle",
  "Festivals",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.skiddle.com/api/join.php",
  "UK/Ireland events API with FEST category; TRAP: key by application, personal noncommercial use only, mandatory credit and event link-back, unpublished daily/hourly limits"
 ],
 [
  "Music Festival Wizard",
  "Festivals",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.musicfestivalwizard.com/festival-guide/north-america/",
  "Global music-festival guide by region/size/genre; TRAP: affiliate-funded link-out, no public API verified, dates/lineups need official confirmation"
 ],
 [
  "See Tickets",
  "Festivals",
  "D:rest-https",
  "G",
  "UNKNOWN",
  "UNKNOWN",
  "https://www.seetickets.com",
  "Official festival/gig ticketing link-out including major UK festivals; TRAP: no public API verified, booking/transaction fees and sale queues apply"
 ],
 [
  "Humanitix",
  "Festivals",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://help.humanitix.com/en/articles/8888275-create-and-manage-api-keys-for-the-humanitix-public-api",
  "Public API for events/orders/tickets with scoped keys; TRAP: own account's events only, not a festival discovery catalogue"
 ],
 [
  "RunSignup",
  "Marathons/races",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "2 concurrent calls",
  "https://runsignup.com/API/Methods",
  "Race listings, participants and results API, free and open; TRAP: API-caller registration required from 2027-01-01, partner keys scope access"
 ],
 [
  "Race Roster",
  "Marathons/races",
  "D:rest-https",
  "G",
  "UNKNOWN",
  "UNKNOWN",
  "https://raceroster.com",
  "Endurance registration/results platform link-out; TRAP: organiser-facing platform, no public discovery API or pricing verified"
 ],
 [
  "World Athletics",
  "Marathons/races",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://worldathletics.org",
  "Label Road Races calendar of sanctioned marathons and road races; TRAP: link-out only, no public API or scraping licence verified"
 ],
 [
  "parkrun",
  "Marathons/races",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.parkrun.org.uk/",
  "Free weekly timed 5k community events worldwide; TRAP: one-time registration/barcode required, not a marathon, no public API verified"
 ],
 [
  "UltraSignup",
  "Marathons/races",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://trailhead.ultrasignup.com/races/registration-opens-2027/",
  "Trail/ultra race finder and registration, deep North American coverage; TRAP: link-out only, no public API verified, entry fees/lotteries per race"
 ],
 [
  "eRegulations",
  "Fishing/hunting regs",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.eregulations.com/southcarolina/fishing",
  "State-partnered season/bag/license guides by jurisdiction; TRAP regs are jurisdiction law, official state source only, never advice, emergency changes override, no public API found link-out only"
 ],
 [
  "Fishbrain",
  "Fishing/hunting regs",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://www.fishbrain.com/",
  "Catch log, spots and regulation lookup; TRAP no public developer API, private app backend must not be used, regs jurisdiction law official source only never advice"
 ],
 [
  "U.S. Fish & Wildlife Service",
  "Fishing/hunting regs",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.fws.gov/locations/bosque-del-apache-national-wildlife-refuge/hunting",
  "Official refuge hunting/fishing rules and federal framework; TRAP refuge plus state plus tribal rules stack, jurisdiction law official source only never advice, link-out no API claimed"
 ],
 [
  "The Dyrt",
  "Camping/parks",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://thedyrt.com/",
  "US campground discovery, reviews, free/dispersed camping; TRAP no documented public API, scraping against terms, PRO paywall, verify legality with land manager"
 ],
 [
  "Parks Canada",
  "Camping/parks",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://parks.canada.ca/voyage-travel/reserve",
  "Official reservations for 40 federal destinations, launch dates; TRAP account, queue, reservation/camping/pass fees, no public API link-out only"
 ],
 [
  "Trailforks",
  "Trails",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.trailforks.com/about/api/",
  "Crowdsourced trail database, status, JSON API/widgets; TRAP app_id/app_secret approval, exports personal/non-profit trail advocacy only, commercial use needs permission"
 ],
 [
  "AllTrails",
  "Trails",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://www.alltrails.com/",
  "Hiking/running/biking trail discovery and reviews; TRAP no public developer API or self-serve key, scraping prohibited and enforced, link-out/affiliate only"
 ],
 [
  "OnTheSnow",
  "Ski",
  "D:api-keys",
  "B",
  "UNKNOWN",
  "partner default 10 req/sec, 5000/day",
  "https://partner.docs.onthesnow.com/",
  "Resort snow reports, lifts/trails, webcams for 2000+ resorts; TRAP sales-led fee-based partner licence, approval plus key, no public pricing, reports can be stale"
 ],
 [
  "OpenSnow",
  "Ski",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://opensnow.com/subscription",
  "Mountain snow forecasts, snow reports, webcams; TRAP Base/Premium subscription auto-renews, no public API verified link-out, forecast not avalanche advice"
 ],
 [
  "Surf-Forecast",
  "Surf",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.surf-forecast.com/",
  "Global break surf, swell, wind and tide forecasts; TRAP no public API verified link-out only, nearshore model not safety advice, check local conditions"
 ],
 [
  "Swellnet",
  "Surf",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://www.swellnet.com/",
  "Australian surf reports, cams, forecaster notes, 16-day Pro forecast; TRAP Pro subscription for full forecast/cams, no public API verified link-out"
 ],
 [
  "PADI",
  "Diving",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://www.padi.com/explore/",
  "Dive centre/course finder and certification paths; TRAP courses paid, certification/in-water training required, no public API verified link-out, never dive beyond training"
 ],
 [
  "Divers Alert Network",
  "Diving",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://world.dan.org/about-dan-world/",
  "Dive safety, research, emergency assistance and insurance; TRAP membership/insurance paid and region-specific, emergency hotline is not a data API, medical advice via professionals only"
 ],
 [
  "SkyVector",
  "Aviation charts",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://skyvector.com/",
  "Free VFR/IFR sectional, TAC and enroute chart viewer plus flight planning; TRAP not for navigation disclaimer, verify current official charts, NOTAMs and TFRs, no public API verified"
 ],
 [
  "Federal Aviation Administration",
  "Aviation charts",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.faa.gov/air_traffic/flight_info/aeronav/digital_products/",
  "Official free VFR raster, sectional and IFR enroute chart downloads; TRAP charts expire on 56-day cycle, not for navigation without current edition plus NOTAMs, large GeoTIFF files"
 ],
 [
  "AirNav",
  "Aviation charts",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.airnav.com/airport/KHXD",
  "Airport data, sectional excerpts and instrument procedure PDFs from FAA data; TRAP explicit NOT FOR NAVIGATION, procure official charts, cycle dates apply, link-out only"
 ],
 [
  "Office of Coast Survey",
  "Nautical charts",
  "C:wms-wmts",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://charts.noaa.gov/ENCs/ENCs.shtml",
  "Official NOAA ENC S-57 downloads, catalog XML, WMS/WMTS chart display services; TRAP accept user agreement, weekly Notice to Mariners updates, unofficial display not for navigation"
 ],
 [
  "Navionics",
  "Nautical charts",
  "D:rest-https",
  "G",
  "FREEMIUM",
  "UNKNOWN",
  "https://www.garmin.com/en-US/p/1074749",
  "Garmin marine/freshwater charts, daily updates, overlays, offline Boating app; TRAP regional subscription auto-renews, charts hidden after expiry, planning only not a substitute for safe navigation, no public API"
 ],
 [
  "UK Hydrographic Office",
  "Nautical charts",
  "D:rest-https",
  "G",
  "UNKNOWN",
  "UNKNOWN",
  "https://www.admiralty.co.uk/charts/additional-information",
  "ADMIRALTY paper, raster and vector ENCs plus Notices to Mariners; TRAP Crown copyright, licensed/paid chart services via distributors, corrections required, not for navigation if uncorrected"
 ],
 [
  "RepeaterBook",
  "Ham repeaters",
  "D:api-keys",
  "B",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.repeaterbook.com/wiki/doku.php?id=api",
  "Amateur/GMRS repeater JSON export for approved clients; TRAP token approval required since 2026, commercial entities must purchase, no bulk/mirroring/redistribution or rival directory without written permission, attribution required"
 ],
 [
  "EchoLink",
  "Ham repeaters",
  "F:ham-radio",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.echolink.org/faq.htm",
  "Free VoIP linking of licensed amateur repeaters/simplex stations; TRAP validated amateur licence and identity proof required, GMRS does not qualify, sysop/repeater owner permission applies"
 ],
 [
  "HamQTH",
  "Ham repeaters",
  "D:api-keys",
  "B",
  "FREE_KEY_REQUIRED",
  "UNKNOWN",
  "https://www.hamqth.com/developers",
  "Callbook, DX cluster, RBN and rig-status API v2 JSON/XML; TRAP login endpoints need free account token or user API key, user-maintained records may be stale, callsign personal data handling"
 ],
 [
  "Heavens-Above",
  "Satellite tracking",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.heavens-above.com/",
  "Visible satellite pass predictions by location, brightness and sky charts; TRAP no public API verified link-out, predictions depend on current elements and observer location"
 ],
 [
  "AMSAT",
  "Satellite tracking",
  "F:ham-radio",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://www.amsat.org/what-is-asmat/",
  "Amateur satellite status, operating hints, OSCAR registry and pass tools; TRAP transmitting needs amateur licence and satellite operating rules, membership paid, link-out no API claimed"
 ],
 [
  "KeepTrack",
  "Satellite tracking",
  "D:rest-https",
  "F",
  "SELF_HOSTABLE",
  "UNKNOWN",
  "https://keeptrack.space/features",
  "Open-source 3D satellite/debris catalog visualisation, sensor passes; TRAP AGPL-3.0 copyleft, hosted Pro module private, positions calculated from element sets not live measurement, catalog API access may be required"
 ],
 [
  "Spot The Station",
  "ISS",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.nasa.gov/humans-in-space/spot-the-station/",
  "Official NASA ISS sighting times, duration, height, direction and alerts; TRAP visible passes only near dawn/dusk and within 51.6 degree inclination, times shift with reboosts, app/link-out no API claimed"
 ],
 [
  "Open Notify",
  "ISS",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.open-notify.org/",
  "Keyless JSON ISS position, pass times and people in space; TRAP endpoints documented over plain HTTP so HTTPS mixed-content/proxy issue, third-party demo service, freshness and rate unpublished"
 ],
 [
  "ARISS",
  "ISS",
  "F:ham-radio",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.ariss.org/contact-the-iss.html",
  "ISS amateur frequencies, packet/SSTV/repeater modes and school contacts; TRAP amateur licence required to transmit, crew contacts unscheduled, school contacts by proposal, listen-only otherwise"
 ],
 [
  "NEOCC",
  "Asteroids",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://www.esa.int/articles/near-earth-object-coordination-centre",
  "ESA asteroid risk list, close flybys, impact monitoring and Meerkat/Aegis alerts; TRAP risk probabilities update with observations, not a public API verified, official alerts only"
 ],
 [
  "NEODyS",
  "Asteroids",
  "D:rest-https",
  "A",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://newton.spacedys.com/neodys/",
  "Near-Earth asteroid orbits, ephemerides, close approaches and CLOMON2 risk page to 2100; TRAP impact probabilities are model outputs that change with astrometry, cite source, no rate published"
 ],
 [
  "Catalina Sky Survey",
  "Asteroids",
  "D:rest-https",
  "G",
  "FREE_KEYLESS",
  "UNKNOWN",
  "https://catalina.lpl.arizona.edu/",
  "NASA-funded NEO discovery survey, discoveries and archived image data via PDS; TRAP survey/link-out not a live API, detections need Minor Planet Center confirmation, citizen portal needs account"
 ],
 [
  "exoplanet.eu",
  "Exoplanets",
  "D:rest-https",
  "A",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://exoplanet.eu/home/",
  "Paris Observatory encyclopaedia of confirmed/candidate exoplanets to 60 Jupiter masses, catalog and tools; TRAP acknowledgement requested, categories include candidate/retracted/controversial, check original papers"
 ],
 [
  "Open Exoplanet Catalogue",
  "Exoplanets",
  "D:rest-https",
  "F",
  "FREE_WITH_ATTRIBUTION",
  "UNKNOWN",
  "https://www.openexoplanetcatalogue.com/",
  "Community XML exoplanet database in git, MIT licensed, bulk gzip/tables; TRAP imports from other archives and manual entries can contain errors, cite catalogue/paper, repository not live API"
 ],
 [
  "ExoFOP",
  "Exoplanets",
  "D:rest-https",
  "G",
  "FREE_WITH_LIMITS",
  "UNKNOWN",
  "https://exofop.ipac.caltech.edu/",
  "Community follow-up observations and candidates for Kepler/K2/TESS and beyond; TRAP account and approval for uploads, data-use/conduct policy and acknowledgement DOI required, candidate does not mean confirmed"
 ],
];
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const PROVIDER_SWEEP5_20261231: ProviderSweep5Row[] = ROWS.map(([name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note])=>({id:slug(name),name,section,hookupMethod,authClass,costClass,rateLimit,sourceUrl,note,state:authClass==='B'||authClass==='C'?'NOT_CONNECTED':'CATALOG',fallbacks:['same-capability provider','NO_DATA'],canExecute:false}));
const COSTS=new Set(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','SELF_HOSTABLE','UNKNOWN']);
const norm=(s:string)=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export function providerSweep5Problems(rows:ProviderSweep5Row[]=PROVIDER_SWEEP5_20261231):string[]{
 const out:string[]=[]; const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const known=new Set<string>([...KEYLESS_420.map(e=>norm(e.name)),...CONNECTOR_PROFILES.map(p=>norm(p.provider)),...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH5.map(p=>norm(p.name)),...CONNECTOR_PROFILES_BATCH6.map(p=>norm(p.name)),...PROVIDER_SWEEP_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP2_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP3_THIN_20261231.map(p=>norm(p.name)),...PROVIDER_SWEEP4_20261231.map(p=>norm(p.name)),...FALLBACK_FEEDS_20261231.map(p=>norm(p.name))]);
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])if(k in raw)out.push(r.id+': forbidden '+k);
  if(ids.has(r.id))out.push('dup-id:'+r.id);ids.add(r.id);
  if(names.has(norm(r.name)))out.push('dup-name:'+r.name);names.add(norm(r.name));
  if(known.has(norm(r.name)))out.push('already-in-repo:'+r.name);
  if(!PROVIDER_SWEEP5_SECTIONS.includes(r.section))out.push('section:'+r.id);
  if(!hookups.has(r.hookupMethod))out.push('hookup-not-in-113:'+r.id+':'+r.hookupMethod);
  if(!'ABCFG'.includes(r.authClass))out.push('auth:'+r.id);
  if(!COSTS.has(r.costClass))out.push('cost:'+r.id);
  if(!r.rateLimit||!r.note)out.push('empty:'+r.id);
  if(!r.sourceUrl.startsWith('https://'))out.push('source:'+r.id);
  const want=r.authClass==='B'||r.authClass==='C'?'NOT_CONNECTED':'CATALOG';
  if(r.state!==want)out.push('state:'+r.id);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push('fallback:'+r.id);
  if(r.canExecute!==false)out.push('execute:'+r.id);}
 for(const s of PROVIDER_SWEEP5_SECTIONS)if(!rows.some(r=>r.section===s))out.push('section-empty:'+s);
 return out;}
export function providerSweep5Counts(rows:ProviderSweep5Row[]=PROVIDER_SWEEP5_20261231){
 const by=(k:(r:ProviderSweep5Row)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 return {total:rows.length,bySection:by(r=>r.section),byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),byState:by(r=>r.state),hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,rateLimitUnknown:rows.filter(r=>r.rateLimit.indexOf('UNKNOWN')===0).length};}
