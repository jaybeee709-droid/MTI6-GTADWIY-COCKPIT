/* Pocket chart chrome (lane C) — static invariants only.
 * Props-driven asset tabs / chart types / indicator chips /
 * timeframe label. Payout stays NO_DATA (no invented figure),
 * Candles/Area/Bars stay NOT_CONNECTED + disabled, Line is the
 * only live chart type, tap targets stay 56px, and there is no
 * fetch or execution path. Rendered behaviour stays UNMEASURED. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(path.join(ROOT, 'src/components/PocketChartChrome.tsx'), 'utf8');

let pass = 0, fail = 0;
const check = (name, fn) => {
  let ok = false, detail = '';
  try { ok = fn() === true; } catch (e) { detail = String(e?.message ?? e); }
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !detail ? '' : ` — ${detail}`}`);
  ok ? pass++ : fail++;
};

check('asset tabs come from props with selected state', () =>
  src.includes('assets: readonly string[]') &&
  src.includes('assets.map(') &&
  src.includes('symbol === selectedAsset') &&
  src.includes('aria-selected={selected}') &&
  src.includes('onSelectAsset(symbol)'));

check('payout is NO_DATA and no percent figure is invented', () =>
  src.includes("PAYOUT_NO_DATA_LABEL = 'Payout: NO_DATA'") &&
  !src.includes('%'));

check('Line live; Candles/Area/Bars NOT_CONNECTED and disabled', () =>
  src.includes("{ id: 'line', label: 'Line', live: true }") &&
  src.includes("{ id: 'candles', label: 'Candles', live: false }") &&
  src.includes("{ id: 'area', label: 'Area', live: false }") &&
  src.includes("{ id: 'bars', label: 'Bars', live: false }") &&
  src.includes('disabled={!type.live}') &&
  src.includes("CHART_NOT_CONNECTED_LABEL = 'NOT_CONNECTED'"));

check('indicator chips from props with on/off toggle', () =>
  src.includes('indicators: readonly PocketIndicator[]') &&
  src.includes('indicators.map(') &&
  src.includes('aria-pressed={indicator.on}') &&
  src.includes('onToggleIndicator(indicator.id)'));

check('timeframe label comes from props', () =>
  src.includes('timeframeLabel: string') &&
  src.includes('Timeframe: {timeframeLabel}'));

check('every tap target is at least 56px', () =>
  src.includes('min-h-[56px] min-w-[56px]') &&
  (src.match(/className=\{`\$\{TAP\}/g) ?? []).length === 3);

check('execution GATED, no fetch or trade path', () =>
  src.includes('execution is GATED') &&
  src.includes('never places a trade') &&
  !/\bfetch\(|XMLHttpRequest|WebSocket/.test(src) &&
  !/placeOrder|submitOrder|signTransaction|sendTransaction|canExecute/.test(src) &&
  !/process\.env|localStorage|api[_-]?key/i.test(src));

check('empty lists stay honest NO_DATA, not zero', () =>
  (src.match(/NO_DATA, not zero/g) ?? []).length === 2);

check('MTI6 palette + tokens, no nonexistent imports', () => {
  const imports = [...src.matchAll(/^import .* from '([^']+)';/gm)].map((m) => m[1]);
  return JSON.stringify(imports) === JSON.stringify(['react', '../tokens']) &&
    ['#151515', '#00B7FF', '#8B5CFF', '#B8B8B8'].every((c) => src.includes(c));
});

console.log(`pocket-chart-chrome ${pass}/${pass + fail}`);
process.exit(fail === 0 ? 0 : 1);
