// Wave 17 test/CI/a11y/perf depth. Pins: retry pass = FLAKY_PASS
// never clean, quarantine = UNMEASURED (owner+expiry required),
// a11y waiver scoped+expiring (no wildcards, waiver != fix), perf
// samples below minimum = UNMEASURED, workflow diff PREP ONLY
// (.github/workflows carries no Wave 17 change).
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave17-ci-a11y-perf');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave17-ci-evidence-depth.ts', 'wave17-ci');
const now = 1_000_000;
check('clean pass', m.classifySuiteAttempts({ suite: 'a', attempts: ['PASS'] }, now).state === 'CLEAN_PASS');
check('retry pass = FLAKY_PASS, failed attempt counted', (() => { const v = m.classifySuiteAttempts({ suite: 'a', attempts: ['FAIL', 'PASS'] }, now); return v.state === 'FLAKY_PASS' && v.failedAttempts === 1; })());
check('final FAIL = FAIL', m.classifySuiteAttempts({ suite: 'a', attempts: ['PASS', 'FAIL'] }, now).state === 'FAIL');
check('skipped only = UNMEASURED', m.classifySuiteAttempts({ suite: 'a', attempts: ['SKIPPED_UNMEASURED'] }, now).state === 'UNMEASURED');
check('no attempts = UNMEASURED', m.classifySuiteAttempts({ suite: 'a', attempts: [] }, now).state === 'UNMEASURED');
check('quarantine owned+unexpired = UNMEASURED not fixed', m.classifySuiteAttempts({ suite: 'a', attempts: ['FAIL'], quarantined: true, quarantineOwner: 'daniel', quarantineExpiresAtMs: now + 1000 }, now).state === 'UNMEASURED');
check('quarantine without owner/expiry = INVALID', m.classifySuiteAttempts({ suite: 'a', attempts: [], quarantined: true }, now).state === 'INVALID');
check('expired quarantine = INVALID', m.classifySuiteAttempts({ suite: 'a', attempts: [], quarantined: true, quarantineOwner: 'd', quarantineExpiresAtMs: now - 1 }, now).state === 'INVALID');
check('sweep all clean', m.classifySweepHonesty([{ suite: 'a', attempts: ['PASS'] }], now).state === 'ALL_CLEAN_PASS');
check('sweep with flake named, not all-clean', m.classifySweepHonesty([{ suite: 'a', attempts: ['FAIL', 'PASS'] }], now).state === 'PASS_WITH_FLAKES');
check('sweep with quarantine = INCOMPLETE_UNMEASURED', m.classifySweepHonesty([{ suite: 'a', attempts: ['PASS'] }, { suite: 'b', attempts: [], quarantined: true, quarantineOwner: 'd', quarantineExpiresAtMs: now + 9 }], now).state === 'INCOMPLETE_UNMEASURED');
check('sweep empty = INVALID', m.classifySweepHonesty([], now).state === 'INVALID');
const w = { rule: 'color-contrast', surface: 'globe', owner: 'daniel', expiresAtMs: now + 1000 };
check('waiver covers named rule+surface', m.waiverCovers(w, 'color-contrast', 'globe', now).covers === true);
check('waiver does not cover other surface', m.waiverCovers(w, 'color-contrast', 'earn', now).covers === false);
check('expired waiver covers nothing', m.waiverCovers({ ...w, expiresAtMs: now - 1 }, 'color-contrast', 'globe', now).covers === false);
check('wildcard waiver refused', m.waiverCovers({ ...w, rule: '*' }, 'color-contrast', 'globe', now).covers === false);
check('perf 1 sample = UNMEASURED', m.classifyPerfSamples([120]).state === 'UNMEASURED');
check('perf 5 samples measured median', (() => { const v = m.classifyPerfSamples([100, 110, 90, 105, 95]); return v.state === 'MEASURED' && v.medianMs === 100; })());
check('perf NaN = INVALID', m.classifyPerfSamples([1, 2, 3, 4, NaN]).state === 'INVALID');
const p = m.proposeWave17WorkflowDiff();
check('workflow diff PREP ONLY applied:false', p.applied === false && /PREP ONLY/.test(p.summary) && /specific yes/.test(p.requires));
const wf = readdirSync(path.join(WORKTREE, '.github/workflows')).map((f) => readFileSync(path.join(WORKTREE, '.github/workflows', f), 'utf8')).join('\n');
check('.github/workflows carries no Wave 17 change (not applied)', !/wave17|--shard/.test(wf));
const doc = read('docs/WAVE17-CI-WORKFLOW-DIFF-PREP-2026-12-16.md');
check('doc: NOT APPLIED + FLAKY_PASS + UNMEASURED', doc.includes('NOT APPLIED') && doc.includes('FLAKY_PASS') && doc.includes('UNMEASURED'));
check('no fetch during suite', fetchCalls === 0);
finish(report());
