// Pocket trading layout test — lane A.
// Run: node scripts/pocket-trading-layout-test.mjs
// Verifies: Pocket-Option-style layout spec mapped to MTI6
// (asset strip top, big chart center, right rail
// amount/expiry/UP/DOWN, history bottom), expiry ladder
// 5s..4h, amount presets + validation, UP/DOWN prepare
// classifier (prepare only: placed:false, canExecute:false,
// payout UNKNOWN unless measured, 100% profit rejected,
// risk-profile cap check from plain inputs), and the
// 14-row Pocket-feature audit with derived counts.
// UNKNOWN is never 0; NO_DATA balance is never 0.
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const t = await loadBundled('src/pocket-trading-layout.ts', 'pocket-trading-layout-lane-a');
const { check, report } = makeChecks('Pocket trading layout');
const approx = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;

/* Truth / gate */
check('truth: OBSERVE_PREPARE_ONLY, execution DISABLED, nothing placed',
  t.POCKET_TRADING_TRUTH.mode === 'OBSERVE_PREPARE_ONLY' &&
  t.POCKET_TRADING_TRUTH.execution === 'DISABLED' &&
  t.POCKET_TRADING_TRUTH.canExecute === false &&
  t.POCKET_TRADING_TRUTH.placed === false &&
  t.POCKET_TRADING_TRUTH.guaranteedProfit === false &&
  t.POCKET_TRADING_TRUTH.winRate100Possible === false &&
  t.POCKET_TRADING_TRUTH.profit100Possible === false);
check('canExecuteTransaction() always false', t.canExecuteTransaction() === false);

/* Layout spec */
const regions = t.POCKET_LAYOUT_REGIONS;
check('4 layout regions in Pocket order: strip, chart, rail, history',
  regions.map((r) => r.id).join() ===
  'ASSET_STRIP_TOP,CHART_CENTER,RIGHT_RAIL,HISTORY_BOTTOM',
  regions.map((r) => r.id).join());
check('chart center is the big area (largest share, >50%)',
  t.layoutRegionById('CHART_CENTER').areaSharePercent > 50 &&
  regions.every((r) => r.id === 'CHART_CENTER' ||
    r.areaSharePercent < t.layoutRegionById('CHART_CENTER').areaSharePercent));
check('area shares sum to 100',
  regions.reduce((a, r) => a + r.areaSharePercent, 0) === 100);
check('right rail holds amount, expiry, payout, UP and DOWN',
  ['amount-presets', 'amount-input', 'expiry-picker', 'payout-display',
    'up-prepare-button', 'down-prepare-button']
    .every((c) => t.layoutRegionById('RIGHT_RAIL').contents.includes(c)));
check('asset strip holds tabs + payout; history holds tickets + journal',
  t.layoutRegionById('ASSET_STRIP_TOP').contents.includes('asset-tabs') &&
  t.layoutRegionById('ASSET_STRIP_TOP').contents.includes('payout-percent-per-asset') &&
  t.layoutRegionById('HISTORY_BOTTOM').contents.includes('prepared-tickets') &&
  t.layoutRegionById('HISTORY_BOTTOM').contents.includes('journal-history'));
check('every region fully mapped + gated',
  regions.every((r) => [r.position, r.pocketStyle, r.mti6Mapping,
    r.narrowScreen, r.honestyNote].every((s) => typeof s === 'string' && s.length >= 20) &&
    r.contents.length >= 3 && r.prepareOnly === true &&
    r.canExecute === false && r.guaranteedProfit === false));
check('honest region states: strip NOT_CONNECTED, rail GATED',
  t.layoutRegionById('ASSET_STRIP_TOP').dataState === 'NOT_CONNECTED' &&
  t.layoutRegionById('RIGHT_RAIL').dataState === 'GATED' &&
  /UNKNOWN/.test(t.layoutRegionById('ASSET_STRIP_TOP').honestyNote));
check('unknown region id -> null', t.layoutRegionById('nope') === null);

/* Expiry ladder 5s..4h */
const exp = t.EXPIRY_OPTIONS;
check('expiry ladder: 14 rungs, 5s first, 4h last',
  exp.length === 14 && exp[0].id === '5s' && exp[0].seconds === 5 &&
  exp[exp.length - 1].id === '4h' && exp[exp.length - 1].seconds === 14400);
check('expiry ladder strictly increasing, ids unique, notes present',
  exp.every((e, i) => i === 0 || e.seconds > exp[i - 1].seconds) &&
  new Set(exp.map((e) => e.id)).size === exp.length &&
  exp.every((e) => e.label.length > 0 && e.riskNote.length >= 20));
check('canonical ladder exact ids + plain words (panel derives from this)',
  exp.map((e) => e.id).join() ===
    '5s,15s,30s,1m,2m,3m,5m,10m,15m,30m,1h,2h,3h,4h' &&
  exp.map((e) => e.plainLabel).join('|') ===
    '5 seconds|15 seconds|30 seconds|1 minute|2 minutes|3 minutes|' +
    '5 minutes|10 minutes|15 minutes|30 minutes|1 hour|2 hours|' +
    '3 hours|4 hours');
check('expiry lookups: by id and by seconds; off-ladder -> null',
  t.expiryById('5m').seconds === 300 && t.expiryBySeconds(3600).id === '1h' &&
  t.expiryById('7m') === null && t.expiryBySeconds(7) === null &&
  t.expiryBySeconds(99999) === null);

/* Amount presets + validation */
check('amount presets: canonical 8 presets $1..$500 (panel re-exports)',
  t.AMOUNT_PRESETS.join() === '1,5,10,25,50,100,250,500' &&
  t.AMOUNT_PRESETS.length === 8 &&
  t.AMOUNT_PRESETS.every((a, i) => a > 0 &&
    (i === 0 || a > t.AMOUNT_PRESETS[i - 1])));
check('validateAmount: preset and custom positive amounts KNOWN',
  t.validateAmount(25).state === 'KNOWN' && t.validateAmount(25).isPreset === true &&
  t.validateAmount(33).state === 'KNOWN' && t.validateAmount(33).isPreset === false &&
  t.validateAmount(25).canExecute === false);
for (const [label, v] of [['null', null], ['undefined', undefined],
  ['NaN', NaN], ['Infinity', Infinity]]) {
  const r = t.validateAmount(v);
  check(`validateAmount UNKNOWN on ${label} (null, never 0)`,
    r.state === 'UNKNOWN' && r.amount === null);
}
check('validateAmount INVALID on explicit 0 and negative',
  t.validateAmount(0).state === 'INVALID' && t.validateAmount(0).amount === null &&
  t.validateAmount(-5).state === 'INVALID');

/* Balance: NO_DATA is never 0 */
check('balance NO_DATA when unmeasured (null, never 0)',
  t.balanceState(null).state === 'NO_DATA' && t.balanceState(null).value === null &&
  t.balanceState(undefined).state === 'NO_DATA' &&
  t.balanceState(NaN).state === 'NO_DATA');
check('balance explicit measured 0 is KNOWN 0; negative INVALID',
  t.balanceState(0).state === 'KNOWN' && t.balanceState(0).value === 0 &&
  t.balanceState(250).value === 250 &&
  t.balanceState(-1).state === 'INVALID' && t.balanceState(-1).value === null);

/* Risk-profile cap check (plain inputs) */
const capPass = t.checkRiskCap({ amount: 25, balance: 1000,
  riskProfile: { maxAmountPerPrepare: 50, maxPercentOfBalance: 5 } });
check('cap PASS within both caps; effective cap is the tighter (50)',
  capPass.state === 'PASS' && approx(capPass.effectiveCap, 50) &&
  capPass.amountCapCheck === 'PASS' && capPass.percentCapCheck === 'PASS' &&
  capPass.canExecute === false, JSON.stringify(capPass));
check('cap FAIL over max amount',
  t.checkRiskCap({ amount: 100, balance: 10000,
    riskProfile: { maxAmountPerPrepare: 50, maxPercentOfBalance: 5 } }).state === 'FAIL');
check('cap FAIL over % of balance (5% of 1000 = 50 < 60)',
  t.checkRiskCap({ amount: 60, balance: 1000,
    riskProfile: { maxAmountPerPrepare: 500, maxPercentOfBalance: 5 } }).state === 'FAIL');
check('cap UNKNOWN with no risk profile (never a silent pass)',
  t.checkRiskCap({ amount: 25, balance: 1000 }).state === 'UNKNOWN' &&
  t.checkRiskCap({ amount: 25, balance: 1000, riskProfile: null }).state === 'UNKNOWN' &&
  t.checkRiskCap({ amount: 25, balance: 1000 }).effectiveCap === null);
check('cap UNKNOWN when % cap given but balance NO_DATA',
  (() => { const r = t.checkRiskCap({ amount: 25, balance: null,
    riskProfile: { maxAmountPerPrepare: 50, maxPercentOfBalance: 5 } });
    return r.state === 'UNKNOWN' && r.amountCapCheck === 'PASS' &&
      r.percentCapCheck === 'UNKNOWN' && approx(r.effectiveCap, 50); })());
check('cap UNKNOWN on UNKNOWN amount',
  t.checkRiskCap({ amount: null, balance: 1000,
    riskProfile: { maxAmountPerPrepare: 50, maxPercentOfBalance: 5 } }).state === 'UNKNOWN');

/* UP/DOWN prepare classifier */
const full = { assetId: 'BTC/USD', amount: 25, expiryId: '5m',
  measuredPayoutPercent: 82, balance: 1000,
  riskProfile: { maxAmountPerPrepare: 50, maxPercentOfBalance: 5 } };
const up = t.prepareDirection({ ...full, direction: 'UP' });
check('UP fully measured -> PREPARED, placed:false, canExecute:false',
  up.state === 'PREPARED' && up.direction === 'UP' && up.placed === false &&
  up.canExecute === false && up.execution === 'DISABLED' &&
  up.guaranteedProfit === false && up.winRate100Possible === false,
  JSON.stringify(up));
check('UP payout math from measured input only: 25 @82% -> 20.5, BE 54.95%',
  up.payoutState === 'KNOWN' && approx(up.payoutPercent, 82) &&
  approx(up.potentialPayoutAmount, 20.5) &&
  approx(up.breakEvenWinRatePercent, 10000 / 182) &&
  approx(up.amountAtRisk, 25) && up.isPresetAmount === true &&
  up.expiry.id === '5m' && up.balanceState === 'KNOWN');
const down = t.prepareDirection({ ...full, direction: 'DOWN', expiryId: undefined, expirySeconds: 900 });
check('DOWN via expirySeconds -> PREPARED with 15m rung',
  down.state === 'PREPARED' && down.direction === 'DOWN' &&
  down.expiry.id === '15m' && down.placed === false);

const noPayout = t.prepareDirection({ direction: 'UP', assetId: 'EUR/USD',
  amount: 10, expiryId: '1m', balance: 1000,
  riskProfile: { maxAmountPerPrepare: 50, maxPercentOfBalance: 5 } });
check('no measured payout -> payout UNKNOWN (null), ticket has unknowns',
  noPayout.state === 'PREPARED_WITH_UNKNOWNS' &&
  noPayout.payoutState === 'UNKNOWN' && noPayout.payoutPercent === null &&
  noPayout.potentialPayoutAmount === null &&
  noPayout.breakEvenWinRatePercent === null && noPayout.placed === false &&
  noPayout.checks.find((c) => c.id === 'payout-measured').state === 'UNKNOWN');

const bare = t.prepareDirection({ direction: 'DOWN', assetId: 'XAU/USD',
  amount: 5, expiryId: '30s' });
check('bare ticket: balance NO_DATA, cap UNKNOWN, still prepare-only',
  bare.state === 'PREPARED_WITH_UNKNOWNS' && bare.balanceState === 'NO_DATA' &&
  bare.balance === null && bare.riskCap.state === 'UNKNOWN' &&
  bare.placed === false && bare.canExecute === false);

for (const [label, input, failId] of [
  ['missing asset', { ...full, direction: 'UP', assetId: '  ' }, 'asset-present'],
  ['bad direction', { ...full, direction: 'SIDEWAYS' }, 'direction-valid'],
  ['UNKNOWN amount', { ...full, direction: 'UP', amount: null }, 'amount-valid'],
  ['zero amount', { ...full, direction: 'UP', amount: 0 }, 'amount-valid'],
  ['off-ladder expiry', { ...full, direction: 'UP', expiryId: '7m' }, 'expiry-valid'],
  ['over risk cap', { ...full, direction: 'UP', amount: 100 }, 'risk-cap'],
  ['100% payout claim', { ...full, direction: 'UP', measuredPayoutPercent: 100 }, 'payout-measured'],
  ['over-100% payout claim', { ...full, direction: 'UP', measuredPayoutPercent: 150 }, 'payout-measured'],
  ['zero payout claim', { ...full, direction: 'UP', measuredPayoutPercent: 0 }, 'payout-measured'],
]) {
  const r = t.prepareDirection(input);
  check(`BLOCKED on ${label}; placed:false, canExecute:false`,
    r.state === 'BLOCKED' && r.placed === false && r.canExecute === false &&
    r.checks.find((c) => c.id === failId).state === 'FAIL',
    JSON.stringify(r.checks));
}
check('100% payout rejected as INVALID, never shown as achievable',
  (() => { const r = t.prepareDirection({ ...full, direction: 'UP', measuredPayoutPercent: 100 });
    return r.payoutState === 'INVALID' && r.payoutPercent === null &&
      r.potentialPayoutAmount === null; })());
check('every outcome carries the GATED execution check',
  [up, down, noPayout, bare].every((r) =>
    r.checks.find((c) => c.id === 'execution-gate').state === 'GATED' &&
    r.checks.length === 7));

/* Feature audit: 14 Pocket-style features, derived counts */
const rows = t.POCKET_FEATURE_AUDIT;
const REQUIRED = ['asset-list-payout', 'chart-types', 'indicators', 'expiry',
  'amount', 'up-down', 'payout-display', 'balance', 'open-trades', 'history',
  'signals', 'social-copy', 'tournaments', 'demo-account'];
check('14 audit rows, all brief-named features present, ids unique',
  rows.length === 14 && REQUIRED.every((id) => rows.some((r) => r.id === id)) &&
  new Set(rows.map((r) => r.id)).size === 14,
  REQUIRED.filter((id) => !rows.some((r) => r.id === id)).join(','));
check('every row: feature/state/next-step filled, valid status, gated',
  rows.every((r) => r.feature.length >= 8 &&
    r.mti6State.length >= 40 && r.nextStep.length >= 30 &&
    ['PRESENT', 'PARTIAL', 'MISSING', 'GATED'].includes(r.status) &&
    r.prepareOnly === true && r.canExecute === false &&
    r.guaranteedProfit === false));
const audit = t.pocketTradingAudit();
check('derived counts: PRESENT 1, PARTIAL 7, MISSING 4, GATED 2 = 14',
  audit.featureCount === 14 && audit.byStatus.PRESENT === 1 &&
  audit.byStatus.PARTIAL === 7 && audit.byStatus.MISSING === 4 &&
  audit.byStatus.GATED === 2 &&
  Object.values(audit.byStatus).reduce((a, b) => a + b, 0) === 14,
  JSON.stringify(audit.byStatus));
check('audit counts match a recount of the rows',
  ['PRESENT', 'PARTIAL', 'MISSING', 'GATED'].every((s) =>
    audit.byStatus[s] === rows.filter((r) => r.status === s).length));
check('honest statuses: indicators PRESENT, up/down + open GATED, payout/balance MISSING',
  t.pocketFeatureById('indicators').status === 'PRESENT' &&
  t.pocketFeatureById('up-down').status === 'GATED' &&
  t.pocketFeatureById('open-trades').status === 'GATED' &&
  t.pocketFeatureById('payout-display').status === 'MISSING' &&
  t.pocketFeatureById('balance').status === 'MISSING' &&
  /NO_DATA/.test(t.pocketFeatureById('balance').mti6State) &&
  /UNKNOWN/.test(t.pocketFeatureById('payout-display').mti6State));
check('audit shape: regions/expiry/presets derived, baseline not re-measured',
  audit.layoutRegionCount === 4 && audit.expiryOptionCount === 14 &&
  audit.expiryMinSeconds === 5 && audit.expiryMaxSeconds === 14400 &&
  audit.amountPresetCount === 8 && audit.baselineRemeasured === false &&
  audit.execution === 'DISABLED' && audit.canExecute === false &&
  audit.placed === false);
check('unknown feature id -> null', t.pocketFeatureById('nope') === null);

report();
