/* RPC Federation — tiers, health intelligence, infrastructure
 * layer (Daniel 2026-12-13: "Do we have every rpc" + full spec).
 *
 * Answer encoded honestly: NO platform has "every RPC". This is
 * the governed federation MTI6 actually wires: keyless public
 * endpoints in tiers, keyed private legs named without values,
 * and self-hosted VPS nodes PLANNED until a server exists.
 * Every endpoint below was server-probed 2026-12-13 unless its
 * state says RECORDED_UNVERIFIED. A probe is a measurement at a
 * moment, never a promise: health is re-measured on demand via
 * the gateway rpc.federation action (allowlist only, read-only
 * methods only — eth_chainId/eth_blockNumber/eth_gasPrice,
 * Solana getHealth/getSlot, NEAR status, Polkadot system_chain,
 * REST tip GETs). No signing, no
 * broadcasting, no eth_sendRawTransaction anywhere in this layer.
 * UNKNOWN is never zero; an unmeasured endpoint is UNMEASURED,
 * a failed probe is UNREACHABLE, neither is a health score. */

export type RpcTier =
  | 'TIER_1_CORE'        // chains MTI6 money/DEX legs depend on
  | 'TIER_2_MAJOR_EVM'   // major EVM networks, keyless public
  | 'TIER_3_EXPANSION'   // newer/smaller EVM, keyless public
  | 'TIER_4_NON_EVM'     // Solana/Bitcoin/Tron/etc read surfaces
  | 'KEYED_PRIVATE'      // Alchemy/Helius — server env only
  | 'SELF_HOSTED_PLANNED'; // Daniel VPS nodes — not built yet

export type RpcFamily = 'evm' | 'solana' | 'bitcoin-esplora' | 'rest-tip' | 'near' | 'polkadot' | 'keyed' | 'planned';
export type RpcEndpointState = 'PROBE_VERIFIED_2026_12_13' | 'PROBE_VERIFIED_2026_12_19' | 'RECORDED_UNVERIFIED' | 'KEYED_SERVER_ONLY' | 'PLANNED_NOT_CONNECTED';
/** Dated probe verification, any date. A date is a measurement
 *  moment, never a standing LIVE claim. */
export const isProbeVerified = (s: RpcEndpointState): boolean => s.startsWith('PROBE_VERIFIED_');

export interface RpcEndpoint {
  id: string;
  chain: string;
  chainId: number | null;
  family: RpcFamily;
  tier: RpcTier;
  /** Public keyless URL. Null for keyed/planned — never a key. */
  url: string | null;
  operator: string;
  role: 'primary' | 'fallback' | 'observation';
  state: RpcEndpointState;
  /** Read-only probe the gateway may run. */
  probe: 'eth_chainId+eth_blockNumber' | 'solana-getHealth+getSlot' | 'rest-tip-get' | 'near-status' | 'polkadot-system_chain' | 'none';
  note: string;
}

const E = (
  id: string, chain: string, chainId: number | null, tier: RpcTier,
  url: string | null, operator: string, role: RpcEndpoint['role'],
  state: RpcEndpointState, family: RpcFamily = 'evm',
  probe: RpcEndpoint['probe'] = 'eth_chainId+eth_blockNumber', note = '',
): RpcEndpoint => ({ id, chain, chainId, family, tier, url, operator, role, state, probe, note });

export const RPC_FEDERATION: RpcEndpoint[] = [
  /* ---- Tier 1: core money/DEX chains ---- */
  E('ethereum-publicnode', 'Ethereum', 1, 'TIER_1_CORE', 'https://ethereum-rpc.publicnode.com', 'PublicNode', 'primary', 'PROBE_VERIFIED_2026_12_13'),
  E('ethereum-cloudflare', 'Ethereum', 1, 'TIER_1_CORE', 'https://cloudflare-eth.com', 'Cloudflare', 'fallback', 'PROBE_VERIFIED_2026_12_19', 'evm', 'eth_chainId+eth_blockNumber', 'Lane09 2026-12-19T07:18Z: chainId 0x1 + block 26662865, same height as PublicNode primary. Distinct-operator fallback; eth.llamarpc.com measured 525 same probe, not wired.'),
  E('base-official', 'Base', 8453, 'TIER_1_CORE', 'https://mainnet.base.org', 'Base (Coinbase)', 'primary', 'PROBE_VERIFIED_2026_12_13'),
  E('base-publicnode', 'Base', 8453, 'TIER_1_CORE', 'https://base-rpc.publicnode.com', 'PublicNode', 'fallback', 'PROBE_VERIFIED_2026_12_13'),
  E('arbitrum-official', 'Arbitrum One', 42161, 'TIER_1_CORE', 'https://arb1.arbitrum.io/rpc', 'Arbitrum Foundation', 'primary', 'PROBE_VERIFIED_2026_12_13'),
  E('optimism-official', 'Optimism', 10, 'TIER_1_CORE', 'https://mainnet.optimism.io', 'OP Labs', 'primary', 'PROBE_VERIFIED_2026_12_13'),
  E('polygon-publicnode', 'Polygon PoS', 137, 'TIER_1_CORE', 'https://polygon-bor-rpc.publicnode.com', 'PublicNode', 'primary', 'PROBE_VERIFIED_2026_12_13', 'evm', 'eth_chainId+eth_blockNumber', 'polygon-rpc.com answered 401 keyless on probe day — not wired.'),
  E('bnb-official', 'BNB Chain', 56, 'TIER_1_CORE', 'https://bsc-dataseed.binance.org', 'BNB Chain', 'primary', 'PROBE_VERIFIED_2026_12_13'),
  E('bnb-publicnode', 'BNB Chain', 56, 'TIER_1_CORE', 'https://bsc-rpc.publicnode.com', 'PublicNode', 'fallback', 'PROBE_VERIFIED_2026_12_13'),
  E('avalanche-official', 'Avalanche C-Chain', 43114, 'TIER_1_CORE', 'https://api.avax.network/ext/bc/C/rpc', 'Ava Labs', 'primary', 'PROBE_VERIFIED_2026_12_13'),
  E('avalanche-publicnode', 'Avalanche C-Chain', 43114, 'TIER_1_CORE', 'https://avalanche-c-chain-rpc.publicnode.com', 'PublicNode', 'fallback', 'PROBE_VERIFIED_2026_12_13'),
  E('solana-official', 'Solana', null, 'TIER_1_CORE', 'https://api.mainnet-beta.solana.com', 'Solana Foundation', 'fallback', 'PROBE_VERIFIED_2026_12_13', 'solana', 'solana-getHealth+getSlot', 'Keyless fallback behind Helius; rate-limited by design.'),
  E('solana-publicnode', 'Solana', null, 'TIER_1_CORE', 'https://solana-rpc.publicnode.com', 'PublicNode', 'fallback', 'PROBE_VERIFIED_2026_12_19', 'solana', 'solana-getHealth+getSlot', 'Lane09 2026-12-19T07:18Z: getHealth ok + slot 483316014. Second keyless leg behind Helius/official; order preserved.'),
  E('bitcoin-esplora', 'Bitcoin', null, 'TIER_1_CORE', 'https://blockstream.info/api/blocks/tip/height', 'Blockstream Esplora', 'observation', 'PROBE_VERIFIED_2026_12_13', 'bitcoin-esplora', 'rest-tip-get', 'Esplora REST tip, not Bitcoin Core RPC. Observation only, never broadcast.'),
  /* ---- Tier 2: major EVM ---- */
  E('zksync-era', 'zkSync Era', 324, 'TIER_2_MAJOR_EVM', 'https://mainnet.era.zksync.io', 'Matter Labs', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('linea-publicnode', 'Linea', 59144, 'TIER_2_MAJOR_EVM', 'https://linea-rpc.publicnode.com', 'PublicNode', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('mantle-official', 'Mantle', 5000, 'TIER_2_MAJOR_EVM', 'https://rpc.mantle.xyz', 'Mantle', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('gnosis-official', 'Gnosis', 100, 'TIER_2_MAJOR_EVM', 'https://rpc.gnosischain.com', 'Gnosis', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('sonic-official', 'Sonic', 146, 'TIER_2_MAJOR_EVM', 'https://rpc.soniclabs.com', 'Sonic Labs', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('berachain-official', 'Berachain', 80094, 'TIER_2_MAJOR_EVM', 'https://rpc.berachain.com', 'Berachain', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('unichain-official', 'Unichain', 130, 'TIER_2_MAJOR_EVM', 'https://mainnet.unichain.org', 'Uniswap Labs', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('sei-evm', 'Sei EVM', 1329, 'TIER_2_MAJOR_EVM', 'https://evm-rpc.sei-apis.com', 'Sei', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('celo-publicnode', 'Celo', 42220, 'TIER_2_MAJOR_EVM', 'https://celo-rpc.publicnode.com', 'PublicNode', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('taiko-publicnode', 'Taiko', 167000, 'TIER_2_MAJOR_EVM', 'https://taiko-rpc.publicnode.com', 'PublicNode', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('soneium-publicnode', 'Soneium', 1868, 'TIER_2_MAJOR_EVM', 'https://soneium-rpc.publicnode.com', 'PublicNode', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('fraxtal-publicnode', 'Fraxtal', 252, 'TIER_2_MAJOR_EVM', 'https://fraxtal-rpc.publicnode.com', 'PublicNode', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('opbnb-publicnode', 'opBNB', 204, 'TIER_2_MAJOR_EVM', 'https://opbnb-rpc.publicnode.com', 'PublicNode', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('metis-publicnode', 'Metis', 1088, 'TIER_2_MAJOR_EVM', 'https://metis-rpc.publicnode.com', 'PublicNode', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('story-publicnode', 'Story', 1514, 'TIER_2_MAJOR_EVM', 'https://story-rpc.publicnode.com', 'PublicNode', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  E('hyperevm-official', 'HyperEVM', 999, 'TIER_2_MAJOR_EVM', 'https://rpc.hyperliquid.xyz/evm', 'Hyperliquid', 'observation', 'PROBE_VERIFIED_2026_12_13'),
  /* ---- Tier 3: expansion — recorded, probe did not verify ---- */
  E('scroll-official', 'Scroll', 534352, 'TIER_3_EXPANSION', 'https://rpc.scroll.io', 'Scroll', 'observation', 'RECORDED_UNVERIFIED', 'evm', 'eth_chainId+eth_blockNumber', '403 from probe host 2026-12-13; gateway re-probe decides.'),
  E('blast-official', 'Blast', 81457, 'TIER_3_EXPANSION', 'https://rpc.blast.io', 'Blast', 'observation', 'RECORDED_UNVERIFIED', 'evm', 'eth_chainId+eth_blockNumber', 'UNREACHABLE in the 2026-12-13 gateway audit — stays honest UNREACHABLE/UNKNOWN, never zero, until a measured re-probe answers.'),
  E('cronos-official', 'Cronos', 25, 'TIER_3_EXPANSION', 'https://evm.cronos.org', 'Cronos', 'observation', 'RECORDED_UNVERIFIED'),
  E('moonbeam-official', 'Moonbeam', 1284, 'TIER_3_EXPANSION', 'https://rpc.api.moonbeam.network', 'Moonbeam', 'observation', 'RECORDED_UNVERIFIED'),
  E('abstract-official', 'Abstract', 2741, 'TIER_3_EXPANSION', 'https://api.mainnet.abs.xyz', 'Abstract', 'observation', 'RECORDED_UNVERIFIED'),
  E('mode-official', 'Mode', 34443, 'TIER_3_EXPANSION', 'https://mainnet.mode.network', 'Mode', 'observation', 'RECORDED_UNVERIFIED'),
  E('zora-official', 'Zora', 7777777, 'TIER_3_EXPANSION', 'https://rpc.zora.energy', 'Zora', 'observation', 'RECORDED_UNVERIFIED'),
  E('ink-official', 'Ink', 57073, 'TIER_3_EXPANSION', 'https://rpc-gel.inkonchain.com', 'Ink (Kraken)', 'observation', 'RECORDED_UNVERIFIED'),
  E('aurora-official', 'Aurora', 1313161554, 'TIER_3_EXPANSION', 'https://mainnet.aurora.dev', 'Aurora', 'observation', 'RECORDED_UNVERIFIED'),
  E('kava-evm', 'Kava EVM', 2222, 'TIER_3_EXPANSION', 'https://evm.kava.io', 'Kava', 'observation', 'RECORDED_UNVERIFIED'),
  E('worldchain-public', 'World Chain', 480, 'TIER_3_EXPANSION', 'https://worldchain-mainnet.g.alchemy.com/public', 'Alchemy public', 'observation', 'RECORDED_UNVERIFIED'),
  /* ---- Tier 4: non-EVM read surfaces ---- */
  E('tron-trongrid', 'Tron', null, 'TIER_4_NON_EVM', 'https://api.trongrid.io/wallet/getnowblock', 'TronGrid', 'observation', 'PROBE_VERIFIED_2026_12_13', 'rest-tip', 'rest-tip-get'),
  E('stellar-horizon', 'Stellar', null, 'TIER_4_NON_EVM', 'https://horizon.stellar.org/', 'Stellar Horizon', 'observation', 'PROBE_VERIFIED_2026_12_13', 'rest-tip', 'rest-tip-get'),
  E('algorand-algonode', 'Algorand', null, 'TIER_4_NON_EVM', 'https://mainnet-api.algonode.cloud/v2/status', 'AlgoNode', 'observation', 'PROBE_VERIFIED_2026_12_13', 'rest-tip', 'rest-tip-get'),
  E('aptos-fullnode', 'Aptos', null, 'TIER_4_NON_EVM', 'https://fullnode.mainnet.aptoslabs.com/v1/', 'Aptos Labs', 'observation', 'PROBE_VERIFIED_2026_12_13', 'rest-tip', 'rest-tip-get'),
  E('eos-greymass', 'EOS', null, 'TIER_4_NON_EVM', 'https://eos.greymass.com/v1/chain/get_info', 'Greymass', 'observation', 'PROBE_VERIFIED_2026_12_13', 'rest-tip', 'rest-tip-get'),
  E('hedera-mirror', 'Hedera', null, 'TIER_4_NON_EVM', 'https://mainnet-public.mirrornode.hedera.com/api/v1/network/nodes?limit=1', 'Hedera Mirror', 'observation', 'PROBE_VERIFIED_2026_12_13', 'rest-tip', 'rest-tip-get'),
  E('cardano-koios', 'Cardano', null, 'TIER_4_NON_EVM', 'https://api.koios.rest/api/v1/tip', 'Koios', 'observation', 'PROBE_VERIFIED_2026_12_13', 'rest-tip', 'rest-tip-get'),
  E('ton-center', 'TON', null, 'TIER_4_NON_EVM', 'https://toncenter.com/api/v2/getMasterchainInfo', 'TON Center', 'observation', 'PROBE_VERIFIED_2026_12_13', 'rest-tip', 'rest-tip-get'),
  E('near-official', 'NEAR', null, 'TIER_4_NON_EVM', 'https://rpc.mainnet.near.org', 'NEAR', 'observation', 'PROBE_VERIFIED_2026_12_13', 'near', 'near-status', 'JSON-RPC POST status (verified live in the 2026-12-13 audit) — a REST-tip GET cannot probe this endpoint. Height from sync_info when present, else UNKNOWN.'),
  E('polkadot-official', 'Polkadot', null, 'TIER_4_NON_EVM', 'https://rpc.polkadot.io', 'Parity', 'observation', 'PROBE_VERIFIED_2026_12_13', 'polkadot', 'polkadot-system_chain', 'JSON-RPC POST system_chain (verified live in the 2026-12-13 audit) — a REST-tip GET cannot probe this endpoint. system_chain carries no height: blockHeight stays UNKNOWN (null), never zero.'),
  E('sui-fullnode', 'Sui', null, 'TIER_4_NON_EVM', 'https://fullnode.mainnet.sui.io:443', 'Sui', 'observation', 'RECORDED_UNVERIFIED', 'rest-tip', 'rest-tip-get', 'JSON-RPC deprecated upstream; gRPC migration is a later package.'),
  /* ---- Keyed private + self-hosted planned ---- */
  E('alchemy-keyed', 'Ethereum/Base (Alchemy)', null, 'KEYED_PRIVATE', null, 'Alchemy', 'primary', 'KEYED_SERVER_ONLY', 'keyed', 'none', 'Server env only; value never in client, chat, or this record.'),
  E('helius-keyed', 'Solana (Helius)', null, 'KEYED_PRIVATE', null, 'Helius', 'primary', 'KEYED_SERVER_ONLY', 'keyed', 'none', 'Server env only; public Solana RPC is the keyless fallback.'),
  E('vps-self-hosted', 'Daniel VPS nodes', null, 'SELF_HOSTED_PLANNED', null, 'MTI6 (planned)', 'observation', 'PLANNED_NOT_CONNECTED', 'planned', 'none', 'Oracle/Google/Azure held at card step; no node exists yet.'),
];

export const RPC_TIERS: { tier: RpcTier; title: string; room: string; blurb: string }[] = [
  { tier: 'TIER_1_CORE', title: 'Tier 1 · Core', room: 'Core Relay Hall', blurb: 'Chains MTI6 money and DEX legs depend on. Primary + fallback where verified.' },
  { tier: 'TIER_2_MAJOR_EVM', title: 'Tier 2 · Major EVM', room: 'EVM Relay Wing', blurb: 'Major EVM networks on keyless public RPC, observation only.' },
  { tier: 'TIER_3_EXPANSION', title: 'Tier 3 · Expansion', room: 'Expansion Dock', blurb: 'Recorded endpoints the probe host could not verify; gateway re-probe decides, never assumed live.' },
  { tier: 'TIER_4_NON_EVM', title: 'Tier 4 · Non-EVM', room: 'Non-EVM Observatory', blurb: 'Solana-adjacent and non-EVM read surfaces: REST tips and status, no broadcast.' },
  { tier: 'KEYED_PRIVATE', title: 'Keyed Private', room: 'Vault Relay', blurb: 'Alchemy/Helius server-side only. Presence is reported, values never leave Netlify env.' },
  { tier: 'SELF_HOSTED_PLANNED', title: 'Self-Hosted Planned', room: 'VPS Node Bay', blurb: 'Daniel-owned nodes on the six-VPS plan. PLANNED until a server exists.' },
];

export type RpcHealthState = 'LIVE' | 'DEGRADED' | 'RATE_LIMITED' | 'UNREACHABLE' | 'CHAIN_MISMATCH' | 'UNMEASURED' | 'NOT_CONNECTED';
export interface RpcHealthRow {
  id: string; chain: string; tier: RpcTier; state: RpcHealthState;
  latencyMs: number | null; blockHeight: number | null; chainIdSeen: number | null;
  operator?: string; role?: RpcEndpoint['role']; measuredAt?: string | null;
  detail: string;
}

/** Pure health derivation from one measured probe. No score:
 *  dimensions (latency, height, chain match) stay separate. */
export function deriveRpcHealth(ep: RpcEndpoint, probe: {
  ok: boolean; latencyMs?: number | null; blockHeight?: number | null; chainIdSeen?: number | null; error?: string;
} | null): RpcHealthRow {
  const base = { id: ep.id, chain: ep.chain, tier: ep.tier };
  if (ep.state === 'PLANNED_NOT_CONNECTED' || ep.state === 'KEYED_SERVER_ONLY') {
    return { ...base, state: 'NOT_CONNECTED', latencyMs: null, blockHeight: null, chainIdSeen: null,
      detail: ep.state === 'KEYED_SERVER_ONLY' ? 'Keyed server leg — health via its own gateway action, never probed from client.' : 'PLANNED — no server/node exists yet.' };
  }
  if (!probe) return { ...base, state: 'UNMEASURED', latencyMs: null, blockHeight: null, chainIdSeen: null, detail: 'Not probed in this read — UNKNOWN, never zero.' };
  if (!probe.ok && probe.error === 'http-429') return { ...base, state: 'RATE_LIMITED', latencyMs: probe.latencyMs ?? null, blockHeight: null, chainIdSeen: null, detail: 'Probe rate-limited (HTTP 429) — back off, never spin; UNKNOWN, never zero.' };
  if (!probe.ok) return { ...base, state: 'UNREACHABLE', latencyMs: probe.latencyMs ?? null, blockHeight: null, chainIdSeen: null, detail: `Probe failed (${probe.error ?? 'no answer'}) — UNKNOWN, never zero.` };
  if (ep.chainId !== null && probe.chainIdSeen != null && probe.chainIdSeen !== ep.chainId) {
    return { ...base, state: 'CHAIN_MISMATCH', latencyMs: probe.latencyMs ?? null, blockHeight: probe.blockHeight ?? null, chainIdSeen: probe.chainIdSeen,
      detail: `Answered chainId ${probe.chainIdSeen}, expected ${ep.chainId} — identity anchor failed, do not trust reads.` };
  }
  if (probe.blockHeight == null && ep.family !== 'polkadot') {
    return { ...base, state: 'DEGRADED', latencyMs: probe.latencyMs ?? null, blockHeight: null, chainIdSeen: probe.chainIdSeen ?? null,
      detail: 'Answered but no usable height — DEGRADED, not LIVE; height UNKNOWN, never zero.' };
  }
  return { ...base, state: 'LIVE', latencyMs: probe.latencyMs ?? null, blockHeight: probe.blockHeight ?? null, chainIdSeen: probe.chainIdSeen ?? null,
    detail: 'Measured this read: chain identity + height/latency dimensions, no score.' };
}

export function rpcFederationSummary(rows?: RpcHealthRow[]) {
  const byTier = RPC_TIERS.map((t) => ({
    ...t,
    endpoints: RPC_FEDERATION.filter((e) => e.tier === t.tier).length,
    verified: RPC_FEDERATION.filter((e) => e.tier === t.tier && isProbeVerified(e.state)).length,
  }));
  const chains = new Set(RPC_FEDERATION.map((e) => e.chain));
  return {
    endpoints: RPC_FEDERATION.length,
    chains: chains.size,
    verified: RPC_FEDERATION.filter((e) => isProbeVerified(e.state)).length,
    recordedUnverified: RPC_FEDERATION.filter((e) => e.state === 'RECORDED_UNVERIFIED').length,
    byTier,
    liveNow: rows ? rows.filter((r) => r.state === 'LIVE').length : null,
    measuredNow: rows ? rows.filter((r) => r.state !== 'UNMEASURED' && r.state !== 'NOT_CONNECTED').length : null,
  };
}

/** STAR conversation line — recorded federation only; live
 *  counts only when a measured read is handed in. */
export function rpcStarLine(rows?: RpcHealthRow[]): string {
  const s = rpcFederationSummary(rows);
  const live = rows ? ` Last measured read: ${s.liveNow} LIVE of ${s.measuredNow} probed.` : ' Say "rpc health" in the RPC Infrastructure workspace for a measured probe.';
  return `RPC Federation: ${s.endpoints} endpoints across ${s.chains} chains in 6 tiers — ${s.verified} probe-verified (dated per endpoint), ${s.recordedUnverified} recorded-unverified, keyed Alchemy/Helius server-only, self-hosted VPS nodes PLANNED. Not "every RPC" — the governed set MTI6 wires, read-only, no signing or broadcast.${live}`;
}

export function rpcFederationViolations(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const e of RPC_FEDERATION) {
    if (ids.has(e.id)) bad.push(`dup-${e.id}`); ids.add(e.id);
    if (e.url && !e.url.startsWith('https://')) bad.push(`non-https-${e.id}`);
    if (e.url && /api-key|apikey|key=/.test(e.url)) bad.push(`key-in-url-${e.id}`);
    if ((e.tier === 'KEYED_PRIVATE' || e.tier === 'SELF_HOSTED_PLANNED') && e.url) bad.push(`url-on-${e.id}`);
    if (e.family === 'evm' && isProbeVerified(e.state) && e.chainId === null) bad.push(`no-chainid-${e.id}`);
  }
  if (RPC_TIERS.length !== 6) bad.push('tiers-not-6');
  /* Slice 4 probe fixes: JSON-RPC endpoints must never regress
   * to a REST-tip GET, and Blast must never be promoted without
   * a measured probe (its state stays RECORDED_UNVERIFIED). */
  const near = RPC_FEDERATION.find((e) => e.id === 'near-official');
  if (!near || near.family !== 'near' || near.probe !== 'near-status') bad.push('near-probe-not-status');
  const dot = RPC_FEDERATION.find((e) => e.id === 'polkadot-official');
  if (!dot || dot.family !== 'polkadot' || dot.probe !== 'polkadot-system_chain') bad.push('polkadot-probe-not-system_chain');
  const blast = RPC_FEDERATION.find((e) => e.id === 'blast-official');
  if (!blast || blast.state !== 'RECORDED_UNVERIFIED') bad.push('blast-promoted-unmeasured');
  return bad;
}
