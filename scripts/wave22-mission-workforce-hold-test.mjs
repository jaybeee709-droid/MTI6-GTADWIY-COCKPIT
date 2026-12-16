// Wave22 Mission/Workforce record HOLD: dispatch/worker/
// heartbeat/runtime claims in relayed mission records are named
// violations, never activity. Execution DISABLED.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const T = await loadBundled('src/workforce-truth.ts', 'w22-truth');
const { check, report } = makeChecks('wave22-mission-workforce-hold');
const clean = T.missionHoldClaimAudit([
  { id: 'm1', state: 'ACTIVE', principalId: 'tribe-judah', workerId: null, dispatchedAt: null, heartbeatAt: null, runtimeClaim: 'HOLD_WF_1A_3' },
  { id: 'm2', state: 'QUEUED', principalId: null, runtimeClaim: 'NOT_ACTIVATED' },
]);
check('clean HOLD records INTACT, workers unmeasured', clean.integrity === 'INTACT' && clean.dispatch === 'HOLD_WF_1A_3' && clean.workersMeasured === null && clean.runtimeActivation === 'NOT_ACTIVATED' && clean.canExecute === false);
const forged = T.missionHoldClaimAudit([
  { id: 'm1', state: 'ACTIVE', workerId: 'w-1', dispatchedAt: '2026-12-15T00:00:00Z', heartbeatAt: '2026-12-15T00:01:00Z', runtimeClaim: 'OPERATIONAL' },
  { id: 'm1', state: 'running', principalId: 'angel-michael' },
  { id: 'm3', state: 'QUEUED', principalId: 'star' },
  { id: ' ', state: 'DRAFT' },
]);
check('forged HOLD claims all named', forged.integrity === 'VIOLATIONS_FOUND' && forged.violations.length >= 8, forged.violations.join(';'));
for (const v of ['hold-workerid-claim:m1', 'hold-dispatched-claim:m1', 'hold-heartbeat-claim:m1', 'mission-principal-angel:m1', 'mission-principal-star:m3']) {
  check(`violation named: ${v}`, forged.violations.includes(v));
}
check('runtime-open claim named, not asserted', forged.violations.some((v) => v.startsWith('hold-runtime-claim:m1')));
check('claims never fill worker census', forged.workersMeasured === null && /unmeasured/.test(forged.line));
for (const line of ['dispatch resumed', 'the dispatch hold was lifted', 'workers were spawned', 'mission was dispatched', 'runtime gate opened', 'workforce activated']) {
  check(`fabricated claim caught: ${line}`, T.workforceTruthViolations([line]).length > 0);
}
for (const line of ['Mission dispatch HOLD (WF-1A-3)', 'runtime NOT_ACTIVATED; execution DISABLED', 'workers active — (unmeasured here; never assumed 0)']) {
  check(`honest line clean: ${line.slice(0, 40)}`, T.workforceTruthViolations([line]).length === 0, T.workforceTruthViolations([line]).join(';'));
}
check('census still clean with HOLD line', T.workforceTruthCensus({ workersActiveMeasured: null, angelsApproved: 7, angelsActive: null, angelsStandby: null, botsAssigned: null, botsTotal: null, tribeSeats: 12, missionsActive: 1, missionsTotal: 2, assignmentWorkerIdClaims: 0 }).violations.length === 0);
check('Manasseh/Runtime flags still ruling-needed flag-only', T.WORKFORCE_TRUTH_FLAGS.filter((f) => f.rulingNeeded).map((f) => f.id).join() === 'W3-4-MANASSEH-FLAG,W3-4-RUNTIME-HOLD-FLAG');
finish(report());
