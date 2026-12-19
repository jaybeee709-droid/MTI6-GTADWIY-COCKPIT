/* Connection Control Center test — plain node, no deps.
 * Run: node scripts/connection-control-center-test.mjs
 * Imports TS seeds directly (Node >= 22.18 type stripping).
 * Cross-checks seed labels against gateway-live-tests.ts so the
 * board can never drift into fabricated LIVE. Recovery logic is
 * exercised with fake outcomes only — no real endpoint is hit. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as C from '../src/connection-control-center.ts';
import { GATEWAY_LIVE_TESTS } from '../src/gateway-live-tests.ts';

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };
const NOW = '2026-12-19T12:00:00Z';
const byId = Object.fromEntries(C.CONNECTION_SEED.map((r) => [r.id, r]));

/* Board shape */
check('seven areas, every area populated', () => {
  assert.equal(C.CONNECTION_AREAS.length, 7);
  for (const a of C.CONNECTION_AREAS) {
    assert.ok(C.CONNECTION_SEED.some((r) => r.area === a), a);
  }
});
check('seed validates clean, execution disabled everywhere', () => {
  assert.deepEqual(C.connectionBoardProblems(C.CONNECTION_SEED, NOW), []);
  assert.ok(C.CONNECTION_SEED.every((r) => r.execution === 'DISABLED'));
});
check('measured LIVE seeds: Groq/Finnhub/OpenWeather dated + sourced', () => {
  for (const id of ['groq', 'finnhub', 'openweather']) {
    assert.equal(byId[id].status, 'LIVE', id);
    assert.equal(byId[id].lastVerifiedAt, '2026-12-18', id);
    assert.ok(byId[id].source, id);
  }
});
check('honest seeds: LI.FI unmeasured, Dex/OpenAQ not connected, Alpha/OSM dated LIVE, NYCDOT blocked', () => {
  assert.equal(byId.lifi.status, 'NO_DATA');
  assert.match(byId.lifi.reason, /UNMEASURED/);
  for (const id of ['dexpaprika', 'openaq', 'coinbase']) {
    assert.equal(byId[id].status, 'NOT_CONNECTED', id);
    assert.ok(byId[id].needsTap, id);
  }
  for (const id of ['alphavantage', 'openstreetmap']) { assert.equal(byId[id].status, 'LIVE', id); assert.equal(byId[id].lastVerifiedAt, '2026-12-18', id); }
  assert.equal(byId['nycdot-cameras'].status, 'DISCONNECTED');
  assert.match(byId['nycdot-cameras'].reason, /BLOCKED_AGREEMENT/);
});
check('ArrowRPC candidate only: not connected, send/sign banned, no key taken', () => {
  const r = byId.arrowrpc;
  assert.equal(r.status, 'NOT_CONNECTED');
  assert.equal(r.category, 'WEBSOCKET');
  assert.match(r.reason, /candidate/i);
  assert.match(r.reason, /Robinhood Chain 4663/);
  assert.match(r.reason, /unreachable/);
  assert.match(r.reason, /Send\/sign methods banned/);
  assert.match(r.limits, /free\/no-key promo/);
  assert.equal(r.lastVerifiedAt, null);
});
check('ArrowSpace is search/analysis, NOT a live data provider, unmeasured', () => {
  const r = byId.arrowspace;
  assert.equal(r.category, 'MCP');
  assert.equal(r.status, 'NOT_CONNECTED');
  assert.match(r.reason, /NOT a live data provider/);
});
check('gateway auth ERROR alarm, never claimed protected, needs tap', () => {
  const r = byId['gateway-auth'];
  assert.equal(r.status, 'ERROR');
  assert.match(r.reason, /authEnforced:false/);
  assert.match(r.reason, /NOT claimed protected/);
  assert.match(r.limits, /quota-burn/);
  assert.ok(r.needsTap);
});

/* Seed <-> registry cross-check (anti-fabrication) */
check('seed labels match gateway registry for every shared id', () => {
  const map = {
    LIVE_VERIFIED: 'LIVE', CONFIGURED_UNTESTED: 'NO_DATA',
    VALIDITY_UNVERIFIED: 'NO_DATA', NOT_CONNECTED: 'NOT_CONNECTED',
  };
  let shared = 0;
  for (const g of GATEWAY_LIVE_TESTS) {
    const r = byId[g.id];
    if (!r) continue;
    shared += 1;
    assert.equal(r.status, g.id === 'frankfurter-fx' ? 'DELAYED' : map[g.recordedState], `${g.id} ${g.recordedState}`);
    if (g.recordedState === 'LIVE_VERIFIED') {
      assert.equal(r.lastVerifiedAt, g.lastProbeDate, g.id);
    } else {
      assert.equal(r.lastVerifiedAt, null, g.id);
    }
  }
  assert.ok(shared >= 25, `shared=${shared}`);
});

/* Validator refusals */
const fake = (p) => [{ ...byId.groq, id: 'fake', area: 'WORLD', ...p },
  ...C.CONNECTION_SEED.filter((r) => r.area !== 'WORLD')];
check('validator refuses LIVE without timestamp', () => {
  assert.ok(C.connectionBoardProblems(fake({ lastVerifiedAt: null }), NOW)
    .some((p) => p.includes('fabricated LIVE')));
});
check('validator refuses LIVE without source', () => {
  assert.ok(C.connectionBoardProblems(fake({ source: null }), NOW)
    .some((p) => p.includes('fabricated LIVE')));
});
check('validator refuses future-dated LIVE', () => {
  assert.ok(C.connectionBoardProblems(fake({ lastVerifiedAt: '2027-01-01' }), NOW).length > 0);
});
check('validator refuses BLOCKED/NOT_CONNECTED without a tap, dup ids, endpoint URLs', () => {
  assert.ok(C.connectionBoardProblems(
    fake({ status: 'DISCONNECTED', needsTap: null }), NOW).length > 0);
  const dup = [...C.CONNECTION_SEED, byId.groq];
  assert.ok(C.connectionBoardProblems(dup, NOW).some((p) => p.includes('dup')));
  assert.ok(C.connectionBoardProblems(
    fake({ reason: 'see https://private.example/rpc' }), NOW)
    .some((p) => p.includes('endpoint url')));
});

/* Stale downgrade */
check('LIVE auto-downgrades to STALE after 7 days, fresh stays LIVE', () => {
  assert.equal(C.effectiveStatus(byId.groq, NOW), 'LIVE');
  assert.equal(C.effectiveStatus(byId.groq, '2026-12-26T00:00:00Z'), 'STALE');
  assert.equal(C.effectiveStatus(byId['rpc-federation'], NOW), 'LIVE');
  assert.equal(C.effectiveStatus(byId['rpc-federation'], '2026-12-24T00:00:00Z'), 'STALE');
});
check('undated LIVE claim reads UNMEASURED, never LIVE', () => {
  assert.equal(C.effectiveStatus({ ...byId.groq, lastVerifiedAt: null }, NOW), 'NO_DATA');
});

/* Recovery logic with fakes */
check('backoff is exponential and capped', () => {
  const c = { maxAttempts: 3, baseDelayMs: 1000, maxDelayMs: 30000, fallbackLegs: [] };
  assert.equal(C.backoffDelayMs(c, 0), 1000);
  assert.equal(C.backoffDelayMs(c, 1), 2000);
  assert.equal(C.backoffDelayMs(c, 10), 30000);
});
check('upstream error: retry primary, then fallback leg, then honest give-up', () => {
  const row = byId.helius; // fallback: Solana public RPC
  assert.equal(C.nextRecoveryStep(row, { kind: 'UPSTREAM_ERROR' }, 0).action, 'RETRY_PRIMARY');
  const fb = C.nextRecoveryStep(row, { kind: 'UPSTREAM_ERROR' }, 3);
  assert.equal(fb.action, 'TRY_FALLBACK');
  assert.equal(fb.leg, 'Solana public RPC');
  assert.equal(C.nextRecoveryStep(row, { kind: 'UPSTREAM_ERROR' }, 4).action, 'GIVE_UP_ERROR');
});
check('rate limit waits with backoff, never retry-loops', () => {
  const s = C.nextRecoveryStep(byId.coingecko, { kind: 'RATE_LIMITED' }, 0);
  assert.equal(s.action, 'WAIT_BACKOFF');
  assert.ok(s.delayMs >= 4000);
});
check('not-configured and auth-rejected need Daniel tap, no auto retry', () => {
  assert.equal(C.nextRecoveryStep(byId.openaq, { kind: 'NOT_CONFIGURED' }, 0).action, 'NEEDS_YOUR_TAP');
  assert.equal(C.nextRecoveryStep(byId.groq, { kind: 'AUTH_REJECTED' }, 0).action, 'NEEDS_YOUR_TAP');
});
check('applyProbeOutcome: only dated shape+source ok becomes LIVE', () => {
  const ok = C.applyProbeOutcome(byId.lifi,
    { kind: 'OK', sourceSeen: 'lifi', shapeMatched: true }, NOW);
  assert.equal(ok.status, 'LIVE');
  assert.equal(ok.lastVerifiedAt, NOW);
  const noSource = C.applyProbeOutcome(byId.lifi,
    { kind: 'OK', sourceSeen: null, shapeMatched: true }, NOW);
  assert.notEqual(noSource.status, 'LIVE');
  const badShape = C.applyProbeOutcome(byId.lifi,
    { kind: 'OK', sourceSeen: 'lifi', shapeMatched: false }, NOW);
  assert.notEqual(badShape.status, 'LIVE');
});
check('applyProbeOutcome: failure errors LIVE but keeps last verified visible', () => {
  const r = C.applyProbeOutcome(byId.groq, { kind: 'UPSTREAM_ERROR', code: '502' }, NOW);
  assert.equal(r.status, 'ERROR');
  assert.equal(r.lastVerifiedAt, '2026-12-18');
  const nc = C.applyProbeOutcome(byId.groq, { kind: 'NOT_CONFIGURED' }, NOW);
  assert.equal(nc.status, 'NOT_CONNECTED');
  assert.ok(nc.needsTap);
});

/* Summary + read-to-me */
check('counts add up and read-to-me is plain, warns, lists taps', () => {
  const c = C.boardCounts(C.CONNECTION_SEED, NOW);
  assert.equal(c.LIVE + c.DELAYED + c.STALE + c.DISCONNECTED + c.NOT_CONNECTED + c.NO_DATA + c.ERROR, c.total);
  const text = C.readToMeSummary(C.CONNECTION_SEED, NOW);
  assert.match(text, /Connection Control Center/);
  assert.match(text, /Nothing here is made up/);
  assert.match(text, /Alarm: Gateway auth/);
  assert.match(text, /need your tap/);
  assert.match(text, /real execution is HALTED/);
});

/* Panel source: big targets, read-to-me, no network */
check('panel: >=56px targets, speech, health fetch gateway.status only on tap, no credentials', () => {
  const src = readFileSync(new URL('../src/worlds/ConnectionControlCenterPanel.tsx', import.meta.url), 'utf8');
  assert.match(src, /min-h-\[56px\]/);
  assert.match(src, /speechSynthesis/);
  assert.match(src, /Read this to me/);
  assert.match(src, /Needs your tap/);
  assert.match(src, /Search providers/);
  assert.match(src, /#00B7FF/);
  assert.match(src, /role="switch"/);
  assert.match(src, /Health \+ usage meters/);
  assert.match(src, /gateway\.status/);
  assert.ok(!/XMLHttpRequest|WebSocket\(|Authorization|api[_-]?key/i.test(src), 'no credentials/sockets in panel');
  assert.equal((src.match(/fetch\(/g) ?? []).length, 1, 'exactly one fetch: gateway.status on tap');
  const core = readFileSync(new URL('../src/connection-control-center.ts', import.meta.url), 'utf8');
  assert.ok(!/fetch\(|XMLHttpRequest|new WebSocket/.test(core), 'no network in core');
});

check('truth statuses exactly the directive set; categories cover gateway kinds', () => {
  assert.deepEqual(C.CONNECTION_STATUSES,
    ['LIVE', 'DELAYED', 'STALE', 'DISCONNECTED', 'NOT_CONNECTED', 'NO_DATA', 'ERROR']);
  for (const r of C.CONNECTION_SEED) {
    assert.ok(C.CONNECTION_STATUSES.includes(r.status), r.id);
    assert.ok(!['UNMEASURED', 'BLOCKED', 'DEGRADED'].includes(r.status), r.id);
    assert.equal(r.latencyMs, null, `${r.id} latency unmeasured, never invented`);
    assert.ok(r.freshness && r.limits, r.id);
  }
  const cats = new Set(C.CONNECTION_SEED.map((r) => r.category));
  for (const c of ['REST', 'RPC', 'WEBSOCKET', 'MCP', 'MARKET_FEED', 'GEOGRAPHIC_FEED', 'GATEWAY']) {
    assert.ok(cats.has(c), c);
  }
  assert.equal(byId['frankfurter-fx'].status, 'DELAYED');
});
check('search finds providers by name/category/status', () => {
  assert.ok(C.searchRows(C.CONNECTION_SEED, 'arrowrpc').length === 1);
  assert.ok(C.searchRows(C.CONNECTION_SEED, 'rpc').length >= 3);
  assert.equal(C.searchRows(C.CONNECTION_SEED, 'zzz-no-match').length, 0);
  assert.equal(C.searchRows(C.CONNECTION_SEED, '').length, C.CONNECTION_SEED.length);
});

check('adapter slots future-proof: 9 protocols, honest statuses, hookup steps', () => {
  assert.deepEqual(C.adapterSlotProblems(), []);
  assert.equal(C.ADAPTER_SLOTS.length, 9);
  const wss = C.ADAPTER_SLOTS.find((x) => x.protocol === 'WebSocket WSS');
  assert.equal(wss.status, 'NOT_CONNECTED'); // relay built, not deployed
  assert.equal(C.ADAPTER_SLOTS.find((x) => x.protocol === 'WebRTC').status, 'NOT_CONNECTED');
});
check('manager sections + credential vault names/presence only, never values', () => {
  assert.equal(C.MANAGER_SECTIONS.length, 11);
  for (const m of ['API Registry', 'RPC Manager', 'WebSocket Manager', 'Credential Vault', 'Failover Manager', 'Security Monitor']) {
    assert.ok(C.MANAGER_SECTIONS.includes(m), m);
  }
  const vault = C.credentialVaultStatus(C.CONNECTION_SEED, NOW);
  assert.equal(vault.length, C.CONNECTION_SEED.length);
  assert.ok(vault.every((v) => !/[A-Za-z0-9_-]{24,}/.test(v.presence.replace(/ /g, '')) || v.presence.includes('KEY')));
  assert.match(vault.find((v) => v.name === 'Groq').presence, /PROVEN/);
  assert.match(vault.find((v) => v.name === 'Alpha Vantage').presence, /PROVEN/); // measured LIVE 2026-12-18
});

console.log(`\nconnection-control-center: ${n}/${n} passed`);
