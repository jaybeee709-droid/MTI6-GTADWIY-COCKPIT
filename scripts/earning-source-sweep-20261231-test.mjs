import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const mod = await loadBundled('src/earning-source-sweep-20261231.ts', 'earning-source-sweep-20261231');
const rows = mod.EARNING_SOURCE_SWEEP_20261231;
const counts = mod.earningSweep20261231Counts();
console.log(JSON.stringify(counts));
const problems = mod.earningSweep20261231Problems();
ok(problems.length === 0, `validator clean (${problems.join('; ') || 'no problems'})`);
ok(rows.length >= 60, `at least 60 new earning sources (${rows.length})`);
ok(mod.EARNING_CANONICAL_20.length === 20, 'canonical 20 categories');
ok(mod.EARNING_CANONICAL_20.every(c => counts.byCategory[c] > 0),
  'every canonical category filled: ' + JSON.stringify(counts.byCategory));
ok(new Set(rows.map(r => r.id)).size === rows.length, 'ids unique');
ok(new Set(rows.map(r => r.name.toLowerCase())).size === rows.length, 'names unique');
ok(rows.every(r => r.sourceUrl.startsWith('https://')), 'every row lawful https official source');
ok(rows.every(r => r.rateLimit && r.note), 'rate sourced-or-UNKNOWN + trap note every row');
ok(rows.every(r => r.fallbacks.at(-1) === 'NO_DATA'), 'fallback ends NO_DATA every row');
ok(rows.every(r => r.canExecute === false), 'canExecute false every row');
ok(rows.every(r => r.pipelineCeiling === 'PREPARED' && r.profitsOnly === true),
  'PREPARED ceiling + profits-only every row');
ok(mod.earningSweep20261231CanExecute() === false
  && mod.EARNING_SWEEP_20261231_EXECUTION === 'DISABLED', 'execution DISABLED');
ok(rows.every(r => (r.authClass === 'B' || r.authClass === 'C')
  ? r.state === 'NOT_CONNECTED' : r.state === 'CATALOG'),
  'honest states: key/oauth NOT_CONNECTED, else CATALOG');
ok(counts.connected === 0 && counts.live === 0, 'connected/live honestly 0');
ok(!rows.some(r => r.costClass === 'FREE'), 'no blanket FREE cost class');
// D4 pin law spot checks
ok(rows.filter(r => r.category === 'Rental Opportunities')
  .every(r => r.pinRule === 'PLACE_BOUND'), 'D4 rental place-bound');
ok(rows.filter(r => r.category === 'Cashback')
  .every(r => r.pinRule === 'NEVER_PIN'), 'D4 cashback never pins');
ok(rows.filter(r => r.category === 'Freelance Opportunities')
  .every(r => r.pinRule === 'RECORDED_OPPORTUNITY_ONLY'),
  'D4 freelance recorded-opportunity only');
// dedupe vs whole src+packages+js tree (excluding this file)
let corpus = '';
for (const root of ['src', 'packages', 'js']) {
  const dir = new URL(`../${root}/`, import.meta.url).pathname;
  const files = readdirSync(dir, { recursive: true })
    .filter(f => /\.(ts|tsx|js)$/.test(f)
      && !f.endsWith('earning-source-sweep-20261231.ts'));
  corpus += files.map(f => readFileSync(join(dir, f), 'utf8').toLowerCase()).join('\n');
}
const dupes = rows.filter(r => corpus.includes(r.name.toLowerCase())).map(r => r.name);
/* LaneB cycle4 recount 2027-01-02 at c6a8123: new at sweep time,
 * since integrated/profiled elsewhere in src; exact list pinned
 * — any NEW dupe still fails, rows unchanged. */
ok(dupes.join(', ') === 'Podia, Skool Community',
  `names already in src = exact integrated list (${dupes.join(', ') || 'none'})`);
console.log(`${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
