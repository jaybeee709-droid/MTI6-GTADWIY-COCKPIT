// Wave15 lane E — Appearance Studio operation invariance.
// Idempotent apply, symmetric diff, round-trip look, library kept.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/appearance-invariance-depth15.ts', 'w15-appearance');
const A = await loadBundled('src/appearance-invariance.ts', 'w15-appearance-base');
const S = await loadBundled('src/appearance-studio.ts', 'w15-appearance-studio');
const E = await loadBundled('src/appearance.ts', 'w15-appearance-engine');
const { check, report } = makeChecks('wave15-appearance');
const media = [{id:'wp-1',name:'Owner wallpaper',kind:'wallpaper',source:'User Uploaded',license:'own',dataUrl:'data:image/png;base64,AAAA',createdAt:1}];
const ownerPreset = {id:'owner-1',name:'Mine',createdAt:2,snapshot:S.snapshotAppearance(E.DEFAULT_APPEARANCE)};
const current = {...E.normalizeAppearance(E.DEFAULT_APPEARANCE),media,presets:[...E.builtinPresets(),ownerPreset],activeWallpaper:'wp-1'};
const c = M.appearanceOperationCensus(current);
console.log('operation census:', JSON.stringify(c));
check('all builtins idempotent', c.idempotentApplies===c.builtins && c.builtins>0);
check('all diffs symmetric', c.symmetricDiffs===c.builtins);
check('round-trip count+look preserved', c.roundTripPresets===1 && c.roundTripLookPreserved===1);
check('allowlist/forbidden disjoint', c.allowlistForbiddenOverlap===0 && c.snapshotKeys>0 && c.forbiddenKeys>0);
check('violations empty', M.appearanceDepth15Violations(current).length===0, M.appearanceDepth15Violations(current).join(','));
check('wave11 invariance still empty', A.appearanceInvarianceViolations(current).length===0);
finish(report());
