/* API Tier 2 + Tier 1 UI mount (2026-12-13) contract test.
 * Pure fixtures shaped from the 2026-12-13 live probes — no network.
 * Pins: exact cost classes, UNKNOWN never zero, raw-string amounts,
 * answered-but-empty geocoding, Blockscout coin_price exclusion,
 * and that Tier 1 + Tier 2 are actually mounted in the UI. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier2.ts', 'live-data-tier2');
const { check, report } = makeChecks('API Tier 2 + Tier1 mount');

/* --- registry / cost-class honesty --- */
check('6 Tier 2 providers registered', T.TIER2_PROVIDERS.length === 6);
check('unique provider ids',
  new Set(T.TIER2_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-13 with 200 evidence',
  T.TIER2_PROVIDERS.every((p) => p.probedAt === '2026-12-13' && p.probeResult.includes('200')));
check('no credential required anywhere',
  T.TIER2_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact, not blanket FREE KEYLESS',
  T.TIER2_PROVIDERS.filter((p) => p.costClass === 'FREE_WITH_LIMITS').length === 4
  && T.TIER2_PROVIDERS.filter((p) => p.costClass === 'FREE_KEYLESS').length === 2);
check('endpoints https, no key material',
  T.TIER2_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
const src = readFileSync('src/live-data-tier2.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('GDELT exclusion documented (429 at probe, not claimed)',
  src.includes('GDELT') && src.includes('429'));
check('barrel re-exports Tier 2 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier2'"));

/* --- Tier 1 + Tier 2 UI mount --- */
const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 1 fetcher',
  ['fetchBeefyVaults', 'fetchAirQuality', 'fetchMarine', 'fetchFlood',
   'fetchEonetEvents', 'fetchBlockchairStats'].every((f) => panel.includes(f)));
check('panel mounts every Tier 2 fetcher',
  ['fetchKpIndex', 'fetchGeocode', 'fetchElevation', 'fetchMempoolFees',
   'fetchBlockscoutStats', 'fetchTreasuryDebt'].every((f) => panel.includes(f)));
check('panel is fetch-on-demand (LOAD press, no mount fetch)',
  panel.includes('LOAD LIVE') && !/useEffect/.test(panel));
check('panel renders provenance + UNKNOWN honesty',
  panel.includes('ProvenanceChip') && panel.includes('UNKNOWN'));
check('panel mounted in BotOperations panels section',
  readFileSync('src/worlds/BotOperations-panels.tsx', 'utf8').includes('<ApiTierPanel />'));

/* --- SWPC Kp: latest wins, no zero-fill --- */
const kp = T.parseKpIndex([
  { time_tag: '2026-12-13T00:00:00', Kp: 3.0, a_running: 15, station_count: 8 },
  { time_tag: '2026-12-13T03:00:00', Kp: 2.67, a_running: 12 },
  { time_tag: '2026-12-13T06:00:00', Kp: null },
]);
check('kp latest numeric entry wins', kp.latest.kp === 2.67 && kp.latest.observedAt === '2026-12-13T03:00:00');
check('kp missing station_count null, never 0', kp.latest.stationCount === null);
check('kp entries counted', kp.entries === 3);
check('kp empty/malformed -> null', T.parseKpIndex([]) === null && T.parseKpIndex({}) === null);

/* --- Geocoding: answered-empty is a value --- */
const geo = T.parseGeocode({ results: [{ id: 5128581, name: 'New York', latitude: 40.71427, longitude: -74.00597, country_code: 'US', timezone: 'America/New_York' }] });
check('geocode parses', geo.length === 1 && geo[0].name === 'New York' && geo[0].lat === 40.71427);
check('geocode missing population null, never 0', geo[0].population === null && geo[0].admin1 === null);
check('geocode no-match -> [] not null', T.parseGeocode({ generationtime_ms: 0.5 }).length === 0);
check('geocode malformed -> null', T.parseGeocode(null) === null && T.parseGeocode({ results: 'x' }) === null);

/* --- Elevation --- */
check('elevation parses', T.parseElevation(40.85, -73.87, { elevation: [25.0] }).elevationM === 25.0);
check('elevation true 0 kept, missing null',
  T.parseElevation(0, 0, { elevation: [0] }).elevationM === 0
  && T.parseElevation(0, 0, { elevation: [null] }).elevationM === null);
check('elevation malformed -> null', T.parseElevation(0, 0, {}) === null);

/* --- mempool fees --- */
const fees = T.parseMempoolFees({ fastestFee: 2, halfHourFee: 1, hourFee: 1, economyFee: 1, minimumFee: 1 });
check('fees parse', fees.fastestFee === 2 && fees.minimumFee === 1);
check('fees missing field null, never 0', T.parseMempoolFees({ fastestFee: 3 }).economyFee === null);
check('fees empty -> null', T.parseMempoolFees({}) === null);

/* --- Blockscout: raw totals, coin_price excluded --- */
const bs = T.parseBlockscoutStats({
  average_block_time: 12000.0, coin_price: '1469.97',
  gas_prices: { slow: 0.73, average: 1.03, fast: 2.41 },
  gas_price_updated_at: '2026-12-13T12:42:55.075432Z',
  total_blocks: '26621352', total_transactions: '3916820108',
  transactions_today: '1564496', network_utilization_percentage: 49.98,
});
check('blockscout gas parses', bs.gasAverageGwei === 1.03 && bs.gasFastGwei === 2.41);
check('blockscout totals kept raw strings', bs.totalBlocksRaw === '26621352' && bs.totalTransactionsRaw === '3916820108');
check('blockscout missing total_addresses null, never 0', bs.totalAddressesRaw === null);
check('blockscout coin_price not in value', !('coinPrice' in bs) && !JSON.stringify(bs).includes('1469.97'));
check('blockscout empty -> null', T.parseBlockscoutStats({}) === null);

/* --- Treasury: exact raw strings --- */
const debt = T.parseTreasuryDebt({ data: [{
  record_date: '2026-12-10', debt_held_public_amt: '33040958290939.96',
  intragov_hold_amt: '7765807296506.30', tot_pub_debt_out_amt: '40806765587446.26',
}] });
check('treasury parses record date', debt.recordDate === '2026-12-10');
check('treasury amounts exact raw strings (cents preserved)',
  debt.totalPublicDebtRaw === '40806765587446.26' && debt.debtHeldByPublicRaw === '33040958290939.96');
check('treasury missing amount null, never 0',
  T.parseTreasuryDebt({ data: [{ record_date: '2026-12-10' }] }).totalPublicDebtRaw === null);
check('treasury empty data -> null', T.parseTreasuryDebt({ data: [] }) === null);

process.exit(report() ? 0 : 1);
