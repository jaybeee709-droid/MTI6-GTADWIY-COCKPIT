/* API Tier 11 (2026-12-14) contract test.
 * Pure fixtures shaped from the 2026-12-14 live probes — no network.
 * Pins: exact cost classes, panel 60 -> 66 (not the 89/81 registry),
 * GitHub owner/URLs dropped, HF trendingScore/tags dropped,
 * Mastodon URLs dropped, RainViewer host/paths dropped, Kaspa
 * hashes dropped, documented exclusions (USGS water timeout,
 * Bluesky/LOC/Jolpica/Zenodo/IMF blocked, ReliefWeb 410, arXiv/
 * DailyMed no CORS, Census key-required, CityBikes heavy),
 * Tier 11 mounted in ApiTierPanel, fetch-on-demand. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier11.ts', 'live-data-tier11');
const { check, report } = makeChecks('API Tier 11');

check('6 Tier 11 providers registered', T.TIER11_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER11_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-14 with 200 + CORS evidence',
  T.TIER11_PROVIDERS.every((p) => p.probedAt === '2026-12-14' && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER11_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER11_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER11_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
check('known limits recorded exact (GitHub 10/min, Mastodon 300), others UNKNOWN',
  T.TIER11_PROVIDERS.find((p) => p.id === 'github-repo-search').probeResult.includes('limit 10')
  && T.TIER11_PROVIDERS.find((p) => p.id === 'mastodon-trending-tags').probeResult.includes('limit 300')
  && T.TIER11_PROVIDERS.filter((p) => !['github-repo-search', 'mastodon-trending-tags'].includes(p.id))
    .every((p) => p.probeResult.includes('UNKNOWN')));
check('no Tier 11 id duplicates a Tier 1-10 provider id', (() => {
  const prior = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    .map((n) => readFileSync(`src/live-data-tier${n}.ts`, 'utf8')).join('\n');
  return T.TIER11_PROVIDERS.every((p) => !prior.includes(`id: '${p.id}'`));
})());
const src = readFileSync('src/live-data-tier11.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('panel count discipline: 60 -> 66, not conflated with 89/81 registry',
  src.includes('60 governed keyless') && src.includes('66') && src.includes('89-provider registry'));
check('exclusions documented (USGS timeout, blocked, ReliefWeb 410, no-CORS, Census key, heavy)',
  src.includes('USGS water') && src.includes('timed out') && src.includes('Bluesky')
  && src.includes('410') && src.includes('arXiv') && src.includes('Census')
  && src.includes('CityBikes') && src.includes('1.3 MB'));
check('clean reserves documented (Met v1.1, V&A, TzKT, Stacks, MultiversX)',
  src.includes('Met Museum v1.1') && src.includes('V&A') && src.includes('TzKT')
  && src.includes('Stacks') && src.includes('MultiversX'));
check('barrel re-exports Tier 11 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier11'"));

const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 11 fetcher',
  ['fetchPostalLookup', 'fetchGithubRepoSearch', 'fetchHfModelSearch',
   'fetchMastodonTrends', 'fetchRainViewerFrames', 'fetchKaspaBlockdag']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1-11 providers (66 total)',
  panel.includes('TIER10_PROVIDERS.length + TIER11_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- Zippopotam: string coordinates strict-parsed --- */
const postal = T.parsePostalLookup({ country: 'United States', 'country abbreviation': 'US', 'post code': '90210',
  places: [{ 'place name': 'Beverly Hills', longitude: '-118.4065', latitude: '34.0901', state: 'California', 'state abbreviation': 'CA' }] });
check('postal parses place + coordinates', postal.places[0].placeName === 'Beverly Hills'
  && postal.places[0].latitude === 34.0901 && postal.places[0].longitude === -118.4065);
check('postal non-numeric coordinate null, never 0; malformed -> null',
  T.parsePostalLookup({ places: [{ latitude: 'north', longitude: '' }] }).places[0].latitude === null
  && T.parsePostalLookup({}) === null && T.parsePostalLookup(null) === null);

/* --- GitHub: rows parsed, owner/URLs dropped --- */
const gh = T.parseGithubRepoSearch('bitcoin', { total_count: 127589, incomplete_results: false,
  items: [{ full_name: 'bitcoin/bitcoin', description: 'Bitcoin Core', language: 'C++',
    stargazers_count: 90000, forks_count: 38000, pushed_at: '2026-12-14T00:00:00Z',
    owner: { login: 'bitcoin', avatar_url: 'https://avatars.example/x' }, node_id: 'MDEw', url: 'https://api.github.com/repos/bitcoin/bitcoin' }] });
check('github parses total + row', gh.reportedTotal === 127589 && gh.rows[0].fullName === 'bitcoin/bitcoin'
  && gh.rows[0].stars === 90000 && gh.incompleteResults === false);
check('github owner/avatar/node dropped',
  !/avatars|node_id|owner/.test(JSON.stringify(gh)));
check('github empty answered is a value; malformed -> null',
  T.parseGithubRepoSearch('zzz', { total_count: 0, items: [] }).rows.length === 0
  && T.parseGithubRepoSearch('x', {}) === null);

/* --- Hugging Face: rows parsed, score/tags/_id dropped --- */
const hf = T.parseHfModelSearch('llama', [{ _id: '661f', id: 'meta-llama/Meta-Llama-3-8B-Instruct',
  likes: 7326, trendingScore: 118, downloads: 557438, tags: ['transformers'],
  pipeline_tag: 'text-generation', library_name: 'transformers', createdAt: '2024-04-17T09:35:12.000Z' }]);
check('hf parses model row', hf.rows[0].modelId === 'meta-llama/Meta-Llama-3-8B-Instruct'
  && hf.rows[0].likes === 7326 && hf.rows[0].pipelineTag === 'text-generation');
check('hf trendingScore/tags/_id not carried',
  !/trendingScore|transformers|661f/.test(JSON.stringify(hf).replace('libraryName":"transformers"', '')));
check('hf missing fields null, never 0; malformed -> null',
  T.parseHfModelSearch('x', [{}]).rows[0].likes === null
  && T.parseHfModelSearch('x', {}) === null);

/* --- Mastodon: history strict-parsed, window summed, URL dropped --- */
const masto = T.parseMastodonTrends([{ id: '920242', name: 'MonochromeMonday',
  url: 'https://mastodon.social/tags/monochromemonday',
  history: [{ day: '1797206400', accounts: '85', uses: '96' }, { day: '1797120000', accounts: '4', uses: '4' }] }]);
check('mastodon parses latest + window uses', masto.rows[0].latestUses === 96
  && masto.rows[0].latestAccounts === 85 && masto.rows[0].windowUses === 100);
check('mastodon tag URL not carried', !/mastodon\.social\/tags/.test(JSON.stringify(masto)));
check('mastodon no history -> nulls, never 0; malformed -> null',
  T.parseMastodonTrends([{ name: 'x' }]).rows[0].windowUses === null
  && T.parseMastodonTrends({}) === null);

/* --- RainViewer: counts/times only, host/paths dropped --- */
const rv = T.parseRainViewerFrames({ version: '2.0', generated: 1797276927,
  host: 'https://tilecache.rainviewer.com',
  radar: { past: [{ time: 1797269400, path: '/v2/radar/aaa' }, { time: 1797276600, path: '/v2/radar/bbb' }], nowcast: [] },
  satellite: { infrared: [] } });
check('rainviewer parses counts + latest time', rv.pastFrameCount === 2
  && rv.latestPastTime === 1797276600 && rv.nowcastFrameCount === 0 && rv.infraredFrameCount === 0);
check('rainviewer host/paths not carried', !/tilecache|radar\/aaa/.test(JSON.stringify(rv)));
check('rainviewer malformed -> null', T.parseRainViewerFrames({}) === null
  && T.parseRainViewerFrames(null) === null);

/* --- Kaspa: string counters parsed, hashes dropped --- */
const kaspa = T.parseKaspaBlockdag({ networkName: 'kaspa-mainnet', blockCount: '1278107',
  headerCount: '1278107', tipHashes: ['aaa', 'bbb'], difficulty: 11742156298473402,
  pastMedianTime: '1797276927361', virtualDaaScore: '618561287', sink: 'ccc',
  pruningPointHash: 'ddd', virtualParentHashes: ['eee'] });
check('kaspa parses counters + tip count', kaspa.blockCount === 1278107
  && kaspa.virtualDaaScore === 618561287 && kaspa.tipCount === 2);
check('kaspa hashes not carried', !/aaa|ccc|ddd|eee/.test(JSON.stringify(kaspa)));
check('kaspa missing fields null, never 0; malformed -> null',
  T.parseKaspaBlockdag({ blockCount: '5' }).headerCount === null
  && T.parseKaspaBlockdag({}) === null);

report();
