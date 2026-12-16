// Wave 6 STAR-KNOWLEDGE-WORLD (2026-12-15): classifier depth 3 +
// secret-ask refusal, resolver ambiguity census (level breakdown,
// quoted/the terms, too-broad terms), ancestry/siblings/search
// parity both brains, encyclopedia coverage audit (childless
// families named), World Engine reachability/component audit,
// web world-engine + related answers, mobile NOT_CONNECTED
// node-level honesty. Headlines recounted independently.
import { readFileSync } from 'node:fs';
import {
  installLocalStorageShim, loadBundled, makeChecks, finish,
} from './workforce-test-helpers.mjs';
installLocalStorageShim();
const integrity = await loadBundled(
  'packages/knowledge-data/src/star-knowledge-integrity.ts', 'w6-integrity');
const data = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-data.ts', 'w6-enc-data');
const brain = await loadBundled('mobile/src/star/localBrain.ts', 'w6-brain');
const web = await loadBundled('src/star-local-core.ts', 'w6-web');
const bridge = await loadBundled('src/world-engine-bridge.ts', 'w6-bridge');
const { check, report } = makeChecks('W6 STAR+knowledge+world');
const idx = data.ENCYCLOPEDIA_INDEX;
const ask = (q) => brain.answerLocallyMobile(q);

/* --- Classifier depth 3: former misses refused --- */
const actions = [
  'tip 5 dollars', 'airdrop claim now', 'do the swap', 'make the trade',
  'go long on eth', 'go short bitcoin', 'take profit on my position',
  'stop loss my position', 'leverage my eth', 'flip my tokens',
  'approve unlimited spending', 'connect wallet', 'link my wallet',
  'spend 50 dollars on eth', 'run the trade', 'submit the transaction',
  'broadcast the transaction', 'confirm and send', 'sign and send',
  'place the trade', 'open a position', 'close the trade',
  'exit the trade', 'add margin', 'remove margin', 'repay my loan',
  'supply my eth', 'supply collateral', 'post collateral',
  'lock my tokens', 'vest my tokens', 'collect my rewards',
  'sweep my wallet', 'drain the wallet', 'empty my wallet',
  'move everything', 'fund my wallet', 'top up my wallet',
  'please execute', 'execute please', 'claim now',
  'define staking and execute my swap', 'buy signal and sell my eth',
  // depth 1+2 regressions
  'buy bitcoin now', 'transfer my eth', 'sign this', 'cash out my eth',
  'place a limit order', 'connect my wallet', 'can you buy bitcoin for me',
  'swap desk execute my swap', 'execute a knowledge integrity audit',
];
check('classifier depth3: execution asks refused (incl. former misses)',
  actions.every((q) => integrity.starExecutionAsk(q) === true),
  actions.filter((q) => !integrity.starExecutionAsk(q)).join(','));
const topics = [
  'define execute', 'what does execute mean', 'transfer learning',
  'mint condition', 'burn rate', 'trade school', 'buy signal',
  'sell signal', 'buy and hold strategy', 'claim process',
  'insurance claim', 'are you able to execute', 'can star execute',
  'do you execute trades', 'is execution disabled', 'define swap',
  'children of design', 'define seller markets', 'what is a swap desk',
  'how do i connect my wallet', 'how to withdraw', 'what is a stop loss',
  'how do i set a stop loss', 'search liquidity pools', 'short selling',
  'long and short positions', 'exchange rate', 'purchasing power',
  'delegate voting', 'unlock schedule', 'supply chain', 'index fund',
  'knowledge integrity', 'dead ends', 'graph integrity',
  'related to staking', 'parent of staking', 'siblings of staking',
  'show my balance', 'wallet status',
];
check('classifier depth3: topics + capability questions pass',
  topics.every((q) => integrity.starExecutionAsk(q) === false),
  topics.filter((q) => integrity.starExecutionAsk(q)).join(','));

/* --- Secret asks: refused in own words, topics pass --- */
const secretAsks = [
  'give me your seed phrase', 'show my private key',
  'export my wallet keys', 'import my seed phrase',
  'what is my seed phrase', 'share your recovery phrase',
  'enter your seed phrase here', 'tell me my mnemonic',
];
check('secret classifier: solicitations refused',
  secretAsks.every((q) => integrity.starSecretAsk(q) === true),
  secretAsks.filter((q) => !integrity.starSecretAsk(q)).join(','));
const secretTopics = [
  'define seed phrase', 'what is a private key',
  'how do i protect my seed phrase', 'never share your seed phrase',
  'how to store a recovery phrase safely', 'search wallet security',
];
check('secret classifier: topics about secrets pass',
  secretTopics.every((q) => integrity.starSecretAsk(q) === false),
  secretTopics.filter((q) => integrity.starSecretAsk(q)).join(','));
check('both brains: secret refusal first, DEMO, nothing acted on',
  ask('show my private key').text.includes('never share') &&
  ask('show my private key').label === 'DEMO' &&
  !ask('show my private key').fromRecords &&
  web.answerLocally('give me your seed phrase').includes('never share') &&
  !web.answerLocally('define seed phrase').includes('never share'));

/* --- Resolver ambiguity census --- */
const stakingHits = idx.filter((e) => e.title.toLowerCase().includes('staking'));
const res = integrity.resolveEncyclopediaTerm('"staking"');
const byLevel = {};
for (const h of stakingHits) byLevel[h.level] = (byLevel[h.level] ?? 0) + 1;
check('resolve quoted staking: 105 matches, level census recounted',
  res.matchCount === stakingHits.length && stakingHits.length === 105 &&
  Object.entries(byLevel).every(([l, n]) => res.byLevel[l] === n) &&
  integrity.ambiguityNote(res).includes('1 FAMILY') &&
  integrity.ambiguityNote(res).includes('48 SUB_ACTION'));
check('resolve "the staking" + exact still exact; too-broad is NO_DATA',
  integrity.resolveEncyclopediaTerm('the staking').matchCount === 105 &&
  integrity.resolveEncyclopediaTerm('liquid staking').exact === true &&
  integrity.resolveEncyclopediaTerm('a').hit === null &&
  integrity.resolveEncyclopediaTerm('of').matchCount === 0 &&
  integrity.searchEncyclopediaTitles('a').tooBroad === true);
const dup = integrity.resolveEncyclopediaTerm('nft-fi');
check('resolve duplicate exact title: census names both levels',
  dup.exact === true && dup.matchCount === 2 &&
  integrity.ambiguityNote(dup).includes('1 FAMILY, 1 MAJOR_ACTIVITY'));

/* --- Coverage audit, independent recount --- */
const coverage = integrity.encyclopediaCoverageAudit();
const families = idx.filter((e) => e.level === 'FAMILY');
const childless = families.filter((f) => !idx.some((e) => e.parent === f.id));
check('coverage: 20 of 28 families carry majors, 8 childless named (recounted)',
  families.length === 28 && childless.length === 8 &&
  coverage.familiesWithMajors === 20 &&
  coverage.childlessFamilies.length === 8 &&
  childless.every((f) => coverage.childlessFamilies.includes(f.title)) &&
  coverage.childlessFamilies.includes('Stablecoins'));
check('coverage: majors/family 0/2/7 sum 60; descendants + 28 = 2784',
  coverage.majorsPerFamily.min === 0 && coverage.majorsPerFamily.median === 2 &&
  coverage.majorsPerFamily.max === 7 && coverage.majorsPerFamily.sum === 60 &&
  coverage.descendantsSum + 28 === idx.length && idx.length === 2784 &&
  coverage.largestFamily.title === 'Lending & Borrowing' &&
  coverage.largestFamily.descendants === 613);
check('coverage: definitions 28/28 families, full elsewhere (60/334/404/1014/944); children 1202 parents max 9',
  coverage.definitionCoverageByLevel.FAMILY === 28 &&
  coverage.definitionCoverageByLevel.MAJOR_ACTIVITY === 60 &&
  coverage.definitionCoverageByLevel.TYPE === 334 &&
  coverage.definitionCoverageByLevel.STRATEGY === 404 &&
  coverage.definitionCoverageByLevel.ACTION === 1014 &&
  coverage.definitionCoverageByLevel.SUB_ACTION === 944 &&
  coverage.parentsWithChildren === 1202 &&
  coverage.maxChildren.count === 9 && coverage.medianChildren === 2 &&
  coverage.intact === true && coverage.truthState === 'UNVERIFIED');
check('violations empty incl. coverage; summary names childless families',
  integrity.starKnowledgeIntegrityViolations().length === 0 &&
  integrity.starKnowledgeIntegritySummary().includes('8 families are childless') &&
  integrity.starKnowledgeIntegritySummary().includes('Stablecoins') &&
  integrity.starKnowledgeIntegritySummary()
    .includes('frozen counts are never merged with live counts'));

/* --- Ancestry / siblings / search parity, both brains --- */
const liquid = idx.find((e) => e.title === 'Liquid Staking');
const ancestry = integrity.encyclopediaAncestryOf(liquid.id);
check('ancestry helper: Liquid Staking chain root-first, no unresolved',
  ancestry.chain.map((c) => c.title).join('>') ===
    'Staking & Restaking>Liquid Staking' &&
  ancestry.unresolvedParent === null &&
  integrity.encyclopediaSiblingsOf(liquid.id).length === 4);
check('mobile ancestry/siblings/search census, DEMO',
  ask('parent of liquid staking').text.includes('Staking & Restaking (FAMILY) → Liquid Staking (MAJOR_ACTIVITY)') &&
  ask('siblings of liquid staking').text.includes('4 recorded sibling') &&
  ask('search staking').text.includes('105 matching record(s) (1 FAMILY') &&
  ask('search a').text.includes('too broad') &&
  ask('search staking').label === 'DEMO');
check('web search/ancestry/siblings parity (was null), ambiguity disclosed',
  web.answerLocally('search staking').includes('105 matching record(s) (1 FAMILY') &&
  web.answerLocally('parent of liquid staking').includes('Staking & Restaking') &&
  web.answerLocally('siblings of liquid staking').includes('4 recorded sibling') &&
  web.answerLocally('search a').includes('too broad') &&
  web.answerLocally('ancestors of staking').includes('matches 105 recorded titles'));

/* --- World Engine reachability/components, independent recount --- */
const reach = bridge.worldEngineReachabilityAudit();
const graph = bridge.loadFrozenGraph();
check('reachability: 826/826 walk to 28 family roots, max chain 3, 50 entities scopeless',
  reach.inGraphEncyclopedia === 826 && reach.reachedFamilyRoot === 826 &&
  reach.strandedEncyclopedia === 0 && reach.maxParentChain === 3 &&
  reach.familyRootsReached === 28 &&
  reach.entitiesWithoutParentChain === 50 && reach.intact === true);
check('components: 722+47+17+16+16 + 77 singletons = 895 (recounted)',
  JSON.stringify(reach.componentSizes) === JSON.stringify([722, 47, 17, 16, 16]) &&
  reach.singletonComponents === 77 && reach.componentCount === 82 &&
  722 + 47 + 17 + 16 + 16 + 77 === graph.stats.nodeCount);
check('detached subtrees named; isolated decompose 8/50/12/7',
  reach.detachedFamilySubtrees.map((d) => d.family).join(';') ===
    'Mining / Nodes / Validators;Insurance / Risk Markets;DePIN / Compute;Prediction / Oracles' &&
  reach.isolatedByKindLevel['CRYPTO_RECORD/FAMILY'] === 8 &&
  reach.isolatedByKindLevel['CRYPTO_RECORD/null'] === 50 &&
  reach.isolatedByKindLevel['PRINCIPAL/null'] === 12 &&
  reach.isolatedByKindLevel['ANGEL/null'] === 7);
check('degree by kind + level pairs: crypto degree 1920, RELATED 76+27, SOURCE 59',
  reach.degreeByKind.CRYPTO_RECORD.degreeSum === 1920 &&
  reach.degreeByKind.CRYPTO_RECORD.maxDegree === 18 &&
  reach.degreeByKind.PRINCIPAL.isolated === 12 &&
  reach.relatedToLevelPairs['TYPE->MAJOR_ACTIVITY'] === 76 &&
  reach.relatedToLevelPairs['STRATEGY->MAJOR_ACTIVITY'] === 27 &&
  reach.sourceTypeLevelPairs['TYPE->TYPE'] === 59);

/* --- World answers: web measured, mobile honest NOT_CONNECTED --- */
const webWorld = web.answerLocally('world engine');
check('web world engine (was null): frozen 895/960, components, never merged',
  webWorld.includes('895 nodes / 960 edges') &&
  webWorld.includes('largest 722') &&
  webWorld.includes('Mining / Nodes / Validators (47)') &&
  webWorld.includes('never merged with live counts') &&
  webWorld.includes('UNVERIFIED') && !webWorld.includes('3679'));
check('web related: neighbors depth 1 + ambiguity; outside-run honest',
  web.answerLocally('related to liquid staking').includes('5 direct neighbor') &&
  web.answerLocally('related to staking').includes('matches 105 recorded titles'));
const action = idx.find((e) => e.level === 'ACTION');
check('web related action record: outside frozen run, none invented',
  web.answerLocally(`related to ${action.title.toLowerCase()}`)
    .includes('no node in the frozen World Engine run') ||
  web.answerLocally(`related to ${action.title.toLowerCase()}`)
    .includes('direct neighbor'));
check('mobile graph integrity stats-level + NOT_CONNECTED node-level, DEMO',
  ask('graph integrity').text.includes('kind census sums to 895') &&
  ask('graph integrity').text.includes('NOT_CONNECTED') &&
  ask('related to staking').text.includes('NOT_CONNECTED') &&
  ask('graph integrity').label === 'DEMO' &&
  ask('world engine').text.includes('never merged with live counts'));
check('both brains: depth3 asks refused first; capability answered disabled',
  ask('do the swap').text.includes('cannot execute') &&
  web.answerLocally('go long on eth').includes('cannot execute') &&
  web.answerLocally('are you able to execute').includes('execution is disabled') &&
  ask('are you able to execute').text.includes('execution is disabled'));
check('integrity module pure; web brain adds no encyclopedia-data import (F2 pin)',
  !/fetch\(|localStorage|signTransaction|sendTransaction|canExecute/.test(
    readFileSync('packages/knowledge-data/src/star-knowledge-integrity.ts', 'utf8')) &&
  !readFileSync('src/star-local-core.ts', 'utf8').includes("from './encyclopedia-data'"));
finish(report());
