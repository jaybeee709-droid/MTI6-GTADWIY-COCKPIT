// Workforce Mission Engine test (Workstream D, PLAN §11).
//
// - Allowlist transitions only (all 8 states, all illegal
//   transitions refused); terminal states have no exits; COMPLETE
//   without evidence/Daniel acceptance refused; worker cannot
//   complete/cancel/approve own mission; six-match router outcomes
//   recorded; all 8 dispatch preconditions enforced; HOLD
//   behaviour (QUEUED, never dispatched-to-worker); First
//   Automatic Rule writes 8 Ledger entries; multi-Tribe single
//   owner; World Engine Command joint ownership allowed, no other
//   joint ownership.
//
// Run:  node scripts/workforce-mission-test.mjs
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
const missions = await loadBundled('src/missions.ts', 'missions');
const engine = await loadBundled('src/workforce/mission-engine.ts', 'mission-engine');

const { check, report } = makeChecks('workforce-mission');
const { ledger, audit, permission } = freshPorts(ports);

// The Engine's allowlist IS src/missions.ts's allowlist —
// imported, not re-derived.
check('Engine allowlist matches src/missions.ts exactly', JSON.stringify(engine.MISSION_TRANSITIONS) === JSON.stringify(missions.MISSION_TRANSITIONS));
check('all 8 states present', Object.keys(engine.MISSION_TRANSITIONS).length === 8);
check('DRAFT → QUEUED allowed', engine.isAllowedTransition('DRAFT', 'QUEUED'));
check('DRAFT → ACTIVE refused (not in allowlist)', !engine.isAllowedTransition('DRAFT', 'ACTIVE'));
check('COMPLETE has no exits (terminal)', engine.isTerminalState('COMPLETE'));
check('FAILED has no exits (terminal)', engine.isTerminalState('FAILED'));
check('CANCELED has no exits (terminal)', engine.isTerminalState('CANCELED'));
check('terminal → anything refused', !engine.isAllowedTransition('COMPLETE', 'QUEUED') && !engine.isAllowedTransition('FAILED', 'DRAFT'));

// Classification.
check('TRANSACTIONAL refused at classification', engine.classifyMission({
  workKind: 'BUILD', domain: 'GitHub', permissionClass: ['TRANSACTIONAL'],
  financialTouch: 'none', browserTouch: 'none', risk: 'LOW',
}).error !== null);
check('operated browser session refused at classification (NOT_YET_POSSIBLE)', engine.classifyMission({
  workKind: 'OPERATE_BROWSER', domain: 'Browser Automation', permissionClass: ['READ_ONLY'],
  financialTouch: 'none', browserTouch: 'operated session', risk: 'LOW',
}).error !== null);
check('DOMAIN_UNCLEAR is carried, never guessed', (() => {
  const c = engine.classifyMission({
    workKind: 'RESEARCH', domain: null, permissionClass: ['READ_ONLY'],
    financialTouch: 'none', browserTouch: 'none', risk: 'LOW',
  });
  return c.classification !== null && c.classification.domain === 'DOMAIN_UNCLEAR';
})());
check('HIGH risk carries a named reviewer', (() => {
  const c = engine.classifyMission({
    workKind: 'BUILD', domain: 'GitHub', permissionClass: ['READ_WRITE'],
    financialTouch: 'none', browserTouch: 'none', risk: 'HIGH',
  });
  return c.classification !== null && c.classification.riskReviewer !== null;
})());

// Six-match router.
const baseRoute = {
  workId: 'work-1', capabilitiesRequired: ['code-generation'],
  candidateCapabilities: ['code-generation'], domain: 'GitHub', candidateDomain: 'GitHub',
  permissionLevelHeld: 'READ_WRITE', permissionLevelRequired: 'READ',
  availability: 'UNKNOWN', costEstimate: null, costBasis: 'estimate — no measured spend',
  privacyPermitted: true, designatedFallback: null, localCapability: null,
};
check('six-match router ROUTED when all six pass', (() => {
  const r = engine.routeMission(baseRoute, 'joseph');
  return r.outcome === 'ROUTED' && r.matches.length === 6 && r.matches.every((m) => m.passed);
})());
check('router is re-checkable (same inputs → same decision)', (() => {
  const a = engine.routeMission(baseRoute, 'joseph');
  const b = engine.routeMission(baseRoute, 'joseph');
  return a.inputHash === b.inputHash && a.outcome === b.outcome;
})());
check('router BLOCKED on missing capability, named', (() => {
  const r = engine.routeMission({ ...baseRoute, candidateCapabilities: [] }, 'joseph');
  return r.outcome === 'BLOCKED' && r.reason.includes('code-generation');
})());
check('router DEFERRED on DOMAIN_UNCLEAR → STAR', (() => {
  const r = engine.routeMission({ ...baseRoute, domain: 'DOMAIN_UNCLEAR' }, 'joseph');
  return r.outcome === 'DEFERRED' && r.candidate === 'STAR';
})());
check('router BLOCKED on insufficient permission', (() => {
  const r = engine.routeMission({ ...baseRoute, permissionLevelHeld: 'READ', permissionLevelRequired: 'READ_WRITE' }, 'joseph');
  return r.outcome === 'BLOCKED';
})());
check('router BLOCKED on privacy refusal', (() => {
  const r = engine.routeMission({ ...baseRoute, privacyPermitted: false }, 'joseph');
  return r.outcome === 'BLOCKED';
})());
check('router ROUTED_WITH_FALLBACK on measured unavailability with a designated fallback', (() => {
  const r = engine.routeMission({ ...baseRoute, availability: 'UNAVAILABLE', designatedFallback: 'local-builder' }, 'joseph');
  return r.outcome === 'ROUTED_WITH_FALLBACK' && r.candidate === 'local-builder' && r.firstChoiceFailure !== null;
})());
check('availability UNKNOWN is recorded, not assumed free', (() => {
  const r = engine.routeMission(baseRoute, 'joseph');
  return r.matches.find((m) => m.step === 'availability')?.detail.includes('UNKNOWN') === true;
})());

// Assignment.
const item = ledger.createWorkItem({
  kind: 'MISSION', title: 'Test mission', objective: 'Test the engine.',
  originatingInstruction: 'Test the engine', instructionSource: 'DANIEL_DIRECT',
});
check('assignment refused on unclassified mission', engine.assignMissionToPrincipal(item, 'joseph', 'Builder', 'owner').outcome === 'UNASSIGNABLE');
const classified = { ...item, classification: { type: 'BUILD', category: 'GitHub', subcategory: '' } };
check('assignment refused for an Angel', engine.assignMissionToPrincipal(classified, 'angel-michael', 'Builder', 'owner').outcome === 'UNASSIGNABLE');
check('assignment refused for STAR', engine.assignMissionToPrincipal(classified, 'star', 'Builder', 'owner').outcome === 'UNASSIGNABLE');
check('assignment refused for an unknown principal', engine.assignMissionToPrincipal(classified, 'tribe-unknown', 'Builder', 'owner').outcome === 'UNASSIGNABLE');
check('assignment succeeds for MANASSEH canonical', engine.assignMissionToPrincipal(classified, 'manasseh', 'Builder', 'owner').outcome === 'ASSIGNED');
check('assignment via DAN alias resolves to MANASSEH', engine.assignMissionToPrincipal(classified, 'dan', 'Builder', 'owner').reason.includes('ASSIGNED to manasseh'));
check('assignment succeeds for a canonical Tribe principal', engine.assignMissionToPrincipal(classified, 'joseph', 'Builder', 'owner').outcome === 'ASSIGNED');

// Dispatch preconditions + HOLD.
const pre = {
  approvalApproved: true, classificationCompleteAndCurrent: true, principalAccepted: true,
  dependenciesCompleteOrWaived: true, capabilityExistsAndAvailableInQuota: true,
  scopeValidAndOwnerGranted: true, workspaceOfRightClassExists: true, noActiveBlocker: true,
};
check('all 8 dispatch preconditions hold when all 8 hold', engine.evaluateDispatchPreconditions(item, pre).allHold);
check('one failed precondition blocks dispatch and is named', (() => {
  const e = engine.evaluateDispatchPreconditions(item, { ...pre, noActiveBlocker: false });
  return !e.allHold && e.failed.includes('noActiveBlocker');
})());
check('HOLD: dispatch refused even when all 8 preconditions hold', (() => {
  const d = engine.attemptDispatch(item, pre);
  return d.dispatched === false && d.reason.includes('HOLD');
})());
check('HOLD: no mission is presented as dispatched-to-a-worker', engine.attemptDispatch(item, pre).dispatched === false);
check('Queue does not auto-start', engine.QUEUE_AUTO_START === false);

// Lifecycle via the Ledger port.
const t1 = engine.transitionWorkItem(ledger, audit, item.workId, 'QUEUED', { kind: 'owner', id: 'owner' }, 'Queued for test.');
check('DRAFT → QUEUED succeeds with a note', t1.error === null && t1.item.status === 'QUEUED');
check('transition without a note is incomplete', engine.transitionWorkItem(ledger, audit, item.workId, 'ACTIVE', { kind: 'owner', id: 'owner' }, '').error !== null);
check('illegal transition refused (QUEUED → COMPLETE)', engine.transitionWorkItem(ledger, audit, item.workId, 'COMPLETE', { kind: 'owner', id: 'owner' }, 'Skip ahead.').error !== null);
check('COMPLETE without evidence/Daniel acceptance refused', (() => {
  const t = engine.transitionWorkItem(ledger, audit, item.workId, 'ACTIVE', { kind: 'owner', id: 'owner' }, 'Activate.');
  if (t.error) return false;
  const c = engine.transitionWorkItem(ledger, audit, item.workId, 'COMPLETE', { kind: 'owner', id: 'owner' }, 'Complete.', { evidence: 'done' });
  return c.error !== null && c.error.includes('completionEvidence');
})());
check('worker cannot complete its own mission', engine.transitionWorkItem(ledger, audit, item.workId, 'COMPLETE', { kind: 'worker', id: 'worker-1' }, 'I finished it.').error !== null);
check('worker cannot cancel a mission', engine.transitionWorkItem(ledger, audit, item.workId, 'CANCELED', { kind: 'worker', id: 'worker-1' }, 'I cancel it.').error !== null);
check('BLOCKED without a blocker reason refused', engine.transitionWorkItem(ledger, audit, item.workId, 'BLOCKED', { kind: 'owner', id: 'owner' }, 'Blocked.').error !== null);

// Queue ordering.
const q1 = ledger.createWorkItem({ kind: 'MISSION', title: 'Low priority', objective: 'x', originatingInstruction: 'x', instructionSource: 'DANIEL_DIRECT', priority: 'LOW' });
const q2 = ledger.createWorkItem({ kind: 'MISSION', title: 'Critical priority', objective: 'x', originatingInstruction: 'x', instructionSource: 'DANIEL_DIRECT', priority: 'CRITICAL' });
const q3 = ledger.createWorkItem({ kind: 'MISSION', title: 'Medium priority', objective: 'x', originatingInstruction: 'x', instructionSource: 'DANIEL_DIRECT', priority: 'MEDIUM' });
check('queue orders by priority (Critical first)', (() => {
  const ordered = engine.orderQueue([q1, q2, q3], () => true);
  return ordered[0].workId === q2.workId && ordered[2].workId === q1.workId;
})());
check('queue orders dependency-blocked items after ready ones', (() => {
  const blocked = ledger.createWorkItem({ kind: 'MISSION', title: 'Blocked dep', objective: 'x', originatingInstruction: 'x', instructionSource: 'DANIEL_DIRECT', priority: 'CRITICAL', dependsOn: ['work-missing'] });
  const ordered = engine.orderQueue([blocked, q3], (id) => id !== blocked.workId);
  return ordered[0].workId === q3.workId;
})());

// First Automatic Rule.
const rule = engine.runFirstAutomaticRule(ledger, audit, permission, {
  originatingInstruction: 'Build the test mission',
  instructionSource: 'DANIEL_DIRECT',
  instructionRef: 'test',
  title: 'First Automatic Rule mission',
  objective: 'Prove the 8 steps write to the Ledger.',
  classification: engine.classifyMission({
    workKind: 'BUILD', domain: 'GitHub', permissionClass: ['READ_WRITE'],
    financialTouch: 'none', browserTouch: 'none', risk: 'LOW',
  }).classification,
  owningTribe: 'joseph',
  owningDivision: 'forge',
  dependsOn: [],
  capabilitiesRequired: ['code-generation'],
  minimumRank: null,
  graphEdges: [{ from: 'bot:joseph', to: 'mission:test', kind: 'OWNS' }],
  actor: 'star',
});
check('First Automatic Rule completes all 8 steps', rule.error === null && rule.steps.length === 8);
check('First Automatic Rule writes 8 Ledger history entries', (() => {
  const created = ledger.getWorkItem(rule.workId);
  return created !== null && created.history.length >= 8;
})());
check('First Automatic Rule writes an audit entry', audit.entries.some((e) => e.action === 'MISSION_CREATED' && e.envelope.whatTask === rule.workId));
check('First Automatic Rule keeps workerId null until the runtime exists', ledger.getWorkItem(rule.workId)?.workerId === null);

// Multi-Tribe ownership.
check('single owning principal valid', engine.validateMissionOwnership(['joseph']).valid);
check('World Engine Command joint ownership allowed', engine.validateMissionOwnership(['reuben', 'simeon']).valid);
check('no other joint ownership without a ruling', !engine.validateMissionOwnership(['joseph', 'gad']).valid);
check('Manasseh is an owning principal (canonical)', engine.validateMissionOwnership(['manasseh']).valid);
check('DAN alias ownership resolves to MANASSEH', engine.validateMissionOwnership(['dan']).valid);

finish(report());
