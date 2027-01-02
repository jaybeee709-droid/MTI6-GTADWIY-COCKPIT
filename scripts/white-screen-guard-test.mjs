/* White-screen guard pins (owner Dec 25 2026): stale SW shell +
 * dead chunk hashes must never present as a blank white page.
 * Static-source checks: dark boot shell + watchdog recovery in
 * index.html, vite:preloadError one-shot reload + controllerchange
 * reload + clear-old-copy in main.tsx, boot-graph precache via
 * manifestTransforms in vite.config.ts, shell/asset cache headers
 * in netlify.toml.
 * Run: node scripts/white-screen-guard-test.mjs */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); ok ? pass++ : fail++; };
const read = (p) => { try { return readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'); } catch { return ''; } };
const html = read('index.html');
const main = read('src/main.tsx');
const vite = read('vite.config.ts');
const netlify = read('netlify.toml');

check('index paints dark before JS (CSS-var fallback #050505, laneD2)', /html, body \{[^}]*background: var\(--mti6-boot-bg, #050505\)/.test(html));
check('index boot loading note inside root', html.includes('id="mti6-boot"') && html.includes('Loading your cockpit'));
check('index watchdog 15s', html.includes('__mti6BootWatchdog') && html.includes('15000'));
check('watchdog recovery reload + clear old copy', html.includes('mti6-boot-reload') && html.includes('mti6-boot-clear'));
check('watchdog unregisters SW + deletes caches', html.includes('getRegistrations') && html.includes('caches.delete'));
check('watchdog never touches saved data', !/localStorage\.(clear|removeItem)|indexedDB\.deleteDatabase/.test(html));
check('eye comfort day cream preserved pre-paint', html.includes('mti6_eye_comfort_v1') && html.includes('#FFF8EC'));
check('main cancels watchdog on boot', main.includes('clearTimeout') && main.includes('__mti6BootWatchdog'));
check('vite:preloadError one-shot reload', main.includes('vite:preloadError') && main.includes('mti6_chunk_reload'));
check('controllerchange reload when prior controller', main.includes('controllerchange') && main.includes('navigator.serviceWorker.controller'));
check('boundary clear-old-copy recovery', main.includes('Clear old copy'));
check('boot-graph precache manifestTransform', vite.includes('manifestTransforms') && vite.includes('dist/index.html'));
check('world chunks no longer blanket-globIgnored', !vite.includes("'**/assets/world-*.js'"));
check('cleanupOutdatedCaches on', vite.includes('cleanupOutdatedCaches: true'));
check('netlify shell revalidates', netlify.includes('for = "/index.html"') && netlify.includes('no-cache, must-revalidate'));
check('netlify hashed assets immutable', netlify.includes('for = "/assets/*"') && netlify.includes('immutable'));

console.log(`white-screen-guard: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
