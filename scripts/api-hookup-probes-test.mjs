/* API hookup probes: plan + measured-shape classifier.
 * No network, no secrets, 429 hard stop, execution DISABLED. */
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
  pathToFileURL(path.join(WORKTREE, 'src/api-hookup-probes.ts')).href);
const probes = M.API_HOOKUP_PROBES;
const byId = Object.fromEntries(probes.map((p) => [p.id, p]));

check('validator clean', M.apiHookupProbeProblems().length === 0);
check('counts derived and consistent',
  M.API_HOOKUP_COUNTS.total === probes.length
  && M.API_HOOKUP_COUNTS.withAction + M.API_HOOKUP_COUNTS.statusOnly
    === probes.length
  && M.API_HOOKUP_COUNTS.needsCallerInput === 2
  && M.API_HOOKUP_COUNTS.conflictingRecords === 0
  && M.API_HOOKUP_COUNTS.keyStoredNotConnected === 8);
check('guardian runnable, cesium presence status-only',
  byId.guardian.action === 'guardian.search' && byId.guardian.access === 'READ_ONLY'
  && byId.cesium.action === null && byId.cesium.access === 'STATUS_ONLY');
check('alpha recorded-live Dec 26; dexpaprika/lifi key-stored not connected',
  byId['alpha-vantage'].recordedState === 'RECORDED_LIVE_NOT_REMEASURED'
  && ['dexpaprika', 'lifi', 'openaq', 'mapbox', 'guardian', 'edenai', 'ollama', 'cesium']
    .every((id) => byId[id].recordedState === 'KEY_STORED_NOT_CONNECTED'));
check('lifi quote-only, no default payload, caller input named',
  byId.lifi.access === 'QUOTE_ONLY' && byId.lifi.action === 'lifi.quote'
  && byId.lifi.payload === null && /public pricing address/.test(byId.lifi.callerInput)
  && byId.relay.payload === null);
check('dexpaprika/alpha concrete safe payloads',
  byId.dexpaprika.payload.network === 'solana'
  && byId['alpha-vantage'].payload.symbol === 'IBM'
  && /25 requests\/day/.test(byId['alpha-vantage'].quotaCaution));
check('no live/remeasured claim; execution DISABLED everywhere',
  probes.every((p) => p.liveClaim === false && p.remeasured === false
    && p.execution === 'DISABLED')
  && M.canExecuteApiHookupProbe() === false);
check('no banned/secret payload keys anywhere',
  probes.every((p) => p.payload === null
    || M.bannedPayloadKey(p.payload) === null)
  && M.bannedPayloadKey({ recipient: 'x' }) === 'recipient'
  && M.bannedPayloadKey({ a: [{ privateKey: 'x' }] }) === 'privateKey');
check('deepseek absent', !probes.some((p) => /deepseek/i.test(p.id + p.provider)));

const src = readFileSync(path.join(WORKTREE, 'src/api-hookup-probes.ts'), 'utf8');
check('source makes no network call and reads no env value',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket|process\.env|import\.meta\.env/.test(src));
check('source carries no URL', !/https?:\/\//.test(src));

/* Plan. */
const plan = M.planApiHookupProbes(
  ['groq', 'groq', 'lifi', 'guardian', 'nope', 'cesium']);
check('plan dedupes and labels runnable/caller/status/unknown',
  plan.length === 5
  && plan[0].step === 'RUNNABLE' && plan[0].action === 'groq.chat'
  && plan[1].step === 'NEEDS_CALLER_INPUT' && plan[1].payload === null
  && plan[2].step === 'RUNNABLE' && plan[2].action === 'guardian.search'
  && plan[3].step === 'UNKNOWN_ID'
  && plan[4].step === 'STATUS_ONLY');

/* Classifier: measured shape only, ceiling CONNECTION_TESTED. */
const C = M.classifyApiHookupProbe;
const D = '2026-12-24';
const okEnv = (source, data) => ({ httpStatus: 200, measuredAt: D,
  envelope: { ok: true, source, data } });

check('dated source+shape matched ok -> CONNECTION_TESTED, never LIVE',
  C('groq', okEnv('groq', { state: 'REPLY', reply: 'OK', model: 'm' })).state
    === 'CONNECTION_TESTED'
  && C('groq', okEnv('groq', { state: 'REPLY', reply: 'OK', model: 'm' })).live
    === false);
check('alpha shape-matched ok settles conflict as tested only',
  C('alpha-vantage', okEnv('alphavantage',
    { state: 'QUOTE', symbol: 'IBM', price: 1 })).state === 'CONNECTION_TESTED');
check('dexpaprika NOT_CONFIGURED settles as unplaced',
  C('dexpaprika', { httpStatus: 503, measuredAt: D,
    envelope: { ok: false, source: 'dexpaprika',
      error: { code: 'NOT_CONFIGURED' } } }).state === 'NOT_CONFIGURED');
check('lifi quote ok with digit toAmount -> tested; steps body mismatches',
  C('lifi', okEnv('lifi', { state: 'QUOTE', toAmount: '123' })).state
    === 'CONNECTION_TESTED'
  && C('lifi', okEnv('lifi',
    { state: 'QUOTE', toAmount: '123', steps: [] })).state === 'SHAPE_MISMATCH'
  && C('lifi', okEnv('lifi',
    { state: 'QUOTE', toAmount: '0' })).state === 'SHAPE_MISMATCH');
check('fallback source never proves keyed leg (helius/alchemy/star)',
  C('helius', okEnv('solana-public-rpc', { slot: 1, keyed: false })).state
    === 'SOURCE_MISMATCH'
  && C('alchemy', okEnv('onchain', { state: 'KNOWN', wei: '0', keyed: false,
      readOnly: true, source: 'publicnode' })).state === 'SOURCE_MISMATCH'
  && C('alchemy', okEnv('onchain', { state: 'KNOWN', wei: '0', keyed: true,
      readOnly: true, source: 'alchemy' })).state === 'CONNECTION_TESTED'
  && C('gemini', okEnv('star', { reply: 'OK', model: 'm',
      provider: 'openrouter' })).state === 'SOURCE_MISMATCH');
check('shape mismatch and undated ok do not promote',
  C('finnhub', okEnv('finnhub', { state: 'QUOTE', symbol: 'AAPL', price: 0 }))
    .state === 'SHAPE_MISMATCH'
  && C('groq', { httpStatus: 200, measuredAt: null,
      envelope: { ok: true, source: 'groq',
        data: { state: 'REPLY', reply: 'OK', model: 'm' } } }).state
    === 'UNDATED_OK'
  && C('groq', { ...okEnv('groq', { state: 'REPLY', reply: 'OK', model: 'm' }),
      measuredAt: '2026-02-30' }).state === 'UNDATED_OK');
check('well-formed NO_DATA is MEASURED_NO_DATA, distinct from tested',
  C('lifi', okEnv('lifi', { state: 'NO_DATA' })).state === 'MEASURED_NO_DATA'
  && C('jupiter', okEnv('jupiter', { state: 'NO_DATA', outAmount: null })).state
    === 'MEASURED_NO_DATA');
check('auth rejected and upstream error labelled, no promotion',
  C('openaq', { httpStatus: 401, measuredAt: D,
    envelope: { ok: false, error: { code: 'AUTH_REJECTED' } } }).state
    === 'AUTH_REJECTED'
  && C('lifi', { httpStatus: 502, measuredAt: D,
    envelope: { ok: false, error: { code: 'UPSTREAM_ERROR' } } }).state
    === 'UPSTREAM_ERROR'
  && C('transitland', { httpStatus: 401, measuredAt: D,
    envelope: { ok: false, error: { code: 'AUTH_REQUIRED' } } }).state
    === 'NOT_CONFIGURED');
check('guardian measured tested, cesium presence never tested',
  C('guardian', okEnv('guardian', { results: [] })).state
    === 'CONNECTION_TESTED'
  && C('cesium', okEnv('cesium', { tiles: [] })).state
    === 'NOT_MEASURED_NO_ACTION'
  && C('nope', okEnv('x', {})).state === 'UNKNOWN_ID');

/* 429 hard stop. */
const limited = C('finnhub', { httpStatus: 429, measuredAt: D,
  envelope: { ok: false, error: { code: 'RATE_LIMITED' } } });
check('429 -> RATE_LIMITED_HARD_STOP, NEVER_AUTO',
  limited.state === 'RATE_LIMITED_HARD_STOP' && limited.hardStop === true
  && limited.retry === 'NEVER_AUTO' && limited.live === false);
check('429 wins even over contradictory ok envelope',
  C('groq', { httpStatus: 429, measuredAt: D,
    envelope: { ok: true, source: 'groq',
      data: { state: 'REPLY', reply: 'OK', model: 'm' } } }).state
    === 'RATE_LIMITED_HARD_STOP'
  && C('groq', { httpStatus: 200, measuredAt: D,
      envelope: { ok: false, error: { code: 'QUOTA_EXHAUSTED' } } }).hardStop
    === true);
const batch = M.classifyApiHookupBatch([
  { id: 'groq', result: okEnv('groq', { state: 'REPLY', reply: 'OK', model: 'm' }) },
  { id: 'finnhub', result: { httpStatus: 429, measuredAt: D,
      envelope: { ok: false, error: { code: 'RATE_LIMITED' } } } },
  { id: 'openweather', result: okEnv('openweather', { temp: 1, units: 'metric' }) },
]);
check('batch hard-stops at 429; later claimed ok disregarded',
  batch.hardStopped === true && batch.hardStopId === 'finnhub'
  && batch.classifications[0].state === 'CONNECTION_TESTED'
  && batch.classifications[2].state === 'NOT_RUN_HARD_STOP'
  && batch.classifications[2].measured === false
  && batch.connectionTested === 1 && batch.liveClaims === 0
  && batch.execution === 'DISABLED');
check('batch without 429 does not hard-stop',
  M.classifyApiHookupBatch([
    { id: 'gateway', result: okEnv('gateway', { pong: true }) },
  ]).hardStopped === false);

console.log(`${passed}/${passed + failed} passed`);
if (failed > 0) process.exit(1);
