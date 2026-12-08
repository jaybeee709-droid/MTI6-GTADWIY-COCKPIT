// Workforce Builder test (Workstream D, PLAN §11).
//
// - Flow order enforced; merge path absent (no merge function
//   exists for a worker to call); main/production untouched;
//   secret-shaped value fails the gate; all 9 gates + CI gate run
//   and recorded; gate not run = UNMEASURED; builder-bots-
//   building-bots refused.
//
// Run:  node scripts/workforce-builder-test.mjs
// Exit code 0 = every check passed; 1 = at least one failed.

import {
  installLocalStorageShim,
  loadBundled,
  makeChecks,
  finish,
  freshPorts,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();

const ports = await loadBundled('src/workforce/ports.ts', 'ports');
const builder = await loadBundled('src/workforce/builder.ts', 'builder');

const { check, report } = makeChecks('workforce-builder');
const { ledger, audit } = freshPorts(ports);

check('build flow has 10 steps and no MERGE step', builder.BUILD_FLOW_STEPS.length === 10 && !builder.BUILD_FLOW_STEPS.includes('MERGE'));
check('no merge function exists in the Builder module', !('mergeBranch' in builder) && !('merge' in builder));
check('workspace classes are Control Plane sandbox + GitHub Actions only', JSON.stringify(builder.WORKSPACE_CLASSES) === JSON.stringify(['CONTROL_PLANE_SANDBOX', 'GITHUB_ACTIONS']));
check('static PWA is never an execution workspace', builder.workspaceClassFor('STATIC_PWA').error !== null);
check('main branch is refused', builder.validateBuilderBranch('main', 'task-x').valid === false);
check('direct push to development is refused', builder.validateBuilderBranch('development', 'task-x').valid === false);
check('one branch per task enforced', builder.validateBuilderBranch('other-branch', 'task-x').valid === false);
check('task branch itself is valid', builder.validateBuilderBranch('task-x', 'task-x').valid === true);

check('all 9 deterministic gates are defined', builder.BUILDER_GATES.length === 9);
check('CI gate is development-only with no auto-merge', builder.CI_GATE.branches.includes('development') && builder.CI_GATE.autoMerge === false);
check('gate not run = UNMEASURED, not passed', builder.evaluateGateRun('tests', []).overall === 'UNMEASURED');
check('gate with a FAIL record = FAIL', builder.evaluateGateRun('tests', [
  { check: 'harness', result: 'PASS', evidenceRef: 'ev-1', runAt: Date.now(), runBy: 'builder' },
  { check: 'suite', result: 'FAIL', evidenceRef: 'ev-2', runAt: Date.now(), runBy: 'builder' },
]).overall === 'FAIL');
check('gate with all PASS records = PASS', builder.evaluateGateRun('tests', [
  { check: 'harness', result: 'PASS', evidenceRef: 'ev-1', runAt: Date.now(), runBy: 'builder' },
]).overall === 'PASS');
check('secret-shaped value fails the build', (() => {
  const r = builder.secretScanFailsBuild(
    { note: 'x' },
    [['note', 'api_key=sk-live-abc123'], ['other', 'clean']],
  );
  return r.fails === true && r.field !== null;
})());
check('clean values pass the secret scan', builder.secretScanFailsBuild({ note: 'x' }, [['note', 'clean text']]).fails === false);

const mission = ledger.createWorkItem({
  kind: 'MISSION', title: 'Builder mission', objective: 'Build a thing.',
  originatingInstruction: 'Build a thing', instructionSource: 'DANIEL_DIRECT',
});
const job = builder.createBuilderJob(ledger, audit, {
  workId: mission.workId, branch: 'workforce-test-branch', workspaceClass: 'GITHUB_ACTIONS', actor: 'owner',
});
check('Builder job created from a Ledger mission', job.job !== null && job.error === null);
check('Builder job completion % is UNMEASURED, never zero', job.job.completionPercent.value === null && job.job.completionPercent.status.includes('UNMEASURED'));
check('Builder job starts at LEDGER_MISSION', job.job.step === 'LEDGER_MISSION');
check('flow steps run in order (no skipping)', builder.advanceBuilderJob(job.job, 'CODE', 'owner').error !== null);
const step2 = builder.advanceBuilderJob(job.job, 'OBJECTIVES', 'owner');
check('flow advances one step at a time', step2.error === null && step2.job.step === 'OBJECTIVES');
check('PR is not reviewable with no gate runs', builder.isPrReviewable([]).reviewable === false);
const allPass = builder.BUILDER_GATES.map((g) => builder.evaluateGateRun(g.id, [
  { check: g.id, result: 'PASS', evidenceRef: 'ev-1', runAt: Date.now(), runBy: 'builder' },
]));
check('PR is reviewable only when all 9 gates PASS', builder.isPrReviewable(allPass).reviewable === true);
check('builder-bots-building-bots is refused', builder.builderMayNotCreateWorkers().allowed === false);

finish(report());
