// J1 (2026-12-15): appearance/theme safe slice — persisted settings
// are validated before they can reach the DOM. Appearance only:
// no canonical data, IDs, or permissions are touched.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const a = await loadBundled('src/appearance.ts', 'j1-appearance');
const { check, report } = makeChecks('J1 appearance normalize');
const n = a.normalizeAppearance;

check('garbage input -> defaults', n(null).themeId === 'electric-blue' && n('x').windowRadius === 16);
check('valid settings round-trip unchanged',
  JSON.stringify(n(a.DEFAULT_APPEARANCE)) === JSON.stringify({ ...a.DEFAULT_APPEARANCE, media: [], presets: [] }));
const evil = n({
  themeId: 'no-such-theme', windowStyle: 'evil', globeType: 'galaxy',
  windowRadius: 9999, windowOpacity: 0, windowGlow: -5,
  starGlowCustom: 'red; background:url(javascript:alert(1))',
  alertColors: { critical: 'expression(x)', warning: '#FFB020' },
  customTheme: { accent: 'url(evil)', surface: '#111111', bg: '#000000' },
  activeWallpaper: 'ghost',
  media: [
    { id: 'ok', name: 'Ok', kind: 'wallpaper', source: 'User Uploaded', license: '', dataUrl: 'data:image/png;base64,AA', createdAt: 1 },
    { id: 'bad', name: 'Bad', kind: 'wallpaper', source: 'User Uploaded', license: '', dataUrl: 'https://evil.example/x.png', createdAt: 1 },
    { id: 'js', name: 'Js', kind: 'wallpaper', source: 'User Uploaded', license: '', dataUrl: 'javascript:alert(1)', createdAt: 1 },
  ],
  presets: [
    { id: 'p1', name: 'P', createdAt: 0, snapshot: { themeId: 'purple-star', windowRadius: 500 } },
    { id: '', name: 'no id', snapshot: {} },
    'junk',
  ],
});
check('unknown theme/enums fall back', evil.themeId === 'electric-blue' && evil.windowStyle === 'glass' && evil.globeType === 'realistic');
check('numbers clamped to Studio ranges', evil.windowRadius === 24 && evil.windowOpacity === 0.55 && evil.windowGlow === 0);
check('non-hex colours rejected (no CSS injection, colour law intact)',
  evil.starGlowCustom === '#8B5CFF' && evil.alertColors.critical === a.STATUS_COLORS.critical &&
  evil.alertColors.warning === '#FFB020' && evil.customTheme.accent === '#00B7FF');
check('only inline-image wallpaper survives', evil.media.length === 1 && evil.media[0].id === 'ok');
check('activeWallpaper must resolve to kept media', evil.activeWallpaper === null);
check('malformed presets dropped, kept preset snapshot normalized',
  evil.presets.length === 1 && evil.presets[0].snapshot.themeId === 'purple-star' &&
  evil.presets[0].snapshot.windowRadius === 24);
check('STATUS_COLORS unchanged by normalization', a.STATUS_COLORS.critical === '#FF3B30');
const src = readFileSync('src/appearance.ts', 'utf8');
check('loadAppearance routes through normalizeAppearance',
  src.includes('return normalizeAppearance(JSON.parse(raw))'));
check('no permission/canonical imports in appearance module',
  !/from '\.\/(permissions|permission-engine|world-data|entity-data)/.test(src));
finish(report());
