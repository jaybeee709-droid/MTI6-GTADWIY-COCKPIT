/* RPC + API catalog registry — keyless public data only (owner Dec 19, 2026:
 * "RPCs and wire APIs too, as we add things add them too" / "easy public
 * data get it wire").
 *
 * Own denominator, never merged into other count universes: this catalog is
 * NOT the 84 keyless + 7 keyed API panel, NOT the 91-entry registry, NOT
 * the 84 tier-15-28 candidates, and NOT the 55-endpoint RPC federation
 * (some endpoints overlap the federation by URL — overlap is named, never
 * double-counted). It is the browser-direct, keyless, read-only subset
 * wired into the Live Feeds panel, plus the feature -> source map that
 * grows as features are added.
 *
 * NO accounts, NO credentials, NO keys, NO sign-ups. Every endpoint below
 * was probe-verified 2026-12-19/20 (HTTP 200 + Access-Control-Allow-Origin
 * for a browser Origin, no key sent) unless marked otherwise. Read-only
 * methods only (eth_blockNumber / getSlot): no signing, no broadcast,
 * CAN_EXECUTE=false. A failed fetch is ERROR/NO_DATA — never a fabricated
 * value, never $0, UNKNOWN never zero. */
import type { FeedState } from './live-feeds-keyless';

export interface RpcChain {
  id: string; label: string; chainId: number | null;
  kind: 'evm' | 'solana';
  endpoints: string[]; // primary first, fallbacks after; all keyless https
  features: string[];
}
export interface RpcReading {
  id: string; label: string; state: FeedState; value: string;
  endpoint: string | null; fetchedAt: string | null;
}

/* Probe notes 2026-12-19/20: polygon-rpc.com answered 401 (needs key now)
 * and eth/base.llamarpc.com 525 — excluded. cloudflare-eth.com answered
 * 200 then 429 under repeat probes — kept as fallback, rate-limit honest.
 * api.mainnet-beta.solana.com answered 403 — excluded, PublicNode used.
 * rpc.ankr.com answered 200 with an unauthorized/key-required body —
 * excluded as no longer keyless (scout probe Dec 19).
 * Next wave probed 2026-12-20: zkSync Era, Mantle, Celo, Sonic wired
 * (200 + CORS, keyless). Excluded: Blast/Mode/Fraxtal timed out,
 * Moonbeam 402 key-required allowance used, Blockscout Base stats
 * timed out, Hyperliquid info is POST-only (feed model is GET). */
export const RPC_CHAINS: RpcChain[] = [
  { id: 'ethereum', label: 'Ethereum', chainId: 1, kind: 'evm',
    endpoints: ['https://ethereum-rpc.publicnode.com', 'https://eth.drpc.org', 'https://cloudflare-eth.com'],
    features: ['dex', 'wallet-watch', 'paper-race'] },
  { id: 'base', label: 'Base', chainId: 8453, kind: 'evm',
    endpoints: ['https://mainnet.base.org', 'https://base-rpc.publicnode.com'],
    features: ['dex', 'paper-race', 'wallet-watch'] },
  { id: 'arbitrum', label: 'Arbitrum One', chainId: 42161, kind: 'evm',
    endpoints: ['https://arb1.arbitrum.io/rpc', 'https://arbitrum-one-rpc.publicnode.com'],
    features: ['dex', 'wallet-watch'] },
  { id: 'optimism', label: 'Optimism', chainId: 10, kind: 'evm',
    endpoints: ['https://mainnet.optimism.io', 'https://optimism-rpc.publicnode.com'],
    features: ['dex', 'wallet-watch'] },
  { id: 'polygon', label: 'Polygon', chainId: 137, kind: 'evm',
    endpoints: ['https://polygon-bor-rpc.publicnode.com'],
    features: ['dex', 'wallet-watch'] },
  { id: 'bnb', label: 'BNB Chain', chainId: 56, kind: 'evm',
    endpoints: ['https://bsc-rpc.publicnode.com'],
    features: ['dex', 'wallet-watch'] },
  { id: 'avalanche', label: 'Avalanche C-Chain', chainId: 43114, kind: 'evm',
    endpoints: ['https://api.avax.network/ext/bc/C/rpc', 'https://avalanche-c-chain-rpc.publicnode.com'],
    features: ['dex', 'wallet-watch'] },
  { id: 'linea', label: 'Linea', chainId: 59144, kind: 'evm',
    endpoints: ['https://rpc.linea.build'], features: ['dex'] },
  { id: 'scroll', label: 'Scroll', chainId: 534352, kind: 'evm',
    endpoints: ['https://rpc.scroll.io'], features: ['dex'] },
  { id: 'gnosis', label: 'Gnosis', chainId: 100, kind: 'evm',
    endpoints: ['https://rpc.gnosischain.com'], features: ['dex'] },
  { id: 'zksync', label: 'zkSync Era', chainId: 324, kind: 'evm',
    endpoints: ['https://mainnet.era.zksync.io'], features: ['dex'] },
  { id: 'mantle', label: 'Mantle', chainId: 5000, kind: 'evm',
    endpoints: ['https://rpc.mantle.xyz'], features: ['dex'] },
  { id: 'celo', label: 'Celo', chainId: 42220, kind: 'evm',
    endpoints: ['https://forno.celo.org'], features: ['dex', 'wallet-watch'] },
  { id: 'sonic', label: 'Sonic', chainId: 146, kind: 'evm',
    endpoints: ['https://rpc.soniclabs.com'], features: ['dex'] },
  { id: 'solana', label: 'Solana', chainId: null, kind: 'solana',
    endpoints: ['https://solana-rpc.publicnode.com'],
    features: ['dex', 'wallet-watch'] },
];

/* Feature -> keyless sources map. RULE (owner): as features are added,
 * add their easy public APIs/RPCs here in the same change — a feature
 * with no public source says NOT_CONNECTED in its own UI, never fake.
 * Feed ids reference KEYLESS_FEEDS in live-feeds-keyless.ts. */
export interface FeatureSources { feature: string; feeds: string[]; rpcChains: string[]; note: string }
export const FEATURE_API_MAP: FeatureSources[] = [
  { feature: 'dex', feeds: ['dexscreener-weth', 'defillama-chains', 'geckoterminal-base', 'jupiter-sol', 'raydium-pools', 'blockscout-eth', 'goplus-weth-base', 'honeypot-weth-base', 'fear-greed'],
    rpcChains: ['ethereum', 'base', 'arbitrum', 'optimism', 'polygon', 'bnb', 'avalanche', 'linea', 'scroll', 'gnosis', 'zksync', 'mantle', 'celo', 'sonic', 'solana'],
    note: 'DEX prices/TVL keyless; chain heads read-only' },
  { feature: 'paper-race', feeds: ['coinbase-btc', 'kraken-btc', 'binanceus-btc', 'coinpaprika-btc'],
    rpcChains: ['ethereum', 'base'], note: 'Paper prices cross-checked across venues, never one source alone' },
  { feature: 'wallet-watch', feeds: ['mempool-fees', 'blockstream-tip'],
    rpcChains: ['ethereum', 'base', 'arbitrum', 'optimism', 'polygon', 'bnb', 'avalanche', 'solana'],
    note: 'Watch-only heads/fees; no signing, no keys' },
  { feature: 'world-zoom', feeds: ['open-meteo-nyc', 'open-meteo-air', 'usgs-quakes', 'nws-alerts', 'noaa-tide-battery', 'citybikes', 'iss-position', 'celestrak-stations', 'nasa-eonet', 'noaa-swpc'],
    rpcChains: [], note: 'Weather/alerts/tides/bikes/ISS public layers' },
  { feature: 'money', feeds: ['frankfurter-fx', 'treasury-rates'],
    rpcChains: [], note: 'ECB FX + Treasury average rates (dated, never labelled live)' },
  { feature: 'news-knowledge', feeds: ['spaceflight-news', 'hn-top', 'gbif', 'hedera-nodes', 'snapshot-aave'],
    rpcChains: [], note: 'Headlines + knowledge counts' },
];

export const catalogCounts = () => ({
  rpcChains: RPC_CHAINS.length,
  rpcEndpoints: RPC_CHAINS.reduce((n, c) => n + c.endpoints.length, 0),
  features: FEATURE_API_MAP.length,
  featureFeedRefs: FEATURE_API_MAP.reduce((n, f) => n + f.feeds.length, 0),
});

const READ_ONLY = new Set(['eth_blockNumber', 'getSlot']);
export async function fetchRpcChain(c: RpcChain, fetchFn: typeof fetch = fetch): Promise<RpcReading> {
  const method = c.kind === 'solana' ? 'getSlot' : 'eth_blockNumber';
  if (!READ_ONLY.has(method)) throw new Error('read-only methods only');
  let lastErr = 'no endpoint answered';
  for (const endpoint of c.endpoints) {
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 10000);
      const r = await fetchFn(endpoint, { method: 'POST', signal: ctl.signal,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: [] }) });
      clearTimeout(t);
      if (!r.ok) { lastErr = `HTTP ${r.status}`; continue; }
      const j: any = await r.json().catch(() => null);
      const raw = j?.result;
      const block = typeof raw === 'number' ? raw
        : typeof raw === 'string' && raw.startsWith('0x') ? parseInt(raw, 16) : NaN;
      if (!Number.isFinite(block)) { lastErr = 'empty result'; continue; }
      return { id: c.id, label: c.label, state: 'LIVE',
        value: `${c.kind === 'solana' ? 'Slot' : 'Block'} ${block.toLocaleString('en-US')}${c.chainId ? ` · chain ${c.chainId}` : ''}`,
        endpoint, fetchedAt: new Date().toISOString() };
    } catch (e) { lastErr = e instanceof Error ? e.name : 'unknown'; }
  }
  return { id: c.id, label: c.label, state: 'ERROR',
    value: `No keyless endpoint answered (${lastErr}) — NO_DATA, never guessed`,
    endpoint: null, fetchedAt: null };
}
export const fetchAllRpcChains = (fetchFn: typeof fetch = fetch) =>
  Promise.all(RPC_CHAINS.map(c => fetchRpcChain(c, fetchFn)));
