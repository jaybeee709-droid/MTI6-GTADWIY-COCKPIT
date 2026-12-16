// Wave12 Universal Search phase gates: 2-4 owner-gated, NOT
// implemented; result/denominator honesty audit. No fetch.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = () => { fetchCalls += 1; throw new Error('TRIPWIRE'); };
const G = await loadBundled('src/global-search.ts', 'w12-search');
const W = await loadBundled('src/search-web-leg.ts', 'w12-webleg');
const { check, report } = makeChecks('wave12-universal-search-gates');
check('phase registry audits clean', G.auditSearchPhaseGates().length === 0, G.auditSearchPhaseGates().join(';'));
check('phases 2-4 not executable from search', G.SEARCH_PHASE_GATES.slice(1).every((g) => g.executableFromSearch === false));
check('phase states exact', G.SEARCH_PHASE_GATES.map((g) => g.state).join() === 'OPEN_MANUAL,SHADOW_OWNER_GATED,GOVERNED_OWNER_GATED,BLOCKED_NOT_BUILT');
const forged = G.SEARCH_PHASE_GATES.map((g) => g.phase === 4 ? { ...g, state: 'OPEN_MANUAL', executableFromSearch: true } : g);
check('forged open Phase 4 named', G.auditSearchPhaseGates(forged).length >= 2);
const screens = [{ id: 'globe', label: 'World Map', accent: '#fff' }];
const result = G.deepSearch('world', screens);
const audit = G.auditSearchResult(result);
check('real result audits clean', audit.violations.length === 0, audit.violations.join(';'));
check('audit envelope gates exact', audit.phases2to4 === 'OWNER_GATED_NOT_IMPLEMENTED' && audit.torOnion === 'BLOCKED_NOT_BUILT' && audit.botWebResearch === 'SHADOW_OWNER_GATED');
const noData = G.deepSearch('zzzz-no-such-record-zzzz', screens);
check('no recorded match is NO_DATA, not invented', noData.state === 'NO_DATA' && noData.totalHits === 0 && G.auditSearchResult(noData).violations.length === 0);
const forgedResult = { ...result, totalHits: result.totalHits + 5 };
check('total/group disagreement named', G.auditSearchResult(forgedResult).violations.length > 0);
if (result.groups[0]?.hits[0]) {
  const upgraded = { ...result, groups: result.groups.map((g, i) => i === 0 ? { ...g, hits: g.hits.map((h, j) => j === 0 ? { ...h, truthState: 'VERIFIED' } : h) } : g) };
  check('truth-upgraded hit named', G.auditSearchResult(upgraded).violations.some((v) => v.includes('verified')));
}
check('web leg link-out only, bot capability UNAVAILABLE', W.WEB_SEARCH_LEG.mode === 'LINK_OUT_ONLY' && W.WEB_SEARCH_LEG.botCapability === 'UNAVAILABLE');
check('fetch tripwire exactly 0', fetchCalls === 0);
finish(report());
