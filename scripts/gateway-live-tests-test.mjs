/* Gateway live-test wiring: plan + pure classifier only.
 * No network, no key values, execution DISABLED. Cross-checks
 * every gateway action against the real proxy allowlist and
 * every env name against code/registry text (names only). */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKTREE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0; let failed = 0;
const check = (name, ok) => {
  if (ok) { passed += 1; console.log(`PASS ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
};

/* Bundle with esbuild when available (local, then sibling
 * worktrees); otherwise import the .ts directly (Node >= 22
 * type stripping). Writes only to a temp dir (TMPDIR honored). */
async function loadModule() {
  const entry = path.join(WORKTREE, 'src/gateway-live-tests.ts');
  const esbuild = [
    path.join(WORKTREE, 'node_modules/.bin/esbuild'),
    path.join(WORKTREE, '../integration-live-prep/node_modules/.bin/esbuild'),
  ].find((p) => existsSync(p));
  if (!esbuild) return import(pathToFileURL(entry).href);
  const out = path.join(mkdtempSync(path.join(tmpdir(), 'gateway-live-tests-')), 'm.mjs');
  execFileSync(esbuild, [entry, '--bundle', '--format=esm', '--platform=node', `--outfile=${out}`]);
  return import(pathToFileURL(out).href);
}

const M = await loadModule();
const tests = M.GATEWAY_LIVE_TESTS;
const byId = Object.fromEntries(tests.map((t) => [t.id, t]));
const read = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');

check('validator clean', M.gatewayLiveTestProblems().length === 0);
/* Sweep triage 2026-12-29 recount from src/gateway-live-tests.ts (wave-2 measured 2026-12-18 promotions): 28 = 15 live + 7 configured-untested + 1 validity-unverified + 5 not-connected. */
check('counts 28 = 15 live + 7 configured-untested + 1 validity-unverified + 5 not-connected',
  M.GATEWAY_LIVE_TEST_COUNTS.total === 28
  && M.GATEWAY_LIVE_TEST_COUNTS.liveVerified === 15
  && M.GATEWAY_LIVE_TEST_COUNTS.configuredUntested === 7
  && M.GATEWAY_LIVE_TEST_COUNTS.validityUnverified === 1
  && M.GATEWAY_LIVE_TEST_COUNTS.notConnected === 5);
check('live set 15: rpc-federation dated 2026-12-16, other 14 dated 2026-12-18 wave-2',
  byId['rpc-federation'].recordedState === 'LIVE_VERIFIED'
  && byId['rpc-federation'].lastProbeDate === '2026-12-16'
  && ['coingecko', 'coinmarketcap', 'nasa-firms', 'solana-public-rpc',
   'frankfurter-fx', 'cloudflare-dns', 'geoapify', 'windy', 'twitch',
   'transitland', 'alphavantage', 'finnhub', 'groq', 'openweather']
    .every((id) => byId[id].recordedState === 'LIVE_VERIFIED'
      && byId[id].lastProbeDate === '2026-12-18'));
check('configured-untested set exact, none claims a probe date',
  ['alchemy', 'etherscan', 'helius', 'gemini', 'reown',
   'star-openrouter', 'lifi']
    .every((id) => byId[id].recordedState === 'CONFIGURED_UNTESTED'
      && byId[id].lastProbeDate === null));
check('locationiq validity UNVERIFIED, key-stored rung only',
  byId.locationiq.recordedState === 'VALIDITY_UNVERIFIED'
  && byId.locationiq.ladderStage === 'KEY_STORED'
  && /UNMEASURED/.test(byId.locationiq.note));
check('not-connected set exact 5 (openaq/relay/dexpaprika/serpapi/socket)',
  ['openaq', 'relay', 'dexpaprika', 'serpapi', 'socket']
    .every((id) => byId[id].recordedState === 'NOT_CONNECTED'
      && byId[id].ladderStage === 'NOT_CONNECTED'));
check('no gateway action invented: null only reown/socket, real for wired legs',
  ['reown', 'socket'].every((id) => byId[id].gatewayAction === null)
  && byId.lifi.gatewayAction === 'lifi.quote'
  && byId.relay.gatewayAction === 'relay.quote'
  && byId.openaq.gatewayAction === 'openaq.locations');

/* Every named action must be in the real proxy allowlist. */
const proxy = read('netlify/functions/mti6-proxy.mjs');
check('every gatewayAction is allowlisted in mti6-proxy.mjs',
  tests.filter((t) => t.gatewayAction)
    .every((t) => proxy.includes(`"${t.gatewayAction}"`)));
check('keyed-seams client actions agree (lifi/relay/openaq/nasa/gateway.status)',
  ['lifi.quote', 'relay.quote', 'openaq.locations', 'nasa.firmsArea']
    .every((a) => read('src/live-data-keyed-seams.ts').includes(`'${a}'`)));

/* Env names: read-by-code names appear in the proxy; queued
 * names appear in the signup queue / gateway-seams registry. */
const nameSources = [
  proxy,
  read('src/free-signup-queue.ts'),
  read('src/free-api-gateway-seams.ts'),
  read('src/reown-walletconnect.ts'),
].join('\n');
check('every env name exists in code/registry text (names only)',
  tests.every((t) => t.envNames.every((n) => nameSources.includes(n))));
check('keyless legs carry no env name (solana-public/fx/dns/rpc)',
  M.GATEWAY_LIVE_TEST_COUNTS.keyless === 4
  && ['solana-public-rpc', 'frankfurter-fx', 'cloudflare-dns', 'rpc-federation']
    .every((id) => byId[id].envNames.length === 0));
check('twitch carries both names; reown is the only VITE_ public id',
  byId.twitch.envNames.join(',') === 'MTI6_TWITCH_CLIENT_ID,MTI6_TWITCH_CLIENT_SECRET'
  && tests.flatMap((t) => t.envNames).filter((n) => n.startsWith('VITE_'))
    .join(',') === 'VITE_MTI6_REOWN_PROJECT_ID');
check('all execution DISABLED, complete plan fields, DeepSeek absent from entries',
  tests.every((t) => t.execution === 'DISABLED' && t.safePayload.length > 5
    && t.expectedOkShape.length > 10 && t.quotaCaution.length > 10)
  && !/deepseek/i.test(JSON.stringify(tests)));
check('ladder is the ordered KEY STORED -> LIVE chain',
  M.GATEWAY_STATE_LADDER.join('>') ===
  'NOT_CONNECTED>KEY_STORED>BACKEND_CONFIGURED>CONNECTION_TESTED>PROVIDER_AVAILABLE>LIVE_VERIFIED');

/* Classifier: LIVE only with measured ok + shape + source + date. */
const C = M.classifyGatewayProbe;
const today = '2026-12-16';
check('dated shape-matched ok promotes configured -> LIVE_VERIFIED',
  C(byId.helius, { ok: true, okShapeMatched: true, sourceSeen: 'helius', measuredAt: '2026-12-16' }, today).state === 'LIVE_VERIFIED');
check('undated ok refused LIVE (CONNECTION_TESTED only)',
  C(byId.helius, { ok: true, okShapeMatched: true, sourceSeen: 'helius', measuredAt: null }, today).state === 'CONNECTION_TESTED');
check('invalid/future date refused LIVE',
  !C(byId.helius, { ok: true, okShapeMatched: true, sourceSeen: 'helius', measuredAt: '2026-02-30' }, today).live
  && !C(byId.helius, { ok: true, okShapeMatched: true, sourceSeen: 'helius', measuredAt: '2027-01-01' }, today).live);
check('shape mismatch refused LIVE',
  C(byId.coingecko, { ok: true, okShapeMatched: false, measuredAt: '2026-12-16' }, today).state === 'UPSTREAM_ERROR');
check('fallback source never proves keyed leg (helius via public rpc, etherscan via alchemy, locationiq via geoapify, gemini via openrouter)',
  C(byId.helius, { ok: true, okShapeMatched: true, sourceSeen: 'solana-public-rpc', measuredAt: '2026-12-16' }, today).state === 'CONFIGURED_UNTESTED'
  && C(byId.etherscan, { ok: true, okShapeMatched: true, sourceSeen: 'alchemy', measuredAt: '2026-12-16' }, today).state === 'CONFIGURED_UNTESTED'
  && C(byId.locationiq, { ok: true, okShapeMatched: true, sourceSeen: 'geoapify', measuredAt: '2026-12-16' }, today).state === 'VALIDITY_UNVERIFIED'
  && C(byId.gemini, { ok: true, okShapeMatched: true, sourceSeen: 'openrouter', measuredAt: '2026-12-16' }, today).state === 'CONFIGURED_UNTESTED');
check('source-matched ok promotes locationiq out of VALIDITY_UNVERIFIED',
  C(byId.locationiq, { ok: true, okShapeMatched: true, sourceSeen: 'locationiq', measuredAt: '2026-12-16' }, today).live === true);
check('NOT_CONFIGURED / AUTH_REJECTED / RATE_LIMITED / upstream never promote',
  C(byId.lifi, { ok: false, okShapeMatched: false, measuredAt: '2026-12-16', errorCode: 'NOT_CONFIGURED' }, today).state === 'NOT_CONFIGURED'
  && C(byId.locationiq, { ok: false, okShapeMatched: false, measuredAt: '2026-12-16', errorCode: 'AUTH_REJECTED' }, today).state === 'AUTH_REJECTED'
  && C(byId.coinmarketcap, { ok: false, okShapeMatched: false, measuredAt: '2026-12-16', errorCode: 'RATE_LIMITED' }, today).state === 'RATE_LIMITED'
  && C(byId.windy, { ok: false, okShapeMatched: false, measuredAt: '2026-12-16', errorCode: 'UPSTREAM_ERROR' }, today).state === 'UPSTREAM_ERROR');
check('validator catches live-without-date and dup id',
  (() => {
    const bad = tests.map((t) => ({ ...t, envNames: [...t.envNames] }));
    bad[0].lastProbeDate = null; bad[1].id = bad[0].id;
    return M.gatewayLiveTestProblems(bad).length >= 2;
  })());

const src = read('src/gateway-live-tests.ts');
check('module does no network/env access and holds no key value',
  !/fetch\(|XMLHttpRequest|process\.env|import\.meta\.env/.test(src)
  && !/sk-[A-Za-z0-9]{8,}/.test(src));

console.log(`\nGateway live tests: ${passed}/${passed + failed} passed${failed ? ` — ${failed} FAILED` : ''}`);
process.exit(failed === 0 && passed > 0 ? 0 : 1);
