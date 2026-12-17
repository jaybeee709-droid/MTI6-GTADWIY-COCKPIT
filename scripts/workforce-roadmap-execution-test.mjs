/* Workforce roadmap execution test (Phases 0–12).
 * Run: node scripts/workforce-roadmap-execution-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/workforce-roadmap-execution.ts', 'workforce-roadmap-execution');
const { check, report } = makeChecks('Workforce Roadmap Execution');
const src = readFileSync('src/workforce-roadmap-execution.ts', 'utf8');
const doc = readFileSync('docs/WORKFORCE-ROADMAP-EXECUTION.md', 'utf8');

/* Phases 0–12, STAR + 12 distinct Tribe seats, one held. */
const audit = W.workforceRoadmapAudit();
check('audit INTACT: 13 phases 0-12, 1 STAR-led, 12 distinct Tribe seats, 1 held',
  audit.integrity === 'INTACT' && audit.phases === 13 && audit.phaseRange === '0-12'
  && audit.starLed === 1 && audit.tribeSeatLed === 12
  && audit.distinctTribeSeats === 12 && audit.heldPendingRuling === 1);
check('runtime never claimed operational; dispatch HOLD; workers unmeasured (null, not 0)',
  audit.runtimeClaim === 'NOT_OPERATIONAL_RECORD_ONLY'
  && audit.dispatch === 'HOLD_WF_1A_3' && audit.workersActiveMeasured === null
  && audit.canExecute === false
  && W.WORKFORCE_ROADMAP.every((p) => p.runtimeClaim === 'NOT_OPERATIONAL_RECORD_ONLY'
    && p.state === 'PLANNED_NOT_EVIDENCED' && p.canExecute === false
    && p.coordinator === 'STAR'));
check('phase order exact 0..12 and Phase 0 is STAR governance',
  W.WORKFORCE_ROADMAP.map((p) => p.phase).join(',') === '0,1,2,3,4,5,6,7,8,9,10,11,12'
  && W.phaseByNumber(0).leadKind === 'STAR' && W.phaseByNumber(0).leadLabel === 'STAR'
  && W.phaseByNumber(13) === null && W.phaseByNumber(-1) === null);

/* Manasseh/Dan unresolved both directions. */
const p6 = W.phaseByNumber(6);
check('Phase 6 lead held: MANASSEH/DAN — UNRESOLVED, gate named, no canonical assertion',
  p6.leadLabel === 'MANASSEH/DAN — UNRESOLVED'
  && p6.assignmentState === 'HELD_PENDING_OWNER_RULING'
  && p6.ownerGates.includes('MANASSEH_DAN_RULING')
  && audit.manassehDan === 'UNRESOLVED_OWNER_RULING_REQUIRED'
  && W.phasesForSeat('tribe-dan').length === 0
  && W.WORKFORCE_ROADMAP.filter((p) => p.assignmentState === 'PROPOSED_NOT_ASSIGNED').length === 12);
check('relayed claims flagged: runtime operational / Manasseh ruled / Dan ruled out / STAR approves / workers active',
  ['runtimeOperational', 'manassehRuled', 'danRuledOut', 'starCanApproveGates', 'workersActive']
    .every((k) => W.workforceRoadmapAudit({ [k]: true }).integrity === 'VIOLATIONS_FOUND'));

/* Stages DISCOVER..MONITOR all covered, in order. */
check('stages DISCOVER..MONITOR: 8 stages, all covered by >=1 phase',
  W.WORKFORCE_STAGES[0] === 'DISCOVER'
  && W.WORKFORCE_STAGES[W.WORKFORCE_STAGES.length - 1] === 'MONITOR'
  && audit.stagesCovered === 8 && audit.stagesTotal === 8
  && Object.values(W.stageCoverage()).every((n) => n >= 1));

/* Owner gates on every phase; reserved gates named somewhere. */
check('every phase carries AUTHORIZE_PHASE; reserved gates all named in roadmap',
  W.WORKFORCE_ROADMAP.every((p) => p.ownerGates.includes('AUTHORIZE_PHASE'))
  && W.OWNER_GATES.every((g) => W.WORKFORCE_ROADMAP.some((p) => p.ownerGates.includes(g)))
  && audit.ownerGatesNamed === W.OWNER_GATES.length);

/* Parallel lanes cover each phase exactly once. */
check('parallel lanes: >1 lane, queues cover 13 phases exactly once, lane order by phase',
  audit.lanes > 1
  && W.PARALLEL_LANES.flatMap((l) => l.queue).length === 13
  && new Set(W.PARALLEL_LANES.flatMap((l) => l.queue)).size === 13
  && W.PARALLEL_LANES.every((l) => l.phases.every((n, i) => i === 0 || n > l.phases[i - 1])));

/* Queue roll-forward: nothing ready without owner clearing gate. */
const q = W.defaultQueue();
check('default queue: 13 QUEUED, each gated AUTHORIZE_PHASE, lane-local dependencies',
  q.length === 13 && q.every((i) => i.state === 'QUEUED' && i.ownerGate === 'AUTHORIZE_PHASE')
  && q.filter((i) => i.dependsOn.length === 0).length === audit.lanes);
const none = W.rollForwardQueue(q, []);
check('roll with nothing done/cleared: 0 ready, lane heads blocked at gate, Phase 6 held, spawned 0',
  none.rolledForward.length === 0 && none.spawned === 0
  && none.blockedByOwnerGate.length === audit.lanes - 1
  && none.heldUnresolvedSeat.join(',') === 'workforce-phase-6'
  && none.dispatch === 'HOLD_WF_1A_3' && none.canExecute === false
  && none.blockedByOwnerGate.length + none.heldUnresolvedSeat.length
    + none.waiting.length + none.doneRecorded.length === 13);
const cleared = W.rollForwardQueue(q, [], ['AUTHORIZE_PHASE']);
check('owner clears AUTHORIZE_PHASE: lane heads roll READY_PROPOSED, Phase 6 still held (separate gate)',
  cleared.rolledForward.length === audit.lanes - 1
  && cleared.heldUnresolvedSeat.join(',') === 'workforce-phase-6'
  && cleared.blockedByOwnerGate.length === 0);
const ruled = W.rollForwardQueue(q, [], ['AUTHORIZE_PHASE', 'MANASSEH_DAN_RULING']);
check('owner also rules Manasseh/Dan: Phase 6 unheld and rolls with its lane head',
  ruled.heldUnresolvedSeat.length === 0
  && ruled.rolledForward.includes('workforce-phase-6'));
const progressed = W.rollForwardQueue(
  q, cleared.rolledForward, ['AUTHORIZE_PHASE', 'MANASSEH_DAN_RULING']);
check('recorded completions roll next-in-lane forward; done stays DONE_RECORDED',
  progressed.doneRecorded.length === cleared.rolledForward.length
  && progressed.rolledForward.length > 0
  && progressed.rolledForward.every((id) => !progressed.doneRecorded.includes(id))
  && progressed.items.length === 13);
check('roll-forward is pure: inputs not mutated, repeat call identical',
  q.every((i) => i.state === 'QUEUED')
  && JSON.stringify(W.rollForwardQueue(q, [], ['AUTHORIZE_PHASE']))
    === JSON.stringify(cleared));
const gated = W.rollForwardQueue(
  [{ id: 'x', phase: 7, lane: 'build', dependsOn: [], ownerGate: 'PUSH', state: 'QUEUED' }],
  [], ['AUTHORIZE_PHASE']);
check('a PUSH-gated item never rolls on AUTHORIZE_PHASE alone',
  gated.rolledForward.length === 0 && gated.blockedByOwnerGate.join(',') === 'x');

/* Boundaries pinned in source + doc honesty. */
check('module: no storage/fetch/clock/random, no spawn/dispatch/execute functions',
  !/localStorage|fetch\(|Date\.now|Math\.random/.test(src)
  && !/function (spawn|dispatch|execute|sign|assign)/.test(src));
check('doc: phases, unresolved seat, runtime not operational, owner gates named',
  doc.includes('Phases 0–12') && doc.includes('MANASSEH/DAN — UNRESOLVED')
  && doc.includes('not claimed operational') && doc.includes('owner gate')
  && doc.includes('DISCOVER') && doc.includes('MONITOR')
  && !/runtime is operational/i.test(doc));
report();
