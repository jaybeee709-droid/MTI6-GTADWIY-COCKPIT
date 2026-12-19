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
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "primary"
 },
 {
  "id": "ethereum-cloudflare",
  "chain": "Ethereum",
  "chainId": 1,
  "tier": "TIER_1_CORE",
  "url": "https://cloudflare-eth.com",
  "state": "PROBE_VERIFIED_2026_12_19",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Cloudflare",
  "role": "fallback"
 },
 {
  "id": "base-official",
  "chain": "Base",
  "chainId": 8453,
  "tier": "TIER_1_CORE",
  "url": "https://mainnet.base.org",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Base (Coinbase)",
  "role": "primary"
 },
 {
  "id": "base-publicnode",
  "chain": "Base",
  "chainId": 8453,
  "tier": "TIER_1_CORE",
  "url": "https://base-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "fallback"
 },
 {
  "id": "arbitrum-official",
  "chain": "Arbitrum One",
  "chainId": 42161,
  "tier": "TIER_1_CORE",
  "url": "https://arb1.arbitrum.io/rpc",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Arbitrum Foundation",
  "role": "primary"
 },
 {
  "id": "optimism-official",
  "chain": "Optimism",
  "chainId": 10,
  "tier": "TIER_1_CORE",
  "url": "https://mainnet.optimism.io",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "OP Labs",
  "role": "primary"
 },
 {
  "id": "polygon-publicnode",
  "chain": "Polygon PoS",
  "chainId": 137,
  "tier": "TIER_1_CORE",
  "url": "https://polygon-bor-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "primary"
 },
 {
  "id": "bnb-official",
  "chain": "BNB Chain",
  "chainId": 56,
  "tier": "TIER_1_CORE",
  "url": "https://bsc-dataseed.binance.org",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "BNB Chain",
  "role": "primary"
 },
 {
  "id": "bnb-publicnode",
  "chain": "BNB Chain",
  "chainId": 56,
  "tier": "TIER_1_CORE",
  "url": "https://bsc-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "fallback"
 },
 {
  "id": "avalanche-official",
  "chain": "Avalanche C-Chain",
  "chainId": 43114,
  "tier": "TIER_1_CORE",
  "url": "https://api.avax.network/ext/bc/C/rpc",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Ava Labs",
  "role": "primary"
 },
 {
  "id": "avalanche-publicnode",
  "chain": "Avalanche C-Chain",
  "chainId": 43114,
  "tier": "TIER_1_CORE",
  "url": "https://avalanche-c-chain-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "fallback"
 },
 {
  "id": "solana-official",
  "chain": "Solana",
  "chainId": null,
  "tier": "TIER_1_CORE",
  "url": "https://api.mainnet-beta.solana.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "solana",
  "probe": "solana-getHealth+getSlot",
  "operator": "Solana Foundation",
  "role": "fallback"
 },
 {
  "id": "solana-publicnode",
  "chain": "Solana",
  "chainId": null,
  "tier": "TIER_1_CORE",
  "url": "https://solana-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_19",
  "family": "solana",
  "probe": "solana-getHealth+getSlot",
  "operator": "PublicNode",
  "role": "fallback"
 },
 {
  "id": "bitcoin-esplora",
  "chain": "Bitcoin",
  "chainId": null,
  "tier": "TIER_1_CORE",
  "url": "https://blockstream.info/api/blocks/tip/height",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "bitcoin-esplora",
  "probe": "rest-tip-get",
  "operator": "Blockstream Esplora",
  "role": "observation"
 },
 {
  "id": "zksync-era",
  "chain": "zkSync Era",
  "chainId": 324,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://mainnet.era.zksync.io",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Matter Labs",
  "role": "observation"
 },
 {
  "id": "linea-publicnode",
  "chain": "Linea",
  "chainId": 59144,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://linea-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "observation"
 },
 {
  "id": "mantle-official",
  "chain": "Mantle",
  "chainId": 5000,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.mantle.xyz",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Mantle",
  "role": "observation"
 },
 {
  "id": "gnosis-official",
  "chain": "Gnosis",
  "chainId": 100,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.gnosischain.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Gnosis",
  "role": "observation"
 },
 {
  "id": "sonic-official",
  "chain": "Sonic",
  "chainId": 146,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.soniclabs.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Sonic Labs",
  "role": "observation"
 },
 {
  "id": "berachain-official",
  "chain": "Berachain",
  "chainId": 80094,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.berachain.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Berachain",
  "role": "observation"
 },
 {
  "id": "unichain-official",
  "chain": "Unichain",
  "chainId": 130,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://mainnet.unichain.org",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Uniswap Labs",
  "role": "observation"
 },
 {
  "id": "sei-evm",
  "chain": "Sei EVM",
  "chainId": 1329,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://evm-rpc.sei-apis.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Sei",
  "role": "observation"
 },
 {
  "id": "celo-publicnode",
  "chain": "Celo",
  "chainId": 42220,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://celo-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "observation"
 },
 {
  "id": "taiko-publicnode",
  "chain": "Taiko",
  "chainId": 167000,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://taiko-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "observation"
 },
 {
  "id": "soneium-publicnode",
  "chain": "Soneium",
  "chainId": 1868,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://soneium-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "observation"
 },
 {
  "id": "fraxtal-publicnode",
  "chain": "Fraxtal",
  "chainId": 252,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://fraxtal-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "observation"
 },
 {
  "id": "opbnb-publicnode",
  "chain": "opBNB",
  "chainId": 204,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://opbnb-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "observation"
 },
 {
  "id": "metis-publicnode",
  "chain": "Metis",
  "chainId": 1088,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://metis-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "observation"
 },
 {
  "id": "story-publicnode",
  "chain": "Story",
  "chainId": 1514,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://story-rpc.publicnode.com",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "PublicNode",
  "role": "observation"
 },
 {
  "id": "hyperevm-official",
  "chain": "HyperEVM",
  "chainId": 999,
  "tier": "TIER_2_MAJOR_EVM",
  "url": "https://rpc.hyperliquid.xyz/evm",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Hyperliquid",
  "role": "observation"
 },
 {
  "id": "scroll-official",
  "chain": "Scroll",
  "chainId": 534352,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc.scroll.io",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Scroll",
  "role": "observation"
 },
 {
  "id": "blast-official",
  "chain": "Blast",
  "chainId": 81457,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc.blast.io",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Blast",
  "role": "observation"
 },
 {
  "id": "cronos-official",
  "chain": "Cronos",
  "chainId": 25,
  "tier": "TIER_3_EXPANSION",
  "url": "https://evm.cronos.org",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Cronos",
  "role": "observation"
 },
 {
  "id": "moonbeam-official",
  "chain": "Moonbeam",
  "chainId": 1284,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc.api.moonbeam.network",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Moonbeam",
  "role": "observation"
 },
 {
  "id": "abstract-official",
  "chain": "Abstract",
  "chainId": 2741,
  "tier": "TIER_3_EXPANSION",
  "url": "https://api.mainnet.abs.xyz",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Abstract",
  "role": "observation"
 },
 {
  "id": "mode-official",
  "chain": "Mode",
  "chainId": 34443,
  "tier": "TIER_3_EXPANSION",
  "url": "https://mainnet.mode.network",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Mode",
  "role": "observation"
 },
 {
  "id": "zora-official",
  "chain": "Zora",
  "chainId": 7777777,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc.zora.energy",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Zora",
  "role": "observation"
 },
 {
  "id": "ink-official",
  "chain": "Ink",
  "chainId": 57073,
  "tier": "TIER_3_EXPANSION",
  "url": "https://rpc-gel.inkonchain.com",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Ink (Kraken)",
  "role": "observation"
 },
 {
  "id": "aurora-official",
  "chain": "Aurora",
  "chainId": 1313161554,
  "tier": "TIER_3_EXPANSION",
  "url": "https://mainnet.aurora.dev",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Aurora",
  "role": "observation"
 },
 {
  "id": "kava-evm",
  "chain": "Kava EVM",
  "chainId": 2222,
  "tier": "TIER_3_EXPANSION",
  "url": "https://evm.kava.io",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Kava",
  "role": "observation"
 },
 {
  "id": "worldchain-public",
  "chain": "World Chain",
  "chainId": 480,
  "tier": "TIER_3_EXPANSION",
  "url": "https://worldchain-mainnet.g.alchemy.com/public",
  "state": "RECORDED_UNVERIFIED",
  "family": "evm",
  "probe": "eth_chainId+eth_blockNumber",
  "operator": "Alchemy public",
  "role": "observation"
 },
 {
  "id": "tron-trongrid",
  "chain": "Tron",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://api.trongrid.io/wallet/getnowblock",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get",
  "operator": "TronGrid",
  "role": "observation"
 },
 {
  "id": "stellar-horizon",
  "chain": "Stellar",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://horizon.stellar.org/",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get",
  "operator": "Stellar Horizon",
  "role": "observation"
 },
 {
  "id": "algorand-algonode",
  "chain": "Algorand",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://mainnet-api.algonode.cloud/v2/status",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get",
  "operator": "AlgoNode",
  "role": "observation"
 },
 {
  "id": "aptos-fullnode",
  "chain": "Aptos",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://fullnode.mainnet.aptoslabs.com/v1/",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get",
  "operator": "Aptos Labs",
  "role": "observation"
 },
 {
  "id": "eos-greymass",
  "chain": "EOS",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://eos.greymass.com/v1/chain/get_info",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get",
  "operator": "Greymass",
  "role": "observation"
 },
 {
  "id": "hedera-mirror",
  "chain": "Hedera",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://mainnet-public.mirrornode.hedera.com/api/v1/network/nodes?limit=1",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get",
  "operator": "Hedera Mirror",
  "role": "observation"
 },
 {
  "id": "cardano-koios",
  "chain": "Cardano",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://api.koios.rest/api/v1/tip",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get",
  "operator": "Koios",
  "role": "observation"
 },
 {
  "id": "ton-center",
  "chain": "TON",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://toncenter.com/api/v2/getMasterchainInfo",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "rest-tip",
  "probe": "rest-tip-get",
  "operator": "TON Center",
  "role": "observation"
 },
 {
  "id": "near-official",
  "chain": "NEAR",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://rpc.mainnet.near.org",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "near",
  "probe": "near-status",
  "operator": "NEAR",
  "role": "observation"
 },
 {
  "id": "polkadot-official",
  "chain": "Polkadot",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://rpc.polkadot.io",
  "state": "PROBE_VERIFIED_2026_12_13",
  "family": "polkadot",
  "probe": "polkadot-system_chain",
  "operator": "Parity",
  "role": "observation"
 },
 {
  "id": "sui-fullnode",
  "chain": "Sui",
  "chainId": null,
  "tier": "TIER_4_NON_EVM",
  "url": "https://fullnode.mainnet.sui.io:443",
  "state": "RECORDED_UNVERIFIED",
  "family": "rest-tip",
  "probe": "rest-tip-get",
  "operator": "Sui",
  "role": "observation"
 },
 {
  "id": "alchemy-keyed",
  "chain": "Ethereum/Base (Alchemy)",
  "chainId": null,
  "tier": "KEYED_PRIVATE",
  "url": null,
  "state": "KEYED_SERVER_ONLY",
  "family": "keyed",
  "probe": "none",
  "operator": "Alchemy",
  "role": "primary"
 },
 {
  "id": "helius-keyed",
  "chain": "Solana (Helius)",
  "chainId": null,
  "tier": "KEYED_PRIVATE",
  "url": null,
  "state": "KEYED_SERVER_ONLY",
  "family": "keyed",
  "probe": "none",
  "operator": "Helius",
  "role": "primary"
 },
 {
  "id": "vps-self-hosted",
  "chain": "Daniel VPS nodes",
  "chainId": null,
  "tier": "SELF_HOSTED_PLANNED",
  "url": null,
  "state": "PLANNED_NOT_CONNECTED",
  "family": "planned",
  "probe": "none",
  "operator": "MTI6 (planned)",
  "role": "observation"
 }
];
const TIERS = new Set(["TIER_1_CORE","TIER_2_MAJOR_EVM","TIER_3_EXPANSION","TIER_4_NON_EVM","KEYED_PRIVATE","SELF_HOSTED_PLANNED"]);
const cache = new Map();
const inflight = new Map();
const CACHE_MS = 60000;
const TIMEOUT_MS = 4500;

function fail(code, message, status) { return envelope(false, "rpc-federation", null, { code, message }, status); }

async function rpcPost(url, method, fetchImpl) {
  const res = await fetchImpl(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: [] }), signal: AbortSignal.timeout(TIMEOUT_MS) });
  let data = null; try { data = await res.json(); } catch { data = null; }
  /* Lane09 truth: 429 is RATE_LIMITED (not generic unreachable),
   * a JSON-RPC error body or wrong id is never a result. */
  if (res.status === 429) throw new Error("http-429");
  if (!res.ok) throw new Error("http-" + res.status);
  if (!data || data.id !== 1) throw new Error("bad-id");
  if (data.error) throw new Error("rpc-error-" + String(data.error.code ?? "unknown").slice(0, 16));
  if (data.result === undefined) throw new Error("no-result");
  return data.result;
}
const hexNum = (v) => typeof v === "string" && /^0x[0-9a-fA-F]+$/.test(v) ? Number(BigInt(v)) : null;

async function probeOne(ep, fetchImpl, nowMs) {
  const t0 = Date.now();
  const measuredAt = new Date(nowMs ?? t0).toISOString();
  const base = { id: ep.id, chain: ep.chain, tier: ep.tier, operator: ep.operator ?? null, role: ep.role ?? null, measuredAt };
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
      if (res.status === 429) throw new Error("http-429");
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
    if (blockHeight === null && ep.family !== "polkadot") {
      return { ...base, state: "DEGRADED", latencyMs, blockHeight: null, chainIdSeen,
        detail: "Answered but no usable height — DEGRADED, not LIVE; height UNKNOWN, never zero." };
    }
    return { ...base, state: "LIVE", latencyMs, blockHeight, chainIdSeen,
      detail: "Measured this read via gateway allowlist probe. Dimensions only, no score." };
  } catch (err) {
    const msg = String(err && err.message ? err.message : "no answer").slice(0, 60);
    if (msg === "http-429") return { ...base, state: "RATE_LIMITED", latencyMs: Date.now() - t0, blockHeight: null, chainIdSeen: null,
      detail: "Probe rate-limited (HTTP 429) — back off, never spin; UNKNOWN, never zero." };
    return { ...base, state: "UNREACHABLE", latencyMs: Date.now() - t0, blockHeight: null, chainIdSeen: null,
      detail: "Probe failed (" + msg + ") — UNKNOWN, never zero." };
  }
}

/* Lane09 quorum verdicts, pure over measured rows. QUORUM_OK
 * needs >=2 LIVE legs from DISTINCT operators within lag
 * tolerance; one LIVE leg is SINGLE_SOURCE, never quorum;
 * zero is NO_QUORUM. Heights are never blended/invented. */
export function deriveChainQuorum(rows) {
  const byChain = new Map();
  for (const r of rows) { const l = byChain.get(r.chain) ?? []; l.push(r); byChain.set(r.chain, l); }
  const out = [];
  for (const [chain, legs] of byChain) {
    const live = legs.filter((r) => r.state === "LIVE" && typeof r.blockHeight === "number");
    const tol = chain === "Solana" ? 150 : 12;
    if (live.length === 0) { out.push({ chain, verdict: "NO_QUORUM", liveLegs: 0, operators: [], heightSpread: null, staleLegs: [] }); continue; }
    if (live.length === 1) { out.push({ chain, verdict: "SINGLE_SOURCE", liveLegs: 1, operators: [live[0].operator], heightSpread: 0, staleLegs: [] }); continue; }
    const heights = live.map((r) => r.blockHeight).sort((a, b) => a - b);
    const median = heights[Math.floor(heights.length / 2)];
    const spread = heights[heights.length - 1] - heights[0];
    const staleLegs = live.filter((r) => Math.abs(r.blockHeight - median) > tol).map((r) => r.id);
    const agreeing = live.filter((r) => Math.abs(r.blockHeight - median) <= tol);
    const ops = [...new Set(agreeing.map((r) => r.operator))];
    out.push({ chain, verdict: ops.length >= 2 ? "QUORUM_OK" : "DISAGREE",
      liveLegs: live.length, operators: ops, heightSpread: spread, staleLegs });
  }
  return out;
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
  if (hit && now - hit.at < CACHE_MS) return envelope(true, "rpc-federation", { ...hit.data, cached: true, ageMs: now - hit.at }, null, 200);
  if (inflight.has(key)) return inflight.get(key);
  const run = probeFederation(key, tier, fetchImpl, now);
  inflight.set(key, run);
  try { return await run; } finally { inflight.delete(key); }
}

async function probeFederation(key, tier, fetchImpl, now) {
  const eps = RPC_ENDPOINTS.filter((e) => tier === null || e.tier === tier);
  const rows = [];
  const CONC = 8;
  for (let i = 0; i < eps.length; i += CONC) {
    rows.push(...await Promise.all(eps.slice(i, i + CONC).map((ep) => probeOne(ep, fetchImpl, now))));
  }
  const data = { tier: key, rows, endpoints: eps.length,
    live: rows.filter((r) => r.state === "LIVE").length,
    unreachable: rows.filter((r) => r.state === "UNREACHABLE").length,
    mismatch: rows.filter((r) => r.state === "CHAIN_MISMATCH").length,
    degraded: rows.filter((r) => r.state === "DEGRADED").length,
    rateLimited: rows.filter((r) => r.state === "RATE_LIMITED").length,
    chains: deriveChainQuorum(rows),
    measuredAt: new Date(now).toISOString(), ageMs: 0,
    cached: false, readOnly: true,
    note: "Allowlist read-only probes measured at fetch time. UNREACHABLE is UNKNOWN, never zero. No signing or broadcast." };
  cache.set(key, { at: now, data });
  return envelope(true, "rpc-federation", data, null, 200);
}
