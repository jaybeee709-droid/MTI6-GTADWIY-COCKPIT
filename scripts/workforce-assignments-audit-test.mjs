/* Workforce assignments + bot registry honesty audit test
 * (wave2 lane F2). Run: node scripts/workforce-assignments-audit-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const A = await loadBundled('src/workforce-assignments-audit.ts', 'workforce-assignments-audit');
const R = await loadBundled('src/tribe-registry.ts', 'tribe-registry-for-audit');
const { check, report } = makeChecks('Workforce Assignments Audit');
const src = readFileSync('src/workforce-assignments-audit.ts', 'utf8');

const emptyInputs = {
  assignments: {}, registryRows: {}, missions: [], missionAssignments: [],
  tasks: [], missionEvents: [], registryEvents: [], workers: [],
};

/* Fresh device: measured zeros, labelled records-only. */
const fresh = A.assignmentsAudit({});
check('fresh map: 12 seats, 0 rows recorded, INTACT, workers 0 NOT_CONNECTED, dispatch HOLD',
  fresh.seats === 12 && fresh.rowsRecorded === 0 && fresh.withRole === 0
  && fresh.integrity === 'INTACT' && fresh.workers === 0
  && fresh.runtimeState === 'NOT_CONNECTED' && fresh.dispatch === 'HOLD_WF_1A_3'
  && fresh.activityClaim === 'NONE_RECORDS_ONLY' && fresh.canExecute === false);

const map = {
  'tribe-judah': {
    id: 'tribe-judah', currentRole: 'Research', currentTask: 'watch terms',
    history: [
      { at: '2026-12-15T00:00:00Z', by: 'owner', change: 'ROLE → Research', note: '' },
      { at: '2026-12-15T01:00:00Z', by: 'system', change: 'TASK → watch terms', note: '' },
    ],
  },
  'tribe-levi': {
    id: 'tribe-levi', currentRole: 'Analysis', currentTask: null,
    history: [{ at: '2026-12-15T00:00:00Z', by: 'star', change: 'ROLE → Analysis', note: 'legacy' }],
  },
};
const audit = A.assignmentsAudit(map);
check('recorded map census exact: roles/tasks/history/actors, legacy counted separately',
  audit.rowsRecorded === 2 && audit.withRole === 2 && audit.legacyRole === 1
  && audit.withTask === 1 && audit.withHistory === 2 && audit.historyEntries === 3
  && audit.historyActors.owner === 1 && audit.historyActors.system === 1
  && audit.historyActors.star === 1 && audit.integrity === 'INTACT');

/* Snapshot inspection: the silent drop becomes visible. */
const raw = JSON.stringify([
  { id: 'tribe-judah', currentRole: 'Research', currentTask: null, history: [] },
  { id: 'tribe-dan', currentRole: 'Research', currentTask: null, history: [] },
  { id: 'angel-michael', currentRole: 'Security', currentTask: null, history: [] },
  { id: 'tribe-levi', currentRole: 'Wizard', currentTask: null, history: [] },
  { id: 'tribe-gad', currentRole: 'Analysis', currentTask: null, history: [] },
  { id: 'tribe-judah', currentRole: 'Builder', currentTask: null, history: [] },
  'garbage',
]);
const insp = A.inspectAssignmentSnapshot(raw);
check('snapshot inspection: kept+dropped=rows, tribe-dan/angel drops named, role-nulled + legacy named',
  insp.state === 'PARSED' && insp.rows === 7 && insp.kept === 3
  && insp.kept + insp.dropped.length === insp.rows
  && insp.dropped.some((d) => d.id === 'tribe-dan' && d.reason === 'NON_CANONICAL_ID')
  && insp.dropped.some((d) => d.id === 'angel-michael' && d.reason === 'NON_CANONICAL_ID')
  && insp.dropped.some((d) => d.reason === 'DUPLICATE_ID')
  && insp.dropped.some((d) => d.reason === 'MALFORMED_ROW')
  && insp.roleNulled.join(',') === 'tribe-levi'
  && insp.legacyRole.join(',') === 'tribe-gad');
check('snapshot inspection states: EMPTY / UNPARSEABLE / NOT_ARRAY never read as zero rows kept clean',
  A.inspectAssignmentSnapshot(null).state === 'EMPTY'
  && A.inspectAssignmentSnapshot('{nope').state === 'UNPARSEABLE'
  && A.inspectAssignmentSnapshot('{"a":1}').state === 'NOT_ARRAY');

/* Tamper: hand-built map violations are caught. */
const tampered = A.assignmentsAudit({
  'tribe-dan': { id: 'tribe-dan', currentRole: 'Research', currentTask: null, history: [] },
  'tribe-gad': { id: 'tribe-gad', currentRole: 'Wizard', currentTask: null, history: [] },
});
check('tamper: non-canonical row + invalid role are violations, never activity',
  tampered.integrity === 'VIOLATIONS_FOUND'
  && tampered.violations.some((v) => v.startsWith('non-canonical-assignment-row:tribe-dan'))
  && tampered.violations.some((v) => v.startsWith('invalid-role:tribe-gad'))
  && tampered.workers === 0);

/* Bot registry: 58/58 presentation, never live. */
const bots = A.botRegistryAudit();
check('bot registry: 58 workspaces, 58 presenters, 12 Tribe seats, presentationOnly all, workers 0',
  bots.workspaces === 58 && bots.presentersAssigned === 58
  && bots.byKind.STAR + bots.byKind.TRIBE + bots.byKind.ANGEL === 58
  && bots.tribeSeatsPresenting === 12 && bots.angelSupportSeats === 4
  && bots.presentationOnly === 58 && bots.supervisorStar === 58
  && bots.workersActive === 0 && bots.runtimeState === 'NOT_CONNECTED'
  && bots.canExecute === false && bots.integrity === 'INTACT');
check('unknown-workspace presenter fallback is named (STAR), not hidden',
  bots.unknownWorkspacePresenter === 'STAR');

/* Registry join census on a fresh device + with one assignment. */
const freshRecords = R.allPrincipalRecords(emptyInputs);
const regFresh = A.registryRecordsAudit(freshRecords);
check('registry join fresh: 12 records, all UNASSIGNED, defaults shown, no live claim',
  regFresh.records === 12 && regFresh.status.UNASSIGNED === 12
  && regFresh.registryRowStored === 0 && regFresh.defaultsShown === 12
  && regFresh.liveWorkersClaimed === 0 && regFresh.runtimeNotConnected === 12
  && regFresh.integrity === 'INTACT');
const assignedRecords = R.allPrincipalRecords({ ...emptyInputs, assignments: map });
const regAssigned = A.registryRecordsAudit(assignedRecords);
check('registry join assigned: statuses sum to 12, legacy role visible, still no live worker',
  Object.values(regAssigned.status).reduce((a, n) => a + n, 0) === 12
  && regAssigned.legacyRole === 1 && regAssigned.liveWorkersClaimed === 0
  && regAssigned.integrity === 'INTACT');
check('tamper: a claimed live worker in the join is a violation',
  (() => {
    const rows = structuredClone(freshRecords);
    rows[0].workers.liveCount = 3;
    const t = A.registryRecordsAudit(rows);
    return t.integrity === 'VIOLATIONS_FOUND'
      && t.violations.some((v) => v.startsWith('live-worker-claimed:'));
  })());

/* Boundaries pinned in source. */
const mission = readFileSync('src/workforce/mission-engine.ts', 'utf8');
check('dispatch HOLD label matches mission-engine refusal (WF-1A-3)',
  mission.includes('Dispatch refused — Runtime is HOLD (WF-1A-3)')
  && !/dispatched: true/.test(mission));
check('audit module: no storage/fetch/clock/random, no spawn/execute methods',
  !/localStorage|fetch\(|Date\.now|Math\.random/.test(src)
  && !/function (spawn|execute|sign|assignRole|assignTask)/.test(src));
check('Operations screen renders the measured assignments/bot audit line',
  readFileSync('src/screens/OperationsScreen.tsx', 'utf8')
    .includes('ASSIGNMENTS AUDIT (measured'));
report();
