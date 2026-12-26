// FX + on-chain gateway guard: Frankfurter keyless reference,
// unsupported fiat NO_DATA, Alchemy->Etherscan read-only balance,
// no signing/broadcast/key leakage.
import { readFileSync } from 'node:fs';
import { handleFxRates, handleNativeBalance, FX_SUPPORTED } from '../netlify/functions/mti6-proxy-fx-onchain.mjs';

let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); };
const json = async (res) => ({ status: res.status, body: await res.json() });
const mockRes = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });

// FX happy path + unsupported filtered, never sent upstream
let fxUrl = null;
const fxFetch = async (url) => { fxUrl = url; return mockRes({ amount: 1, base: 'USD', date: '2026-12-11', rates: { EUR: 0.85, JPY: 155.2 } }); };
let r = await json(await handleFxRates({ base: 'USD', symbols: ['EUR', 'JPY', 'NGN'] }, { fetchImpl: fxFetch, now: 1000 }));
check('fx reference rates normalized', r.body.ok && r.body.data.state === 'REFERENCE' && r.body.data.rates.EUR === 0.85 && r.body.data.date === '2026-12-11');
check('fx unsupported NO_DATA listed', JSON.stringify(r.body.data.unsupported) === '["NGN"]');
check('fx upstream keyless frankfurter v1', fxUrl.startsWith('https://api.frankfurter.dev/v1/latest?') && !fxUrl.includes('NGN') && !/key/i.test(fxUrl));
check('fx keyed false reference labelled', r.body.data.keyed === false && r.body.data.reference.includes('ECB'));

// Cache: second identical call does not refetch
let calls = 0;
const counting = async () => { calls++; return mockRes({ base: 'USD', date: '2026-12-11', rates: { GBP: 0.79 } }); };
await handleFxRates({ symbols: ['GBP'] }, { fetchImpl: counting, now: 2000 });
r = await json(await handleFxRates({ symbols: ['GBP'] }, { fetchImpl: counting, now: 3000 }));
check('fx cache 1h', calls === 1 && r.body.data.cached === true);

// All unsupported: no upstream call, honest NO_DATA
let called = false;
r = await json(await handleFxRates({ symbols: ['AED', 'NGN'] }, { fetchImpl: async () => { called = true; return mockRes({}); } }));
check('fx all unsupported NO_DATA no call', !called && r.body.data.state === 'NO_DATA' && r.body.data.unsupported.length === 2);

// Validation
r = await json(await handleFxRates({ base: 'usd' }, { fetchImpl: fxFetch }));
check('fx rejects lowercase base', r.status === 400);
r = await json(await handleFxRates({ symbols: ['EUR'], amount: 5 }, { fetchImpl: fxFetch }));
check('fx rejects unknown param', r.status === 400);
r = await json(await handleFxRates({ symbols: ['EUR'] }, { fetchImpl: async () => { throw new Error('down'); }, now: 99999999 }));
check('fx upstream failure honest 502', r.status === 502 && r.body.error.code === 'UPSTREAM_ERROR');

// On-chain: Alchemy primary
const ADDR = '0x000000000000000000000000000000000000dEaD';
let alchemyBody = null;
const alchemyFetch = async (url, opts) => {
  alchemyBody = JSON.parse(opts.body);
  check('alchemy host base mainnet', url.startsWith('https://base-mainnet.g.alchemy.com/v2/'));
  return mockRes({ jsonrpc: '2.0', id: 1, result: '0xde0b6b3a7640000' }); // 1 ETH
};
r = await json(await handleNativeBalance({ address: ADDR, network: 'base' }, { alchemy: 'test-key', etherscan: null }, { fetchImpl: alchemyFetch, now: 1000 }));
check('alchemy balance known 1 ether', r.body.ok && r.body.data.state === 'KNOWN' && r.body.data.ether === '1' && r.body.data.source === 'alchemy');
check('alchemy method read-only eth_getBalance', alchemyBody.method === 'eth_getBalance');
check('key never echoed', !JSON.stringify(r.body).includes('test-key'));

// Fallback to Etherscan when Alchemy fails
let seq = 0;
const fallbackFetch = async (url) => {
  seq++;
  if (seq === 1) return mockRes({ error: { message: 'nope' } }, 500);
  check('etherscan v2 chainid base', url.includes('api.etherscan.io/v2/api') && url.includes('chainid=8453') && url.includes('action=balance'));
  return mockRes({ status: '1', message: 'OK', result: '500000000000000000' });
};
r = await json(await handleNativeBalance({ address: ADDR, network: 'base' }, { alchemy: 'k1', etherscan: 'k2' }, { fetchImpl: fallbackFetch, now: 500000 }));
check('etherscan fallback 0.5 ether', r.body.ok && r.body.data.ether === '0.5' && r.body.data.source === 'etherscan');
check('fallback keys never echoed', !JSON.stringify(r.body).includes('k1') && !JSON.stringify(r.body).includes('k2'));

// Public RPC fallback after Alchemy+Etherscan fail; log category only
const logs = [];
let pubSeq = 0;
const pubFallbackFetch = async (url, opts) => {
  pubSeq++;
  if (url.includes('alchemy')) return mockRes({ error: {} }, 500);
  if (url.includes('etherscan')) return mockRes({ status: '0', result: 'err' });
  check('public rpc is mainnet.base.org eth_getBalance', url === 'https://mainnet.base.org' && JSON.parse(opts.body).method === 'eth_getBalance');
  return mockRes({ jsonrpc: '2.0', id: 1, result: '0x6f05b59d3b20000' }); // 0.5 ETH
};
r = await json(await handleNativeBalance({ address: '0x000000000000000000000000000000000000beef', network: 'base' }, { alchemy: 'k1-secret', etherscan: 'k2-secret' }, { fetchImpl: pubFallbackFetch, now: 600000, logger: (l) => logs.push(l) }));
check('public RPC fallback 0.5 ether labelled keyed false', r.body.ok && r.body.data.ether === '0.5' && r.body.data.source === 'mainnet.base.org' && r.body.data.keyed === false);
check('failure logs carry status category only, no key/url', logs.length === 2 && logs.every((l) => /status=(http-\dx|unusable-body|network)/.test(l)) && !logs.join(' ').includes('secret') && !logs.join(' ').includes('https://'));

// No keys: keyless public RPC still serves (ethereum -> PublicNode)
const noKeyFetch = async (url) => {
  check('no-key ethereum public rpc host', url === 'https://ethereum-rpc.publicnode.com');
  return mockRes({ jsonrpc: '2.0', id: 1, result: '0xde0b6b3a7640000' });
};
r = await json(await handleNativeBalance({ address: '0x000000000000000000000000000000000000cafe', network: 'ethereum' }, { alchemy: null, etherscan: null }, { fetchImpl: noKeyFetch, now: 700000 }));
check('no keys -> public RPC 1 ether keyed false', r.body.ok && r.body.data.ether === '1' && r.body.data.source === 'ethereum-rpc.publicnode.com' && r.body.data.keyed === false);

// All legs down: honest 502, nothing invented
r = await json(await handleNativeBalance({ address: '0x000000000000000000000000000000000000f00d', network: 'base' }, { alchemy: 'k', etherscan: 'k' }, { fetchImpl: async () => { throw new Error('down'); }, now: 800000, logger: () => {} }));
check('all legs down -> UPSTREAM_ERROR', r.status === 502 && r.body.error.code === 'UPSTREAM_ERROR');
r = await json(await handleNativeBalance({ address: 'not-an-address' }, { alchemy: 'k' }, {}));
check('bad address rejected', r.status === 400);
r = await json(await handleNativeBalance({ address: ADDR, network: 'solana' }, { alchemy: 'k' }, {}));
check('bad network rejected', r.status === 400);


// 429 HARD STOP (Lane A 2026-12-26): Alchemy 429 -> no Etherscan/public rotation.
{
  const calls = [];
  const r429 = await json(await handleNativeBalance(
    { address: '0x000000000000000000000000000000000000d00d', network: 'base' },
    { alchemy: 'k1', etherscan: 'k2' },
    { fetchImpl: async (url) => { calls.push(url);
        return { ok: false, status: 429, headers: { get: () => '30' },
          json: async () => ({}) }; },
      now: 900000, logger: () => {} }));
  check('alchemy 429 hard stop RATE_LIMITED, one call only',
    r429.status === 429 && r429.body.error.code === 'RATE_LIMITED'
    && r429.body.error.hardStop === true && r429.body.error.retryAfter === '30'
    && calls.length === 1);
}
// Source guards
const mod = readFileSync('netlify/functions/mti6-proxy-fx-onchain.mjs', 'utf8');
const entry = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
const hub = readFileSync('src/capital-hub.ts', 'utf8');
const menu = readFileSync('src/MoneyBoxMenu.tsx', 'utf8');
check('no signing/broadcast methods', !/eth_send|sendTransaction|signTransaction|privateKey|seedPhrase/.test(mod));
check('entry allowlists fx + onchain', entry.includes('"fx.rates"') && entry.includes('"onchain.nativeBalance"'));
check('entry literal env reads', entry.includes('env.ALCHEMY_API_KEY') && entry.includes('env.ETHERSCAN_API_KEY'));
check('hub fx supported matches gateway', FX_SUPPORTED.every((c) => hub.includes(`'${c}'`)));
check('menu fx line honest states', menu.includes('NO DATA (outside ECB reference set)') && menu.includes('ECB reference') && menu.includes('loadFxReference'));

console.log(`${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
