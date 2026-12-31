import { readFileSync } from 'node:fs';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const src = readFileSync(new URL('../src/connector-profiles-batch5.ts', import.meta.url), 'utf8');
const mod = await loadBundled('src/connector-profiles-batch5.ts', 'connector-profiles-batch5');
const rows = mod.CONNECTOR_PROFILES_BATCH5;
const counts = mod.connectorProfilesBatch5Counts();
console.log(JSON.stringify(counts));
ok(rows.length === 285, `batch 5 exactly 285 (${rows.length})`);
ok(counts.combinedProfiles === 832, 'combined 547 + 285 = 832');
ok(counts.knownProviders === 1413, 'known 1128 + 285 = 1413');
ok(counts.skippedDuplicates === 0, 'zero duplicates vs prior/within by normalized name');
ok(counts.priorProfiles === 547, 'prior seed14+93+119+150+171 = 547');
ok(counts.combinedProfiles === 547 + rows.length, 'combined 547 + batch5');
ok(counts.profiledFromSeed === 418 && counts.unprofiledSeed === 581,
  '999 seed unchanged: 418 profiled, 581 unprofiled');
ok(counts.knownProviders === 1128 + rows.length,
  'known 1128 + batch5 new, denominators separate');
ok(counts.unprofiledKnown === 581,
  'known-unprofiled stays 581 seed remainder');
ok(rows.length + counts.skippedDuplicates === 123 + 68 + 94,
  'sweep2 123 + camera 68 + earning 94 reconciles with skipped duplicates');
ok((counts.bySource['src/provider-sweep2-20261231.ts'] ?? 0) <= 123
  && (counts.bySource['src/camera-source-sweep-20261231.ts'] ?? 0) <= 68
  && (counts.bySource['src/earning-source-sweep-20261231.ts'] ?? 0) <= 94,
  'per-source counts within sweep sizes');
ok(new Set(rows.map(r => r.id)).size === rows.length, 'ids unique');
ok(new Set(rows.map(r => r.name.toLowerCase())).size === rows.length, 'names unique');
ok(rows.every(r => r.state === 'CATALOG' || r.state === 'NOT_CONNECTED'),
  'states CATALOG/NOT_CONNECTED only');
ok(rows.every(r => r.fallbacks[r.fallbacks.length - 1] === 'NO_DATA'),
  'fallback ends NO_DATA');
ok(rows.filter(r => r.source === 'src/camera-source-sweep-20261231.ts')
  .every(r => r.rateLimit === 'UNKNOWN'),
  'camera rateLimit UNKNOWN, never invented');
ok(!rows.some(r => /deepseek/i.test(r.name)), 'excluded provider absent');
ok(mod.connectorProfilesBatch5Problems().length === 0,
  'validator clean: ' + mod.connectorProfilesBatch5Problems().join(';'));
ok(rows.every(r => r.canExecute === false)
  && mod.CONNECTOR_PROFILES_BATCH5_EXECUTION === 'DISABLED'
  && mod.connectorProfilesBatch5CanExecute() === false, 'execution disabled');
ok(!/fetch\(|WebSocket\(|process\.env/.test(src), 'no network, no env read');
console.log(`\nconnector-profiles-batch5: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
