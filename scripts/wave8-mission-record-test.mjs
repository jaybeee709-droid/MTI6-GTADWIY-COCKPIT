// Wave8 lane W8-6 Mission/Workforce OS record-depth checker
// (2026-12-15): ACTIVE mission is a record, not a live worker;
// workerId null honesty (non-null = UNVERIFIED claim, never a
// worker); workers unmeasured != 0 and never filled from mission
// counts; Angels approval != activity; Runtime HOLD + Manasseh/
// Dan FLAG ONLY — no canonical change, no gate flip, no runtime
// activation, no dispatch, canExecute false throughout.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const read = (p) => readFileSync(p, 'utf8');
const { check, report } = makeChecks('Wave8 mission-record');
const parked = [];
const park = (id, line) => { parked.push(id); console.log(`PARKED ${id}: ${line}`); };

const t = await loadBundled('src/workforce-truth.ts', 'workforce-truth-w8');
const {
  missionRecordLine, missionRecordAudit, workersActiveLine,
  angelApprovalLine, workforceTruthCensus, workforceTruthViolations,
  WORKFORCE_TRUTH_FLAGS,
} = t;

/* Mission record line: every state stays record-only. */
check('mission line: 2 ACTIVE of 5 = owner-recorded, not a live worker, workerId null',
  missionRecordLine(2, 5, 0).includes('2 of 5 mission records marked ACTIVE') &&
  missionRecordLine(2, 5, 0).includes('record only — not a live worker') &&
  missionRecordLine(2, 5, 0).includes('workerId null on every assignment'));
check('mission line: 0 ACTIVE of 0 measured is a record count, invents no worker',
  missionRecordLine(0, 0, 0).includes('0 of 0 mission records marked ACTIVE') &&
  workforceTruthViolations([missionRecordLine(0, 0, 0)]).length === 0);
check('mission line: unmeasured counts invent nothing (never 0)',
  missionRecordLine(null, null, null).includes('unmeasured') &&
  !/\b0 of 0\b/.test(missionRecordLine(null, null, null)) &&
  missionRecordLine(1.5, 5, 0).includes('unmeasured'));
check('mission line: ACTIVE > total = inconsistent, UNVERIFIED, not asserted',
  missionRecordLine(6, 5, 0).includes('inconsistent') &&
  missionRecordLine(6, 5, 0).includes('UNVERIFIED'));
check('mission line: workerId claim >0 = UNVERIFIED, no worker asserted, HOLD named',
  missionRecordLine(1, 3, 1).includes('UNVERIFIED') &&
  missionRecordLine(1, 3, 1).includes('no worker is asserted') &&
  missionRecordLine(1, 3, 1).includes('dispatch is HOLD'));
check('mission line: workerId unmeasured is never assumed filled',
  missionRecordLine(1, 3, null).includes('workerId unmeasured') &&
  missionRecordLine(1, 3, null).includes('never assumed filled'));

/* Audit: cold, honest ACTIVE, and violation shapes. */
const cold = missionRecordAudit([], []);
check('audit cold: 0/0 records, INTACT, workersMeasured null, HOLD, canExecute false',
  cold.missionsTotal === 0 && cold.missionsActive === 0 &&
  cold.assignmentsTotal === 0 && cold.workerIdNull === 0 &&
  cold.workerIdClaims === 0 && cold.integrity === 'INTACT' &&
  cold.workersMeasured === null && cold.dispatch === 'HOLD_WF_1A_3' &&
  cold.canExecute === false);
const honest = missionRecordAudit(
  [{ id: 'm1', state: 'ACTIVE' }, { id: 'm2', state: 'QUEUED' }],
  [{ id: 'a1', missionId: 'm1', state: 'ACTIVE', workerId: null }],
);
check('audit honest ACTIVE: record counted, workerId null, INTACT, still no worker measured',
  honest.missionsActive === 1 && honest.workerIdNull === 1 &&
  honest.integrity === 'INTACT' && honest.workersMeasured === null &&
  honest.line.includes('not a live worker'));
const bad = missionRecordAudit(
  [
    { id: 'm1', state: 'ACTIVE' },
    { id: 'm1', state: 'BOGUS' },
    { id: 'm2', state: 'ACTIVE' },
  ],
  [
    { id: 'a1', missionId: 'm-ghost', state: 'ACTIVE', workerId: 'worker-1' },
    { id: 'a1', missionId: 'm2', state: 'WOBBLY', workerId: null },
  ],
);
check('audit violations: duplicate/unknown/orphan/workerId-claim named, never dropped',
  bad.integrity === 'VIOLATIONS_FOUND' && bad.workerIdClaims === 1 &&
  bad.violations.some((v) => v.startsWith('duplicate-mission-id:m1')) &&
  bad.violations.some((v) => v.startsWith('mission-state-unknown:m1')) &&
  bad.violations.some((v) => v.startsWith('assignment-orphan-mission:a1')) &&
  bad.violations.some((v) => v.startsWith('assignment-workerid-claim:a1')) &&
  bad.violations.some((v) => v.startsWith('duplicate-assignment-id:a1')) &&
  bad.violations.some((v) => v.startsWith('assignment-state-unknown:a1')));
check('audit: ACTIVE mission with no live assignment is a violation, not activity',
  bad.violations.some((v) => v.startsWith('active-mission-without-assignment:m1')) &&
  bad.workersMeasured === null && bad.canExecute === false);

/* Real record layer: missions.ts end-to-end stays record-only. */
const M = await loadBundled('src/missions.ts', 'missions-w8');
const W = await loadBundled('src/worlds-data.ts', 'worlds-data-w8');
const P = await loadBundled('src/principal-assignments.ts', 'principal-assignments-w8');
const created = M.createMission([], {
  title: 'W8 record depth probe', objective: 'Prove ACTIVE is a record.',
});
const principalId = W.TRIBE_PRINCIPALS[0].id;
const assigned = M.assignMission(created.missions, [], {
  missionId: created.mission.id, principalId,
  role: P.ROLE_LABELS[0], assignedBy: 'owner',
});
const queued = M.transitionMission(
  assigned.missions, assigned.assignments, [], created.mission.id, 'QUEUED');
const active = M.transitionMission(
  queued.missions, queued.assignments, [], created.mission.id, 'ACTIVE');
const liveAudit = missionRecordAudit(active.missions, active.assignments);
check('real store: owner mission reaches ACTIVE record with workerId null assignment',
  created.error === null && assigned.error === null &&
  assigned.assignment.workerId === null &&
  active.missions[0].state === 'ACTIVE' &&
  active.assignments[0].state === 'ACTIVE' &&
  active.assignments[0].workerId === null);
check('real store audit: 1 ACTIVE record, INTACT, workersMeasured null (not 1, not 0)',
  liveAudit.missionsActive === 1 && liveAudit.integrity === 'INTACT' &&
  liveAudit.workersMeasured === null && liveAudit.workerIdClaims === 0 &&
  workforceTruthViolations([liveAudit.line]).length === 0);

/* Census: mission line opt-in; prior shapes + truth lines intact. */
const base = {
  workersActiveMeasured: null, angelsApproved: 7, angelsActive: 0,
  angelsStandby: 7, botsAssigned: 58, botsTotal: 58, tribeSeats: 12,
};
const five = workforceTruthCensus(base);
const sixM = workforceTruthCensus({
  ...base, missionsActive: 1, missionsTotal: 4, assignmentWorkerIdClaims: 0,
});
const seven = workforceTruthCensus({
  ...base, detectorDesigns: 14, detectorsConnected: 0,
  missionsActive: 1, missionsTotal: 4, assignmentWorkerIdClaims: 0,
});
check('census shapes: 5 without opt-ins, 6 with missions, 7 with detectors+missions',
  five.lines.length === 5 && sixM.lines.length === 6 &&
  seven.lines.length === 7 &&
  sixM.lines.some((l) => l.includes('mission records marked ACTIVE')) &&
  sixM.violations.length === 0 && seven.violations.length === 0 &&
  sixM.dispatch === 'HOLD_WF_1A_3' && sixM.canExecute === false);
check('census: ACTIVE missions never fill workers census (unmeasured stays unmeasured)',
  sixM.lines.join('\n').includes('workers active — (unmeasured') &&
  !/workers active [0-9]/.test(sixM.lines.join('\n')) &&
  workersActiveLine(null).includes('never assumed 0') &&
  workersActiveLine(0).includes('workers active 0 · NOT_CONNECTED'));
check('census: Angels approval != activity alongside mission records',
  sixM.lines.join('\n').includes('Approval is not activity') &&
  angelApprovalLine(7, 0, 7).includes('7 Angels APPROVED') &&
  angelApprovalLine(7, 0, 7).includes('0 ACTIVE, 7 STANDBY'));

/* Fabrication scan: W8 synonyms caught, honest wording passes. */
check('scan catches active-missions-live / dispatched-to-workers / workers-on-missions',
  [
    'active missions are running', 'missions dispatched to workers',
    '3 workers on missions', 'worker assigned and running',
    'mission workers are live', 'missions are executing',
  ].every((line) => workforceTruthViolations([line]).length >= 1));
check('scan passes honest mission/worker/angel wording',
  workforceTruthViolations([
    missionRecordLine(2, 5, 0), missionRecordLine(1, 3, 1),
    workersActiveLine(null), angelApprovalLine(7, 0, 7), ...seven.lines,
  ]).length === 0);

/* FLAG ONLY: Manasseh/Runtime unchanged, dispatch still refuses. */
const manasseh = WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-MANASSEH-FLAG');
const runtime = WORKFORCE_TRUTH_FLAGS.find((f) => f.id === 'W3-4-RUNTIME-HOLD-FLAG');
check('Manasseh PARKED + Runtime HOLD flags intact, both flag-only',
  manasseh?.state === 'PARKED' && manasseh.line.includes('FLAG ONLY') &&
  runtime?.state === 'HOLD' && runtime.line.includes('no gate flipped'));
park('W3-4-MANASSEH-FLAG', manasseh.line);
park('W3-4-RUNTIME-HOLD-FLAG', runtime.line);
check('mission dispatch still always refuses (no runtime activation)',
  read('src/workforce/mission-engine.ts').includes('Dispatch refused — Runtime is HOLD (WF-1A-3)'));
check('canonical tribe roster still 12 (unchanged by this lane)',
  [...read('packages/knowledge-data/src/principal-registry.ts')
    .match(/CANONICAL_TRIBE = \[([^\]]+)\]/)[1]
    .matchAll(/'([A-Z]+)'/g)].length === 12);
check('truth module stays pure: no storage/clock/network/spawn/dispatch call',
  !/localStorage|fetch\(|Date\.now|Math\.random|setInterval|\bspawn\(|attemptDispatch\(/.test(
    read('src/workforce-truth.ts')));

console.log(`\nwave8-mission-record: ${parked.length} parked (${parked.join(', ')})`);
report();
