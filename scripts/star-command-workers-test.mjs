// STAR Command worker surface (Lane V, owner ruling Dec 14,
// 2026: "Open the runtime gate"). Pure model assertions +
// surface wiring checks. Honesty: gate OPEN does not invent
// a live worker; ACTIVE requires fresh heartbeat evidence;
// prepare flows are PREPARED-terminal, owner approves.
import { readFileSync } from 'node:fs';
import { finish, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('STAR Command Workers');
/* Module imports APPROVED_WORKER_NAMES from principal-registry
 * (single home) — bundle with esbuild. */
const m = await loadBundled('src/star-command-workers.ts', 'star-command-workers');
const panel = readFileSync('src/worlds/StarCommandWorkersPanel.tsx', 'utf8');
const ops = readFileSync('src/worlds/BotOperations.tsx', 'utf8');
const mobile = readFileSync('mobile/src/screens/BotOperationsScreen.tsx', 'utf8');

check('gate open recorded, financial execution off',
  m.STAR_COMMAND_GATE.gate === 'OPEN'
  && m.STAR_COMMAND_GATE.canExecuteFinancial === false
  && m.STAR_COMMAND_GATE.heartbeatEvidence.includes('NOT_CONNECTED'));

const roster = [
  { id: 'star', name: 'STAR', kind: 'STAR', role: null, parentId: null, missionId: null, lifecycle: null },
  { id: 'tribe-judah', name: 'JUDAH', kind: 'TRIBE', role: null, parentId: null, missionId: null, lifecycle: null },
  { id: 'angel-michael', name: 'MICHAEL', kind: 'ANGEL', role: null, parentId: null, missionId: null, lifecycle: null },
];
const now = 1_800_000_000_000;

check('empty workers: board empty, active 0 NOT_CONNECTED line',
  m.deriveWorkerBoard(roster, [], now).length === 0
  && m.rosterSummary(roster, []).workersActive === 0
  && m.rosterSummary(roster, []).line.includes('workers active 0 · NOT_CONNECTED'));

const withWorkers = [...roster,
  { id: 'w1', name: 'Solomon', kind: 'WORKER', role: 'Research', parentId: 'tribe-judah', missionId: 'mission-a', lifecycle: 'ASSIGNED' },
  { id: 'w2', name: 'Jacob', kind: 'WORKER', role: null, parentId: 'tribe-judah', missionId: null, lifecycle: 'SPAWNED' },
  { id: 'w3', name: 'David', kind: 'WORKER', role: null, parentId: 'tribe-judah', missionId: 'mission-a', lifecycle: 'RETIRED' },
];
const board = m.deriveWorkerBoard(withWorkers, [
  { workerId: 'w1', lastBeatAt: now - 1000, source: 'test heartbeat' },
  { workerId: 'w2', lastBeatAt: now - m.HEARTBEAT_FRESH_MS - 1, source: 'test heartbeat' },
], now);
check('heartbeat derivation ACTIVE/STALE/ARCHIVED honest',
  board.find((b) => b.workerId === 'w1').state === 'ACTIVE'
  && board.find((b) => b.workerId === 'w2').state === 'STALE_HEARTBEAT'
  && board.find((b) => b.workerId === 'w3').state === 'ARCHIVED'
  && m.rosterSummary(withWorkers, board).workersActive === 1);
const noBeat = m.deriveWorkerBoard(withWorkers, [], now);
check('assignment without heartbeat is never ACTIVE',
  noBeat.find((b) => b.workerId === 'w1').state === 'ASSIGNED_NO_HEARTBEAT'
  && noBeat.find((b) => b.workerId === 'w2').state === 'NOT_CONNECTED');

check('spawn refused without first mission',
  m.prepareSpawn({ name: 'Solomon', parentPrincipalId: 'tribe-judah', role: null, firstMissionId: null, permissions: [], roster, nowMs: now }).pkg === null);
check('spawn refused under Angel parent',
  m.prepareSpawn({ name: 'Solomon', parentPrincipalId: 'angel-michael', role: null, firstMissionId: 'mission-a', permissions: [], roster, nowMs: now }).refusal.includes('never an Angel'));
check('spawn refused unapproved name, NAME_PENDING allowed',
  m.prepareSpawn({ name: 'Invented', parentPrincipalId: 'tribe-judah', role: null, firstMissionId: 'mission-a', permissions: [], roster, nowMs: now }).pkg === null
  && m.prepareSpawn({ name: null, parentPrincipalId: 'tribe-judah', role: 'Research', firstMissionId: 'mission-a', permissions: [], roster, nowMs: now }).pkg.summary.includes('NAME_PENDING'));
check('spawn refused TRANSACTIONAL; valid spawn PREPARED owner-gated',
  m.prepareSpawn({ name: 'Solomon', parentPrincipalId: 'tribe-judah', role: null, firstMissionId: 'mission-a', permissions: ['TRANSACTIONAL'], roster, nowMs: now }).pkg === null
  && (() => { const r = m.prepareSpawn({ name: 'Solomon', parentPrincipalId: 'tribe-judah', role: 'Research', firstMissionId: 'mission-a', permissions: [], roster, nowMs: now });
    return r.pkg.state === 'PREPARED' && r.pkg.approvalGate === 'OWNER_APPROVAL_REQUIRED' && r.pkg.execution.includes('RUNTIME_CORE'); })());

check('assign/archive refusals + prepared packages',
  m.prepareAssign({ workerId: 'w3', missionId: 'mission-b', roster: withWorkers, nowMs: now }).pkg === null
  && m.prepareAssign({ workerId: 'w1', missionId: 'mission-b', roster: withWorkers, nowMs: now }).pkg.kind === 'ASSIGN'
  && m.prepareArchive({ workerId: 'w1', reason: '  ', roster: withWorkers, nowMs: now }).pkg === null
  && m.prepareArchive({ workerId: 'w1', reason: 'mission complete', roster: withWorkers, nowMs: now }).pkg.summary.includes('Archive Solomon'));

const links = m.missionLinkage(
  [{ id: 'mission-a', title: 'A', state: 'ACTIVE', principalId: 'tribe-judah' },
   { id: 'mission-b', title: 'B', state: 'PLANNED', principalId: null }],
  withWorkers);
check('mission linkage recorded workers only',
  links[0].workers.join(',') === 'Solomon,David' && links[1].line.includes('No worker recorded'));

const audit = [
  { recordId: 'a1', at: now, actorKind: 'worker', actorId: 'w1', action: 'TASK_LINKED', result: 'SUCCESS', reason: 'linked' },
  { recordId: 'a2', at: now, actorKind: 'angel', actorId: 'angel-michael', action: 'WORKFORCE_REGISTRY_CHANGE', result: 'PENDING', reason: 'prepared' },
  { recordId: 'a3', at: now, actorKind: 'owner', actorId: 'owner', action: 'MISSION_CREATED', result: 'SUCCESS', reason: 'created' },
];
check('audit attribution filter + angel label',
  m.workerAuditRows(audit).length === 2
  && m.auditAttributionLine(audit[1]).startsWith('ANGEL angel-michael'));

check('panel mounted in Bot Operations, colour law + pop-up + 44px',
  ops.includes('<StarCommandWorkersPanel />')
  && panel.includes('#8B5CFF') && panel.includes('role="dialog"')
  && panel.includes('min-h-[44px]') && panel.includes('NOT_CONNECTED')
  && panel.includes('OWNER APPROVE'));
check('mobile parity section present, no fake active claim',
  mobile.includes('STAR COMMAND') && mobile.includes('NOT_CONNECTED'));

check('sovereign hierarchy + name ruling pending, roles only',
  m.SOVEREIGN_HIERARCHY.join('>') === 'OWNER>STAR>TRIBES>DEPARTMENTS>WORKERS>MICRO_WORKERS'
  && m.NAME_RULING.status === 'PENDING'
  && m.hierarchyView(withWorkers).find((h) => h.level === 'WORKERS').count === 3
  && panel.includes('ATHENA') && panel.includes('role assignments only'));
check('Bot DNA cost/reputation recorded-evidence only, UNKNOWN never $0',
  m.botDnaCard(withWorkers[3], null).costLine.includes('UNKNOWN')
  && !m.botDnaCard(withWorkers[3], null).costLine.includes('$0')
  && m.botDnaCard(withWorkers[3], null).reputationLine.includes('UNMEASURED')
  && m.botDnaCard(withWorkers[3], { missionsRun: 4, missionsSucceeded: 3, recordedCostUsd: 1.5 }).reputationLine.includes('3/4')
  && m.authorityClassFor(roster[0]).cls === 'STAR_COMMAND'
  && m.authorityClassFor(roster[2]).cls === 'ANGEL_OVERSIGHT'
  && panel.includes('BOT DNA'));
finish(report());
