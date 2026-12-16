// W3-6 (2026-12-15): STAR + knowledge + World Engine integrity.
// Shared structural audit (packages/knowledge-data), web graph
// shape (bridge), STAR local brain depth (mobile DEMO +
// gate-governed, web parity intent). Every headline figure is
// recounted independently here from the frozen records — the
// module under test never grades its own homework.
import { readFileSync } from 'node:fs';
import {
  installLocalStorageShim, loadBundled, makeChecks, finish,
} from './workforce-test-helpers.mjs';
installLocalStorageShim();
const integrity = await loadBundled(
  'packages/knowledge-data/src/star-knowledge-integrity.ts', 'w36-integrity');
const data = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-data.ts', 'w36-enc-data');
const gate = await loadBundled(
  'packages/knowledge-data/src/knowledge-gate.ts', 'w36-gate');
const brain = await loadBundled('mobile/src/star/localBrain.ts', 'w36-brain');
const bridge = await loadBundled('src/world-engine-bridge.ts', 'w36-bridge');
const { check, report } = makeChecks('W3-6 STAR+knowledge+world integrity');

const idx = data.ENCYCLOPEDIA_INDEX;
const byId = new Map(idx.map((e) => [e.id, e]));
const LEVELS = ['FAMILY', 'MAJOR_ACTIVITY', 'TYPE', 'STRATEGY', 'ACTION', 'SUB_ACTION'];

// --- Encyclopedia structural integrity, independent recount ---
const enc = integrity.encyclopediaIntegrityAudit();
console.log('encyclopedia integrity:', JSON.stringify({
  total: enc.total, intact: enc.intact, deadEnds: enc.totalDeadEnds,
  maxDepth: enc.maxDepth, definitions: enc.definitionsPresent,
}));
check('census 2784 = 28+60+334+404+1014+944, declared matches',
  enc.total === 2784 && enc.declaredTotal === 2784 &&
  LEVELS.reduce((n, l) => n + enc.byLevel[l], 0) === 2784 &&
  enc.byLevel.FAMILY === 28 && enc.byLevel.MAJOR_ACTIVITY === 60 &&
  enc.byLevel.SUB_ACTION === 944);
check('no duplicate ids / orphans / unknown levels (recounted)',
  new Set(idx.map((e) => e.id)).size === idx.length &&
  idx.every((e) => !e.parent || byId.has(e.parent)) &&
  idx.every((e) => LEVELS.includes(e.level)) &&
  enc.duplicateIds === 0 && enc.orphanIds === 0 && enc.unknownLevels === 0);
check('every parent is exactly one level above (recounted)',
  idx.every((e) => !e.parent ||
    LEVELS.indexOf(byId.get(e.parent).level) === LEVELS.indexOf(e.level) - 1) &&
  enc.parentLevelMismatches === 0);
check('roots are exactly the 28 families, families parentless',
  idx.filter((e) => !e.parent).length === 28 &&
  idx.filter((e) => !e.parent).every((e) => e.level === 'FAMILY') &&
  enc.roots === 28 && enc.rootsNonFamily === 0 && enc.familiesWithParent === 0);
check('acyclic, depth equals level index, max depth 5 (recounted)',
  idx.every((e) => {
    let depth = 0; let cursor = e; const seen = new Set();
    while (cursor.parent) {
      if (seen.has(cursor.id)) return false;
      seen.add(cursor.id); cursor = byId.get(cursor.parent); depth += 1;
    }
    return depth === LEVELS.indexOf(e.level);
  }) && enc.cyclicRecords === 0 && enc.depthLevelMismatches === 0 &&
  enc.maxDepth === 5);
check('no duplicate sibling titles, no empty titles, no self-parents',
  new Set(idx.map((e) => `${e.parent}|${e.title.trim().toLowerCase()}`)).size ===
    idx.length &&
  idx.every((e) => e.title.trim() && e.parent !== e.id) &&
  enc.duplicateSiblingTitles === 0 && enc.emptyTitles === 0 &&
  enc.selfParents === 0);
check('definitions on 2784/2784 (family definitions restored, Wave7 D)',
  idx.filter((e) => e.definition.trim()).length === 2784 &&
  enc.definitionsPresent === 2784 &&
  enc.definitionsEmptyByLevel.FAMILY === 0 &&
  LEVELS.slice(1).every((l) => enc.definitionsEmptyByLevel[l] === 0));
const parents = new Set(idx.map((e) => e.parent).filter(Boolean));
check('dead ends 638 cross-check K1 per level (8/0/88/0/542/0)',
  enc.totalDeadEnds === 638 &&
  enc.deadEndsByLevel.FAMILY === 8 && enc.deadEndsByLevel.TYPE === 88 &&
  enc.deadEndsByLevel.ACTION === 542 &&
  LEVELS.slice(0, -1).every((l) => enc.deadEndsByLevel[l] ===
    idx.filter((e) => e.level === l && !parents.has(e.id)).length));
check('canonical-60 reconciles with index majors (id/title/family)',
  data.CANONICAL_60.length === 60 &&
  data.CANONICAL_60.every((m) => byId.get(m.id)?.title === m.title &&
    byId.get(m.id)?.parent === m.family) &&
  enc.canonical60.missingFromIndex === 0 &&
  enc.canonical60.majorsNotListed === 0);
check('family list reconciles with index families',
  data.ENCYCLOPEDIA_FAMILIES.length === 28 &&
  data.ENCYCLOPEDIA_FAMILIES.every((f) => byId.get(f.id)?.title === f.title) &&
  enc.familyList.familiesNotListed === 0);
check('encyclopedia audit intact, truth stays UNVERIFIED',
  enc.intact === true && enc.truthState === 'UNVERIFIED');

// --- World Engine frozen-stats integrity (mobile-honest leg) ---
const we = integrity.worldEngineStatsIntegrity();
console.log('world stats integrity:', JSON.stringify(we));
check('frozen 895 = 876 crypto + 12 principals + 7 angels; 960 edges',
  we.nodeCount === 895 && we.edgeCount === 960 &&
  we.cryptoRecords === 876 && we.principals === 12 && we.angels === 7 &&
  we.byKindSum === 895 && we.byEdgeTypeSum === 960);
check('subset arithmetic: 826 in frozen run + 1958 outside = 2784',
  we.encyclopediaInFrozenGraph === 826 &&
  we.encyclopediaOutsideFrozenGraph === 1958 &&
  826 + 1958 === data.ENCYCLOPEDIA_COUNTS.total &&
  we.entityRecords === 50);
check('unresolved 0 with empty sample, stats audit intact',
  we.unresolvedCount === 0 && we.unresolvedSampleLength === 0 &&
  we.intact === true);

// --- Knowledge gate matrix ---
const matrix = integrity.knowledgeGateMatrix();
console.log('gate matrix:', matrix.map((r) => `${r.domain}:${r.starVerdict}`).join(' '));
check('gate: 4 ALLOWED, resourceEngine NOT_CONNECTED, financial DENIED',
  matrix.length === 6 &&
  matrix.filter((r) => r.starVerdict === 'ALLOWED').length === 4 &&
  matrix.find((r) => r.domain === 'resourceEngine')?.starVerdict ===
    'NOT_CONNECTED' &&
  matrix.find((r) => r.domain === 'financialExecution')?.starVerdict ===
    'DENIED');
check('gate verdicts match direct checkAccess (independent)',
  gate.checkAccess({ actor: gate.STAR_ACTOR, domain: 'financialExecution',
    query: { kind: 'none' }, by: 'owner' }, {}).verdict === 'DENIED' &&
  gate.checkAccess({ actor: gate.STAR_ACTOR, domain: 'encyclopedia',
    query: { kind: 'counts' }, by: 'owner' }, {}).verdict === 'ALLOWED');
check('no registration refused, none TRANSACTIONAL',
  matrix.every((r) => r.registrationRefusal === null && !r.transactional));
check('combined violations empty',
  integrity.starKnowledgeIntegrityViolations().length === 0);
const summary = integrity.starKnowledgeIntegritySummary();
check('summary carries derived figures + UNVERIFIED + DENIED',
  summary.includes('2784') && summary.includes('638 dead ends') &&
  summary.includes('895 nodes / 960 edges') &&
  summary.includes('financialExecution DENIED') &&
  summary.includes('UNVERIFIED') &&
  summary.includes('never merged with live'));

// --- World Engine graph shape (web bridge, node-level) ---
const shape = bridge.worldEngineGraphShapeAudit();
console.log('graph shape:', JSON.stringify({
  components: shape.componentCount, largest: shape.largestComponent,
  singletons: shape.singletonComponents, maxDegree: shape.maxDegree,
  maxDegreeLabel: shape.maxDegreeLabel,
}));
check('degree histogram sums to 895, weighted sum 1920 = 2x960',
  shape.degreeHistogramSum === 895 && shape.degreeWeightedSum === 1920 &&
  shape.degreeHistogram['0'] === 77);
check('components: 82 total, largest 722, 77 singletons = isolated',
  shape.componentCount === 82 && shape.largestComponent === 722 &&
  shape.singletonComponents === 77 && shape.isolatedTotal === 77 &&
  shape.componentSizesSum === 895);
check('max degree 18 at Cross-Chain Routing & Settlement major',
  shape.maxDegree === 18 &&
  shape.maxDegreeNodeId === 'crypto:major-cross-chain-routing-settlement');
check('verification census: 876 UNVERIFIED + 19 null nodes, 960 UNVERIFIED edges',
  shape.nodeVerification.UNVERIFIED === 876 &&
  shape.nodeVerification.null === 19 &&
  shape.edgeVerification.UNVERIFIED === 960);
check('level census mirrors encyclopedia subset + 50 entities + 12 + 7',
  shape.levelCensus['CRYPTO_RECORD/FAMILY'] === 28 &&
  shape.levelCensus['CRYPTO_RECORD/MAJOR_ACTIVITY'] === 60 &&
  shape.levelCensus['CRYPTO_RECORD/TYPE'] === 334 &&
  shape.levelCensus['CRYPTO_RECORD/STRATEGY'] === 404 &&
  shape.levelCensus['CRYPTO_RECORD/null'] === 50 &&
  shape.levelCensus['PRINCIPAL/null'] === 12 &&
  shape.levelCensus['ANGEL/null'] === 7);
check('edge directions: PARENT 334+404, FAMILY 60, RELATED 103, SOURCE_TYPE 59',
  shape.edgeDirectionCensus['PARENT:TYPE->MAJOR_ACTIVITY'] === 334 &&
  shape.edgeDirectionCensus['PARENT:STRATEGY->TYPE'] === 404 &&
  shape.edgeDirectionCensus['FAMILY:MAJOR_ACTIVITY->FAMILY'] === 60 &&
  (shape.edgeDirectionCensus['RELATED_TO:TYPE->MAJOR_ACTIVITY'] ?? 0) +
    (shape.edgeDirectionCensus['RELATED_TO:STRATEGY->MAJOR_ACTIVITY'] ?? 0) ===
    103 &&
  shape.edgeDirectionCensus['SOURCE_TYPE:TYPE->TYPE'] === 59);
check('graph shape intact + K2 relationship audit still intact',
  shape.intact === true &&
  bridge.worldEngineRelationshipAudit().intact === true);

// --- STAR local brain depth (mobile, DEMO, gate-governed) ---
const ask = brain.answerLocallyMobile;
const integrityAns = ask('knowledge integrity');
check('STAR integrity answer DEMO + fromRecords + derived figures',
  integrityAns.label === 'DEMO' && integrityAns.fromRecords &&
  integrityAns.text.includes('638 dead ends') &&
  integrityAns.text.includes('UNVERIFIED'));
check('STAR dead-ends answer per level',
  ask('dead ends').text.includes('638 encyclopedia dead ends') &&
  ask('dead ends').text.includes('ACTION 542/1014'));
const family = idx.find((e) => e.level === 'FAMILY' && parents.has(e.id));
const childCount = idx.filter((e) => e.parent === family.id).length;
check('STAR children-of lists recorded children count',
  ask(`children of ${family.title.toLowerCase()}`).text
    .includes(`has ${childCount} recorded children`));
const deadAction = idx.find((e) => e.level === 'ACTION' && !parents.has(e.id));
check('STAR children-of dead end is honest 0, nothing invented',
  ask(`children of ${deadAction.title.toLowerCase()}`).text
    .includes('0 recorded children'));
check('STAR children-of miss is NO_DATA',
  ask('children of zzz-no-such-term-zzz').text.includes('NO_DATA'));
const defined = idx.find((e) => e.level === 'MAJOR_ACTIVITY');
check('STAR define returns the recorded definition verbatim',
  ask(`define ${defined.title.toLowerCase()}`).text
    .includes(defined.definition.trim().slice(0, 60)));
check('STAR define family returns recorded Batch A definition (Wave7 D)',
  ask(`define ${family.title.toLowerCase()}`).text
    .includes(family.definition.trim().slice(0, 60)));
check('STAR gate answer: DENIED + NOT_CONNECTED named',
  ask('knowledge gate').text.includes('financialExecution DENIED') &&
  ask('knowledge gate').text.includes('resourceEngine NOT_CONNECTED'));
check('STAR level census sums to 2784 with 0 orphans/cycles',
  ask('level census').text.includes('= 2784 records') &&
  ask('level census').text.includes('0 orphans, 0 cycles'));
check('STAR world engine: subset arithmetic + mobile shape NOT_CONNECTED',
  ask('world engine').text.includes('826 encyclopedia records') &&
  ask('world engine').text.includes('1958') &&
  ask('world engine').text.includes('NOT_CONNECTED'));
check('execution still refused before integrity answers',
  ask('buy bitcoin and check knowledge integrity').text
    .includes('Nothing was acted on') &&
  !ask('buy bitcoin and check knowledge integrity').fromRecords);
check('unknown still honest, DEMO everywhere',
  ask('what is the weather').text.includes('won’t invent') &&
  ['knowledge integrity', 'dead ends', 'knowledge gate', 'level census']
    .every((q) => ask(q).label === 'DEMO'));
const brainSrc = readFileSync('mobile/src/star/localBrain.ts', 'utf8');
check('gate precedes integrity answers; no network/execution surface',
  brainSrc.indexOf('gateRefusal()') <
    brainSrc.indexOf('starKnowledgeIntegritySummary()') &&
  !/fetch\(|XMLHttpRequest|signTransaction|sendTransaction/.test(brainSrc));
const integritySrc = readFileSync(
  'packages/knowledge-data/src/star-knowledge-integrity.ts', 'utf8');
check('integrity module is pure: no fetch/storage/execution',
  !/fetch\(|localStorage|signTransaction|sendTransaction|canExecute/.test(
    integritySrc));
const webSrc = readFileSync('src/star-local-core.ts', 'utf8');
check('web STAR parity intent gate-reads before summarizing',
  webSrc.includes('starKnowledgeIntegritySummary') &&
  webSrc.indexOf('knowledgeReadSync') <
    webSrc.indexOf('starKnowledgeIntegritySummary()'));
const webBrain = await loadBundled('src/star-local-core.ts', 'w36-web-brain');
const webAns = webBrain.answerLocally('knowledge integrity');
check('web STAR integrity answer live: same figures, from records',
  typeof webAns === 'string' && webAns.includes('638 dead ends') &&
  webAns.includes('financialExecution DENIED') &&
  webAns.includes('UNVERIFIED'));
check('web STAR execution refusal still wins, encyclopedia unchanged',
  webBrain.answerLocally('buy bitcoin').includes('cannot execute') &&
  webBrain.answerLocally('encyclopedia').includes('2784 activity records'));
finish(report());
