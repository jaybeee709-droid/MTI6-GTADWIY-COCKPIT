// Wave16 Mission/workforce record truth: relayed envelope audit,
// dispatch HOLD, workers unmeasured without heartbeat census.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = () => { fetchCalls += 0 + 1; throw new Error('TRIPWIRE'); };
const T = await loadBundled('src/workforce-truth.ts', 'w16-truth');
const { check, report } = makeChecks('wave16-mission-workforce-truth');
const honest = { ...T.dispatchHoldEnvelope({ missionsActive: 1, missionsTotal: 3, assignmentWorkerIdClaims: 0 }), missionsActive: 1, missionsTotal: 3 };
const a = T.auditRelayedWorkforceEnvelope(honest);
check('honest HOLD envelope audits clean, workers unmeasured', a.violations.length === 0 && a.workersMeasured === null && a.dispatch === 'HOLD_WF_1A_3', a.violations.join(';'));
check('runtime NOT_ACTIVATED, canExecute false', a.runtimeActivation === 'NOT_ACTIVATED' && a.canExecute === false);
const measured = T.auditRelayedWorkforceEnvelope({ ...honest, workersMeasured: 0, workersEvidence: 'HEARTBEAT_CENSUS' });
check('measured 0 with heartbeat census is a real zero', measured.violations.length === 0 && measured.workersMeasured === 0);
const forged = T.auditRelayedWorkforceEnvelope({ dispatch: 'OPEN', runtimeActivation: 'ACTIVATED', canExecute: true, workersMeasured: 12, missionsActive: 5, missionsTotal: 2, assignmentWorkerIdClaims: 3, workersLine: 'workers are heartbeating', missionLine: 'bots dispatched' });
check('forged envelope named on every axis', forged.violations.length >= 7, forged.violations.join(';'));
check('workers count without census refused, stays unmeasured', forged.workersMeasured === null && forged.violations.includes('workersMeasured-without-heartbeat-census'));
check('non-record envelope named', T.auditRelayedWorkforceEnvelope('junk').violations.length === 1);
const audit = T.missionRecordAudit([{ id: 'm1', state: 'ACTIVE' }], [{ id: 'a1', missionId: 'm1', state: 'ASSIGNED', workerId: null }]);
check('mission record audit intact: workersMeasured null, HOLD', audit.workersMeasured === null && audit.dispatch === 'HOLD_WF_1A_3' && audit.canExecute === false);
check('fetch tripwire exactly 0', fetchCalls === 0);
finish(report());
