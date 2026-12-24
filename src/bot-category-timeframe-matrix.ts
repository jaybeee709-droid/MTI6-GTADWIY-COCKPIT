/* Bot category x timeframe professional matrix (2026-12-24).
 *
 * Daniel's direction: "Each category bots need every timeframe
 * professional." This module crosses EVERY trade-knowledge category
 * (src/bot-trade-knowledge-categories.ts, 13) with EVERY selector
 * timeframe (src/timeframe-selector.ts, 36: 1s..max) = 468 cells.
 * Each cell states what a bot must know, what data it needs, how
 * fresh that data must be, and the edge/risk rules that gate even a
 * PREPARED idea at that exact category + timeframe.
 *
 * How a cell is derived (nothing hand-waved, nothing invented):
 *  - Importance reuses the category's own per-band importance map
 *    (SCALP..LONG_TERM), with each timeframe group mapped to its
 *    band, then professional floors applied: risk is CRITICAL at
 *    every timeframe, latency/market-data/fees are CRITICAL at
 *    seconds and minutes, tax/records are CRITICAL at months and
 *    years, security never drops below HIGH.
 *  - mustKnow = the category's base requirements + its band extras
 *    + a group-tailored requirement written for that category at
 *    that group (seconds knowledge is not years knowledge) + one
 *    cell-specific staleness line naming the exact timeframe.
 *  - dataState is the MOST RESTRICTIVE of the category's honest
 *    state and the timeframe's data availability. Sub-minute cells
 *    are NOT_CONNECTED (no tick feed exists in MTI6); a LIVE_CAPABLE
 *    timeframe never upgrades a NOT_CONNECTED/UNMEASURED category.
 *    Both inputs are kept on the cell so neither is hidden.
 *  - latencyBudgetMs is a REQUIRED budget (a professional standard
 *    to meet), never a measured value: measuredLatencyMs is null
 *    (UNMEASURED) on every cell. Where latency does not decide the
 *    outcome the budget is null / NOT_APPLICABLE, not a fake number.
 *  - minEdgeRule: expected edge must exceed fees + spread +
 *    slippage + buffer, and if any cost term is unknown the verdict
 *    is REJECT_UNMEASURED — unknown cost is never treated as 0.
 *
 * Observe-only, always: observeOnly true, execution 'DISABLED',
 * canExecute false, guaranteedProfit false on all 468 cells. This
 * module fetches nothing, holds no key, sizes no position, and
 * places nothing; every cell ends at PREPARED for owner review.
 * Wallet EXECUTE remains disabled by design.
 *
 * Pure data + derivation. No fetch, no fs, no storage, no secrets.
 */

import {
  TRADE_KNOWLEDGE_CATEGORIES,
  type KnowledgeDataState,
  type KnowledgeImportance,
  type TradeKnowledgeCategory,
  type TradeKnowledgeCategoryId,
  type TradeTimeframe,
} from './bot-trade-knowledge-categories';
import {
  TIMEFRAMES,
  getTimeframe,
  type TimeframeDataAvailability,
  type TimeframeEntry,
  type TimeframeGroup,
} from './timeframe-selector';

export const MATRIX_EXECUTION = 'DISABLED' as const;

/** Cell data state: the most restrictive of category + timeframe.
 *  LIVE_CAPABLE / DERIVED_AGGREGATION can only appear if a category
 *  one day carries measured data; today none does, so no cell
 *  claims them — that absence is the honest state, not a bug. */
export type MatrixDataState =
  | 'NOT_CONNECTED'
  | 'UNMEASURED'
  | 'DERIVED_AGGREGATION'
  | 'LIVE_CAPABLE';

export interface MinEdgeRule {
  rule: 'EDGE_MUST_EXCEED_FEES_PLUS_SPREAD_PLUS_SLIPPAGE_PLUS_BUFFER';
  /** Any unknown cost term rejects the idea; never assumed 0. */
  unknownCosts: 'REJECT_UNMEASURED';
  /** Buffer discipline at this timeframe group. */
  bufferNote: string;
  /** No numeric edge is computed here; edge is UNMEASURED. */
  numericEdge: null;
  state: 'UNMEASURED';
}

export interface MatrixCell {
  categoryId: TradeKnowledgeCategoryId;
  categoryLabel: string;
  timeframeId: string;
  timeframeLabel: string;
  group: TimeframeGroup;
  /** Knowledge band this group maps to for importance/extras. */
  band: TradeTimeframe;
  importance: KnowledgeImportance;
  /** Base + band extras + group-tailored + cell staleness line. */
  mustKnow: readonly string[];
  /** Named data sources/fields this cell requires. */
  dataNeeded: readonly string[];
  refreshCadence: string;
  /** Required end-to-end delay budget where latency decides;
   *  null where it does not. A standard to meet, NOT a measurement. */
  latencyBudgetMs: number | null;
  latencyBudgetState: 'REQUIRED_NOT_MEASURED' | 'NOT_APPLICABLE';
  /** Nothing has been measured; never read null as fast or as 0. */
  measuredLatencyMs: null;
  minEdgeRule: MinEdgeRule;
  riskRule: string;
  dataState: MatrixDataState;
  categoryDataState: KnowledgeDataState;
  timeframeDataAvailability: TimeframeDataAvailability;
  dataStateNote: string;
  professionalStandard: string;
  observeOnly: true;
  execution: typeof MATRIX_EXECUTION;
  canExecute: false;
  guaranteedProfit: false;
}

/** Timeframe group -> knowledge band. Seconds are scalp territory;
 *  minutes/hours are intraday; days/weeks swing; months position;
 *  years long-term. Floors below correct the cases where the band
 *  alone understates a category (e.g. latency at 1m-45m). */
const BAND_BY_GROUP: Record<TimeframeGroup, TradeTimeframe> = {
  SECONDS: 'SCALP',
  MINUTES: 'INTRADAY',
  HOURS: 'INTRADAY',
  DAYS: 'SWING',
  WEEKS: 'SWING',
  MONTHS: 'POSITION',
  YEARS: 'LONG_TERM',
};

const IMPORTANCE_RANK: Record<KnowledgeImportance, number> = {
  CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3,
};
const RANK_IMPORTANCE: KnowledgeImportance[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

/** Professional floors: importance may be raised, never lowered,
 *  from the category's own band mapping. */
function importanceFor(
  category: TradeKnowledgeCategory,
  group: TimeframeGroup,
): KnowledgeImportance {
  let rank = IMPORTANCE_RANK[category.importance[BAND_BY_GROUP[group]]];
  const floor = (level: KnowledgeImportance) => {
    rank = Math.min(rank, IMPORTANCE_RANK[level]);
  };
  switch (category.id) {
    case 'RISK_SIZING':
      floor('CRITICAL'); // risk decides at every timeframe, no exceptions
      break;
    case 'LATENCY_INFRA':
    case 'MARKET_DATA_TICKS':
    case 'FEES_SPREAD_SLIPPAGE':
      if (group === 'SECONDS' || group === 'MINUTES') floor('CRITICAL');
      break;
    case 'ORDER_BOOK_DEPTH':
    case 'LIQUIDITY':
      if (group === 'SECONDS') floor('CRITICAL');
      break;
    case 'TAX_RECORDS':
      if (group === 'MONTHS' || group === 'YEARS') floor('CRITICAL');
      if (group === 'SECONDS' || group === 'MINUTES') floor('HIGH');
      break;
    case 'SECURITY_KEYS':
      floor('HIGH');
      if (group === 'SECONDS' || group === 'YEARS') floor('CRITICAL');
      break;
    case 'BACKTEST_PAPER':
      if (group === 'SECONDS' || group === 'MINUTES') floor('CRITICAL');
      break;
    default:
      break;
  }
  return RANK_IMPORTANCE[rank];
}

/** Group-tailored professional requirement per category. This is the
 *  part that makes a seconds cell different from a years cell for
 *  the SAME category — written per pair, not shared boilerplate. */
const GROUP_TAILORING: Record<TradeKnowledgeCategoryId, Record<TimeframeGroup, string>> = {
  MARKET_DATA_TICKS: {
    SECONDS: 'Tick-by-tick prints with sequence numbers; a 1m close is ancient history at this speed and gaps must be detected, not interpolated',
    MINUTES: 'Closed 1m bars only for decisions, with the forming bar labelled forming; bar-boundary timezone/session known exactly',
    HOURS: 'Hourly bars reconciled against the daily close so intraday structure and daily structure cannot silently disagree',
    DAYS: 'Daily OHLCV from a named source of truth, with weekend/holiday gap behaviour for the asset class recorded',
    WEEKS: 'Weekly bars built on a stated week boundary (venue week vs calendar week) and checked against daily sums',
    MONTHS: 'Monthly bars aggregated on calendar boundaries, never fixed 30d buckets, with adjustment factors for splits/migrations',
    YEARS: 'Multi-year history survivorship-checked: delisted/renamed/migrated assets stay visible so history is not rewritten by survival',
  },
  ORDER_BOOK_DEPTH: {
    SECONDS: 'Level-2 deltas reconciled to snapshots continuously; stale-book detection in milliseconds, spoofed levels treated as absent',
    MINUTES: 'Depth sampled at decision time, not averaged away; spread regime (quiet vs news) identified before any size is discussed',
    HOURS: 'Depth profile across the session (open/midday/close thinning) so an hourly plan is not sized on open-auction depth',
    DAYS: 'Whether multi-day size can be worked without signalling; visible depth vs hidden/iceberg reality on the venue',
    WEEKS: 'Depth trend over weeks: a book that is thinning week over week is an exit warning, not a detail',
    MONTHS: 'Book depth is context only at this horizon; what matters is whether the venue/pool still has a two-sided market at all',
    YEARS: 'Venue survival and market-structure change over years; a book that existed at entry may not exist at exit',
  },
  INDICATORS: {
    SECONDS: 'Indicators on sub-minute bars are mostly microstructure noise; the false-signal rate must be measured before any weight is given',
    MINUTES: 'VWAP/session anchors and 1m-15m momentum with warm-up complete; repainting indicators banned from decisions',
    HOURS: 'Hourly trend/momentum aligned with the daily trend; disagreement between them is a stand-aside signal, not a tie-break',
    DAYS: 'Daily trend, ATR-based volatility regime, and volume vs its own 20d average before any swing idea is prepared',
    WEEKS: 'Weekly trend structure and volatility regime; daily noise explicitly ignored at this horizon',
    MONTHS: 'Monthly trend and cycle position; parameters chosen for regime description, not entry timing',
    YEARS: 'Cycle-scale measures only (multi-year trend/volatility); anything shorter is noise dressed as signal',
  },
  FEES_SPREAD_SLIPPAGE: {
    SECONDS: 'Round-trip cost vs the entire expected move: at seconds scale costs routinely exceed the move, and that arithmetic kills the idea on paper',
    MINUTES: 'Per-entry cost plus cumulative daily cost of repeated entries; overtrading is a cost line, not a style',
    HOURS: 'Funding/borrow accrual per hour where leveraged/perp exposure is even discussed, added to entry+exit costs',
    DAYS: 'Overnight funding/borrow and gap-slippage expectation included; stop fills modelled worse than stop price',
    WEEKS: 'Multi-week holding costs (funding, borrow, custody) summed over the full intended hold before judging the idea',
    MONTHS: 'Cost drag vs thesis size over months; rebalancing costs counted, not just entry and exit',
    YEARS: 'Lifetime costs: custody, transfers, withdrawals, and tax-on-disposal interaction dominate the original spread',
  },
  LIQUIDITY: {
    SECONDS: 'Second-by-second exit depth: if the book cannot absorb the exit in seconds, there is no scalp, only a trap',
    MINUTES: 'Depth at the exact minutes of intended entry/exit, including news-minute thinning',
    HOURS: 'Intraday liquidity curve: which hours are deep, which are thin, for this specific asset and venue',
    DAYS: 'Position size as % of average daily volume, with a staged-exit plan if size exceeds a small fraction of flow',
    WEEKS: 'Exit over days-to-weeks modelled against stressed volume, not average volume',
    MONTHS: 'Unlock/vesting calendar and float changes over the holding months; liquidity can be diluted away',
    YEARS: 'Will this asset/venue/pool plausibly remain liquid for years; illiquid-forever is a total-loss path',
  },
  RISK_SIZING: {
    SECONDS: 'Per-idea loss cap tiny and hard; at seconds speed losses compound before a human can react, so the halt must be automatic in design',
    MINUTES: 'Daily max-loss halt defined before the session; hitting it ends the day in the plan, no revenge entries',
    HOURS: 'Stop distance wider than hourly noise but inside the owner max-loss; size derived from that distance, never from conviction',
    DAYS: 'Overnight/weekend gap-through-stop sized in; a stop is an intention, not a floor',
    WEEKS: 'Thesis invalidation vs price stop decided in advance; correlation with other held ideas checked as one bet',
    MONTHS: 'Concentration and drawdown tolerance over months; rebalancing bands set before drift decides',
    YEARS: 'Total-loss tolerance for a single asset going to zero; position sized so zero is survivable',
  },
  NEWS_EVENTS: {
    SECONDS: 'Release-second behaviour: first print is often the fake move; a seconds bot without a news halt is trading blind into prints',
    MINUTES: 'No-trade windows around scheduled releases inside the session, defined in minutes before/after',
    HOURS: 'Which releases fall inside the holding hours and how spreads/books behaved at the last comparable print',
    DAYS: 'Event dates inside the holding days (earnings, unlocks, expiries) with gap risk over each one',
    WEEKS: 'Catalyst calendar over the holding weeks; an idea that must survive three prints is three ideas',
    MONTHS: 'Structural catalysts (upgrades, governance, regulation) tracked monthly; headline reaction is not the job here',
    YEARS: 'Regulatory and structural change monitoring over years; the risk is regime change, not headlines',
  },
  ON_CHAIN: {
    SECONDS: 'Mempool/MEV reality: pending transactions are public and front-runnable; sub-minute on-chain ideas must assume adversarial ordering',
    MINUTES: 'Large-transfer and pool-imbalance alerts inside the session vs a measured normal-flow baseline',
    HOURS: 'Exchange inflow/outflow and whale movement over hours, with signal limits stated (flows lag and lie)',
    DAYS: 'Daily holder/whale distribution change and liquidity-lock status re-verified, not assumed from entry day',
    WEEKS: 'Unlock/vesting and treasury movements over the holding weeks; insider flow is a position risk',
    MONTHS: 'Governance, upgrade keys, and mint/freeze authority changes over months — who can change the rules under the position',
    YEARS: 'Protocol survival, admin-key custody, and migration history over years; contract risk compounds with time',
  },
  SENTIMENT: {
    SECONDS: 'Sentiment at seconds scale is unmeasurable noise; the professional answer is to give it zero weight and say so',
    MINUTES: 'Funding-rate extremes and intraday crowding gauges only; social volume at this speed is bot-contaminated',
    HOURS: 'Positioning build-up over hours; one-sided crowding read as fragility, not direction',
    DAYS: 'Daily fear/greed-style composites with inputs and lag known; they describe the past move',
    WEEKS: 'Weekly positioning extremes at swing turning zones; divergence handling decided in advance',
    MONTHS: 'Monthly crowding/capitulation context for review decisions, never for timing',
    YEARS: 'Cycle sentiment (euphoria/capitulation) as multi-year context; extremes mark regimes, not entries',
  },
  BACKTEST_PAPER: {
    SECONDS: 'Tick-data backtest with queue/slippage modelling or the result is fiction; bar-level tests hide exactly the costs that decide scalps',
    MINUTES: 'Session-by-session paper results with realistic spread/fees; one good day is not an edge',
    HOURS: 'Walk-forward hourly tests across volatility regimes, out-of-sample split respected',
    DAYS: 'Gap-through-stop fills modelled at worse-than-stop prices; survivorship-free universe',
    WEEKS: 'Sample-size honesty: weekly strategies produce few trades, so confidence intervals are wide and must be shown',
    MONTHS: 'Monthly-horizon tests are regime samples; parameter stability across regimes matters more than headline return',
    YEARS: 'Decade tests are history stories, not statistics; a handful of cycles cannot prove a yearly edge',
  },
  LATENCY_INFRA: {
    SECONDS: 'Measured feed-to-decision delay with clock-sync evidence; unmeasured latency at seconds scale means stand aside',
    MINUTES: 'Reconnect/replay behaviour after a mid-session drop; stale-bar detection before any decision resumes',
    HOURS: 'Rate-limit headroom and provider quota behaviour over a full session, including throttling response',
    DAYS: 'Daily job reliability: the bar-close check must provably run every day, with missed-run detection',
    WEEKS: 'Weekly review job uptime and data-pipeline freshness; silent staleness is the failure mode',
    MONTHS: 'Infrastructure changes over months (provider terms, API versions) tracked so a silent break is caught',
    YEARS: 'Long-term operability: host/provider survival, exportability, and no single point of failure for records',
  },
  TAX_RECORDS: {
    SECONDS: 'Seconds-scale trade count makes manual records impossible; automated per-disposal export is a precondition, not a cleanup task',
    MINUTES: 'Same-day round trips still create disposal records; intraday volume must reconcile to venue exports daily',
    HOURS: 'Per-disposal fields (date, asset, amount, proceeds, basis, fees) captured at decision time, not reconstructed later',
    DAYS: 'Daily reconciliation of prepared ideas vs any actual records; cost-basis method applied consistently',
    WEEKS: 'Lot tracking over weeks with holding-period character per lot, jurisdiction rules named not assumed',
    MONTHS: 'Holding-period boundary dates tracked per lot; income events (staking/airdrop) separated from disposals',
    YEARS: 'Multi-year basis records exported and kept outside any single venue/app so they survive venue closure',
  },
  SECURITY_KEYS: {
    SECONDS: 'Fastest automation means highest hot-key exposure; least-privilege, no-withdrawal keys are the ceiling and seed/private keys are never collected',
    MINUTES: 'Session-level key hygiene: read-only where possible, IP restrictions where offered, revocation path tested on paper',
    HOURS: 'Approval hygiene re-checked per session: what each token/API approval grants and to whom',
    DAYS: 'Daily phishing/lookalike checks before any sign-in; venue and contract identity verified, not recognised by logo',
    WEEKS: 'Weekly review of active keys/approvals; unused permissions revoked in the plan, not left standing',
    MONTHS: 'Monthly custody review: key storage only in Netlify encrypted fields / Secure Vault, KEY STORED never read as connected',
    YEARS: 'Custody over years: backup, access/inheritance, and venue-failure planning; a key lost in year three is a total loss',
  },
};

/** Named data each category needs, before group cadence is applied. */
const DATA_NEEDED: Record<TradeKnowledgeCategoryId, readonly string[]> = {
  MARKET_DATA_TICKS: ['instrument identity (symbol/venue/quote)', 'timestamped bid/ask/last', 'bar series at this timeframe with session boundaries', 'feed provenance and known delay'],
  ORDER_BOOK_DEPTH: ['best bid/ask and spread', 'depth by level (size, not just price)', 'AMM pool reserves/price-impact where no book exists', 'halt/auction state'],
  INDICATORS: ['closed-bar series with warm-up length', 'volume vs its own average', 'volatility measure (ATR/realised)', 'higher-timeframe trend read'],
  FEES_SPREAD_SLIPPAGE: ['venue fee schedule (maker/taker, tiers, minimums)', 'current spread', 'slippage-vs-size estimate', 'funding/borrow/gas where applicable'],
  LIQUIDITY: ['average daily volume / pool TVL', 'depth under stress, not only quiet depth', 'unlock/vesting calendar', 'quote-asset exit liquidity'],
  RISK_SIZING: ['owner-set max loss (per idea/day/total)', 'stop/invalidation definition', 'volatility for stop distance', 'correlation with other held ideas'],
  NEWS_EVENTS: ['scheduled events calendar with timestamps', 'primary-source feed with provenance', 'no-trade window rules', 'asset-specific catalyst list'],
  ON_CHAIN: ['verified contract address and chain', 'holder distribution and authorities (mint/freeze)', 'liquidity lock/burn status', 'gas/congestion and finality state'],
  SENTIMENT: ['named sentiment source and what it measures', 'funding/positioning where applicable', 'source bias and lag', 'manipulation/contamination checks'],
  BACKTEST_PAPER: ['historical data at this timeframe incl. costs', 'out-of-sample / walk-forward split', 'survivorship-free universe', 'paper-fill rules labelled simulated'],
  LATENCY_INFRA: ['measured end-to-end delay (feed to decision)', 'clock-sync offset', 'rate limits/quotas per provider', 'stale-data detection and stand-down rule'],
  TAX_RECORDS: ['per-disposal record fields', 'cost-basis method and lot ledger', 'venue/wallet exports kept outside the app', 'jurisdiction holding-period rules'],
  SECURITY_KEYS: ['key inventory by privilege (never key values)', 'storage location class (Netlify encrypted / Secure Vault)', 'approval list with grantees', 'revocation plan'],
};

/** Categories whose data must move at market speed vs review speed. */
const FAST_CATEGORIES: ReadonlySet<TradeKnowledgeCategoryId> = new Set([
  'MARKET_DATA_TICKS', 'ORDER_BOOK_DEPTH', 'LIQUIDITY',
  'FEES_SPREAD_SLIPPAGE', 'LATENCY_INFRA', 'INDICATORS', 'NEWS_EVENTS',
]);

function refreshCadenceFor(
  category: TradeKnowledgeCategory,
  tf: TimeframeEntry,
): string {
  const fast = FAST_CATEGORIES.has(category.id);
  switch (tf.group) {
    case 'SECONDS':
      return fast
        ? `Continuous tick stream; data older than the ${tf.label} window is stale and must stand the bot aside (no tick feed connected today)`
        : `Reviewed before any ${tf.label}-scale idea is prepared; the underlying record itself updates per event, not per second`;
    case 'MINUTES':
      return fast
        ? `Every closed bar at or finer than ${tf.label}; forming-bar data labelled forming, never decided on as closed`
        : `Checked each session and on any relevant event; staleness beyond one session must be labelled`;
    case 'HOURS':
      return fast
        ? `Every closed hour bar (finer bars for the ${tf.label} window); session clock and event windows checked with it`
        : `Daily check plus event-driven updates; a ${tf.label} idea may not rest on week-old ${category.label.toLowerCase()} data`;
    case 'DAYS':
      return fast
        ? `At each daily close, with intraday checks only around scheduled events inside the ${tf.label} window`
        : `At each daily close and on any relevant event; gaps over weekends/holidays explicitly accounted`;
    case 'WEEKS':
      return `Weekly review at the ${tf.label} bar close, plus event-driven updates; daily noise does not trigger re-decision`;
    case 'MONTHS':
      return `Monthly review aligned to calendar boundaries for the ${tf.label} window, plus event-driven updates`;
    case 'YEARS':
      return tf.id === 'max'
        ? 'Quarterly review over the full available history (max/all); derived aggregation labelled derived, records kept for the whole span'
        : `Quarterly review for the ${tf.label} horizon, plus structural-event updates; derived bars labelled derived`;
  }
}

/** Categories where delay itself can invalidate the idea. */
const LATENCY_SENSITIVE: ReadonlySet<TradeKnowledgeCategoryId> = new Set([
  'MARKET_DATA_TICKS', 'ORDER_BOOK_DEPTH', 'LATENCY_INFRA',
  'LIQUIDITY', 'FEES_SPREAD_SLIPPAGE', 'INDICATORS',
]);

/** Required budget = 10% of the window, seconds/minutes only, and
 *  only where latency decides. It is a standard to MEET and then
 *  measure against; measuredLatencyMs stays null (UNMEASURED). */
function latencyBudgetFor(
  category: TradeKnowledgeCategory,
  tf: TimeframeEntry,
): { ms: number | null; state: MatrixCell['latencyBudgetState'] } {
  if (
    !LATENCY_SENSITIVE.has(category.id) ||
    (tf.group !== 'SECONDS' && tf.group !== 'MINUTES') ||
    tf.seconds === null
  ) {
    return { ms: null, state: 'NOT_APPLICABLE' };
  }
  return { ms: Math.round(tf.seconds * 100), state: 'REQUIRED_NOT_MEASURED' };
}

const BUFFER_NOTE_BY_GROUP: Record<TimeframeGroup, string> = {
  SECONDS: 'Buffer must also cover queue/stale-book uncertainty; at seconds scale the buffer is routinely larger than the move, which correctly rejects most ideas',
  MINUTES: 'Buffer covers spread widening into news minutes and partial-fill slippage on repeated entries',
  HOURS: 'Buffer covers funding/borrow accrual over the holding hours plus event-window spread widening',
  DAYS: 'Buffer covers overnight/weekend gap slippage; stop fills assumed worse than stop price',
  WEEKS: 'Buffer covers multi-week holding costs and stressed-exit slippage, not quiet-market slippage',
  MONTHS: 'Buffer covers rebalancing costs, unlock-driven volatility, and cost drag over the full hold',
  YEARS: 'Buffer covers lifetime custody/transfer/withdrawal costs and tax-on-disposal; a thin edge does not survive years of drag',
};

/** Category-specific risk angle, joined with the group clause. */
const RISK_ANGLE: Record<TradeKnowledgeCategoryId, string> = {
  MARKET_DATA_TICKS: 'stale or misidentified data invalidates the idea outright; UNKNOWN freshness means stand aside',
  ORDER_BOOK_DEPTH: 'size may never exceed what visible depth can exit; fleeting/spoofed depth counts as zero',
  INDICATORS: 'an indicator read is never a risk limit; stop distance comes from volatility and owner max loss, not from signal strength',
  FEES_SPREAD_SLIPPAGE: 'if round-trip costs are unknown or eat the edge buffer, the idea is REJECT_UNMEASURED, never sized up to compensate',
  LIQUIDITY: 'exit liquidity under stress caps size; an idea that cannot exit is sized as a total loss',
  RISK_SIZING: 'size = owner allowed loss / stop distance; owner limits are set by Daniel, never inferred or raised by a bot',
  NEWS_EVENTS: 'scheduled prints inside the window shrink size or stand the bot aside; unscheduled events halt preparation',
  ON_CHAIN: 'unverified contract, concentrated holders, or live mint/freeze authority caps size at zero until resolved',
  SENTIMENT: 'crowded one-sided sentiment reduces size; sentiment never raises size or overrides a stop',
  BACKTEST_PAPER: 'unproven or in-sample-only results cap size at paper; simulated performance never justifies real size',
  LATENCY_INFRA: 'unmeasured latency or a dropped feed stands the bot aside; speed is never assumed',
  TAX_RECORDS: 'if disposals cannot be recorded and reconciled, trade count is capped by record-keeping, not by appetite',
  SECURITY_KEYS: 'any key/approval doubt stands everything aside; seed and private keys are never collected, at any timeframe',
};

const RISK_GROUP_CLAUSE: Record<TimeframeGroup, string> = {
  SECONDS: 'Per-idea loss cap tiny and hard, with an automatic halt in the design because losses compound faster than human reaction.',
  MINUTES: 'Daily max-loss halt ends the day in the plan when hit; no revenge entries.',
  HOURS: 'Stop distance wider than hourly noise, inside owner max loss, checked against session event windows.',
  DAYS: 'Gap-through-stop risk sized in; overnight/weekend exposure is part of the position, not an afterthought.',
  WEEKS: 'Thesis invalidation and correlation with other held ideas reviewed weekly; several ideas can be one bet.',
  MONTHS: 'Concentration limits and rebalancing bands hold over months; drift does not get to decide risk.',
  YEARS: 'Single-asset total-loss tolerance governs; the position must be survivable at zero.',
};

/** Most restrictive wins: NOT_CONNECTED > UNMEASURED > DERIVED > LIVE. */
function dataStateFor(
  category: TradeKnowledgeCategory,
  tf: TimeframeEntry,
): { state: MatrixDataState; note: string } {
  if (tf.dataAvailability === 'NOT_CONNECTED_TICK_FEED') {
    return {
      state: 'NOT_CONNECTED',
      note: `Sub-minute (${tf.id}): no tick feed is connected in MTI6, so ${category.label} at this timeframe is NOT_CONNECTED regardless of category state (${category.dataState}). Selectable and labelled, never drawn from made-up points.`,
    };
  }
  if (category.dataState === 'NOT_CONNECTED') {
    return {
      state: 'NOT_CONNECTED',
      note: `${category.label} has no feed wired into MTI6 (${category.dataStateNote}) The ${tf.id} timeframe being ${tf.dataAvailability} does not connect this category.`,
    };
  }
  return {
    state: 'UNMEASURED',
    note: `${category.label} inputs are UNMEASURED (${category.dataStateNote}) Timeframe ${tf.id} availability is ${tf.dataAvailability}, but no measured value exists for this category; UNMEASURED is never 0 and never "fine".`,
  };
}

function professionalStandardFor(
  category: TradeKnowledgeCategory,
  tf: TimeframeEntry,
  importance: KnowledgeImportance,
): string {
  const bar =
    importance === 'CRITICAL'
      ? 'no idea may even be prepared without it, evidenced and timestamped'
      : importance === 'HIGH'
        ? 'an idea prepared without it must name the gap as UNKNOWN and shrink to paper'
        : importance === 'MEDIUM'
          ? 'it must be checked and recorded; a gap is labelled, never silently skipped'
          : 'it is context at this horizon; checked on review cadence and never used to justify size';
  return (
    `Professional standard — ${category.label} @ ${tf.label} (${tf.id}, ${tf.group}): ` +
    `${importance} importance, so ${bar}. Evidence must be sourced, timestamped, and ` +
    `reproducible; unknown means REJECT_UNMEASURED or stand aside, never assumed. ` +
    `Output ends at PREPARED for owner review; observe-only, execution DISABLED, ` +
    `and no profit is promised at any timeframe.`
  );
}

function buildCell(
  category: TradeKnowledgeCategory,
  tf: TimeframeEntry,
): MatrixCell {
  const band = BAND_BY_GROUP[tf.group];
  const latency = latencyBudgetFor(category, tf);
  const data = dataStateFor(category, tf);
  const mustKnow: string[] = [
    ...category.mustKnow,
    ...(category.timeframeExtras[band] ?? []),
    GROUP_TAILORING[category.id][tf.group],
    `At exactly ${tf.label} (${tf.id}): know what makes ${category.label.toLowerCase()} data stale at this window length, and treat stale as NO_DATA — never carried-forward truth`,
  ];
  return Object.freeze({
    categoryId: category.id,
    categoryLabel: category.label,
    timeframeId: tf.id,
    timeframeLabel: tf.label,
    group: tf.group,
    band,
    importance: importanceFor(category, tf.group),
    mustKnow: Object.freeze(mustKnow),
    dataNeeded: Object.freeze([
      ...DATA_NEEDED[category.id],
      tf.dataAvailability === 'NOT_CONNECTED_TICK_FEED'
        ? `tick/sub-minute source for ${tf.id} — NOT_CONNECTED today, named as the missing input`
        : tf.dataAvailability === 'DERIVED_AGGREGATION'
          ? `daily bars aggregated to ${tf.id}, labelled derived (gateway caps CoinGecko days at 365)`
          : `bar/window data for ${tf.id} from a named source (Coinbase granularity ${tf.coinbaseGranularity ?? 'UNKNOWN'}s where applicable)`,
    ]),
    refreshCadence: refreshCadenceFor(category, tf),
    latencyBudgetMs: latency.ms,
    latencyBudgetState: latency.state,
    measuredLatencyMs: null,
    minEdgeRule: Object.freeze({
      rule: 'EDGE_MUST_EXCEED_FEES_PLUS_SPREAD_PLUS_SLIPPAGE_PLUS_BUFFER' as const,
      unknownCosts: 'REJECT_UNMEASURED' as const,
      bufferNote: BUFFER_NOTE_BY_GROUP[tf.group],
      numericEdge: null,
      state: 'UNMEASURED' as const,
    }),
    riskRule: `${RISK_ANGLE[category.id]}. ${RISK_GROUP_CLAUSE[tf.group]}`,
    dataState: data.state,
    categoryDataState: category.dataState,
    timeframeDataAvailability: tf.dataAvailability,
    dataStateNote: data.note,
    professionalStandard: professionalStandardFor(category, tf, importanceFor(category, tf.group)),
    observeOnly: true as const,
    execution: MATRIX_EXECUTION,
    canExecute: false as const,
    guaranteedProfit: false as const,
  });
}

/** The full matrix: every category x every timeframe, category-major
 *  order, timeframes fastest to slowest inside each category.
 *  Frozen: no caller can flip a gate on a cell. */
export const BOT_CATEGORY_TIMEFRAME_MATRIX: readonly MatrixCell[] = Object.freeze(
  TRADE_KNOWLEDGE_CATEGORIES.flatMap((category) =>
    TIMEFRAMES.map((tf) => buildCell(category, tf)),
  ),
);

const CELL_BY_KEY = new Map(
  BOT_CATEGORY_TIMEFRAME_MATRIX.map((c) => [`${c.categoryId}|${c.timeframeId}`, c]),
);

const normCategory = (s: unknown): string =>
  typeof s === 'string' ? s.trim().toUpperCase().replace(/[\s-]+/g, '_') : '';

/** One cell by category + timeframe id/alias ('7d' -> '1w').
 *  Unknown category or timeframe returns null — never guessed. */
export function matrixCell(categoryId: unknown, timeframeId: unknown): MatrixCell | null {
  if (typeof timeframeId !== 'string') return null;
  const tf = getTimeframe(timeframeId);
  if (!tf) return null;
  return CELL_BY_KEY.get(`${normCategory(categoryId)}|${tf.id}`) ?? null;
}

/** All 36 cells for one category, fastest to slowest; [] if unknown. */
export function cellsForCategory(categoryId: unknown): MatrixCell[] {
  const id = normCategory(categoryId);
  return BOT_CATEGORY_TIMEFRAME_MATRIX.filter((c) => c.categoryId === id);
}

/** All 13 cells for one timeframe id/alias; [] if unknown. */
export function cellsForTimeframe(timeframeId: unknown): MatrixCell[] {
  if (typeof timeframeId !== 'string') return [];
  const tf = getTimeframe(timeframeId);
  if (!tf) return [];
  return BOT_CATEGORY_TIMEFRAME_MATRIX.filter((c) => c.timeframeId === tf.id);
}

/** Derived census of the matrix itself — counts of cells defined
 *  here, labelled as such; it measures the map, not any market. */
export function matrixCounts() {
  const byGroup: Record<string, number> = {};
  const byImportance: Record<KnowledgeImportance, number> = {
    CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0,
  };
  const byDataState: Record<MatrixDataState, number> = {
    NOT_CONNECTED: 0, UNMEASURED: 0, DERIVED_AGGREGATION: 0, LIVE_CAPABLE: 0,
  };
  let subMinuteCells = 0;
  for (const cell of BOT_CATEGORY_TIMEFRAME_MATRIX) {
    byGroup[cell.group] = (byGroup[cell.group] ?? 0) + 1;
    byImportance[cell.importance] += 1;
    byDataState[cell.dataState] += 1;
    if (cell.group === 'SECONDS') subMinuteCells += 1;
  }
  return {
    categories: TRADE_KNOWLEDGE_CATEGORIES.length,
    timeframes: TIMEFRAMES.length,
    cells: BOT_CATEGORY_TIMEFRAME_MATRIX.length,
    expectedCells: TRADE_KNOWLEDGE_CATEGORIES.length * TIMEFRAMES.length,
    byGroup,
    byImportance,
    byDataState,
    subMinuteCells,
    label:
      `census of the professional matrix only (${TRADE_KNOWLEDGE_CATEGORIES.length} categories x ` +
      `${TIMEFRAMES.length} timeframes = ${BOT_CATEGORY_TIMEFRAME_MATRIX.length} cells); ` +
      `no market measured, no feed claimed, execution DISABLED`,
    observeOnly: true as const,
    execution: MATRIX_EXECUTION,
    canExecute: false as const,
    guaranteedProfit: false as const,
  };
}

/** Self-check proving completeness, no duplicates, honest states,
 *  and hard gates on every cell. Returns named violations;
 *  empty violations = the matrix is complete and honest. */
export function validateMatrix(): {
  valid: boolean;
  violations: string[];
  counts: ReturnType<typeof matrixCounts>;
} {
  const violations: string[] = [];
  const counts = matrixCounts();

  if (counts.cells !== counts.expectedCells) {
    violations.push(`cell count ${counts.cells} != ${counts.categories}x${counts.timeframes}=${counts.expectedCells}`);
  }

  const seen = new Set<string>();
  for (const cell of BOT_CATEGORY_TIMEFRAME_MATRIX) {
    const key = `${cell.categoryId}|${cell.timeframeId}`;
    if (seen.has(key)) violations.push(`${key}: duplicate cell`);
    seen.add(key);
  }
  for (const category of TRADE_KNOWLEDGE_CATEGORIES) {
    for (const tf of TIMEFRAMES) {
      if (!seen.has(`${category.id}|${tf.id}`)) {
        violations.push(`${category.id}|${tf.id}: missing cell`);
      }
    }
  }

  for (const cell of BOT_CATEGORY_TIMEFRAME_MATRIX) {
    const key = `${cell.categoryId}|${cell.timeframeId}`;
    if (cell.observeOnly !== true) violations.push(`${key}: observeOnly not true`);
    if (cell.execution !== 'DISABLED') violations.push(`${key}: execution not DISABLED`);
    if (cell.canExecute !== false) violations.push(`${key}: canExecute not false`);
    if (cell.guaranteedProfit !== false) violations.push(`${key}: guaranteedProfit not false`);
    if (cell.measuredLatencyMs !== null) violations.push(`${key}: measured latency claimed without measurement`);
    if (cell.latencyBudgetMs !== null && cell.latencyBudgetState !== 'REQUIRED_NOT_MEASURED') {
      violations.push(`${key}: latency budget present but not labelled required-not-measured`);
    }
    if (cell.minEdgeRule.unknownCosts !== 'REJECT_UNMEASURED') {
      violations.push(`${key}: unknown costs must REJECT_UNMEASURED`);
    }
    if (cell.minEdgeRule.numericEdge !== null) violations.push(`${key}: numeric edge invented`);
    if (cell.mustKnow.length < 4) violations.push(`${key}: mustKnow too thin (${cell.mustKnow.length})`);
    if (cell.dataNeeded.length < 3) violations.push(`${key}: dataNeeded too thin`);
    if (!cell.refreshCadence || !cell.riskRule || !cell.professionalStandard) {
      violations.push(`${key}: missing cadence/risk/standard text`);
    }
    if (cell.group === 'SECONDS' && cell.dataState !== 'NOT_CONNECTED') {
      violations.push(`${key}: sub-minute cell must be NOT_CONNECTED (no tick feed)`);
    }
    if (cell.dataState === 'LIVE_CAPABLE') {
      violations.push(`${key}: LIVE_CAPABLE claimed while category data is ${cell.categoryDataState}`);
    }
    if (cell.categoryId === 'RISK_SIZING' && cell.importance !== 'CRITICAL') {
      violations.push(`${key}: risk must be CRITICAL at every timeframe`);
    }
    const text = [...cell.mustKnow, cell.riskRule, cell.professionalStandard].join(' ');
    if (/guaranteed (profit|return)|risk[- ]free|will profit/i.test(text)) {
      violations.push(`${key}: profit-promise language in cell text`);
    }
    if (/\bAPY\b/.test(text)) violations.push(`${key}: APY language forbidden here`);
  }

  /* Tailoring proof: within a category, mustKnow must differ across
   * groups — identical boilerplate for seconds and years fails. */
  for (const category of TRADE_KNOWLEDGE_CATEGORIES) {
    const signatures = new Map<string, string>();
    for (const cell of cellsForCategory(category.id)) {
      if (!signatures.has(cell.group)) {
        signatures.set(cell.group, cell.mustKnow.join('\n'));
      }
    }
    if (new Set(signatures.values()).size !== signatures.size) {
      violations.push(`${category.id}: mustKnow identical across timeframe groups (boilerplate)`);
    }
  }

  return { valid: violations.length === 0, violations, counts };
}

/** Gate summary: observe-only / prepare-only until Daniel rules. */
export function matrixGate() {
  return {
    observeOnly: true as const,
    execution: MATRIX_EXECUTION,
    canExecute: false as const,
    guaranteedProfit: false as const,
    outputCeiling: 'PREPARED' as const,
    categories: TRADE_KNOWLEDGE_CATEGORIES.length,
    timeframes: TIMEFRAMES.length,
    cells: BOT_CATEGORY_TIMEFRAME_MATRIX.length,
    subMinuteFeedConnected: false as const,
    liveDataClaimed: false as const,
    keysHeld: false as const,
  };
}
