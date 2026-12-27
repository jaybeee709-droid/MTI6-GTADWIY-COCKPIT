/* Yahawah built-systems test (Dec 27 screenshot fix).
 * Run: node scripts/yahawah-built-systems-test.mjs */
import { readFileSync } from 'node:fs';
import { installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const M = await loadBundled('src/yahawah-built-systems.ts', 'yahawah-built-systems');
const D = await loadBundled('src/gtadwiy-depth.ts', 'gtadwiy-depth-built');
const { check, report } = makeChecks('Yahawah Built Systems');
const panel = readFileSync('src/worlds/BuiltSystemsPanel.tsx', 'utf8');
const world = readFileSync('src/worlds/GtadwiyWorld.tsx', 'utf8');

const c = M.builtSystemsCensus();
check('6 systems built simulated, 0 real connected, counts sum',
  c.total === 6 && c.builtSimulated === 6 && c.realConnected === 0);
check('screenshot five + global shopping all present',
  ['interiors-3d', 'shopping-interiors', 'simulated-travel', 'avatar-presence', 'photoreal-city', 'global-shopping']
    .every((id) => M.BUILT_SYSTEMS.some((s) => s.id === id)));
check('registry former construction sites now BUILT_SIMULATED, real NOT_CONNECTED',
  D.GTADWIY_CONSTRUCTION_SITES.length === 5
  && D.GTADWIY_CONSTRUCTION_SITES.every((s) => s.state === 'BUILT_SIMULATED' && s.connection === 'NOT_CONNECTED'));
check('no violations', M.builtSystemsViolations().length === 0);
check('interior walkable: rooms, doors, floors, real NOT_CONNECTED',
  (() => { const i = M.interiorFor('building'); return i.floors === 5 && i.rooms.length > 5
    && i.rooms.every((r) => r.doorsTo.length > 0) && i.realInterior === 'NOT_CONNECTED'; })());
check('shop shelves 8 per shop, fake-credit buy + refusal',
  M.shopShelves('boutique').length === 8
  && M.buyWithFakeCredits(5000, M.shopShelves('boutique')[0]).ok === (5000 >= M.shopShelves('boutique')[0].credits)
  && M.buyWithFakeCredits(0, M.shopShelves('boutique')[0]).ok === false);
check('travel journey simulated, arrives, same-place refused',
  (() => { const j = M.planJourney('bronx', 'manhattan', 'fly');
    return !!j && j.truth === 'SIMULATED_JOURNEY' && j.realTrip === false
      && M.journeyProgress(j, 99999).arrived && M.planJourney('bronx', 'bronx', 'fly') === null; })());
check('walkers labelled SIM, positions move',
  M.cityWalkers().length >= 6 && M.cityWalkers().every((w) => w.truth === 'SIMULATED_BOT')
  && M.walkerX(M.cityWalkers()[1], 0) !== M.walkerX(M.cityWalkers()[1], 3));
check('city tiers 3, skyline builds, never photoreal claim',
  M.CITY_TIERS.length === 3 && M.skyline().length > 8
  && M.CITY_TIERS.every((t) => t.truth.includes('not a photograph') || t.truth.includes('not live cameras')));
check('panel playable sections + labels, 44px, no green/red claim colors',
  panel.includes('Built now — play them (simulated)')
  && panel.includes('BUILT · SIMULATED') && panel.includes('fake game credits')
  && panel.includes('min-h-[44px]') && !/#32D74B|#FF3B30|text-green|text-red/.test(panel));
check('world mounts built panel, construction heading gone',
  world.includes('BuiltSystemsPanel') && !world.includes('Construction sites — planned, not built'));
check('execution disabled', M.BUILT_CAN_EXECUTE === false);

report();
