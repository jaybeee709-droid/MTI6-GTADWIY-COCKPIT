/* Trading risk + indicator Settings toggles: static
 * panel checks + real logic checks (bundled with esbuild).
 * Invariants: default OFF observe-only, exact indicator
 * catalog ids, mandatory guards cannot go off, manual
 * guard tap = CUSTOM, indicator tap never changes the
 * profile, and no saved junk can enable trading or
 * execution — LOCKED/GATED, no guaranteed profit. */
import assert from 'node:assert';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'esbuild';

let n = 0; const ok = (c, l) => { assert(c, l); n++; };
const src = readFileSync('src/trading-risk-settings.ts', 'utf8');
const panel = readFileSync(
  'src/components/settings/TradingRiskSettingsPanel.tsx', 'utf8');

const INDICATOR_IDS = ['bollinger-bands', 'alligator', 'sma', 'ema', 'rsi', 'macd', 'stochastic', 'atr', 'adx', 'vwap', 'ichimoku', 'fibonacci-retracement', 'pivot-support-resistance', 'obv', 'cci', 'williams-r', 'parabolic-sar', 'wma', 'hull-moving-average', 'supertrend', 'aroon', 'vortex-indicator', 'rate-of-change', 'trix', 'ultimate-oscillator', 'awesome-oscillator', 'stochastic-rsi', 'chande-momentum-oscillator', 'keltner-channels', 'standard-deviation', 'historical-volatility', 'mass-index', 'ulcer-index', 'choppiness-index', 'money-flow-index', 'chaikin-money-flow', 'accumulation-distribution-line', 'chaikin-oscillator', 'force-index', 'ease-of-movement', 'volume-oscillator', 'donchian-channels', 'camarilla-pivots', 'fibonacci-extension', 'swing-levels', 'volume-profile', 'anchored-vwap', 'detrended-price-oscillator', 'fisher-transform', 'center-of-gravity-oscillator', 'inverse-fisher-transform', 'advance-decline-line', 'percent-above-moving-average', 'new-highs-new-lows', 'mcclellan-oscillator', 'relative-strength-ratio', 'rolling-correlation', 'rolling-beta', 'relative-momentum'];

/* ---- static: model + panel shape ---- */
ok(src.includes("'mti6.trading-risk-settings.v1'"), 'storage key');
for (const p of ['OFF', 'CONSERVATIVE', 'BALANCED', 'AGGRESSIVE', 'CUSTOM']) {
  ok(src.includes(`'${p}'`), `profile ${p}`);
}
for (const id of INDICATOR_IDS) {
  ok(src.includes(`id: '${id}'`), `indicator id ${id}`);
}
ok(src.includes('affectsCanonical: false'), 'affectsCanonical false');
ok(src.includes('tradingEnabled: false'), 'trading never enabled');
ok(src.includes("execution: 'DISABLED'"), 'execution DISABLED');
ok(src.includes("executionGate: 'LOCKED_GATED'"), 'execution LOCKED/GATED');
ok(src.includes('guaranteedProfit: false'), 'no guaranteed profit');
ok(src.includes('observeOnly: true'), 'observe only');
ok(src.includes('TIMEFRAME_RELEVANCE_NOTE'), 'timeframe relevance note');
ok(panel.includes('TRADING RISK + INDICATORS'), 'plain heading');
ok(panel.includes('tradingRiskNowLine'), 'NOW line');
ok(panel.includes('min-h-[56px]'), '56px tap targets');
ok(panel.includes('aria-pressed'), 'pressed state for screen readers');
ok(panel.includes('does NOT enable trading'), 'honest: no trading enabled');
ok(panel.includes('LOCKED/GATED'), 'honest: execution locked/gated');
ok(panel.includes('no 100% profit'), 'honest: no 100% profit');
ok(panel.includes('never buys or sells'), 'observe-only plain words');
ok(!panel.includes('canExecute'), 'panel cannot execute');
ok(!src.includes('canExecute'), 'model cannot execute');

/* ---- logic: bundle the model (+ panel syntax) and run it ---- */
const tmp = mkdtempSync(join(tmpdir(), 'mti6-trading-risk-'));
try {
  const outfile = join(tmp, 'bundle.mjs');
  await build({
    entryPoints: ['src/trading-risk-settings.ts'],
    bundle: true, format: 'esm', outfile, logLevel: 'silent',
  });
  // Panel must at least parse/compile against the model.
  await build({
    entryPoints: ['src/components/settings/TradingRiskSettingsPanel.tsx'],
    bundle: true, format: 'esm', outfile: join(tmp, 'panel.mjs'),
    external: ['react'], logLevel: 'silent',
  });
  ok(true, 'panel bundles');

  const m = await import(outfile);

  // Catalog: exact ids, exact order, unique, plain words.
  ok(m.INDICATOR_CATALOG.length === 59, '59 indicators in the box');
  ok(JSON.stringify(m.INDICATOR_CATALOG.map((i) => i.id)) ===
    JSON.stringify(INDICATOR_IDS), 'catalog ids exact + ordered');
  ok(new Set(INDICATOR_IDS).size === 59, 'catalog ids unique');
  for (const i of m.INDICATOR_CATALOG) {
    ok(i.label && i.plain && i.timeframeNote && i.group,
      `indicator ${i.id} labelled`);
  }
  const grouped = m.groupedIndicators()
    .flatMap((g) => g.items.map((i) => i.id));
  ok(grouped.length === 59 && new Set(grouped).size === 59,
    'grouped indicators cover catalog once');

  // Profiles + guards shape.
  ok(m.RISK_PROFILES.map((p) => p.id).join(',') ===
    'OFF,CONSERVATIVE,BALANCED,AGGRESSIVE,CUSTOM', 'profile order');
  ok(m.RISK_GUARDS.length >= 8, 'guard inventory present');
  ok(m.RISK_GUARDS.filter((g) => g.mandatory).length >= 2,
    'mandatory guards exist');
  for (const [profile, preset] of
    Object.entries(m.PROFILE_GUARD_PRESETS)) {
    for (const g of m.RISK_GUARDS.filter((x) => x.mandatory)) {
      ok(preset.includes(g.id), `${profile} keeps mandatory ${g.id}`);
    }
  }
  ok(m.PROFILE_GUARD_PRESETS.AGGRESSIVE.length <
    m.PROFILE_GUARD_PRESETS.CONSERVATIVE.length,
    'aggressive has fewer guards than conservative');

  // Default: OFF, observe only, all guards on.
  const d = m.defaultTradingRiskSettings();
  ok(d.profile === 'OFF', 'default profile OFF');
  ok(m.enabledGuards(d).length === m.RISK_GUARDS.length,
    'default all guards on');
  ok(m.enabledIndicators(d).length > 0, 'default some indicators on');
  ok(m.validateTradingRiskSettings(d).length === 0, 'default validates');
  ok(m.tradingRiskNowLine(d).startsWith('NOW: risk OFF (observe only)'),
    'NOW line default');
  ok(m.tradingRiskNowLine(d).includes('LOCKED/GATED'),
    'NOW line says locked/gated');

  // Profile taps apply presets; indicators untouched.
  const agg = m.withRiskProfile(d, 'AGGRESSIVE');
  ok(agg.profile === 'AGGRESSIVE', 'aggressive picked');
  ok(m.enabledGuards(agg).length ===
    m.PROFILE_GUARD_PRESETS.AGGRESSIVE.length, 'aggressive preset applied');
  ok(JSON.stringify(agg.indicators) === JSON.stringify(d.indicators),
    'profile tap leaves indicators alone');
  const bal = m.withRiskProfile(agg, 'BALANCED');
  ok(m.enabledGuards(bal).length >
    m.enabledGuards(agg).length, 'balanced re-adds guards');
  const custom = m.withRiskProfile(bal, 'CUSTOM');
  ok(custom.profile === 'CUSTOM' &&
    JSON.stringify(custom.guards) === JSON.stringify(bal.guards),
    'CUSTOM keeps current guard mix');
  ok(m.withRiskProfile(d, 'YOLO').profile === 'OFF',
    'unknown profile ignored');

  // Guard taps: manual = CUSTOM, mandatory locked on.
  const tapped = m.withGuardToggle(d, 'news-event-pause');
  ok(tapped.profile === 'CUSTOM', 'guard tap makes CUSTOM');
  ok(tapped.guards['news-event-pause'] === false, 'guard toggled off');
  ok(m.withGuardToggle(tapped, 'news-event-pause')
    .guards['news-event-pause'] === true, 'guard toggles back on');
  for (const g of m.RISK_GUARDS.filter((x) => x.mandatory)) {
    const after = m.withGuardToggle(agg, g.id);
    ok(after.guards[g.id] === true, `mandatory ${g.id} cannot go off`);
    ok(after.profile === 'AGGRESSIVE',
      `mandatory ${g.id} tap does not fake CUSTOM`);
  }
  ok(m.withGuardToggle(d, 'no-such-guard').profile === 'OFF',
    'unknown guard ignored');

  // Indicator taps: view only, profile unchanged.
  const ind = m.withIndicatorToggle(d, 'alligator');
  ok(ind.indicators.alligator === !d.indicators.alligator,
    'alligator toggles');
  ok(ind.profile === 'OFF', 'indicator tap keeps profile');
  ok(m.withIndicatorToggle(ind, 'alligator').indicators.alligator ===
    d.indicators.alligator, 'indicator toggles back');
  ok(JSON.stringify(m.withIndicatorToggle(d, 'nope').indicators) ===
    JSON.stringify(d.indicators), 'unknown indicator ignored');

  // Parse: junk falls back field by field; truth forced.
  ok(m.parseTradingRiskSettings(null).profile === 'OFF', 'null -> default');
  ok(m.parseTradingRiskSettings('junk').profile === 'OFF', 'junk -> default');
  ok(m.parseTradingRiskSettings([1]).profile === 'OFF', 'array -> default');
  const evil = m.parseTradingRiskSettings({
    profile: 'AGGRESSIVE',
    tradingEnabled: true,
    execution: 'ENABLED',
    executionGate: 'OPEN',
    guaranteedProfit: true,
    observeOnly: false,
    affectsCanonical: true,
    guards: {
      'stop-loss-required': false,
      'owner-confirm-required': false,
      'news-event-pause': 'yes',
      'evil-guard': true,
    },
    indicators: { bollinger: false, 'evil-indicator': true, rsi: 1 },
  });
  ok(evil.tradingEnabled === false, 'saved junk cannot enable trading');
  ok(evil.execution === 'DISABLED', 'saved junk cannot enable execution');
  ok(evil.executionGate === 'LOCKED_GATED', 'gate stays locked');
  ok(evil.guaranteedProfit === false, 'no profit promise from storage');
  ok(evil.observeOnly === true && evil.affectsCanonical === false,
    'truth fields forced');
  ok(evil.guards['stop-loss-required'] === true &&
    evil.guards['owner-confirm-required'] === true,
    'mandatory guards forced on from storage');
  ok(evil.guards['news-event-pause'] ===
    d.guards['news-event-pause'], 'non-boolean guard falls back');
  ok(!('evil-guard' in evil.guards), 'unknown guard dropped');
  ok(evil.indicators['bollinger-bands'] === false, 'saved indicator kept');
  ok(evil.indicators.rsi === d.indicators.rsi,
    'non-boolean indicator falls back');
  ok(!('evil-indicator' in evil.indicators), 'unknown indicator dropped');
  ok(m.validateTradingRiskSettings(evil).length === 0,
    'parsed evil validates clean');
  ok(m.parseTradingRiskSettings({ profile: 'BALANCED' })
    .guards['cooldown-after-loss'] === false,
    'profile-only save applies its preset');

  // Every reachable state stays gated + valid.
  for (const p of m.RISK_PROFILES) {
    const s = m.withRiskProfile(d, p.id);
    ok(s.tradingEnabled === false && s.execution === 'DISABLED' &&
      s.executionGate === 'LOCKED_GATED' &&
      s.guaranteedProfit === false, `${p.id} stays gated`);
    ok(m.validateTradingRiskSettings(s).length === 0, `${p.id} validates`);
    ok(m.tradingRiskNowLine(s).includes(`risk ${p.id}`),
      `${p.id} NOW line`);
  }

  // Storage round-trip with a fake store.
  const store = new Map();
  const fake = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
  };
  const saved = m.saveTradingRiskSettings(
    m.withIndicatorToggle(m.withRiskProfile(d, 'CONSERVATIVE'),
      'ichimoku'), fake);
  const loaded = m.loadTradingRiskSettings(fake);
  ok(JSON.stringify(loaded) === JSON.stringify(saved),
    'storage round-trip');
  ok(store.has(m.TRADING_RISK_SETTINGS_KEY), 'saved under settings key');
  const persisted = JSON.parse(store.get(m.TRADING_RISK_SETTINGS_KEY));
  ok(!('tradingEnabled' in persisted) && !('execution' in persisted),
    'truth fields not persisted');
  store.set(m.TRADING_RISK_SETTINGS_KEY, '{broken json');
  ok(m.loadTradingRiskSettings(fake).profile === 'OFF',
    'broken saved JSON -> default');
  ok(m.loadTradingRiskSettings(null).profile === 'OFF',
    'no storage -> default');

  ok(m.TIMEFRAME_RELEVANCE_NOTE.toLowerCase().includes('timeframe'),
    'timeframe note present');
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

console.log(`trading-risk-settings: ${n} checks passed`);
