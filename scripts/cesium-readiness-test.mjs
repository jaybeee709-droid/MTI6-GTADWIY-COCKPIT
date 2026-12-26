// Cesium readiness record: honest states, plan quota, asset ids,
// remaining steps. Pure data — no fetch, no token, no live probe.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('cesium-readiness');
const m = await loadBundled('src/cesium-readiness.ts', 'cesium-readiness');
const src = readFileSync(path.join(WORKTREE, 'src/cesium-readiness.ts'), 'utf8');
const doc = readFileSync(path.join(WORKTREE, 'docs/CESIUM-REMAINING-2026-12-26.md'), 'utf8');
check('honest states: KEY_STORED + PREVIEW_ONLY + NOT_CONNECTED, never connected',
  m.CESIUM_STATE.token === 'KEY_STORED' && m.CESIUM_STATE.restriction === 'PREVIEW_ONLY'
  && m.CESIUM_STATE.connection === 'NOT_CONNECTED'
  && m.CESIUM_STATE.previewTilesTest === 'UNMEASURED'
  && m.CESIUM_READINESS_CAN_EXECUTE === false);
check('Community plan recorded: free, 1 account, non-commercial, quotas',
  m.ION_COMMUNITY.priceUsdMonth === 0 && m.ION_COMMUNITY.accountsAllowed === 1
  && m.ION_COMMUNITY.googleRootTilesMonth === 1000
  && m.ION_COMMUNITY.streamGbMonth === 15
  && m.ION_COMMUNITY.imagerySessionsMonth === 1000
  && m.ION_COMMUNITY.use.includes('NON_COMMERCIAL'));
check('local quota governor never exceeds the free plan', m.quotaWithinPlan() === true);
check('asset ids: terrain 1, Bing 2 not wired, OSM buildings 96188, Google 2275207',
  m.ION_ASSETS.find(a => a.name.includes('World Terrain')).id === 1
  && m.ION_ASSETS.find(a => a.name.includes('Bing')).id === 2
  && m.ION_ASSETS.find(a => a.name.includes('Bing')).wired === 'NOT_WIRED'
  && m.ION_ASSETS.find(a => a.name.includes('OSM Buildings')).id === 96188
  && m.ION_ASSETS.find(a => a.name.includes('Google')).id === 2275207);
check('remaining steps ordered, none done, next is preview ULTRA test',
  m.cesiumRemaining().length === m.CESIUM_REMAINING.length
  && m.CESIUM_REMAINING.every(s => !s.done)
  && m.cesiumNextStep().id === 'preview-ultra-test'
  && m.CESIUM_REMAINING.every((s, i) => s.order === i + 1));
check('owners split: Muse work vs Daniel tap vs owner step all present',
  ['MUSE', 'DANIEL_TAP', 'OWNER_STEP'].every(o =>
    m.CESIUM_REMAINING.some(s => s.owner === o)));
check('production token stays PREVIEW_ONLY gated, offline ion NOT_APPLICABLE',
  m.CESIUM_REMAINING.find(s => s.id === 'production-token').state === 'PREVIEW_ONLY'
  && m.CESIUM_STATE.offlineIon === 'NOT_APPLICABLE');
check('no violations, no fetch/token value in readiness module',
  m.cesiumReadinessViolations().length === 0
  && !/\bfetch\(|XMLHttpRequest|MTI6_CESIUM_ION_TOKEN\s*=/.test(src));
check('doc cites Cesium sources and names every step id',
  doc.includes('cesium.com/platform/cesium-ion/pricing')
  && doc.includes('2275207')
  && m.CESIUM_REMAINING.every(s => doc.includes(s.id)));
finish(report);
