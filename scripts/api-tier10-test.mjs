/* API Tier 10 (2026-12-14) contract test.
 * Pure fixtures shaped from the 2026-12-14 live probes — no network.
 * Pins: exact cost classes, panel 54 -> 60 (not the 89/81 registry),
 * Arweave hashes dropped, UniProt sequence/lineage dropped, HN
 * authors/highlight dropped, Cleveland biographies/provenance
 * dropped, documented exclusions (Launch Library 429 hard stop,
 * Koios/WHO no CORS, Met v1 retired 410, UK Police heavy reserve,
 * DBLP bot wall), Tier 10 mounted in ApiTierPanel, fetch-on-demand. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier10.ts', 'live-data-tier10');
const { check, report } = makeChecks('API Tier 10');

check('6 Tier 10 providers registered', T.TIER10_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER10_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-14 with 200 + CORS evidence',
  T.TIER10_PROVIDERS.every((p) => p.probedAt === '2026-12-14' && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER10_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER10_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER10_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
check('no Tier 10 id duplicates a Tier 1-9 provider id', (() => {
  const prior = [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((n) => readFileSync(`src/live-data-tier${n}.ts`, 'utf8')).join('\n');
  return T.TIER10_PROVIDERS.every((p) => !prior.includes(`id: '${p.id}'`));
})());
const src = readFileSync('src/live-data-tier10.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('panel count discipline: 54 -> 60, not conflated with 89/81 registry',
  src.includes('54 governed keyless') && src.includes('60') && src.includes('89-provider registry'));
check('exclusions documented (Launch Library 429, Koios no CORS, Met retired, heavy reserves)',
  src.includes('Launch Library') && src.includes('429') && src.includes('Koios')
  && src.includes('410') && src.includes('UK Police') && src.includes('DBLP'));
check('barrel re-exports Tier 10 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier10'"));

const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 10 fetcher',
  ['fetchAlgorandStatus', 'fetchArweaveInfo', 'fetchUniProtSearch',
   'fetchHnSearch', 'fetchClevelandSearch', 'fetchIssPosition']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1-10 providers (60 total)',
  panel.includes('TIER9_PROVIDERS.length + TIER10_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- Algorand: round/version parsed, catchpoint counters dropped --- */
const algo = T.parseAlgorandStatus({ 'last-round': 48123456, 'last-version': 'https://github.com/algorandfoundation/specs/tree/abc',
  'next-version': 'https://github.com/algorandfoundation/specs/tree/def', 'next-version-round': 48200000,
  'next-version-supported': true, 'time-since-last-round': 123456789, 'stopped-at-unsupported-round': false,
  'catchpoint-total-accounts': 999, catchpoint: 'some_catchpoint' });
check('algorand parses round/version/next', algo.lastRound === 48123456 && algo.nextVersionRound === 48200000
  && algo.stoppedAtUnsupportedRound === false);
check('algorand catchpoint counters not carried',
  !/some_catchpoint|catchpoint/.test(JSON.stringify(algo)));
check('algorand missing fields null, never 0; malformed -> null',
  T.parseAlgorandStatus({ 'last-round': 1 }).nextVersionRound === null
  && T.parseAlgorandStatus({}) === null && T.parseAlgorandStatus(null) === null);

/* --- Arweave: hashes dropped --- */
const ar = T.parseArweaveInfo({ network: 'arweave.N.1', height: 2062372, peers: 329,
  queue_length: 0, version: 5, release: 130, git_hash: 'some_git_hash', current: 'some_block_hash' });
check('arweave parses network/height/peers', ar.height === 2062372 && ar.peers === 329 && ar.queueLength === 0);
check('arweave git/block hashes not carried',
  !/some_git_hash|some_block_hash/.test(JSON.stringify(ar)));
check('arweave malformed -> null', T.parseArweaveInfo({}) === null && T.parseArweaveInfo(null) === null);

/* --- UniProt: sequence/lineage dropped --- */
const uni = T.parseUniProtSearch('insulin', { results: [
  { primaryAccession: 'P01308', uniProtkbId: 'INS_HUMAN', entryType: 'UniProtKB reviewed (Swiss-Prot)',
    organism: { scientificName: 'Homo sapiens', commonName: 'Human', lineage: ['some_lineage'] },
    proteinDescription: { recommendedName: { fullName: { value: 'Insulin' } } },
    sequence: { length: 110, value: 'some_sequence' } },
  { primaryAccession: 'P01315' },
] });
check('uniprot parses accession/name/organism/length',
  uni.rows[0].accession === 'P01308' && uni.rows[0].proteinName === 'Insulin'
  && uni.rows[0].sequenceLength === 110 && uni.rows[1].proteinName === null);
check('uniprot sequence/lineage not carried',
  !/some_sequence|some_lineage/.test(JSON.stringify(uni)));
check('uniprot answered-empty value; malformed -> null',
  T.parseUniProtSearch('zzzz', { results: [] }).rows.length === 0
  && T.parseUniProtSearch('x', {}) === null);

/* --- HN: authors/highlight dropped, points as reported --- */
const hn = T.parseHnSearch('bitcoin', { nbHits: 27316, hits: [
  { objectID: '20919958', title: 'A story', points: 1430, num_comments: 680,
    created_at: '2019-09-09T17:02:58Z', author: 'some_author',
    _highlightResult: { title: { value: 'some_highlight' } }, children: [1, 2] },
] });
check('hn parses total + row', hn.reportedTotal === 27316 && hn.rows[0].points === 1430);
check('hn author/highlight/children not carried',
  !/some_author|some_highlight|children/.test(JSON.stringify(hn)));
check('hn answered-empty value; malformed -> null',
  T.parseHnSearch('zzzz', { nbHits: 0, hits: [] }).reportedTotal === 0
  && T.parseHnSearch('x', {}) === null);

/* --- Cleveland: biographies/provenance dropped --- */
const cle = T.parseClevelandSearch('monet', { info: { total: 28 }, data: [
  { id: 135382, title: 'The Red Kerchief', creation_date: 'c. 1868-73',
    department: 'Modern European Painting and Sculpture', technique: 'oil on fabric',
    creators: [{ description: 'Claude Monet (French, 1840-1926)', biography: 'some_biography' }],
    provenance: 'some_provenance', creditline: 'some_credit', images: { web: { url: 'some_image' } } },
] });
check('cleveland parses total + row',
  cle.reportedTotal === 28 && cle.rows[0].title === 'The Red Kerchief'
  && cle.rows[0].creator === 'Claude Monet (French, 1840-1926)');
check('cleveland biography/provenance/credit/images not carried',
  !/some_biography|some_provenance|some_credit|some_image/.test(JSON.stringify(cle)));
check('cleveland answered-empty value; malformed -> null',
  T.parseClevelandSearch('zzzz', { info: { total: 0 }, data: [] }).rows.length === 0
  && T.parseClevelandSearch('x', {}) === null);

/* --- ISS: position parsed, solar fields dropped --- */
const iss = T.parseIssPosition({ name: 'iss', id: 25544, latitude: -37.52, longitude: -139.81,
  altitude: 433.9, velocity: 27534.4, visibility: 'eclipsed', footprint: 4577.7,
  timestamp: 1797241792, solar_lat: 1, solar_lon: 2, daynum: 3 });
check('iss parses lat/lon/altitude/velocity/visibility',
  iss.latitude === -37.52 && iss.altitudeKm === 433.9 && iss.visibility === 'eclipsed');
check('iss solar/daynum not carried', !/solar|daynum/.test(JSON.stringify(iss)));
check('iss missing fields null, never 0; malformed -> null',
  T.parseIssPosition({ latitude: 1 }).velocityKmh === null
  && T.parseIssPosition({}) === null && T.parseIssPosition(null) === null);

report();
