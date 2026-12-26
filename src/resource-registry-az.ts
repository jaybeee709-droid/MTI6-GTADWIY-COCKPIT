/* Helpful resources A-Z (owner Dec 25 21:46 EST: every single one
 * in the world, don't miss nothing). Exhaustive category registry:
 * official/keyless RSS+API wired legs, email-only queued, fallback
 * order per category, honest gaps named — coverage counts derived,
 * never claimed complete where the world has no free source. */
export type ResStatus = 'LIVE_KEYLESS' | 'OWNER_TAP_EMAIL_ONLY' |
  'LINK_OUT' | 'SKIP' | 'DEAD';
export interface ResLeg { name: string; status: ResStatus; url: string;
  note: string }
export interface ResCategory { id: string; label: string; legs: ResLeg[] }
const K = (name: string, url: string, note: string): ResLeg =>
  ({ name, status: 'LIVE_KEYLESS', url, note });
const T = (name: string, url: string, note: string): ResLeg =>
  ({ name, status: 'OWNER_TAP_EMAIL_ONLY', url, note });
const L = (name: string, url: string, note: string): ResLeg =>
  ({ name, status: 'LINK_OUT', url, note });
const S = (name: string, url: string, note: string): ResLeg =>
  ({ name, status: 'SKIP', url, note });

export const RESOURCE_CATEGORIES: ResCategory[] = [
 { id: 'animals', label: '🐾 Animals & wildlife', legs: [
   K('GBIF species', 'https://api.gbif.org/v1/species/search?q=dog&limit=3', 'global biodiversity'),
   K('iNaturalist', 'https://api.inaturalist.org/v1/observations?per_page=3', 'sightings, no tracking people'),
   L('explore.org animal cams', 'https://explore.org/livecams', 'official embeds'),
   K('OBIS marine species', 'https://api.obis.org/v3/occurrence?size=3', 'ocean species'), K('Catalogue of Life', 'https://api.catalogueoflife.org/nameusage/search?q=dog&limit=3', 'species names') ] },
 { id: 'arts', label: '🎨 Arts & culture', legs: [
   K('Met Museum v1.1', 'https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=sun', 'open access'),
   K('Wikimedia Commons', 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=art&format=json&origin=*', 'CC media'),
   K('Openverse', 'https://api.openverse.org/v1/images/?q=art&page_size=3', 'CC images'),
   K('Internet Archive', 'https://archive.org/advancedsearch.php?q=art&rows=3&output=json', 'public media'), L('Cleveland Museum open access', 'https://www.clevelandart.org/open-access', 'proxy owed, no CORS') ] },
 { id: 'banking', label: '🏦 Banking & money', legs: [
   K('Treasury Fiscal Data', 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/od/rates_of_exchange?format=json&page[size]=3', 'yields/auctions wired'),
   K('Frankfurter FX', 'https://api.frankfurter.dev/v1/latest?base=USD', 'reference rates'),
   L('Cash App / PayPal / Chime official', 'https://cash.app/', 'NOT_CONNECTED, owner connects, prepare-only'),
   K('NY Fed SOFR', 'https://markets.newyorkfed.org/api/rates/secured/sofr/search.json?startDate=2026-12-01&endDate=2026-12-26', 'official rate'), K('World Bank indicators', 'https://api.worldbank.org/v2/country/US?format=json', 'country finance') ] },
 { id: 'business', label: '💼 Business & companies', legs: [
   K('SEC EDGAR', 'https://data.sec.gov/submissions/CIK0000320193.json', 'filings, gateway proxy owed'),
   L('OpenCorporates link-out', 'https://opencorporates.com/', 'company registry, API keyed'),
   T('FRED economics', 'https://fred.stlouisfed.org/docs/api/api_key.html', 'email-only free key'),
   K('GLEIF LEI', 'https://api.gleif.org/api/v1/lei-records?page[size]=3', 'company identifiers'), K('USAspending', 'https://api.usaspending.gov/api/v2/references/toptier_agencies/', 'federal spending') ] },
 { id: 'crime-safety', label: '🚨 Crime & safety', legs: [
   K('CISA KEV', 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json', 'exploited vulns'),
   K('NWS alerts', 'https://api.weather.gov/alerts/active?area=NY', 'emergency weather alerts'),
   L('Local police non-emergency / 911', 'tel:911', 'owner tap only, camera safety section'),
   K('FBI Wanted', 'https://api.fbi.gov/wanted/v1/list?pageSize=3', 'official wanted list'), K('NVD CVE', 'https://services.nvd.nist.gov/rest/json/cves/2.0?resultsPerPage=3', 'vuln database') ] },
 { id: 'education', label: '🎓 Education & schools', legs: [
   K('Open Library', 'https://openlibrary.org/search.json?q=math&limit=3', 'books'),
   K('Wikipedia', 'https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=math&format=json&origin=*', 'reference'),
   L('Khan Academy', 'https://www.khanacademy.org/', 'free lessons link-out'),
   K('Crossref works', 'https://api.crossref.org/works?rows=3&query=math', 'research papers'), K('ERIC education', 'https://api.ies.ed.gov/eric/?search=math&rows=3&format=json', 'education research') ] },
 { id: 'emergency', label: '🆘 Emergency & disasters', legs: [
   K('USGS earthquakes', 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson', 'live quakes'),
   K('NASA EONET', 'https://eonet.gsfc.nasa.gov/api/v3/events?limit=3', 'natural events'),
   K('GDACS RSS', 'https://www.gdacs.org/xml/rss.xml', 'global disaster alerts feed'),
   K('OpenFEMA', 'https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries?$top=3', 'disaster declarations'), L('NHC hurricanes', 'https://www.nhc.noaa.gov/', 'official storm center') ] },
 { id: 'energy', label: '⚡ Energy & utilities', legs: [
   T('EIA', 'https://www.eia.gov/opendata/', 'US energy prices key queued'),
   L('OpenChargeMap link-out', 'https://openchargemap.org/', 'EV registry, key queued'),
   L('Local utility outage maps', 'https://www.google.com/search?q=power+outage+map+near+me', 'per-town official'),
   K('UK Carbon Intensity', 'https://api.carbonintensity.org.uk/intensity', 'UK grid, labelled UK-only'), L('Our World in Data energy', 'https://ourworldindata.org/energy', 'global energy data link-out') ] },
 { id: 'environment', label: '🌍 Environment & climate', legs: [
   K('Open-Meteo air', 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=40.85&longitude=-73.87&current=us_aqi', 'AQI wired class'),
   T('OpenAQ', 'https://openaq.org/', 'air stations key queued'),
   L('NASA GIBS', 'https://gibs.earthdata.nasa.gov/', 'dated satellite, NEAR-LIVE link-out'),
   K('NASA POWER', 'https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M&community=RE&longitude=-73.87&latitude=40.85&start=20261220&end=20261225&format=JSON', 'climate data'), K('World Bank climate', 'https://api.worldbank.org/v2/country/US/indicator/EN.ATM.CO2E.PC?format=json&per_page=3', 'emissions') ] },
 { id: 'farming', label: '🌾 Farming & food', legs: [
   T('USDA QuickStats', 'https://quickstats.nass.usda.gov/api', 'email-only free key candidate'),
   K('Open Food Facts', 'https://world.openfoodfacts.org/api/v2/search?search_terms=apple&page_size=3', 'food products'),
   L('Local farmers markets USDA', 'https://www.usdalocalfoodportal.com/', 'directory link-out'),
   K('ISRIC SoilGrids', 'https://rest.isric.org/soilgrids/v2.0/properties/query?lon=-73.87&lat=40.85', 'soil data'), K('World Bank agriculture', 'https://api.worldbank.org/v2/country/US/indicator/NV.AGR.TOTL.ZS?format=json&per_page=3', 'farm share') ] },
 { id: 'government', label: '🏛️ Government & civic', legs: [
   L('USA.gov', 'https://www.usa.gov/', 'official services link-out'),
   K('Federal Register', 'https://www.federalregister.gov/api/v1/documents.json?per_page=3', 'official rules/notices'),
   L('Local city/town hall', 'https://www.google.com/search?q=city+hall+official+site', 'per-town official'),
   K('USAspending agencies', 'https://api.usaspending.gov/api/v2/references/toptier_agencies/', 'where money goes'), T('Census ACS', 'https://api.census.gov/data/key_signup.html', 'demographics, email-only key (keyless dead Dec 26)') ] },
 { id: 'health', label: '🏥 Health', legs: [
   K('openFDA', 'https://api.fda.gov/drug/event.json?limit=3', 'drug/device events'),
   L('MedlinePlus', 'https://medlineplus.gov/', 'NIH health info link-out'),
   L('CDC', 'https://www.cdc.gov/', 'official guidance link-out'),
   K('ClinicalTrials.gov', 'https://clinicaltrials.gov/api/v2/studies?pageSize=3', 'trials registry'), K('NLM RxNorm', 'https://rxnav.nlm.nih.gov/REST/drugs.json?name=aspirin', 'drug names') ] },
 { id: 'housing', label: '🏠 Housing & land', legs: [
   K('OSM houses/land', 'https://overpass-api.de/api/interpreter', 'locations, prices NO_DATA'),
   L('Zillow/Realtor/Redfin official', 'https://www.zillow.com/', 'listings link-out, API retired/partner'),
   L('HUD housing help', 'https://www.hud.gov/', 'official assistance'),
   K('Census Geocoder', 'https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?address=Bronx%20NY&benchmark=Public_AR_Current&format=json', 'address lookup, prices NO_DATA'), L('HUD fair market rents', 'https://www.huduser.gov/portal/datasets/fmr.html', 'official rents link-out') ] },
 { id: 'jobs', label: '🧑‍💼 Jobs & earning', legs: [
   T('USAJobs', 'https://developer.usajobs.gov/', 'email-only free key candidate'),
   L('State workforce / unemployment', 'https://www.careeronestop.org/', 'official link-out'),
   K('Hacker News jobs', 'https://hacker-news.firebaseio.com/v0/jobstories.json', 'tech jobs keyless'),
   K('Remotive remote jobs', 'https://remotive.com/api/remote-jobs?limit=3', 'remote listings'), K('BLS unemployment', 'https://api.bls.gov/publicAPI/v2/timeseries/data/LNS14000000?latest=true', 'official rate') ] },
 { id: 'justice', label: '⚖️ Justice & law', legs: [
   T('CourtListener', 'https://www.courtlistener.com/', 'court opinions, free token email-only (401 keyless Dec 26)'),
   L('LawHelp.org', 'https://www.lawhelp.org/', 'legal aid by state'),
   L('Local court official', 'https://www.google.com/search?q=county+court+official', 'per-place official'),
   K('eCFR regulations', 'https://www.ecfr.gov/api/versioner/v1/titles.json', 'federal rules'), K('Federal Register justice', 'https://www.federalregister.gov/api/v1/documents.json?per_page=3&conditions[agencies][]=justice-department', 'DOJ notices') ] },
 { id: 'kids', label: '🧒 Kids & family', legs: [
   K('Open Library kids', 'https://openlibrary.org/subjects/children.json?limit=3', 'books'),
   L('PBS Kids', 'https://pbskids.org/', 'free shows/games'),
   L('Local library events', 'https://www.google.com/search?q=public+library+events+near+me', 'per-town'),
   K('Internet Archive kids', 'https://archive.org/advancedsearch.php?q=children&rows=3&output=json', 'free media'), L('Storyline Online', 'https://storylineonline.net/', 'read-aloud link-out') ] },
 { id: 'language', label: '🗣️ Language & translation', legs: [
   K('Wiktionary definitions', 'https://en.wiktionary.org/api/rest_v1/page/definition/hello', 'word fallback'),
   L('LibreTranslate self-host', 'https://libretranslate.com/', 'hosted paid, self-host gap named'),
   S('DeepL free new signup', 'https://www.deepl.com/pro-api', 'DEAD for new signups'),
   K('Free Dictionary', 'https://api.dictionaryapi.dev/api/v2/entries/en/hello', 'definitions'), K('Datamuse words', 'https://api.datamuse.com/words?ml=happy&max=3', 'word finder') ] },
 { id: 'nature', label: '🌲 Nature, rivers, mountains', legs: [
   K('USGS water', 'https://waterservices.usgs.gov/nwis/iv/?format=json&sites=01357500&parameterCd=00060', 'river gauges'),
   T('NPS parks', 'https://www.nps.gov/subjects/developer/', 'parks key queued'),
   L('Natural Earth', 'https://www.naturalearthdata.com/', 'geography base'),
   K('Open-Meteo elevation', 'https://api.open-meteo.com/v1/elevation?latitude=40.85&longitude=-73.87', 'terrain height'), L('Recreation.gov', 'https://www.recreation.gov/', 'parks/camps official') ] },
 { id: 'news', label: '📰 News local→world', legs: [
   K('GDELT place query', 'https://api.gdeltproject.org/api/v2/doc/doc?query=Bronx&mode=artlist&maxrecords=3&format=json', 'every town chain head'),
   K('Local RSS catalog', 'https://gothamist.com/feed', 'per country/state/city/town, src/local-news.ts'),
   T('Guardian + NYT + GNews + MediaStack', 'https://open-platform.theguardian.com/', 'email-only queued, paste boxes ready'),
   L('BBC RSS', 'https://feeds.bbci.co.uk/news/rss.xml', 'world feed, proxy owed'), L('NPR RSS', 'https://feeds.npr.org/1001/rss.xml', 'US feed, proxy owed') ] },
 { id: 'oceans', label: '🌊 Oceans & fish', legs: [
   K('NOAA tides', 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=8518750&product=water_level&datum=MLLW&units=english&time_zone=gmt&format=json', 'tide gauge'),
   L('Monterey Bay / Georgia Aquarium cams', 'https://www.montereybayaquarium.org/animals/live-cams', 'official fish cams'),
   K('GBIF marine', 'https://api.gbif.org/v1/occurrence/search?limit=3', 'species records'),
   K('Open-Meteo Marine', 'https://marine-api.open-meteo.com/v1/marine?latitude=40.5&longitude=-73.9&current=wave_height', 'waves'), K('OBIS species', 'https://api.obis.org/v3/occurrence?size=3', 'marine life') ] },
 { id: 'politics', label: '🗳️ Politics & voting', legs: [
   L('Vote.gov', 'https://vote.gov/', 'official registration by state'),
   T('Congress.gov API', 'https://api.congress.gov/', 'bills/members, email-only key'),
   L('Local board of elections', 'https://www.google.com/search?q=board+of+elections+official', 'per-place official'),
   K('Federal Register', 'https://www.federalregister.gov/api/v1/documents.json?per_page=3', 'official actions'), K('USAspending', 'https://api.usaspending.gov/api/v2/references/toptier_agencies/', 'spending') ] },
 { id: 'radio-tv', label: '📻 Radio & TV', legs: [
   K('Radio Browser', 'https://de1.api.radio-browser.info/json/stations/search?limit=3', 'world radio wired'),
   K('SomaFM', 'https://somafm.com/channels.json', 'streams wired'),
   L('Local TV station official', 'https://www.google.com/search?q=local+tv+news+station', 'per-town link-out'),
   K('Internet Archive TV', 'https://archive.org/advancedsearch.php?q=television&rows=3&output=json', 'archive, not live'), L('NASA TV', 'https://www.nasa.gov/nasatv/', 'official stream') ] },
 { id: 'religion', label: '🕊️ Faith & community', legs: [
   L('Local houses of worship directory', 'https://www.google.com/search?q=churches+near+me', 'per-town link-out, owner directs'),
   K('Wikidata places', 'https://www.wikidata.org/w/api.php?action=wbsearchentities&search=church&language=en&format=json&origin=*', 'reference'),
   K('Sefaria texts', 'https://www.sefaria.org/api/texts/Genesis.1', 'Jewish texts'), K('Bible API', 'https://bible-api.com/john+3:16', 'scripture'), K('AlQuran Cloud', 'https://api.alquran.cloud/v1/ayah/1', 'Quran text') ] },
 { id: 'science', label: '🔬 Science & space', legs: [
   K('NASA EONET + SWPC', 'https://eonet.gsfc.nasa.gov/api/v3/events?limit=3', 'events/space weather'),
   T('NASA api.nasa.gov', 'https://api.nasa.gov/', 'key queued next after Guardian'),
   K('arXiv', 'https://export.arxiv.org/api/query?search_query=all:electron&max_results=3', 'papers'),
   K('NOAA SWPC alerts', 'https://services.swpc.noaa.gov/products/alerts.json', 'space weather'), K('Europe PMC', 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=electron&format=json&pageSize=3', 'life science papers') ] },
 { id: 'shopping', label: '🛒 Shopping & prices', legs: [
   L('Official store links', 'https://www.google.com/search?q=stores+near+me', 'owner approves every deal'),
   K('Open Food Facts product', 'https://world.openfoodfacts.org/api/v2/product/3017620422003.json', 'product data'),
   S('Scraped price feeds', 'https://example.com/', 'never past logins/paywalls'),
   K('Open Prices', 'https://prices.openfoodfacts.org/api/v1/prices?size=3', 'crowd prices'), K('BLS CPI', 'https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0?latest=true', 'inflation') ] },
 { id: 'sports', label: '🏟️ Sports', legs: [
   K('TheSportsDB reference', 'https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=Arsenal', 'teams/fixtures'),
   T('API-SPORTS', 'https://api-sports.io/', 'live scores key queued'),
   L('Local team official', 'https://www.google.com/search?q=local+sports+team+official', 'per-town'),
   K('MLB Stats', 'https://statsapi.mlb.com/api/v1/teams', 'baseball official-domain'), K('OpenLigaDB', 'https://api.openligadb.de/getavailableleagues', 'soccer leagues'), K('Jolpica F1', 'https://api.jolpi.ca/ergast/f1/current.json', 'Formula 1') ] },
 { id: 'taxes', label: '🧾 Taxes & benefits', legs: [
   L('IRS official', 'https://www.irs.gov/', 'filing/refunds link-out'),
   L('Benefits.gov / SNAP / SSI', 'https://www.benefits.gov/', 'official eligibility'),
   K('Treasury Fiscal Data', 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/od/avg_interest_rates?format=json&page[size]=3&sort=-record_date', 'rates/auctions keyless'),
   K('Federal Register IRS', 'https://www.federalregister.gov/api/v1/documents.json?per_page=3&conditions[agencies][]=internal-revenue-service', 'IRS notices'), K('BLS CPI', 'https://api.bls.gov/publicAPI/v2/timeseries/data/CUUR0000SA0?latest=true', 'inflation adjustments') ] },
 { id: 'tech', label: '💻 Tech & AI', legs: [
   K('GitHub keyless read', 'https://api.github.com/repos/jaybeee709-droid/MTI6-GTADWIY-COCKPIT', 'repo/CI wired in-app'),
   K('Hacker News', 'https://hacker-news.firebaseio.com/v0/topstories.json', 'tech news'),
   T('Groq AI', 'https://console.groq.com/', 'email-only candidate, verify no card'),
   K('npm registry', 'https://registry.npmjs.org/react/latest', 'packages'), K('Hugging Face models', 'https://huggingface.co/api/models?limit=3', 'AI models') ] },
 { id: 'transport', label: '🚌 Transport & traffic', legs: [
   L('Mobility Database', 'https://database.mobilitydata.org/', 'transit feed catalog link-out'),
   K('adsb.lol flights', 'https://api.adsb.lol/v2/point/40.85/-73.87/50', 'plane positions'),
   T('Transitland', 'https://www.transit.land/', 'departures key queued'),
   K('OSRM routing', 'https://router.project-osrm.org/route/v1/driving/-73.87,40.85;-73.99,40.73?overview=false', 'directions'), K('NHTSA vehicles', 'https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/car?format=json', 'vehicle data') ] },
 { id: 'veterans', label: '🎖️ Veterans', legs: [
   L('VA official', 'https://www.va.gov/', 'benefits/health link-out'),
   L('Local VA facility', 'https://www.va.gov/find-locations/', 'official finder'),
   K('Federal Register VA', 'https://www.federalregister.gov/api/v1/documents.json?per_page=3&conditions[agencies][]=veterans-affairs-department', 'VA notices'), T('VA Lighthouse API', 'https://developer.va.gov/', 'facilities/benefits, email-only queue') ] },
 { id: 'weather', label: '🌦️ Weather', legs: [
   K('Open-Meteo', 'https://api.open-meteo.com/v1/forecast?latitude=40.85&longitude=-73.87&current=temperature_2m', 'forecast wired'),
   K('NWS alerts', 'https://api.weather.gov/alerts/active?area=NY', 'US alerts'),
   K('RainViewer radar', 'https://api.rainviewer.com/public/weather-maps.json', 'radar wired class'),
   K('MET Norway', 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=40.85&lon=-73.87', 'global forecast, UA required'), K('NOAA SWPC', 'https://services.swpc.noaa.gov/products/alerts.json', 'space weather') ] },
 { id: 'youth-seniors', label: '👵 Seniors & accessibility', legs: [
   L('Eldercare Locator', 'https://eldercare.acl.gov/', 'official by ZIP'),
   L('Social Security official', 'https://www.ssa.gov/', 'benefits link-out'),
   L('Eye Comfort in-app', 'https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app', 'Aa Accessibility, in-app not a data leg'),
   L('211 help line', 'https://www.211.org/', 'local help official'), L('Medicare official', 'https://www.medicare.gov/', 'coverage link-out') ] },
];
export function resourceCounts() {
  const legs = RESOURCE_CATEGORIES.flatMap(c => c.legs);
  const by = (s: ResStatus) => legs.filter(l => l.status === s).length;
  return { categories: RESOURCE_CATEGORIES.length, legs: legs.length,
    liveKeyless: by('LIVE_KEYLESS'), ownerTap: by('OWNER_TAP_EMAIL_ONLY'),
    linkOut: by('LINK_OUT'), skip: by('SKIP'),
    gaps: ['US station gas prices NO_DATA', 'live stock quotes key-tap only',
      'translation self-host owed', 'per-town RSS catalog growing — GDELT covers gaps',
      'housing prices link-out only'] };
}
export function validateResources(): string[] {
  const e: string[] = [], ids = new Set<string>();
  for (const c of RESOURCE_CATEGORIES) {
    if (ids.has(c.id)) e.push(`dup:${c.id}`); ids.add(c.id);
    if (c.legs.length < 4) e.push(`thin:${c.id}`);
    for (const l of c.legs)
      if (!l.url.startsWith('https://') && !l.url.startsWith('tel:'))
        e.push(`url:${c.id}:${l.name}`);
  }
  const sorted = [...RESOURCE_CATEGORIES].map(c => c.id).sort();
  if (RESOURCE_CATEGORIES.map(c => c.id).join() !== sorted.join())
    e.push('not-az');
  return e;
}
