import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const mod = await loadBundled('src/earning-apps-sweep-20261231.ts', 'earning-apps-sweep-20261231');
const rows = mod.EARNING_APPS_SWEEP_20261231;
const counts = mod.earningAppsCounts();
console.log(JSON.stringify(counts));
const problems = mod.earningAppsProblems();
ok(problems.length === 0, `validator clean (${problems.join('; ') || 'no problems'})`);
ok(rows.length >= 80, `at least 80 new earning apps (${rows.length})`);
ok(counts.priorCatalogTotal === 202, `prior catalog 202 (${counts.priorCatalogTotal})`);
ok(counts.combinedTotal === 202 + rows.length, 'combined catalog reconciles');
ok(new Set(rows.map(r => r.id)).size === rows.length, 'ids unique');
ok(new Set(rows.map(r => r.name.toLowerCase())).size === rows.length, 'names unique');
ok(rows.every(r => r.sourceUrl.startsWith('https://')), 'every row lawful https official source');
ok(rows.every(r => r.platforms && r.payoutMethod && r.note && r.rateLimit),
  'platform + payout + trap + rate UNKNOWN every row');
ok(counts.android >= 50 && counts.ios >= 50 && counts.web >= 30,
  `platform coverage android ${counts.android} ios ${counts.ios} web ${counts.web}`);
ok(rows.every(r => r.fallbacks.at(-1) === 'NO_DATA'), 'fallback ends NO_DATA every row');
ok(rows.every(r => r.canExecute === false), 'canExecute false every row');
ok(rows.every(r => r.pipelineCeiling === 'PREPARED' && r.profitsOnly === true),
  'PREPARED ceiling + profits-only every row');
ok(mod.earningAppsCanExecute() === false
  && mod.EARNING_APPS_20261231_EXECUTION === 'DISABLED', 'execution DISABLED');
ok(rows.every(r => r.state === 'CATALOG'), 'honest CATALOG every row');
ok(counts.connected === 0 && counts.live === 0, 'connected/live honestly 0');
ok(!rows.some(r => r.costClass === 'FREE'), 'no blanket FREE cost class');
ok(rows.filter(r => r.category === 'Gig Economy Opportunities')
  .every(r => r.pinRule === 'PLACE_BOUND'), 'D4 gig place-bound');
ok(rows.filter(r => r.category === 'Cashback' || r.category === 'Survey Opportunities')
  .every(r => r.pinRule === 'NEVER_PIN'), 'D4 cashback/survey never pin');
ok(rows.filter(r => r.category === 'Commerce Opportunities')
  .every(r => r.pinRule === 'RECORDED_OPPORTUNITY_ONLY'),
  'D4 commerce recorded-opportunity only');
ok(rows.some(r => /STAKE LOSS/.test(r.note)), 'stake-loss trap named');
ok(rows.some(r => /residential proxy/.test(r.note)), 'bandwidth/data trap named');
// dedupe vs whole src+packages+js tree (excluding this file)
let corpus = '';
for (const root of ['src', 'packages', 'js']) {
  const dir = new URL(`../${root}/`, import.meta.url).pathname;
  const files = readdirSync(dir, { recursive: true })
    .filter(f => /\.(ts|tsx|js)$/.test(f)
      && !f.endsWith('earning-apps-sweep-20261231.ts') && !f.endsWith('earning-websites-sweep-20261231.ts') && !f.endsWith('earnings-world-catalog-wiring.ts'));
  corpus += files.map(f => readFileSync(join(dir, f), 'utf8').toLowerCase()).join('\n');
}
const dupes = rows.filter(r => corpus.includes(r.name.toLowerCase())).map(r => r.name);
/* LaneB cycle4 recount 2027-01-02 at c6a8123 (was LaneD2 2027-01-01 c32cb4ef): new at sweep time, since
 * integrated/profiled elsewhere; exact list pinned, new dupe fails. */
ok(dupes.join(', ') === 'Getaround, Jiji, Gumtree, Kleinanzeigen',
  `names already in src = exact integrated list (${dupes.join(', ') || 'none'})`);
console.log(`${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
