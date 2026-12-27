/* Living logo splash pins (owner Dec 25): static-source checks only,
 * no rendered claim. Contract: src/LogoSplash.tsx exports LogoSplash
 * + LOGO_SPLASH_MS=7000, full-screen overlay, tap/key skip, 7s timer
 * firing onDone once, pulse + twinkling stars over landmass zones
 * (x outside the 40-60% shield band, no red), reduced-motion and
 * html[data-eye-comfort] handling, TS-injected CSS. StartMenu wires
 * it before onEnter on every entry path (single enter funnel, or an
 * initially-shown gate the menu cannot be reached past).
 * Run: node scripts/logo-splash-test.mjs */
import { readFileSync } from 'node:fs';
let pass = 0, fail = 0;
const check = (name, ok, d = '') => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || !d ? '' : ` — ${d}`}`); ok ? pass++ : fail++; };
const readOrNull = (p) => { try { return readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'); } catch { return null; } };
/* Comments must not satisfy (or trip) a pin: strip them everywhere. */
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const balanced = (s, start) => {
  const open = s[start], close = open === '[' ? ']' : '}';
  let depth = 0, quote = null;
  for (let i = start; i < s.length; i++) {
    const c = s[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = null; continue; }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === open) depth++;
    else if (c === close && --depth === 0) return s.slice(start, i + 1);
  }
  return s.slice(start);
};
/* Literal array/object regions for declarations whose name matches. */
const declRegions = (src, nameRe) => {
  const regions = [];
  for (const m of src.matchAll(/\b(?:const|let|var)\s+(\w+)\b[^=;]*=/g)) {
    if (!nameRe.test(m[1])) continue;
    const rest = src.slice(m.index + m[0].length);
    const open = rest.search(/[[{]/);
    const semi = rest.indexOf(';');
    if (open >= 0 && open <= 40 && (semi < 0 || open < semi)) regions.push(balanced(rest, open));
  }
  return regions;
};

const raw = readOrNull('src/LogoSplash.tsx');
check('src/LogoSplash.tsx exists', raw !== null, 'component not written yet');
const src = raw === null ? '' : stripComments(raw);

if (raw !== null) {
  check('exports LogoSplash component',
    /export\s+(?:default\s+)?(?:function|const|class)\s+LogoSplash\b/.test(src) ||
    /export\s*\{[^}]*\bLogoSplash\b/.test(src) ||
    /export\s+default\s+LogoSplash\b/.test(src));
  check('LOGO_SPLASH_MS exported and exactly 7000',
    /const\s+LOGO_SPLASH_MS\s*(?::\s*number\s*)?=\s*7_?000\b/.test(src) &&
    (/export\s+const\s+LOGO_SPLASH_MS\b/.test(src) || /export\s*\{[^}]*\bLOGO_SPLASH_MS\b/.test(src)),
    'want export const LOGO_SPLASH_MS = 7000');
  const timerAt = [...src.matchAll(/setTimeout\s*\(/g)];
  check('timer scheduled from LOGO_SPLASH_MS (not a second hard-coded delay)',
    timerAt.some((m) => src.slice(m.index, m.index + 300).includes('LOGO_SPLASH_MS')) ||
    (timerAt.length > 0 && /\w+\s*=\s*LOGO_SPLASH_MS\b/.test(src)),
    `setTimeout calls: ${timerAt.length}`);
  const guardRef = [...src.matchAll(/if\s*\(\s*!?\s*(\w+Ref)\.current\s*\)/g)]
    .some((m) => new RegExp(`${m[1]}\\.current\\s*=\\s*true`).test(src));
  const guardFlag = /if\s*\(\s*(\w+)\s*\)\s*(?:return|\{\s*return)[\s\S]{0,80}?\1\s*=\s*true/.test(src) ||
    (/if\s*\(\s*\w*(?:done|finish|dismiss|closed)\w*\s*\)\s*return/i.test(src) &&
     /set\w*(?:Done|Finish|Dismiss|Closed)\w*\(\s*true\s*\)/.test(src));
  check('onDone fires once (guard checked and set before calling)', guardRef || guardFlag,
    'want e.g. if (doneRef.current) return; doneRef.current = true;');
  check('timer cleanup present (clearTimeout)', /clearTimeout\s*\(/.test(src));
  check('tap/click skip handler present',
    /onClick|onPointerDown|onTouchStart|addEventListener\(\s*['"](?:click|pointerdown|touchstart)['"]/.test(src));
  const keyHandler = /onKeyDown|onKeyUp|addEventListener\(\s*['"]key(?:down|up)['"]/.test(src);
  const keyReachable = /addEventListener\(\s*['"]key(?:down|up)['"]/.test(src) ||
    /tabIndex|autoFocus|<button/.test(src);
  check('keyboard skip handler present and reachable (window listener, or focusable overlay)',
    keyHandler && keyReachable, `handler=${keyHandler} reachable=${keyReachable}`);
  const fixed = /position\s*:\s*['"]fixed['"]|position\s*:\s*fixed\b|className\s*=\s*["'`{][^"'`]*\bfixed\b/.test(src);
  const full = /inset\s*:\s*0\b|\binset-0\b|100d?v[wh]|top\s*:\s*0[\s\S]{0,160}left\s*:\s*0/.test(src);
  check('full-screen overlay (fixed + inset-0 / full viewport)', fixed && full,
    `fixed=${fixed} full=${full}`);
  check('logo rendered in splash',
    /Mti6Logo\w*|logo-768|<img\b|alt\s*=\s*["'][^"']*logo/i.test(src));
  check('pulse animation (pulse/breathe keyframes scaling the logo)',
    /(pulse|breathe|heartbeat)/i.test(src) && /scale\(/.test(src) && /animation/.test(src));
  check('twinkling stars (twinkle/star keyframes animating opacity)',
    (/(twinkl|sparkle|blink)/i.test(src) || /@keyframes\s+[\w-]*star/i.test(src)) &&
    /opacity/.test(src) && /animation/.test(src));
  check('CSS injected from TS (<style> or created style element, with @keyframes)',
    (/<style[\s>]|createElement\(\s*['"]style['"]\s*\)/.test(src)) && /@keyframes/.test(src));
  const rmAt = src.search(/prefers-reduced-motion/);
  check('prefers-reduced-motion rule stills animation (or matchMedia gates it)',
    (rmAt >= 0 && /animation\s*:\s*none|animation-duration|transition\s*:\s*none/.test(src.slice(rmAt, rmAt + 700))) ||
    /matchMedia\([^)]*prefers-reduced-motion/.test(src),
    rmAt < 0 ? 'no prefers-reduced-motion anywhere' : 'rule found but no animation stilling near it');
  const eyeAt = src.search(/html\s*\[\s*data-eye-comfort/);
  check('html[data-eye-comfort] rule pauses/dims splash animation',
    eyeAt >= 0 && /animation|opacity|filter|display\s*:\s*none/.test(src.slice(eyeAt, eyeAt + 800)),
    eyeAt < 0 ? 'no html[data-eye-comfort] selector' : 'selector found but no effect near it');

  /* Stars: literal array of {x,...} / tuples, or a generated field
   * (STAR_COUNT / Array.from length) placed by landmass zones. */
  const starText = declRegions(src, /(?:STAR|TWINKL|SPARKL)/i)
    .filter((r) => r.startsWith('[')).join('\n');
  const region = starText || src;
  const xKeys = [...region.matchAll(/\b(?:posX|cx|left|x)\s*:/g)].length;
  const tuples = [...region.matchAll(/\[\s*\d+(?:\.\d+)?\s*,/g)].length;
  const genCount = Math.max(0,
    ...[...src.matchAll(/\b\w*(?:STAR|TWINKL)\w*COUNT\w*\s*=\s*(\d+)/gi)].map((m) => +m[1]),
    ...[...src.matchAll(/Array\.from\(\s*\{\s*length\s*:\s*(\d+)\s*\}/g)].map((m) => +m[1]));
  const starCount = Math.max(xKeys, tuples, genCount);
  check('star array present with at least 24 stars', starCount >= 24,
    `counted ${starCount} (x-entries=${xKeys} tuples=${tuples} generated=${genCount})`);

  const literalXs = [...region.matchAll(/\b(?:posX|cx|left|x)\s*:\s*['"]?(\d+(?:\.\d+)?)%?['"]?\s*[,}]/g)]
    .map((m) => +m[1]);
  const tupleXs = [...region.matchAll(/\[\s*(\d+(?:\.\d+)?)\s*,/g)].map((m) => +m[1]);
  let xs = literalXs.length >= tupleXs.length ? literalXs : tupleXs;
  if (xs.length && Math.max(...xs) <= 1) xs = xs.map((x) => x * 100);
  else if (xs.length && Math.max(...xs) > 100 && /viewBox\s*=\s*["'{][^"'}]*\b1000\b/.test(src)) {
    xs = xs.map((x) => x / 10);
  }
  const inBand = xs.filter((x) => x > 40 && x < 60);
  /* Zone fallback for generated/computed placement: every landmass
   * x-range must sit wholly left of 40 or right of 60, both sides. */
  const zoneText = declRegions(src, /(?:ZONE|LAND)/i).join('\n');
  const ranges = [];
  const zMins = [...zoneText.matchAll(/\b(?:xMin|minX|min|left|x0)\s*:\s*(\d+(?:\.\d+)?)/g)].map((m) => +m[1]);
  const zMaxs = [...zoneText.matchAll(/\b(?:xMax|maxX|max|right|x1)\s*:\s*(\d+(?:\.\d+)?)/g)].map((m) => +m[1]);
  zMins.forEach((a, i) => { if (zMaxs[i] != null) ranges.push([a, zMaxs[i]]); });
  if (!ranges.length) {
    for (const m of zoneText.matchAll(/\bx\s*:\s*\[\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*\]/g)) {
      ranges.push([+m[1], +m[2]]);
    }
  }
  if (!ranges.length) {
    for (const m of zoneText.matchAll(/\[\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*\]/g)) {
      ranges.push([+m[1], +m[2]]);
    }
  }
  const normRanges = ranges.map(([a, b]) => (Math.max(a, b) <= 1 ? [a * 100, b * 100] : [a, b]));
  const zonesOk = (normRanges.length >= 2 &&
      normRanges.every(([a, b]) => b <= 40 || a >= 60) &&
      normRanges.some(([, b]) => b <= 40) && normRanges.some(([a]) => a >= 60)) ||
    ((+((src.match(/\bLEFT\w*(?:ZONE|MAX|EDGE)\w*\s*=\s*(\d+(?:\.\d+)?)/i) || [])[1] ?? 99)) <= 40 &&
     (+((src.match(/\bRIGHT\w*(?:ZONE|MIN|EDGE)\w*\s*=\s*(\d+(?:\.\d+)?)/i) || [])[1] ?? 0)) >= 60);
  check('star x-coords avoid shield center band 40-60%',
    xs.length >= 12 ? inBand.length === 0 : zonesOk && inBand.length === 0,
    xs.length >= 12
      ? `${xs.length} x-coords parsed, in band: ${inBand.join(', ') || 'none'}`
      : `only ${xs.length} literal x-coords; zone ranges=${JSON.stringify(normRanges)} zonesOk=${zonesOk}`);

  check('no red in splash colors (no #FF3B30 / red / pure-red rgb)',
    !/#ff3b30|#ff0000|#f00\b|rgb\(\s*255\s*,\s*0\s*,\s*0\s*\)|\bred\b/i.test(src));
  check('no PIN values or PIN helpers in LogoSplash',
    !/\bpin\b|checkPin|setupPins|changePins|validPin|['"]\d{4,6}['"]/i.test(src));
  check('no IndexedDB in LogoSplash', !/indexedDB/i.test(src));
  check('no localStorage in LogoSplash', !/localStorage/.test(src));
  check('skip is discoverable (tap/press hint text or aria-label)',
    /aria-label\s*=\s*["'][^"']*(tap|press|skip|continue)/i.test(src) ||
    />\s*[^<{]{0,60}\b(tap|press)\b/i.test(src) ||
    /['"][^'"]*\b(tap|press)\b[^'"]*(continue|skip|enter|anywhere)/i.test(src));
}

/* StartMenu wiring: splash before onEnter on ALL entry paths. */
const menuRaw = readOrNull('src/StartMenu.tsx');
const menu = menuRaw === null ? '' : stripComments(menuRaw);
check('StartMenu imports LogoSplash from ./LogoSplash',
  /LogoSplash[^;]{0,80}from\s*['"]\.\/LogoSplash(?:\.tsx)?['"]/.test(menu) ||
  /import\(\s*['"]\.\/LogoSplash(?:\.tsx)?['"]\s*\)/.test(menu));
check('StartMenu holds splash state (splash named beyond the component)',
  /splash/i.test(menu.replace(/LogoSplash/g, '')) && /useState/.test(menu));
const splashTag = (menu.match(/<LogoSplash[\s\S]{0,1200}?(?:\/>|<\/LogoSplash>)/) || [''])[0];
check('StartMenu renders <LogoSplash onDone=...>', splashTag !== '' && /onDone\s*=/.test(splashTag),
  splashTag === '' ? 'no <LogoSplash> tag found' : 'tag found without onDone prop');
const handlerMatch = splashTag.match(/onDone\s*=\s*\{\s*(?:\(\s*\)\s*=>\s*)?([A-Za-z_$][\w$]*)\s*(?:\(\s*\))?\s*\}/);
const handlerBody = handlerMatch && handlerMatch[1] !== 'onEnter'
  ? (menu.match(new RegExp(`(?:const|let|function)\\s+${handlerMatch[1]}\\b[\\s\\S]{0,300}`)) || [''])[0]
  : '';
const doneText = splashTag + handlerBody;
const directEnter = [...menu.matchAll(/(?<![\w.])onEnter\s*\(\s*\)/g)].length;
const funnel = directEnter <= 1 && /onEnter/.test(doneText);
const startsShown = /\[\s*\w*splash\w*\s*,\s*set\w+\s*\]\s*=\s*useState(?:<[^>]*>)?\(\s*(?:\(\)\s*=>\s*)?true\s*\)/i.test(menu) ||
  /useState(?:<[^>]*>)?\(\s*['"]splash['"]\s*\)/.test(menu);
const tagAt = menu.indexOf('<LogoSplash');
const gatedRender = (tagAt >= 0 && /splash/i.test(menu.slice(Math.max(0, tagAt - 250), tagAt)) &&
    /&&|\?|if\s*\(/.test(menu.slice(Math.max(0, tagAt - 250), tagAt))) ||
  /\w+\s*=\s*\{\s*\w*splash\w*\s*\}/i.test(splashTag);
const initialGate = startsShown && gatedRender &&
  /set\w+\(\s*false\s*\)|setMode\(\s*['"]menu['"]\s*\)|onEnter/.test(doneText);
check('splash shows before onEnter on all paths (single enter funnel, or initial gate)',
  funnel || initialGate,
  `direct onEnter()=${directEnter} funnel=${funnel} initialGate=${initialGate} ` +
  `(startsShown=${startsShown} gatedRender=${gatedRender}) — a path calling onEnter() ` +
  'directly while others show the splash bypasses it');
check('existing entry paths retained (PIN check + optional-PIN bypass)',
  /checkPin\s*\(/.test(menu) && /pinOptional\s*\(/.test(menu) && /bypass|ENTER WITHOUT PIN/.test(menu));

/* Big logo after sign-in (owner Dec 26): app-core gates the logo
 * between the owner-lock sign-in and the start menu / platform.
 * Fresh unlock arms it even when the session already entered (the
 * reported bug: sign-in went straight to the platform, no logo);
 * first entry arms it too; ?panel= pop-outs skip it; StartMenu
 * skipSplash prevents a double logo in one entry. */
const coreRaw = readOrNull('src/app-core.tsx');
const core = coreRaw === null ? '' : stripComments(coreRaw);
check('app-core imports LogoSplash', /import\(\s*['"]\.\/LogoSplash['"]\s*\)/.test(core));
check('fresh unlock arms the logo gate (onUnlocked sets logoGate)',
  /onUnlocked=\{[^}]*setLogoGate\(\s*true\s*\)/.test(core));
/* Entry order lane 20 (2026-12-27): password -> PIN/start ->
 * logo -> app. Logo gate in app-core only for already-entered
 * fresh unlock; not-entered goes to StartMenu (PIN first, its
 * enter() shows the logo after PIN/bypass, once per entry). */
check('logo gate only after PIN done (entered), pop-outs skipped',
  /!panelParam\s*&&\s*!logoDone\s*&&\s*logoGate\s*&&\s*entered/.test(core));
check('app-core does NOT skipSplash (StartMenu logo after PIN)',
  !/<StartMenu\s+skipSplash\b/.test(core) && /<StartMenu\s+onEnter=/.test(core));
check('StartMenu honours skipSplash (enter goes straight to onEnter)',
  /skipSplash/.test(menu) && /if\s*\(\s*skipSplash\s*\)\s*onEnter\(\s*\)/.test(menu));

console.log(`\nlogo-splash: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
