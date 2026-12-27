/* API get3 lane B keyless legs: fixture-only (no network).
 * Normalization, absent=null (reported 0 stays 0), licence/
 * attribution, 429/402 hard stop (one call, no fallback hop),
 * validation before upstream, wiring pins, CONFIGURED_UNTESTED
 * honesty, skipped named, execution disabled. */
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { handleKeylessGet3BLeg, KEYLESS_GET3_B_ACTIONS, keylessGet3BCanExecute }
  from '../netlify/functions/mti6-proxy-keyless-get3b.mjs';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const root = new URL('../', import.meta.url).pathname;
const resp = (status, body) => ({ ok: status >= 200 && status < 300, status,
  headers: { get: () => null }, json: async () => body });
function fixture(status, body) { const calls = [];
  const fn = async (url, init) => { calls.push({ url, init }); return resp(status, body); };
  fn.calls = calls; return fn; }
const body = async (r) => r.json();

{ const f = fixture(200, [
    { date: '2026-01-01', name: "New Year's Day", localName: "New Year's Day",
      countryCode: 'US', global: true, fixed: true, holidayTypes: ['Public'], subdivisionCodes: [] },
    { date: '2026-03-02', name: 'Regional Day', global: false, subdivisionCodes: ['US-TX'] }]);
  const b = await body(await handleKeylessGet3BLeg('nager.holidays', { countryCode: 'us', year: 2026 }, f));
  check('nager v4 rows, absent localName null, sponsorship term named',
    b.data.count === 2 && b.data.rows[1].localName === null && b.data.rows[1].global === false
    && /sponsorship/.test(b.data.licence) && f.calls[0].url.includes('nagerholidays.com/api/v4/Holidays/US/2026')); }

{ const f = fixture(200, { timezone: 'America/New_York',
    current: { time: '2026-12-27T12:00', european_aqi: 20, us_aqi: 35, pm2_5: 0, pm10: 5 },
    current_units: { pm2_5: 'μg/m³' } });
  const b = await body(await handleKeylessGet3BLeg('openmeteo.airQuality', { lat: 40.7, lon: -74 }, f));
  check('air quality CAMS, reported pm2.5 0 real, absent ozone null, CC BY',
    b.data.pm25 === 0 && b.data.ozone === null && /CC BY 4.0/.test(b.data.licence)
    && f.calls[0].url.includes('air-quality-api.open-meteo.com')); }

{ const f = fixture(200, { results: [{ id: 1, name: 'Springfield', latitude: 39.7,
    longitude: -89.6, country: 'United States', country_code: 'US', admin1: 'Illinois' }] });
  const b = await body(await handleKeylessGet3BLeg('openmeteo.geocode', { query: 'Springfield' }, f));
  check('geocode rows, absent population null not 0',
    b.data.rows[0].population === null && b.data.rows[0].admin1 === 'Illinois'
    && f.calls[0].url.includes('geocoding-api.open-meteo.com')); }

{ const f = fixture(200, { id: 'btc-bitcoin', name: 'Bitcoin', symbol: 'BTC', rank: 1,
    quotes: { USD: { price: 100, volume_24h: 0, market_cap: 200, percent_change_24h: -1.5 } },
    last_updated: '2026-12-27T00:00:00Z' });
  const b = await body(await handleKeylessGet3BLeg('coinpaprika.ticker', { coinId: 'btc-bitcoin' }, f));
  check('coinpaprika observation, volume 0 real, absent supply null, personal-use named',
    b.data.priceUsd === 100 && b.data.volume24hUsd === 0 && b.data.maxSupply === null
    && /personal/.test(b.data.licence) && b.data.execution === 'DISABLED'); }

{ const f = fixture(200, { id: 25, name: 'pikachu', height: 4, weight: 60, base_experience: 112,
    types: [{ type: { name: 'electric' } }], abilities: [{ ability: { name: 'static' } }],
    stats: [{ base_stat: 35, stat: { name: 'hp' } }] });
  const b = await body(await handleKeylessGet3BLeg('pokeapi.pokemon', { nameOrId: 'Pikachu' }, f));
  check('pokeapi metadata, types/stats normalized, IP note, no sprite field',
    b.data.types[0] === 'electric' && b.data.stats[0].baseStat === 35
    && !('sprites' in b.data) && /Nintendo/.test(b.data.attribution)); }

{ const f = fixture(200, [{ word: 'ocean', score: 100, tags: ['n'] }, { word: 'sea' }]);
  const b = await body(await handleKeylessGet3BLeg('datamuse.words', { query: 'water' }, f));
  check('datamuse rows, absent score null, 2027 key-change flagged',
    b.data.rows[1].score === null && /2027-02-01/.test(b.data.note)
    && f.calls[0].url.includes('api.datamuse.com/words')); }

{ const f = fixture(200, { error: false, category: 'Programming', type: 'single',
    joke: 'Safe joke.', flags: { nsfw: false, religious: false, political: false,
      racist: false, sexist: false, explicit: false }, id: 1, safe: true });
  const b = await body(await handleKeylessGet3BLeg('jokeapi.joke', { category: 'Programming' }, f));
  check('jokeapi safe joke, safe-mode+blacklist fixed in URL',
    b.data.joke.text === 'Safe joke.' && f.calls[0].url.includes('safe-mode')
    && f.calls[0].url.includes('blacklistFlags='));
  const g = fixture(200, { error: false, type: 'single', joke: 'Unsafe.', safe: false,
    flags: { nsfw: true } });
  const gb = await body(await handleKeylessGet3BLeg('jokeapi.joke', {}, g));
  check('jokeapi unsafe answer dropped as NO_DATA, never shown',
    gb.data.state === 'NO_DATA' && gb.data.joke === null && !JSON.stringify(gb).includes('Unsafe.'));
  const badF = fixture(200, {});
  const bad = await handleKeylessGet3BLeg('jokeapi.joke', { category: 'Dark' }, badF);
  check('jokeapi Dark category refused before upstream', bad.status === 400 && badF.calls.length === 0); }

{ const f = fixture(200, { key: '/books/OL1M', title: 'Example', publishers: ['Pub'],
    publish_date: '2001', isbn_13: ['9780000000000'], covers: [-1, 123],
    authors: [{ key: '/authors/OL1A' }] });
  const b = await body(await handleKeylessGet3BLeg('openlibrary.isbn', { isbn: '978-0-00-000000-0' }, f));
  check('openlibrary isbn edition, -1 cover dropped, absent pages null, rights UNKNOWN',
    b.data.coverId === 123 && b.data.coverUrl.includes('/b/id/123-M.jpg')
    && b.data.numberOfPages === null && /UNKNOWN/.test(b.data.licence)); }

/* hard stops + validation */
{ const f = fixture(429, {});
  const r = await handleKeylessGet3BLeg('coinpaprika.ticker', { coinId: 'btc-bitcoin' }, f);
  const b = await body(r);
  check('429 hard stop, exactly one call, no fallback hop',
    r.status === 429 && f.calls.length === 1 && /hard stop/.test(JSON.stringify(b)));
  const q = fixture(402, {});
  const qr = await handleKeylessGet3BLeg('datamuse.words', { query: 'x' }, q);
  check('402 quota hard stop, one call', qr.status === 402 && q.calls.length === 1);
  const badF = fixture(200, {});
  const bad = await handleKeylessGet3BLeg('nager.holidays', { countryCode: 'USA', year: 2026 }, badF);
  check('invalid countryCode refused before upstream', bad.status === 400 && badF.calls.length === 0); }

/* wiring + registry honesty */
{ const proxy = readFileSync(`${root}netlify/functions/mti6-proxy.mjs`, 'utf8');
  const guard = readFileSync(`${root}netlify/functions/mti6-proxy-guard.mjs`, 'utf8');
  check('8 actions dispatched + guard keyless tier + budgets',
    KEYLESS_GET3_B_ACTIONS.length === 8
    && KEYLESS_GET3_B_ACTIONS.every((a) => proxy.includes(`"${a}"`)
      && guard.includes(`"${a}": "keyless"`))
    && ['nagerDate', 'openMeteo', 'coinPaprika', 'pokeApi', 'datamuse', 'jokeApi']
      .every((n) => guard.includes(`${n}:`)));
  const out = buildSync({ entryPoints: [`${root}src/api-get3-b-keyless.ts`],
    bundle: true, format: 'esm', write: false }).outputFiles[0].text;
  const m = await import(`data:text/javascript,${encodeURIComponent(out)}`);
  check('registry CONFIGURED_UNTESTED, fallback per leg, skipped named, cannot execute',
    m.apiGet3BProblems().length === 0 && m.API_GET3_B_CAN_EXECUTE === false
    && keylessGet3BCanExecute() === false
    && m.API_GET3_B_LEGS.every((l) => l.state === 'CONFIGURED_UNTESTED' && l.fallback)
    && /exchangerate\.host/.test(m.API_GET3_B_SKIPPED.map((s) => s.provider).join())); }
console.log(`\napi-get3-b-keyless: ${pass}/${pass + fail} passed`);
if (fail) process.exit(1);
