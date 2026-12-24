/**
 * trading-indicators.ts — technical-indicator catalog + pure calculations.
 *
 * Daniel asked for Bollinger volatility bands and Alligator trend lines;
 * those are "technical indicators" — math drawn over price history. This
 * module is the full catalog — every category filled (trend, momentum,
 * volatility, volume, support/resistance, cycle, breadth, and relative
 * strength vs a benchmark) — plus honest pure calculations for every
 * entry (see INDICATOR_CALCULATIONS), so a chart/bot lane can draw them
 * without re-deriving formulas or inventing values. Breadth entries take
 * a basket of aligned close series and relative-strength entries take a
 * benchmark series; neither can be faked from one symbol's chart.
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
  | 'support-resistance'
  | 'cycle'
  | 'breadth'
  | 'relative-strength';

/** Every category in the box, in display order. */
export const INDICATOR_CATEGORIES: readonly IndicatorCategory[] = [
  'trend',
  'momentum',
  'volatility',
  'volume',
  'support-resistance',
  'cycle',
  'breadth',
  'relative-strength',
];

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
  | 'parabolic-sar'
  // Trend, filled out
  | 'wma'
  | 'hull-moving-average'
  | 'supertrend'
  | 'aroon'
  | 'vortex-indicator'
  // Momentum, filled out
  | 'rate-of-change'
  | 'trix'
  | 'ultimate-oscillator'
  | 'awesome-oscillator'
  | 'stochastic-rsi'
  | 'chande-momentum-oscillator'
  // Volatility, filled out
  | 'keltner-channels'
  | 'standard-deviation'
  | 'historical-volatility'
  | 'mass-index'
  | 'ulcer-index'
  | 'choppiness-index'
  // Volume, filled out
  | 'money-flow-index'
  | 'chaikin-money-flow'
  | 'accumulation-distribution-line'
  | 'chaikin-oscillator'
  | 'force-index'
  | 'ease-of-movement'
  | 'volume-oscillator'
  // Support/resistance, filled out
  | 'donchian-channels'
  | 'camarilla-pivots'
  | 'fibonacci-extension'
  | 'swing-levels'
  | 'volume-profile'
  | 'anchored-vwap'
  // Cycle (was missing)
  | 'detrended-price-oscillator'
  | 'fisher-transform'
  | 'center-of-gravity-oscillator'
  | 'inverse-fisher-transform'
  // Breadth (was missing; needs many symbols, not one chart)
  | 'advance-decline-line'
  | 'percent-above-moving-average'
  | 'new-highs-new-lows'
  | 'mcclellan-oscillator'
  // Relative strength vs a benchmark (was missing)
  | 'relative-strength-ratio'
  | 'rolling-correlation'
  | 'rolling-beta'
  | 'relative-momentum';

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
  // ---- Trend, filled out ----
  {
    id: 'wma', name: 'WMA (Weighted Moving Average)', category: 'trend',
    shows: 'A moving average where the newest bar counts most and older bars count less in a straight ramp. Smoother than EMA, faster than SMA.',
    helpful: 5, helpfulWhy: 'A middle-ground trend line; also the building block of the Hull average.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Still lags at turns and whipsaws in sideways chop, like every moving average.',
    defaultOn: false, dataNeeded: ['close'], minBars: 20,
    defaultSettings: '20 periods, linear weights',
  },
  {
    id: 'hull-moving-average', name: 'Hull Moving Average', category: 'trend',
    shows: 'A trend line engineered to hug price with very little lag while staying smooth, built from weighted averages.',
    helpful: 6, helpfulWhy: 'Turns earlier than SMA/EMA of the same length, so trend flips show sooner.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning: 'Low lag also means it can overshoot and wiggle at sharp turns; early is not the same as right.',
    defaultOn: false, dataNeeded: ['close'], minBars: 20,
    defaultSettings: '20 periods (WMA of 2*WMA(n/2) - WMA(n), smoothed by WMA(sqrt(n)))',
  },
  {
    id: 'supertrend', name: 'Supertrend', category: 'trend',
    shows: 'One trailing line that sits below price in an uptrend and above price in a downtrend, spaced by volatility (ATR). The line flipping sides marks a trend-mode change.',
    helpful: 7, helpfulWhy: 'The clearest single-line trend picture; the distance adapts to how jumpy price is.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning: 'In sideways chop it flips back and forth repeatedly. A flip describes what price already did; it does not promise the new trend continues.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close'], minBars: 11,
    defaultSettings: '10-period ATR, multiplier 3',
  },
  {
    id: 'aroon', name: 'Aroon', category: 'trend',
    shows: 'Two 0-100 lines: how recently price made its highest high (Aroon Up) and lowest low (Aroon Down) in the lookback window. Up near 100 = fresh highs, a live uptrend.',
    helpful: 6, helpfulWhy: 'Measures trend freshness directly instead of price distance; both lines low = sideways.',
    bestTimeframes: ['4h', '1d', '1w'],
    falseSignalWarning: 'Only cares WHEN the extreme happened, not how far price moved; a tiny new high resets it to 100.',
    defaultOn: false, dataNeeded: ['high', 'low'], minBars: 26,
    defaultSettings: '25 periods, plus oscillator (Up minus Down)',
  },
  {
    id: 'vortex-indicator', name: 'Vortex Indicator', category: 'trend',
    shows: 'Two lines comparing upward vs downward bar-to-bar movement. +VI above -VI = upward movement dominating; crossing over hints the balance shifted.',
    helpful: 5, helpfulWhy: 'A different trend lens based on range expansion direction, not averages.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Crosses are frequent and late in chop; it confirms trends better than it predicts starts.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close'], minBars: 15,
    defaultSettings: '14 periods',
  },
  // ---- Momentum, filled out ----
  {
    id: 'rate-of-change', name: 'ROC (Rate of Change)', category: 'momentum',
    shows: 'Percent change of price versus N bars ago. Positive = higher than then; the size says how fast.',
    helpful: 6, helpfulWhy: 'The plainest momentum number there is; comparable across prices because it is a percent.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Jumps when an old extreme bar drops out of the window even if price did nothing today.',
    defaultOn: false, dataNeeded: ['close'], minBars: 13,
    defaultSettings: '12 periods, percent',
  },
  {
    id: 'trix', name: 'TRIX', category: 'momentum',
    shows: 'Percent rate of change of a triple-smoothed EMA. Smoothing strips small noise so only bigger momentum swings remain; crossing zero = momentum flipped sign.',
    helpful: 5, helpfulWhy: 'A quieter momentum line for spotting major turns without every wiggle.',
    bestTimeframes: ['4h', '1d', '1w'],
    falseSignalWarning: 'Triple smoothing means real lag; by the zero cross, part of the move is history.',
    defaultOn: false, dataNeeded: ['close'], minBars: 46,
    defaultSettings: '15-period triple EMA, 9-period signal line',
  },
  {
    id: 'ultimate-oscillator', name: 'Ultimate Oscillator', category: 'momentum',
    shows: 'A 0-100 momentum gauge blending three timeframes (short, medium, long) so one timeframe cannot dominate the read.',
    helpful: 5, helpfulWhy: 'Fewer false extremes than single-period oscillators because three windows must agree.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Still pins near extremes in strong trends; divergence reads are judgement, not measurement.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close'], minBars: 29,
    defaultSettings: '7/14/28 periods, weighted 4/2/1, 70/30 guides',
  },
  {
    id: 'awesome-oscillator', name: 'Awesome Oscillator', category: 'momentum',
    shows: 'Histogram of a fast (5) minus slow (34) average of median price. Bars above zero = short-term momentum above the longer average.',
    helpful: 5, helpfulWhy: 'Very visual momentum picture; bar color flips show momentum speeding or slowing.',
    bestTimeframes: ['15m', '1h', '4h'],
    falseSignalWarning: 'It is just two moving averages subtracted — in chop the histogram flip-flops around zero meaninglessly.',
    defaultOn: false, dataNeeded: ['high', 'low'], minBars: 34,
    defaultSettings: '5 vs 34 SMA of median price',
  },
  {
    id: 'stochastic-rsi', name: 'Stochastic RSI', category: 'momentum',
    shows: 'Stochastic applied to RSI itself: where RSI sits inside its own recent range, 0-100. Much more sensitive than plain RSI.',
    helpful: 5, helpfulWhy: 'Shows RSI extremes forming earlier; useful timing refinement when RSI is already stretched.',
    bestTimeframes: ['15m', '1h', '4h'],
    falseSignalWarning: 'Sensitivity cuts both ways — it slams 0 to 100 on small moves and cries wolf constantly in trends.',
    defaultOn: false, dataNeeded: ['close'], minBars: 30,
    defaultSettings: '14-period RSI, 14-period stochastic, 3/3 smoothing',
  },
  {
    id: 'chande-momentum-oscillator', name: 'Chande Momentum Oscillator', category: 'momentum',
    shows: 'Gains minus losses over the window, scaled -100 to +100. Near +100 = almost every bar up; near -100 = almost every bar down.',
    helpful: 5, helpfulWhy: 'Unlike RSI it keeps the sign, so strength and direction read in one number.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Unsmoothed, so it is jumpy bar to bar; extremes persist through trends like RSI.',
    defaultOn: false, dataNeeded: ['close'], minBars: 15,
    defaultSettings: '14 periods, +/-50 guides',
  },
  // ---- Volatility, filled out ----
  {
    id: 'keltner-channels', name: 'Keltner Channels', category: 'volatility',
    shows: 'An EMA middle line with upper/lower bands spaced by ATR. Like Bollinger Bands but the width follows true range (including gaps) instead of standard deviation.',
    helpful: 7, helpfulWhy: 'Smoother bands than Bollinger; price closing outside the channel is a cleaner volatility-breakout picture.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning: 'Riding the upper band is strength, not an automatic sell; bands widen after the move, not before.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close'], minBars: 21,
    defaultSettings: '20-period EMA, 10-period ATR x2',
  },
  {
    id: 'standard-deviation', name: 'Standard Deviation', category: 'volatility',
    shows: 'How spread out recent closes are around their average, in price units. Rising = price swinging wider; falling = calming down.',
    helpful: 5, helpfulWhy: 'The raw ingredient inside Bollinger Bands, readable on its own as a volatility gauge.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'A steady trend also raises it (closes spread along the slope) even with no extra jumpiness.',
    defaultOn: false, dataNeeded: ['close'], minBars: 20,
    defaultSettings: '20 periods, population deviation',
  },
  {
    id: 'historical-volatility', name: 'Historical Volatility', category: 'volatility',
    shows: 'Annualized percent volatility from log returns: roughly how much price has been swinging per year at the recent pace.',
    helpful: 6, helpfulWhy: 'The standard risk number options and position sizing speak in; comparable across assets.',
    bestTimeframes: ['1d', '1w'],
    falseSignalWarning: 'It is backward-looking — quiet history does not cap tomorrow. Annualizing short windows exaggerates.',
    defaultOn: false, dataNeeded: ['close'], minBars: 21,
    defaultSettings: '20 log returns, x sqrt(252) x 100 (daily bars)',
  },
  {
    id: 'mass-index', name: 'Mass Index', category: 'volatility',
    shows: 'Watches the high-low range bulge and contract. A rise above 27 then a fall below 26.5 (a "reversal bulge") says volatility expanded then shrank, often near turns.',
    helpful: 4, helpfulWhy: 'A volatility-only turn warning that ignores direction, so it can flag turns other tools miss.',
    bestTimeframes: ['1d', '1w'],
    falseSignalWarning: 'Says a turn may be near, never which way; bulges also happen mid-trend with no reversal.',
    defaultOn: false, dataNeeded: ['high', 'low'], minBars: 34,
    defaultSettings: '9-period EMA of range, summed over 25',
  },
  {
    id: 'ulcer-index', name: 'Ulcer Index', category: 'volatility',
    shows: 'Downside-only volatility: how deep and long price has sat below its recent high. It measures drawdown pain, not upside swings.',
    helpful: 5, helpfulWhy: 'Matches how risk actually feels — only drops count, rallies do not add "risk".',
    bestTimeframes: ['1d', '1w'],
    falseSignalWarning: 'In a long uptrend it sits near zero and says nothing about how far a fall could go.',
    defaultOn: false, dataNeeded: ['close'], minBars: 14,
    defaultSettings: '14 periods, root-mean-square percent drawdown',
  },
  {
    id: 'choppiness-index', name: 'Choppiness Index', category: 'volatility',
    shows: 'A 0-100 gauge of sideways vs trending: near 100 = price chopping in place; near 0 = moving in a straight line. It does not say up or down.',
    helpful: 6, helpfulWhy: 'Tells you which tools to trust: trend tools in low chop, range tools in high chop.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'It is a regime label, not a signal; chop can stay high for a long time before any trend starts.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close'], minBars: 15,
    defaultSettings: '14 periods, 61.8/38.2 guides',
  },
  // ---- Volume, filled out ----
  {
    id: 'money-flow-index', name: 'MFI (Money Flow Index)', category: 'volume',
    shows: 'RSI with volume mixed in, 0-100: are up moves carrying more money than down moves? Above 80 stretched, below 20 washed out.',
    helpful: 7, helpfulWhy: 'Momentum plus volume confirmation in one gauge; divergence vs price is its main value.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning: 'Pins at extremes through trends like RSI, and is only as honest as the volume feed.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close', 'volume'], minBars: 15,
    defaultSettings: '14 periods, 80/20 guides',
  },
  {
    id: 'chaikin-money-flow', name: 'Chaikin Money Flow', category: 'volume',
    shows: 'Between -1 and +1: did closes land near bar highs on volume (buying pressure, positive) or near lows (selling pressure, negative)?',
    helpful: 6, helpfulWhy: 'Reads pressure inside the bar, not just up/down closes.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Gaps between bars are invisible to it; one huge-volume bar can dominate the window.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close', 'volume'], minBars: 20,
    defaultSettings: '20 periods',
  },
  {
    id: 'accumulation-distribution-line', name: 'Accumulation/Distribution Line', category: 'volume',
    shows: 'A running total of volume signed by where each close sat in its bar range. Rising with price = accumulation confirming; falling while price rises = warning.',
    helpful: 6, helpfulWhy: 'Like OBV but grades each bar instead of all-or-nothing signing.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Ignores gaps entirely, so gap-driven moves never register. Level means nothing, direction vs price is the read.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close', 'volume'], minBars: 2,
    defaultSettings: 'Cumulative money-flow volume; first bar is NO_DATA anchor',
  },
  {
    id: 'chaikin-oscillator', name: 'Chaikin Oscillator', category: 'volume',
    shows: 'Fast (3) minus slow (10) EMA of the Accumulation/Distribution line: momentum of money flow itself.',
    helpful: 5, helpfulWhy: 'Turns the A/D line into a zero-crossing momentum picture.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Inherits A/D blindness to gaps and adds EMA lag on top.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close', 'volume'], minBars: 11,
    defaultSettings: 'EMA 3 minus EMA 10 of A/D line',
  },
  {
    id: 'force-index', name: 'Force Index', category: 'volume',
    shows: 'Price change times volume: how much force (money) behind each move. Smoothed, it shows whether moves are powered or empty.',
    helpful: 5, helpfulWhy: 'Separates big-price-small-volume drifts from moves with real participation.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning: 'Raw values are huge and spiky; only the smoothed sign/shape means anything, and volume quality decides.',
    defaultOn: false, dataNeeded: ['close', 'volume'], minBars: 14,
    defaultSettings: '13-period EMA of (close change x volume)',
  },
  {
    id: 'ease-of-movement', name: 'Ease of Movement', category: 'volume',
    shows: 'How far price moved per unit of volume: big moves on light volume score high (easy), heavy volume with no progress scores near zero (effort without result).',
    helpful: 4, helpfulWhy: 'Spots moves that travel easily vs grinding into supply/demand.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Very spiky unsmoothed, and the scale depends on the asset and volume units.',
    defaultOn: false, dataNeeded: ['high', 'low', 'volume'], minBars: 15,
    defaultSettings: '14-period SMA, scaled x10000',
  },
  {
    id: 'volume-oscillator', name: 'Volume Oscillator', category: 'volume',
    shows: 'Fast volume average versus slow volume average as a percent: is participation surging or drying up versus its own norm?',
    helpful: 6, helpfulWhy: 'Normalizes volume so surges are comparable across time and assets.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning: 'Volume surges happen at tops, bottoms, and news alike — it says attention arrived, not direction.',
    defaultOn: false, dataNeeded: ['volume'], minBars: 28,
    defaultSettings: '5 vs 28 SMA of volume, percent',
  },
  // ---- Support/resistance, filled out ----
  {
    id: 'donchian-channels', name: 'Donchian Channels', category: 'support-resistance',
    shows: 'The highest high and lowest low of the last N bars as two lines, with the midpoint. Price at the upper line = at its N-bar high (breakout territory).',
    helpful: 7, helpfulWhy: 'The original breakout map; the lines are literal recent extremes, no smoothing choices.',
    bestTimeframes: ['4h', '1d', '1w'],
    falseSignalWarning: 'Breakouts beyond the channel fail often in ranges; the line steps suddenly when an old extreme leaves the window.',
    defaultOn: false, dataNeeded: ['high', 'low'], minBars: 20,
    defaultSettings: '20 periods, upper/lower/middle',
  },
  {
    id: 'camarilla-pivots', name: 'Camarilla Pivots', category: 'support-resistance',
    shows: 'Eight intraday levels (R1-R4, S1-S4) packed around the prior close using fractions of the prior range. Inner levels = likely bounce zones, outer = breakout zones.',
    helpful: 5, helpfulWhy: 'Tighter, close-anchored intraday map than classic pivots.',
    bestTimeframes: ['5m', '15m', '1h (from prior day)'],
    falseSignalWarning: 'Arithmetic levels, not walls; strong trends slice through R4/S4. Needs the correct prior completed period.',
    defaultOn: false, dataNeeded: ['prior high', 'prior low', 'prior close'], minBars: 1,
    defaultSettings: 'Range fractions 1.1/12, 1.1/6, 1.1/4, 1.1/2 around prior close',
  },
  {
    id: 'fibonacci-extension', name: 'Fibonacci Extension', category: 'support-resistance',
    shows: 'Projected levels beyond a swing (127.2%, 161.8%, 261.8% of the swing size) where an extended move might pause. Needs three points: swing start, swing end, pullback end.',
    helpful: 4, helpfulWhy: 'Gives watched target zones past prior highs/lows where no old price history exists.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Entirely dependent on which three points you pick; with many ratios, price is always near one after the fact.',
    defaultOn: false, dataNeeded: ['swing start', 'swing end', 'pullback end'], minBars: 3,
    defaultSettings: 'Ratios 0.618 / 1 / 1.272 / 1.618 / 2.618 of the first leg',
  },
  {
    id: 'swing-levels', name: 'Swing High/Low Levels', category: 'support-resistance',
    shows: 'Confirmed local peaks and troughs (a bar higher/lower than its neighbors on both sides). The most recent swing high/low are the nearest real support/resistance.',
    helpful: 8, helpfulWhy: 'Levels where price actually turned, not arithmetic; the backbone of market-structure reading.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning: 'A swing is only confirmed bars later, so the freshest level is always a little old. Small swings in chop are noise.',
    defaultOn: false, dataNeeded: ['high', 'low'], minBars: 5,
    defaultSettings: '2 bars each side (5-bar fractal), value shown at confirmation bar',
  },
  {
    id: 'volume-profile', name: 'Volume Profile (POC + Value Area)', category: 'support-resistance',
    shows: 'Volume grouped by price level over a slice: the Point of Control is the price where the most volume traded; the value area holds about 70% of volume. High-volume prices act as magnets/support.',
    helpful: 7, helpfulWhy: 'Shows where business was actually done, not where lines happen to sit.',
    bestTimeframes: ['15m', '1h (session slice)', '1d'],
    falseSignalWarning: 'Built from bar typical price, not tick data, so it is an approximation; the slice you choose changes the answer.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close', 'volume'], minBars: 1,
    defaultSettings: '24 price bins, 70% value area; caller slices the session/range',
  },
  {
    id: 'anchored-vwap', name: 'Anchored VWAP', category: 'support-resistance',
    shows: 'VWAP started from a chosen event bar (a low, a breakout, news) instead of session start: the average price paid since that moment, acting as support/resistance.',
    helpful: 7, helpfulWhy: 'Ties fair value to the event that matters instead of the calendar.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning: 'Anchor choice is judgement; a cherry-picked anchor can make any story look supported.',
    defaultOn: false, dataNeeded: ['high', 'low', 'close', 'volume', 'anchor bar'], minBars: 1,
    defaultSettings: 'Cumulative from the anchor bar; null before it',
  },
  // ---- Cycle (category was missing) ----
  {
    id: 'detrended-price-oscillator', name: 'Detrended Price Oscillator (DPO)', category: 'cycle',
    shows: 'Price with the trend removed: close minus a displaced moving average. What remains is the cycle wiggle around trend, for spotting cycle highs/lows.',
    helpful: 4, helpfulWhy: 'Isolates cycle timing that trend lines hide.',
    bestTimeframes: ['1d', '1w'],
    falseSignalWarning: 'It is displaced into the past by design — the newest bars have no value, so it cannot time the present bar.',
    defaultOn: false, dataNeeded: ['close'], minBars: 20,
    defaultSettings: '20-period SMA displaced (20/2 + 1) bars',
  },
  {
    id: 'fisher-transform', name: 'Fisher Transform', category: 'cycle',
    shows: 'Turns price position in its range into sharp spikes: turning points stand out as clear peaks/troughs instead of rounded waves.',
    helpful: 4, helpfulWhy: 'Makes cycle turns visually unmistakable when they happen.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Spikes also fire mid-trend; sharpness is a math artifact, not extra information.',
    defaultOn: false, dataNeeded: ['high', 'low'], minBars: 10,
    defaultSettings: '10-period range position, trigger = prior bar',
  },
  {
    id: 'center-of-gravity-oscillator', name: 'Center of Gravity Oscillator', category: 'cycle',
    shows: 'An Ehlers oscillator that weights recent prices like a balance point; it turns with almost no lag at cycle highs/lows.',
    helpful: 4, helpfulWhy: 'Among the lowest-lag cycle turn indicators.',
    bestTimeframes: ['1h', '4h', '1d'],
    falseSignalWarning: 'Low lag means noise passes through; in trends it can stay pinned one side.',
    defaultOn: false, dataNeeded: ['close'], minBars: 10,
    defaultSettings: '10 periods, trigger = 1-bar lag',
  },
  {
    id: 'inverse-fisher-transform', name: 'Inverse Fisher Transform (of RSI)', category: 'cycle',
    shows: 'RSI squeezed through the inverse Fisher function into a -1..+1 wave with flat tops/bottoms, so extremes and crosses read cleanly.',
    helpful: 4, helpfulWhy: 'Cleaner overbought/oversold plateaus than raw RSI.',
    bestTimeframes: ['15m', '1h', '4h', '1d'],
    falseSignalWarning: 'It is still RSI underneath — same trend-pinning trap, prettier shape.',
    defaultOn: false, dataNeeded: ['close'], minBars: 19,
    defaultSettings: '5-period smoothing of 14-period RSI, scaled x0.1',
  },
  // ---- Breadth (category was missing; needs a basket, not one symbol) ----
  {
    id: 'advance-decline-line', name: 'Advance/Decline Line', category: 'breadth',
    shows: 'Running total of (symbols up minus symbols down) across a basket. Rising while an index rises = broad participation; falling while the index rises = narrow, fragile rally.',
    helpful: 7, helpfulWhy: 'The classic health check: is the whole market moving, or just a few heavy names?',
    bestTimeframes: ['1d', '1w'],
    falseSignalWarning: 'Needs a real constituent basket with aligned bars; a handful of symbols is not breadth. Level is arbitrary, direction vs price matters.',
    defaultOn: false, dataNeeded: ['close series for every basket symbol'], minBars: 2,
    defaultSettings: 'Cumulative net advances; first bar is NO_DATA anchor',
  },
  {
    id: 'percent-above-moving-average', name: '% Above Moving Average', category: 'breadth',
    shows: 'Percent of basket symbols trading above their own N-period average. High = broad uptrend participation; collapsing percent = deterioration under the surface.',
    helpful: 7, helpfulWhy: 'One honest percent for market health; extremes mark washed-out or stretched breadth.',
    bestTimeframes: ['1d', '1w'],
    falseSignalWarning: 'Basket choice drives it; percent can stay extreme through long trends.',
    defaultOn: false, dataNeeded: ['close series for every basket symbol'], minBars: 50,
    defaultSettings: '50-period SMA per symbol, percent above',
  },
  {
    id: 'new-highs-new-lows', name: 'New Highs minus New Lows', category: 'breadth',
    shows: 'Count of symbols making a new N-bar high minus count making a new N-bar low. Strongly positive = broad breakout power; negative = broad breakdown.',
    helpful: 6, helpfulWhy: 'Shows whether extremes are being made by many symbols or a lonely few.',
    bestTimeframes: ['1d', '1w'],
    falseSignalWarning: 'Needs long aligned history per symbol; a short lookback makes "new high" meaningless.',
    defaultOn: false, dataNeeded: ['close series for every basket symbol'], minBars: 252,
    defaultSettings: '252-bar lookback (52-week on daily), net count',
  },
  {
    id: 'mcclellan-oscillator', name: 'McClellan Oscillator', category: 'breadth',
    shows: 'Fast (19) minus slow (39) EMA of daily net advances. Above zero = breadth momentum positive; thrusts from deep negative mark broad buying waves.',
    helpful: 6, helpfulWhy: 'Momentum version of breadth; breadth thrusts are among the more studied market-health signals.',
    bestTimeframes: ['1d'],
    falseSignalWarning: 'Needs true exchange advance/decline counts; feeding it a small basket produces noise dressed as breadth.',
    defaultOn: false, dataNeeded: ['daily net advances (advancers minus decliners)'], minBars: 39,
    defaultSettings: 'EMA 19 minus EMA 39 of net advances',
  },
  // ---- Relative strength vs benchmark (category was missing) ----
  {
    id: 'relative-strength-ratio', name: 'Relative Strength Ratio', category: 'relative-strength',
    shows: 'Asset price divided by benchmark price. Rising line = asset outperforming the benchmark, whatever the market is doing.',
    helpful: 7, helpfulWhy: 'Answers "is this actually strong, or just floating up with everything?"',
    bestTimeframes: ['4h', '1d', '1w'],
    falseSignalWarning: 'Outperforming in a crash still loses money; ratio strength is not absolute safety. Benchmark choice changes the story.',
    defaultOn: false, dataNeeded: ['asset close', 'benchmark close'], minBars: 1,
    defaultSettings: 'Plain ratio, aligned bars',
  },
  {
    id: 'rolling-correlation', name: 'Rolling Correlation', category: 'relative-strength',
    shows: 'How tightly asset and benchmark returns moved together over the window, -1 to +1. Near +1 = they move as one; near 0 = independent.',
    helpful: 6, helpfulWhy: 'Tells whether diversification is real or the same bet twice.',
    bestTimeframes: ['1d', '1w'],
    falseSignalWarning: 'Correlations spike toward 1 in panics exactly when independence was counted on.',
    defaultOn: false, dataNeeded: ['asset close', 'benchmark close'], minBars: 21,
    defaultSettings: '20 returns, Pearson',
  },
  {
    id: 'rolling-beta', name: 'Rolling Beta', category: 'relative-strength',
    shows: 'How much the asset moves per 1% benchmark move over the window. Beta 2 = roughly twice as jumpy as the benchmark; 0.5 = half.',
    helpful: 6, helpfulWhy: 'The standard sizing input: the same dollars in a beta-2 asset are double the market risk.',
    bestTimeframes: ['1d', '1w'],
    falseSignalWarning: 'Beta is unstable and backward-looking; it describes the window, not a promise. Meaningless if the benchmark barely moved.',
    defaultOn: false, dataNeeded: ['asset close', 'benchmark close'], minBars: 61,
    defaultSettings: '60 returns, covariance over benchmark variance',
  },
  {
    id: 'relative-momentum', name: 'Relative Momentum', category: 'relative-strength',
    shows: 'Asset percent change minus benchmark percent change over N bars, in percentage points. Positive = beating the benchmark over that stretch.',
    helpful: 6, helpfulWhy: 'A single comparable number for ranking strength across assets.',
    bestTimeframes: ['4h', '1d', '1w'],
    falseSignalWarning: 'Window choice flips rankings; past outperformance does not guarantee continuation.',
    defaultOn: false, dataNeeded: ['asset close', 'benchmark close'], minBars: 21,
    defaultSettings: '20-bar percent change difference',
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

/** How many catalog entries each category holds (every category filled). */
export function indicatorCategoryCounts(): Record<IndicatorCategory, number> {
  const out = {} as Record<IndicatorCategory, number>;
  for (const c of INDICATOR_CATEGORIES) out[c] = indicatorsByCategory(c).length;
  return out;
}

/**
 * Catalog id -> exported calculation function name in this module.
 * Every catalog entry has a real pure calculation here; breadth and
 * relative-strength entries take basket/benchmark inputs, the rest take
 * candles or closes. No entry is catalog-only decoration.
 */
export const INDICATOR_CALCULATIONS: Record<IndicatorId, string> = {
  'bollinger-bands': 'bollingerBands',
  alligator: 'alligator',
  sma: 'sma',
  ema: 'ema',
  rsi: 'rsi',
  macd: 'macd',
  stochastic: 'stochastic',
  atr: 'atr',
  adx: 'adx',
  vwap: 'vwap',
  ichimoku: 'ichimoku',
  'fibonacci-retracement': 'fibonacciRetracement',
  'pivot-support-resistance': 'pivotSupportResistance',
  obv: 'obv',
  cci: 'cci',
  'williams-r': 'williamsR',
  'parabolic-sar': 'parabolicSar',
  wma: 'wma',
  'hull-moving-average': 'hullMovingAverage',
  supertrend: 'supertrend',
  aroon: 'aroon',
  'vortex-indicator': 'vortexIndicator',
  'rate-of-change': 'rateOfChange',
  trix: 'trix',
  'ultimate-oscillator': 'ultimateOscillator',
  'awesome-oscillator': 'awesomeOscillator',
  'stochastic-rsi': 'stochasticRsi',
  'chande-momentum-oscillator': 'chandeMomentumOscillator',
  'keltner-channels': 'keltnerChannels',
  'standard-deviation': 'standardDeviation',
  'historical-volatility': 'historicalVolatility',
  'mass-index': 'massIndex',
  'ulcer-index': 'ulcerIndex',
  'choppiness-index': 'choppinessIndex',
  'money-flow-index': 'moneyFlowIndex',
  'chaikin-money-flow': 'chaikinMoneyFlow',
  'accumulation-distribution-line': 'accumulationDistributionLine',
  'chaikin-oscillator': 'chaikinOscillator',
  'force-index': 'forceIndex',
  'ease-of-movement': 'easeOfMovement',
  'volume-oscillator': 'volumeOscillator',
  'donchian-channels': 'donchianChannels',
  'camarilla-pivots': 'camarillaPivots',
  'fibonacci-extension': 'fibonacciExtension',
  'swing-levels': 'swingLevels',
  'volume-profile': 'volumeProfile',
  'anchored-vwap': 'anchoredVwap',
  'detrended-price-oscillator': 'detrendedPriceOscillator',
  'fisher-transform': 'fisherTransform',
  'center-of-gravity-oscillator': 'centerOfGravityOscillator',
  'inverse-fisher-transform': 'inverseFisherTransform',
  'advance-decline-line': 'advanceDeclineLine',
  'percent-above-moving-average': 'percentAboveMovingAverage',
  'new-highs-new-lows': 'newHighsNewLows',
  'mcclellan-oscillator': 'mcclellanOscillator',
  'relative-strength-ratio': 'relativeStrengthRatio',
  'rolling-correlation': 'rollingCorrelation',
  'rolling-beta': 'rollingBeta',
  'relative-momentum': 'relativeMomentum',
};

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

// ---------------------------------------------------------------------------
// Expansion helpers (same NO_DATA rules: gaps poison what they touch,
// recursive series restart after a gap, degenerate windows => null)
// ---------------------------------------------------------------------------

function closesOf(candles: readonly Candle[]): (number | null)[] {
  return candles.map((c) => (candleOk(c) ? (c.close as number) : null));
}

function typicalOf(c: Candle | null | undefined): number | null {
  return candleOk(c)
    ? ((c.high as number) + (c.low as number) + (c.close as number)) / 3
    : null;
}

function volumeOk(c: Candle | null | undefined): c is Candle {
  return candleOk(c) && isNum(c.volume) && (c.volume as number) >= 0;
}

/** Clean numeric window values[i-period+1..i], or null if any is missing. */
function cleanWindow(
  values: readonly (number | null)[],
  period: number,
  i: number,
): number[] | null {
  if (i - period + 1 < 0) return null;
  const out: number[] = [];
  for (let j = i - period + 1; j <= i; j++) {
    const v = values[j];
    if (!isNum(v)) return null;
    out.push(v);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Trend, filled out: WMA / Hull / Supertrend / Aroon / Vortex
// ---------------------------------------------------------------------------

/** Weighted moving average, linear weights (newest weighs `period`). */
export function wma(
  values: readonly (number | null)[],
  period = 20,
): IndicatorSeries {
  const out = nulls(values.length);
  if (!validPeriod(period)) return out;
  const denom = (period * (period + 1)) / 2;
  for (let i = period - 1; i < values.length; i++) {
    const w = cleanWindow(values, period, i);
    if (!w) continue;
    let sum = 0;
    for (let j = 0; j < period; j++) sum += w[j] * (j + 1);
    out[i] = sum / denom;
  }
  return out;
}

/** Hull moving average: WMA(sqrt(n)) of (2*WMA(n/2) - WMA(n)). */
export function hullMovingAverage(
  values: readonly (number | null)[],
  period = 20,
): IndicatorSeries {
  const n = values.length;
  if (!validPeriod(period) || period < 2) return nulls(n);
  const half = wma(values, Math.max(1, Math.floor(period / 2)));
  const full = wma(values, period);
  const raw: (number | null)[] = values.map((_, i) =>
    isNum(half[i]) && isNum(full[i]) ? 2 * (half[i] as number) - (full[i] as number) : null,
  );
  return wma(raw, Math.max(1, Math.round(Math.sqrt(period))));
}

export interface Supertrend {
  line: IndicatorSeries;
  /** Trend mode; null where the line itself is NO_DATA. */
  direction: ('up' | 'down' | null)[];
}

/**
 * Supertrend: ATR bands around the median price, ratcheted so the active
 * band only moves toward price until price closes through it and the mode
 * flips. Observe-only trend picture, not an order.
 */
export function supertrend(
  candles: readonly Candle[],
  period = 10,
  multiplier = 3,
): Supertrend {
  const n = candles.length;
  const line = nulls(n);
  const direction: ('up' | 'down' | null)[] = new Array(n).fill(null);
  if (!validPeriod(period) || !isNum(multiplier) || multiplier <= 0) {
    return { line, direction };
  }
  const atrSeries = atr(candles, period);
  let mode: 'up' | 'down' | null = null;
  let finalUpper = 0;
  let finalLower = 0;
  let prevClose: number | null = null;
  for (let i = 0; i < n; i++) {
    const c = candles[i];
    const a = atrSeries[i];
    if (!candleOk(c) || !isNum(a)) {
      mode = null;
      prevClose = null;
      continue;
    }
    const median = ((c.high as number) + (c.low as number)) / 2;
    const basicUpper = median + multiplier * a;
    const basicLower = median - multiplier * a;
    const close = c.close as number;
    if (mode === null || prevClose === null) {
      finalUpper = basicUpper;
      finalLower = basicLower;
      mode = close >= median ? 'up' : 'down';
    } else {
      finalUpper =
        basicUpper < finalUpper || prevClose > finalUpper ? basicUpper : finalUpper;
      finalLower =
        basicLower > finalLower || prevClose < finalLower ? basicLower : finalLower;
      if (mode === 'up' && close < finalLower) mode = 'down';
      else if (mode === 'down' && close > finalUpper) mode = 'up';
    }
    line[i] = mode === 'up' ? finalLower : finalUpper;
    direction[i] = mode;
    prevClose = close;
  }
  return { line, direction };
}

export interface Aroon {
  up: IndicatorSeries;
  down: IndicatorSeries;
  oscillator: IndicatorSeries;
}

/** Aroon: recency of the window high/low, 0-100. Needs period+1 bars. */
export function aroon(candles: readonly Candle[], period = 25): Aroon {
  const n = candles.length;
  const out: Aroon = { up: nulls(n), down: nulls(n), oscillator: nulls(n) };
  if (!validPeriod(period)) return out;
  for (let i = period; i < n; i++) {
    let hh = -Infinity;
    let ll = Infinity;
    let hhAt = -1;
    let llAt = -1;
    let clean = true;
    for (let j = i - period; j <= i; j++) {
      const c = candles[j];
      if (!candleOk(c)) {
        clean = false;
        break;
      }
      if ((c.high as number) >= hh) {
        hh = c.high as number;
        hhAt = j;
      }
      if ((c.low as number) <= ll) {
        ll = c.low as number;
        llAt = j;
      }
    }
    if (!clean) continue;
    out.up[i] = (100 * (period - (i - hhAt))) / period;
    out.down[i] = (100 * (period - (i - llAt))) / period;
    out.oscillator[i] = (out.up[i] as number) - (out.down[i] as number);
  }
  return out;
}

export interface Vortex {
  plus: IndicatorSeries;
  minus: IndicatorSeries;
}

/** Vortex Indicator: summed directional movement over summed true range. */
export function vortexIndicator(candles: readonly Candle[], period = 14): Vortex {
  const n = candles.length;
  const out: Vortex = { plus: nulls(n), minus: nulls(n) };
  if (!validPeriod(period)) return out;
  const tr = trueRange(candles);
  const vmPlus: (number | null)[] = nulls(n);
  const vmMinus: (number | null)[] = nulls(n);
  for (let i = 1; i < n; i++) {
    const c = candles[i];
    const prev = candles[i - 1];
    if (!candleOk(c) || !candleOk(prev)) continue;
    vmPlus[i] = Math.abs((c.high as number) - (prev.low as number));
    vmMinus[i] = Math.abs((c.low as number) - (prev.high as number));
  }
  const sumWindow = (s: IndicatorSeries, i: number): number | null => {
    const w = cleanWindow(s, period, i);
    return w ? w.reduce((a, b) => a + b, 0) : null;
  };
  for (let i = period; i < n; i++) {
    const trSum = sumWindow(tr, i);
    const plusSum = sumWindow(vmPlus, i);
    const minusSum = sumWindow(vmMinus, i);
    if (trSum === null || plusSum === null || minusSum === null || trSum === 0) {
      continue;
    }
    out.plus[i] = plusSum / trSum;
    out.minus[i] = minusSum / trSum;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Momentum, filled out: ROC / TRIX / Ultimate / Awesome / StochRSI / CMO
// ---------------------------------------------------------------------------

/** Rate of change, percent versus `period` bars ago. */
export function rateOfChange(
  values: readonly (number | null)[],
  period = 12,
): IndicatorSeries {
  const out = nulls(values.length);
  if (!validPeriod(period)) return out;
  for (let i = period; i < values.length; i++) {
    const now = values[i];
    const then = values[i - period];
    if (!isNum(now) || !isNum(then) || then === 0) continue;
    out[i] = (100 * (now - then)) / then;
  }
  return out;
}

export interface Trix {
  trix: IndicatorSeries;
  signal: IndicatorSeries;
}

/** TRIX: 1-bar percent change of a triple EMA, with EMA signal line. */
export function trix(
  closes: readonly (number | null)[],
  period = 15,
  signalPeriod = 9,
): Trix {
  const n = closes.length;
  const line = nulls(n);
  if (validPeriod(period)) {
    const triple = ema(ema(ema(closes, period), period), period);
    for (let i = 1; i < n; i++) {
      const now = triple[i];
      const prev = triple[i - 1];
      if (isNum(now) && isNum(prev) && prev !== 0) {
        line[i] = (100 * (now - prev)) / prev;
      }
    }
  }
  return {
    trix: line,
    signal: validPeriod(signalPeriod) ? ema(line, signalPeriod) : nulls(n),
  };
}

/** Ultimate Oscillator: buying pressure blended over 7/14/28 windows. */
export function ultimateOscillator(
  candles: readonly Candle[],
  shortPeriod = 7,
  mediumPeriod = 14,
  longPeriod = 28,
): IndicatorSeries {
  const n = candles.length;
  const out = nulls(n);
  if (
    !validPeriod(shortPeriod) ||
    !validPeriod(mediumPeriod) ||
    !validPeriod(longPeriod) ||
    !(shortPeriod < mediumPeriod && mediumPeriod < longPeriod)
  ) {
    return out;
  }
  const bp: (number | null)[] = nulls(n);
  const tr: (number | null)[] = nulls(n);
  for (let i = 1; i < n; i++) {
    const c = candles[i];
    const prev = candles[i - 1];
    if (!candleOk(c) || !candleOk(prev)) continue;
    const lowOrPrevClose = Math.min(c.low as number, prev.close as number);
    const highOrPrevClose = Math.max(c.high as number, prev.close as number);
    bp[i] = (c.close as number) - lowOrPrevClose;
    tr[i] = highOrPrevClose - lowOrPrevClose;
  }
  const ratio = (period: number, i: number): number | null => {
    const bpW = cleanWindow(bp, period, i);
    const trW = cleanWindow(tr, period, i);
    if (!bpW || !trW) return null;
    const trSum = trW.reduce((a, b) => a + b, 0);
    if (trSum === 0) return null;
    return bpW.reduce((a, b) => a + b, 0) / trSum;
  };
  for (let i = longPeriod; i < n; i++) {
    const s = ratio(shortPeriod, i);
    const m = ratio(mediumPeriod, i);
    const l = ratio(longPeriod, i);
    if (s === null || m === null || l === null) continue;
    out[i] = (100 * (4 * s + 2 * m + l)) / 7;
  }
  return out;
}

/** Awesome Oscillator: SMA(5) - SMA(34) of median price. */
export function awesomeOscillator(
  candles: readonly Candle[],
  fastPeriod = 5,
  slowPeriod = 34,
): IndicatorSeries {
  const n = candles.length;
  const out = nulls(n);
  if (!validPeriod(fastPeriod) || !validPeriod(slowPeriod) || fastPeriod >= slowPeriod) {
    return out;
  }
  const median: (number | null)[] = candles.map((c) =>
    candleOk(c) ? ((c.high as number) + (c.low as number)) / 2 : null,
  );
  const fast = sma(median, fastPeriod);
  const slow = sma(median, slowPeriod);
  for (let i = 0; i < n; i++) {
    if (isNum(fast[i]) && isNum(slow[i])) {
      out[i] = (fast[i] as number) - (slow[i] as number);
    }
  }
  return out;
}

export interface StochasticRsi {
  k: IndicatorSeries;
  d: IndicatorSeries;
}

/** Stochastic RSI: stochastic of RSI, smoothed. Flat RSI window => null. */
export function stochasticRsi(
  closes: readonly (number | null)[],
  rsiPeriod = 14,
  stochPeriod = 14,
  kSmooth = 3,
  dSmooth = 3,
): StochasticRsi {
  const n = closes.length;
  const raw = nulls(n);
  if (validPeriod(rsiPeriod) && validPeriod(stochPeriod)) {
    const r = rsi(closes, rsiPeriod);
    for (let i = stochPeriod - 1; i < n; i++) {
      const w = cleanWindow(r, stochPeriod, i);
      if (!w) continue;
      const hh = Math.max(...w);
      const ll = Math.min(...w);
      if (hh === ll) continue;
      // Mathematically 0..100; clamp float dust at the bounds.
      raw[i] = Math.max(0, Math.min(100, (100 * ((r[i] as number) - ll)) / (hh - ll)));
    }
  }
  const clamp100 = (s: IndicatorSeries): IndicatorSeries =>
    s.map((v) => (isNum(v) ? Math.max(0, Math.min(100, v)) : null));
  const k = clamp100(validPeriod(kSmooth) ? sma(raw, kSmooth) : nulls(n));
  const d = clamp100(validPeriod(dSmooth) ? sma(k, dSmooth) : nulls(n));
  return { k, d };
}

/** Chande Momentum Oscillator: (gains - losses)/(gains + losses) x100. */
export function chandeMomentumOscillator(
  closes: readonly (number | null)[],
  period = 14,
): IndicatorSeries {
  const out = nulls(closes.length);
  if (!validPeriod(period)) return out;
  for (let i = period; i < closes.length; i++) {
    let gains = 0;
    let losses = 0;
    let clean = true;
    for (let j = i - period + 1; j <= i; j++) {
      const now = closes[j];
      const prev = closes[j - 1];
      if (!isNum(now) || !isNum(prev)) {
        clean = false;
        break;
      }
      const change = now - prev;
      if (change > 0) gains += change;
      else losses -= change;
    }
    if (!clean || gains + losses === 0) continue; // flat => undefined, not 0
    out[i] = (100 * (gains - losses)) / (gains + losses);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Volatility, filled out: Keltner / StDev / HistVol / Mass / Ulcer / Chop
// ---------------------------------------------------------------------------

export interface KeltnerChannels {
  middle: IndicatorSeries;
  upper: IndicatorSeries;
  lower: IndicatorSeries;
}

/** Keltner Channels: EMA middle, ATR-spaced bands. */
export function keltnerChannels(
  candles: readonly Candle[],
  emaPeriod = 20,
  atrPeriod = 10,
  multiplier = 2,
): KeltnerChannels {
  const n = candles.length;
  const middle = ema(closesOf(candles), emaPeriod);
  const upper = nulls(n);
  const lower = nulls(n);
  if (!validPeriod(atrPeriod) || !isNum(multiplier) || multiplier < 0) {
    return { middle: nulls(n), upper, lower };
  }
  const a = atr(candles, atrPeriod);
  for (let i = 0; i < n; i++) {
    if (isNum(middle[i]) && isNum(a[i])) {
      upper[i] = (middle[i] as number) + multiplier * (a[i] as number);
      lower[i] = (middle[i] as number) - multiplier * (a[i] as number);
    } else {
      middle[i] = null; // channel exists only whole, never a lone middle
    }
  }
  return { middle, upper, lower };
}

/** Rolling population standard deviation. A flat window is a real 0. */
export function standardDeviation(
  values: readonly (number | null)[],
  period = 20,
): IndicatorSeries {
  const out = nulls(values.length);
  if (!validPeriod(period)) return out;
  const mean = sma(values, period);
  for (let i = period - 1; i < values.length; i++) {
    const m = mean[i];
    const w = cleanWindow(values, period, i);
    if (!isNum(m) || !w) continue;
    const variance = w.reduce((acc, v) => acc + (v - m) * (v - m), 0) / period;
    out[i] = Math.sqrt(variance);
  }
  return out;
}

/**
 * Historical volatility: sample stdev of log returns, annualized.
 * `periodsPerYear` must match the bar size (252 daily, 52 weekly...);
 * non-positive closes make log returns undefined => null window.
 */
export function historicalVolatility(
  closes: readonly (number | null)[],
  period = 20,
  periodsPerYear = 252,
): IndicatorSeries {
  const out = nulls(closes.length);
  if (!validPeriod(period) || period < 2 || !isNum(periodsPerYear) || periodsPerYear <= 0) {
    return out;
  }
  const returns: (number | null)[] = closes.map((v, i) => {
    const prev = closes[i - 1];
    return i > 0 && isNum(v) && isNum(prev) && v > 0 && prev > 0
      ? Math.log(v / prev)
      : null;
  });
  for (let i = period; i < closes.length; i++) {
    const w = cleanWindow(returns, period, i);
    if (!w) continue;
    const mean = w.reduce((a, b) => a + b, 0) / period;
    const variance =
      w.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / (period - 1);
    out[i] = Math.sqrt(variance) * Math.sqrt(periodsPerYear) * 100;
  }
  return out;
}

/** Mass Index: 25-bar sum of EMA(range)/EMA(EMA(range)). */
export function massIndex(
  candles: readonly Candle[],
  emaPeriod = 9,
  sumPeriod = 25,
): IndicatorSeries {
  const n = candles.length;
  const out = nulls(n);
  if (!validPeriod(emaPeriod) || !validPeriod(sumPeriod)) return out;
  const range: (number | null)[] = candles.map((c) =>
    candleOk(c) ? (c.high as number) - (c.low as number) : null,
  );
  const single = ema(range, emaPeriod);
  const double = ema(single, emaPeriod);
  const ratio: (number | null)[] = candles.map((_, i) =>
    isNum(single[i]) && isNum(double[i]) && (double[i] as number) !== 0
      ? (single[i] as number) / (double[i] as number)
      : null,
  );
  for (let i = sumPeriod - 1; i < n; i++) {
    const w = cleanWindow(ratio, sumPeriod, i);
    if (w) out[i] = w.reduce((a, b) => a + b, 0);
  }
  return out;
}

/** Ulcer Index: RMS percent drawdown from the window high close. */
export function ulcerIndex(
  closes: readonly (number | null)[],
  period = 14,
): IndicatorSeries {
  const out = nulls(closes.length);
  if (!validPeriod(period)) return out;
  for (let i = period - 1; i < closes.length; i++) {
    const w = cleanWindow(closes, period, i);
    if (!w) continue;
    const hh = Math.max(...w);
    if (hh <= 0) continue;
    const meanSq =
      w.reduce((acc, v) => {
        const dd = (100 * (v - hh)) / hh;
        return acc + dd * dd;
      }, 0) / period;
    out[i] = Math.sqrt(meanSq);
  }
  return out;
}

/** Choppiness Index: 100 = sideways chop, 0 = straight-line trend. */
export function choppinessIndex(
  candles: readonly Candle[],
  period = 14,
): IndicatorSeries {
  const n = candles.length;
  const out = nulls(n);
  if (!validPeriod(period) || period < 2) return out;
  const tr = trueRange(candles);
  for (let i = period; i < n; i++) {
    const trW = cleanWindow(tr, period, i);
    const w = rangeWindow(candles, period, i);
    if (!trW || !w) continue;
    const range = w.hh - w.ll;
    const trSum = trW.reduce((a, b) => a + b, 0);
    if (range <= 0 || trSum <= 0) continue;
    out[i] = (100 * Math.log10(trSum / range)) / Math.log10(period);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Volume, filled out: MFI / CMF / A-D / Chaikin Osc / Force / EoM / VolOsc
// ---------------------------------------------------------------------------

/** Money Flow Index: volume-weighted RSI form, 0-100. */
export function moneyFlowIndex(candles: readonly Candle[], period = 14): IndicatorSeries {
  const n = candles.length;
  const out = nulls(n);
  if (!validPeriod(period)) return out;
  const posFlow: (number | null)[] = nulls(n);
  const negFlow: (number | null)[] = nulls(n);
  for (let i = 1; i < n; i++) {
    const tp = typicalOf(candles[i]);
    const prevTp = typicalOf(candles[i - 1]);
    const c = candles[i];
    if (tp === null || prevTp === null || !volumeOk(c)) continue;
    const flow = tp * (c.volume as number);
    posFlow[i] = tp > prevTp ? flow : 0;
    negFlow[i] = tp < prevTp ? flow : 0;
  }
  for (let i = period; i < n; i++) {
    const posW = cleanWindow(posFlow, period, i);
    const negW = cleanWindow(negFlow, period, i);
    if (!posW || !negW) continue;
    const pos = posW.reduce((a, b) => a + b, 0);
    const neg = negW.reduce((a, b) => a + b, 0);
    if (pos === 0 && neg === 0) continue; // no flow at all => NO_DATA
    out[i] = neg === 0 ? 100 : 100 - 100 / (1 + pos / neg);
  }
  return out;
}

function moneyFlowMultiplier(c: Candle): number | null {
  if (!candleOk(c)) return null;
  const range = (c.high as number) - (c.low as number);
  if (range === 0) return null; // close position in a zero range is undefined
  return (
    ((c.close as number) - (c.low as number) - ((c.high as number) - (c.close as number))) /
    range
  );
}

/** Chaikin Money Flow: summed money-flow volume over summed volume. */
export function chaikinMoneyFlow(
  candles: readonly Candle[],
  period = 20,
): IndicatorSeries {
  const n = candles.length;
  const out = nulls(n);
  if (!validPeriod(period)) return out;
  const mfv: (number | null)[] = candles.map((c) => {
    const mult = moneyFlowMultiplier(c);
    return mult !== null && volumeOk(c) ? mult * (c.volume as number) : null;
  });
  const vols = volumeSeries(candles);
  for (let i = period - 1; i < n; i++) {
    const mfvW = cleanWindow(mfv, period, i);
    const volW = cleanWindow(vols, period, i);
    if (!mfvW || !volW) continue;
    const volSum = volW.reduce((a, b) => a + b, 0);
    if (volSum === 0) continue;
    out[i] = mfvW.reduce((a, b) => a + b, 0) / volSum;
  }
  return out;
}

/**
 * Accumulation/Distribution line. First bar is a null anchor and a gap
 * restarts the cumulative, same honesty rules as OBV. A zero-range bar
 * has no defined multiplier, so it breaks the segment too.
 */
export function accumulationDistributionLine(
  candles: readonly Candle[],
): IndicatorSeries {
  const out = nulls(candles.length);
  let cumulative: number | null = null;
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const mult = moneyFlowMultiplier(c);
    if (mult === null || !volumeOk(c)) {
      cumulative = null;
      continue;
    }
    if (cumulative === null) {
      cumulative = 0; // internal anchor only; out[i] stays null
      continue;
    }
    cumulative += mult * (c.volume as number);
    out[i] = cumulative;
  }
  return out;
}

/** Chaikin Oscillator: EMA(fast) - EMA(slow) of the A/D line. */
export function chaikinOscillator(
  candles: readonly Candle[],
  fastPeriod = 3,
  slowPeriod = 10,
): IndicatorSeries {
  const n = candles.length;
  const out = nulls(n);
  if (!validPeriod(fastPeriod) || !validPeriod(slowPeriod) || fastPeriod >= slowPeriod) {
    return out;
  }
  const adl = accumulationDistributionLine(candles);
  const fast = ema(adl, fastPeriod);
  const slow = ema(adl, slowPeriod);
  for (let i = 0; i < n; i++) {
    if (isNum(fast[i]) && isNum(slow[i])) {
      out[i] = (fast[i] as number) - (slow[i] as number);
    }
  }
  return out;
}

/** Force Index: EMA of (close change x volume). */
export function forceIndex(candles: readonly Candle[], period = 13): IndicatorSeries {
  const raw: (number | null)[] = candles.map((c, i) => {
    const prev = candles[i - 1];
    return i > 0 && volumeOk(c) && candleOk(prev)
      ? ((c.close as number) - (prev.close as number)) * (c.volume as number)
      : null;
  });
  return validPeriod(period) ? ema(raw, period) : nulls(candles.length);
}

/** Ease of Movement: midpoint move per volume, SMA-smoothed, x10000. */
export function easeOfMovement(
  candles: readonly Candle[],
  period = 14,
): IndicatorSeries {
  const raw: (number | null)[] = candles.map((c, i) => {
    const prev = candles[i - 1];
    if (i === 0 || !volumeOk(c) || !candleOk(prev)) return null;
    const range = (c.high as number) - (c.low as number);
    const volume = c.volume as number;
    if (range === 0 || volume === 0) return null;
    const midpointMove =
      ((c.high as number) + (c.low as number)) / 2 -
      ((prev.high as number) + (prev.low as number)) / 2;
    const boxRatio = volume / 10000 / range;
    return midpointMove / boxRatio;
  });
  return validPeriod(period) ? sma(raw, period) : nulls(candles.length);
}

/** Volume Oscillator: (fast SMA - slow SMA) / slow SMA x100, percent. */
export function volumeOscillator(
  candles: readonly Candle[],
  fastPeriod = 5,
  slowPeriod = 28,
): IndicatorSeries {
  const n = candles.length;
  const out = nulls(n);
  if (!validPeriod(fastPeriod) || !validPeriod(slowPeriod) || fastPeriod >= slowPeriod) {
    return out;
  }
  const vols = volumeSeries(candles);
  const fast = sma(vols, fastPeriod);
  const slow = sma(vols, slowPeriod);
  for (let i = 0; i < n; i++) {
    if (isNum(fast[i]) && isNum(slow[i]) && (slow[i] as number) !== 0) {
      out[i] = (100 * ((fast[i] as number) - (slow[i] as number))) / (slow[i] as number);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Support/resistance, filled out: Donchian / Camarilla / FibExt / Swings /
// Volume Profile / Anchored VWAP
// ---------------------------------------------------------------------------

export interface DonchianChannels {
  upper: IndicatorSeries;
  lower: IndicatorSeries;
  middle: IndicatorSeries;
}

/** Donchian Channels: window highest high / lowest low / midpoint. */
export function donchianChannels(
  candles: readonly Candle[],
  period = 20,
): DonchianChannels {
  const n = candles.length;
  const out: DonchianChannels = { upper: nulls(n), lower: nulls(n), middle: nulls(n) };
  if (!validPeriod(period)) return out;
  for (let i = period - 1; i < n; i++) {
    const w = rangeWindow(candles, period, i);
    if (!w) continue;
    out.upper[i] = w.hh;
    out.lower[i] = w.ll;
    out.middle[i] = (w.hh + w.ll) / 2;
  }
  return out;
}

export interface CamarillaLevels {
  r1: number;
  r2: number;
  r3: number;
  r4: number;
  s1: number;
  s2: number;
  s3: number;
  s4: number;
}

/** Camarilla pivots from ONE prior completed period. Invalid => null. */
export function camarillaPivots(prior: {
  high: number | null;
  low: number | null;
  close: number | null;
}): CamarillaLevels | null {
  if (!prior || !isNum(prior.high) || !isNum(prior.low) || !isNum(prior.close)) {
    return null;
  }
  const { high: h, low: l, close: c } = prior as {
    high: number;
    low: number;
    close: number;
  };
  if (h < l) return null;
  const range = h - l;
  const level = (fraction: number) => (range * 1.1) / fraction;
  return {
    r1: c + level(12),
    r2: c + level(6),
    r3: c + level(4),
    r4: c + level(2),
    s1: c - level(12),
    s2: c - level(6),
    s3: c - level(4),
    s4: c - level(2),
  };
}

export const FIBONACCI_EXTENSION_RATIOS = [0.618, 1, 1.272, 1.618, 2.618] as const;

/**
 * Fibonacci extension from three swing points: leg A->B, pullback ends at
 * C, levels project from C in the A->B direction. Degenerate leg => null.
 */
export function fibonacciExtension(
  swingStart: number,
  swingEnd: number,
  pullbackEnd: number,
): FibonacciLevel[] | null {
  if (!isNum(swingStart) || !isNum(swingEnd) || !isNum(pullbackEnd)) return null;
  const leg = swingEnd - swingStart;
  if (leg === 0) return null;
  return FIBONACCI_EXTENSION_RATIOS.map((ratio) => ({
    ratio,
    price: pullbackEnd + ratio * leg,
  }));
}

export interface SwingLevels {
  /** Confirmed swing-high price, shown at its confirmation bar; else null. */
  swingHigh: IndicatorSeries;
  swingLow: IndicatorSeries;
  /** Most recent confirmed swing high/low carried as levels; null until one exists. */
  lastSwingHigh: IndicatorSeries;
  lastSwingLow: IndicatorSeries;
}

/**
 * Swing (fractal) levels: a bar strictly higher/lower than `strength`
 * bars on each side. The value is stamped at the confirmation bar
 * (center + strength), never backdated — no lookahead. The last-level
 * series carry the most recent confirmed level forward as a level (that
 * is what a level is); they stay null until the first confirmation.
 */
export function swingLevels(candles: readonly Candle[], strength = 2): SwingLevels {
  const n = candles.length;
  const out: SwingLevels = {
    swingHigh: nulls(n),
    swingLow: nulls(n),
    lastSwingHigh: nulls(n),
    lastSwingLow: nulls(n),
  };
  if (!validPeriod(strength)) return out;
  let lastHigh: number | null = null;
  let lastLow: number | null = null;
  for (let center = strength; center + strength < n; center++) {
    const c = candles[center];
    if (!candleOk(c)) continue;
    let isHigh = true;
    let isLow = true;
    let clean = true;
    for (let j = center - strength; j <= center + strength; j++) {
      if (j === center) continue;
      const other = candles[j];
      if (!candleOk(other)) {
        clean = false;
        break;
      }
      if ((other.high as number) >= (c.high as number)) isHigh = false;
      if ((other.low as number) <= (c.low as number)) isLow = false;
    }
    if (!clean) continue;
    const confirmAt = center + strength;
    if (isHigh) out.swingHigh[confirmAt] = c.high as number;
    if (isLow) out.swingLow[confirmAt] = c.low as number;
  }
  for (let i = 0; i < n; i++) {
    if (isNum(out.swingHigh[i])) lastHigh = out.swingHigh[i] as number;
    if (isNum(out.swingLow[i])) lastLow = out.swingLow[i] as number;
    out.lastSwingHigh[i] = lastHigh;
    out.lastSwingLow[i] = lastLow;
  }
  return out;
}

export interface VolumeProfileBin {
  priceLow: number;
  priceHigh: number;
  volume: number;
}

export interface VolumeProfile {
  bins: VolumeProfileBin[];
  /** Point of Control: center price of the highest-volume bin. */
  poc: number;
  valueAreaHigh: number;
  valueAreaLow: number;
  totalVolume: number;
}

/**
 * Volume profile over the supplied slice, binning each bar's volume at
 * its typical price (bar-data approximation, not tick data). Any bar
 * with unknown volume, zero total volume, or a flat price range makes
 * the whole profile NO_DATA (null) rather than a partial guess.
 */
export function volumeProfile(
  candles: readonly Candle[],
  binCount = 24,
  valueAreaFraction = 0.7,
): VolumeProfile | null {
  if (
    !validPeriod(binCount) ||
    !isNum(valueAreaFraction) ||
    valueAreaFraction <= 0 ||
    valueAreaFraction > 1 ||
    candles.length === 0
  ) {
    return null;
  }
  let lo = Infinity;
  let hi = -Infinity;
  let totalVolume = 0;
  const points: { price: number; volume: number }[] = [];
  for (const c of candles) {
    const tp = typicalOf(c);
    if (tp === null || !volumeOk(c)) return null;
    points.push({ price: tp, volume: c.volume as number });
    lo = Math.min(lo, tp);
    hi = Math.max(hi, tp);
    totalVolume += c.volume as number;
  }
  if (totalVolume <= 0 || hi <= lo) return null;
  const width = (hi - lo) / binCount;
  const bins: VolumeProfileBin[] = Array.from({ length: binCount }, (_, i) => ({
    priceLow: lo + i * width,
    priceHigh: lo + (i + 1) * width,
    volume: 0,
  }));
  for (const p of points) {
    const idx = Math.min(binCount - 1, Math.floor((p.price - lo) / width));
    bins[idx].volume += p.volume;
  }
  let pocIdx = 0;
  for (let i = 1; i < binCount; i++) {
    if (bins[i].volume > bins[pocIdx].volume) pocIdx = i;
  }
  // Grow the value area from the POC, taking the heavier neighbor first.
  let vaLow = pocIdx;
  let vaHigh = pocIdx;
  let vaVolume = bins[pocIdx].volume;
  const target = valueAreaFraction * totalVolume;
  while (vaVolume < target && (vaLow > 0 || vaHigh < binCount - 1)) {
    const below = vaLow > 0 ? bins[vaLow - 1].volume : -1;
    const above = vaHigh < binCount - 1 ? bins[vaHigh + 1].volume : -1;
    if (above >= below) {
      vaHigh++;
      vaVolume += bins[vaHigh].volume;
    } else {
      vaLow--;
      vaVolume += bins[vaLow].volume;
    }
  }
  return {
    bins,
    poc: (bins[pocIdx].priceLow + bins[pocIdx].priceHigh) / 2,
    valueAreaHigh: bins[vaHigh].priceHigh,
    valueAreaLow: bins[vaLow].priceLow,
    totalVolume,
  };
}

/**
 * Anchored VWAP from `anchorIndex`: null before the anchor, then the
 * same cumulative rules as VWAP (unknown volume poisons the rest).
 */
export function anchoredVwap(
  candles: readonly Candle[],
  anchorIndex: number,
): IndicatorSeries {
  const out = nulls(candles.length);
  if (!Number.isInteger(anchorIndex) || anchorIndex < 0 || anchorIndex >= candles.length) {
    return out;
  }
  const tail = vwap(candles.slice(anchorIndex));
  for (let i = 0; i < tail.length; i++) out[anchorIndex + i] = tail[i];
  return out;
}

// ---------------------------------------------------------------------------
// Cycle: DPO / Fisher Transform / Center of Gravity / Inverse Fisher
// ---------------------------------------------------------------------------

/**
 * Detrended Price Oscillator: close minus the SMA displaced back by
 * (period/2 + 1) bars. The newest bars are null by construction.
 */
export function detrendedPriceOscillator(
  closes: readonly (number | null)[],
  period = 20,
): IndicatorSeries {
  const out = nulls(closes.length);
  if (!validPeriod(period)) return out;
  const displacement = Math.floor(period / 2) + 1;
  const mean = sma(closes, period);
  for (let i = 0; i < closes.length; i++) {
    const src = i + displacement;
    if (src < closes.length && isNum(closes[i]) && isNum(mean[src])) {
      out[i] = (closes[i] as number) - (mean[src] as number);
    }
  }
  return out;
}

export interface FisherTransform {
  fisher: IndicatorSeries;
  trigger: IndicatorSeries;
}

/** Fisher Transform of median-price range position; trigger lags 1 bar. */
export function fisherTransform(
  candles: readonly Candle[],
  period = 10,
): FisherTransform {
  const n = candles.length;
  const fisher = nulls(n);
  const trigger = nulls(n);
  if (!validPeriod(period)) return { fisher, trigger };
  let prevValue: number | null = null;
  let prevFisher: number | null = null;
  for (let i = period - 1; i < n; i++) {
    const w = rangeWindow(candles, period, i);
    const c = candles[i];
    if (!w || !candleOk(c) || w.hh === w.ll) {
      prevValue = null;
      prevFisher = null;
      continue;
    }
    const median = ((c.high as number) + (c.low as number)) / 2;
    let value = (2 * (median - w.ll)) / (w.hh - w.ll) - 1;
    value = 0.66 * value + 0.67 * (prevValue ?? 0);
    value = Math.max(-0.999, Math.min(0.999, value));
    const f: number =
      0.5 * Math.log((1 + value) / (1 - value)) + 0.5 * (prevFisher ?? 0);
    fisher[i] = f;
    trigger[i] = prevFisher;
    prevValue = value;
    prevFisher = f;
  }
  return { fisher, trigger };
}

export interface CenterOfGravity {
  cog: IndicatorSeries;
  trigger: IndicatorSeries;
}

/** Ehlers Center of Gravity oscillator; trigger lags 1 bar. */
export function centerOfGravityOscillator(
  closes: readonly (number | null)[],
  period = 10,
): CenterOfGravity {
  const n = closes.length;
  const cog = nulls(n);
  const trigger = nulls(n);
  if (!validPeriod(period)) return { cog, trigger };
  for (let i = period - 1; i < n; i++) {
    const w = cleanWindow(closes, period, i);
    if (!w) continue;
    let num = 0;
    let den = 0;
    for (let j = 0; j < period; j++) {
      const price = w[period - 1 - j]; // j=0 is the newest bar
      num += (j + 1) * price;
      den += price;
    }
    if (den === 0) continue;
    cog[i] = -num / den;
    trigger[i] = i > 0 ? cog[i - 1] : null;
  }
  return { cog, trigger };
}

/** Inverse Fisher Transform of smoothed RSI, output -1..+1. */
export function inverseFisherTransform(
  closes: readonly (number | null)[],
  rsiPeriod = 14,
  smoothPeriod = 5,
): IndicatorSeries {
  const n = closes.length;
  const out = nulls(n);
  if (!validPeriod(rsiPeriod) || !validPeriod(smoothPeriod)) return out;
  const smoothed = ema(rsi(closes, rsiPeriod), smoothPeriod);
  for (let i = 0; i < n; i++) {
    const v = smoothed[i];
    if (!isNum(v)) continue;
    const x = 0.1 * (v - 50);
    const e2x = Math.exp(2 * x);
    out[i] = (e2x - 1) / (e2x + 1);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Breadth: basket inputs. Every symbol must be present and aligned —
// a partial basket is NO_DATA, never a percent/count of whoever showed up.
// ---------------------------------------------------------------------------

export type BasketCloses = readonly (readonly (number | null)[])[];

function basketLength(basket: BasketCloses): number | null {
  if (!Array.isArray(basket) || basket.length === 0) return null;
  const n = basket[0].length;
  return basket.every((s) => Array.isArray(s) && s.length === n) ? n : null;
}

/**
 * Advance/Decline line over a basket of aligned close series.
 * First bar is a null anchor; a bar where any symbol is missing breaks
 * the cumulative (fresh null anchor after), same rules as OBV.
 */
export function advanceDeclineLine(basket: BasketCloses): IndicatorSeries {
  const n = basketLength(basket);
  if (n === null) return [];
  const out = nulls(n);
  let cumulative: number | null = null;
  for (let i = 1; i < n; i++) {
    let net = 0;
    let clean = true;
    for (const series of basket) {
      const now = series[i];
      const prev = series[i - 1];
      if (!isNum(now) || !isNum(prev)) {
        clean = false;
        break;
      }
      if (now > prev) net++;
      else if (now < prev) net--;
    }
    if (!clean) {
      cumulative = null;
      continue;
    }
    if (cumulative === null) {
      cumulative = 0; // internal anchor only; out[i] stays null
      continue;
    }
    cumulative += net;
    out[i] = cumulative;
  }
  return out;
}

/** Percent of basket symbols closing above their own SMA(period). */
export function percentAboveMovingAverage(
  basket: BasketCloses,
  period = 50,
): IndicatorSeries {
  const n = basketLength(basket);
  if (n === null) return [];
  const out = nulls(n);
  if (!validPeriod(period)) return out;
  const averages = basket.map((s) => sma(s, period));
  for (let i = 0; i < n; i++) {
    let above = 0;
    let clean = true;
    for (let s = 0; s < basket.length; s++) {
      const close = basket[s][i];
      const avg = averages[s][i];
      if (!isNum(close) || !isNum(avg)) {
        clean = false;
        break;
      }
      if (close > avg) above++;
    }
    if (clean) out[i] = (100 * above) / basket.length;
  }
  return out;
}

/**
 * Net new highs minus new lows: symbols closing above their prior
 * `lookback`-bar high close, minus symbols closing below their prior
 * low close. Null until every symbol has a full clean lookback.
 */
export function newHighsNewLows(basket: BasketCloses, lookback = 252): IndicatorSeries {
  const n = basketLength(basket);
  if (n === null) return [];
  const out = nulls(n);
  if (!validPeriod(lookback)) return out;
  for (let i = lookback; i < n; i++) {
    let net = 0;
    let clean = true;
    for (const series of basket) {
      const now = series[i];
      const prior = cleanWindow(series, lookback, i - 1);
      if (!isNum(now) || !prior) {
        clean = false;
        break;
      }
      if (now > Math.max(...prior)) net++;
      else if (now < Math.min(...prior)) net--;
    }
    if (clean) out[i] = net;
  }
  return out;
}

/** McClellan Oscillator: EMA(19) - EMA(39) of daily net advances. */
export function mcclellanOscillator(
  netAdvances: readonly (number | null)[],
  fastPeriod = 19,
  slowPeriod = 39,
): IndicatorSeries {
  const n = netAdvances.length;
  const out = nulls(n);
  if (!validPeriod(fastPeriod) || !validPeriod(slowPeriod) || fastPeriod >= slowPeriod) {
    return out;
  }
  const fast = ema(netAdvances, fastPeriod);
  const slow = ema(netAdvances, slowPeriod);
  for (let i = 0; i < n; i++) {
    if (isNum(fast[i]) && isNum(slow[i])) {
      out[i] = (fast[i] as number) - (slow[i] as number);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Relative strength vs a benchmark: aligned asset + benchmark closes.
// Mismatched lengths => all null (never silently truncated alignment).
// ---------------------------------------------------------------------------

function alignedPair(
  asset: readonly (number | null)[],
  benchmark: readonly (number | null)[],
): number | null {
  return Array.isArray(asset) && Array.isArray(benchmark) && asset.length === benchmark.length
    ? asset.length
    : null;
}

function simpleReturns(values: readonly (number | null)[]): (number | null)[] {
  return values.map((v, i) => {
    const prev = values[i - 1];
    return i > 0 && isNum(v) && isNum(prev) && prev !== 0 ? v / prev - 1 : null;
  });
}

/** Asset / benchmark price ratio. Zero benchmark => null, never Infinity. */
export function relativeStrengthRatio(
  asset: readonly (number | null)[],
  benchmark: readonly (number | null)[],
): IndicatorSeries {
  const n = alignedPair(asset, benchmark);
  if (n === null) return nulls(Math.max(asset?.length ?? 0, benchmark?.length ?? 0));
  return asset.map((v, i) => {
    const b = benchmark[i];
    return isNum(v) && isNum(b) && b !== 0 ? v / b : null;
  });
}

/** Rolling Pearson correlation of returns, -1..+1. Flat window => null. */
export function rollingCorrelation(
  asset: readonly (number | null)[],
  benchmark: readonly (number | null)[],
  period = 20,
): IndicatorSeries {
  const n = alignedPair(asset, benchmark);
  const out = nulls(n ?? Math.max(asset?.length ?? 0, benchmark?.length ?? 0));
  if (n === null || !validPeriod(period) || period < 2) return out;
  const aRet = simpleReturns(asset);
  const bRet = simpleReturns(benchmark);
  for (let i = period; i < n; i++) {
    const a = cleanWindow(aRet, period, i);
    const b = cleanWindow(bRet, period, i);
    if (!a || !b) continue;
    const aMean = a.reduce((x, y) => x + y, 0) / period;
    const bMean = b.reduce((x, y) => x + y, 0) / period;
    let cov = 0;
    let aVar = 0;
    let bVar = 0;
    for (let j = 0; j < period; j++) {
      cov += (a[j] - aMean) * (b[j] - bMean);
      aVar += (a[j] - aMean) * (a[j] - aMean);
      bVar += (b[j] - bMean) * (b[j] - bMean);
    }
    if (aVar === 0 || bVar === 0) continue;
    out[i] = cov / Math.sqrt(aVar * bVar);
  }
  return out;
}

/**
 * Rolling beta: covariance(asset, benchmark returns) / variance(benchmark
 * returns). A benchmark that did not move => null, never a fake beta.
 */
export function rollingBeta(
  asset: readonly (number | null)[],
  benchmark: readonly (number | null)[],
  period = 60,
): IndicatorSeries {
  const n = alignedPair(asset, benchmark);
  const out = nulls(n ?? Math.max(asset?.length ?? 0, benchmark?.length ?? 0));
  if (n === null || !validPeriod(period) || period < 2) return out;
  const aRet = simpleReturns(asset);
  const bRet = simpleReturns(benchmark);
  for (let i = period; i < n; i++) {
    const a = cleanWindow(aRet, period, i);
    const b = cleanWindow(bRet, period, i);
    if (!a || !b) continue;
    const aMean = a.reduce((x, y) => x + y, 0) / period;
    const bMean = b.reduce((x, y) => x + y, 0) / period;
    let cov = 0;
    let bVar = 0;
    for (let j = 0; j < period; j++) {
      cov += (a[j] - aMean) * (b[j] - bMean);
      bVar += (b[j] - bMean) * (b[j] - bMean);
    }
    if (bVar === 0) continue;
    out[i] = cov / bVar;
  }
  return out;
}

/** Relative momentum: asset % change minus benchmark % change, points. */
export function relativeMomentum(
  asset: readonly (number | null)[],
  benchmark: readonly (number | null)[],
  period = 20,
): IndicatorSeries {
  const n = alignedPair(asset, benchmark);
  const out = nulls(n ?? Math.max(asset?.length ?? 0, benchmark?.length ?? 0));
  if (n === null || !validPeriod(period)) return out;
  const aRoc = rateOfChange(asset, period);
  const bRoc = rateOfChange(benchmark, period);
  for (let i = 0; i < n; i++) {
    if (isNum(aRoc[i]) && isNum(bRoc[i])) {
      out[i] = (aRoc[i] as number) - (bRoc[i] as number);
    }
  }
  return out;
}
