/* API Tier 5 (2026-12-13) contract test.
 * Pure fixtures shaped from the 2026-12-13 live probes — no network.
 * Pins: exact cost classes, UNKNOWN never zero, Hedera raw tinybar
 * string carriage, GLEIF street-address dropping, NWS geometry
 * dropping + answered-empty alerts, Nager answered-empty vs
 * malformed, Wikidata QID anchors, documented exclusions (incl.
 * same-day re-probes), and that Tier 5 is mounted in ApiTierPanel
 * (30 governed keyless providers total across tiers 1-5). */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const T = await loadBundled('src/live-data-tier5.ts', 'live-data-tier5');
const { check, report } = makeChecks('API Tier 5');

/* --- registry / cost-class honesty --- */
check('6 Tier 5 providers registered', T.TIER5_PROVIDERS.length === 6);
check('unique provider ids', new Set(T.TIER5_PROVIDERS.map((p) => p.id)).size === 6);
check('every provider probed 2026-12-13 with 200 + CORS evidence',
  T.TIER5_PROVIDERS.every((p) => p.probedAt === '2026-12-13'
    && p.probeResult.includes('200') && p.probeResult.includes('CORS')));
check('no credential required anywhere',
  T.TIER5_PROVIDERS.every((p) => p.credentialState === 'NONE_REQUIRED'));
check('cost classes exact: all FREE_WITH_LIMITS, none blanket FREE KEYLESS',
  T.TIER5_PROVIDERS.every((p) => p.costClass === 'FREE_WITH_LIMITS'));
check('endpoints https, no key material',
  T.TIER5_PROVIDERS.every((p) => p.endpoint.startsWith('https://')
    && !/api[_-]?key|token=|secret/i.test(p.endpoint)));
const src = readFileSync('src/live-data-tier5.ts', 'utf8');
check('no secret / execution / broadcast surface in module',
  !/privateKey|seed phrase|sendTransaction|eth_sendRawTransaction|broadcastTransaction/i.test(src));
check('exclusions documented (GDELT latency, OpenAlex 429, USGS/EuropePMC, Himalayas CORS, The Muse, Koios/CISA no-CORS, DataUSA measure)',
  ['GDELT', 'OpenAlex', 'USGS Water', 'Europe PMC', 'Himalayas', 'The Muse',
   'Koios', 'CISA KEV', 'DataUSA', 'Semantic Scholar', 'REST Countries']
    .every((x) => src.includes(x)));
check('barrel re-exports Tier 5 fetchers',
  readFileSync('src/live-data.ts', 'utf8').includes("from './live-data-tier5'"));

/* --- panel mount --- */
const panel = readFileSync('src/worlds/ApiTierPanel.tsx', 'utf8');
check('panel mounts every Tier 5 fetcher',
  ['fetchStellarLedger', 'fetchHederaSupply', 'fetchGleifSearch',
   'fetchNwsAlerts', 'fetchNextHolidays', 'fetchWikidataSearch']
    .every((f) => panel.includes(f)));
check('panel counts Tier 1+2+3+4+5 providers (30 total)',
  panel.includes('TIER1_PROVIDERS.length + TIER2_PROVIDERS.length + TIER3_PROVIDERS.length + TIER4_PROVIDERS.length + TIER5_PROVIDERS.length'));
check('panel still fetch-on-demand', panel.includes('LOAD LIVE') && !/useEffect/.test(panel));

/* --- Stellar Horizon --- */
const stellar = T.parseStellarLedger({ _embedded: { records: [
  { sequence: 65977128, closed_at: '2026-12-13T15:48:47Z',
    successful_transaction_count: 161, failed_transaction_count: 17,
    operation_count: 348, total_coins: '105443902087.3472865',
    base_fee_in_stroops: 100, protocol_version: 22 },
] } });
check('stellar parses sequence/close/counts',
  stellar.sequence === 65977128 && stellar.closedAt === '2026-12-13T15:48:47Z'
  && stellar.successfulTransactions === 161 && stellar.failedTransactions === 17);
check('stellar missing fields null, never 0', (() => {
  const sparse = T.parseStellarLedger({ _embedded: { records: [{ sequence: 1 }] } });
  return sparse !== null && sparse.operationCount === null && sparse.totalCoinsRaw === null
    && sparse.baseFeeStroops === null;
})());
check('stellar no records / malformed -> null',
  T.parseStellarLedger({ _embedded: { records: [] } }) === null
  && T.parseStellarLedger(null) === null && T.parseStellarLedger({}) === null);

/* --- Hedera supply: raw tinybar strings, no conversion --- */
const hedera = T.parseHederaSupply({
  released_supply: '4432761697233709106',
  total_supply: '5000000000000000000',
  timestamp: '1797174070.655854588',
});
check('hedera carries raw tinybar strings exactly',
  hedera.releasedSupplyRaw === '4432761697233709106'
  && hedera.totalSupplyRaw === '5000000000000000000'
  && hedera.sourceTimestampRaw === '1797174070.655854588');
check('hedera non-numeric supply -> null field, both bad -> null value',
  T.parseHederaSupply({ released_supply: 'x', total_supply: '5000' }).releasedSupplyRaw === null
  && T.parseHederaSupply({ released_supply: 5, total_supply: null }) === null
  && T.parseHederaSupply(null) === null);

/* --- GLEIF: street address dropped, answered-empty is a value --- */
const gleif = T.parseGleifSearch('Coinbase', {
  meta: { pagination: { total: 37 } },
  data: [{ id: '549300QHD76EP6ZKTT48', attributes: {
    lei: '549300QHD76EP6ZKTT48',
    entity: { legalName: { name: 'COINBASE, INC.' }, status: 'ACTIVE',
      legalAddress: { addressLines: ['251 LITTLE FALLS DRIVE'], city: 'WILMINGTON',
        region: 'US-DE', country: 'US', postalCode: '19808' },
      headquartersAddress: { addressLines: ['One Madison Avenue'], city: 'NEW YORK' } },
    registration: { status: 'ISSUED' },
  } }],
});
check('gleif parses total + LEI + name + country/region + statuses',
  gleif.reportedTotal === 37 && gleif.rows[0].lei === '549300QHD76EP6ZKTT48'
  && gleif.rows[0].legalName === 'COINBASE, INC.' && gleif.rows[0].country === 'US'
  && gleif.rows[0].region === 'US-DE' && gleif.rows[0].registrationStatus === 'ISSUED');
check('gleif street address / postal / HQ not carried',
  !JSON.stringify(gleif).includes('LITTLE FALLS')
  && !JSON.stringify(gleif).includes('19808')
  && !JSON.stringify(gleif).includes('Madison'));
check('gleif answered-empty is a value', (() => {
  const empty = T.parseGleifSearch('Zzzqqq', { meta: { pagination: { total: 0 } }, data: [] });
  return empty !== null && empty.reportedTotal === 0 && empty.rows.length === 0;
})());
check('gleif malformed -> null', T.parseGleifSearch('x', null) === null && T.parseGleifSearch('x', {}) === null);

/* --- NWS alerts: geometry dropped, answered-empty is a value --- */
const nws = T.parseNwsAlerts('LA', {
  title: 'Current watches, warnings, and advisories',
  updated: '2026-12-13T15:50:00Z',
  features: [{ geometry: { type: 'Polygon', coordinates: [[[-92.5, 31.2]]] },
    properties: { event: 'Special Weather Statement', severity: 'Moderate',
      certainty: 'Observed', urgency: 'Expected', areaDesc: 'Rapides',
      effective: '2026-12-13T09:45:00-06:00', expires: '2026-12-13T10:30:00-06:00',
      senderName: 'NWS Lake Charles LA' } }],
});
check('nws parses count + event/severity/area/expiry',
  nws.activeCount === 1 && nws.rows[0].event === 'Special Weather Statement'
  && nws.rows[0].severity === 'Moderate' && nws.rows[0].areaDesc === 'Rapides');
check('nws geometry/coordinates not carried',
  !JSON.stringify(nws).includes('Polygon') && !JSON.stringify(nws).includes('-92.5'));
check('nws answered-empty is a value with count 0', (() => {
  const empty = T.parseNwsAlerts('NY', { title: 't', updated: 'u', features: [] });
  return empty !== null && empty.activeCount === 0 && empty.rows.length === 0;
})());
check('nws rows capped at 5, count stays full', (() => {
  const many = T.parseNwsAlerts('TX', { features: Array.from({ length: 9 },
    () => ({ properties: { event: 'Heat Advisory' } })) });
  return many.activeCount === 9 && many.rows.length === 5;
})());
check('nws malformed -> null', T.parseNwsAlerts('NY', null) === null && T.parseNwsAlerts('NY', {}) === null);

/* --- Nager holidays --- */
const hol = T.parseNextHolidays('US', [
  { date: '2026-12-25', localName: 'Christmas Day', name: 'Christmas Day',
    countryCode: 'US', fixed: false, global: true, counties: null,
    launchYear: null, types: ['Public', 'Bank'] },
  { date: '2027-01-01', name: "New Year's Day" },
]);
check('nager parses date/name/types/global',
  hol.rows[0].date === '2026-12-25' && hol.rows[0].types.join(',') === 'Public,Bank'
  && hol.rows[0].global === true);
check('nager missing fields null/empty, never invented',
  hol.rows[1].localName === null && hol.rows[1].global === null && hol.rows[1].types.length === 0);
check('nager answered-empty is a value, non-array -> null',
  T.parseNextHolidays('US', []).rows.length === 0
  && T.parseNextHolidays('XX', { error: 'nope' }) === null
  && T.parseNextHolidays('US', null) === null);

/* --- Wikidata QID anchors --- */
const wd = T.parseWikidataSearch('bitcoin', { search: [
  { id: 'Q131723', label: 'Bitcoin', description: 'digital cash system and associated currency' },
  { id: 'Q136095321', label: 'Bitcoin' },
] });
check('wikidata parses QID/label/description',
  wd.rows[0].qid === 'Q131723' && wd.rows[0].label === 'Bitcoin'
  && wd.rows[1].description === null);
check('wikidata answered-empty is a value, malformed -> null',
  T.parseWikidataSearch('zzzz', { search: [] }).rows.length === 0
  && T.parseWikidataSearch('x', null) === null && T.parseWikidataSearch('x', {}) === null);

process.exit(report() ? 0 : 1);
