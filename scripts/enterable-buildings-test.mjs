// Enterable buildings: walk in, doors, floors, exit — SIMULATED honest.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('enterable-buildings');
const m = await loadBundled('src/enterable-buildings.ts', 'enterable-buildings');
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/EnterableBuildingPanel.tsx'), 'utf8');
const world = readFileSync(path.join(WORKTREE, 'src/worlds/GtadwiyWorld.tsx'), 'utf8');

check('6 enterable buildings, every floor-plan type covered',
  m.ENTERABLE_BUILDINGS.length === 6
  && m.ENTERABLE_TYPES_COVERED.every(t =>
    m.ENTERABLE_BUILDINGS.some(b => b.type === t)));
check('every building SIMULATED, real interior NOT_CONNECTED, execute disabled',
  m.ENTERABLE_BUILDINGS.every(b =>
    b.truth === 'SIMULATED_INTERIOR' && b.realInterior === 'NOT_CONNECTED')
  && m.ENTERABLE_CAN_EXECUTE === false
  && m.SIMULATED_INTERIOR_LABEL.includes('SIMULATED')
  && m.SIMULATED_INTERIOR_LABEL.includes('NOT_CONNECTED'));

const tower = m.buildBuildingInterior(m.enterableBuilding('building'));
check('tower builds 5 floors of rooms with one entrance, no violations',
  tower.floors === 5 && tower.rooms.length >= 20
  && tower.rooms.filter(r => r.isEntrance).length === 1
  && m.interiorViolations(tower).length === 0
  && tower.canExecute === false);
check('deterministic: same building same inside, other instance differs',
  JSON.stringify(m.buildBuildingInterior(m.enterableBuilding('house')))
    === JSON.stringify(m.buildBuildingInterior(m.enterableBuilding('house')))
  && JSON.stringify(m.buildBuildingInterior(m.enterableBuilding('house'), 'house-a').rooms)
    !== JSON.stringify(m.buildBuildingInterior(m.enterableBuilding('house'), 'house-b').rooms));
check('every room furnished, occupants always labelled SIM',
  tower.rooms.every(r => r.furnishings.length >= 1
    && r.occupants.every(o => o.startsWith('SIM'))));

let s = m.enterBuilding(tower);
check('enter: inside at the entrance, trail started',
  s.inside && s.floor === 0 && s.trail.length === 1
  && tower.rooms.find(r => r.id === s.roomId).isEntrance);
const door = tower.rooms.find(r => r.id === s.roomId).doorsTo[0];
const walked = m.walkToRoom(tower, s, door);
check('walk through a door into the next room',
  walked.ok && walked.session.roomId === door && walked.session.trail.length === 2);
check('no teleport: room without a door / other floor refused',
  (() => {
    const here = tower.rooms.find(r => r.id === s.roomId);
    const noDoor = tower.rooms.find(r =>
      r.floor === 0 && r.id !== here.id && !here.doorsTo.includes(r.id));
    const upstairs = tower.rooms.find(r => r.floor === 1);
    return (!noDoor || !m.walkToRoom(tower, s, noDoor.id).ok)
      && !m.walkToRoom(tower, s, upstairs.id).ok;
  })());
check('stairs: only from stairs/hall, one floor at a time, top refused',
  (() => {
    const stairsRoom = tower.rooms.find(r => r.floor === 0 && r.isStairs);
    const atStairs = { ...s, roomId: stairsRoom.id };
    const up = m.takeStairs(tower, atStairs, 1);
    const notStairs = tower.rooms.find(r => r.floor === 0 && !r.isStairs);
    const refused = notStairs
      ? !m.takeStairs(tower, { ...s, roomId: notStairs.id }, 1).ok : true;
    const topRoom = tower.rooms.find(r => r.floor === 4 && r.isStairs);
    const topRefused = !m.takeStairs(tower,
      { ...s, floor: 4, roomId: topRoom.id }, 1).ok;
    return up.ok && up.session.floor === 1 && refused && topRefused;
  })());
check('exit: back outside, walk refused while outside',
  (() => {
    const out = m.exitBuilding();
    return !out.inside && out.roomId === null
      && !m.walkToRoom(tower, out, door).ok
      && !m.takeStairs(tower, out, 1).ok;
  })());
check('single-floor trailer: enter, walk, no stairs claimed',
  (() => {
    const t = m.buildBuildingInterior(m.enterableBuilding('trailer'));
    const sess = m.enterBuilding(t);
    return t.floors === 1 && t.rooms.every(r => !r.isStairs)
      && !m.takeStairs(t, sess, 1).ok;
  })());
check('visit record sanitized, local only, affectsCanonical false',
  (() => {
    const store = new Map();
    const fake = {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => store.set(k, v),
    };
    m.recordVisit('house', fake);
    const v = m.recordVisit('house', fake);
    const junk = m.sanitizeVisits({ entered: { a: 'x', b: -1, c: 3.9 } });
    return v.entered.house === 2 && v.affectsCanonical === false
      && junk.entered.c === 3 && !('a' in junk.entered) && !('b' in junk.entered);
  })());
check('guard catches a fake-real interior claim',
  m.interiorViolations({ ...tower, realInterior: 'CONNECTED' })
    .includes('real-interior-claimed')
  && m.interiorViolations({ ...tower, truth: 'REAL' })
    .includes('truth-not-simulated'));
check('panel: 56px targets, SIM label, exit + stairs, wired into Free-Roam',
  panel.includes('min-h-[56px]') && panel.includes('SIMULATED_INTERIOR_LABEL')
  && panel.includes('Exit building') && panel.includes('Stairs / lift')
  && world.includes('EnterableBuildingPanel')
  && world.includes('SIMULATED inside'));
finish(report);
