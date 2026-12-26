/* Next-fn gateway probe registry: definitions + pure classifier.
 * No network, no key values, execution DISABLED. */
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
  pathToFileURL(path.join(WORKTREE, 'src/next-fn-gateway-probes.ts')).href);
const reg = M.GATEWAY_PROBE_REGISTRY;
const byId = Object.fromEntries(reg.map((p) => [p.id, p]));
const idsIn = (state) => reg.filter((p) => p.recordedState === state)
  .map((p) => p.id).sort().join(',');

check('validator clean', M.gatewayProbeRegistryProblems().length === 0);
// Stale pins repaired Lane A 2026-12-26: alpha-vantage moved to
// recorded-live (re-verified 2026-12-26) and openaq to key-stored
// (stored 2026-12-24) in the registry; pins now match it exactly.
check('counts 14 = 3 key-stored + 7 recorded-live + 4 open',
  M.GATEWAY_PROBE_COUNTS.total === 14
  && M.GATEWAY_PROBE_COUNTS.keyStoredNotConnected === 3
  && M.GATEWAY_PROBE_COUNTS.recordedLiveNotRemeasured === 7
  && M.GATEWAY_PROBE_COUNTS.notConnectedOpen === 4);
check('KEY_STORED not-connected set exact',
  idsIn('KEY_STORED_NOT_CONNECTED')
    === 'dexpaprika,lifi,openaq');
check('recorded-live not-remeasured set exact',
  idsIn('RECORDED_LIVE_NOT_REMEASURED') === 'alpha-vantage,coingecko,coinmarketcap,finnhub,groq,nasa-firms,openweather');
check('not-connected/open set exact',
  idsIn('NOT_CONNECTED_OPEN') === 'coinbase,serpapi,tailscale,uphold');
check('no entry claims live or remeasured; execution DISABLED everywhere',
  reg.every((p) => p.liveClaim === false && p.remeasured === false
    && p.execution === 'DISABLED' && M.canExecuteGatewayProbe(p) === false));
check('probe actions are bare names; null only for uphold/tailscale',
  reg.filter((p) => p.probeAction === null).map((p) => p.id).sort().join(',')
    === 'tailscale,uphold'
  && byId.groq.probeAction === 'groq.chat'
  && byId.lifi.probeAction === 'lifi.quote'
  && byId.coingecko.probeAction === 'crypto.simplePrice'
  && byId['nasa-firms'].probeAction === 'nasa.firmsArea'
  && byId.coinbase.probeAction === 'coinbase.viewOnly');
check('lookup by id, unknown id is null',
  M.gatewayProbeById('finnhub')?.provider === 'Finnhub'
  && M.gatewayProbeById('nope') === null);

/* Source hygiene: no network calls, no env reads, no URLs. */
const src = readFileSync(path.join(WORKTREE, 'src/next-fn-gateway-probes.ts'), 'utf8');
check('source makes no network call and reads no env value',
  !/\bfetch\s*\(|XMLHttpRequest|WebSocket|process\.env|import\.meta\.env/.test(src));
check('source carries no URL and no LIVE state literal as a claim',
  !/https?:\/\//.test(src) && !/'LIVE'|'LIVE_VERIFIED'/.test(src));

/* Classifier. */
const C = M.classifyGatewayProbeResult;
const good = { ok: true, status: 200, measuredAt: '2026-12-23',
  evidence: 'gateway ok, shape matched', shapeMatched: true, sourceMatches: true };
check('dated measured ok -> CONNECTION_TESTED, never LIVE',
  C(good).state === 'CONNECTION_TESTED' && C(good).live === false
  && C(good).execution === 'DISABLED');
check('503 -> NOT_CONFIGURED',
  C({ ok: false, status: 503 }).state === 'NOT_CONFIGURED');
check('NOT_CONFIGURED code -> NOT_CONFIGURED even without status',
  C({ ok: false, code: 'NOT_CONFIGURED' }).state === 'NOT_CONFIGURED');
check('plain error stays NOT_CONNECTED',
  C({ ok: false, status: 502, code: 'UPSTREAM_ERROR' }).state === 'NOT_CONNECTED'
  && C({}).state === 'NOT_CONNECTED');
check('ok without date/evidence/shape stays NOT_CONNECTED',
  C({ ...good, measuredAt: null }).state === 'NOT_CONNECTED'
  && C({ ...good, measuredAt: '2026-02-30' }).state === 'NOT_CONNECTED'
  && C({ ...good, evidence: '  ' }).state === 'NOT_CONNECTED'
  && C({ ...good, shapeMatched: false }).state === 'NOT_CONNECTED'
  && C({ ...good, shapeMatched: undefined }).state === 'NOT_CONNECTED');
check('fallback source answering stays NOT_CONNECTED',
  C({ ...good, sourceMatches: false }).state === 'NOT_CONNECTED');
check('429 -> RATE_LIMITED_HARD_STOP hardStop NEVER_AUTO, even on ok',
  C({ ok: false, status: 429 }).state === 'RATE_LIMITED_HARD_STOP'
  && C({ ok: false, status: 429 }).hardStop === true
  && C({ ok: false, status: 429 }).retry === 'NEVER_AUTO'
  && C({ ...good, status: 429 }).state === 'RATE_LIMITED_HARD_STOP'
  && C({ ok: false, code: 'RATE_LIMITED' }).state === 'RATE_LIMITED_HARD_STOP'
  && C({ ok: false, code: 'QUOTA' }).state === 'RATE_LIMITED_HARD_STOP'
  && C(good).hardStop === false);
check('classifier never returns LIVE for any input shape',
  [good, { ok: true }, { ok: false, status: 503 }, {}]
    .every((r) => C(r).live === false && C(r).state !== 'LIVE'));

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
