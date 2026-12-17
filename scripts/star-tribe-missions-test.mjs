/* STAR / Tribe missions test.
 * Run: node scripts/star-tribe-missions-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/star-tribe-missions.ts', 'star-tribe-missions');
const { check, report } = makeChecks('STAR Tribe Missions');
const src = readFileSync('src/star-tribe-missions.ts', 'utf8');
const doc = readFileSync('docs/STAR-TRIBE-MISSIONS-2026-12-16.md', 'utf8');
const ALL_GATES = [...M.OWNER_GATES];
const RESERVED = ALL_GATES.filter((g) => g !== 'AUTHORIZE_PHASE');

/* Audit + headline counts. */
const audit = M.starTribeMissionsAudit();
check('audit INTACT: 19 missions (13 phases 0-12 + 6 next lanes), 12 slots, 1 flagged, 7 Angels, 6 ranks',
  audit.integrity === 'INTACT' && audit.missions === 19
  && audit.roadmapPhaseMissions === 13 && audit.nextLaneMissions === 6
  && audit.tribeSlots === 12 && audit.flaggedSlots === 1
  && audit.angelOversightSlots === 7 && audit.workerRanks === 6);
check('runtime not operational, dispatch HOLD, execution DISABLED, money OWNER_ONLY, workers unmeasured (null, not 0)',
  audit.runtimeClaim === 'NOT_OPERATIONAL_RECORD_ONLY'
  && audit.dispatch === 'HOLD_WF_1A_3' && audit.execution === 'DISABLED'
  && audit.money === 'OWNER_ONLY' && audit.workersActiveMeasured === null
  && audit.canExecute === false
  && M.STAR_TRIBE_MISSIONS.every((m) => m.canExecute === false
    && m.execution === 'DISABLED' && m.money === 'OWNER_ONLY'
    && m.coordinator === 'STAR'
    && m.runtimeClaim === 'NOT_OPERATIONAL_RECORD_ONLY'));

/* STAR coordinator + generic Tribe slots + Manasseh/Dan flag only. */
check('STAR coordinates/proposes only: cannot approve gates, assign, spawn, or execute',
  M.STAR_COORDINATOR.role === 'COORDINATOR_PROPOSES_ONLY'
  && M.STAR_COORDINATOR.canApproveOwnerGates === false
  && M.STAR_COORDINATOR.canAssignWorkers === false
  && M.STAR_COORDINATOR.canSpawnWorkers === false
  && M.STAR_COORDINATOR.canExecute === false);
check('12 generic Tribe principal slots 01-12, no roster names, none can approve/execute',
  M.TRIBE_PRINCIPAL_SLOTS.length === 12
  && M.TRIBE_PRINCIPAL_SLOTS.every((s, i) => s.slot === i + 1
    && s.id === `tribe-principal-slot-${String(i + 1).padStart(2, '0')}`
    && s.label.startsWith('Tribe Principal Slot')
    && s.canApproveOwnerGates === false && s.canExecute === false)
  && M.tribeSlotByNumber(13) === null && M.tribeSlotByNumber(0) === null);
check('slot 6 FLAG_ONLY_UNRESOLVED: neither name canonical, no canonical change, only slot flagged',
  M.MANASSEH_DAN_FLAG.state === 'FLAG_ONLY_UNRESOLVED'
  && M.MANASSEH_DAN_FLAG.slot === 6
  && M.MANASSEH_DAN_FLAG.canonicalChange === 'NONE'
  && M.MANASSEH_DAN_FLAG.gate === 'MANASSEH_DAN_RULING'
  && M.tribeSlotByNumber(6).flag === 'FLAG_ONLY_UNRESOLVED'
  && M.TRIBE_PRINCIPAL_SLOTS.filter((s) => s.flag !== null).length === 1
  && audit.manassehDan === 'FLAG_ONLY_UNRESOLVED');

/* Angels: oversight only, no authority. */
check('7 Angel oversight slots derived from registry, OVERSIGHT_ONLY_NO_AUTHORITY',
  M.ANGEL_OVERSIGHT_SLOTS.length === 7
  && new Set(M.ANGEL_OVERSIGHT_SLOTS.map((a) => a.angelId)).size === 7
  && M.ANGEL_OVERSIGHT_SLOTS.every((a) => a.authority === 'OVERSIGHT_ONLY_NO_AUTHORITY'
    && a.canApproveOwnerGates === false && a.canAssignWork === false
    && a.canSpawnWorkers === false && a.canExecute === false)
  && M.STAR_TRIBE_MISSIONS.every((m) => m.angelOversightSlot >= 1 && m.angelOversightSlot <= 7));

/* Worker ranks record only. */
check('worker ranks Trainee->Master record-only: no permission, no execute, Master needs owner approval',
  M.WORKER_RANK_RECORDS.map((r) => r.rank).join(',')
    === 'TRAINEE,APPRENTICE,CERTIFIED,TRUSTED,ELITE,MASTER'
  && M.WORKER_RANK_RECORDS.every((r) => r.recordOnly === true
    && r.grantsPermission === false && r.canExecute === false)
  && M.WORKER_RANK_RECORDS.filter((r) => r.requiresOwnerApproval)
    .map((r) => r.rank).join(',') === 'MASTER');

/* Queue mapping: phases 0-12 + next lanes. */
check('phase missions map 0-12 in order; Phase 0 STAR-led, Phases 1-12 slot-led in order',
  M.STAR_TRIBE_MISSIONS.filter((m) => m.kind === 'ROADMAP_PHASE')
    .map((m) => m.roadmapPhase).join(',') === '0,1,2,3,4,5,6,7,8,9,10,11,12'
  && M.missionById('star-tribe-phase-0').leadKind === 'STAR'
  && M.STAR_TRIBE_MISSIONS.filter((m) => m.kind === 'ROADMAP_PHASE' && m.roadmapPhase > 0)
    .every((m) => m.leadSlot === m.roadmapPhase));
check('next lanes gateway/appearance/encyclopedia/security/accounts/ops, each aligned to a phase it depends on',
  M.NEXT_LANES.join(',') === 'gateway,appearance,encyclopedia,security,accounts,ops'
  && M.NEXT_LANES.every((lane) => {
    const m = M.missionById(`star-tribe-next-${lane}`);
    return m && m.kind === 'NEXT_LANE' && m.lane === lane
      && m.dependsOn.join(',') === `star-tribe-phase-${m.roadmapPhase}`
      && M.missionsForLane(lane).length === 1;
  })
  && M.missionById('nope') === null);
check('every mission carries AUTHORIZE_PHASE; reserved gates named on gated lanes',
  M.STAR_TRIBE_MISSIONS.every((m) => m.ownerGates.includes('AUTHORIZE_PHASE'))
  && M.missionById('star-tribe-next-accounts').ownerGates.includes('ACCOUNT_CREATION')
  && M.missionById('star-tribe-next-gateway').ownerGates.includes('RUNTIME_OPEN')
  && M.missionById('star-tribe-next-ops').ownerGates.includes('PUSH')
  && M.missionsForSlot(6).map((m) => m.id).join(',') === 'star-tribe-phase-6'
  && M.missionById('star-tribe-phase-6').ownerGates.includes('MANASSEH_DAN_RULING')
  && M.missionById('star-tribe-phase-6').flag === 'FLAG_ONLY_UNRESOLVED');
check('mission states vocabulary exact',
  M.MISSION_STATES.join(',') === 'PROPOSED,QUEUED,WAITING_OWNER,GATED,DONE_RECORD');

/* Selector respects gates. */
const none = M.selectNextMission();
check('nothing done/cleared: next null, 0 eligible, gated+proposed cover all 19, spawned 0',
  none.next === null && none.eligible.length === 0 && none.spawned === 0
  && none.gated.length + none.proposed.length === 19
  && none.waitingOwner.length === 0 && none.doneRecord.length === 0
  && none.canExecute === false && none.workersActiveMeasured === null);
const authorizeOnly = M.selectNextMission([], ['AUTHORIZE_PHASE']);
check('AUTHORIZE_PHASE alone: reserved-gated missions stay GATED, nothing eligible (deps unmet)',
  authorizeOnly.next === null && authorizeOnly.eligible.length === 0
  && authorizeOnly.gated.includes('star-tribe-phase-6')
  && authorizeOnly.gated.includes('star-tribe-next-accounts')
  && authorizeOnly.queued.length > 0
  && authorizeOnly.missions.filter((m) => m.state === 'QUEUED')
    .every((m) => !m.eligible && m.blockedReasons.some((r) => r.startsWith('waiting-on:'))));
const reservedOnly = M.selectNextMission([], RESERVED);
check('reserved gates cleared but not AUTHORIZE: lane heads WAITING_OWNER, rest PROPOSED, next null',
  reservedOnly.next === null && reservedOnly.eligible.length === 0
  && reservedOnly.waitingOwner.join(',')
    === 'star-tribe-phase-0,star-tribe-phase-2,star-tribe-phase-6,star-tribe-phase-7,star-tribe-phase-10'
  && reservedOnly.proposed.length === 14 && reservedOnly.gated.length === 0);
const allCleared = M.selectNextMission([], ALL_GATES);
check('all gates specifically cleared: lane heads eligible in queue order, next is Phase 0',
  allCleared.next.id === 'star-tribe-phase-0'
  && allCleared.eligible.join(',')
    === 'star-tribe-phase-0,star-tribe-phase-2,star-tribe-phase-6,star-tribe-phase-7,star-tribe-phase-10');
check('lane-filtered selector: build lane next is Phase 7; appearance lane blocked on Phase 5',
  M.selectNextMission([], ALL_GATES, 'build').next.id === 'star-tribe-phase-7'
  && M.selectNextMission([], ALL_GATES, 'appearance').next === null
  && M.selectNextMission([], ALL_GATES, 'no-such-lane').next === null);
check('slot-6 mission gated until MANASSEH_DAN_RULING specifically cleared',
  M.selectNextMission([], ['AUTHORIZE_PHASE']).gated.includes('star-tribe-phase-6')
  && M.selectNextMission([], ['AUTHORIZE_PHASE', 'MANASSEH_DAN_RULING'])
    .eligible.includes('star-tribe-phase-6'));

/* Roll-forward when a lane finishes. */
const rolled = M.rollForwardAfterFinish(allCleared.eligible, [], ALL_GATES);
check('lane heads recorded done: next-in-lane + aligned next lanes roll forward eligible',
  rolled.doneRecord.length === 5
  && rolled.newlyEligible.includes('star-tribe-phase-1')
  && rolled.newlyEligible.includes('star-tribe-phase-3')
  && rolled.newlyEligible.includes('star-tribe-phase-9')
  && rolled.newlyEligible.includes('star-tribe-phase-8')
  && rolled.newlyEligible.includes('star-tribe-phase-11')
  && rolled.newlyEligible.includes('star-tribe-next-security')
  && rolled.newlyEligible.includes('star-tribe-next-accounts')
  && rolled.newlyEligible.includes('star-tribe-next-gateway')
  && !rolled.newlyEligible.includes('star-tribe-next-appearance')
  && rolled.spawned === 0 && rolled.canExecute === false);
const appearanceRoll = M.rollForwardAfterFinish(
  ['star-tribe-phase-5'], [], ['AUTHORIZE_PHASE']);
check('finishing Phase 5 rolls appearance lane forward to eligible (its only gate cleared)',
  appearanceRoll.newlyEligible.join(',') === 'star-tribe-next-appearance'
  && appearanceRoll.doneRecord.join(',') === 'star-tribe-phase-5');
const waitingRoll = M.rollForwardAfterFinish(['star-tribe-phase-5'], [], []);
check('finishing Phase 5 with no gates cleared rolls appearance to WAITING_OWNER, never past the owner',
  waitingRoll.newlyWaitingOwner.join(',') === 'star-tribe-next-appearance'
  && waitingRoll.newlyEligible.length === 0
  && waitingRoll.gated.includes('star-tribe-next-gateway'));
check('unknown done/finished ids ignored, never guessed; derivation pure and repeatable',
  M.selectNextMission(['ghost-mission'], ALL_GATES).doneRecord.length === 0
  && M.rollForwardAfterFinish(['ghost'], [], ALL_GATES).finishedRecorded.length === 0
  && JSON.stringify(M.selectNextMission([], ALL_GATES)) === JSON.stringify(allCleared)
  && M.STAR_TRIBE_MISSIONS.every((m) => !('state' in m)));

/* Relayed-claim audit + source/doc honesty. */
check('relayed claims flagged: runtime / Manasseh canonical / Dan canonical / Angel authority / STAR approves / workers active / money executable',
  ['runtimeOperational', 'manassehCanonical', 'danCanonical', 'angelAuthority',
   'starCanApproveGates', 'workersActive', 'moneyExecutable']
    .every((k) => M.starTribeMissionsAudit({ [k]: true }).integrity === 'VIOLATIONS_FOUND'));
check('module: no storage/fetch/clock/random, no spawn/dispatch/execute/sign/assign functions',
  !/localStorage|fetch\(|Date\.now|Math\.random/.test(src)
  && !/function (spawn|dispatch|execute|sign|assign)/.test(src)
  && src.includes("from './workforce-roadmap-execution'"));
check('doc: states, next lanes, flag-only unresolved, Angels no authority, runtime not operational, money OWNER_ONLY',
  doc.includes('FLAG_ONLY_UNRESOLVED') && doc.includes('not claimed operational')
  && doc.includes('OWNER_ONLY') && doc.includes('DISABLED')
  && doc.includes('PROPOSED') && doc.includes('DONE_RECORD')
  && doc.includes('gateway') && doc.includes('encyclopedia')
  && doc.includes('no authority') && doc.includes('Trainee')
  && !/runtime is operational/i.test(doc));
report();
