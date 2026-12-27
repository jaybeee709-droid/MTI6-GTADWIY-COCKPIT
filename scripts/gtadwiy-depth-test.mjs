/* GTADWIY Free Roam depth test. Run: node scripts/gtadwiy-depth-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/gtadwiy-depth.ts', 'gtadwiy-depth');
const { check, report } = makeChecks('GTADWIY Free Roam Depth');
const world = readFileSync('src/worlds/GtadwiyWorld.tsx', 'utf8');
const mobile = readFileSync('mobile/src/components/GtadwiyCard.tsx', 'utf8');
const types = readFileSync('src/app-types.tsx', 'utf8');

const census = M.gtadwiyDistrictCensus();
check('9 districts, 25 buildings = 25 recorded screens, unique worldIds',
  census.districts === 9 && census.buildings === 25 && census.uniqueWorldIds === 25);
check('every building interior panel RECORDED, 3D NOT_CONNECTED (0 connected)',
  census.recordedPanels === 25 && census.interiors3dConnected === 0
  && M.GTADWIY_DISTRICTS.every((d) => d.buildings.every((b) => b.interiorPanel === 'RECORDED_PANEL' && b.interior3d === 'NOT_CONNECTED')));
check('district worldIds match recorded WORLDS registry exactly',
  M.GTADWIY_DISTRICTS.flatMap((d) => d.buildings.map((b) => b.worldId))
    .every((id) => types.includes(`id: '${id}'`)));
check('former construction sites BUILT_SIMULATED + real NOT_CONNECTED, shopping named (Dec 27 fix)',
  M.GTADWIY_CONSTRUCTION_SITES.length === 5
  && M.GTADWIY_CONSTRUCTION_SITES.every((s) => s.state === 'BUILT_SIMULATED' && s.connection === 'NOT_CONNECTED')
  && M.GTADWIY_CONSTRUCTION_SITES.some((s) => s.id === 'shopping-interiors'));

const empty = M.loadGtadwiyProgress(localStorage);
check('fresh progress empty — nothing seeded',
  Object.keys(empty.visitedDistricts).length === 0
  && Object.keys(empty.enteredBuildings).length === 0
  && empty.starViews === 0 && empty.updatedAt === null);
const emptyQuests = M.gtadwiyQuests(empty, 0);
check('empty quests all NOT_STARTED, recorded 0',
  emptyQuests.length === 6 && emptyQuests.every((q) => q.state === 'NOT_STARTED' && q.recorded === 0));
check('quest chain: first NEXT, rest LOCKED when empty',
  M.gtadwiyQuestChain(emptyQuests).map((q) => q.chainState).join(',') === 'NEXT,LOCKED,LOCKED,LOCKED,LOCKED,LOCKED');

const t0 = new Date('2026-12-15T02:00:00Z');
let p = M.recordDistrictVisit(localStorage, 'crypto', t0);
p = M.recordBuildingEntry(localStorage, 'earnings', new Date('2026-12-15T02:05:00Z'));
p = M.recordStarView(localStorage, new Date('2026-12-15T02:06:00Z'));
check('recorded actions persist + building entry visits its district',
  p.visitedDistricts.crypto === t0.toISOString()
  && !!p.visitedDistricts.earnings && !!p.enteredBuildings.earnings && p.starViews === 1);
check('first-visit timestamp wins on re-visit (history not rewritten)',
  M.recordDistrictVisit(localStorage, 'crypto', new Date('2026-12-15T03:00:00Z')).visitedDistricts.crypto === t0.toISOString());
check('unknown district/building refused, progress unchanged',
  !M.recordDistrictVisit(localStorage, 'atlantis', t0).visitedDistricts.atlantis
  && !M.recordBuildingEntry(localStorage, 'casino', t0).enteredBuildings.casino);

const quests = M.gtadwiyQuests(M.loadGtadwiyProgress(localStorage), 1);
check('quests derive from recorded counts only',
  quests.find((q) => q.id === 'first-roam').state === 'COMPLETE_RECORDED'
  && quests.find((q) => q.id === 'district-scout').state === 'IN_PROGRESS_RECORDED'
  && quests.find((q) => q.id === 'district-scout').recorded === 2
  && quests.find((q) => q.id === 'checkpoint-keeper').state === 'COMPLETE_RECORDED'
  && quests.find((q) => q.id === 'cartographer').recorded === 2);

const starEmpty = M.starRoamingState(M.EMPTY_GTADWIY_PROGRESS, null, null);
check('STAR no recorded activity: holds Command, telemetry NOT_CONNECTED',
  starEmpty.districtId === 'command' && starEmpty.basis === 'NO_RECORDED_ACTIVITY'
  && starEmpty.telemetry === 'NOT_CONNECTED' && starEmpty.label.includes('not a live avatar'));
const starNow = M.starRoamingState(M.loadGtadwiyProgress(localStorage), null, null);
check('STAR position from latest recorded activity (earnings entry)',
  starNow.districtId === 'earnings' && starNow.basis === 'RECORDED_ACTIVITY'
  && starNow.lastRecordedAt === '2026-12-15T02:05:00.000Z');
check('STAR trail chronological, deduped, capped',
  M.starRoamingTrail(M.loadGtadwiyProgress(localStorage)).map((t) => t.districtId).join(',') === 'crypto,earnings'
  && M.starRoamingTrail(M.EMPTY_GTADWIY_PROGRESS).length === 0);

localStorage.setItem(M.GTADWIY_PROGRESS_KEY, '{"visitedDistricts":{"atlantis":"2026-01-01"},"starViews":-4}');
const cleaned = M.loadGtadwiyProgress(localStorage);
check('foreign/corrupt progress filtered, never fabricated',
  Object.keys(cleaned.visitedDistricts).length === 0 && cleaned.starViews === 0);

check('web UI: districts/quests/STAR/built-systems sections, 44px, no green/red',
  world.includes('Districts — recorded cockpit data')
  && world.includes('Checkpoint quests — recorded action only')
  && world.includes('STAR roaming')
  && world.includes('BuiltSystemsPanel') && !world.includes('Construction sites — planned, not built')
  && world.includes('min-h-[44px]')
  && !/#32D74B|#FF3B30|text-green|text-red/.test(world));
check('mobile parity: same registry, progress NOT_CONNECTED stated, 44px',
  mobile.includes('gtadwiy-depth') && mobile.includes('NOT_CONNECTED') && mobile.includes('minHeight: 44'));
check('honesty strings present, no Math.random in registry',
  M.GTADWIY_DEPTH_HONESTY.quests.includes('empty means empty')
  && !readFileSync('packages/knowledge-data/src/gtadwiy-depth.ts', 'utf8').includes('Math.random'));

report();
