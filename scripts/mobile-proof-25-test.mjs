/* Lane 5 (2026-12-19): mobile proof 25/25.
 * Structural parity derived from code (web worlds vs mobile
 * sections vs screen files vs knowledge-data exports) + landmark
 * window viewport cap. Rendered 360px lock-screen proof measured
 * separately with fresh headless profile (scrollWidth=360);
 * in-app screens behind owner lock stay UNMEASURED here. */
import { readFileSync, readdirSync } from 'node:fs';
import { buildSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const worlds = [...read('src/app-types.tsx').split('export const WORLDS')[1]
  .split('export const MENU_WORLD_IDS')[0].matchAll(/\{ id: '([a-z-]+)', label:/g)].map((m) => m[1]);
const sections = [...read('mobile/src/data/sections.ts')
  .matchAll(/id: '([a-z-]+)',\s*\n\s*title:/g)].map((m) => m[1]);
const screens = readdirSync(new URL('../mobile/src/screens', import.meta.url))
  .filter((f) => f.endsWith('.tsx'));
check('28 web worlds (laneD2 recount c32cb4ef; mobile parity 25/28, gaps stocks/markets/cameras)', worlds.length === 28, `${worlds.length}`);
check('25 unique mobile sections (bijection pinned by mobile-parity-matrix --check)',
  sections.length === 25 && new Set(sections).size === 25);
check('26 screen files = 25 sections + Sections deck', screens.length === 26, `${screens.length}`);

const kd = readdirSync(new URL('../packages/knowledge-data/src', import.meta.url))
  .filter((f) => f.endsWith('.ts')).map((f) => f.replace(/\.ts$/, ''));
const exportsMap = JSON.parse(read('packages/knowledge-data/package.json')).exports;
const exported = Object.keys(exportsMap).map((k) => k.replace('./', ''));
check(`knowledge-data exports cover all ${kd.length} modules`,
  kd.every((m) => exported.includes(m)),
  kd.filter((m) => !exported.includes(m)).join(','));
check('no export points at missing module', exported.every((e) => kd.includes(e)));

const out = buildSync({ entryPoints: [new URL('../src/landmark-windows.ts', import.meta.url).pathname],
  bundle: true, format: 'esm', write: false }).outputFiles[0].text;
const m = await import(`data:text/javascript,${encodeURIComponent(out)}`);
check('landmark clamp: 360px viewport caps width to 336', m.clampWindowSize(560, 720, 360).width === 336);
check('landmark clamp: desktop keeps 560, max 1400',
  m.clampWindowSize(560, 720, 1600).width === 560 && m.clampWindowSize(9999, 720, 3000).width === 1400);
check('landmark default at 360 fits viewport', m.defaultWindow('x', 360).width <= 336);
const ui = read('src/LandmarkWindows.tsx');
check('render width viewport-capped incl. stack offset',
  ui.includes('calc(100vw - ${24 + index * 24}px)'));
console.log(`\n${pass}/${pass + fail} mobile-proof-25 checks passed`);
process.exit(fail ? 1 : 0);
