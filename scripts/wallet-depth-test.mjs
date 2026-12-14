/* Wallet depth contract test (Lane W2-3, 2026-12-14).
 * Pins the wave-2 watch-only depth seams: ERC-20 allowance reads +
 * exposure dimension (UNKNOWN until measured, revoke PREPARE-only),
 * token metadata (symbol/name/decimals eth_call, provenance cache,
 * human amounts only from measured decimals), NFT ownership
 * (balanceOf count, tokenURI recorded UNVERIFIED and never fetched),
 * multi-address STAR accounting (per-address coverage + aggregate,
 * UNKNOWN never summed). All RPC stubbed — no network, no wallet.
 * Run: node scripts/wallet-depth-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
const P = await loadBundled('src/wallet-pipeline.ts', 'wallet-pipeline');
const { check, report } = makeChecks('Wallet Depth');

const panel = readFileSync('src/screens/WalletPipelinePanel.tsx', 'utf8');
const logic = readFileSync('src/wallet-pipeline.ts', 'utf8');

const OWNER = '0x' + 'aB'.repeat(20);
const SPENDER = '0x' + 'dE'.repeat(20);
const TOKEN = '0x' + 'c'.repeat(40);
const COLLECTION = '0x' + 'e'.repeat(40);
const T = 1_000_000_000_000;
const BASE = P.EVM_CHAIN_SEAMS[1];

/* stub fetch: replies keyed by eth_call selector, else by method */
function stubFetch(replies) {
  const calls = [];
  const fn = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, method: body.method, params: body.params });
    let r = replies[body.method];
    if (body.method === 'eth_call') {
      const sel = body.params[0].data.slice(0, 10);
      if (sel in replies) r = replies[sel];
    }
    if (r === 'HTTP500') return { ok: false, status: 500, json: async () => ({}) };
    if (r === 'THROW') throw new Error('network down');
    if (r === undefined) return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, error: { message: 'execution reverted' } }) };
    return { ok: true, status: 200, json: async () => ({ jsonrpc: '2.0', id: 1, result: r }) };
  };
  return { fn, calls };
}
const abiString = (s) => {
  const bytes = [...s].map((c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  return '0x' + (32).toString(16).padStart(64, '0')
    + s.length.toString(16).padStart(64, '0') + bytes.padEnd(64, '0');
};
const REC = { label: 'Test Router', network: 'Base', tokenContract: TOKEN, spenderAddress: SPENDER, provenance: 'owner entry (test)' };
const COLL = { label: 'Test Collection', network: 'Base', collectionContract: COLLECTION, provenance: 'owner entry (test)' };

/* wall intact */
check('CAN_EXECUTE false, EXECUTE disabled, self-check clean',
  P.CAN_EXECUTE === false && P.EXECUTE_STATE === 'DISABLED' && P.walletPipelineViolations().length === 0);
check('recorded spenders/collections ship empty (nothing invented)',
  P.RECORDED_SPENDERS.length === 0 && P.RECORDED_COLLECTIONS.length === 0);
check('no provider request(), no persistence added, no wagmi/viem',
  !/\.request\s*\(/.test(logic) && !/localStorage\.setItem/.test(logic)
  && !/from ['"](wagmi|viem)/.test(logic + panel));

/* allowance seam */
check('allowance call data shape',
  P.erc20AllowanceCallData(OWNER, SPENDER)
  === '0xdd62ed3e' + 'ab'.repeat(20).padStart(64, '0') + 'de'.repeat(20).padStart(64, '0'));
{
  const { fn, calls } = stubFetch({});
  const r = await P.readErc20Allowance(BASE, REC, null, 6, fn, T);
  check('allowance no-address NOT_CONNECTED, zero network, unlimited null',
    r.state === 'NOT_CONNECTED' && r.rawAllowance === null && r.unlimited === null && calls.length === 0);
  const bad = await P.readErc20Allowance(BASE, REC, '0x' + 'a'.repeat(64), 6, fn, T);
  check('allowance secret-shaped owner refused locally', bad.state === 'NO_DATA' && calls.length === 0);
}
{
  const { fn, calls } = stubFetch({ '0xdd62ed3e': '0x' + (5000000n).toString(16) });
  const r = await P.readErc20Allowance(BASE, REC, OWNER, 6, fn, T);
  check('allowance measured with sourced decimals renders amount',
    r.state === 'MEASURED' && r.rawAllowance === '5000000' && r.amount === '5' && r.unlimited === false
    && calls.every((c) => c.method === 'eth_call'));
  const noDec = await P.readErc20Allowance(BASE, REC, OWNER, null, fn, T);
  check('allowance raw-only while decimals UNKNOWN', noDec.amount === null && noDec.rawAllowance === '5000000');
  const prep = P.prepareRevokeIntent(r);
  check('revoke PREPARE-only: executable false, owner signs',
    prep !== null && prep.step === 'PREPARE' && prep.executable === false && prep.canExecute === false
    && prep.note.includes('owner') && prep.note.includes('never'));
}
{
  const { fn } = stubFetch({ '0xdd62ed3e': '0x' + 'f'.repeat(64) });
  const r = await P.readErc20Allowance(BASE, REC, OWNER, 6, fn, T);
  check('unlimited allowance measured, never a human amount',
    r.state === 'MEASURED' && r.unlimited === true && r.amount === null && r.note.includes('UNLIMITED'));
}
{
  const { fn } = stubFetch({ '0xdd62ed3e': '0x0' });
  const r = await P.readErc20Allowance(BASE, REC, OWNER, 6, fn, T);
  check('measured zero allowance is a fact; no revoke prepared',
    r.state === 'MEASURED' && r.rawAllowance === '0' && P.prepareRevokeIntent(r) === null);
  const fail = await P.readErc20Allowance(BASE, REC, OWNER, 6, stubFetch({ '0xdd62ed3e': 'THROW' }).fn, T);
  check('allowance failure NO_DATA, exposure UNKNOWN never safe',
    fail.state === 'NO_DATA' && fail.rawAllowance === null && fail.note.includes('UNKNOWN'));
}

/* exposure dimension transitions */
{
  check('exposure UNKNOWN with no reads', P.allowanceExposureDimension([]).state === 'UNKNOWN');
  const dims = P.walletRiskDimensions({ layer: 'OPERATIONS' });
  check('risk dims still 4, exposure UNKNOWN by default',
    dims.length === 4 && dims.find((d) => d.id === 'exposure').state === 'UNKNOWN');
  const measured = [{
    state: 'MEASURED', network: 'Base', tokenContract: TOKEN, spenderAddress: SPENDER,
    spenderLabel: 'Test Router', rawAllowance: P.UINT256_MAX.toString(), amount: null,
    decimals: 6, unlimited: true, fetchedAt: T, freshness: 'FRESH', source: 'x', note: '',
  }];
  const dim = P.allowanceExposureDimension(measured);
  check('exposure MEASURED only with real reads, counts stated, no score',
    dim.state === 'MEASURED' && dim.detail.includes('1 unlimited') && !('score' in dim));
  const withReads = P.walletRiskDimensions({ layer: 'OPERATIONS' }, measured);
  check('risk dims pick up measured exposure',
    withReads.find((d) => d.id === 'exposure').state === 'MEASURED');
}

/* token metadata seam */
check('decodeAbiString dynamic + bytes32 + guards',
  P.decodeAbiString(abiString('USDC')) === 'USDC'
  && P.decodeAbiString('0x' + '4d4b52' + '0'.repeat(58)) === 'MKR'
  && P.decodeAbiString('0x1234') === null
  && P.decodeAbiString('not hex') === null);
{
  const { fn, calls } = stubFetch({
    '0x95d89b41': abiString('USDC'),
    '0x06fdde03': abiString('USD Coin'),
    '0x313ce567': '0x' + (6).toString(16).padStart(64, '0'),
  });
  const m = await P.readTokenMetadata(BASE, TOKEN, fn, T);
  check('metadata measured: symbol/name/decimals + provenance',
    m.state === 'MEASURED' && m.symbol === 'USDC' && m.name === 'USD Coin' && m.decimals === 6
    && m.provenance.includes('eth_call') && calls.every((c) => c.method === 'eth_call'));
  const bal = {
    state: 'MEASURED', network: 'Base', tokenRef: TOKEN, rawUnits: '5000000',
    amount: null, decimals: null, fetchedAt: T, freshness: 'FRESH', source: 'x', note: '',
  };
  const applied = P.applyMetadataToBalance(bal, m);
  check('human amount unlocks only from measured decimals',
    applied.amount === '5' && applied.decimals === 6 && applied.note.includes('decimals 6'));
  const wrong = P.applyMetadataToBalance({ ...bal, tokenRef: COLLECTION }, m);
  check('metadata never applied across contracts', wrong.amount === null);
}
{
  const { fn } = stubFetch({ '0x313ce567': '0x' + (18).toString(16).padStart(64, '0') });
  const m = await P.readTokenMetadata(BASE, TOKEN, fn, T);
  check('partial metadata kept partial: decimals measured, symbol UNKNOWN',
    m.state === 'MEASURED' && m.decimals === 18 && m.symbol === null);
  const none = await P.readTokenMetadata(BASE, TOKEN, stubFetch({}).fn, T);
  check('metadata all-fail NO_DATA, nothing guessed',
    none.state === 'NO_DATA' && none.symbol === null && none.decimals === null);
  const bad = await P.readTokenMetadata(BASE, 'nope', fn, T);
  check('metadata invalid contract refused locally', bad.state === 'NO_DATA' && bad.source === 'refused locally');
}
{
  const cache = new P.TokenMetadataCache();
  const { fn, calls } = stubFetch({
    '0x95d89b41': abiString('USDC'), '0x06fdde03': abiString('USD Coin'),
    '0x313ce567': '0x' + (6).toString(16).padStart(64, '0'),
  });
  const first = await P.getOrReadTokenMetadata(cache, BASE, TOKEN, fn, T);
  const callsAfterFirst = calls.length;
  const second = await P.getOrReadTokenMetadata(cache, BASE, TOKEN, fn, T + 30_000);
  check('metadata cache: second read served in-session, freshness ages',
    first.symbol === 'USDC' && second.symbol === 'USDC' && calls.length === callsAfterFirst
    && cache.size === 1 && second.freshness === 'FRESH');
  const aged = cache.get('Base', TOKEN, T + 60 * 60_000);
  check('cached metadata ages to STALE honestly', aged !== null && aged.freshness === 'STALE');
}

/* NFT ownership seam */
check('tokenOfOwnerByIndex / tokenURI call data shapes',
  P.erc721TokenOfOwnerByIndexCallData(OWNER, 0n)
  === '0x2f745c59' + 'ab'.repeat(20).padStart(64, '0') + '0'.repeat(64)
  && P.erc721TokenUriCallData(7n) === '0xc87b56dd' + '7'.padStart(64, '0'));
{
  const { fn, calls } = stubFetch({});
  const r = await P.readErc721Ownership(BASE, COLL, null, fn, T);
  check('NFT no-address NOT_CONNECTED, zero network',
    r.state === 'NOT_CONNECTED' && r.count === null && calls.length === 0);
}
{
  const { fn, calls } = stubFetch({
    '0x70a08231': '0x' + (3).toString(16),
    '0x2f745c59': '0x' + (42).toString(16),
    '0xc87b56dd': abiString('ipfs://example/42'),
  });
  const r = await P.readErc721Ownership(BASE, COLL, OWNER, fn, T);
  check('NFT count + token id measured, URI UNVERIFIED, metadata never fetched',
    r.state === 'MEASURED' && r.count === '3' && r.tokenIds.join() === '42'
    && r.tokenUri === 'ipfs://example/42' && r.tokenUriTrust === 'UNVERIFIED'
    && r.metadataFetched === false);
  check('NFT reads only eth_call to RPC endpoints (URI never requested)',
    calls.every((c) => c.method === 'eth_call' && BASE.rpcEndpoints.includes(c.url)));
}
{
  const { fn } = stubFetch({ '0x70a08231': '0x' + (2).toString(16) });
  const r = await P.readErc721Ownership(BASE, COLL, OWNER, fn, T);
  check('NFT count stands when enumerable extension silent, ids UNKNOWN',
    r.state === 'MEASURED' && r.count === '2' && r.tokenIds.length === 0 && r.tokenUri === null);
  const zero = await P.readErc721Ownership(BASE, COLL, OWNER,
    stubFetch({ '0x70a08231': '0x0' }).fn, T);
  check('NFT measured zero owned is a fact', zero.state === 'MEASURED' && zero.count === '0');
  const fail = await P.readErc721Ownership(BASE, COLL, OWNER,
    stubFetch({ '0x70a08231': 'THROW' }).fn, T);
  check('NFT failure NO_DATA count null, never zero',
    fail.state === 'NO_DATA' && fail.count === null);
}

/* multi-address STAR accounting depth */
{
  const empty = P.starWalletAccountingByAddress([], new Map());
  check('depth empty: no per-address rows, aggregate NOT_CONNECTED, USD null',
    empty.perAddress.length === 0 && empty.aggregate.usdTotal === null
    && empty.note.includes('NOT_CONNECTED'));
  const mk = (state, symbol, amount) => ({
    state, network: 'Base', symbol, amount,
    rawUnits: amount === null ? null : '1', height: 1,
    fetchedAt: state === 'MEASURED' ? T : null,
    freshness: state === 'MEASURED' ? 'FRESH' : 'UNKNOWN', source: 'x', note: '',
  });
  const entries = [
    { id: 'e1', label: 'Ops', kind: 'EVM' },
    { id: 'e2', label: 'Vault watch', kind: 'EVM' },
  ];
  const grouped = new Map([
    ['e1', [mk('MEASURED', 'ETH', '1.5'), mk('NO_DATA', 'POL', null)]],
    ['e2', [mk('MEASURED', 'ETH', '0.25'), mk('NOT_CONNECTED', 'SOL', null)]],
  ]);
  const depth = P.starWalletAccountingByAddress(entries, grouped);
  check('per-address totals + coverage stated, UNKNOWN counted not summed',
    depth.perAddress.length === 2
    && depth.perAddress[0].measuredBySymbol[0].total === '1.5'
    && depth.perAddress[0].coverage.includes('1/2 reads measured')
    && depth.perAddress[1].notConnectedReads === 1
    && depth.perAddress.every((a) => a.usdTotal === null));
  check('aggregate sums measured across addresses only',
    depth.aggregate.measuredReads === 2 && depth.aggregate.unknownReads === 1
    && depth.aggregate.measuredBySymbol[0].total === '1.75'
    && depth.aggregate.usdTotal === null);
}

/* panel wiring + honesty copy */
check('panel per-address accounting + coverage copy',
  panel.includes('starWalletAccountingByAddress') && panel.includes('coverage:'));
check('panel allowance/metadata/NFT honest-empty sections',
  panel.includes('Allowance exposure') && panel.includes('not assumed safe')
  && panel.includes('Token metadata') && panel.includes('measured decimals')
  && panel.includes('NFT ownership') && panel.includes('UNVERIFIED')
  && panel.includes('never fetched'));
check('panel mobile parity grid + 44px targets retained',
  panel.includes('grid-cols-1') && panel.includes('sm:grid-cols-2')
  && panel.includes('lg:grid-cols-3') && panel.includes('min-h-[44px]'));

finish(report());
