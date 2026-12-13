/* API Tier 1 (Slice 3, 2026-12-13) contract test.
 * Pure fixtures shaped from the 2026-12-13 live probes — no network.
 * Pins: exact cost classes (never blanket FREE KEYLESS), UNKNOWN
 * never zero, Beefy garbage-APY exclusion+count, EONET latest-
 * geometry/Polygon honesty, Blockchair raw circulation. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier1.ts', 'live-data-tier1');
const { check, report } = makeChecks('API Tier 1');

/* --- registry / cost-class honesty --- */
check('6 Tier 1 providers registered', T.TIER1_PROVIDERS.length === 6);
check('unique provider ids',
  new Set(T.TIER1_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-13 with evidence',
  T.TIER1_PROVIDERS.every((p) => p.probedAt === '2026-12-13' && p.probeResult.includes('200')));
check('no credential required anywhere',
  T.TIER1_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact, not blanket FREE KEYLESS',
  T.TIER1_PROVIDERS.filter((p) => p.costClass === 'FREE_WITH_LIMITS').length === 5
  && T.TIER1_PROVIDERS.find((p) => p.id === 'beefy-apy-tvl').costClass === 'FREE_KEYLESS');
check('open-meteo family FREE_WITH_LIMITS',
  ['open-meteo-air-quality', 'open-meteo-marine', 'open-meteo-flood']
    .every((id) => T.TIER1_PROVIDERS.find((p) => p.id === id).costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER1_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
const src = readFileSync('src/live-data-tier1.ts', 'utf8');
check('no secret / execution surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction/i.test(src));
check('barrel re-exports Tier 1 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier1'"));

/* --- Beefy: garbage excluded+counted, UNKNOWN TVL never 0 --- */
const beefy = T.parseBeefyVaults(
  { good: 0.12, zero: 0, nul: null, huge: 1.7e21, neg: -0.5, overcap: 64.8, notvl: 0.05 },
  { '8453': { good: 500000, zero: 1000 }, '1': { huge: 999999999 } },
);
check('beefy keeps sane rows incl. true 0 APY', beefy.rows.length === 3, JSON.stringify(beefy));
check('beefy garbage counted (null/huge/neg/overcap)', beefy.excludedGarbageApy === 4);
check('beefy apyEntries counted', beefy.apyEntries === 7);
check('beefy APY percent conversion', beefy.rows[0].vaultId === 'good' && Math.abs(beefy.rows[0].apyPercent - 12) < 1e-9);
check('beefy chainId from TVL map', beefy.rows[0].chainId === '8453');
check('beefy missing TVL is null UNKNOWN, sorts last',
  beefy.rows[2].vaultId === 'notvl' && beefy.rows[2].tvlUsd === null && beefy.rows[2].chainId === null);
check('beefy non-object APY -> null', T.parseBeefyVaults(null, {}) === null);
check('beefy answered-empty -> empty value, not null',
  T.parseBeefyVaults({}, {}).rows.length === 0);

/* --- Open-Meteo point parsers --- */
const air = T.parseAirQuality({ latitude: 40.7, longitude: -74, current: { time: '2026-12-13T09:00', pm2_5: 22.4, us_aqi: 59 } });
check('air quality parses + observedAt carried', air.pm25 === 22.4 && air.usAqi === 59 && air.observedAt === '2026-12-13T09:00');
check('air quality missing fields null, never 0', air.pm10 === null && air.ozone === null);
check('air quality no measurement -> null', T.parseAirQuality({ current: { time: 'x' } }) === null);
const marine = T.parseMarine({ latitude: 40.54, longitude: -73.87, current: { time: '2026-12-13T09:00', wave_height: 0.3, sea_surface_temperature: 10.4 } });
check('marine parses', marine.waveHeightM === 0.3 && marine.seaSurfaceTempC === 10.4);
check('marine missing wave period null', marine.wavePeriodS === null);
const flood = T.parseFlood({ latitude: 35.17, longitude: -90.07, daily: { time: ['2026-12-13', '2026-12-14'], river_discharge: [36.24, null], river_discharge_max: [37.28, 87.1] } });
check('flood parses days', flood.days.length === 2 && flood.days[0].riverDischargeM3s === 36.24);
check('flood null discharge stays UNKNOWN, never 0', flood.days[1].riverDischargeM3s === null);
check('flood missing mean array -> null', flood.days[0].riverDischargeMeanM3s === null);

/* --- EONET --- */
const eonet = T.parseEonetEvents({ events: [
  { id: 'EONET_1', title: 'Fire', link: 'https://eonet.gsfc.nasa.gov/api/v3/events/EONET_1',
    categories: [{ id: 'wildfires', title: 'Wildfires' }], sources: [{ id: 'IRWIN' }],
    geometry: [
      { date: '2026-12-01T00:00:00Z', type: 'Point', coordinates: [-118, 49], magnitudeValue: 10, magnitudeUnit: 'acres' },
      { date: '2026-12-08T12:38:00Z', type: 'Point', coordinates: [-117.53, 48.81], magnitudeValue: 1088, magnitudeUnit: 'acres' },
    ] },
  { id: 'EONET_2', title: 'Storm polygon', categories: [], sources: [],
    geometry: [{ date: '2026-12-10T00:00:00Z', type: 'Polygon', coordinates: [[[0, 0]]] }] },
  { title: 'no id dropped' },
] });
check('eonet drops id-less, keeps 2', eonet.length === 2);
check('eonet latest geometry wins', eonet[0].latestAt === '2026-12-08T12:38:00Z' && eonet[0].lat === 48.81 && eonet[0].magnitudeValue === 1088);
check('eonet categories/sources carried', eonet[0].categories[0] === 'Wildfires' && eonet[0].sourceIds[0] === 'IRWIN');
check('eonet polygon lat/lon UNKNOWN, not invented centre', eonet[1].lat === null && eonet[1].lon === null);
check('eonet answered-empty -> []', T.parseEonetEvents({ events: [] }).length === 0);
check('eonet malformed -> null', T.parseEonetEvents({}) === null);

/* --- Blockchair --- */
const btc = T.parseBlockchairStats('bitcoin', { data: { blocks: 979957, transactions_24h: 833414, mempool_transactions: 79317, best_block_height: 979956, best_block_time: '2026-12-13 08:55:58', circulation: 2012483666655096 } });
check('blockchair btc parses', btc.blocks === 979957 && btc.bestBlockHeight === 979956);
check('blockchair btc circulation raw satoshis', btc.circulationRaw === '2012483666655096' && btc.circulationUnit === 'satoshis');
check('blockchair missing field null, never 0', btc.mempoolTps === null);
const eth = T.parseBlockchairStats('ethereum', { data: { blocks: 26621320, circulation_approximate: '122374665718230000000000000', best_block_height: 26620328 } });
check('blockchair eth circulation kept as raw string', eth.circulationRaw === '122374665718230000000000000');
check('blockchair empty data -> null', T.parseBlockchairStats('bitcoin', { data: {} }) === null);
check('blockchair chains bounded', T.BLOCKCHAIR_CHAINS.join(',') === 'bitcoin,ethereum');

process.exit(report() ? 0 : 1);
