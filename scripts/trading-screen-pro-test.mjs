// Trading screen pro test — lane C.
// Run: node scripts/trading-screen-pro-test.mjs
// Verifies: 36 missing panels (6 categories x 6) beyond the
// baseline (graph/36 timeframes/91 risks/59 indicators/order
// book/alerts/journal), every panel fully filled (purpose,
// beginner plain words, pro use, bot use, honest data state,
// toggle default), honest LOCAL/NOT_CONNECTED/UNMEASURED mix
// with no fake live state, execution DISABLED everywhere, and
// pure helpers: position size from risk% + stop distance,
// R:R, fee round trip, break-even, checklist — UNKNOWN inputs
// stay UNKNOWN (null, never 0), explicit 0 is known.
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const t = await loadBundled('src/trading-screen-pro.ts', 'trading-screen-pro-lane-c');
const { check, report } = makeChecks('Trading screen pro');

const panels = t.TRADING_SCREEN_PRO_PANELS;
const ids = panels.map((p) => p.id);
const approx = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;

/* Audit shape */
const audit = t.tradingScreenProAudit();
check('36 missing panels', panels.length === 36 && audit.missingPanelCount === 36, String(panels.length));
check('6 categories x 6 panels', t.PRO_PANEL_CATEGORIES.length === 6 &&
  t.PRO_PANEL_CATEGORIES.every((c) => audit.byCategory[c] === 6 &&
    t.proPanelsByCategory(c).length === 6), JSON.stringify(audit.byCategory));
check('ids unique', new Set(ids).size === ids.length);
check('baseline recorded, not re-measured', audit.baselineRemeasured === false &&
  audit.baselinePresent.length === 7 &&
  audit.baselinePresent.find((b) => b.id === 'timeframes')?.count === 36 &&
  audit.baselinePresent.find((b) => b.id === 'risks')?.count === 91 &&
  audit.baselinePresent.find((b) => b.id === 'indicators')?.count === 59);
check('baseline items are not re-registered as missing',
  !ids.some((id) => ['graph-chart', 'timeframes', 'risks', 'indicators',
    'order-book', 'alerts', 'journal'].includes(id)));

/* Required missing panels named in the lane brief */
const REQUIRED = [
  'position-sizing-calculator', 'stop-target-planner', 'risk-reward-planner',
  'fee-estimator', 'watchlist', 'market-heatmap', 'economic-calendar-news',
  'correlation-matrix', 'backtest-panel', 'paper-trading-panel',
  'pre-trade-checklist', 'kill-switch-record', 'latency-data-quality-badge',
];
check('all brief-named panels present', REQUIRED.every((id) => ids.includes(id)),
  REQUIRED.filter((id) => !ids.includes(id)).join(','));

/* Every panel fully filled + honest + gated */
const STATES = ['LOCAL', 'NOT_CONNECTED', 'UNMEASURED'];
const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'PRO', 'ALL'];
check('every panel: purpose/beginner/pro/bot/dataNeeded non-trivial', panels.every((p) =>
  typeof p.name === 'string' && p.name.length >= 8 &&
  [p.purpose, p.beginnerPlain, p.proUse, p.botUse, p.dataNeeded]
    .every((s) => typeof s === 'string' && s.length >= 20)),
  panels.filter((p) => [p.purpose, p.beginnerPlain, p.proUse, p.botUse, p.dataNeeded]
    .some((s) => s.length < 20)).map((p) => p.id).join(','));
check('every panel: valid dataState/level/toggleDefault', panels.every((p) =>
  STATES.includes(p.dataState) && LEVELS.includes(p.level) &&
  ['ON', 'OFF'].includes(p.toggleDefault)));
check('every panel: prepareOnly, canExecute false, no guaranteed profit',
  panels.every((p) => p.prepareOnly === true && p.canExecute === false &&
    p.guaranteedProfit === false));
check('honest mix: LOCAL, NOT_CONNECTED and UNMEASURED all present',
  audit.byDataState.LOCAL > 0 && audit.byDataState.NOT_CONNECTED > 0 &&
  audit.byDataState.UNMEASURED > 0, JSON.stringify(audit.byDataState));
check('data-state counts sum to 36',
  Object.values(audit.byDataState).reduce((a, b) => a + b, 0) === 36);
check('beginner and pro levels both covered',
  audit.byLevel.BEGINNER >= 6 && audit.byLevel.PRO >= 4, JSON.stringify(audit.byLevel));
check('toggle defaults: safety/planning ON, advanced mostly OFF',
  t.proPanelById('kill-switch-record').toggleDefault === 'ON' &&
  t.proPanelById('pre-trade-checklist').toggleDefault === 'ON' &&
  t.proPanelById('backtest-panel').toggleDefault === 'OFF' &&
  audit.toggleDefaultOn + audit.toggleDefaultOff === 36);
check('defaultPanelToggles matches registry', (() => {
  const d = t.defaultPanelToggles();
  return Object.keys(d).length === 36 &&
    panels.every((p) => d[p.id] === (p.toggleDefault === 'ON'));
})());
check('unknown panel id -> null', t.proPanelById('nope') === null);
check('kill switch honestly cannot reach a venue',
  /cannot/.test(t.proPanelById('kill-switch-record').beginnerPlain) &&
  t.proPanelById('kill-switch-record').dataState === 'LOCAL');
check('latency badge UNMEASURED, heatmap/calendar/correlation NOT_CONNECTED',
  t.proPanelById('latency-data-quality-badge').dataState === 'UNMEASURED' &&
  t.proPanelById('market-heatmap').dataState === 'NOT_CONNECTED' &&
  t.proPanelById('economic-calendar-news').dataState === 'NOT_CONNECTED' &&
  t.proPanelById('correlation-matrix').dataState === 'NOT_CONNECTED' &&
  t.proPanelById('portfolio-heat').dataState === 'NOT_CONNECTED');

/* Truth / gate */
check('truth: OBSERVE_PREPARE_ONLY, execution DISABLED',
  t.TRADING_SCREEN_PRO_TRUTH.mode === 'OBSERVE_PREPARE_ONLY' &&
  t.TRADING_SCREEN_PRO_TRUTH.execution === 'DISABLED' &&
  t.TRADING_SCREEN_PRO_TRUTH.canExecute === false &&
  t.TRADING_SCREEN_PRO_TRUTH.guaranteedProfit === false &&
  t.TRADING_SCREEN_PRO_TRUTH.winRate100Possible === false &&
  audit.execution === 'DISABLED' && audit.canExecute === false);
check('canExecuteTransaction() always false', t.canExecuteTransaction() === false);

/* Position sizing helper */
const size = t.positionSize({ accountSize: 10000, riskPercent: 1, entryPrice: 100, stopPrice: 95 });
check('size: $10k, 1% risk, stop 5 away -> risk $100, 20 units, $2000 notional, LONG',
  size.state === 'KNOWN' && approx(size.riskAmount, 100) && approx(size.units, 20) &&
  approx(size.notional, 2000) && size.direction === 'LONG' &&
  approx(size.stopDistancePercent, 5) && size.exceedsAccount === false &&
  size.canExecute === false, JSON.stringify(size));
const shortSize = t.positionSize({ accountSize: 10000, riskPercent: 2, entryPrice: 100, stopPrice: 104 });
check('size: stop above entry -> SHORT, 50 units',
  shortSize.state === 'KNOWN' && shortSize.direction === 'SHORT' && approx(shortSize.units, 50));
const distSize = t.positionSize({ accountSize: 5000, riskPercent: 1, stopDistance: 2.5 });
check('size: stopDistance form, notional UNKNOWN (null) without entry',
  distSize.state === 'KNOWN' && approx(distSize.units, 20) &&
  distSize.notional === null && distSize.exceedsAccount === null);
const levSize = t.positionSize({ accountSize: 1000, riskPercent: 1, entryPrice: 100, stopPrice: 99.9 });
check('size: tight stop flags notional exceeding account (hidden leverage)',
  levSize.state === 'KNOWN' && levSize.exceedsAccount === true && approx(levSize.units, 100));
for (const [label, input] of [
  ['null account', { accountSize: null, riskPercent: 1, entryPrice: 100, stopPrice: 95 }],
  ['undefined risk%', { accountSize: 10000, riskPercent: undefined, entryPrice: 100, stopPrice: 95 }],
  ['NaN entry, no stopDistance', { accountSize: 10000, riskPercent: 1, entryPrice: NaN, stopPrice: 95 }],
  ['missing stop entirely', { accountSize: 10000, riskPercent: 1, entryPrice: 100 }],
]) {
  const r = t.positionSize(input);
  check(`size UNKNOWN on ${label} (nulls, never 0)`,
    r.state === 'UNKNOWN' && r.units === null && r.riskAmount === null && r.notional === null);
}
for (const [label, input] of [
  ['zero account', { accountSize: 0, riskPercent: 1, entryPrice: 100, stopPrice: 95 }],
  ['risk% over 100', { accountSize: 10000, riskPercent: 101, entryPrice: 100, stopPrice: 95 }],
  ['stop equals entry', { accountSize: 10000, riskPercent: 1, entryPrice: 100, stopPrice: 100 }],
  ['negative price', { accountSize: 10000, riskPercent: 1, entryPrice: -100, stopPrice: 95 }],
]) {
  const r = t.positionSize(input);
  check(`size INVALID on ${label}`, r.state === 'INVALID' && r.units === null);
}

/* R:R helper */
const rr = t.riskReward({ entryPrice: 100, stopPrice: 95, targetPrice: 110 });
check('R:R long 1:2, break-even win rate 33.33%',
  rr.state === 'KNOWN' && rr.direction === 'LONG' && approx(rr.ratio, 2) &&
  approx(rr.riskPerUnit, 5) && approx(rr.rewardPerUnit, 10) &&
  approx(rr.breakEvenWinRatePercent, 100 / 3) && rr.canExecute === false);
const rrShort = t.riskReward({ entryPrice: 100, stopPrice: 105, targetPrice: 85 });
check('R:R short 1:3', rrShort.state === 'KNOWN' && rrShort.direction === 'SHORT' &&
  approx(rrShort.ratio, 3) && approx(rrShort.breakEvenWinRatePercent, 25));
check('R:R UNKNOWN on null target',
  t.riskReward({ entryPrice: 100, stopPrice: 95, targetPrice: null }).state === 'UNKNOWN' &&
  t.riskReward({ entryPrice: 100, stopPrice: 95, targetPrice: null }).ratio === null);
check('R:R INVALID when stop/target same side',
  t.riskReward({ entryPrice: 100, stopPrice: 105, targetPrice: 110 }).state === 'INVALID' &&
  t.riskReward({ entryPrice: 100, stopPrice: 100, targetPrice: 110 }).state === 'INVALID');

/* Fee round trip + break-even */
const fee = t.feeRoundTrip({ notional: 2000, entryFeePercent: 0.1, exitFeePercent: 0.1 });
check('fee: $2000 at 0.1%+0.1% -> $2+$2=$4 (0.2%)',
  fee.state === 'KNOWN' && approx(fee.entryFee, 2) && approx(fee.exitFee, 2) &&
  approx(fee.totalFee, 4) && approx(fee.totalFeePercentOfNotional, 0.2) &&
  fee.canExecute === false);
const feeFixed = t.feeRoundTrip({ notional: 1000, entryFeePercent: 0, exitFeePercent: 0, fixedFeePerSide: 1.5 });
check('fee: explicit 0% is KNOWN, fixed fee counted per side',
  feeFixed.state === 'KNOWN' && approx(feeFixed.totalFee, 3));
check('fee UNKNOWN on missing fee % (never assumed 0)',
  t.feeRoundTrip({ notional: 2000, entryFeePercent: null, exitFeePercent: 0.1 }).state === 'UNKNOWN' &&
  t.feeRoundTrip({ notional: 2000, entryFeePercent: null, exitFeePercent: 0.1 }).totalFee === null);
check('fee INVALID on negative fee / zero notional',
  t.feeRoundTrip({ notional: 2000, entryFeePercent: -0.1, exitFeePercent: 0.1 }).state === 'INVALID' &&
  t.feeRoundTrip({ notional: 0, entryFeePercent: 0.1, exitFeePercent: 0.1 }).state === 'INVALID');
const be = t.breakEvenMovePercent({ totalFeePercent: 0.2, spreadPercent: 0.05 });
check('break-even move = fees + spread; UNKNOWN stays UNKNOWN',
  be.state === 'KNOWN' && approx(be.value, 0.25) &&
  t.breakEvenMovePercent({ totalFeePercent: 0.2, spreadPercent: null }).state === 'UNKNOWN' &&
  t.breakEvenMovePercent({ totalFeePercent: 0.2, spreadPercent: null }).value === null);

/* Checklist: READY_TO_PREPARE is the ceiling */
const items = [
  { id: 'trend', label: 'Trend checked', required: true, checked: true },
  { id: 'stop', label: 'Stop set', required: true, checked: false },
  { id: 'note', label: 'Note written', required: false, checked: false },
];
const notReady = t.preTradeChecklistState(items);
check('checklist: missing required -> NOT_READY naming the item',
  notReady.state === 'NOT_READY' && notReady.missingRequired.join() === 'stop' &&
  notReady.execution === 'DISABLED' && notReady.canExecute === false);
const ready = t.preTradeChecklistState(items.map((i) => ({ ...i, checked: true })));
check('checklist: all checked -> READY_TO_PREPARE only, execution still DISABLED',
  ready.state === 'READY_TO_PREPARE' && ready.execution === 'DISABLED' &&
  ready.canExecute === false);
check('checklist: empty -> NO_ITEMS, never ready',
  t.preTradeChecklistState([]).state === 'NO_ITEMS');

report();
