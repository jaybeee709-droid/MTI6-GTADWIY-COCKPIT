// Trading risk inventory test — lane A.
// Run: node scripts/trading-risk-inventory-test.mjs
// Verifies: complete risk box — 91 risks, 13 categories x 7
// each, filled A-Z (every required risk family with
// plain name, warning signs, bot checks, mitigation, timeframe
// relevance, severity, default guard, escalate trigger, honest
// UNMEASURED state), the 5 risk profiles with OFF_OBSERVE_ONLY
// default, choosing a profile NEVER enabling trading, execution
// DISABLED / canExecute false / guaranteedProfit false / 100%
// win rate impossible everywhere, CUSTOM caps UNKNOWN (null,
// never 0/unlimited), unknown capital = NO_DATA never 0, and
// the PREPARE-only classifier blocking/degrading honestly.
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const t = await loadBundled('src/trading-risk-inventory.ts', 'trading-risk-inventory-lane-a');
const { check, report } = makeChecks('Trading risk inventory');

const risks = t.TRADING_RISKS;
const ids = risks.map((r) => r.id);

/* Completeness: every required family present */
const REQUIRED = [
  'market-direction', 'volatility', 'liquidity', 'spread', 'slippage',
  'fees-and-carry', 'leverage-margin', 'liquidation', 'gap', 'news-event',
  'correlation', 'concentration', 'counterparty-exchange', 'custody-keys',
  'smart-contract', 'bridge', 'stablecoin-depeg', 'regulatory', 'tax',
  'latency', 'data-stale-quality', 'model-overfit', 'regime-change',
  'operational', 'human-error-emotion', 'security-attack', 'drawdown',
  'ruin', 'oracle-manipulation', 'market-manipulation', 'mev-frontrunning',
  'halt-delisting', 'short-squeeze', 'currency-fx', 'lockup-vesting',
  'infrastructure-outage', 'tail-systemic', 'opportunity-inflation',
  // Expansion: every category filled to 7 (A-Z box).
  'false-breakout', 'range-chop',
  'conversion-fee', 'minimum-order-fee', 'withdrawal-transfer-fees',
  'margin-call', 'cross-margin-contagion', 'auto-deleveraging',
  'leveraged-token-decay',
  'macro-rate-shock', 'hack-announcement', 'whale-transfer-event',
  'airdrop-snapshot-dump',
  'duplicate-exposure', 'hedge-basis-mismatch', 'position-sprawl',
  'custodian-insolvency', 'banking-partner-failure', 'settlement-failure',
  'market-maker-withdrawal', 'insurance-fund-shortfall', 'lender-counterparty',
  'approval-drainer', 'fake-support-scam', 'password-reuse',
  'backup-media-decay', 'insider-access',
  'impermanent-loss', 'governance-attack', 'validator-slashing',
  'sanctions-exposure', 'kyc-aml-freeze', 'unlicensed-venue',
  'estate-access', 'reporting-obligation',
  'websocket-disconnect', 'api-rate-limit', 'clock-skew',
  'index-price-divergence', 'lookahead-data-leak',
  'indicator-lag', 'survivorship-bias', 'sample-size-illusion',
  'parameter-fragility', 'ai-hallucinated-signal',
  'wrong-network-transfer', 'decimal-unit-error', 'alert-failure',
  'runaway-bot-loop',
  'life-money-trading', 'death-by-small-losses', 'recovery-time',
  'burnout-decision-fatigue',
];
check('count: exactly 91 risks (13 categories x 7)', risks.length === 91, String(risks.length));
check('all required risk ids present', REQUIRED.every((id) => ids.includes(id)),
  REQUIRED.filter((id) => !ids.includes(id)).join(','));
check('ids unique', new Set(ids).size === ids.length);
check('plain names unique', new Set(risks.map((r) => r.plainName)).size === risks.length);

/* Every entry fully filled + honest */
const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const BANDS = ['SECONDS', 'MINUTES', 'HOURS', 'DAYS', 'WEEKS_MONTHS', 'ALL'];
check('every risk: all text fields non-empty', risks.every((r) =>
  [r.plainName, r.whatItIs, r.timeframeNote, r.defaultGuard, r.escalateTrigger]
    .every((s) => typeof s === 'string' && s.length >= 10)));
check('every risk: warningSigns/botChecks/mitigation >=2 each', risks.every((r) =>
  r.warningSigns.length >= 2 && r.botChecks.length >= 2 && r.mitigation.length >= 2 &&
  [...r.warningSigns, ...r.botChecks, ...r.mitigation].every((s) => s.length >= 8)));
check('every risk: valid severity + timeframe bands', risks.every((r) =>
  SEVERITIES.includes(r.severity) && r.timeframeRelevance.length >= 1 &&
  r.timeframeRelevance.every((b) => BANDS.includes(b))));
check('every risk: honestState UNMEASURED, never a live rating',
  risks.every((r) => r.honestState === 'UNMEASURED'));
check('every risk: canExecute false, guaranteedProfit false',
  risks.every((r) => r.canExecute === false && r.guaranteedProfit === false));
check('severity spread: CRITICAL and LOW both present',
  risks.some((r) => r.severity === 'CRITICAL') && risks.some((r) => r.severity === 'LOW'));
check('custody guard: bots never hold seed/private keys',
  /never hold/i.test(t.tradingRiskById('custody-keys').defaultGuard));
check('ruin guard: doubling-down refused',
  /doubling-down/i.test(t.tradingRiskById('ruin').defaultGuard));
check('tradingRiskById unknown -> null', t.tradingRiskById('nope') === null);
check('risksByCategory partitions the box',
  ['MARKET', 'COST', 'LEVERAGE', 'EVENT', 'PORTFOLIO', 'COUNTERPARTY',
   'CUSTODY_SECURITY', 'PROTOCOL', 'LEGAL', 'DATA_LATENCY', 'MODEL',
   'OPERATIONAL', 'SURVIVAL']
    .reduce((n, c) => n + t.risksByCategory(c).length, 0) === risks.length);


/* A-Z box: every category filled equally, index honest + gated */
const CATS = ['COST', 'COUNTERPARTY', 'CUSTODY_SECURITY', 'DATA_LATENCY',
  'EVENT', 'LEGAL', 'LEVERAGE', 'MARKET', 'MODEL', 'OPERATIONAL',
  'PORTFOLIO', 'PROTOCOL', 'SURVIVAL'];
check('every category filled: exactly 7 risks each',
  CATS.every((c) => t.risksByCategory(c).length === 7),
  CATS.map((c) => `${c}:${t.risksByCategory(c).length}`).join(' '));
check('categories listed A-Z, plain name + description filled',
  t.TRADING_RISK_CATEGORIES.map((c) => c.id).join(',') === CATS.join(',') &&
  t.TRADING_RISK_CATEGORIES.every((c) =>
    c.plainName.length >= 10 && c.plainDescription.length >= 20));
const summaries = t.riskCategorySummariesAZ();
check('category summaries A-Z: 13 x 7 = 91, UNMEASURED, gated',
  summaries.length === 13 &&
  summaries.reduce((n, c) => n + c.riskCount, 0) === 91 &&
  summaries.every((c) => c.riskCount === 7 &&
    c.honestState === 'UNMEASURED' && c.canExecute === false &&
    c.guaranteedProfit === false));
const az = t.risksSortedAZ();
check('risksSortedAZ: whole box A-Z by plain name, copy not catalogue',
  az.length === 91 && az !== risks &&
  az.every((r, i) => i === 0 ||
    az[i - 1].plainName.localeCompare(r.plainName) <= 0) &&
  az.every((r) => r.honestState === 'UNMEASURED' && r.canExecute === false));
check('every risk: >=3 warning signs, bot checks, mitigations',
  risks.every((r) => r.warningSigns.length >= 3 &&
    r.botChecks.length >= 3 && r.mitigation.length >= 3));
check('spot guards: life money refused, test transfer, AI unverified, no unlimited approval',
  /life money is refused/i.test(t.tradingRiskById('life-money-trading').defaultGuard) &&
  /test amount/i.test(t.tradingRiskById('wrong-network-transfer').defaultGuard) &&
  /UNVERIFIED/i.test(t.tradingRiskById('ai-hallucinated-signal').defaultGuard) &&
  /never prepare unlimited approvals/i.test(t.tradingRiskById('approval-drainer').defaultGuard));
check('every category has a CRITICAL or HIGH risk (no soft category)',
  CATS.every((c) => t.risksByCategory(c)
    .some((r) => r.severity === 'CRITICAL' || r.severity === 'HIGH')));

/* Truth block */
check('truth: OBSERVE_PREPARE_ONLY / DISABLED / no guarantees',
  t.TRADING_RISK_TRUTH.mode === 'OBSERVE_PREPARE_ONLY' &&
  t.TRADING_RISK_TRUTH.execution === 'DISABLED' &&
  t.TRADING_RISK_TRUTH.canExecute === false &&
  t.TRADING_RISK_TRUTH.guaranteedProfit === false &&
  t.TRADING_RISK_TRUTH.winRate100Possible === false);
check('canExecuteTransaction() always false', t.canExecuteTransaction() === false);

/* Profiles */
const profiles = t.RISK_PROFILES;
check('profiles: exactly the 5 choices in order',
  profiles.map((p) => p.id).join(',') ===
  'OFF_OBSERVE_ONLY,CONSERVATIVE,BALANCED,AGGRESSIVE,CUSTOM');
check('default is OFF_OBSERVE_ONLY, exactly one default',
  t.DEFAULT_RISK_PROFILE_ID === 'OFF_OBSERVE_ONLY' &&
  profiles.filter((p) => p.isDefault).length === 1 &&
  profiles[0].isDefault === true);
check('choosing a profile NEVER enables trading (all 5)',
  profiles.every((p) => p.enablesTrading === false &&
    p.execution === 'DISABLED' && p.canExecute === false &&
    p.guaranteedProfit === false && p.winRate100Possible === false));
check('riskProfileById round-trips + unknown -> null',
  t.riskProfileById('BALANCED').plainName.includes('Balanced') &&
  t.riskProfileById('YOLO') === null);

const off = t.riskProfileById('OFF_OBSERVE_ONLY').caps;
check('OFF caps: defined zeros, 100% reserve, no leverage/shorting',
  off.perTradeRiskPct === 0 && off.maxOpenPositions === 0 &&
  off.minCashReservePct === 100 && off.leverageAllowed === false &&
  off.shortingAllowed === false && off.stopRequired === true);

const cons = t.riskProfileById('CONSERVATIVE').caps;
const bal = t.riskProfileById('BALANCED').caps;
const agg = t.riskProfileById('AGGRESSIVE').caps;
check('caps widen CONSERVATIVE < BALANCED < AGGRESSIVE',
  cons.perTradeRiskPct < bal.perTradeRiskPct && bal.perTradeRiskPct < agg.perTradeRiskPct &&
  cons.dailyLossPct < bal.dailyLossPct && bal.dailyLossPct < agg.dailyLossPct &&
  cons.maxOpenPositions < bal.maxOpenPositions && bal.maxOpenPositions < agg.maxOpenPositions &&
  cons.maxSingleAssetPct < bal.maxSingleAssetPct && bal.maxSingleAssetPct < agg.maxSingleAssetPct &&
  cons.minCashReservePct > bal.minCashReservePct && bal.minCashReservePct > agg.minCashReservePct);
check('leverage: only AGGRESSIVE allows, capped at 3x; stop always required',
  cons.leverageAllowed === false && bal.leverageAllowed === false &&
  agg.leverageAllowed === true && agg.maxLeverage === 3 &&
  profiles.every((p) => p.caps.stopRequired === true));
check('even AGGRESSIVE per-trade cap <= 1% (ruin math binds)', agg.perTradeRiskPct <= 1);

const custom = t.riskProfileById('CUSTOM').caps;
check('CUSTOM caps UNKNOWN = null, never 0, never unlimited',
  [custom.perTradeRiskPct, custom.dailyLossPct, custom.weeklyLossPct,
   custom.maxOpenPositions, custom.maxSingleAssetPct,
   custom.maxCorrelatedClusterPct, custom.maxLeverage,
   custom.maxSpreadBps, custom.maxSlippageBps, custom.minCashReservePct]
    .every((v) => v === null));

/* risksForProfile */
for (const p of profiles) {
  const view = t.risksForProfile(p.id);
  check(`risksForProfile(${p.id}): whole box, no execution`,
    view.length === risks.length &&
    view.every((v) => v.profileId === p.id && v.canExecute === false &&
      v.guaranteedProfit === false && v.guard.length >= 10));
}
check('OFF stance: everything OBSERVE_ONLY',
  t.risksForProfile('OFF_OBSERVE_ONLY').every((v) => v.stance === 'OBSERVE_ONLY'));
check('CONSERVATIVE: CRITICAL risks BLOCK_PREPARE',
  t.risksForProfile('CONSERVATIVE')
    .filter((v) => v.risk.severity === 'CRITICAL')
    .every((v) => v.stance === 'BLOCK_PREPARE'));
check('AGGRESSIVE: CRITICAL risks still WARN, never silent',
  t.risksForProfile('AGGRESSIVE')
    .filter((v) => v.risk.severity === 'CRITICAL')
    .every((v) => v.stance === 'WARN_PREPARE'));
check('CUSTOM: everything WARN until caps set',
  t.risksForProfile('CUSTOM').every((v) => v.stance === 'WARN_PREPARE'));
check('risksForProfile unknown id -> empty, no guess',
  t.risksForProfile('YOLO').length === 0);

/* Classifier */
const clean = {
  capital: 10000, perTradeRiskPct: 0.5, dailyLossPctSoFar: 0.5,
  openPositions: 2, leverage: 1, spreadBps: 10, slippageBps: 10, hasStop: true,
};
const okPlan = t.classifyPreparePlan('BALANCED', clean);
check('clean BALANCED plan: PREPARED_OBSERVE_ONLY, still cannot execute',
  okPlan.state === 'PREPARED_OBSERVE_ONLY' && okPlan.canExecute === false &&
  okPlan.execution === 'DISABLED' && okPlan.guaranteedProfit === false &&
  okPlan.winRate100Possible === false);
check('known capital: dollar risk computed (0.5% of 10000 = 50)',
  okPlan.capitalState === 'KNOWN' && okPlan.capitalAmount === 10000 &&
  okPlan.perTradeRiskAmount === 50);

const offPlan = t.classifyPreparePlan('OFF_OBSERVE_ONLY', clean);
check('OFF profile blocks even a clean plan', offPlan.state === 'BLOCKED_BY_PROFILE');

const unknownCap = t.classifyPreparePlan('BALANCED', { ...clean, capital: null });
check('unknown capital: NO_DATA, amount null never 0, degraded',
  unknownCap.capitalState === 'NO_DATA' && unknownCap.capitalAmount === null &&
  unknownCap.perTradeRiskAmount === null &&
  unknownCap.state === 'DEGRADED_UNKNOWN_INPUTS');
const zeroCap = t.classifyPreparePlan('BALANCED', { ...clean, capital: 0 });
check('zero capital input is NO_DATA, not a real zero balance',
  zeroCap.capitalState === 'NO_DATA' && zeroCap.capitalAmount === null);

const overSize = t.classifyPreparePlan('CONSERVATIVE', { ...clean, perTradeRiskPct: 2 });
check('over per-trade cap blocked with reason',
  overSize.state === 'BLOCKED_BY_PROFILE' &&
  overSize.reasons.some((r) => /Per-trade/.test(r)));
const noStop = t.classifyPreparePlan('AGGRESSIVE', { ...clean, hasStop: false });
check('no stop blocked even when AGGRESSIVE', noStop.state === 'BLOCKED_BY_PROFILE');
const lev = t.classifyPreparePlan('BALANCED', { ...clean, leverage: 2 });
check('leverage blocked where not allowed', lev.state === 'BLOCKED_BY_PROFILE');
const levOk = t.classifyPreparePlan('AGGRESSIVE',
  { ...clean, perTradeRiskPct: 1, leverage: 3, spreadBps: 50, slippageBps: 50 });
check('AGGRESSIVE at caps: prepared observe-only, still no execution',
  levOk.state === 'PREPARED_OBSERVE_ONLY' && levOk.canExecute === false);
const customPlan = t.classifyPreparePlan('CUSTOM', clean);
check('CUSTOM unset caps degrade, never pass as unlimited',
  customPlan.state === 'DEGRADED_UNKNOWN_INPUTS' &&
  customPlan.reasons.some((r) => /UNKNOWN/.test(r)));
const missing = t.classifyPreparePlan('BALANCED', { capital: 5000 });
check('missing inputs degrade honestly, dollar risk null',
  missing.state === 'BLOCKED_BY_PROFILE' || missing.state === 'DEGRADED_UNKNOWN_INPUTS');
check('missing pct: perTradeRiskAmount null, never 0',
  missing.perTradeRiskAmount === null);
const badProfile = t.classifyPreparePlan('YOLO', clean);
check('unknown profile blocked', badProfile.state === 'BLOCKED_BY_PROFILE' &&
  badProfile.canExecute === false);

report();
