// Wave30 appearance: deep/array forbidden keys counted exactly + dropped, wallpaper URL/data/path refs never ride snapshot/export, look-only round-trip.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const A = await loadBundled('src/appearance-crosscheck-w30.ts','w30-app');
const S = await loadBundled('src/appearance-studio.ts','w30-app-studio');
const {check,report}=makeChecks('wave30-appearance-hardening');
const a=A.auditAppearanceHardening(); console.log('audit:',JSON.stringify(a));
check('deep bundle imports look only',a.deepImported===1&&a.importedSnapshotForbiddenKeys.length===0);
check('dropped forbidden counted exactly (deep+arrays)',a.deepDroppedForbiddenKeys===a.deepExpectedForbiddenKeys&&a.deepExpectedForbiddenKeys===9,`${a.deepDroppedForbiddenKeys}!=${a.deepExpectedForbiddenKeys}`);
check('imported wallpaper does not travel',a.importedWallpaper===null);
check('URL/data/path wallpaper refs dropped from snapshot',a.urlWallpaperSnapshot===null&&a.dataWallpaperSnapshot===null&&a.pathWallpaperSnapshot===null);
check('safe owner-library ref kept',a.safeWallpaperSnapshot==='wp-owner-1');
check('export carries no builtin, no media bytes',!a.exportCarriesBuiltinNames&&!a.exportHasMediaBytes);
check('round-trip look equal, 1 imported',a.roundTripImported===1&&a.roundTripLookEqual);
check('violations empty',A.appearanceW30Violations().length===0,A.appearanceW30Violations().join(','));
check('bundle kind pinned',S.PRESET_BUNDLE_KIND==='mti6-appearance-presets');
finish(report());
