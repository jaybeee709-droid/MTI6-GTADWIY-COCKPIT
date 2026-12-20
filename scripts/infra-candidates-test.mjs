// Infrastructure candidates: Cesium/Temporal/EarthView/Mappls/
// InterServer catalog + Cesium prototype seam, honest statuses.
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

check('5 candidates, priorities Cesium highest Mappls low',
  m.INFRA_CANDIDATES.length === 5
  && m.candidateById('cesiumjs').priority === 'HIGHEST'
  && m.candidateById('mappls-earthview').priority === 'LOW'
  && m.candidateById('nope') === null);
check('honest statuses, none connected/claimed live',
  m.infraCandidateCounts().connected === 0
  && m.INFRA_CANDIDATES.every(c => !/CONNECTED|LIVE/.test(c.status.replace('NOT_CONNECTED', '')))
  && m.candidateById('interserver').status === 'OWNER_GATED_PAID'
  && m.candidateById('earth-view').status === 'REFERENCE_KEYLESS');
check('every fallback ends NO_DATA, budget + next present',
  m.INFRA_CANDIDATES.every(c => c.fallback.endsWith('NO_DATA') && c.budget && c.next));
check('Cesium library vs ion imagery separated, noncommercial flagged',
  m.candidateById('cesiumjs').access.includes('Apache-2.0')
  && m.candidateById('cesiumjs').access.includes('noncommercial')
  && m.INFRA_CANDIDATE_RULES.some(r => r.includes('never live footage')));
check('Temporal 10 workflow families, one-engine rule',
  m.TEMPORAL_WORKFLOWS.length === 10
  && m.INFRA_CANDIDATE_RULES.some(r => r.includes('one workflow engine')));
check('Cesium 9 globe modes incl Drone/Free Roam/Crypto/Earnings',
  m.CESIUM_GLOBE_MODES.length === 9
  && ['Drone', 'Free Roam', 'Crypto', 'Earnings'].every(x => m.CESIUM_GLOBE_MODES.includes(x)));
check('Earth View 8 layers, GIBS static-not-live, Mappls invite-only',
  m.EARTH_VIEW_LAYERS.length === 8
  && m.candidateById('mappls-earthview').access.includes('Invite-only'));
check('InterServer slices published $3/$6/$12/$24, no free trial, card unverified',
  m.INTERSERVER_SLICES.map(s => s.usdMonth).join() === '3,6,12,24'
  && m.candidateById('interserver').access.includes('no free trial')
  && m.candidateById('interserver').access.includes('unverified')
  && m.VPS_ASSIGNMENTS.length === 4);
check('roadmap 6 steps seam-first purchase-last, search works',
  m.INFRA_ROADMAP.length === 6 && m.INFRA_ROADMAP[0].includes('CesiumJS prototype')
  && m.searchCandidates('temporal').length === 1 && m.searchCandidates('').length === 5);
check('seam: disabled = NOT_CONNECTED, no import attempted claim',
  (await m.loadCesiumPrototype(false)).status === 'NOT_CONNECTED');
check('seam: enabled but not bundled = honest NOT_CONNECTED',
  (await m.loadCesiumPrototype(true)).status === 'NOT_CONNECTED');
check('no static cesium dependency import, CAN_EXECUTE false',
  !/from\s+['"]cesium['"]/.test(src) && src.includes('@vite-ignore')
  && m.INFRA_CANDIDATES_CAN_EXECUTE === false);
check('panel renders section, zero fetch in module tests',
  panel.includes('Infrastructure candidates') && panel.includes('INFRA_CANDIDATES')
  && fetchCalls === 0);

finish(report());
