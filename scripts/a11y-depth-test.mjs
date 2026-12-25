/* A11y depth (2026-12-19): big readable / read-to-me / 44px /
 * contrast / one-tap. Pure logic executed via esbuild transform;
 * CSS + bar wiring pinned statically. No rendered claim. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
let pass = 0, fail = 0;
const check = (name, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const src = read('src/a11y-depth.ts');
const js = transformSync(src, { loader: 'ts', format: 'esm' }).code;
const mod = await import(`data:text/javascript,${encodeURIComponent(js)}`);
check('corrupt prefs fall back to defaults (never guessed ON)',
  JSON.stringify(mod.parseA11yPrefs('{bad')) === JSON.stringify(mod.A11Y_DEFAULTS) &&
  mod.parseA11yPrefs('{"bigText":9,"contrast":"yes"}').bigText === 0 &&
  mod.parseA11yPrefs('{"bigText":9,"contrast":"yes"}').contrast === false);
check('valid prefs parse exactly',
  JSON.stringify(mod.parseA11yPrefs('{"bigText":2,"contrast":true,"bigTargets":true}')) ===
  '{"bigText":2,"contrast":true,"bigTargets":true}');
const chunks = mod.chunkForSpeech(`One. ${'word '.repeat(120)}Done!`);
check('speech chunking: sentences kept, long run split <=220',
  chunks[0] === 'One.' && chunks.every((c) => c.length <= 220) && chunks.at(-1).endsWith('Done!'));
check('speech chunking: empty is empty (honest nothing-to-read)',
  mod.chunkForSpeech('   ').length === 0);
check('canSpeak false without browser speech (no fake read-to-me)', mod.canSpeak() === false);

const css = read('src/index.css');
check('44px height floor every pointer; 56px big-targets mode',
  css.includes("button, a[href], [role='button'] { min-height: 44px; }") &&
  css.includes("[data-a11y-targets]") && css.includes('min-height: 56px; min-width: 56px'));
check('big text: rem scale + 8-11px floor at both levels',
  css.includes("[data-a11y-text='1'] { font-size: 18px; }") &&
  css.includes("[data-a11y-text='2'] { font-size: 20px; }") &&
  css.includes('.text-\\[10px\\]') && css.includes('font-size: 15px !important'));
check('user high contrast independent of OS setting',
  css.includes("[data-a11y-contrast]") && css.includes('text-slate-'));
const bar = read('src/A11yBar.tsx');
check('one-tap bar: 56px text buttons, aria-pressed/expanded, live status',
  bar.includes('minHeight: 56') && bar.includes('aria-pressed') &&
  bar.includes('aria-expanded={open}') && bar.includes('aria-live="polite"') &&
  bar.includes('STAR read to me') && bar.includes('Stop reading'));
check('read-to-me honest when unavailable/empty',
  bar.includes('not available in this browser') && bar.includes('Nothing on this screen to read'));
const main = read('src/main.tsx');
check('bar mounted at root (owner lock included), prefs pre-paint',
  main.includes('<A11yBar />') && main.includes('applyA11yPrefs(loadA11yPrefs())'));
check('root error boundary: App + A11yBar wrapped, alert + big reload, no blank screen',
  main.includes('class RootErrorBoundary') && main.includes('getDerivedStateFromError') &&
  main.includes('role="alert"') && main.includes('Reload MTI6') &&
  main.includes('<RootErrorBoundary compact>'));
check('pre-mount init guarded: bad saved pref cannot block mounting',
  main.includes('const safeInit') && main.includes('safeInit(() => applyA11yPrefs(loadA11yPrefs()))'));
/* Eye Comfort (owner Dec 25): pure logic executed, CSS + wiring
 * pinned statically. Status hexes must never enter its block. */
const eyeJs = transformSync(read('src/eye-comfort.ts'), { loader: 'ts', format: 'esm' }).code;
const eye = await import(`data:text/javascript,${encodeURIComponent(eyeJs)}`);
const at = (h, m = 0) => new Date(2026, 11, 25, h, m);
check('eye comfort auto clock: day/night/late boundaries exact',
  eye.resolveEyeComfort('auto', at(18, 59)) === 'day' &&
  eye.resolveEyeComfort('auto', at(19)) === 'night' &&
  eye.resolveEyeComfort('auto', at(21, 59)) === 'night' &&
  eye.resolveEyeComfort('auto', at(22)) === 'late' &&
  eye.resolveEyeComfort('auto', at(5, 59)) === 'late' &&
  eye.resolveEyeComfort('auto', at(6)) === 'night' &&
  eye.resolveEyeComfort('auto', at(6, 59)) === 'night' &&
  eye.resolveEyeComfort('auto', at(7)) === 'day');
check('eye comfort forced modes: night stays night, day stays day, off is off',
  eye.resolveEyeComfort('night', at(12)) === 'night' &&
  eye.resolveEyeComfort('night', at(23)) === 'night' &&
  eye.resolveEyeComfort('day', at(23)) === 'day' &&
  eye.resolveEyeComfort('off', at(23)) === 'off');
check('eye comfort parse/load: absent or corrupt is off, never guessed ON',
  eye.EYE_COMFORT_KEY === 'mti6_eye_comfort_v1' &&
  eye.parseEyeComfort(null) === 'off' && eye.parseEyeComfort('{bad') === 'off' &&
  eye.parseEyeComfort('purple') === 'off' && eye.parseEyeComfort('night') === 'night' &&
  eye.loadEyeComfort() === 'off');
/* Stylesheet is injected from eye-comfort.ts (CSS bundle at
 * ceiling, JS has headroom — measured Dec 25). */
const eyeSrc = read('src/eye-comfort.ts');
const eyeBlock = eyeSrc.slice(eyeSrc.indexOf('EYE_COMFORT_CSS')).toLowerCase();
check('eye comfort CSS not in appearance.css (bundle ceiling)', !read('src/appearance.css').includes('data-eye-comfort'));
check('eye comfort CSS: data attr, warm palettes, glow dimmed, status hexes absent',
  eyeBlock.includes('html[data-eye-comfort]') &&
  eyeBlock.includes('#121a26') && eyeBlock.includes('#181410') &&
  eyeBlock.includes('#fff8ec') && eyeBlock.includes('--mti6-win-glow: 0') &&
  !eyeBlock.includes('#32d74b') && !eyeBlock.includes('#ff3b30') &&
  !eyeBlock.includes('#ffb020'));
check('eye comfort wiring: bar toggle, design 4 modes, pre-paint + clock',
  bar.includes('Eye Comfort:') && bar.includes("aria-pressed={eyeMode !== 'off'}") &&
  read('src/DesignSettingsPanel.tsx').includes('EYE_COMFORT_MODES') &&
  main.includes('applyEyeComfort(loadEyeComfort())') &&
  main.includes('startEyeComfortClock()'));
console.log(`\na11y-depth: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
