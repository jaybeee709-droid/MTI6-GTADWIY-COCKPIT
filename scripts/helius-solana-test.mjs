// Helius read-only guard: public-address observation only —
// secret-shaped keys refused, key never echoed, only the
// five read methods named, honest failures, cache honored.
import { readFileSync } from 'node:fs';
import {
  handleSolanaBalance,
  handleSolanaTokenAccounts,
  handleSolanaNetworkStatus,
} from '../netlify/functions/mti6-proxy-helius.mjs';

let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); };
const json = async (res) => ({ status: res.status, body: await res.json() });
const mockRes = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

const KEY = 'test-key-never-echoed';
const ADDR = '83astBRguLMdt2h5U1Tpdq5tjFoJ6noeGwaY3mDLVcri';
const USDC = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

// Balance happy path
let seenUrl = null, seenBody = null;
const balFetch = async (url, opts) => {
  seenUrl = url; seenBody = JSON.parse(opts.body);
  return mockRes({ jsonrpc: '2.0', id: 1, result: { context: { slot: 123456 }, value: 1500000000 } });
};
let r = await json(await handleSolanaBalance({ address: ADDR }, KEY, { fetchImpl: balFetch, now: 100000 }));
check('balance normalized lamports->SOL exact', r.body.ok && r.body.data.state === 'KNOWN' && r.body.data.lamports === '1500000000' && r.body.data.sol === '1.5' && r.body.data.slot === 123456);
check('read-only + execution disabled labelled', r.body.data.readOnly === true && r.body.data.execution === 'DISABLED' && r.body.data.keyed === true);
check('upstream is Helius mainnet getBalance finalized', seenUrl.startsWith('https://mainnet.helius-rpc.com/?api-key=') && seenBody.method === 'getBalance' && seenBody.params[0] === ADDR && seenBody.params[1].commitment === 'finalized');
check('key never in response body', !JSON.stringify(r.body).includes(KEY));

// Cache: second identical balance within 60s does not refetch
let calls = 0;
const counting = async () => { calls++; return mockRes({ result: { context: { slot: 1 }, value: 0 } }); };
await handleSolanaBalance({ address: ADDR }, KEY, { fetchImpl: counting, now: 200000 });
r = await json(await handleSolanaBalance({ address: ADDR }, KEY, { fetchImpl: counting, now: 230000 }));
check('cache 60s identical balance', calls === 1 && r.body.data.cached === true && r.body.data.sol === '0');

// Secret-shaped keys refused READ_ONLY, no upstream call
let called = false;
const spy = async () => { called = true; return mockRes({}); };
for (const banned of ['privateKey', 'seedPhrase', 'mnemonic', 'signedTransaction']) {
  r = await json(await handleSolanaBalance({ address: ADDR, [banned]: 'x' }, KEY, { fetchImpl: spy, now: 300000 }));
  check(`${banned} refused READ_ONLY`, r.status === 400 && r.body.error.code === 'READ_ONLY');
}
check('no upstream call on refusal', called === false);

// Validation + not configured
r = await json(await handleSolanaBalance({ address: '0x1234' }, KEY, { fetchImpl: spy }));
check('EVM address refused for Solana', r.status === 400 && r.body.error.code === 'INVALID_REQUEST');
r = await json(await handleSolanaBalance({ address: ADDR, extra: 1 }, KEY, { fetchImpl: spy }));
check('unknown parameter refused', r.status === 400 && r.body.error.code === 'INVALID_REQUEST');
// Missing key: keyless Solana public RPC fallback serves, labelled
let pubUrl = null;
const pubFetch = async (url) => { pubUrl = url; return mockRes({ result: { context: { slot: 777 }, value: 2000000000 } }); };
r = await json(await handleSolanaBalance({ address: '11111111111111111111111111111114' }, null, { fetchImpl: pubFetch, now: 350000 }));
check('missing key -> public RPC fallback labelled', r.body.ok && r.body.data.source === 'solana-public-rpc' && r.body.data.keyed === false && r.body.data.sol === '2' && pubUrl === 'https://api.mainnet-beta.solana.com' && !pubUrl.includes('api-key'));

// Token accounts: zero + malformed rows dropped, cap honored
const tokenFetch = async () => mockRes({
  result: {
    context: { slot: 999 },
    value: [
      { pubkey: ADDR, account: { data: { parsed: { info: { mint: USDC, tokenAmount: { amount: '5000000', decimals: 6, uiAmountString: '5' } } } } } },
      { pubkey: ADDR, account: { data: { parsed: { info: { mint: USDC, tokenAmount: { amount: '0', decimals: 6, uiAmountString: '0' } } } } } },
      { pubkey: ADDR, account: { data: { parsed: { info: { mint: 'bad', tokenAmount: { amount: '7', decimals: 6 } } } } } },
    ],
  },
});
r = await json(await handleSolanaTokenAccounts({ address: ADDR }, KEY, { fetchImpl: tokenFetch, now: 400000 }));
check('token accounts normalized, zero/malformed dropped', r.body.ok && r.body.data.totalTokenAccounts === 3 && r.body.data.nonzeroAccounts === 1 && r.body.data.accounts[0].mint === USDC && r.body.data.accounts[0].uiAmount === '5' && r.body.data.truncated === false);

// Network status: partial failure reads null, never guessed ok
const netFetch = async (url, opts) => {
  const method = JSON.parse(opts.body).method;
  if (method === 'getSlot') return mockRes({ result: 424242 });
  if (method === 'getHealth') return mockRes({ error: { code: -32005, message: 'behind' } });
  return mockRes({ result: { epoch: 700, slotIndex: 10, slotsInEpoch: 432000, blockHeight: 400000 } });
};
r = await json(await handleSolanaNetworkStatus({}, KEY, { fetchImpl: netFetch, now: 500000 }));
check('network slot/epoch measured, health null unmeasured', r.body.ok && r.body.data.slot === 424242 && r.body.data.epoch === 700 && r.body.data.health === null);
r = await json(await handleSolanaNetworkStatus({ address: ADDR }, KEY, { fetchImpl: spy }));
check('networkStatus takes no parameters', r.status === 400 && r.body.error.code === 'INVALID_REQUEST');

// Helius failure -> public RPC fallback (same method, banned keys already refused)
const heliusDownPubUp = async (url) => url.includes('helius')
  ? mockRes({}, 401)
  : mockRes({ result: { context: { slot: 888 }, value: 500000000 } });
r = await json(await handleSolanaBalance({ address: '11111111111111111111111111111115' }, KEY, { fetchImpl: heliusDownPubUp, now: 550000 }));
check('helius 401 -> public RPC fallback 0.5 SOL keyed false', r.body.ok && r.body.data.sol === '0.5' && r.body.data.source === 'solana-public-rpc' && r.body.data.keyed === false && !JSON.stringify(r.body).includes(KEY));
r = await json(await handleSolanaBalance({ address: '11111111111111111111111111111116', privateKey: 'x' }, KEY, { fetchImpl: spy, now: 560000 }));
check('banned key refused before fallback too', r.status === 400 && r.body.error.code === 'READ_ONLY');
// Network trio falls back as one endpoint (no mixed provenance)
const netFallback = async (url, opts) => {
  if (url.includes('helius')) return mockRes({}, 403);
  const method = JSON.parse(opts.body).method;
  if (method === 'getSlot') return mockRes({ result: 555 });
  if (method === 'getHealth') return mockRes({ result: 'ok' });
  return mockRes({ result: { epoch: 701, slotIndex: 1, slotsInEpoch: 432000, blockHeight: 400001 } });
};
r = await json(await handleSolanaNetworkStatus({}, KEY, { fetchImpl: netFallback, now: 570000 }));
check('network trio public fallback labelled', r.body.ok && r.body.data.slot === 555 && r.body.data.source === 'solana-public-rpc' && r.body.data.keyed === false);

// Upstream failures honest when BOTH legs fail, key not echoed
r = await json(await handleSolanaBalance({ address: ADDR }, KEY, { fetchImpl: async () => mockRes({}, 429), now: 600000 }));
check('429 both legs -> RATE_LIMITED', r.status === 429 && r.body.error.code === 'RATE_LIMITED' && !JSON.stringify(r.body).includes(KEY));
r = await json(await handleSolanaBalance({ address: '11111111111111111111111111111111' }, KEY, { fetchImpl: async () => { throw new Error('down'); }, now: 700000 }));
check('network failure both legs -> UPSTREAM_ERROR, nothing invented', r.status === 502 && r.body.error.code === 'UPSTREAM_ERROR');

r = await json(await handleSolanaBalance({ address: '11111111111111111111111111111112' }, KEY, { fetchImpl: async () => mockRes({}, 401), now: 800000 }));
check('401 both legs -> AUTH_REJECTED (primary category kept), key not echoed', r.status === 502 && r.body.error.code === 'AUTH_REJECTED' && !JSON.stringify(r.body).includes(KEY));
r = await json(await handleSolanaBalance({ address: '11111111111111111111111111111113' }, KEY, { fetchImpl: async () => mockRes({}, 403), now: 900000 }));
check('403 both legs -> ACCESS_DENIED, key not echoed', r.status === 502 && r.body.error.code === 'ACCESS_DENIED' && !JSON.stringify(r.body).includes(KEY));


// 429 HARD STOP (Lane A 2026-12-26): Helius 429 -> public RPC never called.
{
  const calls = [];
  const r429 = await json(await handleSolanaBalance(
    { address: '11111111111111111111111111111115' }, KEY,
    { fetchImpl: async (url) => { calls.push(url); return mockRes({}, 429); },
      now: 950000 }));
  check('helius 429 hard stop, public fallback not called',
    r429.status === 429 && r429.body.error.code === 'RATE_LIMITED'
    && calls.length === 1 && calls[0].includes('helius'));
  const netCalls = [];
  const rNet = await json(await handleSolanaNetworkStatus({}, KEY,
    { fetchImpl: async (url) => { netCalls.push(url); return mockRes({}, 429); },
      now: 960000 }));
  check('network trio helius 429 hard stop, no public trio',
    rNet.status === 429 && rNet.body.error.code === 'RATE_LIMITED'
    && netCalls.length === 3 && netCalls.every((u) => u.includes('helius')));
}
// Source guard: only read methods named, no execution path
const src = readFileSync(new URL('../netlify/functions/mti6-proxy-helius.mjs', import.meta.url), 'utf8');
const methods = [...new Set([...src.matchAll(/"(get[A-Za-z]+)"/g)].map((m) => m[1]))].sort();
check('only five read methods named upstream', JSON.stringify(methods) === JSON.stringify(['getBalance', 'getEpochInfo', 'getHealth', 'getSlot', 'getTokenAccountsByOwner']));
check('public RPC fallback host pinned', src.includes('https://api.mainnet-beta.solana.com'));
check('no send/simulate/sign call in module', !/sendTransaction|simulateTransaction|signTransaction/.test(src.replace(/\/\/[^\n]*/g, '')));

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
