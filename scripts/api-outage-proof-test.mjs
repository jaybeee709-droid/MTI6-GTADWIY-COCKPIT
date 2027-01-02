// Track 5 API/registry outage-proofing (2026-12-13): bridge-quote
// availability chain Across -> deBridge DLN (quote-only, tx
// discarded, unreported figures stay null), Bitcoin-tip chain
// Blockstream Esplora -> mempool.space, and registry reconciliation
// (Hop recorded NOT wired after a measured HTTP 530; LI.FI stays
// unwired). Mocked network only — no live call, no signing, no
// execution, no key anywhere.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, installLocalStorageShim, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('API outage-proofing (bridge + BTC tip chains)');

const bridge = await loadBundled('src/live-data-bridge.ts', 'live-data-bridge-outage');
const {
  BRIDGE_QUOTE_CHAIN, ACROSS_QUOTE_URL, DEBRIDGE_QUOTE_URL,
  parseAcrossBridgeFee, parseDebridgeEstimation, fetchBridgeQuote,
} = bridge;

check('bridge chain is Across -> deBridge DLN, in order',
  JSON.stringify(BRIDGE_QUOTE_CHAIN) === JSON.stringify(['Across', 'deBridge DLN']));
check('Across URL names no depositor/recipient (nothing prepared)',
  ACROSS_QUOTE_URL.includes('app.across.to/api/suggested-fees')
  && !/depositor|recipient/i.test(ACROSS_QUOTE_URL));
check('deBridge URL stays estimation-only (no authority/recipient/token)',
  !/Authority|Recipient|affiliate|referral|accesstoken|senderAddress/i.test(DEBRIDGE_QUOTE_URL));

// Across parser: explicit total fee only, parts never summed.
const acrossPayload = {
  totalRelayFee: { pct: '151060000000000', total: '7553' },
  relayFeeTotal: '7553', lpFee: { total: '0' },
  outputAmount: '49992447', estimatedFillTimeSec: 1, isAmountTooLow: false,
};
const aq = parseAcrossBridgeFee(acrossPayload);
check('Across parses explicit fee/output/fill, opex null',
  aq !== null && aq.provider === 'Across' && aq.feeUsd === 0.007553
  && aq.outputUsd === 49.992447 && aq.fillTimeSec === 1
  && aq.operatingExpenseUsd === null && aq.quoteOnly === true);
check('Across isAmountTooLow / empty / negative -> null (NO_DATA, never repaired)',
  parseAcrossBridgeFee({ ...acrossPayload, isAmountTooLow: true }) === null
  && parseAcrossBridgeFee({}) === null && parseAcrossBridgeFee(null) === null
  && parseAcrossBridgeFee({ totalRelayFee: { total: '-5' }, outputAmount: '0' }) === null);

// deBridge parser regression: estimation only, tx/order discarded.
const debridgePayload = {
  estimation: {
    srcChainTokenIn: {
      chainId: 1, address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
      symbol: 'USDC', decimals: 6, amount: '50000000',
      approximateOperatingExpense: '192595',
    },
    dstChainTokenOut: {
      chainId: 8453, address: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913',
      symbol: 'USDC', decimals: 6, amount: '49767413',
    },
  },
  tx: { to: '0xdead', data: '0xbeef' },
  order: { giveOfferWithMetadata: 'must-never-surface' },
};
const dq = parseDebridgeEstimation(debridgePayload);
check('deBridge parses output/opex, fee+fill stay null, tx never surfaces',
  dq !== null && dq.outputUsd === 49.767413 && dq.operatingExpenseUsd === 0.192595
  && dq.feeUsd === null && dq.fillTimeSec === null
  && !JSON.stringify(dq).includes('0xdead')
  && !JSON.stringify(dq).includes('must-never-surface'));

// Governed chain, mocked network. Order matters: the governor
// caches a success for 120s, so NO_DATA runs first, then fallback,
// then the cached repeat proves no provider storm.
const seen = [];
let mode = 'both-down';
globalThis.fetch = async (url) => {
  seen.push(String(url));
  if (mode === 'both-down') return { ok: false, status: 503, json: async () => ({}) };
  if (String(url).includes('app.across.to')) return { ok: false, status: 500, json: async () => ({}) };
  return { ok: true, status: 200, json: async () => debridgePayload };
};

const realNow = Date.now;
let nowOffset = 0;
Date.now = () => realNow() + nowOffset;
let obs = await fetchBridgeQuote();
check('both lanes down -> NO_DATA with the full chain named, nothing invented',
  obs.status === 'NO_DATA' && obs.value === null && obs.source === null
  && JSON.stringify(obs.chain) === JSON.stringify(BRIDGE_QUOTE_CHAIN));

/* Negative cache (2026-12-29): NO_DATA held 15s, no re-storm. */
const callsAfterDown = seen.length;
obs = await fetchBridgeQuote();
check('repeat inside negative TTL -> NO_DATA held, zero new provider calls',
  obs.status === 'NO_DATA' && /negative-cached/.test(obs.note)
  && seen.length === callsAfterDown);
nowOffset += 16_000; // past the 15s NO_DATA negative TTL
mode = 'across-down';
obs = await fetchBridgeQuote();
check('Across down -> deBridge fallback serves, labelled, fee/fill null',
  obs.status === 'LIVE' && obs.source === 'deBridge DLN'
  && obs.value.provider === 'deBridge DLN' && obs.value.feeUsd === null
  && obs.value.fillTimeSec === null && /fallback/.test(obs.note)
  && /discarded unread/.test(obs.note));

const callsBefore = seen.length;
obs = await fetchBridgeQuote();
check('repeat inside TTL -> CACHED, zero new provider calls (governor)',
  obs.status === 'CACHED' && obs.source === 'deBridge DLN' && seen.length === callsBefore);
Date.now = realNow;

// --- registry reconciliation ---
const reg = await loadBundled('packages/knowledge-data/src/api-registry-core.ts', 'api-registry-core-outage');
const types = await loadBundled('packages/knowledge-data/src/api-registry-types.ts', 'api-registry-types-outage');
const all = reg.API_REGISTRY;
const byId = (id) => all.find((e) => e.id === id);
check('registry 91 entries / 82 wired (BTC Map catalogued not wired 2026-12-14)',
  all.length === 91 && all.filter((e) => e.wired).length === 82,
  `${all.length}/${all.filter((e) => e.wired).length}`);
check('no duplicate registry ids; usage UNKNOWN on every entry',
  new Set(all.map((e) => e.id)).size === all.length
  && all.every((e) => e.usage === 'UNKNOWN'));
check('registry bridge chain verbatim = wired chain',
  JSON.stringify(types.BRIDGE_QUOTE_CHAIN) === JSON.stringify(BRIDGE_QUOTE_CHAIN)
  && JSON.stringify(byId('across-bridge-fee').fallbackOrder) === JSON.stringify(BRIDGE_QUOTE_CHAIN)
  && JSON.stringify(byId('debridge-dln-quote').fallbackOrder) === JSON.stringify(BRIDGE_QUOTE_CHAIN)
  && byId('across-bridge-fee').fallbackWired === true
  && byId('debridge-dln-quote').fallbackWired === true);
check('registry BTC tip chain verbatim, both ends fallbackWired',
  JSON.stringify(types.BTC_TIP_CHAIN) === JSON.stringify(['Blockstream Esplora', 'mempool.space'])
  && JSON.stringify(byId('blockstream-esplora').fallbackOrder) === JSON.stringify(types.BTC_TIP_CHAIN)
  && JSON.stringify(byId('mempool-space').fallbackOrder) === JSON.stringify(types.BTC_TIP_CHAIN)
  && byId('blockstream-esplora').fallbackWired === true
  && byId('mempool-space').fallbackWired === true);
check('Hop recorded NOT wired with measured HTTP 530, no key claimed',
  byId('hop-quote')?.wired === false && /530/.test(byId('hop-quote').wiredNote)
  && byId('hop-quote').keyName === null && byId('hop-quote').costClass === 'UNKNOWN');
check('LI.FI still NOT wired (429 code 1005), keyless legs carry no key name',
  byId('lifi-quote')?.wired === false && /429 code 1005/.test(byId('lifi-quote').wiredNote)
  && ['across-bridge-fee', 'debridge-dln-quote', 'blockstream-esplora', 'mempool-space']
    .every((id) => byId(id).keyName === null && byId(id).costClass === 'FREE_KEYLESS'));

// Source guards: no tx/order access, no dead/unwired host called,
// BTC tip fallback actually wired in the prices module.
const bridgeSrc = readFileSync('src/live-data-bridge.ts', 'utf8');
check('bridge source never accesses .tx/.order or signing APIs',
  !/\.tx\b|\.order\b|signTransaction|sendTransaction|eth_send|privateKey/i.test(bridgeSrc));
check('LI.FI + Hop hosts are not called in the live-data layer',
  !bridgeSrc.includes('li.quest') && !/fetchJson\([^)]*hop\.exchange/.test(bridgeSrc)
  && !readFileSync('src/live-data-dex.ts', 'utf8').includes('li.quest'));
const pricesSrc = readFileSync('src/live-data-prices.ts', 'utf8');
check('BTC tip fallback wired: Blockstream then mempool.space, same semantics',
  pricesSrc.includes("BTC_TIP_CHAIN = ['Blockstream Esplora', 'mempool.space']")
  && pricesSrc.includes('https://blockstream.info/api/blocks/tip/height')
  && pricesSrc.includes('https://mempool.space/api/blocks/tip/height'));
check('barrel exports the chain fetcher + parsers',
  /fetchBridgeQuote/.test(readFileSync('src/live-data.ts', 'utf8'))
  && /parseAcrossBridgeFee/.test(readFileSync('src/live-data.ts', 'utf8')));

finish(report());
