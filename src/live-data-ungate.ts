/* Ungate live observation (Daniel ruling 2026-12-12: proceed despite
 * check; CEX OBSERVATION ONLY; ai-compute/modular = lens B;
 * identity/gamefi/socialfi gate LIFTED by owner ruling 2026-12-14
 * ("Open all three gated screens"); wallet read-only).
 * Keyless public read-only sources only. No account, key, signing,
 * execution, score, or invented figure. UNKNOWN/NO_DATA honest. */
import { governed, fetchJson, fetchJsonPost, isRecord, type Observation } from './live-data-core';

export interface UngateRow { label: string; value: string; detail?: string }
export type UngateKind =
  | 'prediction' | 'oracle' | 'insurance' | 'rwa' | 'nftfi' | 'depin'
  | 'validators' | 'nodes' | 'rpc' | 'security' | 'flash-loans' | 'cex'
  | 'ai-lens' | 'modular-lens' | 'identity' | 'gamefi' | 'socialfi';

const TTL = 5 * 60 * 1000;
const s = (v: unknown): string | null => typeof v === 'string' && v ? v : typeof v === 'number' && Number.isFinite(v) ? String(v) : null;
const n = (v: unknown): number | null => typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() && Number.isFinite(Number(v)) ? Number(v) : null;
const usd = (v: number | null) => v === null ? 'UNKNOWN' : '$' + v.toLocaleString('en-US', { maximumFractionDigits: 2 });

async function llamaCategory(cats: string[]): Promise<UngateRow[]> {
  const data = await fetchJson('https://api.llama.fi/protocols');
  if (!Array.isArray(data)) return [];
  return data.filter((p) => isRecord(p) && cats.includes(String(p.category)))
    .sort((a, b) => (n((b as any).tvl) ?? 0) - (n((a as any).tvl) ?? 0)).slice(0, 8)
    .map((p: any) => ({ label: String(p.name), value: `TVL ${usd(n(p.tvl))}`, detail: `${p.category} · ${Array.isArray(p.chains) ? p.chains.slice(0, 3).join(', ') : 'chain UNKNOWN'} · protocol-reported context, not reserve/eligibility proof` }));
}

async function rpcCall(url: string, method: string, params: unknown[]): Promise<string | null> {
  try {
    const j = await fetchJsonPost(url, { jsonrpc: '2.0', id: 1, method, params }) as any;
    return typeof j?.result === 'string' ? j.result : null;
  } catch { return null; }
}

export function fetchUngate(kind: UngateKind): Promise<Observation<UngateRow[]>> {
  return governed<UngateRow[]>(`ungate:${kind}`, TTL, ['keyless public read-only'], async () => {
    let rows: UngateRow[] = []; let source = '';
    if (kind === 'prediction') {
      source = 'Polymarket Gamma (keyless)';
      const d = await fetchJson('https://gamma-api.polymarket.com/markets?limit=8&active=true&closed=false&order=volume24hr&ascending=false');
      if (Array.isArray(d)) rows = d.slice(0, 8).map((m: any) => {
        let prices: unknown = null; try { prices = JSON.parse(m.outcomePrices ?? 'null'); } catch {}
        const p = Array.isArray(prices) ? n(prices[0]) : null;
        return { label: String(m.question ?? 'Market'), value: p === null ? 'price UNKNOWN' : `Yes ${(p * 100).toFixed(1)}¢`, detail: `24h vol ${usd(n(m.volume24hr))} · market price, NOT probability truth` };
      });
    } else if (kind === 'cex') {
      source = 'Coinbase + Kraken + Binance public tickers (observation only)';
      const [cb, kr, bn] = await Promise.allSettled([
        fetchJson('https://api.exchange.coinbase.com/products/BTC-USD/ticker'),
        fetchJson('https://api.kraken.com/0/public/Ticker?pair=XBTUSD'),
        fetchJson('https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT'),
      ]);
      if (cb.status === 'fulfilled' && isRecord(cb.value)) rows.push({ label: 'Coinbase BTC-USD', value: usd(n(cb.value.price)), detail: 'public ticker · no account/key/order' });
      if (kr.status === 'fulfilled' && isRecord(kr.value) && isRecord(kr.value.result)) { const v: any = Object.values(kr.value.result)[0]; rows.push({ label: 'Kraken XBT/USD', value: usd(n(v?.c?.[0])), detail: 'public ticker · observation only' }); }
      if (bn.status === 'fulfilled' && isRecord(bn.value)) rows.push({ label: 'Binance BTCUSDT', value: usd(n(bn.value.price)), detail: 'public data-api · USDT pair, not USD · observation only' });
    } else if (kind === 'validators') {
      source = 'PublicNode Ethereum Beacon API (keyless)';
      const d: any = await fetchJson('https://ethereum-beacon-api.publicnode.com/eth/v1/beacon/states/finalized/finality_checkpoints');
      const f = d?.data?.finalized, c = d?.data?.current_justified;
      if (f) rows = [
        { label: 'Finalized epoch', value: String(f.epoch), detail: String(f.root ?? '') },
        { label: 'Current justified epoch', value: String(c?.epoch ?? 'UNKNOWN'), detail: 'finality observation only — no per-validator uptime/slashing claim' },
      ];
    } else if (kind === 'oracle') {
      source = 'Chainlink ETH/USD latestRoundData via public RPC eth_call';
      const r = await rpcCall('https://ethereum-rpc.publicnode.com', 'eth_call', [{ to: '0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419', data: '0xfeaf968c' }, 'latest']);
      if (r && r.length >= 2 + 64 * 5) {
        const words = [0,1,2,3,4].map(i => BigInt('0x' + r.slice(2 + i * 64, 2 + (i + 1) * 64)));
        const answer = Number(words[1]) / 1e8, updated = Number(words[3]);
        rows = [{ label: 'Chainlink ETH/USD', value: usd(answer), detail: `round ${words[0]} · updated ${new Date(updated * 1000).toISOString()} · age ${Math.max(0, Math.round(Date.now()/1000 - updated))}s vs feed heartbeat (check feed docs)` }];
      }
    } else if (kind === 'flash-loans') {
      source = 'Balancer Vault WETH balanceOf eth_call (read-only)';
      const r = await rpcCall('https://ethereum-rpc.publicnode.com', 'eth_call', [{ to: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', data: '0x70a08231000000000000000000000000ba12222222228d8ba445958a75a0704d566bf2c8' }, 'latest']);
      if (r && r !== '0x') { const weth = Number(BigInt(r)) / 1e18; rows = [{ label: 'Balancer Vault WETH held', value: `${weth.toLocaleString('en-US',{maximumFractionDigits:2})} WETH`, detail: 'vault balance context for flash-loan liquidity · flashLoan never called · EXECUTE not in ladder' }]; }
    } else if (kind === 'insurance') {
      source = 'Nexus Mutual public capacity API (keyless)';
      const d = await fetchJson('https://api.nexusmutual.io/v2/capacity');
      if (Array.isArray(d)) rows = d.filter((x: any) => Array.isArray(x.availableCapacity) && x.availableCapacity.some((a: any) => n(a.amount) && n(a.amount)! > 0)).slice(0, 8)
        .map((x: any) => ({ label: `Product ${x.productId}`, value: x.availableCapacity.map((a: any) => `${a.asset?.symbol ?? '?'} ${a.amount}`).join(' · '), detail: 'available capacity ≠ TVL/eligibility · buying is KYC, observation only' }));
    } else if (kind === 'rwa') { source = 'DefiLlama Protocols category RWA (keyless)'; rows = await llamaCategory(['RWA']); }
    else if (kind === 'nftfi') { source = 'DefiLlama Protocols category NFT Lending (keyless)'; rows = await llamaCategory(['NFT Lending']); }
    else if (kind === 'depin' || kind === 'ai-lens') { source = 'DefiLlama Protocols category DePIN (keyless)'; rows = await llamaCategory(['DePIN']); if (kind === 'ai-lens') rows = rows.map(r => ({ ...r, detail: 'AI-compute LENS over DePIN major (ruling B) · ' + (r.detail ?? '') })); }
    else if (kind === 'gamefi') { source = 'DefiLlama Protocols category Gaming (keyless, probed 2026-12-14: HTTP 200, CORS *, 97 rows, limits UNKNOWN)'; rows = await llamaCategory(['Gaming']); rows = rows.map(r => ({ ...r, detail: (r.detail ?? '') + ' · game-economy protocol context, not player activity or rewards truth' })); }
    else if (kind === 'socialfi') { source = 'DefiLlama Protocols category SoFi (keyless, probed 2026-12-14: HTTP 200, CORS *, 86 rows, limits UNKNOWN)'; rows = await llamaCategory(['SoFi']); rows = rows.map(r => ({ ...r, detail: (r.detail ?? '') + ' · social-economy protocol context, not follower counts or a social feed' })); }
    else if (kind === 'identity') {
      source = 'DefiLlama Protocols category Identity & Reputation + Snapshot space registry (keyless, probed 2026-12-14)';
      rows = await llamaCategory(['Identity & Reputation']);
      rows = rows.map(r => ({ ...r, detail: (r.detail ?? '') + ' · identity-protocol context; null TVL reads UNKNOWN, never zero; not personhood proof' }));
      try {
        const d: any = await fetchJsonPost('https://hub.snapshot.org/graphql', { query: '{ spaces(first:5, orderBy:"created", orderDirection:desc){ id name network followersCount } }' });
        const spaces = d?.data?.spaces;
        if (Array.isArray(spaces)) for (const sp of spaces.slice(0, 5))
          rows.push({ label: `Snapshot space ${sp.id}`, value: String(sp.name ?? 'name UNKNOWN'), detail: `ENS-anchored governance-space identity as recorded by Snapshot · network ${sp.network ?? 'UNKNOWN'} · space existence, not personhood` });
      } catch { /* identity category leg stands; space leg NO_DATA, never invented */ }
    }
    else if (kind === 'modular-lens') {
      source = 'DefiLlama Chains (keyless) — modular/L2 lens';
      const d = await fetchJson('https://api.llama.fi/v2/chains');
      if (Array.isArray(d)) rows = d.filter((c: any) => /arbitrum|optimism|base|zksync|starknet|scroll|linea|mantle|blast/i.test(String(c.name))).slice(0, 8)
        .map((c: any) => ({ label: String(c.name), value: `TVL ${usd(n(c.tvl))}`, detail: 'L2/modular LENS (ruling B) · architecture property, not a canonical major' }));
    } else if (kind === 'nodes' || kind === 'rpc') {
      source = 'Measured public RPC probes (eth_blockNumber)';
      const eps: [string, string][] = [['Ethereum PublicNode','https://ethereum-rpc.publicnode.com'],['Base','https://mainnet.base.org'],['Base PublicNode','https://base-rpc.publicnode.com']];
      for (const [label, url] of eps) { const t0 = Date.now(); const r = await rpcCall(url, 'eth_blockNumber', []); rows.push({ label, value: r ? `block ${Number(BigInt(r)).toLocaleString()}` : 'UNREACHABLE', detail: r ? `measured ${Date.now()-t0}ms this device · dimensions, no score` : 'probe failed — UNKNOWN, never zero' }); }
    } else if (kind === 'security') {
      source = 'GoPlus token security — USDC contract (keyless)';
      const addr = '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48';
      const d: any = await fetchJson(`https://api.gopluslabs.io/api/v1/token_security/1?contract_addresses=${addr}`);
      const v = d?.result?.[addr];
      if (isRecord(v)) rows = ['is_honeypot','is_mintable','is_proxy','is_open_source','owner_change_balance'].map(k => ({ label: k, value: v[k] === undefined || v[k] === null ? 'UNKNOWN' : String(v[k]), detail: 'flag individually · null=UNKNOWN · never a SAFE verdict/score' }));
    }
    return rows.length ? { value: rows, source, note: 'Keyless public read-only observation at fetch time. No execution.' } : null;
  });
}

export const UNGATE_KINDS: UngateKind[] = ['prediction','oracle','insurance','rwa','nftfi','depin','validators','nodes','rpc','security','flash-loans','cex','ai-lens','modular-lens','identity','gamefi','socialfi'];
