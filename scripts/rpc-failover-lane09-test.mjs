/* Lane09 RPC failover/quorum truth (2026-12-19). Mocked only,
 * zero network: fake fetch throws on any unexpected host.
 * Live measure that day: Solana/Base/Ethereum LIVE, Base
 * PublicNode chainId disconnect (block answered), ArrowRPC
 * HTTP 530/1033 DOWN/NOT_CONNECTED, Cloudflare Eth + PublicNode
 * Solana fallback legs verified, eth.llamarpc 525 not wired. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { handleRpcFederation, deriveChainQuorum, RPC_ENDPOINTS } from '../netlify/functions/mti6-proxy-rpc.mjs';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const NOW = Date.parse('2026-12-19T07:18:00Z');
const jsonRes = (body, status = 200) => ({ ok: status < 300, status, json: async () => body, text: async () => JSON.stringify(body) });
const rpcOk = (result) => jsonRes({ jsonrpc: '2.0', id: 1, result });

/* Config truth */
const ids = RPC_ENDPOINTS.map((e) => e.id);
ok(ids.includes('ethereum-cloudflare') && ids.includes('solana-publicnode'), 'verified fallback legs wired');
ok(!ids.some((i) => i.includes('arrow')), 'ArrowRPC DOWN stays out of federation');
ok(!ids.some((i) => i.includes('llama')), 'llamarpc 525 not wired');
for (const chain of ['Ethereum', 'Base', 'Solana']) {
  const legs = RPC_ENDPOINTS.filter((e) => e.chain === chain && e.url);
  ok(legs.length >= 2, `${chain} has >=2 keyless legs`);
  ok(new Set(legs.map((e) => e.operator)).size >= 2, `${chain} distinct operators`);
}
const ccc = readFileSync('src/connection-control-center.ts', 'utf8');
ok(ccc.includes('530/1033') && ccc.includes('NOT_CONNECTED, not in federation'), 'CCC ArrowRPC down truth dated');

/* Quorum derivation (pure) */
const row = (id, chain, operator, h, state = 'LIVE') => ({ id, chain, operator, blockHeight: h, state });
let q = deriveChainQuorum([row('a', 'Ethereum', 'PublicNode', 100), row('b', 'Ethereum', 'Cloudflare', 100)]);
ok(q[0].verdict === 'QUORUM_OK' && q[0].heightSpread === 0, 'quorum agree');
q = deriveChainQuorum([row('a', 'Base', 'Base (Coinbase)', 100), row('b', 'Base', 'PublicNode', null, 'UNREACHABLE')]);
ok(q[0].verdict === 'SINGLE_SOURCE', 'one live leg is never quorum (Base 2026-12-19 shape)');
q = deriveChainQuorum([row('a', 'Ethereum', 'PublicNode', 100), row('b', 'Ethereum', 'PublicNode', 100)]);
ok(q[0].verdict === 'DISAGREE', 'same-operator pair is not quorum');
q = deriveChainQuorum([row('a', 'Solana', 'Solana Foundation', 1000), row('b', 'Solana', 'PublicNode', 1100), row('c', 'Solana', 'X', 5000)]);
ok(q[0].verdict === 'QUORUM_OK' && q[0].staleLegs.includes('c'), 'stale leg flagged, quorum from agreeing legs');
q = deriveChainQuorum([row('a', 'Base', 'X', null, 'RATE_LIMITED')]);
ok(q[0].verdict === 'NO_QUORUM', 'zero live = NO_QUORUM, no invented height');

/* Mocked federation probe: Tier1 only, host-routed */
function fakeFetch(routes, calls) {
  return async (url, opts = {}) => {
    calls.push(url);
    const method = opts.body ? JSON.parse(opts.body).method : 'GET';
    const r = routes[url];
    if (!r) throw new Error('unexpected host ' + url);
    const v = typeof r === 'function' ? r(method) : r;
    if (v instanceof Error) throw v;
    return v;
  };
}
const tier1 = RPC_ENDPOINTS.filter((e) => e.tier === 'TIER_1_CORE' && e.url);
const routes = {};
for (const e of tier1) {
  routes[e.url] = (m) => m === 'eth_chainId' ? rpcOk('0x' + e.chainId.toString(16))
    : m === 'eth_blockNumber' ? rpcOk('0x100')
    : m === 'getHealth' ? rpcOk('ok') : m === 'getSlot' ? rpcOk(1000) : jsonRes({}, 200);
}
routes['https://blockstream.info/api/blocks/tip/height'] = { ok: true, status: 200, text: async () => '900000', json: async () => 900000 };
/* Base fallback disconnects on chainId (2026-12-19 shape);
 * Ethereum primary 429s, Cloudflare fallback must carry quorum
 * truth as SINGLE_SOURCE, never blended. */
const basePn = routes['https://base-rpc.publicnode.com'];
routes['https://base-rpc.publicnode.com'] = (m) => m === 'eth_chainId' ? new Error('socket hang up') : basePn(m);
routes['https://ethereum-rpc.publicnode.com'] = () => jsonRes({ error: 'slow down' }, 429);
let calls = [];
let res = await handleRpcFederation({ tier: 'TIER_1_CORE' }, { fetchImpl: fakeFetch(routes, calls), now: NOW });
ok(res.status === 200, 'federation 200');
const data = (await res.json()).data;
const byId = Object.fromEntries(data.rows.map((r) => [r.id, r]));
ok(byId['ethereum-publicnode'].state === 'RATE_LIMITED', '429 = RATE_LIMITED not UNREACHABLE');
ok(byId['ethereum-cloudflare'].state === 'LIVE' && byId['ethereum-cloudflare'].operator === 'Cloudflare', 'fallback leg LIVE named');
ok(byId['base-publicnode'].state === 'UNREACHABLE' && byId['base-publicnode'].blockHeight === null, 'identity unproven = UNREACHABLE, height null never zero');
ok(byId['solana-official'].state === 'LIVE' && byId['solana-publicnode'].state === 'LIVE', 'both Solana legs LIVE');
ok(data.measuredAt === '2026-12-19T07:18:00.000Z' && data.rows.every((r) => r.measuredAt === data.measuredAt), 'measuredAt stamped');
const chains = Object.fromEntries(data.chains.map((c) => [c.chain, c.verdict]));
ok(chains.Ethereum === 'SINGLE_SOURCE' && chains.Base === 'SINGLE_SOURCE' && chains.Solana === 'QUORUM_OK', 'chain verdicts honest');
ok(data.rateLimited === 1 && data.degraded === 0, 'counts');

/* Cache age + no re-probe within 60s */
calls = [];
res = await handleRpcFederation({ tier: 'TIER_1_CORE' }, { fetchImpl: fakeFetch(routes, calls), now: NOW + 5000 });
const cached = (await res.json()).data;
ok(cached.cached === true && cached.ageMs === 5000 && calls.length === 0, 'cache ageMs, zero upstream');

/* DEGRADED: answered, unusable height */
const routes2 = { ...routes };
routes2['https://ethereum-rpc.publicnode.com'] = (m) => m === 'eth_chainId' ? rpcOk('0x1') : rpcOk('not-hex');
routes2['https://cloudflare-eth.com'] = (m) => jsonRes({ jsonrpc: '2.0', id: 99, result: '0x1' });
res = await handleRpcFederation({ tier: 'TIER_2_MAJOR_EVM' }, { fetchImpl: fakeFetch(Object.fromEntries(
  RPC_ENDPOINTS.filter((e) => e.tier === 'TIER_2_MAJOR_EVM' && e.url).map((e) => [e.url, (m) => m === 'eth_chainId' ? rpcOk('0x' + e.chainId.toString(16)) : rpcOk('junk')])), []), now: NOW });
ok((await res.json()).data.rows.every((r) => r.state === 'DEGRADED' && r.blockHeight === null), 'height-null EVM = DEGRADED not LIVE');

console.log(`rpc-failover-lane09 ${n}/${n} checks passed`);
