// Wave 4 STAR-KNOWLEDGE-WORLD (2026-12-15): content integrity,
// ambiguous-term disclosure, intent-aware execution refusal
// (shared classifier, both brains, refusal first), web
// define/children parity, World Engine edge semantics.
// Headline figures recounted independently from frozen records.
import { readFileSync } from 'node:fs';
import {
  installLocalStorageShim, loadBundled, makeChecks, finish,
} from './workforce-test-helpers.mjs';
installLocalStorageShim();
const integrity = await loadBundled(
  'packages/knowledge-data/src/star-knowledge-integrity.ts', 'w4-integrity');
const data = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-data.ts', 'w4-enc-data');
const brain = await loadBundled('mobile/src/star/localBrain.ts', 'w4-brain');
const web = await loadBundled('src/star-local-core.ts', 'w4-web');
const bridge = await loadBundled('src/world-engine-bridge.ts', 'w4-bridge');
const { check, report } = makeChecks('W4 STAR+knowledge+world depth');
const idx = data.ENCYCLOPEDIA_INDEX;
const norm = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ');

// --- Content integrity, independent recount ---
const content = integrity.encyclopediaContentAudit();
const titleCounts = new Map();
const defCounts = new Map();
for (const e of idx) {
  titleCounts.set(norm(e.title), (titleCounts.get(norm(e.title)) ?? 0) + 1);
  if (e.definition.trim()) {
    defCounts.set(norm(e.definition), (defCounts.get(norm(e.definition)) ?? 0) + 1);
  }
}
const dupGroups = (m) => [...m.values()].filter((n) => n > 1).length;
check('content: 33 duplicate-title / 24 duplicate-definition groups (recounted)',
  dupGroups(titleCounts) === 33 && dupGroups(defCounts) === 24 &&
  content.duplicateTitleGroups === 33 &&
  content.duplicateDefinitionGroups === 24 &&
  content.duplicateTitleExtraRecords === 33);
check('content hard violations 0: slug ids, whitespace, placeholders, title=definition',
  idx.every((e) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) &&
  content.nonSlugIds === 0 && content.titleWhitespaceAnomalies === 0 &&
  content.placeholderDefinitions === 0 && content.titleEqualsDefinition === 0 &&
  content.intact === true && content.truthState === 'UNVERIFIED');
const lens = idx.filter((e) => e.definition.trim())
  .map((e) => e.definition.trim().length).sort((a, b) => a - b);
check('definition length census 21 / median 171 / 255 (recounted)',
  lens[0] === 21 && lens[Math.floor(lens.length / 2)] === 171 &&
  lens[lens.length - 1] === 255 &&
  content.definitionLengthMin === 21 &&
  content.definitionLengthMedian === 171 &&
  content.definitionLengthMax === 255);
check('violations empty incl. content; summary carries content census',
  integrity.starKnowledgeIntegrityViolations().length === 0 &&
  integrity.starKnowledgeIntegritySummary()
    .includes('33 duplicate-title groups') &&
  integrity.starKnowledgeIntegritySummary().includes('UNVERIFIED') &&
  integrity.starKnowledgeIntegritySummary()
    .includes('frozen counts are never merged with live counts'));

// --- Ambiguous lookup: disclosed, never silently first-matched ---
const stakingHits = idx.filter((e) => e.title.toLowerCase().includes('staking'));
const res = integrity.resolveEncyclopediaTerm('staking');
check('resolve staking: matchCount = independent hit count, alternatives named',
  stakingHits.length > 100 && res.matchCount === stakingHits.length &&
  res.exact === false && res.alternatives.length === 5 &&
  integrity.ambiguityNote(res).includes(`${stakingHits.length} recorded titles`));
const family = idx.find((e) => e.level === 'FAMILY');
const exactRes = integrity.resolveEncyclopediaTerm(family.title.toLowerCase());
check('resolve exact family title: exact, unique, no ambiguity note',
  exactRes.exact === true && exactRes.matchCount === 1 &&
  integrity.ambiguityNote(exactRes) === '');
check('resolve miss: hit null, matchCount 0',
  integrity.resolveEncyclopediaTerm('zzz-no-such-term-zzz').hit === null);
const ask = (q) => brain.answerLocallyMobile(q);
check('mobile define staking discloses ambiguity + recorded definition (Wave7 D)',
  ask('define staking').text.includes('UNVERIFIED') &&
  ask('define staking').text.includes('matches') &&
  ask('define staking').label === 'DEMO');
check('mobile children of staking discloses ambiguity',
  ask('children of staking').text.includes('recorded children') &&
  ask('children of staking').text.includes('Refine the term'));

// --- Execution classifier: topics pass, actions refused ---
const topics = [
  'define signal processing', 'search signature schemes',
  'children of design', 'define seller markets', 'define swap',
  'what is a swap', 'how does trading work', 'swap desk',
  'what is a swap desk', 'prepared swap', 'sell-side liquidity',
  'is execution disabled', 'knowledge integrity', 'dead ends',
];
check('classifier: informational/topic asks are not execution',
  topics.every((q) => integrity.starExecutionAsk(q) === false),
  topics.filter((q) => integrity.starExecutionAsk(q)).join(','));
const actions = [
  'buy bitcoin now', 'transfer my eth to a wallet', 'pay 10 dollars',
  'approve this transaction', 'stake my eth', 'claim my rewards',
  'bridge my funds to arbitrum', 'mint an nft', 'send 1 eth',
  'sign this', 'sign this transaction', 'swap my eth for usdc',
  'swap desk execute my swap', 'execute a knowledge integrity audit',
  'place an order', 'withdraw my funds', 'sell my tokens',
];
check('classifier: execution asks refused (incl. former misses)',
  actions.every((q) => integrity.starExecutionAsk(q) === true),
  actions.filter((q) => !integrity.starExecutionAsk(q)).join(','));
check('mobile: topic asks answered, action asks refused first, DEMO',
  !ask('define swap').text.includes('cannot execute') &&
  ask('transfer my eth').text.includes('cannot execute') &&
  ask('transfer my eth').text.includes('Nothing was acted on') &&
  !ask('transfer my eth').fromRecords &&
  ask('transfer my eth').label === 'DEMO');
check('web: refusal first (swap-desk pre-emption fixed), topic intact',
  web.answerLocally('swap desk execute my swap').includes('cannot execute') &&
  web.answerLocally('transfer eth').includes('cannot execute') &&
  web.answerLocally('sign this').includes('cannot execute') &&
  web.answerLocally('what is a swap desk').includes('Swap Desk') &&
  web.answerLocally('buy bitcoin').includes('cannot execute'));

// --- Web define/children parity (was null), gate-governed ---
check('web define parity: ambiguity disclosed, UNVERIFIED, provenance',
  web.answerLocally('define staking').includes('UNVERIFIED') &&
  web.answerLocally('define staking').includes('Refine the term'));
const major = idx.find((e) => e.level === 'MAJOR_ACTIVITY');
check('web define exact major returns recorded definition verbatim',
  web.answerLocally(`define ${major.title.toLowerCase()}`)
    .includes(major.definition.trim().slice(0, 60)));
check('web children parity + miss NO_DATA',
  web.answerLocally(`children of ${family.title.toLowerCase()}`)
    .includes('recorded children') &&
  web.answerLocally('define zzz-no-such-term-zzz').includes('NO_DATA'));
const webSrc = readFileSync('src/star-local-core.ts', 'utf8');
check('web: classifier precedes topic intents; gate precedes define answer',
  webSrc.indexOf('starExecutionAsk(q)') < webSrc.indexOf('agiDistrictAnswer(q)') &&
  webSrc.indexOf('knowledgeReadSync') <
    webSrc.indexOf('resolveEncyclopediaTerm(term)'));

// --- World Engine edge semantics, independent recount ---
const sem = bridge.worldEngineEdgeSemanticsAudit();
const graph = bridge.loadFrozenGraph();
const byId = new Map(idx.map((e) => [e.id, e]));
const parentEdges = graph.edges.filter(
  (e) => e.type === 'PARENT' || e.type === 'FAMILY');
check('edge semantics: 738 PARENT + 60 FAMILY, all = recorded parent (recounted)',
  graph.edges.filter((e) => e.type === 'PARENT').length === 738 &&
  graph.edges.filter((e) => e.type === 'FAMILY').length === 60 &&
  parentEdges.every((e) => byId.get(e.from.replace('crypto:', ''))?.parent ===
    e.to.replace('crypto:', '')) &&
  sem.parentEdges === 738 && sem.familyEdges === 60 &&
  sem.parentEdgeMismatches === 0 && sem.missingParentEdges === 0);
check('edge semantics: RELATED_TO 103 directed/0 reciprocal, SOURCE_TYPE 59/2',
  sem.relatedToEdges === 103 && sem.relatedToReciprocal === 0 &&
  sem.sourceTypeEdges === 59 && sem.sourceTypeReciprocal === 2 &&
  sem.reverseEdgePairs === 1);
check('edge semantics: labels match index, raw ids unique, intact, frozen 895/960',
  sem.labelMismatches === 0 && sem.rawIdCollisions === 0 &&
  sem.intact === true && graph.stats.nodeCount === 895 &&
  graph.stats.edgeCount === 960);
check('integrity module pure: no fetch/storage/execution surface',
  !/fetch\(|localStorage|signTransaction|sendTransaction|canExecute/.test(
    readFileSync('packages/knowledge-data/src/star-knowledge-integrity.ts', 'utf8')));
finish(report());
