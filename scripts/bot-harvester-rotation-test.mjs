/* Bot harvester rotation + STAR intents test (Track D, 2026-12-13).
 * Mock fetch + in-memory store; TS modules bundled with esbuild.
 * No network, no keys, execution DISABLED throughout. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  runServerBotTick, TRIBE_PRINCIPALS, HARVEST_LANES,
  LAWFUL_COLLECTION_POLICY, harvesterAssignmentFor, harvesterRotation,
} from '../netlify/functions/mti6-bot-runtime-core.mjs';
import { bundle, installLocalStorageShim } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

/* --- server rotation: canonical only, STAR supervises --- */
ok(TRIBE_PRINCIPALS.length === 12 && HARVEST_LANES.length === 12, '12 principals / 12 lanes');
for (let tick = 1; tick <= 12; tick++) {
  const rows = harvesterRotation(tick);
  ok(new Set(rows.map((r) => r.laneId)).size === 12, `tick ${tick} all lanes once`);
  ok(rows.every((r) => TRIBE_PRINCIPALS.includes(r.principal) && r.supervisor === 'STAR'
    && r.state === 'RECORDED' && r.execution === 'DISABLED'
    && r.policyId === 'LAWFUL_PUBLIC_ONLY_V1'), `tick ${tick} canonical+STAR+policy`);
}
ok(new Set(Array.from({ length: 12 }, (_, k) => harvesterAssignmentFor('JUDAH', k + 1).laneId)).size === 12,
  'JUDAH full lane cycle over 12 ticks');
ok(harvesterAssignmentFor('NOT_A_TRIBE', 1) === null, 'invented bot name refused');
ok(harvesterAssignmentFor('STAR', 1) === null, 'STAR supervises, never harvests a lane');
ok(LAWFUL_COLLECTION_POLICY.sourceOrder.at(-1) === 'PERMITTED_PUBLIC_PAGE', 'public page last');
for (const needle of ['paywall', 'CAPTCHA', 'terms-of-service evasion', 'private-information', 'scraping people'])
  ok(LAWFUL_COLLECTION_POLICY.banned.some((b) => b.toLowerCase().includes(needle.toLowerCase())), `banned: ${needle}`);
ok(['CRYPTO', 'EARNINGS', 'WORLD', 'INFRA'].every((d) => HARVEST_LANES.some((l) => l.domain === d)),
  'lanes span crypto/earnings/world/infra');

/* --- tick records carry harvester + lawful policy per task --- */
const store = { _m: new Map(),
  async getJSON(k) { return this._m.has(k) ? structuredClone(this._m.get(k)) : null; },
  async setJSON(k, v) { this._m.set(k, structuredClone(v)); } };
const fetchImpl = async (url) => String(url).includes('api.jup.ag')
  ? Response.json({ outAmount: '57838594', router: 'metis', routePlan: [{}] })
  : Response.json({ ok: true, pairs: [], data: [], markets: {} });
const r = await runServerBotTick({ store, trigger: 'manual', deployContext: 'test',
  deps: { fetchImpl, coingeckoKey: null, now: Date.parse('2026-12-13T12:00:00Z') } });
ok(r.ran && r.run.harvesterSummary.assigned === 12 && r.run.harvesterSummary.lanesCovered === 12,
  'tick harvester summary 12/12');
ok(r.run.harvesterSummary.supervisor === 'STAR' && r.run.harvesterSummary.execution === 'DISABLED',
  'summary STAR + disabled');
ok(r.run.tasks.every((t) => t.harvester && t.collectionPolicy?.id === 'LAWFUL_PUBLIC_ONLY_V1'
  && t.collectionPolicy.banned.length >= 10 && t.recordedTask?.supervisor === 'STAR'
  && t.recordedTask.harvestLaneId === t.harvester.laneId
  && t.apiDiscovery.policyId === 'LAWFUL_PUBLIC_ONLY_V1'), 'per-task policy in tick record');
ok(!/EXECUTED|signedTransaction|privateKey|seedPhrase/.test(JSON.stringify(r.run)), 'no execution in record');

/* --- TS mirror parity (lanes + policy + rotation) --- */
const ts = await import(bundle('packages/knowledge-data/src/bot-harvester-rotation.ts', 'bot-harvester-rotation'));
ok(ts.harvesterRotationViolations().length === 0, `TS violations: ${ts.harvesterRotationViolations()}`);
ok(JSON.stringify(ts.HARVEST_LANES) === JSON.stringify(HARVEST_LANES), 'lane parity TS/server');
ok(JSON.stringify(ts.LAWFUL_COLLECTION_POLICY.sourceOrder)
  === JSON.stringify(LAWFUL_COLLECTION_POLICY.sourceOrder), 'source-order parity');
ok(JSON.stringify(ts.harvesterRotation(3)) === JSON.stringify(harvesterRotation(3)), 'rotation parity tick 3');
ok(/STAR supervises all 12 canonical/.test(ts.harvesterRotationStarLine()), 'rotation STAR line');

/* --- STAR intents: acquisition / federation / RPC / earnings --- */
const intents = await import(bundle('src/star-local-intents.ts', 'star-local-intents'));
ok(/harvester rotation/i.test(intents.harvesterRotationAnswer('who is harvesting today?') ?? ''), 'intent harvester');
ok(/Data Acquisition Federation/.test(intents.acquisitionAnswer('show the acquisition priority queue') ?? ''), 'intent acquisition');
ok(/lawful/i.test(intents.acquisitionAnswer('what is the scraping policy?') ?? ''), 'intent lawful policy');
ok(/Earnings World: 20 categories/.test(intents.earningsAnswer('earnings world status') ?? ''), 'intent earnings');
ok(/No earnings amount/.test(intents.earningsAnswer('how much did the bots earn?') ?? ''), 'intent no fake earnings');
ok(/RPC Federation/.test(intents.rpcFederationAnswer('rpc health') ?? ''), 'intent rpc');
ok(/Federated Data Architecture/.test(intents.federatedDataAnswer('explain the fallback chain') ?? ''), 'intent federation');
ok(intents.acquisitionAnswer('what is the weather?') === null
  && intents.earningsAnswer('what is the weather?') === null, 'intents do not hijack unrelated');
const core = readFileSync('src/star-local-core.ts', 'utf8');
ok(core.indexOf('harvesterRotationAnswer(q)') < core.indexOf('federatedDataAnswer(q)')
  && core.includes('acquisitionAnswer(q)') && core.includes('earningsAnswer(q)'), 'core dispatch order');

console.log(`bot-harvester-rotation: ${n}/${n} checks passed`);
