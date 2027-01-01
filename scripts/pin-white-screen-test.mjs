// Owner Jan 1 2027: "It wont let me put the pin in and a white
// screen shows after signing into into my email".
// Causes pinned: (1) bare bg-[#050505] Suspense fallback remapped
// to cream by Eye Comfort day = blank white screen while the lazy
// StartMenu chunk loads/fails; (2) PIN input below 340px tiles +
// 260px logo, below fold/keyboard, no focus/scroll; (3) boot
// watchdog cancelled on module eval, before mount was proven.
import { readFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const core = read('src/app-core.tsx');
const menu = read('src/StartMenu.tsx');
const main = read('src/main.tsx');
const index = read('index.html');
const lock = read('src/owner-lock.ts');
const pop = read('src/app-popouts.tsx');
const jwks = read('src/identity/verify-google-jwt.ts');
let pass = 0, fail = 0;
const check = (name, ok) => { console.log(`${ok ? 'ok' : 'FAIL'} - ${name}`); ok ? pass++ : fail++; };

// White screen: entry fallbacks are dark inline, labelled, recoverable
check('no bare cream-remappable entry fallback', !/Suspense fallback=\{<div className="min-h-screen bg-\[#(050505|000)\]"/.test(core));
check('EntryLoading inline dark (never eye-comfort remapped)', core.includes("background: '#050505'") && core.includes('EntryLoading'));
check('EntryLoading words + stuck recovery buttons', core.includes('Opening your start screen') && core.includes('Clear old copy') && core.includes('8000'));
check('entry chunks preloaded while locked', core.includes("import('./StartMenu')") && core.includes("import('./LogoSplash')") && core.includes("app.lockState === 'locked'"));
check('watchdog cancels only after mount proof', main.includes("getElementById('mti6-boot')") && main.includes('requestAnimationFrame'));
check('chunk-reload guard resets on good mount', main.includes("removeItem('mti6_chunk_reload')"));
check('boot colours readable in eye-comfort day', index.includes('--mti6-boot-bg') && index.includes('--mti6-boot-fg'));
check('error boundary dark reload + clear old copy', main.includes('MTI6 hit a display error') && main.includes('Clear old copy'));

// PIN: reachable first, focusable, keyboard-safe, bypass always huge
check('PIN modes compact (tiles/logo only in menu mode)', menu.includes("mode==='menu'?<><LiveTiles/>"));
check('ENTER WITHOUT PIN first in PIN form', menu.indexOf('ENTER WITHOUT PIN', menu.indexOf('<form')) < menu.indexOf('id="mti6-pin"'));
check('PIN input labelled + ref autofocus/scroll', menu.includes('htmlFor="mti6-pin"') && menu.includes('pinRef') && menu.includes('scrollIntoView') && menu.includes('.focus('));
check('PIN input keyboard attrs', menu.includes('autoCapitalize="none"') && menu.includes('enterKeyHint="go"') && menu.includes('inputMode="text"'));
check('PIN form Enter submits', menu.includes('<form onSubmit=') && menu.includes('type="submit"'));
check('PIN input fluid width 360px-safe', menu.includes("width:'min(92vw,360px)'") && menu.includes("boxSizing:'border-box'"));
check('bypass remembered, owner lock authority', menu.includes('setPinOptional(true)') && menu.includes('ENTER WITHOUT PIN'));
check('no credential logging in entry files', !/console\.(log|error)\([^)]*(pin|password)/i.test(menu + core));

check('GIS verify failure surfaces, never hangs silent', lock.includes("reason: 'VERIFY_FAILED'"));
check('mint + JWKS fetches time out', lock.includes('mintController') && jwks.includes('controller.abort()'));
check('mint failure re-renders Google button (no dead-end)', pop.includes('googleRenderedRef.current = false') && pop.includes('[clientId, googleDone]'));
check('mint runs once per ceremony', pop.includes('mintStartedRef'));
console.log(`pin-white-screen: ${pass}/${pass + fail} checks passed`);
process.exit(fail ? 1 : 0);
