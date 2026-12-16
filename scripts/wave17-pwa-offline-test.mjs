// Wave 17 PWA/offline honesty depth. Pins: works-offline only on
// measured offline reload (same surface+build, real browser/
// device), SW/precache != proof, installable != installed !=
// offline-proven, cached = STALE/UNKNOWN age never LIVE, no
// offline queue (queued/will-sync REFUSED, offline write NOT_SAVED).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave17-pwa-offline');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave17-pwa-offline-depth.ts', 'wave17-pwa');
const proven = { surface: 'globe', buildId: 'a237276', offlineReloadMeasured: true, evidenceSource: 'GALAXY_A14_5G' };
check('measured offline reload same surface+build = OFFLINE_PROVEN', m.classifyOfflineClaim(proven, 'globe', 'a237276').mayClaimWorksOffline === true);
check('proof does not transfer to other build', m.classifyOfflineClaim(proven, 'globe', '2ec8ac9').state === 'REFUSED_OVERCLAIM');
check('proof does not transfer to other surface', m.classifyOfflineClaim(proven, 'earn', 'a237276').state === 'REFUSED_OVERCLAIM');
check('emulator reload refused as proof', m.classifyOfflineClaim({ ...proven, evidenceSource: 'EMULATOR' }, 'globe', 'a237276').state === 'REFUSED_OVERCLAIM');
check('SW registered + precache only = UNMEASURED', m.classifyOfflineClaim({ serviceWorkerRegistered: true, precacheManifestPresent: true }, 'globe', 'a237276').state === 'UNMEASURED');
check('no evidence = UNMEASURED, may not claim', (() => { const v = m.classifyOfflineClaim({}, 'globe', 'a237276'); return v.state === 'UNMEASURED' && v.mayClaimWorksOffline === false; })());
check('unnamed claim = INVALID', m.classifyOfflineClaim(proven, '', '').state === 'INVALID');
check('manifest+icons = INSTALLABLE_UNMEASURED', m.classifyInstallState({ manifestPresent: true, iconsPresent: true }).state === 'INSTALLABLE_UNMEASURED');
check('installed measured still not offline proof', /not offline-proven/.test(m.classifyInstallState({ installedMeasured: true }).label));
check('manifest absent = NOT_INSTALLABLE', m.classifyInstallState({ manifestPresent: false, iconsPresent: true }).state === 'NOT_INSTALLABLE');
check('unprobed install = UNMEASURED', m.classifyInstallState({}).state === 'UNMEASURED');
check('online fetch = LIVE', m.classifyCachedData({ online: true, servedFromCache: false, nowMs: 1000 }).state === 'LIVE');
check('cached with time = STALE_CACHED with age', (() => { const v = m.classifyCachedData({ servedFromCache: true, cachedAtMs: 400, nowMs: 1000 }); return v.state === 'STALE_CACHED' && v.ageMs === 600; })());
check('cached no time = UNKNOWN age, never 0/LIVE', (() => { const v = m.classifyCachedData({ servedFromCache: true, nowMs: 1000 }); return v.state === 'UNKNOWN_AGE_CACHED' && v.ageMs === null; })());
check('future cache time = INVALID', m.classifyCachedData({ servedFromCache: true, cachedAtMs: 2000, nowMs: 1000 }).state === 'INVALID');
check('queued/will-sync claim REFUSED (no queue)', m.classifyOfflineWrite({ online: false, claimsQueuedOrWillSync: true }).state === 'REFUSED_NO_QUEUE');
check('offline write unmeasured = NOT_SAVED', m.classifyOfflineWrite({ online: false }).state === 'NOT_SAVED');
check('measured persistence = SAVED_MEASURED', m.classifyOfflineWrite({ online: false, persistenceMeasured: true }).state === 'SAVED_MEASURED');
check('online write unmeasured = UNMEASURED', m.classifyOfflineWrite({ online: true }).state === 'UNMEASURED');
const doc = read('docs/WAVE17-PWA-OFFLINE-HONESTY-2026-12-16.md');
check('doc: UNMEASURED + NOT_SAVED + no queue', doc.includes('UNMEASURED') && doc.includes('NOT_SAVED') && /no offline queue/i.test(doc));
check('no fetch during suite', fetchCalls === 0);
finish(report());
