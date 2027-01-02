// Preview gate — 360px static overflow check (LANE 01, 2026-12-15).
//
// WHAT THIS PROVES (static, no browser): the source carries the
// viewport/overflow guards the 360px preview gate relies on, and no
// element declares a fixed width wider than 360px at the base
// (unprefixed) breakpoint unless it is (a) inside an overflow-x-auto
// scroll container, or (b) capped by a 100vw-based max-width /
// min() expression in the same class/style. Wide tables must sit in
// their own horizontal scroll container, never force page scroll.
//
// WHAT THIS DOES NOT PROVE: rendered layout. jsdom has no layout
// engine and this lane has no live browser, so actual rendered
// horizontal overflow at 360px (home/lock + drawer, STAR orb,
// GSI button) stays UNMEASURED until the live-preview check in
// docs/PREVIEW-GATE-PREP-2026-12-15-FIX-FORWARD.md is run with a
// fresh profile. A green run here is NOT "preview verified live".
//
// Run: node scripts/preview-360-test.mjs   (no deps, no build needed)
// Exit 0 = every static check passed; 1 = at least one failed.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VIEWPORT = 360;

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? ` — ${detail}` : ''}`);
}

function walk(dir, exts, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, exts, out);
    else if (exts.some((e) => entry.endsWith(e))) out.push(full);
  }
  return out;
}

const srcFiles = walk(path.join(ROOT, 'src'), ['.tsx', '.ts', '.css']);
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const indexHtml = read('index.html');
const indexCss = read('src/index.css');

// --- Guards the gate relies on -------------------------------------------
check('viewport meta: width=device-width (360px device width honoured)',
  /name="viewport"[^>]*content="[^"]*width=device-width/.test(indexHtml));
check('html/body/#root overflow-x: clip (page never scrolls sideways)',
  /html,\s*body,\s*#root\s*\{[^}]*overflow-x:\s*(clip|hidden)/.test(indexCss));
check('img/video/canvas/svg capped at max-width: 100%',
  /img,\s*video,\s*canvas,\s*svg\s*\{\s*max-width:\s*100%/.test(indexCss));
check('GSI button wrapper + iframe capped at container width (360px lock card)',
  /\.mti6-gsi-button\s*\{[^}]*max-width:\s*100%/.test(indexCss)
  && /\.mti6-gsi-button iframe\s*\{[^}]*max-width:\s*100%\s*!important/.test(indexCss));

// --- Named 360px surfaces (regression pins) ------------------------------
const topbar = read('src/app-topbar.tsx');
check('platform drawer: w-[86vw] max-w-[380px] (309.6px at 360px viewport)',
  topbar.includes('w-[86vw] max-w-[380px]') && 0.86 * VIEWPORT < VIEWPORT);
const moneyBox = read('src/MoneyBoxMenu.tsx');
check('MoneyBox dialog: mobile fixed inset-x-2; sm:w-96 capped calc(100vw-2rem)',
  moneyBox.includes('fixed inset-x-2') && moneyBox.includes('sm:w-96 sm:max-w-[calc(100vw-2rem)]'));
const starOrb = read('src/app-star-orb.tsx');
check('STAR panel: w-[min(560px,calc(100vw-2.5rem))] (320px at 360px viewport)',
  starOrb.includes('w-[min(560px,calc(100vw-2.5rem))]'));

const landmarkWin = read('src/LandmarkWindows.tsx');
const landmarkData = read('src/landmark-windows.ts');
check('landmark windows: render width capped calc(100vw - offset) + clamp viewport-capped (360px proof)',
  landmarkWin.includes('calc(100vw - ${24 + index * 24}px)')
  && landmarkData.includes('viewportWidth - 24'));

// --- Fixed-width scan -----------------------------------------------------
// A width > 360px is a violation only at the base breakpoint and only
// when uncontained: responsive-prefixed (sm:/md:/lg:/xl:) widths do
// not apply at 360px; an overflow-x-auto ancestor scrolls internally;
// a same-attribute 100vw cap bounds the box to the viewport.
const RESPONSIVE = /^(sm|md|lg|xl|2xl):/;
function contained(text, idx) {
  const before = text.slice(Math.max(0, idx - 300), idx);
  if (before.includes('overflow-x-auto')) return true;
  // same class/style attribute: look at the enclosing quoted string
  const attrStart = Math.max(text.lastIndexOf('"', idx), text.lastIndexOf('`', idx), text.lastIndexOf('{', idx));
  const attr = text.slice(attrStart, idx + 200);
  return /max-w-\[(calc\(100vw|min\()/.test(attr) || attr.includes('max-w-full')
    || /maxWidth:\s*'calc\(100vw/.test(attr);
}

const violations = [];
for (const file of srcFiles) {
  const rel = path.relative(ROOT, file);
  const text = readFileSync(file, 'utf8');
  const lineOf = (idx) => text.slice(0, idx).split('\n').length;

  // Tailwind arbitrary px widths: w-[Npx] / min-w-[Npx]
  for (const m of text.matchAll(/(?<![\w-])([a-z0-9]+:)?(min-w|w)-\[(\d+)px\]/g)) {
    if (Number(m[3]) <= VIEWPORT) continue;
    if (m[1] && RESPONSIVE.test(m[1])) continue;
    if (contained(text, m.index)) continue;
    violations.push(`${rel}:${lineOf(m.index)} ${m[0]}`);
  }
  // Tailwind spacing widths: w-N / min-w-N (N * 4px; w-96 = 384px)
  for (const m of text.matchAll(/(?:^|[\s"'`{])((?:[a-z0-9]+:)?)(min-w|w)-(\d+(?:\.\d+)?)(?=[\s"'`])/g)) {
    if (Number(m[3]) * 4 <= VIEWPORT) continue;
    if (m[1] && RESPONSIVE.test(m[1])) continue;
    if (contained(text, m.index)) continue;
    violations.push(`${rel}:${lineOf(m.index)} ${m[1]}${m[2]}-${m[3]} (${Number(m[3]) * 4}px)`);
  }
  // Inline style fixed widths: width: 560 / minWidth: '560px'
  for (const m of text.matchAll(/(?<![\w(-])(width|minWidth):\s*'?(\d{3,})(?:px)?'?\b/g)) {
    if (Number(m[2]) <= VIEWPORT) continue;
    // landmark-windows.ts width literals are desktop clamp bounds/defaults;
    // rendered width is viewport-capped (named check above) — not a CSS box.
    if (rel === 'src/landmark-windows.ts') continue;
    if (rel === 'src/keyless-satellite-sectors.ts') continue; // width:512 = WMS image request size, not a CSS box (laneD2)
    if (contained(text, m.index)) continue;
    violations.push(`${rel}:${lineOf(m.index)} ${m[0]}`);
  }
  // Bare viewport-width boxes (100vw includes the scrollbar track)
  for (const m of text.matchAll(/\b(min-w-screen|w-screen)\b|width:\s*100vw/g)) {
    violations.push(`${rel}:${lineOf(m.index)} ${m[0]}`);
  }
  // Plain CSS fixed widths (media-query conditions excluded)
  if (file.endsWith('.css')) {
    for (const m of text.matchAll(/(?:^|[;{]\s*)(min-width|width):\s*(\d+)px/g)) {
      const lineStart = text.lastIndexOf('\n', m.index) + 1;
      if (text.slice(lineStart, m.index).includes('@media')) continue;
      if (Number(m[2]) > VIEWPORT) violations.push(`${rel}:${lineOf(m.index)} ${m[1]}: ${m[2]}px`);
    }
  }
}
check(`no uncontained fixed width > ${VIEWPORT}px at base breakpoint (${srcFiles.length} src files scanned)`,
  violations.length === 0, violations.join('; '));

// --- Wide tables scroll inside their own container ------------------------
const tableIssues = [];
let tableCount = 0;
for (const file of srcFiles.filter((f) => f.endsWith('.tsx'))) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/<table\b[^>]*>/g)) {
    tableCount++;
    const minW = m[0].match(/min-w-\[(\d+)px\]/);
    if (minW && Number(minW[1]) > VIEWPORT
      && !text.slice(Math.max(0, m.index - 300), m.index).includes('overflow-x-auto')) {
      tableIssues.push(`${path.relative(ROOT, file)} table min-w-[${minW[1]}px] without overflow-x-auto wrapper`);
    }
  }
}
check(`every wide table (${tableCount} tables) sits in an overflow-x-auto container`,
  tableIssues.length === 0, tableIssues.join('; '));

// --- 360 shell pins (Dec 20 mount/design fix) ------------------------------
check('pinned strip one-row internal scroll at 360 (flex-nowrap overflow-x-auto)',
  read('src/app-core.tsx').includes('flex-nowrap items-center gap-2 overflow-x-auto'));
check('topbar clock/weather/MoneyBox yield below 420px',
  (read('src/app-topbar.tsx').match(/hidden min-\[420px\]:block/g) ?? []).length >= 3);

// --- Tablet guard (Dec 26 phone/tablet check) ------------------------------
check('tablet 641-1024 popout capped inside viewport + safe-area',
  read('src/index.css').includes('@media (min-width: 641px) and (max-width: 1024px)')
  && read('src/index.css').includes('width: min(420px, calc(100vw - 2rem))'));

// --- Honest state ----------------------------------------------------------
console.log('UNMEASURED  rendered 360px overflow on live preview (home/lock + drawer, STAR orb, GSI) — no live browser in this lane; static checks above do not claim it.');

const failed = results.filter((r) => !r.ok).length;
console.log(`\nPreview 360 static gate: ${results.length - failed}/${results.length} passed${failed ? ` — ${failed} FAILED` : ''}`);
process.exitCode = failed === 0 ? 0 : 1;
