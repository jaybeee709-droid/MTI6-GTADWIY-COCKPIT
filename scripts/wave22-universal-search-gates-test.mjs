// Wave22 Universal Search phase gates: relayed capability
// claims for Phases 2-4 named, result-depth audit, no fetch.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = () => { fetchCalls += 1; throw new Error('TRIPWIRE'); };
const G = await loadBundled('src/global-search.ts', 'w22-search');
const { check, report } = makeChecks('wave22-universal-search-gates');
const env = G.searchPhaseGateEnvelope();
check('envelope: phases 2-4 owner-gated not implemented', env.phases2to4 === 'OWNER_GATED_NOT_IMPLEMENTED' && env.webLeg === 'LINK_OUT_ONLY' && env.botCapability === 'UNAVAILABLE' && env.canExecute === false);
check('honest claim audits clean', G.auditRelayedSearchCapability({ executablePhases: [1] }).length === 0);
const forged = G.auditRelayedSearchCapability({ botWebResearch: true, browserUse: true, torOnion: true, fetchFromSearch: true, executablePhases: [1, 2, 4] });
check('forged phase claims all named', forged.length >= 6, forged.join(';'));
check('phase4 claim names BLOCKED_NOT_BUILT', forged.some((v) => v.includes('BLOCKED_NOT_BUILT')));
const screens = [{ id: 'globe', label: 'World Map', accent: '#fff' }];
const result = G.deepSearch('world', screens);
check('real result depth audits clean', G.auditSearchResultDepth(result).length === 0, G.auditSearchResultDepth(result).join(';'));
check('real result Wave12 audit still clean', G.auditSearchResult(result).violations.length === 0);
if (result.groups.length >= 1) {
  const dup = { ...result, groups: [...result.groups, result.groups[0]] };
  check('duplicate group kind named', G.auditSearchResultDepth(dup).includes('duplicate-search-group-kind'));
  const overCap = { ...result, groups: result.groups.map((g, i) => i === 0 ? { ...g, hits: Array.from({ length: 7 }, (_, j) => ({ ...g.hits[0], id: `x-${j}` })) } : g) };
  check('display-cap breach named', G.auditSearchResultDepth(overCap).some((v) => v.includes('display-cap')));
}
const emptyForged = { ...G.deepSearch('', screens), totalHits: 2 };
check('EMPTY_QUERY with hits named', G.auditSearchResultDepth(emptyForged).includes('empty-query-state-with-hits'));
const noData = G.deepSearch('zzzz-no-such-record-zzzz', screens);
check('NO_DATA depth clean, not invented', noData.state === 'NO_DATA' && G.auditSearchResultDepth(noData).length === 0);
check('phase registry still exact', G.SEARCH_PHASE_GATES.map((g) => g.state).join() === 'OPEN_MANUAL,SHADOW_OWNER_GATED,GOVERNED_OWNER_GATED,BLOCKED_NOT_BUILT');
check('fetch tripwire exactly 0', fetchCalls === 0);
finish(report());
