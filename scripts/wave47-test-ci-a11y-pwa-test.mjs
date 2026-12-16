// Wave47 test/CI/a11y/PWA: sweep partition exact, skipped UNMEASURED never passed, CI prep not applied, a11y/perf/PWA measured-only; execution DISABLED.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wave47-test-ci-a11y-pwa.ts', 'w47');
const { check, report } = makeChecks('wave47-test-ci-a11y-pwa');
const honest = {
  sweep: { discovered: 385, passed: 385, failed: 0, skippedUnmeasured: 0, claimedAllPassed: true },
  discoveredSuites: ['a-test', 'b-test', 'c-test', 'd-test'],
  shards: [['a-test', 'b-test'], ['c-test', 'd-test']],
  ciClaim: { claimedGreen: true, runId: 'run-1', runHeadSha: 'abc1234', claimedHeadSha: 'abc1234', conclusion: 'success' },
  a11y: { checkRan: true, total: 0, bySeverity: { serious: 0, moderate: 0 } },
  perfSamplesMs: Array.from({ length: 20 }, (_, i) => 100 + i),
  pwa: { shellVersion: 'v1', precacheVersion: 'v1', persistedMeasured: true },
};
const c = W.censusWave47(honest);
check('sweep MEASURED_ALL_PASSED exact partition', c.sweep.state === 'MEASURED_ALL_PASSED');
check('shard plan COMPLETE_PLAN disjoint union', c.shardPlan.state === 'COMPLETE_PLAN');
check('CI proposal PREP_ONLY not applied, owner yes required', c.ciProposal.applied === false && c.ciProposal.status === 'PREP_ONLY_NOT_APPLIED' && c.ciProposal.requiresOwnerYes === true);
check('CI green measured only with exact-head run evidence', c.ciClaim.state === 'MEASURED_GREEN' && W.censusWave47({ ciClaim: { claimedGreen: true } }).ciClaim.state === 'UNVERIFIED' && W.censusWave47({ ciClaim: { ...honest.ciClaim, runHeadSha: 'other' } }).ciClaim.state === 'STALE_HEAD');
check('a11y measured zero only when check ran', c.a11y.state === 'MEASURED_ZERO' && W.censusWave47({ a11y: { checkRan: false, total: 0, bySeverity: {} } }).a11y.state === 'UNMEASURED');
check('perf p75 measured at 20 samples, unmeasured below', c.perf.state === 'MEASURED' && c.perf.p75Ms !== null && W.censusWave47({ perfSamplesMs: [42] }).perf.state === 'UNMEASURED');
check('PWA matched+persisted measured; unknown never up-to-date', c.pwa.versionState === 'MATCHED_MEASURED' && c.pwa.persistenceClaim === 'MEASURED_PERSISTED' && W.censusWave47({ pwa: {} }).pwa.versionState === 'UNKNOWN');
check('skipped suites INCOMPLETE_UNMEASURED, all-passed claim INVALID', W.classifySweep47({ discovered: 10, passed: 9, failed: 0, skippedUnmeasured: 1 }).state === 'INCOMPLETE_UNMEASURED' && W.classifySweep47({ discovered: 10, passed: 9, failed: 0, skippedUnmeasured: 1, claimedAllPassed: true }).state === 'INVALID');
check('failures measured not green; partition mismatch and 0/0 INVALID', W.classifySweep47({ discovered: 10, passed: 9, failed: 1, skippedUnmeasured: 0 }).state === 'MEASURED_WITH_FAILURES' && W.classifySweep47({ discovered: 10, passed: 9, failed: 0, skippedUnmeasured: 0 }).state === 'INVALID' && W.classifySweep47({ discovered: 0, passed: 0, failed: 0, skippedUnmeasured: 0 }).state === 'INVALID');
check('no counts UNMEASURED, nothing claimed', W.classifySweep47({}).state === 'UNMEASURED' && W.censusWave47({}).sweep.state === 'UNMEASURED');
check('shard double-count / unassigned named', W.censusWave47({ discoveredSuites: ['a', 'b'], shards: [['a'], ['a']] }).shardPlan.state === 'INVALID' && W.censusWave47({ discoveredSuites: ['a', 'b'], shards: [['a']] }).shardPlan.state === 'INCOMPLETE_UNMEASURED');
check('envelope DISABLED/false; honest violations empty', c.execution === 'DISABLED' && c.canExecute === false && W.WAVE47_EXECUTION === 'DISABLED' && W.wave47Violations(honest).length === 0, W.wave47Violations(honest).join(','));
check('PWA skew old shell; waiting without reload not updated', (() => { const x = W.censusWave47({ pwa: { shellVersion: 'v2', precacheVersion: 'v1', updateWaiting: true, skipWaitingClaimed: true, reloadMeasured: false, usageEstimateBytes: 123 } }).pwa; return x.versionState === 'SKEW_OLD_SHELL' && x.updateState === 'WAITING_OLD_SHELL' && x.persistenceClaim === 'UNMEASURED'; })());
check('deterministic + source registers/fetches nothing', JSON.stringify(W.censusWave47(honest)) === JSON.stringify(c) && !/fetch\(|serviceWorker|WebSocket/.test(readFileSync('src/wave47-test-ci-a11y-pwa.ts', 'utf8')));
finish(report());
