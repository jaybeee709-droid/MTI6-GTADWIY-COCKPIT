/* Gateway new free APIs (2026-12-16, Lane 2) contract test.
 * Pure fixtures — no network. Pins: groq.chat /
 * openweather.current / dexpaprika.token / alphavantage.quote /
 * finnhub.quote / serpapi.search / guardian.search answer
 * NOT_CONFIGURED with no
 * key (nothing called upstream, no keyless fallback), strict
 * validation, normalized read/quote-only responses, key hygiene
 * (never in response; header where the provider allows it),
 * honest quota states (Alpha Vantage Note, SerpApi error key,
 * Finnhub all-zero = NO_DATA never $0), OpenWeather free
 * endpoint only (never One Call), DexPaprika free host + bare
 * Authorization key, gateway.status presence-only booleans,
 * canonical MTI6_<PROVIDER>_API_KEY env names with _KEY alias
 * fallback, and client seams NOT_CONNECTED until tested. */
import { readFileSync } from 'node:fs';
import { createHmac } from 'node:crypto';
import { mintOwnerSession } from '../netlify/functions/mti6-bot-security.mjs';
process.env.MTI6_OWNER_SESSION_SECRET = 's'.repeat(40);
const __ownerToken = mintOwnerSession(process.env.MTI6_OWNER_SESSION_SECRET, Date.now(),
  (secret, msg) => createHmac('sha256', secret).update(msg).digest('hex')).token;
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';
import {
  handleGroqChat, handleOpenWeatherCurrent, handleDexPaprikaToken,
  handleAlphaVantageQuote, handleFinnhubQuote, handleSerpApiSearch,
  handleGuardianSearch, handleCesiumStatus, handleCesiumToken, handleEdenAiModels, handleOllamaModels, handleHuggingFaceModels,
  handleNytTopStories, handleOpenChargeMapPoi, handleNrelStations, handleNpsParks,
  handleGNewsTopHeadlines, handleFredSeries, handleEiaPrices, handleRidbFacilities,
  handleCongressBills, handleCourtListenerSearch, handleUsdaCounts, handleCensusPopulation, GROQ_MODELS,
} from '../netlify/functions/mti6-proxy-newapis.mjs';

const { check, report } = makeChecks('Gateway new APIs');
const body = async (res) => ({ status: res.status, json: await res.json() });
let upstreamCalls = 0;
const countingFetch = async () => { upstreamCalls += 1; throw new Error('must not be called'); };
const jsonFetch = (payload, capture, headers = {}) => async (url, init) => {
  if (capture) { capture.url = String(url); capture.init = init; }
  return {
    ok: true, status: 200,
    headers: { get: (n) => headers[n.toLowerCase()] ?? null },
    json: async () => payload, text: async () => '',
  };
};
const statusFetch = (status, headers = {}) => async () => ({
  ok: false, status,
  headers: { get: (n) => headers[n.toLowerCase()] ?? null },
  json: async () => ({}), text: async () => '',
});

/* --- NOT_CONFIGURED: no key, nothing called upstream --- */
const noKeyCases = [
  ['groq', handleGroqChat({ messages: [{ role: 'user', content: 'hi' }] }, null, countingFetch), 'MTI6_GROQ_API_KEY'],
  ['openweather', handleOpenWeatherCurrent({ lat: 40.7, lon: -74 }, null, countingFetch), 'MTI6_OPENWEATHER_API_KEY'],
  ['dexpaprika', handleDexPaprikaToken({ network: 'ethereum', tokenAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' }, null, countingFetch), 'MTI6_DEXPAPRIKA_API_KEY'],
  ['alphavantage', handleAlphaVantageQuote({ symbol: 'IBM' }, null, countingFetch), 'MTI6_ALPHA_VANTAGE_API_KEY'],
  ['finnhub', handleFinnhubQuote({ symbol: 'AAPL' }, null, countingFetch), 'MTI6_FINNHUB_API_KEY'],
  ['serpapi', handleSerpApiSearch({ q: 'mt i6' }, null, countingFetch), 'MTI6_SERPAPI_API_KEY'],
  ['guardian', handleGuardianSearch({ q: 'world' }, null, countingFetch), 'MTI6_GUARDIAN_API_KEY'],
];
for (const [name, pending, envName] of noKeyCases) {
  const r = await body(await pending);
  check(`${name} no key -> 503 NOT_CONFIGURED naming ${envName}`,
    r.status === 503 && r.json.error.code === 'NOT_CONFIGURED' && r.json.error.message.includes(envName));
}
check('no upstream call made for any NOT_CONFIGURED leg', upstreamCalls === 0);

/* --- validation refusals happen before upstream --- */
const badCases = [
  ['groq unknown param (tools refused)', handleGroqChat({ messages: [{ role: 'user', content: 'hi' }], tools: [] }, 'k', countingFetch)],
  ['groq non-allowlisted model', handleGroqChat({ messages: [{ role: 'user', content: 'hi' }], model: 'some-paid-model' }, 'k', countingFetch)],
  ['groq empty messages', handleGroqChat({ messages: [] }, 'k', countingFetch)],
  ['groq bad role', handleGroqChat({ messages: [{ role: 'tool', content: 'hi' }] }, 'k', countingFetch)],
  ['openweather lat out of range', handleOpenWeatherCurrent({ lat: 91, lon: 0 }, 'k', countingFetch)],
  ['openweather bad units', handleOpenWeatherCurrent({ lat: 0, lon: 0, units: 'kelvin-ish' }, 'k', countingFetch)],
  ['dexpaprika bad network', handleDexPaprikaToken({ network: 'Ethereum!', tokenAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' }, 'k', countingFetch)],
  ['dexpaprika bad token address', handleDexPaprikaToken({ network: 'ethereum', tokenAddress: 'nope' }, 'k', countingFetch)],
  ['alphavantage bad symbol', handleAlphaVantageQuote({ symbol: 'not a symbol!' }, 'k', countingFetch)],
  ['finnhub bad symbol', handleFinnhubQuote({ symbol: '' }, 'k', countingFetch)],
  ['serpapi empty q', handleSerpApiSearch({ q: '  ' }, 'k', countingFetch)],
  ['serpapi non-allowlisted engine', handleSerpApiSearch({ q: 'x', engine: 'yandex' }, 'k', countingFetch)],
  ['serpapi num out of range', handleSerpApiSearch({ q: 'x', num: 100 }, 'k', countingFetch)],
  ['guardian unknown param (api-key refused)', handleGuardianSearch({ q: 'x', 'api-key': 'k' }, 'k', countingFetch)],
  ['guardian empty q', handleGuardianSearch({ q: '  ' }, 'k', countingFetch)],
  ['guardian bad section', handleGuardianSearch({ section: 'World News!' }, 'k', countingFetch)],
  ['guardian pageSize out of range', handleGuardianSearch({ pageSize: 100 }, 'k', countingFetch)],
  ['guardian bad orderBy', handleGuardianSearch({ orderBy: 'random' }, 'k', countingFetch)],
  ['cesium unknown param (token refused)', handleCesiumStatus({ token: 'x' }, true)],
  ['cesium.token unknown param refused', handleCesiumToken({ token: 'x' }, 'fake-cesium-token-value', 'deploy-preview')],
];
for (const [name, pending] of badCases) {
  const r = await body(await pending);
  check(`${name} -> 400 INVALID_REQUEST`, r.status === 400 && r.json.error.code === 'INVALID_REQUEST');
}
check('validation refusals made no upstream call', upstreamCalls === 0);

/* --- Groq --- */
const groqCap = {};
const groq = await body(await handleGroqChat(
  { messages: [{ role: 'user', content: 'ping' }] }, 'test-key',
  jsonFetch({
    model: 'openai/gpt-oss-20b',
    choices: [{ message: { role: 'assistant', content: 'pong' }, finish_reason: 'stop' }],
    usage: { prompt_tokens: 10, completion_tokens: 1, total_tokens: 11 },
  }, groqCap, { 'x-ratelimit-remaining-requests': '29', 'x-ratelimit-remaining-tokens': '7990' })));
check('groq reply normalized with usage + rate-limit remaining',
  groq.status === 200 && groq.json.data.reply === 'pong' && groq.json.data.usage.totalTokens === 11
  && groq.json.data.rateLimit.remainingRequests === 29);
check('groq key in Bearer header only, default free model, no tools sent',
  groqCap.url === 'https://api.groq.com/openai/v1/chat/completions'
  && groqCap.init.headers.Authorization === 'Bearer test-key'
  && !groqCap.url.includes('test-key') && !JSON.stringify(groq.json).includes('test-key')
  && JSON.parse(groqCap.init.body).model === 'openai/gpt-oss-20b'
  && !('tools' in JSON.parse(groqCap.init.body)));
check('groq allowlist is free-plan models only', GROQ_MODELS.length === 4
  && GROQ_MODELS.every((m) => !/compound|deepseek/i.test(m)));
const groq429 = await body(await handleGroqChat(
  { messages: [{ role: 'user', content: 'hi' }] }, 'test-key', statusFetch(429, { 'retry-after': '7' })));
check('groq 429 -> RATE_LIMITED with retryAfter',
  groq429.status === 429 && groq429.json.error.code === 'RATE_LIMITED' && groq429.json.error.retryAfter === '7');

/* --- OpenWeather: free current endpoint, never One Call --- */
const owCap = {};
const ow = await body(await handleOpenWeatherCurrent({ lat: 40.7128, lon: -74.006 }, 'test-key',
  jsonFetch({
    cod: 200, name: 'New York', dt: 1765900000,
    main: { temp: 4.2, feels_like: 1.1, temp_min: 3, temp_max: 5, humidity: 60, pressure: 1015 },
    wind: { speed: 3.5, deg: 270 },
    weather: [{ main: 'Clouds', description: 'overcast clouds' }],
    sys: { country: 'US', sunrise: 1765880000, sunset: 1765915000 },
  }, owCap)));
check('openweather current normalized, key never in response',
  ow.status === 200 && ow.json.data.temp === 4.2 && ow.json.data.condition === 'Clouds'
  && ow.json.data.country === 'US' && !JSON.stringify(ow.json).includes('test-key'));
check('openweather uses free data/2.5/weather, never One Call',
  owCap.url.startsWith('https://api.openweathermap.org/data/2.5/weather')
  && !/onecall/i.test(owCap.url));
const ow401 = await body(await handleOpenWeatherCurrent({ lat: 0, lon: 0 }, 'test-key', statusFetch(401)));
check('openweather 401 -> AUTH_REJECTED naming canonical env',
  ow401.status === 401 && ow401.json.error.code === 'AUTH_REJECTED'
  && ow401.json.error.message.includes('MTI6_OPENWEATHER_API_KEY'));

/* --- DexPaprika: free host, bare Authorization key, quote only --- */
const dexCap = {};
const dex = await body(await handleDexPaprikaToken(
  { network: 'ethereum', tokenAddress: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' }, 'test-key',
  jsonFetch({
    id: '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', chain: 'ethereum',
    name: 'Wrapped Ether', symbol: 'WETH',
    summary: { price_usd: 3100.5, liquidity_usd: 1234567, fdv: 999 },
  }, dexCap)));
check('dexpaprika quote normalized, execution DISABLED',
  dex.status === 200 && dex.json.data.state === 'QUOTE' && dex.json.data.priceUsd === 3100.5
  && dex.json.data.execution === 'DISABLED' && dex.json.data.quoteOnly === true);
check('dexpaprika free host (never api-pro), key is entire Authorization value',
  dexCap.url.startsWith('https://api.dexpaprika.com/networks/ethereum/tokens/')
  && !dexCap.url.includes('api-pro') && !dexCap.url.includes('test-key')
  && dexCap.init.headers.Authorization === 'test-key'
  && !JSON.stringify(dex.json).includes('test-key'));
const dexNoData = await body(await handleDexPaprikaToken(
  { network: 'solana', tokenAddress: 'So11111111111111111111111111111111111111112' }, 'test-key',
  jsonFetch({ id: 'So11111111111111111111111111111111111111112', chain: 'solana', summary: {} }, null)));
check('dexpaprika no price -> NO_DATA, price null never 0',
  dexNoData.status === 200 && dexNoData.json.data.state === 'NO_DATA' && dexNoData.json.data.priceUsd === null);

/* --- Alpha Vantage: quote + honest daily quota --- */
const avCap = {};
const av = await body(await handleAlphaVantageQuote({ symbol: 'ibm' }, 'test-key',
  jsonFetch({ 'Global Quote': {
    '01. symbol': 'IBM', '02. open': '250.00', '03. high': '255.00', '04. low': '249.00',
    '05. price': '254.50', '06. volume': '123456', '07. latest trading day': '2026-12-15',
    '08. previous close': '248.00', '09. change': '6.50', '10. change percent': '2.6209%',
  } }, avCap)));
check('alphavantage quote normalized to numbers, execution DISABLED',
  av.status === 200 && av.json.data.price === 254.5 && av.json.data.changePercent === 2.6209
  && av.json.data.execution === 'DISABLED' && !JSON.stringify(av.json).includes('test-key'));
check('alphavantage GLOBAL_QUOTE only', avCap.url.includes('function=GLOBAL_QUOTE'));
const avQuota = await body(await handleAlphaVantageQuote({ symbol: 'IBM' }, 'test-key',
  jsonFetch({ Information: 'We have detected your API key and reached the daily limit.' }, null)));
check('alphavantage quota body -> 429 RATE_LIMITED (25/day honest)',
  avQuota.status === 429 && avQuota.json.error.code === 'RATE_LIMITED'
  && /25 requests\/day/.test(avQuota.json.error.message));
const avEmpty = await body(await handleAlphaVantageQuote({ symbol: 'ZZZZ' }, 'test-key',
  jsonFetch({ 'Global Quote': {} }, null)));
check('alphavantage empty quote -> NO_DATA, price null',
  avEmpty.status === 200 && avEmpty.json.data.state === 'NO_DATA' && avEmpty.json.data.price === null);

/* --- Finnhub: quote; all-zero row is NO_DATA, never $0 --- */
const fhCap = {};
const fh = await body(await handleFinnhubQuote({ symbol: 'aapl' }, 'test-key',
  jsonFetch({ c: 260.1, d: 2.3, dp: 0.89, h: 262, l: 257, o: 258, pc: 257.8, t: 1765900000 }, fhCap)));
check('finnhub quote normalized, execution DISABLED',
  fh.status === 200 && fh.json.data.price === 260.1 && fh.json.data.previousClose === 257.8
  && fh.json.data.execution === 'DISABLED');
check('finnhub key in X-Finnhub-Token header only',
  fhCap.init.headers['X-Finnhub-Token'] === 'test-key' && !fhCap.url.includes('test-key')
  && !JSON.stringify(fh.json).includes('test-key'));
const fhZero = await body(await handleFinnhubQuote({ symbol: 'ZZZZ' }, 'test-key',
  jsonFetch({ c: 0, d: null, dp: null, h: 0, l: 0, o: 0, pc: 0, t: 0 }, null)));
check('finnhub all-zero row -> NO_DATA, price null never $0',
  fhZero.status === 200 && fhZero.json.data.state === 'NO_DATA' && fhZero.json.data.price === null);

/* --- SerpApi: SERP read; error-key honesty --- */
const serpCap = {};
const serp = await body(await handleSerpApiSearch({ q: 'cockpit' }, 'test-key',
  jsonFetch({
    search_information: { total_results: 123000 },
    organic_results: [
      { position: 1, title: 'Result', link: 'https://example.com', snippet: 'snip', source: 'Example' },
      { position: 2, title: 'Second', link: 'https://example.org' },
    ],
  }, serpCap)));
check('serpapi results normalized + capped shape, key never in response',
  serp.status === 200 && serp.json.data.state === 'RESULTS' && serp.json.data.results.length === 2
  && serp.json.data.results[1].snippet === null && serp.json.data.reportedTotalResults === 123000
  && !JSON.stringify(serp.json).includes('test-key'));
check('serpapi search.json with allowlisted engine',
  serpCap.url.startsWith('https://serpapi.com/search.json') && serpCap.url.includes('engine=google'));
const serpQuota = await body(await handleSerpApiSearch({ q: 'x' }, 'test-key',
  jsonFetch({ error: 'Your account has run out of searches.' }, null)));
check('serpapi quota error -> 429 RATE_LIMITED (250/month honest)',
  serpQuota.status === 429 && serpQuota.json.error.code === 'RATE_LIMITED'
  && /250 searches\/month/.test(serpQuota.json.error.message));
const serpNone = await body(await handleSerpApiSearch({ q: 'zzzznope' }, 'test-key',
  jsonFetch({ error: "Google hasn't returned any results for this query." }, null)));
check('serpapi no-results error -> NO_DATA with empty results',
  serpNone.status === 200 && serpNone.json.data.state === 'NO_DATA' && serpNone.json.data.results.length === 0);

/* --- upstream failure: static message, key never echoed --- */
const boom = await body(await handleSerpApiSearch({ q: 'x' }, 'test-key',
  async () => { throw new Error('network down at https://serpapi.com/search.json?api_key=test-key'); }));
check('upstream failure message static, key never echoed',
  boom.status === 502 && !JSON.stringify(boom.json).includes('test-key'));

/* --- Guardian: headline search, fixed HTTPS upstream --- */
const guCap = {};
const gu = await body(await handleGuardianSearch(
  { q: 'climate', section: 'environment', pageSize: 5 }, 'test-key',
  jsonFetch({ response: {
    status: 'ok', total: 42, currentPage: 1, pages: 9,
    results: [
      { id: 'environment/2026/dec/24/story', sectionId: 'environment',
        sectionName: 'Environment', webPublicationDate: '2026-12-24T10:00:00Z',
        webTitle: 'A headline', webUrl: 'https://www.theguardian.com/environment/2026/dec/24/story',
        apiUrl: 'https://content.guardianapis.com/environment/2026/dec/24/story' },
      { id: 'x', sectionId: 'world', sectionName: 'World',
        webPublicationDate: null, webTitle: 'Off-host link dropped',
        webUrl: 'https://evil.example/phish' },
    ],
  } }, guCap)));
check('guardian results normalized, off-host URL dropped, key never in response',
  gu.status === 200 && gu.json.data.state === 'RESULTS'
  && gu.json.data.results.length === 2
  && gu.json.data.results[0].title === 'A headline'
  && gu.json.data.results[0].url.startsWith('https://www.theguardian.com/')
  && gu.json.data.results[1].url === null
  && gu.json.data.total === 42
  && !JSON.stringify(gu.json).includes('test-key')
  && !JSON.stringify(gu.json).includes('apiUrl'));
check('guardian fixed HTTPS upstream with bounded params',
  guCap.url.startsWith('https://content.guardianapis.com/search?')
  && guCap.url.includes('q=climate') && guCap.url.includes('section=environment')
  && guCap.url.includes('page-size=5') && guCap.url.includes('order-by=newest'));
const guEmpty = await body(await handleGuardianSearch({ q: 'zzzznope' }, 'test-key',
  jsonFetch({ response: { status: 'ok', total: 0, currentPage: 1, pages: 0, results: [] } }, null)));
check('guardian empty -> NO_DATA with empty results',
  guEmpty.status === 200 && guEmpty.json.data.state === 'NO_DATA'
  && guEmpty.json.data.results.length === 0);
const guBad = await body(await handleGuardianSearch({ q: 'x' }, 'test-key',
  jsonFetch({ response: { status: 'error', message: 'bad' } }, null)));
check('guardian non-ok body -> 502 UPSTREAM_ERROR, nothing invented',
  guBad.status === 502 && guBad.json.error.code === 'UPSTREAM_ERROR');
const gu401 = await body(await handleGuardianSearch({ q: 'x' }, 'test-key', statusFetch(401)));
check('guardian 401 -> AUTH_REJECTED naming MTI6_GUARDIAN_API_KEY, key not echoed',
  gu401.status === 401 && gu401.json.error.code === 'AUTH_REJECTED'
  && gu401.json.error.message.includes('MTI6_GUARDIAN_API_KEY')
  && !JSON.stringify(gu401.json).includes('test-key'));

/* --- Cesium: presence boolean only, token never exposed --- */
const ceOn = await body(await handleCesiumStatus({}, true));
check('cesium present -> CONFIGURED_PRESENCE_ONLY, NOT_CONNECTED, unprobed',
  ceOn.status === 200 && ceOn.json.data.configured === true
  && ceOn.json.data.state === 'CONFIGURED_PRESENCE_ONLY'
  && ceOn.json.data.connection === 'NOT_CONNECTED'
  && ceOn.json.data.probedByThisCall === false
  && ceOn.json.data.envName === 'MTI6_CESIUM_ION_TOKEN');
const ceOff = await body(await handleCesiumStatus({}, false));
check('cesium absent -> NOT_CONFIGURED presence state, still 200 status shape',
  ceOff.status === 200 && ceOff.json.data.configured === false
  && ceOff.json.data.state === 'NOT_CONFIGURED'
  && ceOff.json.data.connection === 'NOT_CONNECTED');
const ceJunk = await body(await handleCesiumStatus({}, 'some-token-value'));
check('cesium handler ignores non-boolean input (value can never pass through)',
  ceJunk.json.data.configured === false
  && !JSON.stringify(ceJunk.json).includes('some-token-value'));

/* --- Cesium token hand-off: owner+preview only (dispatcher gates
 * the session; handler enforces context), still NOT_CONNECTED --- */
const ceTok = await body(await handleCesiumToken({}, 'fake-cesium-token-value', 'deploy-preview'));
check('cesium.token preview -> hand-off + restriction, NOT_CONNECTED unprobed',
  ceTok.status === 200 && ceTok.json.data.token === 'fake-cesium-token-value'
  && ceTok.json.data.restriction === 'URL_RESTRICTED_DEPLOY_PREVIEW_ONLY'
  && ceTok.json.data.connection === 'NOT_CONNECTED'
  && ceTok.json.data.probedByThisCall === false);
const ceProd = await body(await handleCesiumToken({}, 'fake-cesium-token-value', 'production'));
check('cesium.token production -> PREVIEW_ONLY refusal, token never in response',
  ceProd.status === 403 && ceProd.json.error.code === 'PREVIEW_ONLY'
  && !JSON.stringify(ceProd.json).includes('fake-cesium-token-value'));
const ceBranch = await body(await handleCesiumToken({}, 'fake-cesium-token-value', 'branch-deploy'));
check('cesium.token branch-deploy -> PREVIEW_ONLY refusal, no token',
  ceBranch.status === 403 && !JSON.stringify(ceBranch.json).includes('fake-cesium-token-value'));
const ceNone = await body(await handleCesiumToken({}, null, 'deploy-preview'));
check('cesium.token no stored token -> NOT_CONFIGURED naming env',
  ceNone.status === 503 && ceNone.json.error.code === 'NOT_CONFIGURED'
  && ceNone.json.error.message.includes('MTI6_CESIUM_ION_TOKEN'));

/* --- gateway wiring (static: dispatch, status, env names) --- */
const proxy = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
check('eight new actions allowlisted + dispatched',
  ['"groq.chat"', '"openweather.current"', '"dexpaprika.token"',
   '"alphavantage.quote"', '"finnhub.quote"', '"serpapi.search"',
   '"guardian.search"', '"cesium.status"', '"cesium.token"'].every((a) => proxy.includes(a))
  && proxy.includes('handleGroqChat(payload, readNewApiKeys().groq)')
  && proxy.includes('handleOpenWeatherCurrent(payload, readNewApiKeys().openweather)')
  && proxy.includes('handleDexPaprikaToken(payload, readNewApiKeys().dexpaprika)')
  && proxy.includes('handleAlphaVantageQuote(payload, readNewApiKeys().alphavantage)')
  && proxy.includes('handleFinnhubQuote(payload, readNewApiKeys().finnhub)')
  && proxy.includes('handleSerpApiSearch(payload, readNewApiKeys().serpapi)')
  && proxy.includes('handleGuardianSearch(payload, readGuardianKey())')
  && proxy.includes('handleCesiumStatus(payload, readCesiumTokenPresence())')
  && proxy.includes('handleCesiumToken(payload, readCesiumTokenValue(),')
  && proxy.includes('requireOwnerSessionForBrowserFetch(req)'));
check('gateway.status reports eight new configured booleans (presence only)',
  ['groq: readNewApiKeys().groq !== null',
   'openweather: readNewApiKeys().openweather !== null',
   'dexpaprika: readNewApiKeys().dexpaprika !== null',
   'alphavantage: readNewApiKeys().alphavantage !== null',
   'finnhub: readNewApiKeys().finnhub !== null',
   'serpapi: readNewApiKeys().serpapi !== null',
   'guardian: readGuardianKey() !== null',
   'cesium: readCesiumTokenPresence()'].every((n) => proxy.includes(n))
  && proxy.includes('"guardian", "cesium"'));
check('canonical env names read literally, _KEY aliases as fallback',
  ['env.MTI6_GROQ_API_KEY',
   'env.MTI6_OPENWEATHER_API_KEY', 'env.MTI6_OPENWEATHER_KEY',
   'env.MTI6_DEXPAPRIKA_API_KEY', 'env.MTI6_DEXPAPRIKA_KEY',
   'env.MTI6_ALPHAVANTAGE_API_KEY', 'env.MTI6_ALPHAVANTAGE_KEY', 'env.MTI6_ALPHA_VANTAGE_API_KEY',
   'env.MTI6_FINNHUB_API_KEY', 'env.MTI6_FINNHUB_KEY',
   'env.MTI6_SERPAPI_API_KEY', 'env.MTI6_SERPAPI_KEY',
   'env.MTI6_GUARDIAN_API_KEY', 'env.MTI6_CESIUM_ION_TOKEN',
   'env.MTI6_LIFI_API_KEY', 'env.MTI6_OPENAQ_API_KEY', 'env.MTI6_OPENAQ_KEY']
    .every((n) => proxy.includes(n))
  && proxy.includes('pick(env.MTI6_OPENWEATHER_API_KEY) || pick(env.MTI6_OPENWEATHER_KEY)')
  && proxy.includes('pick(env.MTI6_OPENAQ_API_KEY) || pick(env.MTI6_OPENAQ_KEY)')
  // Alpha: the stored Netlify name wins over older aliases.
  && proxy.includes('pick(env.MTI6_ALPHA_VANTAGE_API_KEY) || pick(env.MTI6_ALPHAVANTAGE_API_KEY) || pick(env.MTI6_ALPHAVANTAGE_KEY)'));
check('cesium status discards value; token value read only for owner+preview leg',
  proxy.includes('return typeof v === "string" && v.trim().length > 0;')
  && !proxy.includes('pick(env.MTI6_CESIUM_ION_TOKEN)')
  && !/MTI6_CESIUM_ION_TOKEN[^\n]*\|\|/.test(proxy)
  && proxy.includes('function readCesiumTokenValue()'));
const mod = readFileSync('netlify/functions/mti6-proxy-newapis.mjs', 'utf8');
check('newapis module: no execution surface, no key logging, no One Call/pro host',
  !/sendTransaction|eth_sendRawTransaction|broadcastTransaction|console\.(log|error|warn)/.test(mod)
  && !/onecall|api-pro\.dexpaprika/.test(mod.replace(/\/\/[^\n]*/g, ''))
  && mod.includes('NOT_CONFIGURED'));

/* --- dispatcher env behaviour (fake values, no upstream) --- */
{
  const saved = {};
  for (const k of ['MTI6_ALPHA_VANTAGE_API_KEY', 'MTI6_ALPHAVANTAGE_API_KEY',
    'MTI6_ALPHAVANTAGE_KEY', 'MTI6_GUARDIAN_API_KEY', 'MTI6_CESIUM_ION_TOKEN']) {
    saved[k] = process.env[k]; delete process.env[k];
  }
  process.env.MTI6_ALPHA_VANTAGE_API_KEY = 'fake-alpha-value';
  process.env.MTI6_CESIUM_ION_TOKEN = 'fake-cesium-token-value';
  try {
    const handler = (await import('../netlify/functions/mti6-proxy.mjs')).default;
    const call = async (action, payload = {}) => {
      const r = await handler(new Request('http://x/api/mti6', {
        method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + __ownerToken },
        body: JSON.stringify({ action, payload }),
      }));
      return { status: r.status, json: await r.json() };
    };
    const st = await call('gateway.status');
    check('dispatcher status: alpha via MTI6_ALPHA_VANTAGE_API_KEY only, guardian absent, cesium present',
      st.json.data.providersConfigured.alphavantage === true
      && st.json.data.providersConfigured.guardian === false
      && st.json.data.providersConfigured.cesium === true
      && st.json.data.actions.includes('guardian.search')
      && st.json.data.actions.includes('cesium.status')
      && st.json.data.providers.includes('guardian')
      && st.json.data.providers.includes('cesium')
      && st.json.data.providerTruth.cesium.connection === 'NOT_CONNECTED');
    check('dispatcher status never echoes fake secret values',
      !JSON.stringify(st.json).includes('fake-alpha-value')
      && !JSON.stringify(st.json).includes('fake-cesium-token-value'));
    const ce = await call('cesium.status');
    check('dispatcher cesium.status presence-only, token never in response',
      ce.status === 200 && ce.json.data.configured === true
      && ce.json.data.connection === 'NOT_CONNECTED'
      && !JSON.stringify(ce.json).includes('fake-cesium-token-value'));
    const ceNoAuth = await call('cesium.token');
    check('dispatcher cesium.token without owner session -> 401, token never in response',
      ceNoAuth.status === 401 && ceNoAuth.json.error.code === 'AUTH_REQUIRED'
      && !JSON.stringify(ceNoAuth.json).includes('fake-cesium-token-value'));
    const guNc = await call('guardian.search', { q: 'world' });
    check('dispatcher guardian.search no key -> NOT_CONFIGURED naming env',
      guNc.status === 503 && guNc.json.error.code === 'NOT_CONFIGURED'
      && guNc.json.error.message.includes('MTI6_GUARDIAN_API_KEY'));
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k]; else process.env[k] = v;
    }
  }
}

/* --- client seams: wired but NOT_CONNECTED until tested --- */
const S = await loadBundled('src/free-api-gateway-seams.ts', 'free-api-gateway-seams');
check('all 8 seams gatewayWired, honest dated states, execution DISABLED',
  S.FREE_API_GATEWAY_SEAMS.length === 8
  && S.FREE_API_GATEWAY_SEAMS.every((s) => s.gatewayWired === true
    && s.execution === 'DISABLED'
    && (s.state !== 'LIVE_VERIFIED'
      || (s.healthState === 'MEASURED_OK' && s.verificationState === 'VERIFIED'
        && ['2026-12-18', '2026-12-26'].includes(s.measuredDate)))
    && (s.state === 'LIVE_VERIFIED' || S.gatewayReadState(s) === 'NO_DATA')));
check('seam gateway methods match dispatched gateway actions',
  S.FREE_API_GATEWAY_SEAMS.every((s) => proxy.includes(`"${s.gatewayMethod}"`)));
check('duplicate-account seam not gateway-wired (suffixed env unread)',
  S.duplicateAccountSeam(S.FREE_API_GATEWAY_SEAMS[0], 'Danieljrich169@gmail.com', 'RICH169').gatewayWired === false);
check('seam validator clean', S.freeApiGatewayProblems().length === 0);

/* --- Eden AI / Ollama catalogs: stored keys, no inference --- */
const edenNoKey = await body(await handleEdenAiModels({}, null, countingFetch));
const ollamaNoKey = await body(await handleOllamaModels({}, null, countingFetch));
check('edenai/ollama no key -> NOT_CONFIGURED naming env, nothing upstream',
  edenNoKey.status === 503 && edenNoKey.json.error.message.includes('MTI6_EDENAI_API_KEY')
  && ollamaNoKey.status === 503 && ollamaNoKey.json.error.message.includes('MTI6_OLLAMA_API_KEY'));
const edenCap = {};
const eden = await body(await handleEdenAiModels({ limit: 3 }, 'test-key',
  jsonFetch({ data: [{ id: 'openai/gpt-x' }, { id: 'deepseek/deepseek-v3' }] }, edenCap)));
check('edenai catalog read, Bearer header, excluded models filtered, key not proven',
  eden.status === 200 && eden.json.data.models.join() === 'openai/gpt-x'
  && eden.json.data.keyProven === false
  && edenCap.init.headers.Authorization === 'Bearer test-key'
  && !JSON.stringify(eden.json).includes('test-key'));
const ollama = await body(await handleOllamaModels({}, 'test-key',
  jsonFetch({ models: [{ name: 'gpt-oss:120b' }, { name: 'deepseek-v3.1:671b' }] }, null)));
check('ollama model list read, excluded models filtered, key proven on rows',
  ollama.status === 200 && ollama.json.data.models.join() === 'gpt-oss:120b'
  && ollama.json.data.keyProven === true
  && ollama.json.data.connection === 'KEY_STORED_NOT_TESTED');
const hfNoKey = await body(await handleHuggingFaceModels({}, null, countingFetch));
check('huggingface no key -> NOT_CONFIGURED naming env, nothing upstream',
  hfNoKey.status === 503 && hfNoKey.json.error.message.includes('MTI6_HUGGINGFACE_API_KEY'));
const hfCap = {};
const hf = await body(await handleHuggingFaceModels({ limit: 3 }, 'test-key',
  jsonFetch({ data: [{ id: 'Qwen/Qwen3-8B' }, { id: 'deepseek-ai/DeepSeek-V3' }] }, hfCap)));
check('huggingface catalog read, Bearer header, excluded models filtered, token not proven, no inference',
  hf.status === 200 && hf.json.data.models.join() === 'Qwen/Qwen3-8B'
  && hf.json.data.keyProven === false
  && hf.json.data.connection === 'KEY_STORED_NOT_TESTED'
  && hfCap.url === 'https://router.huggingface.co/v1/models'
  && hfCap.init.headers.Authorization === 'Bearer test-key'
  && !JSON.stringify(hf.json).includes('test-key'));
const hfBad = await body(await handleHuggingFaceModels({ limit: 99 }, 'k', countingFetch));
check('huggingface bad limit refused before upstream', hfBad.status === 400);
const ollamaBad = await body(await handleOllamaModels({ limit: 99 }, 'k', countingFetch));
check('ollama bad limit refused before upstream', ollamaBad.status === 400);

/* --- Dec 26 next batch: NYT/OCM/NREL/NPS/GNews/FRED, no key yet --- */
const batchNoKey = [
  ['nyt', handleNytTopStories({}, null, countingFetch), 'MTI6_NYT_API_KEY'],
  ['openchargemap', handleOpenChargeMapPoi({}, null, countingFetch), 'MTI6_OPENCHARGEMAP_API_KEY'],
  ['nrel', handleNrelStations({}, null, countingFetch), 'MTI6_NREL_API_KEY'],
  ['nps', handleNpsParks({}, null, countingFetch), 'MTI6_NPS_API_KEY'],
  ['gnews', handleGNewsTopHeadlines({}, null, countingFetch), 'MTI6_GNEWS_API_KEY'],
  ['fred', handleFredSeries({ seriesId: 'GDP' }, null, countingFetch), 'MTI6_FRED_API_KEY'],
];
for (const [name, pending, envName] of batchNoKey) {
  const r = await body(await pending);
  check(`${name} no key -> 503 NOT_CONFIGURED naming ${envName}`,
    r.status === 503 && r.json.error.code === 'NOT_CONFIGURED' && r.json.error.message.includes(envName));
}
const batchBad = [
  ['nyt bad section', handleNytTopStories({ section: 'nope' }, 'k', countingFetch)],
  ['ocm bad country', handleOpenChargeMapPoi({ countryCode: 'usa' }, 'k', countingFetch)],
  ['nrel bad limit', handleNrelStations({ limit: 99 }, 'k', countingFetch)],
  ['nps unknown param', handleNpsParks({ apiKey: 'x' }, 'k', countingFetch)],
  ['gnews bad category', handleGNewsTopHeadlines({ category: 'nope' }, 'k', countingFetch)],
  ['fred bad series', handleFredSeries({ seriesId: 'a b' }, 'k', countingFetch)],
];
for (const [name, pending] of batchBad) {
  const r = await body(await pending);
  check(`${name} refused 400 before upstream`, r.status === 400);
}
const nytCap = {};
const nyt = await body(await handleNytTopStories({ limit: 2 }, 'test-key',
  jsonFetch({ results: [{ title: 'Headline', section: 'home', published_date: '2026-12-26T00:00:00-05:00', url: 'https://www.nytimes.com/x' }] }, nytCap)));
check('nyt normalized, NOT_CONNECTED, key not echoed',
  nyt.status === 200 && nyt.json.data.results[0].title === 'Headline'
  && nyt.json.data.connection === 'NOT_CONNECTED'
  && nytCap.url.startsWith('https://api.nytimes.com/svc/topstories/v2/home.json')
  && !JSON.stringify(nyt.json).includes('test-key'));
const ocm = await body(await handleOpenChargeMapPoi({ limit: 2 }, 'test-key',
  jsonFetch([{ ID: 7, NumberOfPoints: 2, AddressInfo: { Title: 'Garage', Town: 'Bronx', Latitude: 40.85, Longitude: -73.87 } }], null)));
check('openchargemap array normalized, NOT_CONNECTED',
  ocm.status === 200 && ocm.json.data.results[0].title === 'Garage' && ocm.json.data.results[0].points === 2);
const nrel = await body(await handleNrelStations({}, 'test-key',
  jsonFetch({ total_results: 1, fuel_stations: [{ station_name: 'Station', city: 'Bronx', state: 'NY', fuel_type_code: 'ELEC' }] }, null)));
check('nrel normalized with total', nrel.status === 200 && nrel.json.data.total === 1 && nrel.json.data.results[0].name === 'Station');
const nps = await body(await handleNpsParks({}, 'test-key',
  jsonFetch({ total: '1', data: [{ fullName: 'Park', parkCode: 'park', states: 'NY', url: 'https://www.nps.gov/park' }] }, null)));
check('nps normalized, string total parsed', nps.status === 200 && nps.json.data.total === 1 && nps.json.data.results[0].parkCode === 'park');
const gnews429 = await body(await handleGNewsTopHeadlines({}, 'test-key', statusFetch(429)));
check('gnews 429 -> RATE_LIMITED hard stop', gnews429.status === 429 && gnews429.json.error.code === 'RATE_LIMITED');
const gnews = await body(await handleGNewsTopHeadlines({}, 'test-key',
  jsonFetch({ totalArticles: 1, articles: [{ title: 'News', publishedAt: '2026-12-26T00:00:00Z', url: 'https://example.com/a', source: { name: 'Wire' } }] }, null)));
check('gnews normalized', gnews.status === 200 && gnews.json.data.results[0].source === 'Wire');
const fred = await body(await handleFredSeries({ seriesId: 'gdp' }, 'test-key',
  jsonFetch({ seriess: [{ id: 'GDP', title: 'Gross Domestic Product', units: 'Billions', frequency: 'Quarterly', last_updated: '2026-12-01' }] }, null)));
check('fred normalized', fred.status === 200 && fred.json.data.results[0].id === 'GDP');
const fredBadShape = await body(await handleFredSeries({ seriesId: 'GDP' }, 'test-key', jsonFetch({ nope: [] }, null)));
check('fred malformed 200 -> UPSTREAM_ERROR, nothing invented', fredBadShape.status === 502);

/* --- Dec 26 get-next batch: EIA/RIDB/Congress/CourtListener/USDA/Census --- */
const getNextNoKey = [
  ['eia', handleEiaPrices({}, null, countingFetch), 'MTI6_EIA_API_KEY'],
  ['ridb', handleRidbFacilities({}, null, countingFetch), 'MTI6_RIDB_API_KEY'],
  ['congress', handleCongressBills({}, null, countingFetch), 'MTI6_CONGRESS_API_KEY'],
  ['courtlistener', handleCourtListenerSearch({ q: 'contract' }, null, countingFetch), 'MTI6_COURTLISTENER_API_KEY'],
  ['usda', handleUsdaCounts({ commodity: 'CORN' }, null, countingFetch), 'MTI6_USDA_QUICKSTATS_API_KEY'],
  ['census', handleCensusPopulation({ state: '36' }, null, countingFetch), 'MTI6_CENSUS_API_KEY'],
];
for (const [name, pending, envName] of getNextNoKey) {
  const r = await body(await pending);
  check(`${name} no key -> 503 NOT_CONFIGURED naming ${envName}`,
    r.status === 503 && r.json.error.code === 'NOT_CONFIGURED' && r.json.error.message.includes(envName));
}
const eia = await body(await handleEiaPrices({}, 'test-key',
  jsonFetch({ response: { data: [{ period: '2026-12-22', areaName: 'New York', productName: 'Regular Gasoline', value: 3.1, units: '$/gal' }] } }, null)));
check('eia normalized, NOT_CONNECTED', eia.status === 200 && eia.json.data.results[0].value === 3.1 && eia.json.data.connection === 'NOT_CONNECTED');
const ridbCap = {};
const ridb = await body(await handleRidbFacilities({}, 'test-key',
  jsonFetch({ METADATA: { RESULTS: { TOTAL_COUNT: 1 } }, RECDATA: [{ FacilityName: 'Camp', FacilityTypeDescription: 'Campground', FacilityLatitude: 40.8, FacilityLongitude: -73.8 }] }, ridbCap)));
check('ridb normalized, key in header not url', ridb.status === 200 && ridb.json.data.results[0].name === 'Camp' && ridbCap.init.headers.apikey === 'test-key' && !ridbCap.url.includes('test-key'));
const congress = await body(await handleCongressBills({}, 'test-key',
  jsonFetch({ bills: [{ title: 'Bill', congress: 119, type: 'HR', number: '1', url: 'https://api.congress.gov/v3/bill/119/hr/1' }] }, null)));
check('congress normalized', congress.status === 200 && congress.json.data.results[0].congress === 119);
const courtCap = {};
const court = await body(await handleCourtListenerSearch({ q: 'contract' }, 'test-key',
  jsonFetch({ count: 1, results: [{ caseName: 'A v B', court: 'ca2', dateFiled: '2026-01-01' }] }, courtCap)));
check('courtlistener normalized, token header', court.status === 200 && court.json.data.results[0].caseName === 'A v B' && courtCap.init.headers.Authorization === 'Token test-key');
const usda = await body(await handleUsdaCounts({ commodity: 'corn', year: 2024 }, 'test-key', jsonFetch({ count: 42 }, null)));
check('usda normalized', usda.status === 200 && usda.json.data.count === 42 && usda.json.data.results[0].commodity === 'CORN');
const census = await body(await handleCensusPopulation({ state: '36' }, 'test-key',
  jsonFetch([['NAME', 'B01003_001E', 'state'], ['New York', '19500000', '36']], null)));
check('census normalized dated population', census.status === 200 && census.json.data.results[0].population === 19500000);
const censusBad = await body(await handleCensusPopulation({ state: 'NY' }, 'k', countingFetch));
check('census bad state refused 400', censusBad.status === 400);

report();
