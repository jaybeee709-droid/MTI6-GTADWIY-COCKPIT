/* API Tier 6 + free-API queue gateway (2026-12-13) contract test.
 * Pure fixtures shaped from the 2026-12-13 live probes — no network.
 * Pins: exact cost classes, UNKNOWN never zero, identity dropping
 * (Stack Exchange owner / DEV author), Eurostat unreported-month
 * absence, documented exclusions, Tier 6 mounted in ApiTierPanel
 * (30 governed keyless providers across tiers 1-5), and the
 * LI.FI/Relay/OpenAQ/NASA FIRMS gateway legs: NOT_CONFIGURED with
 * no key (nothing called upstream), quote-only walls (executable
 * material dropped, recipient refused), NASA MAP_KEY never echoed,
 * gateway.status presence-only wiring for CMC + the four new legs. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';
import {
  handleLifiQuote, handleRelayQuote, handleOpenAqLocations, handleNasaFirmsArea, summarizeFirmsCsv,
} from '../netlify/functions/mti6-proxy-freequeue.mjs';

const T = await loadBundled('src/live-data-tier6.ts', 'live-data-tier6');
const { check, report } = makeChecks('API Tier 6 + free queue');

/* --- registry / cost-class honesty --- */
check('6 Tier 6 providers registered', T.TIER6_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER6_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-13 with 200 + CORS evidence',
  T.TIER6_PROVIDERS.every((p) => p.probedAt === '2026-12-13' && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER6_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER6_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER6_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
const src = readFileSync('src/live-data-tier6.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('exclusions documented (REST Countries deprecated, Semantic Scholar 429, arXiv/SEC no CORS, FRED/OpenAQ key-required)',
  src.includes('REST Countries') && src.includes('Semantic Scholar') && src.includes('arXiv')
  && src.includes('SEC EDGAR') && src.includes('FRED') && src.includes('OpenAQ'));
check('barrel re-exports Tier 6 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier6'"));

/* --- panel mount --- */
const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 6 fetcher',
  ['fetchPubMedSearch', 'fetchFdaEnforcement', 'fetchStackExchangeSearch',
   'fetchDevArticles', 'fetchHdxDatasets', 'fetchEurostatUnemployment']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1+2+3+4+5+6 providers (36 total)',
  panel.includes('TIER1_PROVIDERS.length + TIER2_PROVIDERS.length + TIER3_PROVIDERS.length + TIER4_PROVIDERS.length + TIER5_PROVIDERS.length + TIER6_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- PubMed --- */
const pm = T.parsePubMedSearch('bitcoin', { esearchresult: { count: '474', idlist: ['43056360', '43043140'] } });
check('pubmed parses string count + ids', pm.reportedTotal === 474 && pm.ids[0] === '43056360');
check('pubmed answered-empty is a value', (() => {
  const e = T.parsePubMedSearch('zzzz', { esearchresult: { count: '0', idlist: [] } });
  return e !== null && e.reportedTotal === 0 && e.ids.length === 0;
})());
check('pubmed missing count null, never 0', T.parsePubMedSearch('x', { esearchresult: { idlist: [] } }).reportedTotal === null);
check('pubmed malformed -> null', T.parsePubMedSearch('x', null) === null && T.parsePubMedSearch('x', {}) === null);

/* --- openFDA --- */
const fda = T.parseFdaEnforcement({
  meta: { last_updated: '2026-12-02', results: { total: 18205 } },
  results: [{ status: 'Ongoing', classification: 'Class II', report_date: '20261201', recalling_firm: 'Example Labs' }],
});
check('openfda parses total + row, missing product null',
  fda.reportedTotal === 18205 && fda.rows[0].classification === 'Class II' && fda.rows[0].productDescription === null);
check('openfda malformed -> null', T.parseFdaEnforcement({}) === null && T.parseFdaEnforcement(null) === null);

/* --- Stack Exchange: owner dropped --- */
const se = T.parseStackExchangeSearch('bitcoin', {
  quota_remaining: 299, items: [
    { title: 'Q1', tags: ['bitcoin'], answer_count: 2, is_answered: true,
      owner: { display_name: 'some_asker', user_id: 42 } },
    { title: 'Q2' },
  ],
});
check('stackexchange parses quota + rows', se.quotaRemaining === 299 && se.rows[0].answerCount === 2);
check('stackexchange owner identity not carried', !JSON.stringify(se).includes('some_asker'));
check('stackexchange missing fields null, never 0',
  se.rows[1].answerCount === null && se.rows[1].isAnswered === null && se.rows[1].tags.length === 0);

/* --- DEV: author dropped --- */
const dev = T.parseDevArticles('bitcoin', [
  { title: 'Post', published_at: '2026-12-12T00:00:00Z', public_reactions_count: 7, reading_time_minutes: 4,
    user: { username: 'some_author' } },
]);
check('dev parses row', dev.rows[0].title === 'Post' && dev.rows[0].reactions === 7);
check('dev author identity not carried', !JSON.stringify(dev).includes('some_author'));
check('dev answered-empty is a value, malformed -> null',
  T.parseDevArticles('x', []).rows.length === 0 && T.parseDevArticles('x', {}) === null);

/* --- HDX --- */
const hdx = T.parseHdxDatasets('population', { success: true, result: { count: 11076, results: [
  { title: 'Population dataset', organization: { title: 'Example Org' }, metadata_modified: '2026-12-01' },
] } });
check('hdx parses count + org', hdx.reportedTotal === 11076 && hdx.rows[0].organization === 'Example Org');
check('hdx success=false / malformed -> null',
  T.parseHdxDatasets('x', { success: false, result: { results: [] } }) === null && T.parseHdxDatasets('x', null) === null);

/* --- Eurostat: unreported month absent, never zero --- */
const eu = T.parseEurostatUnemployment('DE', {
  updated: '2026-12-02T11:00:00+0100',
  value: { 0: 4.0, 2: 4.1 },
  dimension: {
    time: { category: { index: { '2026-09': 0, '2026-10': 1, '2026-11': 2 } } },
    geo: { category: { label: { DE: 'Germany' } } },
  },
});
check('eurostat carries only reported months', eu.months.length === 2 && eu.months[1].month === '2026-11' && eu.months[1].ratePct === 4.1);
check('eurostat geo label + updated carried', eu.geoLabel === 'Germany' && eu.updated !== null);
check('eurostat empty value set -> null (EA20 probe shape)',
  T.parseEurostatUnemployment('EA20', { value: {}, dimension: { time: { category: { index: { '2026-11': 0 } } }, geo: { category: { label: {} } } } }) === null);

/* --- gateway: NOT_CONFIGURED, nothing called upstream --- */
const ADDR = '0x0000000000000000000000000000000000000001';
const ZERO = '0x0000000000000000000000000000000000000000';
let upstreamCalls = 0;
const countingFetch = async () => { upstreamCalls += 1; throw new Error('must not be called'); };
const body = async (res) => ({ status: res.status, json: await res.json() });

const lifiNoKey = await body(await handleLifiQuote(
  { fromChain: 1, toChain: 8453, fromToken: ZERO, toToken: ZERO, fromAmount: '1000', fromAddress: ADDR }, null, countingFetch));
check('lifi no key -> 503 NOT_CONFIGURED naming env, no upstream call',
  lifiNoKey.status === 503 && lifiNoKey.json.error.code === 'NOT_CONFIGURED'
  && lifiNoKey.json.error.message.includes('MTI6_LIFI_API_KEY') && upstreamCalls === 0);
const relayNoKey = await body(await handleRelayQuote(
  { user: ADDR, originChainId: 1, destinationChainId: 8453, originCurrency: ZERO, destinationCurrency: ZERO, amount: '1000' }, null, countingFetch));
check('relay no key -> 503 NOT_CONFIGURED naming env, no upstream call',
  relayNoKey.status === 503 && relayNoKey.json.error.code === 'NOT_CONFIGURED'
  && relayNoKey.json.error.message.includes('MTI6_RELAY_API_KEY') && upstreamCalls === 0);
const aqNoKey = await body(await handleOpenAqLocations({ lat: 40.7128, lon: -74.006 }, null, countingFetch));
check('openaq no key -> 503 NOT_CONFIGURED naming env, no upstream call',
  aqNoKey.status === 503 && aqNoKey.json.error.code === 'NOT_CONFIGURED'
  && aqNoKey.json.error.message.includes('MTI6_OPENAQ_API_KEY') && upstreamCalls === 0);
const firmsNoKey = await body(await handleNasaFirmsArea(
  { west: -75, south: 40, east: -73, north: 41 }, null, countingFetch));
check('nasa firms no key -> 503 NOT_CONFIGURED naming env, no upstream call',
  firmsNoKey.status === 503 && firmsNoKey.json.error.code === 'NOT_CONFIGURED'
  && firmsNoKey.json.error.message.includes('MTI6_NASA_FIRMS_MAP_KEY') && upstreamCalls === 0);

/* --- gateway: quote-only walls --- */
const lifiRecipient = await body(await handleLifiQuote(
  { fromChain: 1, toChain: 8453, fromToken: ZERO, toToken: ZERO, fromAmount: '1000', fromAddress: ADDR, toAddress: ADDR }, 'test-key', countingFetch));
check('lifi recipient refused QUOTE_ONLY before upstream',
  lifiRecipient.status === 400 && lifiRecipient.json.error.code === 'QUOTE_ONLY' && upstreamCalls === 0);
const relayRecipient = await body(await handleRelayQuote(
  { user: ADDR, originChainId: 1, destinationChainId: 8453, originCurrency: ZERO, destinationCurrency: ZERO, amount: '1000', recipient: ADDR }, 'test-key', countingFetch));
check('relay recipient refused QUOTE_ONLY before upstream',
  relayRecipient.status === 400 && relayRecipient.json.error.code === 'QUOTE_ONLY' && upstreamCalls === 0);

const jsonFetch = (payload, capture) => async (url, init) => {
  if (capture) { capture.url = String(url); capture.init = init; }
  return { ok: true, status: 200, headers: { get: () => null }, json: async () => payload, text: async () => '' };
};
const lifiCap = {};
const lifiQuote = await body(await handleLifiQuote(
  { fromChain: 1, toChain: 8453, fromToken: ZERO, toToken: ZERO, fromAmount: '1000', fromAddress: ADDR },
  'test-key',
  jsonFetch({ tool: 'example', estimate: { fromAmount: '1000', toAmount: '990', toAmountMin: '980', executionDuration: 60 },
    action: { fromChainId: 1, toChainId: 8453 },
    transactionRequest: { to: ADDR, data: '0xdeadbeef', value: '1000' } }, lifiCap)));
check('lifi quote normalized, transactionRequest dropped, key in header only',
  lifiQuote.status === 200 && lifiQuote.json.data.state === 'QUOTE' && lifiQuote.json.data.toAmount === '990'
  && !JSON.stringify(lifiQuote.json).includes('deadbeef') && !('transactionRequest' in lifiQuote.json.data)
  && lifiCap.init.headers['x-lifi-api-key'] === 'test-key' && !lifiCap.url.includes('test-key'));

const relayCap = {};
const relayQuote = await body(await handleRelayQuote(
  { user: ADDR, originChainId: 1, destinationChainId: 8453, originCurrency: ZERO, destinationCurrency: ZERO, amount: '1000' },
  'test-key',
  jsonFetch({ steps: [{ id: 'deposit', items: [{ data: { to: ADDR, data: '0xdeadbeef' } }] }],
    details: { currencyIn: { amount: '1000', amountUsd: '3.00' }, currencyOut: { amount: '990', amountUsd: '2.97', minimumAmount: '980' }, rate: '0.99', timeEstimate: 30 },
    fees: { gas: { amount: '10' }, relayer: { amount: '5' } } }, relayCap)));
check('relay quote normalized via POST /quote/v3, steps dropped, key in header only',
  relayQuote.status === 200 && relayQuote.json.data.amountOut === '990'
  && !JSON.stringify(relayQuote.json).includes('deadbeef') && !('steps' in relayQuote.json.data)
  && relayCap.url === 'https://api.relay.link/quote/v3' && relayCap.init.method === 'POST'
  && relayCap.init.headers['x-api-key'] === 'test-key');

/* --- gateway: OpenAQ + FIRMS normalization / key hygiene --- */
const aqCap = {};
const aq = await body(await handleOpenAqLocations({ lat: 40.7128, lon: -74.006 }, 'test-key',
  jsonFetch({ meta: { found: 1 }, results: [{ id: 7, name: 'Station', locality: 'New York',
    country: { code: 'US' }, isMonitor: true, sensors: [{}, {}], datetimeLast: { utc: '2026-12-13T00:00:00Z' } }] }, aqCap)));
check('openaq locations normalized, key in X-API-Key header only',
  aq.status === 200 && aq.json.data.locations[0].sensorCount === 2
  && aqCap.init.headers['X-API-Key'] === 'test-key' && !aqCap.url.includes('test-key'));

const firmsCsv = 'latitude,longitude,acq_date,acq_time,satellite,confidence\n40.1,-74.1,2026-12-12,0130,N,nominal\n40.2,-74.2,2026-12-13,0215,N,high\n';
const summary = summarizeFirmsCsv(firmsCsv);
check('firms csv summary counts detections + latest stamp',
  summary.detections === 2 && summary.latestAcquisition === '2026-12-13 0215' && summary.satellites[0] === 'N');
check('firms non-csv error body -> null, header-only -> zero detections value',
  summarizeFirmsCsv('Invalid MAP_KEY.') === null
  && summarizeFirmsCsv('latitude,longitude,acq_date,acq_time,satellite\n').detections === 0);
const firmsCap = {};
const firms = await body(await handleNasaFirmsArea({ west: -75, south: 40, east: -73, north: 41 }, 'test-map-key',
  async (url, init) => { firmsCap.url = String(url); firmsCap.init = init;
    return { ok: true, status: 200, headers: { get: () => null }, text: async () => firmsCsv, json: async () => null }; }));
check('firms area normalized, MAP_KEY in upstream path only, never in response',
  firms.status === 200 && firms.json.data.detections === 2
  && firmsCap.url.includes('/api/area/csv/test-map-key/VIIRS_SNPP_NRT/')
  && !JSON.stringify(firms.json).includes('test-map-key'));
const firmsBad = await body(await handleNasaFirmsArea({ west: -75, south: 40, east: -73, north: 41 }, 'test-map-key',
  async () => { throw new Error('network down at https://firms.example/test-map-key'); }));
check('firms upstream failure message static, key never echoed',
  firmsBad.status === 502 && !JSON.stringify(firmsBad.json).includes('test-map-key'));

/* --- gateway.status wiring (static: presence-only booleans) --- */
const proxy = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
check('gateway.status reports CMC + lifi/relay/openaq/nasaFirms configured booleans',
  proxy.includes('coinmarketcap: readCmcKey() !== null')
  && proxy.includes('lifi: readFreeQueueKeys().lifi !== null')
  && proxy.includes('relay: readFreeQueueKeys().relay !== null')
  && proxy.includes('openaq: readFreeQueueKeys().openaq !== null')
  && proxy.includes('nasaFirms: readFreeQueueKeys().nasaFirms !== null'));
check('gateway actions allowlisted + dispatched',
  ['"lifi.quote"', '"relay.quote"', '"openaq.locations"', '"nasa.firmsArea"'].every((a) => proxy.includes(a))
  && proxy.includes('handleLifiQuote(payload, readFreeQueueKeys().lifi)')
  && proxy.includes('handleRelayQuote(payload, readFreeQueueKeys().relay)')
  && proxy.includes('handleOpenAqLocations(payload, readFreeQueueKeys().openaq)')
  && proxy.includes('handleNasaFirmsArea(payload, readFreeQueueKeys().nasaFirms)'));
check('exact env names read literally, no dynamic env lookup',
  ['env.MTI6_LIFI_API_KEY', 'env.MTI6_RELAY_API_KEY', 'env.MTI6_OPENAQ_API_KEY', 'env.MTI6_NASA_FIRMS_MAP_KEY', 'env.MTI6_CMC_API_KEY']
    .every((n) => proxy.includes(n)));
const fq = readFileSync('netlify/functions/mti6-proxy-freequeue.mjs', 'utf8');
check('freequeue module: no execution surface, no key logging',
  !/sendTransaction|eth_sendRawTransaction|broadcastTransaction|console\.(log|error|warn)/.test(fq)
  && fq.includes('QUOTE_ONLY') && fq.includes('NOT_CONFIGURED'));

report();
