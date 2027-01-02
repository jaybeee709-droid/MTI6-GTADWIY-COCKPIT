/* Lane D smart-next 2027-01-01: recounts the dated pins in
 * src/gap-fill-20270101.ts against the live catalogs (sweeps 1-12,
 * camera gap4, property base + regional fills), checks bucket sums,
 * trim-step ranking and unraised ceilings. Read-only; no build. */
import { readdirSync, readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('gap-fill-20270101');
const m = await loadBundled('src/gap-fill-20270101.ts', 'gap-fill-20270101');
const c = m.gapFill20270101Counts();
console.log(JSON.stringify(c));

check('validator clean', m.gapFill20270101Problems().length === 0);
check('execution DISABLED', m.GAP_FILL_20270101_EXECUTION === 'DISABLED'
  && m.gapFill20270101CanExecute() === false && c.connected === 0 && c.live === 0);

/* Sweeps: actual rows per file = pin, total 1430, names unique. */
let total = 0; const names = new Set(); let dup = 0;
for (const [file, pin] of m.SWEEP_ROWS_BY_FILE) {
  const mod = await loadBundled(`src/${file}`, `gf-${file}`);
  const arr = Object.values(mod).filter((v) => Array.isArray(v) && v.length
    && v[0] && typeof v[0] === 'object' && 'name' in v[0])
    .sort((a, b) => b.length - a.length)[0];
  check(`${file} rows = ${pin}`, arr.length === pin, `actual ${arr.length}`);
  total += arr.length;
  for (const r of arr) { const n = r.name.toLowerCase(); if (names.has(n)) dup++; names.add(n); }
}
check('sweep total 1430 claimed = actual', total === 1430 && c.sweepTotal === 1430);
check('sweep names unique (0 dup)', dup === 0 && names.size === 1430);
check('stale 830 = sweeps1-7 subtotal only',
  m.SWEEP_ROWS_BY_FILE.slice(0, 7).reduce((s, [, n]) => s + n, 0) === 830
  && m.SWEEP_STALE_PIN_830.stillPinnedIn.every((f) => readFileSync(f, 'utf8').includes('830')));

/* Suite sweep pin: measured discovered >= base pin (this suite adds
 * one); gap-audit 794 pin still present and stale. */
const discovered = readdirSync('scripts').filter((f) => /-tests?\.mjs$/.test(f)
  && f !== 'run-all-tests.mjs').length;
check(`suites discovered ${discovered} >= base pin (drifts as lanes land)`,
  discovered >= m.SUITE_SWEEP.discoveredAtBase);
check('gap-audit pin re-pinned 1062 = discovered (cycle5+step4 integrator recount)',
  readFileSync(m.SUITE_SWEEP.stalePinIn.split(' ')[0], 'utf8')
    .includes('sweepSuitesDiscovered !== 1062') && discovered === 1062);

/* Bundle: ceilings match bundle-budget.mjs, config shape as audited. */
const budget = readFileSync('scripts/bundle-budget.mjs', 'utf8');
for (const [env, kb] of [['MTI6_BUDGET_ENTRY_GZIP_KB', 665],
  ['MTI6_BUDGET_TOTAL_JS_GZIP_KB', 1680], ['MTI6_BUDGET_TOTAL_CSS_GZIP_KB', 16],
  ['MTI6_BUDGET_PRECACHE_JS_CSS_GZIP_KB', 680],
  ['MTI6_BUDGET_LARGEST_WORLD_CHUNK_GZIP_KB', 160],
  ['MTI6_BUDGET_WORLD_CHUNK_COUNT', 96]])
  check(`ceiling ${env}=${kb} unraised`, budget.includes(`budget('${env}', ${kb})`));
const vite = readFileSync('vite.config.ts', 'utf8');
check('vite: bundle step4 landed, hash grouping deleted + minChunkSize 320000 stands',
  !/group-\$\{h % 24\}/.test(vite) && /experimentalMinChunkSize: 320000/.test(vite));
check('vite: vendor-react leaf shipped (trim step 1)',
  /return 'vendor-react'/.test(vite));
check('trim steps ranked safe-first, vendor leaf before minChunkSize',
  m.BUNDLE_TRIM_STEPS[0].id === 'vendor-react-leaf'
  && m.BUNDLE_TRIM_STEPS.findIndex((s) => s.id === 'lower-min-chunk-size-stepwise') > 0);

/* Camera gap 53: bucket union = gap4 remaining list exactly. */
const g4 = await loadBundled('src/camera-gap4-20261231.ts', 'gf-gap4');
const g4c = g4.cameraGap4Counts();
check('gap4: 57 -> 53, trafficGapClosed 0, connected/live 0',
  g4c.gapRemainingBefore === 57 && g4c.gapRemainingAfter === 53
  && g4c.trafficGapClosed === 0 && g4c.connected === 0 && g4c.live === 0);
const bucketed = m.CAMERA_GAP_53_BUCKETS.flatMap((b) => [...b.countries]).sort();
check('camera buckets sum 53 and match gap4 list exactly',
  c.cameraGap === 53
  && JSON.stringify(bucketed) === JSON.stringify([...g4c.gapRemainingList].sort()));

/* Property: base 326 partition, fills cover 54/70, remaining 16. */
const pp = await loadBundled('src/property-platforms.ts', 'gf-pp');
const pt = pp.propertyPlatformCounts().totals;
check('property base 0/249/7/70 = 326',
  pt.wired === 0 && pt.catalog === 249 && pt.faded === 7 && pt.gap === 70 && pt.total === 326
  && pp.PROPERTY_GAP_COUNTRIES.length === 70);
const af = await loadBundled('src/property-africa-fill.ts', 'gf-af');
const la = await loadBundled('src/property-latam-fill.ts', 'gf-la');
const ap = await loadBundled('src/property-apac-fill.ts', 'gf-ap');
const eu = await loadBundled('src/property-europe-fill.ts', 'gf-eu');
const me = await loadBundled('src/property-me-fill.ts', 'gf-me');
const oc = await loadBundled('src/property-oceania-fill.ts', 'gf-oc');
check('regional fills validate clean',
  [af.validatePropertyAfricaFill, la.validatePropertyLatamFill,
   ap.validatePropertyApacFill, eu.validatePropertyEuropeFill,
   me.validatePropertyMeFill, oc.validatePropertyOceaniaFill]
    .every((f) => f().length === 0));
const remaining = [
  ...af.PROPERTY_AFRICA_REMAINING_GAPS.map((g) => g.country),
  ...la.PROPERTY_LATAM_REMAINING_GAPS.map((g) => g.country ?? g),
  ...ap.PROPERTY_APAC_REMAINING_GAPS.map((g) => g.country ?? g),
  ...oc.OCEANIA_GAP_ENTITIES.filter((g) => g.wasOriginalGap).map((g) => g.entity),
].sort();
check('remaining original property gaps = 16, matches model',
  remaining.length === 16
  && JSON.stringify(remaining) === JSON.stringify([...m.PROPERTY_GAP.remainingOriginalGaps].sort()),
  remaining.join(','));
check('filled 54 + remaining 16 = gap 70', c.propertyFilled + c.propertyRemaining === 70);
check('unmapped entity gaps 21 (EU 3 + Oceania 11 + LatAm 7)',
  eu.PROPERTY_EUROPE_GAP_COUNTRIES.length === 3
  && oc.OCEANIA_GAP_ENTITIES.filter((g) => !g.wasOriginalGap).length === 11
  && la.PROPERTY_LATAM_UNMAPPED_NOT_COUNTED.length === 7
  && c.propertyUnmapped === 21);
check('ME discrepancy flagged (fill gapBefore 3 vs base gap 2)',
  me.propertyMeCounts().gapBefore === 3
  && pp.propertyPlatformCounts().byRegion['Middle East'].gap === 2);
check('lawful candidates name official-link classes only, no scraping',
  m.PROPERTY_GAP.lawfulCandidates.every((s) => !/scrap/i.test(s))
  && pp.PROPERTY_PLATFORMS_NO_SCRAPING === true);

finish(report);
