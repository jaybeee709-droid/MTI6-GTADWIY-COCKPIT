// Camera sweep dedupe 2026-12-31. Plain node, no install.
import * as D from '../src/camera-sweep-dedupe-20261231.ts';
import { CAMERA_SOURCE_SWEEP_20261231 } from '../src/camera-source-sweep-20261231.ts';
import { WORLD_CAM_ROWS } from '../src/research2928-worldcams.ts';
let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'PASS' : 'FAIL') + ': ' + m); };
const counts = D.cameraSweepDedupeCounts();
console.log(JSON.stringify(counts));
const row = (id) => D.CAMERA_SWEEP_DEDUPE_20261231.find((r) => r.sweepId === id);

ok(D.cameraSweepDedupeProblems().length === 0, 'validator clean');
ok(counts.sweepTotal === 68 && CAMERA_SOURCE_SWEEP_20261231.length === 68,
  'all 68 sweep rows classified');
ok(counts.catalogTotal === 179 && WORLD_CAM_ROWS.length === 179,
  'catalog 179 derived');
ok(counts.gapTotal === 129, '129 gap countries derived');
ok(counts.byVerdict.NEW + counts.byVerdict.DUPLICATE
  + counts.byVerdict.VARIANT === 68, 'verdicts sum to 68');
ok(counts.gapCovered + counts.gapRemaining === 129,
  'gap covered + remaining = 129');
ok(counts.countriesWithNamedSourceAfter + counts.gapRemaining === 179,
  'named-source after + remaining = 179');
ok(D.CAMERA_GAP_REMAINING.length === counts.gapRemaining
  && D.CAMERA_GAP_COVERED_BY_SWEEP.length === counts.gapCovered,
  'covered/remaining named lists match counts');
ok(counts.gapTrafficCovered <= counts.gapCovered
  && counts.gapTrafficCoveredCountries
    .every((c) => counts.gapCoveredCountries.includes(c)),
  'traffic-covered subset of gap-covered, honest');
ok(counts.connected === 0 && counts.live === 0,
  'sweep rows connected/live honestly 0');
ok(row('camsweep-001').verdict === 'DUPLICATE', 'SANRAL duplicate');
ok(row('camsweep-011').verdict === 'DUPLICATE', 'Hong Kong TD exact-URL duplicate');
ok(row('camsweep-003').verdict === 'NEW'
  && row('camsweep-003').catalogClass === 'NO_DATA_GAP', 'Nigeria LASTMA new gap fill');
ok(row('camsweep-031').verdict === 'VARIANT', 'Madrid via DGT variant, not duplicate');
ok(row('camsweep-005').catalogClass === 'NOT_IN_179'
  && !counts.gapCoveredCountries.includes('Mauritius'),
  'Mauritius not in 179, counts toward no gap');
ok(D.CAMERA_SWEEP_DEDUPE_20261231.every((r) => r.canExecute === false
  && r.fallback[r.fallback.length - 1] === 'NO_DATA'),
  'canExecute false, fallback ends NO_DATA');
ok(D.CAMERA_SWEEP_DEDUPE_EXECUTION === 'DISABLED'
  && D.CAMERA_SWEEP_DEDUPE_CAN_EXECUTE === false, 'execution DISABLED');
console.log(`${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
