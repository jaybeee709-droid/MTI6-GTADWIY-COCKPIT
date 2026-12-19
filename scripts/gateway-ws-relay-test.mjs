/* Gateway WS relay consumer (finnhub.wsSnapshot) contract test.
 * Pure fixtures — no network, no real relay/Finnhub/Railway.
 * Pins: NOT_CONFIGURED (no call) until MTI6_WS_RELAY_URL/TOKEN are
 * placed, https-only base URL, Bearer token server-side only and
 * never echoed, strict payload validation, row/envelope truth
 * recomputed (stale rows can never read LIVE), quiet socket =
 * NO_DATA, unreachable = NOT_CONNECTED, token mismatch =
 * AUTH_REJECTED, malformed relay body = UPSTREAM_ERROR. */
import assert from 'node:assert/strict';
import {
  handleFinnhubWsSnapshot, parseRelayBase, normalizeRelayRow,
  relayEnvelopeTruth, WS_RELAY_ACTION,
} from '../netlify/functions/mti6-proxy-wsrelay.mjs';

let passed = 0;
const check = (name, cond) => { assert.ok(cond, name); passed += 1; console.log(`ok - ${name}`); };
const body = async (res) => ({ status: res.status, json: await res.json() });
const NOW = 1_800_000_000_000;
const CFG = { url: 'https://relay.example.test', token: 'test-relay-token' };
let calls = 0;
const countingFetch = async () => { calls += 1; throw new Error('must not be called'); };
const jsonFetch = (payload, capture, status = 200) => async (url, init) => {
  if (capture) { capture.url = String(url); capture.init = init; }
  return { ok: status >= 200 && status < 300, status,
    headers: { get: () => null }, json: async () => payload };
};
const relayEnvelope = (rows, connection = {}) => ({
  ok: true, provider: 'finnhub-ws', action: WS_RELAY_ACTION,
  truth: 'LIVE', asOf: new Date(NOW).toISOString(),
  connection: { truth: 'LIVE', socketOpen: true, lastMessageAgeMs: 100,
    circuit: { open: false, retryAfterMs: 0, failuresInWindow: 0 },
    lastError: 'must-not-be-echoed', ...connection },
  data: rows, execution: 'DISABLED',
});

/* --- NOT_CONFIGURED until deploy tap + env placement --- */
for (const [name, cfg] of [['no config', null], ['no url', { token: 't' }],
    ['no token', { url: CFG.url }], ['blank', { url: ' ', token: ' ' }]]) {
  const r = await body(await handleFinnhubWsSnapshot({}, cfg, countingFetch, NOW));
  check(`${name} -> 503 NOT_CONFIGURED naming env vars`,
    r.status === 503 && r.json.error.code === 'NOT_CONFIGURED'
    && r.json.error.truth === 'NOT_CONFIGURED'
    && r.json.error.message.includes('MTI6_WS_RELAY_URL')
    && r.json.error.message.includes('MTI6_WS_RELAY_TOKEN'));
}
check('no upstream call while NOT_CONFIGURED', calls === 0);

/* --- base URL hygiene --- */
check('https base accepted, trailing slash trimmed',
  parseRelayBase('https://relay.example.test/').url.toString() === 'https://relay.example.test/');
check('http non-localhost refused', Boolean(parseRelayBase('http://relay.example.test').error));
check('http localhost allowed (dev/test)', !parseRelayBase('http://127.0.0.1:10000').error);
check('embedded credentials refused', Boolean(parseRelayBase('https://u:p@relay.example.test').error));
check('query/fragment refused', Boolean(parseRelayBase('https://relay.example.test/?x=1').error));
check('garbage refused', Boolean(parseRelayBase('not a url').error));

/* --- payload validation before any call --- */
for (const [name, payload] of [['unknown param', { order: {} }],
    ['empty symbols', { symbols: [] }], ['bad symbol', { symbols: ['a b'] }],
    ['too many', { symbols: Array(51).fill('AAPL') }], ['non-object', []]]) {
  const r = await body(await handleFinnhubWsSnapshot(payload, CFG, countingFetch, NOW));
  check(`${name} -> 400 INVALID_REQUEST`, r.status === 400 && r.json.error.code === 'INVALID_REQUEST');
}
check('still no upstream call after validation refusals', calls === 0);

/* --- happy path: fresh row = LIVE, token header-only --- */
const cap = {};
const fresh = await body(await handleFinnhubWsSnapshot(
  { symbols: ['aapl', 'AAPL', 'BINANCE:BTCUSDT'] }, CFG,
  jsonFetch(relayEnvelope([
    { symbol: 'AAPL', price: 200.5, volume: 10, tradeTs: NOW - 1000, receivedAt: NOW - 900, truth: 'LIVE' },
    { symbol: 'BINANCE:BTCUSDT', price: null, volume: null, tradeTs: null, receivedAt: null, truth: 'NO_DATA' },
  ]), cap), NOW));
check('fresh row -> 200 LIVE, execution DISABLED',
  fresh.status === 200 && fresh.json.data.truth === 'LIVE'
  && fresh.json.data.execution === 'DISABLED' && fresh.json.data.quoteOnly === true);
check('quiet symbol stays NO_DATA with null price',
  fresh.json.data.rows[1].truth === 'NO_DATA' && fresh.json.data.rows[1].price === null);
check('request hits /snapshot with deduped symbols',
  new URL(cap.url).pathname === '/snapshot'
  && new URL(cap.url).searchParams.get('symbols') === 'AAPL,BINANCE:BTCUSDT');
check('token in Authorization header only, never in URL/response',
  cap.init.headers.Authorization === 'Bearer test-relay-token'
  && !cap.url.includes('test-relay-token')
  && !JSON.stringify(fresh.json).includes('test-relay-token'));
check('relay lastError not echoed', !JSON.stringify(fresh.json).includes('must-not-be-echoed'));

/* --- truth recomputation: relay labels never trusted upward --- */
const stale = await body(await handleFinnhubWsSnapshot({}, CFG,
  jsonFetch(relayEnvelope([
    { symbol: 'AAPL', price: 200, volume: 1, tradeTs: NOW - 3_600_000, truth: 'LIVE' },
  ])), NOW));
check('hour-old row labelled LIVE by relay -> STALE envelope (overclaim fixed)',
  stale.json.data.truth === 'STALE' && stale.json.data.rows[0].truth === 'STALE'
  && stale.json.data.rows[0].ageMs === 3_600_000);
const quiet = await body(await handleFinnhubWsSnapshot({}, CFG,
  jsonFetch(relayEnvelope([
    { symbol: 'AAPL', price: null, tradeTs: null, truth: 'NO_DATA' },
  ])), NOW));
check('live socket + no trades -> NO_DATA, never LIVE', quiet.json.data.truth === 'NO_DATA');
const closed = await body(await handleFinnhubWsSnapshot({}, CFG,
  jsonFetch(relayEnvelope([
    { symbol: 'AAPL', price: 200, tradeTs: NOW - 1000, truth: 'LIVE' },
  ], { truth: 'DISCONNECTED', socketOpen: false })), NOW));
check('fresh row but socket closed -> DELAYED, not LIVE',
  closed.json.data.rows[0].truth === 'DELAYED' && closed.json.data.truth === 'DELAYED');
check('future trade -> ERROR row',
  normalizeRelayRow({ symbol: 'AAPL', price: 1, tradeTs: NOW + 60_000 }, NOW, true).truth === 'ERROR');
check('zero/negative price -> NO_DATA null, never $0',
  normalizeRelayRow({ symbol: 'AAPL', price: 0, tradeTs: NOW }, NOW, true).price === null);
check('envelope truth: NOT_CONNECTED connection preserved with no rows',
  relayEnvelopeTruth([], 'NOT_CONNECTED') === 'NOT_CONNECTED');

/* --- failure mapping --- */
const down = await body(await handleFinnhubWsSnapshot({}, CFG,
  async () => { throw new Error('connect ECONNREFUSED secret-detail'); }, NOW));
check('unreachable -> 502 NOT_CONNECTED, no detail echoed',
  down.status === 502 && down.json.error.code === 'NOT_CONNECTED'
  && down.json.error.truth === 'NOT_CONNECTED'
  && !JSON.stringify(down.json).includes('secret-detail'));
const auth = await body(await handleFinnhubWsSnapshot({}, CFG,
  jsonFetch({ ok: false }, null, 401), NOW));
check('relay 401 -> AUTH_REJECTED / NOT_CONNECTED',
  auth.status === 401 && auth.json.error.code === 'AUTH_REJECTED'
  && auth.json.error.truth === 'NOT_CONNECTED');
const unconf = await body(await handleFinnhubWsSnapshot({}, CFG,
  jsonFetch({ ok: false, truth: 'NOT_CONFIGURED' }, null, 503), NOW));
check('relay 503 -> NOT_CONFIGURED passed through',
  unconf.status === 503 && unconf.json.error.code === 'NOT_CONFIGURED');
for (const [name, payload] of [['wrong provider', { provider: 'x', action: WS_RELAY_ACTION, data: [] }],
    ['wrong action', { provider: 'finnhub-ws', action: 'x', data: [] }],
    ['data not array', { provider: 'finnhub-ws', action: WS_RELAY_ACTION, data: {} }]]) {
  const r = await body(await handleFinnhubWsSnapshot({}, CFG, jsonFetch(payload), NOW));
  check(`${name} -> 502 UPSTREAM_ERROR`, r.status === 502 && r.json.error.code === 'UPSTREAM_ERROR');
}


/* --- lane08 hardening (base 7a669b3) --- */
const contra = await body(await handleFinnhubWsSnapshot({}, CFG,
  jsonFetch(relayEnvelope([
    { symbol: 'AAPL', price: 200, tradeTs: NOW - 1000, truth: 'LIVE' },
  ], { truth: 'DISCONNECTED', socketOpen: true })), NOW));
check('socketOpen contradicting DISCONNECTED not believed into LIVE',
  contra.json.data.rows[0].truth === 'DELAYED' && contra.json.data.connection.socketOpen === false);
const dupes = await body(await handleFinnhubWsSnapshot({ symbols: ['AAPL'] }, CFG,
  jsonFetch(relayEnvelope([
    { symbol: 'AAPL', price: 200, tradeTs: NOW - 1000, truth: 'LIVE' },
    { symbol: 'AAPL', price: 201, tradeTs: NOW - 500, truth: 'LIVE' },
    { symbol: 'MSFT', price: 300, tradeTs: NOW - 500, truth: 'LIVE' },
  ])), NOW));
check('rows deduped and filtered to requested symbols',
  dupes.json.data.rows.length === 1 && dupes.json.data.rows[0].price === 200);
check('price with no tradeTs -> NO_DATA, price withheld',
  normalizeRelayRow({ symbol: 'AAPL', price: 200, tradeTs: null }, NOW, true).price === null);
check('future row price withheld (ERROR)',
  normalizeRelayRow({ symbol: 'AAPL', price: 200, tradeTs: NOW + 60_000 }, NOW, true).price === null);
const cap2 = {};
await body(await handleFinnhubWsSnapshot({ symbols: ['AAPL'] }, CFG,
  jsonFetch(relayEnvelope([]), cap2), NOW));
check('redirects refused (token never chases a redirect)', cap2.init.redirect === 'error');
const oversize = await body(await handleFinnhubWsSnapshot({}, CFG, async () => ({
  ok: true, status: 200,
  headers: { get: (h) => (h === 'content-length' ? '999999' : null) },
  json: async () => relayEnvelope([]),
}), NOW));
check('declared-oversize relay body -> 502 UPSTREAM_ERROR',
  oversize.status === 502 && oversize.json.error.code === 'UPSTREAM_ERROR');
const longSym = await body(await handleFinnhubWsSnapshot(
  { symbols: ['BINANCE:BTCUSDT'] }, CFG, jsonFetch(relayEnvelope([
    { symbol: 'BINANCE:BTCUSDT', price: 1, tradeTs: NOW - 1000, truth: 'LIVE' },
  ])), NOW));
check('relay-charset symbols pass gateway validation', longSym.status === 200);

console.log(`\nGateway WS relay consumer: ${passed}/${passed} checks passed`);
