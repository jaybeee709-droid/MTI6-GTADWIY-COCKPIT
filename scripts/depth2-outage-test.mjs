// Depth-2 + outage-proofing (2026-12-12): mempool mining,
// Lido stETH APR, Curve gauges parsers + governed fetch with
// mocked network; OpenOcean 5th quote lane; DefiLlama Coins
// price leg directly after CoinGecko. NO_DATA honest.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, installLocalStorageShim } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('Depth2 + outage-proofing');

const depth2 = await loadBundled('src/live-data-depth2.ts', 'live-data-depth2');
const { parseMempoolMining, parseLidoApr, parseCurveGauges, fetchDepth2, DEPTH2_KINDS } = depth2;

// --- parsers (mocked payloads) ---
let rows = parseMempoolMining(
  { currentHashrate: 6.5e20, currentDifficulty: 1.1e14 },
  { difficultyChange: 2.5, remainingBlocks: 1000, progressPercent: 50.4 },
);
check('mining hashrate EH/s + difficulty + adjustment', rows.length === 3
  && rows[0].value === '650.0 EH/s' && rows[2].value === '+2.50%'
  && /not miner revenue/.test(rows[0].detail));
check('mining empty payload -> no rows (NO_DATA upstream)',
  parseMempoolMining(null, null).length === 0
  && parseMempoolMining({}, {}).length === 0);

rows = parseLidoApr({ data: { smaApr: 2.87, aprs: [{ apr: 2.9 }, { apr: 3.01 }] } });
check('lido SMA + latest daily labelled source-reported',
  rows.length === 2 && rows[0].value === '2.87%' && rows[1].value === '3.01%'
  && /not a native validator rate/.test(rows[0].detail));
check('lido unusable -> no rows', parseLidoApr({}).length === 0 && parseLidoApr(null).length === 0);

rows = parseCurveGauges({ data: {
  '0xaaa': { name: '3pool', gauge_data: { relative_weight: 0.25 } },
  '0xbbb': { name: 'stETH', gauge_data: { relative_weight: 0.5 } },
  '0xccc': { name: 'broken' },
} });
check('curve gauges sorted weight %, broken dropped',
  rows.length === 2 && rows[0].label === 'stETH' && rows[0].value === '50.00% weight'
  && /not a bribe/.test(rows[0].detail));
check('curve gauges unusable shape -> no rows',
  parseCurveGauges({ data: 42 }).length === 0 && parseCurveGauges(null).length === 0);
check('3 depth2 kinds', DEPTH2_KINDS.length === 3);

// --- governed fetch with mocked network ---
const seen = [];
globalThis.fetch = async (url) => {
  seen.push(String(url));
  const body = String(url).includes('mempool.space/api/v1/mining')
    ? { currentHashrate: 6e20, currentDifficulty: 1e14 }
    : String(url).includes('difficulty-adjustment')
      ? { difficultyChange: -1.25, remainingBlocks: 500, progressPercent: 75 }
      : String(url).includes('lido.fi')
        ? { data: { smaApr: 2.5, aprs: [{ apr: 2.6 }] } }
        : String(url).includes('curve.finance')
          ? { data: { '0x1': { name: '3pool', gauge_data: { relative_weight: 0.1 } } } }
          : null;
  return { ok: body !== null, status: body !== null ? 200 : 404, json: async () => body };
};
let obs = await fetchDepth2('mining');
check('fetchDepth2 mining LIVE mempool source', obs.status === 'LIVE'
  && obs.source.includes('mempool.space') && obs.value.length === 3);
obs = await fetchDepth2('lido-apr');
check('fetchDepth2 lido LIVE', obs.status === 'LIVE' && obs.value[0].value === '2.50%');
obs = await fetchDepth2('curve-gauges');
check('fetchDepth2 gauges LIVE', obs.status === 'LIVE' && obs.value[0].value === '10.00% weight');

// --- mounts replace NOT_CONNECTED legs, honest sub-legs remain ---
const { WORKSPACE_LIVE_MOUNTS, workspaceLiveHonestyViolations } =
  await loadBundled('src/workspace-live-panels.ts', 'workspace-live-panels-d2');
const has = (ws, kind) => WORKSPACE_LIVE_MOUNTS[ws].panels
  .some((p) => p.kind === 'depth2' && p.depth2 === kind);
const leg = (ws, id) => WORKSPACE_LIVE_MOUNTS[ws].notConnectedLegs.some((l) => l.id === id);
check('mining mounts depth2 mining, miner-revenue leg remains',
  has('mining', 'mining') && leg('mining', 'miner-revenue') && !leg('mining', 'hashrate-difficulty'));
check('staking + liquid-staking mount lido-apr, honest legs remain',
  has('staking', 'lido-apr') && has('liquid-staking', 'lido-apr')
  && leg('staking', 'native-staking-rates') && leg('liquid-staking', 'lst-peg'));
check('gauges mounts curve-gauges, bribe leg remains',
  has('gauges', 'curve-gauges') && leg('gauges', 'gauge-bribes') && !leg('gauges', 'gauge-votes'));
check('honesty guard clean', workspaceLiveHonestyViolations().length === 0,
  workspaceLiveHonestyViolations().join(','));

// --- OpenOcean 5th lane: only lane answering still quotes ---
const dex = await loadBundled('src/live-data-dex.ts', 'live-data-dex-d2');
const quoteUrls = [];
globalThis.fetch = async (url) => {
  quoteUrls.push(String(url));
  if (String(url).includes('openocean')) {
    return { ok: true, status: 200, json: async () => ({ code: 200, data: { outAmount: '3000000000000000' } }) };
  }
  return { ok: false, status: 503, json: async () => ({}) };
};
obs = await dex.fetchSwapQuote(
  { address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', symbol: 'USDC', decimals: 6 },
  { address: '0x4200000000000000000000000000000000000006', symbol: 'WETH', decimals: 18 },
  '10000000', undefined, 'base',
);
const oo = quoteUrls.find((u) => u.includes('openocean')) ?? '';
check('OpenOcean 5th lane quotes when others down', obs.status === 'LIVE'
  && obs.source === 'OpenOcean' && obs.value.toAmountRaw === '3000000000000000'
  && obs.chain.length === 5 && obs.chain[4] === 'OpenOcean');
check('OpenOcean v4 /quote raw amountDecimals, no swap/account/referrer',
  oo.includes('/v4/base/quote?') && oo.includes('amountDecimals=10000000')
  && !oo.includes('/swap') && !/account|referrer/i.test(oo));

// --- DefiLlama Coins directly after CoinGecko ---
const prices = await loadBundled('src/live-data-prices.ts', 'live-data-prices-d2');
check('price chain CoinGecko -> DefiLlama Coins',
  prices.PRICE_CHAIN[0] === 'CoinGecko' && prices.PRICE_CHAIN[1] === 'DefiLlama Coins'
  && Object.keys(prices.PRICE_SOURCES)[1] === 'DefiLlama Coins');
globalThis.fetch = async (url) => ({
  ok: true, status: 200,
  json: async () => String(url).includes('coins.llama.fi')
    ? { coins: { 'coingecko:bitcoin': { price: 97000.5, symbol: 'BTC' } } } : {},
});
const dl = await prices.PRICE_SOURCES['DefiLlama Coins']('BTC');
check('DefiLlama Coins price, no invented 24h change',
  dl.price === 97000.5 && dl.change24h === null);

// --- source guards ---
const dexSrc = readFileSync('src/live-data-dex.ts', 'utf8');
const depthSrc = readFileSync('src/live-data-dexdepth.ts', 'utf8');
const depthPkgSrc = readFileSync('packages/knowledge-data/src/live-data-dexdepth.ts', 'utf8');
check('no OpenOcean /swap call anywhere in quote lanes',
  !/openocean[^\n]*\/swap/.test(dexSrc) && !/openocean[^\n]*\/swap/.test(depthSrc));
/* Labels moved to the shared package in the 2026-12-13 Slice A split
 * (DEXDEPTH_QUOTE_LANES single home); pin all five in order there. */
check('dexdepth five lanes labelled', depthSrc.includes('Velora + OpenOcean quote lanes')
  && depthPkgSrc.includes("'Paraswap', 'KyberSwap', 'CoW Swap', 'Velora', 'OpenOcean'"));

report();
