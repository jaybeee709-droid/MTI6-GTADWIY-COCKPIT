// API track (2026-12-13): deBridge DLN quote-only (tx discarded),
// LI.FI recorded not-wired after measured 429s, and API registry
// reconciliation for wired-but-unregistered providers. Mocked
// network only — no live call, no signing, no execution.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, installLocalStorageShim } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('Bridge quote + registry reconciliation');

const bridge = await loadBundled('src/live-data-bridge.ts', 'live-data-bridge');
const { parseDebridgeEstimation, fetchDebridgeBridgeQuote, DEBRIDGE_QUOTE_URL } = bridge;

const payload = {
  estimation: {
    srcChainTokenIn: {
      chainId: 1, address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
      symbol: 'USDC', decimals: 6, amount: '50000000',
      approximateOperatingExpense: '191184', approximateUsdValue: 50,
    },
    dstChainTokenOut: {
      chainId: 8453, address: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913',
      symbol: 'USDC', decimals: 6, amount: '49768824', approximateUsdValue: 49.768824,
    },
    costsDetails: [],
    recommendedSlippage: 0.5,
  },
  tx: { to: '0xdead', data: '0xbeef', value: '123' },
  order: { giveOfferWithMetadata: 'must-never-surface' },
};

const q = parseDebridgeEstimation(payload);
check('deBridge estimation parses $50 -> output, operating expense separate',
  q !== null && q.amountUsd === 50 && q.outputUsd === 49.768824
  && q.operatingExpenseUsd === 0.191184 && q.provider === 'deBridge DLN');
check('no invented fee/fill-time; quote-only + tx-discarded flags set',
  q.feeUsd === null && q.fillTimeSec === null && q.quoteOnly === true && q.txDiscarded === true);
check('tx/order payload never surfaces in the observation',
  !JSON.stringify(q).includes('0xdead') && !JSON.stringify(q).includes('must-never-surface'));
check('identity mismatch -> null (NO_DATA upstream), never repaired',
  parseDebridgeEstimation({ estimation: { ...payload.estimation,
    dstChainTokenOut: { ...payload.estimation.dstChainTokenOut, chainId: 137 } } }) === null
  && parseDebridgeEstimation(null) === null && parseDebridgeEstimation({}) === null);
check('quote URL is estimation-only: no authority/recipient/affiliate/token/sender',
  DEBRIDGE_QUOTE_URL.includes('dln.debridge.finance/v1.0/dln/order/create-tx')
  && DEBRIDGE_QUOTE_URL.includes('dstChainTokenOutAmount=auto')
  && !/Authority|Recipient|affiliate|referral|accesstoken|senderAddress|enableEstimate/i.test(DEBRIDGE_QUOTE_URL));

// Governed fetch with mocked network.
const seen = [];
globalThis.fetch = async (url) => {
  seen.push(String(url));
  return { ok: true, status: 200, json: async () => payload };
};
let obs = await fetchDebridgeBridgeQuote();
check('fetchDebridgeBridgeQuote LIVE deBridge source, one keyless call',
  obs.status === 'LIVE' && obs.source === 'deBridge DLN'
  && obs.value.outputUsd === 49.768824 && seen.length === 1
  && /discarded unread/.test(obs.note));

// --- registry reconciliation ---
const reg = await loadBundled('packages/knowledge-data/src/api-registry-core.ts', 'api-registry-core');
const types = await loadBundled('packages/knowledge-data/src/api-registry-types.ts', 'api-registry-types');
const all = reg.API_REGISTRY;
const byId = (id) => all.find((e) => e.id === id);
check('registry 91 entries / 82 wired after BTC Map catalogue entry',
  all.length === 91 && all.filter((e) => e.wired).length === 82,
  `${all.length}/${all.filter((e) => e.wired).length}`);
check('no duplicate registry ids', new Set(all.map((e) => e.id)).size === all.length);
const reconciled = [
  'openocean-quotes', 'across-bridge-fee', 'debridge-dln-quote',
  'hyperliquid-perp-funding', 'snapshot-governance', 'blockscout-balances',
  'public-evm-rpc', 'curve-pools-gauges', 'lido-steth-apr', 'raydium-pools',
  'dydx-indexer-markets', 'polymarket-gamma', 'goplus-token-security',
  'nexus-mutual-capacity', 'defillama-coins-prices', 'binance-vision-ticker',
];
check('all reconciled providers registered wired, keyless, usage UNKNOWN',
  reconciled.every((id) => { const e = byId(id); return e && e.wired
    && e.keyName === null && e.usage === 'UNKNOWN' && e.wiredNote.length > 20; }));
check('LI.FI recorded NOT wired with measured 429 reason, no key claimed',
  byId('lifi-quote')?.wired === false
  && /429 code 1005/.test(byId('lifi-quote').wiredNote)
  && byId('lifi-quote').keyName === null);
check('deBridge entry states tx discarded + estimation only',
  /discarded unread/.test(byId('debridge-dln-quote').keyNote)
  && /Estimation mode only/.test(byId('debridge-dln-quote').keyNote));
check('swap chain verbatim incl. OpenOcean 5th',
  JSON.stringify(types.SWAP_QUOTE_CHAIN)
    === JSON.stringify(['Paraswap', 'KyberSwap Aggregator', 'CoW Swap', 'Velora', 'OpenOcean']));
check('price chain verbatim incl. DefiLlama Coins 2nd',
  types.PRICE_CHAIN[0] === 'CoinGecko' && types.PRICE_CHAIN[1] === 'DefiLlama Coins'
  && types.PRICE_CHAIN.length === 16);

// Source guards: bridge module never reads tx/order, never signs.
const src = readFileSync('src/live-data-bridge.ts', 'utf8');
check('bridge source never accesses .tx/.order or signing APIs',
  !/\.tx\b|\.order\b|signTransaction|sendTransaction|eth_send|privateKey/i.test(src));
check('LI.FI host is not called anywhere in live-data layer',
  !readFileSync('src/live-data-dex.ts', 'utf8').includes('li.quest')
  && !src.includes('li.quest'));

report();
