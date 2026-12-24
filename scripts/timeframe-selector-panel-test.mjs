/* Timeframe selector panel test — static source assertions, plain
 * node, no deps, NO network. Lane B component only; lane A's
 * '../timeframe-selector' data module is built in parallel, so
 * this test reads the component source instead of importing it.
 * Run: node scripts/timeframe-selector-panel-test.mjs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(
  new URL('../src/components/TimeframeSelector.tsx', import.meta.url),
  'utf8',
);

let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };

check('imports lane A contract names from ../timeframe-selector', () => {
  assert.ok(src.includes("from '../timeframe-selector'"));
  for (const name of ['TIMEFRAMES', 'TIMEFRAME_GROUPS', 'getTimeframe', 'TimeframeId']) {
    assert.ok(src.includes(name), name);
  }
  // Defensive local fallback types if lane A's shape drifts.
  assert.ok(src.includes('TimeframeLike'));
  assert.ok(src.includes('FALLBACK_TIMEFRAMES'));
});

check('props are { value, onChange, compact? }', () => {
  assert.match(src, /value:\s*TimeframeId/);
  assert.match(src, /onChange:\s*\(id:\s*TimeframeId\)\s*=>\s*void/);
  assert.match(src, /compact\?:\s*boolean/);
  assert.ok(src.includes('onChange(t.id as TimeframeId)'));
});

check('all group pills present: seconds to years', () => {
  for (const group of [
    'SECONDS', 'MINUTES', 'HOURS', 'DAYS', 'WEEKS', 'MONTHS', 'YEARS',
  ]) {
    assert.ok(src.includes(`'${group}'`), group);
  }
  assert.ok(src.includes('aria-label="Timeframe group"'));
});

check('fallback ladder covers ALL timeframes 1s..years', () => {
  for (const label of [
    // seconds
    '1s', '2s', '3s', '5s', '10s', '15s', '30s', '45s',
    // minutes
    '1m', '2m', '3m', '5m', '10m', '15m', '30m', '45m',
    // hours
    '1h', '2h', '3h', '4h', '6h', '8h', '12h',
    // days / weeks / months / years
    '1d', '2d', '3d', '5d',
    '1w', '2w', '3w', '4w',
    '1M', '2M', '3M', '6M', '9M', '12M',
    '1y', '2y', '3y', '5y', '10y', 'ALL',
  ]) {
    assert.ok(src.includes(`'${label}'`), label);
  }
});

check('big 56px tap targets for vision-impaired use', () => {
  // Group pills AND timeframe buttons both carry the 56px floor.
  const hits = src.match(/min-h-\[56px\]/g) ?? [];
  assert.ok(hits.length >= 2, `min-h-[56px] x${hits.length}`);
  assert.ok((src.match(/min-w-\[56px\]/g) ?? []).length >= 2);
  assert.ok(src.includes('text-lg font-bold')); // large timeframe labels
  assert.ok(src.includes('text-base font-bold')); // large group pills
});

check('grouped scrollable selector', () => {
  assert.ok(src.includes('overflow-x-auto')); // group pills + compact row
  assert.ok(src.includes('overflow-y-auto')); // full timeframe grid
  assert.ok(src.includes('role="group"'));
  assert.ok(src.includes('aria-label="Chart timeframe selector"'));
});

check('aria-pressed + selected check on groups and timeframes', () => {
  const pressed = src.match(/aria-pressed=/g) ?? [];
  assert.ok(pressed.length >= 2, `aria-pressed x${pressed.length}`);
  assert.ok(src.includes('✓')); // selected check mark
  assert.ok(src.includes('aria-live="polite"')); // selected announced
  assert.ok(src.includes('Selected:'));
  assert.ok(src.includes('focus-visible:ring')); // visible focus
});

check('honest NOT_CONNECTED badge on sub-minute, observe only', () => {
  assert.ok(src.includes('NOT_CONNECTED'));
  assert.ok(src.includes('tick feed not connected — observe only'));
  assert.ok(src.includes('dataAvailability')); // lane A alt field honoured
  assert.match(src, /subMinute/);
  // No live tick claim: badge says not connected, never "live ticks".
  assert.ok(!/live tick feed connected/i.test(src));
});

check('execution DISABLED note, observe-gated, no execution path', () => {
  assert.ok(src.includes('execution DISABLED'));
  assert.ok(src.includes('Observe only'));
  assert.ok(src.includes('never places a trade'));
  assert.ok(!/\bfetch\(|XMLHttpRequest|WebSocket/.test(src));
  assert.ok(!/placeOrder|submitOrder|signTransaction|sendTransaction/.test(src));
  assert.ok(!/process\.env|localStorage|api[_-]?key/i.test(src));
});

check('matches existing dark palette', () => {
  for (const color of ['#151515', '#00B7FF', '#8B5CFF', '#B8B8B8']) {
    assert.ok(src.includes(color), color);
  }
});

check('unknown/empty stays honest, never faked as zero', () => {
  assert.ok(src.includes('NO_DATA, not zero'));
});

console.log(`timeframe-selector-panel ${n}/${n}`);
