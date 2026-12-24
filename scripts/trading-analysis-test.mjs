// Lane A trading analysis test.
// Run: node scripts/trading-analysis-test.mjs
// Verifies: Pocket-style readings from real candles/closes via
// trading-indicators.ts, latest value or NO_DATA (never fake 0),
// plain trend/momentum/volatility/volume readings, overall observe
// lean UP_LEAN/DOWN_LEAN/NEUTRAL/NO_DATA with reasons, and the
// observe/prepare-only guard (canExecute false, no profit promise).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { loadBundled, makeChecks, finish, WORKTREE } from './workforce-test-helpers.mjs';

const m = await loadBundled('src/trading-analysis.ts', 'trading-analysis-lane-a');
const { check, report } = makeChecks('Trading analysis');

const candle = (high, low, close, volume = 100) => ({ high, low, close, volume });
const upCandles = Array.from({ length: 90 }, (_, i) =>
  candle(101 + i, 99 + i, 100.5 + i, 100 + i));
const downCandles = Array.from({ length: 90 }, (_, i) =>
  candle(191 - i, 189 - i, 190.5 - i, 100 + i));
const flatCandles = Array.from({ length: 60 }, () => candle(11, 9, 10, 100));
const byId = (analysis, id) => analysis.readings.find((r) => r.id === id);

/* ---- Guard: observe/prepare only ---- */
check('guard: execution DISABLED, observe/prepare mode',
  m.TRADING_ANALYSIS_GUARD.execution === 'DISABLED' &&
  m.TRADING_ANALYSIS_GUARD.mode === 'OBSERVE_PREPARE_ONLY');
check('guard: canExecute false everywhere, no buy/sell signal, no profit promise',
  m.TRADING_ANALYSIS_GUARD.canExecute === false &&
  m.canExecuteAnalysis() === false &&
  m.TRADING_ANALYSIS_GUARD.emitsBuySellExecutionSignal === false &&
  m.TRADING_ANALYSIS_GUARD.profitGuarantee === false &&
  /not a buy\/sell instruction/.test(m.TRADING_ANALYSIS_GUARD.disclaimer) &&
  /DISABLED/.test(m.TRADING_ANALYSIS_GUARD.disclaimer));
check('guard: inherits the indicator guard posture',
  m.TRADING_ANALYSIS_INHERITS_INDICATOR_GUARD === true);

/* ---- Rising candles, default enabled set => UP_LEAN with reasons ---- */
const up = m.analyzeCandles(upCandles);
check('up: default set is Bollinger+Alligator+EMA+RSI+OBV',
  JSON.stringify(up.readings.map((r) => r.id).sort()) ===
  JSON.stringify(['alligator', 'bollinger-bands', 'ema', 'obv', 'rsi']));
check('up: lean UP_LEAN, canExecute false, execution DISABLED',
  up.lean === 'UP_LEAN' && up.canExecute === false &&
  up.execution === 'DISABLED' && up.profitGuarantee === false,
  JSON.stringify({ lean: up.lean, counts: up.counts }));
check('up: every reading READY with a real numeric latest value',
  up.readings.every((r) => r.status === 'READY' &&
    typeof r.value === 'number' && Number.isFinite(r.value) &&
    r.barsAgo === 0 && r.reason === null));
check('up: plain readings carry their family label',
  /^Volatility:/.test(byId(up, 'bollinger-bands').reading) &&
  /^Trend:/.test(byId(up, 'alligator').reading) &&
  /^Trend:/.test(byId(up, 'ema').reading) &&
  /^Momentum:/.test(byId(up, 'rsi').reading) &&
  /^Volume:/.test(byId(up, 'obv').reading));
check('up: RSI stretched high, EMA below price, votes counted honestly',
  byId(up, 'rsi').value > 70 && byId(up, 'ema').direction === 'UP' &&
  up.counts.upVotes > up.counts.downVotes && up.counts.noData === 0 &&
  up.byAspect.trend.up >= 2 && up.byAspect.momentum.up === 1 &&
  up.byAspect.volume.up === 1);
check('up: reasons name the voting readings and the count',
  up.reasons.some((r) => /EMA.*up lean/.test(r)) &&
  up.reasons.some((r) => /^Count: \d+ up, \d+ down/.test(r)) &&
  up.latestClose === 189.5 && up.barsUsed === 90);

/* ---- Falling candles => DOWN_LEAN ---- */
const down = m.analyzeCandles(downCandles);
check('down: lean DOWN_LEAN with down votes beating up votes',
  down.lean === 'DOWN_LEAN' && down.counts.downVotes > down.counts.upVotes &&
  byId(down, 'rsi').value < 30 && byId(down, 'ema').direction === 'DOWN',
  JSON.stringify({ lean: down.lean, counts: down.counts }));

/* ---- Empty / insufficient data => NO_DATA, never fake 0 or NEUTRAL ---- */
const empty = m.analyzeTrading({ candles: [], enabledIndicatorIds: ['ema', 'rsi'] });
check('empty: lean NO_DATA, values are NO_DATA string, never 0',
  empty.lean === 'NO_DATA' &&
  empty.readings.every((r) => r.status === 'NO_DATA' &&
    r.value === 'NO_DATA' && r.direction === 'NO_DATA' && r.reason) &&
  empty.latestClose === 'NO_DATA' &&
  empty.reasons.some((r) => /NO_DATA, not zero and not neutral/.test(r)));
const short = m.analyzeCandles(upCandles.slice(0, 3), ['ema', 'rsi', 'atr']);
check('short: insufficient bars => NO_DATA with the bar count reason',
  short.lean === 'NO_DATA' &&
  short.readings.every((r) => r.value === 'NO_DATA') &&
  /not enough clean bars/.test(byId(short, 'ema').reason));
const noneEnabled = m.analyzeCandles(upCandles, []);
check('none enabled: NO_DATA lean, not a neutral market',
  noneEnabled.lean === 'NO_DATA' && noneEnabled.readings.length === 0 &&
  /nothing to read/.test(noneEnabled.reasons[0]));

/* ---- Closes-only stays closes-only ---- */
const risingCloses = Array.from({ length: 60 }, (_, i) => 100 + i);
const closesOnly = m.analyzeCloses(risingCloses, ['ema', 'rsi', 'atr', 'obv', 'stochastic']);
check('closes-only: close indicators ready, candle indicators NO_DATA',
  byId(closesOnly, 'ema').status === 'READY' &&
  byId(closesOnly, 'rsi').status === 'READY' &&
  ['atr', 'obv', 'stochastic'].every((id) =>
    byId(closesOnly, id).value === 'NO_DATA' &&
    /needs real candles/.test(byId(closesOnly, id).reason)));
check('closes-only: lean still computed from the real readings only',
  closesOnly.lean === 'UP_LEAN' && closesOnly.counts.noData === 3);

/* ---- Flat market: measured 0 stays 0, undefined stays NO_DATA ---- */
const flat = m.analyzeCandles(flatCandles);
check('flat: RSI NO_DATA (never fake 50), Bollinger bandwidth measured 0',
  byId(flat, 'rsi').value === 'NO_DATA' &&
  byId(flat, 'bollinger-bands').components.bandwidth === 0 &&
  byId(flat, 'bollinger-bands').components.percentB === 'NO_DATA');
check('flat: lean NEUTRAL (fresh readings, no direction), not NO_DATA',
  flat.lean === 'NEUTRAL' && flat.counts.upVotes === 0 &&
  flat.counts.downVotes === 0 && flat.counts.ready > 0,
  JSON.stringify({ lean: flat.lean, counts: flat.counts }));

/* ---- Volatility alone never votes direction ---- */
const volOnly = m.analyzeCandles(upCandles, ['atr', 'choppiness-index', 'volume-oscillator']);
check('volatility/participation only: NEUTRAL with directionless reason',
  volOnly.lean === 'NEUTRAL' && volOnly.counts.upVotes === 0 &&
  volOnly.counts.downVotes === 0 &&
  volOnly.readings.every((r) => r.direction === 'NEUTRAL') &&
  volOnly.reasons.some((r) => /none carries a direction/.test(r)) &&
  /^Volatility:/.test(byId(volOnly, 'atr').reading));

/* ---- Extra-input indicators: NO_DATA without, READY with ---- */
const missing = m.analyzeCandles(upCandles, [
  'advance-decline-line', 'relative-momentum', 'fibonacci-retracement',
  'pivot-support-resistance', 'anchored-vwap', 'mcclellan-oscillator',
]);
check('missing extras: breadth/benchmark/swing/prior/anchor all NO_DATA with reasons',
  missing.lean === 'NO_DATA' &&
  missing.readings.every((r) => r.value === 'NO_DATA' && r.reason.length > 20) &&
  /cannot be faked from one symbol/.test(byId(missing, 'advance-decline-line').reason) &&
  /benchmark/.test(byId(missing, 'relative-momentum').reason));
const withExtras = m.analyzeCandles(upCandles, [
  'relative-momentum', 'fibonacci-retracement',
  'pivot-support-resistance', 'anchored-vwap', 'camarilla-pivots',
], {
  benchmarkCloses: Array.from({ length: 90 }, () => 100),
  swingHigh: 200, swingLow: 100,
  prior: { high: 110, low: 90, close: 100 },
  anchorIndex: 0,
});
check('with extras: benchmark/swing/prior/anchor readings READY',
  withExtras.readings.every((r) => r.status === 'READY' &&
    typeof r.value === 'number'),
  JSON.stringify(withExtras.readings.map((r) => [r.id, r.status, r.reason])));
check('with extras: pivot value is the classic pivot 100, fib 50% is 150',
  byId(withExtras, 'pivot-support-resistance').value === 100 &&
  byId(withExtras, 'fibonacci-retracement').value === 150 &&
  byId(withExtras, 'relative-momentum').direction === 'UP');

/* ---- Stale values are labelled and excluded from the vote ---- */
const staleCloses = [...risingCloses, null, null, null];
const stale = m.analyzeCloses(staleCloses, ['ema']);
check('stale: last defined value kept with age, excluded, lean NO_DATA',
  byId(stale, 'ema').status === 'READY' &&
  byId(stale, 'ema').barsAgo === 3 &&
  /does not vote/.test(byId(stale, 'ema').reading) &&
  stale.counts.staleExcluded === 1 && stale.lean === 'NO_DATA' &&
  stale.latestClose === 'NO_DATA');

/* ---- Unknown ids reported, duplicates deduped ---- */
const junk = m.analyzeCandles(upCandles, ['ema', 'ema', 'not-a-real-id']);
check('unknown id: reported not guessed, duplicates deduped',
  junk.readings.length === 1 && junk.readings[0].id === 'ema' &&
  JSON.stringify(junk.unknownIndicatorIds) === JSON.stringify(['not-a-real-id']) &&
  junk.reasons.some((r) => /Unknown indicator id/.test(r)));

/* ---- All 59 catalog ids over rich real-shaped input ---- */
const waveCandles = Array.from({ length: 280 }, (_, i) => {
  const close = 100 + 10 * Math.sin(i / 5) + i * 0.2;
  return candle(close + 1.5, close - 1.5, close, 100 + (i % 17) * 10);
});
const allIds = [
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
const basket = [0, 1, 2].map((k) =>
  Array.from({ length: 280 }, (_, i) => 50 + k * 10 + i * 0.1 + Math.sin(i / 4 + k)));
const all = m.analyzeCandles(waveCandles, allIds, {
  benchmarkCloses: Array.from({ length: 280 }, (_, i) => 100 + i * 0.05),
  basketCloses: basket,
  netAdvances: Array.from({ length: 280 }, (_, i) => Math.round(20 * Math.sin(i / 6))),
  prior: { high: 160, low: 140, close: 155 },
  swingHigh: 170, swingLow: 90,
  extension: { swingStart: 90, swingEnd: 170, pullbackEnd: 130 },
  anchorIndex: 10,
});
check('all 59: one reading per enabled id, each value real or NO_DATA',
  all.readings.length === 59 &&
  new Set(all.readings.map((r) => r.id)).size === 59 &&
  all.readings.every((r) =>
    (r.value === 'NO_DATA' || (typeof r.value === 'number' && Number.isFinite(r.value))) &&
    r.reading.length > 10 && r.falseSignalWarning.length > 20 &&
    Object.values(r.components).every((v) =>
      v === 'NO_DATA' || (typeof v === 'number' && Number.isFinite(v)))),
  JSON.stringify(all.readings.filter((r) => r.status === 'NO_DATA')
    .map((r) => [r.id, r.reason])));
check('all 59: nearly all READY over 280 bars with extras supplied',
  all.counts.ready >= 55 && all.lean !== 'NO_DATA' && all.canExecute === false,
  JSON.stringify({ ready: all.counts.ready, lean: all.lean,
    noData: all.readings.filter((r) => r.status === 'NO_DATA').map((r) => r.id) }));
check('all 59: DPO is honestly stale (displaced) and does not vote',
  byId(all, 'detrended-price-oscillator').barsAgo > 0 &&
  all.counts.staleExcluded >= 1);

/* ---- Source honesty scan ---- */
const src = readFileSync(path.join(WORKTREE, 'src/trading-analysis.ts'), 'utf8');
check('source: observe/prepare + DISABLED + canExecute false stated',
  /OBSERVE_PREPARE_ONLY/.test(src) && /execution: 'DISABLED'/.test(src) &&
  /canExecute: false/.test(src));
check('source: no execution/order/wallet machinery',
  !/placeOrder|submitOrder|signTransaction|privateKey|seedPhrase/i.test(src));
check('source: no profit promise language',
  !/guaranteed profit|will profit|profit guaranteed/i.test(src));
check('source: builds on trading-indicators exports, no fetching/storage',
  /from '\.\/trading-indicators'/.test(src) &&
  !/\bfetch\(|localStorage|indexedDB/.test(src));

finish(report());
