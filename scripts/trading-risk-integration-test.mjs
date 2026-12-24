/* Integration: risk inventory + indicators + settings toggles agree. */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.error('FAIL', m); } };
const inv = readFileSync('src/trading-risk-inventory.ts', 'utf8');
const ind = readFileSync('src/trading-indicators.ts', 'utf8');
const set = readFileSync('src/trading-risk-settings.ts', 'utf8');
const panel = readFileSync('src/components/settings/TradingRiskSettingsPanel.tsx', 'utf8');
const settings = readFileSync('src/worlds/OtherWorlds-settings.tsx', 'utf8');

ok((inv.match(/plainName:/g) || []).length >= 38, '38 risks in box');
ok(panel.includes('TRADING_RISKS') && panel.includes('RISK INVENTORY BOX'), 'panel shows risk box');
ok(settings.includes("'Trading Risk'") && settings.includes('TradingRiskSettingsPanel'), 'settings tab mounted');
ok(panel.includes('aria-pressed') && panel.includes('min-h-[56px]'), 'big toggles');
for (const name of ['Bollinger', 'Alligator']) {
  ok(ind.includes(name) && set.toLowerCase().includes(name.toLowerCase()), name + ' in catalog+settings');
}
// id mapping settings -> indicator catalog
const map = { bollinger: 'bollinger-bands', fibonacci: 'fibonacci-retracement', pivots: 'pivot-support-resistance' };
for (const id of ['bollinger','alligator','sma','ema','rsi','macd','stochastic','atr','adx','vwap','ichimoku','fibonacci','pivots','obv','cci','williams-r','parabolic-sar']) {
  ok(set.includes(`'${id}'`), 'settings id ' + id);
  ok(ind.includes(`'${map[id] || id}'`), 'catalog id ' + (map[id] || id));
}
for (const src of [inv, ind, set, panel]) {
  ok(!/guaranteedProfit:\s*true/.test(src), 'no profit guarantee');
}
ok(inv.includes('canExecute: false') || inv.includes('canExecute:false'), 'execution gated inventory');
ok(set.includes("execution: 'DISABLED'") || set.includes('DISABLED'), 'execution disabled settings');
console.log(`trading-risk-integration ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
