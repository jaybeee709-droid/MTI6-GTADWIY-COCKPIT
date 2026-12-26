/* API acquisition + fallback registry (owner Dec 25 21:40 EST):
 * lists of APIs to get when it's time, fallbacks too. Per function
 * primary + 2-3 fallbacks (3+ providers/function, month coverage),
 * status LIVE_KEYLESS / OWNER_TAP_EMAIL_ONLY / DEAD / SKIP, quota
 * governor step-down never charge, fallback chain wired where
 * keyless (runFallbackChain), signup order Guardian→NASA→NYT→
 * YouTube first, EMAIL-ONLY OR STOP gates, key paste box + TEST
 * LIVE in Settings for every queued id (src/api-keys.ts).
 * UNKNOWN quota is never zero/unlimited. CAN_EXECUTE=false. */
import { loadRotation, saveRotation, recordUse, recordLimitHit,
  rollUsage } from './api-rotation';
import { API_PROVIDERS, loadApiKey, testApiProvider } from './api-keys';

export type ApiStatus = 'LIVE_KEYLESS' | 'OWNER_TAP_EMAIL_ONLY' | 'DEAD' | 'SKIP';
export interface ApiLeg { id: string; name: string; status: ApiStatus;
  quota: string; perMonth: number | null; keyId?: string;
  signup?: string; testUrl?: string; note: string }
export interface ApiFunction { id: string; label: string; legs: ApiLeg[] }
const K = (id: string, name: string, quota: string, note: string,
  testUrl?: string, perMonth: number | null = null): ApiLeg =>
  ({ id, name, status: 'LIVE_KEYLESS', quota, perMonth, testUrl, note });
const T = (keyId: string, name: string, quota: string, note: string,
  signup: string, perMonth: number | null = null): ApiLeg =>
  ({ id: keyId, name, status: 'OWNER_TAP_EMAIL_ONLY', quota, perMonth,
    keyId, signup, note });
const X = (id: string, name: string, status: 'DEAD' | 'SKIP',
  note: string): ApiLeg =>
  ({ id, name, status, quota: '—', perMonth: null, note });

export const API_FUNCTIONS: ApiFunction[] = [
 { id: 'news', label: '📰 News', legs: [
   K('gdelt', 'GDELT', 'fair-use, cache 15m', 'headlines by place/topic, link out',
     'https://api.gdeltproject.org/api/v2/doc/doc?query=world&mode=artlist&maxrecords=3&format=json'),
   K('hacker-news', 'Hacker News + Spaceflight News', 'fair-use', 'tech/space verticals wired',
     'https://hacker-news.firebaseio.com/v0/topstories.json'),
   T('guardian', 'Guardian', '~5,000/day', 'key stored in Netlify Dec 24 — gateway probe owed, no app paste',
     'https://open-platform.theguardian.com/', 150000),
   T('nyt', 'NYT', '~500/day', 'top stories depth, queue after NASA',
     'https://developer.nytimes.com/', 15000),
   T('gnews', 'GNews', '~100/day', 'local/world news candidate, email-only',
     'https://gnews.io/', 3000),
   T('mediastack', 'MediaStack', '~100/mo', 'thin garnish, email-only',
     'https://mediastack.com/', 100),
   K('local-rss', 'Local RSS + Patch per town', 'keyless/link-out',
     'every state/city/town own paper/TV RSS, src/local-news.ts chain'),
   X('newsapi', 'NewsAPI.org', 'SKIP', 'dev-only terms, no production')] },
 { id: 'space', label: '🚀 Space / NASA', legs: [
   K('nasa-eonet', 'NASA EONET', 'keyless', 'natural events wired',
     'https://eonet.gsfc.nasa.gov/api/v3/events?limit=3'),
   K('noaa-swpc', 'NOAA SWPC', 'keyless', 'space weather wired',
     'https://services.swpc.noaa.gov/products/noaa-scales.json'),
   K('celestrak', 'CelesTrak + WhereTheISS', 'keyless, cache TLE hours', 'ISS/stations',
     'https://api.wheretheiss.at/v1/satellites/25544'),
   T('nasa', 'NASA api.nasa.gov', '1,000/hr', 'APOD/NeoWs/Mars, next after Guardian',
     'https://api.nasa.gov/', 720000)] },
 { id: 'video', label: '🎬 Video / YouTube', legs: [
   K('yt-embeds', 'YouTube official embeds', 'unlimited playback', 'official player only, no search'),
   T('youtube', 'YouTube Data API', '~10k units/day, search ~100', 'queue after NYT, cache search hard',
     'https://console.cloud.google.com/', 300000),
   K('tvmaze', 'TVmaze', 'keyless CC BY-SA', 'TV metadata reference',
     'https://api.tvmaze.com/shows/1'),
   K('internet-archive', 'Internet Archive / Wikimedia', 'keyless fair-use', 'public-domain media')] },
 { id: 'crypto-prices', label: '🪙 Crypto prices', legs: [
   K('coinbase-kraken', 'Coinbase + Kraken + Binance US spot', 'per-IP fair-use', 'majors wired, 30-60s cache',
     'https://api.exchange.coinbase.com/products/BTC-USD/ticker'),
   K('coinpaprika', 'CoinPaprika', 'keyless batch', '127-coin mcap/volume wired Dec 25',
     'https://api.coinpaprika.com/v1/tickers/btc-bitcoin'),
   K('dexscreener', 'DexScreener + GeckoTerminal + DefiLlama', 'fair-use', 'DEX pairs/TVL',
     'https://api.dexscreener.com/latest/dex/search?q=ETH'),
   T('coingecko', 'CoinGecko Demo', '~10k/mo', 'key in Netlify, re-verified Dec 26; governor 8k+2k reserve',
     'https://www.coingecko.com/en/api', 10000),
   X('cryptocompare', 'CryptoCompare free', 'DEAD', 'free tier retired May 2026')] },
 { id: 'stocks', label: '📈 Stock quotes', legs: [
   T('twelvedata', 'TwelveData', '800 credits/day', 'US quotes watchlist, cache EOD',
     'https://twelvedata.com/', 24000),
   T('sparcero', 'Sparcero EU/UK', '50k req/day', '41 exchanges, 15-min DELAYED never LIVE',
     'https://sparcero.com/apis/eu-uk-exchanges', 1500000),
   K('wfe', 'WFE directory', 'link-out', 'exchange directory truth, no prices'),
   X('iex-cloud', 'IEX Cloud', 'DEAD', 'shut down Aug 2024'),
   X('polygon-free', 'Polygon/Massive free', 'SKIP', 'free terms changed, re-verify only')] },
 { id: 'forex', label: '💱 Forex', legs: [
   K('frankfurter', 'Frankfurter (ECB)', 'keyless daily', 'reference rates wired, not tradable',
     'https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR'),
   K('rates-api', 'The Rates API', 'keyless daily', '151 currencies, provenance unverified'),
   K('ecb-sdmx', 'ECB SDMX EXR', 'keyless, 5s spacing', 'authoritative cross-check, CORS unconfirmed'),
   K('er-api', 'ExchangeRate-API open', 'keyless daily', 'verify terms at build',
     'https://open.er-api.com/v6/latest/USD')] },
 { id: 'weather', label: '🌦️ Weather + air', legs: [
   K('open-meteo', 'Open-Meteo', '~10k/day fair-use', 'forecast+air+geocoding wired',
     'https://api.open-meteo.com/v1/forecast?latitude=40.85&longitude=-73.87&current=temperature_2m'),
   K('nws', 'NWS api.weather.gov', 'keyless US', 'alerts+forecast authoritative',
     'https://api.weather.gov/alerts/active?limit=3'),
   K('met-norway', 'MET Norway', 'keyless CC BY', 'global 9-day, label age'),
   T('openaq', 'OpenAQ air', '60/min', 'verification pending, no second account',
     'https://openaq.org/')] },
 { id: 'geocoding', label: '🗺️ Maps / geocoding', legs: [
   K('nominatim', 'OSM Nominatim + Photon', '1 req/s whole app', 'tap-only, cache, attribution',
     'https://nominatim.openstreetmap.org/search?q=Bronx&format=json&limit=1'),
   K('open-meteo-geo', 'Open-Meteo Geocoding', 'keyless', 'city search',
     'https://geocoding-api.open-meteo.com/v1/search?name=Bronx&count=1'),
   T('mapricot', 'Mapricot', '250k/30 days', 'geocoding/places/routing, strongest new GPS leg',
     'https://mapricot.com/', 250000),
   T('geoapify', 'Geoapify', '3k credits/day', 'places+geocoding',
     'https://www.geoapify.com/', 90000),
   T('opengeocoding', 'OpenGeocoding', '50k/mo pauses at cap', 'second geocoder, no overage',
     'https://opengeocoding.com/geocoding-api', 50000),
   X('rest-countries', 'REST Countries v1-v4', 'DEAD', 'keyless dead, v5 key or demote'),
   X('google-maps', 'Google Maps/Places', 'SKIP', 'billing/card gate')] },
 { id: 'gps-places', label: '📍 GPS places', legs: [
   K('overpass', 'OSM Overpass', 'fair-use tap-fetch', 'businesses/parks/EV/gas locations'),
   K('overture', 'Overture Maps bulk', 'bulk, zero quota', '90M places bundled, refresh monthly'),
   K('natural-earth', 'Natural Earth + Wikidata + GNIS', 'keyless', 'geography A-Z base'),
   T('geonames', 'GeoNames username', '~20k/day', 'named-feature A-Z search',
     'https://www.geonames.org/login', 600000),
   X('yellow-pages-api', 'Yellow Pages API', 'DEAD', 'discontinued, official link only')] },
 { id: 'ev-energy', label: '🔌 EV charging + energy', legs: [
   K('osm-ev', 'OSM EV points', 'keyless', 'locations only, live status NO_DATA'),
   T('openchargemap', 'OpenChargeMap', 'free key', 'global EV registry rank 1',
     'https://openchargemap.org/site/develop/api'),
   T('nrel', 'NREL AFDC', 'free key', 'US+CA authoritative stations',
     'https://developer.nlr.gov/signup/'),
   T('eia', 'EIA Open Data', 'free key', 'US fuel/energy prices, label dated',
     'https://www.eia.gov/opendata/'),
   X('gasbuddy', 'GasBuddy/HERE Fuel', 'SKIP', 'no public API / paid — US station gas NO_DATA')] },
 { id: 'transit', label: '🚆 Transit', legs: [
   K('mobility-db', 'Mobility Database', 'keyless CC0', '8,204 GTFS feeds catalog'),
   K('agency-gtfs', 'Agency GTFS-RT direct', 'keyless MTA/SNCF', 'realtime where published'),
   K('citybikes', 'GBFS + CityBikes', 'keyless', 'bike-share wired',
     'https://api.citybik.es/v2/networks?fields=id,name'),
   T('transitland', 'Transitland', '~10k REST/mo', 'normalized departures, cache hard',
     'https://www.transit.land/', 10000),
   X('511ny', '511NY', 'SKIP', 'already submitted, do not re-apply')] },
 { id: 'flights', label: '✈️ Flights', legs: [
   K('adsb-lol', 'adsb.lol positions', '~500/day/IP', 'live positions, viewport tap only',
     'https://api.adsb.lol/v2/point/40.85/-73.87/50'),
   K('adsb-fi', 'adsb.fi', '1 req/s personal', 'failover positions'),
   K('opensky-anon', 'OpenSky anonymous', '~400 credits/day', 'proxy preferred, NOT_VERIFIED live'),
   T('airlabs', 'AirLabs', '1k/mo', 'status/schedules on-tap only',
     'https://airlabs.co/', 1000),
   X('amadeus', 'Amadeus self-service', 'DEAD', 'closed, old quotas dead door')] },
 { id: 'cameras', label: '📹 Cameras', legs: [
   K('dot-catalogs', 'Gov DOT catalogs', 'keyless', 'Caltrans/TfL/WSDOT stills NEAR-LIVE + HLS'),
   K('iowa-dot', 'Iowa DOT catalog', 'keyless open-data', 'pin to catalog, never hard-code streams'),
   K('explore-embeds', 'explore.org embeds', 'embed/link-out', 'wildlife official player only'),
   T('windy', 'Windy Webcams', 'free key, stills expire 10-15m', '50k+ cams discovery, NEAR-LIVE',
     'https://api.windy.com/'),
   X('nyc-dot-cams', 'NYC DOT cameras', 'SKIP', 'data-sharing agreement blocked')] },
 { id: 'satellites', label: '🛰️ Satellites / imagery', legs: [
   K('nasa-gibs', 'NASA GIBS/GOES tiles', 'keyless', '10-min NEAR-LIVE dated, never LIVE'),
   K('noaa-star', 'NOAA STAR/nowCOAST, EUMETView', 'keyless', 'regional weather-sat layers'),
   K('celestrak-tle', 'CelesTrak TLE + SWPC', 'keyless', 'positions + space weather'),
   T('n2yo', 'N2YO', 'free key', 'satellite positions/passes depth',
     'https://www.n2yo.com/api/'),
   X('planet', 'Planet/SkyWatch', 'SKIP', 'paid, never buy')] },
 { id: 'rpc', label: '⛓️ RPC chain reads', legs: [
   K('publicnode-drpc', 'PublicNode + dRPC public', 'fair-use', '14 chains legs probe-verified'),
   K('chain-native', 'Chain-native public RPCs', 'rate-limited', 'read-only heads, backoff'),
   T('helius', 'Helius Solana', '1M credits/mo', 'Solana depth, dashboard only never CLI',
     'https://www.helius.dev/', 1000000),
   T('alchemy', 'Alchemy', 'free tier', 'only if a leg proves thin, never upgrade',
     'https://www.alchemy.com/'),
   X('ankr-public', 'Ankr public RPC', 'DEAD', 'now requires API key'),
   X('quicknode', 'QuickNode free', 'SKIP', '1-month trial then paid')] },
 { id: 'security', label: '🛡️ Security lists', legs: [
   K('cisa-kev', 'CISA KEV', 'keyless static JSON', 'exploited-vuln truth wired',
     'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json'),
   K('metamask-phishing', 'MetaMask phishing list', 'keyless ~5MB tap-only', 'absence ≠ safe'),
   K('scamsniffer', 'ScamSniffer + GoPlus/Honeypot', 'keyless', 'token/domain safety, one signal of 3+'),
   K('nvd-pwned', 'NVD CVE + Pwned Passwords', 'keyless', 'k-anonymity range only')] },
 { id: 'sports', label: '🏟️ Sports', legs: [
   K('thesportsdb', 'TheSportsDB', 'test key 30/min', 'reference only, production paid',
     'https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=Arsenal'),
   K('nhl-openf1', 'NHL + OpenF1/Jolpica', 'keyless, NHL proxy-only', 'scores/F1 history'),
   T('apisports', 'API-SPORTS', '100/day/sport', 'live scores depth on-tap',
     'https://api-sports.io/', 3000)] },
 { id: 'parks', label: '🏕️ Parks / recreation', legs: [
   T('nps', 'NPS', 'free key', 'national parks data',
     'https://www.nps.gov/subjects/developer/'),
   T('ridb', 'RIDB', 'free key', 'campsites/facilities',
     'https://ridb.recreation.gov/'),
   K('osm-parks', 'OSM parks/beaches', 'keyless tap-fetch', 'locations, prices NO_DATA'),
   K('recreation-link', 'Recreation.gov link-out', 'official link', 'booking stays official')] },
 { id: 'ships', label: '🚢 Ships AIS', legs: [
   K('digitraffic-ais', 'Digitraffic AIS MQTT', 'keyless subscribe-only', 'probe-verified Dec 25'),
   X('aisstream', 'AISStream', 'DEAD', 'shutting down Dec 31 2026, new keys disabled — DO NOT GET; Digitraffic AIS is the ship leg'),
   K('digitraffic-marine-rest', 'Digitraffic Marine REST', 'keyless', 'AIS locations REST leg, same provider as MQTT',
     'https://meri.digitraffic.fi/api/ais/v1/locations'),
   K('osm-ports', 'OSM ports/harbours', 'keyless tap-fetch', 'static geography')] },
 { id: 'translation', label: '🌐 Translation', legs: [
   K('libretranslate-selfhost', 'LibreTranslate self-host', 'unlimited once hosted', 'AGPL, needs host tap — honest gap'),
   K('wiktionary', 'Wiktionary open data', 'keyless', 'word-level fallback'),
   K('mymemory', 'MyMemory', '~1k words/day anon', 'DISCOVERED, probe+terms before wiring'),
   X('deepl-free', 'DeepL API Free', 'DEAD', 'closed to new signups mid-2026'),
   X('google-translate', 'Google Translate', 'SKIP', 'billing/card gate')] },
 { id: 'economics', label: '🏦 Economics / farms / census', legs: [
   T('fred', 'FRED', 'free key', 'series metadata + observations, gateway leg wired Dec 26',
     'https://fred.stlouisfed.org/docs/api/api_key.html'),
   T('usda-quickstats', 'USDA QuickStats', 'free key', 'farm counts, app-box TEST LIVE',
     'https://quickstats.nass.usda.gov/api'),
   T('census-acs', 'Census ACS', 'free key', 'population/demographics, keyless leg dead Dec 26',
     'https://api.census.gov/data/key_signup.html')] },
 { id: 'jobs-civic', label: '💼 Jobs / courts / congress / VA', legs: [
   T('usajobs', 'USAJobs', 'free key', 'federal jobs search, app-box TEST LIVE',
     'https://developer.usajobs.gov/'),
   T('courtlistener', 'CourtListener', 'free token', 'court records, 401 keyless Dec 26',
     'https://www.courtlistener.com/'),
   T('congress', 'Congress.gov', 'free key', 'bills/members, app-box TEST LIVE',
     'https://api.congress.gov/'),
   T('va-lighthouse', 'VA Lighthouse', 'free key', 'VA facilities, app-box TEST LIVE',
     'https://developer.va.gov/')] },
];

/* Signup order: Guardian→NASA→NYT→YouTube first (owner ruling),
 * then unlock value. Every id has a Settings paste box + TEST LIVE. */
export const SIGNUP_ORDER = ['guardian', 'nasa', 'nyt', 'youtube',
  'mapricot', 'sparcero', 'openchargemap', 'nrel', 'geonames',
  'geoapify', 'twelvedata', 'coingecko', 'transitland', 'airlabs',
  'windy', 'eia', 'nps', 'ridb', 'opengeocoding', 'apisports',
  'openaq', 'helius', 'alchemy', 'n2yo', 'gnews', 'mediastack',
  'fred', 'usda-quickstats', 'census-acs', 'usajobs', 'courtlistener',
  'congress', 'va-lighthouse'];
export const SIGNUP_GATE =
  'EMAIL-ONLY OR STOP — if it asks card/ID/phone/human check, skip to next';

export function acquisitionCounts() {
  const legs = API_FUNCTIONS.flatMap(f => f.legs);
  const by = (s: ApiStatus) => legs.filter(l => l.status === s).length;
  return { functions: API_FUNCTIONS.length, legs: legs.length,
    liveKeyless: by('LIVE_KEYLESS'), ownerTap: by('OWNER_TAP_EMAIL_ONLY'),
    dead: by('DEAD'), skip: by('SKIP'), signupOrder: SIGNUP_ORDER.length,
    functionsWith3Plus: API_FUNCTIONS.filter(f =>
      f.legs.filter(l => l.status === 'LIVE_KEYLESS' ||
        l.status === 'OWNER_TAP_EMAIL_ONLY').length >= 3).length };
}
export function validateAcquisition(): string[] {
  const e: string[] = [], ids = new Set<string>();
  for (const f of API_FUNCTIONS) {
    if (f.legs.filter(l => l.status === 'LIVE_KEYLESS' ||
      l.status === 'OWNER_TAP_EMAIL_ONLY').length < 3)
      e.push(`thin:${f.id}`);
    for (const l of f.legs) {
      if (ids.has(l.id)) e.push(`dup:${l.id}`); ids.add(l.id);
      if (l.status === 'OWNER_TAP_EMAIL_ONLY' && !l.keyId)
        e.push(`nokeybox:${l.id}`);
      if (l.testUrl && !l.testUrl.startsWith('https://'))
        e.push(`https:${l.id}`);
    }
  }
  if (SIGNUP_ORDER.slice(0, 4).join() !== 'guardian,nasa,nyt,youtube')
    e.push('signup-order');
  const keyIds = new Set(API_FUNCTIONS.flatMap(f => f.legs)
    .map(l => l.keyId).filter(Boolean));
  for (const id of SIGNUP_ORDER)
    if (!keyIds.has(id)) e.push(`signup-no-leg:${id}`);
  for (const p of API_PROVIDERS)
    if (!keyIds.has(p.id)) e.push(`pastebox-no-leg:${p.id}`);
  return e;
}

/* Quota governor step-down: a leg at ≥85% of known month cap, or in
 * 429 cooldown, is skipped for the next leg — never charged, never
 * auto-upgraded. Unknown cap = rotate by order + health, labelled.
 * A leg that ANSWERS 429 in this run HARD STOPS the chain
 * (Lane A 2026-12-26): no later leg is called as rotation. */
export const STEP_DOWN_RATIO = 0.85;
export interface ChainAttempt { leg: string; result: string }
export interface ChainResult { state: 'LIVE' | 'NO_DATA' | 'RATE_LIMITED'; servedBy: string | null;
  line: string; attempts: ChainAttempt[]; hardStop?: boolean }
export async function runFallbackChain(fnId: string,
  f: typeof fetch = fetch, now = new Date()): Promise<ChainResult> {
  const fn = API_FUNCTIONS.find(x => x.id === fnId);
  const attempts: ChainAttempt[] = [];
  if (!fn) return { state: 'NO_DATA', servedBy: null,
    line: 'NO_DATA — unknown function', attempts };
  let state = loadRotation();
  for (const leg of fn.legs) {
    if (leg.status === 'DEAD' || leg.status === 'SKIP') {
      attempts.push({ leg: leg.id, result: leg.status }); continue;
    }
    const u = rollUsage(state[leg.id] ?? { monthKey: '', usedMonth: 0,
      dayKey: '', usedDay: 0, usedNight: 0, minuteKey: '',
      usedMinute: 0, cooldownUntil: 0, ok: 0, failed: 0 }, now);
    if (u.cooldownUntil > now.getTime()) {
      attempts.push({ leg: leg.id, result: 'COOLDOWN step-down' }); continue;
    }
    if (leg.perMonth != null && u.usedMonth >= leg.perMonth * STEP_DOWN_RATIO) {
      attempts.push({ leg: leg.id, result: 'QUOTA step-down ≥85% month' });
      continue;
    }
    if (leg.status === 'OWNER_TAP_EMAIL_ONLY') {
      if (!leg.keyId || !loadApiKey(leg.keyId)) {
        attempts.push({ leg: leg.id, result: 'NOT_CONNECTED no key yet' });
        continue;
      }
      const t = await testApiProvider(leg.keyId, f);
      if (t.status === 'RATE_LIMITED') {
        state = recordLimitHit(state, leg.id, now); saveRotation(state);
        attempts.push({ leg: leg.id, result: '429 HARD STOP' });
        return { state: 'RATE_LIMITED', servedBy: null, hardStop: true,
          line: 'RATE_LIMITED — 429 hard stop, no fallback rotation; NO_DATA, never invented',
          attempts };
      }
      state = recordUse(state, leg.id, now, t.status === 'LIVE');
      if (t.status === 'LIVE') { saveRotation(state);
        return { state: 'LIVE', servedBy: leg.id,
          line: `${leg.name} — ${t.line}`, attempts }; }
      attempts.push({ leg: leg.id, result: t.status }); continue;
    }
    if (!leg.testUrl) {
      attempts.push({ leg: leg.id, result: 'keyless, no tap test leg' });
      continue;
    }
    try {
      const r = await f(leg.testUrl);
      if (r.status === 429) {
        state = recordLimitHit(state, leg.id, now); saveRotation(state);
        attempts.push({ leg: leg.id, result: '429 HARD STOP' });
        return { state: 'RATE_LIMITED', servedBy: null, hardStop: true,
          line: 'RATE_LIMITED — 429 hard stop, no fallback rotation; NO_DATA, never invented',
          attempts };
      }
      if (!r.ok) { state = recordUse(state, leg.id, now, false);
        attempts.push({ leg: leg.id, result: `HTTP ${r.status}` }); continue; }
      await r.json().catch(() => null);
      state = recordUse(state, leg.id, now, true); saveRotation(state);
      return { state: 'LIVE', servedBy: leg.id,
        line: `${leg.name} answered live`, attempts };
    } catch { state = recordUse(state, leg.id, now, false);
      attempts.push({ leg: leg.id, result: 'network NO_DATA' }); }
  }
  saveRotation(state);
  return { state: 'NO_DATA', servedBy: null,
    line: 'NO_DATA — every leg stepped down or did not answer; never invented',
    attempts };
}
