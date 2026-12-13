// MTI6 proxy — RPC Federation health (Daniel 2026-12-13).
// Allowlist ONLY: the endpoint list below mirrors
// packages/knowledge-data/src/rpc-federation.ts exactly
// (scripts/rpc-federation-test.mjs pins parity). Read-only
// probes only: eth_chainId + eth_blockNumber, Solana
// getHealth + getSlot, NEAR status, Polkadot system_chain,
// REST tip GET. No signing, broadcasting,
// send methods, or caller-supplied URL/method exists.
// Keyed/planned legs are never probed here.
import { envelope, isPlainObject, unknownKey } from "./mti6-proxy-shared.mjs";

export const RPC_ENDPOINTS = [
 {
  "id": "ethereum-publicnode",
  "chain": "Ethereum",
  "chainId": 1,
  "tier": "TIER_1_CORE",
  "url": "https://ethereum-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "base-official",
  "chain": "Base",
  "chainId": 8453,
  "tier": "TIER_1_CORE",
  "url": "https://mainnet.base.org",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "base-publicnode",
  "chain": "Base",
  "chainId": 8453,
  "tier": "TIER_1_CORE",
  "url": "https://base-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "arbitrum-official",
  "chain": "Arbitrum One",
  "chainId": 42161,
  "tier": "TIER_1_CORE",
  "url": "https://arb1.arbitrum.io/rpc",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "optimism-official",
  "chain": "Optimism",
  "chainId": 10,
  "tier": "TIER_1_CORE",
  "url": "https://mainnet.optimism.io",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "polygon-publicnode",
  "chain": "Polygon PoS",
  "chainId": 137,
  "tier": "TIER_1_CORE",
  "url": "https://polygon-bor-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "bnb-official",
  "chain": "BNB Chain",
  "chainId": 56,
  "tier": "TIER_1_CORE",
  "url": "https://bsc-dataseed.binance.org",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "bnb-publicnode",
  "chain": "BNB Chain",
  "chainId": 56,
  "tier": "TIER_1_CORE",
  "url": "https://bsc-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "avalanche-official",
  "chain": "Avalanche C-Chain",
  "chainId": 43114,
  "tier": "TIER_1_CORE",
  "url": "https://api.avax.network/ext/bc/C/rpc",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "avalanche-publicnode",
  "chain": "Avalanche C-Chain",
  "chainId": 43114,
  "tier": "TIER_1_CORE",
  "url": "https://avalanche-c-chain-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "solana-official",
  "chain": "Solana",
  "chainId": null,
  "tier": "TIER_1_CORE",
  "url": "https://api.mainnet-beta.solana.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "solana",
  "probe": "solana-getHealth+getSlot"
 },
 {
  "id": "bitcoin-esplora",
  "chain": "Bitcoin",
  "chainId": null,
  "tier": "TIER_1_CORE",
  "url": "https://blockstream.info/api/blocks/tip/height",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "bitcoin-esplora",
  "probe": "rest-tip-get"
 },
 {
  "id": "zksync-era",
  "chain": "zkSync Era",
  "chainId": 324,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://mainnet.era.zksync.io",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "linea-publicnode",
  "chain": "Linea",
  "chainId": 59144,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://linea-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "mantle-official",
  "chain": "Mantle",
  "chainId": 5000,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.mantle.xyz",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "gnosis-official",
  "chain": "Gnosis",
  "chainId": 100,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.gnosischain.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "sonic-official",
  "chain": "Sonic",
  "chainId": 146,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.soniclabs.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "berachain-official",
  "chain": "Berachain",
  "chainId": 80094,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.berachain.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "unichain-official",
  "chain": "Unichain",
  "chainId": 130,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://mainnet.unichain.org",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "sei-evm",
  "chain": "Sei EVM",
  "chainId": 1329,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://evm-rpc.sei-apis.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "celo-publicnode",
  "chain": "Celo",
  "chainId": 42220,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://celo-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "taiko-publicnode",
  "chain": "Taiko",
  "chainId": 167000,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://taiko-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "soneium-publicnode",
  "chain": "Soneium",
  "chainId": 1868,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://soneium-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "fraxtal-publicnode",
  "chain": "Fraxtal",
  "chainId": 252,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://fraxtal-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "opbnb-publicnode",
  "chain": "opBNB",
  "chainId": 204,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://opbnb-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "metis-publicnode",
  "chain": "Metis",
  "chainId": 1088,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://metis-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "story-publicnode",
  "chain": "Story",
  "chainId": 1514,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://story-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "hyperevm-official",
  "chain": "HyperEVM",
  "chainId": 999,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.hyperliquid.xyz/evm",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "scroll-official",
  "chain": "Scroll",
  "chainId": 534352,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc.scroll.io",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "blast-official",
  "chain": "Blast",
  "chainId": 81457,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc.blast.io",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "cronos-official",
  "chain": "Cronos",
  "chainId": 25,
  "tier": "TIER_3_EXPANSION",
  "url": "https://evm.cronos.org",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "moonbeam-official",
  "chain": "Moonbeam",
  "chainId": 1284,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc.api.moonbeam.network",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "abstract-official",
  "chain": "Abstract",
  "chainId": 2741,
  "tier": "TIER_3_EXPANSION",
  "url": "https://api.mainnet.abs.xyz",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "mode-official",
  "chain": "Mode",
  "chainId": 34443,
  "tier": "TIER_3_EXPANSION",
  "url": "https://mainnet.mode.network",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "zora-official",
  "chain": "Zora",
  "chainId": 7777777,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc.zora.energy",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "ink-official",
  "chain": "Ink",
  "chainId": 57073,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc-gel.inkonchain.com",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "aurora-official",
  "chain": "Aurora",
  "chainId": 1313161554,
  "tier": "TIER_3_EXPANSION",
  "url": "https://mainnet.aurora.dev",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "kava-evm",
  "chain": "Kava EVM",
  "chainId": 2222,
  "tier": "TIER_3_EXPANSION",
  "url": "https://evm.kava.io",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "worldchain-public",
  "chain": "World Chain",
  "chainId": 480,
  "tier": "TIER_3_EXPANSION",
  "url": "https://worldchain-mainnet.g.alchemy.com/public",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber"
 },
 {
  "id": "tron-trongrid",
  "chain": "Tron",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://api.trongrid.io/wallet/getnowblock",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get"
 },
 {
  "id": "stellar-horizon",
  "chain": "Stellar",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://horizon.stellar.org/",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get"
 },
 {
  "id": "algorand-algonode",
  "chain": "Algorand",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://mainnet-api.algonode.cloud/v2/status",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get"
 },
 {
  "id": "aptos-fullnode",
  "chain": "Aptos",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://fullnode.mainnet.aptoslabs.com/v1/",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get"
 },
 {
  "id": "eos-greymass",
  "chain": "EOS",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://eos.greymass.com/v1/chain/get_info",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get"
 },
 {
  "id": "hedera-mirror",
  "chain": "Hedera",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://mainnet-public.mirrornode.hedera.com/api/v1/network/nodes?limit=1",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get"
 },
 {
  "id": "cardano-koios",
  "chain": "Cardano",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://api.koios.rest/api/v1/tip",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get"
 },
 {
  "id": "ton-center",
  "chain": "TON",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://toncenter.com/api/v2/getMasterchainInfo",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get"
 },
 {
  "id": "near-official",
  "chain": "NEAR",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://rpc.mainnet.near.org",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "near",
  "probe": "near-status"
 },
 {
  "id": "polkadot-official",
  "chain": "Polkadot",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://rpc.polkadot.io",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "polkadot",
  "probe": "polkadot-system_chain"
 },
 {
  "id": "sui-fullnode",
  "chain": "Sui",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://fullnode.mainnet.sui.io:443",
  "state": "RECORDED_UNVERIFIED",
  "family": "rest-tip",
  "probe": "rest-tip-get"
 },
 {
  "id": "alchemy-keyed",
  "chain": "Ethereum/Base (Alchemy)",
  "chainId": null,
  "tier": "KEYED_PRIVATE",
  "url": null,
  "state": "KEYED_SERVER_ONLY",
  "family": "keyed",
  "probe": "none"
 },
 {
  "id": "helius-keyed",
  "chain": "Solana (Helius)",
  "chainId": null,
  "tier": "KEYED_PRIVATE",
  "url": null,
  "state": "KEYED_SERVER_ONLY",
  "family": "keyed",
  "probe": "none"
 },
 {
  "id": "vps-self-hosted",
  "chain": "Daniel VPS nodes",
  "chainId": null,
  "tier": "SELF_HOSTED_PLANNED",
  "url": null,
  "state": "PLANNED_NOT_CONNECTED",
  "family": "planned",
  "probe": "none"
 }
];
const TIERS = new Set(["TIER_1_CORE","TIER_2_MAJOR_EVM","TIER_3_EXPANSION","TIER_4_NON_EVM","KEYED_PRIVATE","SELF_HOSTED_PLANNED"]);
const cache = new Map();
const CACHE_MS = 60000;
const TIMEOUT_MS = 4500;

function fail(code, message, status) { return envelope(false, "rpc-federation", null, { code, message }, status); }

async function rpcPost(url, method, fetchImpl) {
  const res = await fetchImpl(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: [] }), signal: AbortSignal.timeout(TIMEOUT_MS) });
  let data = null; try { data = await res.json(); } catch { data = null; }
  if (!res.ok || !data || data.result === undefined) throw new Error("http-" + res.status);
  return data.result;
}
const hexNum = (v) => typeof v === "string" && /^0x[0-9a-fA-F]+$/.test(v) ? Number(BigInt(v)) : null;

async function probeOne(ep, fetchImpl) {
  const t0 = Date.now();
  const base = { id: ep.id, chain: ep.chain, tier: ep.tier };
  if (!ep.url) return { ...base, state: "NOT_CONNECTED", latencyMs: null, blockHeight: null, chainIdSeen: null,
    detail: ep.tier === "KEYED_PRIVATE" ? "Keyed server leg — never probed from client." : "PLANNED — no node exists yet." };
  try {
    let chainIdSeen = null, blockHeight = null;
    if (ep.family === "evm") {
      const [cid, blk] = await Promise.all([rpcPost(ep.url, "eth_chainId", fetchImpl), rpcPost(ep.url, "eth_blockNumber", fetchImpl)]);
      chainIdSeen = hexNum(cid); blockHeight = hexNum(blk);
      if (chainIdSeen === null) throw new Error("unusable-chainId");
    } else if (ep.family === "solana") {
      const [health, slot] = await Promise.all([rpcPost(ep.url, "getHealth", fetchImpl), rpcPost(ep.url, "getSlot", fetchImpl)]);
      if (health !== "ok") throw new Error("health-" + String(health));
      blockHeight = typeof slot === "number" ? slot : null;
    } else if (ep.family === "near") {
      /* Slice 4: NEAR is JSON-RPC — POST status, never a REST
       * GET. Read-only; identity is chain_id "mainnet" when the
       * node reports it, height is sync_info.latest_block_height
       * when present, otherwise UNKNOWN (null), never zero. */
      const status = await rpcPost(ep.url, "status", fetchImpl);
      if (!status || typeof status !== "object") throw new Error("unusable-status");
      if (status.chain_id !== undefined && status.chain_id !== "mainnet") throw new Error("chain-" + String(status.chain_id).slice(0, 24));
      const h = status.sync_info && status.sync_info.latest_block_height;
      blockHeight = typeof h === "number" && h > 0 ? h : null;
    } else if (ep.family === "polkadot") {
      /* Slice 4: Polkadot is JSON-RPC — POST system_chain,
       * never a REST GET. Read-only; the answer must name the
       * Polkadot chain. It carries no height, so blockHeight
       * stays UNKNOWN (null), never zero. */
      const chain = await rpcPost(ep.url, "system_chain", fetchImpl);
      if (chain !== "Polkadot") throw new Error("chain-" + String(chain).slice(0, 24));
      blockHeight = null;
    } else {
      const res = await fetchImpl(ep.url, { headers: { Accept: "application/json, text/plain" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new Error("http-" + res.status);
      const text = await res.text();
      const tip = Number(text.trim());
      blockHeight = Number.isFinite(tip) && tip > 0 ? tip : null;
    }
    const latencyMs = Date.now() - t0;
    if (ep.chainId !== null && chainIdSeen !== null && chainIdSeen !== ep.chainId) {
      return { ...base, state: "CHAIN_MISMATCH", latencyMs, blockHeight, chainIdSeen,
        detail: "Answered chainId " + chainIdSeen + ", expected " + ep.chainId + " — identity anchor failed." };
    }
    return { ...base, state: "LIVE", latencyMs, blockHeight, chainIdSeen,
      detail: "Measured this read via gateway allowlist probe. Dimensions only, no score." };
  } catch (err) {
    return { ...base, state: "UNREACHABLE", latencyMs: Date.now() - t0, blockHeight: null, chainIdSeen: null,
      detail: "Probe failed (" + String(err && err.message ? err.message : "no answer").slice(0, 60) + ") — UNKNOWN, never zero." };
  }
}

export async function handleRpcFederation(payload, deps = {}) {
  if (!isPlainObject(payload)) return fail("INVALID_REQUEST", "rpc.federation payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["tier"]));
  if (bad) return fail("INVALID_REQUEST", "Unknown parameter \"" + bad + "\" for rpc.federation.", 400);
  const tier = payload.tier === undefined ? null : payload.tier;
  if (tier !== null && !TIERS.has(tier)) return fail("INVALID_REQUEST", "tier must be a federation tier.", 400);
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const key = tier ?? "ALL";
  const hit = cache.get(key);
  if (hit && now - hit.at < CACHE_MS) return envelope(true, "rpc-federation", { ...hit.data, cached: true }, null, 200);
  const eps = RPC_ENDPOINTS.filter((e) => tier === null || e.tier === tier);
  const rows = [];
  const CONC = 8;
  for (let i = 0; i < eps.length; i += CONC) {
    rows.push(...await Promise.all(eps.slice(i, i + CONC).map((ep) => probeOne(ep, fetchImpl))));
  }
  const data = { tier: key, rows, endpoints: eps.length,
    live: rows.filter((r) => r.state === "LIVE").length,
    unreachable: rows.filter((r) => r.state === "UNREACHABLE").length,
    mismatch: rows.filter((r) => r.state === "CHAIN_MISMATCH").length,
    cached: false, readOnly: true,
    note: "Allowlist read-only probes measured at fetch time. UNREACHABLE is UNKNOWN, never zero. No signing or broadcast." };
  cache.set(key, { at: now, data });
  return envelope(true, "rpc-federation", data, null, 200);
}
