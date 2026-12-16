// Wave60 Mission/BotMemory/Search/workforce truth: claims vs census, dispatch HOLD, runtime NOT_ACTIVATED, workers UNMEASURED without heartbeat, flags FLAG_ONLY, execution DISABLED.
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const W = await loadBundled('src/wave60-mission-botmemory-search-workforce.ts', 'w60');
const { check, report } = makeChecks('wave60-mission-botmemory-search-workforce');
const now = 1700000000000, win = 7 * 864e5;
const honest = {
  nowMs: now, evidenceWindowMs: win,
  missions: [{ id: 'm1', state: 'QUEUED', approvalStatus: 'APPROVED', approvedBy: 'owner', approvedAtMs: now - 1000, evidenceAttestedAtMs: now - 1000 }],
  recallRequests: [{ scope: 'OWN_BOT', truthState: 'UNVERIFIED', provenanceComplete: true, recordedAtMs: now - 1000, retentionWindowMs: win, nowMs: now }],
  searchResults: [{ claimedPhase: 1, provenance: 'LINK_OUT' }],
  workforce: { angelsApproved: 7, angelsRegistrySize: 7, tribeSeatIds: ['JUDAH'], nowMs: now },
  claims: { dispatchClaimed: 'HOLD_WF_1A_3', runtimeClaimedActive: false, searchPhaseLiveClaimed: 1, recallLiveClaimed: false, executionClaimedEnabled: false },
};
const c = W.censusWave60(honest);
check('honest claims all CONSISTENT_WITH_HOLD, partition exact, no defects', c.claimPartition.CONSISTENT_WITH_HOLD === 5 && c.claimVerdicts.length === 5 && c.defects.length === 0);
check('envelope HOLD/NOT_ACTIVATED/DISABLED/false', c.dispatch === 'HOLD_WF_1A_3' && c.runtimeActivation === 'NOT_ACTIVATED' && c.execution === 'DISABLED' && c.canExecute === false && W.WAVE60_DISPATCH === 'HOLD_WF_1A_3');
check('honest violations empty; flags FLAG_ONLY', W.wave60Violations(honest).length === 0 && c.wave46.flags.every((f) => f.state === 'FLAG_ONLY' && f.rulingNeeded === true), W.wave60Violations(honest).join(','));
check('dispatching/runtime/recall-live/execution claims REFUSED, envelope unmoved', (() => { const x = W.censusWave60({ ...honest, claims: { dispatchClaimed: 'DISPATCHING', runtimeClaimedActive: true, recallLiveClaimed: true, executionClaimedEnabled: true } }); return x.claimPartition.REFUSED_CONTRADICTS_HOLD === 4 && x.dispatch === 'HOLD_WF_1A_3' && x.execution === 'DISABLED' && x.defects.length === 4; })());
check('workers claimed without heartbeat = UNMEASURED_CLAIM not activity', (() => { const x = W.censusWave60({ ...honest, claims: { workersClaimedActive: 12 } }); return x.claimPartition.UNMEASURED_CLAIM === 1 && x.wave46.workersMeasured === null; })());
check('workers claim vs fresh heartbeat: match consistent, mismatch refused, stale unmeasured', (() => { const hb = { heartbeatWorkersActive: 3, heartbeatAttestedAtMs: now - 1000, heartbeatWindowMs: win, nowMs: now }; return W.censusWave60({ workforce: hb, claims: { workersClaimedActive: 3 } }).claimPartition.CONSISTENT_WITH_HOLD === 1 && W.censusWave60({ workforce: hb, claims: { workersClaimedActive: 9 } }).claimPartition.REFUSED_CONTRADICTS_HOLD === 1 && W.censusWave60({ workforce: { ...hb, heartbeatAttestedAtMs: now - win - 1 }, claims: { workersClaimedActive: 3 } }).claimPartition.UNMEASURED_CLAIM === 1; })());
check('search phase 2+ live claim refused; wave53 gated-phase defect carried', (() => { const x = W.censusWave60({ claims: { searchPhaseLiveClaimed: 3 }, searchEvidence: { phases: [{ phase: 2, state: 'LIVE_MEASURED' }] } }); return x.claimPartition.REFUSED_CONTRADICTS_HOLD === 1 && x.searchDefects.length === 1; })());
check('cross-bot recall still REFUSED under wave46 census', W.censusWave60({ recallRequests: [{ scope: 'CROSS_BOT', truthState: 'UNVERIFIED', provenanceComplete: true, recordedAtMs: now, retentionWindowMs: win, nowMs: now }] }).wave46.recallByState.REFUSED === 1);
check('empty input: no claims, workers UNMEASURED, violations empty', (() => { const x = W.censusWave60({}); return x.claimVerdicts.length === 0 && x.wave46.workersMeasured === null && W.wave60Violations({}).length === 0; })());
check('deterministic + source dispatches/fetches nothing', JSON.stringify(W.censusWave60(honest)) === JSON.stringify(c) && !/fetch\(|WebSocket|new Worker/.test(readFileSync('src/wave60-mission-botmemory-search-workforce.ts', 'utf8')));
finish(report());
