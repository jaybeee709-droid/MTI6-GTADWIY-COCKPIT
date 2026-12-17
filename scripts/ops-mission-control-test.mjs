/* Ops Mission Control: record-only board, lane rollup/queue,
 * integration readiness refusing READY on unaccounted gates. */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/ops-mission-control.ts', 'ops-mission-control');
const { check, report } = makeChecks('Ops mission control');
const NOW = Date.parse('2026-12-16T20:00:00Z');

// Overview: running only with fresh evidence; no input = UNMEASURED.
const ov = M.opsMissionOverview(
  [{ id: 'm1', title: 'A', status: 'ACTIVE', assignee: 'STAR' },
   { id: 'm2', title: 'B', status: 'BLOCKED', dependsOn: ['m1'] },
   { id: 'm3', title: 'C', status: 'ACTIVE' }],
  [{ id: 't1', title: 'x', status: 'RUNNING', evidenceKind: 'HEARTBEAT', evidenceAt: '2026-12-16T19:55:00Z' },
   { id: 't2', title: 'y', status: 'RUNNING' },
   { id: 't3', title: 'z', status: 'RUNNING', evidenceKind: 'HEARTBEAT', evidenceAt: '2026-12-16T18:00:00Z' },
   { id: 't4', title: 'w', status: 'QUEUED' }],
  NOW);
check('overview partition + assignment exact',
  ov.missions === 3 && ov.byStatus.ACTIVE === 2 && ov.byStatus.BLOCKED === 1
  && ov.assigned === 1 && ov.unassigned === 2);
check('running recorded only with fresh evidence, claims defected',
  ov.runningRecorded === 1 && ov.runningUnverifiedClaims === 2
  && ov.defects.some((d) => d.includes('ACTIVE with no recorded assignee')));
check('no input UNMEASURED, never zero-running',
  M.opsMissionOverview().runningRecorded === 'UNMEASURED'
  && M.opsMissionOverview().state === 'NO_INPUT_SUPPLIED');

// Dependencies: blockedBy, missing, cycles, ready set.
const dep = M.opsDependencyTracking([
  { id: 'a', title: 'A', status: 'COMPLETED' },
  { id: 'b', title: 'B', status: 'READY', dependsOn: ['a'] },
  { id: 'c', title: 'C', status: 'PLANNING', dependsOn: ['b', 'ghost'] },
  { id: 'd', title: 'D', status: 'PLANNING', dependsOn: ['e'] },
  { id: 'e', title: 'E', status: 'PLANNING', dependsOn: ['d'] },
]);
check('dependency blockedBy/missing/ready exact',
  dep.edges === 5 && dep.dependencyReady.includes('b')
  && dep.blockedBy.c.length === 2 && dep.missing[0] === 'c -> ghost');
check('dependency cycle detected', dep.cycles.length === 1);

// Health: healthy only when every leg is sourced MEASURED_OK.
check('health empty UNMEASURED, partial never healthy',
  M.opsSystemHealth().overall === 'UNMEASURED'
  && M.opsSystemHealth([{ subsystem: 'api', state: 'MEASURED_OK', source: 'probe' },
    { subsystem: 'db', state: 'UNMEASURED' }]).overall === 'PARTIAL_UNMEASURED');
check('health unsourced MEASURED_OK downgraded to UNKNOWN',
  M.opsSystemHealth([{ subsystem: 'api', state: 'MEASURED_OK' }]).partition.UNKNOWN === 1);
check('health all sourced ok = HEALTHY_MEASURED, down wins',
  M.opsSystemHealth([{ subsystem: 'a', state: 'MEASURED_OK', source: 's' }]).overall === 'HEALTHY_MEASURED'
  && M.opsSystemHealth([{ subsystem: 'a', state: 'MEASURED_DOWN', source: 's' }]).overall === 'DOWN_PRESENT');

// Resources / knowledge / audit honest states.
const res = M.opsResourceAllocation([
  { id: 'r1', slots: 3, assignee: 'OPS', state: 'ALLOCATED_RECORDED' },
  { id: 'r2', slots: 2, state: 'REQUESTED' },
], null);
check('unknown capacity = UNKNOWN remaining, not zero',
  res.allocatedRecorded === 3 && res.requested === 2
  && res.remaining === 'UNKNOWN' && res.overcommitted === 'UNKNOWN');
check('overcommit measured against known capacity',
  M.opsResourceAllocation([{ id: 'r', slots: 5, assignee: 'x', state: 'ALLOCATED_RECORDED' }], 4)
    .overcommitted === true);
const kn = M.opsKnowledgeIndex([
  { id: 'k1', title: 'A', state: 'VERIFIED' },
  { id: 'k2', title: 'B', state: 'VERIFIED', provenance: 'docs/X.md' },
  { id: 'k3', title: 'C', state: 'STALE', provenance: 'docs/Y.md' },
]);
check('VERIFIED without provenance downgraded',
  kn.partition.VERIFIED === 1 && kn.partition.RECORDED_UNVERIFIED === 1
  && kn.partition.STALE === 1);
const au = M.opsAuditSummary([
  { seq: 1, at: '2026-12-16T19:00:00Z', actor: 'Daniel', action: 'approve', result: 'SUCCESS' },
  { seq: 3, at: '2026-12-16T19:01:00Z', actor: 'STAR', action: 'read', result: 'DENIED' },
]);
check('audit gaps + results exact, append-only',
  au.sequenceGaps.length === 1 && au.sequenceGaps[0] === 2
  && au.byResult.DENIED === 1 && au.appendOnly === true);

// Emergency pause: LOCKED_GATE, owner only, never performed here.
check('emergency pause denied for non-owner',
  M.opsEmergencyPause({ requestedBy: 'STAR' }).disposition === 'DENIED_NOT_OWNER'
  && M.opsEmergencyPause({ requestedBy: 'STAR' }).state === 'LOCKED_GATE');
check('emergency pause owner ruling still not performed by record layer',
  M.opsEmergencyPause({ requestedBy: 'Daniel', ownerRulingRecorded: true })
    .disposition === 'OWNER_RULING_RECORDED_NOT_PERFORMED_HERE'
  && M.opsEmergencyPause({ requestedBy: 'Daniel' }).performed === false);

// Registry: 8 lanes, OPS known, rest UNREGISTERED — never invented.
const reg = M.parallelLaneRegistry();
check('registry is 8 lanes with 7 unregistered slots',
  reg.lanes.length === 8 && reg.expected === 8
  && reg.lanes[0].id === 'OPS' && reg.lanes[0].branch === 'lane-next-ops'
  && reg.lanes.filter((l) => l.status === 'UNREGISTERED').length === 7);
check('registry overflow defected',
  M.parallelLaneRegistry(Array.from({ length: 8 }, (_, i) =>
    ({ id: `L${i}`, status: 'QUEUED', gate: 'NONE' }))).defects.length > 0);

// Lane rollup + next lane + roll-forward.
const lanes = [
  { id: 'A', status: 'COMMITTED', gate: 'RECORD_ONLY', commit: 'aaa', testState: 'PASSED', files: ['src/a.ts'] },
  { id: 'B', status: 'BLOCKED', gate: 'OWNER_GATE', files: ['src/b.ts'] },
  { id: 'C', status: 'QUEUED', gate: 'LOCKED_GATE', files: ['src/c.ts'] },
  { id: 'D', status: 'QUEUED', gate: 'RECORD_ONLY', dependsOn: ['A'], files: ['src/d.ts'] },
  { id: 'E', status: 'QUEUED', gate: 'RECORD_ONLY', dependsOn: ['B'], files: ['src/e.ts'] },
];
const roll = M.laneStatusRollup(lanes);
check('lane rollup partition + unaccounted + strictest gate',
  roll.total === 5 && roll.partition.QUEUED === 3
  && roll.unaccounted.length === 1 && roll.unaccounted[0] === 'B'
  && roll.strictestGate === 'LOCKED_GATE');
const nx = M.nextLane(lanes);
check('next lane skips gated head with reason, never auto-starts',
  nx.state === 'NEXT_ELIGIBLE' && nx.next.id === 'D' && nx.autoStart === false
  && nx.skipped[0].id === 'C');
check('next lane none-eligible / queue-empty distinct',
  M.nextLane([{ id: 'X', status: 'QUEUED', gate: 'OWNER_GATE' }]).state === 'NONE_ELIGIBLE'
  && M.nextLane([{ id: 'X', status: 'COMMITTED', gate: 'NONE', commit: 'x', testState: 'PASSED' }]).state === 'QUEUE_EMPTY');
const fwd = M.laneQueueRollForward(lanes, 'A');
check('roll-forward retires committed, names next, input unmutated',
  fwd.ok && fwd.retired === 'A' && fwd.next.next.id === 'D'
  && lanes.length === 5 && !fwd.remainingIds.includes('A'));
check('roll-forward refuses uncommitted lane',
  M.laneQueueRollForward(lanes, 'D').ok === false);

// Integration: READY refused on unaccounted gated/blocked, shared
// files, loosened gates, pins != 1, unverified union.
const done = (id, extra = {}) => ({
  id, status: 'COMMITTED', gate: 'RECORD_ONLY', commit: id.toLowerCase(),
  testState: 'PASSED', files: [`src/${id.toLowerCase()}.ts`], ...extra,
});
const eight = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'OPS'].map((id) => done(id));
const goodInput = {
  unionConflictsResolved: true, strictestGatesPreserved: true,
  pinsRegeneratedCount: 1, integratedVerification: 'PASSED',
};
check('integration READY only when every step done',
  M.integrationChecklist(eight, goodInput).state === 'READY'
  && M.integrationChecklist(eight, goodInput).checklist.every((s) => s.state === 'DONE'));
const gated = [...eight.slice(0, 7),
  { id: 'OPS', status: 'GATED', gate: 'OWNER_GATE', files: ['src/ops.ts'] }];
check('READY refused: gated lane unaccounted',
  M.integrationChecklist(gated, goodInput).state === 'NOT_READY'
  && M.integrationChecklist(gated, goodInput).blockers
    .some((b) => b.includes('unaccounted')));
const parked = [...eight.slice(0, 7),
  { id: 'OPS', status: 'PARKED', gate: 'OWNER_GATE', accounted: true,
    blockedReason: 'owner gate; excluded from this integration', files: ['src/ops.ts'] }];
check('accounted parked lane does not block READY',
  M.integrationChecklist(parked, goodInput).state === 'READY');
const shared = eight.map((l, i) => i < 2 ? { ...l, files: ['src/shared.ts'] } : l);
check('shared file = union conflict, blocks until resolved',
  M.integrationChecklist(shared, { ...goodInput, unionConflictsResolved: false })
    .fileConflicts.length === 1
  && M.integrationChecklist(shared, { ...goodInput, unionConflictsResolved: false }).state === 'NOT_READY'
  && M.integrationChecklist(shared, goodInput).state === 'READY');
check('pins regenerated twice or zero refuses READY',
  M.integrationChecklist(eight, { ...goodInput, pinsRegeneratedCount: 2 }).state === 'NOT_READY'
  && M.integrationChecklist(eight, { ...goodInput, pinsRegeneratedCount: 0 }).state === 'NOT_READY');
check('unverified union / loosened gates refuse READY, start still allowed',
  M.integrationChecklist(eight, { ...goodInput, integratedVerification: 'NOT_RUN' }).state === 'NOT_READY'
  && M.integrationChecklist(eight, { ...goodInput, integratedVerification: 'NOT_RUN' })
    .readyToStartIntegration === true
  && M.integrationChecklist(eight, { ...goodInput, strictestGatesPreserved: false }).state === 'NOT_READY');
check('default registry (7 unregistered) is NOT_READY',
  M.integrationChecklist(reg.lanes, goodInput).state === 'NOT_READY');

// Snapshot + violations + source honesty.
const snap = M.opsMissionControlSnapshot();
check('snapshot defaults honest: UNMEASURED health, LOCKED_GATE, DISABLED',
  snap.health.overall === 'UNMEASURED' && snap.emergencyPause.state === 'LOCKED_GATE'
  && snap.execution === 'DISABLED' && snap.canExecute === false
  && snap.runtime === 'NOT_ACTIVATED' && snap.dispatch === 'HOLD'
  && snap.integration.state === 'NOT_READY');
check('violations clean honest, tampered caught',
  M.opsMissionControlViolations(snap).length === 0
  && M.opsMissionControlViolations({ ...snap, execution: 'ENABLED' })
    .includes('execution-not-disabled')
  && M.opsMissionControlViolations({ ...snap,
    integration: { ...snap.integration, state: 'READY' } })
    .includes('ready-with-unaccounted-lanes'));
check('source fetches/signs/spends/spawns nothing',
  !/fetch\(|WebSocket|sendTransaction|signMessage|child_process|setInterval/
    .test(readFileSync('src/ops-mission-control.ts', 'utf8')));
report();
