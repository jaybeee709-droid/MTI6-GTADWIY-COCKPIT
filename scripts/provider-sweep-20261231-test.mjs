import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const mod = await loadBundled('src/provider-sweep-20261231.ts', 'provider-sweep-20261231');
const rows = mod.PROVIDER_SWEEP_20261231;
const counts = mod.providerSweep20261231Counts();
console.log(JSON.stringify(counts));
const problems = mod.providerSweep20261231Problems();
ok(problems.length === 0, `validator clean (${problems.join('; ') || 'no problems'})`);
ok(rows.length === 128, `exactly 128 new providers (${rows.length})`);
ok(mod.PROVIDER_SWEEP_SECTIONS.length === 12, '12 platform sections');
ok(mod.PROVIDER_SWEEP_SECTIONS.every(s => counts.bySection[s] > 0),
  'every section filled: ' + JSON.stringify(counts.bySection));
ok(new Set(rows.map(r => r.id)).size === rows.length, 'ids unique');
ok(new Set(rows.map(r => r.name.toLowerCase())).size === rows.length, 'names unique');
ok(rows.every(r => r.sourceUrl.startsWith('https://')), 'every row lawful https source');
ok(rows.every(r => r.rateLimit && r.note), 'rate limit sourced-or-UNKNOWN + note every row');
ok(rows.every(r => r.fallbacks.at(-1) === 'NO_DATA'), 'fallback ends NO_DATA every row');
ok(rows.every(r => r.canExecute === false), 'canExecute false every row');
ok(mod.providerSweep20261231CanExecute() === false
  && mod.PROVIDER_SWEEP_20261231_EXECUTION === 'DISABLED', 'execution DISABLED');
ok(rows.every(r => (r.authClass === 'B' || r.authClass === 'C')
  ? r.state === 'NOT_CONNECTED' : r.state === 'CATALOG'),
  'honest states: key/oauth NOT_CONNECTED, else CATALOG');
ok(!rows.some(r => r.costClass === 'FREE'), 'no blanket FREE cost class');
ok(counts.hookupMethodsUsed >= 10, `hookup methods varied (${counts.hookupMethodsUsed} of 113)`);
// dedupe vs whole src tree: name must not appear in any other src file
const srcDir = new URL('../src/', import.meta.url).pathname;
const files = readdirSync(srcDir, { recursive: true })
  .filter(f => /\.(ts|tsx)$/.test(f) && !f.endsWith('provider-sweep-20261231.ts') && !f.endsWith('fallback-feeds-20261231.ts') /* detail-verdict registry for the 5 relayed finds, same Dec31 batch */);
const corpus = files.map(f => readFileSync(join(srcDir, f), 'utf8').toLowerCase()).join('\n');
const dupes = rows.filter(r => corpus.includes(r.name.toLowerCase())).map(r => r.name);
/* LaneB cycle4 recount 2027-01-02 at c6a8123 (was LaneD2 2027-01-01 c32cb4ef): these names were new at sweep
 * time and have since been integrated/profiled elsewhere in src;
 * exact list pinned — any NEW dupe still fails. */
ok(dupes.join(', ') === 'Stadia Maps, Postcodes.io, SMHI Open Data, goldprice.dev, ExchangeRate.fun, Payhip, Z.ai, Vapi, Auth0, Logto, Unpaywall, OpenCitations, CEV-OS, Freesound, Radicale, Cal.com',
  `names already in src = exact integrated list (${dupes.join(', ') || 'none'})`);
for (const n of ['Stocks On Chain', 'CEV-OS', 'IPsum', 'ExchangeRate.fun', 'goldprice.dev'])
  ok(rows.some(r => r.name === n), `relayed find included: ${n}`);
console.log(`${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
