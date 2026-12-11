import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const now = Date.parse('2026-12-11T00:00:00Z');
const addr = '0x1111111111111111111111111111111111111111';
const placement = (id, name, cls, extra = {}) => ({
  id, name, cls, subclass: 'test', chains: ['Ethereum'], url: null, github: null,
  tokenSymbol: null, tokenAddress: null, source: 'DefiLlama protocol index',
  status: 'CANDIDATE', truthState: 'UNVERIFIED', discoveredAt: now, updatedAt: now, ...extra,
});
localStorage.setItem('mti6_dex_registry_v1', JSON.stringify([
  placement('same-name', 'Same Name', 'DEX', { tokenAddress: addr }),
  placement('old-one', 'Old One', 'DEX', { discoveredAt: now - 100 * 86400000, source: '' }),
]));
localStorage.setItem('mti6_bridge_registry_v1', JSON.stringify([
  placement('bridge-one', 'Same Name', 'BRIDGE', { tokenAddress: addr }),
]));
localStorage.setItem('mti6_contract_registry_v1', JSON.stringify([{
  id: `ethereum:${addr}`, address: addr, network: 'ethereum', role: 'UNKNOWN',
  name: 'Same Name', isVerified: true, compilerVersion: null,
  implementationAddress: null, sourceUrl: 'https://eth.blockscout.com/api/v2/smart-contracts/' + addr,
  checkedAt: now, checkedBy: 'test',
}]));
localStorage.setItem('mti6_opportunities_v1', JSON.stringify([{
  id: 'opp-1', radar: { asset: 'ETH', boardState: 'STALE', signalIds: ['sig-1'], evidenceCount: 1, freshness: 'STALE' },
}]));

const m = await loadBundled('src/candidate-discovery.ts', 'candidate-discovery');
const { check, report } = makeChecks('Candidate Discovery');
const idx = m.buildCandidateDiscoveryIndex(now);
check('indexes existing lanes without a new store', idx.summary.total === 5 && idx.summary.byLane.DEX === 2 && idx.summary.byLane.MONEY_RADAR === 1);
check('every candidate stays CANDIDATE/UNVERIFIED (explorer verified != truth)', idx.candidates.every(c => c.status === 'CANDIDATE' && c.truthState === 'UNVERIFIED'));
check('strong anchor cluster requires network-qualified address', idx.clusters.some(c => c.kind === 'STRONG_ANCHOR' && c.signal === `ethereum:${addr}` && c.candidateKeys.length === 3));
check('name match is review collision only, never merged', idx.clusters.some(c => c.kind === 'NAME_COLLISION_REVIEW') && idx.clusters.every(c => c.verdict === 'REVIEW_ONLY_NOT_MERGED'));
check('missing provenance + stale gaps surfaced', idx.candidates.find(c => c.id === 'old-one').gaps.includes('MISSING_PROVENANCE_SOURCE') && idx.summary.stale === 1);
check('contract role unknown + radar stale gaps surfaced', idx.candidates.some(c => c.gaps.includes('CONTRACT_ROLE_UNKNOWN')) && idx.candidates.some(c => c.gaps.includes('RADAR_BOARD_STALE_OR_EXPIRED')));
check('honesty guard clean', m.candidateDiscoveryHonestyViolations(idx).length === 0);
const good = m.validateDiscoveryProposal({ kind: 'ENTITY', name: 'Example', source: 'official docs', evidenceRef: 'https://example.invalid/docs', actorRef: 'worker:research', networkRef: 'ethereum', contractAddress: addr });
check('valid proposal routes to existing EntityCandidates pipeline', good.ok && good.route.includes('EntityCandidates'));
check('ticker-only identity refused', !m.validateDiscoveryProposal({ kind: 'ENTITY', name: 'X', source: 's', evidenceRef: 'e', actorRef: 'a', ticker: 'XXX' }).ok);
check('unqualified contract anchor refused', !m.validateDiscoveryProposal({ kind: 'CONTRACT', name: 'X', source: 's', evidenceRef: 'e', actorRef: 'a', contractAddress: addr }).ok);
check('financial/execution/secret fields refused', ['apy', 'execute', 'apiKey'].every(k => !m.validateDiscoveryProposal({ kind: 'ENTITY', name: 'X', source: 's', evidenceRef: 'e', actorRef: 'a', [k]: 1 }).ok));
check('verified promotion refused at intake', !m.validateDiscoveryProposal({ kind: 'ENTITY', name: 'X', source: 's', evidenceRef: 'e', actorRef: 'a', truthState: 'VERIFIED' }).ok);
check('missing provenance refused', !m.validateDiscoveryProposal({ kind: 'RESOURCE', name: 'X', source: '', evidenceRef: 'e', actorRef: 'a' }).ok);
check('all four routes name existing pipelines', Object.keys(m.DISCOVERY_ROUTES).length === 4);
finish(report());
