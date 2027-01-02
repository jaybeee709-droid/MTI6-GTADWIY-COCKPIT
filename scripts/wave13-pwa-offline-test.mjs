// Wave 13 PWA/offline honesty depth. Pins: waiting worker = old
// shell running (not updated), unprobed update != up to date,
// cache freshness UNKNOWN without attestation (age not zero),
// future attestation INVALID, storage estimate is ESTIMATED only
// (missing != 0 used), no offline queue claim. Wave 9 invariants
// (NetworkOnly API, world chunks out of precache) re-pinned.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave13-pwa-offline');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/pwa-update-truth.ts', 'pwa-update-truth');

check('unprobed update -> UNMEASURED, may not claim up to date',
  m.classifyUpdate({}).state === 'UNMEASURED' && m.classifyUpdate({}).mayClaimUpToDate === false);
check('waiting worker -> old shell running, not updated',
  m.classifyUpdate({ waitingWorker: true }).state === 'UPDATE_WAITING_OLD_SHELL_RUNNING'
  && m.classifyUpdate({ waitingWorker: true }).mayClaimUpToDate === false);
check('installing worker -> update waiting',
  m.classifyUpdate({ installingWorker: true, waitingWorker: false }).state === 'UPDATE_WAITING_OLD_SHELL_RUNNING');
check('controller changed, no reload -> reload required',
  m.classifyUpdate({ controllerChanged: true }).state === 'UPDATE_ACTIVATED_RELOAD_REQUIRED');
check('controller changed + reload + build id -> only UPDATED_MEASURED path',
  m.classifyUpdate({ controllerChanged: true, reloadedAndBuildIdMeasured: true }).state === 'UPDATED_MEASURED');
check('probed, none waiting/installing -> NO_UPDATE_MEASURED (at probe time)',
  m.classifyUpdate({ waitingWorker: false, installingWorker: false }).state === 'NO_UPDATE_MEASURED');

const now = 1_000_000;
check('no attestation -> UNKNOWN freshness, age null (not zero)',
  m.classifyCacheFreshness(null, 60_000, now).state === 'UNKNOWN'
  && m.classifyCacheFreshness(undefined, 60_000, now).ageMs === null);
check('age within window -> FRESH_MEASURED with measured age',
  m.classifyCacheFreshness(now - 5_000, 60_000, now).state === 'FRESH_MEASURED');
check('age past window -> STALE named',
  m.classifyCacheFreshness(now - 61_000, 60_000, now).state === 'STALE');
check('future attestation -> INVALID, not fresh',
  m.classifyCacheFreshness(now + 1_000, 60_000, now).state === 'INVALID');
check('zero/negative window -> INVALID',
  m.classifyCacheFreshness(now, 0, now).state === 'INVALID');

check('missing estimate -> UNMEASURED, usage null not 0',
  m.classifyStorageEstimate(null).state === 'UNMEASURED'
  && m.classifyStorageEstimate({}).usageBytes === null);
check('estimate -> ESTIMATED with derived headroom, evictable label',
  (() => { const v = m.classifyStorageEstimate({ usage: 40, quota: 100 });
    return v.state === 'ESTIMATED' && v.headroomBytes === 60 && /evictable/.test(v.label); })());
check('usage > quota -> INVALID, nothing claimed',
  m.classifyStorageEstimate({ usage: 200, quota: 100 }).state === 'INVALID');
check('offline action -> NOT_QUEUED, will-not-sync label',
  m.classifyOfflineAction('save note').state === 'NOT_QUEUED'
  && /will not sync/.test(m.classifyOfflineAction('save note').label));

const vite = read('vite.config.ts');
check('vite: API NetworkOnly + lazy world (boot-only)/walletconnect out of precache (wave9 pin held)',
  vite.includes("handler: 'NetworkOnly'") && (vite.includes('manifestTransforms') && vite.includes('boot.has(e.url)')) /* laneD2: lazy world chunks out of precache, boot-graph only (white-screen fix) */
  && vite.includes("'**/walletconnect-provider.js'"));
check('module is pure: no fetch/registration/storage access in source',
  !/fetch\(|serviceWorker\.register|localStorage\.|caches\./.test(read('src/pwa-update-truth.ts')));
check('no fetch during suite', fetchCalls === 0);
finish(report());
