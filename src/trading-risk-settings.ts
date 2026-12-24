/* Trading risk + indicator choices in Settings (owner
 * Dec 24 2026: toggle buttons to choose different risks
 * and indicators — Bollinger, Alligator, etc. — from the
 * inventory box).
 *
 * This is a LOCAL preference only: which risk profile,
 * which safety guards, and which technical indicators
 * Daniel wants shown/prepared. Choosing a risk profile
 * or turning an indicator on does NOT enable trading.
 * Execution stays LOCKED/GATED (DISABLED) and needs
 * Daniel's separate specific ruling; no profile and no
 * indicator promises profit — there is no 100% profit.
 * Nothing here changes canonical data, IDs, taxonomy,
 * provenance, verification, financial state, permissions,
 * authority, routing or credentials.
 *
 * Indicator ids are defined locally here (integration
 * reconciles with the Lane A/B catalogs later); keep the
 * ids exactly as listed so the catalogs line up. */

export type RiskProfileId =
  | 'OFF' | 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE' | 'CUSTOM';

export const TRADING_RISK_SETTINGS_KEY = 'mti6.trading-risk-settings.v1';

export const TRADING_RISK_TRUTH = {
  affectsCanonical: false,
  /** Choosing a profile/indicator never enables trading. */
  tradingEnabled: false,
  execution: 'DISABLED',
  executionGate: 'LOCKED_GATED',
  guaranteedProfit: false,
  observeOnly: true,
} as const;

export interface RiskProfile {
  id: RiskProfileId;
  label: string;
  /** Plain words for Daniel. */
  plain: string;
}

export const RISK_PROFILES: readonly RiskProfile[] = [
  { id: 'OFF', label: 'OFF',
    plain: 'Observe only. Watch and learn, prepare nothing.' },
  { id: 'CONSERVATIVE', label: 'CONSERVATIVE',
    plain: 'Careful. Every safety guard on, small and slow.' },
  { id: 'BALANCED', label: 'BALANCED',
    plain: 'Middle. Core guards on, a little more room.' },
  { id: 'AGGRESSIVE', label: 'AGGRESSIVE',
    plain: 'Bolder picks prepared, core guards still on. ' +
      'Bolder never means guaranteed — losses can be bigger too.' },
  { id: 'CUSTOM', label: 'CUSTOM',
    plain: 'Your own mix. Tap any guard below and it becomes CUSTOM.' },
] as const;

export type RiskGuardId =
  | 'position-size-limit'
  | 'stop-loss-required'
  | 'daily-loss-limit'
  | 'max-open-positions'
  | 'liquidity-check'
  | 'spread-check'
  | 'volatility-check'
  | 'news-event-pause'
  | 'cooldown-after-loss'
  | 'owner-confirm-required';

export interface RiskGuard {
  id: RiskGuardId;
  label: string;
  plain: string;
  /** Mandatory guards cannot be tapped off in Settings;
   * the execution gate itself is separate and LOCKED. */
  mandatory: boolean;
}

export const RISK_GUARDS: readonly RiskGuard[] = [
  { id: 'position-size-limit', label: 'Position size limit',
    plain: 'Cap how much one pick can use.', mandatory: false },
  { id: 'stop-loss-required', label: 'Stop-loss required',
    plain: 'Every prepared pick must name its exit-if-wrong price.',
    mandatory: true },
  { id: 'daily-loss-limit', label: 'Daily loss limit',
    plain: 'Stop preparing new picks after a set loss in one day.',
    mandatory: false },
  { id: 'max-open-positions', label: 'Max open positions',
    plain: 'Cap how many picks can be open at the same time.',
    mandatory: false },
  { id: 'liquidity-check', label: 'Liquidity check',
    plain: 'Skip assets too thin to get in and out cleanly.',
    mandatory: false },
  { id: 'spread-check', label: 'Spread check',
    plain: 'Skip when buy/sell prices are too far apart.',
    mandatory: false },
  { id: 'volatility-check', label: 'Volatility check',
    plain: 'Extra care when price is swinging wildly.',
    mandatory: false },
  { id: 'news-event-pause', label: 'News-event pause',
    plain: 'Pause around big news that can whip the price.',
    mandatory: false },
  { id: 'cooldown-after-loss', label: 'Cooldown after a loss',
    plain: 'Wait a while after a loss before the next pick.',
    mandatory: false },
  { id: 'owner-confirm-required', label: 'Daniel confirms first',
    plain: 'Nothing moves without Daniel saying yes. Always on.',
    mandatory: true },
] as const;

/** Which guards each profile switches on. CUSTOM keeps
 * whatever Daniel tapped; it has no preset of its own.
 * Mandatory guards are on in every profile, OFF included. */
export const PROFILE_GUARD_PRESETS: Record<
  Exclude<RiskProfileId, 'CUSTOM'>, readonly RiskGuardId[]
> = {
  OFF: RISK_GUARDS.map((g) => g.id),
  CONSERVATIVE: RISK_GUARDS.map((g) => g.id),
  BALANCED: [
    'position-size-limit', 'stop-loss-required', 'daily-loss-limit',
    'max-open-positions', 'liquidity-check', 'spread-check',
    'volatility-check', 'owner-confirm-required',
  ],
  AGGRESSIVE: [
    'position-size-limit', 'stop-loss-required', 'daily-loss-limit',
    'liquidity-check', 'owner-confirm-required',
  ],
};

export type IndicatorId =
  'bollinger-bands' | 'alligator' | 'sma' | 'ema' | 'rsi' | 'macd' | 'stochastic' | 'atr' | 'adx' | 'vwap' | 'ichimoku' | 'fibonacci-retracement' | 'pivot-support-resistance' | 'obv' | 'cci' | 'williams-r' | 'parabolic-sar' | 'wma' | 'hull-moving-average' | 'supertrend' | 'aroon' | 'vortex-indicator' | 'rate-of-change' | 'trix' | 'ultimate-oscillator' | 'awesome-oscillator' | 'stochastic-rsi' | 'chande-momentum-oscillator' | 'keltner-channels' | 'standard-deviation' | 'historical-volatility' | 'mass-index' | 'ulcer-index' | 'choppiness-index' | 'money-flow-index' | 'chaikin-money-flow' | 'accumulation-distribution-line' | 'chaikin-oscillator' | 'force-index' | 'ease-of-movement' | 'volume-oscillator' | 'donchian-channels' | 'camarilla-pivots' | 'fibonacci-extension' | 'swing-levels' | 'volume-profile' | 'anchored-vwap' | 'detrended-price-oscillator' | 'fisher-transform' | 'center-of-gravity-oscillator' | 'inverse-fisher-transform' | 'advance-decline-line' | 'percent-above-moving-average' | 'new-highs-new-lows' | 'mcclellan-oscillator' | 'relative-strength-ratio' | 'rolling-correlation' | 'rolling-beta' | 'relative-momentum';

export type IndicatorGroup =
  | 'Trend' | 'Momentum' | 'Volatility' | 'Volume' | 'Levels'
  | 'Cycle' | 'Breadth' | 'Relative Strength';

export interface IndicatorChoice {
  id: IndicatorId;
  label: string;
  group: IndicatorGroup;
  /** Plain words: what it shows. */
  plain: string;
  /** Which timeframe bands it reads best on. */
  timeframeNote: string;
  defaultOn: boolean;
}

/** The indicator inventory Daniel chooses from. Ids are
 * the shared catalog ids — do not rename them here. */
export const INDICATOR_CATALOG: readonly IndicatorChoice[] = [
  { id: 'bollinger-bands', label: 'Bollinger Bands', group: 'Volatility', plain: 'A middle average line with an upper and lower band around price. Bands squeeze tight when price is quiet and stretch wide when price moves a lot — it shows how jumpy (volatile) price is right now.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: true },
  { id: 'alligator', label: 'Alligator', group: 'Trend', plain: 'Three smoothed trend lines (jaw, teeth, lips). When they are tangled together the market is "sleeping" (sideways); when they fan apart in order, a trend is "awake" and running.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: true },
  { id: 'sma', label: 'SMA (Simple Moving Average)', group: 'Trend', plain: 'The plain average price over the last N bars, drawn as a smooth line. Price above a rising SMA = uptrend; below a falling SMA = downtrend.', timeframeNote: 'Best: 1h, 4h, 1d, 1w.', defaultOn: false },
  { id: 'ema', label: 'EMA (Exponential Moving Average)', group: 'Trend', plain: 'Like the SMA but recent prices count more, so the line hugs price closer and turns faster. Shows trend direction with less lag.', timeframeNote: 'Best: 5m, 15m, 1h, 4h, 1d.', defaultOn: true },
  { id: 'rsi', label: 'RSI (Relative Strength Index)', group: 'Momentum', plain: 'A 0-100 speedometer of recent gains vs losses. Above 70 = price ran up fast (overbought); below 30 = ran down fast (oversold); 50 = balanced.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: true },
  { id: 'macd', label: 'MACD', group: 'Momentum', plain: 'The gap between a fast and slow EMA, plus a signal line and histogram bars. Histogram growing = momentum building; shrinking = momentum fading.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'stochastic', label: 'Stochastic Oscillator', group: 'Momentum', plain: 'Where the close sits inside the recent high-low range, 0-100. Near 100 = closing at the top of the range; near 0 = closing at the bottom.', timeframeNote: 'Best: 15m, 1h, 4h.', defaultOn: false },
  { id: 'atr', label: 'ATR (Average True Range)', group: 'Volatility', plain: 'The average size of a bar\'s full move (including gaps), in price units. High ATR = big swings; low ATR = quiet. It says nothing about direction.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'adx', label: 'ADX (Average Directional Index)', group: 'Trend', plain: 'Trend STRENGTH from 0-100 (not direction), with +DI/-DI lines showing which side is stronger. ADX above ~25 = real trend; below ~20 = sideways drift.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'vwap', label: 'VWAP (Volume-Weighted Average Price)', group: 'Volume', plain: 'The average price weighted by how much volume traded at each price, usually reset each session/day. Price above VWAP = buyers paid up today; below = sellers pressed.', timeframeNote: 'Best: 1m, 5m, 15m, 1h (intraday).', defaultOn: false },
  { id: 'ichimoku', label: 'Ichimoku Cloud', group: 'Trend', plain: 'A whole system: two trend lines, a shaded "cloud" of future support/resistance, and a lagging line. Price above the cloud = uptrend zone; inside = undecided; below = downtrend zone.', timeframeNote: 'Best: 4h, 1d, 1w.', defaultOn: false },
  { id: 'fibonacci-retracement', label: 'Fibonacci Retracement', group: 'Levels', plain: 'Horizontal levels at 23.6%, 38.2%, 50%, 61.8%, 78.6% of a prior swing, where a pullback might pause. Drawn between a swing low and swing high you pick.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'pivot-support-resistance', label: 'Pivot Support/Resistance', group: 'Levels', plain: 'Classic floor-trader levels from the prior period\'s high/low/close: a central pivot with R1-R3 above and S1-S3 below, where price often reacts intraday.', timeframeNote: 'Best: 5m, 15m, 1h (from prior day).', defaultOn: false },
  { id: 'obv', label: 'OBV (On-Balance Volume)', group: 'Volume', plain: 'A running total that adds volume on up closes and subtracts it on down closes. Rising OBV with rising price = volume confirming; OBV falling while price rises = warning.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: true },
  { id: 'cci', label: 'CCI (Commodity Channel Index)', group: 'Momentum', plain: 'How far price is from its average, scaled by normal wiggle. Above +100 = stretched high vs its own norm; below -100 = stretched low; near 0 = ordinary.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'williams-r', label: 'Williams %R', group: 'Momentum', plain: 'Stochastic flipped upside down: 0 at the top of the recent range, -100 at the bottom. Above -20 = closing near highs; below -80 = closing near lows.', timeframeNote: 'Best: 15m, 1h, 4h.', defaultOn: false },
  { id: 'parabolic-sar', label: 'Parabolic SAR', group: 'Trend', plain: 'Dots above or below price that trail closer as a trend runs. Dots below = uptrend mode; dots flip above when price breaks the trail — a built-in trailing-stop picture.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'wma', label: 'WMA (Weighted Moving Average)', group: 'Trend', plain: 'A moving average where the newest bar counts most and older bars count less in a straight ramp. Smoother than EMA, faster than SMA.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'hull-moving-average', label: 'Hull Moving Average', group: 'Trend', plain: 'A trend line engineered to hug price with very little lag while staying smooth, built from weighted averages.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'supertrend', label: 'Supertrend', group: 'Trend', plain: 'One trailing line that sits below price in an uptrend and above price in a downtrend, spaced by volatility (ATR). The line flipping sides marks a trend-mode change.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'aroon', label: 'Aroon', group: 'Trend', plain: 'Two 0-100 lines: how recently price made its highest high (Aroon Up) and lowest low (Aroon Down) in the lookback window. Up near 100 = fresh highs, a live uptrend.', timeframeNote: 'Best: 4h, 1d, 1w.', defaultOn: false },
  { id: 'vortex-indicator', label: 'Vortex Indicator', group: 'Trend', plain: 'Two lines comparing upward vs downward bar-to-bar movement. +VI above -VI = upward movement dominating; crossing over hints the balance shifted.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'rate-of-change', label: 'ROC (Rate of Change)', group: 'Momentum', plain: 'Percent change of price versus N bars ago. Positive = higher than then; the size says how fast.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'trix', label: 'TRIX', group: 'Momentum', plain: 'Percent rate of change of a triple-smoothed EMA. Smoothing strips small noise so only bigger momentum swings remain; crossing zero = momentum flipped sign.', timeframeNote: 'Best: 4h, 1d, 1w.', defaultOn: false },
  { id: 'ultimate-oscillator', label: 'Ultimate Oscillator', group: 'Momentum', plain: 'A 0-100 momentum gauge blending three timeframes (short, medium, long) so one timeframe cannot dominate the read.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'awesome-oscillator', label: 'Awesome Oscillator', group: 'Momentum', plain: 'Histogram of a fast (5) minus slow (34) average of median price. Bars above zero = short-term momentum above the longer average.', timeframeNote: 'Best: 15m, 1h, 4h.', defaultOn: false },
  { id: 'stochastic-rsi', label: 'Stochastic RSI', group: 'Momentum', plain: 'Stochastic applied to RSI itself: where RSI sits inside its own recent range, 0-100. Much more sensitive than plain RSI.', timeframeNote: 'Best: 15m, 1h, 4h.', defaultOn: false },
  { id: 'chande-momentum-oscillator', label: 'Chande Momentum Oscillator', group: 'Momentum', plain: 'Gains minus losses over the window, scaled -100 to +100. Near +100 = almost every bar up; near -100 = almost every bar down.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'keltner-channels', label: 'Keltner Channels', group: 'Volatility', plain: 'An EMA middle line with upper/lower bands spaced by ATR. Like Bollinger Bands but the width follows true range (including gaps) instead of standard deviation.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'standard-deviation', label: 'Standard Deviation', group: 'Volatility', plain: 'How spread out recent closes are around their average, in price units. Rising = price swinging wider; falling = calming down.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'historical-volatility', label: 'Historical Volatility', group: 'Volatility', plain: 'Annualized percent volatility from log returns: roughly how much price has been swinging per year at the recent pace.', timeframeNote: 'Best: 1d, 1w.', defaultOn: false },
  { id: 'mass-index', label: 'Mass Index', group: 'Volatility', plain: 'Watches the high-low range bulge and contract. A rise above 27 then a fall below 26.5 (a "reversal bulge") says volatility expanded then shrank, often near turns.', timeframeNote: 'Best: 1d, 1w.', defaultOn: false },
  { id: 'ulcer-index', label: 'Ulcer Index', group: 'Volatility', plain: 'Downside-only volatility: how deep and long price has sat below its recent high. It measures drawdown pain, not upside swings.', timeframeNote: 'Best: 1d, 1w.', defaultOn: false },
  { id: 'choppiness-index', label: 'Choppiness Index', group: 'Volatility', plain: 'A 0-100 gauge of sideways vs trending: near 100 = price chopping in place; near 0 = moving in a straight line. It does not say up or down.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'money-flow-index', label: 'MFI (Money Flow Index)', group: 'Volume', plain: 'RSI with volume mixed in, 0-100: are up moves carrying more money than down moves? Above 80 stretched, below 20 washed out.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'chaikin-money-flow', label: 'Chaikin Money Flow', group: 'Volume', plain: 'Between -1 and +1: did closes land near bar highs on volume (buying pressure, positive) or near lows (selling pressure, negative)?', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'accumulation-distribution-line', label: 'Accumulation/Distribution Line', group: 'Volume', plain: 'A running total of volume signed by where each close sat in its bar range. Rising with price = accumulation confirming; falling while price rises = warning.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'chaikin-oscillator', label: 'Chaikin Oscillator', group: 'Volume', plain: 'Fast (3) minus slow (10) EMA of the Accumulation/Distribution line: momentum of money flow itself.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'force-index', label: 'Force Index', group: 'Volume', plain: 'Price change times volume: how much force (money) behind each move. Smoothed, it shows whether moves are powered or empty.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'ease-of-movement', label: 'Ease of Movement', group: 'Volume', plain: 'How far price moved per unit of volume: big moves on light volume score high (easy), heavy volume with no progress scores near zero (effort without result).', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'volume-oscillator', label: 'Volume Oscillator', group: 'Volume', plain: 'Fast volume average versus slow volume average as a percent: is participation surging or drying up versus its own norm?', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'donchian-channels', label: 'Donchian Channels', group: 'Levels', plain: 'The highest high and lowest low of the last N bars as two lines, with the midpoint. Price at the upper line = at its N-bar high (breakout territory).', timeframeNote: 'Best: 4h, 1d, 1w.', defaultOn: false },
  { id: 'camarilla-pivots', label: 'Camarilla Pivots', group: 'Levels', plain: 'Eight intraday levels (R1-R4, S1-S4) packed around the prior close using fractions of the prior range. Inner levels = likely bounce zones, outer = breakout zones.', timeframeNote: 'Best: 5m, 15m, 1h (from prior day).', defaultOn: false },
  { id: 'fibonacci-extension', label: 'Fibonacci Extension', group: 'Levels', plain: 'Projected levels beyond a swing (127.2%, 161.8%, 261.8% of the swing size) where an extended move might pause. Needs three points: swing start, swing end, pullback end.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'swing-levels', label: 'Swing High/Low Levels', group: 'Levels', plain: 'Confirmed local peaks and troughs (a bar higher/lower than its neighbors on both sides). The most recent swing high/low are the nearest real support/resistance.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'volume-profile', label: 'Volume Profile (POC + Value Area)', group: 'Levels', plain: 'Volume grouped by price level over a slice: the Point of Control is the price where the most volume traded; the value area holds about 70% of volume. High-volume prices act as magnets/support.', timeframeNote: 'Best: 15m, 1h (session slice), 1d.', defaultOn: false },
  { id: 'anchored-vwap', label: 'Anchored VWAP', group: 'Levels', plain: 'VWAP started from a chosen event bar (a low, a breakout, news) instead of session start: the average price paid since that moment, acting as support/resistance.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'detrended-price-oscillator', label: 'Detrended Price Oscillator (DPO)', group: 'Cycle', plain: 'Price with the trend removed: close minus a displaced moving average. What remains is the cycle wiggle around trend, for spotting cycle highs/lows.', timeframeNote: 'Best: 1d, 1w.', defaultOn: false },
  { id: 'fisher-transform', label: 'Fisher Transform', group: 'Cycle', plain: 'Turns price position in its range into sharp spikes: turning points stand out as clear peaks/troughs instead of rounded waves.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'center-of-gravity-oscillator', label: 'Center of Gravity Oscillator', group: 'Cycle', plain: 'An Ehlers oscillator that weights recent prices like a balance point; it turns with almost no lag at cycle highs/lows.', timeframeNote: 'Best: 1h, 4h, 1d.', defaultOn: false },
  { id: 'inverse-fisher-transform', label: 'Inverse Fisher Transform (of RSI)', group: 'Cycle', plain: 'RSI squeezed through the inverse Fisher function into a -1..+1 wave with flat tops/bottoms, so extremes and crosses read cleanly.', timeframeNote: 'Best: 15m, 1h, 4h, 1d.', defaultOn: false },
  { id: 'advance-decline-line', label: 'Advance/Decline Line', group: 'Breadth', plain: 'Running total of (symbols up minus symbols down) across a basket. Rising while an index rises = broad participation; falling while the index rises = narrow, fragile rally.', timeframeNote: 'Best: 1d, 1w.', defaultOn: false },
  { id: 'percent-above-moving-average', label: '% Above Moving Average', group: 'Breadth', plain: 'Percent of basket symbols trading above their own N-period average. High = broad uptrend participation; collapsing percent = deterioration under the surface.', timeframeNote: 'Best: 1d, 1w.', defaultOn: false },
  { id: 'new-highs-new-lows', label: 'New Highs minus New Lows', group: 'Breadth', plain: 'Count of symbols making a new N-bar high minus count making a new N-bar low. Strongly positive = broad breakout power; negative = broad breakdown.', timeframeNote: 'Best: 1d, 1w.', defaultOn: false },
  { id: 'mcclellan-oscillator', label: 'McClellan Oscillator', group: 'Breadth', plain: 'Fast (19) minus slow (39) EMA of daily net advances. Above zero = breadth momentum positive; thrusts from deep negative mark broad buying waves.', timeframeNote: 'Best: 1d.', defaultOn: false },
  { id: 'relative-strength-ratio', label: 'Relative Strength Ratio', group: 'Relative Strength', plain: 'Asset price divided by benchmark price. Rising line = asset outperforming the benchmark, whatever the market is doing.', timeframeNote: 'Best: 4h, 1d, 1w.', defaultOn: false },
  { id: 'rolling-correlation', label: 'Rolling Correlation', group: 'Relative Strength', plain: 'How tightly asset and benchmark returns moved together over the window, -1 to +1. Near +1 = they move as one; near 0 = independent.', timeframeNote: 'Best: 1d, 1w.', defaultOn: false },
  { id: 'rolling-beta', label: 'Rolling Beta', group: 'Relative Strength', plain: 'How much the asset moves per 1% benchmark move over the window. Beta 2 = roughly twice as jumpy as the benchmark; 0.5 = half.', timeframeNote: 'Best: 1d, 1w.', defaultOn: false },
  { id: 'relative-momentum', label: 'Relative Momentum', group: 'Relative Strength', plain: 'Asset percent change minus benchmark percent change over N bars, in percentage points. Positive = beating the benchmark over that stretch.', timeframeNote: 'Best: 4h, 1d, 1w.', defaultOn: false },
] as const;

/** Indicators read the chart timeframe: the same indicator
 * on seconds vs days tells different stories, and fast
 * bands are mostly noise. Match indicator to timeframe. */
export const TIMEFRAME_RELEVANCE_NOTE =
  'Timeframe matters: seconds/minutes = fast and noisy, ' +
  'hours = trend, days/months = big picture. An indicator ' +
  'only reads the timeframe you put it on — agreement ' +
  'across timeframes means more than one loud signal.';

export interface TradingRiskSettings {
  profile: RiskProfileId;
  guards: Record<RiskGuardId, boolean>;
  indicators: Record<IndicatorId, boolean>;
  affectsCanonical: false;
  tradingEnabled: false;
  execution: 'DISABLED';
  executionGate: 'LOCKED_GATED';
  guaranteedProfit: false;
  observeOnly: true;
}

function guardRecord(on: readonly RiskGuardId[]): Record<RiskGuardId, boolean> {
  const out = {} as Record<RiskGuardId, boolean>;
  for (const g of RISK_GUARDS) out[g.id] = g.mandatory || on.includes(g.id);
  return out;
}

function defaultIndicators(): Record<IndicatorId, boolean> {
  const out = {} as Record<IndicatorId, boolean>;
  for (const i of INDICATOR_CATALOG) out[i.id] = i.defaultOn;
  return out;
}

/** Default is OFF: observe only, every guard saved on. */
export function defaultTradingRiskSettings(): TradingRiskSettings {
  return {
    profile: 'OFF',
    guards: guardRecord(PROFILE_GUARD_PRESETS.OFF),
    indicators: defaultIndicators(),
    affectsCanonical: false,
    tradingEnabled: false,
    execution: 'DISABLED',
    executionGate: 'LOCKED_GATED',
    guaranteedProfit: false,
    observeOnly: true,
  };
}
export const DEFAULT_TRADING_RISK_SETTINGS: TradingRiskSettings =
  defaultTradingRiskSettings();

const PROFILE_IDS = new Set(RISK_PROFILES.map((p) => p.id));

/** Junk in -> default out, field by field. Unknown guard/
 * indicator ids are dropped, mandatory guards are forced
 * on, and truth fields are never read from storage: a
 * saved file can never switch trading or execution on. */
export function parseTradingRiskSettings(raw: unknown): TradingRiskSettings {
  const d = defaultTradingRiskSettings();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return d;
  const r = raw as Record<string, unknown>;
  const profile = typeof r.profile === 'string' &&
    PROFILE_IDS.has(r.profile as RiskProfileId)
    ? (r.profile as RiskProfileId) : d.profile;

  const rawGuards = (r.guards && typeof r.guards === 'object' &&
    !Array.isArray(r.guards))
    ? r.guards as Record<string, unknown> : null;
  const guards = { ...d.guards };
  if (rawGuards) {
    for (const g of RISK_GUARDS) {
      guards[g.id] = g.mandatory
        ? true
        : typeof rawGuards[g.id] === 'boolean'
          ? (rawGuards[g.id] as boolean) : d.guards[g.id];
    }
  } else if (profile !== 'CUSTOM') {
    Object.assign(guards, guardRecord(PROFILE_GUARD_PRESETS[profile]));
  }

  const rawIndicators = (r.indicators && typeof r.indicators === 'object' &&
    !Array.isArray(r.indicators))
    ? r.indicators as Record<string, unknown> : null;
  const indicators = { ...d.indicators };
  if (rawIndicators) {
    const legacy: Record<string, IndicatorId> = {
      bollinger: 'bollinger-bands',
      fibonacci: 'fibonacci-retracement',
      pivots: 'pivot-support-resistance',
    };
    for (const i of INDICATOR_CATALOG) {
      const legacyId = Object.keys(legacy).find((k) => legacy[k] === i.id);
      const raw = rawIndicators[i.id] ??
        (legacyId ? rawIndicators[legacyId] : undefined);
      indicators[i.id] = typeof raw === 'boolean'
        ? raw : d.indicators[i.id];
    }
  }

  return {
    profile, guards, indicators,
    affectsCanonical: false,
    tradingEnabled: false,
    execution: 'DISABLED',
    executionGate: 'LOCKED_GATED',
    guaranteedProfit: false,
    observeOnly: true,
  };
}

export interface TradingRiskSettingsStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
function browserStorage(): TradingRiskSettingsStorage | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch { return null; }
}

export function loadTradingRiskSettings(
  storage: TradingRiskSettingsStorage | null = browserStorage(),
): TradingRiskSettings {
  try {
    const raw = storage?.getItem(TRADING_RISK_SETTINGS_KEY);
    if (!raw) return defaultTradingRiskSettings();
    return parseTradingRiskSettings(JSON.parse(raw));
  } catch { return defaultTradingRiskSettings(); }
}

export function saveTradingRiskSettings(
  settings: TradingRiskSettings,
  storage: TradingRiskSettingsStorage | null = browserStorage(),
): TradingRiskSettings {
  const clean = parseTradingRiskSettings(settings);
  try {
    storage?.setItem(TRADING_RISK_SETTINGS_KEY, JSON.stringify({
      profile: clean.profile,
      guards: clean.guards,
      indicators: clean.indicators,
    }));
  } catch { /* local pref only */ }
  return clean;
}

/** Tapping a profile applies its guard preset. CUSTOM
 * keeps Daniel's current guard mix as-is. Indicators are
 * view choices and are never changed by a profile tap. */
export function withRiskProfile(
  settings: TradingRiskSettings, profile: RiskProfileId,
): TradingRiskSettings {
  if (!PROFILE_IDS.has(profile)) return parseTradingRiskSettings(settings);
  if (profile === 'CUSTOM') {
    return parseTradingRiskSettings({ ...settings, profile });
  }
  return parseTradingRiskSettings({
    ...settings,
    profile,
    guards: guardRecord(PROFILE_GUARD_PRESETS[profile]),
  });
}

/** Tapping a guard by hand makes the mix CUSTOM.
 * Mandatory guards cannot be tapped off. */
export function withGuardToggle(
  settings: TradingRiskSettings, id: RiskGuardId,
): TradingRiskSettings {
  const guard = RISK_GUARDS.find((g) => g.id === id);
  if (!guard || guard.mandatory) return parseTradingRiskSettings(settings);
  return parseTradingRiskSettings({
    ...settings,
    profile: 'CUSTOM',
    guards: { ...settings.guards, [id]: !settings.guards[id] },
  });
}

/** Indicators are observe/view choices: tapping one never
 * changes the risk profile and never enables trading. */
export function withIndicatorToggle(
  settings: TradingRiskSettings, id: IndicatorId,
): TradingRiskSettings {
  if (!INDICATOR_CATALOG.some((i) => i.id === id)) {
    return parseTradingRiskSettings(settings);
  }
  return parseTradingRiskSettings({
    ...settings,
    indicators: { ...settings.indicators, [id]: !settings.indicators[id] },
  });
}

export function enabledGuards(
  settings: TradingRiskSettings,
): RiskGuard[] {
  return RISK_GUARDS.filter((g) => settings.guards[g.id]);
}

export function enabledIndicators(
  settings: TradingRiskSettings,
): IndicatorChoice[] {
  return INDICATOR_CATALOG.filter((i) => settings.indicators[i.id]);
}

/** Indicators grouped for the Settings buttons, order kept. */
export function groupedIndicators(): {
  group: IndicatorGroup; items: IndicatorChoice[];
}[] {
  const out: { group: IndicatorGroup; items: IndicatorChoice[] }[] = [];
  for (const i of INDICATOR_CATALOG) {
    const g = out.find((x) => x.group === i.group);
    if (g) g.items.push(i);
    else out.push({ group: i.group, items: [i] });
  }
  return out;
}

/** The NOW line, plain and honest in every state. */
export function tradingRiskNowLine(settings: TradingRiskSettings): string {
  const inds = enabledIndicators(settings);
  const indText = inds.length
    ? inds.map((i) => i.label).join(', ')
    : 'no indicators on';
  return `NOW: risk ${settings.profile}` +
    (settings.profile === 'OFF' ? ' (observe only)' : '') +
    ` · ${enabledGuards(settings).length}/${RISK_GUARDS.length} guards on` +
    ` · indicators: ${indText}` +
    ' · trading LOCKED/GATED';
}

export function validateTradingRiskSettings(
  settings: TradingRiskSettings = loadTradingRiskSettings(null),
): string[] {
  const bad: string[] = [];
  if (!PROFILE_IDS.has(settings.profile)) bad.push('profile');
  for (const g of RISK_GUARDS) {
    if (typeof settings.guards?.[g.id] !== 'boolean') {
      bad.push(`guard-${g.id}`);
    } else if (g.mandatory && !settings.guards[g.id]) {
      bad.push(`mandatory-guard-off-${g.id}`);
    }
  }
  for (const i of INDICATOR_CATALOG) {
    if (typeof settings.indicators?.[i.id] !== 'boolean') {
      bad.push(`indicator-${i.id}`);
    }
  }
  if (settings.affectsCanonical !== false) bad.push('canonical');
  if (settings.tradingEnabled !== false) bad.push('trading-enabled');
  if (settings.execution !== 'DISABLED') bad.push('execution');
  if (settings.executionGate !== 'LOCKED_GATED') bad.push('execution-gate');
  if (settings.guaranteedProfit !== false) bad.push('guaranteed-profit');
  if (settings.observeOnly !== true) bad.push('observe-only');
  return bad;
}
