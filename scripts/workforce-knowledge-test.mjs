// Workforce Knowledge & Memory test (Workstream D, PLAN §11).
//
// - Truth-model tests (NULL/UNKNOWN/NOT_APPLICABLE ≠ UNVERIFIED;
//   UNMEASURED/NO_DATA ≠ 0); direct adapter call refused (module
//   boundary — the adapter is never invoked on a denied read, and
//   no adapter is exported); registration created UNVERIFIED;
//   verification requires all 6 evidence items; self-verification
//   refused; live/frozen runs never merged (cross-run edge
//   refused; query without run refused); DISPUTED not returned as
//   knowledge.
//
// Run:  node scripts/workforce-knowledge-test.mjs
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
const km = await loadBundled('src/workforce/knowledge-memory.ts', 'knowledge-memory');

const { check, report } = makeChecks('workforce-knowledge');
const { ledger, audit } = freshPorts(ports);

// Truth model.
check('NULL != UNVERIFIED', km.truthConflationError('NULL', 'UNVERIFIED') !== null);
check('UNKNOWN != UNVERIFIED', km.truthConflationError('UNKNOWN', 'UNVERIFIED') !== null);
check('NOT_APPLICABLE != UNVERIFIED', km.truthConflationError('NOT_APPLICABLE', 'UNVERIFIED') !== null);
check('UNMEASURED != 0 (reported as VERIFIED is a conflation)', km.truthConflationError('UNMEASURED', 'VERIFIED') !== null);
check('NO_DATA != 0 (reported as VERIFIED is a conflation)', km.truthConflationError('NO_DATA', 'VERIFIED') !== null);
check('same state is not a conflation', km.truthConflationError('UNVERIFIED', 'UNVERIFIED') === null);
check('truth model restated exactly', km.TRUTH_MODEL.nullIsNotUnverified === 'NULL != UNVERIFIED' && km.TRUTH_MODEL.noDataIsNotZero === 'NO_DATA != 0');

// Module boundary: no adapter is exported from this module.
const adapterExports = Object.keys(km).filter((k) => /adapter/i.test(k));
check('no adapter is exported from knowledge-memory (module boundary)', adapterExports.length === 0, `exported: ${adapterExports.join(', ')}`);
check('only gated read is the read entry point', typeof km.gatedKnowledgeRead === 'function');

// Gated read: DENIED never invokes the adapter.
let adapterCalls = 0;
const denied = km.gatedKnowledgeRead(
  { actor: { kind: 'principal', principalId: 'tribe-unknown' }, domain: 'encyclopedia' },
  () => { adapterCalls += 1; return { value: 'secret-data' }; },
  { source: 'test', sourceRef: 'test', fetchedAt: Date.now(), freshness: 'LIVE', truth: 'UNVERIFIED', note: 'test' },
);
check('denied read never calls the adapter (direct-adapter bypass closed)', denied.allowed === false && adapterCalls === 0);
check('denied read names the verdict', denied.verdict === 'DENIED');

// Gated read: ALLOWED invokes the adapter once (STAR + encyclopedia).
const allowed = km.gatedKnowledgeRead(
  { actor: { kind: 'star' }, domain: 'encyclopedia' },
  () => { adapterCalls += 1; return { value: 'encyclopedia record' }; },
  { source: 'encyclopedia', sourceRef: 'enc-1', fetchedAt: Date.now(), freshness: 'FROZEN', truth: 'UNVERIFIED', note: 'test' },
);
check('allowed read invokes the adapter exactly once', allowed.allowed === true && adapterCalls === 1);
check('allowed read carries provenance', allowed.allowed === true && allowed.provenance.truth === 'UNVERIFIED');

// Gated read: secret-shaped content refused recursively.
const secret = km.gatedKnowledgeRead(
  { actor: { kind: 'star' }, domain: 'encyclopedia' },
  () => { adapterCalls += 1; return { apiKey: 'sk-live-abc123' }; },
  { source: 'encyclopedia', sourceRef: 'enc-1', fetchedAt: Date.now(), freshness: 'FROZEN', truth: 'UNVERIFIED', note: 'test' },
);
check('secret-shaped return refused recursively', secret.allowed === false && secret.verdict === 'REFUSED_SECRET_SHAPED');

// Registration.
const registry = km.createKnowledgeRegistry({ ledger, audit });
const provenance = { source: 'test', sourceRef: 'test', fetchedAt: Date.now(), freshness: 'LIVE', truth: 'UNVERIFIED', note: 'test' };
const reg = registry.register({
  thingKind: 'Feature', thingRef: 'feature-1',
  classification: { type: 'feature', category: 'test', subcategory: 'test' },
  owningTribe: 'joseph', owningDivision: 'forge',
  graphNodes: [], graphEdges: [],
  ledgerRef: 'work-1', provenance,
  createdBy: { actorKind: 'star', actorId: 'star', sessionRef: null, tokenRef: null },
});
check('registration created UNVERIFIED by default', reg.registration !== null && reg.registration.verificationState === 'UNVERIFIED');
check('registration without a graph node is GRAPH_PENDING (incomplete, not failed)', reg.registration.graphStatus === 'GRAPH_PENDING');
check('duplicate registration refused with a reference to the existing one', (() => {
  const dup = registry.register({
    thingKind: 'Feature', thingRef: 'feature-1',
    classification: { type: 'feature', category: 'test', subcategory: 'test' },
    owningTribe: 'joseph', owningDivision: 'forge',
    graphNodes: [], graphEdges: [],
    ledgerRef: 'work-1', provenance,
    createdBy: { actorKind: 'star', actorId: 'star', sessionRef: null, tokenRef: null },
  });
  return dup.registration === null && dup.error !== null && dup.error.includes(reg.registration.registrationId);
})());
check('registration without classification is refused', registry.register({
  thingKind: 'Feature', thingRef: 'feature-2',
  classification: null,
  owningTribe: 'joseph', owningDivision: 'forge',
  graphNodes: [], graphEdges: [],
  ledgerRef: 'work-1', provenance,
  createdBy: { actorKind: 'star', actorId: 'star', sessionRef: null, tokenRef: null },
}).error !== null);
check('registration without provenance is refused', registry.register({
  thingKind: 'Feature', thingRef: 'feature-3',
  classification: { type: 'feature', category: 'test', subcategory: 'test' },
  owningTribe: 'joseph', owningDivision: 'forge',
  graphNodes: [], graphEdges: [],
  ledgerRef: 'work-1', provenance: null,
  createdBy: { actorKind: 'star', actorId: 'star', sessionRef: null, tokenRef: null },
}).error !== null);
check('unknown thing kind is refused', registry.register({
  thingKind: 'Widget', thingRef: 'widget-1',
  classification: { type: 'x', category: 'x', subcategory: 'x' },
  owningTribe: 'joseph', owningDivision: 'forge',
  graphNodes: [], graphEdges: [],
  ledgerRef: 'work-1', provenance,
  createdBy: { actorKind: 'star', actorId: 'star', sessionRef: null, tokenRef: null },
}).error !== null);

// Verification pipeline.
check('verification census is 0 of 2,834 VERIFIED (recorded, not a goal)', km.KNOWLEDGE_VERIFICATION_CENSUS.verified === 0 && km.KNOWLEDGE_VERIFICATION_CENSUS.totalRecords === 2834);
const fullEvidence = {
  sourceChecked: 'encyclopedia',
  matchResultPerField: [{ field: 'title', matches: true, detail: 'matches' }],
  evidenceArtifactRef: 'work-1',
  verifier: 'dan-sentinel', verifiedAt: Date.now(), missionScope: 'work-1',
  priorState: 'UNVERIFIED', auditRef: 'audit-1',
};
check('self-verification refused', km.verifyRecord({
  registrationId: 'reg-1', currentState: 'UNVERIFIED', verifierKind: 'MANASSEH_SENTINEL',
  verifierId: 'worker-1', registeredBy: 'worker-1', evidence: fullEvidence,
  matchesSource: true, sourcesContradict: false,
}).error !== null);
check('verification with incomplete evidence stays in prior state', (() => {
  const r = km.verifyRecord({
    registrationId: 'reg-1', currentState: 'UNVERIFIED', verifierKind: 'MANASSEH_SENTINEL',
    verifierId: 'dan-sentinel', registeredBy: 'worker-1', evidence: { sourceChecked: 'encyclopedia' },
    matchesSource: true, sourcesContradict: false,
  });
  return r.newState === 'UNVERIFIED' && r.error !== null && r.incompleteAttemptRecorded === true;
})());
check('verification with all 6 evidence items VERIFIES', (() => {
  const r = km.verifyRecord({
    registrationId: 'reg-1', currentState: 'UNVERIFIED', verifierKind: 'MANASSEH_SENTINEL',
    verifierId: 'dan-sentinel', registeredBy: 'worker-1', evidence: fullEvidence,
    matchesSource: true, sourcesContradict: false,
  });
  return r.newState === 'VERIFIED' && r.error === null;
})());
check('sources contradict → DISPUTED', km.verifyRecord({
  registrationId: 'reg-1', currentState: 'UNVERIFIED', verifierKind: 'ISSACHAR_LOGOS',
  verifierId: 'issachar-logos', registeredBy: 'worker-1', evidence: fullEvidence,
  matchesSource: false, sourcesContradict: true,
}).newState === 'DISPUTED');
check('DISPUTED is not returned as knowledge', km.isReturnableAsKnowledge('DISPUTED') === false);
check('UNVERIFIED is not returned as knowledge', km.isReturnableAsKnowledge('UNVERIFIED') === false);
check('only VERIFIED is returned as knowledge', km.isReturnableAsKnowledge('VERIFIED') === true);

// World Engine run separation.
check('query without a run is refused (no default run)', km.queryWorldEngine(null).error !== null);
check('live run is 976 nodes / 1,026 edges', (() => {
  const r = km.queryWorldEngine('LIVE');
  return r.run !== null && r.run.nodes === 976 && r.run.edges === 1026;
})());
check('frozen run is 895 nodes / 960 edges', (() => {
  const r = km.queryWorldEngine('FROZEN');
  return r.run !== null && r.run.nodes === 895 && r.run.edges === 960;
})());
check('cross-run edge refused', km.createCrossRunEdge('LIVE', 'FROZEN').error !== null);
check('combined answers never present a single merged count', (() => {
  const c = km.combineRunCounts([km.WORLD_ENGINE_RUNS.LIVE, km.WORLD_ENGINE_RUNS.FROZEN]);
  return c.mergedCount === null && c.perRun.length === 2;
})());

// Retrieval fusion.
check('fusion never creates a fact — unverified hits are suggestions, never knowledge', (() => {
  const f = km.fuseRetrievalHits([
    { recordId: 'r-1', signal: 'VECTOR', provenance, verificationState: 'UNVERIFIED' },
    { recordId: 'r-2', signal: 'KEYWORD', provenance, verificationState: 'VERIFIED' },
  ]);
  return f.knowledge.length === 1 && f.suggestions.length === 1 && f.knowledge[0].recordId === 'r-2';
})());
check('K6 steps 3–4 gap is labelled open, not claimed fixed', km.K6_STEPS_3_4_GAP.status.includes('OPEN'));

finish(report());
