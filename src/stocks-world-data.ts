/* Stocks World data + paper engine (owner Dec 25 20:10/20:12 EST:
 * "Can we do stocks like we doing crypto — legally" + everything
 * about stocks, trade it, add money, reporting like crypto).
 * LEGAL ROUTE ONLY: licensed data (Finnhub/Alpha gateway keys held,
 * Twelve/FRED owner-tap queue, SEC EDGAR open filings), licensed
 * brokerage seam (Alpaca etc) with owner account/funding his tap,
 * tax/reporting center, bots PREPARE, owner approves each real
 * trade, CAN_EXECUTE=false until his reserved-gate ruling.
 * No evasion, no unlicensed redistribution, UNKNOWN never $0. */
export const STOCKS_CAN_EXECUTE = false;

export interface StockScreen { id: string; title: string; group: string; blurb: string }
export const STOCK_CATEGORIES: Record<string, string> = {
  Markets: '#F5C542', 'My Money': '#D9A441', Research: '#00B7FF',
  'Income & Events': '#C89BFF', 'Trade Legal': '#5ED6C5', 'Learn & Bots': '#8B5CFF',
};
export const STOCK_SCREENS: StockScreen[] = [
  { id: 'markets', title: 'Markets', group: 'Markets', blurb: '16 stock exchanges, indices via ETF proxies labelled, quotes source+time+freshness.' },
  { id: 'watchlist', title: 'Watchlist', group: 'My Money', blurb: 'Your tickers, live quote on tap via Finnhub gateway (personal use), NO_DATA honest.' },
  { id: 'portfolio-paper', title: 'Portfolio (Paper)', group: 'My Money', blurb: 'Paper holdings only until brokerage connected by your tap. P&L UNKNOWN without verified price.' },
  { id: 'dividends', title: 'Dividends', group: 'Income & Events', blurb: 'Dividend education + calendar slot NOT_CONNECTED until licensed feed.' },
  { id: 'earnings-calendar', title: 'Earnings Calendar', group: 'Income & Events', blurb: 'Company report dates slot; SEC filings link-outs, no invented dates.' },
  { id: 'options-paper', title: 'Options (Paper)', group: 'Learn & Bots', blurb: 'Calls/puts education + paper practice. No chain data claimed, no execution.' },
  { id: 'etfs', title: 'ETFs', group: 'Markets', blurb: 'Broad/sector/bond ETF catalogue DISCOVERED, expense NO_DATA until sourced.' },
  { id: 'bonds', title: 'Bonds & Treasuries', group: 'Markets', blurb: 'Treasury/bond education, yield slot via FRED owner-tap key, ladder paper math.' },
  { id: 'ipos', title: 'IPOs', group: 'Income & Events', blurb: 'IPO education + SEC S-1 filings route, calendar NOT_CONNECTED.' },
  { id: 'screener', title: 'Screener', group: 'Research', blurb: 'Filters over wired universe only; no feed = screens nothing, no fake rows.' },
  { id: 'news', title: 'Stock News', group: 'Research', blurb: 'Headlines slot source+time labelled, NOT_CONNECTED until licensed feed.' },
  { id: 'fundamentals-sec', title: 'Fundamentals (SEC)', group: 'Research', blurb: 'SEC EDGAR filings/fundamentals open route, gateway proxy owed for UA/CORS.' },
  { id: 'analysis', title: '📊 Analysis', group: 'Research', blurb: 'Charts only from licensed history (Twelve owner-tap), good/bad derived labelled.' },
  { id: 'risk', title: 'Risk', group: 'Learn & Bots', blurb: 'Caps, stops, diversification, downside named. Never never-losing.' },
  { id: 'bots-paper-arena', title: 'Bots Paper Arena', group: 'Learn & Bots', blurb: 'STAR + 12 Tribes paper stock race, verified prices only, prepare-only.' },
  { id: 'brokerage', title: 'Brokerage (Legal)', group: 'Trade Legal', blurb: 'Licensed brokerage API seam (Alpaca paper first), your account, your tap.' },
  { id: 'add-money', title: 'Add Money', group: 'Trade Legal', blurb: 'Funding only inside your brokerage/bank official screens. MTI6 never holds money.' },
  { id: 'trade-prepare', title: 'Trade Prepare', group: 'Trade Legal', blurb: 'Bots prepare ticket, you approve each real trade. CAN_EXECUTE=false today.' },
  { id: 'tax-reporting', title: 'Tax & Reporting', group: 'Trade Legal', blurb: '1099, cost basis, gains/losses, wash-sale flags, export for your tax pro.' },
];
export const stockScreenProblems = (): string[] => {
  const p: string[] = [];
  if (new Set(STOCK_SCREENS.map((s) => s.id)).size !== STOCK_SCREENS.length) p.push('dup id');
  for (const s of STOCK_SCREENS) if (!STOCK_CATEGORIES[s.group]) p.push(`bad group ${s.id}`);
  return p;
};

/* Paper arena: STAR benchmark + 12 Tribes, $50 paper each season,
 * caps $10/trade, $25/day, 20% loss stop (D6 doctrine). Fills only
 * on verified quote (price>0 + source + quotedAt), else PENDING. */
export const TRIBES = ['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'];
export interface PaperTrade { id: string; bot: string; symbol: string; side: 'BUY'|'SELL'; usd: number; price: number|null; source: string; quotedAt: string|null; status: 'FILLED_PAPER'|'PENDING_NO_DATA'|'REJECTED_CAP'; at: string }
export const paperFill = (t: Omit<PaperTrade,'status'|'id'|'at'>): PaperTrade => {
  const base = { ...t, id: `${t.bot}-${t.symbol}-${Date.now()}`, at: new Date().toISOString() };
  if (t.usd > 10) return { ...base, status: 'REJECTED_CAP' };
  if (!t.price || t.price <= 0 || !t.source || !t.quotedAt) return { ...base, status: 'PENDING_NO_DATA' };
  return { ...base, status: 'FILLED_PAPER' };
};

/* Tax/reporting: record every real/paper lot; export CSV.
 * Reporting is required for stocks AND crypto — broker 1099-B /
 * 1099-DA, cost basis, short vs long term. MTI6 prepares records,
 * never files, never hides. */
export interface TaxLot { symbol: string; acquired: string; sold: string|null; proceeds: number|null; basis: number|null; form: string }
export const taxLotGain = (l: TaxLot): number|null =>
  l.proceeds === null || l.basis === null ? null : +(l.proceeds - l.basis).toFixed(2);
export const taxCsv = (lots: TaxLot[]): string =>
  ['symbol,acquired,sold,proceeds,basis,gain,form',
   ...lots.map((l) => [l.symbol,l.acquired,l.sold??'',l.proceeds??'',l.basis??'',taxLotGain(l)??'',l.form].join(','))].join('\n');

export const BROKERAGE_ROUTES = [
  { name: 'Alpaca Paper', url: 'https://alpaca.markets', note: 'Paper seam only if email-only signup; if it asks more than email, SKIP. No card/ID flow prepared.' },
  { name: 'Alpaca Live', url: 'https://alpaca.markets', note: 'SKIP under email-only-or-nothing ruling (wants more than email) — NOT_CONNECTED, no card/ID flow prepared. Licensed live only on future owner ruling.' },
  { name: 'SEC EDGAR', url: 'https://www.sec.gov/edgar/search/', note: 'Open filings/fundamentals, keyless.' },
  { name: 'Finnhub', url: 'https://finnhub.io', note: 'Key held server-side, measured LIVE Dec 18, personal use.' },
  { name: 'Twelve Data', url: 'https://twelvedata.com', note: 'Owner-tap free key queue for history/breadth, internal use.' },
  { name: 'FRED', url: 'https://fred.stlouisfed.org', note: 'Owner-tap free key, macro/rates, no-cache terms.' },
];
export const DEFAULT_WATCHLIST = ['AAPL','MSFT','NVDA','AMZN','GOOGL','META','TSLA','SPY','QQQ'];
