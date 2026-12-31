import { readFileSync } from 'node:fs';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const src = readFileSync(new URL('../src/connector-profiles-batch3.ts', import.meta.url), 'utf8');
const mod = await loadBundled('src/connector-profiles-batch3.ts', 'connector-profiles-batch3');
const reg = await loadBundled('src/universal-connector-registry.ts', 'universal-connector-registry');
const b1 = await loadBundled('src/connector-profiles-batch1.ts', 'connector-profiles-batch1');
const b2 = await loadBundled('src/connector-profiles-batch2.ts', 'connector-profiles-batch2');
const rows = mod.CONNECTOR_PROFILES_BATCH3;
const counts = mod.connectorProfilesBatch3Counts();
console.log(JSON.stringify(counts));
ok(rows.length === 150, `batch 3 exactly 150 (${rows.length})`);
ok(reg.CONNECTOR_PROFILES.length === 14, 'seed profiles still 14');
ok(b1.CONNECTOR_PROFILES_BATCH1.length === 93, 'batch1 still 93');
ok(b2.CONNECTOR_PROFILES_BATCH2.length === 119, 'batch2 still 119');
ok(counts.combinedProfiles === 376, 'combined 14 + 93 + 119 + 150 = 376');
ok(counts.unprofiledSeed === 623, 'unprofiled seed 999 - 376 = 623');
ok(new Set(rows.map(r => r.id)).size === rows.length, 'ids unique');
ok(new Set(rows.map(r => r.name.toLowerCase())).size === rows.length, 'names unique');
const norm = s => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const priorNames = new Set([
  ...reg.CONNECTOR_PROFILES.map(p => norm(p.provider)),
  ...b1.CONNECTOR_PROFILES_BATCH1.map(p => norm(p.name)),
  ...b2.CONNECTOR_PROFILES_BATCH2.map(p => norm(p.name)),
]);
const priorIds = new Set([
  ...reg.CONNECTOR_PROFILES.map(p => p.id),
  ...b1.CONNECTOR_PROFILES_BATCH1.map(p => p.id),
  ...b2.CONNECTOR_PROFILES_BATCH2.map(p => p.id),
]);
ok(rows.every(r => !priorNames.has(norm(r.name)) && !priorIds.has(r.id)),
  'zero duplicates with seed/batch1/batch2');
ok(rows.every(r => r.source === 'src/keyless-420-registry.ts' && r.sourceClass !== 'MISSING_FROM_SOURCE'),
  'every provider already named in repo source');
ok(counts.hookupMethodsUsed >= 6, `hookup methods varied (${counts.hookupMethodsUsed} of 113 used)`);
for (const k of ['D:rest-https', 'D:api-keys', 'C:hls', 'C:gtfs-realtime', 'D:websocket', 'A:JSON_RPC'])
  ok(rows.some(r => r.hookupMethod === k), `hookup used: ${k}`);
ok(Object.keys(counts.byCategory).length >= 15, 'categories broad');
ok(rows.every(r => r.rateLimit === 'UNKNOWN'), 'rateLimit UNKNOWN all, never invented/zero');
ok(rows.every(r => r.state === 'CATALOG' || r.state === 'NOT_CONNECTED'), 'states CATALOG/NOT_CONNECTED only');
ok(counts.byState.CATALOG > 0 && counts.byState.NOT_CONNECTED > 0, 'both honest states present');
ok(rows.every(r => r.fallbacks[r.fallbacks.length - 1] === 'NO_DATA'), 'fallback ends NO_DATA');
ok(rows.filter(r => r.sourceClass === 'KEYLESS_CANDIDATE').every(r => r.costClass === 'UNKNOWN'),
  'candidates never claim free');
ok(rows.filter(r => r.sourceClass === 'SELF_HOSTED_FREE').every(r => r.costClass === 'SELF_HOSTABLE'),
  'self-hosted cost exact');
ok(rows.filter(r => r.sourceClass === 'NEEDS_KEY_OR_ACCOUNT')
  .every(r => r.state === 'NOT_CONNECTED' && r.authClass === 'B'), 'needs-key held NOT_CONNECTED auth B');
ok(!rows.some(r => /deepseek/i.test(r.name)), 'excluded provider absent');
ok(mod.connectorProfilesBatch3Problems().length === 0,
  'validator clean: ' + mod.connectorProfilesBatch3Problems().join(';'));
ok(rows.every(r => r.canExecute === false)
  && mod.CONNECTOR_PROFILES_BATCH3_EXECUTION === 'DISABLED'
  && mod.connectorProfilesBatch3CanExecute() === false, 'execution disabled');
ok(!/fetch\(|WebSocket\(|process\.env/.test(src), 'no network, no env read');
console.log(`\nconnector-profiles-batch3: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
