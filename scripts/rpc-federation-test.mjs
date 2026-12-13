/* RPC Federation + orb mini-orbs contract test (2026-12-13).
 * Pure: parses shared TS + gateway allowlist, asserts parity,
 * tiers, honesty guards, orb layouts/context. No network. */
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const ts = readFileSync('packages/knowledge-data/src/rpc-federation.ts', 'utf8');
const gw = readFileSync('netlify/functions/mti6-proxy-rpc.mjs', 'utf8');
const proxy = readFileSync('netlify/functions/mti6-proxy.mjs', 'utf8');
const orb = readFileSync('packages/knowledge-data/src/orb-mini-orbs.ts', 'utf8');
const orbUi = readFileSync('src/app-star-orb.tsx', 'utf8');
const panels = readFileSync('src/workspace-live-panels.ts', 'utf8');
const star = readFileSync('src/star-local-intents.ts', 'utf8');

const eps = [...ts.matchAll(/E\('([^']+)', '([^']+)', ([0-9]+|null), '([^']+)', (?:'([^']+)'|null)/g)]
  .map((m) => ({ id: m[1], chain: m[2], chainId: m[3], tier: m[4], url: m[5] ?? null }));
ok(eps.length >= 50, `endpoints ${eps.length}`);
ok(new Set(eps.map((e) => e.id)).size === eps.length, 'unique ids');
for (const t of ['TIER_1_CORE','TIER_2_MAJOR_EVM','TIER_3_EXPANSION','TIER_4_NON_EVM','KEYED_PRIVATE','SELF_HOSTED_PLANNED'])
  ok(eps.some((e) => e.tier === t), `tier ${t}`);
for (const e of eps) {
  if (e.url) ok(e.url.startsWith('https://') && !/api-key|apikey/.test(e.url), `url ${e.id}`);
  ok(gw.includes(`"id": "${e.id}"`), `gateway parity ${e.id}`);
  if (e.url) ok(gw.includes(e.url), `gateway url ${e.id}`);
}
ok(!/eth_sendRawTransaction|sendTransaction|privateKey|seed phrase/i.test(gw.replace(/No signing[^\n]*/g, '')), 'no broadcast in gateway');
ok(gw.includes('eth_chainId') && gw.includes('eth_blockNumber') && gw.includes('getHealth'), 'read-only probes');
/* Slice 4: NEAR/Polkadot are JSON-RPC, not REST tips. Shared +
 * gateway definitions must agree on family/probe/state, the
 * gateway must POST the exact read-only methods, and Blast
 * stays RECORDED_UNVERIFIED (honest UNREACHABLE, never zero). */
for (const [id, family, probe, method] of [
  ['near-official', 'near', 'near-status', 'status'],
  ['polkadot-official', 'polkadot', 'polkadot-system_chain', 'system_chain'],
]) {
  const tsLine = ts.split('\n').find((l) => l.includes(`E('${id}'`)) ?? '';
  ok(tsLine.includes(`'PROBE_VERIFIED_2026_12_13', '${family}', '${probe}'`), `shared ${id} probe`);
  ok(!tsLine.includes('rest-tip'), `shared ${id} not rest-tip`);
  const gwBlock = gw.slice(gw.indexOf(`"id": "${id}"`), gw.indexOf(`"id": "${id}"`) + 320);
  ok(gwBlock.includes('"state": "PROBE_VERIFIED_2026_12_13"'), `gateway ${id} state parity`);
  ok(gwBlock.includes(`"family": "${family}"`) && gwBlock.includes(`"probe": "${probe}"`), `gateway ${id} probe parity`);
  ok(gw.includes(`rpcPost(ep.url, "${method}", fetchImpl)`), `gateway ${id} POST ${method}`);
}
ok(ts.includes("'near'") && ts.includes("'polkadot'") && ts.includes('near-status') && ts.includes('polkadot-system_chain'), 'shared probe types');
ok(ts.includes('near-probe-not-status') && ts.includes('polkadot-probe-not-system_chain') && ts.includes('blast-promoted-unmeasured'), 'violation guards');
const blastLine = ts.split('\n').find((l) => l.includes("E('blast-official'")) ?? '';
ok(blastLine.includes("'RECORDED_UNVERIFIED'") && blastLine.includes('UNREACHABLE'), 'blast stays honest UNREACHABLE');
const blastGw = gw.slice(gw.indexOf('"id": "blast-official"'), gw.indexOf('"id": "blast-official"') + 320);
ok(blastGw.includes('"state": "RECORDED_UNVERIFIED"') && blastGw.includes('"probe": "eth_chainId+eth_blockNumber"'), 'gateway blast unchanged');
ok(gw.includes('unknownKey(payload, new Set(["tier"]))'), 'no caller URL/method — tier only');
ok(proxy.includes('"rpc.federation"') && proxy.includes('handleRpcFederation'), 'gateway action wired');
ok(panels.includes("'rpc-federation'") && panels.includes("workspaceId: 'rpc-infrastructure'"), 'workshop mounted');
ok(star.includes('rpcFederationAnswer') && ts.includes('rpcStarLine'), 'STAR conversation');
ok(ts.includes('CHAIN_MISMATCH') && ts.includes('UNMEASURED') && ts.includes('never zero'), 'health honesty');
ok(!/healthScore/.test(ts), 'no health score field');
for (const l of ['radial','arc','vertical','dock','wheel']) ok(orb.includes(`'${l}'`), `layout ${l}`);
ok(orb.includes('miniOrbPositions') && orb.includes('miniOrbItems') && orb.includes('alertState'), 'orb context');
ok(orbUi.includes('miniOrbItems') && orbUi.includes('nextOrbLayout'), 'orb UI wired');
console.log(`rpc-federation ${n}/${n} checks passed`);
