// Wave61 test/CI-prep/a11y/perf/PWA: claims vs measured evidence, sweep denominators agree, CI prep not applied, skipped/unknown never passed/current, execution DISABLED.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wave61-test-ci-a11y-perf-pwa.ts', 'w61');
const { check, report } = makeChecks('wave61-test-ci-a11y-perf-pwa');
const honest = {
  sweep: { discovered: 3, passed: 3, failed: 0, skippedUnmeasured: 0, claimedAllPassed: true },
  ciClaim: { claimedGreen: true, runId: 'run-1', runHeadSha: 'abc1234', claimedHeadSha: 'abc1234', conclusion: 'success' },
  a11y: { checkRan: true, total: 0, bySeverity: { serious: 0, moderate: 0 } },
  perfSamplesMs: Array.from({ length: 20 }, (_, i) => 100 + i),
  pwa: { shellVersion: 'v1', precacheVersion: 'v1', persistedMeasured: true },
  evidence54: {
    suites: [{ name: 'a', state: 'PASSED_MEASURED' }, { name: 'b', state: 'PASSED_MEASURED' }, { name: 'c', state: 'PASSED_MEASURED' }],
    ci: [{ workflow: 'f4', state: 'GREEN_MEASURED', secretScanClean: true }],
    pwa: { state: 'CURRENT_MEASURED' },
  },
  bundleBytes: 900, bundleBudgetBytes: 1000,
  claims: { allPassedClaimed: true, ciGreenClaimed: true, a11yZeroClaimed: true, pwaCurrentClaimed: true, bundleWithinBudgetClaimed: true },
};
const c = W.censusWave61(honest);
check('honest claims all CONSISTENT_MEASURED, no defects, bundle measured within', c.claimPartition.CONSISTENT_MEASURED === 5 && c.defects.length === 0 && c.bundle.state === 'MEASURED_WITHIN_BUDGET');
check('CI prep PREP_ONLY not applied owner-yes; envelope DISABLED/false', c.wave47.ciProposal.applied === false && c.wave47.ciProposal.status === 'PREP_ONLY_NOT_APPLIED' && c.execution === 'DISABLED' && c.canExecute === false && W.WAVE61_EXECUTION === 'DISABLED');
check('honest violations empty', W.wave61Violations(honest).length === 0, W.wave61Violations(honest).join(','));
check('skipped suite: all-passed claim REFUSED, skipped named UNMEASURED', (() => { const x = W.censusWave61({ sweep: { discovered: 3, passed: 2, failed: 0, skippedUnmeasured: 1 }, evidence54: { suites: [{ name: 'a', state: 'PASSED_MEASURED' }, { name: 'b', state: 'PASSED_MEASURED' }, { name: 'route-smoke', state: 'SKIPPED_UNMEASURED' }] }, claims: { allPassedClaimed: true } }); return x.claimPartition.REFUSED_CONTRADICTS_EVIDENCE === 1 && x.wave47.sweep.state === 'INCOMPLETE_UNMEASURED'; })());
check('sweep denominator/passed mismatch named as defects', (() => { const x = W.censusWave61({ sweep: { discovered: 398, passed: 398, failed: 0, skippedUnmeasured: 0 }, evidence54: { suites: [{ name: 'a', state: 'PASSED_MEASURED' }] } }); return x.defects.some((d) => d.startsWith('sweep-denominator-mismatch')) && x.defects.some((d) => d.startsWith('sweep-passed-mismatch')); })());
check('CI green refused beside red workflow or dirty secret scan; unmeasured without exact-head evidence', W.censusWave61({ evidence54: { ci: [{ workflow: 'f4', state: 'RED_MEASURED', secretScanClean: true }] }, claims: { ciGreenClaimed: true } }).claimPartition.REFUSED_CONTRADICTS_EVIDENCE === 1 && W.censusWave61({ evidence54: { ci: [{ workflow: 'f4', state: 'GREEN_MEASURED', secretScanClean: false }] }, claims: { ciGreenClaimed: true } }).claimPartition.REFUSED_CONTRADICTS_EVIDENCE === 1 && W.censusWave61({ claims: { ciGreenClaimed: true } }).claimPartition.UNMEASURED_CLAIM === 1);
check('a11y zero unmeasured when check did not run; refused when findings measured', W.censusWave61({ a11y: { checkRan: false, total: 0, bySeverity: {} }, claims: { a11yZeroClaimed: true } }).claimPartition.UNMEASURED_CLAIM === 1 && W.censusWave61({ a11y: { checkRan: true, total: 2, bySeverity: { serious: 2 } }, claims: { a11yZeroClaimed: true } }).claimPartition.REFUSED_CONTRADICTS_EVIDENCE === 1);
check('PWA current refused on skew, unmeasured on unknown', W.censusWave61({ pwa: { shellVersion: 'v2', precacheVersion: 'v1' }, evidence54: { pwa: { state: 'VERSION_SKEW' } }, claims: { pwaCurrentClaimed: true } }).claimPartition.REFUSED_CONTRADICTS_EVIDENCE === 1 && W.censusWave61({ claims: { pwaCurrentClaimed: true } }).claimPartition.UNMEASURED_CLAIM === 1);
check('bundle over-budget claim refused; no numbers = UNMEASURED bundle + claim', (() => { const x = W.censusWave61({ bundleBytes: 1500, bundleBudgetBytes: 1000, claims: { bundleWithinBudgetClaimed: true } }); const y = W.censusWave61({ claims: { bundleWithinBudgetClaimed: true } }); return x.bundle.state === 'MEASURED_OVER_BUDGET' && x.claimPartition.REFUSED_CONTRADICTS_EVIDENCE === 1 && y.bundle.state === 'UNMEASURED' && y.claimPartition.UNMEASURED_CLAIM === 1; })());
check('empty input: no claims, sweep UNMEASURED, violations empty', (() => { const x = W.censusWave61({}); return x.claimVerdicts.length === 0 && x.wave47.sweep.state === 'UNMEASURED' && W.wave61Violations({}).length === 0; })());
check('deterministic + source registers/fetches nothing', JSON.stringify(W.censusWave61(honest)) === JSON.stringify(c) && !/fetch\(|serviceWorker|WebSocket/.test(readFileSync('src/wave61-test-ci-a11y-perf-pwa.ts', 'utf8')));
finish(report());
