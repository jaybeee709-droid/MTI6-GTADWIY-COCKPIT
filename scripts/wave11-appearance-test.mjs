// Wave11 lane E — Appearance Studio look-only invariance.
// Every builtin apply + hostile snapshot/bundle preserves the
// owner's library by reference and carries no forbidden key.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const A = await loadBundled('src/appearance-invariance.ts', 'w11-appearance-invariance');
const S = await loadBundled('src/appearance-studio.ts', 'w11-appearance-studio');
const E = await loadBundled('src/appearance.ts', 'w11-appearance-engine');
const { check, report } = makeChecks('wave11-appearance');

const media = [{ id: 'wp-1', name: 'Owner wallpaper', kind: 'wallpaper',
  source: 'User Uploaded', license: 'own', dataUrl: 'data:image/png;base64,AAAA', createdAt: 1 }];
const ownerPreset = { id: 'owner-1', name: 'Mine', createdAt: 2,
  snapshot: S.snapshotAppearance(E.DEFAULT_APPEARANCE) };
const current = { ...E.normalizeAppearance(E.DEFAULT_APPEARANCE),
  media, presets: [...E.builtinPresets(), ownerPreset], activeWallpaper: 'wp-1' };

check('invariance violations empty', A.appearanceInvarianceViolations(current).length === 0,
  A.appearanceInvarianceViolations(current).join(','));
check('invariance holds for default appearance',
  A.appearanceInvarianceViolations(E.normalizeAppearance(E.DEFAULT_APPEARANCE)).length === 0);
const census = A.presetLibraryCensus(current.presets);
console.log('preset census:', JSON.stringify(census));
check('census partitions builtin+owner=total',
  census.builtin + census.owner === census.total && census.owner === 1);
check('snapshot allowlist size pinned', census.snapshotKeys === S.APPEARANCE_SNAPSHOT_KEYS.length
  && census.snapshotKeys > 0);
check('allowlist has no forbidden key',
  S.APPEARANCE_SNAPSHOT_KEYS.every((k) => !S.FORBIDDEN_PRESET_KEYS.includes(k)));
for (const preset of E.builtinPresets()) {
  const applied = S.applyPresetSnapshot(current, preset.snapshot);
  check(`apply ${preset.id}: library by reference, look only`,
    applied.media === media && applied.presets === current.presets
    && S.diffAppearance(current, applied)
      .every((d) => S.APPEARANCE_SNAPSHOT_KEYS.includes(d.key)));
}
check('input not mutated by audit', current.media === media
  && current.presets.length === census.total);
check('ghost wallpaper resolves null, never fetched',
  S.applyPresetSnapshot(current, { activeWallpaper: 'ghost' }).activeWallpaper === null);
check('owner wallpaper reference resolves',
  S.applyPresetSnapshot(current, { activeWallpaper: 'wp-1' }).activeWallpaper === 'wp-1');
check('export excludes builtins + media bytes', (() => {
  const text = S.exportPresetBundle(current.presets);
  return !text.includes('data:image') && !text.includes('wp-1')
    && JSON.parse(text).presets.length === 1;
})());
check('diff of identical settings empty',
  S.diffAppearance(current, current).length === 0);
check('census duplicate looks counted', (() => {
  const dup = A.presetLibraryCensus([ownerPreset, { ...ownerPreset, id: 'owner-2' }]);
  return dup.duplicateLooks === 1 && dup.total === 2;
})());

finish(report());
