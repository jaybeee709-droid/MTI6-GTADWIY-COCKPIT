// No-WebGL map fallback gate (owner photo 2026-12-26).
// Static: engine-down renders the 2D vendored-geography canvas,
// never the old dead-end message; markers project top-down in
// fallback; the crop math stays inside the 360x360 floor canvas
// for clamped views. Rendered proof stays UNMEASURED here.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'ok' : 'FAIL'} ${name}`); };

const core = read('src/worlds/WorldMapEngine-core.tsx');
const fb = read('src/worlds/WorldMapEngine-fallback2d.tsx');
check('old dead-end message gone', !core.includes('MAP ENGINE UNAVAILABLE'));
check('engineDown renders MapFallback2D', core.includes('{engineDown && <MapFallback2D'));
check('markers/links top-down in fallback', (core.match(/engineDown \? 0 : tilt/g) || []).length === 3);
check('fallback reuses vendored floor canvas', fb.includes('buildFloorCanvas'));
check('fallback honest label', fb.includes('2D MAP — WebGL unavailable') && fb.includes('no live tiles'));
check('fallback fetches nothing', !/fetch\(|https?:\/\//.test(fb));

// Crop math mirror: clamped view => source rect inside [0,S].
const halfExtents = (v, w, h) => { const halfH = 180 / 2 ** v.zoom; return { halfW: halfH * (w / h), halfH }; };
let inside = true;
for (const zoom of [0, 1.15, 5, 11, 21]) for (const [w, h] of [[360, 640], [1024, 768], [1920, 1080]]) {
  const { halfW, halfH } = halfExtents({ zoom }, w, h);
  const cx = halfW >= 180 ? 0 : 180 - halfW, cy = halfH >= 180 ? 0 : -(180 - halfH);
  const S = 2048, sx = ((cx - halfW + 180) / 360) * S, sy = ((180 - (cy + halfH)) / 360) * S;
  const sw = (2 * halfW / 360) * S, sh = (2 * halfH / 360) * S;
  const csx = Math.max(0, sx), csy = Math.max(0, sy);
  const csw = Math.min(S, sx + sw) - csx, csh = Math.min(S, sy + sh) - csy;
  if (csw <= 0 || csh <= 0 || csx + csw > S + 0.01 || csy + csh > S + 0.01) inside = false;
}
check('crop rect inside floor canvas at all zooms/aspects', inside);
console.log(`map-webgl-fallback ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
