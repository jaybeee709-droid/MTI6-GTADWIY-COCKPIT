/* Bot trade-knowledge categories, per timeframe (2026-12-24).
 *
 * What a bot must KNOW before it may even prepare a trade idea,
 * organised by knowledge category x trading timeframe. This is a
 * knowledge map and a pure checklist classifier — nothing here
 * fetches data, holds a key, sizes a real position, or places an
 * order. Every output ends at PREPARED (prepare-only).
 *
 * Honesty rules:
 *  - Knowing what a category requires is NOT having the data. Each
 *    category carries its honest data state: NOT_CONNECTED (no feed
 *    wired into this module) or UNMEASURED (nothing measured or
 *    recorded yet). UNMEASURED is never 0; NOT_CONNECTED is never a
 *    live value; a formula known is not an indicator measured.
 *  - Importance is per timeframe: latency decides a scalp and is
 *    nearly irrelevant to a long-term hold; tax records are the
 *    reverse. The classifier returns the checklist for the exact
 *    category + timeframe asked, never a generic average.
 *  - No category, timeframe, or checklist can promise profit:
 *    guaranteedProfit is false everywhere, canExecute is false
 *    everywhere, execution stays DISABLED by owner gate. Wallet
 *    EXECUTE remains disabled by design; this module adds no path
 *    around it and no provider here carries financial execution.
 *  - Unknown category/timeframe input is UNKNOWN_*, with an empty
 *    checklist — never guessed into the nearest match.
 *
 * Pure data + classifier. No fetch, no fs, no storage, no keys.
 * Execution DISABLED; main/PR #1/production untouched.
 */

export const TRADE_KNOWLEDGE_EXECUTION = 'DISABLED' as const;

export type TradeTimeframe = 'SCALP' | 'INTRADAY' | 'SWING' | 'POSITION' | 'LONG_TERM';

export interface TimeframeDef {
  id: TradeTimeframe;
  label: string;
  /** Typical holding period / bar sizes. Descriptive, not a rule. */
  horizon: string;
  decisionCadence: string;
}

export const TRADE_TIMEFRAMES: readonly TimeframeDef[] = [
  { id: 'SCALP', label: 'Scalp', horizon: 'seconds to minutes (tick / 1m bars)', decisionCadence: 'continuous; stale data is wrong data' },
  { id: 'INTRADAY', label: 'Intraday / day trade', horizon: 'minutes to hours, flat by session end (1m–1h bars)', decisionCadence: 'per bar; session clock matters' },
  { id: 'SWING', label: 'Swing', horizon: 'days to weeks (4h–1d bars)', decisionCadence: 'per bar close; overnight/weekend gaps count' },
  { id: 'POSITION', label: 'Position', horizon: 'weeks to months (1d–1w bars)', decisionCadence: 'weekly review; thesis over ticks' },
  { id: 'LONG_TERM', label: 'Long-term hold', horizon: 'months to years (1w–1M bars)', decisionCadence: 'monthly/quarterly review; records and security dominate' },
] as const;

export type KnowledgeImportance = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

/** Honest state of the underlying data for a category.
 *  NOT_CONNECTED: no feed/source is wired into this module.
 *  UNMEASURED: the thing could be computed/recorded, but no
 *  measured value exists yet — never read as 0 or as "fine". */
export type KnowledgeDataState = 'NOT_CONNECTED' | 'UNMEASURED';

export type TradeKnowledgeCategoryId =
  | 'MARKET_DATA_TICKS'
  | 'ORDER_BOOK_DEPTH'
  | 'INDICATORS'
  | 'FEES_SPREAD_SLIPPAGE'
  | 'LIQUIDITY'
  | 'RISK_SIZING'
  | 'NEWS_EVENTS'
  | 'ON_CHAIN'
  | 'SENTIMENT'
  | 'BACKTEST_PAPER'
  | 'LATENCY_INFRA'
  | 'TAX_RECORDS'
  | 'SECURITY_KEYS';

export interface TradeKnowledgeCategory {
  id: TradeKnowledgeCategoryId;
  label: string;
  /** What the bot must know in this category, at any timeframe. */
  mustKnow: string[];
  /** Importance at each timeframe; mattersMost derives from this. */
  importance: Record<TradeTimeframe, KnowledgeImportance>;
  /** Extra required knowledge that only bites at that timeframe. */
  timeframeExtras: Partial<Record<TradeTimeframe, string[]>>;
  dataState: KnowledgeDataState;
  /** Why the data state is what it is — named, never papered over. */
  dataStateNote: string;
  /** The most this category may ever produce: prepare-only. */
  prepareOnlyOutput: string;
}

export const TRADE_KNOWLEDGE_CATEGORIES: readonly TradeKnowledgeCategory[] = [
  {
    id: 'MARKET_DATA_TICKS',
    label: 'Market data / ticks',
    mustKnow: [
      'Instrument identity: exact symbol, venue, quote currency, contract/pool identity — same ticker is not same asset',
      'Last price, bid, ask, and their timestamps; a price without a timestamp has UNKNOWN freshness',
      'Candle construction: bar interval, timezone/session boundaries, open/high/low/close/volume definitions',
      'Feed provenance: which provider, observation-only or account feed, and its known delay',
      'Gap/staleness handling: missing bars and frozen feeds are NO_DATA, never carried-forward truth',
      'Corporate/contract events that rewrite history: splits, migrations, redenominations, delistings',
    ],
    importance: { SCALP: 'CRITICAL', INTRADAY: 'CRITICAL', SWING: 'HIGH', POSITION: 'MEDIUM', LONG_TERM: 'LOW' },
    timeframeExtras: {
      SCALP: ['Tick-level sequence and trade-by-trade prints, not just 1m closes', 'Clock sync: local clock vs venue clock offset, measured'],
      INTRADAY: ['Session open/close and auction behaviour for the venue', 'Pre/post-market or 24h-session boundaries for the asset class'],
      SWING: ['Daily-close source of truth and weekend gap history'],
      LONG_TERM: ['Long-history adjustments (splits/dividends/token migrations) so old prices stay comparable'],
    },
    dataState: 'NOT_CONNECTED',
    dataStateNote: 'No tick/candle feed is wired into this module. Price observation elsewhere in MTI6 is not a tick feed and is not claimed here.',
    prepareOnlyOutput: 'PREPARED data-requirements note (instrument, bars, freshness window) — no price is quoted from this module',
  },
  {
    id: 'ORDER_BOOK_DEPTH',
    label: 'Order book / depth',
    mustKnow: [
      'Best bid/ask, spread, and depth at each level (size available, not just price)',
      'Book imbalance and how fast levels refill or vanish (spoofing/fleeting liquidity exist)',
      'Market vs limit order mechanics, queue position, partial fills, time-in-force options',
      'AMM equivalent where there is no book: pool reserves, price impact curve, concentrated-liquidity ranges',
      'Halt/auction/limit-up-down states where the book is not tradeable at shown prices',
    ],
    importance: { SCALP: 'CRITICAL', INTRADAY: 'HIGH', SWING: 'MEDIUM', POSITION: 'LOW', LONG_TERM: 'LOW' },
    timeframeExtras: {
      SCALP: ['Level-2 update rate and snapshot-vs-delta reconciliation', 'Queue position decay: how fast a resting order goes stale'],
      INTRADAY: ['Depth around session open/close and news prints, when the book thins'],
      SWING: ['Whether intended size can exit over days without moving the price (see LIQUIDITY)'],
    },
    dataState: 'NOT_CONNECTED',
    dataStateNote: 'No order-book or pool-depth feed is connected here; depth shown anywhere else is not imported as fact.',
    prepareOnlyOutput: 'PREPARED depth-requirements note (levels, refresh rate, AMM-vs-book) — no fill is simulated as real',
  },
  {
    id: 'INDICATORS',
    label: 'Indicators (trend / momentum / volatility / volume)',
    mustKnow: [
      'Trend: moving averages / structure (higher highs/lows), and what would invalidate the trend read',
      'Momentum: RSI/MACD-style measures, their lag, and divergence as observation, not prophecy',
      'Volatility: ATR / realised volatility / Bollinger width — position size and stop distance depend on it',
      'Volume: volume vs its own average, volume profile / VWAP where the venue supports it',
      'Indicator inputs: exact bar series, warm-up period, and repainting behaviour (closed bars only)',
      'Parameter honesty: chosen parameters and why; curve-fit parameters are a backtest artefact, not knowledge',
    ],
    importance: { SCALP: 'HIGH', INTRADAY: 'CRITICAL', SWING: 'CRITICAL', POSITION: 'HIGH', LONG_TERM: 'MEDIUM' },
    timeframeExtras: {
      SCALP: ['Microstructure noise: indicators on tick/1m bars whipsaw; know the false-signal rate'],
      INTRADAY: ['VWAP/session-anchored measures and time-of-day volume pattern'],
      SWING: ['Higher-timeframe trend alignment (daily vs weekly) before any lower-timeframe trigger'],
      POSITION: ['Weekly/monthly trend and volatility regime, not daily noise'],
      LONG_TERM: ['Cycle-scale measures only; short indicators are noise at this horizon'],
    },
    dataState: 'UNMEASURED',
    dataStateNote: 'Formulas are knowledge; values are not. No bar series is handed to this module, so no indicator value is measured or claimed.',
    prepareOnlyOutput: 'PREPARED indicator spec (family, inputs, warm-up, invalidation) — no signal, no buy/sell call',
  },
  {
    id: 'FEES_SPREAD_SLIPPAGE',
    label: 'Fees / spread / slippage',
    mustKnow: [
      'Venue fee schedule: maker vs taker, tiers, minimums, and which side of it a prepared plan would pay',
      'Spread cost: crossing bid→ask is a cost paid on entry and again on exit',
      'Slippage: expected price vs fill price as a function of size, depth, and volatility',
      'Funding/borrow/interest where applicable (perps, margin) — holding cost per interval',
      'Network/gas and withdrawal fees where on-chain settlement is involved',
      'Round-trip cost as % of position: the move must clear costs before it is anything else',
    ],
    importance: { SCALP: 'CRITICAL', INTRADAY: 'CRITICAL', SWING: 'HIGH', POSITION: 'MEDIUM', LONG_TERM: 'LOW' },
    timeframeExtras: {
      SCALP: ['Cost per round trip vs typical scalp target — if costs eat the target, the plan is dead on paper'],
      INTRADAY: ['Cumulative daily cost of repeated entries; overtrading cost accounting'],
      POSITION: ['Funding/borrow accrual over weeks can exceed the original thesis edge'],
      LONG_TERM: ['Custody/transfer/withdrawal costs and tax-on-disposal interaction (see TAX_RECORDS)'],
    },
    dataState: 'UNMEASURED',
    dataStateNote: 'No venue fee schedule is recorded here and no fill has ever been measured; costs are UNKNOWN, never assumed 0.',
    prepareOnlyOutput: 'PREPARED cost worksheet with UNKNOWN fields named — no net-return figure is produced',
  },
  {
    id: 'LIQUIDITY',
    label: 'Liquidity',
    mustKnow: [
      'Average daily volume / pool TVL vs intended position size (size as % of daily flow)',
      'Exit liquidity under stress: depth when everyone sells, not depth on a quiet day',
      'Venue fragmentation: same asset, different venues/pools, different real liquidity',
      'Lockups, vesting unlocks, low-float manipulation risk, and delisting risk',
      'Stablecoin/quote-asset liquidity: the exit asset must itself be exitable',
    ],
    importance: { SCALP: 'CRITICAL', INTRADAY: 'HIGH', SWING: 'HIGH', POSITION: 'HIGH', LONG_TERM: 'MEDIUM' },
    timeframeExtras: {
      SCALP: ['Second-by-second depth; a scalp in a thin book pays the spread twice and moves its own exit'],
      SWING: ['Multi-day exit plan: staged exits vs one print into thin depth'],
      POSITION: ['Unlock/vesting calendar over the holding period'],
      LONG_TERM: ['Survivorship: will this venue/pool/asset plausibly exist and stay liquid for years'],
    },
    dataState: 'NOT_CONNECTED',
    dataStateNote: 'No volume/depth/TVL feed is connected here; liquidity is UNKNOWN per asset, never assumed adequate.',
    prepareOnlyOutput: 'PREPARED liquidity checklist (size vs flow, stress exit) — no asset is certified liquid',
  },
  {
    id: 'RISK_SIZING',
    label: 'Risk sizing / stop / max loss',
    mustKnow: [
      'Owner-set max loss: per idea, per day, and total — set by Daniel, never inferred by a bot',
      'Position sizing from risk: size = allowed loss ÷ stop distance, not size from conviction',
      'Stop definition: price/structure/time invalidation, and gap-through-stop risk (a stop is not a floor)',
      'Correlation: several "separate" positions that are one bet in a crash',
      'Drawdown behaviour: what the plan does after losses (halt rules), decided before, not during',
      'Leverage/margin liquidation mechanics where relevant — liquidation price is a hard fact to know',
    ],
    importance: { SCALP: 'CRITICAL', INTRADAY: 'CRITICAL', SWING: 'CRITICAL', POSITION: 'CRITICAL', LONG_TERM: 'HIGH' },
    timeframeExtras: {
      SCALP: ['Per-trade loss cap tiny vs account; many small losses compound fast'],
      INTRADAY: ['Daily max-loss halt: the day ends when it is hit, no revenge entries'],
      SWING: ['Overnight/weekend gap risk sized in; stop distance wider than intraday noise'],
      POSITION: ['Thesis-invalidation exit vs price stop; rebalancing bands'],
      LONG_TERM: ['Concentration limits and total-loss tolerance for a single asset going to zero'],
    },
    dataState: 'UNMEASURED',
    dataStateNote: 'No account balance, owner risk limits, or position exists in this module; sizing inputs are UNMEASURED, never defaulted.',
    prepareOnlyOutput: 'PREPARED risk worksheet (max loss, stop, size formula with UNKNOWN inputs) — no position is opened',
  },
  {
    id: 'NEWS_EVENTS',
    label: 'News / events',
    mustKnow: [
      'Scheduled events calendar: earnings, CPI/FOMC-style releases, unlocks, listings, expiries',
      'Unscheduled event handling: hacks, halts, regulatory actions — and the rule to stand aside',
      'Source quality: primary source vs headline vs social rumour; timestamp and provenance',
      'Event volatility pattern: spreads widen and books thin into prints',
      'Asset-specific catalysts: protocol upgrades, governance votes, contract migrations',
    ],
    importance: { SCALP: 'HIGH', INTRADAY: 'CRITICAL', SWING: 'HIGH', POSITION: 'HIGH', LONG_TERM: 'MEDIUM' },
    timeframeExtras: {
      SCALP: ['Release-second behaviour: first print is often the fake move; latency decides who is filled'],
      INTRADAY: ['Which releases fall inside the session and the no-trade window around them'],
      SWING: ['Event dates inside the holding window and gap risk over them'],
      LONG_TERM: ['Regulatory/structural change monitoring rather than headline reaction'],
    },
    dataState: 'NOT_CONNECTED',
    dataStateNote: 'No news/event feed is connected here; the calendar is UNKNOWN, never assumed empty.',
    prepareOnlyOutput: 'PREPARED event-watch list with UNKNOWN dates named — no headline is relayed as fact',
  },
  {
    id: 'ON_CHAIN',
    label: 'On-chain',
    mustKnow: [
      'Contract identity: verified contract address, chain, and lookalike/scam-token checks',
      'Holder distribution: whale concentration, insider/team allocations, mint/freeze authorities',
      'Liquidity lock/burn status and pool ownership — who can pull liquidity',
      'Flows: exchange inflows/outflows, large transfers, and their limits as a signal',
      'Network state: gas/fee level, congestion, finality/reorg behaviour of the chain',
      'Approval hygiene: what a token approval grants and to whom (see SECURITY_KEYS)',
    ],
    importance: { SCALP: 'MEDIUM', INTRADAY: 'HIGH', SWING: 'HIGH', POSITION: 'HIGH', LONG_TERM: 'HIGH' },
    timeframeExtras: {
      SCALP: ['Mempool/MEV reality: pending transactions are visible and can be front-run'],
      INTRADAY: ['Large-transfer alerts inside the session vs normal flow baseline'],
      POSITION: ['Unlock/vesting and treasury movements over the holding period'],
      LONG_TERM: ['Protocol governance, upgrade keys, and who can change the rules under a held asset'],
    },
    dataState: 'NOT_CONNECTED',
    dataStateNote: 'No chain data is read by this module. Public-chain observation elsewhere is observation only, never transaction authority.',
    prepareOnlyOutput: 'PREPARED on-chain checklist (contract, holders, authorities) — no contract is called, nothing is signed',
  },
  {
    id: 'SENTIMENT',
    label: 'Sentiment',
    mustKnow: [
      'What the sentiment source actually measures (posts, funding, positioning, surveys) and its bias',
      'Crowding: extreme one-sided positioning/funding as fragility, not as a direction guarantee',
      'Fear/greed-style composites: inputs, lag, and that they describe the past move',
      'Bot/manipulation contamination in social metrics; volume of posts is not conviction',
      'Sentiment vs price divergence handling, decided in advance',
    ],
    importance: { SCALP: 'LOW', INTRADAY: 'MEDIUM', SWING: 'HIGH', POSITION: 'HIGH', LONG_TERM: 'MEDIUM' },
    timeframeExtras: {
      INTRADAY: ['Funding-rate extremes on perps as intraday crowding gauge'],
      SWING: ['Positioning build-up over days; sentiment extremes at swing turning zones'],
      LONG_TERM: ['Cycle sentiment (capitulation/euphoria) as context for review, not timing'],
    },
    dataState: 'NOT_CONNECTED',
    dataStateNote: 'No sentiment source is connected here; sentiment is UNKNOWN, never invented from price alone.',
    prepareOnlyOutput: 'PREPARED sentiment-source spec (what it measures, its bias) — no sentiment score is produced',
  },
  {
    id: 'BACKTEST_PAPER',
    label: 'Backtest / paper trading',
    mustKnow: [
      'Backtest integrity: no look-ahead, closed-bar signals, realistic fees/spread/slippage included',
      'Out-of-sample and walk-forward discipline; in-sample fit proves nothing',
      'Survivorship and selection bias in the asset universe tested',
      'Paper-trading rules: same sizing/stops/costs as the prepared plan, fills marked simulated',
      'Sample size and regime coverage: how many trades, across which market conditions',
      'Demo/simulated results must stay labelled simulated — never presented as live performance',
    ],
    importance: { SCALP: 'CRITICAL', INTRADAY: 'CRITICAL', SWING: 'HIGH', POSITION: 'MEDIUM', LONG_TERM: 'LOW' },
    timeframeExtras: {
      SCALP: ['Tick-data backtest or it did not happen: bar-level tests hide scalp costs and queue reality'],
      INTRADAY: ['Session-by-session results; one good day is not an edge'],
      SWING: ['Gap-through-stop fills modelled, not stop-price fills assumed'],
      LONG_TERM: ['Decade-scale tests are regime stories, not statistics; treat accordingly'],
    },
    dataState: 'UNMEASURED',
    dataStateNote: 'No backtest or paper run is recorded in this module; performance is UNMEASURED, never 0 and never positive by default.',
    prepareOnlyOutput: 'PREPARED test plan (data, costs, out-of-sample split) — no performance claim of any kind',
  },
  {
    id: 'LATENCY_INFRA',
    label: 'Latency / infrastructure',
    mustKnow: [
      'End-to-end delay budget: feed → decision → venue, and which leg dominates',
      'Rate limits and API quotas per provider/venue; behaviour when throttled',
      'Clock sync and timestamp discipline across feed, bot, and venue',
      'Failure modes: feed drop, venue outage, stale-data detection and safe stand-down',
      'Where the bot runs (device/host uptime) and what happens when it sleeps or restarts',
    ],
    importance: { SCALP: 'CRITICAL', INTRADAY: 'HIGH', SWING: 'LOW', POSITION: 'LOW', LONG_TERM: 'LOW' },
    timeframeExtras: {
      SCALP: ['Measured round-trip latency, not assumed; co-location-grade claims need evidence'],
      INTRADAY: ['Reconnect/replay behaviour after a mid-session drop'],
      SWING: ['Daily job reliability: the bar-close check must actually run'],
    },
    dataState: 'UNMEASURED',
    dataStateNote: 'No latency has been measured and no always-on runtime is claimed; worker runtime stays owner-gated.',
    prepareOnlyOutput: 'PREPARED infra requirements note (delay budget, stand-down rule) — no speed is claimed',
  },
  {
    id: 'TAX_RECORDS',
    label: 'Tax / records',
    mustKnow: [
      'Every disposal is a recordable event: date, asset, amount, proceeds, cost basis, fees',
      'Cost-basis method and lot tracking, chosen consistently and recorded',
      'Holding-period character (short vs long term) per jurisdiction — rules are jurisdiction-specific',
      'Income events: staking/airdrop/rewards treatment differs from disposals',
      'Wash-sale / loss-harvesting rules where they apply, and where they do not',
      'Records retention: exports from venues/wallets kept outside any single app',
    ],
    importance: { SCALP: 'HIGH', INTRADAY: 'HIGH', SWING: 'MEDIUM', POSITION: 'HIGH', LONG_TERM: 'CRITICAL' },
    timeframeExtras: {
      SCALP: ['High trade count = record-keeping burden; automated export or it will not reconcile'],
      INTRADAY: ['Same-day round trips still create disposal records'],
      POSITION: ['Holding-period boundary dates tracked per lot'],
      LONG_TERM: ['Multi-year basis records survive venue closures only if exported and kept'],
    },
    dataState: 'UNMEASURED',
    dataStateNote: 'No trades, lots, or tax records exist here; nothing is computed and no tax advice is given.',
    prepareOnlyOutput: 'PREPARED records checklist (fields per disposal, export cadence) — no tax figure is produced',
  },
  {
    id: 'SECURITY_KEYS',
    label: 'Security / keys',
    mustKnow: [
      'Seed phrases and private keys are NEVER collected, stored, or typed into MTI6 — by anyone',
      'API keys: least privilege (read-only where possible), no withdrawal permission, IP restrictions where offered',
      'Key storage only in Netlify encrypted fields / Secure Vault — never chat, code, GitHub, or screenshots',
      'KEY STORED is not connected: stored → backend configured → connection tested → provider available → routing authorized',
      'Phishing/lookalike venue and contract checks before any sign-in or approval',
      'Revocation plan: how a key/approval is killed, decided before it is ever needed',
    ],
    importance: { SCALP: 'CRITICAL', INTRADAY: 'CRITICAL', SWING: 'HIGH', POSITION: 'HIGH', LONG_TERM: 'CRITICAL' },
    timeframeExtras: {
      SCALP: ['Hot-key exposure is highest where automation is fastest; least privilege matters most here'],
      LONG_TERM: ['Custody over years: backup, inheritance/access, and venue-failure planning'],
    },
    dataState: 'NOT_CONNECTED',
    dataStateNote: 'No wallet is connected and no key is held by this module — by design. Watch-only public address is the ceiling, and none is recorded here.',
    prepareOnlyOutput: 'PREPARED security checklist (privilege, storage, revocation) — no key is requested, held, or used',
  },
] as const;

const CATEGORY_BY_ID = new Map(TRADE_KNOWLEDGE_CATEGORIES.map((c) => [c.id, c]));
const TIMEFRAME_IDS = new Set<string>(TRADE_TIMEFRAMES.map((t) => t.id));

const norm = (s: unknown): string =>
  typeof s === 'string' ? s.trim().toUpperCase().replace(/[\s-]+/g, '_') : '';

export const isTradeKnowledgeCategoryId = (s: unknown): s is TradeKnowledgeCategoryId =>
  CATEGORY_BY_ID.has(norm(s) as TradeKnowledgeCategoryId);
export const isTradeTimeframe = (s: unknown): s is TradeTimeframe => TIMEFRAME_IDS.has(norm(s));

/** Timeframes where this category matters most (CRITICAL, else HIGH). */
export function mattersMost(category: TradeKnowledgeCategory): TradeTimeframe[] {
  const order = TRADE_TIMEFRAMES.map((t) => t.id);
  const critical = order.filter((tf) => category.importance[tf] === 'CRITICAL');
  return critical.length ? critical : order.filter((tf) => category.importance[tf] === 'HIGH');
}

export interface KnowledgeChecklistItem {
  item: string;
  /** BASE = required at every timeframe; TIMEFRAME = this horizon adds it;
   *  GUARD = standing honesty guard on every checklist. */
  scope: 'BASE' | 'TIMEFRAME' | 'GUARD';
  required: true;
}

export interface RequiredKnowledge {
  state: 'PREPARED_CHECKLIST' | 'UNKNOWN_CATEGORY' | 'UNKNOWN_TIMEFRAME';
  category: TradeKnowledgeCategoryId | null;
  categoryLabel: string | null;
  timeframe: TradeTimeframe | null;
  importance: KnowledgeImportance | null;
  mattersMost: TradeTimeframe[];
  checklist: KnowledgeChecklistItem[];
  dataState: KnowledgeDataState | null;
  dataStateNote: string | null;
  /** Ends at PREPARED. Never an order, signal, or return figure. */
  prepareOnlyOutput: string | null;
  label: string;
  execution: typeof TRADE_KNOWLEDGE_EXECUTION;
  canExecute: false;
  guaranteedProfit: false;
}

const GUARD_ITEMS: readonly string[] = [
  'State the data state honestly (NOT_CONNECTED / UNMEASURED / UNKNOWN) — never present a gap as 0 or as live',
  'Output ends at PREPARED for owner review; execution is DISABLED and profit is never guaranteed',
];

/** Pure classifier: category + timeframe → required knowledge checklist.
 *  Unknown input is UNKNOWN_* with an empty checklist, never guessed. */
export function requiredKnowledge(category: unknown, timeframe: unknown): RequiredKnowledge {
  const base = {
    execution: TRADE_KNOWLEDGE_EXECUTION,
    canExecute: false as const,
    guaranteedProfit: false as const,
  };
  const cat = CATEGORY_BY_ID.get(norm(category) as TradeKnowledgeCategoryId);
  if (!cat) {
    return {
      ...base, state: 'UNKNOWN_CATEGORY', category: null, categoryLabel: null,
      timeframe: isTradeTimeframe(timeframe) ? (norm(timeframe) as TradeTimeframe) : null,
      importance: null, mattersMost: [], checklist: [], dataState: null,
      dataStateNote: null, prepareOnlyOutput: null,
      label: `UNKNOWN_CATEGORY — "${String(category)}" is not a trade-knowledge category; no checklist invented`,
    };
  }
  if (!isTradeTimeframe(timeframe)) {
    return {
      ...base, state: 'UNKNOWN_TIMEFRAME', category: cat.id, categoryLabel: cat.label,
      timeframe: null, importance: null, mattersMost: mattersMost(cat), checklist: [],
      dataState: cat.dataState, dataStateNote: cat.dataStateNote, prepareOnlyOutput: null,
      label: `UNKNOWN_TIMEFRAME — "${String(timeframe)}" is not one of ${[...TIMEFRAME_IDS].join('/')}; ${cat.label} checklist not guessed`,
    };
  }
  const tf = norm(timeframe) as TradeTimeframe;
  const checklist: KnowledgeChecklistItem[] = [
    ...cat.mustKnow.map((item) => ({ item, scope: 'BASE' as const, required: true as const })),
    ...(cat.timeframeExtras[tf] ?? []).map((item) => ({ item, scope: 'TIMEFRAME' as const, required: true as const })),
    ...GUARD_ITEMS.map((item) => ({ item, scope: 'GUARD' as const, required: true as const })),
  ];
  const importance = cat.importance[tf];
  return {
    ...base, state: 'PREPARED_CHECKLIST', category: cat.id, categoryLabel: cat.label,
    timeframe: tf, importance, mattersMost: mattersMost(cat), checklist,
    dataState: cat.dataState, dataStateNote: cat.dataStateNote,
    prepareOnlyOutput: cat.prepareOnlyOutput,
    label: `PREPARED — ${cat.label} @ ${tf}: ${importance} importance, ${checklist.length} required items, data ${cat.dataState}; prepare-only, execution DISABLED, no profit guaranteed`,
  };
}

const IMPORTANCE_RANK: Record<KnowledgeImportance, number> =
  { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

/** All categories ranked for one timeframe, most important first.
 *  Unknown timeframe returns an empty ranking, labelled UNKNOWN. */
export function categoriesForTimeframe(timeframe: unknown): {
  state: 'PREPARED_RANKING' | 'UNKNOWN_TIMEFRAME';
  timeframe: TradeTimeframe | null;
  ranked: { category: TradeKnowledgeCategoryId; label: string; importance: KnowledgeImportance; dataState: KnowledgeDataState }[];
  label: string;
  canExecute: false;
  guaranteedProfit: false;
} {
  if (!isTradeTimeframe(timeframe)) {
    return {
      state: 'UNKNOWN_TIMEFRAME', timeframe: null, ranked: [],
      label: `UNKNOWN_TIMEFRAME — "${String(timeframe)}" not recognised; no ranking invented`,
      canExecute: false, guaranteedProfit: false,
    };
  }
  const tf = norm(timeframe) as TradeTimeframe;
  const ranked = TRADE_KNOWLEDGE_CATEGORIES
    .map((c, i) => ({ category: c.id, label: c.label, importance: c.importance[tf], dataState: c.dataState, i }))
    .sort((a, b) => IMPORTANCE_RANK[a.importance] - IMPORTANCE_RANK[b.importance] || a.i - b.i)
    .map(({ i: _i, ...rest }) => rest);
  const critical = ranked.filter((r) => r.importance === 'CRITICAL').length;
  return {
    state: 'PREPARED_RANKING', timeframe: tf, ranked,
    label: `PREPARED — ${ranked.length} categories @ ${tf} (${critical} CRITICAL); every data state NOT_CONNECTED/UNMEASURED, prepare-only`,
    canExecute: false, guaranteedProfit: false,
  };
}

/** Census of the map itself — counts of categories defined here,
 *  labelled as such; it measures the map, not any market. */
export function tradeKnowledgeCensus() {
  const byDataState: Record<KnowledgeDataState, number> = { NOT_CONNECTED: 0, UNMEASURED: 0 };
  for (const c of TRADE_KNOWLEDGE_CATEGORIES) byDataState[c.dataState] += 1;
  const criticalByTimeframe = Object.fromEntries(
    TRADE_TIMEFRAMES.map((t) => [
      t.id,
      TRADE_KNOWLEDGE_CATEGORIES.filter((c) => c.importance[t.id] === 'CRITICAL').map((c) => c.id),
    ]),
  ) as Record<TradeTimeframe, TradeKnowledgeCategoryId[]>;
  return {
    categories: TRADE_KNOWLEDGE_CATEGORIES.length,
    timeframes: TRADE_TIMEFRAMES.length,
    byDataState,
    criticalByTimeframe,
    label: `census of the knowledge map only (${TRADE_KNOWLEDGE_CATEGORIES.length} categories x ${TRADE_TIMEFRAMES.length} timeframes); no market measured`,
    canExecute: false as const,
    guaranteedProfit: false as const,
  };
}

/** Self-check: the map must never drift into execution, profit, or
 *  live-data claims. Returns named violations; empty = honest. */
export function tradeKnowledgeHonestyViolations(): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const c of TRADE_KNOWLEDGE_CATEGORIES) {
    if (seen.has(c.id)) out.push(`${c.id}: duplicate category id`);
    seen.add(c.id);
    if (c.mustKnow.length < 3) out.push(`${c.id}: mustKnow too thin (${c.mustKnow.length})`);
    for (const t of TRADE_TIMEFRAMES) {
      if (!c.importance[t.id]) out.push(`${c.id}: no importance for ${t.id}`);
    }
    if (!['NOT_CONNECTED', 'UNMEASURED'].includes(c.dataState)) {
      out.push(`${c.id}: dataState '${c.dataState}' claims more than NOT_CONNECTED/UNMEASURED`);
    }
    if (!c.prepareOnlyOutput.startsWith('PREPARED')) {
      out.push(`${c.id}: prepareOnlyOutput must end at PREPARED`);
    }
    const text = [c.label, ...c.mustKnow, c.dataStateNote, c.prepareOnlyOutput].join(' ');
    if (/guaranteed (profit|return)|risk[- ]free|will profit|place(s|d)? (the )?order|execute(s|d)? (the )?trade/i.test(text)) {
      out.push(`${c.id}: execution/profit claim in category text`);
    }
    if (/\bAPY\b/.test(text)) out.push(`${c.id}: APY figure language forbidden here`);
  }
  for (const t of TRADE_TIMEFRAMES) {
    const r = requiredKnowledge('RISK_SIZING', t.id);
    if (r.canExecute !== false || r.guaranteedProfit !== false || r.execution !== 'DISABLED') {
      out.push(`classifier @ ${t.id}: execution/profit flags not hard-false`);
    }
  }
  return out;
}

/** Gate summary: prepare-only forever until Daniel rules otherwise. */
export function tradeKnowledgeGate() {
  return {
    execution: TRADE_KNOWLEDGE_EXECUTION,
    canExecute: false as const,
    guaranteedProfit: false as const,
    outputCeiling: 'PREPARED' as const,
    categories: TRADE_KNOWLEDGE_CATEGORIES.length,
    timeframes: TRADE_TIMEFRAMES.length,
    liveDataClaimed: false as const,
    keysHeld: false as const,
  };
}
