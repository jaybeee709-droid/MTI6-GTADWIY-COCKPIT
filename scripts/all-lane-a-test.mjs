/* All-lane-a gateway probe runner: injected fetch only, dated
 * evidence, structural shape matching, ceiling CONNECTION_TESTED,
 * never LIVE, execution DISABLED. No real network: every fetch
 * below is a fake injected by this test. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKTREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0; let failed = 0;
const check = (name, ok) => {
  if (ok) { passed += 1; console.log(`PASS ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
};

const M = await import(
  pathToFileURL(path.join(WORKTREE, 'src/all-lane-a-gateway-probe-runner.ts')).href);
const REG = await import(
  pathToFileURL(path.join(WORKTREE, 'src/next-fn-gateway-probes.ts')).href);

const NOW = () => new Date('2026-12-23T12:00:00Z');
/* Fake injected fetch: records calls, answers from a script map
 * keyed by gateway action. Envelope mirrors mti6-proxy-shared. */
function fakeFetch(script) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const sent = JSON.parse(init.body);
    calls.push({ url, method: init.method, ...sent });
    const answer = script[sent.action];
    if (answer === 'THROW') throw new Error('transport down');
    const { status = 200, body } = answer ?? {
      status: 503,
      body: { ok: false, source: 'gateway', error: { code: 'NOT_CONFIGURED', message: 'x' } },
    };
    return { status, json: async () => body };
  };
  return { calls, deps: { fetchImpl, now: NOW } };
}
const okBody = (source, data) => ({ body: { ok: true, source, timestamp: '2026-12-23T12:00:00Z', data } });

/* --- dated shape-matched ok -> CONNECTION_TESTED, never LIVE --- */
{
  const { calls, deps } = fakeFetch({
    'groq.chat': okBody('groq', { state: 'REPLY', reply: 'OK', model: 'm' }),
  });
  const r = await M.runGatewayProbe('groq', deps);
  check('groq dated matched ok -> CONNECTION_TESTED, live false, DISABLED',
    r.state === 'CONNECTION_TESTED' && r.live === false
    && r.execution === 'DISABLED' && M.canExecuteGatewayProbeRun() === false);
  check('evidence is dated, names action/status/source/shape, no data values',
    r.measuredAt === '2026-12-23' && r.evidence.includes('2026-12-23')
    && r.evidence.includes('groq.chat') && r.evidence.includes('MATCHED')
    && !r.evidence.includes('Reply with OK'));
  check('fetch called once, POST {action,payload} to /api/mti6, safe default payload',
    calls.length === 1 && calls[0].url === '/api/mti6'
    && calls[0].method === 'POST' && calls[0].action === 'groq.chat'
    && Array.isArray(calls[0].payload.messages));
  check('recorded state reported unchanged (recorded-live not re-claimed)',
    r.recordedState === 'RECORDED_LIVE_NOT_REMEASURED' && r.measured === true);
}

/* --- every default-probeable id matches its real handler shape --- */
const GOOD = {
  finnhub: ['finnhub', { state: 'QUOTE', symbol: 'AAPL', price: 1 }],
  openweather: ['openweather', { temp: 1, units: 'metric' }],
  'alpha-vantage': ['alphavantage', { state: 'QUOTE', symbol: 'IBM', price: 1 }],
  coingecko: ['coingecko', { keyed: true, prices: { bitcoin: { usd: 1 } } }],
  coinmarketcap: ['coinmarketcap', { configured: true, plan: {}, usage: {} }],
  'nasa-firms': ['nasa-firms', { detections: 0, satellites: [] }],
  serpapi: ['serpapi', { state: 'RESULTS', results: [{}] }],
  openaq: ['openaq', { state: 'STATIONS', locations: [{}], reportedFound: 1 }],
  coinbase: ['coinbase', { state: 'LIVE', viewOnly: true, execution: 'DISABLED', accountCount: 1, accounts: [{}] }],
};
{
  const ids = M.defaultProbeableIds();
  check('default-probeable ids = registry minus null-action and address-needing',
    ids.join(',') === 'groq,finnhub,openweather,alpha-vantage,coingecko,coinmarketcap,nasa-firms,serpapi,openaq,coinbase');
  for (const [id, [source, data]] of Object.entries(GOOD)) {
    const action = REG.gatewayProbeById(id).probeAction;
    const { deps } = fakeFetch({ [action]: okBody(source, data) });
    const r = await M.runGatewayProbe(id, deps);
    check(`${id} handler-shaped ok -> CONNECTION_TESTED (never LIVE)`,
      r.state === 'CONNECTION_TESTED' && r.live === false && r.shape === 'MATCHED');
  }
  check('coinbase handler data.state LIVE does not become a LIVE claim',
    M.matchGatewayProbeShape('coinbase', GOOD.coinbase[1]) === 'MATCHED');
}

/* --- NO_DATA: provider answered, no usable data, still only tested --- */
{
  const { deps } = fakeFetch({
    'finnhub.quote': okBody('finnhub', { state: 'NO_DATA', symbol: 'AAPL', price: null }),
  });
  const r = await M.runGatewayProbe('finnhub', deps);
  check('NO_DATA answer -> CONNECTION_TESTED with NO_DATA shape + honest evidence',
    r.state === 'CONNECTION_TESTED' && r.shape === 'NO_DATA'
    && r.evidence.includes('no usable data') && r.live === false);
}

/* --- refusals: fetch must NOT be called --- */
{
  const { calls, deps } = fakeFetch({});
  const unknown = await M.runGatewayProbe('nope', deps);
  const uphold = await M.runGatewayProbe('uphold', deps);
  const tailscale = await M.runGatewayProbe('tailscale', deps);
  const lifiNoAddr = await M.runGatewayProbe('lifi', deps);
  const dexNoAddr = await M.runGatewayProbe('dexpaprika', deps);
  const banned = await M.runGatewayProbe('lifi', deps,
    { fromAddress: 'x', recipient: 'y' });
  const secret = await M.runGatewayProbe('groq', deps,
    { messages: [], nested: { privateKey: 'z' } });
  check('unknown/null-action/no-address/banned/secret all refused pre-fetch',
    [unknown, uphold, tailscale, lifiNoAddr, dexNoAddr, banned, secret]
      .every((r) => r.state === 'NOT_CONNECTED' && r.measured === false
        && r.measuredAt === null && r.shape === 'NOT_MEASURED' && r.live === false)
    && calls.length === 0);
}

/* --- caller-supplied quote payloads probe, observation only --- */
{
  const { calls, deps } = fakeFetch({
    'lifi.quote': okBody('lifi', { state: 'QUOTE', toAmount: '123' }),
    'dexpaprika.token': okBody('dexpaprika', { state: 'QUOTE', priceUsd: 1 }),
  });
  const lifi = await M.runGatewayProbe('lifi', deps, { fromAddress: 'public' });
  const dex = await M.runGatewayProbe('dexpaprika', deps,
    { network: 'base', tokenAddress: 'public' });
  check('lifi/dexpaprika with caller payload -> CONNECTION_TESTED, QUOTE_ONLY access',
    lifi.state === 'CONNECTION_TESTED' && lifi.access === 'QUOTE_ONLY'
    && dex.state === 'CONNECTION_TESTED' && calls.length === 2);
  const evil = fakeFetch({
    'lifi.quote': okBody('lifi', { state: 'QUOTE', toAmount: '1', transactionRequest: {} }),
  });
  const r = await M.runGatewayProbe('lifi', evil.deps, { fromAddress: 'public' });
  check('executable material in ok body never matches/promotes',
    r.state === 'NOT_CONNECTED' && r.shape === 'MISMATCH');
}

/* --- errors, fallback source, shape mismatch, transport failure --- */
{
  const nc = fakeFetch({}); // default script answer: 503 NOT_CONFIGURED
  const r1 = await M.runGatewayProbe('serpapi', nc.deps);
  check('503 NOT_CONFIGURED -> NOT_CONFIGURED, measured + dated',
    r1.state === 'NOT_CONFIGURED' && r1.measured === true
    && r1.measuredAt === '2026-12-23' && r1.httpStatus === 503);

  const fb = fakeFetch({
    'crypto.simplePrice': okBody('coinpaprika', { keyed: true, prices: { bitcoin: { usd: 1 } } }),
  });
  const r2 = await M.runGatewayProbe('coingecko', fb.deps);
  check('fallback source answering never promotes this provider',
    r2.state === 'NOT_CONNECTED' && r2.sourceSeen === 'coinpaprika');

  const bad = fakeFetch({
    'finnhub.quote': okBody('finnhub', { state: 'QUOTE', symbol: 'AAPL', price: 0 }),
  });
  const r3 = await M.runGatewayProbe('finnhub', bad.deps);
  check('zero price shape mismatch stays NOT_CONNECTED (UNKNOWN, never $0)',
    r3.state === 'NOT_CONNECTED' && r3.shape === 'MISMATCH');

  const down = fakeFetch({ 'groq.chat': 'THROW' });
  const r4 = await M.runGatewayProbe('groq', down.deps);
  check('transport throw -> NOT_CONNECTED, dated, no status invented',
    r4.state === 'NOT_CONNECTED' && r4.httpStatus === null
    && r4.measuredAt === '2026-12-23');

  const disagree = fakeFetch({
    'groq.chat': { status: 502, body: { ok: true, source: 'groq', data: { state: 'REPLY', reply: 'OK', model: 'm' } } },
  });
  const r5 = await M.runGatewayProbe('groq', disagree.deps);
  check('ok envelope with error HTTP status does not promote',
    r5.state === 'NOT_CONNECTED');
}

/* --- batch: sequential, deduped, summary honest, zero LIVE claims --- */
{
  const { calls, deps } = fakeFetch({
    'groq.chat': okBody('groq', { state: 'REPLY', reply: 'OK', model: 'm' }),
    'finnhub.quote': okBody('finnhub', { state: 'QUOTE', symbol: 'AAPL', price: 1 }),
  });
  const s = await M.runGatewayProbeBatch(['groq', 'finnhub', 'groq', 'uphold', 'serpapi'], deps);
  check('batch dedupes, counts derived, liveClaims 0, execution DISABLED',
    s.total === 4 && s.connectionTested === 2 && s.notConfigured === 1
    && s.notConnected === 1 && s.notMeasured === 1
    && s.liveClaims === 0 && s.execution === 'DISABLED'
    && calls.map((c) => c.action).join(',') === 'groq.chat,finnhub.quote,serpapi.search');
}

/* --- batch 429 hard stop: later ids NOT_RUN, never fetched --- */
{
  const { calls, deps } = fakeFetch({
    'groq.chat': { status: 429, body: { ok: false, source: 'groq',
      error: { code: 'RATE_LIMITED', message: 'slow down' } } },
    'finnhub.quote': okBody('finnhub', { state: 'QUOTE', symbol: 'AAPL', price: 1 }),
  });
  const s = await M.runGatewayProbeBatch(['groq', 'finnhub'], deps);
  check('batch 429 hard stops: finnhub never fetched, notRun counted',
    s.hardStopped === true && s.hardStopId === 'groq'
    && s.rateLimitedHardStop === 1 && s.total === 1
    && s.requestedTotal === 2 && s.notRun === 1
    && s.results[0].state === 'RATE_LIMITED_HARD_STOP'
    && s.results[0].hardStop === true
    && calls.map((c) => c.action).join(',') === 'groq.chat');
}

/* --- cross-registry plan lookup + registry untouched --- */
check('live-test plan lookup resolves alpha alias; coinbase/uphold have none',
  M.gatewayLiveTestPlanFor('alpha-vantage')?.gatewayAction === 'alphavantage.quote'
  && M.gatewayLiveTestPlanFor('groq')?.id === 'groq'
  && M.gatewayLiveTestPlanFor('coinbase') === null
  && M.gatewayLiveTestPlanFor('uphold') === null);
check('registry unmutated by probing (validator clean, states intact)',
  REG.gatewayProbeRegistryProblems().length === 0
  && REG.GATEWAY_PROBE_COUNTS.total === 14
  && REG.gatewayProbeById('groq').recordedState === 'RECORDED_LIVE_NOT_REMEASURED');

/* --- source hygiene --- */
const src = readFileSync(
  path.join(WORKTREE, 'src/all-lane-a-gateway-probe-runner.ts'), 'utf8');
check('source uses injected fetch only: no global fetch/env/URL/secret value',
  !/(?<![A-Za-z])fetch\s*\(|XMLHttpRequest|WebSocket|process\.env|import\.meta\.env/.test(src)
  && !/https?:\/\//.test(src) && !/sk-[A-Za-z0-9]{8,}/.test(src));
check('source never calls the LIVE-capable classifier',
  !/classifyGatewayProbe\(/.test(src) && /classifyGatewayProbeResult\(/.test(src));

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
