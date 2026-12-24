/**
 * trading-indicators.ts — technical-indicator catalog + pure calculations.
 *
 * Daniel asked for Bollinger volatility bands and Alligator trend lines;
 * those are "technical indicators" — math drawn over price history. This
 * module is the catalog of the standard set plus honest pure calculations
 * for every one of them, so a chart/bot lane can draw them without
 * re-deriving formulas or inventing values.
 *
 * Self-contained: no imports, no DOM, no React, no fetching, no storage.
 * Callers own fetching candles, provenance, and freshness labels.
 *
 * Truth / safety rules baked in:
 *  - OBSERVE / PREPARE ONLY. An indicator describes the past; it is not a
 *    buy/sell instruction, not an execution signal, and carries NO profit
 *    guarantee. Execution stays DISABLED (see TRADING_INDICATOR_GUARD);
 *    nothing here can place, sign, or move anything.
 *  - Insufficient or invalid data => null (NO_DATA) at that position,
 *    never a fabricated 0, never carried forward, never interpolated.
 *    Series outputs are aligned 1:1 with the input bars, so a chart can
 *    break the line exactly where the math does not exist yet.
 *  - A flat/degenerate window where the formula divides by zero
 *    (e.g. RSI with no movement, Stochastic with high == low) => null,
 *    not a made-up middle value.
 *  - A genuine measured 0 stays 0 (e.g. Bollinger bandwidth on a truly
 *    flat window, MACD histogram crossing zero). NO_DATA !== 0.
 *  - Gaps (null / non-finite input) poison only what they touch:
 *    windowed indicators recover once the window is clean again;
 *    recursive indicators (EMA/RSI/ATR/ADX/SAR/OBV) restart their seed
 *    after a gap instead of silently bridging it. VWAP is the exception:
 *    one bar with unknown volume contaminates the cumulative sum, so
 *    VWAP stays null for the rest of that (session) slice.
 *  - "helpful" scores are plain-language guidance for choosing what to
 *    show, not measured win rates. No score here is a backtest result.
 */

// ---------------------------------------------------------------------------
// Guard: observe/prepare only, execution disabled, no profit guarantee
// ---------------------------------------------------------------------------

export const TRADING_INDICATOR_GUARD = {
  mode: 'OBSERVE_PREPARE_ONLY',
  execution: 'DISABLED',
  /** Indicators never emit an order; a human/bot ruling is separate. */
  emitsBuySellExecutionSignal: false,
  profitGuarantee: false,
  disclaimer:
    'Technical indicators describe past price/volume only. They are not buy/sell instructions, not a promise of profit, and execution is DISABLED — observe and prepare only.',
} as const;

export const NO_DATA = 'NO_DATA' as const;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type IndicatorCategory =
  | 'trend'
  | 'momentum'
  | 'volatility'
  | 'volume'
  | 'support-resistance';

export type IndicatorId =
  | 'bollinger-bands'
  | 'alligator'
  | 'sma'
  | 'ema'
  | 'rsi'
  | 'macd'
  | 'stochastic'
  | 'atr'
  | 'adx'
  | 'vwap'
  | 'ichimoku'
  | 'fibonacci-retracement'
  | 'pivot-support-resistance'
  | 'obv'
  | 'cci'
  | 'williams-r'
  | 'parabolic-sar';

export interface IndicatorCatalogEntry {
  id: IndicatorId;
  name: string;
  category: IndicatorCategory;
  /** Plain language: what it shows on the chart. */
  shows: string;
  /** Guidance score 1-10 for how helpful it is to have on screen. Not a win rate. */
  helpful: number;
  helpfulWhy: string;
  bestTimeframes: readonly string[];
  /** How this indicator commonly lies / gives false signals. */
  falseSignalWarning: string;
  defaultOn: boolean;
  /** Candle fields the calculation needs. */
  dataNeeded: readonly string[];
  /** Bars needed before the first real value, at default settings. */
  minBars: number;
  /** Default settings in plain words. */
  defaultSettings: string;
}

/** One price bar. `t` (timestamp) is optional; math never reads it. */
export interface Candle {
  t?: number;
  open?: number | null;
  high: number | null;
  low: number | null;
  close: number | null;
  volume?: number | null;
}

/** Aligned output: same length as input, null = NO_DATA at that bar. */
export type IndicatorSeries = (number | null)[];

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

export const INDICATOR_CATALOG: readonly IndicatorCatalogEntry[] = [
  {
    id: 'bollinger-bands',
    name: 'Bollinger Bands',
    category: 'volatility',
    shows:
      'A middle average line with an upper and lower band around price. Bands squeeze tight when price is quiet and stretch wide when price moves a lot — it shows how jumpy (volatile) price is right now.',
    helpful: 8,
    helpfulWhy:
      'Best single picture of volatility: a tight squeeze often comes before a big move, and price hugging a band shows strength, not automatically a reversal.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning:
      'Touching the upper band does NOT mean "sell" — in a strong trend price can ride the band for a long time. Squeezes say a move may come, not which direction.',
    defaultOn: true,
    dataNeeded: ['close'],
    minBars: 20,
    defaultSettings: '20-period average, bands 2 standard deviations out',
  },
  {
    id: 'alligator',
    name: 'Alligator',
    category: 'trend',
    shows:
      'Three smoothed trend lines (jaw, teeth, lips). When they are tangled together the market is "sleeping" (sideways); when they fan apart in order, a trend is "awake" and running.',
    helpful: 6,
    helpfulWhy:
      'Very visual trend/no-trend filter, easy to read at a glance; less precise than EMA/ADX for timing.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning:
      'Lines cross back and forth constantly in sideways chop, giving late and false trend starts. It lags — by the time lines fan out, part of the move already happened.',
    defaultOn: true,
    dataNeeded: ['high', 'low'],
    minBars: 21,
    defaultSettings: 'Smoothed averages 13/8/5 on median price, shifted 8/5/3 bars forward',
  },
  {
    id: 'sma',
    name: 'SMA (Simple Moving Average)',
    category: 'trend',
    shows:
      'The plain average price over the last N bars, drawn as a smooth line. Price above a rising SMA = uptrend; below a falling SMA = downtrend.',
    helpful: 7,
    helpfulWhy:
      'The foundation most other indicators build on; 50/200-period SMAs are watched by almost everyone, so they act as real support/resistance zones.',
    bestTimeframes: ['1h', '4h', '1d', '1w'],
    falseSignalWarning:
      'Lags badly at turns and whipsaws (crosses price repeatedly) in sideways markets. A cross is history, not a prediction.',
    defaultOn: false,
    dataNeeded: ['close'],
    minBars: 20,
    defaultSettings: '20 periods (50 and 200 are the classic long ones)',
  },
  {
    id: 'ema',
    name: 'EMA (Exponential Moving Average)',
    category: 'trend',
    shows:
      'Like the SMA but recent prices count more, so the line hugs price closer and turns faster. Shows trend direction with less lag.',
    helpful: 8,
    helpfulWhy:
      'Faster trend read than SMA without much extra noise; short EMAs (9/21) are the workhorse trend lines for active charts.',
    bestTimeframes: ['5m', '15m', '1h', '4h', '1d'],
    falseSignalWarning:
      'Faster also means more false crosses in chop. In a sideways market EMA crosses are mostly noise.',
    defaultOn: true,
    dataNeeded: ['close'],
    minBars: 20,
    defaultSettings: '20 periods (9/21 pair is common for short trend)',
  },
  {
    id: 'rsi',
    name: 'RSI (Relative Strength Index)',
    category: 'momentum',
    shows:
      'A 0-100 speedometer of recent gains vs losses. Above 70 = price ran up fast (overbought); below 30 = ran down fast (oversold); 50 = balanced.',
    helpful: 8,
    helpfulWhy:
      'Clearest momentum gauge; extremes plus divergence (price new high, RSI not) warn that a move is tiring.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning:
      'In a strong trend RSI can stay above 70 (or below 30) for a long time while price keeps going — "overbought" alone is not a sell signal.',
    defaultOn: true,
    dataNeeded: ['close'],
    minBars: 15,
    defaultSettings: '14 periods, 70/30 guide lines',
  },
  {
    id: 'macd',
    name: 'MACD',
    category: 'momentum',
    shows:
      'The gap between a fast and slow EMA, plus a signal line and histogram bars. Histogram growing = momentum building; shrinking = momentum fading.',
    helpful: 7,
    helpfulWhy:
      'Combines trend and momentum in one panel; histogram turns often warn before price does.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning:
      'Lags in fast markets and gives repeated false crosses in sideways chop. Crosses far from zero mean less than they look.',
    defaultOn: false,
    dataNeeded: ['close'],
    minBars: 34,
    defaultSettings: '12/26 EMAs, 9-period signal line',
  },
  {
    id: 'stochastic',
    name: 'Stochastic Oscillator',
    category: 'momentum',
    shows:
      'Where the close sits inside the recent high-low range, 0-100. Near 100 = closing at the top of the range; near 0 = closing at the bottom.',
    helpful: 6,
    helpfulWhy:
      'Sensitive turning-point gauge in range-bound markets; pairs well with RSI.',
    bestTimeframes: ['15m', '1h', '4h'],
    falseSignalWarning:
      'Pins at extremes through whole trends, firing repeated false reversal reads. Best in sideways ranges, worst in strong trends.',
    defaultOn: false,
    dataNeeded: ['high', 'low', 'close'],
    minBars: 16,
    defaultSettings: '14-period %K, 3-period %D smoothing',
  },
  {
    id: 'atr',
    name: 'ATR (Average True Range)',
    category: 'volatility',
    shows:
      'The average size of a bar\'s full move (including gaps), in price units. High ATR = big swings; low ATR = quiet. It says nothing about direction.',
    helpful: 8,
    helpfulWhy:
      'The honest ruler for stop distance and position sizing: stops tighter than normal noise get hit by noise alone.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning:
      'ATR spikes AFTER the big move, so a stop widened on a spike may already be too late. It measures swing size, never direction.',
    defaultOn: false,
    dataNeeded: ['high', 'low', 'close'],
    minBars: 15,
    defaultSettings: '14 periods, Wilder smoothing',
  },
  {
    id: 'adx',
    name: 'ADX (Average Directional Index)',
    category: 'trend',
    shows:
      'Trend STRENGTH from 0-100 (not direction), with +DI/-DI lines showing which side is stronger. ADX above ~25 = real trend; below ~20 = sideways drift.',
    helpful: 7,
    helpfulWhy:
      'Answers "is there even a trend to follow?" — the filter that keeps trend tools off in chop.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning:
      'Lags: ADX confirms a trend well after it starts and stays high after it ends. Rising ADX with price falling is a strong DOWNtrend, not strength to buy.',
    defaultOn: false,
    dataNeeded: ['high', 'low', 'close'],
    minBars: 27,
    defaultSettings: '14 periods, Wilder smoothing',
  },
  {
    id: 'vwap',
    name: 'VWAP (Volume-Weighted Average Price)',
    category: 'volume',
    shows:
      'The average price weighted by how much volume traded at each price, usually reset each session/day. Price above VWAP = buyers paid up today; below = sellers pressed.',
    helpful: 8,
    helpfulWhy:
      'The intraday fair-price line institutions benchmark against; reclaims/losses of VWAP are watched closely.',
    bestTimeframes: ['1m', '5m', '15m', '1h (intraday)'],
    falseSignalWarning:
      'Meaningless without a session reset — a VWAP carried across days blends different markets. On thin/illiquid volume one big trade bends the line.',
    defaultOn: false,
    dataNeeded: ['high', 'low', 'close', 'volume'],
    minBars: 1,
    defaultSettings: 'Cumulative from session start; caller slices one session',
  },
  {
    id: 'ichimoku',
    name: 'Ichimoku Cloud',
    category: 'trend',
    shows:
      'A whole system: two trend lines, a shaded "cloud" of future support/resistance, and a lagging line. Price above the cloud = uptrend zone; inside = undecided; below = downtrend zone.',
    helpful: 6,
    helpfulWhy:
      'Trend, momentum, and support/resistance in one picture once learned; the cloud is a genuinely useful zone.',
    bestTimeframes: ['4h', '1d', '1w'],
    falseSignalWarning:
      'Busy and slow: needs 52+ bars before the cloud exists, and cloud edges flip meaning in chop. Many lines = many chances to cherry-pick a story.',
    defaultOn: false,
    dataNeeded: ['high', 'low', 'close'],
    minBars: 78,
    defaultSettings: '9/26/52 periods, cloud displaced 26 bars forward',
  },
  {
    id: 'fibonacci-retracement',
    name: 'Fibonacci Retracement',
    category: 'support-resistance',
    shows:
      'Horizontal levels at 23.6%, 38.2%, 50%, 61.8%, 78.6% of a prior swing, where a pullback might pause. Drawn between a swing low and swing high you pick.',
    helpful: 5,
    helpfulWhy:
      'Widely watched, so levels can act as self-fulfilling pause zones — but the levels themselves have no physical force.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning:
      'With 5+ levels on any swing, price is always near one — easy to fool yourself after the fact. Results depend entirely on which swing points you chose.',
    defaultOn: false,
    dataNeeded: ['swing high', 'swing low'],
    minBars: 2,
    defaultSettings: 'Levels 0 / 23.6 / 38.2 / 50 / 61.8 / 78.6 / 100 percent',
  },
  {
    id: 'pivot-support-resistance',
    name: 'Pivot Support/Resistance',
    category: 'support-resistance',
    shows:
      'Classic floor-trader levels from the prior period\'s high/low/close: a central pivot with R1-R3 above and S1-S3 below, where price often reacts intraday.',
    helpful: 6,
    helpfulWhy:
      'Objective, same numbers for everyone, no drawing choices; useful intraday map of likely reaction zones.',
    bestTimeframes: ['5m', '15m', '1h (from prior day)'],
    falseSignalWarning:
      'Levels are arithmetic, not walls — strong news/trends slice straight through R3/S3. Stale pivots (wrong prior period) mislead quietly.',
    defaultOn: false,
    dataNeeded: ['prior high', 'prior low', 'prior close'],
    minBars: 1,
    defaultSettings: 'Classic pivots from one prior completed period',
  },
  {
    id: 'obv',
    name: 'OBV (On-Balance Volume)',
    category: 'volume',
    shows:
      'A running total that adds volume on up closes and subtracts it on down closes. Rising OBV with rising price = volume confirming; OBV falling while price rises = warning.',
    helpful: 6,
    helpfulWhy:
      'Simplest volume-confirmation line; divergence against price is its main value.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning:
      'One huge-volume bar permanently shifts the line. The absolute OBV number means nothing — only its direction vs price matters. Useless where volume data is fake/missing.',
    defaultOn: true,
    dataNeeded: ['close', 'volume'],
    minBars: 2,
    defaultSettings: 'Cumulative signed volume; first bar is NO_DATA anchor',
  },
  {
    id: 'cci',
    name: 'CCI (Commodity Channel Index)',
    category: 'momentum',
    shows:
      'How far price is from its average, scaled by normal wiggle. Above +100 = stretched high vs its own norm; below -100 = stretched low; near 0 = ordinary.',
    helpful: 5,
    helpfulWhy:
      'Spots stretched moves and new-trend breakouts; unbounded scale shows extremes RSI caps at 100.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning:
      'No fixed bounds — +200 can keep going to +400 in a trend. The ±100 lines are conventions, not walls.',
    defaultOn: false,
    dataNeeded: ['high', 'low', 'close'],
    minBars: 20,
    defaultSettings: '20 periods, 0.015 constant, ±100 guide lines',
  },
  {
    id: 'williams-r',
    name: 'Williams %R',
    category: 'momentum',
    shows:
      'Stochastic flipped upside down: 0 at the top of the recent range, -100 at the bottom. Above -20 = closing near highs; below -80 = closing near lows.',
    helpful: 5,
    helpfulWhy:
      'Fast range-position read; some find the -20/-80 framing clearer than Stochastic.',
    bestTimeframes: ['15m', '1h', '4h'],
    falseSignalWarning:
      'Same trap as Stochastic: pins at extremes through trends and cries reversal repeatedly. Nearly duplicates Stochastic — showing both adds clutter, not information.',
    defaultOn: false,
    dataNeeded: ['high', 'low', 'close'],
    minBars: 14,
    defaultSettings: '14 periods, -20/-80 guide lines',
  },
  {
    id: 'parabolic-sar',
    name: 'Parabolic SAR',
    category: 'trend',
    shows:
      'Dots above or below price that trail closer as a trend runs. Dots below = uptrend mode; dots flip above when price breaks the trail — a built-in trailing-stop picture.',
    helpful: 5,
    helpfulWhy:
      'Visual trailing stop that tightens with time; forces an exit rule instead of hope.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning:
      'Whipsaws brutally in sideways markets, flipping every few bars. In chop the dots are a noise machine, not a trend tool.',
    defaultOn: false,
    dataNeeded: ['high', 'low'],
    minBars: 2,
    defaultSettings: 'Acceleration step 0.02, maximum 0.20',
  },
];

export function indicatorById(id: IndicatorId): IndicatorCatalogEntry | null {
  return INDICATOR_CATALOG.find((e) => e.id === id) ?? null;
}

export function indicatorsByCategory(
  category: IndicatorCategory,
): IndicatorCatalogEntry[] {
  return INDICATOR_CATALOG.filter((e) => e.category === category);
}

/** Default-ON set: Bollinger + Alligator + EMA + RSI + volume (OBV). */
export function defaultIndicatorIds(): IndicatorId[] {
  return INDICATOR_CATALOG.filter((e) => e.defaultOn).map((e) => e.id);
}

// ---------------------------------------------------------------------------
// Small shared helpers
// ---------------------------------------------------------------------------

function isNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

function validPeriod(period: number): boolean {
  return Number.isInteger(period) && period >= 1;
}

function nulls(n: number): IndicatorSeries {
  return new Array<number | null>(n).fill(null);
}

function candleOk(c: Candle | null | undefined): c is Candle {
  return !!c && isNum(c.high) && isNum(c.low) && isNum(c.close) && c.high >= c.low;
}

/** Last real value in a series, or null (NO_DATA) if there is none. */
export function latestValue(series: readonly (number | null)[]): number | null {
  for (let i = series.length - 1; i >= 0; i--) {
    if (isNum(series[i])) return series[i] as number;
  }
  return null;
}

/** Raw volume passthrough: missing/invalid volume stays null, never 0. */
export function volumeSeries(candles: readonly Candle[]): IndicatorSeries {
  return candles.map((c) => (c && isNum(c.volume) && c.volume >= 0 ? c.volume : null));
}

// ---------------------------------------------------------------------------
// Moving averages
// ---------------------------------------------------------------------------

/** Simple moving average. Null until `period` clean values exist. */
export function sma(
  values: readonly (number | null)[],
  period = 20,
): IndicatorSeries {
  const out = nulls(values.length);
  if (!validPeriod(period)) return out;
  let sum = 0;
  let clean = 0;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (isNum(v)) {
      sum += v;
      clean++;
    }
    if (i >= period) {
      const leaving = values[i - period];
      if (isNum(leaving)) {
        sum -= leaving;
        clean--;
      }
    }
    // Window is values[i-period+1..i]; full only when all are clean.
    if (i >= period - 1 && clean === period) out[i] = sum / period;
  }
  return out;
}

/**
 * Exponential moving average, seeded with the SMA of the first `period`
 * clean values. A gap restarts seeding — EMA never bridges missing data.
 */
export function ema(
  values: readonly (number | null)[],
  period = 20,
): IndicatorSeries {
  const out = nulls(values.length);
  if (!validPeriod(period)) return out;
  const k = 2 / (period + 1);
  let seedSum = 0;
  let seedCount = 0;
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (!isNum(v)) {
      seedSum = 0;
      seedCount = 0;
      prev = null;
      continue;
    }
    if (prev === null) {
      seedSum += v;
      seedCount++;
      if (seedCount === period) {
        prev = seedSum / period;
        out[i] = prev;
      }
    } else {
      prev = v * k + prev * (1 - k);
      out[i] = prev;
    }
  }
  return out;
}

/** Wilder smoothed moving average (SMMA/RMA), same seeding rules as EMA. */
export function smma(
  values: readonly (number | null)[],
  period: number,
): IndicatorSeries {
  const out = nulls(values.length);
  if (!validPeriod(period)) return out;
  let seedSum = 0;
  let seedCount = 0;
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (!isNum(v)) {
      seedSum = 0;
      seedCount = 0;
      prev = null;
      continue;
    }
    if (prev === null) {
      seedSum += v;
      seedCount++;
      if (seedCount === period) {
        prev = seedSum / period;
        out[i] = prev;
      }
    } else {
      prev = (prev * (period - 1) + v) / period;
      out[i] = prev;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Bollinger Bands
// ---------------------------------------------------------------------------

export interface BollingerBands {
  middle: IndicatorSeries;
  upper: IndicatorSeries;
  lower: IndicatorSeries;
  /** (upper-lower)/middle. A real 0 on a flat window; null if middle is 0. */
  bandwidth: IndicatorSeries;
  /** Where close sits in the band: 0 = lower, 1 = upper. Null if band width is 0. */
  percentB: IndicatorSeries;
}

export function bollingerBands(
  closes: readonly (number | null)[],
  period = 20,
  multiplier = 2,
): BollingerBands {
  const n = closes.length;
  const middle = sma(closes, period);
  const upper = nulls(n);
  const lower = nulls(n);
  const bandwidth = nulls(n);
  const percentB = nulls(n);
  if (!validPeriod(period) || !isNum(multiplier) || multiplier < 0) {
    return { middle: nulls(n), upper, lower, bandwidth, percentB };
  }
  for (let i = period - 1; i < n; i++) {
    const mid = middle[i];
    if (!isNum(mid)) continue;
    let sq = 0;
    let clean = true;
    for (let j = i - period + 1; j <= i; j++) {
      const v = closes[j];
      if (!isNum(v)) {
        clean = false;
        break;
      }
      sq += (v - mid) * (v - mid);
    }
    if (!clean) continue;
    // Population standard deviation (Bollinger's original definition).
    const sd = Math.sqrt(sq / period);
    upper[i] = mid + multiplier * sd;
    lower[i] = mid - multiplier * sd;
    bandwidth[i] = mid !== 0 ? (upper[i]! - lower[i]!) / mid : null;
    const width = upper[i]! - lower[i]!;
    const close = closes[i];
    percentB[i] = width > 0 && isNum(close) ? (close - lower[i]!) / width : null;
  }
  return { middle, upper, lower, bandwidth, percentB };
}

// ---------------------------------------------------------------------------
// Alligator
// ---------------------------------------------------------------------------

export interface Alligator {
  jaw: IndicatorSeries;
  teeth: IndicatorSeries;
  lips: IndicatorSeries;
}

/**
 * Bill Williams Alligator: SMMA 13/8/5 of median price (high+low)/2,
 * displaced forward 8/5/3 bars. Aligned output: jaw[i] is the 13-SMMA
 * as of bar i-8, so early bars are null until seed + shift exist.
 * Plain numbers are accepted and treated as the price series directly.
 */
export function alligator(
  input: readonly Candle[] | readonly (number | null)[],
): Alligator {
  const median: (number | null)[] = input.map((item) => {
    if (typeof item === 'number' || item === null) {
      return isNum(item) ? item : null;
    }
    const c = item as Candle;
    return isNum(c.high) && isNum(c.low) && c.high >= c.low
      ? (c.high + c.low) / 2
      : null;
  });
  const shift = (series: IndicatorSeries, by: number): IndicatorSeries =>
    series.map((_, i) => (i - by >= 0 ? series[i - by] : null));
  return {
    jaw: shift(smma(median, 13), 8),
    teeth: shift(smma(median, 8), 5),
    lips: shift(smma(median, 5), 3),
  };
}

// ---------------------------------------------------------------------------
// RSI (Wilder)
// ---------------------------------------------------------------------------

export function rsi(
  closes: readonly (number | null)[],
  period = 14,
): IndicatorSeries {
  const out = nulls(closes.length);
  if (!validPeriod(period)) return out;
  let avgGain: number | null = null;
  let avgLoss: number | null = null;
  let seedGain = 0;
  let seedLoss = 0;
  let seedCount = 0;
  let prevClose: number | null = null;
  for (let i = 0; i < closes.length; i++) {
    const v = closes[i];
    if (!isNum(v)) {
      avgGain = avgLoss = prevClose = null;
      seedGain = seedLoss = seedCount = 0;
      continue;
    }
    if (prevClose === null) {
      prevClose = v;
      continue;
    }
    const change = v - prevClose;
    prevClose = v;
    const gain = Math.max(change, 0);
    const loss = Math.max(-change, 0);
    if (avgGain === null || avgLoss === null) {
      seedGain += gain;
      seedLoss += loss;
      seedCount++;
      if (seedCount < period) continue;
      avgGain = seedGain / period;
      avgLoss = seedLoss / period;
    } else {
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
    }
    // No movement at all => RSI is undefined, not a fake 50.
    if (avgGain === 0 && avgLoss === 0) out[i] = null;
    else if (avgLoss === 0) out[i] = 100;
    else if (avgGain === 0) out[i] = 0;
    else out[i] = 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

// ---------------------------------------------------------------------------
// MACD
// ---------------------------------------------------------------------------

export interface Macd {
  macd: IndicatorSeries;
  signal: IndicatorSeries;
  histogram: IndicatorSeries;
}

export function macd(
  closes: readonly (number | null)[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9,
): Macd {
  const n = closes.length;
  const macdLine = nulls(n);
  const signal = nulls(n);
  const histogram = nulls(n);
  if (
    !validPeriod(fastPeriod) ||
    !validPeriod(slowPeriod) ||
    !validPeriod(signalPeriod) ||
    fastPeriod >= slowPeriod
  ) {
    return { macd: macdLine, signal, histogram };
  }
  const fast = ema(closes, fastPeriod);
  const slow = ema(closes, slowPeriod);
  for (let i = 0; i < n; i++) {
    if (isNum(fast[i]) && isNum(slow[i])) macdLine[i] = fast[i]! - slow[i]!;
  }
  const sig = ema(macdLine, signalPeriod);
  for (let i = 0; i < n; i++) {
    signal[i] = sig[i];
    if (isNum(macdLine[i]) && isNum(signal[i])) {
      histogram[i] = macdLine[i]! - signal[i]!;
    }
  }
  return { macd: macdLine, signal, histogram };
}

// ---------------------------------------------------------------------------
// Stochastic / Williams %R (range position)
// ---------------------------------------------------------------------------

export interface Stochastic {
  k: IndicatorSeries;
  d: IndicatorSeries;
}

function rangeWindow(
  candles: readonly Candle[],
  period: number,
  i: number,
): { hh: number; ll: number } | null {
  let hh = -Infinity;
  let ll = Infinity;
  for (let j = i - period + 1; j <= i; j++) {
    const c = candles[j];
    if (!candleOk(c)) return null;
    hh = Math.max(hh, c.high as number);
    ll = Math.min(ll, c.low as number);
  }
  return { hh, ll };
}

export function stochastic(
  candles: readonly Candle[],
  kPeriod = 14,
  dPeriod = 3,
): Stochastic {
  const k = nulls(candles.length);
  if (validPeriod(kPeriod)) {
    for (let i = kPeriod - 1; i < candles.length; i++) {
      const w = rangeWindow(candles, kPeriod, i);
      const close = candles[i]?.close;
      if (!w || !isNum(close) || w.hh === w.ll) continue; // flat range => NO_DATA
      k[i] = (100 * (close - w.ll)) / (w.hh - w.ll);
    }
  }
  return { k, d: validPeriod(dPeriod) ? sma(k, dPeriod) : nulls(candles.length) };
}

export function williamsR(candles: readonly Candle[], period = 14): IndicatorSeries {
  const out = nulls(candles.length);
  if (!validPeriod(period)) return out;
  for (let i = period - 1; i < candles.length; i++) {
    const w = rangeWindow(candles, period, i);
    const close = candles[i]?.close;
    if (!w || !isNum(close) || w.hh === w.ll) continue;
    out[i] = (-100 * (w.hh - close)) / (w.hh - w.ll);
  }
  return out;
}

// ---------------------------------------------------------------------------
// True range / ATR / ADX
// ---------------------------------------------------------------------------

/** True range per bar; first bar (and any bar after a gap) is null. */
export function trueRange(candles: readonly Candle[]): IndicatorSeries {
  const out = nulls(candles.length);
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    const prev = candles[i - 1];
    if (!candleOk(c) || !candleOk(prev)) continue;
    const h = c.high as number;
    const l = c.low as number;
    const pc = prev.close as number;
    out[i] = Math.max(h - l, Math.abs(h - pc), Math.abs(l - pc));
  }
  return out;
}

/** Wilder ATR. First value averages the first `period` true ranges. */
export function atr(candles: readonly Candle[], period = 14): IndicatorSeries {
  const out = nulls(candles.length);
  if (!validPeriod(period)) return out;
  const tr = trueRange(candles);
  let prev: number | null = null;
  let seedSum = 0;
  let seedCount = 0;
  for (let i = 0; i < candles.length; i++) {
    const v = tr[i];
    if (!isNum(v)) {
      // Gap (or bar 0): restart seeding, never bridge.
      if (i > 0) {
        prev = null;
        seedSum = 0;
        seedCount = 0;
      }
      continue;
    }
    if (prev === null) {
      seedSum += v;
      seedCount++;
      if (seedCount === period) {
        prev = seedSum / period;
        out[i] = prev;
      }
    } else {
      prev = (prev * (period - 1) + v) / period;
      out[i] = prev;
    }
  }
  return out;
}

export interface Adx {
  adx: IndicatorSeries;
  plusDI: IndicatorSeries;
  minusDI: IndicatorSeries;
  dx: IndicatorSeries;
}

/** Wilder ADX with +DI/-DI/DX. ADX needs ~2*period bars by construction. */
export function adx(candles: readonly Candle[], period = 14): Adx {
  const n = candles.length;
  const out: Adx = {
    adx: nulls(n),
    plusDI: nulls(n),
    minusDI: nulls(n),
    dx: nulls(n),
  };
  if (!validPeriod(period)) return out;

  let smoothTR: number | null = null;
  let smoothPlus: number | null = null;
  let smoothMinus: number | null = null;
  let seedTR = 0;
  let seedPlus = 0;
  let seedMinus = 0;
  let seedCount = 0;
  let dxSeedSum = 0;
  let dxSeedCount = 0;
  let prevAdx: number | null = null;

  const reset = () => {
    smoothTR = smoothPlus = smoothMinus = prevAdx = null;
    seedTR = seedPlus = seedMinus = seedCount = 0;
    dxSeedSum = dxSeedCount = 0;
  };

  for (let i = 1; i < n; i++) {
    const c = candles[i];
    const prev = candles[i - 1];
    if (!candleOk(c) || !candleOk(prev)) {
      reset();
      continue;
    }
    const up = (c.high as number) - (prev.high as number);
    const down = (prev.low as number) - (c.low as number);
    const plusDM = up > down && up > 0 ? up : 0;
    const minusDM = down > up && down > 0 ? down : 0;
    const tr = Math.max(
      (c.high as number) - (c.low as number),
      Math.abs((c.high as number) - (prev.close as number)),
      Math.abs((c.low as number) - (prev.close as number)),
    );

    if (smoothTR === null || smoothPlus === null || smoothMinus === null) {
      seedTR += tr;
      seedPlus += plusDM;
      seedMinus += minusDM;
      seedCount++;
      if (seedCount < period) continue;
      smoothTR = seedTR;
      smoothPlus = seedPlus;
      smoothMinus = seedMinus;
    } else {
      smoothTR = smoothTR - smoothTR / period + tr;
      smoothPlus = smoothPlus - smoothPlus / period + plusDM;
      smoothMinus = smoothMinus - smoothMinus / period + minusDM;
    }

    if (smoothTR === 0) continue; // no range at all => DI/DX undefined
    const plusDI = (100 * smoothPlus) / smoothTR;
    const minusDI = (100 * smoothMinus) / smoothTR;
    out.plusDI[i] = plusDI;
    out.minusDI[i] = minusDI;
    const diSum = plusDI + minusDI;
    if (diSum === 0) continue;
    const dx = (100 * Math.abs(plusDI - minusDI)) / diSum;
    out.dx[i] = dx;

    if (prevAdx === null) {
      dxSeedSum += dx;
      dxSeedCount++;
      if (dxSeedCount === period) {
        prevAdx = dxSeedSum / period;
        out.adx[i] = prevAdx;
      }
    } else {
      prevAdx = (prevAdx * (period - 1) + dx) / period;
      out.adx[i] = prevAdx;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// VWAP / OBV (volume)
// ---------------------------------------------------------------------------

/**
 * Cumulative VWAP over the supplied slice. Caller slices ONE session —
 * VWAP must reset per session, and this function cannot know session
 * boundaries. A bar with unknown volume contaminates the cumulative
 * sum, so VWAP is null from that bar onward (never guessed).
 */
export function vwap(candles: readonly Candle[]): IndicatorSeries {
  const out = nulls(candles.length);
  let cumPV = 0;
  let cumVol = 0;
  let poisoned = false;
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    if (
      poisoned ||
      !candleOk(c) ||
      !isNum(c.volume) ||
      (c.volume as number) < 0
    ) {
      poisoned = true;
      continue;
    }
    const typical =
      ((c.high as number) + (c.low as number) + (c.close as number)) / 3;
    cumPV += typical * (c.volume as number);
    cumVol += c.volume as number;
    out[i] = cumVol > 0 ? cumPV / cumVol : null; // zero volume so far => NO_DATA
  }
  return out;
}

/**
 * On-Balance Volume. First bar is a null anchor (no prior close to sign
 * against — a fabricated 0 would look measured). A gap restarts the
 * cumulative from a fresh null anchor rather than bridging unknown flow.
 * Only OBV's direction vs price means anything; the level is arbitrary.
 */
export function obv(candles: readonly Candle[]): IndicatorSeries {
  const out = nulls(candles.length);
  let cumulative: number | null = null;
  let prevClose: number | null = null;
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    if (!candleOk(c) || !isNum(c.volume) || (c.volume as number) < 0) {
      cumulative = null;
      prevClose = null;
      continue;
    }
    const close = c.close as number;
    if (prevClose === null || cumulative === null) {
      // Anchor bar: establish prevClose; flow starts next bar.
      prevClose = close;
      cumulative = 0; // internal anchor only; out[i] stays null
      continue;
    }
    if (close > prevClose) cumulative += c.volume as number;
    else if (close < prevClose) cumulative -= c.volume as number;
    // Unchanged close adds nothing (standard OBV rule).
    out[i] = cumulative;
    prevClose = close;
  }
  return out;
}

// ---------------------------------------------------------------------------
// CCI
// ---------------------------------------------------------------------------

export function cci(candles: readonly Candle[], period = 20): IndicatorSeries {
  const out = nulls(candles.length);
  if (!validPeriod(period)) return out;
  const typical: (number | null)[] = candles.map((c) =>
    candleOk(c)
      ? ((c.high as number) + (c.low as number) + (c.close as number)) / 3
      : null,
  );
  const mean = sma(typical, period);
  for (let i = period - 1; i < candles.length; i++) {
    const m = mean[i];
    const tp = typical[i];
    if (!isNum(m) || !isNum(tp)) continue;
    let dev = 0;
    let clean = true;
    for (let j = i - period + 1; j <= i; j++) {
      const v = typical[j];
      if (!isNum(v)) {
        clean = false;
        break;
      }
      dev += Math.abs(v - m);
    }
    if (!clean) continue;
    const meanDev = dev / period;
    if (meanDev === 0) continue; // flat window => undefined, not 0
    out[i] = (tp - m) / (0.015 * meanDev);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Ichimoku
// ---------------------------------------------------------------------------

export interface Ichimoku {
  tenkan: IndicatorSeries;
  kijun: IndicatorSeries;
  /** Cloud span A, displaced forward: senkouA[i] was computed at i-displacement. */
  senkouA: IndicatorSeries;
  /** Cloud span B, displaced forward the same way. */
  senkouB: IndicatorSeries;
  /** Lagging span aligned to plot position: chikou[i] = close[i+displacement]. */
  chikou: IndicatorSeries;
}

function midpointLine(candles: readonly Candle[], period: number): IndicatorSeries {
  const out = nulls(candles.length);
  for (let i = period - 1; i < candles.length; i++) {
    const w = rangeWindow(candles, period, i);
    if (w) out[i] = (w.hh + w.ll) / 2;
  }
  return out;
}

export function ichimoku(
  candles: readonly Candle[],
  tenkanPeriod = 9,
  kijunPeriod = 26,
  senkouBPeriod = 52,
  displacement = 26,
): Ichimoku {
  const n = candles.length;
  const empty: Ichimoku = {
    tenkan: nulls(n),
    kijun: nulls(n),
    senkouA: nulls(n),
    senkouB: nulls(n),
    chikou: nulls(n),
  };
  if (
    !validPeriod(tenkanPeriod) ||
    !validPeriod(kijunPeriod) ||
    !validPeriod(senkouBPeriod) ||
    !validPeriod(displacement)
  ) {
    return empty;
  }
  const tenkan = midpointLine(candles, tenkanPeriod);
  const kijun = midpointLine(candles, kijunPeriod);
  const senkouBRaw = midpointLine(candles, senkouBPeriod);
  const senkouA = nulls(n);
  const senkouB = nulls(n);
  const chikou = nulls(n);
  for (let i = 0; i < n; i++) {
    const src = i - displacement;
    if (src >= 0) {
      if (isNum(tenkan[src]) && isNum(kijun[src])) {
        senkouA[i] = (tenkan[src]! + kijun[src]!) / 2;
      }
      senkouB[i] = senkouBRaw[src];
    }
    const future = candles[i + displacement];
    if (future && isNum(future.close)) chikou[i] = future.close;
  }
  return { tenkan, kijun, senkouA, senkouB, chikou };
}

// ---------------------------------------------------------------------------
// Fibonacci retracement / Pivot support-resistance
// ---------------------------------------------------------------------------

export const FIBONACCI_RATIOS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1] as const;

export interface FibonacciLevel {
  ratio: number;
  price: number;
}

/**
 * Retracement levels between a swing low and swing high.
 * direction 'up' (default): price rose low->high, levels step DOWN from
 * the high. 'down': price fell high->low, levels step UP from the low.
 * Invalid swing (high <= low, non-finite) => null (NO_DATA), never levels
 * invented from bad input.
 */
export function fibonacciRetracement(
  swingHigh: number,
  swingLow: number,
  direction: 'up' | 'down' = 'up',
): FibonacciLevel[] | null {
  if (!isNum(swingHigh) || !isNum(swingLow) || swingHigh <= swingLow) return null;
  const range = swingHigh - swingLow;
  return FIBONACCI_RATIOS.map((ratio) => ({
    ratio,
    price:
      direction === 'down'
        ? swingLow + ratio * range
        : swingHigh - ratio * range,
  }));
}

export interface PivotLevels {
  pivot: number;
  r1: number;
  r2: number;
  r3: number;
  s1: number;
  s2: number;
  s3: number;
}

/**
 * Classic floor pivots from ONE prior completed period (e.g. yesterday's
 * high/low/close for today's intraday map). Invalid input => null.
 */
export function pivotPoints(prior: {
  high: number | null;
  low: number | null;
  close: number | null;
}): PivotLevels | null {
  if (!prior || !isNum(prior.high) || !isNum(prior.low) || !isNum(prior.close)) {
    return null;
  }
  const { high: h, low: l, close: c } = prior as {
    high: number;
    low: number;
    close: number;
  };
  if (h < l) return null;
  const pivot = (h + l + c) / 3;
  const range = h - l;
  return {
    pivot,
    r1: 2 * pivot - l,
    s1: 2 * pivot - h,
    r2: pivot + range,
    s2: pivot - range,
    r3: h + 2 * (pivot - l),
    s3: l - 2 * (h - pivot),
  };
}

/** Alias naming the support/resistance use of classic pivots. */
export const pivotSupportResistance = pivotPoints;

// ---------------------------------------------------------------------------
// Parabolic SAR
// ---------------------------------------------------------------------------

export interface ParabolicSar {
  sar: IndicatorSeries;
  /** Trend mode the dots are in; null where SAR itself is NO_DATA. */
  trend: ('up' | 'down' | null)[];
}

/**
 * Wilder Parabolic SAR. Starts on the second bar of a clean segment:
 * initial trend from close direction, SAR anchored at the prior extreme.
 * A gap restarts the segment. Observe-only trailing-stop picture — the
 * flip is a description of price breaking the trail, not an order.
 */
export function parabolicSar(
  candles: readonly Candle[],
  step = 0.02,
  maxStep = 0.2,
): ParabolicSar {
  const n = candles.length;
  const sar = nulls(n);
  const trend: ('up' | 'down' | null)[] = new Array(n).fill(null);
  if (!isNum(step) || !isNum(maxStep) || step <= 0 || maxStep < step) {
    return { sar, trend };
  }

  let mode: 'up' | 'down' | null = null;
  let ep = 0; // extreme point of current trend
  let af = step;
  let currentSar = 0;

  for (let i = 1; i < n; i++) {
    const c = candles[i];
    const prev = candles[i - 1];
    if (!candleOk(c) || !candleOk(prev)) {
      mode = null;
      continue;
    }
    const high = c.high as number;
    const low = c.low as number;

    if (mode === null) {
      // Seed a new segment from the first two clean bars.
      mode = (c.close as number) >= (prev.close as number) ? 'up' : 'down';
      ep = mode === 'up' ? high : low;
      currentSar = mode === 'up' ? (prev.low as number) : (prev.high as number);
      af = step;
      sar[i] = currentSar;
      trend[i] = mode;
      continue;
    }

    // Advance SAR toward the extreme point.
    let nextSar = currentSar + af * (ep - currentSar);
    // SAR may not enter the prior two bars' range.
    if (mode === 'up') {
      nextSar = Math.min(nextSar, prev.low as number);
      const prev2 = candles[i - 2];
      if (candleOk(prev2)) nextSar = Math.min(nextSar, prev2.low as number);
    } else {
      nextSar = Math.max(nextSar, prev.high as number);
      const prev2 = candles[i - 2];
      if (candleOk(prev2)) nextSar = Math.max(nextSar, prev2.high as number);
    }

    const flipped = mode === 'up' ? low < nextSar : high > nextSar;
    if (flipped) {
      mode = mode === 'up' ? 'down' : 'up';
      nextSar = ep; // SAR jumps to the prior trend's extreme
      ep = mode === 'up' ? high : low;
      af = step;
    } else if (mode === 'up' && high > ep) {
      ep = high;
      af = Math.min(af + step, maxStep);
    } else if (mode === 'down' && low < ep) {
      ep = low;
      af = Math.min(af + step, maxStep);
    }

    currentSar = nextSar;
    sar[i] = currentSar;
    trend[i] = mode;
  }
  return { sar, trend };
}
