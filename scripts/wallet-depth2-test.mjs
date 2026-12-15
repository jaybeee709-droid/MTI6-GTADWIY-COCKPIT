/* Wallet depth-2 contract test (Lane I, 2026-12-14).
 * Pins the watch-only depth-2 seams: transaction history (Blockscout
 * explorer where probed-wired, nonce-only named where not, Solana
 * signatures in Solana shapes), DefiLlama price reads + valuation
 * (UNKNOWN never $0, coverage stated), multi-chain exact aggregation,
 * prepare-only send/swap drafts (owner signs, CAN_EXECUTE=false, no
 * quote = no swap draft, cost UNKNOWN unless measured inputs).
 * All network stubbed — no wallet, no keys.
 * Run: node scripts/wallet-depth2-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const D = await loadBundled('src/wallet-depth2.ts', 'wallet-depth2');
const { check, report } = makeChecks('Wallet Depth 2');

const panel = readFileSync('src/screens/WalletDepth2Panel.tsx', 'utf8');
const logic = readFileSync('src/wallet-depth2.ts', 'utf8');

const OWNER = '0x' + 'aB'.repeat(20);
const OTHER = '0x' + 'cD'.repeat(20);
const SOL_ADDR = '11111111111111111111111111111111';
const T = 1_000_000_000_000;
const ETH = D.EVM_CHAIN_SEAMS?.[0] ?? null;
// seams come via pipeline re-export check below; fall back to known order
const seams = ETH ? D.EVM_CHAIN_SEAMS : null;

/* wall intact */
check('CAN_EXECUTE false, self-check clean', D.CAN_EXECUTE === false && D.walletDepth2Violations().length === 0);
check('no provider request(), no persistence, no wagmi/viem, no signing methods called',
  !/\.request\s*\(/.test(logic) && !/localStorage\.setItem/.test(logic)
  && !/from ['"](wagmi|viem)/.test(logic + panel)
  && !/eth_sendTransaction|personal_sign|eth_sign/.test(logic));
check('probe record: wired only on 200, closed doors recorded',
  D.WALLET_DEPTH2_PROBES.filter((p) => p.verdict === 'WIRED').every((p) => p.http === 200)
  && D.WALLET_DEPTH2_PROBES.some((p) => p.verdict === 'NOT_WIRED' && p.http === 403));
check('explorer wired only Ethereum + Optimism',
  Object.entries(D.EXPLORER_HISTORY_BASE).filter(([, v]) => v).map(([k]) => k).sort().join(',')
  === 'Ethereum,Optimism');

/* stub fetch: URL + method keyed */
function stubFetch(handler) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    return handler(url, init);
  };
  return { fn, calls };
}
const jsonRes = (body, status = 200) => ({
  ok: status >= 200 && status < 300, status, json: async () => body,
});
const rpcRes = (result) => jsonRes({ jsonrpc: '2.0', id: 1, result });

const SEAMS = seams ?? [
  { kind: 'EVM', network: 'Ethereum', chainId: 1, nativeSymbol: 'ETH', nativeDecimals: 18, rpcEndpoints: ['https://rpc.example'] },
  { kind: 'EVM', network: 'Base', chainId: 8453, nativeSymbol: 'ETH', nativeDecimals: 18, rpcEndpoints: ['https://rpc.example'] },
];
const ETH_SEAM = SEAMS.find((s) => s.network === 'Ethereum');
const BASE_SEAM = SEAMS.find((s) => s.network === 'Base');

/* history: NOT_CONNECTED zero network */
{
  const { fn, calls } = stubFetch(() => { throw new Error('must not be called'); });
  const h = await D.readEvmTxHistory(ETH_SEAM, null, fn, T);
  const s = await D.readSolanaSignatures(null, fn, T);
  check('history no-address NOT_CONNECTED, zero network',
    h.state === 'NOT_CONNECTED' && h.entries.length === 0 && h.nonce === null
    && s.state === 'NOT_CONNECTED' && calls.length === 0);
  const bad = await D.readEvmTxHistory(ETH_SEAM, '0x' + 'a'.repeat(64), fn, T);
  check('history secret-shaped address refused locally', bad.state === 'NO_DATA' && calls.length === 0);
}

/* history: explorer wired (Ethereum) */
{
  const items = [
    { hash: '0x' + '1'.repeat(64), timestamp: '2026-12-14T00:00:00Z', value: '1500000000000000000',
      method: null, status: 'ok', from: { hash: OWNER }, to: { hash: OTHER } },
    { hash: '0x' + '2'.repeat(64), timestamp: null, value: 'not-a-number',
      method: 'transfer', status: 'error', from: { hash: OTHER }, to: { hash: OWNER } },
    { hash: '', value: '1' },
  ];
  const { fn, calls } = stubFetch((url, init) => {
    if (url.includes('blockscout')) return jsonRes({ items });
    const body = JSON.parse(init.body);
    if (body.method === 'eth_getTransactionCount') return rpcRes('0x2a');
    throw new Error('unexpected ' + url);
  });
  const h = await D.readEvmTxHistory(ETH_SEAM, OWNER, fn, T);
  check('explorer history measured, direction + amount + status parsed',
    h.state === 'MEASURED' && h.entries.length === 2 && h.nonce === 42
    && h.entries[0].direction === 'OUT' && h.entries[0].amount === '1.5'
    && h.entries[0].status === 'OK' && h.entries[0].counterparty === OTHER
    && h.entries[1].direction === 'IN' && h.entries[1].amount === null
    && h.entries[1].status === 'ERROR' && h.entries[1].method === 'transfer');
  check('explorer read is GET to probed host only',
    calls.some((c) => c.url.startsWith('https://eth.blockscout.com/api/v2/addresses/')));
}

/* history: nonce-only where no explorer wired (Base) */
{
  const { fn, calls } = stubFetch((url, init) => {
    const body = JSON.parse(init.body);
    if (body.method === 'eth_getTransactionCount') return rpcRes('0x7');
    throw new Error('unexpected ' + url);
  });
  const h = await D.readEvmTxHistory(BASE_SEAM, OWNER, fn, T);
  check('Base history nonce-only, named, no list claimed',
    h.state === 'MEASURED' && h.nonce === 7 && h.entries.length === 0
    && /Nonce-only/.test(h.note) && calls.every((c) => !c.url.includes('blockscout')));
}

/* history: explorer failure is NO_DATA, never empty-history claim */
{
  const { fn } = stubFetch((url, init) => {
    if (url.includes('blockscout')) return jsonRes({}, 500);
    return rpcRes('0x3');
  });
  const h = await D.readEvmTxHistory(ETH_SEAM, OWNER, fn, T);
  check('explorer failure NO_DATA with nonce preserved',
    h.state === 'NO_DATA' && h.entries.length === 0 && h.nonce === 3 && /UNKNOWN/.test(h.note));
}

/* Solana signatures */
{
  const { fn } = stubFetch((url, init) => {
    const body = JSON.parse(init.body);
    if (body.method === 'getSignaturesForAddress') {
      return rpcRes([
        { signature: 'sig1', slot: 123, blockTime: 1797286126, err: null },
        { signature: 'sig2', slot: 122, blockTime: null, err: { InstructionError: [] } },
        { slot: 1 },
      ]);
    }
    throw new Error('unexpected');
  });
  const s = await D.readSolanaSignatures(SOL_ADDR, fn, T);
  check('solana signatures measured in Solana shapes',
    s.state === 'MEASURED' && s.entries.length === 2
    && s.entries[0].status === 'OK' && s.entries[0].slot === 123
    && s.entries[1].status === 'ERROR' && s.entries[1].blockTime === null);
}

/* prices + valuation */
const priceStub = () => stubFetch((url) => {
  if (url.startsWith('https://coins.llama.fi/prices/current/')) {
    return jsonRes({ coins: {
      'coingecko:ethereum': { price: 2000, symbol: 'ETH', timestamp: T / 1000 - 30, confidence: 0.99 },
    } });
  }
  throw new Error('unexpected ' + url);
});
{
  const { fn } = priceStub();
  const prices = await D.readPrices(['coingecko:ethereum', 'coingecko:solana', 'bogus'], fn, T);
  check('price measured with source-timestamp freshness; missing id NO_DATA null',
    prices.length === 2 && prices[0].state === 'MEASURED' && prices[0].priceUsd === 2000
    && prices[0].freshness === 'FRESH'
    && prices[1].state === 'NO_DATA' && prices[1].priceUsd === null);
  const stale = await D.readPrices(['coingecko:ethereum'],
    stubFetch(() => jsonRes({ coins: { 'coingecko:ethereum':
      { price: 1, symbol: 'ETH', timestamp: T / 1000 - 7200, confidence: 0.5 } } })).fn, T);
  check('old source timestamp reads STALE, not fresh', stale[0].freshness === 'STALE');
  const down = await D.readPrices(['coingecko:ethereum'],
    stubFetch(() => jsonRes({}, 503)).fn, T);
  check('price source down = NO_DATA null, never $0',
    down[0].state === 'NO_DATA' && down[0].priceUsd === null);
}
{
  const ethRead = { state: 'MEASURED', network: 'Base', symbol: 'ETH', amount: '1.5',
    rawUnits: '1500000000000000000', height: 1, fetchedAt: T, freshness: 'FRESH',
    source: 'rpc', note: '' };
  const unknownRead = { ...ethRead, network: 'Arbitrum', state: 'NO_DATA', amount: null, rawUnits: null };
  const zeroRead = { ...ethRead, network: 'Optimism', amount: '0', rawUnits: '0' };
  const price = { id: 'coingecko:ethereum', state: 'MEASURED', symbol: 'ETH', priceUsd: 2000,
    sourceTimestamp: T, confidence: 0.99, fetchedAt: T, freshness: 'FRESH',
    source: 'coins.llama.fi', note: '' };
  const v = D.valueBalance(ethRead, price);
  check('valuation measured balance x measured price', v.state === 'MEASURED' && v.usd === 3000);
  check('valuation without price is UNKNOWN null',
    D.valueBalance(ethRead, null).usd === null && D.valueBalance(ethRead, null).state === 'UNKNOWN');
  check('measured zero at measured price is measured $0 (distinct from UNKNOWN)',
    D.valueBalance(zeroRead, price).usd === 0 && D.valueBalance(zeroRead, price).state === 'MEASURED');
  const port = D.valuePortfolio([ethRead, unknownRead, zeroRead],
    new Map([['ETH', price]]));
  check('portfolio sums valued only, coverage counts UNKNOWN',
    port.measuredUsd === 3000 && port.valuedReads === 2 && port.unknownReads === 1
    && /2\/3/.test(port.coverage));
  const empty = D.valuePortfolio([unknownRead], new Map());
  check('nothing valued = total UNKNOWN null, never $0.00', empty.measuredUsd === null);
}

/* multi-chain aggregation exactness */
{
  const reads = [
    { state: 'MEASURED', network: 'Ethereum', symbol: 'ETH', amount: '1.5',
      rawUnits: '1500000000000000000', height: 1, fetchedAt: T, freshness: 'FRESH', source: 'rpc', note: '' },
    { state: 'MEASURED', network: 'Base', symbol: 'ETH', amount: '0.25',
      rawUnits: '250000000000000000', height: 1, fetchedAt: T, freshness: 'FRESH', source: 'rpc', note: '' },
    { state: 'NO_DATA', network: 'Arbitrum', symbol: 'ETH', amount: null,
      rawUnits: null, height: null, fetchedAt: null, freshness: 'UNKNOWN', source: 'rpc', note: '' },
    { state: 'MEASURED', network: 'Solana', symbol: 'SOL', amount: '2',
      rawUnits: '2000000000', height: 1, fetchedAt: T, freshness: 'FRESH', source: 'rpc', note: '' },
  ];
  const agg = D.aggregateAcrossChains(reads);
  const eth = agg.find((a) => a.symbol === 'ETH');
  const sol = agg.find((a) => a.symbol === 'SOL');
  check('aggregation exact raw-unit sum, unknown chain named not zeroed',
    eth.total === '1.75' && eth.measuredNetworks.join(',') === 'Ethereum,Base'
    && eth.unknownNetworks[0].includes('Arbitrum') && sol.total === '2');
  const none = D.aggregateAcrossChains([reads[2]]);
  check('no measured read = total UNKNOWN null', none[0].total === null);
}

/* drafts */
{
  const ok = D.prepareSendDraft({ network: 'Base', fromAddress: OWNER, toAddress: OTHER, amount: '0.5', now: T });
  check('send draft PREPARED, owner signs, cannot execute, cost UNKNOWN',
    ok.ok && ok.draft.state === 'PREPARED' && ok.draft.ownerSigns === true
    && ok.draft.canExecute === false && ok.draft.estimatedCostUsd === null
    && /UNKNOWN/.test(ok.draft.costNote) && ok.draft.expiresAt === T + D.DRAFT_TTL_MS);
  const price = { id: 'coingecko:ethereum', state: 'MEASURED', symbol: 'ETH', priceUsd: 2000,
    sourceTimestamp: T, confidence: 1, fetchedAt: T, freshness: 'FRESH', source: 'coins.llama.fi', note: '' };
  const est = D.prepareSendDraft({ network: 'Base', fromAddress: OWNER, toAddress: OTHER,
    amount: '0.5', gasPriceWei: '1000000000', price, now: T });
  check('send draft cost ESTIMATE only from measured gas + price',
    est.ok && Math.abs(est.draft.estimatedCostUsd - 0.042) < 1e-9
    && /ESTIMATE/.test(est.draft.costNote));
  check('send draft refuses secret-shaped / bad amount / unknown network',
    !D.prepareSendDraft({ network: 'Base', fromAddress: '0x' + 'a'.repeat(64), toAddress: OTHER, amount: '1' }).ok
    && !D.prepareSendDraft({ network: 'Base', fromAddress: OWNER, toAddress: OTHER, amount: '0' }).ok
    && !D.prepareSendDraft({ network: 'Nowhere', fromAddress: OWNER, toAddress: OTHER, amount: '1' }).ok);
  check('draft expiry honored', D.draftExpired(ok.draft, T + D.DRAFT_TTL_MS + 1)
    && !D.draftExpired(ok.draft, T));
}
{
  const noQuote = D.prepareSwapDraft({ network: 'Base', tokenIn: 'ETH', tokenOut: 'USDC',
    amountIn: '1', quote: null, slippageBps: 50, now: T });
  check('swap draft without recorded quote refused', !noQuote.ok && /never invent/.test(noQuote.reason));
  const ok = D.prepareSwapDraft({ network: 'Base', tokenIn: 'ETH', tokenOut: 'USDC',
    amountIn: '1', slippageBps: 50, now: T,
    quote: { source: 'owner-recorded quote (test)', quotedAt: T, amountOut: '2000.00', priceImpactBps: null } });
  check('swap draft min-out exact, impact UNKNOWN named, cannot execute',
    ok.ok && ok.draft.minAmountOut === '1990' && ok.draft.canExecute === false
    && /Price impact UNKNOWN/.test(ok.draft.costNote));
  check('swap draft refuses bad slippage / same token',
    !D.prepareSwapDraft({ network: 'Base', tokenIn: 'ETH', tokenOut: 'ETH', amountIn: '1',
      quote: { source: 'x', quotedAt: T, amountOut: '1', priceImpactBps: null }, slippageBps: 50 }).ok
    && !D.prepareSwapDraft({ network: 'Base', tokenIn: 'ETH', tokenOut: 'USDC', amountIn: '1',
      quote: { source: 'x', quotedAt: T, amountOut: '1', priceImpactBps: null }, slippageBps: 99999 }).ok);
}

/* audit-fix pins */
{
  const staleQuote = D.prepareSwapDraft({ network: 'Base', tokenIn: 'ETH', tokenOut: 'USDC',
    amountIn: '1', slippageBps: 50, now: T,
    quote: { source: 'x', quotedAt: T - D.DRAFT_TTL_MS - 1, amountOut: '2000', priceImpactBps: null } });
  check('stale recorded quote refused', !staleQuote.ok && /stale/.test(staleQuote.reason));
  const zeroPrice = await D.readPrices(['coingecko:ethereum'],
    stubFetch(() => jsonRes({ coins: { 'coingecko:ethereum':
      { price: 0, symbol: 'ETH', timestamp: T / 1000, confidence: 1 } } })).fn, T);
  check('zero source price is NO_DATA, not measured $0',
    zeroPrice[0].state === 'NO_DATA' && zeroPrice[0].priceUsd === null);
  const read = { state: 'MEASURED', network: 'Base', symbol: 'ETH', amount: '1',
    rawUnits: '1000000000000000000', height: 1, fetchedAt: T, freshness: 'FRESH', source: 'rpc', note: '' };
  const wrong = { id: 'coingecko:solana', state: 'MEASURED', symbol: 'SOL', priceUsd: 50,
    sourceTimestamp: T, confidence: 1, fetchedAt: T, freshness: 'FRESH', source: 'coins.llama.fi', note: '' };
  check('mismatched-asset price refused in valuation', D.valueBalance(read, wrong).usd === null);
}

/* panel honesty pins */
check('panel ships NOT_CONNECTED + UNKNOWN-never-$0 copy, gold accent, detail sheet',
  panel.includes('NOT_CONNECTED') && panel.includes('never $0.00')
  && panel.includes('#D9A441') && panel.includes('DetailSheet')
  && panel.includes('PREPARE-ONLY'));

finish(report);
