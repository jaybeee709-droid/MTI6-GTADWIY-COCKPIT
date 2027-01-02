/* Integration: risk inventory + indicators + settings toggles agree.
 * Lane C: exact category/group counts, not loose substring floors.
 * Risk `plainName:` also appears on the 5 profiles + 2 interfaces
 * (45 hits), so risks are counted by their `category:` entries. */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.error('FAIL', m); } };
const inv = readFileSync('src/trading-risk-inventory.ts', 'utf8');
const ind = readFileSync('src/trading-indicators.ts', 'utf8');
const set = readFileSync('src/trading-risk-settings.ts', 'utf8');
const panel = readFileSync('src/components/settings/TradingRiskSettingsPanel.tsx', 'utf8');
const settings = readFileSync('src/worlds/OtherWorlds-settings.tsx', 'utf8');
const countBy = (src, re) => {
  const out = {};
  for (const m of src.matchAll(re)) out[m[1]] = (out[m[1]] || 0) + 1;
  return out;
};
const sameCounts = (a, b) =>
  JSON.stringify(Object.entries(a).sort()) ===
  JSON.stringify(Object.entries(b).sort());

/* Risks: 91 total across 13 categories (Lane A inventory). */
const riskCounts = countBy(inv, /category: '([A-Z_]+)'/g);
ok(sameCounts(riskCounts, {MARKET:7,COST:7,LEVERAGE:7,EVENT:7,PORTFOLIO:7,COUNTERPARTY:7,CUSTODY_SECURITY:7,PROTOCOL:7,LEGAL:7,DATA_LATENCY:7,MODEL:7,OPERATIONAL:7,SURVIVAL:7}), 'risk category counts exact: ' + JSON.stringify(riskCounts));
ok(Object.values(riskCounts).reduce((a, b) => a + b, 0) === 91, '91 risks in box');
ok(panel.includes('TRADING_RISKS') && panel.includes('RISK INVENTORY BOX') &&
  panel.includes('TRADING_RISKS.length') && panel.includes('r.category'),
  'panel shows risk box with live count + category');
ok(settings.includes("'Trading Risk'") && settings.includes('TradingRiskSettingsPanel'), 'settings tab mounted');

/* Indicators: 59 total; settings groups mirror catalog categories
 * (Levels = support-resistance), same per-group counts. */
const indCounts = countBy(ind, /category: '([a-z-]+)'/g);
const setCounts = countBy(set, /group: '([A-Za-z ]+)'/g);
ok(sameCounts(indCounts, {trend:11,momentum:11,volatility:8,volume:9,'support-resistance':8,cycle:4,breadth:4,'relative-strength':4}), 'indicator category counts exact: ' + JSON.stringify(indCounts));
ok(sameCounts(setCounts, {Trend:11,Momentum:11,Volatility:8,Volume:9,Levels:8,Cycle:4,Breadth:4,'Relative Strength':4}), 'settings group counts exact: ' + JSON.stringify(setCounts));
ok(Object.values(indCounts).reduce((a, b) => a + b, 0) === 59 &&
  Object.values(setCounts).reduce((a, b) => a + b, 0) === 59,
  '59 indicators in catalog and settings');

/* Toggles: profile + guard + indicator buttons, big/pressed;
 * panel counts come from the catalogs, never hard-coded. */
ok(panel.includes('aria-pressed') && panel.includes('min-h-[56px]'), 'big toggles');
ok((panel.match(/aria-pressed/g) || []).length === 3,
  'profile/guard/indicator toggle groups pressed state');
for (const fn of ['withRiskProfile', 'withGuardToggle', 'withIndicatorToggle',
  'groupedIndicators', 'INDICATOR_CATALOG.length', 'items.length']) {
  ok(panel.includes(fn), 'panel toggle/count wiring ' + fn);
}
ok((set.match(/mandatory: (?:true|false)/g) || []).length === 10, '10 guard toggles');
ok((set.match(/mandatory: true/g) || []).length === 2, '2 mandatory guards');

for (const name of ['Bollinger', 'Alligator']) {
  ok(ind.includes(name) && set.toLowerCase().includes(name.toLowerCase()), name + ' in catalog+settings');
}
const map = { bollinger: 'bollinger-bands', fibonacci: 'fibonacci-retracement', pivots: 'pivot-support-resistance' };
for (const id of ['bollinger-bands', 'alligator', 'sma', 'ema', 'rsi', 'macd', 'stochastic', 'atr', 'adx', 'vwap', 'ichimoku', 'fibonacci-retracement', 'pivot-support-resistance', 'obv', 'cci', 'williams-r', 'parabolic-sar', 'wma', 'hull-moving-average', 'supertrend', 'aroon', 'vortex-indicator', 'rate-of-change', 'trix', 'ultimate-oscillator', 'awesome-oscillator', 'stochastic-rsi', 'chande-momentum-oscillator', 'keltner-channels', 'standard-deviation', 'historical-volatility', 'mass-index', 'ulcer-index', 'choppiness-index', 'money-flow-index', 'chaikin-money-flow', 'accumulation-distribution-line', 'chaikin-oscillator', 'force-index', 'ease-of-movement', 'volume-oscillator', 'donchian-channels', 'camarilla-pivots', 'fibonacci-extension', 'swing-levels', 'volume-profile', 'anchored-vwap', 'detrended-price-oscillator', 'fisher-transform', 'center-of-gravity-oscillator', 'inverse-fisher-transform', 'advance-decline-line', 'percent-above-moving-average', 'new-highs-new-lows', 'mcclellan-oscillator', 'relative-strength-ratio', 'rolling-correlation', 'rolling-beta', 'relative-momentum']) {
  ok(set.includes(`'${id}'`), 'settings id '+id);
  ok(ind.includes(`'${id}'`), 'catalog id '+id);
}
/* Defaults agree: exactly Bollinger, Alligator, EMA, RSI, OBV on
 * in both the Lane B catalog and the Lane C settings toggles. */
const defaultsOf = (src) =>
  [...src.matchAll(/id: '([^']+)',[\s\S]*?defaultOn: (true|false)/g)]
    .filter((m) => m[2] === 'true').map((m) => m[1]);
const catalogDefaults = defaultsOf(ind);
const settingsDefaults = defaultsOf(
  set.slice(set.indexOf('export const INDICATOR_CATALOG')))
  .map((id) => map[id] || id);
ok(JSON.stringify(catalogDefaults) === JSON.stringify(settingsDefaults),
  'default-on indicators agree: ' + settingsDefaults.join(','));
ok(settingsDefaults.length === 5, 'exactly 5 indicators default on');

for (const src of [inv, ind, set, panel]) {
  ok(!/guaranteedProfit:\s*true/.test(src), 'no profit guarantee');
}
ok(inv.includes('canExecute: false') || inv.includes('canExecute:false'), 'execution gated inventory');
ok(set.includes("execution: 'DISABLED'") || set.includes('DISABLED'), 'execution disabled settings');
console.log(`trading-risk-integration ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
