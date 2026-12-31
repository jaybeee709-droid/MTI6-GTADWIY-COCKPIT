/* Fixed-time HIGHER/LOWER across ALL asset classes + ALL screens
 * (owner Dec 31: Pocket-Option-like platform for all trading, make
 * money on all screens made). PAPER / PREPARED ONLY inside MTI6.
 * No real binary-options execution, no Pocket Option account/API
 * claimed (offshore, CFTC RED List, NO_LINK_NO_ROUTE in FT_LEGAL).
 * Bots prepare on every screen; Daniel approves/signs; profits-only.
 * Payout for any real venue is UNKNOWN, never invented; the arena's
 * 80% is labelled paper simulation math only. Settlement only on a
 * lawful catalogued feed price at expiry; no feed = VOID_NO_DATA. */
import { FT_ASSETS, FT_BOTS, FT_CAPS, FT_EXPIRIES, FT_LEGAL, type FtClass } from './fixed-time-arena-data';

export const FTA_CAN_EXECUTE = false;
export const FTA_MODE = 'PAPER_PREPARED_ONLY' as const;
export const FTA_REAL_PAYOUT = 'UNKNOWN' as const; // never invented
export const FTA_POCKET_OPTION = 'NO_ACCOUNT_NO_API_NO_ROUTE' as const;

export type FtaClassId =
  | 'crypto-dex' | 'crypto-cex' | 'forex' | 'stocks'
  | 'etf' | 'indices' | 'commodities' | 'bonds';

export interface FtaClassRow {
  id: FtaClassId;
  label: string;
  ftClass: FtClass;              // arena class this row draws assets from
  feedSource: string;            // lawful catalogued feed, or NO_DATA
  feedState: 'CATALOGUED' | 'KEY_STORED' | 'NO_DATA';
  expiryHonesty: string;         // shortest honest expiry for that feed
  screens: string[];             // screens where bots prepare this class
  payout: typeof FTA_REAL_PAYOUT;
  mode: typeof FTA_MODE;
  canExecute: false;
  fallback: 'NO_DATA';
  note: string;
}

const row = (
  id: FtaClassId, label: string, ftClass: FtClass, feedSource: string,
  feedState: FtaClassRow['feedState'], expiryHonesty: string,
  screens: string[], note: string,
): FtaClassRow => ({
  id, label, ftClass, feedSource, feedState, expiryHonesty, screens,
  payout: FTA_REAL_PAYOUT, mode: FTA_MODE, canExecute: false,
  fallback: 'NO_DATA', note,
});

export const FTA_CLASSES: FtaClassRow[] = [
  row('crypto-dex', 'Crypto — DEX pairs', 'crypto',
    'DexScreener keyless pair price (venue-specific) + GeckoTerminal fallback',
    'CATALOGUED', '30s+ only where pair feed timestamps prove it; else VOID_NO_DATA',
    ['CryptoWorld', 'CryptoGlobe58', 'SwapDesk', 'PaperDexArena', 'MarketsWorld'],
    'Pair price is venue-specific, never a global price. Bots prepare, Daniel signs in his wallet.'),
  row('crypto-cex', 'Crypto — CEX spot/perp', 'crypto',
    'CoinGecko keyed gateway (governed) + CoinPaprika/Coinbase keyless fallbacks; Hyperliquid funding keyless',
    'KEY_STORED', '1m+ on governed ticker; quota-full legs fall back, never fake a tick',
    ['CryptoWorld', 'MarketsWorld', 'CryptoLiveSurfaces', 'ExchangeZoom'],
    'No CEX account feed claimed; view-only key only if Daniel rules it, never trade/withdraw.'),
  row('forex', 'Forex', 'fx',
    'Frankfurter / ECB daily reference; ExchangeRate.fun hourly indicative catalogued',
    'CATALOGUED', '1d honest on ECB daily; shorter expiries NO_DATA until intraday feed probed',
    ['MarketsWorld', 'EarningsWorld'],
    'Daily reference is not a tradable tick; labelled reference-only.'),
  row('stocks', 'Stocks', 'stock',
    'Finnhub gateway quote (delay labelled)',
    'KEY_STORED', '5m+ respecting labelled delay; market-closed = VOID_NO_DATA',
    ['MarketsWorld', 'EarningsWorld'],
    'Delay never hidden; no broker account claimed.'),
  row('etf', 'ETFs (index/sector/bond/commodity/crypto-spot)', 'etf',
    'Finnhub gateway quote (delay labelled)',
    'KEY_STORED', '5m+ respecting labelled delay; market-closed = VOID_NO_DATA',
    ['MarketsWorld', 'EarningsWorld'],
    'Holdings/fees/yield NO_DATA until sourced; USO futures-roll flagged.'),
  row('indices', 'Indices', 'index',
    'NO_DATA direct — SPY/QQQ ETF proxy labelled',
    'NO_DATA', 'No direct expiry; proxy rows settle on the ETF feed, labelled proxy',
    ['MarketsWorld'],
    'Direct index price never invented.'),
  row('commodities', 'Commodities (gold/oil spot)', 'commodity',
    'NO_DATA spot — GLD/USO ETF proxy labelled; goldprice.dev 15m-delayed catalogued',
    'NO_DATA', 'No spot expiry until delayed feed probed and delay labelled in settlement',
    ['MarketsWorld', 'EarningsWorld'],
    'Spot never invented from proxy.'),
  row('bonds', 'Bonds / yields', 'bond',
    'NO_DATA yield until FRED tap — TLT/SGOV/AGG ETF proxies labelled',
    'NO_DATA', 'No yield expiry; proxy rows settle on the ETF feed, labelled proxy',
    ['MarketsWorld'],
    'Yield never invented.'),
];

/* Every screen bots prepare fixed-time paper/prepared ideas on.
 * Earnings/news screens feed context + earning routes, never a
 * fabricated price: settlement still needs a class feed above. */
export const FTA_SCREENS = [
  { screen: 'MarketsWorld', role: 'arena home: all classes, HIGHER/LOWER paper' },
  { screen: 'CryptoWorld', role: 'DEX+CEX crypto classes, bot-prepared' },
  { screen: 'CryptoGlobe58', role: 'DEX pair context, bot-prepared' },
  { screen: 'SwapDesk', role: 'DEX quote context; prepared only, Daniel signs' },
  { screen: 'PaperDexArena', role: 'paper standings feed the arena' },
  { screen: 'CryptoLiveSurfaces', role: 'CEX funding/OI context where catalogued' },
  { screen: 'ExchangeZoom', role: 'venue context, no account claimed' },
  { screen: 'EarningsWorld', role: 'earning routes beside paper results; profits-only' },
  { screen: 'NewsScan', role: 'headline+link context only; never a settlement price' },
] as const;

export const FTA_RULES = [
  'PAPER_PREPARED_ONLY: no real binary/fixed-time execution anywhere in MTI6',
  'Pocket Option: NO_ACCOUNT_NO_API_NO_ROUTE — offshore unregistered, never routed',
  'Real-venue payout UNKNOWN, never invented; arena 80% is labelled paper math',
  'Settlement only on lawful catalogued feed price at expiry; no feed/tie = VOID_NO_DATA',
  'Bots prepare across all screens; Daniel approves and signs; bots never sign/move money',
  'Profits-only: money to Daniel only from verified profits; paper PnL is not profit',
  `Caps paper: max $${FT_CAPS.maxTradeUsd}/trade, $${FT_CAPS.maxDayUsd}/day, bankroll $${FT_CAPS.bankrollUsd} paper`,
  'Fallback ends NO_DATA; canExecute false',
] as const;

export function ftaCounts() {
  const byClass = (c: FtClass) => FT_ASSETS.filter((a) => a.cls === c);
  const wired = (c: FtClass) => byClass(c).filter((a) => a.feed !== 'NO_DATA').length;
  return {
    classes: FTA_CLASSES.length,
    screens: FTA_SCREENS.length,
    bots: FT_BOTS.length,
    expiries: FT_EXPIRIES.length,
    arenaAssets: FT_ASSETS.length,
    arenaAssetsWithFeed: FT_ASSETS.filter((a) => a.feed !== 'NO_DATA').length,
    arenaAssetsNoData: FT_ASSETS.filter((a) => a.feed === 'NO_DATA').length,
    perClass: Object.fromEntries(FTA_CLASSES.map((r) => [r.id, {
      assets: byClass(r.ftClass).length, withFeed: wired(r.ftClass), feedState: r.feedState,
    }])),
    cataloguedClasses: FTA_CLASSES.filter((r) => r.feedState === 'CATALOGUED').length,
    keyStoredClasses: FTA_CLASSES.filter((r) => r.feedState === 'KEY_STORED').length,
    noDataClasses: FTA_CLASSES.filter((r) => r.feedState === 'NO_DATA').length,
    realPayout: FTA_REAL_PAYOUT,
    pocketOption: FTA_POCKET_OPTION,
    canExecute: FTA_CAN_EXECUTE,
    execution: 'DISABLED',
  };
}

export function ftaProblems(): string[] {
  const p: string[] = [];
  if (FTA_CAN_EXECUTE) p.push('CAN_EXECUTE must be false');
  const ids = new Set<string>();
  for (const r of FTA_CLASSES) {
    if (ids.has(r.id)) p.push(`dup class ${r.id}`); ids.add(r.id);
    if (r.canExecute) p.push(`${r.id} canExecute`);
    if (r.payout !== 'UNKNOWN') p.push(`${r.id} payout invented`);
    if (r.fallback !== 'NO_DATA') p.push(`${r.id} fallback`);
    if (!r.screens.length) p.push(`${r.id} no screens`);
    if (!FT_ASSETS.some((a) => a.cls === r.ftClass)) p.push(`${r.id} no arena assets`);
    if (r.feedState === 'NO_DATA' && !/NO_DATA|proxy/.test(r.feedSource + r.note)) {
      p.push(`${r.id} NO_DATA unlabelled`);
    }
  }
  for (const id of ['crypto-dex', 'crypto-cex', 'forex', 'stocks', 'indices', 'commodities'] as const) {
    if (!ids.has(id)) p.push(`missing class ${id}`);
  }
  if (!FT_LEGAL.some((l) => l.venue === 'Pocket Option' && l.label.includes('NO_LINK_NO_ROUTE'))) {
    p.push('Pocket Option legal row missing');
  }
  return p;
}
