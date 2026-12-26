/* DEX + CEX screen functions — deep census (owner Dec 26).
 * Every DEX/CEX screen, every function it needs to run, the provider
 * chain behind it, and what happens when a provider goes bad or a
 * rate limit is almost hit. Observation / prepare only:
 * execution is DISABLED everywhere; no row here can place, sign,
 * send, or flip a DEX leg. KEY_STORED is not connected; a seam is
 * not a connection; NO_DATA is never zero. */

export type FnState = 'LIVE_CAPABLE' | 'RECORDED_LIVE' | 'KEY_STORED' | 'NOT_CONNECTED' | 'NO_DATA_BY_DESIGN' | 'LOCAL' | 'GATED';
export interface ScreenFunction {
  id: string; area: 'DEX' | 'CEX' | 'BOTH'; screens: string[];
  need: string; primary: string; fallbacks: string[];
  state: FnState; nearLimit: string; truth: string;
}
const NL = 'Near limit: governor headroom switches provider before 429; 429 = cooldown + next provider, never hammer; stale cache labelled STALE, else NO_DATA.';
export const DEX_CEX_FUNCTIONS: ScreenFunction[] = [
  // ---- DEX ----
  { id:'dex.pair-price', area:'DEX', screens:['CryptoWorld','CryptoGlobe58','SwapDesk','PaperDexArena','ExchangeZoom'], need:'Pair/token price', primary:'DexScreener keyless', fallbacks:['GeckoTerminal','DexPaprika (KEY_STORED, test owed)','Jupiter quote (Solana)'], state:'LIVE_CAPABLE', nearLimit:NL, truth:'Pair price is venue-specific, never a global price.' },
  { id:'dex.liquidity-volume', area:'DEX', screens:['CryptoWorld','SwapDesk','DexPractice'], need:'Pool liquidity + 24h volume + pair count', primary:'DexScreener keyless', fallbacks:['GeckoTerminal pools','DefiLlama'], state:'LIVE_CAPABLE', nearLimit:NL, truth:'Liquidity is pool depth, not sellable value.' },
  { id:'dex.quote-observe', area:'DEX', screens:['SwapDesk','CryptoWorkspaces'], need:'Swap quote (observe only)', primary:'Jupiter (Solana) / LI.FI quote (KEY_STORED)', fallbacks:['Relay quote keyless','0x (not connected)'], state:'KEY_STORED', nearLimit:NL, truth:'Quote is a prepared observation; signing/sending GATED, execution DISABLED.' },
  { id:'dex.token-info-safety', area:'DEX', screens:['CryptoWorld','CryptoWorkspaces'], need:'Token info, contract, honeypot/safety', primary:'GoPlus keyless', fallbacks:['Honeypot.is','Blockscout explorer','Etherscan (keyed gateway)'], state:'LIVE_CAPABLE', nearLimit:NL, truth:'Safety score is a signal, never a guarantee.' },
  { id:'dex.tvl-yield', area:'DEX', screens:['CryptoWorld','DataAnalytics'], need:'Protocol TVL / earn APY observation', primary:'DefiLlama keyless', fallbacks:['GeckoTerminal','LI.FI earn vaults (KEY_STORED)'], state:'LIVE_CAPABLE', nearLimit:NL, truth:'APY observed, never promised; earning ends at PREPARED.' },
  { id:'dex.gas-rpc', area:'DEX', screens:['CryptoWorld','Wallet'], need:'Chain head, gas, native/token balance (watch-only)', primary:'RPC federation read-only (53 rows probed Dec 16)', fallbacks:['PublicNode','dRPC','Alchemy/Helius keyed gateway'], state:'RECORDED_LIVE', nearLimit:NL, truth:'Read-only RPC; sign-send GATED. No address recorded = NO_DATA balance.' },
  { id:'dex.venues58', area:'DEX', screens:['CryptoGlobe58','Dex58GatedLeg'], need:'58 DEX venue shells + flip evidence', primary:'Local registry (53+2+3+0=58)', fallbacks:['—'], state:'GATED', nearLimit:'No network until Daniel rules a flip; flips 0.', truth:'Shells are records, not live venues.' },
  { id:'dex.paper-practice', area:'DEX', screens:['DexPractice','PaperDexArena','FixedTimeArena'], need:'Paper fills on verified quote', primary:'Local paper ledger + live quote chain', fallbacks:['PENDING_NO_DATA when unpriced'], state:'LOCAL', nearLimit:'Paper never spends provider quota beyond the quote tap.', truth:'Simulated, labelled; payout % is paper-only.' },
  // ---- CEX ----
  { id:'cex.ticker', area:'CEX', screens:['CryptoMarket/Pocket','MarketsWorld','ExchangeZoom','DataAnalytics'], need:'Spot ticker + 24h change', primary:'CoinGecko keyed gateway (governed)', fallbacks:['DefiLlama Coins','Coinbase','CoinPaprika','Kraken','OKX','KuCoin','Binance US','CoinLore','Bitstamp','Bitfinex','Gemini','Gate.io','MEXC','Bitget'], state:'RECORDED_LIVE', nearLimit:'CoinGecko quota full no longer blocks the chain: keyless legs run, only CoinGecko answers count against its ledger. '+NL, truth:'Change null on price-only legs = NO_DATA, never 0%.' },
  { id:'cex.candles', area:'CEX', screens:['CryptoMarket/Pocket','DataAnalytics','ExchangeZoom'], need:'Candles 36 timeframes (OHLCV retained)', primary:'CoinGecko market_chart (≥1d)', fallbacks:['Coinbase candles chunked 300'], state:'LIVE_CAPABLE', nearLimit:NL, truth:'1s–30s NOT_CONNECTED (no tick feed); 2y+ DERIVED daily, labelled.' },
  { id:'cex.orderbook', area:'CEX', screens:['CryptoMarket desk'], need:'Order book / depth / spread', primary:'— none wired', fallbacks:['KuCoin level-1 (ticker only today)'], state:'NOT_CONNECTED', nearLimit:'Next leg: governed keyless Coinbase/Kraken public book; until then NO_DATA, no fake levels.', truth:'Math seam ready; venue feed NOT_CONNECTED.' },
  { id:'cex.trades-tape', area:'CEX', screens:['CryptoMarket desk'], need:'Recent trades tape', primary:'— none wired', fallbacks:['Manual WS panel (ticker strings only)'], state:'NOT_CONNECTED', nearLimit:'Needs governed public trades leg; NO_DATA until then.', truth:'Never invented trades.' },
  { id:'cex.listings', area:'CEX', screens:['MarketsWorld','CryptoWorld'], need:'Listings, mcap, volume, search', primary:'CoinPaprika batch keyless', fallbacks:['CoinLore top-100','CMC listings (gateway, no UI consumer yet)','CoinGecko coinMarkets/search (gateway)'], state:'LIVE_CAPABLE', nearLimit:NL, truth:'Tap-to-fetch; unfetched = NO_DATA.' },
  { id:'cex.stock-quote', area:'CEX', screens:['MarketsWorld','FixedTimeArena','CryptoMarket stocks'], need:'Stock/ETF quote', primary:'Finnhub gateway (recorded live)', fallbacks:['Alpha Vantage gateway (25/day, recorded live)'], state:'RECORDED_LIVE', nearLimit:'Alpha is the scarce leg: spend only when Finnhub fails. '+NL, truth:'Personal-use/delay labelled; Finnhub WS relay NOT_CONNECTED, REST is fallback.' },
  { id:'cex.funding-oi', area:'BOTH', screens:['CryptoLiveSurfaces','LiveConnections'], need:'Perp funding / OI / mark', primary:'Hyperliquid keyless (perp venue, not CEX)', fallbacks:['Kraken Futures socket (manual panel)'], state:'LIVE_CAPABLE', nearLimit:NL, truth:'No CEX funding/OI/liquidations leg yet — named gap.' },
  { id:'cex.news', area:'CEX', screens:['MarketsWorld (owed)'], need:'Market news', primary:'Guardian gateway (KEY_STORED)', fallbacks:['GNews/NYT (NOT_CONNECTED, no key)'], state:'KEY_STORED', nearLimit:NL, truth:'No news panel on market screens yet — wired server-side only.' },
  { id:'cex.watchlist-alerts-journal', area:'CEX', screens:['CryptoMarket','MarketsWorld'], need:'Watchlist, alerts, journal', primary:'Local storage + quote chain', fallbacks:['NO_DATA stats until measured close'], state:'LOCAL', nearLimit:'Alerts evaluate only on measured inputs; unmeasured never fires.', truth:'Evaluator wiring owed: panels render, feed loop not yet scheduled.' },
  { id:'cex.indicators-analysis', area:'CEX', screens:['CryptoMarket analysis','DataAnalytics'], need:'59 indicators + bot analysis lean', primary:'Local maths on chart closes (+OHLCV now retained)', fallbacks:['NO_DATA readings do not vote'], state:'LOCAL', nearLimit:'No provider cost beyond candles.', truth:'Breadth/relative/Fibonacci/pivots NO_DATA without extra inputs.' },
  { id:'cex.payout-balance-positions', area:'CEX', screens:['Pocket','CryptoMarket positions'], need:'Payout, balance, positions', primary:'— no account feed', fallbacks:['Coinbase view-only seam (fail-closed, zero upstream calls)'], state:'NO_DATA_BY_DESIGN', nearLimit:'No calls made; nothing to rate-limit.', truth:'NO_DATA, never $0.00. Account connection needs Daniel ruling.' },
  { id:'both.execution', area:'BOTH', screens:['every DEX/CEX screen'], need:'Place / sign / send / flip', primary:'DISABLED by design', fallbacks:['Prepare-only drafts, paper, unsigned proposals'], state:'GATED', nearLimit:'No execution fallback exists.', truth:'canExecuteTransaction() always false; Daniel ruling required.' },
  { id:'both.streaming', area:'BOTH', screens:['LiveConnections','Pocket (owed)'], need:'Live price sockets', primary:'Manual public WS (Kraken/Coinbase/Binance US/OKX/Bybit/Bitget/Gate/Hyperliquid)', fallbacks:['REST quote chain'], state:'LIVE_CAPABLE', nearLimit:'Socket drop = REST fallback + STALE label; no silent reconnect hammer.', truth:'Sockets do not feed trading screens yet; 1s chart NOT_CONNECTED.' },
];
export const DEX_CEX_SCREENS = [...new Set(DEX_CEX_FUNCTIONS.flatMap(f => f.screens))];
export function dexCexCounts() {
  const by = (s: FnState) => DEX_CEX_FUNCTIONS.filter(f => f.state === s).length;
  return { total: DEX_CEX_FUNCTIONS.length, dex: DEX_CEX_FUNCTIONS.filter(f=>f.area==='DEX').length,
    cex: DEX_CEX_FUNCTIONS.filter(f=>f.area==='CEX').length, both: DEX_CEX_FUNCTIONS.filter(f=>f.area==='BOTH').length,
    liveCapable: by('LIVE_CAPABLE'), recordedLive: by('RECORDED_LIVE'), keyStored: by('KEY_STORED'),
    notConnected: by('NOT_CONNECTED'), gated: by('GATED'), local: by('LOCAL'), noDataByDesign: by('NO_DATA_BY_DESIGN'),
    screens: DEX_CEX_SCREENS.length, canExecute: false as const };
}
export function validateDexCex(): string[] {
  const bad: string[] = [];
  for (const f of DEX_CEX_FUNCTIONS) {
    if (!f.screens.length || !f.need || !f.truth || !f.nearLimit) bad.push(f.id + ': incomplete');
    if (f.state === 'LIVE_CAPABLE' && f.fallbacks.length < 1) bad.push(f.id + ': live with no fallback');
    if (/guaranteed|100% profit/i.test(f.truth)) bad.push(f.id + ': forbidden claim');
  }
  if (!DEX_CEX_FUNCTIONS.some(f => f.id === 'both.execution' && f.state === 'GATED')) bad.push('execution gate missing');
  return bad;
}
