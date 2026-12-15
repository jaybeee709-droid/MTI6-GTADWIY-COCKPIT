// Honesty: truth-state vocabulary + workforce liveness +
// DISCOVERED != VERIFIED (2026-12-14, Lane R test coverage,
// base f37a53f).
//
// FINDING pinned here: the doctrinal list LIVE / FRESH / AGING /
// STALE / CACHED / UNAVAILABLE / NOT_CONNECTED / UNKNOWN is NOT
// one union anywhere in code. It is split across scoped
// vocabularies, each defined in exactly one module:
//   - live-data-core ObsStatus        LIVE|CACHED|STALE|NO_DATA
//   - wallet-pipeline Freshness       FRESH|AGING|STALE|UNKNOWN
//   - wallet-pipeline ReadState       NOT_CONNECTED|NO_DATA|MEASURED
//   - knowledge-gate KnowledgeFreshness LIVE|CACHED|STALE|FROZEN|UNKNOWN
//   - knowledge-gate KnowledgeTruth   VERIFIED|UNVERIFIED|UNKNOWN|NO_DATA
//   - workforce TruthState            NULL|UNKNOWN|UNVERIFIED|VERIFIED|
//                                     NOT_APPLICABLE|UNMEASURED|NO_DATA|
//                                     STALE|DISPUTED
//   - bot-memory MEMORY_TRUTH_STATES  VERIFIED|UNVERIFIED|STALE|
//                                     SUPERSEDED|REJECTED
// UNAVAILABLE is a Permission value (knowledge-gate), never a
// data truth state. Each set is asserted EXACTLY (source-parsed
// union members, in order) so an invented extra state in a
// defining module fails loudly instead of drifting in.
//
// Also pinned: WORKERS ACTIVE = 0 / NOT_CONNECTED on every
// surface that reports it (worker-engine, tribe registry,
// command console), no fabricated heartbeat (missing heartbeat
// reads "no heartbeat recorded" / stale, never "0s ago"), and
// DISCOVERED != VERIFIED: discovery candidates stay
// CANDIDATE/UNVERIFIED, proposals claiming VERIFIED are refused,
// earnings seams stay PIPELINE_DRAFT_NOT_CONNECTED, and the
// opportunity pipeline caps at PREPARED (EXECUTED clamps down,
// never honoured).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, installLocalStorageShim, WORKTREE } from './workforce-test-helpers.mjs';
installLocalStorageShim();

const { check, report } = makeChecks('Honesty truth-state');

/* ---------- source-parsed exact union sets ---------- */
const src = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
function unionMembers(rel, typeName) {
  const m = src(rel).match(new RegExp(`export type ${typeName} =([^;]+);`));
  if (!m) return null;
  return [...m[1].matchAll(/'([A-Z_]+)'/g)].map((x) => x[1]);
}
const exact = (rel, typeName, expected) => {
  const got = unionMembers(rel, typeName);
  check(`${typeName} (${rel}) is exactly ${expected.join('|')}`,
    JSON.stringify(got) === JSON.stringify(expected),
    `got ${JSON.stringify(got)}`);
};

exact('src/live-data-core.ts', 'ObsStatus',
  ['LIVE', 'CACHED', 'STALE', 'NO_DATA']);
exact('src/wallet-pipeline.ts', 'Freshness',
  ['FRESH', 'AGING', 'STALE', 'UNKNOWN']);
exact('src/wallet-pipeline.ts', 'ReadState',
  ['NOT_CONNECTED', 'NO_DATA', 'MEASURED']);
exact('packages/knowledge-data/src/knowledge-gate.ts', 'KnowledgeFreshness',
  ['LIVE', 'CACHED', 'STALE', 'FROZEN', 'UNKNOWN']);
exact('packages/knowledge-data/src/knowledge-gate.ts', 'KnowledgeTruth',
  ['VERIFIED', 'UNVERIFIED', 'UNKNOWN', 'NO_DATA']);
exact('src/workforce/knowledge-memory.ts', 'TruthState',
  ['NULL', 'UNKNOWN', 'UNVERIFIED', 'VERIFIED', 'NOT_APPLICABLE',
   'UNMEASURED', 'NO_DATA', 'STALE', 'DISPUTED']);
exact('packages/knowledge-data/src/earnings-discovery-seams.ts', 'SeamDownState',
  ['NOT_CONNECTED', 'NO_DATA']);
// UNAVAILABLE lives in the Permission vocabulary, not in any
// data truth-state set above.
check('UNAVAILABLE is a Permission value, not a truth state',
  (unionMembers('packages/knowledge-data/src/knowledge-gate.ts', 'Permission') ?? [])
    .includes('UNAVAILABLE') &&
  !['ObsStatus', 'KnowledgeFreshness', 'KnowledgeTruth'].some((t) =>
    (unionMembers(
      t === 'ObsStatus' ? 'src/live-data-core.ts'
        : 'packages/knowledge-data/src/knowledge-gate.ts', t) ?? [])
      .includes('UNAVAILABLE')));

/* ---------- behavioural truth-state probes ---------- */
const live = await loadBundled('src/live-data-core.ts', 'honesty-live-data-core');
const nd = live.noData(['ChainA', 'ChainB'], 'nothing fetched yet');
check('noData() is NO_DATA with null value/source/fetchedAt, never zero-filled',
  nd.status === 'NO_DATA' && nd.value === null && nd.source === null &&
  nd.fetchedAt === null, JSON.stringify(nd));

const wallet = await loadBundled('src/wallet-pipeline.ts', 'honesty-wallet-pipeline');
const now = 1_700_000_000_000;
check('freshnessFor: null / NaN / future fetchedAt is UNKNOWN, never FRESH',
  wallet.freshnessFor(null, now) === 'UNKNOWN' &&
  wallet.freshnessFor(Number.NaN, now) === 'UNKNOWN' &&
  wallet.freshnessFor(now + 60_000, now) === 'UNKNOWN');
check('freshnessFor: FRESH/AGING/STALE windows at their boundaries',
  wallet.freshnessFor(now - wallet.FRESH_WINDOW_MS, now) === 'FRESH' &&
  wallet.freshnessFor(now - wallet.FRESH_WINDOW_MS - 1, now) === 'AGING' &&
  wallet.freshnessFor(now - wallet.AGING_WINDOW_MS, now) === 'AGING' &&
  wallet.freshnessFor(now - wallet.AGING_WINDOW_MS - 1, now) === 'STALE');

const km = await loadBundled('src/workforce/knowledge-memory.ts', 'honesty-knowledge-memory');
check('truth conflation refused: UNKNOWN/NO_DATA/UNMEASURED never read VERIFIED',
  ['UNKNOWN', 'NO_DATA', 'UNMEASURED'].every((s) =>
    typeof km.truthConflationError(s, 'VERIFIED') === 'string'));
check('truth conflation refused: NULL/UNKNOWN/NOT_APPLICABLE never read UNVERIFIED',
  ['NULL', 'UNKNOWN', 'NOT_APPLICABLE'].every((s) =>
    typeof km.truthConflationError(s, 'UNVERIFIED') === 'string'));
check('same-state reporting is not a conflation',
  km.truthConflationError('UNVERIFIED', 'UNVERIFIED') === null &&
  km.truthConflationError('STALE', 'STALE') === null);

const mem = await loadBundled('src/bot-memory.ts', 'honesty-bot-memory');
check('MEMORY_TRUTH_STATES is exactly VERIFIED|UNVERIFIED|STALE|SUPERSEDED|REJECTED',
  JSON.stringify([...mem.MEMORY_TRUTH_STATES]) ===
  JSON.stringify(['VERIFIED', 'UNVERIFIED', 'STALE', 'SUPERSEDED', 'REJECTED']),
  JSON.stringify(mem.MEMORY_TRUTH_STATES));
const forged = mem.recordMemory(
  { kind: mem.MEMORY_KINDS[0], subject: 'honesty probe', summary: 'claims verified',
    truthState: 'VERIFIED' }, 'honesty-test');
check('bot-memory refuses a self-declared VERIFIED record',
  forged.ok === false && /VERIFIED is refused/.test(forged.errors.join(' ')),
  JSON.stringify(forged));
const invented = mem.recordMemory(
  { kind: mem.MEMORY_KINDS[0], subject: 'honesty probe', summary: 'claims live',
    truthState: 'LIVE' }, 'honesty-test');
check('bot-memory refuses an invented truth state (LIVE)',
  invented.ok === false && /Unknown truth state: LIVE/.test(invented.errors.join(' ')),
  JSON.stringify(invented));

/* ---------- WORKERS ACTIVE = 0 / NOT_CONNECTED ---------- */
const engine = await loadBundled('src/worker-engine.ts', 'honesty-worker-engine');
const active = engine.getWorkersActive();
check('getWorkersActive() is 0 / NOT_CONNECTED',
  active.count === 0 && active.state === 'NOT_CONNECTED', JSON.stringify(active));
let sum = engine.summary();
check('worker-engine summary: liveCount 0 / NOT_CONNECTED on an empty store',
  sum.liveCount === 0 && sum.liveState === 'NOT_CONNECTED' && sum.recordsCount === 0,
  JSON.stringify(sum));
// A spawned RECORD (even heartbeated) never becomes a live worker.
const rec = engine.spawnWorker({ parentTribeId: 'tribe-judah' });
engine.recordHeartbeat(rec.workerId, 'honesty probe heartbeat');
sum = engine.summary();
check('spawned + heartbeated record still reports live 0 / NOT_CONNECTED',
  sum.recordsCount === 1 && sum.liveCount === 0 &&
  sum.liveState === 'NOT_CONNECTED' &&
  engine.getWorkersActive().count === 0 &&
  engine.isLiveActive(engine.getWorker(rec.workerId)) === false,
  JSON.stringify(sum));
check('heartbeat age: recorded heartbeat ages, missing heartbeat is null (never 0)',
  typeof engine.heartbeatAgeMs(rec.workerId) === 'number' &&
  engine.heartbeatAgeMs('no-such-worker') === null);
engine.resetEngine();

const registry = await loadBundled('src/tribe-registry.ts', 'honesty-tribe-registry');
const emptyInputs = {
  assignments: {}, registryRows: {}, missions: [], missionAssignments: [],
  tasks: [], missionEvents: [], registryEvents: [], workers: [],
};
const records = registry.allPrincipalRecords(emptyInputs);
check('tribe registry: all 12 principals report liveCount 0 / NOT_CONNECTED',
  records.length === 12 && records.every((r) =>
    r.workers.liveCount === 0 && r.workers.runtimeState === 'NOT_CONNECTED'),
  JSON.stringify(records.map((r) => [r.id, r.workers.liveCount, r.workers.runtimeState])));
const withWorker = registry.allPrincipalRecords({
  ...emptyInputs,
  workers: [{ workerId: 'w-probe', parentTribeId: records[0].id,
    parentPrincipalId: records[0].id, approvalState: 'UNKNOWN',
    canonicalName: null, status: 'ACTIVE', lastHeartbeat: now }],
});
check('a recorded ACTIVE worker with a heartbeat still counts live 0 / NOT_CONNECTED',
  withWorker[0].workers.count === 1 && withWorker[0].workers.liveCount === 0 &&
  withWorker[0].workers.runtimeState === 'NOT_CONNECTED',
  JSON.stringify(withWorker[0].workers));

const console_ = await loadBundled('src/command-console.ts', 'honesty-command-console');
check('missing heartbeat reads "no heartbeat recorded", never "0s ago", and is stale',
  console_.heartbeatAgeText(null, now) === 'no heartbeat recorded' &&
  console_.isHeartbeatStale(null, now) === true &&
  console_.heartbeatAgeText(now, now) === '0s ago');
const header = console_.consoleHeader({
  records, missions: [], missionAssignments: [], tasks: [], missionEvents: [],
  registryEvents: [], knowledgeEvents: [], runs: [], toolDecisions: [],
  toolScopes: [], toolGrantEvents: [], readAtMs: now,
});
check('console header: liveWorkers 0 / NOT_CONNECTED, line says so verbatim',
  header.liveWorkers === 0 && header.runtimeState === 'NOT_CONNECTED' &&
  /live 0 \(NOT_CONNECTED\)/.test(header.line), header.line);
const emptyProfile = console_.emptyWorkerProfile(records[0]);
check('empty worker profile: UNKNOWN health, no heartbeat, live 0 / NOT_CONNECTED',
  emptyProfile.status.health === 'UNKNOWN' &&
  emptyProfile.status.heartbeatText === 'no heartbeat recorded' &&
  /live 0 \/ NOT_CONNECTED/.test(emptyProfile.status.derivation),
  JSON.stringify(emptyProfile.status));

/* ---------- DISCOVERED != VERIFIED ---------- */
const discovery = await loadBundled('src/candidate-discovery.ts', 'honesty-candidate-discovery');
// Seed one stored candidate that (dishonestly) claims
// SUPPORTED/VERIFIED: the index must re-label it, not echo it.
globalThis.localStorage.setItem('mti6_dex_registry_v1', JSON.stringify([{
  id: 'probe-dex', name: 'Probe DEX', cls: 'DEX', subclass: 'AMM',
  chains: ['base'], url: null, github: null, tokenSymbol: null,
  tokenAddress: null, source: 'honesty probe', discoveredAt: now,
  updatedAt: now, status: 'SUPPORTED', truthState: 'VERIFIED',
}]));
const index = discovery.buildCandidateDiscoveryIndex(now);
check('every discovered candidate is CANDIDATE / UNVERIFIED (none VERIFIED/SUPPORTED/AUTHORIZED)',
  index.summary.total >= 1 &&
  index.candidates.every((c) => c.status === 'CANDIDATE' &&
    c.truthState === 'UNVERIFIED') &&
  !/"(VERIFIED|SUPPORTED|TRANSACTIONALLY_AUTHORIZED)"/.test(
    JSON.stringify(index.candidates.map((c) => [c.status, c.truthState]))),
  `total=${index.summary.total}`);
check('candidate discovery honesty guard is clean',
  discovery.candidateDiscoveryHonestyViolations(index).length === 0,
  discovery.candidateDiscoveryHonestyViolations(index).join(','));
const baseProposal = {
  kind: 'OPPORTUNITY', name: 'Honesty Probe', source: 'probe source',
  evidenceRef: 'probe-evidence', actorRef: 'honesty-test',
};
check('discovery proposal claiming VERIFIED is refused',
  discovery.validateDiscoveryProposal({ ...baseProposal, truthState: 'VERIFIED' }).ok === false &&
  discovery.validateDiscoveryProposal(
    { ...baseProposal, verificationStatus: 'SUPPORTED' }).ok === false);
const okProposal = discovery.validateDiscoveryProposal(
  { ...baseProposal, truthState: 'UNVERIFIED' });
check('honest UNVERIFIED proposal routes to a pipeline capped at PREPARED',
  okProposal.ok === true && /caps at PREPARED/.test(okProposal.route ?? ''),
  JSON.stringify(okProposal));

const seams = await loadBundled(
  'src/earnings-discovery-seams.ts', 'honesty-earnings-seams');
check('every earnings discovery seam is PIPELINE_DRAFT_NOT_CONNECTED, down-state honest',
  seams.DISCOVERY_SEAMS.length > 0 && seams.DISCOVERY_SEAMS.every((s) =>
    s.state === 'PIPELINE_DRAFT_NOT_CONNECTED' &&
    ['NOT_CONNECTED', 'NO_DATA'].includes(s.downState) &&
    s.probeFirst.trim() && s.fallback.trim()),
  `seams=${seams.DISCOVERY_SEAMS.length}`);
const seamReady = seams.seamReadiness(seams.DISCOVERY_SEAMS[0].category, []);
check('seam readiness with no recorded finds is NO_DATA / NOT_CONNECTED, never connected',
  seamReady.readiness === 'NO_DATA' && seamReady.state === 'NOT_CONNECTED' &&
  seamReady.recordedFinds === 0, JSON.stringify(seamReady));

const depth = await loadBundled('src/platform-evidence-depth.ts', 'honesty-platform-depth');
const structured = await loadBundled('src/structured-depth.ts', 'honesty-structured-depth');
check('opportunity pipeline is DISCOVERED..PREPARED exactly, no EXECUTED stage',
  JSON.stringify([...structured.OPPORTUNITY_PIPELINE]) === JSON.stringify([
    'DISCOVERED', 'IDENTIFIED', 'DATA_VERIFIED', 'RISK_ANALYZED',
    'DEPENDENCIES_CHECKED', 'FRESHNESS_CHECKED', 'SIMULATED',
    'RANKED', 'RECOMMENDED', 'PREPARED']),
  JSON.stringify(structured.OPPORTUNITY_PIPELINE));
check('EXECUTED / SIGNED / SETTLED clamp DOWN to PREPARED and are flagged',
  ['EXECUTED', 'SIGNED', 'SETTLED'].every((s) => {
    const c = depth.clampOpportunityStage(s);
    return c.stage === 'PREPARED' && c.cappedFrom === s;
  }));
check('unrecognized / VERIFIED stage reads DISCOVERED, never promoted',
  depth.clampOpportunityStage('VERIFIED').stage === 'DISCOVERED' &&
  depth.clampOpportunityStage('TRANSACTIONALLY_AUTHORIZED').stage === 'DISCOVERED' &&
  depth.clampOpportunityStage(undefined).stage === 'DISCOVERED');
const board = depth.opportunityStageBoard([{
  id: 'probe-1', title: 'Probe', lane: 'DEX', kind: 'opportunity',
  pipelineStage: 'EXECUTED', evidenceCount: 0, sourceCount: 0,
  supportStatus: 'UNKNOWN', freshness: 'UNKNOWN',
}]);
check('stage board cap is PREPARED and a past-cap row shows PREPARED, flagged',
  board.cap === 'PREPARED' && board.rows[0].stage === 'PREPARED' &&
  board.rows[0].cappedFrom === 'EXECUTED' && board.rows[0].nextStage === null,
  JSON.stringify(board.rows[0]));

report();
