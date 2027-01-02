/* Wave6 A11Y/PERF/APPEARANCE (2026-12-15): next slice after
 * Wave5 (9d97e4a, in e2056f6).
 *
 * Holes Wave5's census could not see:
 *  - dialog/focus: every aria-modal file handled Escape, but
 *    only 3 trapped Tab — the rest promised inert background
 *    while focus walked out. One central trap (dialog-focus.ts,
 *    installed in main.tsx) now owns Tab for the topmost modal.
 *  - AA guarantee: holographic-glass rgba surfaces were filtered
 *    out of the census, alert/focus shades were guarded on
 *    bg+surface but not surface2, and the STAR-glow border /
 *    globe route line were unguarded (white = 1.00:1 on the
 *    light theme). Effective (composited) surfaces now carry
 *    text/muted/accent >= 4.5 and alert/focus/glow/route >= 3.
 *  - 44px ratchet: range/color/file inputs had NO coarse floor
 *    and checkbox/radio labels were not targets; selects/inputs
 *    had height but no min-width. Floors extended; the button
 *    census ratchet re-run so it cannot regress.
 *  - appearance normalize: a persisted preset could claim
 *    builtin (hiding Delete) or reuse a builtin id (duplicate
 *    React key), ids could carry quotes/spaces, names could
 *    carry bidi/control label-spoofing characters, createdAt
 *    any finite number, and applyGlobeDesign spread unbounded
 *    hand-edited keys into the map-view blob forever.
 *  - perf/bundle: precache measure counted sw.js/workbox (the
 *    SW itself, never precached); lazy world chunks had no
 *    per-chunk ceiling or count ratchet.
 * Appearance still imports nothing and reaches no canonical
 * data, IDs, taxonomy, permissions, routing or execution —
 * form only. Static + bundled-module + fake-DOM assertions;
 * rendered sizes / runtime perf stay UNMEASURED. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  installLocalStorageShim, loadBundled, makeChecks, finish,
} from './workforce-test-helpers.mjs';

const store = installLocalStorageShim();
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
const a = await loadBundled('src/appearance.ts', 'w6-appearance');
const df = await loadBundled('src/dialog-focus.ts', 'w6-dialog-focus');
const { check, report } = makeChecks('Wave6 a11y/perf/appearance');
const ratio = a.contrastRatio;

/* ---- AA: effective surfaces incl. rgba, all themes ---- */
check('compositeOver: rgba surface over bg is the tone text sits on',
  a.compositeOver('rgba(16,24,40,0.72)', '#060A12') === '#0D1422' &&
  a.compositeOver('#101010', '#050505') === '#101010' &&
  a.compositeOver('rgba(255,255,255,0)', '#050505') === '#050505' &&
  a.compositeOver('rgba(255,255,255,1)', '#050505') === '#FFFFFF');
for (const theme of a.THEMES) {
  const t = a.resolveTheme({ ...a.DEFAULT_APPEARANCE, themeId: theme.id });
  const surfaces = a.effectiveSurfaces(t);
  check(`theme ${theme.id}: text/muted/accent >=4.5 on effective bg/surface/surface2`,
    surfaces.length === 3 && surfaces.every((s) =>
      ratio(t.text, s) >= 4.5 && ratio(t.muted, s) >= 4.5 &&
      ratio(t.accent, s) >= 4.5),
    surfaces.map((s) => `${ratio(t.muted, s).toFixed(2)}`).join('/'));
}
const holo = a.resolveTheme({ ...a.DEFAULT_APPEARANCE, themeId: 'holographic-glass' });
check('holographic-glass: rgba surfaces composited, picks stand byte-identical',
  holo.surface === 'rgba(16,24,40,0.72)' && holo.text === '#F0F9FF' &&
  holo.muted === '#A5C4D8' && holo.accent === '#7DD3FC');
check('white glow/route on light theme shade to >=3:1; dark-deck picks stand',
  ratio(a.readableShade('#FFFFFF', ['#F2F4F7', '#FFFFFF', '#E8ECF1'], 3, '#000000'), '#FFFFFF') >= 3 &&
  a.readableShade('#8B5CFF', ['#050505', '#101010', '#151515'], 3, '#FFFFFF') === '#8B5CFF');
const appSrc = read('src/appearance.ts');
check('applied alert/focus/glow/route vars guard on effective surfaces (incl surface2)',
  appSrc.includes('const alertBg = effectiveSurfaces(t)') &&
  appSrc.includes("set('--mti6-star-glow', readableShade(starGlowHex(s), alertBg, 3, toward))") &&
  appSrc.includes("set('--mti6-route', readableShade(GLOBE_ROUTE_COLORS[s.globeRoute], alertBg, 3, toward))") &&
  appSrc.includes("readableShade(s.alertColors.critical, alertBg, 3, toward)"));
check('appearance imports nothing; no canonical/permission/execution reach',
  !/^import /m.test(appSrc) &&
  !/canExecute|signTransaction|sendTransaction|fetch\(/.test(appSrc));

/* ---- appearance normalize depth ---- */
const png = 'data:image/png;base64,iVBORw0KGgo=';
const valid = {
  ...a.DEFAULT_APPEARANCE,
  media: [{ id: 'media-1', name: 'Deck', kind: 'wallpaper', source: 'User Uploaded', license: 'mine', dataUrl: png, createdAt: 123 }],
  activeWallpaper: 'media-1',
  presets: [{ id: 'preset-9', name: 'Mine', createdAt: 456, snapshot: { ...a.DEFAULT_APPEARANCE, activeWallpaper: 'media-1' } }],
};
const roundTrip = a.normalizeAppearance(JSON.parse(JSON.stringify(valid)));
check('valid Studio state round-trips (media/preset/wallpaper kept)',
  roundTrip.media.length === 1 && roundTrip.presets.length === 1 &&
  roundTrip.activeWallpaper === 'media-1' &&
  roundTrip.presets[0].snapshot.activeWallpaper === 'media-1' &&
  roundTrip.media[0].createdAt === 123 && roundTrip.presets[0].createdAt === 456);
const spoof = a.normalizeAppearance({
  ...a.DEFAULT_APPEARANCE,
  media: [
    { id: 'bad id"', name: 'x', kind: 'wallpaper', dataUrl: png, createdAt: -5 },
    { id: 'media-2', name: '‮evil', kind: 'wallpaper', dataUrl: png, createdAt: 9e15 },
  ],
  presets: [
    { id: 'preset-electric-blue', name: 'Fake builtin', builtin: true, createdAt: 1, snapshot: { ...a.DEFAULT_APPEARANCE } },
    { id: 'preset-2', name: '‮Spoof', builtin: true, createdAt: -1, snapshot: { ...a.DEFAULT_APPEARANCE } },
    { id: 'preset-3', name: '   ', createdAt: 1, snapshot: { ...a.DEFAULT_APPEARANCE } },
  ],
});
check('normalize: builtin claim stripped, builtin id dropped, bad media id dropped',
  spoof.presets.length === 2 &&
  spoof.presets.every((p) => p.builtin === undefined) &&
  spoof.media.length === 1 && spoof.media[0].id === 'media-2');
check('normalize: bidi/control stripped from names, empty name falls back',
  spoof.media[0].name === 'evil' &&
  spoof.presets[0].name === 'Spoof' &&
  spoof.presets[1].name === 'Untitled preset');
check('normalize: createdAt clamped to sane epoch range',
  spoof.media[0].createdAt === 0 && spoof.presets[0].createdAt === 0);
check('every builtinPresets id is rejected from persisted presets',
  a.builtinPresets().every((b) => a.normalizeAppearance({
    presets: [{ id: b.id, name: 'x', snapshot: {} }],
  }).presets.length === 0));

/* applyGlobeDesign: only known map-view keys carry forward. */
store.set(a.MAP_VIEW_SEL_KEY, JSON.stringify({
  lens: 'crypto', tilt: 30, evil: 'x'.repeat(5000),
  nested: { a: 1 }, base: 'satellite', '__proto__': { polluted: true },
}));
a.applyGlobeDesign('wireframe');
const stored = JSON.parse(store.get(a.MAP_VIEW_SEL_KEY));
check('applyGlobeDesign: allowlisted keys only, design applied, no pollution',
  stored.base === 'floor' && stored.terrain === 'off' &&
  stored.lens === 'crypto' && stored.tilt === 30 &&
  !('evil' in stored) && !('nested' in stored) &&
  ({}).polluted === undefined);

/* ---- dialog/focus trap (fake DOM, logic only) ---- */
const el = (opts = {}) => ({
  disabled: !!opts.disabled,
  focused: false,
  attrs: {},
  closest: (sel) => (opts.hiddenAncestor && sel.includes('[hidden]') ? {} : null),
  focus() { this.focused = true; },
  hasAttribute(k) { return k in this.attrs; },
  setAttribute(k, v) { this.attrs[k] = v; },
});
const dialog = (stops) => ({
  stops,
  attrs: {},
  querySelectorAll: () => stops,
  contains: (n) => stops.includes(n),
  focus() { this.focused = true; },
  hasAttribute(k) { return k in this.attrs; },
  setAttribute(k, v) { this.attrs[k] = v; },
});
const tab = (doc, shiftKey = false) => {
  let prevented = false;
  const handled = df.handleDialogTab(
    { key: 'Tab', shiftKey, preventDefault: () => { prevented = true; } }, doc);
  return { handled, prevented };
};
{
  const [b1, b2, b3] = [el(), el(), el()];
  const d = dialog([b1, b2, b3]);
  const doc = { querySelectorAll: () => [d], activeElement: b3 };
  const fwd = tab(doc);
  check('trap: Tab on last stop wraps to first', fwd.handled && fwd.prevented && b1.focused);
  doc.activeElement = b1;
  const back = tab(doc, true);
  check('trap: Shift+Tab on first stop wraps to last', back.handled && b3.focused);
  doc.activeElement = b2;
  const mid = tab(doc);
  check('trap: mid-dialog Tab untouched (native order)', !mid.handled && !mid.prevented);
  doc.activeElement = el(); // background control
  const pull = tab(doc);
  check('trap: focus outside modal pulled to first stop', pull.handled && b1.focused);
  doc.activeElement = null;
  const pullBack = tab(doc, true);
  check('trap: Shift+Tab from outside pulled to last stop', pullBack.handled && b3.focused);
}
{
  const hidden = el({ hiddenAncestor: true });
  const disabled = el({ disabled: true });
  const ok = el();
  const d = dialog([hidden, disabled, ok]);
  check('trap: hidden/disabled stops excluded',
    df.dialogFocusables(d).length === 1 && df.dialogFocusables(d)[0] === ok);
  const empty = dialog([]);
  const doc = { querySelectorAll: () => [empty], activeElement: null };
  const held = tab(doc);
  check('trap: dialog with no stops holds focus on itself (tabindex=-1)',
    held.handled && empty.focused && empty.attrs.tabindex === '-1');
  const noModal = { querySelectorAll: () => [], activeElement: null };
  check('trap: no modal / non-Tab key is a no-op',
    !tab(noModal).handled &&
    !df.handleDialogTab({ key: 'Escape', preventDefault: () => {} },
      { querySelectorAll: () => [d], activeElement: ok }));
  const [x, y] = [el(), el()];
  const lower = dialog([x]); const upper = dialog([y]);
  const doc2 = { querySelectorAll: () => [lower, upper], activeElement: x };
  const top = tab(doc2);
  check('trap: topmost (last) modal owns Tab', top.handled && y.focused);
}
check('main installs the trap once; trap never closes anything',
  read('src/main.tsx').includes('installDialogFocusTrap()') &&
  !/Escape|onClose|click\(\)/.test(read('src/dialog-focus.ts').split('installDialogFocusTrap')[0].split('handleDialogTab')[1] ?? ''));

/* ---- 44px ratchet holds + floors extended ---- */
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx$/.test(name)) out.push(p);
  }
  return out;
};
function* openingTags(src, name) {
  const re = new RegExp(`<${name}\\b`, 'g');
  let m;
  while ((m = re.exec(src))) {
    let depth = 0; let j = m.index;
    while (j < src.length) {
      const c = src[j];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0) break;
      j++;
    }
    yield { pos: m.index, tag: src.slice(m.index, j + 1) };
  }
}
let buttons = 0; const smallButtons = [];
let smallInputs = 0; let smallSelects = 0;
for (const file of walk(path.join(ROOT, 'src'))) {
  const src = readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  const census = (name, onSmall) => {
    for (const { pos, tag } of openingTags(src, name)) {
      if (name === 'button') buttons++;
      for (const tok of tag.matchAll(/(?:^|[\s'"`{])((?:[a-z]+:)?(?:min-)?[hw]-(?:\d+|\[\d+px\]))/g)) {
        const t = tok[1];
        if (t.endsWith('min-w-0')) continue;
        const px = /\[(\d+)px\]/.exec(t);
        const scale = /-(\d+)$/.exec(t);
        const v = px ? Number(px[1]) : scale ? Number(scale[1]) * 4 : 99;
        if (v < 44) onSmall(`${rel}:${src.slice(0, pos).split('\n').length} ${t}`);
      }
    }
  };
  census('button', (s) => smallButtons.push(s));
  census('input', () => { smallInputs++; });
  census('select', () => { smallSelects++; });
}
check(`44px ratchet holds: no sub-44 token on any button (${buttons} censused)`,
  buttons > 500 && smallButtons.length === 0, smallButtons.slice(0, 8).join(' | '));
const css = read('src/index.css');
check(`coarse floor covers sub-44 inputs (${smallInputs} tokens) + selects (${smallSelects}) at 44px h+w`,
  css.includes("textarea, summary { min-height: 44px; }") &&
  css.includes("select, textarea, summary { min-width: 44px; }"));
check('coarse floor: range/color/file 44px; checkbox/radio label is the target',
  css.includes("input[type='range'], input[type='color'], input[type='file'] { min-height: 44px; }") &&
  css.includes("label:has(> input[type='checkbox']), label:has(> input[type='radio']) { min-height: 44px; }") &&
  css.includes("button, a[href], [role='button'] { min-height: 44px; min-width: 44px; }"));
check('selection + translucent windows respect contrast preferences',
  css.includes('color: var(--mti6-text, #ffffff)') &&
  (css.match(/\.mti6-float-win \{ opacity: 1 !important; \}/g) ?? []).length >= 2); // >=2: contrast-more + forced-colors + user contrast toggle (2026-12-19)
const modalFiles = walk(path.join(ROOT, 'src'))
  .filter((f) => /aria-modal[=:]/.test(readFileSync(f, 'utf8')));
check(`every aria-modal file handles Escape + is labelled (${modalFiles.length} files)`,
  modalFiles.length > 10 && modalFiles.every((f) => {
    const s = readFileSync(f, 'utf8');
    return s.includes('Escape') &&
      (s.includes('aria-label') || s.includes('aria-labelledby'));
  }));
check('wallpaper Apply exposes pressed state (was colour/text only)',
  read('src/worlds/OtherWorlds-appearance-panels.tsx')
    .includes('aria-pressed={a.activeWallpaper === m.id}'));

/* ---- perf/bundle ratchets ---- */
const budget = read('scripts/bundle-budget.mjs');
check('bundle budget: precache excludes SW itself; largest world chunk + count ceilings',
  budget.includes("a.file !== 'sw.js'") &&
  budget.includes('largestWorldChunkGzipKb') &&
  budget.includes('worldChunkCount') &&
  budget.includes('MTI6_BUDGET_LARGEST_WORLD_CHUNK_GZIP_KB'));
const vite = read('vite.config.ts');
check('perf guards stay: lazy world (boot-only)+walletconnect out of precache, no sourcemaps, es2022',
  (vite.includes('manifestTransforms') && vite.includes('boot.has(e.url)')) /* laneD2: lazy world chunks out of precache, boot-graph only (white-screen fix) */ &&
  vite.includes("'**/walletconnect-provider.js'") &&
  vite.includes('sourcemap: false') && vite.includes("target: 'es2022'"));

finish(report());
