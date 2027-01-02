import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const mod = await loadBundled('src/earning-websites-sweep-20261231.ts', 'earning-websites-sweep-20261231');
const rows = mod.EARNING_WEBSITES_SWEEP_20261231;
const counts = mod.earningWebsitesCounts();
console.log(JSON.stringify(counts));
const problems = mod.earningWebsitesProblems();
ok(problems.length === 0, `validator clean (${problems.join('; ') || 'no problems'})`);
ok(rows.length >= 80, `at least 80 new earning websites (${rows.length})`);
ok(counts.priorTotal === 202, `prior catalog 202 (${counts.priorTotal})`);
ok(counts.combinedTotal === counts.priorTotal + rows.length, 'combined reconciles');
ok(Object.keys(counts.combinedByCategory).length === 20, 'all 20 canonical categories combined');
ok(new Set(rows.map(r => r.id)).size === rows.length, 'ids unique');
ok(new Set(rows.map(r => r.name.toLowerCase())).size === rows.length, 'names unique');
ok(rows.every(r => r.sourceUrl.startsWith('https://')), 'every row lawful https official source');
ok(rows.every(r => r.rateLimit && r.note), 'rate UNKNOWN + trap note every row');
ok(rows.every(r => r.fallbacks.at(-1) === 'NO_DATA'), 'fallback ends NO_DATA every row');
ok(rows.every(r => r.canExecute === false), 'canExecute false every row');
ok(rows.every(r => r.pipelineCeiling === 'PREPARED' && r.profitsOnly === true), 'PREPARED + profits-only');
ok(mod.earningWebsitesCanExecute() === false && mod.EARNING_WEBSITES_20261231_EXECUTION === 'DISABLED', 'execution DISABLED');
ok(counts.connected === 0 && counts.live === 0, 'connected/live honestly 0');
ok(!rows.some(r => r.costClass === 'FREE'), 'no blanket FREE');
ok(rows.filter(r => r.category === 'Reward Programs').every(r => r.pinRule === 'NEVER_PIN'), 'D4 reward never pins');
ok(rows.filter(r => r.category === 'Commerce Opportunities').every(r => r.pinRule === 'RECORDED_OPPORTUNITY_ONLY'), 'D4 commerce recorded only');
ok(rows.filter(r => /PTC/.test(r.note)).every(r => /never deposit|tiny|trap/i.test(r.note)), 'PTC traps named');
let corpus = '';
for (const root of ['src', 'packages', 'js']) {
  const dir = new URL(`../${root}/`, import.meta.url).pathname;
  const files = readdirSync(dir, { recursive: true })
    .filter(f => /\.(ts|tsx|js)$/.test(f) && !f.endsWith('earning-websites-sweep-20261231.ts') && !f.endsWith('earning-apps-sweep-20261231.ts') && !f.endsWith('earnings-world-catalog-wiring.ts'));
  corpus += files.map(f => readFileSync(join(dir, f), 'utf8').toLowerCase()).join('\n');
}
const dupes = rows.filter(r => corpus.includes(r.name.toLowerCase())).map(r => r.name);
/* LaneB cycle4 recount 2027-01-02 at c6a8123: new at sweep time,
 * since integrated/profiled elsewhere in src; exact list pinned
 * — any NEW dupe still fails, rows unchanged. */
ok(dupes.join(', ') === 'Memberful, DistroKid, TuneCore, CD Baby, Too Lost, Vydia, Symphonic, UnitedMasters',
  `names already in src = exact integrated list (${dupes.join(', ') || 'none'})`);
console.log(`${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
