// Wave7 lane F: Appearance Studio preset-library depth.
// Principle under test: appearance changes LOOK only — applying,
// saving, exporting or importing a preset can never touch
// canonical data/IDs, taxonomy, provenance, permissions,
// routing, credentials or execution, and never rewrites the
// owner's media/preset library.
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const studio = await loadBundled('src/appearance-studio.ts', 'w7-appearance-studio');
const app = await loadBundled('src/appearance.ts', 'w7-appearance-engine');
const { check, report } = makeChecks('Wave7 appearance studio');

const deepFreeze = (v) => {
  if (v && typeof v === 'object') { Object.values(v).forEach(deepFreeze); Object.freeze(v); }
  return v;
};
const media = [{ id: 'wp-1', name: 'Mine', kind: 'wallpaper', source: 'User Uploaded', license: 'own', dataUrl: 'data:image/png;base64,AA', createdAt: 1 }];
const current = {
  ...structuredClone(app.DEFAULT_APPEARANCE),
  media: structuredClone(media),
  activeWallpaper: 'wp-1',
  presets: [{ id: 'mine-1', name: 'Mine', createdAt: 5, snapshot: studio.snapshotAppearance(app.DEFAULT_APPEARANCE) }],
};
const canonical = deepFreeze({
  id: 'entity-42', taxonomy: 'Crypto World', provenance: { source: 'registry', verified: true },
  permissions: ['read'], routing: { provider: 'none' }, credentials: 'vault-only',
  execution: { canExecuteTransaction: false }, balance: null,
});
const canonicalBefore = JSON.stringify(canonical);
const statusBefore = JSON.stringify(app.STATUS_COLORS);

/* ---- snapshot allowlist ---- */
const snap = studio.snapshotAppearance({
  ...current, permissions: ['admin'], routing: 'evil', apiKey: 'nope', balance: 999,
});
check('snapshot keys are exactly the look allowlist',
  JSON.stringify(Object.keys(snap).sort()) === JSON.stringify([...studio.APPEARANCE_SNAPSHOT_KEYS].sort()));
check('snapshot strips media/presets/forbidden keys',
  !('media' in snap) && !('presets' in snap) && !('permissions' in snap) && !('apiKey' in snap));
check('snapshot keeps wallpaper reference, not bytes',
  snap.activeWallpaper === 'wp-1' && !JSON.stringify(snap).includes('data:image'));

/* ---- apply invariance ---- */
const frozen = deepFreeze(structuredClone(current));
const applied = studio.applyPresetSnapshot(frozen, { ...snap, themeId: 'purple-star', activeWallpaper: 'wp-1' });
check('apply changes look', applied.themeId === 'purple-star');
check('apply preserves media + presets by reference',
  applied.media === frozen.media && applied.presets === frozen.presets);
check('apply does not mutate frozen input', frozen.themeId === 'electric-blue');

for (const p of app.builtinPresets()) {
  const out = studio.applyPresetSnapshot(frozen, p.snapshot);
  check(`builtin ${p.id} applies look-only, library intact`,
    out.themeId === p.snapshot.themeId && out.media === frozen.media && out.presets === frozen.presets);
}
const evil = studio.applyPresetSnapshot(frozen, {
  themeId: 'no-such', windowStyle: 'evil', windowRadius: 9999,
  alertColors: { critical: '#32D74B', success: '#FF3B30', warning: 'url(javascript:x)' },
  starGlowCustom: 'red; background:url(evil)', activeWallpaper: 'https://evil.example/x.png',
  permissions: ['admin'], execution: { canExecuteTransaction: true }, id: 'entity-42',
});
check('evil snapshot: unknown theme/enum/numbers fall back or clamp',
  evil.themeId === 'electric-blue' && evil.windowStyle === 'glass' && evil.windowRadius === 24);
check('evil snapshot: colour law hues enforced (critical never green)',
  evil.alertColors.critical === app.STATUS_COLORS.critical &&
  evil.alertColors.success === app.STATUS_COLORS.profit &&
  evil.alertColors.warning === app.STATUS_COLORS.warning);
check('evil snapshot: ghost/external wallpaper -> null, library preserved',
  evil.activeWallpaper === null && evil.media === frozen.media && evil.presets === frozen.presets);
check('evil snapshot: no forbidden keys land on settings',
  !('permissions' in evil) && !('execution' in evil) && !('id' in evil));
check('canonical fixture + STATUS_COLORS untouched by every apply',
  JSON.stringify(canonical) === canonicalBefore && JSON.stringify(app.STATUS_COLORS) === statusBefore);

/* ---- diff / duplicate / list ops ---- */
check('diff of identical look is empty', studio.diffAppearance(current, current).length === 0);
const themeDiff = studio.diffAppearance(current, { ...current, themeId: 'black-ops', media: [], presets: [] });
check('diff reports look change, ignores media/preset lists',
  themeDiff.length === 1 && themeDiff[0].key === 'themeId');
check('presetMatchesCurrent true for saved current design',
  studio.presetMatchesCurrent(current, { ...current.presets[0], snapshot: studio.snapshotAppearance(current) }));
check('findDuplicatePreset ignores name/id/createdAt',
  studio.findDuplicatePreset(current.presets, studio.snapshotAppearance(app.DEFAULT_APPEARANCE))?.id === 'mine-1');
const builtins = app.builtinPresets();
check('rename/delete cannot rewrite a builtin',
  studio.renamePreset(builtins, builtins[0].id, 'Hacked')[0].name === builtins[0].name &&
  studio.deletePreset(builtins, builtins[0].id).length === builtins.length);
check('rename/delete work on owner presets',
  studio.renamePreset(current.presets, 'mine-1', '  Renamed  ')[0].name === 'Renamed' &&
  studio.deletePreset(current.presets, 'mine-1').length === 0);
const duped = studio.duplicatePreset(current.presets, 'mine-1', 'mine-2', 9);
check('duplicate mints a copy, original untouched',
  duped.length === 2 && duped[1].name === 'Mine copy' && current.presets.length === 1);
check('duplicate refuses id collision',
  studio.duplicatePreset(current.presets, 'mine-1', 'mine-1', 9).length === 1);

/* ---- export / import ---- */
const bundle = studio.exportPresetBundle([...builtins, ...current.presets]);
const parsedBundle = JSON.parse(bundle);
const deepKeys = (v, acc = []) => {
  if (v && typeof v === 'object') for (const [k, val] of Object.entries(v)) { acc.push(k); deepKeys(val, acc); }
  return acc;
};
check('export excludes builtins, carries kind/version',
  parsedBundle.kind === studio.PRESET_BUNDLE_KIND && parsedBundle.presets.length === 1);
check('export entries contain no forbidden key at any depth, no media bytes',
  !deepKeys(parsedBundle.presets).some((k) => studio.FORBIDDEN_PRESET_KEYS.includes(k)) &&
  !bundle.includes('data:image'));

let seq = 0;
const makeId = () => `imported-${seq++}`;
const roundTrip = studio.importPresetBundle(bundle, [], { now: 100, makeId });
check('import round-trips look, mints fresh id, wallpaper ref does not travel',
  roundTrip.error === null && roundTrip.imported === 1 &&
  roundTrip.presets[0].id === 'imported-0' &&
  roundTrip.presets[0].snapshot.themeId === 'electric-blue' &&
  roundTrip.presets[0].snapshot.activeWallpaper === null);
const again = studio.importPresetBundle(bundle, roundTrip.presets, { now: 101, makeId });
check('re-import dedupes by look instead of piling copies',
  again.imported === 0 && again.skipped === 1 && again.presets.length === 1);

const evilBundle = JSON.stringify({
  kind: studio.PRESET_BUNDLE_KIND, version: 1,
  presets: [{
    name: 'Evil', id: 'entity-42', permissions: ['admin'],
    snapshot: {
      themeId: 'purple-star', activeWallpaper: 'wp-1',
      alertColors: { critical: '#32D74B' },
      taxonomy: 'Earnings', provenance: { verified: true },
      routing: { provider: 'evil' }, credentials: { apiKey: 'x' },
      execution: { canExecuteTransaction: true }, media: media,
    },
  }],
});
const evilImport = studio.importPresetBundle(evilBundle, current.presets, { now: 102, makeId });
const importedSnap = evilImport.presets.at(-1).snapshot;
check('evil bundle: look imports, smuggled keys dropped + counted',
  evilImport.imported === 1 && evilImport.droppedForbiddenKeys >= 6 &&
  !deepKeys(importedSnap).some((k) => studio.FORBIDDEN_PRESET_KEYS.includes(k)));
check('evil bundle: colour law + wallpaper + existing library intact',
  importedSnap.alertColors.critical === app.STATUS_COLORS.critical &&
  importedSnap.activeWallpaper === null &&
  evilImport.presets[0].id === 'mine-1' && evilImport.presets.at(-1).id !== 'entity-42');
check('canonical fixture still untouched after import',
  JSON.stringify(canonical) === canonicalBefore);

check('import refuses wrong kind / version / bad JSON / oversize',
  studio.importPresetBundle('{"kind":"other","version":1,"presets":[]}', [], { now: 1, makeId }).error !== null &&
  studio.importPresetBundle(JSON.stringify({ kind: studio.PRESET_BUNDLE_KIND, version: 99, presets: [] }), [], { now: 1, makeId }).error !== null &&
  studio.importPresetBundle('not json', [], { now: 1, makeId }).error !== null &&
  studio.importPresetBundle('x'.repeat(studio.PRESET_BUNDLE_MAX_CHARS + 1), [], { now: 1, makeId }).error !== null);
const full = Array.from({ length: app.PRESETS_MAX_ITEMS }, (_, i) => ({
  id: `p-${i}`, name: `P${i}`, createdAt: i,
  snapshot: { ...studio.snapshotAppearance(app.DEFAULT_APPEARANCE), windowRadius: i % 25 },
}));
const capped = studio.importPresetBundle(bundle, full, { now: 1, makeId });
check('import honours library cap', capped.imported === 0 && capped.presets.length === app.PRESETS_MAX_ITEMS);

/* ---- source-level invariance ---- */
const studioSrc = readFileSync('src/appearance-studio.ts', 'utf8');
const imports = [...studioSrc.matchAll(/^import[\s\S]*?from '([^']+)';/gm)].map((m) => m[1]);
check('studio module imports only the appearance engine',
  JSON.stringify(imports) === JSON.stringify(['./appearance']), imports.join(','));
check('studio module does no I/O (no fetch/storage/DOM)',
  !/\bfetch\s*\(|localStorage|document\.|window\./.test(studioSrc));
const uiSrc = readFileSync('src/worlds/OtherWorlds-appearance.tsx', 'utf8');
check('Studio UI routes apply/save/export/import through the pure helpers',
  uiSrc.includes('applyPresetSnapshot(a, p.snapshot)') &&
  uiSrc.includes('snapshotAppearance(a)') &&
  uiSrc.includes('exportPresetBundle(a.presets)') &&
  uiSrc.includes('importPresetBundle(text, a.presets') &&
  !uiSrc.includes('...p.snapshot, presets:'));

finish(report());
