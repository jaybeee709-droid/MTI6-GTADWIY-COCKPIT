/* ONE TRADING DASHBOARD (Daniel Dec 31): all ways to trade on the
 * different screens, gathered on one dashboard registry.
 * PREPARED / paper only. Execution DISABLED everywhere: no row can
 * place, sign, send, flip, or withdraw. Payout/profit UNKNOWN until
 * measured after costs; never invented, never promised. A catalog
 * row is not a connection; a quote is not a trade. Fallback ends
 * NO_DATA. Daniel approves and signs in his own wallet/account. */

export type TradeWayState =
  | 'RUNS_TODAY'        // wired feed/paper, no Daniel step
  | 'CATALOG'           // named + feed named, not wired into dashboard yet
  | 'MISSING_LEG'       // build work owed, no key needed
  | 'DANIEL_KEY'        // needs Daniel to get/paste a key (env NAME only)
  | 'DANIEL_WALLET'     // needs Daniel wallet, public watch address only
  | 'DANIEL_RULING'     // needs Daniel decision before wiring
  | 'GATED_DISABLED';   // execution itself: disabled by design

export interface TradeWay {
  id: string;
  way: string;            // the way to trade
  group: 'DEX' | 'CEX' | 'PERPS' | 'PAPER' | 'CATALOG_MARKETS' | 'EARNINGS' | 'GATE';
  screens: string[];      // existing screens this way lives on
  dashboardSlot: string;  // where it sits on the one dashboard
  feed: string;           // price/data feed behind it
  readiness: TradeWayState;
  mode: 'PREPARED' | 'PAPER' | 'OBSERVE' | 'CATALOG_ONLY' | 'DISABLED';
  danielStep: string;     // exact step left for Daniel, or 'none'
  envNames: string[];     // env NAMES only, never values
  payout: 'UNKNOWN';      // payout/profit never invented
  fallback: string;       // always ends NO_DATA
  truth: string;
}

const FB = 'Feed fails -> next provider -> stale labelled STALE -> NO_DATA.';
const NONE = 'none';

export const ONE_TRADING_DASHBOARD: TradeWay[] = [
  // ---- DEX ----
  { id:'dex.swap', way:'DEX swap (quote + prepare)', group:'DEX', screens:['SwapDesk','CryptoWorld','CryptoWorkspaces'], dashboardSlot:'Trade / DEX swap', feed:'Jupiter quote (Solana) / LI.FI quote key-stored / Relay keyless', readiness:'RUNS_TODAY', mode:'PREPARED', danielStep:'Rabby/Phantom public watch address to prepare against; he signs himself', envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Quote is a prepared observation; signing/sending gated, execution DISABLED.' },
  { id:'dex.pair-discovery', way:'DEX pair discovery + safety', group:'DEX', screens:['CryptoWorld','CryptoGlobe58','ExchangeZoom'], dashboardSlot:'Trade / DEX pairs', feed:'DexScreener keyless, GoPlus safety, GeckoTerminal fallback', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Pair price is venue-specific; safety signal is never a guarantee.' },
  { id:'dex.venues58', way:'DEX 58 venues', group:'DEX', screens:['CryptoGlobe58','Dex58GatedLeg'], dashboardSlot:'Trade / DEX venues', feed:'Local registry 58 shells', readiness:'DANIEL_RULING', mode:'CATALOG_ONLY', danielStep:'Rule a venue flip (0 today) before any venue leg wires', envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Shells are records, not live venues.' },
  { id:'dex.zerox-quote', way:'0x aggregator quote', group:'DEX', screens:['SwapDesk'], dashboardSlot:'Trade / DEX swap', feed:'0x API (not connected)', readiness:'DANIEL_KEY', mode:'PREPARED', danielStep:'Get free 0x key, paste into Netlify env himself', envNames:['MTI6_ZEROX_API_KEY'], payout:'UNKNOWN', fallback:FB, truth:'No key = NO_DATA quote leg, other quote legs still run.' },
  // ---- CEX ----
  { id:'cex.spot', way:'CEX spot (observe + prepare)', group:'CEX', screens:['CryptoMarket/Pocket','MarketsWorld','ExchangeZoom'], dashboardSlot:'Trade / CEX spot', feed:'CoinGecko keyed gateway, Coinbase/CoinPaprika/Kraken keyless fallbacks', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'No CEX account feed; balance/positions NO_DATA, never $0.00.' },
  { id:'cex.orderbook', way:'CEX orderbook / depth', group:'CEX', screens:['CryptoMarket desk'], dashboardSlot:'Trade / CEX spot', feed:'Coinbase/Kraken public book keyless (catalog fill owed)', readiness:'MISSING_LEG', mode:'OBSERVE', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Math seam ready; venue feed not wired, no fake levels.' },
  { id:'cex.trades-tape', way:'CEX trades tape', group:'CEX', screens:['CryptoMarket desk'], dashboardSlot:'Trade / CEX spot', feed:'Public trades leg (owed)', readiness:'MISSING_LEG', mode:'OBSERVE', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Never invented trades.' },
  { id:'cex.account-feed', way:'CEX account feed (view-only)', group:'CEX', screens:['Pocket','CryptoMarket positions'], dashboardSlot:'Trade / CEX spot', feed:'Coinbase view-only seam, fail-closed, zero upstream calls', readiness:'DANIEL_RULING', mode:'CATALOG_ONLY', danielStep:'Rule yes/no; view-only key only, never trade/withdraw permission', envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Account connection needs Daniel ruling; nothing called today.' },
  // ---- Perps / funding ----
  { id:'perps.funding', way:'Perps funding / OI observe', group:'PERPS', screens:['CryptoLiveSurfaces','LiveConnections'], dashboardSlot:'Trade / Perps', feed:'Hyperliquid keyless funding', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Funding observed, never a promised return.' },
  { id:'perps.cex-funding-oi', way:'CEX funding / OI / liquidations', group:'PERPS', screens:['CryptoLiveSurfaces'], dashboardSlot:'Trade / Perps', feed:'OKX/Bybit keyless (catalog fill owed)', readiness:'MISSING_LEG', mode:'OBSERVE', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Named gap; NO_DATA until wired.' },
  // ---- Paper ways ----
  { id:'paper.fixed-time', way:'Fixed-time up/down (Pocket-style)', group:'PAPER', screens:['FixedTimeArena'], dashboardSlot:'Trade / Fixed-time', feed:'Quote chain per asset class; payout paper-only', readiness:'RUNS_TODAY', mode:'PAPER', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Paper only; no real binary-options execution, no Pocket Option account claimed.' },
  { id:'paper.arena', way:'Paper arena ($50 paper, max $10/trade)', group:'PAPER', screens:['PaperDexArena','DexPractice'], dashboardSlot:'Trade / Paper arena', feed:'Local paper ledger + live quote chain', readiness:'RUNS_TODAY', mode:'PAPER', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Simulated, labelled; unpriced = PENDING_NO_DATA.' },
  { id:'paper.arbitrage', way:'Arbitrage prepare (cross-venue spread)', group:'PAPER', screens:['SwapDesk','CryptoMarket','DataAnalytics'], dashboardSlot:'Trade / Arbitrage', feed:'DEX quote vs CEX ticker spread observe', readiness:'CATALOG', mode:'PREPARED', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Spread observed gross; net UNKNOWN until fees/slippage measured. Prepare only.' },
  { id:'paper.alerts', way:'Alerts + watchlist + journal', group:'PAPER', screens:['CryptoMarket','MarketsWorld'], dashboardSlot:'Trade / Alerts', feed:'Local storage + quote chain; evaluator loop owed', readiness:'MISSING_LEG', mode:'OBSERVE', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Alerts evaluate only on measured inputs; unmeasured never fires.' },
  // ---- Yield / options / other markets (catalog) ----
  { id:'catalog.yield', way:'Yield / earn vaults observe', group:'CATALOG_MARKETS', screens:['CryptoWorld','DataAnalytics'], dashboardSlot:'Trade / Yield', feed:'DefiLlama keyless TVL/APY observe', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'APY observed, never promised; earning ends at PREPARED.' },
  { id:'catalog.options', way:'Options (catalog)', group:'CATALOG_MARKETS', screens:['CryptoMarket','MarketsWorld'], dashboardSlot:'Trade / Options', feed:'Options data catalog; no options execution leg', readiness:'CATALOG', mode:'CATALOG_ONLY', danielStep:'Rule before any options account/feed is connected', envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Catalog only; no options position can be opened here.' },
  { id:'catalog.stocks', way:'Stocks / ETF quotes', group:'CATALOG_MARKETS', screens:['MarketsWorld','FixedTimeArena','CryptoMarket stocks'], dashboardSlot:'Trade / Stocks', feed:'Finnhub gateway recorded live, Alpha Vantage fallback', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Delayed/personal-use labelled; observe and paper only.' },
  { id:'catalog.forex', way:'Forex (catalog)', group:'CATALOG_MARKETS', screens:['MarketsWorld','FixedTimeArena'], dashboardSlot:'Trade / Forex', feed:'FX reference feed catalog', readiness:'CATALOG', mode:'CATALOG_ONLY', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Reference rates, not tradable quotes; paper only.' },
  { id:'catalog.commodities', way:'Commodities / metals (catalog)', group:'CATALOG_MARKETS', screens:['MarketsWorld','HardAssets'], dashboardSlot:'Trade / Commodities', feed:'Metals price catalog, delayed labelled', readiness:'CATALOG', mode:'CATALOG_ONLY', danielStep:NONE, envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Delayed indicative prices; hard-asset desks PREPARED, Daniel pays/signs.' },
  { id:'catalog.news', way:'Market news on dashboard', group:'CATALOG_MARKETS', screens:['MarketsWorld'], dashboardSlot:'Trade / News', feed:'Official RSS 6 + Reuters licensed-only', readiness:'CATALOG', mode:'OBSERVE', danielStep:'Reuters only if he rules licensed feed; RSS needs no step', envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Headline + link only; no paywall bypass.' },
  // ---- Earnings ventures ----
  { id:'earnings.ventures', way:'Earnings ventures (466 catalog)', group:'EARNINGS', screens:['EarningsWorld','EarningSourcesPanel'], dashboardSlot:'Trade / Earnings', feed:'Earning catalog 466, official links', readiness:'RUNS_TODAY', mode:'PREPARED', danielStep:'Pick a venture; he signs up/spends himself, profits-only rule', envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Catalogued not connected; payout UNKNOWN until earned and measured.' },
  // ---- Wallets + gate ----
  { id:'wallet.rabby', way:'Rabby wallet (EVM watch/prepare)', group:'GATE', screens:['Wallet','SwapDesk'], dashboardSlot:'Trade / Wallet', feed:'RPC federation read-only watch', readiness:'DANIEL_WALLET', mode:'PREPARED', danielStep:'Install/create Rabby himself, paste PUBLIC watch address only', envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Bots never get seed/key, never sign or move money.' },
  { id:'wallet.phantom', way:'Phantom wallet (Solana watch/prepare)', group:'GATE', screens:['Wallet','SwapDesk'], dashboardSlot:'Trade / Wallet', feed:'RPC federation read-only watch', readiness:'DANIEL_WALLET', mode:'PREPARED', danielStep:'Install/create Phantom himself, paste PUBLIC watch address only', envNames:[], payout:'UNKNOWN', fallback:FB, truth:'Bots never get seed/key, never sign or move money.' },
  { id:'gate.execution', way:'Execution (place/sign/send)', group:'GATE', screens:['every trading screen'], dashboardSlot:'Trade / Execute', feed:'DISABLED by design', readiness:'GATED_DISABLED', mode:'DISABLED', danielStep:'Daniel approves and signs himself, every time; no bot execution', envNames:[], payout:'UNKNOWN', fallback:'No execution fallback exists -> NO_DATA.', truth:'canExecute false; PREPARED/paper only until Daniel signs.' },
];

export function oneTradingDashboardCounts() {
  const by = (s: TradeWayState) => ONE_TRADING_DASHBOARD.filter(r => r.readiness === s).length;
  return {
    total: ONE_TRADING_DASHBOARD.length,
    groups: [...new Set(ONE_TRADING_DASHBOARD.map(r => r.group))].length,
    slots: [...new Set(ONE_TRADING_DASHBOARD.map(r => r.dashboardSlot))].length,
    runsToday: by('RUNS_TODAY'), catalog: by('CATALOG'), missingLeg: by('MISSING_LEG'),
    danielKey: by('DANIEL_KEY'), danielWallet: by('DANIEL_WALLET'),
    danielRuling: by('DANIEL_RULING'), gatedDisabled: by('GATED_DISABLED'),
    danielSteps: ONE_TRADING_DASHBOARD.filter(r => r.danielStep !== 'none').length,
    canExecute: false as const, execution: 'DISABLED' as const,
  };
}

export function validateOneTradingDashboard(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const r of ONE_TRADING_DASHBOARD) {
    if (ids.has(r.id)) bad.push(r.id + ': duplicate id');
    ids.add(r.id);
    if (!r.screens.length || !r.feed || !r.dashboardSlot || !r.truth) bad.push(r.id + ': incomplete');
    if (!r.fallback.includes('NO_DATA')) bad.push(r.id + ': fallback must end NO_DATA');
    if (r.payout !== 'UNKNOWN') bad.push(r.id + ': payout must stay UNKNOWN');
    if (r.envNames.some(e => !/^MTI6_[A-Z0-9_]+$/.test(e))) bad.push(r.id + ': env NAMES only');
    if (/guaran.teed|100% w.in|risk.free/i.test(r.truth + r.way)) bad.push(r.id + ': forbidden claim');
  }
  if (!ONE_TRADING_DASHBOARD.some(r => r.id === 'gate.execution' && r.readiness === 'GATED_DISABLED')) bad.push('execution gate missing');
  for (const need of ['dex.swap','cex.spot','perps.funding','paper.fixed-time','paper.arena','paper.arbitrage','catalog.yield','catalog.options','catalog.stocks','catalog.forex','catalog.commodities','earnings.ventures'])
    if (!ids.has(need)) bad.push(need + ': required way missing');
  return bad;
}
