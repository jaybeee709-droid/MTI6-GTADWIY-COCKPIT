// Lane B trading indicators test.
// Run: node scripts/trading-indicators-test.mjs
// Verifies: catalog completeness/defaults, known-series math for every
// calculation, insufficient/invalid data => null (NO_DATA, never fake 0),
// and the observe/prepare-only guard (execution DISABLED, no profit claim).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const m = await loadBundled('src/trading-indicators.ts', 'trading-indicators-lane-b');
const { check, report } = makeChecks('Trading indicators');

const near = (a, b, eps = 1e-9) => typeof a === 'number' && Math.abs(a - b) <= eps;
const candle = (high, low, close, volume) => ({ high, low, close, volume });
const flatCandles = (n, high = 11, low = 9, close = 10, volume = 100) =>
  Array.from({ length: n }, () => candle(high, low, close, volume));

/* ---- Guard: observe/prepare only ---- */
check('guard: execution DISABLED', m.TRADING_INDICATOR_GUARD.execution === 'DISABLED');
check('guard: observe/prepare mode', m.TRADING_INDICATOR_GUARD.mode === 'OBSERVE_PREPARE_ONLY');
check('guard: no buy/sell execution signal', m.TRADING_INDICATOR_GUARD.emitsBuySellExecutionSignal === false);
check('guard: no profit guarantee', m.TRADING_INDICATOR_GUARD.profitGuarantee === false);
check('guard: disclaimer says not buy/sell + DISABLED',
  /not buy\/sell/.test(m.TRADING_INDICATOR_GUARD.disclaimer) &&
  /DISABLED/.test(m.TRADING_INDICATOR_GUARD.disclaimer));

/* ---- Catalog completeness ---- */
const expectedIds = [
  'bollinger-bands', 'alligator', 'sma', 'ema', 'rsi', 'macd', 'stochastic',
  'atr', 'adx', 'vwap', 'ichimoku', 'fibonacci-retracement',
  'pivot-support-resistance', 'obv', 'cci', 'williams-r', 'parabolic-sar',
  'wma', 'hull-moving-average', 'supertrend', 'aroon', 'vortex-indicator',
  'rate-of-change', 'trix', 'ultimate-oscillator', 'awesome-oscillator',
  'stochastic-rsi', 'chande-momentum-oscillator',
  'keltner-channels', 'standard-deviation', 'historical-volatility',
  'mass-index', 'ulcer-index', 'choppiness-index',
  'money-flow-index', 'chaikin-money-flow', 'accumulation-distribution-line',
  'chaikin-oscillator', 'force-index', 'ease-of-movement', 'volume-oscillator',
  'donchian-channels', 'camarilla-pivots', 'fibonacci-extension',
  'swing-levels', 'volume-profile', 'anchored-vwap',
  'detrended-price-oscillator', 'fisher-transform',
  'center-of-gravity-oscillator', 'inverse-fisher-transform',
  'advance-decline-line', 'percent-above-moving-average',
  'new-highs-new-lows', 'mcclellan-oscillator',
  'relative-strength-ratio', 'rolling-correlation', 'rolling-beta',
  'relative-momentum',
];
check('catalog: all 59 indicators present',
  m.INDICATOR_CATALOG.length === 59 &&
  expectedIds.length === 59 &&
  expectedIds.every((id) => m.indicatorById(id) !== null),
  m.INDICATOR_CATALOG.map((e) => e.id).join(','));
check('catalog: ids unique',
  new Set(m.INDICATOR_CATALOG.map((e) => e.id)).size === m.INDICATOR_CATALOG.length);
const categories = new Set([
  'trend', 'momentum', 'volatility', 'volume', 'support-resistance',
  'cycle', 'breadth', 'relative-strength',
]);
check('catalog: every entry complete + valid category + helpful 1-10',
  m.INDICATOR_CATALOG.every((e) =>
    e.name && categories.has(e.category) && e.shows.length > 30 &&
    Number.isInteger(e.helpful) && e.helpful >= 1 && e.helpful <= 10 &&
    e.helpfulWhy.length > 20 && e.bestTimeframes.length > 0 &&
    e.falseSignalWarning.length > 30 && typeof e.defaultOn === 'boolean' &&
    e.dataNeeded.length > 0 && e.minBars >= 1 && e.defaultSettings.length > 0));
check('catalog: all eight categories represented',
  [...categories].every((c) => m.indicatorsByCategory(c).length > 0) &&
  JSON.stringify(m.INDICATOR_CATEGORIES) === JSON.stringify([...categories]));
check('catalog: every category filled full (exact counts)',
  JSON.stringify(m.indicatorCategoryCounts()) === JSON.stringify({
    trend: 11, momentum: 11, volatility: 8, volume: 9,
    'support-resistance': 8, cycle: 4, breadth: 4, 'relative-strength': 4,
  }),
  JSON.stringify(m.indicatorCategoryCounts()));
check('catalog: every entry has a real exported calculation',
  m.INDICATOR_CATALOG.every((e) =>
    typeof m[m.INDICATOR_CALCULATIONS[e.id]] === 'function') &&
  Object.keys(m.INDICATOR_CALCULATIONS).length === 59);
check('catalog: Bollinger is volatility, Alligator is trend',
  m.indicatorById('bollinger-bands').category === 'volatility' &&
  m.indicatorById('alligator').category === 'trend');
check('catalog: defaults ON exactly Bollinger+Alligator+EMA+RSI+volume(OBV)',
  JSON.stringify([...m.defaultIndicatorIds()].sort()) ===
  JSON.stringify(['alligator', 'bollinger-bands', 'ema', 'obv', 'rsi']));
check('catalog: unknown id => null', m.indicatorById('nope') === null);

/* ---- SMA / EMA known series ---- */
const sma5 = m.sma([1, 2, 3, 4, 5], 3);
check('sma: null until period, then means',
  sma5[0] === null && sma5[1] === null && near(sma5[2], 2) && near(sma5[4], 4));
const ema3 = m.ema([1, 2, 3, 4, 5], 3); // seed 2, k=0.5 => 3, 4
check('ema: SMA seed then exponential steps',
  ema3[1] === null && near(ema3[2], 2) && near(ema3[3], 3) && near(ema3[4], 4));
check('sma/ema: insufficient data all null, never 0',
  m.sma([5, 6], 20).every((v) => v === null) &&
  m.ema([5, 6], 20).every((v) => v === null));
check('sma: gap poisons only its window',
  (() => { const s = m.sma([1, 2, null, 4, 5, 6], 3);
    return s[2] === null && s[3] === null && s[4] === null && near(s[5], 5); })());
check('ema: gap restarts seeding (no bridging)',
  (() => { const s = m.ema([1, 2, 3, null, 10, 10, 10], 3);
    return near(s[2], 2) && s[3] === null && s[4] === null && s[5] === null && near(s[6], 10); })());

/* ---- Bollinger Bands: classic [2,4,4,4,5,5,7,9] mean 5, sd 2 ---- */
const bb = m.bollingerBands([2, 4, 4, 4, 5, 5, 7, 9], 8, 2);
check('bollinger: middle/upper/lower known values',
  near(bb.middle[7], 5) && near(bb.upper[7], 9) && near(bb.lower[7], 1));
check('bollinger: percentB at upper band = 1, bandwidth = 8/5',
  near(bb.percentB[7], 1) && near(bb.bandwidth[7], 1.6));
check('bollinger: insufficient => null bands',
  m.bollingerBands([1, 2, 3], 20).upper.every((v) => v === null));
const bbFlat = m.bollingerBands([10, 10, 10, 10], 4, 2);
check('bollinger: flat window bandwidth is measured 0, percentB null (no fake)',
  bbFlat.bandwidth[3] === 0 && bbFlat.percentB[3] === null &&
  near(bbFlat.upper[3], 10) && near(bbFlat.lower[3], 10));

/* ---- Alligator: constant median => lines at price after seed+shift ---- */
const gator = m.alligator(flatCandles(30));
check('alligator: lips/teeth/jaw first values at bars 7/12/20',
  gator.lips[6] === null && near(gator.lips[7], 10) &&
  gator.teeth[11] === null && near(gator.teeth[12], 10) &&
  gator.jaw[19] === null && near(gator.jaw[20], 10));
check('alligator: insufficient => all null',
  m.alligator(flatCandles(5)).jaw.every((v) => v === null));

/* ---- RSI ---- */
check('rsi: all gains => 100, all losses => 0',
  m.rsi([1, 2, 3, 4], 3)[3] === 100 && m.rsi([4, 3, 2, 1], 3)[3] === 0);
const rsiMixed = m.rsi([10, 11, 10, 11], 2); // 50 then Wilder => 75
check('rsi: Wilder mixed series 50 -> 75',
  rsiMixed[1] === null && near(rsiMixed[2], 50) && near(rsiMixed[3], 75));
check('rsi: flat series => null, never fake 50',
  m.rsi([10, 10, 10, 10, 10], 3).every((v) => v === null));
check('rsi: insufficient => null', m.rsi([1, 2], 14).every((v) => v === null));

/* ---- MACD small: fast2 slow3 signal2 on linear rise => macd 0.5 ---- */
const macdSmall = m.macd([1, 2, 3, 4, 5, 6], 2, 3, 2);
check('macd: line/signal/histogram known values',
  macdSmall.macd[1] === null && near(macdSmall.macd[2], 0.5) &&
  macdSmall.signal[2] === null && near(macdSmall.signal[3], 0.5) &&
  near(macdSmall.histogram[3], 0));
check('macd: insufficient at defaults => null',
  m.macd([1, 2, 3]).macd.every((v) => v === null));

/* ---- Stochastic / Williams %R ---- */
const rangeCandles = [candle(10, 8, 9), candle(12, 9, 11), candle(11, 10, 11)];
const stoch = m.stochastic(rangeCandles, 3, 1);
check('stochastic: %K = 75 known value', stoch.k[1] === null && near(stoch.k[2], 75));
check('williams-r: -25 known value (stochastic mirror)',
  near(m.williamsR(rangeCandles, 3)[2], -25));
check('stochastic/williams: flat range => null, never fake middle',
  m.stochastic(flatCandles(20, 10, 10, 10), 14).k.every((v) => v === null) &&
  m.williamsR(flatCandles(20, 10, 10, 10), 14).every((v) => v === null));

/* ---- ATR / true range ---- */
const atrCandles = [candle(10, 10, 10), candle(12, 9, 11), candle(13, 10, 12)];
check('trueRange: first null, then 3,3',
  m.trueRange(atrCandles)[0] === null &&
  near(m.trueRange(atrCandles)[1], 3) && near(m.trueRange(atrCandles)[2], 3));
check('atr: period2 first value = 3 at bar 2',
  m.atr(atrCandles, 2)[1] === null && near(m.atr(atrCandles, 2)[2], 3));
check('atr: insufficient => null', m.atr(atrCandles, 14).every((v) => v === null));

/* ---- ADX: steady uptrend => +DI dominant, ADX high; flat => null ---- */
const upCandles = Array.from({ length: 60 }, (_, i) =>
  candle(11 + i, 9 + i, 10.5 + i, 100));
const adxUp = m.adx(upCandles, 14);
check('adx: +DI > -DI and ADX strong in steady uptrend',
  adxUp.plusDI[59] > adxUp.minusDI[59] && adxUp.adx[59] > 50,
  JSON.stringify({ p: adxUp.plusDI[59], mn: adxUp.minusDI[59], adx: adxUp.adx[59] }));
check('adx: null before warmup completes',
  adxUp.adx[25] === null && adxUp.plusDI[13] === null);
check('adx: flat candles => DI/ADX null, never fake 0 trend',
  m.adx(flatCandles(60), 14).adx.every((v) => v === null));

/* ---- VWAP / OBV / volume ---- */
const vwapCandles = [candle(10, 10, 10, 1), candle(20, 20, 20, 3)];
check('vwap: volume-weighted known value 17.5',
  near(m.vwap(vwapCandles)[0], 10) && near(m.vwap(vwapCandles)[1], 17.5));
check('vwap: zero volume => null; missing volume poisons rest of session',
  m.vwap([candle(10, 10, 10, 0)])[0] === null &&
  m.vwap([candle(10, 10, 10, 5), candle(10, 10, 10), candle(10, 10, 10, 5)])
    .slice(1).every((v) => v === null));
const obvCandles = [
  candle(10, 10, 10, 100), candle(11, 11, 11, 50),
  candle(10, 10, 10, 30), candle(10, 10, 10, 999),
];
const obvOut = m.obv(obvCandles);
check('obv: null anchor, +50 up, -30 down, unchanged adds nothing',
  obvOut[0] === null && obvOut[1] === 50 && obvOut[2] === 20 && obvOut[3] === 20);
check('volume: missing stays null, real 0 stays 0',
  m.volumeSeries([candle(1, 1, 1, 0), candle(1, 1, 1)])[0] === 0 &&
  m.volumeSeries([candle(1, 1, 1)])[0] === null);

/* ---- CCI: TPs 10,10,13 => +100 ---- */
const cciCandles = [candle(10, 10, 10), candle(10, 10, 10), candle(13, 13, 13)];
check('cci: known value +100', near(m.cci(cciCandles, 3)[2], 100));
check('cci: flat => null', m.cci(flatCandles(25), 20).every((v) => v === null));

/* ---- Ichimoku constant range ---- */
const ichi = m.ichimoku(flatCandles(90));
check('ichimoku: tenkan/kijun at midpoint 10 after warmup',
  ichi.tenkan[7] === null && near(ichi.tenkan[8], 10) &&
  ichi.kijun[24] === null && near(ichi.kijun[25], 10));
check('ichimoku: cloud displaced 26 (senkouA bar51, senkouB bar77)',
  ichi.senkouA[50] === null && near(ichi.senkouA[51], 10) &&
  ichi.senkouB[76] === null && near(ichi.senkouB[77], 10));
check('ichimoku: chikou is close 26 ahead, null past the end',
  near(ichi.chikou[0], 10) && ichi.chikou[89] === null);

/* ---- Fibonacci / pivots ---- */
const fib = m.fibonacciRetracement(200, 100);
check('fibonacci: 0/50/61.8/100 levels known',
  near(fib[0].price, 200) && near(fib[3].price, 150) &&
  near(fib[4].price, 138.2) && near(fib[6].price, 100));
check('fibonacci: down direction steps up from low',
  near(m.fibonacciRetracement(200, 100, 'down')[3].price, 150) &&
  near(m.fibonacciRetracement(200, 100, 'down')[0].price, 100));
check('fibonacci: invalid swing => null NO_DATA',
  m.fibonacciRetracement(100, 100) === null &&
  m.fibonacciRetracement(NaN, 100) === null);
const piv = m.pivotPoints({ high: 110, low: 90, close: 100 });
check('pivots: classic known levels',
  near(piv.pivot, 100) && near(piv.r1, 110) && near(piv.s1, 90) &&
  near(piv.r2, 120) && near(piv.s2, 80) && near(piv.r3, 130) && near(piv.s3, 70));
check('pivots: invalid prior => null',
  m.pivotPoints({ high: null, low: 90, close: 100 }) === null &&
  m.pivotSupportResistance({ high: 80, low: 90, close: 85 }) === null);

/* ---- Parabolic SAR ---- */
const sarUp = m.parabolicSar(upCandles.slice(0, 20));
check('sar: null first bar, then dots below price in uptrend',
  sarUp.sar[0] === null && sarUp.trend[1] === 'up' &&
  sarUp.sar.slice(1).every((v, i) => v !== null && v < upCandles[i + 1].low + 2));
const sarDownCandles = Array.from({ length: 20 }, (_, i) =>
  candle(30 - i, 28 - i, 28.5 - i, 100));
const sarDown = m.parabolicSar(sarDownCandles);
check('sar: downtrend mode with dots above price',
  sarDown.trend[5] === 'down' && sarDown.sar[5] > sarDownCandles[5].high - 2);
check('sar: single candle => all null',
  m.parabolicSar([candle(10, 9, 10)]).sar.every((v) => v === null));

/* ---- Trend filled: WMA / Hull / Supertrend / Aroon / Vortex ---- */
check('wma: linear weights known value 14/6',
  near(m.wma([1, 2, 3], 3)[2], 14 / 6) && m.wma([1, 2], 3)[1] === null);
check('hull: constant series stays at price, insufficient null',
  near(m.latestValue(m.hullMovingAverage(Array(30).fill(10), 20)), 10) &&
  m.hullMovingAverage([1, 2, 3], 20).every((v) => v === null));
const stUp = m.supertrend(upCandles);
const stDown = m.supertrend(sarDownCandles.concat(sarDownCandles));
check('supertrend: up mode line below close, down mode above, warmup null',
  stUp.direction[59] === 'up' && stUp.line[59] < upCandles[59].close &&
  stDown.direction[39] === 'down' &&
  m.supertrend(upCandles.slice(0, 5)).line.every((v) => v === null));
const aroonUp = m.aroon(upCandles, 25);
check('aroon: fresh high => up 100, down 0, oscillator 100; warmup null',
  aroonUp.up[59] === 100 && aroonUp.down[59] === 0 &&
  aroonUp.oscillator[59] === 100 && aroonUp.up[24] === null);
const vortexFlat = m.vortexIndicator(flatCandles(30), 14);
check('vortex: flat range plus=minus=1; uptrend plus dominates',
  near(vortexFlat.plus[29], 1) && near(vortexFlat.minus[29], 1) &&
  m.vortexIndicator(upCandles, 14).plus[59] >
    m.vortexIndicator(upCandles, 14).minus[59]);

/* ---- Momentum filled: ROC / TRIX / Ultimate / Awesome / StochRSI / CMO ---- */
check('roc: +10% known, zero base => null',
  near(m.rateOfChange([100, 110], 1)[1], 10) &&
  m.rateOfChange([0, 110], 1)[1] === null);
check('trix: flat => measured 0 after warmup; rising => positive',
  near(m.latestValue(m.trix(Array(80).fill(10)).trix), 0) &&
  m.latestValue(m.trix(Array.from({ length: 80 }, (_, i) => 100 + i)).trix) > 0);
const ultCandles = Array.from({ length: 40 }, (_, i) => candle(i + 2, i + 1, i + 2, 100));
check('ultimate: close at high every bar => 100; warmup null',
  near(m.ultimateOscillator(ultCandles)[39], 100) &&
  m.ultimateOscillator(ultCandles)[27] === null);
check('awesome: flat median => 0; rising => positive',
  near(m.awesomeOscillator(flatCandles(40))[39], 0) &&
  m.awesomeOscillator(upCandles)[59] > 0);
const waveCloses = Array.from({ length: 90 }, (_, i) => 100 + 10 * Math.sin(i / 3) + i * 0.1);
const stochRsiOut = m.stochasticRsi(waveCloses);
check('stochastic-rsi: bounded 0-100 when defined; flat closes => all null',
  stochRsiOut.k.some((v) => v !== null) &&
  stochRsiOut.k.every((v) => v === null || (v >= 0 && v <= 100)) &&
  m.stochasticRsi(Array(60).fill(10)).k.every((v) => v === null));
check('cmo: all gains => +100; flat => null, never fake 0',
  m.chandeMomentumOscillator([1, 2, 3, 4], 3)[3] === 100 &&
  m.chandeMomentumOscillator([10, 10, 10, 10], 3).every((v) => v === null));

/* ---- Volatility filled ---- */
const keltnerFlat = m.keltnerChannels(flatCandles(30));
check('keltner: flat => middle 10, bands 14/6 (ATR 2 x2)',
  near(keltnerFlat.middle[29], 10) && near(keltnerFlat.upper[29], 14) &&
  near(keltnerFlat.lower[29], 6) && keltnerFlat.middle[10] === null);
check('stdev: classic series = 2; flat = measured 0',
  near(m.standardDeviation([2, 4, 4, 4, 5, 5, 7, 9], 8)[7], 2) &&
  m.standardDeviation([10, 10, 10], 3)[2] === 0);
check('histvol: known log-return value; flat = 0; insufficient null',
  near(m.historicalVolatility([100, 110, 100], 2)[2],
    Math.SQRT2 * Math.log(1.1) * Math.sqrt(252) * 100) &&
  m.historicalVolatility(Array(30).fill(10))[29] === 0 &&
  m.historicalVolatility([100, 101], 20).every((v) => v === null));
check('mass-index: constant range => 25 after warmup',
  near(m.massIndex(flatCandles(60))[59], 25) &&
  m.massIndex(flatCandles(10)).every((v) => v === null));
check('ulcer: [100,90] period2 = sqrt(50); constant = 0',
  near(m.ulcerIndex([100, 90], 2)[1], Math.sqrt(50)) &&
  m.ulcerIndex([10, 10, 10], 3)[2] === 0);
check('choppiness: flat = 100 (pure chop); straight trend < 38.2',
  near(m.choppinessIndex(flatCandles(30), 14)[29], 100) &&
  m.choppinessIndex(upCandles, 14)[59] < 38.2);

/* ---- Volume filled ---- */
check('mfi: rising typical price => 100; flat => null',
  m.moneyFlowIndex(upCandles, 14)[59] === 100 &&
  m.moneyFlowIndex(flatCandles(30), 14).every((v) => v === null));
check('cmf: closes at high => +1, at low => -1',
  near(m.chaikinMoneyFlow(Array.from({ length: 25 }, () => candle(11, 9, 11, 100)))[24], 1) &&
  near(m.chaikinMoneyFlow(Array.from({ length: 25 }, () => candle(11, 9, 9, 100)))[24], -1));
const adlOut = m.accumulationDistributionLine(
  Array.from({ length: 3 }, () => candle(11, 9, 11, 100)));
check('a/d line: null anchor then +100 per bar; zero-range bar breaks segment',
  adlOut[0] === null && adlOut[1] === 100 && adlOut[2] === 200 &&
  m.accumulationDistributionLine(
    [candle(11, 9, 11, 100), candle(10, 10, 10, 100), candle(11, 9, 11, 100)])
    .every((v) => v === null));
check('chaikin oscillator: rising A/D => positive; insufficient null',
  m.latestValue(m.chaikinOscillator(
    Array.from({ length: 40 }, () => candle(11, 9, 11, 100)))) > 0 &&
  m.chaikinOscillator(flatCandles(5)).every((v) => v === null));
check('force index: +1 close x100 volume => 100 after seed',
  near(m.forceIndex(upCandles, 13)[13], 100));
const eomCandles = Array.from({ length: 20 }, (_, i) =>
  candle(11 + i, 9 + i, 10 + i, 10000));
check('ease of movement: known value 2; zero volume => null',
  near(m.easeOfMovement(eomCandles, 14)[19], 2) &&
  m.easeOfMovement(eomCandles.map((c) => ({ ...c, volume: 0 })), 14)
    .every((v) => v === null));
check('volume oscillator: constant volume => 0; zero volume => null',
  near(m.volumeOscillator(flatCandles(40))[39], 0) &&
  m.volumeOscillator(flatCandles(40, 11, 9, 10, 0)).every((v) => v === null));

/* ---- Support/resistance filled ---- */
const donch = m.donchianChannels(rangeCandles, 3);
check('donchian: upper 12 lower 8 middle 10; warmup null',
  donch.upper[2] === 12 && donch.lower[2] === 8 && donch.middle[2] === 10 &&
  donch.upper[1] === null);
const cam = m.camarillaPivots({ high: 110, low: 90, close: 100 });
check('camarilla: R4 111 S4 89 R1 known; invalid => null',
  near(cam.r4, 111) && near(cam.s4, 89) && near(cam.r1, 100 + 22 / 12) &&
  m.camarillaPivots({ high: null, low: 90, close: 100 }) === null);
const fibExt = m.fibonacciExtension(100, 200, 150);
check('fib extension: 1.618 level = 311.8; degenerate leg => null',
  near(fibExt[3].price, 311.8) && m.fibonacciExtension(100, 100, 90) === null);
const swingCandles = [1, 2, 5, 2, 1, 2, 1].map((h) => candle(h, 0, h, 100));
const swings = m.swingLevels(swingCandles, 2);
check('swing levels: stamped at confirmation bar, never backdated',
  swings.swingHigh[2] === null && swings.swingHigh[4] === 5 &&
  swings.lastSwingHigh[3] === null && swings.lastSwingHigh[4] === 5 &&
  swings.lastSwingHigh[6] === 5);
const profile = m.volumeProfile(
  [candle(10, 10, 10, 100), candle(20, 20, 20, 300), candle(15, 15, 15, 100)], 10);
check('volume profile: POC at heaviest price, value area spans it',
  near(profile.poc, 19.5) && near(profile.valueAreaLow, 15) &&
  near(profile.valueAreaHigh, 20) && profile.totalVolume === 500);
check('volume profile: missing volume or flat price => null NO_DATA',
  m.volumeProfile([candle(10, 10, 10), candle(20, 20, 20, 5)]) === null &&
  m.volumeProfile([candle(10, 10, 10, 5), candle(10, 10, 10, 5)]) === null);
const anchored = m.anchoredVwap(
  [candle(99, 99, 99, 999), candle(10, 10, 10, 1), candle(20, 20, 20, 3)], 1);
check('anchored vwap: null before anchor, then 10 -> 17.5; bad anchor all null',
  anchored[0] === null && near(anchored[1], 10) && near(anchored[2], 17.5) &&
  m.anchoredVwap(vwapCandles, 99).every((v) => v === null));

/* ---- Cycle ---- */
const dpoOut = m.detrendedPriceOscillator([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 4);
check('dpo: known first value -1.5; newest bars null by construction',
  near(dpoOut[0], -1.5) && dpoOut[9] === null && dpoOut[8] === null);
const fisherOut = m.fisherTransform(upCandles, 10);
check('fisher: finite after warmup, trigger is prior fisher; flat range null',
  typeof fisherOut.fisher[59] === 'number' &&
  fisherOut.trigger[59] === fisherOut.fisher[58] &&
  m.fisherTransform(flatCandles(30, 10, 10, 10), 10).fisher
    .every((v) => v === null));
check('center of gravity: constant 10 period10 => -5.5',
  near(m.centerOfGravityOscillator(Array(20).fill(10), 10).cog[19], -5.5));
check('inverse fisher: relentless rise => near +1; flat => null',
  m.latestValue(m.inverseFisherTransform(
    Array.from({ length: 60 }, (_, i) => 100 + i))) > 0.99 &&
  m.inverseFisherTransform(Array(60).fill(10)).every((v) => v === null));

/* ---- Breadth (basket inputs, partial basket = NO_DATA) ---- */
const adLine = m.advanceDeclineLine([[1, 2, 3], [1, 1, 0], [3, 2, 1]]);
check('advance/decline: null anchors, then net -1 cumulative',
  adLine[0] === null && adLine[1] === null && adLine[2] === -1);
check('advance/decline: a missing symbol breaks the cumulative',
  JSON.stringify(m.advanceDeclineLine(
    [[1, null, 3, 4, 5], [1, 2, 3, 4, 5]])) ===
  JSON.stringify([null, null, null, null, 2]));
check('breadth: empty/misaligned basket => no fabricated series',
  m.advanceDeclineLine([]).length === 0 &&
  m.percentAboveMovingAverage([[1, 2], [1]]).length === 0);
check('% above MA: one of two above => 50; warmup null',
  m.percentAboveMovingAverage([[1, 2, 3, 4], [4, 3, 2, 1]], 2)[1] === 50 &&
  m.percentAboveMovingAverage([[1, 2, 3, 4], [4, 3, 2, 1]], 2)[0] === null);
check('new highs-lows: net 0 measured (high+low cancel); lone high => 1',
  m.newHighsNewLows([[1, 2, 3], [3, 2, 1], [1, 3, 2]], 2)[2] === 0 &&
  m.newHighsNewLows([[1, 2, 3]], 2)[2] === 1 &&
  m.newHighsNewLows([[1, 2, 3]], 2)[1] === null);
check('mcclellan: constant net advances => 0; insufficient null',
  near(m.latestValue(m.mcclellanOscillator(Array(60).fill(10))), 0) &&
  m.mcclellanOscillator([1, 2, 3]).every((v) => v === null));

/* ---- Relative strength vs benchmark ---- */
check('rs ratio: 110/100 = 1.1; zero benchmark and mismatch => null',
  near(m.relativeStrengthRatio([110], [100])[0], 1.1) &&
  m.relativeStrengthRatio([110], [0])[0] === null &&
  m.relativeStrengthRatio([1, 2], [1]).every((v) => v === null));
const benchCloses = [100, 110, 99, 108.9];
const asset2x = [100, 120, 96, 115.2];
check('correlation/beta: 2x asset => correlation 1, beta 2',
  near(m.rollingCorrelation(asset2x, benchCloses, 3)[3], 1) &&
  near(m.rollingBeta(asset2x, benchCloses, 3)[3], 2));
check('correlation/beta: flat benchmark => null, never fake',
  m.rollingCorrelation(asset2x, [100, 100, 100, 100], 3)
    .every((v) => v === null) &&
  m.rollingBeta(asset2x, [100, 100, 100, 100], 3).every((v) => v === null));
check('relative momentum: +20% vs +10% => +10 points',
  near(m.relativeMomentum([100, 120], [100, 110], 1)[1], 10));

/* ---- Cross-cutting honesty ---- */
check('latestValue: skips nulls, empty/all-null => null',
  m.latestValue([1, null, 3, null]) === 3 &&
  m.latestValue([null, null]) === null && m.latestValue([]) === null);
check('empty input: every series calc returns empty, no crash, no fake',
  m.sma([], 5).length === 0 && m.rsi([], 14).length === 0 &&
  m.bollingerBands([], 20).upper.length === 0 && m.adx([], 14).adx.length === 0 &&
  m.vwap([]).length === 0 && m.obv([]).length === 0 &&
  m.ichimoku([]).tenkan.length === 0 && m.parabolicSar([]).sar.length === 0 &&
  m.supertrend([]).line.length === 0 && m.aroon([]).up.length === 0 &&
  m.keltnerChannels([]).upper.length === 0 && m.donchianChannels([]).upper.length === 0 &&
  m.swingLevels([]).swingHigh.length === 0 && m.volumeProfile([]) === null &&
  m.fisherTransform([]).fisher.length === 0 &&
  m.advanceDeclineLine([[]]).length === 0 &&
  m.relativeStrengthRatio([], []).length === 0);
check('invalid period => all null, never throws',
  m.sma([1, 2, 3], 0).every((v) => v === null) &&
  m.ema([1, 2, 3], -1).every((v) => v === null) &&
  m.rsi([1, 2, 3], 1.5).every((v) => v === null) &&
  m.wma([1, 2, 3], 0).every((v) => v === null) &&
  m.supertrend(upCandles, 0).line.every((v) => v === null) &&
  m.moneyFlowIndex(upCandles, -2).every((v) => v === null) &&
  m.rollingBeta(asset2x, benchCloses, 1).every((v) => v === null));

/* ---- Source honesty scan ---- */
const src = readFileSync(path.join(WORKTREE, 'src/trading-indicators.ts'), 'utf8');
check('source: execution DISABLED + observe/prepare stated',
  /execution: 'DISABLED'/.test(src) && /OBSERVE_PREPARE_ONLY/.test(src));
check('source: no execution/order/wallet machinery',
  !/canExecuteTransaction|placeOrder|submitOrder|signTransaction|privateKey|seedPhrase/i.test(src));
check('source: no profit promise language',
  !/guaranteed profit|will profit|profit guaranteed/i.test(src));

finish(report());
