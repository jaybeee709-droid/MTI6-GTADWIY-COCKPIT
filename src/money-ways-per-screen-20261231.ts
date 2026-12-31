/* MONEY WAYS PER SCREEN (Daniel Dec 31): "We still have all the way
 * we get money in this world in those screen."
 * Every way MTI6 can make money, mapped to its unique dashboard
 * screen (unique-dex-cex-dashboards 15 screens + Earnings World),
 * how the money is made in plain words, readiness, and the exact
 * step left for Daniel.
 * Law: profits-only (money/metals to Daniel only from verified
 * profits; he loses money only by spending it). Payout and profit
 * UNKNOWN until measured after costs — never invented, never
 * promised. PREPARED / paper / observe only; execution DISABLED;
 * bots discover, rank, explain, prepare — Daniel approves and
 * signs in his own wallet/account. Fallback ends NO_DATA. */

export type MoneyWayReadiness =
  | 'RUNS_TODAY'     // wired feed/paper/catalog, no Daniel step to observe/prepare
  | 'CATALOG'        // named + feed named, not wired into its screen yet
  | 'MISSING_LEG'    // build work owed, no key needed
  | 'DANIEL_STEP'    // needs Daniel key/wallet/ruling (env NAMES only)
  | 'GATED_DISABLED';// execution itself: disabled by design

export interface MoneyWay {
  id: string;
  moneyWay: string;        // the way money is made
  screenId: string;        // unique dashboard screen id
  screenTitle: string;     // that screen's title
  howMoneyMade: string;    // plain words, no jargon promise
  readiness: MoneyWayReadiness;
  mode: 'PREPARED' | 'PAPER' | 'OBSERVE' | 'CATALOG_ONLY' | 'DISABLED';
  danielStep: string;      // exact step left for Daniel, or 'none'
  envNames: string[];      // env NAMES only, never values
  profitsOnly: true;       // profits rule on every row
  payout: 'UNKNOWN';       // never invented
  profit: 'UNKNOWN';       // UNKNOWN until measured after costs
  fallback: string;        // always ends NO_DATA
  canExecute: false;
  truth: string;
}

const FB = 'Feed fails -> next provider -> stale labelled STALE -> NO_DATA.';
const NONE = 'none';
const base = { profitsOnly: true as const, payout: 'UNKNOWN' as const, profit: 'UNKNOWN' as const, fallback: FB, canExecute: false as const };

export const MONEY_WAYS_PER_SCREEN: MoneyWay[] = [
  // ---- DEX money ways ----
  { ...base, id:'dex.swap', moneyWay:'DEX swap: buy low, sell higher on-chain', screenId:'dex-swap', screenTitle:'DEX Swap Desk', howMoneyMade:'Bots find a token price and prepare the swap quote; money is made only if Daniel signs, price rises, and he sells for more after fees/slippage.', readiness:'RUNS_TODAY', mode:'PREPARED', danielStep:'Rabby/Phantom public watch address to prepare against; he signs himself', envNames:[], truth:'Quote prepared only; signing/sending gated, execution DISABLED.' },
  { ...base, id:'dex.arbitrage', moneyWay:'Arbitrage: same coin, two prices', screenId:'arbitrage', screenTitle:'Arbitrage Spread Desk', howMoneyMade:'Bots spot a coin cheaper on one venue than another and prepare both legs; money is the gap left after fees, slippage and gas — measured, never assumed.', readiness:'CATALOG', mode:'PREPARED', danielStep:NONE, envNames:[], truth:'Gross spread observed; net UNKNOWN until costs measured.' },
  { ...base, id:'dex.yield', moneyWay:'Yield vaults: park coins, earn yield', screenId:'yield', screenTitle:'Yield Vaults', howMoneyMade:'Coins sit in a protocol vault and earn the APY shown; bots rank vaults and prepare the deposit, Daniel signs. APY moves and is never promised.', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:'Wallet public watch to prepare a deposit; he signs himself', envNames:[], truth:'APY observed via DefiLlama, never promised; ends at PREPARED.' },
  { ...base, id:'dex.liquidity', moneyWay:'Liquidity pools: earn trading fees', screenId:'dex-liquidity', screenTitle:'Liquidity Pools', howMoneyMade:'Supplying both sides of a pool earns a share of swap fees; bots show pool size/volume and prepare, Daniel signs. Impermanent loss can eat the fees.', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:'Wallet public watch to prepare a pool deposit; he signs himself', envNames:[], truth:'TVL/volume observed, never a promised return.' },
  { ...base, id:'dex.pair-discovery', moneyWay:'New pairs: find early, check safety', screenId:'dex-pairs', screenTitle:'DEX Pair Radar', howMoneyMade:'Bots surface new pairs with real liquidity early; money only if Daniel buys after the safety check and price rises. Most new pairs die — safety screen first.', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:NONE, envNames:[], truth:'Discovery is not verification; pair price is venue-specific.' },
  { ...base, id:'dex.safety', moneyWay:'Token safety: avoid losing money to scams', screenId:'dex-safety', screenTitle:'Token Safety Shield', howMoneyMade:'GoPlus checks catch honeypots/rug risks before any buy; money kept is money not lost. A clean check is a signal, never a guarantee.', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:NONE, envNames:[], truth:'Unknown is not safe; safety signal never a guarantee.' },
  { ...base, id:'dex.zerox-quote', moneyWay:'0x aggregator: better swap price', screenId:'dex-swap', screenTitle:'DEX Swap Desk', howMoneyMade:'One more quote leg hunting the best swap price across venues; a better fill is more money kept on every swap Daniel signs.', readiness:'DANIEL_STEP', mode:'PREPARED', danielStep:'Get free 0x key, paste into Netlify env himself', envNames:['MTI6_ZEROX_API_KEY'], truth:'No key = NO_DATA quote leg; other quote legs still run.' },

  // ---- CEX / perps money ways ----
  { ...base, id:'cex.spot', moneyWay:'CEX spot: buy low, sell higher', screenId:'cex-spot', screenTitle:'CEX Spot Terminal', howMoneyMade:'Bots watch spot prices and prepare the trade idea; money only if Daniel trades in his own account and sells higher after fees. No account feed is connected.', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:'Rule on a view-only CEX account feed before any account leg wires', envNames:[], truth:'Balance/positions NO_DATA, never $0.00; view-only key only, never trade/withdraw.' },
  { ...base, id:'cex.orderbook', moneyWay:'Orderbook: time entries off buy/sell walls', screenId:'cex-orderbook', screenTitle:'Orderbook Depth', howMoneyMade:'Bid/ask walls show where big orders sit, helping time a prepared entry/exit; the book itself makes no money and levels are never invented.', readiness:'MISSING_LEG', mode:'OBSERVE', danielStep:NONE, envNames:[], truth:'Coinbase/Kraken public book catalog fill owed; NO_DATA until wired.' },
  { ...base, id:'cex.tape', moneyWay:'Trades tape: follow real buying/selling', screenId:'cex-tape', screenTitle:'Trades Tape', howMoneyMade:'Real executed trades show momentum building or fading, feeding prepared ideas; tape is evidence, not income by itself.', readiness:'MISSING_LEG', mode:'OBSERVE', danielStep:NONE, envNames:[], truth:'Public trades leg owed; never invented trades.' },
  { ...base, id:'perps.funding', moneyWay:'Perps funding: get paid to hold a side', screenId:'perps-funding', screenTitle:'Perps Funding Board', howMoneyMade:'When funding is positive, shorts get paid by longs (and reverse); bots rank funding and prepare a delta-neutral idea, Daniel signs. Funding flips and can cost instead.', readiness:'RUNS_TODAY', mode:'OBSERVE', danielStep:NONE, envNames:[], truth:'Hyperliquid funding observed keyless, never a promised return.' },
  { ...base, id:'perps.cex-funding-oi', moneyWay:'CEX funding/OI/liquidations: crowd positioning', screenId:'perps-funding', screenTitle:'Perps Funding Board', howMoneyMade:'Open interest and liquidation clusters show crowded trades that can squeeze; bots prepare around them once the keyless OKX/Bybit leg is wired.', readiness:'MISSING_LEG', mode:'OBSERVE', danielStep:NONE, envNames:[], truth:'Named gap; NO_DATA until wired.' },

  // ---- Paper money ways (practice, labelled) ----
  { ...base, id:'paper.fixed-time', moneyWay:'Fixed-time up/down (Pocket-style) practice', screenId:'fixed-time', screenTitle:'Fixed-Time Arena', howMoneyMade:'Paper HIGHER/LOWER rounds on real feeds measure bot/Daniel timing skill with zero real money; real payout UNKNOWN, no binary-options execution.', readiness:'RUNS_TODAY', mode:'PAPER', danielStep:NONE, envNames:[], truth:'Paper only; Pocket Option NO_ACCOUNT_NO_API_NO_ROUTE.' },
  { ...base, id:'paper.arena', moneyWay:'Paper arena: $50 paper, max $10/trade', screenId:'paper-arena', screenTitle:'Paper Arena Ledger', howMoneyMade:'Simulated DEX practice proves whether a strategy makes paper money before any real money is risked; labelled simulation, never real profit.', readiness:'RUNS_TODAY', mode:'PAPER', danielStep:NONE, envNames:[], truth:'Unpriced paper position PENDING_NO_DATA.' },

  // ---- Earnings / news / alerts / wallet ----
  { ...base, id:'earnings.ventures', moneyWay:'Earnings World: 466 earning apps/websites/ventures', screenId:'earnings-world', screenTitle:'Earnings World', howMoneyMade:'Catalogued apps, sites and ventures (gig, cashback, surveys, freelance, content, commerce) each with trap/payout label and official link; bots rank and prepare, Daniel joins/approves himself.', readiness:'RUNS_TODAY', mode:'PREPARED', danielStep:'Pick a venture and join/approve himself; bots never sign up or spend for him', envNames:[], truth:'466 catalogued, connected/live 0; D4 place/recorded/never-pin honest.' },
  { ...base, id:'news.driven', moneyWay:'News-driven prepare: headline moves first', screenId:'news', screenTitle:'Market News Wire', howMoneyMade:'Official RSS headlines (Reuters licensed-only) flag catalysts early; bots prepare the idea with headline+link+time, Daniel decides. News alone makes no money.', readiness:'CATALOG', mode:'OBSERVE', danielStep:'Rule on licensed Reuters feed before any Reuters leg wires', envNames:[], truth:'Headline + link only; no paywall/CAPTCHA bypass, scrape last only if lawful.' },
  { ...base, id:'alerts.watch', moneyWay:'Alerts: catch the price move in time', screenId:'alerts', screenTitle:'Alerts + Watchlist', howMoneyMade:'Watch rows fire only on measured prices so a prepared idea is not missed; unmeasured input never fires and never invents a move.', readiness:'MISSING_LEG', mode:'OBSERVE', danielStep:NONE, envNames:[], truth:'Evaluator loop owed; local watchlist runs today.' },
  { ...base, id:'wallet.watch', moneyWay:'Wallet watch: see real balances/profit honestly', screenId:'wallet-watch', screenTitle:'Wallet Watch', howMoneyMade:'Public-address read-only watch shows what Daniel actually holds so profit is measured from real balances, never guessed; bots never seed/key/sign/move money.', readiness:'DANIEL_STEP', mode:'PREPARED', danielStep:'Install Rabby + Phantom, paste PUBLIC watch addresses only', envNames:[], truth:'Balances UNKNOWN until read; public watch only.' },

  // ---- Other markets catalog ----
  { ...base, id:'catalog.stocks-forex-commodities', moneyWay:'Stocks/ETF/forex/commodities: observe + paper', screenId:'cex-spot', screenTitle:'CEX Spot Terminal', howMoneyMade:'Finnhub stocks/ETF (delay-labelled) and FX/commodity reference feeds feed paper rounds and prepared ideas; no brokerage execution leg exists here.', readiness:'CATALOG', mode:'CATALOG_ONLY', danielStep:'Rule before any brokerage account/feed is connected', envNames:[], truth:'Reference/delayed quotes, not tradable execution.' },
  { ...base, id:'catalog.options', moneyWay:'Options: catalog only', screenId:'perps-funding', screenTitle:'Perps Funding Board', howMoneyMade:'Options data catalogued for learning/prepared ideas only; no options position can be opened in MTI6 today.', readiness:'CATALOG', mode:'CATALOG_ONLY', danielStep:'Rule before any options account/feed is connected', envNames:[], truth:'Catalog only; execution DISABLED.' },

  // ---- The gate itself ----
  { ...base, id:'gate.execution', moneyWay:'Real execution: Daniel approves and signs', screenId:'wallet-watch', screenTitle:'Wallet Watch', howMoneyMade:'Every money way above ends at PREPARED/paper; real money moves only when Daniel approves and signs in his own wallet/account. Bots never sign, send, flip or withdraw.', readiness:'GATED_DISABLED', mode:'DISABLED', danielStep:'His tap/sign on every real action; no blanket execution approval exists', envNames:[], truth:'Wallet ladder MONITOR->ANALYZE->RECOMMEND->PREPARE->OWNER APPROVAL; EXECUTE not enabled.' },
];

export const MONEY_WAY_SCREEN_IDS = [
  'dex-swap','dex-pairs','dex-liquidity','dex-safety','cex-spot','cex-orderbook',
  'cex-tape','perps-funding','fixed-time','paper-arena','arbitrage','yield',
  'alerts','news','wallet-watch','earnings-world',
] as const;

export function validateMoneyWaysPerScreen(rows: MoneyWay[] = MONEY_WAYS_PER_SCREEN): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  const screens = new Set<string>(MONEY_WAY_SCREEN_IDS as unknown as string[]);
  for (const r of rows) {
    if (ids.has(r.id)) bad.push(r.id + ': duplicate id');
    ids.add(r.id);
    if (!screens.has(r.screenId)) bad.push(r.id + ': unknown screen ' + r.screenId);
    if (!r.howMoneyMade || r.howMoneyMade.length < 40) bad.push(r.id + ': howMoneyMade too thin');
    if (r.profitsOnly !== true) bad.push(r.id + ': profits-only missing');
    if (r.payout !== 'UNKNOWN' || r.profit !== 'UNKNOWN') bad.push(r.id + ': payout/profit must be UNKNOWN');
    if (!r.fallback.includes('NO_DATA')) bad.push(r.id + ': fallback must end NO_DATA');
    if (r.canExecute !== false) bad.push(r.id + ': canExecute must be false');
    if (!r.danielStep) bad.push(r.id + ': danielStep missing');
    for (const e of r.envNames) if (!/^MTI6_[A-Z0-9_]+$/.test(e)) bad.push(r.id + ': env name shape ' + e);
    if (/guaranteed|risk-free|100% win/i.test(r.howMoneyMade + r.truth)) bad.push(r.id + ': fake claim wording');
  }
  // every unique screen carries at least one money way
  for (const s of MONEY_WAY_SCREEN_IDS) {
    if (!rows.some(r => r.screenId === s)) bad.push(s + ': screen has no money way');
  }
  return bad;
}

export function moneyWaysPerScreenCounts(rows: MoneyWay[] = MONEY_WAYS_PER_SCREEN) {
  const by = (k: MoneyWayReadiness) => rows.filter(r => r.readiness === k).length;
  return {
    total: rows.length,
    screens: new Set(rows.map(r => r.screenId)).size,
    runsToday: by('RUNS_TODAY'),
    catalog: by('CATALOG'),
    missingLeg: by('MISSING_LEG'),
    danielStep: by('DANIEL_STEP'),
    gatedDisabled: by('GATED_DISABLED'),
    prepared: rows.filter(r => r.mode === 'PREPARED').length,
    paper: rows.filter(r => r.mode === 'PAPER').length,
    observe: rows.filter(r => r.mode === 'OBSERVE').length,
    danielStepsNamed: rows.filter(r => r.danielStep !== 'none').length,
    profitsOnly: rows.every(r => r.profitsOnly),
    canExecute: false as const,
    execution: 'DISABLED' as const,
  };
}
