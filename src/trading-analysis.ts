/**
 * trading-analysis.ts — Pocket-style analysis readings over real bars.
 *
 * Takes the caller's real candles (or closes only) plus the indicator ids
 * Daniel has enabled, runs the existing pure calculations in
 * trading-indicators.ts at their default settings, and turns each latest
 * value into a plain reading: trend, momentum, volatility, volume (plus
 * levels / cycle / breadth / relative-strength where that is the honest
 * family). The readings roll up into ONE observe summary —
 * UP_LEAN / DOWN_LEAN / NEUTRAL / NO_DATA — with the reasons spelled out.
 *
 * Truth / safety rules baked in:
 *  - OBSERVE / PREPARE ONLY. A lean describes what past bars did; it is
 *    never a buy/sell execution instruction, execution stays DISABLED,
 *    `canExecute` is always false, and no profit is promised.
 *  - No fake data. Insufficient bars, a gap, a flat/degenerate window, a
 *    missing volume field, or a missing extra input (benchmark, basket,
 *    prior period, chosen swing, anchor bar) => value 'NO_DATA' with the
 *    reason, never a fabricated 0 and never a value invented from the
 *    wrong input (breadth is not faked from one symbol, levels are not
 *    faked from a swing nobody chose). A genuine measured 0 stays 0.
 *  - No silent carry-forward. `value` is the last DEFINED value and
 *    `barsAgo` says how old it is; a stale reading (barsAgo > 0) is
 *    labelled as such and does NOT vote in the summary.
 *  - Volatility readings (ATR, band width, chop, ...) describe swing
 *    size, not direction, so they never vote up/down. Only readings with
 *    a real directional meaning vote, one vote each, no hidden weighting
 *    and no win-rate claim.
 *  - Closes-only input stays closes-only: candle indicators report
 *    NO_DATA instead of pretending high/low/volume existed.
 *
 * Self-contained apart from trading-indicators.ts: no DOM, no React, no
 * fetching, no storage. Callers own fetching, provenance, and freshness.
 */

import {
  NO_DATA,
  TRADING_INDICATOR_GUARD,
  accumulationDistributionLine,
  adx,
  advanceDeclineLine,
  alligator,
  anchoredVwap,
  aroon,
  atr,
  awesomeOscillator,
  bollingerBands,
  camarillaPivots,
  centerOfGravityOscillator,
  chaikinMoneyFlow,
  chaikinOscillator,
  chandeMomentumOscillator,
  choppinessIndex,
  cci,
  defaultIndicatorIds,
  detrendedPriceOscillator,
  donchianChannels,
  easeOfMovement,
  ema,
  fibonacciExtension,
  fibonacciRetracement,
  fisherTransform,
  forceIndex,
  historicalVolatility,
  hullMovingAverage,
  ichimoku,
  indicatorById,
  inverseFisherTransform,
  keltnerChannels,
  macd,
  massIndex,
  mcclellanOscillator,
  moneyFlowIndex,
  newHighsNewLows,
  obv,
  parabolicSar,
  percentAboveMovingAverage,
  pivotSupportResistance,
  rateOfChange,
  relativeMomentum,
  relativeStrengthRatio,
  rollingBeta,
  rollingCorrelation,
  rsi,
  sma,
  standardDeviation,
  stochastic,
  stochasticRsi,
  supertrend,
  swingLevels,
  trix,
  ultimateOscillator,
  ulcerIndex,
  volumeOscillator,
  volumeProfile,
  vortexIndicator,
  vwap,
  williamsR,
  wma,
  type BasketCloses,
  type Candle,
  type IndicatorCategory,
  type IndicatorId,
  type IndicatorSeries,
} from './trading-indicators';

export { NO_DATA };
export type { Candle, IndicatorCategory, IndicatorId };

// ---------------------------------------------------------------------------
// Guard: observe/prepare only, execution disabled, no profit promise
// ---------------------------------------------------------------------------

export const TRADING_ANALYSIS_GUARD = {
  mode: 'OBSERVE_PREPARE_ONLY',
  execution: 'DISABLED',
  canExecute: false,
  emitsBuySellExecutionSignal: false,
  profitGuarantee: false,
  disclaimer:
    'Analysis readings describe past price/volume only. A lean is not a buy/sell instruction, no profit is promised, and execution is DISABLED — observe and prepare only.',
} as const;

/** Execution is gated off by design; this can never return true. */
export function canExecuteAnalysis(): false {
  return false;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Overall observe summary. A lean is a description, never an order. */
export type AnalysisLean = 'UP_LEAN' | 'DOWN_LEAN' | 'NEUTRAL' | 'NO_DATA';

/** Directional meaning of one reading; NO_DATA readings never vote. */
export type ReadingDirection = 'UP' | 'DOWN' | 'NEUTRAL' | 'NO_DATA';

/** Plain family a reading belongs to (catalog category, levels renamed). */
export type ReadingAspect =
  | 'trend'
  | 'momentum'
  | 'volatility'
  | 'volume'
  | 'levels'
  | 'cycle'
  | 'breadth'
  | 'relative-strength';

export interface IndicatorReading {
  id: IndicatorId;
  name: string;
  category: IndicatorCategory;
  aspect: ReadingAspect;
  status: 'READY' | 'NO_DATA';
  /** Primary latest value, or 'NO_DATA'. A measured 0 stays 0. */
  value: number | typeof NO_DATA;
  /** Every line of a multi-line indicator, latest defined or 'NO_DATA'. */
  components: Record<string, number | typeof NO_DATA>;
  /** Bar index `value` came from; null when NO_DATA. */
  valueBarIndex: number | null;
  /** 0 = newest bar. > 0 = stale; stale readings do not vote. */
  barsAgo: number | null;
  direction: ReadingDirection;
  /** Plain-language reading, e.g. "Trend: price is above the EMA ...". */
  reading: string;
  /** Why it is NO_DATA (or stale); null for a fresh ready reading. */
  reason: string | null;
  /** Catalog guidance: how this indicator commonly gives false reads. */
  falseSignalWarning: string;
}

export interface AspectCounts {
  up: number;
  down: number;
  neutral: number;
  noData: number;
}

export interface TradingAnalysis {
  lean: AnalysisLean;
  /** Plain reasons behind the lean, one per voting reading plus counts. */
  reasons: string[];
  readings: IndicatorReading[];
  /** Enabled ids that are not in the catalog; reported, never guessed. */
  unknownIndicatorIds: string[];
  counts: {
    enabled: number;
    ready: number;
    noData: number;
    upVotes: number;
    downVotes: number;
    neutralVotes: number;
    /** Ready but stale (barsAgo > 0); excluded from the vote. */
    staleExcluded: number;
  };
  byAspect: Record<ReadingAspect, AspectCounts>;
  barsUsed: number;
  /** Latest real close, or 'NO_DATA' when there is none. */
  latestClose: number | typeof NO_DATA;
  mode: 'OBSERVE_PREPARE_ONLY';
  execution: 'DISABLED';
  canExecute: false;
  profitGuarantee: false;
  disclaimer: string;
}

export interface TradingAnalysisInput {
  /** Real candles, oldest first. Preferred: unlocks every family. */
  candles?: readonly Candle[];
  /** Closes only (oldest first). Candle indicators stay NO_DATA. */
  closes?: readonly (number | null)[];
  /** Enabled indicator ids. Defaults to the catalog default-ON set. */
  enabledIndicatorIds?: readonly IndicatorId[];
  /** Aligned benchmark closes for relative-strength ids. */
  benchmarkCloses?: readonly (number | null)[];
  /** Aligned close series per symbol for breadth ids. */
  basketCloses?: BasketCloses;
  /** Daily net advances (advancers minus decliners) for McClellan. */
  netAdvances?: readonly (number | null)[];
  /** One prior completed period for pivot / Camarilla levels. */
  prior?: { high: number | null; low: number | null; close: number | null };
  /** Caller-chosen swing for Fibonacci retracement. */
  swingHigh?: number;
  swingLow?: number;
  swingDirection?: 'up' | 'down';
  /** Caller-chosen three points for Fibonacci extension. */
  extension?: { swingStart: number; swingEnd: number; pullbackEnd: number };
  /** Caller-chosen anchor bar index for anchored VWAP. */
  anchorIndex?: number;
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function isNum(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

/** Plain number for reading text: enough digits, no fake precision. */
function fmt(v: number): string {
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs >= 1000) return v.toFixed(1);
  if (abs >= 1) return String(Math.round(v * 100) / 100);
  return String(Math.round(v * 10000) / 10000);
}

interface LastDefined {
  value: number;
  index: number;
  /** Previous defined value before `index`, for slope reads. */
  previous: number | null;
}

/** Last defined value in a series (never invents one), with its age. */
function lastDefined(series: IndicatorSeries): LastDefined | null {
  let found: LastDefined | null = null;
  for (let i = 0; i < series.length; i++) {
    const v = series[i];
    if (isNum(v)) {
      found = { value: v, index: i, previous: found ? found.value : null };
    }
  }
  return found;
}

function componentOf(series: IndicatorSeries): number | typeof NO_DATA {
  const last = lastDefined(series);
  return last ? last.value : NO_DATA;
}

function aspectOf(category: IndicatorCategory): ReadingAspect {
  return category === 'support-resistance' ? 'levels' : category;
}

const ASPECT_LABEL: Record<ReadingAspect, string> = {
  trend: 'Trend',
  momentum: 'Momentum',
  volatility: 'Volatility',
  volume: 'Volume',
  levels: 'Levels',
  cycle: 'Cycle',
  breadth: 'Breadth',
  'relative-strength': 'Relative strength',
};

function signDirection(v: number): ReadingDirection {
  return v > 0 ? 'UP' : v < 0 ? 'DOWN' : 'NEUTRAL';
}

/** Price versus a line: above = up lean, below = down lean, on it = neutral. */
function priceVsLine(close: number | null, line: number): ReadingDirection {
  if (!isNum(close)) return 'NEUTRAL';
  return close > line ? 'UP' : close < line ? 'DOWN' : 'NEUTRAL';
}

function aboveBelow(close: number | null, line: number, label: string): string {
  if (!isNum(close)) return `${label} is ${fmt(line)} (no latest close to compare)`;
  if (close > line) return `price ${fmt(close)} is above ${label} ${fmt(line)}`;
  if (close < line) return `price ${fmt(close)} is below ${label} ${fmt(line)}`;
  return `price ${fmt(close)} is exactly on ${label}`;
}

// ---------------------------------------------------------------------------
// Per-indicator computation
// ---------------------------------------------------------------------------

interface RawReading {
  /** Primary series (or a one-point series for level-style indicators). */
  primary: IndicatorSeries;
  components: Record<string, number | typeof NO_DATA>;
  /** Build the plain reading + direction from the last defined value. */
  describe: (last: LastDefined) => { direction: ReadingDirection; text: string };
  /** Set when a required extra input is absent: honest NO_DATA reason. */
  missingInput?: string;
  /** Level-style indicators have no bar age; treat as current. */
  timeless?: boolean;
}

interface Context {
  candles: readonly Candle[] | null;
  closes: (number | null)[];
  latestClose: number | null;
  bars: number;
  input: TradingAnalysisInput;
}

function needCandles(ctx: Context, what: string): string | undefined {
  return ctx.candles
    ? undefined
    : `needs real candles (${what}); closes-only input cannot supply them`;
}

function computeRaw(id: IndicatorId, ctx: Context): RawReading {
  const { candles, closes, latestClose, input } = ctx;
  const empty: IndicatorSeries = closes.map(() => null);
  const noCandles = (what: string): RawReading => ({
    primary: empty,
    components: {},
    describe: () => ({ direction: 'NO_DATA', text: '' }),
    missingInput: needCandles(ctx, what),
  });
  /** Oscillator read against guide lines, e.g. RSI 70/30 around 50. */
  const oscillator = (
    series: IndicatorSeries,
    label: string,
    mid: number,
    high: number,
    low: number,
    stretchedHigh: string,
    stretchedLow: string,
    components: Record<string, number | typeof NO_DATA> = {},
  ): RawReading => ({
    primary: series,
    components,
    describe: (last) => {
      const v = last.value;
      const zone =
        v >= high ? stretchedHigh
        : v <= low ? stretchedLow
        : v > mid ? 'on the strong side of balanced'
        : v < mid ? 'on the weak side of balanced'
        : 'exactly balanced';
      return {
        direction: v > mid ? 'UP' : v < mid ? 'DOWN' : 'NEUTRAL',
        text: `${label} is ${fmt(v)} — ${zone}`,
      };
    },
  });
  /** Signed read: positive = up lean, negative = down lean. */
  const signed = (
    series: IndicatorSeries,
    label: string,
    upText: string,
    downText: string,
    components: Record<string, number | typeof NO_DATA> = {},
  ): RawReading => ({
    primary: series,
    components,
    describe: (last) => ({
      direction: signDirection(last.value),
      text: `${label} is ${fmt(last.value)} — ${
        last.value > 0 ? upText : last.value < 0 ? downText : 'exactly flat, no lean either way'
      }`,
    }),
  });
  /** Price-versus-line read (moving averages, VWAP, channels' middle). */
  const lineRead = (
    series: IndicatorSeries,
    label: string,
    components: Record<string, number | typeof NO_DATA> = {},
  ): RawReading => ({
    primary: series,
    components,
    describe: (last) => ({
      direction: priceVsLine(latestClose, last.value),
      text: aboveBelow(latestClose, last.value, label),
    }),
  });
  /** Directionless magnitude read: volatility / participation only. */
  const magnitude = (
    series: IndicatorSeries,
    text: (v: number) => string,
    components: Record<string, number | typeof NO_DATA> = {},
  ): RawReading => ({
    primary: series,
    components,
    describe: (last) => ({ direction: 'NEUTRAL', text: text(last.value) }),
  });
  /** Cumulative-line read: direction comes from its latest slope. */
  const slope = (
    series: IndicatorSeries,
    label: string,
    upText: string,
    downText: string,
  ): RawReading => ({
    primary: series,
    components: {},
    describe: (last) => {
      if (last.previous === null) {
        return {
          direction: 'NEUTRAL',
          text: `${label} is ${fmt(last.value)} — only one real point so far, no slope to read yet`,
        };
      }
      const delta = last.value - last.previous;
      return {
        direction: signDirection(delta),
        text: `${label} is ${fmt(last.value)} and ${
          delta > 0 ? upText : delta < 0 ? downText : 'unchanged on the latest bar'
        }`,
      };
    },
  });

  switch (id) {
    // ---- Trend ----
    case 'sma':
      return lineRead(sma(closes), 'the 20-period SMA');
    case 'ema':
      return lineRead(ema(closes), 'the 20-period EMA');
    case 'wma':
      return lineRead(wma(closes), 'the 20-period WMA');
    case 'hull-moving-average':
      return lineRead(hullMovingAverage(closes), 'the Hull average');
    case 'alligator': {
      const g = alligator(candles ?? closes);
      const jaw = componentOf(g.jaw);
      const teeth = componentOf(g.teeth);
      const lips = componentOf(g.lips);
      return {
        primary: g.lips,
        components: { jaw, teeth, lips },
        describe: (last) => {
          if (!isNum(jaw) || !isNum(teeth)) {
            return {
              direction: 'NEUTRAL',
              text: `Alligator lips are ${fmt(last.value)}; jaw/teeth are not defined yet, so no trend read`,
            };
          }
          if (last.value > teeth && teeth > jaw) {
            return { direction: 'UP', text: `Alligator lines fan upward (lips ${fmt(last.value)} > teeth ${fmt(teeth)} > jaw ${fmt(jaw)}) — trend awake, pointing up` };
          }
          if (last.value < teeth && teeth < jaw) {
            return { direction: 'DOWN', text: `Alligator lines fan downward (lips ${fmt(last.value)} < teeth ${fmt(teeth)} < jaw ${fmt(jaw)}) — trend awake, pointing down` };
          }
          return { direction: 'NEUTRAL', text: `Alligator lines are tangled (lips ${fmt(last.value)}, teeth ${fmt(teeth)}, jaw ${fmt(jaw)}) — market "sleeping", sideways` };
        },
      };
    }
    case 'adx': {
      if (!candles) return noCandles('high/low/close');
      const a = adx(candles);
      const plus = componentOf(a.plusDI);
      const minus = componentOf(a.minusDI);
      return {
        primary: a.adx,
        components: { adx: componentOf(a.adx), plusDI: plus, minusDI: minus, dx: componentOf(a.dx) },
        describe: (last) => {
          if (!isNum(plus) || !isNum(minus)) {
            return { direction: 'NEUTRAL', text: `ADX is ${fmt(last.value)}; +DI/-DI are not defined yet, so no direction read` };
          }
          const side = plus > minus ? '+DI above -DI (up side stronger)' : plus < minus ? '-DI above +DI (down side stronger)' : '+DI and -DI exactly even';
          if (last.value < 20) {
            return { direction: 'NEUTRAL', text: `ADX is ${fmt(last.value)} (under 20 = weak/no trend) with ${side} — sideways drift, no lean` };
          }
          return {
            direction: plus > minus ? 'UP' : plus < minus ? 'DOWN' : 'NEUTRAL',
            text: `ADX is ${fmt(last.value)} (${last.value >= 25 ? 'a real trend' : 'a forming trend'}) with ${side}`,
          };
        },
      };
    }
    case 'ichimoku': {
      if (!candles) return noCandles('high/low/close');
      const ichi = ichimoku(candles);
      const senkouA = componentOf(ichi.senkouA);
      const senkouB = componentOf(ichi.senkouB);
      const kijun = componentOf(ichi.kijun);
      return {
        primary: ichi.tenkan,
        components: {
          tenkan: componentOf(ichi.tenkan), kijun,
          senkouA, senkouB,
          // Chikou is plotted displaced; only its newest-bar slot is
          // current — an older defined slot must not pose as latest.
          chikou: isNum(ichi.chikou[ichi.chikou.length - 1])
            ? (ichi.chikou[ichi.chikou.length - 1] as number)
            : NO_DATA,
        },
        describe: (last) => {
          if (isNum(senkouA) && isNum(senkouB) && isNum(latestClose)) {
            const top = Math.max(senkouA, senkouB);
            const bottom = Math.min(senkouA, senkouB);
            if (latestClose > top) return { direction: 'UP', text: `price ${fmt(latestClose)} is above the Ichimoku cloud (${fmt(bottom)}–${fmt(top)}) — uptrend zone` };
            if (latestClose < bottom) return { direction: 'DOWN', text: `price ${fmt(latestClose)} is below the Ichimoku cloud (${fmt(bottom)}–${fmt(top)}) — downtrend zone` };
            return { direction: 'NEUTRAL', text: `price ${fmt(latestClose)} is inside the Ichimoku cloud (${fmt(bottom)}–${fmt(top)}) — undecided zone` };
          }
          return {
            direction: isNum(kijun) ? signDirection(last.value - kijun) : 'NEUTRAL',
            text: `Ichimoku tenkan is ${fmt(last.value)}${isNum(kijun) ? ` versus kijun ${fmt(kijun)}` : ''}; the cloud is not defined yet`,
          };
        },
      };
    }
    case 'parabolic-sar': {
      if (!candles) return noCandles('high/low');
      const sar = parabolicSar(candles);
      return {
        primary: sar.sar,
        components: { sar: componentOf(sar.sar) },
        describe: (last) => {
          const mode = sar.trend[last.index];
          return {
            direction: mode === 'up' ? 'UP' : mode === 'down' ? 'DOWN' : 'NEUTRAL',
            text: `Parabolic SAR dots are at ${fmt(last.value)} in ${mode ?? 'unknown'} mode (${mode === 'down' ? 'dots above price' : 'dots below price'})`,
          };
        },
      };
    }
    case 'supertrend': {
      if (!candles) return noCandles('high/low/close');
      const st = supertrend(candles);
      return {
        primary: st.line,
        components: { line: componentOf(st.line) },
        describe: (last) => {
          const mode = st.direction[last.index];
          return {
            direction: mode === 'up' ? 'UP' : mode === 'down' ? 'DOWN' : 'NEUTRAL',
            text: `Supertrend line is ${fmt(last.value)} in ${mode ?? 'unknown'} mode — ${aboveBelow(latestClose, last.value, 'the line')}`,
          };
        },
      };
    }
    case 'aroon': {
      if (!candles) return noCandles('high/low');
      const ar = aroon(candles);
      return signed(ar.oscillator, 'Aroon oscillator (Up minus Down)',
        'fresh highs are more recent than fresh lows',
        'fresh lows are more recent than fresh highs',
        { up: componentOf(ar.up), down: componentOf(ar.down), oscillator: componentOf(ar.oscillator) });
    }
    case 'vortex-indicator': {
      if (!candles) return noCandles('high/low/close');
      const vx = vortexIndicator(candles);
      const minus = componentOf(vx.minus);
      return {
        primary: vx.plus,
        components: { plus: componentOf(vx.plus), minus },
        describe: (last) => isNum(minus)
          ? {
              direction: signDirection(last.value - minus),
              text: `Vortex +VI is ${fmt(last.value)} versus -VI ${fmt(minus)} — ${last.value > minus ? 'upward movement dominating' : last.value < minus ? 'downward movement dominating' : 'movement exactly even'}`,
            }
          : { direction: 'NEUTRAL', text: `Vortex +VI is ${fmt(last.value)}; -VI is not defined yet` },
      };
    }

    // ---- Momentum ----
    case 'rsi':
      return oscillator(rsi(closes), 'RSI', 50, 70, 30,
        'ran up fast (overbought zone — strength, not an automatic reversal)',
        'ran down fast (oversold zone — weakness, not an automatic bounce)');
    case 'macd': {
      const m = macd(closes);
      const hist = componentOf(m.histogram);
      return {
        primary: m.macd,
        components: { macd: componentOf(m.macd), signal: componentOf(m.signal), histogram: hist },
        describe: (last) => isNum(hist)
          ? {
              direction: signDirection(hist),
              text: `MACD line is ${fmt(last.value)} with histogram ${fmt(hist)} — momentum ${hist > 0 ? 'on the up side' : hist < 0 ? 'on the down side' : 'exactly flat'}`,
            }
          : { direction: 'NEUTRAL', text: `MACD line is ${fmt(last.value)}; the signal/histogram are not defined yet` },
      };
    }
    case 'stochastic': {
      if (!candles) return noCandles('high/low/close');
      const st = stochastic(candles);
      return oscillator(st.k, 'Stochastic %K', 50, 80, 20,
        'closing near the top of its recent range',
        'closing near the bottom of its recent range',
        { k: componentOf(st.k), d: componentOf(st.d) });
    }
    case 'cci': {
      if (!candles) return noCandles('high/low/close');
      return signed(cci(candles), 'CCI',
        'price stretched above its own average', 'price stretched below its own average');
    }
    case 'williams-r': {
      if (!candles) return noCandles('high/low/close');
      return oscillator(williamsR(candles), 'Williams %R', -50, -20, -80,
        'closing near the top of its recent range',
        'closing near the bottom of its recent range');
    }
    case 'rate-of-change':
      return signed(rateOfChange(closes), 'ROC (12-bar % change)',
        'price is higher than 12 bars ago', 'price is lower than 12 bars ago');
    case 'trix': {
      const t = trix(closes);
      return signed(t.trix, 'TRIX',
        'smoothed momentum pointing up', 'smoothed momentum pointing down',
        { trix: componentOf(t.trix), signal: componentOf(t.signal) });
    }
    case 'ultimate-oscillator': {
      if (!candles) return noCandles('high/low/close');
      return oscillator(ultimateOscillator(candles), 'Ultimate Oscillator', 50, 70, 30,
        'three timeframes stretched high together',
        'three timeframes washed out together');
    }
    case 'awesome-oscillator': {
      if (!candles) return noCandles('high/low');
      return signed(awesomeOscillator(candles), 'Awesome Oscillator',
        'short-term momentum above the longer average',
        'short-term momentum below the longer average');
    }
    case 'stochastic-rsi': {
      const sr = stochasticRsi(closes);
      return oscillator(sr.k, 'Stochastic RSI %K', 50, 80, 20,
        'RSI at the top of its own recent range',
        'RSI at the bottom of its own recent range',
        { k: componentOf(sr.k), d: componentOf(sr.d) });
    }
    case 'chande-momentum-oscillator':
      return signed(chandeMomentumOscillator(closes), 'Chande Momentum Oscillator',
        'up bars dominating the window', 'down bars dominating the window');

    // ---- Volatility (directionless, except band position) ----
    case 'bollinger-bands': {
      const bb = bollingerBands(closes);
      const percentB = componentOf(bb.percentB);
      const bandwidth = componentOf(bb.bandwidth);
      return {
        primary: bb.middle,
        components: {
          middle: componentOf(bb.middle), upper: componentOf(bb.upper),
          lower: componentOf(bb.lower), bandwidth, percentB,
        },
        describe: (last) => {
          const widthText = isNum(bandwidth)
            ? `bandwidth ${fmt(bandwidth)} (${bandwidth === 0 ? 'flat window, bands squeezed onto price' : 'wider = jumpier'})`
            : 'bandwidth not defined';
          if (!isNum(percentB)) {
            return { direction: 'NEUTRAL', text: `Bollinger middle is ${fmt(last.value)}; %B is not defined (flat band), ${widthText}` };
          }
          return {
            direction: percentB > 0.5 ? 'UP' : percentB < 0.5 ? 'DOWN' : 'NEUTRAL',
            text: `price sits at %B ${fmt(percentB)} of the Bollinger band (0 = lower band, 1 = upper band; middle ${fmt(last.value)}), ${widthText}`,
          };
        },
      };
    }
    case 'atr': {
      if (!candles) return noCandles('high/low/close');
      return magnitude(atr(candles), (v) =>
        `ATR is ${fmt(v)} price units — the average bar swings about that much; it says nothing about direction`);
    }
    case 'keltner-channels': {
      if (!candles) return noCandles('high/low/close');
      const kc = keltnerChannels(candles);
      return lineRead(kc.middle, 'the Keltner middle line', {
        middle: componentOf(kc.middle), upper: componentOf(kc.upper), lower: componentOf(kc.lower),
      });
    }
    case 'standard-deviation':
      return magnitude(standardDeviation(closes), (v) =>
        `standard deviation is ${fmt(v)} price units — recent closes spread that far around their average; directionless`);
    case 'historical-volatility':
      return magnitude(historicalVolatility(closes), (v) =>
        `historical volatility is ${fmt(v)}% annualized at the recent pace — backward-looking swing size, not direction`);
    case 'mass-index': {
      if (!candles) return noCandles('high/low');
      return magnitude(massIndex(candles), (v) =>
        `Mass Index is ${fmt(v)}${v >= 27 ? ' — range bulging (volatility expanding)' : ' — no reversal bulge in progress'}; it never says which way`);
    }
    case 'ulcer-index':
      return magnitude(ulcerIndex(closes), (v) =>
        `Ulcer Index is ${fmt(v)} — downside drawdown pain below the recent high (0 = sitting at the high)`);
    case 'choppiness-index': {
      if (!candles) return noCandles('high/low/close');
      return magnitude(choppinessIndex(candles), (v) =>
        `Choppiness Index is ${fmt(v)} — ${v >= 61.8 ? 'sideways chop; trend tools lie here' : v <= 38.2 ? 'moving in a straight line (trending regime)' : 'between chop and trend'}; it does not say up or down`);
    }

    // ---- Volume ----
    case 'vwap': {
      if (!candles) return noCandles('high/low/close/volume');
      return lineRead(vwap(candles), 'VWAP');
    }
    case 'obv': {
      if (!candles) return noCandles('close/volume');
      return slope(obv(candles), 'OBV',
        'rising on the latest bar — volume confirming up closes',
        'falling on the latest bar — volume confirming down closes');
    }
    case 'money-flow-index': {
      if (!candles) return noCandles('high/low/close/volume');
      return oscillator(moneyFlowIndex(candles), 'Money Flow Index', 50, 80, 20,
        'money flow stretched high (volume-backed run-up)',
        'money flow washed out (volume-backed sell-off)');
    }
    case 'chaikin-money-flow': {
      if (!candles) return noCandles('high/low/close/volume');
      return signed(chaikinMoneyFlow(candles), 'Chaikin Money Flow',
        'closes landing near bar highs on volume (buying pressure)',
        'closes landing near bar lows on volume (selling pressure)');
    }
    case 'accumulation-distribution-line': {
      if (!candles) return noCandles('high/low/close/volume');
      return slope(accumulationDistributionLine(candles), 'Accumulation/Distribution line',
        'rising on the latest bar — accumulation', 'falling on the latest bar — distribution');
    }
    case 'chaikin-oscillator': {
      if (!candles) return noCandles('high/low/close/volume');
      return signed(chaikinOscillator(candles), 'Chaikin Oscillator',
        'money-flow momentum pointing up', 'money-flow momentum pointing down');
    }
    case 'force-index': {
      if (!candles) return noCandles('close/volume');
      return signed(forceIndex(candles), 'Force Index',
        'moves carrying volume force upward', 'moves carrying volume force downward');
    }
    case 'ease-of-movement': {
      if (!candles) return noCandles('high/low/volume');
      return signed(easeOfMovement(candles), 'Ease of Movement',
        'price travelling up easily per unit of volume',
        'price travelling down easily per unit of volume');
    }
    case 'volume-oscillator': {
      if (!candles) return noCandles('volume');
      return magnitude(volumeOscillator(candles), (v) =>
        `Volume Oscillator is ${fmt(v)}% — participation ${v > 0 ? 'surging versus its own norm' : v < 0 ? 'drying up versus its own norm' : 'exactly at its norm'}; attention, not direction`);
    }

    // ---- Levels ----
    case 'fibonacci-retracement': {
      if (!isNum(input.swingHigh) || !isNum(input.swingLow)) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs a caller-chosen swing high and swing low; levels are not invented from an unchosen swing',
        };
      }
      const levels = fibonacciRetracement(input.swingHigh, input.swingLow, input.swingDirection ?? 'up');
      if (!levels) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'the supplied swing is invalid (swing high must exceed swing low)',
        };
      }
      const components: Record<string, number | typeof NO_DATA> = {};
      for (const l of levels) components[`level_${l.ratio}`] = l.price;
      const mid = levels.find((l) => l.ratio === 0.5) ?? levels[0];
      return {
        primary: [mid.price], components, timeless: true,
        describe: () => ({
          direction: 'NEUTRAL',
          text: `Fibonacci levels from swing ${fmt(input.swingLow as number)}–${fmt(input.swingHigh as number)}: 38.2% at ${fmt(components['level_0.382'] as number)}, 50% at ${fmt(mid.price)}, 61.8% at ${fmt(components['level_0.618'] as number)} — pause zones, not walls`,
        }),
      };
    }
    case 'pivot-support-resistance': {
      if (!input.prior) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs one prior completed period (high/low/close); pivots are not faked from the current bars',
        };
      }
      const piv = pivotSupportResistance(input.prior);
      if (!piv) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'the supplied prior period is invalid (missing fields or high below low)',
        };
      }
      return {
        primary: [piv.pivot], timeless: true,
        components: { pivot: piv.pivot, r1: piv.r1, r2: piv.r2, r3: piv.r3, s1: piv.s1, s2: piv.s2, s3: piv.s3 },
        describe: (last) => ({
          direction: priceVsLine(latestClose, last.value),
          text: `classic pivot is ${fmt(piv.pivot)} (R1 ${fmt(piv.r1)}, S1 ${fmt(piv.s1)}); ${aboveBelow(latestClose, piv.pivot, 'the pivot')}`,
        }),
      };
    }
    case 'camarilla-pivots': {
      if (!input.prior) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs one prior completed period (high/low/close); levels are not faked from the current bars',
        };
      }
      const cam = camarillaPivots(input.prior);
      if (!cam) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'the supplied prior period is invalid (missing fields or high below low)',
        };
      }
      const components = { r1: cam.r1, r2: cam.r2, r3: cam.r3, r4: cam.r4, s1: cam.s1, s2: cam.s2, s3: cam.s3, s4: cam.s4 };
      // Primary value: the level nearest the latest close (the one price
      // would meet first); without a close, the inner R1/S1 midpoint.
      const nearest = isNum(latestClose)
        ? Object.entries(components).sort(
            (a, b) => Math.abs(a[1] - (latestClose as number)) - Math.abs(b[1] - (latestClose as number)),
          )[0]
        : null;
      return {
        primary: [nearest ? nearest[1] : (cam.r1 + cam.s1) / 2],
        components, timeless: true,
        describe: () => ({
          direction: 'NEUTRAL',
          text: nearest
            ? `nearest Camarilla level to price ${fmt(latestClose as number)} is ${nearest[0].toUpperCase()} at ${fmt(nearest[1])} (R4 ${fmt(cam.r4)}, S4 ${fmt(cam.s4)} are the outer breakout zones)`
            : `Camarilla inner levels R1 ${fmt(cam.r1)} / S1 ${fmt(cam.s1)}, outer R4 ${fmt(cam.r4)} / S4 ${fmt(cam.s4)}`,
        }),
      };
    }
    case 'fibonacci-extension': {
      if (!input.extension) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs caller-chosen swing start, swing end, and pullback end; projections are not invented',
        };
      }
      const levels = fibonacciExtension(
        input.extension.swingStart, input.extension.swingEnd, input.extension.pullbackEnd,
      );
      if (!levels) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'the supplied extension points are degenerate (first leg has no size)',
        };
      }
      const components: Record<string, number | typeof NO_DATA> = {};
      for (const l of levels) components[`level_${l.ratio}`] = l.price;
      const target = levels.find((l) => l.ratio === 1.618) ?? levels[0];
      return {
        primary: [target.price], components, timeless: true,
        describe: () => ({
          direction: 'NEUTRAL',
          text: `Fibonacci extension 161.8% projects to ${fmt(target.price)} (127.2% at ${fmt(components['level_1.272'] as number)}) — watched target zones, not promises`,
        }),
      };
    }
    case 'donchian-channels': {
      if (!candles) return noCandles('high/low');
      const dc = donchianChannels(candles);
      const upper = componentOf(dc.upper);
      const lower = componentOf(dc.lower);
      return {
        primary: dc.middle,
        components: { upper, middle: componentOf(dc.middle), lower },
        describe: (last) => ({
          direction: priceVsLine(latestClose, last.value),
          text: `Donchian channel ${isNum(lower) ? fmt(lower) : 'NO_DATA'}–${isNum(upper) ? fmt(upper) : 'NO_DATA'} with midpoint ${fmt(last.value)}; ${aboveBelow(latestClose, last.value, 'the midpoint')}`,
        }),
      };
    }
    case 'swing-levels': {
      if (!candles) return noCandles('high/low');
      const sw = swingLevels(candles);
      const lastHigh = componentOf(sw.lastSwingHigh);
      const lastLow = componentOf(sw.lastSwingLow);
      // Primary: most recent confirmed swing high, else swing low.
      const primary = isNum(lastHigh) ? sw.lastSwingHigh : sw.lastSwingLow;
      return {
        primary,
        components: { lastSwingHigh: lastHigh, lastSwingLow: lastLow },
        describe: () => {
          if (isNum(lastHigh) && isNum(lastLow) && isNum(latestClose)) {
            const mid = (lastHigh + lastLow) / 2;
            return {
              direction: priceVsLine(latestClose, mid),
              text: `last confirmed swing high ${fmt(lastHigh)}, swing low ${fmt(lastLow)}; price ${fmt(latestClose)} sits ${latestClose > mid ? 'in the upper half' : latestClose < mid ? 'in the lower half' : 'exactly mid-range'} of that structure`,
            };
          }
          return {
            direction: 'NEUTRAL',
            text: `confirmed swing levels so far: high ${isNum(lastHigh) ? fmt(lastHigh) : 'NO_DATA'}, low ${isNum(lastLow) ? fmt(lastLow) : 'NO_DATA'} — not enough structure for a lean`,
          };
        },
      };
    }
    case 'volume-profile': {
      if (!candles) return noCandles('high/low/close/volume');
      const profile = volumeProfile(candles);
      if (!profile) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'volume profile is undefined for this slice (missing/zero volume or flat price range)',
        };
      }
      return {
        primary: [profile.poc], timeless: true,
        components: {
          poc: profile.poc, valueAreaHigh: profile.valueAreaHigh,
          valueAreaLow: profile.valueAreaLow, totalVolume: profile.totalVolume,
        },
        describe: (last) => ({
          direction: priceVsLine(latestClose, last.value),
          text: `Point of Control (heaviest traded price) is ${fmt(profile.poc)}, value area ${fmt(profile.valueAreaLow)}–${fmt(profile.valueAreaHigh)}; ${aboveBelow(latestClose, profile.poc, 'the POC')}`,
        }),
      };
    }
    case 'anchored-vwap': {
      if (!candles) return noCandles('high/low/close/volume');
      if (!isNum(input.anchorIndex)) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs a caller-chosen anchor bar index; the anchor is a judgement call, not guessed',
        };
      }
      return lineRead(anchoredVwap(candles, input.anchorIndex), 'anchored VWAP');
    }

    // ---- Cycle ----
    case 'detrended-price-oscillator':
      return signed(detrendedPriceOscillator(closes), 'DPO',
        'cycle position above trend (value is displaced into the past by construction)',
        'cycle position below trend (value is displaced into the past by construction)');
    case 'fisher-transform': {
      if (!candles) return noCandles('high/low');
      const f = fisherTransform(candles);
      const trigger = componentOf(f.trigger);
      return {
        primary: f.fisher,
        components: { fisher: componentOf(f.fisher), trigger },
        describe: (last) => isNum(trigger)
          ? {
              direction: signDirection(last.value - trigger),
              text: `Fisher Transform is ${fmt(last.value)} versus trigger ${fmt(trigger)} — cycle ${last.value > trigger ? 'turning up' : last.value < trigger ? 'turning down' : 'flat'}`,
            }
          : { direction: 'NEUTRAL', text: `Fisher Transform is ${fmt(last.value)}; trigger not defined yet` },
      };
    }
    case 'center-of-gravity-oscillator': {
      const cg = centerOfGravityOscillator(closes);
      const trigger = componentOf(cg.trigger);
      return {
        primary: cg.cog,
        components: { cog: componentOf(cg.cog), trigger },
        describe: (last) => isNum(trigger)
          ? {
              direction: signDirection(last.value - trigger),
              text: `Center of Gravity is ${fmt(last.value)} versus trigger ${fmt(trigger)} — cycle ${last.value > trigger ? 'turning up' : last.value < trigger ? 'turning down' : 'flat'}`,
            }
          : { direction: 'NEUTRAL', text: `Center of Gravity is ${fmt(last.value)}; trigger not defined yet` },
      };
    }
    case 'inverse-fisher-transform':
      return signed(inverseFisherTransform(closes), 'Inverse Fisher (of RSI)',
        'RSI squeezed to the strong side', 'RSI squeezed to the weak side');

    // ---- Breadth (basket inputs; never faked from one symbol) ----
    case 'advance-decline-line': {
      if (!input.basketCloses) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs a basket of aligned close series; breadth cannot be faked from one symbol',
        };
      }
      return slope(advanceDeclineLine(input.basketCloses), 'Advance/Decline line',
        'rising — broad participation', 'falling — participation narrowing');
    }
    case 'percent-above-moving-average': {
      if (!input.basketCloses) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs a basket of aligned close series; breadth cannot be faked from one symbol',
        };
      }
      return oscillator(percentAboveMovingAverage(input.basketCloses),
        '% of basket above its 50-period average', 50, 80, 20,
        'broad uptrend participation', 'breadth washed out');
    }
    case 'new-highs-new-lows': {
      if (!input.basketCloses) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs a basket of aligned close series with long history; breadth cannot be faked from one symbol',
        };
      }
      return signed(newHighsNewLows(input.basketCloses), 'New highs minus new lows',
        'more symbols breaking out than breaking down',
        'more symbols breaking down than breaking out');
    }
    case 'mcclellan-oscillator': {
      if (!input.netAdvances) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs daily net advances (advancers minus decliners); not faked from one symbol',
        };
      }
      return signed(mcclellanOscillator(input.netAdvances), 'McClellan Oscillator',
        'breadth momentum positive', 'breadth momentum negative');
    }

    // ---- Relative strength vs benchmark ----
    case 'relative-strength-ratio': {
      if (!input.benchmarkCloses) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs aligned benchmark closes; relative strength has no meaning without a benchmark',
        };
      }
      return slope(relativeStrengthRatio(closes, input.benchmarkCloses),
        'Relative strength ratio (asset / benchmark)',
        'rising — outperforming the benchmark', 'falling — underperforming the benchmark');
    }
    case 'rolling-correlation': {
      if (!input.benchmarkCloses) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs aligned benchmark closes; correlation has no meaning without a benchmark',
        };
      }
      return magnitude(rollingCorrelation(closes, input.benchmarkCloses), (v) =>
        `rolling correlation with the benchmark is ${fmt(v)} — ${Math.abs(v) >= 0.7 ? 'moving largely as one' : Math.abs(v) <= 0.3 ? 'largely independent' : 'partly linked'}; no direction in this number`);
    }
    case 'rolling-beta': {
      if (!input.benchmarkCloses) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs aligned benchmark closes; beta has no meaning without a benchmark',
        };
      }
      return magnitude(rollingBeta(closes, input.benchmarkCloses), (v) =>
        `rolling beta is ${fmt(v)} — about ${fmt(Math.abs(v))}x the benchmark's move per 1% benchmark move; a sizing input, not a direction`);
    }
    case 'relative-momentum': {
      if (!input.benchmarkCloses) {
        return {
          primary: empty, components: {},
          describe: () => ({ direction: 'NO_DATA', text: '' }),
          missingInput: 'needs aligned benchmark closes; relative momentum has no meaning without a benchmark',
        };
      }
      return signed(relativeMomentum(closes, input.benchmarkCloses),
        'Relative momentum (percentage points vs benchmark, 20 bars)',
        'beating the benchmark over that stretch',
        'lagging the benchmark over that stretch');
    }

    default: {
      // Unreachable for typed ids; runtime junk is filtered before here.
      const exhaustive: never = id;
      return {
        primary: empty, components: {},
        describe: () => ({ direction: 'NO_DATA', text: '' }),
        missingInput: `unknown indicator id: ${String(exhaustive)}`,
      };
    }
  }
}

// ---------------------------------------------------------------------------
// Main entry points
// ---------------------------------------------------------------------------

function emptyAspectCounts(): Record<ReadingAspect, AspectCounts> {
  const aspects: ReadingAspect[] = [
    'trend', 'momentum', 'volatility', 'volume',
    'levels', 'cycle', 'breadth', 'relative-strength',
  ];
  const out = {} as Record<ReadingAspect, AspectCounts>;
  for (const a of aspects) out[a] = { up: 0, down: 0, neutral: 0, noData: 0 };
  return out;
}

/**
 * Compute Pocket-style analysis readings for the enabled indicators over
 * real candles/closes, plus the overall observe lean with reasons.
 * Observe/prepare only: canExecute is always false, no profit promised.
 */
export function analyzeTrading(input: TradingAnalysisInput): TradingAnalysis {
  const candles = input.candles && input.candles.length > 0 ? input.candles : null;
  const closes: (number | null)[] = candles
    ? candles.map((c) => (c && isNum(c.close) ? c.close : null))
    : [...(input.closes ?? [])];
  const bars = closes.length;
  const latestCloseRaw = lastDefined(closes);
  // A close is only "latest" if it is on the newest bar; an older close
  // with gaps after it must not pose as current price.
  const latestClose =
    latestCloseRaw && latestCloseRaw.index === bars - 1 ? latestCloseRaw.value : null;
  const ctx: Context = { candles, closes, latestClose, bars, input };

  const requested = input.enabledIndicatorIds ?? defaultIndicatorIds();
  const seen = new Set<string>();
  const enabledIds: IndicatorId[] = [];
  const unknownIndicatorIds: string[] = [];
  for (const id of requested) {
    if (seen.has(id)) continue;
    seen.add(id);
    if (indicatorById(id as IndicatorId)) enabledIds.push(id as IndicatorId);
    else unknownIndicatorIds.push(String(id));
  }

  const readings: IndicatorReading[] = enabledIds.map((id) => {
    const entry = indicatorById(id) as NonNullable<ReturnType<typeof indicatorById>>;
    const aspect = aspectOf(entry.category);
    const raw = computeRaw(id, ctx);
    const last = raw.missingInput ? null : lastDefined(raw.primary);
    if (!last) {
      const reason = raw.missingInput
        ?? (bars === 0
          ? 'no bars supplied'
          : bars < entry.minBars
            ? `not enough clean bars yet (needs about ${entry.minBars} at default settings, have ${bars})`
            : 'latest calculation is undefined (gap, flat/degenerate window, or missing field) — NO_DATA, not zero');
      return {
        id, name: entry.name, category: entry.category, aspect,
        status: 'NO_DATA', value: NO_DATA, components: raw.components,
        valueBarIndex: null, barsAgo: null, direction: 'NO_DATA',
        reading: `${ASPECT_LABEL[aspect]}: NO_DATA — ${reason}.`,
        reason, falseSignalWarning: entry.falseSignalWarning,
      };
    }
    const barsAgo = raw.timeless ? 0 : bars - 1 - last.index;
    const { direction, text } = raw.describe(last);
    const stale = barsAgo > 0;
    return {
      id, name: entry.name, category: entry.category, aspect,
      status: 'READY', value: last.value, components: raw.components,
      valueBarIndex: raw.timeless ? null : last.index, barsAgo,
      direction,
      reading: `${ASPECT_LABEL[aspect]}: ${text}.${stale ? ` (Last real value ${barsAgo} bar${barsAgo === 1 ? '' : 's'} ago; newest bar is NO_DATA, so this does not vote.)` : ''}`,
      reason: stale ? `stale: last defined value is ${barsAgo} bar(s) old` : null,
      falseSignalWarning: entry.falseSignalWarning,
    };
  });

  // Vote: fresh directional readings only, one vote each. Volatility and
  // other directionless readings are NEUTRAL by construction and abstain
  // from the up/down count (they still show in reasons when ready).
  let upVotes = 0;
  let downVotes = 0;
  let neutralVotes = 0;
  let staleExcluded = 0;
  const byAspect = emptyAspectCounts();
  const reasons: string[] = [];
  for (const r of readings) {
    if (r.status === 'NO_DATA') {
      byAspect[r.aspect].noData += 1;
      continue;
    }
    if ((r.barsAgo ?? 0) > 0) {
      staleExcluded += 1;
      continue;
    }
    if (r.direction === 'UP') {
      upVotes += 1;
      byAspect[r.aspect].up += 1;
      reasons.push(`${r.name}: up lean — ${r.reading}`);
    } else if (r.direction === 'DOWN') {
      downVotes += 1;
      byAspect[r.aspect].down += 1;
      reasons.push(`${r.name}: down lean — ${r.reading}`);
    } else {
      neutralVotes += 1;
      byAspect[r.aspect].neutral += 1;
    }
  }

  const ready = readings.filter((r) => r.status === 'READY').length;
  const noData = readings.length - ready;
  const freshReady = ready - staleExcluded;

  let lean: AnalysisLean;
  if (readings.length === 0 || freshReady === 0) {
    lean = 'NO_DATA';
    reasons.length = 0;
    reasons.push(
      readings.length === 0
        ? 'No indicators are enabled, so there is nothing to read — NO_DATA, not a neutral market.'
        : `No enabled indicator has a fresh real value over ${bars} bar(s) (${noData} NO_DATA, ${staleExcluded} stale) — NO_DATA, not zero and not neutral.`,
    );
  } else if (upVotes > downVotes) {
    lean = 'UP_LEAN';
  } else if (downVotes > upVotes) {
    lean = 'DOWN_LEAN';
  } else {
    lean = 'NEUTRAL';
    if (upVotes === 0 && downVotes === 0) {
      reasons.push(
        'Fresh readings exist but none carries a direction (volatility/participation/levels only, or all exactly balanced) — NEUTRAL observe, no lean either way.',
      );
    } else {
      reasons.push(
        `Directional readings split evenly (${upVotes} up, ${downVotes} down) — NEUTRAL observe, no lean either way.`,
      );
    }
  }
  if (lean !== 'NO_DATA') {
    reasons.push(
      `Count: ${upVotes} up, ${downVotes} down, ${neutralVotes} neutral/directionless, ${noData} NO_DATA, ${staleExcluded} stale excluded — one vote per fresh directional reading, no weighting, no win-rate claim.`,
    );
  }
  if (unknownIndicatorIds.length > 0) {
    reasons.push(`Unknown indicator id(s) ignored, not guessed: ${unknownIndicatorIds.join(', ')}.`);
  }

  return {
    lean,
    reasons,
    readings,
    unknownIndicatorIds,
    counts: {
      enabled: readings.length, ready, noData,
      upVotes, downVotes, neutralVotes, staleExcluded,
    },
    byAspect,
    barsUsed: bars,
    latestClose: latestClose ?? NO_DATA,
    mode: TRADING_ANALYSIS_GUARD.mode,
    execution: TRADING_ANALYSIS_GUARD.execution,
    canExecute: false,
    profitGuarantee: false,
    disclaimer: TRADING_ANALYSIS_GUARD.disclaimer,
  };
}

/** Convenience: analyze real candles with the enabled indicator ids. */
export function analyzeCandles(
  candles: readonly Candle[],
  enabledIndicatorIds?: readonly IndicatorId[],
  extra: Omit<TradingAnalysisInput, 'candles' | 'closes' | 'enabledIndicatorIds'> = {},
): TradingAnalysis {
  return analyzeTrading({ ...extra, candles, enabledIndicatorIds });
}

/** Convenience: analyze closes only (candle indicators stay NO_DATA). */
export function analyzeCloses(
  closes: readonly (number | null)[],
  enabledIndicatorIds?: readonly IndicatorId[],
  extra: Omit<TradingAnalysisInput, 'candles' | 'closes' | 'enabledIndicatorIds'> = {},
): TradingAnalysis {
  return analyzeTrading({ ...extra, closes, enabledIndicatorIds });
}

// Keep the indicator guard referenced so the two modules cannot drift
// apart silently: analysis inherits the same observe-only posture.
export const TRADING_ANALYSIS_INHERITS_INDICATOR_GUARD =
  TRADING_INDICATOR_GUARD.execution === 'DISABLED' &&
  TRADING_INDICATOR_GUARD.mode === 'OBSERVE_PREPARE_ONLY';
