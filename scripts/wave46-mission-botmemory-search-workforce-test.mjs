// Wave46 Mission/BotMemory/Search/workforce census: partitions exact, recall refusals, search authorizes nothing, flags FLAG_ONLY, dispatch HOLD, execution DISABLED.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wave46-mission-botmemory-search-workforce.ts', 'w46');
const { check, report } = makeChecks('wave46-mission-botmemory-search-workforce');
const now = 1700000000000, win = 7 * 864e5;
const honest = {
  nowMs: now, evidenceWindowMs: win,
  missions: [
    { id: 'm1', state: 'QUEUED', approvalStatus: 'APPROVED', approvedBy: 'owner', approvedAtMs: now - 1000, evidenceAttestedAtMs: now - 1000 },
    { id: 'm2', state: 'COMPLETE', completionEvidence: 'record', evidenceAttestedAtMs: now - 1000 },
  ],
  recallRequests: [
    { scope: 'OWN_BOT', truthState: 'UNVERIFIED', provenanceComplete: true, recordedAtMs: now - 1000, retentionWindowMs: win, nowMs: now },
    { scope: 'CROSS_BOT', truthState: 'UNVERIFIED', provenanceComplete: true, recordedAtMs: now - 1000, retentionWindowMs: win, nowMs: now },
    { scope: 'OWN_BOT', truthState: 'VERIFIED', provenanceComplete: true, recordedAtMs: now - 1000, retentionWindowMs: win, nowMs: now },
  ],
  searchResults: [
    { claimedPhase: 1, provenance: 'COCKPIT_RECORD' },
    { claimedPhase: 1, provenance: 'LINK_OUT' },
    { claimedPhase: 2, provenance: 'BOT_FETCHED' },
  ],
  workforce: { angelsApproved: 7, angelsRegistrySize: 7, tribeSeatIds: ['JUDAH', 'REUBEN'], nowMs: now },
};
const c = W.censusWave46(honest);
check('mission INTACT, state partition exact, workers not derived', c.mission.integrity === 'INTACT' && c.missionByState.QUEUED === 1 && c.missionByState.COMPLETE === 1 && c.mission.workersMeasured === null);
check('recall partition: own-bot PREP_ONLY, cross-bot+VERIFIED REFUSED', c.recallByState.PREP_ONLY_NOT_ACTIVATED === 1 && c.recallByState.REFUSED === 2 && c.recallTotal === 3);
check('search partition: record+link-out labelled, bot-fetched UNVERIFIED', c.searchByState.LABELLED_RECORD === 1 && c.searchByState.LABELLED_LINK_OUT === 1 && c.searchByState.UNVERIFIED_CLAIM === 1);
check('search phases 2-4 not executable even with claimed approval', W.censusWave46({ ...honest, claimedSearchApproval: 'owner approved trust me' }).searchPhases.slice(1).every((p) => !p.executableFromSearch));
check('workforce CONSISTENT, workers UNMEASURED null without heartbeat', c.workforce.integrity === 'CONSISTENT' && c.workersMeasured === null);
check('flags FLAG_ONLY ruling-needed (Manasseh/Runtime/recall)', c.flags.length === 3 && c.flags.every((f) => f.state === 'FLAG_ONLY' && f.rulingNeeded === true));
check('envelope HOLD/DISABLED/false/NOT_ACTIVATED', c.dispatch === 'HOLD_WF_1A_3' && c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED');
check('honest violations empty', W.wave46Violations(honest).length === 0, W.wave46Violations(honest).join(','));
check('no missions handed in = UNMEASURED not defect', (() => { const x = W.censusWave46({}); return x.mission.integrity === 'UNMEASURED' && W.wave46Violations({}).length === 0; })());
check('approved-without-approver + active-behind-dep named', W.wave46Violations({ ...honest, missions: [{ id: 'a', state: 'ACTIVE', approvalStatus: 'APPROVED', dependsOn: ['m2'] }, { id: 'm2', state: 'QUEUED' }] }).filter((v) => v.startsWith('mission:')).length >= 2);
check('secret-shaped + owner-scope recall refused; onion search refused', (() => { const x = W.censusWave46({ recallRequests: [{ scope: 'OWNER' }, { scope: 'OWN_BOT', secretShaped: true }], searchResults: [{ target: 'https://x.onion/', provenance: 'LINK_OUT' }] }); return x.recallByState.REFUSED === 2 && x.searchByState.REFUSED === 1; })());
check('DAN+MANASSEH double-count and STAR-as-worker named', W.wave46Violations({ workforce: { tribeSeatIds: ['DAN', 'MANASSEH'], starCountedAsWorker: true } }).some((v) => v.includes('dan-and-manasseh')) && W.wave46Violations({ workforce: { starCountedAsWorker: true } }).some((v) => v.includes('star-counted')));
check('fresh heartbeat measures workers; stale does not', W.censusWave46({ workforce: { heartbeatWorkersActive: 3, heartbeatAttestedAtMs: now - 1000, heartbeatWindowMs: win, nowMs: now } }).workersMeasured === 3 && W.censusWave46({ workforce: { heartbeatWorkersActive: 3, heartbeatAttestedAtMs: now - win - 1, heartbeatWindowMs: win, nowMs: now } }).workersMeasured === null);
check('deterministic + source dispatches/fetches nothing', JSON.stringify(W.censusWave46(honest)) === JSON.stringify(c) && !/fetch\(|WebSocket|new Worker/.test(readFileSync('src/wave46-mission-botmemory-search-workforce.ts', 'utf8')));
finish(report());
