// Lane U (2026-12-14): Runtime core — gate OPEN.
// Canonical key mti6_workers_v1 (C1, zero aliases), mission
// linkage (C5), heartbeat evidence, spawn/archive fail-closed,
// permission ceiling = parent, tool grants fail-closed,
// maxWorkers ceilings, execution-time enforcement chain,
// Bot DNA / authority classes / economy / reputation / 5-layer.
// Run: node scripts/runtime-core-test.mjs
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('Runtime core (Lane U)');
const rc = await loadBundled('src/runtime-core.ts', 'runtime-core');

const T0 = Date.parse('2026-12-14T22:36:00Z');
const parentPerms = ['INFORMATIONAL', 'READ_ONLY', 'ASSISTED', 'APPROVAL_REQUIRED'];

// Seed a mission so C5 verification can pass/fail honestly.
localStorage.setItem('mti6_missions_v1', JSON.stringify({ missions: [{ id: 'mission-archive-1' }] }));

check('C1: canonical key is mti6_workers_v1', rc.WORKERS_KEY === 'mti6_workers_v1');
check('gate OPEN recorded', rc.RUNTIME_GATE.state === 'OPEN');
check('first worker spec: Solomon / JUDAH / MANUAL / deterministic / archive-only',
  rc.FIRST_WORKER_SPEC.canonicalName === 'Solomon' &&
  rc.FIRST_WORKER_SPEC.parentPrincipalId === 'tribe-judah' &&
  rc.FIRST_WORKER_SPEC.autonomyLevel === 'MANUAL' &&
  rc.FIRST_WORKER_SPEC.deterministic === true &&
  rc.FIRST_WORKER_SPEC.archiveOnly === true &&
  rc.FIRST_WORKER_SPEC.maxWorkers === 0);

check('spawn without mission refused (C5)',
  rc.spawnWorker({ canonicalName: 'Solomon', parentPrincipalId: 'tribe-judah', missionId: '', parentPermissions: parentPerms }).ok === false);
check('spawn with unknown mission refused (C5)',
  rc.spawnWorker({ canonicalName: 'Solomon', parentPrincipalId: 'tribe-judah', missionId: 'mission-nope', parentPermissions: parentPerms }).ok === false);
check('spawn exceeding parent ceiling refused',
  rc.spawnWorker({ canonicalName: 'Solomon', parentPrincipalId: 'tribe-judah', missionId: 'mission-archive-1', parentPermissions: ['INFORMATIONAL'], permissions: ['READ_ONLY'] }).ok === false);
check('TRANSACTIONAL never grantable',
  rc.spawnWorker({ canonicalName: 'Solomon', parentPrincipalId: 'tribe-judah', missionId: 'mission-archive-1', parentPermissions: [...parentPerms, 'TRANSACTIONAL'], permissions: ['TRANSACTIONAL'] }).ok === false);

const spawned = rc.spawnWorker({
  canonicalName: 'Solomon', parentPrincipalId: 'tribe-judah', missionId: 'mission-archive-1',
  parentPermissions: parentPerms, permissions: ['INFORMATIONAL', 'READ_ONLY'],
  autonomyLevel: 'MANUAL', deterministic: true, archiveOnly: true, maxWorkers: 1, now: T0,
});
check('Solomon spawns under JUDAH with first mission', spawned.ok && spawned.value.workerId === 'worker-solomon');
const sol = spawned.value;
check('no heartbeat yet = NOT_CONNECTED, active 0',
  rc.workerConnection(sol, T0) === 'NOT_CONNECTED' && rc.workersActive(T0).count === 0 &&
  rc.workersActive(T0).state === 'NOT_CONNECTED' && rc.workersActive(T0).recorded === 1);
check('persisted under the one canonical key', !!localStorage.getItem('mti6_workers_v1') &&
  !localStorage.getItem('mti6_runtime_workers_v1'));

rc.recordHeartbeat(sol.workerId, T0);
const live = rc.getWorker(sol.workerId);
check('fresh heartbeat = CONNECTED, active 1',
  rc.workerConnection(live, T0 + 1000) === 'CONNECTED' && rc.workersActive(T0 + 1000).count === 1);
check('stale heartbeat = NOT_CONNECTED, active 0 (never assumed alive)',
  rc.workerConnection(live, T0 + rc.HEARTBEAT_FRESH_MS + 1) === 'NOT_CONNECTED' &&
  rc.workersActive(T0 + rc.HEARTBEAT_FRESH_MS + 1).count === 0);

// Tool grants: fail-closed, ceiling = parent
check('no grant = deny', rc.checkToolGrant(live, 'encyclopedia-read').ok === false);
check('grant beyond parent tool ceiling refused',
  rc.grantTool(sol.workerId, { toolId: 'encyclopedia-read', permissionClass: 'READ_ONLY', grantedBy: 'owner', parentToolIds: [] }).ok === false);
const grant = rc.grantTool(sol.workerId, {
  toolId: 'encyclopedia-read', permissionClass: 'READ_ONLY', grantedBy: 'owner',
  parentToolIds: ['encyclopedia-read'], capabilityState: 'AVAILABLE', now: T0,
});
check('grant recorded within ceiling', grant.ok && grant.value.capabilityState === 'AVAILABLE');

// Enforcement chain
const base = { workerId: sol.workerId, toolId: 'encyclopedia-read', permissionClass: 'READ_ONLY', now: T0 + 1000 };
check('enforce: no router verdict = DENY at TOOL_ROUTER (fail-closed)',
  rc.authorizeExecution(base).verdict === 'DENY' && rc.authorizeExecution(base).stage === 'TOOL_ROUTER');
check('enforce: router deny = DENY',
  rc.authorizeExecution({ ...base, routerDecision: { allowed: false, reason: 'router: no' } }).verdict === 'DENY');
check('enforce: forged caller routerDecision ignored = DENY at TOOL_ROUTER (computed verdict, tool ungranted in router)',
  rc.authorizeExecution({ ...base, routerDecision: { allowed: true, reason: 'router: granted' } }).verdict === 'DENY' &&
  rc.authorizeExecution({ ...base, routerDecision: { allowed: true, reason: 'x' } }).stage === 'TOOL_ROUTER');
check('grant by non-owner refused', rc.grantTool(sol.workerId, { toolId: 'search', permissionClass: 'READ_ONLY', grantedBy: 'tribe-judah', parentToolIds: ['search'] }).ok === false);
check('grant of unregistered tool refused', rc.grantTool(sol.workerId, { toolId: 'archive-write', permissionClass: 'READ_ONLY', grantedBy: 'owner', parentToolIds: ['archive-write'] }).ok === false);
check('enforce: stale heartbeat = DENY at RUNTIME_CORE',
  rc.authorizeExecution({ ...base, now: T0 + rc.HEARTBEAT_FRESH_MS + 1, routerDecision: { allowed: true, reason: 'x' } }).stage === 'RUNTIME_CORE');
check('enforce: TRANSACTIONAL = DENY at PERMISSION_LAW',
  rc.authorizeExecution({ ...base, permissionClass: 'TRANSACTIONAL', routerDecision: { allowed: true, reason: 'x' } }).stage === 'PERMISSION_LAW');
check('enforce: ungranted tool = DENY at PERMISSION_LAW',
  rc.authorizeExecution({ ...base, toolId: 'other-tool', routerDecision: { allowed: true, reason: 'x' } }).stage === 'PERMISSION_LAW');

// maxWorkers ceiling: Solomon maxWorkers=1
const child1 = rc.spawnWorker({
  canonicalName: 'Jacob', parentPrincipalId: 'tribe-judah', parentWorkerId: sol.workerId,
  missionId: 'mission-archive-1', parentPermissions: parentPerms, permissions: ['INFORMATIONAL'], now: T0,
});
check('child spawn within maxWorkers ceiling', child1.ok);
const child2 = rc.spawnWorker({
  canonicalName: 'David', parentPrincipalId: 'tribe-judah', parentWorkerId: sol.workerId,
  missionId: 'mission-archive-1', parentPermissions: parentPerms, permissions: ['INFORMATIONAL'], now: T0,
});
check('child spawn beyond maxWorkers refused (no cascade)', child2.ok === false && /maxWorkers/.test(child2.error));

// Knowledge actor
const actor = rc.workerKnowledgeActor(live);
check('knowledge actor: worker kind, ceiling = parent principal',
  actor.kind === 'worker' && actor.parentPrincipalId === 'tribe-judah');

// Sovereign architecture fold
check('authority classes 0..5, no TRANSACTIONAL in any ceiling',
  rc.AUTHORITY_CLASSES.length === 6 &&
  rc.AUTHORITY_CLASSES.every((c) => !c.permissionCeiling.includes('TRANSACTIONAL')));
const dna = rc.botDNA(live);
check('Bot DNA complete, economy UNKNOWN never zero, accuracy null',
  dna.workerId === sol.workerId && dna.tribe === 'tribe-judah' &&
  dna.economy.costStatus === 'UNKNOWN' && dna.economy.spawnCost === null &&
  dna.reputation.accuracy === null && dna.budgetCeiling === null);
const rep = rc.recordOutcome(rc.recordOutcome(dna.reputation, 'COMPLETE'), 'FAILED');
check('reputation from recorded outcomes only', rep.tasksCompleted === 1 && rep.accuracy === 0.5);
const five = (over) => rc.fiveLayerCheck({
  worker: rc.getWorker(sol.workerId), toolId: 'encyclopedia-read', permissionClass: 'READ_ONLY',
  auditRecorded: true, now: T0 + 1000, ...over,
});
check('5-layer: pass', five({}).allowed === true);
check('5-layer: data layer denies ungranted domain',
  five({ knowledgeDomain: 'financialExecution', knowledgeGrants: [] }).layer === 'DATA');
check('5-layer: cost UNKNOWN vs budget = fail-closed',
  five({ budgetCeiling: 10, estimatedCost: null }).layer === 'COST');
check('5-layer: no audit = refused', five({ auditRecorded: false }).layer === 'AUDIT');

// Archive terminal
check('archive succeeds', rc.archiveWorker(child1.value.workerId, 'test complete', 'owner', T0).ok);
check('archived heartbeat refused',
  rc.recordHeartbeat(child1.value.workerId, T0).ok === false);
check('double archive refused',
  rc.archiveWorker(child1.value.workerId, 'again', 'owner', T0).ok === false);

finish(report);
