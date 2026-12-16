// Wave12 Mission/Workforce record truth: workers unmeasured
// unless heartbeat census handed in, dispatch HOLD, ACTIVE is
// a record not a live worker, fabricated-activity scan depth.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const T = await loadBundled('src/workforce-truth.ts', 'w12-truth');
const { check, report } = makeChecks('wave12-mission-workforce-truth');
const clean = T.missionRecordAudit(
  [{ id: 'm1', state: 'ACTIVE' }, { id: 'm2', state: 'COMPLETE' }],
  [{ id: 'a1', missionId: 'm1', state: 'ASSIGNED', workerId: null },
   { id: 'a2', missionId: 'm2', state: 'COMPLETE', workerId: null }],
);
check('clean records INTACT, dispatch HOLD, workers unmeasured', clean.integrity === 'INTACT' && clean.dispatch === 'HOLD_WF_1A_3' && clean.workersMeasured === null && clean.canExecute === false);
const forged = T.missionRecordAudit(
  [{ id: 'm1', state: 'ACTIVE' }, { id: 'm1', state: 'active' }, { id: ' ', state: 'QUEUED' }, { id: 'm3', state: 'COMPLETE' }],
  [{ id: 'a1', missionId: 'm1', state: 'ACTIVE', workerId: 'w-1' },
   { id: 'a2', missionId: 'ghost', state: 'ASSIGNED', workerId: null },
   { id: 'a3', missionId: 'm3', state: 'ACTIVE', workerId: null },
   { id: 'a4', missionId: '', state: 'ASSIGNED', workerId: '' }],
);
check('forged records named, never promoted', forged.integrity === 'VIOLATIONS_FOUND' && forged.violations.length >= 7, forged.violations.join(';'));
check('workerId claims counted as claims, not workers', forged.workerIdClaims === 2 && forged.workersMeasured === null);
check('terminal mission with live assignment flagged', forged.violations.some((v) => v.startsWith('terminal-mission-live-assignment')));
const env = T.dispatchHoldEnvelope({ missionsActive: 3, missionsTotal: 5, assignmentWorkerIdClaims: 0 });
check('envelope: HOLD, workers unmeasured (missions never fill census)', env.dispatch === 'HOLD_WF_1A_3' && env.workersMeasured === null && /unmeasured/.test(env.workersLine) && env.canExecute === false && env.runtimeActivation === 'NOT_ACTIVATED');
const envMeasured = T.dispatchHoldEnvelope({ heartbeatWorkersActive: 0 });
check('measured zero only from heartbeat census', envMeasured.workersMeasured === 0 && /measured/.test(envMeasured.workersLine));
const envBad = T.dispatchHoldEnvelope({ heartbeatWorkersActive: -2 });
check('garbage census count reads unmeasured, never zero', envBad.workersMeasured === null);
for (const line of ['dispatch is live', 'workers are heartbeating', '12 workers active now', 'bots were dispatched', 'workforce is dispatching']) {
  check(`fabricated claim caught: ${line}`, T.workforceTruthViolations([line]).length > 0);
}
for (const line of ['Mission dispatch HOLD (WF-1A-3)', 'workers active — (unmeasured here; never assumed 0)', 'workerId null on every assignment']) {
  check(`honest line clean: ${line.slice(0, 40)}`, T.workforceTruthViolations([line]).length === 0, T.workforceTruthViolations([line]).join(';'));
}
check('census violations clean with mission line', T.workforceTruthCensus({ workersActiveMeasured: null, angelsApproved: 7, angelsActive: null, angelsStandby: null, botsAssigned: null, botsTotal: null, tribeSeats: 12, missionsActive: 1, missionsTotal: 2, assignmentWorkerIdClaims: 0 }).violations.length === 0);
finish(report());
