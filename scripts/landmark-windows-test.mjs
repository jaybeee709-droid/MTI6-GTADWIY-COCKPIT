/* Landmark windows: toggles, resizable screens, purple minimize bar. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (n, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${n}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
// bundle the join (landmark-windows imports the existing models)
const { buildSync } = await import('esbuild');
const out = buildSync({ entryPoints: [new URL('../src/landmark-windows.ts', import.meta.url).pathname],
  bundle: true, format: 'esm', write: false, logLevel: 'silent' });
const m = await import(`data:text/javascript,${encodeURIComponent(out.outputFiles[0].text)}`);
check('25 landmarks joined: 19 NYC credited + 6 world gaps, past/live selectors', m.LANDMARKS.length === 25 &&
  m.LANDMARKS.filter((l) => l.photos.some((p) => p.status === 'REAL_PHOTO_CREDITED')).length === 19 &&
  m.LANDMARKS.filter((l) => l.photos.every((p) => p.status === 'GAP_AWAITING_VERIFIED_PHOTO' && !p.photo)).length === 6 &&
  m.LANDMARKS.reduce((n, l) => n + l.photos.filter((p) => p.photo).length, 0) === 25 &&
  m.LANDMARKS.every((l) => l.videos.filter((v) => v.kind === 'live').length === 6 &&
    l.videos.some((v) => v.kind === 'past' && v.status === 'NOT_CONNECTED')));
check('credited photos carry attribution+source+license; NYCDOT blocked not ingested',
  m.LANDMARKS.flatMap((l) => l.photos).filter((p) => p.photo)
    .every((p) => p.photo.attribution && p.photo.sourceUrl && p.photo.license) &&
  m.LANDMARKS[0].videos.find((v) => v.id === 'feed-nycdot').status === 'BLOCKED_AGREEMENT');
check('honest GAP/NO_DATA, clothing colours only, CAN_EXECUTE false',
  m.LANDMARK_CAN_EXECUTE === false && m.validateLandmarks().length === 0 &&
  m.LANDMARKS.every((l) => l.peopleClothingColors === 'NO_DATA'));
check('purple bar + green restore dot', m.MINIMIZE_BAR_COLOR === '#8B5CFF' && m.RESTORE_DOT_COLOR === '#32D74B');
const w = m.defaultWindow('world-eiffel-tower');
check('square toggle full<->medium', m.toggleFull(w).sizeMode === 'full' && m.toggleFull(m.toggleFull(w)).sizeMode === 'medium');
check('line minimize + restore', m.minimizeWindow(w).minimized === true && m.restoreWindow(m.minimizeWindow(w)).minimized === false);
check('resize clamp min/max', m.clampWindowSize(10, 99999).width === 320 && m.clampWindowSize(10, 99999).height === 1100);
check('persist parse drops unknown, corrupt empty',
  m.parseLandmarkWindows('[{"landmarkId":"world-eiffel-tower","minimized":true},{"landmarkId":"evil"}]').length === 1 &&
  m.parseLandmarkWindows('{bad').length === 0);
const ui = read('src/LandmarkWindows.tsx');
check('UI: toggle buttons aria-pressed 56px, photo top, info, video toggle scroll selector',
  ui.includes('aria-pressed') && ui.includes('min-h-[56px]') && ui.includes('Select photo') &&
  ui.includes('Live feeds') && ui.includes('Past videos') && ui.includes('overflow-y-auto'));
check('UI: drag edges, square/line toggles, purple bar fixed bottom, green bubble restore',
  ui.includes('startResize') && ui.includes('Square toggle') && ui.includes('Minimize to purple bar') &&
  ui.includes("position: 'fixed'") && ui.includes('MINIMIZE_BAR_COLOR') && ui.includes('RESTORE_DOT_COLOR'));
check('UI: no tracking/identification/credentials code',
  !/geolocation|face|password|fetch\(/i.test(ui));
const core = read('src/app-core.tsx');
check('shell: lazy LandmarkWindows at app root (bar on every screen)',
  core.includes("import('./LandmarkWindows')") && core.includes('<LandmarkWindows />'));
console.log(`\nlandmark-windows: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
