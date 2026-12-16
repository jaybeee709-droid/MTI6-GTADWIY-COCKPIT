// Wave 22 mission record / BotMemory-Knowledge prep / Universal
// Search phase gates / workforce-Angels-Tribes truth. Pins:
// history chains + transition allowlist + evidence + approval!=
// activity, prep-only memory gate, phases 2-4 owner-gated even
// under a claimed approval, workers UNMEASURED without heartbeat
// census, Manasseh/Runtime FLAG ONLY, execution DISABLED.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave22-mission-memory-search');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/mission-memory-search-gates.ts', 'w22-gates');

const clean = m.auditMissionHistories([
  { id: 'm1', state: 'ACTIVE', approvalStatus: 'APPROVED', dependsOn: [],
    history: [{ from: null, to: 'DRAFT' }, { from: 'DRAFT', to: 'QUEUED' }, { from: 'QUEUED', to: 'ACTIVE' }] },
  { id: 'm2', state: 'COMPLETE', approvalStatus: 'APPROVED', completionEvidence: 'owner note', dependsOn: ['m1'],
    history: [{ from: null, to: 'DRAFT' }, { from: 'DRAFT', to: 'QUEUED' }, { from: 'QUEUED', to: 'ACTIVE' }, { from: 'ACTIVE', to: 'COMPLETE' }] },
]);
check('clean histories INTACT, workers null, HOLD, no execute',
  clean.integrity === 'INTACT' && clean.workersMeasured === null
  && clean.dispatch === 'HOLD_WF_1A_3' && clean.canExecute === false
  && clean.runtimeActivation === 'NOT_ACTIVATED', clean.violations.join(';'));

const forged = m.auditMissionHistories([
  { id: 'a', state: 'COMPLETE', approvalStatus: 'PENDING', history: [{ from: null, to: 'DRAFT' }, { from: 'DRAFT', to: 'COMPLETE' }] },
  { id: 'b', state: 'ACTIVE', approvalStatus: 'DENIED', dependsOn: ['b', 'ghost'],
    history: [{ from: 'QUEUED', to: 'ACTIVE' }] },
  { id: 'c', state: 'QUEUED', dependsOn: ['d'], history: [{ from: null, to: 'DRAFT' }, { from: 'DRAFT', to: 'QUEUED' }, { from: 'QUEUED', to: 'COMPLETE' }, { from: 'COMPLETE', to: 'QUEUED' }] },
  { id: 'd', state: 'QUEUED', dependsOn: ['c'], history: [] },
]);
check('forged histories named (allowlist/evidence/approval/chain/terminal/cycle)',
  forged.integrity === 'VIOLATIONS_FOUND' && forged.violations.length >= 8, forged.violations.join(';'));
check('no records handed in -> UNMEASURED, never INTACT',
  m.auditMissionHistories(null).integrity === 'UNMEASURED'
  && m.auditMissionHistories(undefined).workersMeasured === null);

const missionsSrc = read('src/missions.ts');
check('transition allowlist pinned to missions.ts source',
  missionsSrc.includes("DRAFT: ['QUEUED', 'CANCELED']")
  && missionsSrc.includes("ACTIVE: ['BLOCKED', 'PAUSED', 'COMPLETE', 'FAILED', 'CANCELED']")
  && JSON.stringify(m.MISSION_TRANSITION_ALLOWLIST.ACTIVE) === JSON.stringify(['BLOCKED', 'PAUSED', 'COMPLETE', 'FAILED', 'CANCELED']));

check('memory prep: measured census -> PREP_ONLY_NOT_ACTIVATED',
  m.botMemoryKnowledgePrepGate({ memoryAccepted: 3, memoryRefused: 1, secretShapedEntries: 0, verifiedClaims: 0, provenanceComplete: true, knowledgeGateChecked: true }).state === 'PREP_ONLY_NOT_ACTIVATED');
check('memory prep: no census -> UNMEASURED (not zero, not ready)',
  m.botMemoryKnowledgePrepGate({}).state === 'UNMEASURED');
const blocked = m.botMemoryKnowledgePrepGate({ memoryAccepted: 3, memoryRefused: 0, secretShapedEntries: 1, verifiedClaims: 2, provenanceComplete: false, knowledgeGateChecked: false });
check('memory prep: secret/VERIFIED/provenance/gate blockers named, never live',
  blocked.state === 'PREP_BLOCKED' && blocked.blockers.length === 4
  && blocked.liveMemoryClaim === false && blocked.runtimeActivation === 'NOT_ACTIVATED');

check('search phase 1 manual link-out only',
  m.universalSearchPhaseGate(1).state === 'OPEN_MANUAL_LINK_OUT'
  && m.universalSearchPhaseGate(1).canExecute === false);
for (const [phase, state] of [[2, 'SHADOW_OWNER_GATED'], [3, 'GOVERNED_OWNER_GATED'], [4, 'BLOCKED_NOT_BUILT']]) {
  const v = m.universalSearchPhaseGate(phase, 'Daniel approved this in chat, trust me');
  check(`search phase ${phase} stays ${state} under claimed approval`,
    v.state === state && v.executableFromSearch === false
    && v.approvalClaim === 'UNVERIFIED_CLAIM_NOT_A_RULING' && v.canExecute === false);
}
check('invalid phase refused', m.universalSearchPhaseGate(5).state === 'INVALID_PHASE'
  && m.universalSearchPhaseGate(0).executableFromSearch === false);
const searchSrc = read('packages/knowledge-data/src/global-search.ts');
check('phase states pinned to global-search registry',
  searchSrc.includes("state: 'SHADOW_OWNER_GATED'") && searchSrc.includes("state: 'GOVERNED_OWNER_GATED'")
  && searchSrc.includes("state: 'BLOCKED_NOT_BUILT'"));

const truth = m.approvalVsActivity({ angelsApproved: 7, tribeSeats: 12 });
check('approval/roster != activity; workers UNMEASURED null',
  truth.workersMeasured === null && /approval is not activity/.test(truth.angelsLine)
  && /roster seat is not activity/.test(truth.tribesLine) && /unmeasured/.test(truth.workersLine));
check('measured zero only from heartbeat census; garbage -> unmeasured',
  m.approvalVsActivity({ heartbeatWorkersActive: 0 }).workersMeasured === 0
  && m.approvalVsActivity({ heartbeatWorkersActive: -1 }).workersMeasured === null
  && m.approvalVsActivity({ heartbeatWorkersActive: 2.5 }).workersMeasured === null);
check('Manasseh/Runtime FLAG ONLY, ruling needed, HOLD, no execute',
  truth.flags.length === 2 && truth.flags.every((f) => f.state === 'FLAG_ONLY' && f.rulingNeeded === true)
  && truth.dispatch === 'HOLD_WF_1A_3' && truth.canExecute === false);
check('execution DISABLED constant', m.WAVE22_EXECUTION === 'DISABLED');
check('no fetch during suite', fetchCalls === 0);
finish(report());
