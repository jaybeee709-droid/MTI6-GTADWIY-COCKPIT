// STAR Command depth 2 (Overnight Lane 16, 2026-12-15).
// Hierarchy/DNA/heartbeat depth, Tribe assignment boards (roles
// as assignments), mission dispatch prepare-only, canonical
// JUDAH permission lookup closing the Solomon gap.
// Run: node scripts/star-command-depth2-test.mjs
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('STAR Command depth 2');
const d2 = await loadBundled('packages/knowledge-data/src/star-command-depth2.ts', 'star-depth2');
const rc = await loadBundled('src/runtime-core.ts', 'runtime-core-depth2');
const panel = readFileSync('src/worlds/StarCommandWorkersPanel.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/StarCommandPanel.tsx', 'utf8');
const now = Date.parse('2026-12-15T06:00:00Z');

check('honesty audit clean, execution disabled', d2.starDepth2HonestyViolations().length === 0 && d2.STAR_DEPTH2_EXECUTION === 'DISABLED');
check('role catalogue 12 proposed, never assigned by catalogue',
  d2.ROLE_ASSIGNMENT_CATALOGUE.length === 12 && d2.ROLE_CATALOGUE_STATE === 'PROPOSED_NOT_ASSIGNED'
  && d2.tribeAssignmentBoard({}, [], [], now).every((r) => r.recordedAssignment === 'UNASSIGNED' && r.proposedRole.length > 0));
check('MANASSEH proposed SENTINEL, DAN records resolve to MANASSEH seat', (() => {
  const board = d2.tribeAssignmentBoard(
    { 'tribe-dan': { currentRole: 'Security', currentTask: null } },
    [{ title: 'legacy', principalId: 'tribe-dan', state: 'DRAFT', approvalStatus: 'PENDING' }],
    [{ workerId: 'w1', name: 'Solomon', parentPrincipalId: 'tribe-dan', missionId: 'm1', lifecycle: 'SPAWNED', lastHeartbeatAt: now - 1000, permissions: ['READ_ONLY'], maxWorkers: 0 }],
    now);
  const m = board.find((r) => r.name === 'MANASSEH');
  return m.proposedRole === 'SENTINEL' && m.recordedAssignment === 'Security'
    && m.missionsRecorded === 1 && m.workersRecorded === 1 && m.workersActive === 1 && board.length === 12;
})());
check('heartbeat summary fresh-only active', (() => {
  const w = (id, beat, life = 'SPAWNED') => ({ workerId: id, name: id, parentPrincipalId: 'tribe-judah', missionId: 'm', lifecycle: life, lastHeartbeatAt: beat, permissions: [], maxWorkers: 0 });
  const s = d2.heartbeatSummary([w('a', now - 1000), w('b', now - 61_000), w('c', null), w('d', now, 'ARCHIVED')], now);
  return s.active === 1 && s.stale === 1 && s.neverBeat === 1 && s.archived === 1 && s.state === 'CONNECTED'
    && d2.heartbeatSummary([], now).display.includes('NOT_CONNECTED');
})());
check('DNA depth card honest UNKNOWN/UNMEASURED', (() => {
  const cards = d2.dnaDepthCards([{ workerId: 'w1', name: 'Solomon', parentPrincipalId: 'tribe-judah', missionId: 'm1', lifecycle: 'SPAWNED', lastHeartbeatAt: null, permissions: ['INFORMATIONAL', 'READ_ONLY'], maxWorkers: 0 }], now);
  return cards[0].line.includes('UNKNOWN') && cards[0].line.includes('UNMEASURED') && cards[0].heartbeat.includes('NOT_CONNECTED');
})());
check('mission dispatch prepare-only + refusals', (() => {
  const okPkg = d2.prepareMissionDispatch({ missionId: 'm1', missionTitle: 'Archive', tribeId: 'tribe-judah', workerName: 'Solomon', permissions: [], nowMs: now });
  return okPkg.pkg.state === 'PREPARED' && okPkg.pkg.approvalGate === 'OWNER_APPROVAL_REQUIRED'
    && d2.prepareMissionDispatch({ missionId: null, missionTitle: '', tribeId: 'tribe-judah', workerName: null, permissions: [], nowMs: now }).pkg === null
    && d2.prepareMissionDispatch({ missionId: 'm1', missionTitle: '', tribeId: 'angel-michael', workerName: null, permissions: [], nowMs: now }).pkg === null
    && d2.prepareMissionDispatch({ missionId: 'm1', missionTitle: '', tribeId: 'tribe-nope', workerName: null, permissions: [], nowMs: now }).pkg === null
    && d2.prepareMissionDispatch({ missionId: 'm1', missionTitle: '', tribeId: 'tribe-dan', workerName: null, permissions: ['TRANSACTIONAL'], nowMs: now }).pkg === null
    && d2.prepareMissionDispatch({ missionId: 'm1', missionTitle: '', tribeId: 'tribe-dan', workerName: null, permissions: [], nowMs: now }).pkg.detail.tribeId === 'tribe-manasseh';
})());
check('hierarchy depth counts honest', (() => {
  const h = d2.hierarchyDepth([], 19);
  return h.find((x) => x.level === 'TRIBES').count === 12 && h.find((x) => x.level === 'ANGELS').count === 7
    && h.find((x) => x.level === 'DEPARTMENTS').count === 19 && h.find((x) => x.level === 'MICRO_WORKERS').count === null;
})());

// Canonical JUDAH lookup / Solomon gap
check('canonical lookup: JUDAH known, DAN resolves MANASSEH, unknown fail-closed', (() => {
  const j = rc.canonicalPrincipalPermissions('tribe-judah');
  const dan = rc.canonicalPrincipalPermissions('tribe-dan');
  const nope = rc.canonicalPrincipalPermissions('tribe-nope');
  return j.known && j.permissions.includes('READ_ONLY') && !j.permissions.includes('TRANSACTIONAL')
    && dan.known && dan.principalId === 'tribe-manasseh' && !nope.known && nope.permissions.length === 0;
})());
check('first worker Solomon within JUDAH ceiling', (() => {
  const l = rc.firstWorkerPermissionLookup();
  return l.worker === 'Solomon' && l.parent.principalId === 'tribe-judah' && l.withinCeiling === true;
})());
localStorage.setItem('mti6_missions_v1', JSON.stringify({ missions: [{ id: 'mission-depth2-1' }] }));
check('spawn under unknown principal refused (Solomon gap closed)',
  rc.spawnWorker({ canonicalName: 'Solomon', parentPrincipalId: 'tribe-nope', missionId: 'mission-depth2-1', parentPermissions: ['INFORMATIONAL', 'READ_ONLY', 'ASSISTED', 'APPROVAL_REQUIRED'] }).ok === false);
check('inflated caller ceiling cannot widen beyond canonical', (() => {
  // Caller claims TRANSACTIONAL in parent ceiling; canonical intersect drops it.
  const r = rc.spawnWorker({ canonicalName: 'Solomon', parentPrincipalId: 'tribe-judah', missionId: 'mission-depth2-1', parentPermissions: ['INFORMATIONAL', 'READ_ONLY', 'TRANSACTIONAL'], permissions: ['TRANSACTIONAL'] });
  return r.ok === false;
})());
check('bare judah normalizes to tribe-judah; ASSISTED beyond registry ceiling refused', (() => {
  const r = rc.spawnWorker({ canonicalName: 'Jacob', parentPrincipalId: 'JUDAH', missionId: 'mission-depth2-1', parentPermissions: ['INFORMATIONAL','READ_ONLY','ASSISTED'], permissions: ['ASSISTED'] });
  const okR = rc.spawnWorker({ canonicalName: 'Jacob', parentPrincipalId: 'judah', missionId: 'mission-depth2-1', parentPermissions: ['INFORMATIONAL','READ_ONLY'], permissions: ['READ_ONLY'], now });
  return r.ok === false && okR.ok && okR.value.parentPrincipalId === 'tribe-judah';
})());
check('Solomon spawns under canonical JUDAH', (() => {
  const r = rc.spawnWorker({ canonicalName: 'Solomon', parentPrincipalId: 'tribe-judah', missionId: 'mission-depth2-1', parentPermissions: ['INFORMATIONAL', 'READ_ONLY'], permissions: ['INFORMATIONAL', 'READ_ONLY'], now });
  return r.ok && r.value.parentPrincipalId === 'tribe-judah';
})());
check('web panel depth2 + assignments + heartbeat refresh wired',
  panel.includes('STAR COMMAND DEPTH 2') && panel.includes('loadAssignments()')
  && panel.includes('setInterval') && panel.includes('prepareMissionDispatch')
  && panel.includes('firstWorkerPermissionLookup'));
check('mobile parity depth2 card, no new section', mobile.includes('STAR Command depth 2') && mobile.includes('star-command-depth2'));

finish(report);
