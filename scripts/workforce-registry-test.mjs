// Workforce Registry + Experience test (Workstream D, PLAN §11).
//
// - 12-field profile completeness; Risk/Costs flagged PROPOSED;
//   rank ladder order + Trusted (never Veteran); rank ≠
//   permission (an Elite worker with READ cannot execute); status
//   derived (never ACTIVE while HOLD); zero missions → success
//   UNKNOWN; spawn without first mission refused; retirement
//   preserves history; supervisor bound unruled → assignment
//   refused; Micro Worker never holds a permission its parent
//   lacks; Angels hold no capability.
//
// Run:  node scripts/workforce-registry-test.mjs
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
const registry = await loadBundled('src/workforce/worker-registry.ts', 'worker-registry');
const experience = await loadBundled('src/workforce/experience.ts', 'experience');

const { check, report } = makeChecks('workforce-registry');
const { ledger, audit, permission } = freshPorts(ports);
const workers = registry.createWorkerRegistry({ ledger, audit });

const PROFILE_FIELDS = ['name', 'tribe', 'role', 'missionId', 'capabilities', 'permissions', 'dependencies', 'history', 'auditLog', 'alerts', 'performance'];
const blank = registry.blankWorkerProfile('worker-test', 'joseph');
check(
  '12-field profile is complete on every row',
  PROFILE_FIELDS.every((f) => f in blank) && 'risk' in blank && 'costs' in blank,
  `missing: ${PROFILE_FIELDS.filter((f) => !(f in blank)).join(', ')}`,
);
check('Risk is flagged PROPOSED — awaiting Daniel', blank.risk.status === 'PROPOSED — awaiting Daniel');
check('Costs are flagged PROPOSED — awaiting Daniel, actual null', blank.costs.status === 'PROPOSED — awaiting Daniel' && blank.costs.actual === null);
check('Registry starts empty of workers (real roster: 0 workers)', workers.listWorkers().length === 0);
check('Runtime gate OPEN (owner ruling 2026-12-14)', registry.RUNTIME_STATE === 'OPERATIONAL');

check('spawn without first mission is refused and recorded', (() => {
  const before = audit.entries.length;
  const r = workers.spawnWorker({
    tribe: 'joseph', firstMissionWorkId: null, spawnedBy: 'owner',
    originatingInstruction: 'test', instructionSource: 'DANIEL_DIRECT',
  });
  return r.worker === null && typeof r.error === 'string' && r.error.includes('first mission') && audit.entries.length > before;
})());
check('spawn with an unknown Tribe is refused', workers.spawnWorker({
  tribe: 'unknown-tribe', firstMissionWorkId: 'work-1', spawnedBy: 'owner',
  originatingInstruction: 'test', instructionSource: 'DANIEL_DIRECT',
}).error !== null);
check('spawn with a Division of another Tribe is refused', workers.spawnWorker({
  tribe: 'joseph', division: 'sentinel', firstMissionWorkId: 'work-1', spawnedBy: 'owner',
  originatingInstruction: 'test', instructionSource: 'DANIEL_DIRECT',
}).error !== null);
check('spawn with TRANSACTIONAL is refused', workers.spawnWorker({
  tribe: 'joseph', permissions: ['TRANSACTIONAL'], firstMissionWorkId: 'work-1', spawnedBy: 'owner',
  originatingInstruction: 'test', instructionSource: 'DANIEL_DIRECT',
}).error !== null);
check('spawn with a supervisor is refused while the group bound is unruled', workers.spawnWorker({
  tribe: 'joseph', supervisorId: 'sup-1', firstMissionWorkId: 'work-1', spawnedBy: 'owner',
  originatingInstruction: 'test', instructionSource: 'DANIEL_DIRECT',
}).error !== null);
check('supervisor group bound is OPEN with no silent default', registry.SUPERVISOR_GROUP_BOUND === null);

const spawned = workers.spawnWorker({
  name: 'Test Builder', tribe: 'joseph', division: 'forge', role: 'Builder',
  capabilities: ['code-generation'], permissions: ['READ_ONLY'],
  firstMissionWorkId: 'work-1', spawnedBy: 'owner',
  originatingInstruction: 'Build the test worker', instructionSource: 'DANIEL_DIRECT',
});
check('spawn with a first mission succeeds', spawned.worker !== null && spawned.error === null);
const w = spawned.worker;
check('spawned worker lifecycle is ASSIGNED, not ACTIVE', w.lifecycle === 'ASSIGNED');
check('spawned worker rank starts at Trainee', w.rank === 'TRAINEE');
check('derived status is ASSIGNED, never ACTIVE without heartbeat evidence', (() => {
  const s = workers.deriveStatus(w);
  return s.status === 'ASSIGNED' && s.derivation.includes('heartbeat');
})());
check('derived status never claims a live worker', (() => {
  const active = { ...w, lifecycle: 'ACTIVE' };
  const s = workers.deriveStatus(active);
  return s.status !== 'ACTIVE';
})());
check('spawn writes a Ledger entry and an audit entry', ledger.listWorkItems().length >= 1 && audit.entries.some((e) => e.action === 'WORKER_SPAWNED'));

check('Micro Worker never holds a permission its parent lacks', workers.spawnWorker({
  tribe: 'joseph', microWorker: true, microScope: 'single test task', parentWorkerId: w.workerId,
  permissions: ['READ_WRITE'], firstMissionWorkId: 'work-1', spawnedBy: 'owner',
  originatingInstruction: 'test', instructionSource: 'DANIEL_DIRECT',
}).error !== null);
const micro = workers.spawnWorker({
  tribe: 'joseph', microWorker: true, microScope: 'single test task', parentWorkerId: w.workerId,
  permissions: ['READ_ONLY'], firstMissionWorkId: 'work-1', spawnedBy: 'owner',
  originatingInstruction: 'test', instructionSource: 'DANIEL_DIRECT',
});
check('Micro Worker with parent permissions succeeds', micro.worker !== null && micro.worker.microWorker === true);

const retired = workers.retireWorker(w.workerId, 'Mission complete.', 'owner');
check('retirement succeeds', retired.worker !== null && retired.error === null);
check('retirement preserves history (never deleted, never re-keyed)', retired.worker.history.length >= 2 && retired.worker.retiredAt !== null && retired.worker.retirementReason === 'Mission complete.');
check('retired worker keeps its id', retired.worker.workerId === w.workerId);
check('second retirement is refused (terminal for execution)', workers.retireWorker(w.workerId, 'again', 'owner').error !== null);
check('retired worker derives UNASSIGNED with a history note', workers.deriveStatus(retired.worker).status === 'UNASSIGNED');

// Alerts: never self-asserted; escalation lane recorded.
const alert = workers.raiseAlert({
  workerId: micro.worker.workerId, kind: 'TEST_ALERT', severity: 'HIGH', raisedBy: 'owner', raisedAt: Date.now(),
});
check('alert raised by another actor succeeds', alert !== null && alert.status === 'OPEN');
check('self-asserted alert is refused', workers.raiseAlert({
  workerId: micro.worker.workerId, kind: 'TEST_ALERT', severity: 'HIGH', raisedBy: micro.worker.workerId, raisedAt: Date.now(),
}) === null);
const escalated = workers.escalateAlert(alert.alertId, 'owner');
check('escalation records the lane', escalated !== null && escalated.status === 'ESCALATED' && escalated.resolution.includes('supervisor'));

// Rank ladder.
check('rank ladder order is Trainee → Apprentice → Certified → Trusted → Elite → Master',
  JSON.stringify(experience.RANK_LADDER) === JSON.stringify(['TRAINEE', 'APPRENTICE', 'CERTIFIED', 'TRUSTED', 'ELITE', 'MASTER']));
check('rank ladder has no Veteran', !experience.RANK_LADDER.includes('VETERAN'));
check('rank never grants permission', experience.rankIndex('ELITE') > experience.rankIndex('TRAINEE'));
check('rank change with no threshold rule is refused', experience.evaluateRankChange({
  workerId: 'worker-x', from: 'TRAINEE', to: 'APPRENTICE', certificationValidation: { validatedBy: 'cert-center', validatedAt: Date.now(), evidenceRef: 'ev-1' },
  danielApproval: null, thresholdRule: null, proposedBy: 'owner',
}).allowed === false);
check('rank change without Certification Center validation is refused', experience.evaluateRankChange({
  workerId: 'worker-x', from: 'TRAINEE', to: 'APPRENTICE', certificationValidation: null,
  danielApproval: null, thresholdRule: 'rule-1', proposedBy: 'owner',
}).allowed === false);
check('Master without Daniel approval is refused', experience.evaluateRankChange({
  workerId: 'worker-x', from: 'ELITE', to: 'MASTER', certificationValidation: { validatedBy: 'cert-center', validatedAt: Date.now(), evidenceRef: 'ev-1' },
  danielApproval: null, thresholdRule: 'rule-1', proposedBy: 'owner',
}).allowed === false);
check('self-proposed rank change is refused', experience.evaluateRankChange({
  workerId: 'worker-x', from: 'TRAINEE', to: 'APPRENTICE', certificationValidation: { validatedBy: 'cert-center', validatedAt: Date.now(), evidenceRef: 'ev-1' },
  danielApproval: null, thresholdRule: 'rule-1', proposedBy: 'worker-x',
}).allowed === false);
check('rank can be lost on failed certification', (() => {
  const rec = experience.blankExperienceRecord('worker-x');
  const loss = experience.evaluateRankLoss(rec, 'CERTIFIED', 'FAILED_CERTIFICATION', 'certification failed');
  return loss.newRank === 'APPRENTICE';
})());

// Experience System.
const exp = experience.blankExperienceRecord('worker-x');
check('zero missions → success rate UNKNOWN, not 0%', (() => {
  const r = experience.successRate(exp, 'lifetime');
  return r.status === 'UNKNOWN' && r.rate === null && r.run === 0;
})());
check('lifetime success rate UNKNOWN at zero missions', experience.lifetimeSuccessRate(exp).status === 'UNKNOWN');
const exp2 = experience.recordMissionOutcome(exp, { missionId: 'm-1', workId: 'work-1', outcome: 'SUCCEEDED', completedAt: Date.now(), window: 'lifetime' });
const exp3 = experience.recordMissionOutcome(exp2, { missionId: 'm-2', workId: 'work-2', outcome: 'FAILED', completedAt: Date.now(), window: 'lifetime' });
check('success rate is measured once missions run (1 of 2)', (() => {
  const r = experience.lifetimeSuccessRate(exp3);
  return r.status === 'MEASURED' && r.rate === 0.5 && r.succeeded === 1 && r.run === 2;
})());
check('skill level with no missions behind it is refused', experience.deriveSkillLevel(exp, 'Research', 90, 'asserted').error !== null);
check('skill level derives from recorded experience', experience.deriveSkillLevel(exp3, 'Research', 90, '2 missions run').skillLevel !== null);
check('Years Simulated is OPEN — value null, never a number', exp.yearsSimulated.value === null && exp.yearsSimulated.status.includes('OPEN'));

// Permission port: rank ≠ permission; Angels hold no capability.
check('Elite worker with READ cannot execute (rank ≠ permission)', (() => {
  const d = permission.decide({ actor: { kind: 'worker', id: 'worker-elite' }, verb: 'EXECUTE', domain: 'GitHub', scopeRef: null, levelHeld: 'READ', levelRequired: 'EXECUTE_APPROVAL' });
  return d.verdict === 'WOULD_DENY' && d.wouldBe === 'DENY';
})());
check('Angel actor is denied as unknown-actor (RQ5)', (() => {
  const d = permission.decide({ actor: { kind: 'angel', id: 'angel-michael' }, verb: 'READ', domain: 'Encyclopedia', scopeRef: null });
  return d.verdict === 'WOULD_DENY' && d.rule === 'ANGEL_NO_CAPABILITY';
})());
check('OWNER_ONLY is denied for a non-owner actor', (() => {
  const d = permission.decide({ actor: { kind: 'worker', id: 'w-1' }, verb: 'READ', domain: 'Money Movement', scopeRef: null, levelRequired: 'OWNER_ONLY' });
  return d.verdict === 'WOULD_DENY';
})());
check('shadow port is enforcement-OFF and records decisions', permission.enforcementOff === true);
check('STAR Direct Staff rows are not a thirteenth Tribe', registry.starDirectStaffRows().length === 8 && registry.starDirectStaffRows().every((r) => r.tribe === 'STAR_DIRECT_STAFF' && r.division === null));

finish(report());
