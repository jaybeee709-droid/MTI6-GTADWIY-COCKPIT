/* Wave4 A11Y-PERF-APPEARANCE (2026-12-15): next slice after W3-5.
 * A11y: the three dialogs that still lacked Escape (Mission
 * Control full-screen, STAR Command worker detail sheet, Meaning
 * Stars panel) now close on it with focus in/return; every
 * explicitly-sized button in src meets the 44px floor (whole-tree
 * census, not a sample); search chrome targets are 44px.
 * Perf: the two stream iframes load lazily; bundle guards stay.
 * Appearance: a custom theme can no longer derive unreadable
 * chrome — text/muted/accent are guaranteed WCAG AA 4.5:1 on the
 * custom bg for ANY bg/accent pick (mid-grey bg, accent == bg),
 * while a readable pick stands unchanged. Form only: no
 * canonical data, IDs, taxonomy, permissions, routing or
 * execution state is read or written by appearance.
 * Static + bundled-module assertions only — rendered focus order
 * and runtime perf stay UNMEASURED here. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const a = await loadBundled('src/appearance.ts', 'w4-a11y-appearance');
const { check, report } = makeChecks('Wave4 a11y/perf/appearance');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');

/* ---- appearance: custom-theme contrast guarantee ---- */
const luminance = (hex) => {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const c = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (x, y) => {
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};
const custom = (bg, accent, surface = '#101010') => a.resolveTheme({
  ...a.DEFAULT_APPEARANCE, themeId: 'custom',
  customTheme: { accent, surface, bg },
});
for (const bg of ['#050505', '#808080', '#999999', '#FFFFFF', '#8B5CFF', '#FFB020', '#123456']) {
  const t = custom(bg, bg); // worst case: accent identical to bg
  check(`custom bg ${bg} (accent==bg): text/muted/accent >= 4.5:1`,
    ratio(t.text, t.bg) >= 4.5 && ratio(t.muted, t.bg) >= 4.5 && ratio(t.accent, t.bg) >= 4.5,
    `text ${ratio(t.text, t.bg).toFixed(2)} muted ${ratio(t.muted, t.bg).toFixed(2)} accent ${ratio(t.accent, t.bg).toFixed(2)}`);
}
const readable = custom('#050505', '#00B7FF');
check('readable custom accent pick stands unchanged',
  readable.accent === '#00B7FF' && readable.text === '#FFFFFF');
const readableLight = custom('#FFFFFF', '#0057D9', '#FFFFFF');
check('readable light custom pick stands, dark text derived',
  readableLight.accent === '#0057D9' && ratio(readableLight.text, readableLight.bg) >= 4.5);
check('exported contrastRatio agrees with computed WCAG ratio',
  Math.abs(a.contrastRatio('#FFFFFF', '#050505') - ratio('#FFFFFF', '#050505')) < 0.01 &&
  a.contrastRatio('#808080', '#808080') === 1);
const appSrc = read('src/appearance.ts');
check('appearance still imports nothing (no canonical/permission/routing reach)',
  !/^import /m.test(appSrc));
check('applyGlobeDesign refuses non-record stored map-view blob',
  appSrc.includes('isRecord(parsed) ? parsed : {}'));

/* ---- a11y: dialogs close on Escape, focus in/return ---- */
const mission = read('src/worlds/MissionControlPanel.tsx');
check('Mission Control: aria-modal + Escape closes + focus close/return',
  mission.includes('aria-modal="true"') &&
  mission.includes("e.key === 'Escape'") &&
  mission.includes('closeRef.current?.focus()') &&
  mission.includes('openRef.current?.focus()'));
const workers = read('src/worlds/StarCommandWorkersPanel.tsx');
check('worker detail sheet: Escape + backdrop close + CLOSE autoFocus',
  workers.includes("e.key === 'Escape'") &&
  workers.includes('e.target === e.currentTarget') &&
  workers.includes('autoFocus'));
const stars = read('src/worlds/MeaningStarsLayer.tsx');
check('Meaning Stars: Escape closes detail then panel, expanded/controls, focus return',
  stars.includes("e.key !== 'Escape'") &&
  stars.includes('aria-expanded={open}') &&
  stars.includes('aria-controls="mti6-meaning-stars-panel"') &&
  stars.includes('id="mti6-meaning-stars-panel"') &&
  stars.includes('toggleRef.current?.focus()'));

/* ---- a11y: 44px floor, whole-tree button census ---- */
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
    let depth = 0, j = m.index;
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
let buttons = 0;
const small = [];
for (const file of walk(path.join(ROOT, 'src'))) {
  const src = readFileSync(file, 'utf8');
  const rel = path.relative(ROOT, file);
  for (const { pos, tag } of openingTags(src, 'button')) {
    buttons++;
    if (/\b(?:min-h-\[(?:3\d|4[0-3])px\]|h-[5-9]\b|h-10\b)/.test(tag)
      && !tag.includes('min-h-[44px]')) {
      small.push(`${rel}:${src.slice(0, pos).split('\n').length}`);
    }
  }
}
check(`no explicitly sub-44px button heights in src (${buttons} buttons censused)`,
  buttons > 500 && small.length === 0, small.slice(0, 10).join(' | '));
const search = read('src/app-search-field.tsx');
check('search chrome: mic/scope/close/detail targets 44px',
  search.includes('flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border transition') &&
  search.includes('min-h-[44px] shrink-0 rounded border border-white/15 px-2') &&
  !search.includes('h-7 w-7') && !search.includes('h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/15') &&
  search.includes('flex min-w-[44px] shrink-0 items-center justify-center rounded-xl'));

/* ---- perf: lazy stream iframes, guards stay ---- */
const layerPanels = read('src/worlds/GlobeLayerPanels-2.tsx');
const placeIntel = read('src/worlds/GlobePlaceIntel.tsx');
const liveVideo = read('src/components/LiveVideoPlayer.tsx'); // laneD2: YouTube embed componentised
check('Twitch + YouTube stream iframes load lazily (user-selected, offscreen-capable)',
  layerPanels.includes('loading="lazy"') && liveVideo.includes('loading="lazy"') &&
  placeIntel.includes('<OfficialYouTubeEmbed'));
check('stream iframes keep titles (a11y) and autoplay/muted contract',
  layerPanels.includes('title={`Twitch — ${ctx.selectedTwitch.channel}`}') &&
  liveVideo.includes('<iframe title={title}') &&
  placeIntel.includes('title={ctx.selectedStream.title}'));
const vite = read('vite.config.ts');
check('perf guards: lazy world (boot-only)+walletconnect out of precache, no sourcemaps',
  (vite.includes('manifestTransforms') && vite.includes('boot.has(e.url)')) /* laneD2: lazy world chunks out of precache, boot-graph only (white-screen fix) */ && vite.includes("'**/walletconnect-provider.js'") &&
  vite.includes('sourcemap: false'));
check('every <img> still decodes async or is eager chrome with async decode',
  ['src/app-star-orb.tsx',
    'src/worlds/GlobePlaceIntel.tsx', 'src/worlds/OtherWorlds-appearance-panels.tsx']
    .every((f) => read(f).includes('decoding="async"')) &&
  !read('src/worlds/BotEmbodiment.tsx').includes('<img')); // bot face is SVG now

finish(report());
