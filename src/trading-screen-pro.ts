/* Trading screen pro — manual beginner -> pro panel audit + data.
 *
 * Baseline already present per the lane brief (NOT re-measured by
 * this module): graph/chart, 36 timeframes, 91 risks, 59
 * indicators, order book, alerts, journal. This registry is what
 * a manual trading screen and its bots still miss beyond that:
 * 36 panels, 6 categories x 6, each with purpose, beginner plain
 * words, pro use, bot use, an honest data state, and a toggle
 * default. Pure data + pure math helpers: fetches nothing,
 * connects to no venue/wallet/provider, holds no key.
 *
 * Honest states: LOCAL = works from numbers Daniel types in or
 * records kept on-device (no live feed implied); NOT_CONNECTED =
 * needs a feed/venue/history that is not connected; UNMEASURED =
 * the thing could be measured but nothing measures it yet.
 * UNKNOWN input stays UNKNOWN (value null) — never 0, never a
 * confident default. An explicit typed 0 is a known 0.
 *
 * Execution is DISABLED by owner gate: every panel is
 * PREPARE-only, canExecute is false everywhere, and
 * canExecuteTransaction() always returns false. A finished
 * checklist means READY_TO_PREPARE, never ready to trade. No
 * panel, plan, or bot guarantees profit; a 100% win rate is
 * impossible (noise, fees, spread, slippage, gaps, regimes).
 */

export const TRADING_SCREEN_PRO_TRUTH = {
  mode: 'OBSERVE_PREPARE_ONLY',
  execution: 'DISABLED',
  canExecute: false,
  guaranteedProfit: false,
  winRate100Possible: false,
  baselineNote:
    'Graph, 36 timeframes, 91 risks, 59 indicators, order book, ' +
    'alerts, and journal are taken as already present from the ' +
    'lane brief; this module did not re-measure them.',
  prepareNote:
    'Every panel here only helps plan, size, check, practice, or ' +
    'record. None places, submits, or signs an order.',
  affectsCanonical: false,
} as const;

/** Owner gate: financial execution is disabled by design. */
export function canExecuteTransaction(): false {
  return false;
}

/** Already-present baseline (per lane brief, not re-measured). */
export const TRADING_SCREEN_BASELINE = [
  { id: 'graph-chart', label: 'Graph / chart', count: null },
  { id: 'timeframes', label: 'Timeframes', count: 36 },
  { id: 'risks', label: 'Risk inventory', count: 91 },
  { id: 'indicators', label: 'Indicators', count: 59 },
  { id: 'order-book', label: 'Order book', count: null },
  { id: 'alerts', label: 'Alerts', count: null },
  { id: 'journal', label: 'Journal', count: null },
] as const;

export type ProPanelCategory =
  | 'PLANNING' | 'RISK_SIZE' | 'COSTS'
  | 'MARKET_CONTEXT' | 'PRACTICE_REVIEW' | 'SAFETY_DATA';

export const PRO_PANEL_CATEGORIES: readonly ProPanelCategory[] = [
  'PLANNING', 'RISK_SIZE', 'COSTS',
  'MARKET_CONTEXT', 'PRACTICE_REVIEW', 'SAFETY_DATA',
];

/** LOCAL: typed-in / on-device only. NOT_CONNECTED: feed, venue,
 *  or history not connected. UNMEASURED: measurable, not measured. */
export type PanelDataState = 'LOCAL' | 'NOT_CONNECTED' | 'UNMEASURED';
export type PanelLevel = 'BEGINNER' | 'INTERMEDIATE' | 'PRO' | 'ALL';
export type ToggleDefault = 'ON' | 'OFF';

export interface ProPanel {
  id: string;
  name: string;
  category: ProPanelCategory;
  level: PanelLevel;
  purpose: string;
  /** Beginner plain words: what Daniel sees it as. */
  beginnerPlain: string;
  proUse: string;
  botUse: string;
  dataState: PanelDataState;
  /** Exactly what data it needs, and what is missing. */
  dataNeeded: string;
  toggleDefault: ToggleDefault;
  prepareOnly: true;
  canExecute: false;
  guaranteedProfit: false;
}

type PanelInput = Omit<ProPanel, 'prepareOnly' | 'canExecute' | 'guaranteedProfit'>;
const P = (p: PanelInput): ProPanel => ({
  ...p, prepareOnly: true, canExecute: false, guaranteedProfit: false,
});

export const TRADING_SCREEN_PRO_PANELS: ProPanel[] = [
  /* ---------------- PLANNING ---------------- */
  P({ id: 'position-sizing-calculator', name: 'Position sizing calculator', category: 'PLANNING', level: 'BEGINNER',
    purpose: 'Turn account size, risk percent, and stop distance into a unit amount before any plan is prepared.',
    beginnerPlain: 'How much to buy so one wrong trade only loses the small slice you picked.',
    proUse: 'Fixed-fractional sizing per setup; flags when implied notional exceeds account (hidden leverage).',
    botUse: 'Bot sizes every prepared plan from the same formula and refuses plans with UNKNOWN inputs.',
    dataState: 'LOCAL', dataNeeded: 'Typed account size, risk %, entry and stop. No account feed is read.',
    toggleDefault: 'ON' }),
  P({ id: 'stop-target-planner', name: 'Stop / target planner', category: 'PLANNING', level: 'BEGINNER',
    purpose: 'Place invalidation (stop) and target levels on the plan before size is chosen, never after.',
    beginnerPlain: 'Decide where you are wrong and where you take profit, before you start.',
    proUse: 'Structure-based stops (swing/ATR), scaled targets, invalidation tied to timeframe thesis.',
    botUse: 'Bot rejects a prepared plan with no stop, or a stop on the wrong side of entry.',
    dataState: 'LOCAL', dataNeeded: 'Typed or chart-picked levels. Levels are plans, not resting orders.',
    toggleDefault: 'ON' }),
  P({ id: 'risk-reward-planner', name: 'Risk : reward (R:R) planner', category: 'PLANNING', level: 'BEGINNER',
    purpose: 'Compare distance to stop vs distance to target and show the break-even win rate that ratio demands.',
    beginnerPlain: 'Am I risking 1 to maybe make 2, or risking 2 to maybe make 1?',
    proUse: 'Filters setups below a minimum R:R and sizes expectancy math honestly.',
    botUse: 'Bot computes R:R for every plan and flags ratios under the owner-set floor.',
    dataState: 'LOCAL', dataNeeded: 'Typed entry, stop, target. Pure arithmetic, no feed.',
    toggleDefault: 'ON' }),
  P({ id: 'trade-plan-ticket', name: 'Trade plan ticket (prepare only)', category: 'PLANNING', level: 'ALL',
    purpose: 'One card holding the whole prepared plan: asset, side, entry, stop, target, size, fees, checklist state.',
    beginnerPlain: 'The whole plan on one card you can read before anything happens.',
    proUse: 'Standardized ticket makes plans comparable, reviewable, and journal-ready.',
    botUse: 'Bot fills the ticket from its checks; the ticket has no submit path by design.',
    dataState: 'LOCAL', dataNeeded: 'Fields from the other planning panels. Nothing is sent anywhere.',
    toggleDefault: 'ON' }),
  P({ id: 'pre-trade-checklist', name: 'Pre-trade checklist', category: 'PLANNING', level: 'BEGINNER',
    purpose: 'Required yes/no checks (trend, stop set, size capped, news checked, data fresh) before a plan counts as prepared.',
    beginnerPlain: 'A pilot-style checklist so you never skip the safety steps when excited.',
    proUse: 'Enforces process discipline and creates an auditable record per plan.',
    botUse: 'Bot walks the same list and reports the first missing item instead of guessing.',
    dataState: 'LOCAL', dataNeeded: 'Owner/bot checkmarks stored on-device. All-checked means READY_TO_PREPARE only.',
    toggleDefault: 'ON' }),
  P({ id: 'scenario-what-if', name: 'Scenario / what-if slider', category: 'PLANNING', level: 'INTERMEDIATE',
    purpose: 'Show plan profit/loss at price moves of -10%..+10% including fees, before committing to a size.',
    beginnerPlain: 'Slide the price up and down and see what you would make or lose.',
    proUse: 'Stress-tests gap-through-stop and partial-fill outcomes, not just the happy path.',
    botUse: 'Bot attaches worst-case scenario numbers to every prepared plan.',
    dataState: 'LOCAL', dataNeeded: 'Typed entry, size, fee %. Scenarios are arithmetic, not predictions.',
    toggleDefault: 'OFF' }),

  /* ---------------- RISK_SIZE ---------------- */
  P({ id: 'portfolio-heat', name: 'Portfolio heat (total open risk)', category: 'RISK_SIZE', level: 'INTERMEDIATE',
    purpose: 'Sum the risk of all open plans/positions so five small risks cannot quietly become one big one.',
    beginnerPlain: 'How much you could lose in total if everything goes wrong at once.',
    proUse: 'Caps aggregate heat (e.g. total R at risk) across correlated positions.',
    botUse: 'Bot blocks preparing new plans when total heat would pass the owner cap.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Open positions from a venue/wallet — none connected, so heat is UNKNOWN, never 0.',
    toggleDefault: 'ON' }),
  P({ id: 'exposure-concentration', name: 'Exposure & concentration', category: 'RISK_SIZE', level: 'PRO',
    purpose: 'Show how much of the account sits in one asset, sector, chain, or venue.',
    beginnerPlain: 'Are all your eggs in one basket without you noticing?',
    proUse: 'Concentration limits per asset/sector/venue; duplicate-exposure detection.',
    botUse: 'Bot flags plans that push any single bucket past its cap.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Balances/positions per venue — none connected, so exposure is UNKNOWN.',
    toggleDefault: 'OFF' }),
  P({ id: 'daily-loss-drawdown-guard', name: 'Daily loss / drawdown guard', category: 'RISK_SIZE', level: 'BEGINNER',
    purpose: 'Owner-set daily loss limit and drawdown line that, once recorded as hit, stops new plan preparation.',
    beginnerPlain: 'A line that says: lose this much today and you stop for the day.',
    proUse: 'Circuit-breaker discipline; recovery math (a 50% loss needs +100% to recover).',
    botUse: 'Bot reads the recorded state and refuses new plans while the guard is tripped.',
    dataState: 'LOCAL', dataNeeded: 'Typed limit and manually recorded results. No account P&L feed is read.',
    toggleDefault: 'ON' }),
  P({ id: 'leverage-liquidation-estimator', name: 'Leverage & liquidation estimator', category: 'RISK_SIZE', level: 'PRO',
    purpose: 'Estimate liquidation distance at a chosen leverage and show how little room it leaves.',
    beginnerPlain: 'Borrowed money means a small move against you can wipe the trade out.',
    proUse: 'Compares liquidation price vs stop; stop must trigger long before liquidation.',
    botUse: 'Bot flags any plan whose stop sits beyond the estimated liquidation price.',
    dataState: 'LOCAL', dataNeeded: 'Typed entry/leverage. Venue margin rules are UNMEASURED, so this is an estimate, labeled as one.',
    toggleDefault: 'OFF' }),
  P({ id: 'correlation-matrix', name: 'Correlation matrix', category: 'RISK_SIZE', level: 'PRO',
    purpose: 'Show which watchlist assets move together, so "diversified" plans are not one bet repeated.',
    beginnerPlain: 'Which coins copy each other, so you do not bet on the same move five times.',
    proUse: 'Correlation-aware sizing and hedge selection across positions.',
    botUse: 'Bot discounts size when a new plan correlates with existing exposure.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Price history per asset — not connected; no correlation is invented.',
    toggleDefault: 'OFF' }),
  P({ id: 'volatility-position-adjuster', name: 'Volatility (ATR) size adjuster', category: 'RISK_SIZE', level: 'INTERMEDIATE',
    purpose: 'Widen stop / shrink size when the asset is swinging wildly, tighten when it is calm.',
    beginnerPlain: 'Wild coins get smaller trades; calm coins can be a bit bigger.',
    proUse: 'ATR-normalized stops keep dollar risk constant across regimes.',
    botUse: 'Bot proposes ATR-based stop distance for the sizing calculator to consume.',
    dataState: 'UNMEASURED', dataNeeded: 'Candles to measure ATR from — indicators exist, but no governed candle feed is wired to this panel yet.',
    toggleDefault: 'OFF' }),

  /* ---------------- COSTS ---------------- */
  P({ id: 'fee-estimator', name: 'Fee estimator (round trip)', category: 'COSTS', level: 'BEGINNER',
    purpose: 'Estimate entry + exit fees on the planned notional so small targets are not eaten by costs.',
    beginnerPlain: 'What the exchange takes for getting in and out.',
    proUse: 'Maker/taker comparison and fee-drag accounting per strategy.',
    botUse: 'Bot subtracts estimated fees from every plan reward before R:R is shown.',
    dataState: 'LOCAL', dataNeeded: 'Typed notional and fee %. Real venue fee tiers are NOT_CONNECTED.',
    toggleDefault: 'ON' }),
  P({ id: 'spread-slippage-estimator', name: 'Spread & slippage estimator', category: 'COSTS', level: 'INTERMEDIATE',
    purpose: 'Estimate the hidden cost of crossing the spread and moving the price with your own order.',
    beginnerPlain: 'The gap between buy and sell price quietly takes a bite too.',
    proUse: 'Depth-aware slippage curves for larger sizes; limit-vs-market decision support.',
    botUse: 'Bot widens effective entry/exit by estimated slippage in plan math.',
    dataState: 'UNMEASURED', dataNeeded: 'Live book depth at decision time — order book exists, but slippage is not measured/recorded yet.',
    toggleDefault: 'ON' }),
  P({ id: 'funding-carry-panel', name: 'Funding / carry panel', category: 'COSTS', level: 'PRO',
    purpose: 'Show perpetual funding or carry cost of holding a leveraged position over time.',
    beginnerPlain: 'Rent you pay (or earn) for holding a borrowed-money trade overnight.',
    proUse: 'Funding-rate timing and basis/carry trade evaluation.',
    botUse: 'Bot adds expected funding over the planned holding period to plan cost.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Venue funding rates — not connected; carry is UNKNOWN, never assumed 0.',
    toggleDefault: 'OFF' }),
  P({ id: 'borrow-short-cost', name: 'Borrow / short cost panel', category: 'COSTS', level: 'PRO',
    purpose: 'Show borrow rate and recall risk for short or margin positions.',
    beginnerPlain: 'Betting price falls costs rent, and the lender can demand it back.',
    proUse: 'Hard-to-borrow screening and squeeze-risk awareness.',
    botUse: 'Bot flags short plans whose borrow cost erases the target reward.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Venue borrow rates — not connected.',
    toggleDefault: 'OFF' }),
  P({ id: 'break-even-price', name: 'Break-even price', category: 'COSTS', level: 'BEGINNER',
    purpose: 'The price move needed just to cover fees + spread, before any profit exists.',
    beginnerPlain: 'How far price must move before you have made even one cent.',
    proUse: 'Minimum-move filter: skip setups whose target barely clears break-even.',
    botUse: 'Bot compares target distance to break-even distance on every plan.',
    dataState: 'LOCAL', dataNeeded: 'Typed fee % and spread %. Pure arithmetic.',
    toggleDefault: 'ON' }),
  P({ id: 'tax-lot-record', name: 'Tax lot record', category: 'COSTS', level: 'INTERMEDIATE',
    purpose: 'Keep a local record of plan lots (date, asset, amount, price) so tax time is not archaeology.',
    beginnerPlain: 'A notebook of what you bought and sold, for taxes later. Not tax advice.',
    proUse: 'Lot-method (FIFO/specific-ID) records ready for an accountant.',
    botUse: 'Bot appends prepared/paper lots to the record; it gives no tax advice.',
    dataState: 'LOCAL', dataNeeded: 'Manually recorded lots on-device. No venue tax reporting is connected.',
    toggleDefault: 'OFF' }),

  /* ---------------- MARKET_CONTEXT ---------------- */
  P({ id: 'watchlist', name: 'Watchlist', category: 'MARKET_CONTEXT', level: 'BEGINNER',
    purpose: 'Owner-curated asset list with plan state per asset (watching / planning / paper / done).',
    beginnerPlain: 'Your short list of coins/stocks you actually follow, not the whole market.',
    proUse: 'Tiered watchlists (core / opportunistic) feeding scanner and alerts.',
    botUse: 'Bot only prepares plans for watchlisted assets unless Daniel adds one.',
    dataState: 'LOCAL', dataNeeded: 'The list itself is local. Live prices beside it are NOT_CONNECTED until a feed is wired.',
    toggleDefault: 'ON' }),
  P({ id: 'market-heatmap', name: 'Market heatmap', category: 'MARKET_CONTEXT', level: 'INTERMEDIATE',
    purpose: 'One-glance grid of which assets/sectors are up or down and by how much.',
    beginnerPlain: 'A color map: green where money is flowing in, red where it is leaving.',
    proUse: 'Sector rotation and breadth reads before picking a side.',
    botUse: 'Bot notes broad-market direction as context on prepared plans.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Multi-asset price feed — not connected; no colors are faked.',
    toggleDefault: 'OFF' }),
  P({ id: 'economic-calendar-news', name: 'Calendar & news panel', category: 'MARKET_CONTEXT', level: 'BEGINNER',
    purpose: 'Upcoming events (CPI, rates, earnings, unlocks) that can gap price through a stop.',
    beginnerPlain: 'Big announcements that can make price jump while you sleep.',
    proUse: 'Event-risk windows: reduce size or stand aside around releases.',
    botUse: 'Bot checks the calendar before preparing and flags plans spanning a major event.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Calendar/news provider — not connected; "no news" is never claimed.',
    toggleDefault: 'ON' }),
  P({ id: 'session-market-hours', name: 'Session & market-hours clock', category: 'MARKET_CONTEXT', level: 'BEGINNER',
    purpose: 'Show which sessions (Asia/EU/US, stock open/close) are active and when liquidity usually thins.',
    beginnerPlain: 'What time the big markets are awake, and when trading gets thin and jumpy.',
    proUse: 'Session-based volatility/liquidity expectations per strategy.',
    botUse: 'Bot timestamps plans with session context for later review.',
    dataState: 'LOCAL', dataNeeded: 'Device clock and fixed session times. Holiday calendars are UNKNOWN and labeled so.',
    toggleDefault: 'ON' }),
  P({ id: 'relative-strength-ranking', name: 'Relative-strength ranking', category: 'MARKET_CONTEXT', level: 'PRO',
    purpose: 'Rank watchlist assets by strength vs a benchmark so plans favor leaders, not laggards.',
    beginnerPlain: 'Which of your coins is actually the strongest right now.',
    proUse: 'RS rotation models and leader/laggard pair selection.',
    botUse: 'Bot ranks candidates and explains the ranking inputs, never just the order.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Benchmark + asset price history — not connected.',
    toggleDefault: 'OFF' }),
  P({ id: 'breadth-sentiment-panel', name: 'Breadth & sentiment panel', category: 'MARKET_CONTEXT', level: 'PRO',
    purpose: 'Market breadth (advancers/decliners) and sentiment gauges as context, clearly not signals.',
    beginnerPlain: 'Is the whole market healthy, or just a few big names carrying it?',
    proUse: 'Divergence checks: index up on narrowing breadth is a warning, not a buy.',
    botUse: 'Bot records breadth context on plans; sentiment alone never creates a plan.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Breadth/sentiment providers — not connected.',
    toggleDefault: 'OFF' }),

  /* ---------------- PRACTICE_REVIEW ---------------- */
  P({ id: 'backtest-panel', name: 'Backtest panel', category: 'PRACTICE_REVIEW', level: 'PRO',
    purpose: 'Replay a rule set over history with fees/slippage included and overfit warnings shown.',
    beginnerPlain: 'Test your idea on old prices before risking real money. Past is not a promise.',
    proUse: 'Walk-forward and out-of-sample testing; parameter-fragility checks.',
    botUse: 'Bot runs governed backtests and reports sample size and costs, not just return.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Historical candle dataset + engine — not connected; no backtest result is invented.',
    toggleDefault: 'OFF' }),
  P({ id: 'paper-trading-panel', name: 'Paper trading panel', category: 'PRACTICE_REVIEW', level: 'BEGINNER',
    purpose: 'Practice plans with pretend money, labeled SIMULATED everywhere, feeding the journal.',
    beginnerPlain: 'Practice trades with fake money so mistakes are free lessons.',
    proUse: 'Forward-testing a playbook before any real-size discussion.',
    botUse: 'Bot paper-trades its prepared plans and reports results as simulated only.',
    dataState: 'LOCAL', dataNeeded: 'Typed/simulated fills on-device. Paper results are never live results.',
    toggleDefault: 'ON' }),
  P({ id: 'replay-practice', name: 'Chart replay practice', category: 'PRACTICE_REVIEW', level: 'INTERMEDIATE',
    purpose: 'Step through historical candles one bar at a time and decide without seeing the future.',
    beginnerPlain: 'Rewind the chart and practice calling the next move.',
    proUse: 'Deliberate practice for entries/exits under realistic uncertainty.',
    botUse: 'Bot quizzes and scores decisions, then reveals what actually happened.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Historical candle dataset — not connected.',
    toggleDefault: 'OFF' }),
  P({ id: 'performance-stats', name: 'Performance stats (from journal)', category: 'PRACTICE_REVIEW', level: 'INTERMEDIATE',
    purpose: 'Win rate, average R, expectancy, and drawdown computed only from recorded journal entries.',
    beginnerPlain: 'Your real scorecard from your own notebook — no entries, no score.',
    proUse: 'Expectancy per setup/timeframe; sample-size honesty (small n = weak evidence).',
    botUse: 'Bot computes stats from journal records and states the sample size every time.',
    dataState: 'LOCAL', dataNeeded: 'Journal entries on-device. Empty journal = NO_DATA, never 0% or 100%.',
    toggleDefault: 'OFF' }),
  P({ id: 'mistake-pattern-review', name: 'Mistake-pattern review', category: 'PRACTICE_REVIEW', level: 'INTERMEDIATE',
    purpose: 'Group journal losses by cause (no stop, oversized, chased, news) to find the repeat leak.',
    beginnerPlain: 'Find the one mistake you keep making, so you can stop paying for it.',
    proUse: 'Error-taxonomy review driving checklist and guard updates.',
    botUse: 'Bot tags journal entries and surfaces the most frequent costly pattern.',
    dataState: 'LOCAL', dataNeeded: 'Tagged journal entries on-device.',
    toggleDefault: 'OFF' }),
  P({ id: 'strategy-playbook', name: 'Strategy playbook', category: 'PRACTICE_REVIEW', level: 'ALL',
    purpose: 'Named setups with entry/stop/target/size rules written down before they are used.',
    beginnerPlain: 'Your recipe cards: this is exactly what a good setup looks like.',
    proUse: 'Versioned playbooks; changes are dated so stats stay attributable.',
    botUse: 'Bot only prepares plans matching a named playbook, or labels them OFF_PLAYBOOK.',
    dataState: 'LOCAL', dataNeeded: 'Owner-written rules stored on-device.',
    toggleDefault: 'ON' }),

  /* ---------------- SAFETY_DATA ---------------- */
  P({ id: 'kill-switch-record', name: 'Kill-switch record', category: 'SAFETY_DATA', level: 'ALL',
    purpose: 'A recorded STOP state: while set, no new plan preparation by manual screen or bots.',
    beginnerPlain: 'One big stop button for planning. It cannot close trades on an exchange — nothing is connected.',
    proUse: 'Incident control with who/when/why recorded for audit.',
    botUse: 'Every bot checks the record before preparing and stands down while it is set.',
    dataState: 'LOCAL', dataNeeded: 'On-device record only. It stops preparation here; it cannot reach any venue.',
    toggleDefault: 'ON' }),
  P({ id: 'latency-data-quality-badge', name: 'Latency & data-quality badge', category: 'SAFETY_DATA', level: 'ALL',
    purpose: 'Show feed age, gaps, and staleness beside every number so old data never looks live.',
    beginnerPlain: 'A freshness label: is this price from now, or from ten minutes ago?',
    proUse: 'Staleness budgets per timeframe; stale data blocks plan preparation.',
    botUse: 'Bot refuses to prepare from data older than the owner-set freshness limit.',
    dataState: 'UNMEASURED', dataNeeded: 'Feed timestamps to measure age from — nothing measures latency yet, so the badge reads UNMEASURED.',
    toggleDefault: 'ON' }),
  P({ id: 'connection-venue-status', name: 'Connection & venue status', category: 'SAFETY_DATA', level: 'ALL',
    purpose: 'One honest line per data source/venue: connected, key stored only, or not connected.',
    beginnerPlain: 'What is actually plugged in, and what is just a key sitting in a drawer.',
    proUse: 'Prevents acting on assumed connectivity; KEY_STORED is not connected.',
    botUse: 'Bot reads status before claiming any live input in a plan.',
    dataState: 'NOT_CONNECTED', dataNeeded: 'Governed connection checks per provider — until then every venue reads NOT_CONNECTED here.',
    toggleDefault: 'ON' }),
  P({ id: 'duplicate-fat-finger-guard', name: 'Duplicate & fat-finger guard', category: 'SAFETY_DATA', level: 'BEGINNER',
    purpose: 'Catch doubled plans, extra zeros, and wrong-side stops before a ticket is marked prepared.',
    beginnerPlain: 'A spell-checker for money numbers: "did you mean 100, not 10000?"',
    proUse: 'Sanity bands vs account size, price, and recent plan history.',
    botUse: 'Bot runs the same checks on its own tickets and on manual ones.',
    dataState: 'LOCAL', dataNeeded: 'Ticket fields + typed account size. Pure checks, no feed.',
    toggleDefault: 'ON' }),
  P({ id: 'bot-activity-oversight', name: 'Bot activity oversight', category: 'SAFETY_DATA', level: 'ALL',
    purpose: 'See what each bot prepared, checked, or refused — with reasons — in one place.',
    beginnerPlain: 'A window into what your bots are doing, so nothing happens in the dark.',
    proUse: 'Per-bot audit trail, refusal reasons, and runaway-loop detection.',
    botUse: 'Bots write their preparation/refusal records here; silence reads UNMEASURED, not "fine".',
    dataState: 'UNMEASURED', dataNeeded: 'Bot runtime records — workforce is not running, so activity is UNMEASURED, never fabricated.',
    toggleDefault: 'ON' }),
  P({ id: 'audit-export-record', name: 'Audit & export record', category: 'SAFETY_DATA', level: 'PRO',
    purpose: 'Export plans, checklist states, and guard trips as a dated record Daniel owns.',
    beginnerPlain: 'Save a copy of your plans and decisions that you control.',
    proUse: 'Reproducible decision history for review, taxes, or disputes.',
    botUse: 'Bot assembles the export from local records only; nothing leaves without Daniel.',
    dataState: 'LOCAL', dataNeeded: 'On-device records. Export destination is Daniel\'s choice, never automatic.',
    toggleDefault: 'OFF' }),
];

export function proPanelById(id: string): ProPanel | null {
  return TRADING_SCREEN_PRO_PANELS.find((p) => p.id === id) ?? null;
}

export function proPanelsByCategory(c: ProPanelCategory): ProPanel[] {
  return TRADING_SCREEN_PRO_PANELS.filter((p) => p.category === c);
}

export function defaultPanelToggles(): Record<string, boolean> {
  const out: Record<string, boolean> = {};
  for (const p of TRADING_SCREEN_PRO_PANELS) out[p.id] = p.toggleDefault === 'ON';
  return out;
}

export interface TradingScreenProAudit {
  baselinePresent: readonly { id: string; label: string; count: number | null }[];
  baselineRemeasured: false;
  missingPanelCount: number;
  byCategory: Record<ProPanelCategory, number>;
  byDataState: Record<PanelDataState, number>;
  byLevel: Record<PanelLevel, number>;
  toggleDefaultOn: number;
  toggleDefaultOff: number;
  execution: 'DISABLED';
  canExecute: false;
}

export function tradingScreenProAudit(): TradingScreenProAudit {
  const byCategory = {} as Record<ProPanelCategory, number>;
  for (const c of PRO_PANEL_CATEGORIES) byCategory[c] = proPanelsByCategory(c).length;
  const byDataState: Record<PanelDataState, number> = { LOCAL: 0, NOT_CONNECTED: 0, UNMEASURED: 0 };
  const byLevel: Record<PanelLevel, number> = { BEGINNER: 0, INTERMEDIATE: 0, PRO: 0, ALL: 0 };
  for (const p of TRADING_SCREEN_PRO_PANELS) { byDataState[p.dataState]++; byLevel[p.level]++; }
  const on = TRADING_SCREEN_PRO_PANELS.filter((p) => p.toggleDefault === 'ON').length;
  return {
    baselinePresent: TRADING_SCREEN_BASELINE,
    baselineRemeasured: false,
    missingPanelCount: TRADING_SCREEN_PRO_PANELS.length,
    byCategory, byDataState, byLevel,
    toggleDefaultOn: on,
    toggleDefaultOff: TRADING_SCREEN_PRO_PANELS.length - on,
    execution: 'DISABLED',
    canExecute: false,
  };
}

/* ------------------------------------------------------------------ */
/* Pure helpers. UNKNOWN input -> UNKNOWN output (value null).        */
/* An explicit 0 is known; null/undefined/NaN/Infinity is not.        */
/* ------------------------------------------------------------------ */

export type MaybeNumber = number | null | undefined;

const isKnown = (v: MaybeNumber): v is number =>
  typeof v === 'number' && Number.isFinite(v);

export type HelperState = 'KNOWN' | 'UNKNOWN' | 'INVALID';

export interface PositionSizeInput {
  accountSize: MaybeNumber;
  /** Percent of account risked if stop is hit, e.g. 1 = 1%. */
  riskPercent: MaybeNumber;
  entryPrice?: MaybeNumber;
  stopPrice?: MaybeNumber;
  /** Alternative to entry/stop: absolute distance entry->stop. */
  stopDistance?: MaybeNumber;
}

export interface PositionSizeResult {
  state: HelperState;
  reason: string;
  riskAmount: number | null;
  stopDistance: number | null;
  stopDistancePercent: number | null;
  units: number | null;
  notional: number | null;
  direction: 'LONG' | 'SHORT' | null;
  /** True when notional > account: leverage would be required. */
  exceedsAccount: boolean | null;
  canExecute: false;
}

const unknownSize = (state: HelperState, reason: string): PositionSizeResult => ({
  state, reason, riskAmount: null, stopDistance: null,
  stopDistancePercent: null, units: null, notional: null,
  direction: null, exceedsAccount: null, canExecute: false,
});

export function positionSize(input: PositionSizeInput): PositionSizeResult {
  const { accountSize, riskPercent, entryPrice, stopPrice, stopDistance } = input;
  if (!isKnown(accountSize) || !isKnown(riskPercent)) {
    return unknownSize('UNKNOWN', 'Account size or risk % is UNKNOWN; size stays UNKNOWN, never 0.');
  }
  const hasPrices = isKnown(entryPrice) && isKnown(stopPrice);
  if (!hasPrices && !isKnown(stopDistance)) {
    return unknownSize('UNKNOWN', 'Stop distance is UNKNOWN (need entry+stop or stopDistance); size stays UNKNOWN.');
  }
  if (accountSize <= 0) return unknownSize('INVALID', 'Account size must be above 0.');
  if (riskPercent <= 0 || riskPercent > 100) {
    return unknownSize('INVALID', 'Risk % must be above 0 and at most 100.');
  }
  let dist: number;
  let direction: 'LONG' | 'SHORT' | null = null;
  if (hasPrices) {
    if ((entryPrice as number) <= 0 || (stopPrice as number) <= 0) {
      return unknownSize('INVALID', 'Entry and stop prices must be above 0.');
    }
    dist = Math.abs((entryPrice as number) - (stopPrice as number));
    direction = (stopPrice as number) < (entryPrice as number) ? 'LONG' : 'SHORT';
  } else {
    dist = stopDistance as number;
  }
  if (dist <= 0) return unknownSize('INVALID', 'Stop distance is 0: stop equals entry, size would be infinite.');
  const riskAmount = (accountSize * riskPercent) / 100;
  const units = riskAmount / dist;
  const notional = isKnown(entryPrice) && (entryPrice as number) > 0
    ? units * (entryPrice as number) : null;
  return {
    state: 'KNOWN',
    reason: 'Sized from risk % and stop distance. Prepare only; execution DISABLED.',
    riskAmount,
    stopDistance: dist,
    stopDistancePercent: isKnown(entryPrice) && (entryPrice as number) > 0
      ? (dist / (entryPrice as number)) * 100 : null,
    units,
    notional,
    direction,
    exceedsAccount: notional === null ? null : notional > accountSize,
    canExecute: false,
  };
}

export interface RiskRewardResult {
  state: HelperState;
  reason: string;
  direction: 'LONG' | 'SHORT' | null;
  riskPerUnit: number | null;
  rewardPerUnit: number | null;
  /** Reward divided by risk, e.g. 2 means risk 1 to make 2. */
  ratio: number | null;
  /** Win rate needed just to break even at this ratio (math, not a promise). */
  breakEvenWinRatePercent: number | null;
  canExecute: false;
}

export function riskReward(input: {
  entryPrice: MaybeNumber; stopPrice: MaybeNumber; targetPrice: MaybeNumber;
}): RiskRewardResult {
  const { entryPrice, stopPrice, targetPrice } = input;
  const base = { direction: null, riskPerUnit: null, rewardPerUnit: null,
    ratio: null, breakEvenWinRatePercent: null, canExecute: false as const };
  if (!isKnown(entryPrice) || !isKnown(stopPrice) || !isKnown(targetPrice)) {
    return { ...base, state: 'UNKNOWN',
      reason: 'Entry, stop, or target is UNKNOWN; R:R stays UNKNOWN, never 0.' };
  }
  if (entryPrice <= 0 || stopPrice <= 0 || targetPrice <= 0) {
    return { ...base, state: 'INVALID', reason: 'Prices must be above 0.' };
  }
  const long = stopPrice < entryPrice && targetPrice > entryPrice;
  const short = stopPrice > entryPrice && targetPrice < entryPrice;
  if (!long && !short) {
    return { ...base, state: 'INVALID',
      reason: 'Stop and target must sit on opposite sides of entry (long: stop<entry<target; short: target<entry<stop).' };
  }
  const risk = Math.abs(entryPrice - stopPrice);
  const reward = Math.abs(targetPrice - entryPrice);
  const ratio = reward / risk;
  return {
    state: 'KNOWN',
    reason: 'Ratio from typed levels. Fees/spread not included unless added separately.',
    direction: long ? 'LONG' : 'SHORT',
    riskPerUnit: risk, rewardPerUnit: reward, ratio,
    breakEvenWinRatePercent: 100 / (1 + ratio),
    canExecute: false,
  };
}

export interface FeeRoundTripResult {
  state: HelperState;
  reason: string;
  entryFee: number | null;
  exitFee: number | null;
  totalFee: number | null;
  totalFeePercentOfNotional: number | null;
  canExecute: false;
}

/** Round-trip fee estimate. Exit fee uses the same notional
 *  (exit price differs in reality — labeled estimate). An
 *  explicit 0% fee is KNOWN 0; a missing fee % is UNKNOWN. */
export function feeRoundTrip(input: {
  notional: MaybeNumber;
  entryFeePercent: MaybeNumber;
  exitFeePercent: MaybeNumber;
  fixedFeePerSide?: MaybeNumber;
}): FeeRoundTripResult {
  const { notional, entryFeePercent, exitFeePercent, fixedFeePerSide } = input;
  const base = { entryFee: null, exitFee: null, totalFee: null,
    totalFeePercentOfNotional: null, canExecute: false as const };
  if (!isKnown(notional) || !isKnown(entryFeePercent) || !isKnown(exitFeePercent)) {
    return { ...base, state: 'UNKNOWN',
      reason: 'Notional or a fee % is UNKNOWN; total fee stays UNKNOWN, never 0.' };
  }
  const fixed = fixedFeePerSide === undefined ? 0 : fixedFeePerSide;
  if (!isKnown(fixed)) {
    return { ...base, state: 'UNKNOWN', reason: 'Fixed fee per side is UNKNOWN.' };
  }
  if (notional <= 0 || entryFeePercent < 0 || exitFeePercent < 0 || fixed < 0) {
    return { ...base, state: 'INVALID',
      reason: 'Notional must be above 0; fees cannot be negative.' };
  }
  const entryFee = (notional * entryFeePercent) / 100 + fixed;
  const exitFee = (notional * exitFeePercent) / 100 + fixed;
  const totalFee = entryFee + exitFee;
  return {
    state: 'KNOWN',
    reason: 'Estimate on entry notional for both sides; real exit fee follows exit price and venue tier.',
    entryFee, exitFee, totalFee,
    totalFeePercentOfNotional: (totalFee / notional) * 100,
    canExecute: false,
  };
}

/** Price move (%) needed to cover round-trip fees + spread. */
export function breakEvenMovePercent(input: {
  totalFeePercent: MaybeNumber; spreadPercent: MaybeNumber;
}): { state: HelperState; reason: string; value: number | null; canExecute: false } {
  const { totalFeePercent, spreadPercent } = input;
  if (!isKnown(totalFeePercent) || !isKnown(spreadPercent)) {
    return { state: 'UNKNOWN', value: null, canExecute: false,
      reason: 'Fee % or spread % is UNKNOWN; break-even stays UNKNOWN.' };
  }
  if (totalFeePercent < 0 || spreadPercent < 0) {
    return { state: 'INVALID', value: null, canExecute: false,
      reason: 'Fee % and spread % cannot be negative.' };
  }
  return { state: 'KNOWN', value: totalFeePercent + spreadPercent, canExecute: false,
    reason: 'Move needed to cover typed fees + spread, before any profit.' };
}

export interface ChecklistItem { id: string; label: string; required: boolean; checked: boolean; }

/** All required items checked => READY_TO_PREPARE. There is no
 *  ready-to-execute state; execution stays DISABLED. */
export function preTradeChecklistState(items: readonly ChecklistItem[]): {
  state: 'READY_TO_PREPARE' | 'NOT_READY' | 'NO_ITEMS';
  missingRequired: string[];
  execution: 'DISABLED';
  canExecute: false;
} {
  if (items.length === 0) {
    return { state: 'NO_ITEMS', missingRequired: [], execution: 'DISABLED', canExecute: false };
  }
  const missingRequired = items.filter((i) => i.required && !i.checked).map((i) => i.id);
  return {
    state: missingRequired.length === 0 ? 'READY_TO_PREPARE' : 'NOT_READY',
    missingRequired, execution: 'DISABLED', canExecute: false,
  };
}
