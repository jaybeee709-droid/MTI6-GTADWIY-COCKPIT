/* Wallet RPC expansion (lane wallet-95, base 3bcdd02).
 * Watch-only reads derived from the live RPC federation:
 * no address invented (NO_DATA, zero calls), unverified chains
 * never called, chainId identity anchor, balances/tokens only,
 * EXECUTE disabled / canExecute false, secret input refused and
 * never echoed. All addresses are synthetic test vectors, never
 * a recorded owner address. Fetch is mocked — no network.
 * Run: node scripts/wallet-rpc-expansion-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const W = await loadBundled('src/wallet-rpc-expansion.ts', 'wallet-rpc-expansion');
const { check, report } = makeChecks('Wallet RPC Expansion');

const logic = readFileSync('src/wallet-rpc-expansion.ts', 'utf8');
const evm = '0x' + 'aB'.repeat(20);
const token = '0x' + 'cd'.repeat(20);
const sol = '11111111111111111111111111111111';
const mint = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

/* Module purity: allowlisted reads only, no signing path. */
check('no signing/broadcast/seed handling in module',
  !/eth_send|signTransaction|sendTransaction|eth_sign|personal_sign|seedPhrase|mnemonic/i.test(logic));
check('walletRpcCanExecute() always false, EXECUTE disabled',
  W.walletRpcCanExecute() === false);

/* Census derived from the federation, not hand-copied. */
const census = W.walletRpcExpansionCensus();
check('census: 35 chains (34 EVM + Solana), 24 read-ready, 11 unverified-not-called',
  census.chains === 35 && census.evmChains === 34 && census.solanaChains === 1
  && census.readReady === 24 && census.unverifiedNotCalled === 11,
  JSON.stringify(census));
check('census: NO_DATA, no address invented, canExecute false, DISABLED',
  census.amountState === 'NO_DATA' && census.addressInvented === false
  && census.canExecute === false && census.execution === 'DISABLED');
check('expansion beyond the 8 registry chains (Linea/Mantle/Gnosis read-ready)',
  ['Linea', 'Mantle', 'Gnosis', 'zkSync Era', 'Berachain'].every((n) => {
    const c = W.findWalletRpcChain(n);
    return c && c.state === 'READ_READY_WATCH_ONLY' && c.chainId > 0;
  }));
check('unverified chains catalogued UNVERIFIED_NOT_CALLED (Blast/Scroll/Zora)',
  ['Blast', 'Scroll', 'Zora', 'Abstract'].every((n) =>
    W.findWalletRpcChain(n)?.state === 'UNVERIFIED_NOT_CALLED'));
check('non-wallet federation entries excluded NOT_CONNECTED (keyed/planned/rest)',
  W.WALLET_RPC_EXCLUDED.length > 0
  && W.WALLET_RPC_EXCLUDED.every((e) => e.state === 'NOT_CONNECTED')
  && W.WALLET_RPC_EXCLUDED.some((e) => e.family === 'keyed')
  && W.WALLET_RPC_EXCLUDED.some((e) => e.family === 'planned'));
check('unknown chain not invented', W.findWalletRpcChain('FakeChain') === null);
check('native symbol/decimals only from existing seams (Base ETH/18, Linea null)',
  W.findWalletRpcChain('Base').nativeSymbol === 'ETH'
  && W.findWalletRpcChain('Base').nativeDecimals === 18
  && W.findWalletRpcChain('Linea').nativeSymbol === null
  && W.findWalletRpcChain('Linea').nativeDecimals === null);
check('all chain read methods on the allowlist',
  W.WALLET_RPC_CHAINS.every((c) => c.readMethods.every(
    (m) => W.WALLET_READ_METHODS.includes(m))));

/* Mock RPC: records every call, answers by method. */
function mockFetch(handlers) {
  const calls = [];
  const fn = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, method: body.method, params: body.params });
    const h = handlers[body.method];
    if (!h) return { ok: false, status: 500, json: async () => ({}) };
    const result = typeof h === 'function' ? h(body.params, url) : h;
    if (result instanceof Error) throw result;
    return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result }) };
  };
  fn.calls = calls;
  return fn;
}
const hex = (n) => '0x' + BigInt(n).toString(16);

/* No address: NO_DATA, zero network calls. */
for (const input of [undefined, null, '', '  ']) {
  const f = mockFetch({});
  const r = await W.readWalletNativeBalance({ address: input, chain: 'Base' }, f);
  check(`no address (${JSON.stringify(input)}) -> NO_DATA, null amount, zero calls`,
    r.state === 'NO_DATA' && r.amount === null && r.amountState === 'NO_DATA'
    && r.address === null && r.addressInvented === false
    && r.canExecute === false && r.execution === 'DISABLED' && f.calls.length === 0);
}
{
  const f = mockFetch({});
  const rows = await W.readWalletNativeAcrossFederation(null, f);
  check('across-federation no address -> single NO_DATA, zero calls',
    rows.length === 1 && rows[0].state === 'NO_DATA' && f.calls.length === 0);
}

/* Secret-shaped input refused, never echoed, zero calls. */
for (const [label, secret] of [
  ['private-key-shaped', 'a'.repeat(64)],
  ['seed-phrase-shaped', 'word '.repeat(12).trim()],
  ['garbage', 'not-an-address!'],
]) {
  const f = mockFetch({});
  const r = await W.readWalletNativeBalance({ address: secret, chain: 'Base' }, f);
  check(`${label} input REFUSED, not echoed, zero calls`,
    r.state === 'REFUSED' && r.address === null && r.amount === null
    && !JSON.stringify(r).includes(secret.slice(0, 24)) && f.calls.length === 0);
}

/* Unverified / unknown / mismatched chain: NOT_CONNECTED, zero calls. */
for (const [label, address, chain] of [
  ['Blast unverified', evm, 'Blast'],
  ['unknown chain', evm, 'FakeChain'],
  ['EVM address on Solana', evm, 'Solana'],
  ['Solana address on Base', sol, 'Base'],
]) {
  const f = mockFetch({});
  const r = await W.readWalletNativeBalance({ address, chain }, f);
  check(`${label} -> NOT_CONNECTED, NO_DATA, zero calls`,
    r.state === 'NOT_CONNECTED' && r.amount === null
    && r.amountState === 'NO_DATA' && r.canExecute === false && f.calls.length === 0);
}

/* EVM native read: chainId anchor first, then balance + height. */
{
  const f = mockFetch({
    eth_chainId: hex(8453),
    eth_getBalance: hex(1500000000000000000n),
    eth_blockNumber: hex(123456),
  });
  const r = await W.readWalletNativeBalance({ address: evm, chain: 'base' }, f, 1000);
  check('Base native MEASURED 1.5 ETH, raw exact, height + anchor order',
    r.state === 'MEASURED' && r.amount === '1.5' && r.symbol === 'ETH'
    && r.rawUnits === '1500000000000000000' && r.height === 123456
    && r.chainId === 8453 && r.fetchedAt === 1000 && r.canExecute === false
    && f.calls.map((c) => c.method).join(',')
      === 'eth_chainId,eth_getBalance,eth_blockNumber'
    && f.calls[1].params[0] === evm);
}
{
  /* Expansion chain without a seam: raw measured, no invented amount. */
  const f = mockFetch({
    eth_chainId: hex(59144), eth_getBalance: hex(42n), eth_blockNumber: hex(7),
  });
  const r = await W.readWalletNativeBalance({ address: evm, chain: 'Linea' }, f);
  check('Linea native MEASURED raw-only (symbol/decimals/amount null, never invented)',
    r.state === 'MEASURED' && r.rawUnits === '42' && r.amount === null
    && r.symbol === null && r.decimals === null && r.amountState === 'MEASURED');
}
{
  /* Measured zero is "0"/MEASURED — distinct from NO_DATA/null. */
  const f = mockFetch({
    eth_chainId: hex(1), eth_getBalance: '0x0', eth_blockNumber: hex(9),
  });
  const r = await W.readWalletNativeBalance({ address: evm, chain: 'Ethereum' }, f);
  check('measured zero balance is "0" MEASURED, not NO_DATA',
    r.state === 'MEASURED' && r.amount === '0' && r.rawUnits === '0');
}
{
  /* ChainId mismatch: balance never trusted, never even requested. */
  const f = mockFetch({ eth_chainId: hex(1), eth_getBalance: hex(5n) });
  const r = await W.readWalletNativeBalance({ address: evm, chain: 'Base' }, f);
  check('chainId mismatch -> NO_DATA, balance not requested',
    r.state === 'NO_DATA' && r.amount === null && r.rawUnits === null
    && f.calls.every((c) => c.method === 'eth_chainId'));
}
{
  /* Lane09 anchor fallthrough: primary leg chainId-mismatches,
   * fallback leg anchors; balance pinned to anchored leg only. */
  const f = mockFetch({
    eth_chainId: (params, url) => url.includes('mainnet.base.org') ? hex(1) : hex(8453),
    eth_getBalance: (params, url) => url.includes('publicnode') ? hex(2000000000000000000n) : hex(999n),
    eth_blockNumber: hex(777),
  });
  const r = await W.readWalletNativeBalance({ address: evm, chain: 'Base' }, f);
  check('anchor mismatch falls through, balance pinned to anchored leg',
    r.state === 'MEASURED' && r.amount === '2'
    && f.calls.filter((c) => c.method === 'eth_getBalance')
      .every((c) => c.url.includes('publicnode')));
}
{
  const f = mockFetch({ eth_chainId: hex(8453), eth_getBalance: new Error('down') });
  const r = await W.readWalletNativeBalance({ address: evm, chain: 'Base' }, f);
  check('RPC failure -> NO_DATA null amount (never 0)',
    r.state === 'NO_DATA' && r.amount === null && r.rawUnits === null);
}

/* Solana native read: lamports -> SOL, slot height. */
{
  const f = mockFetch({
    getBalance: { context: { slot: 777 }, value: 2500000000 },
  });
  const r = await W.readWalletNativeBalance({ address: sol, chain: 'Solana' }, f);
  check('Solana native MEASURED 2.5 SOL from lamports, slot height',
    r.state === 'MEASURED' && r.amount === '2.5' && r.symbol === 'SOL'
    && r.rawUnits === '2500000000' && r.height === 777 && r.chainId === null);
}

/* ERC-20 token read: eth_call balanceOf, decimals discipline. */
{
  const f = mockFetch({ eth_chainId: hex(8453), eth_call: hex(1234567n) });
  const r = await W.readWalletTokenBalance(
    { address: evm, chain: 'Base', tokenRef: token }, f);
  check('ERC-20 raw MEASURED, decimals UNKNOWN -> amount null',
    r.state === 'MEASURED' && r.rawUnits === '1234567' && r.amount === null
    && r.decimals === null && r.tokenRef === token
    && f.calls[1].method === 'eth_call'
    && f.calls[1].params[0].to === token
    && f.calls[1].params[0].data.startsWith('0x70a08231'));
  const f2 = mockFetch({ eth_chainId: hex(8453), eth_call: hex(1234567n) });
  const r2 = await W.readWalletTokenBalance(
    { address: evm, chain: 'Base', tokenRef: token, decimals: 6 }, f2);
  check('ERC-20 with supplied decimals -> exact human amount',
    r2.state === 'MEASURED' && r2.amount === '1.234567' && r2.decimals === 6);
  const f3 = mockFetch({});
  const r3 = await W.readWalletTokenBalance(
    { address: evm, chain: 'Base', tokenRef: 'b'.repeat(64) }, f3);
  check('secret-shaped token ref REFUSED, not echoed, zero calls',
    r3.state === 'REFUSED' && r3.tokenRef === null && f3.calls.length === 0);
}

/* SPL token read: accounts summed, measured-empty is raw 0. */
{
  const acct = (amount, decimals) => ({
    account: { data: { parsed: { info: { tokenAmount: { amount, decimals } } } } },
  });
  const f = mockFetch({
    getTokenAccountsByOwner: { context: { slot: 55 }, value: [acct('1000000', 6), acct('500000', 6)] },
  });
  const r = await W.readWalletTokenBalance(
    { address: sol, chain: 'Solana', tokenRef: mint }, f);
  check('SPL accounts summed MEASURED 1.5, slot height',
    r.state === 'MEASURED' && r.amount === '1.5' && r.rawUnits === '1500000'
    && r.decimals === 6 && r.height === 55
    && f.calls[0].params[1].mint === mint);
  const f2 = mockFetch({
    getTokenAccountsByOwner: { context: { slot: 56 }, value: [] },
  });
  const r2 = await W.readWalletTokenBalance(
    { address: sol, chain: 'Solana', tokenRef: mint }, f2);
  check('SPL measured-empty is raw "0" MEASURED, amount null (decimals UNKNOWN)',
    r2.state === 'MEASURED' && r2.rawUnits === '0' && r2.amount === null);
}

/* Across-federation: every EVM chain reported, unverified uncalled. */
{
  const chainIds = Object.fromEntries(
    W.WALLET_RPC_CHAINS.filter((c) => c.kind === 'EVM')
      .map((c) => [c.endpoints[0], c.chainId]));
  const f = mockFetch({
    eth_chainId: (_p, url) => hex(chainIds[url]),
    eth_getBalance: hex(1000000000000000000n),
    eth_blockNumber: hex(1),
  });
  const rows = await W.readWalletNativeAcrossFederation(evm, f);
  const measured = rows.filter((r) => r.state === 'MEASURED');
  const notConnected = rows.filter((r) => r.state === 'NOT_CONNECTED');
  check('across-federation EVM: 34 rows, 23 MEASURED, 11 NOT_CONNECTED unverified',
    rows.length === 34 && measured.length === 23 && notConnected.length === 11
    && rows.every((r) => r.canExecute === false && r.execution === 'DISABLED'));
  check('across-federation only allowlisted read methods called',
    f.calls.every((c) => W.WALLET_READ_METHODS.includes(c.method)));
}

check('self-check violations clean', W.walletRpcExpansionViolations().length === 0,
  W.walletRpcExpansionViolations().join('; '));

report();
