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
   L('explore.org animal cams', 'https://explore.org/livecams', 'official embeds')] },
 { id: 'arts', label: '🎨 Arts & culture', legs: [
   K('Met Museum', 'https://collectionapi.metmuseum.org/public/collection/v1/search?q=sun', 'open access'),
   K('Wikimedia Commons', 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*', 'CC media'),
   K('Openverse', 'https://api.openverse.org/v1/images/?q=art&page_size=3', 'CC images')] },
 { id: 'banking', label: '🏦 Banking & money', legs: [
   K('Treasury Fiscal Data', 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/od/rates_of_exchange?format=json&page[size]=3', 'yields/auctions wired'),
   K('Frankfurter FX', 'https://api.frankfurter.dev/v1/latest?base=USD', 'reference rates'),
   L('Cash App / PayPal / Chime official', 'https://cash.app/', 'NOT_CONNECTED, owner connects, prepare-only')] },
 { id: 'business', label: '💼 Business & companies', legs: [
   K('SEC EDGAR', 'https://data.sec.gov/submissions/CIK0000320193.json', 'filings, gateway proxy owed'),
   K('OpenCorporates link-out', 'https://opencorporates.com/', 'company registry, API keyed'),
   T('FRED economics', 'https://fred.stlouisfed.org/docs/api/api_key.html', 'email-only free key')] },
 { id: 'crime-safety', label: '🚨 Crime & safety', legs: [
   K('CISA KEV', 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json', 'exploited vulns'),
   K('NWS alerts', 'https://api.weather.gov/alerts/active?limit=3', 'emergency weather alerts'),
   L('Local police non-emergency / 911', 'tel:911', 'owner tap only, camera safety section')] },
 { id: 'education', label: '🎓 Education & schools', legs: [
   K('Open Library', 'https://openlibrary.org/search.json?q=math&limit=3', 'books'),
   K('Wikipedia', 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*', 'reference'),
   L('Khan Academy', 'https://www.khanacademy.org/', 'free lessons link-out')] },
 { id: 'emergency', label: '🆘 Emergency & disasters', legs: [
   K('USGS earthquakes', 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson', 'live quakes'),
   K('NASA EONET', 'https://eonet.gsfc.nasa.gov/api/v3/events?limit=3', 'natural events'),
   K('GDACS', 'https://www.gdacs.org/', 'global disaster alerts link-out')] },
 { id: 'energy', label: '⚡ Energy & utilities', legs: [
   T('EIA', 'https://www.eia.gov/opendata/', 'US energy prices key queued'),
   K('OpenChargeMap link-out', 'https://openchargemap.org/', 'EV registry, key queued'),
   L('Local utility outage maps', 'https://www.google.com/search?q=power+outage+map+near+me', 'per-town official')] },
 { id: 'environment', label: '🌍 Environment & climate', legs: [
   K('Open-Meteo air', 'https://air-quality-api.open-meteo.com/v1/air-quality?latitude=40.85&longitude=-73.87&current=us_aqi', 'AQI wired class'),
   T('OpenAQ', 'https://openaq.org/', 'air stations key queued'),
   K('NASA GIBS', 'https://gibs.earthdata.nasa.gov/', 'dated satellite, NEAR-LIVE')] },
 { id: 'farming', label: '🌾 Farming & food', legs: [
   T('USDA QuickStats', 'https://quickstats.nass.usda.gov/api', 'email-only free key candidate'),
   K('Open Food Facts', 'https://world.openfoodfacts.org/api/v2/search?search_terms=apple&page_size=3', 'food products'),
   L('Local farmers markets USDA', 'https://www.usdalocalfoodportal.com/', 'directory link-out')] },
 { id: 'government', label: '🏛️ Government & civic', legs: [
   K('USA.gov', 'https://www.usa.gov/', 'official services link-out'),
   K('data.gov catalog', 'https://catalog.data.gov/api/3/action/package_search?q=health&rows=3', 'open data'),
   L('Local city/town hall', 'https://www.google.com/search?q=city+hall+official+site', 'per-town official')] },
 { id: 'health', label: '🏥 Health', legs: [
   K('openFDA', 'https://api.fda.gov/drug/event.json?limit=3', 'drug/device events'),
   K('MedlinePlus', 'https://medlineplus.gov/', 'NIH health info link-out'),
   L('CDC', 'https://www.cdc.gov/', 'official guidance link-out')] },
 { id: 'housing', label: '🏠 Housing & land', legs: [
   K('OSM houses/land', 'https://overpass-api.de/api/interpreter', 'locations, prices NO_DATA'),
   L('Zillow/Realtor/Redfin official', 'https://www.zillow.com/', 'listings link-out, API retired/partner'),
   L('HUD housing help', 'https://www.hud.gov/', 'official assistance')] },
 { id: 'jobs', label: '🧑‍💼 Jobs & earning', legs: [
   T('USAJobs', 'https://developer.usajobs.gov/', 'email-only free key candidate'),
   L('State workforce / unemployment', 'https://www.careeronestop.org/', 'official link-out'),
   K('Hacker News jobs', 'https://hacker-news.firebaseio.com/v0/jobstories.json', 'tech jobs keyless')] },
 { id: 'justice', label: '⚖️ Justice & law', legs: [
   K('CourtListener', 'https://www.courtlistener.com/api/rest/v4/search/?q=contract', 'court opinions'),
   L('LawHelp.org', 'https://www.lawhelp.org/', 'legal aid by state'),
   L('Local court official', 'https://www.google.com/search?q=county+court+official', 'per-place official')] },
 { id: 'kids', label: '🧒 Kids & family', legs: [
   K('Open Library kids', 'https://openlibrary.org/subjects/children.json?limit=3', 'books'),
   L('PBS Kids', 'https://pbskids.org/', 'free shows/games'),
   L('Local library events', 'https://www.google.com/search?q=public+library+events+near+me', 'per-town')] },
 { id: 'language', label: '🗣️ Language & translation', legs: [
   K('Wiktionary', 'https://en.wiktionary.org/w/api.php?action=query&format=json&origin=*', 'word fallback'),
   K('LibreTranslate self-host', 'https://libretranslate.com/', 'hosted paid SKIP, self-host gap named'),
   S('DeepL free new signup', 'https://www.deepl.com/pro-api', 'DEAD for new signups')] },
 { id: 'nature', label: '🌲 Nature, rivers, mountains', legs: [
   K('USGS water', 'https://waterservices.usgs.gov/nwis/iv/?format=json&sites=01357500&parameterCd=00060', 'river gauges'),
   T('NPS parks', 'https://www.nps.gov/subjects/developer/', 'parks key queued'),
   K('Natural Earth', 'https://www.naturalearthdata.com/', 'geography base')] },
 { id: 'news', label: '📰 News local→world', legs: [
   K('GDELT place query', 'https://api.gdeltproject.org/api/v2/doc/doc?query=Bronx&mode=artlist&maxrecords=3&format=json', 'every town chain head'),
   K('Local RSS catalog', 'https://gothamist.com/feed', 'per country/state/city/town, src/local-news.ts'),
   T('Guardian + NYT + GNews + MediaStack', 'https://open-platform.theguardian.com/', 'email-only queued, paste boxes ready')] },
 { id: 'oceans', label: '🌊 Oceans & fish', legs: [
   K('NOAA tides', 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?date=latest&station=8518750&product=water_level&datum=MLLW&units=english&time_zone=gmt&format=json', 'tide gauge'),
   L('Monterey Bay / Georgia Aquarium cams', 'https://www.montereybayaquarium.org/animals/live-cams', 'official fish cams'),
   K('GBIF marine', 'https://api.gbif.org/v1/occurrence/search?limit=3', 'species records')] },
 { id: 'politics', label: '🗳️ Politics & voting', legs: [
   L('Vote.gov', 'https://vote.gov/', 'official registration by state'),
   K('Congress.gov link-out', 'https://www.congress.gov/', 'bills/members, API keyed'),
   L('Local board of elections', 'https://www.google.com/search?q=board+of+elections+official', 'per-place official')] },
 { id: 'radio-tv', label: '📻 Radio & TV', legs: [
   K('Radio Browser', 'https://de1.api.radio-browser.info/json/stations/search?limit=3', 'world radio wired'),
   K('SomaFM', 'https://somafm.com/channels.json', 'streams wired'),
   L('Local TV station official', 'https://www.google.com/search?q=local+tv+news+station', 'per-town link-out')] },
 { id: 'religion', label: '🕊️ Faith & community', legs: [
   L('Local houses of worship directory', 'https://www.google.com/search?q=churches+near+me', 'per-town link-out, owner directs'),
   K('Wikidata places', 'https://www.wikidata.org/w/api.php?action=wbsearchentities&search=church&language=en&format=json&origin=*', 'reference')] },
 { id: 'science', label: '🔬 Science & space', legs: [
   K('NASA EONET + SWPC', 'https://eonet.gsfc.nasa.gov/api/v3/events?limit=3', 'events/space weather'),
   T('NASA api.nasa.gov', 'https://api.nasa.gov/', 'key queued next after Guardian'),
   K('arXiv', 'https://export.arxiv.org/api/query?search_query=all:electron&max_results=3', 'papers')] },
 { id: 'shopping', label: '🛒 Shopping & prices', legs: [
   L('Official store links', 'https://www.google.com/search?q=stores+near+me', 'owner approves every deal'),
   K('Open Food Facts prices class', 'https://world.openfoodfacts.org/', 'product data'),
   S('Scraped price feeds', 'https://example.com/', 'never past logins/paywalls')] },
 { id: 'sports', label: '🏟️ Sports', legs: [
   K('TheSportsDB reference', 'https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=Arsenal', 'teams/fixtures'),
   T('API-SPORTS', 'https://api-sports.io/', 'live scores key queued'),
   L('Local team official', 'https://www.google.com/search?q=local+sports+team+official', 'per-town')] },
 { id: 'taxes', label: '🧾 Taxes & benefits', legs: [
   L('IRS official', 'https://www.irs.gov/', 'filing/refunds link-out'),
   L('Benefits.gov / SNAP / SSI', 'https://www.benefits.gov/', 'official eligibility'),
   K('Treasury Fiscal Data', 'https://fiscaldata.treasury.gov/', 'rates/auctions keyless')] },
 { id: 'tech', label: '💻 Tech & AI', legs: [
   K('GitHub keyless read', 'https://api.github.com/repos/jaybeee709-droid/MTI6-GTADWIY-COCKPIT', 'repo/CI wired in-app'),
   K('Hacker News', 'https://hacker-news.firebaseio.com/v0/topstories.json', 'tech news'),
   T('Groq AI', 'https://console.groq.com/', 'email-only candidate, verify no card')] },
 { id: 'transport', label: '🚌 Transport & traffic', legs: [
   K('Mobility Database + MTA GTFS', 'https://database.mobilitydata.org/', 'transit feeds'),
   K('adsb.lol flights', 'https://api.adsb.lol/v2/point/40.85/-73.87/50', 'plane positions'),
   T('Transitland', 'https://www.transit.land/', 'departures key queued')] },
 { id: 'veterans', label: '🎖️ Veterans', legs: [
   L('VA official', 'https://www.va.gov/', 'benefits/health link-out'),
   L('Local VA facility', 'https://www.va.gov/find-locations/', 'official finder')] },
 { id: 'weather', label: '🌦️ Weather', legs: [
   K('Open-Meteo', 'https://api.open-meteo.com/v1/forecast?latitude=40.85&longitude=-73.87&current=temperature_2m', 'forecast wired'),
   K('NWS alerts', 'https://api.weather.gov/alerts/active?limit=3', 'US alerts'),
   K('RainViewer radar', 'https://api.rainviewer.com/public/weather-maps.json', 'radar wired class')] },
 { id: 'youth-seniors', label: '👵 Seniors & accessibility', legs: [
   L('Eldercare Locator', 'https://eldercare.acl.gov/', 'official by ZIP'),
   L('Social Security official', 'https://www.ssa.gov/', 'benefits link-out'),
   K('Eye Comfort in-app', 'https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app', 'Aa Accessibility → Eye Comfort')] },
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
    if (c.legs.length < 2) e.push(`thin:${c.id}`);
    for (const l of c.legs)
      if (!l.url.startsWith('https://') && !l.url.startsWith('tel:'))
        e.push(`url:${c.id}:${l.name}`);
  }
  const sorted = [...RESOURCE_CATEGORIES].map(c => c.id).sort();
  if (RESOURCE_CATEGORIES.map(c => c.id).join() !== sorted.join())
    e.push('not-az');
  return e;
}
