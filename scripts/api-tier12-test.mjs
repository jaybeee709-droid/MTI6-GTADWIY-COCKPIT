/* API Tier 12 (2026-12-14) contract test.
 * Pure fixtures shaped from the 2026-12-14 live probes — no network.
 * Pins: exact cost classes, panel 66 -> 72 (not the 90/82 registry),
 * TzKT hash/quotes dropped, Pyth feed ids dropped, DOAJ authors
 * dropped, MLB venue/links dropped, documented exclusions (USGS
 * water flaky timeout, Met v1 410 retired, Beaconcha.in/CourtListener
 * 401 key-required, data.gov 404 no CORS, Ensembl timeout),
 * Tier 12 mounted in ApiTierPanel, fetch-on-demand. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier12.ts', 'live-data-tier12');
const { check, report } = makeChecks('API Tier 12');

check('6 Tier 12 providers registered', T.TIER12_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER12_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-14 with 200 + CORS evidence',
  T.TIER12_PROVIDERS.every((p) => p.probedAt === '2026-12-14' && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER12_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER12_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER12_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
check('exact limits UNKNOWN from probe (no rate-limit headers returned)',
  T.TIER12_PROVIDERS.every((p) => p.probeResult.includes('UNKNOWN')));
check('no Tier 12 id duplicates a Tier 1-11 provider id', (() => {
  const prior = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    .map((n) => readFileSync(`src/live-data-tier${n}.ts`, 'utf8')).join('\n');
  return T.TIER12_PROVIDERS.every((p) => !prior.includes(`id: '${p.id}'`));
})());
const src = readFileSync('src/live-data-tier12.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('panel count discipline: 66 -> 72, not conflated with 90/82 registry',
  src.includes('66 governed keyless') && src.includes('72') && src.includes('90-provider registry'));
check('exclusions documented (USGS flaky, Met 410, 401 key-required, data.gov 404, Ensembl timeout)',
  src.includes('USGS water') && src.includes('410') && src.includes('Beaconcha.in')
  && src.includes('CourtListener') && src.includes('data.gov') && src.includes('Ensembl'));
check('clean reserves documented (Stacks, ChEMBL, MET Norway, Kraken, ORCID privacy)',
  src.includes('Stacks Hiro') && src.includes('ChEMBL') && src.includes('MET Norway')
  && src.includes('Kraken') && src.includes('ORCID'));
check('barrel re-exports Tier 12 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier12'"));

const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 12 fetcher',
  ['fetchTezosHead', 'fetchMultiversxStats', 'fetchPythFeedCatalogue',
   'fetchDeribitIndex', 'fetchDoajArticleSearch', 'fetchMlbTeams']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1-12 providers (72 total)',
  panel.includes('TIER11_PROVIDERS.length + TIER12_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- TzKT: head parsed, hash/quotes dropped --- */
const tez = T.parseTezosHead({ chain: 'mainnet', cycle: 1443, level: 16242827,
  hash: 'BM74W9aveEQgrbbGmYz1bVhpoukrcfvnXoQFyPRLLThFg2y8kqL', protocol: 'PtUSHuaiA2pg9vB3Lruk6qkuvu55J41qxECxUuNRXj3HDFmykQy',
  timestamp: '2026-12-14T22:09:49Z', votingEpoch: 102, votingPeriod: 188, synced: true,
  quoteUsd: 0.17917209280594187, quoteBtc: 0.000003859545015785032 });
check('tezos parses head', tez.level === 16242827 && tez.cycle === 1443 && tez.synced === true);
check('tezos hash/quotes not carried', !/BM74|quote|0\.179/.test(JSON.stringify(tez)));
check('tezos missing fields null, never 0; malformed -> null',
  T.parseTezosHead({ level: 5 }).cycle === null
  && T.parseTezosHead({}) === null && T.parseTezosHead(null) === null);

/* --- MultiversX: counters parsed --- */
const mvx = T.parseMultiversxStats({ shards: 3, blocks: 179891614, accounts: 9307982,
  transactions: 643122669, scResults: 430952142, refreshRate: 600, epoch: 2324,
  roundsPassed: 33435, roundsPerEpoch: 144000 });
check('multiversx parses counters', mvx.shards === 3 && mvx.epoch === 2324 && mvx.blocks === 179891614);
check('multiversx missing fields null, never 0; malformed -> null',
  T.parseMultiversxStats({ blocks: 5 }).accounts === null
  && T.parseMultiversxStats({}) === null);

/* --- Pyth: catalogue rows parsed, feed id/schedule dropped --- */
const pyth = T.parsePythFeedCatalogue('BTC', [{ id: 'e62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43',
  market_hours: { is_open: true, next_open: null, next_close: null },
  attributes: { asset_type: 'Crypto', description: 'BITCOIN / US DOLLAR', display_symbol: 'BTCUSD',
    quote_currency: 'USD', schedule: 'America/New_York;O,O,O,O,O,O,O;', symbol: 'Crypto.BTC/USD' } }]);
check('pyth parses feed row', pyth.rows[0].displaySymbol === 'BTCUSD'
  && pyth.rows[0].marketOpen === true && pyth.rows[0].quoteCurrency === 'USD');
check('pyth feed id/schedule not carried', !/e62df6|America\/New_York/.test(JSON.stringify(pyth)));
check('pyth empty answered is a value; malformed -> null',
  T.parsePythFeedCatalogue('zzz', []).rows.length === 0
  && T.parsePythFeedCatalogue('x', {}) === null);

/* --- Deribit: index parsed --- */
const der = T.parseDeribitIndex('btc_usd', { jsonrpc: '2.0',
  result: { estimated_delivery_price: 46371.5, index_price: 46371.5 }, testnet: false });
check('deribit parses index', der.indexPrice === 46371.5 && der.testnet === false);
check('deribit missing fields null, never 0; malformed -> null',
  T.parseDeribitIndex('btc_usd', { result: {} }).indexPrice === null
  && T.parseDeribitIndex('btc_usd', {}) === null);

/* --- DOAJ: rows parsed, authors/identifiers dropped --- */
const doaj = T.parseDoajArticleSearch('bitcoin', { total: 2766, results: [{ bibjson: {
  title: 'Bitcoin lightning network', year: '2020',
  journal: { title: 'New Journal of Physics', publisher: 'IOP Publishing' },
  author: [{ name: 'Jian-Hong Lin', affiliation: 'University of Zurich' }],
  identifier: [{ id: '10.1088/1367-2630/aba062', type: 'doi' }] } }] });
check('doaj parses total + row', doaj.reportedTotal === 2766
  && doaj.rows[0].year === 2020 && doaj.rows[0].journalTitle === 'New Journal of Physics');
check('doaj authors/identifiers not carried', !/Jian-Hong|Zurich|10\.1088/.test(JSON.stringify(doaj)));
check('doaj empty answered is a value; malformed -> null',
  T.parseDoajArticleSearch('zzz', { total: 0, results: [] }).rows.length === 0
  && T.parseDoajArticleSearch('x', {}) === null);

/* --- MLB: catalogue parsed, venue/links dropped --- */
const mlb = T.parseMlbTeams({ teams: [{ id: 133, name: 'Athletics', abbreviation: 'ATH',
  locationName: 'Sacramento', firstYearOfPlay: '1901', link: '/api/v1/teams/133',
  venue: { id: 2529, name: 'Sutter Health Park', link: '/api/v1/venues/2529' },
  league: { id: 103, name: 'American League' }, division: { id: 200, name: 'American League West' } }] });
check('mlb parses team row + count', mlb.reportedCount === 1
  && mlb.rows[0].name === 'Athletics' && mlb.rows[0].firstYearOfPlay === 1901);
check('mlb venue/links not carried', !/Sutter|api\/v1/.test(JSON.stringify(mlb)));
check('mlb missing fields null, never 0; malformed -> null',
  T.parseMlbTeams({ teams: [{}] }).rows[0].firstYearOfPlay === null
  && T.parseMlbTeams({}) === null);

report();
