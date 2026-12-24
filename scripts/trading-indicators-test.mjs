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
];
check('catalog: all 17 indicators present',
  m.INDICATOR_CATALOG.length === 17 &&
  expectedIds.every((id) => m.indicatorById(id) !== null),
  m.INDICATOR_CATALOG.map((e) => e.id).join(','));
check('catalog: ids unique',
  new Set(m.INDICATOR_CATALOG.map((e) => e.id)).size === m.INDICATOR_CATALOG.length);
const categories = new Set(['trend', 'momentum', 'volatility', 'volume', 'support-resistance']);
check('catalog: every entry complete + valid category + helpful 1-10',
  m.INDICATOR_CATALOG.every((e) =>
    e.name && categories.has(e.category) && e.shows.length > 30 &&
    Number.isInteger(e.helpful) && e.helpful >= 1 && e.helpful <= 10 &&
    e.helpfulWhy.length > 20 && e.bestTimeframes.length > 0 &&
    e.falseSignalWarning.length > 30 && typeof e.defaultOn === 'boolean' &&
    e.dataNeeded.length > 0 && e.minBars >= 1 && e.defaultSettings.length > 0));
check('catalog: all five categories represented',
  [...categories].every((c) => m.indicatorsByCategory(c).length > 0));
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

/* ---- Cross-cutting honesty ---- */
check('latestValue: skips nulls, empty/all-null => null',
  m.latestValue([1, null, 3, null]) === 3 &&
  m.latestValue([null, null]) === null && m.latestValue([]) === null);
check('empty input: every series calc returns empty, no crash, no fake',
  m.sma([], 5).length === 0 && m.rsi([], 14).length === 0 &&
  m.bollingerBands([], 20).upper.length === 0 && m.adx([], 14).adx.length === 0 &&
  m.vwap([]).length === 0 && m.obv([]).length === 0 &&
  m.ichimoku([]).tenkan.length === 0 && m.parabolicSar([]).sar.length === 0);
check('invalid period => all null, never throws',
  m.sma([1, 2, 3], 0).every((v) => v === null) &&
  m.ema([1, 2, 3], -1).every((v) => v === null) &&
  m.rsi([1, 2, 3], 1.5).every((v) => v === null));

/* ---- Source honesty scan ---- */
const src = readFileSync(path.join(WORKTREE, 'src/trading-indicators.ts'), 'utf8');
check('source: execution DISABLED + observe/prepare stated',
  /execution: 'DISABLED'/.test(src) && /OBSERVE_PREPARE_ONLY/.test(src));
check('source: no execution/order/wallet machinery',
  !/canExecuteTransaction|placeOrder|submitOrder|signTransaction|privateKey|seedPhrase/i.test(src));
check('source: no profit promise language',
  !/guaranteed profit|will profit|profit guaranteed/i.test(src));

finish(report());
