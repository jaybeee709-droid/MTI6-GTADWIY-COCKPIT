// Infrastructure candidates: CesiumJS + satellite intelligence /
// InterServer catalog + Cesium prototype seam, honest statuses.
// Owner ruling: no Temporal / Earth View candidates.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('infra-candidates');
const m = await loadBundled('src/infra-candidates.ts', 'infra-candidates');
const src = readFileSync(path.join(WORKTREE, 'src/infra-candidates.ts'), 'utf8');
const panel = readFileSync(path.join(WORKTREE, 'src/LiveConnectionsPanel.tsx'), 'utf8');
const ultra = readFileSync(path.join(WORKTREE, 'src/worlds/UltraHdEarthPanel.tsx'), 'utf8');

check('2 candidates Cesium highest, Temporal/EarthView removed',
  m.INFRA_CANDIDATES.length === 2
  && m.candidateById('cesiumjs').priority === 'HIGHEST'
  && m.candidateById('temporal') === null
  && m.candidateById('earth-view') === null
  && m.candidateById('mappls-earthview') === null
  && m.candidateById('nope') === null);
check('honest statuses, none connected/claimed live',
  m.infraCandidateCounts().connected === 0
  && m.INFRA_CANDIDATES.every(c => !/CONNECTED|LIVE/.test(c.status.replace('NOT_CONNECTED', '')))
  && m.candidateById('interserver').status === 'OWNER_GATED_PAID');
check('every fallback ends NO_DATA, budget + next present',
  m.INFRA_CANDIDATES.every(c => c.fallback.endsWith('NO_DATA') && c.budget && c.next));
check('Cesium library vs ion imagery separated, noncommercial flagged',
  m.candidateById('cesiumjs').access.includes('Apache-2.0')
  && m.candidateById('cesiumjs').access.includes('noncommercial')
  && m.INFRA_CANDIDATE_RULES.some(r => r.includes('never live footage')));
check('satellite features 12 placed, honest truth labels',
  m.SATELLITE_INTELLIGENCE_FEATURES.length === 12
  && m.SATELLITE_INTELLIGENCE_FEATURES.every(f => f.placement && f.truth)
  && m.infraCandidateCounts().satelliteFeatures === 12
  && m.INFRA_CANDIDATE_RULES.some(r => r.toLowerCase().includes('satellite features stay in-app')));
check('Cesium 9 globe modes incl Drone/Free Roam/Crypto/Earnings',
  m.CESIUM_GLOBE_MODES.length === 9
  && ['Drone', 'Free Roam', 'Crypto', 'Earnings'].every(x => m.CESIUM_GLOBE_MODES.includes(x)));
check('satellite catalog GIBS/MODIS/VIIRS/timelines/compare/freshness',
  ['nasa-gibs','modis','viirs','timelines','historical','freshness']
    .every(id => m.SATELLITE_INTELLIGENCE_FEATURES.some(f => f.id === id))
  && m.SATELLITE_INTELLIGENCE_FEATURES.find(f=>f.id==='blue-marble').truth === 'STATIC_COMPOSITE');
check('InterServer slices published $3/$6/$12/$24, no free trial, card unverified',
  m.INTERSERVER_SLICES.map(s => s.usdMonth).join() === '3,6,12,24'
  && m.candidateById('interserver').access.includes('no free trial')
  && m.candidateById('interserver').access.includes('unverified')
  && m.VPS_ASSIGNMENTS.length === 4);
check('roadmap 6 steps seam-first purchase-last, search works',
  m.INFRA_ROADMAP.length === 6 && m.INFRA_ROADMAP[0].includes('CesiumJS prototype')
  && m.searchCandidates('cesium').length === 1 && m.searchCandidates('').length === 2);
check('seam: disabled = NOT_CONNECTED, no import attempted claim',
  (await m.loadCesiumPrototype(false)).status === 'NOT_CONNECTED');
check('seam: enabled but not bundled = honest NOT_CONNECTED',
  (await m.loadCesiumPrototype(true)).status === 'NOT_CONNECTED');
check('no static cesium dependency import, CAN_EXECUTE false',
  !/from\s+['"]cesium['"]/.test(src) && src.includes('@vite-ignore')
  && m.INFRA_CANDIDATES_CAN_EXECUTE === false);
check('panel renders section, zero fetch in module tests',
  panel.includes('Infrastructure candidates') && panel.includes('SATELLITE_INTELLIGENCE_FEATURES')
  && ultra.includes('SATELLITE INTELLIGENCE') && ultra.includes('SATELLITE_INTELLIGENCE_FEATURES')
  && fetchCalls === 0);

finish(report());
