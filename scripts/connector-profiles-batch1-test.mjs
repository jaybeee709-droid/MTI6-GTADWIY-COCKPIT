import { readFileSync } from 'node:fs';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const src = readFileSync(new URL('../src/connector-profiles-batch1.ts', import.meta.url), 'utf8');
const mod = await loadBundled('src/connector-profiles-batch1.ts', 'connector-profiles-batch1');
const reg = await loadBundled('src/universal-connector-registry.ts', 'universal-connector-registry');
const rows = mod.CONNECTOR_PROFILES_BATCH1;
const counts = mod.connectorProfilesBatch1Counts();
console.log(JSON.stringify(counts));
ok(rows.length >= 60, `at least 60 profiles (${rows.length})`);
ok(rows.length === 93, 'batch 1 exactly 93');
ok(reg.CONNECTOR_PROFILES.length === 14, 'seed profiles still 14');
ok(counts.combinedProfiles === 107, 'combined 14 + 93 = 107');
ok(new Set(rows.map(r => r.id)).size === rows.length, 'ids unique');
ok(new Set(rows.map(r => r.name.toLowerCase())).size === rows.length, 'names unique');
const seedNames = new Set(reg.CONNECTOR_PROFILES.map(p => p.provider.toLowerCase()));
ok(rows.every(r => !seedNames.has(r.name.toLowerCase())), 'no duplicate of existing 14 by name');
ok(rows.every(r => r.source === 'src/keyless-420-registry.ts' && r.sourceClass !== 'MISSING_FROM_SOURCE'),
  'every provider already named in repo source');
ok(counts.hookupMethodsUsed >= 10, `hookup methods varied (${counts.hookupMethodsUsed} of 113 used)`);
for (const k of ['D:rest-https', 'C:gtfs-realtime', 'C:wms-wmts', 'C:hls', 'D:websocket',
  'D:mqtt', 'A:JSON_RPC', 'A:GRAPHQL', 'A:GRPC', 'A:WEBRTC', 'B:sql', 'B:sftp',
  'D:oauth2', 'D:api-keys', 'E:kafka', 'E:amqp', 'E:rtsp', 'E:lora', 'E:oidc', 'F:ros', 'F:gps-gnss'])
  ok(rows.some(r => r.hookupMethod === k), `hookup used: ${k}`);
ok(Object.keys(counts.byCategory).length >= 12, 'categories broad');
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
ok(mod.connectorProfilesBatch1Problems().length === 0,
  'validator clean: ' + mod.connectorProfilesBatch1Problems().join(';'));
ok(rows.every(r => r.canExecute === false)
  && mod.CONNECTOR_PROFILES_BATCH1_EXECUTION === 'DISABLED'
  && mod.connectorProfilesBatch1CanExecute() === false, 'execution disabled');
ok(!/fetch\(|WebSocket\(|process\.env/.test(src), 'no network, no env read');
console.log(`\nconnector-profiles-batch1: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
