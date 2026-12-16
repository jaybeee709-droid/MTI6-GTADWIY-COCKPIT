// Wave 33 a11y findings / perf percentile / PWA skew honesty.
// Pins: zero findings only when the check ran; severity sums
// must reconcile; p75 needs >=20 finite samples (one sample is
// not a percentile); shell/precache skew = old shell running,
// unknown version never "up to date"; waiting update without
// measured reload is not "updated"; persistence measured only
// from persisted(), never from a usage estimate.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave33-a11y-perf-pwa');
const m = await loadBundled('src/wave33-test-ci-a11y-pwa-gates.ts', 'w33-gates');

check('a11y zero only when check ran; unrun -> UNMEASURED',
  m.classifyA11yFindings33({ checkRan: true, total: 0, bySeverity: { critical: 0, serious: 0 } }).state === 'MEASURED_ZERO'
  && m.classifyA11yFindings33({ checkRan: false, total: 0, bySeverity: {} }).state === 'UNMEASURED'
  && m.classifyA11yFindings33({}).state === 'UNMEASURED');
check('a11y findings measured; unreconciled sums INVALID',
  m.classifyA11yFindings33({ checkRan: true, total: 3, bySeverity: { critical: 1, serious: 2 } }).state === 'MEASURED_FINDINGS'
  && m.classifyA11yFindings33({ checkRan: true, total: 5, bySeverity: { critical: 1 } }).state === 'INVALID'
  && m.classifyA11yFindings33({ checkRan: true }).state === 'INVALID');

const samples = Array.from({ length: 20 }, (_, i) => (i + 1) * 10);
const p75 = m.classifyPerfPercentile33(samples);
check('p75 measured from 20 samples', p75.state === 'MEASURED' && p75.p75Ms === 150 && p75.sampleCount === 20);
check('too few / no samples -> UNMEASURED; garbage / wrong percentile INVALID',
  m.classifyPerfPercentile33([120]).state === 'UNMEASURED'
  && m.classifyPerfPercentile33([]).state === 'UNMEASURED'
  && m.classifyPerfPercentile33(null).p75Ms === null
  && m.classifyPerfPercentile33([...samples.slice(0, 19), -5]).state === 'INVALID'
  && m.classifyPerfPercentile33(samples, 95).state === 'INVALID');

check('matched versions MEASURED; skew = old shell; unknown != up to date',
  m.classifyPwaSkew33({ shellVersion: 'v9', precacheVersion: 'v9' }).versionState === 'MATCHED_MEASURED'
  && m.classifyPwaSkew33({ shellVersion: 'v8', precacheVersion: 'v9' }).versionState === 'SKEW_OLD_SHELL'
  && m.classifyPwaSkew33({ shellVersion: 'v9' }).versionState === 'UNKNOWN'
  && m.classifyPwaSkew33({}).versionState === 'UNKNOWN');
check('waiting + skip-waiting without reload != updated; with reload MEASURED',
  m.classifyPwaSkew33({ updateWaiting: true, skipWaitingClaimed: true }).updateState === 'WAITING_OLD_SHELL'
  && m.classifyPwaSkew33({ updateWaiting: true, skipWaitingClaimed: true, reloadMeasured: true }).updateState === 'UPDATED_MEASURED'
  && m.classifyPwaSkew33({}).updateState === 'UNMEASURED');
check('persistence only from persisted(); estimate alone UNMEASURED',
  m.classifyPwaSkew33({ persistedMeasured: true }).persistenceClaim === 'MEASURED_PERSISTED'
  && m.classifyPwaSkew33({ persistedMeasured: false }).persistenceClaim === 'MEASURED_NOT_PERSISTED'
  && m.classifyPwaSkew33({ usageEstimateBytes: 123456 }).persistenceClaim === 'UNMEASURED');
check('execution DISABLED constant', m.WAVE33_EXECUTION === 'DISABLED');
check('no fetch during suite', fetchCalls === 0);
finish(report());
