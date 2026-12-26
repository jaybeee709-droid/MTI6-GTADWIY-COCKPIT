/* Paper fixed-time HIGHER/LOWER arena (owner Dec 25 20:58-21:01 EST).
 * Pocket-Option-style timed direction, PAPER ONLY inside MTI6.
 * Real binary/fixed-time for US retail is lawful only on CFTC/SEC
 * regulated venues; offshore house-counterparty venues (Pocket Option
 * CFTC RED List) are catalogued NO_LINK_NO_ROUTE. CAN_EXECUTE=false.
 * Settlement only on verified price at expiry; no feed = VOID, never
 * invented. Payout math honest: house edge + break-even shown. */
import { COIN_CATALOG } from './coin-catalog-data';
export const FT_CAN_EXECUTE = false;
export type FtClass = 'crypto'|'stock'|'etf'|'index'|'fx'|'commodity'|'bond';
export interface FtAsset { symbol: string; name: string; cls: FtClass; feed: 'crypto-chain'|'finnhub'|'frankfurter-daily'|'NO_DATA'; note: string }
const A = (symbol: string, name: string, cls: FtClass, feed: FtAsset['feed'], note = ''): FtAsset => ({ symbol, name, cls, feed, note });
export const FT_ASSETS: FtAsset[] = [
  /* Bright only CATALOGUED + keyless leg; unverified/distressed/
   * NO_DATA coins stay listed faded inert (owner Dec 26). */
  ...COIN_CATALOG.filter((c) => c.status !== 'AVOID_SCAM' && c.cat !== 'stablecoin')
    .map((c) => A(c.symbol, c.name, 'crypto',
      c.status === 'CATALOGUED' && c.priceLeg === 'keyless-chain' ? 'crypto-chain' : 'NO_DATA',
      (c.status === 'CATALOGUED' && c.priceLeg === 'keyless-chain' ? 'keyless chain, source+time' : `faded OFF — ${c.status}, no wired feed`)
      + (c.flags ? ' · ' + c.flags : ''))),
  ...[['AAPL','Apple'],['MSFT','Microsoft'],['NVDA','NVIDIA'],['AMZN','Amazon'],['GOOGL','Alphabet'],['META','Meta'],['TSLA','Tesla']]
    .map(([s,n]) => A(s, n, 'stock', 'finnhub', 'Finnhub gateway, delay labelled')),
  // ETFs incl crypto spot, index, sector, bond, commodity (owner: ETF too)
  ...[['SPY','S&P 500 ETF'],['QQQ','Nasdaq-100 ETF'],['DIA','Dow ETF'],['IWM','Russell 2000 ETF'],['VTI','Total Market ETF'],
      ['XLK','Tech Sector ETF'],['XLF','Financials ETF'],['XLE','Energy ETF'],['XLV','Health ETF'],['SMH','Semiconductor ETF'],
      ['AGG','US Bond ETF'],['TLT','Long Treasury ETF'],['SGOV','T-Bill ETF'],['HYG','High Yield Bond ETF'],
      ['GLD','Gold ETF'],['SLV','Silver ETF'],['USO','Oil ETF (futures-roll flagged)'],
      ['IBIT','Bitcoin Spot ETF'],['FBTC','Bitcoin Spot ETF'],['ETHA','Ethereum Spot ETF'],['FETH','Ethereum Spot ETF'],
      ['SCHD','Dividend ETF'],['VEA','Intl Developed ETF'],['VWO','Emerging ETF']]
    .map(([s,n]) => A(s, n, 'etf', 'finnhub', 'ETF quote via Finnhub; holdings/fees/yield NO_DATA until sourced')),
  A('SPX','S&P 500 Index','index','NO_DATA','direct index NO_DATA — use SPY proxy labelled'),
  A('NDX','Nasdaq-100 Index','index','NO_DATA','direct index NO_DATA — use QQQ proxy labelled'),
  A('EURUSD','Euro / USD','fx','frankfurter-daily','ECB daily reference only — 1d expiry honest'),
  A('GBPUSD','Pound / USD','fx','frankfurter-daily','ECB daily reference only'),
  A('XAU','Gold spot','commodity','NO_DATA','spot NO_DATA — GLD ETF proxy labelled'),
  A('WTI','Crude oil','commodity','NO_DATA','spot NO_DATA — USO ETF proxy labelled'),
  A('UST10Y','10Y Treasury','bond','NO_DATA','yield NO_DATA until FRED tap — TLT/SGOV proxies'),
];
export const FT_EXPIRIES = [
  { id: '30s', sec: 30, label: '30 seconds' }, { id: '1m', sec: 60, label: '1 minute' },
  { id: '5m', sec: 300, label: '5 minutes' }, { id: '15m', sec: 900, label: '15 minutes' },
  { id: '1h', sec: 3600, label: '1 hour' }, { id: '4h', sec: 14400, label: '4 hours' },
  { id: '1d', sec: 86400, label: '1 day' },
];
export const FT_PAYOUT_PCT = 80; // paper payout, labelled simulation
export const FT_CAPS = { maxTradeUsd: 10, maxDayUsd: 25, stopPct: 20, bankrollUsd: 50 };
export const breakEvenWinRate = (payoutPct: number) => +(100 / (1 + payoutPct / 100)).toFixed(1);
export const expectedValuePerTrade = (stake: number, payoutPct: number, winProb = 0.5) =>
  +(winProb * stake * payoutPct / 100 - (1 - winProb) * stake).toFixed(2);
export interface FtTrade {
  id: string; bot: string; symbol: string; cls: FtClass; dir: 'HIGHER'|'LOWER';
  stake: number; payoutPct: number; strike: number|null; source: string;
  openedAt: string; expiresAt: string; expirySec: number;
  status: 'OPEN'|'WIN'|'LOSS'|'VOID_NO_DATA'|'PENDING_NO_DATA';
  settlePrice: number|null; pnl: number|null; strategy: string;
}
export function settleFt(t: FtTrade, settlePrice: number|null): FtTrade {
  if (t.strike == null) return { ...t, status: 'PENDING_NO_DATA', settlePrice: null, pnl: null };
  if (settlePrice == null || !(settlePrice > 0)) return { ...t, status: 'VOID_NO_DATA', settlePrice: null, pnl: 0 };
  const win = t.dir === 'HIGHER' ? settlePrice > t.strike : settlePrice < t.strike;
  const tie = settlePrice === t.strike;
  if (tie) return { ...t, status: 'VOID_NO_DATA', settlePrice, pnl: 0 };
  return { ...t, status: win ? 'WIN' : 'LOSS', settlePrice,
    pnl: win ? +(t.stake * t.payoutPct / 100).toFixed(2) : -t.stake };
}
export function ftStats(trades: FtTrade[]) {
  const done = trades.filter((t) => t.status === 'WIN' || t.status === 'LOSS');
  const wins = done.filter((t) => t.status === 'WIN').length;
  return { settled: done.length, wins, losses: done.length - wins,
    winRatePct: done.length ? +(100 * wins / done.length).toFixed(1) : null,
    pnl: done.length ? +done.reduce((s, t) => s + (t.pnl ?? 0), 0).toFixed(2) : null,
    voids: trades.filter((t) => t.status === 'VOID_NO_DATA').length };
}
export const FT_BOTS = ['STAR','JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'];
export const FT_STRATEGIES = ['momentum (labelled paper rule)','mean-reversion (labelled paper rule)','trend-follow (labelled paper rule)'];
export const FT_LEGAL = [
  { venue: 'MTI6 Paper Arena', label: 'PAPER_ONLY_SIMULATION', note: 'No real money, no venue, honest payout math.' },
  { venue: 'Kalshi / Polymarket US / ForecastEx', label: 'US_CFTC_DCM_EVENT_CONTRACT', note: 'Regulated event contracts; account+KYC, fails email-only today.' },
  { venue: 'Cboe listed binaries', label: 'US_SEC_LISTED_BINARY_OPTION', note: 'Listed, OCC-cleared; licensed broker required.' },
  { venue: 'Pocket Option', label: 'OFFSHORE_UNREGISTERED_US_WARNING · NO_LINK_NO_ROUTE', note: 'CFTC RED List 2022, excludes US residents. Never routed.' },
  { venue: 'Polymarket offshore', label: 'NO_LINK_NO_ROUTE', note: 'Offshore site blocked US; US entity is separate regulated route.' },
];
export function ftProblems(): string[] {
  const p: string[] = []; const seen = new Set<string>();
  for (const a of FT_ASSETS) { const k = `${a.cls}:${a.symbol}`; if (seen.has(k)) p.push(`dup ${k}`); seen.add(k); }
  if (FT_CAN_EXECUTE) p.push('CAN_EXECUTE must be false');
  if (breakEvenWinRate(80) !== 55.6) p.push('breakeven math');
  return p;
}
