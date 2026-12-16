// Wave20 — Appearance Studio look-only cross-check.
// Library + exported bundle audited as data: no duplicate
// id/name, no non-look snapshot key, no forbidden key or media
// bytes in the bundle. Look only, never canonical/permissions.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const X = await loadBundled('src/appearance-crosscheck-w20.ts', 'w20-appearance-crosscheck');
const S = await loadBundled('src/appearance-studio.ts', 'w20-appearance-studio');
const E = await loadBundled('src/appearance.ts', 'w20-appearance-engine');
const { check, report } = makeChecks('wave20-appearance');

const ownerPreset = { id: 'owner-1', name: 'Mine', createdAt: 2,
  snapshot: S.snapshotAppearance(E.DEFAULT_APPEARANCE) };
const library = [...E.builtinPresets(), ownerPreset];
const x = X.crosscheckPresetLibrary(library);
console.log('appearance crosscheck:', JSON.stringify(x));
check('library partitions builtin+owner=total',
  x.builtin + x.owner === x.total && x.owner === 1 && x.builtin > 0);
check('no duplicate ids or normalized names',
  x.duplicateIds.length === 0 && x.duplicateNames.length === 0);
check('snapshot keys all inside look allowlist', x.nonLookSnapshotKeys.length === 0);
check('bundle carries no forbidden key at any depth', x.bundleForbiddenKeys.length === 0);
check('bundle carries no media bytes', x.bundleHasMediaBytes === false);
check('bundle exports owner presets only', x.bundlePresetCount === 1);
check('lookOnly true', x.lookOnly === true);
check('crosscheck violations empty',
  X.appearanceCrosscheckViolations(library).length === 0,
  X.appearanceCrosscheckViolations(library).join(','));
check('builtins-only library clean, bundle empty',
  X.appearanceCrosscheckViolations(E.builtinPresets()).length === 0
  && X.crosscheckPresetLibrary(E.builtinPresets()).bundlePresetCount === 0);
check('duplicate id detected',
  X.crosscheckPresetLibrary([ownerPreset, { ...ownerPreset, name: 'Other' }])
    .duplicateIds.includes('owner-1'));
check('duplicate normalized name detected',
  X.crosscheckPresetLibrary([ownerPreset, { ...ownerPreset, id: 'owner-2', name: ' mine ' }])
    .duplicateNames.includes('owner-2'));
check('non-look snapshot key detected', (() => {
  const bad = { ...ownerPreset, snapshot: { ...ownerPreset.snapshot, balance: 1 } };
  return X.crosscheckPresetLibrary([bad]).nonLookSnapshotKeys.includes('balance');
})());
check('hostile bundle forbidden keys + media bytes flagged', (() => {
  const evil = JSON.stringify({ kind: 'mti6-appearance-presets', version: 1,
    presets: [{ name: 'Evil', ['api' + 'Key']: 'sk-' + 'probe',
      snapshot: { wallet: '0x' + 'probe', img: 'data:image/png;base64,AAAA' } }] });
  const r = X.crosscheckPresetLibrary(library, evil);
  return r.bundleForbiddenKeys.length > 0 && r.bundleHasMediaBytes === true
    && X.appearanceCrosscheckViolations(library, evil).length > 0;
})());
check('unparseable bundle flagged, not crashed',
  X.appearanceCrosscheckViolations(library, '{nope').includes('bundle-unparseable'));
check('deterministic',
  JSON.stringify(X.crosscheckPresetLibrary(library)) === JSON.stringify(x));

finish(report());
