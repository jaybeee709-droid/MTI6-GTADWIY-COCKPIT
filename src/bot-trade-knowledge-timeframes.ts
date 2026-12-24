/* Bot trade knowledge — timeframe ladder (observe/prepare only).
 *
 * What each timeframe is FOR, what data it honestly needs, and how
 * a bot should stack them: seconds scan, minutes confirm, hours
 * trend, days/months context. Knowledge and preparation only —
 * this module fetches nothing, connects to no provider, holds no
 * key, and places no order. Execution stays DISABLED by owner
 * gate: canExecute is false everywhere and
 * canExecuteTransaction() always returns false.
 *
 * No profit is promised at any timeframe: guaranteedProfit is
 * false, and a 100% win rate is impossible — every timeframe has
 * noise, fees, spread, slippage, and regimes where its signal
 * simply fails. A faster timeframe is not a better one; it is a
 * noisier one with a stricter latency budget and a higher fee
 * hurdle per unit of move. UNKNOWN inputs stay UNKNOWN (null),
 * never folded into 0 or into a confident default.
 */

export const TIMEFRAME_TRUTH = {
  mode: 'OBSERVE_PREPARE_ONLY',
  execution: 'DISABLED',
  canExecute: false,
  guaranteedProfit: false,
  /** Explicit: no timeframe, bot, or stack wins every trade. */
  winRate100Possible: false,
  winRateNote:
    'A 100% win rate is impossible at every timeframe: noise, fees, ' +
    'spread, slippage, gaps, and regime changes guarantee losing ' +
    'trades exist. Any claim otherwise is false by construction.',
  affectsCanonical: false,
} as const;

/** Owner gate: financial execution is disabled by design. */
export function canExecuteTransaction(): false {
  return false;
}

export type TimeframeUnit =
  | 'milliseconds' | 'seconds' | 'minutes' | 'hours'
  | 'days' | 'weeks' | 'months' | 'years';

/** Ladder order, fastest to slowest. */
export const TIMEFRAME_ORDER: TimeframeUnit[] = [
  'milliseconds', 'seconds', 'minutes', 'hours',
  'days', 'weeks', 'months', 'years',
];

export type BotTimeframeRole = 'SCAN' | 'CONFIRM' | 'TREND' | 'CONTEXT';
export type NoiseLevel =
  | 'EXTREME' | 'VERY_HIGH' | 'HIGH' | 'MEDIUM'
  | 'MEDIUM_LOW' | 'LOW' | 'VERY_LOW';
export type TimeframeDataSource =
  | 'TICK_AND_ORDER_BOOK_FEED'
  | 'TICK_OR_1S_CANDLE_STREAM'
  | 'CANDLE_STREAM'
  | 'CANDLE_HISTORY_AND_STREAM'
  | 'DAILY_OHLCV'
  | 'WEEKLY_OHLCV'
  | 'MONTHLY_OHLCV_AND_MACRO'
  | 'YEARLY_OHLCV_AND_FUNDAMENTALS';

export interface TimeframeKnowledge {
  unit: TimeframeUnit;
  label: string;
  /** Typical bar sizes a bot would actually build at this unit. */
  typicalBars: string;
  /** One unit in ms; null = variable (months/years), never a fake 0. */
  unitMs: number | null;
  purpose: string;
  candleNeeds: string;
  tickNeeds: string;
  noiseLevel: NoiseLevel;
  /** 8 = noisiest … 1 = quietest; must fall as the ladder slows. */
  noiseRank: number;
  /** Feed+decision delay the signal can tolerate; null = no tight budget. */
  latencyBudgetMs: number | null;
  latencyNote: string;
  dataSourceType: TimeframeDataSource;
  botRole: BotTimeframeRole;
  /** Minimum-edge-after-fees concept at this speed (see requiredEdgeBps). */
  minEdgeAfterFees: string;
  risks: string[];
}

export const TIMEFRAME_LADDER: TimeframeKnowledge[] = [
  {
    unit: 'milliseconds', label: 'Milliseconds',
    typicalBars: 'tick-by-tick, 10ms–500ms buckets', unitMs: 1,
    purpose: 'Microstructure only: order-book imbalance, queue position, ' +
      'spread behaviour. Not a direction signal for a normal bot.',
    candleNeeds: 'No real candles — buckets are built from raw ticks; ' +
      'OHLC at this speed is mostly spread bounce.',
    tickNeeds: 'Every trade tick plus order-book (L2/L3) updates, ' +
      'exchange timestamps, sequence numbers to detect gaps.',
    noiseLevel: 'EXTREME', noiseRank: 8,
    latencyBudgetMs: 10,
    latencyNote: 'Needs co-located, sub-10ms infrastructure; a phone or ' +
      'cloud bot is already too late before it decides anything.',
    dataSourceType: 'TICK_AND_ORDER_BOOK_FEED',
    botRole: 'SCAN',
    minEdgeAfterFees: 'Moves are usually smaller than round-trip fees + ' +
      'spread + slippage, so the fee hurdle alone kills most signals; ' +
      'only maker-rebate / co-located setups even clear it.',
    risks: ['latency disadvantage vs co-located firms', 'spread bounce ' +
      'looks like signal', 'feed gaps and out-of-order ticks',
      'fees dwarf the move'],
  },
  {
    unit: 'seconds', label: 'Seconds',
    typicalBars: '1s, 5s, 15s, 30s', unitMs: 1_000,
    purpose: 'Scan: spot that something just started moving — momentum ' +
      'burst, breakout attempt, volume spike — and wake the slower layers.',
    candleNeeds: '1s candles aggregated from ticks (or a true 1s stream); ' +
      'a delayed 1m candle chopped up is not seconds data.',
    tickNeeds: 'Trade ticks to build honest 1s bars and volume; without ' +
      'ticks, seconds bars are invented.',
    noiseLevel: 'VERY_HIGH', noiseRank: 7,
    latencyBudgetMs: 1_000,
    latencyNote: 'Feed and decision inside ~1s or the scan is describing ' +
      'the past; stale seconds data must be labelled stale, not acted on.',
    dataSourceType: 'TICK_OR_1S_CANDLE_STREAM',
    botRole: 'SCAN',
    minEdgeAfterFees: 'Expected move must clear round-trip fees + spread + ' +
      'slippage with margin; most seconds moves do not, so seconds ' +
      'scanning prepares a look — it never justifies a trade alone.',
    risks: ['false breakouts / wicks', 'one large print fakes momentum',
      'spread widens exactly when it moves', 'overtrading churn'],
  },
  {
    unit: 'minutes', label: 'Minutes',
    typicalBars: '1m, 5m, 15m, 30m', unitMs: 60_000,
    purpose: 'Confirm: check whether the seconds alert survives into a ' +
      'real short-term structure (higher highs, held breakout, volume).',
    candleNeeds: 'Standard OHLCV candles, enough bars for the indicator ' +
      'window, closed-candle discipline (no repainting on the live bar).',
    tickNeeds: 'Not required; ticks only help intrabar volume/VWAP detail.',
    noiseLevel: 'HIGH', noiseRank: 6,
    latencyBudgetMs: 5_000,
    latencyNote: 'A few seconds of delay is tolerable; a feed minutes ' +
      'behind makes confirmation meaningless.',
    dataSourceType: 'CANDLE_STREAM',
    botRole: 'CONFIRM',
    minEdgeAfterFees: 'Target move must exceed round-trip fees + spread + ' +
      'slippage + safety margin (requiredEdgeBps); a setup whose target ' +
      'is inside that hurdle is a prepared NO, however clean it looks.',
    risks: ['news spikes reverse inside one candle', 'indicator lag',
      'choppy ranges whipsaw confirmations', 'session open/close effects'],
  },
  {
    unit: 'hours', label: 'Hours',
    typicalBars: '1h, 4h, 12h', unitMs: 3_600_000,
    purpose: 'Trend: which direction the asset is actually travelling ' +
      'today, so scans/confirms are read with or against the trend.',
    candleNeeds: 'OHLCV history plus the live candle; multi-day lookback ' +
      'for trend/level context.',
    tickNeeds: 'None.',
    noiseLevel: 'MEDIUM', noiseRank: 5,
    latencyBudgetMs: 60_000,
    latencyNote: 'Up to ~a minute of delay rarely changes an hourly read.',
    dataSourceType: 'CANDLE_HISTORY_AND_STREAM',
    botRole: 'TREND',
    minEdgeAfterFees: 'Hourly moves are usually large vs fees, so the fee ' +
      'hurdle is rarely binding — trend quality and invalidation level ' +
      'matter more than shaving basis points.',
    risks: ['trend flips at session boundaries', 'overnight/weekend gaps ' +
      '(non-crypto)', 'slow signal: entry is late by design'],
  },
  {
    unit: 'days', label: 'Days',
    typicalBars: '1d', unitMs: 86_400_000,
    purpose: 'Context: swing/position backdrop — major support/resistance, ' +
      'daily trend, whether today is inside a larger move or a range.',
    candleNeeds: 'Daily OHLCV, adjusted where the asset class requires ' +
      'it (splits/dividends for stocks), months of lookback.',
    tickNeeds: 'None.',
    noiseLevel: 'MEDIUM_LOW', noiseRank: 4,
    latencyBudgetMs: null,
    latencyNote: 'No tight budget: minutes-to-hours delay is fine; the ' +
      'close price and its timestamp are what must be honest.',
    dataSourceType: 'DAILY_OHLCV',
    botRole: 'CONTEXT',
    minEdgeAfterFees: 'Fees are small vs daily ranges; the real hurdle is ' +
      'overnight gap risk and funding/holding costs where they apply.',
    risks: ['gap through stops overnight', 'earnings/event jumps',
      'daily close differs by venue/timezone (crypto)'],
  },
  {
    unit: 'weeks', label: 'Weeks',
    typicalBars: '1w', unitMs: 604_800_000,
    purpose: 'Context: regime — bull/bear/range market, weekly trend and ' +
      'levels that daily noise should not overrule.',
    candleNeeds: 'Weekly OHLCV aggregated from daily bars, years of ' +
      'lookback for regime comparison.',
    tickNeeds: 'None.',
    noiseLevel: 'LOW', noiseRank: 3,
    latencyBudgetMs: null,
    latencyNote: 'No tight budget; a day of delay does not change a weekly read.',
    dataSourceType: 'WEEKLY_OHLCV',
    botRole: 'CONTEXT',
    minEdgeAfterFees: 'Fee hurdle negligible vs weekly range; hurdle is ' +
      'opportunity cost and drawdown endured while the regime plays out.',
    risks: ['regime label is obvious only in hindsight', 'few bars = weak ' +
      'statistics', 'long drawdowns inside a correct regime call'],
  },
  {
    unit: 'months', label: 'Months',
    typicalBars: '1M', unitMs: null, // calendar month: variable, not a fixed ms count
    purpose: 'Context: cycle and macro backdrop — long trend, halving/' +
      'rate/seasonal cycles, where this asset sits in its big range.',
    candleNeeds: 'Monthly OHLCV plus macro series where relevant; ' +
      'decades of history may not exist for young assets (say so).',
    tickNeeds: 'None.',
    noiseLevel: 'VERY_LOW', noiseRank: 2,
    latencyBudgetMs: null,
    latencyNote: 'No latency budget; data freshness is measured in days.',
    dataSourceType: 'MONTHLY_OHLCV_AND_MACRO',
    botRole: 'CONTEXT',
    minEdgeAfterFees: 'Fees irrelevant at this scale; the hurdle is ' +
      'inflation, holding/funding cost, and being wrong for a long time.',
    risks: ['tiny sample size', 'macro regime breaks', 'survivorship in ' +
      'long histories', 'young assets have no monthly history at all'],
  },
  {
    unit: 'years', label: 'Years',
    typicalBars: '1y', unitMs: null, // calendar year: variable, not a fixed ms count
    purpose: 'Context: secular picture — adoption/earnings era, ' +
      'multi-year valuation range. Background for sizing patience, ' +
      'never a timing signal.',
    candleNeeds: 'Yearly OHLCV and fundamentals; adjusted series, with ' +
      'delisted/dead assets remembered, not silently dropped.',
    tickNeeds: 'None.',
    noiseLevel: 'VERY_LOW', noiseRank: 1,
    latencyBudgetMs: null,
    latencyNote: 'No latency budget at all.',
    dataSourceType: 'YEARLY_OHLCV_AND_FUNDAMENTALS',
    botRole: 'CONTEXT',
    minEdgeAfterFees: 'Fee hurdle meaningless; hurdle is years of capital ' +
      'at risk and the chance the asset thesis itself dies.',
    risks: ['survivorship bias', 'thesis death (asset goes to zero)',
      'one bar per year: almost no statistical power'],
  },
];

export function timeframeKnowledge(
  unit: TimeframeUnit,
): TimeframeKnowledge | null {
  return TIMEFRAME_LADDER.find((t) => t.unit === unit) ?? null;
}

/** Structural + honesty validation of the ladder itself. */
export function validateTimeframeLadder(
  ladder: TimeframeKnowledge[] = TIMEFRAME_LADDER,
): string[] {
  const bad: string[] = [];
  if (ladder.map((t) => t.unit).join(',') !== TIMEFRAME_ORDER.join(',')) {
    bad.push('ladder-order-not-ms-to-years');
  }
  for (let i = 0; i < ladder.length; i++) {
    const t = ladder[i];
    for (const field of ['purpose', 'candleNeeds', 'tickNeeds',
      'latencyNote', 'minEdgeAfterFees'] as const) {
      if (!t[field]?.trim()) bad.push(`empty-${field}-${t.unit}`);
    }
    if (t.risks.length === 0) bad.push(`no-risks-${t.unit}`);
    if (t.unitMs != null && !(t.unitMs > 0)) bad.push(`bad-unit-ms-${t.unit}`);
    if (t.latencyBudgetMs != null && !(t.latencyBudgetMs > 0)) {
      bad.push(`bad-latency-budget-${t.unit}`);
    }
    if (i > 0) {
      const prev = ladder[i - 1];
      if (!(t.noiseRank < prev.noiseRank)) bad.push(`noise-not-falling-${t.unit}`);
      if (t.unitMs != null && prev.unitMs != null && !(t.unitMs > prev.unitMs)) {
        bad.push(`unit-ms-not-rising-${t.unit}`);
      }
      // Slower timeframe must never demand a tighter latency budget.
      if (t.latencyBudgetMs != null && prev.latencyBudgetMs != null
        && t.latencyBudgetMs < prev.latencyBudgetMs) {
        bad.push(`latency-budget-tightens-${t.unit}`);
      }
    }
  }
  return bad;
}

/* --- Minimum edge after fees -------------------------------------------
 * Concept: a prepared idea only has an edge if its expected move
 * (in basis points, 100 bps = 1%) exceeds everything friction
 * takes: round-trip fees + spread crossed + expected slippage +
 * a safety margin for being wrong. Clearing the hurdle still does
 * NOT guarantee profit — it only means friction alone does not
 * already erase the idea. Any unknown input => UNKNOWN (null),
 * never 0: an unmeasured fee is not a free trade. */
export interface EdgeHurdleInput {
  roundTripFeeBps: number | null;
  spreadBps: number | null;
  slippageBps: number | null;
  /** Extra margin for model error; defaults to 0 only if omitted. */
  safetyMarginBps?: number | null;
}
export interface EdgeHurdle {
  state: 'KNOWN' | 'UNKNOWN';
  /** Minimum expected move (bps) needed before friction is covered. */
  requiredBps: number | null;
  reason: string;
  canExecute: false;
  guaranteedProfit: false;
}
export function requiredEdgeBps(input: EdgeHurdleInput): EdgeHurdle {
  const parts: Array<[string, number | null | undefined]> = [
    ['roundTripFeeBps', input.roundTripFeeBps],
    ['spreadBps', input.spreadBps],
    ['slippageBps', input.slippageBps],
    ['safetyMarginBps', input.safetyMarginBps ?? 0],
  ];
  for (const [name, v] of parts) {
    if (v == null || !Number.isFinite(v) || v < 0) {
      return {
        state: 'UNKNOWN', requiredBps: null,
        reason: `${name} is UNKNOWN/invalid — hurdle cannot be claimed`,
        canExecute: false, guaranteedProfit: false,
      };
    }
  }
  const requiredBps = parts.reduce((sum, [, v]) => sum + (v as number), 0);
  return {
    state: 'KNOWN', requiredBps,
    reason: 'expected move must exceed fees+spread+slippage+margin; ' +
      'clearing this hurdle does not guarantee profit',
    canExecute: false, guaranteedProfit: false,
  };
}

/** True/false only on known numbers; null = UNKNOWN, not a pass. */
export function edgeClearsHurdle(
  expectedMoveBps: number | null,
  hurdle: EdgeHurdle,
): boolean | null {
  if (expectedMoveBps == null || !Number.isFinite(expectedMoveBps)
    || hurdle.state !== 'KNOWN' || hurdle.requiredBps == null) return null;
  return expectedMoveBps > hurdle.requiredBps;
}

/* --- Auto timeframe selection per asset (pure function) -----------------
 * Baseline stack: seconds SCAN -> minutes CONFIRM -> hours TREND ->
 * days/months CONTEXT (weeks sits between days and months as regime
 * context). The stack only ever slows down from baseline when the
 * asset/feed cannot honestly support the fast layer — illiquid or
 * UNKNOWN liquidity, no tick feed, or a feed too slow for seconds.
 * It never speeds up into milliseconds: that layer needs
 * co-located infrastructure this cockpit does not claim. */
export type AssetClass =
  | 'CRYPTO' | 'STOCK' | 'ETF' | 'FOREX' | 'FUTURES' | 'OPTIONS' | 'UNKNOWN';
export type Liquidity = 'HIGH' | 'MEDIUM' | 'LOW' | 'UNKNOWN';

export interface AssetTimeframeInput {
  assetClass?: AssetClass;
  liquidity?: Liquidity | null;
  /** True only if a real tick / 1s stream exists for this asset. */
  hasTickFeed?: boolean | null;
  /** Measured feed delay; null = UNMEASURED, not zero delay. */
  feedLatencyMs?: number | null;
  /** False = market closed (non-24/7 assets): prepare, do not scan live. */
  marketOpen?: boolean | null;
}

export interface TimeframeSelection {
  state: 'PREPARED_OBSERVE_ONLY' | 'DEGRADED_UNKNOWN_INPUTS';
  scan: TimeframeUnit;
  confirm: TimeframeUnit;
  trend: TimeframeUnit;
  context: TimeframeUnit[];
  reasons: string[];
  warnings: string[];
  canExecute: false;
  guaranteedProfit: false;
  winRate100Possible: false;
}

export function selectTimeframesForAsset(
  input: AssetTimeframeInput = {},
): TimeframeSelection {
  const reasons: string[] = [];
  const warnings: string[] = [];
  let degraded = false;

  let scan: TimeframeUnit = 'seconds';
  let confirm: TimeframeUnit = 'minutes';
  let trend: TimeframeUnit = 'hours';
  let context: TimeframeUnit[] = ['days', 'weeks', 'months'];
  reasons.push('baseline stack: seconds scan, minutes confirm, ' +
    'hours trend, days/weeks/months context');

  const liquidity = input.liquidity ?? 'UNKNOWN';
  if (liquidity === 'LOW') {
    // Thin books: seconds bars are spread bounce, not signal.
    scan = 'minutes'; confirm = 'hours'; trend = 'days';
    context = ['weeks', 'months'];
    reasons.push('LOW liquidity: stack slowed one rung — seconds ' +
      'would be spread noise, not a scan');
    warnings.push('wide spread likely: fee/spread hurdle is high');
  } else if (liquidity === 'UNKNOWN') {
    degraded = true;
    scan = 'minutes';
    reasons.push('liquidity UNKNOWN: seconds scan not claimed until ' +
      'liquidity is measured; minutes is the honest scan');
  }

  if (input.hasTickFeed === false && scan === 'seconds') {
    scan = 'minutes';
    reasons.push('no tick/1s feed: seconds bars would be invented, ' +
      'scan falls back to minutes candles');
  } else if (input.hasTickFeed == null && scan === 'seconds') {
    degraded = true;
    warnings.push('tick feed presence UNMEASURED: seconds scan is ' +
      'prepared, not proven feedable');
  }

  if (input.feedLatencyMs != null
    && (!Number.isFinite(input.feedLatencyMs) || input.feedLatencyMs < 0)) {
    degraded = true;
    warnings.push('feed latency invalid: treated as UNMEASURED, not 0');
  } else if (input.feedLatencyMs != null && input.feedLatencyMs > 1_000
    && scan === 'seconds') {
    scan = 'minutes';
    reasons.push(`feed latency ${input.feedLatencyMs}ms exceeds the ` +
      'seconds latency budget: scan falls back to minutes');
  } else if (input.feedLatencyMs == null && scan === 'seconds') {
    degraded = true;
    warnings.push('feed latency UNMEASURED: seconds budget unproven');
  }

  if (input.marketOpen === false) {
    warnings.push('market closed: stack is preparation for the next ' +
      'session, not a live scan');
  }
  if (input.assetClass === 'OPTIONS') {
    warnings.push('options decay (theta) and expiry sit on top of ' +
      'every timeframe: underlying direction alone is not the trade');
  }
  if (input.assetClass === 'UNKNOWN' || input.assetClass == null) {
    degraded = true;
    warnings.push('asset class UNKNOWN: session/adjustment rules unproven');
  }

  return {
    state: degraded ? 'DEGRADED_UNKNOWN_INPUTS' : 'PREPARED_OBSERVE_ONLY',
    scan, confirm, trend, context, reasons, warnings,
    canExecute: false, guaranteedProfit: false, winRate100Possible: false,
  };
}

export interface TimeframeSummary {
  total: number;
  byRole: Record<BotTimeframeRole, number>;
  fastest: TimeframeUnit;
  slowest: TimeframeUnit;
  ladderValid: boolean;
  canExecute: false;
  guaranteedProfit: false;
  winRate100Possible: false;
}
export function summarizeTimeframes(): TimeframeSummary {
  const byRole: Record<BotTimeframeRole, number> = {
    SCAN: 0, CONFIRM: 0, TREND: 0, CONTEXT: 0,
  };
  for (const t of TIMEFRAME_LADDER) byRole[t.botRole]++;
  return {
    total: TIMEFRAME_LADDER.length, byRole,
    fastest: TIMEFRAME_ORDER[0],
    slowest: TIMEFRAME_ORDER[TIMEFRAME_ORDER.length - 1],
    ladderValid: validateTimeframeLadder().length === 0,
    canExecute: false, guaranteedProfit: false, winRate100Possible: false,
  };
}
