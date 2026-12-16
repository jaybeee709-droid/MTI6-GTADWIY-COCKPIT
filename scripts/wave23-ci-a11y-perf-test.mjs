// Wave 23 test/CI/a11y/perf depth. Pins: evidence bound to exact
// clean head + freshness window (wrong-commit/dirty/stale never a
// head pass, incomplete provenance UNMEASURED), a11y coverage
// denominator (untested surface x kind cells UNMEASURED, automated
// never fills manual kinds), perf regression only under matched
// conditions past the noise band, workflow diff PREP ONLY
// (.github/workflows carries no Wave 23 change).
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave23-ci-a11y-perf');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave23-ci-provenance-depth.ts', 'wave23-ci');
const now = 10_000_000;
const window = 3_600_000;
const good = { commitSha: 'a237276', worktreeClean: true, runner: 'local', measuredAtMs: now - 1000, verdict: 'PASS' };
check('fresh PASS on exact clean head = CURRENT_PASS', (() => { const v = m.classifyEvidenceProvenance(good, 'a237276', now, window); return v.state === 'CURRENT_PASS' && v.mayClaimHeadPassed === true && v.ageMs === 1000; })());
check('PASS on other commit = WRONG_COMMIT, no head claim', (() => { const v = m.classifyEvidenceProvenance({ ...good, commitSha: '2ec8ac9' }, 'a237276', now, window); return v.state === 'WRONG_COMMIT' && v.mayClaimHeadPassed === false; })());
check('dirty-tree PASS = DIRTY_TREE', m.classifyEvidenceProvenance({ ...good, worktreeClean: false }, 'a237276', now, window).state === 'DIRTY_TREE');
check('old PASS = STALE_EVIDENCE with age', (() => { const v = m.classifyEvidenceProvenance({ ...good, measuredAtMs: now - window - 1 }, 'a237276', now, window); return v.state === 'STALE_EVIDENCE' && v.ageMs === window + 1; })());
check('missing provenance = UNMEASURED', m.classifyEvidenceProvenance({ verdict: 'PASS' }, 'a237276', now, window).state === 'UNMEASURED');
check('unprobed clean state = UNMEASURED, never assumed clean', m.classifyEvidenceProvenance({ ...good, worktreeClean: null }, 'a237276', now, window).state === 'UNMEASURED');
check('future timestamp = INVALID', m.classifyEvidenceProvenance({ ...good, measuredAtMs: now + 1 }, 'a237276', now, window).state === 'INVALID');
check('fresh FAIL on head = CURRENT_FAIL', m.classifyEvidenceProvenance({ ...good, verdict: 'FAIL' }, 'a237276', now, window).state === 'CURRENT_FAIL');
check('fresh skipped on head = UNMEASURED not passed', m.classifyEvidenceProvenance({ ...good, verdict: 'SKIPPED_UNMEASURED' }, 'a237276', now, window).state === 'UNMEASURED');
const kinds = ['AUTOMATED_STATIC', 'KEYBOARD', 'SCREEN_READER'];
const partial = m.classifyA11yCoverage(['globe', 'earn'], kinds, { globe: kinds, earn: ['AUTOMATED_STATIC'] });
check('a11y partial coverage keeps denominator', partial.state === 'PARTIAL_UNMEASURED' && partial.measuredCells === 4 && partial.totalCells === 6);
check('a11y unmeasured cells named (automated != manual)', partial.unmeasuredCells.includes('earn:KEYBOARD') && partial.unmeasuredCells.includes('earn:SCREEN_READER'));
check('a11y full matrix = FULLY_MEASURED', m.classifyA11yCoverage(['globe'], kinds, { globe: kinds }).state === 'FULLY_MEASURED');
check('a11y empty denominator = INVALID', m.classifyA11yCoverage([], kinds, {}).state === 'INVALID');
check('a11y duplicate surfaces = INVALID', m.classifyA11yCoverage(['globe', 'globe'], kinds, {}).state === 'INVALID');
const cond = { deviceClass: 'galaxy-a14-5g', profile: 'default', networkThrottle: 'none', buildType: 'PRODUCTION' };
const run = (medianMs, conditions = cond) => ({ medianMs, conditions });
check('perf regression matched past noise band', m.classifyPerfRegression(run(1000), run(1200), 5).state === 'REGRESSION_MEASURED');
check('perf improvement matched past noise band', m.classifyPerfRegression(run(1000), run(900), 5).state === 'IMPROVEMENT_MEASURED');
check('perf delta inside noise band = NO_MEASURED_CHANGE', m.classifyPerfRegression(run(1000), run(1030), 5).state === 'NO_MEASURED_CHANGE');
check('perf mismatched device = INCOMPARABLE', m.classifyPerfRegression(run(1000), run(900, { ...cond, deviceClass: 'desktop' }), 5).state === 'INCOMPARABLE');
check('perf unrecorded conditions = INCOMPARABLE', m.classifyPerfRegression({ medianMs: 1000 }, run(900), 5).state === 'INCOMPARABLE');
check('perf missing baseline = UNMEASURED', m.classifyPerfRegression({}, run(900), 5).state === 'UNMEASURED');
check('perf NaN median = INVALID', m.classifyPerfRegression(run(NaN), run(900), 5).state === 'INVALID');
const p = m.proposeWave23WorkflowDiff();
check('workflow diff PREP ONLY applied:false', p.applied === false && p.status === 'PREP_ONLY_NOT_APPLIED' && p.requiresOwnerYes === true);
check('workflow prep names provenance + least privilege', p.summary.some((s) => /provenance/i.test(s)) && p.summary.some((s) => /contents: read/.test(s)));
const wf = readdirSync(path.join(WORKTREE, '.github/workflows')).map((f) => readFileSync(path.join(WORKTREE, '.github/workflows', f), 'utf8')).join('\n');
check('.github/workflows carries no Wave 23 change (not applied)', !/wave23/i.test(wf));
const doc = read('docs/WAVE23-CI-WORKFLOW-DIFF-PREP-2026-12-16.md');
check('doc: NOT APPLIED + STALE_EVIDENCE + UNMEASURED', doc.includes('NOT APPLIED') && doc.includes('STALE_EVIDENCE') && doc.includes('UNMEASURED'));
check('no fetch during suite', fetchCalls === 0);
finish(report());
