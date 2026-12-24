// Lane B CI verification registry/classifier. Pins: exact full-SHA head
// matching (short/prefix rejected), exact workflow + branch, dated
// evidence required, local pass != GitHub green, stale head rejected,
// latest exact-head record decides, conflicts/too-old named honestly.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('all-lane-b-ci-verify');
const m = await loadBundled('src/all-lane-b-ci-verify.ts', 'all-lane-b-ci-verify');

const HEAD = 'a'.repeat(40);
const OLD = 'b'.repeat(40);
const NOW = '2026-12-23T18:00:00Z';
const gh = (extra = {}) => ({
  source: 'GITHUB_ACTIONS', workflowName: 'workforce-ci', headSha: HEAD,
  branch: 'development', status: 'completed', conclusion: 'success',
  observedAt: '2026-12-23T17:00:00Z', runId: '1', ...extra,
});
const q = (extra = {}) => ({ expectedHeadSha: HEAD, now: NOW, ...extra });

check('exact-head GitHub success -> GITHUB_GREEN_EXACT_HEAD, githubGreen true',
  (() => { const v = m.classifyCiVerification(q(), [gh()]); return v.state === 'GITHUB_GREEN_EXACT_HEAD' && v.githubGreen === true && /2026-12-23/.test(v.label); })());
check('uppercase full SHA still exact-matches (hex case only)',
  m.classifyCiVerification(q({ expectedHeadSha: HEAD.toUpperCase() }), [gh()]).state === 'GITHUB_GREEN_EXACT_HEAD');
check('short SHA query -> INVALID_QUERY, never green',
  m.classifyCiVerification(q({ expectedHeadSha: 'aaaaaaa' }), [gh()]).state === 'INVALID_QUERY');
check('short/prefix SHA evidence rejected even if prefix matches head',
  (() => { const v = m.classifyCiVerification(q(), [gh({ headSha: 'aaaaaaa' })]);
    return v.state === 'NO_EVIDENCE_UNMEASURED' && v.rejected[0].reasons.join(' ').includes('not a full 40-hex'); })());
check('stale head green -> STALE_HEAD_REJECTED for new head',
  m.classifyCiVerification(q(), [gh({ headSha: OLD })]).state === 'STALE_HEAD_REJECTED');
check('local pass at exact head -> LOCAL_ONLY_NOT_GITHUB_GREEN, githubGreen false',
  (() => { const v = m.classifyCiVerification(q(), [gh({ source: 'LOCAL', runId: undefined })]);
    return v.state === 'LOCAL_ONLY_NOT_GITHUB_GREEN' && v.githubGreen === false && /not GitHub green/.test(v.label); })());
check('local pass + stale GitHub green still not GitHub green, stale named',
  (() => { const v = m.classifyCiVerification(q(), [gh({ source: 'LOCAL' }), gh({ headSha: OLD })]);
    return v.state === 'LOCAL_ONLY_NOT_GITHUB_GREEN' && /stale-head/.test(v.label); })());
check('no evidence -> NO_EVIDENCE_UNMEASURED (not passed, not zero failures)',
  m.classifyCiVerification(q(), []).state === 'NO_EVIDENCE_UNMEASURED');
check('exact-head failure/timed_out -> GITHUB_RED_EXACT_HEAD',
  m.classifyCiVerification(q(), [gh({ conclusion: 'failure' })]).state === 'GITHUB_RED_EXACT_HEAD'
  && m.classifyCiVerification(q(), [gh({ conclusion: 'timed_out' })]).state === 'GITHUB_RED_EXACT_HEAD');
check('cancelled/skipped/neutral -> CONCLUSION_NOT_GREEN, only success is green',
  ['cancelled', 'skipped', 'neutral', 'action_required'].every(
    (c) => m.classifyCiVerification(q(), [gh({ conclusion: c })]).state === 'GITHUB_CONCLUSION_NOT_GREEN'));
check('in_progress exact head -> PENDING, not green',
  m.classifyCiVerification(q(), [gh({ status: 'in_progress', conclusion: null })]).state === 'GITHUB_PENDING_EXACT_HEAD');
check('workflow-name mismatch rejected (other workflow green proves nothing)',
  m.classifyCiVerification(q(), [gh({ workflowName: 'work-ledger' })]).state === 'NO_EVIDENCE_UNMEASURED');
check('branch mismatch rejected (main green != development green)',
  m.classifyCiVerification(q(), [gh({ branch: 'main' })]).state === 'NO_EVIDENCE_UNMEASURED');
check('undated evidence rejected with named reason',
  (() => { const v = m.classifyCiVerification(q(), [gh({ observedAt: '' })]);
    return v.state === 'NO_EVIDENCE_UNMEASURED' && /dated evidence required/.test(v.rejected[0].reasons.join(' ')); })());
check('future-dated evidence rejected when clock supplied',
  m.classifyCiVerification(q(), [gh({ observedAt: '2026-12-24T17:00:00Z' })]).state === 'NO_EVIDENCE_UNMEASURED');
check('no clock supplied -> future-dating named UNMEASURED, not assumed',
  m.classifyCiVerification({ expectedHeadSha: HEAD }, [gh()]).reasons.join(' ').includes('UNMEASURED'));
check('latest exact-head record decides (rerun success supersedes failure)',
  m.classifyCiVerification(q(), [
    gh({ conclusion: 'failure', observedAt: '2026-12-23T16:00:00Z', runId: '1' }),
    gh({ conclusion: 'success', observedAt: '2026-12-23T17:00:00Z', runId: '2' }),
  ]).state === 'GITHUB_GREEN_EXACT_HEAD');
check('latest failure supersedes earlier success (no cherry-picking green)',
  m.classifyCiVerification(q(), [
    gh({ conclusion: 'success', observedAt: '2026-12-23T16:00:00Z', runId: '1' }),
    gh({ conclusion: 'failure', observedAt: '2026-12-23T17:00:00Z', runId: '2' }),
  ]).state === 'GITHUB_RED_EXACT_HEAD');
check('same-instant conflicting records -> CONFLICTING_EVIDENCE_UNMEASURED',
  m.classifyCiVerification(q(), [gh({ runId: '1' }), gh({ runId: '2', conclusion: 'failure' })]).state === 'CONFLICTING_EVIDENCE_UNMEASURED');
check('maxAgeDays: old exact-head green -> EVIDENCE_TOO_OLD_REJECTED',
  m.classifyCiVerification(q({ maxAgeDays: 1 }), [gh({ observedAt: '2026-12-20T17:00:00Z' })]).state === 'EVIDENCE_TOO_OLD_REJECTED');
check('completed with null conclusion is invalid evidence',
  m.validateCiEvidence(gh({ conclusion: null }), NOW).length > 0);

// Registry
let reg = m.emptyCiRegistry();
check('recorded evidence ships empty — nothing fabricated from short SHAs',
  m.RECORDED_CI_EVIDENCE.length === 0 && reg.entries.length === 0);
const add1 = m.addCiEvidence(reg, gh(), NOW); reg = add1.registry;
check('registry accepts valid dated exact evidence', add1.accepted === true && reg.entries.length === 1);
const dup = m.addCiEvidence(reg, gh(), NOW);
check('registry dedupes identical entry', dup.duplicate === true && dup.registry.entries.length === 1);
const bad = m.addCiEvidence(reg, gh({ headSha: 'abc1234', runId: '9' }), NOW);
check('registry rejects short-SHA entry with reasons', bad.accepted === false && bad.reasons.length > 0 && bad.registry.entries.length === 1);
check('classifyFromRegistry green only via registry GitHub evidence',
  m.classifyFromRegistry(reg, q()).state === 'GITHUB_GREEN_EXACT_HEAD'
  && m.classifyFromRegistry(reg, q({ expectedHeadSha: OLD })).state === 'STALE_HEAD_REJECTED');
const census = m.censusCiVerdicts(reg, [q(), q({ expectedHeadSha: OLD })]);
check('census counts queried heads only, labelled as such',
  census.queried === 2 && census.byState.GITHUB_GREEN_EXACT_HEAD === 1
  && census.byState.STALE_HEAD_REJECTED === 1 && /unqueried heads UNMEASURED/.test(census.label));

const gate = m.ciVerifyGate();
check('gate: execution DISABLED, workflow diff PREP_ONLY, local!=green, stale!=new',
  gate.execution === 'DISABLED' && gate.workflowDiffApplied === false
  && gate.workflowDiffStatus === 'PREP_ONLY_NOT_APPLIED'
  && gate.localPassIsGithubGreen === false && gate.staleHeadCountsForNewHead === false
  && gate.workflowName === 'workforce-ci' && gate.branch === 'development');

const src = readFileSync(path.join(WORKTREE, 'src/all-lane-b-ci-verify.ts'), 'utf8');
check('source builds on ci-gate-depth, no fetch/fs/execution path',
  src.includes("from './ci-gate-depth.ts'") && !/fetch\(|node:fs|canExecute|child_process/.test(src));
check('expected workflow name matches workforce-ci.yml name:',
  readFileSync(path.join(WORKTREE, '.github/workflows/workforce-ci.yml'), 'utf8').includes('name: workforce-ci'));
check('no fetch calls made', fetchCalls === 0);

report();
finish('all-lane-b-ci-verify');
