import { readFileSync } from 'node:fs';
import { loadBundled, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log(`${c ? 'PASS' : 'FAIL'}: ${m}`); };
const mod = await loadBundled('src/earnings-world-catalog-wiring.ts', 'earnings-world-catalog-wiring');
const rows = mod.EARNINGS_WORLD_CATALOG;
const counts = mod.earningsWorldCatalogCounts();
console.log(JSON.stringify(counts));
ok(mod.earningsWorldCatalogProblems().length === 0, 'validator clean');
ok(counts.total === 466 && counts.sweep1 === 94 && counts.sweep2 === 108,
  `total = 94 + 108 + apps/websites deduped (${counts.total})`);
ok(counts.categories === 20
  && Object.keys(counts.byCategory).length === 20
  && Object.values(counts.byCategory).every((v) => v >= 3),
  'all canonical 20 filled >=3 with counts');
ok(Object.values(counts.byCategory).reduce((a, b) => a + b, 0) === counts.total,
  'category counts sum to total');
ok(new Set(rows.map((r) => r.name.toLowerCase())).size === counts.total, 'names unique, no dupes');
ok(rows.every((r) => r.sourceUrl.startsWith('https://')), 'official https link every row');
ok(rows.every((r) => r.note && r.pinRule && r.pipelineCeiling === 'PREPARED'),
  'trap + D4 + PREPARED every row');
ok(rows.every((r) => r.state === 'CATALOG' || r.state === 'NOT_CONNECTED'),
  'honest states only');
ok(counts.connected === 0 && counts.live === 0, 'connected/live honestly 0');
ok(mod.earningsWorldCatalogCanExecute() === false
  && mod.EARNINGS_WORLD_CATALOG_EXECUTION === 'DISABLED', 'execution DISABLED');
ok(mod.EARNINGS_WORLD_CATALOG_PAYOUT_LABEL.includes('no amount promised'),
  'payout label promises no amount');
const gig = mod.filterEarningsWorldCatalog(rows, 'Gig Economy Opportunities', '');
ok(gig.length === counts.byCategory['Gig Economy Opportunities']
  && gig.every((r) => r.pinRule === 'PLACE_BOUND'), 'filter by category + D4 gig place-bound');
const cash = mod.filterEarningsWorldCatalog(rows, 'Cashback', '');
ok(cash.length > 0 && cash.every((r) => r.pinRule === 'NEVER_PIN'), 'D4 cashback never pins');
const q = mod.filterEarningsWorldCatalog(rows, 'ALL', rows[0].name);
ok(q.some((r) => r.name === rows[0].name), 'search finds by name');
ok(mod.filterEarningsWorldCatalog(rows, 'ALL', 'zzz-no-match-zzz').length === 0,
  'search no-match honest empty');
const merged = mod.mergeEarningCatalogRows(rows, [rows[0], { ...rows[0], name: 'Future Apps Module Row' }]);
ok(merged.length === counts.total + 1, 'merge extra apps/websites rows dedupes by name');
const panel = readFileSync('src/worlds/EarningSourcesPanel.tsx', 'utf8');
const world = readFileSync('src/worlds/EarningsWorld.tsx', 'utf8');
ok(world.includes('<EarningSourcesPanel />'), 'mounted in existing EarningsWorld');
ok(panel.includes('SweepCatalogSection') && panel.includes('<SweepCatalogSection />'),
  'wired inside existing EarningSourcesPanel, no disconnected card');
ok(panel.includes('EARNINGS_WORLD_CATALOG') && panel.includes('filterEarningsWorldCatalog'),
  'panel imports catalog + filter');
ok(panel.includes('connected 0, live 0') && panel.includes('PREPARED')
  && panel.includes('Trap:') && panel.includes('Official site'),
  'panel shows honest 0 / PREPARED / trap / official link');
ok(!panel.includes('#32D74B'), 'no green profits claim in panel wiring');
console.log(`earnings-world-wiring: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
