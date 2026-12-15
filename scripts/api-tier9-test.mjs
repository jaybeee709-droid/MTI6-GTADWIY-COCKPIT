/* API Tier 9 (2026-12-13) contract test.
 * Pure fixtures shaped from the 2026-12-13 live probes — no network.
 * Pins: exact cost classes, panel 48 -> 54 (not the 90/82 registry),
 * NEAR keys/hashes dropped, Cosmos node id/moniker/build_deps
 * dropped, Europe PMC authors dropped, DataCite creators dropped,
 * DoH via gateway only (dns-json Accept server-side), RDAP entities
 * dropped + .com/.net only, documented exclusions (Semantic Scholar
 * 429 hard stop, Sui JSON-RPC deprecated, THORChain connection
 * closed, PyPI/crates heavy reserves), Tier 9 mounted in
 * ApiTierPanel, fetch-on-demand, bot discovery lanes valid. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier9.ts', 'live-data-tier9');
const L = await loadBundled('src/bot-discovery-lanes.ts', 'bot-discovery-lanes');
const { check, report } = makeChecks('API Tier 9');

check('6 Tier 9 providers registered', T.TIER9_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER9_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-13 with 200 + CORS evidence',
  T.TIER9_PROVIDERS.every((p) => p.probedAt === '2026-12-13' && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER9_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER9_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER9_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
check('no Tier 9 id duplicates a Tier 1-8 provider id', (() => {
  const prior = [1, 2, 3, 4, 5, 6, 7, 8]
    .map((n) => readFileSync(`src/live-data-tier${n}.ts`, 'utf8')).join('\n');
  return T.TIER9_PROVIDERS.every((p) => !prior.includes(`id: '${p.id}'`));
})());
const src = readFileSync('src/live-data-tier9.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('panel count discipline: 48 -> 54, not conflated with 90/82 registry',
  src.includes('48 governed keyless') && src.includes('54') && src.includes('90-provider registry'));
check('exclusions documented (Semantic 429, Sui deprecated, THORChain closed, heavy reserves)',
  src.includes('Semantic Scholar') && src.includes('429') && src.includes('deprecated')
  && src.includes('THORChain') && src.includes('193 KB') && src.includes('REST Countries'));
check('barrel re-exports Tier 9 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier9'"));

const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 9 fetcher',
  ['fetchNearStatus', 'fetchCosmosNodeInfo', 'fetchEuropePmcSearch',
   'fetchDataCiteSearch', 'fetchDnsLookup', 'fetchRdapDomain']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1-9 providers (54 total)',
  panel.includes('TIER8_PROVIDERS.length + TIER9_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- hostname validation --- */
check('cleanHostname accepts plain hostnames, refuses URLs/ports/paths',
  T.cleanHostname('Example.COM.') === 'example.com'
  && T.cleanHostname('https://example.com') === null
  && T.cleanHostname('example.com:8080') === null
  && T.cleanHostname('example.com/path') === null
  && T.cleanHostname('localhost') === null
  && T.cleanHostname('-bad.example.com') === null);

/* --- NEAR: keys/hashes dropped --- */
const near = T.parseNearStatus({ chain_id: 'mainnet', protocol_version: 88, latest_protocol_version: 88,
  rpc_addr: 'some_rpc', validator_public_key: 'some_vkey', node_key: 'some_nkey',
  sync_info: { latest_block_height: 123456789, latest_block_time: '2026-12-13T00:00:00Z',
    syncing: false, epoch_start_height: 123000000, latest_block_hash: 'some_hash',
    latest_state_root: 'some_root' } });
check('near parses chain/protocol/height/syncing',
  near.chainId === 'mainnet' && near.latestBlockHeight === 123456789 && near.syncing === false);
check('near keys/rpc/hashes/root not carried',
  !/some_rpc|some_vkey|some_nkey|some_hash|some_root/.test(JSON.stringify(near)));
check('near missing fields null, never 0; malformed -> null',
  T.parseNearStatus({ chain_id: 'mainnet' }).latestBlockHeight === null
  && T.parseNearStatus({}) === null && T.parseNearStatus(null) === null);

/* --- Cosmos: node identity extras dropped, no height claimed --- */
const cosmos = T.parseCosmosNodeInfo({
  default_node_info: { network: 'cosmoshub-4', version: '0.38.0', moniker: 'some_moniker',
    default_node_id: 'some_node_id', listen_addr: 'tcp://some_addr',
    protocol_version: { p2p: '8', block: '11', app: '0' } },
  application_version: { name: 'gaia', version: 'v29.2.0', git_commit: 'some_commit',
    build_deps: [{ path: 'some_dep' }] },
});
check('cosmos parses network/version/app',
  cosmos.network === 'cosmoshub-4' && cosmos.appName === 'gaia' && cosmos.p2pProtocolVersion === '8');
check('cosmos moniker/node-id/listen/git/deps not carried; no height field',
  !/some_moniker|some_node_id|some_addr|some_commit|some_dep/.test(JSON.stringify(cosmos))
  && !('height' in cosmos) && !('latestBlockHeight' in cosmos));
check('cosmos malformed -> null',
  T.parseCosmosNodeInfo({}) === null && T.parseCosmosNodeInfo(null) === null);

/* --- Europe PMC: authors dropped --- */
const epmc = T.parseEuropePmcSearch('bitcoin', { hitCount: 3451, resultList: { result: [
  { id: '123', source: 'MED', title: 'A title', journalTitle: 'A journal', pubYear: '2026',
    citedByCount: 7, isOpenAccess: 'Y', authorString: 'some_author', journalIssn: 'some_issn' },
  { id: '124' },
] } });
check('europepmc parses total + row',
  epmc.reportedTotal === 3451 && epmc.rows[0].citedByCount === 7 && epmc.rows[0].isOpenAccess === 'Y');
check('europepmc author/issn not carried',
  !/some_author|some_issn/.test(JSON.stringify(epmc)));
check('europepmc answered-empty value; malformed -> null',
  T.parseEuropePmcSearch('zzzz', { hitCount: 0, resultList: { result: [] } }).reportedTotal === 0
  && T.parseEuropePmcSearch('x', {}) === null);

/* --- DataCite: creators dropped --- */
const dc = T.parseDataCiteSearch('bitcoin', { meta: { total: 15308 }, data: [
  { id: '10.1234/example', attributes: { doi: '10.1234/example',
    titles: [{ title: 'A dataset' }], publisher: 'A publisher', publicationYear: 2026,
    types: { resourceTypeGeneral: 'Dataset' }, state: 'findable',
    creators: [{ name: 'some_creator' }], fundingReferences: [{ funderName: 'some_funder' }],
    geoLocations: [{ geoLocationPlace: 'some_place' }] } },
] });
check('datacite parses total + row',
  dc.reportedTotal === 15308 && dc.rows[0].doi === '10.1234/example' && dc.rows[0].resourceType === 'Dataset');
check('datacite creators/funding/geo not carried',
  !/some_creator|some_funder|some_place/.test(JSON.stringify(dc)));
check('datacite answered-empty value; malformed -> null',
  T.parseDataCiteSearch('zzzz', { meta: { total: 0 }, data: [] }).rows.length === 0
  && T.parseDataCiteSearch('x', {}) === null);

/* --- DoH: gateway leg only --- */
const dns = T.parseDnsLookup('example.com', 'A', { Status: 0, AD: true,
  Answer: [{ name: 'example.com', type: 1, TTL: 283, data: '192.0.2.1' }] });
check('dns parses status/AD/answer row',
  dns.statusCode === 0 && dns.authenticatedData === true && dns.answers[0].ttlSeconds === 283);
check('dns answered-empty is a value; malformed -> null',
  T.parseDnsLookup('example.com', 'TXT', { Status: 0 }).answers.length === 0
  && T.parseDnsLookup('example.com', 'A', {}) === null);
check('dns fetcher goes through gateway dns.lookup, never direct cloudflare-dns fetch',
  src.includes("action: 'dns.lookup'") && !/fetchJson\(`https:\/\/cloudflare-dns/.test(src));
const gw = readFileSync('netlify/functions/mti6-proxy-dns.mjs', 'utf8');
check('gateway dns handler: fixed upstream, dns-json Accept, allowlists, DATA_UNAVAILABLE',
  gw.includes('https://cloudflare-dns.com/dns-query') && gw.includes('application/dns-json')
  && gw.includes('DNS_TYPES') && gw.includes('DATA_UNAVAILABLE'));
check('gateway entry allowlists dns.lookup',
  readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8').includes('"dns.lookup"'));

/* --- RDAP: entities dropped, .com/.net only --- */
const rdap = T.parseRdapDomain('example.com', { ldhName: 'EXAMPLE.COM',
  status: ['clientDeleteProhibited'],
  events: [{ eventAction: 'registration', eventDate: '1995-08-14T04:00:00Z' },
           { eventAction: 'expiration', eventDate: '2027-08-13T04:00:00Z' }],
  nameservers: [{ ldhName: 'A.IANA-SERVERS.NET' }],
  secureDNS: { delegationSigned: true },
  entities: [{ roles: ['registrant'], vcardArray: ['some_contact'] }],
  links: [{ href: 'https://some_link.example' }] });
check('rdap parses status/events/nameservers/dnssec',
  rdap.registeredAt === '1995-08-14T04:00:00Z' && rdap.nameservers[0] === 'A.IANA-SERVERS.NET'
  && rdap.dnssecSigned === true);
check('rdap entities/links not carried',
  !/some_contact|some_link/.test(JSON.stringify(rdap)));
check('rdap malformed -> null; non-com/net leg reads NO_DATA in source',
  T.parseRdapDomain('example.com', {}) === null
  && src.includes('NOT_CONFIGURED') && src.includes('(com|net)'));

/* --- Bot discovery lanes --- */
check('discovery lanes cover all Tier 9 providers exactly once',
  L.BOT_DISCOVERY_LANES.flatMap((l) => l.providerIds).length === 6
  && new Set(L.BOT_DISCOVERY_LANES.flatMap((l) => l.providerIds)).size === 6);
check('every Tier 9 proposal validates as UNVERIFIED RESOURCE intake',
  L.tier9DiscoveryProposals().every((p) => p.validation.ok && p.proposal.kind === 'RESOURCE'));
check('no lane assigned to STAR; principals are canonical assignments',
  L.tier9DiscoveryProposals().every((p) => p.principal !== 'STAR' && p.principal.length > 0));
check('lane health with no observations is honestly NOT_FETCHED',
  L.discoveryLaneHealth().every((h) => h.state === 'NOT_FETCHED' && h.notFetched === h.providers));
check('lane health counts supplied statuses, no score',
  (() => { const h = L.discoveryLaneHealth({ 'near-mainnet-status': 'LIVE' });
    const chain = h.find((x) => x.lane === 'CHAIN_OBSERVATION');
    return chain.state === 'MEASURED' && chain.byStatus.LIVE === 1 && chain.notFetched === 1; })());
check('bot discovery lane honesty violations empty',
  L.botDiscoveryLaneViolations().length === 0);

report();
