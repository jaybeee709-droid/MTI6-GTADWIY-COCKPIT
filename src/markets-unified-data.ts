/* Markets unified (owner Dec 25 20:26 EST): stocks + crypto
 * TOGETHER. One globe filter, one portfolio/watchlist/search,
 * cross analysis, one paper arena, one tax center.
 * Laws carried: CAN_EXECUTE=false, bots prepare owner approves,
 * EMAIL-ONLY OR NOTHING signups, DEX no-signup wallet seam,
 * verified prices only, UNKNOWN/NO_DATA never $0, source+delay
 * labelled, no fabricated correlation/heatmap cells. */
import { STOCK_SCREENS, TRIBES, taxCsv, type PaperTrade, type TaxLot } from './stocks-world-data';

export const MARKETS_CAN_EXECUTE = false;
export type AssetClass = 'crypto' | 'stock';
export type AssetFilter = 'crypto' | 'stocks' | 'both';
export const filterKinds = (f: AssetFilter): AssetClass[] =>
  f === 'both' ? ['crypto', 'stock'] : f === 'crypto' ? ['crypto'] : ['stock'];

/* ---- unified watchlist / search ---- */
export interface WatchItem { symbol: string; kind: AssetClass; name: string }
export const DEFAULT_UNIFIED_WATCH: WatchItem[] = [
  { symbol: 'BTC', kind: 'crypto', name: 'Bitcoin' },
  { symbol: 'ETH', kind: 'crypto', name: 'Ethereum' },
  { symbol: 'SOL', kind: 'crypto', name: 'Solana' },
  { symbol: 'AAPL', kind: 'stock', name: 'Apple' },
  { symbol: 'NVDA', kind: 'stock', name: 'NVIDIA' },
  { symbol: 'SPY', kind: 'stock', name: 'S&P 500 ETF' },
  { symbol: 'QQQ', kind: 'stock', name: 'Nasdaq-100 ETF' },
];
export const CRYPTO_SEARCH_UNIVERSE: WatchItem[] = [
  ...DEFAULT_UNIFIED_WATCH.filter((w) => w.kind === 'crypto'),
  { symbol: 'XRP', kind: 'crypto', name: 'XRP' },
  { symbol: 'DOGE', kind: 'crypto', name: 'Dogecoin' },
  { symbol: 'ADA', kind: 'crypto', name: 'Cardano' },
  { symbol: 'LINK', kind: 'crypto', name: 'Chainlink' },
  { symbol: 'AVAX', kind: 'crypto', name: 'Avalanche' },
  { symbol: 'DOT', kind: 'crypto', name: 'Polkadot' },
  { symbol: 'MATIC', kind: 'crypto', name: 'Polygon' },
  { symbol: 'UNI', kind: 'crypto', name: 'Uniswap' },
];
export const STOCK_SEARCH_UNIVERSE: WatchItem[] = [
  ...DEFAULT_UNIFIED_WATCH.filter((w) => w.kind === 'stock'),
  { symbol: 'MSFT', kind: 'stock', name: 'Microsoft' },
  { symbol: 'AMZN', kind: 'stock', name: 'Amazon' },
  { symbol: 'GOOGL', kind: 'stock', name: 'Alphabet' },
  { symbol: 'META', kind: 'stock', name: 'Meta' },
  { symbol: 'TSLA', kind: 'stock', name: 'Tesla' },
  { symbol: 'DIA', kind: 'stock', name: 'Dow Jones ETF' },
  { symbol: 'IWM', kind: 'stock', name: 'Russell 2000 ETF' },
];
export interface SearchHit { symbol: string; kind: AssetClass | 'screen'; label: string }
export function unifiedSearch(q: string, cryptoScreens: { id: string; title: string }[]): SearchHit[] {
  const s = q.trim().toUpperCase();
  if (!s) return [];
  const assets = [...CRYPTO_SEARCH_UNIVERSE, ...STOCK_SEARCH_UNIVERSE]
    .filter((w) => w.symbol.includes(s) || w.name.toUpperCase().includes(s))
    .map((w) => ({ symbol: w.symbol, kind: w.kind, label: `${w.symbol} · ${w.name}` }));
  const screens = [
    ...cryptoScreens.map((w) => ({ symbol: w.id, kind: 'screen' as const, label: `★ ${w.title} · crypto work screen` })),
    ...STOCK_SCREENS.map((w) => ({ symbol: w.id, kind: 'screen' as const, label: `★ ${w.title} · stock work screen` })),
  ].filter((h) => h.label.toUpperCase().includes(s));
  return [...assets, ...screens].slice(0, 24);
}

/* ---- unified paper portfolio: allocation + P&L ----
 * Holdings derive ONLY from FILLED_PAPER trades (verified price
 * at fill). Current value needs a fresh verified price per
 * symbol; missing price => value/P&L null (UNKNOWN, never $0). */
export interface UnifiedTrade extends PaperTrade { kind: AssetClass }
export interface Holding {
  symbol: string; kind: AssetClass; qty: number; costUsd: number;
  avgPrice: number | null; valueUsd: number | null; pnlUsd: number | null;
  allocPct: number | null;
}
export function unifiedHoldings(
  trades: UnifiedTrade[],
  prices: Partial<Record<string, number | null>>,
): { holdings: Holding[]; totalCost: number; totalValue: number | null; totalPnl: number | null; byClass: Record<AssetClass, number> } {
  const map = new Map<string, Holding & { boughtQty: number }>();
  for (const t of trades) {
    if (t.status !== 'FILLED_PAPER' || !t.price || t.price <= 0) continue;
    const key = `${t.kind}:${t.symbol}`;
    const h = map.get(key) ?? {
      symbol: t.symbol, kind: t.kind, qty: 0, costUsd: 0, boughtQty: 0,
      avgPrice: null, valueUsd: null, pnlUsd: null, allocPct: null,
    };
    const qty = t.usd / t.price;
    if (t.side === 'BUY') { h.qty += qty; h.costUsd += t.usd; h.boughtQty += qty; }
    else { h.qty -= qty; h.costUsd -= t.usd; }
    map.set(key, h);
  }
  const holdings = [...map.values()].filter((h) => Math.abs(h.qty) > 1e-12).map((h) => {
    const px = prices[h.symbol];
    const valueUsd = px != null && px > 0 ? +(h.qty * px).toFixed(2) : null;
    return {
      symbol: h.symbol, kind: h.kind, qty: +h.qty.toFixed(8),
      costUsd: +h.costUsd.toFixed(2),
      avgPrice: h.boughtQty > 0 ? +(h.costUsd / h.boughtQty).toFixed(4) : null,
      valueUsd,
      pnlUsd: valueUsd === null ? null : +(valueUsd - h.costUsd).toFixed(2),
      allocPct: null,
    } as Holding;
  });
  const totalCost = +holdings.reduce((a, h) => a + h.costUsd, 0).toFixed(2);
  const allPriced = holdings.length > 0 && holdings.every((h) => h.valueUsd !== null);
  const totalValue = allPriced ? +holdings.reduce((a, h) => a + (h.valueUsd ?? 0), 0).toFixed(2) : null;
  const basis = totalValue ?? (totalCost > 0 ? totalCost : null);
  for (const h of holdings) {
    const v = h.valueUsd ?? h.costUsd;
    h.allocPct = basis && basis > 0 ? +((v / basis) * 100).toFixed(1) : null;
  }
  const byClass: Record<AssetClass, number> = { crypto: 0, stock: 0 };
  for (const h of holdings) byClass[h.kind] = +(byClass[h.kind] + (h.valueUsd ?? h.costUsd)).toFixed(2);
  return {
    holdings, totalCost, totalValue,
    totalPnl: totalValue === null ? null : +(totalValue - totalCost).toFixed(2),
    byClass,
  };
}

/* ---- cross analysis: correlation only from two REAL aligned
 * series (>=8 paired points); otherwise null => NO_DATA. ---- */
export function correlation(a: number[], b: number[]): number | null {
  const n = Math.min(a.length, b.length);
  if (n < 8) return null;
  const x = a.slice(-n); const y = b.slice(-n);
  if (x.some((v) => !Number.isFinite(v)) || y.some((v) => !Number.isFinite(v))) return null;
  const mx = x.reduce((s, v) => s + v, 0) / n;
  const my = y.reduce((s, v) => s + v, 0) / n;
  let num = 0; let dx = 0; let dy = 0;
  for (let i = 0; i < n; i += 1) {
    num += (x[i] - mx) * (y[i] - my);
    dx += (x[i] - mx) ** 2; dy += (y[i] - my) ** 2;
  }
  if (dx === 0 || dy === 0) return null;
  return +(num / Math.sqrt(dx * dy)).toFixed(3);
}
export const corrLabel = (c: number | null): string =>
  c === null ? 'NO_DATA — needs both real histories aligned'
    : Math.abs(c) >= 0.7 ? 'strong' : Math.abs(c) >= 0.4 ? 'moderate'
      : Math.abs(c) >= 0.2 ? 'weak' : 'little/no linear link';

/* Risk heatmap cells: change% only when a verified quote gave it;
 * null stays NO_DATA grey, never coloured as 0%. */
export interface HeatCell { symbol: string; kind: AssetClass; changePct: number | null; source: string }
export const heatTone = (c: number | null): string =>
  c === null ? '#334155' : c >= 2 ? '#15803D' : c > 0 ? '#166534'
    : c <= -2 ? '#B91C1C' : c < 0 ? '#7F1D1D' : '#475569';

export const SECTOR_PAIRS: { stock: string; crypto: string; note: string }[] = [
  { stock: 'Technology (QQQ/NVDA)', crypto: 'L1/L2 platforms (ETH/SOL)', note: 'Risk-on tech beta both sides' },
  { stock: 'Financials (banks/brokers)', crypto: 'DeFi (UNI/LINK)', note: 'Rates + credit conditions' },
  { stock: 'Energy (oil/gas)', crypto: 'Mining / PoW (BTC)', note: 'Power cost link' },
  { stock: 'Gold / defensives (DIA)', crypto: 'BTC store-of-value claim', note: 'Flight-to-safety test' },
];

/* ---- unified paper arena: STAR + 12 Tribes, both classes ---- */
export interface ArenaRow {
  bot: string; cryptoUsd: number; stockUsd: number; filled: number;
  pending: number; pnlUsd: number | null;
}
export function unifiedArena(
  trades: UnifiedTrade[],
  prices: Partial<Record<string, number | null>>,
): ArenaRow[] {
  const bots = ['STAR', ...TRIBES];
  return bots.map((bot) => {
    const mine = trades.filter((t) => t.bot === bot);
    const filled = mine.filter((t) => t.status === 'FILLED_PAPER');
    const sum = (k: AssetClass) => +filled.filter((t) => t.kind === k)
      .reduce((a, t) => a + (t.side === 'BUY' ? t.usd : -t.usd), 0).toFixed(2);
    const { totalPnl } = unifiedHoldings(mine, prices);
    return {
      bot, cryptoUsd: sum('crypto'), stockUsd: sum('stock'),
      filled: filled.length,
      pending: mine.filter((t) => t.status === 'PENDING_NO_DATA').length,
      pnlUsd: filled.length ? totalPnl : null,
    };
  }).sort((a, b) => (b.pnlUsd ?? -Infinity) - (a.pnlUsd ?? -Infinity)
    || b.filled - a.filled);
}

/* ---- unified tax: 1099-B (stocks) + 1099-DA (crypto) together ---- */
export const unifiedTaxCsv = (lots: TaxLot[]): string => taxCsv(lots);
export const taxFormFor = (kind: AssetClass): string =>
  kind === 'stock' ? '1099-B' : '1099-DA';

export function marketsUnifiedProblems(): string[] {
  const p: string[] = [];
  if (MARKETS_CAN_EXECUTE !== false) p.push('CAN_EXECUTE');
  if (correlation([1, 2, 3], [1, 2, 3]) !== null) p.push('corr short series must be NO_DATA');
  const empty = unifiedHoldings([], {});
  if (empty.totalValue !== null || empty.totalPnl !== null) p.push('empty portfolio must be UNKNOWN');
  if (unifiedArena([], {}).length !== 13) p.push('arena roster STAR+12');
  return p;
}
