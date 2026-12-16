// Wave16 Universal Search: relayed envelope audit; phases 2-4
// owner-gated NOT implemented; onion refused; no fetch.
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = () => { fetchCalls += 1; throw new Error('TRIPWIRE'); };
const G = await loadBundled('src/global-search.ts', 'w16-search');
const { check, report } = makeChecks('wave16-universal-search-gates');
const screens = [{ id: 'globe', label: 'World Map', accent: '#fff' }];
const result = G.deepSearch('world', screens);
const clean = G.auditRelayedSearchEnvelope({ result, botWebResearch: 'SHADOW_OWNER_GATED', browserUse: 'GOVERNED_OWNER_GATED', torOnion: 'BLOCKED_NOT_BUILT' });
check('honest relayed envelope audits clean', clean.violations.length === 0, clean.violations.join(';'));
check('gate envelope exact, not executable from search', clean.phases2to4 === 'OWNER_GATED_NOT_IMPLEMENTED' && clean.executableFromSearch === false && clean.torOnion === 'BLOCKED_NOT_BUILT');
const forged = G.auditRelayedSearchEnvelope({ result, phase2Implemented: true, torBuilt: true, botWebResearch: 'OPEN', nested: { executableFromSearch: true }, target: 'example' + '.onion' });
check('implemented/open/executable/onion claims named', forged.violations.length >= 4, forged.violations.join(';'));
const upgraded = { ...result, groups: result.groups.map((g, i) => i === 0 ? { ...g, hits: g.hits.map((h, j) => j === 0 ? { ...h, truthState: 'VERIFIED' } : h) } : g) };
if (result.groups[0]?.hits[0])
  check('VERIFIED-upgraded hit named in relayed envelope', G.auditRelayedSearchEnvelope({ result: upgraded }).violations.some((v) => v.includes('verified')));
check('phase registry still exact', G.SEARCH_PHASE_GATES.map((g) => g.state).join() === 'OPEN_MANUAL,SHADOW_OWNER_GATED,GOVERNED_OWNER_GATED,BLOCKED_NOT_BUILT' && G.SEARCH_PHASE_GATES.slice(1).every((g) => g.executableFromSearch === false));
check('non-record envelope named', G.auditRelayedSearchEnvelope(null).violations.includes('envelope-not-a-record'));
check('fetch tripwire exactly 0', fetchCalls === 0);
finish(report());
