/* DEX depth observation (Daniel 2026-12-12: keep building 58 DEX
 * screens). Keyless public read-only sources probed live
 * 2026-12-12: DexScreener token-pairs, GeckoTerminal Base pools,
 * Paraswap/KyberSwap/CoW/Velora/OpenOcean quote lanes (all five, compared),
 * Jupiter quote + Raydium pools, Curve main pools, dYdX indexer
 * perpetual markets, public RPC gas, Honeypot.is.
 * Observation only: no account, key, signing, order, or execution.
 * A quote is not a trade; liquidity/reserve is source-reported and
 * is not a slippage guarantee for any size; funding is not a
 * return; UNKNOWN/NO_DATA honest, never zero-filled. */
import { governed, fetchJson, fetchJsonPost, isRecord, type Observation } from './live-data-core';

export interface DexDepthRow { label: string; value: string; detail?: string }
export type DexDepthKind =
  | 'pairs' | 'pools' | 'quotes' | 'solana' | 'curve'
  | 'dydx' | 'gas' | 'safety';

export const DEXDEPTH_KINDS: DexDepthKind[] = [
  'pairs', 'pools', 'quotes', 'solana', 'curve', 'dydx', 'gas', 'safety',
];

/** CW-6 screens (live elsewhere) that also mount DEX depth. */
export const DEXDEPTH_CW6: Record<string, DexDepthKind> = {
  perpetuals: 'dydx',
  futures: 'dydx',
  'margin-leverage': 'dydx',
};

const TTL = 2 * 60 * 1000;
const n = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v
  : typeof v === 'string' && v.trim() && Number.isFinite(Number(v)) ? Number(v) : null;
const usd = (v: number | null) =>
  v === null ? 'UNKNOWN' : '$' + v.toLocaleString('en-US', { maximumFractionDigits: 2 });
const pct = (v: number | null) => (v === null ? 'UNKNOWN' : `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`);

const BASE_USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const BASE_WETH = '0x4200000000000000000000000000000000000006';

async function rpc(url: string, method: string, params: unknown[]): Promise<string | null> {
  try {
    const j = (await fetchJsonPost(url, { jsonrpc: '2.0', id: 1, method, params })) as any;
    return typeof j?.result === 'string' ? j.result : null;
  } catch { return null; }
}

export function fetchDexDepth(kind: DexDepthKind): Promise<Observation<DexDepthRow[]>> {
  return governed<DexDepthRow[]>(`dexdepth:${kind}`, TTL, ['keyless public read-only'], async () => {
    let rows: DexDepthRow[] = [];
    let source = '';

    if (kind === 'pairs') {
      source = 'DexScreener Base WETH token-pairs (keyless)';
      const d = await fetchJson(`https://api.dexscreener.com/token-pairs/v1/base/${BASE_WETH}`);
      if (Array.isArray(d)) {
        rows = d
          .filter((p: any) => n(p?.liquidity?.usd) !== null)
          .sort((a: any, b: any) => (n(b.liquidity.usd) ?? 0) - (n(a.liquidity.usd) ?? 0))
          .slice(0, 8)
          .map((p: any) => ({
            label: `${p.baseToken?.symbol ?? '?'}/${p.quoteToken?.symbol ?? '?'} · ${p.dexId ?? 'dex UNKNOWN'}`,
            value: `liq ${usd(n(p.liquidity?.usd))}`,
            detail: `price ${usd(n(p.priceUsd))} · 24h vol ${usd(n(p.volume?.h24))} · 24h txns ${(n(p.txns?.h24?.buys) ?? 0) + (n(p.txns?.h24?.sells) ?? 0)} · 24h ${pct(n(p.priceChange?.h24))} · source-reported liquidity, not a slippage guarantee`,
          }));
      }
    } else if (kind === 'pools') {
      source = 'GeckoTerminal Base pools (keyless)';
      const d: any = await fetchJson('https://api.geckoterminal.com/api/v2/networks/base/pools?page=1');
      const list = Array.isArray(d?.data) ? d.data : [];
      rows = list
        .map((p: any) => p?.attributes)
        .filter((a: any) => a && n(a.reserve_in_usd) !== null)
        .sort((a: any, b: any) => (n(b.reserve_in_usd) ?? 0) - (n(a.reserve_in_usd) ?? 0))
        .slice(0, 8)
        .map((a: any) => ({
          label: String(a.name ?? 'pool'),
          value: `reserve ${usd(n(a.reserve_in_usd))}`,
          detail: `24h vol ${usd(n(a.volume_usd?.h24))} · 24h txns ${(n(a.transactions?.h24?.buys) ?? 0) + (n(a.transactions?.h24?.sells) ?? 0)} · 24h ${pct(n(a.price_change_percentage?.h24))} · reserve is not executable depth for a given size`,
        }));
    } else if (kind === 'quotes') {
      source = 'Paraswap + KyberSwap + CoW + Velora + OpenOcean quote lanes, Base 10 USDC→WETH (keyless, quote-only)';
      const amt = '10000000'; // 10 USDC (6dp) — Daniel's $10 default size
      const lanes: { name: string; out: number | null; detail: string }[] = [];
      const settled = await Promise.allSettled([
        fetchJson(`https://api.paraswap.io/prices?srcToken=${BASE_USDC}&destToken=${BASE_WETH}&amount=${amt}&srcDecimals=6&destDecimals=18&side=SELL&network=8453`),
        fetchJson(`https://aggregator-api.kyberswap.com/base/api/v1/routes?tokenIn=${BASE_USDC}&tokenOut=${BASE_WETH}&amountIn=${amt}`),
        fetchJsonPost('https://api.cow.fi/base/api/v1/quote', {
          sellToken: BASE_USDC, buyToken: BASE_WETH,
          from: '0x0000000000000000000000000000000000000000',
          receiver: '0x0000000000000000000000000000000000000000',
          sellAmountBeforeFee: amt, kind: 'sell', signingScheme: 'eip712',
        }),
        fetchJson(`https://api.velora.xyz/prices?srcToken=${BASE_USDC}&destToken=${BASE_WETH}&amount=${amt}&network=8453`),
        // OpenOcean v4 /quote only (never /swap); amountDecimals = raw amount; no account/referrer.
        fetchJson(`https://open-api.openocean.finance/v4/base/quote?inTokenAddress=${BASE_USDC}&outTokenAddress=${BASE_WETH}&amountDecimals=${amt}`),
      ]);
      const names = ['Paraswap', 'KyberSwap', 'CoW Swap', 'Velora', 'OpenOcean'];
      settled.forEach((r, i) => {
        let out: number | null = null;
        let detail = 'lane did not answer — UNKNOWN, never zero';
        if (r.status === 'fulfilled' && isRecord(r.value)) {
          const v: any = r.value;
          const raw = v.priceRoute?.destAmount ?? v.data?.routeSummary?.amountOut ?? v.quote?.buyAmount ?? v.data?.outAmount;
          if (typeof raw === 'string') {
            try { out = Number(BigInt(raw)) / 1e18; } catch { out = null; }
          }
          const gas = n(v.priceRoute?.gasCostUSD) ?? n(v.data?.routeSummary?.gasUsd);
          if (out !== null) detail = `quote-only, not a trade · gas ${gas === null ? 'UNKNOWN' : usd(gas)}${names[i] === 'CoW Swap' ? ' · CoW sell amount is after its fee' : ''}`;
        }
        lanes.push({ name: names[i], out, detail });
      });
      rows = lanes.map((l) => ({
        label: l.name,
        value: l.out === null ? 'NO_DATA' : `${l.out.toFixed(6)} WETH`,
        detail: l.detail,
      }));
      const outs = lanes.map((l) => l.out).filter((x): x is number => x !== null);
      if (outs.length >= 2) {
        const hi = Math.max(...outs), lo = Math.min(...outs);
        rows.push({
          label: 'Observed quote range (all lanes)',
          value: `${(((hi - lo) / hi) * 10000).toFixed(1)} bps`,
          detail: 'arithmetic range across simultaneous quotes only — not an executable spread, not arbitrage profit, no lane is recommended',
        });
      }
    } else if (kind === 'solana') {
      source = 'Jupiter quote 10 USDC→SOL + Raydium pools (keyless, quote-only)';
      const [jup, ray] = await Promise.allSettled([
        fetchJson('https://lite-api.jup.ag/swap/v1/quote?inputMint=EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v&outputMint=So11111111111111111111111111111111111111112&amount=10000000&slippageBps=50'),
        fetchJson('https://api-v3.raydium.io/pools/info/list?poolType=all&poolSortField=liquidity&sortType=desc&pageSize=5&page=1'),
      ]);
      if (jup.status === 'fulfilled' && isRecord(jup.value)) {
        const v: any = jup.value;
        const out = typeof v.outAmount === 'string' ? Number(BigInt(v.outAmount)) / 1e9 : null;
        const route = Array.isArray(v.routePlan)
          ? v.routePlan.map((r: any) => r?.swapInfo?.label).filter(Boolean).join(' → ') : '';
        if (out !== null) rows.push({
          label: 'Jupiter 10 USDC→SOL',
          value: `${out.toFixed(6)} SOL`,
          detail: `quote-only, no transaction built · price impact ${v.priceImpactPct ?? 'UNKNOWN'}% (source-reported)${route ? ` · route ${route}` : ''}`,
        });
      }
      if (ray.status === 'fulfilled' && isRecord(ray.value)) {
        const list = (ray.value as any)?.data?.data;
        if (Array.isArray(list)) for (const p of list.slice(0, 5)) {
          rows.push({
            label: `Raydium ${p.mintA?.symbol ?? '?'}/${p.mintB?.symbol ?? '?'}`,
            value: `TVL ${usd(n(p.tvl))}`,
            detail: `24h vol ${usd(n(p.day?.volume))} · pool context only, APR fields not carried as a return claim`,
          });
        }
      }
    } else if (kind === 'curve') {
      source = 'Curve main pools, Ethereum (keyless)';
      const d: any = await fetchJson('https://api.curve.finance/api/getPools/ethereum/main');
      const list = Array.isArray(d?.data?.poolData) ? d.data.poolData : [];
      rows = list
        .filter((p: any) => n(p?.usdTotal) !== null)
        .sort((a: any, b: any) => (n(b.usdTotal) ?? 0) - (n(a.usdTotal) ?? 0))
        .slice(0, 8)
        .map((p: any) => ({
          label: String(p.name ?? 'Curve pool'),
          value: usd(n(p.usdTotal)),
          detail: `coins ${Array.isArray(p.coins) ? p.coins.map((c: any) => `${c.symbol} ${usd(n(c.usdPrice))}`).join(' · ') : 'UNKNOWN'} · pool total is source-reported, not a redemption guarantee`,
        }));
    } else if (kind === 'dydx') {
      source = 'dYdX indexer perpetual markets (keyless, observation only)';
      const d: any = await fetchJson('https://indexer.dydx.trade/v4/perpetualMarkets');
      const markets = isRecord(d?.markets) ? Object.values(d.markets) : [];
      rows = (markets as any[])
        .filter((m) => m?.status === 'ACTIVE' && n(m.volume24H) !== null)
        .sort((a, b) => (n(b.volume24H) ?? 0) - (n(a.volume24H) ?? 0))
        .slice(0, 8)
        .map((m) => ({
          label: String(m.ticker ?? 'market'),
          value: `oracle ${usd(n(m.oraclePrice))}`,
          detail: `24h vol ${usd(n(m.volume24H))} · open interest ${m.openInterest ?? 'UNKNOWN'} (base units) · next funding ${m.nextFundingRate ?? 'UNKNOWN'} · funding is a cost/transfer, not a return · no position held`,
        }));
    } else if (kind === 'gas') {
      source = 'Public RPC eth_gasPrice + eth_blockNumber (keyless)';
      const eps: [string, string][] = [
        ['Ethereum', 'https://ethereum-rpc.publicnode.com'],
        ['Base', 'https://mainnet.base.org'],
        ['Base PublicNode', 'https://base-rpc.publicnode.com'],
      ];
      for (const [label, url] of eps) {
        const [gasHex, blockHex] = await Promise.all([
          rpc(url, 'eth_gasPrice', []), rpc(url, 'eth_blockNumber', []),
        ]);
        rows.push({
          label,
          value: gasHex ? `${(Number(BigInt(gasHex)) / 1e9).toFixed(3)} gwei` : 'UNREACHABLE',
          detail: blockHex
            ? `block ${Number(BigInt(blockHex)).toLocaleString('en-US')} · gas price is a network observation, not a transaction cost quote`
            : 'probe failed — UNKNOWN, never zero',
        });
      }
    } else if (kind === 'safety') {
      source = 'Honeypot.is simulation, Base WETH + USDC (keyless)';
      for (const [sym, addr] of [['WETH', BASE_WETH], ['USDC', BASE_USDC]] as const) {
        try {
          const d: any = await fetchJson(`https://api.honeypot.is/v2/IsHoneypot?address=${addr}&chainID=8453`);
          const hp = d?.honeypotResult?.isHoneypot;
          rows.push({
            label: `${sym} (Base)`,
            value: typeof hp === 'boolean' ? (hp ? 'HONEYPOT FLAGGED' : 'no honeypot flag') : 'UNKNOWN',
            detail: `risk ${d?.summary?.risk ?? 'UNKNOWN'} · buy tax ${n(d?.simulationResult?.buyTax) ?? 'UNKNOWN'} · sell tax ${n(d?.simulationResult?.sellTax) ?? 'UNKNOWN'} · simulation observation, never a SAFE verdict`,
          });
        } catch {
          rows.push({ label: `${sym} (Base)`, value: 'NO_DATA', detail: 'Honeypot.is did not answer — UNKNOWN, never zero' });
        }
      }
    }

    return rows.length
      ? { value: rows, source, note: 'Keyless public read-only DEX observation at fetch time. No execution.' }
      : null;
  });
}
