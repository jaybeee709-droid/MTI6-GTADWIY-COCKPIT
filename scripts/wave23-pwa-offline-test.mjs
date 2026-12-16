// Wave 23 PWA/offline honesty depth. Pins: shell/SW/precache
// build-id skew named (unprobed id UNMEASURED, aligned still not
// offline proof), per-capability offline verdicts (live fetch
// UNAVAILABLE_OFFLINE, cached read STALE_CACHED/NO_DATA, write
// NOT_SAVED_NOT_QUEUED), storage durability measured or
// UNMEASURED/EVICTABLE, never promised durable.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave23-pwa-offline');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave23-pwa-version-skew-depth.ts', 'wave23-pwa');
const aligned = { shellBuildId: 'a237276', serviceWorkerBuildId: 'a237276', precacheManifestBuildId: 'a237276' };
check('all ids measured equal = ALIGNED_MEASURED', m.classifyVersionSkew(aligned).state === 'ALIGNED_MEASURED');
check('aligned ids still not offline proof', (() => { const v = m.classifyVersionSkew(aligned); return v.mayClaimOfflineOrUpdated === false && /not offline proof/.test(v.label); })());
check('SW id mismatch = VERSION_SKEW', m.classifyVersionSkew({ ...aligned, serviceWorkerBuildId: '2ec8ac9' }).state === 'VERSION_SKEW');
check('precache id mismatch = VERSION_SKEW', m.classifyVersionSkew({ ...aligned, precacheManifestBuildId: '2ec8ac9' }).state === 'VERSION_SKEW');
check('unprobed SW id = UNMEASURED, never assumed matching', m.classifyVersionSkew({ shellBuildId: 'a237276', precacheManifestBuildId: 'a237276' }).state === 'UNMEASURED');
check('empty build id = INVALID', m.classifyVersionSkew({ ...aligned, shellBuildId: '' }).state === 'INVALID');
check('offline precached navigation measured = OFFLINE_MEASURED', m.classifyOfflineCapability('PRECACHED_NAVIGATION', { online: false, precachedNavigationMeasured: true }).state === 'OFFLINE_MEASURED');
check('offline navigation unmeasured = UNMEASURED', m.classifyOfflineCapability('PRECACHED_NAVIGATION', { online: false }).state === 'UNMEASURED');
check('offline cached read = STALE_CACHED never LIVE', m.classifyOfflineCapability('CACHED_DATA_READ', { online: false, cachedCopyPresent: true }).state === 'STALE_CACHED');
check('offline no cached copy = NO_DATA', m.classifyOfflineCapability('CACHED_DATA_READ', { online: false, cachedCopyPresent: false }).state === 'NO_DATA');
check('offline live fetch = UNAVAILABLE_OFFLINE', m.classifyOfflineCapability('LIVE_DATA_FETCH', { online: false, cachedCopyPresent: true }).state === 'UNAVAILABLE_OFFLINE');
check('offline write unmeasured = NOT_SAVED_NOT_QUEUED', m.classifyOfflineCapability('WRITE', { online: false }).state === 'NOT_SAVED_NOT_QUEUED');
check('offline write measured persistence = SAVED_MEASURED', m.classifyOfflineCapability('WRITE', { online: false, writePersistenceMeasured: true }).state === 'SAVED_MEASURED');
check('online capability is not an offline claim', m.classifyOfflineCapability('LIVE_DATA_FETCH', { online: true }).state === 'ONLINE_NOT_AN_OFFLINE_CLAIM');
check('connectivity unprobed = UNMEASURED', m.classifyOfflineCapability('WRITE', {}).state === 'UNMEASURED');
check('persisted measured, still not offline proof', (() => { const v = m.classifyStorageDurability({ persisted: true }); return v.state === 'PERSISTED_MEASURED' && v.mayPromiseDurableOffline === false; })());
check('not persisted = EVICTABLE', m.classifyStorageDurability({ persisted: false }).state === 'EVICTABLE');
check('persisted unprobed = UNMEASURED', m.classifyStorageDurability({}).state === 'UNMEASURED');
const doc = read('docs/WAVE23-PWA-OFFLINE-HONESTY-2026-12-16.md');
check('doc: VERSION_SKEW + UNMEASURED + NOT_SAVED_NOT_QUEUED', doc.includes('VERSION_SKEW') && doc.includes('UNMEASURED') && doc.includes('NOT_SAVED_NOT_QUEUED'));
check('no fetch during suite', fetchCalls === 0);
finish(report());
