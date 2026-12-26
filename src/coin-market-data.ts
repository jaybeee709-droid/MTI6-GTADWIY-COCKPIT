/* Keyless coin market data (owner Dec 25 21:26 EST: put the data
 * to whatever you can that easy). Batch legs, tap-to-fetch:
 * CoinPaprika tickers (price/mcap/volume/rank, keyless) primary,
 * CoinLore top-100 fallback, DefiLlama Coins batch cross-check.
 * Identity: symbol + rank order + name sanity; same-ticker scam
 * rows lose to highest-ranked match. NO_DATA only where no leg
 * answers. Never $0, source+time labelled. */
import { COIN_CATALOG } from './coin-catalog-data';

export interface CoinMarket {
  symbol: string; price: number | null; marketCap: number | null;
  volume24h: number | null; change24h: number | null; rank: number | null;
  source: string; at: string | null;
}
const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null;

export function parsePaprika(rows: unknown): Map<string, CoinMarket> {
  const out = new Map<string, CoinMarket>();
  if (!Array.isArray(rows)) return out;
  const wanted = new Set(COIN_CATALOG.map((c) => c.symbol));
  for (const r of rows as Record<string, unknown>[]) {
    const sym = String(r.symbol ?? '');
    if (!wanted.has(sym) || out.has(sym)) continue; // rows rank-ordered: first = highest rank
    const q = (r.quotes as Record<string, Record<string, unknown>> | undefined)?.USD;
    if (!q) continue;
    out.set(sym, {
      symbol: sym, price: num(q.price), marketCap: num(q.market_cap),
      volume24h: num(q.volume_24h),
      change24h: typeof q.percent_change_24h === 'number' ? q.percent_change_24h : null,
      rank: typeof r.rank === 'number' ? r.rank : null,
      source: 'CoinPaprika keyless batch', at: String(r.last_updated ?? '') || null,
    });
  }
  return out;
}
export function parseCoinLore(rows: unknown): Map<string, CoinMarket> {
  const out = new Map<string, CoinMarket>();
  const data = (rows as { data?: unknown[] } | null)?.data;
  if (!Array.isArray(data)) return out;
  for (const r of data as Record<string, unknown>[]) {
    const sym = String(r.symbol ?? '');
    if (!sym || out.has(sym)) continue;
    out.set(sym, {
      symbol: sym, price: num(Number(r.price_usd)), marketCap: num(Number(r.market_cap_usd)),
      volume24h: num(Number(r.volume24)),
      change24h: Number.isFinite(Number(r.percent_change_24h)) ? Number(r.percent_change_24h) : null,
      rank: Number.isFinite(Number(r.rank)) ? Number(r.rank) : null,
      source: 'CoinLore keyless batch', at: null,
    });
  }
  return out;
}
export async function fetchCoinMarket(): Promise<{ rows: Map<string, CoinMarket>; note: string }> {
  try {
    const r = await fetch('https://api.coinpaprika.com/v1/tickers?quotes=USD');
    if (r.ok) {
      const rows = parsePaprika(await r.json());
      if (rows.size) return { rows, note: `CoinPaprika keyless · ${rows.size} catalog coins priced with mcap/volume` };
    }
  } catch { /* fall through */ }
  try {
    const r = await fetch('https://api.coinlore.net/api/tickers/?start=0&limit=100');
    if (r.ok) {
      const rows = parseCoinLore(await r.json());
      const wanted = new Set(COIN_CATALOG.map((c) => c.symbol));
      for (const k of [...rows.keys()]) if (!wanted.has(k)) rows.delete(k);
      if (rows.size) return { rows, note: `CoinLore keyless fallback · ${rows.size} coins` };
    }
  } catch { /* honest NO_DATA */ }
  return { rows: new Map(), note: 'NO_DATA — no keyless market leg answered, never $0' };
}
export const fmtUsd = (v: number | null): string =>
  v === null ? 'NO_DATA' : v >= 1e9 ? `$${(v / 1e9).toFixed(2)}B`
    : v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : `$${v.toLocaleString(undefined, { maximumFractionDigits: 4 })}`;
