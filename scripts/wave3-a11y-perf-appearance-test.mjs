/* Wave3 W3-5 (2026-12-15): a11y + perf + appearance validation
 * depth. Appearance never changes canonical data, IDs, taxonomy,
 * permissions, routing or execution — it is FORM only, and these
 * checks pin that boundary plus the three J1 holes closed here:
 *  1. colour law by hue: an alert slot accepts only a shade inside
 *     its meaning (critical can never persist as green, etc.);
 *  2. wallpaper dataUrls are strict base64 inline images with the
 *     importer's own size caps (no url() break-out, no unbounded
 *     localStorage payload);
 *  3. media/presets capped + deduped, preset wallpaper must
 *     resolve to kept media, save/apply re-validate.
 * Plus: every theme's text/muted/accent meets WCAG AA 4.5:1 on
 * its bg (computed), custom light bg derives dark text, the three
 * modal sheets that lacked Escape now close on it, Appearance
 * Studio targets are 44px with aria-pressed state, and images
 * decode async / lazy where offscreen. Static + bundled-module
 * assertions only — rendered focus order stays UNMEASURED here. */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const a = await loadBundled('src/appearance.ts', 'w3-5-appearance');
const { check, report } = makeChecks('W3-5 a11y/perf/appearance');
const n = a.normalizeAppearance;
const read = (p) => readFileSync(p, 'utf8');

/* ---- 1. colour law by hue ---- */
const swapped = n({
  alertColors: { critical: '#32D74B', success: '#FF3B30', warning: '#00B7FF', normal: '#FFB020' },
});
check('critical cannot become green (falls back to law red)',
  swapped.alertColors.critical === a.STATUS_COLORS.critical);
check('success cannot become red', swapped.alertColors.success === a.STATUS_COLORS.profit);
check('warning cannot become blue', swapped.alertColors.warning === a.STATUS_COLORS.warning);
check('normal cannot become amber', swapped.alertColors.normal === a.STATUS_COLORS.normal);
const grey = n({ alertColors: { critical: '#FFFFFF', warning: '#808080', success: '#000000', normal: '#123456' } });
check('white/grey/black cannot masquerade as alert colours',
  grey.alertColors.critical === a.STATUS_COLORS.critical &&
  grey.alertColors.warning === a.STATUS_COLORS.warning &&
  grey.alertColors.success === a.STATUS_COLORS.profit &&
  grey.alertColors.normal === a.STATUS_COLORS.normal);
const shades = n({
  alertColors: { normal: '#0080FF', warning: '#FF9500', critical: '#FF6961', success: '#7BE495' },
});
check('Studio-offered shades inside each meaning survive',
  shades.alertColors.normal === '#0080FF' && shades.alertColors.warning === '#FF9500' &&
  shades.alertColors.critical === '#FF6961' && shades.alertColors.success === '#7BE495');
check('preset snapshot alert colours are hue-checked too',
  n({ presets: [{ id: 'p', name: 'P', snapshot: { alertColors: { critical: '#32D74B' } } }] })
    .presets[0].snapshot.alertColors.critical === a.STATUS_COLORS.critical);

/* ---- 2. wallpaper shape + caps ---- */
const breakout = n({
  activeWallpaper: 'evil',
  media: [
    { id: 'evil', name: 'E', kind: 'wallpaper', dataUrl: 'data:image/png;base64,AA),linear-gradient(red,blue' },
    { id: 'ok', name: 'Ok', kind: 'wallpaper', dataUrl: 'data:image/webp;base64,UklGRg==' },
    { id: 'svg', name: 'S', kind: 'wallpaper', dataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' },
    { id: 'html', name: 'H', kind: 'wallpaper', dataUrl: 'data:text/html;base64,PHNjcmlwdD4=' },
  ],
});
check('url() break-out + non-image dataUrls dropped, raster/svg kept',
  breakout.media.map((m) => m.id).join(',') === 'ok,svg' && breakout.activeWallpaper === null);
const big = 'data:image/png;base64,' + 'A'.repeat(a.WALLPAPER_MAX_CHARS);
check('oversize wallpaper dropped', n({ media: [{ id: 'b', name: 'B', kind: 'wallpaper', dataUrl: big }] }).media.length === 0);
const many = n({
  media: Array.from({ length: 40 }, (_, i) => ({
    id: `m${i}`, name: 'x'.repeat(500), kind: 'wallpaper',
    license: 'y'.repeat(900), dataUrl: 'data:image/png;base64,AA',
  })),
  presets: Array.from({ length: 80 }, (_, i) => ({ id: `p${i}`, name: 'z'.repeat(300), snapshot: {} })),
});
check(`media capped at ${a.MEDIA_MAX_ITEMS}, presets at ${a.PRESETS_MAX_ITEMS}, strings truncated`,
  many.media.length === a.MEDIA_MAX_ITEMS && many.presets.length === a.PRESETS_MAX_ITEMS &&
  many.media[0].name.length === 200 && many.media[0].license.length === 500 &&
  many.presets[0].name.length === 120);
const dup = n({
  media: [
    { id: 'same', name: 'first', kind: 'wallpaper', dataUrl: 'data:image/png;base64,AA' },
    { id: 'same', name: 'second', kind: 'wallpaper', dataUrl: 'data:image/png;base64,BB' },
  ],
  presets: [
    { id: 'same', name: 'first', snapshot: { activeWallpaper: 'ghost' } },
    { id: 'same', name: 'second', snapshot: {} },
    { id: 'kept', name: 'kept', snapshot: { activeWallpaper: 'same' } },
  ],
});
check('duplicate ids deduped first-wins; preset ghost wallpaper -> null, kept wallpaper stays',
  dup.media.length === 1 && dup.media[0].name === 'first' &&
  dup.presets.length === 2 && dup.presets[0].snapshot.activeWallpaper === null &&
  dup.presets[1].snapshot.activeWallpaper === 'same');

/* ---- 3. save/apply re-validate; boundary pins ---- */
const src = read('src/appearance.ts');
check('saveAppearance persists normalized shape only',
  src.includes('JSON.stringify(normalizeAppearance(s))'));
check('applyAppearance re-validates scalars + active wallpaper shape',
  src.includes('normalizeCore(isRecord(raw)') && src.includes('isSafeWallpaperDataUrl(found.dataUrl)'));
check('appearance imports no canonical/permission/routing module',
  !/from '\.\/(permissions|permission-engine|world-data|entity-data|executor|owner-lock)/.test(src) &&
  !/^import /m.test(src));

/* ---- theme contrast (computed, WCAG AA) ---- */
const luminance = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (x, y) => {
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};
for (const t of a.THEMES) {
  check(`theme ${t.id}: text/muted/accent >= 4.5:1 on bg`,
    ratio(t.text, t.bg) >= 4.5 && ratio(t.muted, t.bg) >= 4.5 && ratio(t.accent, t.bg) >= 4.5,
    `text ${ratio(t.text, t.bg).toFixed(2)} muted ${ratio(t.muted, t.bg).toFixed(2)} accent ${ratio(t.accent, t.bg).toFixed(2)}`);
}
const lightCustom = a.resolveTheme({
  ...a.DEFAULT_APPEARANCE, themeId: 'custom',
  customTheme: { accent: '#0057D9', surface: '#FFFFFF', bg: '#FFFFFF' },
});
check('custom light bg derives dark text (no white-on-white)',
  ratio(lightCustom.text, lightCustom.bg) >= 4.5 && ratio(lightCustom.muted, lightCustom.bg) >= 4.5);
const darkCustom = a.resolveTheme({
  ...a.DEFAULT_APPEARANCE, themeId: 'custom',
  customTheme: { accent: '#00B7FF', surface: '#101010', bg: '#050505' },
});
check('custom dark bg keeps light text', darkCustom.text === '#FFFFFF');

/* ---- a11y: modal Escape + Studio targets/state ---- */
for (const [file, label] of [
  ['src/screens/EncyclopediaEvidencePanel.tsx', 'encyclopedia evidence'],
  ['src/worlds/EarningSourcesPanel.tsx', 'earning sources'],
  ['src/worlds/MiningGiftPanel.tsx', 'mining gift'],
]) {
  const s = read(file);
  check(`${label} sheet: Escape closes, aria-modal, close autoFocus`,
    s.includes("e.key === 'Escape'") && s.includes('aria-modal="true"') && s.includes('autoFocus'));
}
const studio = read('src/worlds/OtherWorlds-appearance.tsx');
const panels = read('src/worlds/OtherWorlds-appearance-panels.tsx');
check('Studio seg/theme/swatch controls expose aria-pressed',
  (studio.match(/aria-pressed/g) || []).length >= 6 &&
  (panels.match(/aria-pressed/g) || []).length >= 6);
check('Studio swatches 44px, no h-7/h-8/h-9 targets left',
  panels.includes('h-11 w-11 rounded-full') && studio.includes('h-11 w-11 rounded-full') &&
  !/h-[789] /.test(studio) && !/h-[789] /.test(panels) && !panels.includes('h-7 w-7'));
check('Studio seg floor is 44px', studio.includes('min-h-[44px] rounded-lg px-3 py-2 font-semibold'));

/* ---- perf: image decode/lazy + bundle guards stay ---- */
check('wallpaper thumbs lazy/async, bot face SVG (no img), STAR portrait async (eager chrome)',
  panels.includes('loading="lazy" decoding="async"') &&
  !read('src/worlds/BotEmbodiment.tsx').includes('<img') &&
  read('src/app-star-orb.tsx').includes('decoding="async"') &&
  !read('src/app-star-orb.tsx').includes('loading="lazy"'));
const vite = read('vite.config.ts');
check('perf guards: lazy world (boot-only)+walletconnect out of precache, no sourcemaps',
  (vite.includes('manifestTransforms') && vite.includes('boot.has(e.url)')) /* laneD2: lazy world chunks out of precache, boot-graph only (white-screen fix) */ && vite.includes("'**/walletconnect-provider.js'") &&
  vite.includes('sourcemap: false'));
check('bundle budget checker present with entry/total ceilings',
  read('scripts/bundle-budget.mjs').includes('entryGzipKb') &&
  read('package.json').includes('"perf:budget"'));

finish(report());
