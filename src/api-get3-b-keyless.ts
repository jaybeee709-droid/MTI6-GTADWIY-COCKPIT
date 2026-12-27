/* Get3 lane B (2026-12-27): next keyless gateway legs.
 * Registry only — fetches nothing. CONFIGURED_UNTESTED until
 * a dated Deploy Preview probe; wired is not connected, never
 * LIVE, never STAR-routing authorized. Execution DISABLED.
 * Handler: netlify/functions/mti6-proxy-keyless-get3b.mjs.
 * Detail: docs/API-GET3-B-KEYLESS-2026-12-27.md.
 * Skipped: Frankfurter/LOC duplicates, REST Countries +
 * exchangerate.host (key required), Bored API (original dead,
 * successor licence unclear), ipapi.co (IP-geolocation
 * privacy/cap), covers binary (per-cover rights UNKNOWN),
 * USGS significant variant (not distinct). */

export const API_GET3_B_STATE = 'CONFIGURED_UNTESTED' as const;
export const API_GET3_B_CAN_EXECUTE = false as const;

export interface ApiGet3BLeg {
  action: string; provider: string; upstream: string;
  auth: 'KEYLESS'; attribution: string; licence: string;
  fallback: string; state: typeof API_GET3_B_STATE;
  probeOwed: string; truth: string;
}
const L = (l: Omit<ApiGet3BLeg, 'auth' | 'state'>): ApiGet3BLeg =>
  ({ ...l, auth: 'KEYLESS', state: API_GET3_B_STATE });

export const API_GET3_B_LEGS: ApiGet3BLeg[] = [
  L({ action: 'nager.holidays', provider: 'Nager.Date',
    upstream: 'https://nagerholidays.com/api/v4/Holidays/{countryCode}/{year}',
    attribution: 'Nager.Date (nagerholidays.com)',
    licence: 'MIT project; hosted API private/non-profit free, commercial needs sponsorship',
    fallback: 'NO_DATA holiday rows; no substitute calendar invented',
    probeOwed: 'Dated Deploy Preview probe (US, current year, limit 1)',
    truth: 'No API key on v4 REST; regional rows subdivisions + global=false; lunar holidays can shift' }),
  L({ action: 'openmeteo.airQuality', provider: 'Open-Meteo Air Quality (CAMS)',
    upstream: 'https://air-quality-api.open-meteo.com/v1/air-quality',
    attribution: 'Air quality data by Open-Meteo.com (Copernicus CAMS)',
    licence: 'CC BY 4.0; free tier non-commercial',
    fallback: 'OpenAQ keyed station leg (different data), then NO_DATA air row',
    probeOwed: 'Dated Deploy Preview probe (one lat/lon)',
    truth: 'Joins openmeteo family (current already tested-dated; this leg untested); modelled CAMS, not station/health advice; absent=null' }),
  L({ action: 'openmeteo.geocode', provider: 'Open-Meteo Geocoding',
    upstream: 'https://geocoding-api.open-meteo.com/v1/search',
    attribution: 'Geocoding by Open-Meteo.com; place data GeoNames',
    licence: 'CC BY 4.0; free tier non-commercial',
    fallback: 'OSM Nominatim / Census Geocoder legs (different terms/coverage), then NO_DATA',
    probeOwed: 'Dated Deploy Preview probe (bounded place query, limit 1)',
    truth: 'Joins openmeteo family; ambiguous names need country/admin1; absent population=null' }),
  L({ action: 'coinpaprika.ticker', provider: 'CoinPaprika',
    upstream: 'https://api.coinpaprika.com/v1/tickers/{coinId}?quotes=USD',
    attribution: 'CoinPaprika',
    licence: 'Free plan personal use; commercial/redistribution needs paid plan',
    fallback: 'CoinGecko/CMC keyed legs + DefiLlama, then NO_DATA price (caller decision, no auto-hop on 429)',
    probeOwed: 'Dated Deploy Preview probe (btc-bitcoin)',
    truth: 'Official docs: most endpoints without a key, free 20,000/month per IP; was only inside sovereign chain, not a gateway action; observation only, execution DISABLED' }),
  L({ action: 'pokeapi.pokemon', provider: 'PokeAPI',
    upstream: 'https://pokeapi.co/api/v2/pokemon/{nameOrId}',
    attribution: 'PokeAPI; Pokemon trademarks Nintendo/Game Freak/Creatures Inc.',
    licence: 'Keyless fair-use/cache policy; game IP not licensed here',
    fallback: 'NO_DATA pokemon row; no substitute game data invented',
    probeOwed: 'Dated Deploy Preview probe (pikachu)',
    truth: 'Metadata only, sprites not carried; cache per fair-use policy; absent=null' }),
  L({ action: 'datamuse.words', provider: 'Datamuse',
    upstream: 'https://api.datamuse.com/words',
    attribution: 'Datamuse API (datamuse.com)',
    licence: 'Keyless with acknowledgement; contact for customer-facing apps',
    fallback: 'NO_DATA word rows; no substitute thesaurus invented',
    probeOwed: 'Dated Deploy Preview probe (ml query, limit 1); recheck terms before reported 2027-02-01 key change',
    truth: 'Keyless today, 100,000/day guidance, guard far below; scores are ranking not definitions; key reportedly required from 2027-02-01' }),
  L({ action: 'jokeapi.joke', provider: 'JokeAPI',
    upstream: 'https://v2.jokeapi.dev/joke/{category}?safe-mode&blacklistFlags=all',
    attribution: 'JokeAPI (Sv443)',
    licence: 'MIT (service); jokes as served',
    fallback: 'NO_DATA joke; no substitute joke invented',
    probeOwed: 'Dated Deploy Preview probe (Programming, safe-mode fixed)',
    truth: 'Official: no token/payment, 120 req/min; safe-mode + all blacklist flags fixed, Dark not offered, unsafe answer dropped' }),
  L({ action: 'openlibrary.isbn', provider: 'Open Library',
    upstream: 'https://openlibrary.org/isbn/{isbn}.json',
    attribution: 'Open Library (Internet Archive)',
    licence: 'Catalogue metadata; cover rights per-cover UNKNOWN',
    fallback: 'openlibrary.search leg, then NO_DATA edition row',
    probeOwed: 'Dated Deploy Preview probe (one known ISBN)',
    truth: 'Joins openlibrary family (search tested-dated; this leg untested); edition metadata, author keys only, absent pages/cover=null' }),
];

export const API_GET3_B_SKIPPED = [
  { provider: 'Frankfurter / Library of Congress', reason: 'Duplicates: fx.rates and loc.search gateway legs already wired.' },
  { provider: 'REST Countries / exchangerate.host', reason: 'Not keyless: REST Countries v5 and exchangerate.host (APILayer access_key) require an API key on every endpoint.' },
  { provider: 'Bored API', reason: 'Original boredapi.com offline; App Brewery successor is a teaching tool with unclear licence/terms — not licence-clear.' },
  { provider: 'ipapi.co', reason: 'Arbitrary-IP geolocation privacy surface plus tight free cap (~1,000/day); skipped, no IP lookup leg wired.' },
  { provider: 'Open Library covers (binary)', reason: 'Per-cover rights UNKNOWN and binary image does not fit the JSON gateway pattern; only cover id/URL from the edition record is carried.' },
  { provider: 'USGS significant-quakes variant', reason: 'Not distinct from the wired usgs.quakes leg; not re-wired as a variant.' },
] as const;

export function apiGet3BProblems(legs: ApiGet3BLeg[] = API_GET3_B_LEGS): string[] {
  const problems: string[] = []; const seen = new Set<string>();
  for (const l of legs) {
    if (seen.has(l.action)) problems.push(`duplicate ${l.action}`);
    seen.add(l.action);
    if (l.state !== 'CONFIGURED_UNTESTED') problems.push(`${l.action} state promoted`);
    if (!l.probeOwed || !l.licence || !l.attribution || !l.fallback)
      problems.push(`${l.action} missing probe/licence/attribution/fallback`);
    if (/deepseek/i.test(l.action + l.provider)) problems.push('deepseek excluded');
  }
  if (legs.length !== 8) problems.push(`expected 8 legs, got ${legs.length}`);
  return problems;
}
