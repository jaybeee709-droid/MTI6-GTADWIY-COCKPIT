// Camera safety + nav grouping + logo drawer contract (owner Dec 25 19:13).
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const types = read('src/app-types.tsx');
const topbar = read('src/app-topbar.tsx');
const worlds = read('src/app-worlds.tsx');
const cam = read('src/worlds/CameraSafetyWorld.tsx');
const core = read('src/camera-safety.ts');
const settings = read('src/worlds/OtherWorlds-settings.tsx');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); };

// Nav: cameras in rail beside opportunities, crypto grouped adjacent
check('cameras world id + label', types.includes("| 'cameras'") && types.includes('📹 Live Feed / Cameras'));
const order = [...types.matchAll(/\{ id: '([\w-]+)', label:/g)].map((m) => m[1]);
check('28 sections', order.length === 28);
check('crypto trio adjacent', order.indexOf('crypto-market') === order.indexOf('crypto') + 1
  && order.indexOf('crypto-workspaces') === order.indexOf('crypto') + 2);
check('cameras next to opportunities', Math.abs(order.indexOf('cameras') - order.indexOf('opportunities')) === 1);
const groups = types.slice(types.indexOf('MENU_GROUPS'));
const grouped = [...groups.matchAll(/'([\w-]+)'/g)].map((m) => m[1])
  .filter((id) => order.includes(id));
check('drawer groups cover every section exactly once',
  grouped.length === 28 && new Set(grouped).size === 28);
check('crypto group holds all crypto', /DEX AND CEX — ALL TOGETHER.*'crypto', 'crypto-market', 'crypto-workspaces'/.test(groups));
check('cameras+safety group', groups.includes('📹 CAMERAS & SAFETY'));

// Logo drawer
check('logo top-left is menu button', topbar.includes('aria-label="MTI6 logo — open menu"')
  && topbar.includes('logo-512.webp') && topbar.includes('setMenuOpen'));
check('drawer grouped + huge targets', topbar.includes('MENU_GROUPS.map') && topbar.includes('min-h-[60px]'));
check('drawer aria/esc/inert kept', topbar.includes('role="dialog"') && topbar.includes('Escape') && topbar.includes('inert'));

// Camera section wiring + settings
check('cameras lazy world', worlds.includes("import('./worlds/CameraSafetyWorld')") && worlds.includes("case 'cameras':"));
check('settings tab cameras', settings.includes("'📹 Cameras & Safety'") && settings.includes('CameraSettingsPanel'));

// Safety honesty
check('car/body/room/place kinds', ['car', 'body', 'room', 'place'].every((k) => cam.includes(`'${k}'`)));
check('NOT_CONNECTED honest', cam.includes('NOT_CONNECTED') && core.includes('NOT_CONNECTED'));
check('still NEAR-LIVE never live video', core.includes('NEAR-LIVE STILL') && core.includes('NOT PLAYING — not live'));
check('person-present detection, no lecture copy', cam.includes('person-present') && !cam.includes('no face recognition') && !cam.includes('no tracking'));
check('no auto-call/share: tel owner tap', cam.includes('href="tel:911"') && cam.includes('Nothing was sent automatically'));
check('officer view expiring owner-tap', core.includes('makeOfficerShare') && cam.includes('OFFICER VIEW'));
check('playback timeline', cam.includes('▶ PLAYBACK') && cam.includes('event timeline'));
check('night guard + sensitivity settings', cam.includes('Night guard') && cam.includes('Alert sensitivity'));
check('localStorage only, no IDB footage', core.includes('localStorage') && !core.includes('indexedDB'));
check('credential URLs refused (secret wall)', cam.includes('u.username || u.password') && cam.includes('Never paste a camera password'));
check('free roam mimic for safety', cam.includes('mimics their general appearance'));

console.log(`camera-safety: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
