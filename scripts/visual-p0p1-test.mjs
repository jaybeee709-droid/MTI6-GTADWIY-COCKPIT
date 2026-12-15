/* Visual P0/P1 regression smoke (2026-12-13 audit).
 * Colour law: violet STAR idle, green profit/verified only,
 * red confirmed-active only, absence never green.
 * Static source assertions — no live data claimed. */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name, ok) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`); ok ? pass++ : fail++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const css = read('src/appearance.css');
check('orb glow scoped to idle, no !important override',
  css.includes("button[aria-label='STAR Orb'][data-orb-state='idle']") &&
  !/STAR Orb'\][^{]*\{[^}]*(border-color|box-shadow)[^}]*!important/.test(css));
check('default star glow violet', css.includes('--mti6-star-glow: #8b5cff'));
check('breathe animation idle-only',
  css.includes("[data-mti6-star-idle='on'] button[aria-label='STAR Orb'][data-orb-state='idle']"));

const appearance = read('src/appearance.ts');
check('default starGlow purple', appearance.includes("starGlow: 'purple'"));

const overlays = read('src/app-overlays.tsx');
check('wallet disabled not red', !overlays.includes('text-[#FF3B30]') && overlays.includes('text-[#FFB020] font-semibold">EXECUTE DISABLED'));

const tw = read('tailwind.config.js');
check('tailwind tokens reconciled #050505 family',
  tw.includes("bg: '#050505'") && tw.includes("surface: '#101010'") &&
  tw.includes("panel: '#151515'") && tw.includes("border: '#202020'") && !tw.includes('#06070B'));

const shared = read('src/screens/shared.tsx');
check('StatusPill warn #FFB020 + absence guard',
  shared.includes('#FFB020') && !shared.includes('#FFB800') && shared.includes('effectiveTone'));

const topbar = read('src/app-topbar.tsx');
check('drawer grids fixed cols-2 (no viewport breakpoints in 380px drawer)',
  !topbar.includes('md:grid-cols-3') && !topbar.includes('xl:grid-cols-'));
check('phone search/wallet/logo 44px, weather yields <420px, rail min width',
  topbar.includes('min-h-[44px] min-w-[44px]') && topbar.includes('min-[420px]:block') && topbar.includes('min-w-[72px]'));

const strips = read('src/app-strips.tsx');
check('floating window min() width + safe-area, close not red',
  strips.includes('w-[min(380px,calc(100vw-2rem))]') &&
  strips.includes('env(safe-area-inset-bottom)') && !strips.includes('#FF3B30'));

const globe = read('src/worlds/CryptoGlobe58.tsx');
/* cg58-star was superseded 2026-12-13 by Meaning Stars twinkle classes;
 * pin the full five-variant contract + dynamic binding instead. */
check('crypto phone centred-name logo sphere header', globe.includes('w-[240px]') &&
  !globe.includes('showLabel={false}') &&
  globe.includes('className={star.twinkleClass}') &&
  ['slow', 'double', 'glow', 'rapid', 'beacon'].every((t) => globe.includes(`mstar-twinkle-${t}`)) &&
  !globe.includes('CRYPTO GLOBE'));
check('58 evenly-spaced pins around wireframe sphere, phone chips min-h-44',
  globe.includes('360 - 90') && globe.includes('500 + 286 * cos') &&
  globe.includes('min-h-[44px] max-w-[150px]') &&
  !globe.includes('md:min-h-[36px]'));
check('dialog Esc/backdrop/focus trap/return, size row hidden <sm',
  globe.includes("e.key === 'Escape'") && globe.includes('e.target === e.currentTarget') &&
  globe.includes('returnFocusRef') && globe.includes('hidden items-center gap-1 sm:flex'));

const orb = read('src/app-star-orb.tsx');
check('STAR panel Esc + 44px targets + stronger backdrop',
  orb.includes("e.key === 'Escape'") && orb.includes('backdrop-blur-[6px]') && !orb.includes('h-7 '));

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
