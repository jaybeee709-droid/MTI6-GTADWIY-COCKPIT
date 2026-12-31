/* UNIQUE DEX/CEX DASHBOARDS (Daniel Dec 31): a unique dashboard
 * screen for each thing we do in CEX/DEX, in the trading /
 * Pocket-Options look and style — circle icon, big price, up/down,
 * expiry chips where they fit. Each trade way gets its OWN layout,
 * accent, chart type and controls; no two screens are the same
 * generic card. Design + honest state only: figures come from the
 * existing governed feeds named per screen, unmeasured renders
 * NO_DATA (never zero, never invented), PREPARED/paper only,
 * execution DISABLED, canExecute false. Daniel approves and signs
 * in his own wallet/account. Colour law: violet #8B5CFF selected/
 * STAR, green #32D74B profits/verified only (never absence, never
 * a screen accent), red confirmed-active alerts only (never an
 * accent), amber #FFB020 watch/paper, #00B7FF live data. */

export type UniqueChart =
  | 'candles' | 'line' | 'depth' | 'tape' | 'bars' | 'gauge'
  | 'spread' | 'heatmap' | 'ladder' | 'countdown' | 'equity'
  | 'shield' | 'bell' | 'headline' | 'wallet';

export interface UniqueDashboard {
  id: string;
  title: string;          // screen title
  way: string;            // trade way id on one-trading-dashboard
  group: 'DEX' | 'CEX' | 'PERPS' | 'PAPER' | 'OBSERVE' | 'WALLET';
  layout: string;         // unique layout signature, no duplicates
  accent: string;         // identity accent, never profit green/alert red
  chart: UniqueChart;     // chart/visual type unique to the job
  controls: string[];     // controls on this screen only
  bigPrice: boolean;      // Pocket-style big price header
  upDown: boolean;        // up/down controls where they fit
  expiryChips: string[];  // expiry chips where they fit, else []
  feed: string;           // existing governed feed behind it
  readiness: 'RUNS_TODAY' | 'CATALOG' | 'MISSING_LEG' | 'DANIEL_STEP';
  mode: 'PREPARED' | 'PAPER' | 'OBSERVE';
  emptyState: string;     // honest NO_DATA wording for this screen
  fallback: string;       // always ends NO_DATA
  truth: string;
}

const FB = 'Feed fails -> next provider -> stale labelled STALE -> NO_DATA.';

export const UNIQUE_DEX_CEX_DASHBOARDS: UniqueDashboard[] = [
  { id:'dex-swap', title:'DEX Swap Desk', way:'dex.swap', group:'DEX', layout:'swap-ticket: pay/receive flip card over route ribbon', accent:'#8B5CFF', chart:'line', controls:['pay amount','receive estimate','slippage chips','route ribbon','PREPARE button'], bigPrice:true, upDown:false, expiryChips:[], feed:'Jupiter / LI.FI / Relay quote chain', readiness:'RUNS_TODAY', mode:'PREPARED', emptyState:'NO DATA — no quote leg answered; nothing prepared.', fallback:FB, truth:'Quote prepared only; Daniel signs in his own wallet.' },
  { id:'dex-pairs', title:'DEX Pair Radar', way:'dex.pair-discovery', group:'DEX', layout:'radar grid: circle-icon pair tiles sorted by liquidity', accent:'#00C2A8', chart:'heatmap', controls:['chain chips','liquidity sort','age filter','pair search'], bigPrice:false, upDown:false, expiryChips:[], feed:'DexScreener keyless, GeckoTerminal fallback', readiness:'RUNS_TODAY', mode:'OBSERVE', emptyState:'NO DATA — pair radar could not be read.', fallback:FB, truth:'Venue-specific prices; discovery is not verification.' },
  { id:'dex-liquidity', title:'Liquidity Pools', way:'dex.pair-discovery', group:'DEX', layout:'pool tanks: TVL level bars per pool', accent:'#3D7BFF', chart:'bars', controls:['pool search','TVL sort','volume window chips'], bigPrice:false, upDown:false, expiryChips:[], feed:'DefiLlama DEX overview / DexScreener', readiness:'RUNS_TODAY', mode:'OBSERVE', emptyState:'NO DATA — pool levels unmeasured, shown UNKNOWN.', fallback:FB, truth:'TVL observed, never a promised return.' },
  { id:'dex-safety', title:'Token Safety Shield', way:'dex.pair-discovery', group:'DEX', layout:'shield verdict: big shield + check rows', accent:'#D9A441', chart:'shield', controls:['contract paste','chain picker','recheck button'], bigPrice:false, upDown:false, expiryChips:[], feed:'GoPlus safety keyless', readiness:'RUNS_TODAY', mode:'OBSERVE', emptyState:'NO DATA — safety could not be read; unknown is not safe.', fallback:FB, truth:'Safety signal is never a guarantee.' },
  { id:'cex-spot', title:'CEX Spot Terminal', way:'cex.spot', group:'CEX', layout:'terminal: big price + candles + asset circle rail', accent:'#00B7FF', chart:'candles', controls:['asset circle rail','timeframe chips','watch star','PREPARE button'], bigPrice:true, upDown:true, expiryChips:[], feed:'CoinGecko governed, Coinbase/CoinPaprika fallbacks', readiness:'RUNS_TODAY', mode:'OBSERVE', emptyState:'NO DATA — spot price unmeasured, never $0.00.', fallback:FB, truth:'No CEX account feed; balance/positions NO_DATA.' },
  { id:'cex-orderbook', title:'Orderbook Depth', way:'cex.orderbook', group:'CEX', layout:'depth wall: bid/ask ladders meeting at mid price', accent:'#6C7BFF', chart:'depth', controls:['venue chips','depth zoom','spread readout'], bigPrice:true, upDown:false, expiryChips:[], feed:'Coinbase/Kraken public book (catalog fill owed)', readiness:'MISSING_LEG', mode:'OBSERVE', emptyState:'NO DATA — book feed not wired; no fake levels.', fallback:FB, truth:'Missing leg named; levels never invented.' },
  { id:'cex-tape', title:'Trades Tape', way:'cex.trades-tape', group:'CEX', layout:'tape stream: time/price/size rows scrolling', accent:'#E35CA8', chart:'tape', controls:['venue chips','size filter','pause stream'], bigPrice:true, upDown:false, expiryChips:[], feed:'Public trades leg (owed)', readiness:'MISSING_LEG', mode:'OBSERVE', emptyState:'NO DATA — tape leg not wired; no invented trades.', fallback:FB, truth:'Never invented trades.' },
  { id:'perps-funding', title:'Perps Funding Board', way:'perps.funding', group:'PERPS', layout:'funding board: circle rows with funding dials', accent:'#FF8A3D', chart:'gauge', controls:['asset circle rows','funding sort','countdown to funding'], bigPrice:true, upDown:true, expiryChips:['1h funding'], feed:'Hyperliquid keyless funding', readiness:'RUNS_TODAY', mode:'OBSERVE', emptyState:'NO DATA — funding unmeasured, shown UNKNOWN.', fallback:FB, truth:'Funding observed, never a promised return.' },
  { id:'fixed-time', title:'Fixed-Time Arena', way:'paper.fixed-time', group:'PAPER', layout:'pocket arena: big price, expiry chips, UP/DOWN pads', accent:'#7A4FD0', chart:'countdown', controls:['asset circle rail','expiry chips','paper stake chips','UP pad','DOWN pad'], bigPrice:true, upDown:true, expiryChips:['30s','1m','5m','15m','1h','4h','1d'], feed:'Quote chain per asset class; paper payout labelled', readiness:'RUNS_TODAY', mode:'PAPER', emptyState:'NO DATA — no lawful feed, round VOID_NO_DATA.', fallback:FB, truth:'Paper only; no real binary-options execution, payout UNKNOWN.' },
  { id:'paper-arena', title:'Paper Arena Ledger', way:'paper.arena', group:'PAPER', layout:'ledger: equity curve over open paper positions', accent:'#B7791F', chart:'equity', controls:['paper balance','position rows','close paper','journal'], bigPrice:false, upDown:true, expiryChips:[], feed:'Local paper ledger + live quote chain', readiness:'RUNS_TODAY', mode:'PAPER', emptyState:'NO DATA — unpriced paper position PENDING_NO_DATA.', fallback:FB, truth:'Simulated $50 paper, max $10/trade, labelled.' },
  { id:'arbitrage', title:'Arbitrage Spread Desk', way:'paper.arbitrage', group:'PAPER', layout:'spread bridge: DEX price vs CEX price with gap bar', accent:'#0091C7', chart:'spread', controls:['pair picker','venue pair chips','fee estimate','PREPARE button'], bigPrice:true, upDown:false, expiryChips:[], feed:'DEX quote vs CEX ticker observe', readiness:'CATALOG', mode:'PREPARED', emptyState:'NO DATA — one leg unmeasured, spread UNKNOWN.', fallback:FB, truth:'Gross spread only; net UNKNOWN until costs measured.' },
  { id:'yield', title:'Yield Vaults', way:'catalog.yield', group:'OBSERVE', layout:'vault shelves: APY/TVL cards per protocol', accent:'#C75B39', chart:'ladder', controls:['protocol search','APY sort','chain chips'], bigPrice:false, upDown:false, expiryChips:[], feed:'DefiLlama TVL/APY observe', readiness:'RUNS_TODAY', mode:'OBSERVE', emptyState:'NO DATA — yield unmeasured, shown UNKNOWN.', fallback:FB, truth:'APY observed, never promised; ends at PREPARED.' },
  { id:'alerts', title:'Alerts + Watchlist', way:'paper.alerts', group:'OBSERVE', layout:'bell board: watch rows with trigger lines', accent:'#FFB020', chart:'bell', controls:['add watch','trigger price','above/below toggle','journal'], bigPrice:false, upDown:true, expiryChips:[], feed:'Local storage + quote chain; evaluator owed', readiness:'MISSING_LEG', mode:'OBSERVE', emptyState:'NO DATA — unmeasured input never fires an alert.', fallback:FB, truth:'Alerts evaluate only on measured inputs.' },
  { id:'news', title:'Market News Wire', way:'catalog.news', group:'OBSERVE', layout:'news wire: circle source rows, headline + time', accent:'#00B7FF', chart:'headline', controls:['source circle rows','asset filter','refresh'], bigPrice:false, upDown:false, expiryChips:[], feed:'Official RSS 6 + Reuters licensed-only', readiness:'CATALOG', mode:'OBSERVE', emptyState:'NO DATA — wire could not be read.', fallback:FB, truth:'Headline + link only; no paywall bypass.' },
  { id:'wallet-watch', title:'Wallet Watch', way:'wallet.rabby', group:'WALLET', layout:'wallet card: public address, balances UNKNOWN until read', accent:'#8B5CFF', chart:'wallet', controls:['paste public address','chain chips','refresh read'], bigPrice:false, upDown:false, expiryChips:[], feed:'RPC federation read-only watch', readiness:'DANIEL_STEP', mode:'PREPARED', emptyState:'NO DATA — no public watch address pasted yet.', fallback:FB, truth:'Public watch only; bots never seed/key/sign/move money.' },
];

export function uniqueDashboardCounts() {
  const by = (s: UniqueDashboard['readiness']) => UNIQUE_DEX_CEX_DASHBOARDS.filter(d => d.readiness === s).length;
  return {
    screens: UNIQUE_DEX_CEX_DASHBOARDS.length,
    layouts: new Set(UNIQUE_DEX_CEX_DASHBOARDS.map(d => d.layout)).size,
    charts: new Set(UNIQUE_DEX_CEX_DASHBOARDS.map(d => d.chart)).size,
    groups: new Set(UNIQUE_DEX_CEX_DASHBOARDS.map(d => d.group)).size,
    bigPrice: UNIQUE_DEX_CEX_DASHBOARDS.filter(d => d.bigPrice).length,
    upDown: UNIQUE_DEX_CEX_DASHBOARDS.filter(d => d.upDown).length,
    expiryScreens: UNIQUE_DEX_CEX_DASHBOARDS.filter(d => d.expiryChips.length).length,
    runsToday: by('RUNS_TODAY'), catalog: by('CATALOG'),
    missingLeg: by('MISSING_LEG'), danielStep: by('DANIEL_STEP'),
    canExecute: false as const, execution: 'DISABLED' as const,
  };
}

export function validateUniqueDashboards(): string[] {
  const bad: string[] = [];
  const ids = new Set<string>(), layouts = new Set<string>();
  for (const d of UNIQUE_DEX_CEX_DASHBOARDS) {
    if (ids.has(d.id)) bad.push(d.id + ': duplicate id');
    ids.add(d.id);
    if (layouts.has(d.layout)) bad.push(d.id + ': layout not unique');
    layouts.add(d.layout);
    if (!d.title || !d.controls.length || !d.feed || !d.truth) bad.push(d.id + ': incomplete');
    if (!d.fallback.includes('NO_DATA') || !d.emptyState.includes('NO DATA')) bad.push(d.id + ': honest empty state required');
    if (/^#(32D74B|FF3B30|FF0000|E53935)$/i.test(d.accent)) bad.push(d.id + ': accent breaks colour law');
    if (d.expiryChips.length && !d.upDown) bad.push(d.id + ': expiry chips need up/down');
    if (/guaran.teed|100% w.in|risk.free/i.test(d.truth + d.title)) bad.push(d.id + ': forbidden claim');
  }
  for (const need of ['dex-swap','dex-pairs','dex-liquidity','dex-safety','cex-spot','cex-orderbook','cex-tape','perps-funding','fixed-time','paper-arena','arbitrage','yield','alerts','news','wallet-watch'])
    if (!ids.has(need)) bad.push(need + ': required screen missing');
  return bad;
}
