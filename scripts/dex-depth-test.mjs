// DEX depth (2026-12-12): keyless depth kinds mounted across the
// 58, CW-6 perp/futures/margin depth, honesty guard clean.
// Slice A (2026-12-13): pure-parser fixtures pin UNKNOWN-never-
// zero — missing 24h txns read UNKNOWN (never 0), partial txns
// are labelled, quote range math is arithmetic-only, a lane
// that did not answer is NO_DATA, and humanFromRaw parse
// failure reads UNKNOWN (never '0').
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const { WORKSPACE_LIVE_MOUNTS, workspaceLiveHonestyViolations } =
  await loadBundled('src/workspace-live-panels.ts', 'workspace-live-panels');
const {
  DEXDEPTH_KINDS, DEXDEPTH_CW6, DEXDEPTH_GAS_ENDPOINTS,
  DEXDEPTH_QUOTE_SIZES_USD, formatGwei, formatTxns24h, parseDexPairs,
  parseGasRows, parseGeckoPools, parseQuoteLanes, quoteRangeBps,
} = await loadBundled('src/live-data-dexdepth.ts', 'live-data-dexdepth');
const { humanFromRaw } =
  await loadBundled('src/live-data-dex.ts', 'live-data-dex');
const { CRYPTO_WORKSPACES } = await loadBundled(
  'src/crypto-workspaces-data.ts', 'crypto-workspaces-data');

const { check, report } = makeChecks('DEX depth');

check('8 depth kinds', DEXDEPTH_KINDS.length === 8, DEXDEPTH_KINDS.join(','));
const mounts = Object.values(WORKSPACE_LIVE_MOUNTS)
  .flatMap((m) => m.panels.filter((p) => p.kind === 'dexdepth')
    .map((p) => ({ ws: m.workspaceId, kind: p.dexdepth })));
check('17 dexdepth mounts', mounts.length === 17, JSON.stringify(mounts));
check('every mount kind is a real depth kind',
  mounts.every((m) => DEXDEPTH_KINDS.includes(m.kind)));
check('depth on 14 distinct screens',
  new Set(mounts.map((m) => m.ws)).size === 14);
check('quotes compared on aggregation/arbitrage/swap/bot-ops',
  ['dex-aggregation', 'arbitrage', 'swap', 'bot-ops'].every((id) =>
    mounts.some((m) => m.ws === id && m.kind === 'quotes')));
check('pairs+pools on liquidity',
  ['pairs', 'pools'].every((k) => mounts.some((m) => m.ws === 'liquidity' && m.kind === k)));
check('CW-6 depth: perpetuals/futures/margin get dydx',
  ['perpetuals', 'futures', 'margin-leverage'].every((id) => DEXDEPTH_CW6[id] === 'dydx'));
check('CW-6 depth ids exist in registry',
  Object.keys(DEXDEPTH_CW6).every((id) => CRYPTO_WORKSPACES.some((w) => w.id === id)));
check('no depth mount on gated-A seats',
  !mounts.some((m) => ['identity', 'gamefi', 'socialfi'].includes(m.ws)));
check('honesty guard clean', workspaceLiveHonestyViolations().length === 0,
  workspaceLiveHonestyViolations().join(','));

/* --- Slice A fixtures: UNKNOWN-never-zero --- */
check('txns both missing -> UNKNOWN, never 0',
  formatTxns24h(undefined, undefined) === 'UNKNOWN'
  && formatTxns24h(null, 'n/a') === 'UNKNOWN');
check('txns partial buys-only labelled',
  formatTxns24h(12, undefined) === '12 (partial: buys only, sells UNKNOWN)');
check('txns partial sells-only labelled',
  formatTxns24h(undefined, 7) === '7 (partial: sells only, buys UNKNOWN)');
check('txns both measured sum (measured zero counts)',
  formatTxns24h(12, 30) === '42' && formatTxns24h(0, 0) === '0');
check('txns negative side is missing, not a count',
  formatTxns24h(-3, undefined) === 'UNKNOWN');

const pairRow = (txns) => parseDexPairs([{
  baseToken: { symbol: 'WETH' }, quoteToken: { symbol: 'USDC' },
  dexId: 'uniswap', liquidity: { usd: 1000 }, priceUsd: '3000',
  volume: { h24: 500 }, txns, priceChange: { h24: 1.5 },
}])[0];
check('pairs row missing txns -> 24h txns UNKNOWN',
  pairRow(undefined).detail.includes('24h txns UNKNOWN'));
check('pairs row partial txns labelled in detail',
  pairRow({ h24: { buys: 4 } }).detail
    .includes('24h txns 4 (partial: buys only, sells UNKNOWN)'));

const poolRow = (transactions) => parseGeckoPools({ data: [{ attributes: {
  name: 'WETH / USDC', reserve_in_usd: '2000',
  volume_usd: { h24: '900' }, transactions,
  price_change_percentage: { h24: '-0.5' },
} }] })[0];
check('pools row missing txns -> 24h txns UNKNOWN',
  poolRow(undefined).detail.includes('24h txns UNKNOWN'));
check('pools row partial txns labelled in detail',
  poolRow({ h24: { sells: 9 } }).detail
    .includes('24h txns 9 (partial: sells only, buys UNKNOWN)'));

check('quote range bps arithmetic (hi-lo)/hi',
  Math.abs(quoteRangeBps([0.004, 0.00396]) - 100) < 1e-9);
check('quote range fewer than two measured -> null, never 0',
  quoteRangeBps([0.004, null]) === null
  && quoteRangeBps([null, null]) === null
  && quoteRangeBps([0, 0.004]) === null);

const laneRows = parseQuoteLanes([
  { priceRoute: { destAmount: '4000000000000000', gasCostUSD: '0.01' } },
  null, // lane did not answer
  { quote: { buyAmount: '3960000000000000' } },
  { priceRoute: { destAmount: 'not-a-number' } },
  { data: { outAmount: '0' } },
]);
check('quote lane that did not answer -> NO_DATA, never zero',
  laneRows[1].value === 'NO_DATA'
  && laneRows[1].detail.includes('UNKNOWN, never zero'));
check('quote lane unreadable/zero output -> NO_DATA',
  laneRows[3].value === 'NO_DATA' && laneRows[4].value === 'NO_DATA');
check('quote lanes measured values + range row, no recommendation',
  laneRows[0].value === '0.004000 WETH'
  && laneRows[2].value === '0.003960 WETH'
  && laneRows.length === 6
  && laneRows[5].value === '100.0 bps'
  && laneRows[5].detail.includes('no lane is recommended'));

check('humanFromRaw parse failure -> UNKNOWN, never 0',
  humanFromRaw('not-a-number', 18) === 'UNKNOWN'
  && humanFromRaw('', 18) === 'UNKNOWN'
  && humanFromRaw('  ', 6) === 'UNKNOWN'
  && humanFromRaw('-5', 6) === 'UNKNOWN'
  && humanFromRaw('1.5', 6) === 'UNKNOWN'
  && humanFromRaw('100', 2.5) === 'UNKNOWN');
check('humanFromRaw measured values unchanged (measured 0 is 0)',
  humanFromRaw('0', 18) === '0'
  && humanFromRaw('10000000', 6) === '10'
  && humanFromRaw('1500000', 6) === '1.5'
  && humanFromRaw('123456789', 6) === '123.456789');

// Slice B (2026-12-13): probe-gated gas chains + quote ladder.
check('quote size ladder is Daniel recorded 10/25/100',
  JSON.stringify(DEXDEPTH_QUOTE_SIZES_USD) === '[10,25,100]');
check('gas endpoints 6 incl Arbitrum/Optimism/Polygon, no polygon-rpc.com',
  DEXDEPTH_GAS_ENDPOINTS.length === 6
  && DEXDEPTH_GAS_ENDPOINTS.some((e) => e.label === 'Arbitrum')
  && DEXDEPTH_GAS_ENDPOINTS.some((e) => e.label === 'Optimism')
  && DEXDEPTH_GAS_ENDPOINTS.some((e) => e.url.includes('polygon-bor-rpc.publicnode.com'))
  && !DEXDEPTH_GAS_ENDPOINTS.some((e) => e.url === 'https://polygon-rpc.com'));
check('formatGwei measured positive never 0.000 gwei',
  formatGwei(20000000n) === '0.020 gwei'
  && formatGwei(1001290n) === '0.001001 gwei'
  && formatGwei(1n) === '0.000000001 gwei'
  && formatGwei(0n) === 'UNREACHABLE');
check('gas rows: measured / unreachable honest',
  parseGasRows([
    { label: 'Arbitrum', gasHex: '0x1312d00', blockHex: '0x10' },
    { label: 'Polygon', gasHex: null, blockHex: null },
  ])[0].value === '0.020 gwei'
  && parseGasRows([{ label: 'X', gasHex: null, blockHex: null }])[0].value === 'UNREACHABLE');
const ladderRows = parseQuoteLanes([
  { priceRoute: { destAmount: '16814000000000000' } }, null,
  { quote: { buyAmount: '16810000000000000' } }, null, null,
], 25);
check('quote ladder size labelled, failed lanes NO_DATA, range per size',
  ladderRows[0].label === 'Paraswap \u00b7 25 USDC'
  && ladderRows[1].value === 'NO_DATA'
  && ladderRows.at(-1).label.includes('25 USDC'));

report();
