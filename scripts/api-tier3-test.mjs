/* API Tier 3 (2026-12-13) contract test.
 * Pure fixtures shaped from the 2026-12-13 live probes — no network.
 * Pins: exact cost classes, UNKNOWN never zero, World Bank null-year
 * skipping, GBIF coordinate dropping, documented exclusions, and
 * that Tier 3 is mounted in ApiTierPanel with a measured (no-score)
 * governor health line. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier3.ts', 'live-data-tier3');
const { check, report } = makeChecks('API Tier 3');

/* --- registry / cost-class honesty --- */
check('6 Tier 3 providers registered', T.TIER3_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER3_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-13 with 200 evidence',
  T.TIER3_PROVIDERS.every((p) => p.probedAt === '2026-12-13' && p.probeResult.includes('200')));
check('no credential required anywhere',
  T.TIER3_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact, not blanket FREE KEYLESS',
  T.TIER3_PROVIDERS.filter((p) => p.costClass === 'FREE_WITH_LIMITS').length === 4
  && T.TIER3_PROVIDERS.filter((p) => p.costClass === 'FREE_KEYLESS').length === 2);
check('endpoints https, no key material',
  T.TIER3_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
const src = readFileSync('src/live-data-tier3.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('exclusions documented (REST Countries deprecated, Census missing key, USAspending/TED timeout)',
  src.includes('REST Countries') && src.includes('deprecated')
  && src.includes('Census') && src.includes('USAspending') && src.includes('TED'));
check('barrel re-exports Tier 3 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier3'"));

/* --- panel mount + health surfacing --- */
const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 3 fetcher',
  ['fetchBlsLatest', 'fetchWorldBankGdp', 'fetchRipeNetworkInfo',
   'fetchTideLevel', 'fetchSunTimes', 'fetchGbifOccurrences'].every((f) => panel.includes(f)));
check('panel counts Tier 1+2+3+4 providers',
  panel.includes('TIER1_PROVIDERS.length + TIER2_PROVIDERS.length + TIER3_PROVIDERS.length + TIER4_PROVIDERS.length'));
check('panel governor health is measured counts, no score',
  panel.includes('GOVERNOR HEALTH (MEASURED COUNTS, NO SCORE)')
  && ['LIVE', 'CACHED', 'STALE', 'NO_DATA'].every((x) => panel.includes(`'${x}'`)));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- BLS --- */
const bls = T.parseBlsSeries('CUSR0000SA0', { status: 'REQUEST_SUCCEEDED', Results: { series: [
  { seriesID: 'CUSR0000SA0', data: [{ year: '2026', period: 'M11', periodName: 'November', latest: 'true', value: '337.196' }] },
] } });
check('bls parses latest value + period', bls.value === 337.196 && bls.periodName === 'November' && bls.year === '2026');
check('bls unparseable value null, never 0',
  T.parseBlsSeries('LNS14000000', { Results: { series: [{ seriesID: 'LNS14000000', data: [{ year: '2026', periodName: 'November', latest: 'true', value: '-' }] }] } }).value === null);
check('bls wrong series / malformed -> null',
  T.parseBlsSeries('XXXX', { Results: { series: [] } }) === null && T.parseBlsSeries('CUSR0000SA0', null) === null);

/* --- World Bank: null years skipped, year shown is value year --- */
const gdp = T.parseWorldBankGdp('USA', [
  { page: 1, lastupdated: '2026-11-11' },
  [
    { country: { value: 'United States' }, date: '2026', value: null },
    { country: { value: 'United States' }, date: '2025', value: 30769700000000 },
    { country: { value: 'United States' }, date: '2024', value: 29160000000000 },
  ],
]);
check('worldbank latest reported year wins, null year not zero',
  gdp.year === '2025' && gdp.gdpUsd === 30769700000000 && gdp.countryName === 'United States');
check('worldbank source update stamp carried', gdp.sourceUpdatedAt === '2026-11-11');
check('worldbank all-null / malformed -> null',
  T.parseWorldBankGdp('USA', [{}, [{ date: '2026', value: null }]]) === null
  && T.parseWorldBankGdp('USA', {}) === null);

/* --- RIPEstat --- */
const ripe = T.parseRipeNetworkInfo('8.8.8.8', {
  time: '2026-12-13T13:21:11.052166', data: { asns: ['15169'], prefix: '8.8.8.0/24' },
});
check('ripestat parses asn + prefix', ripe.asns[0] === '15169' && ripe.prefix === '8.8.8.0/24');
check('ripestat empty data -> null', T.parseRipeNetworkInfo('8.8.8.8', { data: { asns: [] } }) === null);

/* --- NOAA CO-OPS tides --- */
const tide = T.parseTideLevel('8518750', {
  metadata: { id: '8518750', name: 'The Battery', lat: '40.7006', lon: '-74.0142' },
  data: [{ t: '2026-12-13 13:12', v: '4.045', s: '0.059', f: '1,0,0,0', q: 'p' }],
});
check('tide parses level + station + quality',
  tide.waterLevelFt === 4.045 && tide.stationName === 'The Battery' && tide.quality === 'p');
check('tide true 0 kept, missing null',
  T.parseTideLevel('8518750', { data: [{ t: '2026-12-13 13:12', v: '0.000', q: 'v' }] }).waterLevelFt === 0
  && T.parseTideLevel('8518750', { data: [{ t: '2026-12-13 13:12', v: '' }] }).waterLevelFt === null);
check('tide error payload -> null', T.parseTideLevel('8518750', { error: { message: 'x' } }) === null);

/* --- Sunrise-Sunset --- */
const sun = T.parseSunTimes(40.7128, -74.006, { results: {
  sunrise: '2026-12-13T12:11:30+00:00', sunset: '2026-12-13T21:29:04+00:00',
  solar_noon: '2026-12-13T16:50:17+00:00', day_length: 33454,
}, status: 'OK' });
check('sun times parse', sun.sunriseUtc.includes('12:11:30') && sun.dayLengthSeconds === 33454);
check('sun missing day_length null, never 0',
  T.parseSunTimes(0, 0, { results: { sunrise: 'x', sunset: 'y' } }).dayLengthSeconds === null);
check('sun malformed -> null', T.parseSunTimes(0, 0, {}) === null);

/* --- GBIF: coordinates dropped, answered-empty is a value --- */
const gbif = T.parseGbifOccurrences({ count: 10, results: [
  { key: 4862938889, scientificName: 'Mimus polyglottos', eventDate: '2024-04-30',
    basisOfRecord: 'HUMAN_OBSERVATION', decimalLatitude: 40.71, decimalLongitude: -74.0 },
] });
check('gbif parses count + rows', gbif.reportedCount === 10 && gbif.rows[0].scientificName === 'Mimus polyglottos');
check('gbif occurrence coordinates not carried',
  !('decimalLatitude' in gbif.rows[0]) && !JSON.stringify(gbif).includes('40.71'));
check('gbif answered-empty is a value', (() => {
  const empty = T.parseGbifOccurrences({ count: 0, results: [] });
  return empty !== null && empty.reportedCount === 0 && empty.rows.length === 0;
})());
check('gbif malformed -> null', T.parseGbifOccurrences(null) === null && T.parseGbifOccurrences({}) === null);

process.exit(report() ? 0 : 1);
