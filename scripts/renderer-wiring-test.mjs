/* Renderer wiring test — VerticalWorldPanel swim/transport-paint wiring.
 * Plain node, no deps. Run: node scripts/renderer-wiring-test.mjs
 * Proves import + render site, paintable=1 (planes only), colour law. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as V from '../src/vertical-world-layers.ts';
import { loadBundled } from './workforce-test-helpers.mjs';
const T = await loadBundled('src/transport-live-layers.ts', 'transport-live-layers');

const panel = readFileSync(new URL('../src/VerticalWorldPanel.tsx', import.meta.url), 'utf8');
let n = 0;
const check = (name, fn) => { fn(); n += 1; console.log(`ok ${n} - ${name}`); };

check('panel imports swim model + transport paint helpers', () => {
  for (const s of ['initialSwim', 'swimTransition', 'swimTick', 'SWIM_TRANSITIONS', 'SWIM_HONESTY', 'layerCanPaint', 'feedsForLayer'])
    assert.ok(panel.includes(s), `missing ${s}`);
});

check('render sites present: stack, swim indicator, paint strip', () => {
  for (const s of ['data-renderer="vertical-stack"', 'data-renderer="swim-indicator"', 'data-renderer="transport-paint-strip"'])
    assert.ok(panel.includes(s), `missing ${s}`);
  assert.ok(panel.includes('VERTICAL_BANDS.map'), 'stack derives from bands');
  assert.ok(panel.includes('TRANSPORT_LAYERS.map'), 'strip derives from layers');
});

check('swim buttons offer legal transitions only, refusals shown', () => {
  assert.ok(panel.includes('SWIM_TRANSITIONS[swim.state].map'), 'legal-next only');
  assert.ok(panel.includes('Refused:'), 'refusal reason rendered');
  const c = V.initialSwim('FREE_ROAM');
  assert.equal(V.swimTransition(c, 'FREE_DIVE').ok, false, 'land-to-dive teleport refused');
  assert.equal(V.swimTransition(c, 'WADING').ok, true);
});

check('swim tick drains oxygen underwater, honesty label wired', () => {
  let c = V.initialSwim('FREE_ROAM');
  c = V.swimTransition(c, 'WADING').character;
  c = V.swimTransition(c, 'SURFACE_SWIM').character;
  c = V.swimTransition(c, 'FREE_DIVE').character;
  const r = V.swimTick(c, { targetDepth: 10 });
  assert.ok(r.character.oxygen < 100, 'oxygen drains');
  assert.ok(r.character.depth > 0, 'depth moves');
  assert.ok(V.SWIM_HONESTY.includes('not a dive computer'));
  assert.ok(panel.includes('{SWIM_HONESTY}'), 'honesty rendered');
});

check('paintable layers = 1 (planes only), other 6 faded', () => {
  const paintable = T.TRANSPORT_LAYERS.filter((l) => T.layerCanPaint(l.id)).map((l) => l.id);
  assert.deepEqual(paintable, ['planes']);
  const c = T.transportCounts();
  assert.equal(c.paintableLayers, 1);
  assert.equal(c.fadedLayers, 6);
  assert.equal(c.layers, 7);
  assert.ok(panel.includes('PAINTING — paints on World Globe flight markers'));
  assert.ok(panel.includes('FADED — paints nothing yet'));
  assert.ok(panel.includes('next step:'), 'faded tap/next step named');
});

check('vertical stack counts derived, bands sum to layers', () => {
  const c = V.verticalCensus();
  assert.equal(c.sky + c.ground + c.underground + c.underwater, c.layers);
  assert.equal(V.VERTICAL_BANDS.length, 4);
  assert.deepEqual(V.verticalViolations(), []);
  assert.deepEqual(T.transportLiveViolations(), []);
});

check('colour law: wired blue, amber faded, grey gap, violet swim, no green/red', () => {
  for (const s of ["'#00B7FF'", "'#FFB020'", "'#8a8a8a'", "'#8B5CFF'", 'absence never green'])
    assert.ok(panel.includes(s), `missing ${s}`);
  assert.ok(!panel.includes('#32D74B'), 'no green-for-absence');
  assert.ok(!/#ff3b30|#ff0000|#f00['"]|:\s*'red'|background:\s*'red'/i.test(panel), 'no red colour');
});

console.log(`renderer-wiring: ${n} pass, 0 fail`);
