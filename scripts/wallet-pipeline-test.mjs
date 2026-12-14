/* Wallet Pipeline contract test (Lane 3, 2026-12-14).
 * Pins the watch-only read seams: CAN_EXECUTE=false, EXECUTE disabled,
 * NOT_CONNECTED with zero network traffic until an owner public address
 * exists, UNKNOWN never zero (failed read = NO_DATA + null), freshness
 * states, Solana modeled separately (lamports/slot), ERC-20 raw units
 * without invented decimals, gas cost UNKNOWN until measured, STAR
 * accounting never sums UNKNOWN, EIP-1193/6963 detection-only with the
 * signing methods forbidden. All RPC is stubbed — no network, no wallet.
 * Run: node scripts/wallet-pipeline-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const P = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline');
const { check, report } = makeChecks('Wallet Pipeline');

const panel = readFileSync('src/screens/WalletPipelinePanel.tsx', 'utf8');
const accounts = readFileSync('src/screens/AccountsFinanceScreen.tsx', 'utf8');
const logic = readFileSync('src/wallet-pipeline.ts', 'utf8');

const EVM_ADDR = '0x' + 'aB'.repeat(20);
const SOL_ADDR = '11111111111111111111111111111111';

/* stub fetch factory: records calls, replies per method */
function stubFetch(replies) {
  const calls = [];
  const fn = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, method: body.method, params: body.params });
    const r = replies[body.method];
    if (r === 'HTTP500') return { ok: false, status: 500, json: async () => ({}) };
    if (r === 'THROW') throw new Error('network down');
    return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: r }) };
  };
  return { fn, calls };
}

/* ladder + wall */
check('CAN_EXECUTE is false', P.CAN_EXECUTE === false);
check('EXECUTE disabled, ladder ends at OWNER_APPROVAL',
  P.EXECUTE_STATE === 'DISABLED'
  && P.WALLET_LADDER.join() === 'MONITOR,ANALYZE,RECOMMEND,PREPARE,OWNER_APPROVAL'
  && P.ladderLabel().includes('EXECUTE: DISABLED'));
check('no wagmi/viem/wallet-kit imports', !/from ['"](wagmi|viem|@rainbow-me|@web3modal)/.test(logic + panel));
check('forbidden provider methods named incl. send/sign/requestAccounts',
  ['eth_requestAccounts', 'eth_sendTransaction', 'personal_sign', 'eth_signTypedData_v4']
    .every((m) => P.FORBIDDEN_PROVIDER_METHODS.includes(m)));
check('pipeline never calls provider request()', !/\.request\s*\(/.test(logic));
check('no secret-shaped storage keys added', !/localStorage\.setItem/.test(logic));
check('self-check clean', P.walletPipelineViolations().length === 0, P.walletPipelineViolations().join(','));

/* seams */
check('7 EVM seams matching strategy networks',
  P.EVM_CHAIN_SEAMS.map((s) => s.network).join() === 'Ethereum,Base,Arbitrum,Optimism,Polygon,Avalanche,BNB Chain');
check('every EVM seam has primary+fallback public RPC',
  P.EVM_CHAIN_SEAMS.every((s) => s.rpcEndpoints.length >= 2 && s.rpcEndpoints.every((u) => u.startsWith('https://'))));
check('Solana seam separate: lamports, slot methods, no EVM shape',
  P.SOLANA_SEAM.kind === 'SOLANA' && P.SOLANA_SEAM.lamportsPerSol === 1000000000
  && P.SOLANA_SEAM.readMethods.join() === 'getBalance,getTokenAccountsByOwner,getSlot');

/* freshness */
const T = 1_000_000_000_000;
check('freshness FRESH/AGING/STALE/UNKNOWN windows',
  P.freshnessFor(T, T) === 'FRESH'
  && P.freshnessFor(T, T + 5 * 60_000) === 'AGING'
  && P.freshnessFor(T, T + 60 * 60_000) === 'STALE'
  && P.freshnessFor(null, T) === 'UNKNOWN'
  && P.freshnessFor(T + 1000, T) === 'UNKNOWN');

/* decimal rendering exactness */
check('rawToDecimal exact, measured zero is "0"',
  P.rawToDecimal(0n, 18) === '0'
  && P.rawToDecimal(1500000000000000000n, 18) === '1.5'
  && P.rawToDecimal(1n, 18) === '0.000000000000000001'
  && P.rawToDecimal(2500000000n, 9) === '2.5');

/* NOT_CONNECTED: no address -> no network */
{
  const { fn, calls } = stubFetch({});
  const r = await P.readEvmNativeBalance(P.EVM_CHAIN_SEAMS[1], null, fn, T);
  check('EVM no-address NOT_CONNECTED, null amount, zero network calls',
    r.state === 'NOT_CONNECTED' && r.amount === null && r.freshness === 'UNKNOWN' && calls.length === 0);
  const s = await P.readSolanaNativeBalance(null, fn, T);
  check('Solana no-address NOT_CONNECTED, zero network calls',
    s.state === 'NOT_CONNECTED' && s.amount === null && calls.length === 0);
}

/* secret-shaped input refused before network */
{
  const { fn, calls } = stubFetch({});
  const r = await P.readEvmNativeBalance(P.EVM_CHAIN_SEAMS[0], '0x' + 'a'.repeat(64), fn, T);
  check('private-key-shaped address refused locally, no network',
    r.state === 'NO_DATA' && r.amount === null && calls.length === 0);
  const s = await P.readSolanaNativeBalance('word '.repeat(12).trim(), fn, T);
  check('seed-phrase-shaped input refused locally, no network',
    s.state === 'NO_DATA' && s.amount === null && calls.length === 0);
}

/* measured EVM read */
{
  const { fn, calls } = stubFetch({ eth_getBalance: '0x14d1120d7b160000', eth_blockNumber: '0x1234' }); // 1.5 ETH
  const r = await P.readEvmNativeBalance(P.EVM_CHAIN_SEAMS[1], EVM_ADDR, fn, T);
  check('EVM measured read: amount, rawUnits, height, FRESH, source',
    r.state === 'MEASURED' && r.amount === '1.5' && r.rawUnits === '1500000000000000000'
    && r.height === 0x1234 && r.freshness === 'FRESH' && r.source.includes('mainnet.base.org'));
  check('EVM read used eth_getBalance only (read-only methods)',
    calls.every((c) => ['eth_getBalance', 'eth_blockNumber'].includes(c.method)));
}

/* measured zero is a fact, distinct from NO_DATA */
{
  const { fn } = stubFetch({ eth_getBalance: '0x0', eth_blockNumber: '0x1' });
  const r = await P.readEvmNativeBalance(P.EVM_CHAIN_SEAMS[0], EVM_ADDR, fn, T);
  check('measured zero balance: MEASURED "0", not UNKNOWN',
    r.state === 'MEASURED' && r.amount === '0');
}

/* failed read -> NO_DATA null, never 0; fallback endpoint tried */
{
  const { fn, calls } = stubFetch({ eth_getBalance: 'HTTP500' });
  const r = await P.readEvmNativeBalance(P.EVM_CHAIN_SEAMS[1], EVM_ADDR, fn, T);
  check('failed EVM read NO_DATA null amount (UNKNOWN never 0), fallback tried',
    r.state === 'NO_DATA' && r.amount === null && r.rawUnits === null && calls.length === 2);
}

/* Solana measured read: lamports -> SOL, slot height */
{
  const { fn, calls } = stubFetch({ getBalance: { context: { slot: 424242 }, value: 2500000000 } });
  const r = await P.readSolanaNativeBalance(SOL_ADDR, fn, T);
  check('Solana measured read: 2.5 SOL from lamports, slot recorded',
    r.state === 'MEASURED' && r.amount === '2.5' && r.rawUnits === '2500000000' && r.height === 424242);
  check('Solana read used getBalance only', calls.every((c) => c.method === 'getBalance'));
  const bad = await P.readSolanaNativeBalance(SOL_ADDR, stubFetch({ getBalance: { value: 'lots' } }).fn, T);
  check('Solana malformed reply NO_DATA null', bad.state === 'NO_DATA' && bad.amount === null);
}

/* ERC-20 seam */
{
  check('balanceOf call data shape',
    P.erc20BalanceOfCallData(EVM_ADDR) === '0x70a08231' + 'ab'.repeat(20).padStart(64, '0'));
  const { fn, calls } = stubFetch({ eth_call: '0x' + (5000000n).toString(16) });
  const noDec = await P.readErc20Balance(P.EVM_CHAIN_SEAMS[1], '0x' + 'c'.repeat(40), EVM_ADDR, null, fn, T);
  check('ERC-20 raw measured, human amount null while decimals UNKNOWN',
    noDec.state === 'MEASURED' && noDec.rawUnits === '5000000' && noDec.amount === null);
  const withDec = await P.readErc20Balance(P.EVM_CHAIN_SEAMS[1], '0x' + 'c'.repeat(40), EVM_ADDR, 6, fn, T);
  check('ERC-20 with sourced decimals renders human amount',
    withDec.amount === '5' && calls.every((c) => c.method === 'eth_call'));
  const none = await P.readErc20Balance(P.EVM_CHAIN_SEAMS[1], '0x' + 'c'.repeat(40), null, 6, fn, T);
  check('ERC-20 no-address NOT_CONNECTED', none.state === 'NOT_CONNECTED' && none.amount === null);
}

/* gas cost seam */
{
  const { fn } = stubFetch({ eth_gasPrice: '0x' + (2000000000n).toString(16) }); // 2 gwei
  const g = await P.readEvmGasPrice(P.EVM_CHAIN_SEAMS[1], fn, T);
  check('gas measured in gwei', g.state === 'MEASURED' && g.gasPriceGwei === '2');
  const fail = await P.readEvmGasPrice(P.EVM_CHAIN_SEAMS[1], stubFetch({ eth_gasPrice: 'THROW' }).fn, T);
  check('gas failure NO_DATA null, cost UNKNOWN never $0',
    fail.state === 'NO_DATA' && fail.gasPriceGwei === null && fail.note.includes('never $0'));
}

/* STAR accounting: counts never collapse, UNKNOWN never summed */
{
  const empty = P.starWalletAccounting([], []);
  check('STAR empty registry NOT_CONNECTED note, USD null',
    empty.registeredAddresses === 0 && empty.usdTotal === null && empty.note.includes('NOT_CONNECTED'));
  const reads = [
    { state: 'MEASURED', network: 'Base', symbol: 'ETH', amount: '1.5', rawUnits: '1', height: 1, fetchedAt: T, freshness: 'FRESH', source: 'x', note: '' },
    { state: 'MEASURED', network: 'Ethereum', symbol: 'ETH', amount: '0.25', rawUnits: '1', height: 1, fetchedAt: T, freshness: 'FRESH', source: 'x', note: '' },
    { state: 'NO_DATA', network: 'Polygon', symbol: 'POL', amount: null, rawUnits: null, height: null, fetchedAt: null, freshness: 'UNKNOWN', source: 'x', note: '' },
    { state: 'NOT_CONNECTED', network: 'Solana', symbol: 'SOL', amount: null, rawUnits: null, height: null, fetchedAt: null, freshness: 'UNKNOWN', source: 'x', note: '' },
  ];
  const acct = P.starWalletAccounting([{ id: 'r1' }], reads);
  check('STAR totals measured-only with coverage, unknown counted separately',
    acct.measuredReads === 2 && acct.unknownReads === 1 && acct.notConnectedReads === 1
    && acct.measuredBySymbol.length === 1 && acct.measuredBySymbol[0].total === '1.75'
    && acct.measuredBySymbol[0].reads === 2 && acct.usdTotal === null);
}

/* risk dimensions: no score */
{
  const none = P.walletRiskDimensions(null);
  check('risk no-address NOT_CONNECTED', none[0].state === 'NOT_CONNECTED');
  const entry = { layer: 'OPERATIONS' };
  const dims = P.walletRiskDimensions(entry);
  check('risk dimensions named states, exposure UNKNOWN not assumed safe',
    dims.length === 4 && dims.find((d) => d.id === 'exposure').state === 'UNKNOWN'
    && dims.every((d) => !('score' in d)));
}

/* panel wiring + honesty copy */
check('panel mounted in Our Accounts under Wallet Strategy',
  accounts.includes('WalletPipelinePanel')
  && accounts.indexOf('<WalletStrategyPanel') < accounts.indexOf('<WalletPipelinePanel'));
check('panel honest empty state + owner unlock step',
  panel.includes('NOT_CONNECTED') && panel.includes('Owner step that unlocks live reads'));
check('panel mobile parity grid 1/2/3 + 44px targets',
  panel.includes('grid-cols-1') && panel.includes('sm:grid-cols-2') && panel.includes('lg:grid-cols-3')
  && panel.includes('min-h-[44px]'));
check('panel UNKNOWN never 0 copy', panel.includes('never shown as 0') && panel.includes('never $0'));
check('detection note: detection is not connection',
  P.DETECTION_NOTE.includes('without connecting') && panel.includes('not connected, no account requested'));

finish(report());
