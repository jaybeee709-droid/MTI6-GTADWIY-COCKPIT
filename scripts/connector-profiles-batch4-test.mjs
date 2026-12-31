import { readFileSync } from 'node:fs';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const src = readFileSync(new URL('../src/connector-profiles-batch4.ts', import.meta.url), 'utf8');
const mod = await loadBundled('src/connector-profiles-batch4.ts', 'connector-profiles-batch4');
const rows = mod.CONNECTOR_PROFILES_BATCH4;
const counts = mod.connectorProfilesBatch4Counts();
console.log(JSON.stringify(counts));
ok(rows.length === 171, `batch 4 exactly 171 (${rows.length})`);
ok(counts.priorProfiles === 376, 'prior seed14+93+119+150 = 376');
ok(counts.combinedProfiles === 547, 'combined 376 + 171 = 547');
ok(counts.profiledFromSeed === 418, 'profiled from 999 seed = 418');
ok(counts.unprofiledSeed === 581, 'unprofiled seed 999 - 418 = 581');
ok(counts.beyondSeedProviders === 129, 'sweep128 + FlyItalyADSB beyond seed = 129');
ok(counts.knownProviders === 1128, 'known 999 + 129 = 1128, denominators separate');
ok(counts.unprofiledKnown === 581, 'unprofiled known 1128 - 547 = 581');
ok(counts.bySource['src/provider-sweep-20261231.ts'] === 128, 'sweep profiles 128');
ok(counts.bySource['src/fallback-feeds-20261231.ts'] === 1, 'fallback profiles 1 (5 finds already sweep rows, profiled once)');
ok(counts.bySource['src/keyless-420-registry.ts'] === 42, 'last keyless-420 profiles 42');
ok(rows.some(r => r.name === 'FlyItalyADSB' && r.state === 'NOT_CONNECTED'), 'FlyItalyADSB NOT_CONNECTED, key tap owed');
ok(new Set(rows.map(r => r.id)).size === rows.length, 'ids unique');
ok(new Set(rows.map(r => r.name.toLowerCase())).size === rows.length, 'names unique');
ok(mod.BATCH4_NEAR_DUP_SKIPPED.length === 5, '5 near-duplicates skipped, not profiled twice');
ok(rows.every(r => r.state === 'CATALOG' || r.state === 'NOT_CONNECTED'), 'states CATALOG/NOT_CONNECTED only');
ok(rows.every(r => r.fallbacks[r.fallbacks.length - 1] === 'NO_DATA'), 'fallback ends NO_DATA');
ok(rows.filter(r => r.source === 'src/keyless-420-registry.ts').every(r => r.rateLimit === 'UNKNOWN'), 'keyless rateLimit UNKNOWN, never invented');
ok(!rows.some(r => /deepseek/i.test(r.name)), 'excluded provider absent');
ok(mod.connectorProfilesBatch4Problems().length === 0,
  'validator clean: ' + mod.connectorProfilesBatch4Problems().join(';'));
ok(rows.every(r => r.canExecute === false)
  && mod.CONNECTOR_PROFILES_BATCH4_EXECUTION === 'DISABLED'
  && mod.connectorProfilesBatch4CanExecute() === false, 'execution disabled');
ok(!/fetch\(|WebSocket\(|process\.env/.test(src), 'no network, no env read');
console.log(`\nconnector-profiles-batch4: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
