/* API Tier 8 (2026-12-13) contract test.
 * Pure fixtures shaped from the 2026-12-13 live probes — no network.
 * Pins: exact cost classes, UNKNOWN never zero (NASA POWER fill
 * -999), Aptos raw string integers + encryption_key/git_hash
 * dropped, ROR domains/external_ids/links/relationships/lat-lng
 * dropped, NASA Images description/keywords/creator/hrefs dropped,
 * npm downloads never earnings, documented exclusions (SEC 403 no
 * CORS, CityBikes >600 KB reserve, Open Library author duplicate,
 * OpenAlex/GDELT 429 not re-probed), Tier 8 mounted in
 * ApiTierPanel (48 governed keyless providers tiers 1-8),
 * fetch-on-demand. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier8.ts', 'live-data-tier8');
const { check, report } = makeChecks('API Tier 8');

check('6 Tier 8 providers registered', T.TIER8_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER8_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-13 with 200 + CORS evidence',
  T.TIER8_PROVIDERS.every((p) => p.probedAt === '2026-12-13' && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER8_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER8_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER8_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
check('no Tier 8 id duplicates a Tier 1-7 provider id', (() => {
  const prior = ['live-data-tier1.ts', 'live-data-tier2.ts', 'live-data-tier3.ts',
    'live-data-tier4.ts', 'live-data-tier5.ts', 'live-data-tier6.ts', 'live-data-tier7.ts']
    .map((f) => readFileSync(`src/${f}`, 'utf8')).join('\n');
  return T.TIER8_PROVIDERS.every((p) => !prior.includes(`id: '${p.id}'`));
})());
const src = readFileSync('src/live-data-tier8.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('exclusions documented (SEC 403, CityBikes heavy reserve, Open Library duplicate, 429 not re-probed)',
  src.includes('SEC company_tickers') && src.includes('403') && src.includes('CityBikes')
  && src.includes('600 KB') && src.includes('Open Library author') && src.includes('429'));
check('barrel re-exports Tier 8 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier8'"));

const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 8 fetcher',
  ['fetchAptosLedger', 'fetchNpmDownloads', 'fetchRorSearch',
   'fetchPubChemCompound', 'fetchNasaImageSearch', 'fetchNasaPowerDaily']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1-8 providers (48 total)',
  panel.includes('TIER7_PROVIDERS.length + TIER8_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- Aptos: raw strings, key/hash dropped --- */
const aptos = T.parseAptosLedger({ chain_id: 1, epoch: '18347', ledger_version: '8490738414',
  block_height: '1249913247', ledger_timestamp: '1797188063590480', node_role: 'full_node',
  git_hash: 'some_hash', encryption_key: 'some_key' });
check('aptos parses chain + raw string integers',
  aptos.chainId === 1 && aptos.ledgerVersionRaw === '8490738414' && aptos.blockHeightRaw === '1249913247');
check('aptos encryption_key/git_hash not carried',
  !/some_hash|some_key/.test(JSON.stringify(aptos)));
check('aptos missing fields null, never 0; malformed -> null',
  T.parseAptosLedger({ chain_id: 1 }).epochRaw === null
  && T.parseAptosLedger({}) === null && T.parseAptosLedger(null) === null);

/* --- npm: usage, not earnings --- */
const npm = T.parseNpmDownloads({ downloads: 292772599, start: '2026-12-06', end: '2026-12-12', package: 'react' });
check('npm parses downloads + window', npm.downloads === 292772599 && npm.packageName === 'react' && npm.end === '2026-12-12');
check('npm missing downloads null, never 0; malformed -> null',
  T.parseNpmDownloads({ downloads: null }).downloads === null && T.parseNpmDownloads({}) === null);
check('npm note law in source: never earnings', src.includes('never earnings, revenue'));

/* --- ROR: privacy/identity extras dropped --- */
const ror = T.parseRorSearch('Harvard University', { number_of_results: 15919, items: [
  { id: 'https://ror.org/03vek6s52', status: 'active', established: 1636, types: ['education', 'funder'],
    names: [{ lang: 'es', types: ['label'], value: 'Universidad de Harvard' },
            { lang: 'en', types: ['ror_display', 'label'], value: 'Harvard University' }],
    domains: ['some_domain'], external_ids: [{ all: ['some_external'] }],
    links: [{ type: 'website', value: 'https://some_link.example' }],
    relationships: [{ label: 'some_rel' }],
    locations: [{ geonames_details: { name: 'Cambridge', country_name: 'United States', lat: 42.3751, lng: -71.10561 } }] },
  { id: 'https://ror.org/example' },
] });
check('ror parses total + ror_display name + city/country',
  ror.reportedTotal === 15919 && ror.rows[0].displayName === 'Harvard University'
  && ror.rows[0].city === 'Cambridge' && ror.rows[0].established === 1636);
check('ror domains/external_ids/links/relationships/lat-lng not carried',
  !/some_domain|some_external|some_link|some_rel|42\.3751/.test(JSON.stringify(ror)));
check('ror missing fields null/empty; answered-empty value; malformed -> null',
  ror.rows[1].displayName === null && ror.rows[1].types.length === 0
  && T.parseRorSearch('zzzz', { number_of_results: 0, items: [] }).reportedTotal === 0
  && T.parseRorSearch('x', {}) === null);

/* --- PubChem --- */
const pubchem = T.parsePubChemCompound('aspirin', { PropertyTable: { Properties: [
  { CID: 2244, MolecularFormula: 'C9H8O4', MolecularWeight: '180.16', IUPACName: '2-acetyloxybenzoic acid' }] } });
check('pubchem parses CID/formula/weight-raw/IUPAC',
  pubchem.cid === 2244 && pubchem.molecularFormula === 'C9H8O4' && pubchem.molecularWeightRaw === '180.16');
check('pubchem answered-empty rows = UNKNOWN fields; malformed -> null',
  T.parsePubChemCompound('zzzz', { PropertyTable: { Properties: [] } }).cid === null
  && T.parsePubChemCompound('x', {}) === null && T.parsePubChemCompound('x', null) === null);

/* --- NASA Images: description/keywords/creator/hrefs dropped --- */
const images = T.parseNasaImageSearch('moon', { collection: { metadata: { total_hits: 1234 }, items: [
  { href: 'https://some_asset.example/collection.json',
    data: [{ nasa_id: 'PIA12235', title: 'Nearside of the Moon', date_created: '2009-09-24T18:00:22Z',
             center: 'JPL', description: 'some_description', keywords: ['some_keyword'],
             secondary_creator: 'some_creator' }],
    links: [{ href: 'https://some_asset.example/img.jpg' }] },
] } });
check('nasa images parses total + row',
  images.reportedTotal === 1234 && images.rows[0].nasaId === 'PIA12235' && images.rows[0].center === 'JPL');
check('nasa images description/keywords/creator/hrefs not carried',
  !/some_description|some_keyword|some_creator|some_asset/.test(JSON.stringify(images)));
check('nasa images answered-empty value; malformed -> null',
  T.parseNasaImageSearch('zzzz', { collection: { items: [] } }).rows.length === 0
  && T.parseNasaImageSearch('x', {}) === null);

/* --- NASA POWER: fill -999 = UNKNOWN --- */
const power = T.parseNasaPowerDaily(40.7128, -74.006, { properties: { parameter: {
  ALLSKY_SFC_SW_DWN: { '20261201': 2.4931, '20261202': -999 },
  T2M: { '20261201': 7.55, '20261202': 7.72, '20261203': -999.0 },
} } });
check('nasa power parses daily solar + temp sorted by date',
  power.days.length === 3 && power.days[0].solarKwhM2Day === 2.4931 && power.days[0].temp2mC === 7.55);
check('nasa power fill -999 reads UNKNOWN, never a measurement or zero',
  power.days[1].solarKwhM2Day === null && power.days[2].temp2mC === null && power.days[2].solarKwhM2Day === null);
check('nasa power malformed -> null',
  T.parseNasaPowerDaily(0, 0, {}) === null && T.parseNasaPowerDaily(0, 0, null) === null);
check('nasa power note law in source: not a yield promise', src.includes('not a site survey or a yield promise'));

report();
