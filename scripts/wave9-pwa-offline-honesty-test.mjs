// Wave 9 PWA / service-worker + offline/persistence honesty.
// Pins: generated (dist) vs legacy (repo-root) PWA artifacts are
// never conflated; registration != measured offline readiness;
// session-only / failed-write / unmeasured persistence is labelled
// as such, never "saved"; IndexedDB stays v3 read-only probe (no
// migration, no new store); API responses stay NetworkOnly.
// Does NOT prove on-device offline behaviour: precache presence on
// Daniel's Galaxy is UNMEASURED until inspected there.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave9-pwa-offline-honesty');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');

const truth = await loadBundled('src/pwa-offline-truth.ts', 'pwa-offline-truth');
const sw = truth.classifyServiceWorker;
check('SW unsupported -> NOT_AVAILABLE, no offline claim',
  sw({ supported: false }).offlineShellClaim === 'NOT_AVAILABLE');
check('SW unprobed -> UNMEASURED (never offline-ready)',
  sw({}).state === 'UNMEASURED' && sw({ supported: true }).offlineShellClaim === 'UNMEASURED');
check('SW registered-not-controlling -> UNMEASURED claim',
  sw({ supported: true, hasRegistration: true, hasController: false }).offlineShellClaim === 'UNMEASURED');
check('SW controlling, precache uninspected -> UNMEASURED claim',
  sw({ supported: true, hasRegistration: true, hasController: true }).state === 'CONTROLLING_PRECACHE_UNMEASURED');
check('SW controlling + precache measured -> only MEASURED_PRESENT path',
  sw({ supported: true, hasRegistration: true, hasController: true, precacheMeasured: true }).offlineShellClaim === 'MEASURED_PRESENT');

const p = truth.classifyPersistence;
check('localStorage write landed -> device-only, evictable label',
  p('LOCAL_STORAGE', true).survivesReload === true && /evict/.test(p('LOCAL_STORAGE', true).label));
check('localStorage unmeasured write -> UNMEASURED, not saved',
  p('LOCAL_STORAGE').survivesReload === 'UNMEASURED' && /UNMEASURED/.test(p('LOCAL_STORAGE').label));
check('failed write -> SESSION-ONLY, explicitly not saved',
  p('LOCAL_STORAGE', false).survivesReload === false && /SESSION-ONLY/.test(p('LOCAL_STORAGE', false).label)
  && /not saved/.test(p('LOCAL_STORAGE', false).label));
check('sessionStorage -> tab only', p('SESSION_STORAGE', true).survivesTabClose === false);
check('in-memory -> session-only, reload clears', p('IN_MEMORY').survivesReload === false);
check('IndexedDB v3 read-only, no migration claimed',
  /v3/.test(p('INDEXEDDB_V3_READ_ONLY').label) && /no migration/.test(p('INDEXEDDB_V3_READ_ONLY').label));
check('unknown store -> UNKNOWN/UNMEASURED, nothing claimed saved',
  p('UNKNOWN').kind === 'UNKNOWN' && p('UNKNOWN').survivesReload === 'UNMEASURED');
check('artifact truth: generated dist worker vs legacy root, marker UNMEASURED',
  truth.PWA_ARTIFACT_TRUTH.publishedWorker.includes('dist/sw.js')
  && truth.PWA_ARTIFACT_TRUTH.legacyRootWorker.includes('not copied into dist')
  && truth.PWA_ARTIFACT_TRUTH.generatedWorkerVersionMarker.startsWith('UNMEASURED'));

// NetlifyPanel: dead /sw.js CACHE_VERSION read removed.
const panel = read('src/worlds/NetlifyPanel.tsx');
check('NetlifyPanel: no /sw.js fetch, no VERSION_RE',
  !panel.includes("fetch('/sw.js'") && !panel.includes('VERSION_RE'));
check('NetlifyPanel: baked build id + SW version UNMEASURED',
  panel.includes('formatBuildId()') && panel.includes('UNMEASURED'));
const knowledge = read('src/netlify-knowledge.ts');
check('netlify-knowledge: no sw.js-marker version claim',
  !knowledge.includes('reports from its own sw.js version marker')
  && knowledge.includes('no version marker'));

// NOT_CACHED boundary: cause not asserted, no visited-forever promise.
const worlds = read('src/app-worlds.tsx');
check('NOT_CACHED: cause UNMEASURED, eviction/expiry named',
  worlds.includes('WORLD NOT_CACHED — COULD NOT LOAD') && worlds.includes('cause UNMEASURED')
  && !worlds.includes('worlds you have visited stay available offline'));

// vite PWA config honesty + safety invariants.
const vite = read('vite.config.ts');
check('vite: generated-vs-legacy authority note present',
  vite.includes('NOT copied') && vite.includes('pwa-offline-truth'));
check('vite: manifest description names connection requirement',
  vite.includes('unvisited worlds and live data need a connection'));
check('vite: API NetworkOnly (never cached/faked fresh)',
  /urlPattern: \/\\\/api\\\//.test(vite) && vite.includes("handler: 'NetworkOnly'"));
check('vite: lazy world chunks excluded from precache (boot-graph only), runtime CacheFirst + 30d expiry',
  (vite.includes('manifestTransforms') && vite.includes('boot.has(e.url)')) /* laneD2: lazy world chunks out of precache, boot-graph only (white-screen fix) */ && vite.includes("handler: 'CacheFirst'")
  && vite.includes('30 * 24 * 60 * 60'));
check('vite: walletconnect chunk stays out of precache',
  vite.includes("'**/walletconnect-provider.js'"));

// Legacy shell files: claims scoped to legacy, no absolutes.
const legacySw = read('sw.js');
check('legacy sw.js: labelled legacy, not copied into dist, evictable',
  legacySw.includes('LEGACY vanilla-shell') && legacySw.includes('NOT copied into dist')
  && !legacySw.includes('keeps working with no network at all'));
const manifest = JSON.parse(read('manifest.json'));
check('legacy manifest: no all-data/no-cloud absolute',
  !/All data stays|no cloud/.test(manifest.description) && /need a connection/.test(manifest.description));
const offline = read('offline.html');
check('offline.html: no still-works-offline guarantee',
  !offline.includes('still works offline') && offline.includes('not guaranteed'));
const install = read('INSTALL.md');
check('INSTALL.md: Wave9 banner scopes legacy claims, session-only + v3 named',
  install.includes('Wave 9 honesty banner') && install.includes('session-only')
  && install.includes('IndexedDB stays v3'));

// Persistence census + IndexedDB migration guard (source-measured).
function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const f = path.join(dir, e);
    if (statSync(f).isDirectory()) walk(f, out);
    else if (/\.tsx?$/.test(e)) out.push(f);
  }
  return out;
}
const srcFiles = walk(path.join(WORKTREE, 'src'));
const texts = srcFiles.map((f) => [path.relative(WORKTREE, f), readFileSync(f, 'utf8')]);
const lsFiles = texts.filter(([, t]) => t.includes('localStorage.')).length;
const ssFiles = texts.filter(([, t]) => t.includes('sessionStorage.')).length;
const idbFiles = texts.filter(([, t]) => /\bindexedDB\./.test(t)).map(([f]) => f);
check(`census measured: localStorage files=${lsFiles} (>0), sessionStorage files=${ssFiles} (>0)`,
  lsFiles > 0 && ssFiles > 0);
check(`indexedDB API confined to read-only probe (${idbFiles.join(',')})`,
  idbFiles.length === 1 && idbFiles[0] === 'src/hooks/useCockpitDb.ts');
const probe = read('src/hooks/useCockpitDb.ts');
check('probe: opens without version (no upgrade/migration), creates no store',
  probe.includes('indexedDB.open(DB_NAME)') && !/indexedDB\.open\([^)]*,/.test(probe)
  && !probe.includes('createObjectStore') && probe.includes('CURRENT_VERSION = 3'));
check('no src file requests an IndexedDB version upgrade',
  texts.every(([, t]) => !/indexedDB\.open\([^)]*,\s*\d/.test(t)));

// Execution stays disabled; this lane adds no fetch/registration.
const truthSrc = read('src/pwa-offline-truth.ts');
check('truth module: pure (no fetch/register/storage access)',
  !/fetch\(|serviceWorker\.register|localStorage\.|sessionStorage\.|indexedDB\./.test(truthSrc));
check('fetch tripwire untouched', fetchCalls === 0);

finish(report());
