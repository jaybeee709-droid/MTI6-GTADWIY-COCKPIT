// Everything enterable: break-in tools + area consequences — GAME SIM honest.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('enterable-everything');
const m = await loadBundled('src/enterable-everything.ts', 'enterable-everything');
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/EnterableEverythingPanel.tsx'), 'utf8');
const world = readFileSync(path.join(WORKTREE, 'src/worlds/GtadwiyWorld.tsx'), 'utf8');
const src = readFileSync(path.join(WORKTREE, 'src/enterable-everything.ts'), 'utf8');

check('16 places, every category enterable (home/vehicle/food/worship/shop/public/work/outdoor)',
  m.ENTERABLE_PLACES.length === 16
  && ['house', 'car', 'restaurant', 'church', 'shop', 'school', 'warehouse', 'campground']
    .every(id => m.enterablePlace(id))
  && m.ENTERABLE_PLACES.every(p => p.rooms.length >= 1 && p.entries.length >= 1));
check('all SIMULATED_GAME, real data NOT_CONNECTED, execute disabled, no violations',
  m.ENTERABLE_PLACES.every(p => p.truth === 'SIMULATED_GAME' && p.realData === 'NOT_CONNECTED')
  && m.ENTERABLE_EVERYTHING_CAN_EXECUTE === false
  && m.enterableEverythingViolations().length === 0);
check('no real-world how-to language in the module',
  !/insert the|turn the pick|apply torque|step 1:|instructions:/i.test(src));

const house = m.enterablePlace('house');
const restaurant = m.enterablePlace('restaurant');
const church = m.enterablePlace('church');
const car = m.enterablePlace('car');
check('legal entry: restaurant/church open doors + own home, no consequences',
  [restaurant, church, m.enterablePlace('own-home')].every(p => {
    const open = p.entries.find(e => e.legal);
    const r = m.attemptEntry(m.NEW_PLAYER, p, open, m.gameTool('none'), m.simArea('HIGH'), 1);
    return r.outcome === 'LEGAL_ENTRY' && r.entered
      && r.player.health === 100 && r.player.wanted === 0
      && r.player.insidePlaceId === p.id;
  }));
check('locked with no/wrong tool fails, names the right-tool need',
  (() => {
    const front = house.entries.find(e => e.id === 'front');
    const none = m.attemptEntry(m.NEW_PLAYER, house, front, m.gameTool('none'), m.simArea('LOW'), 1);
    const wrongKind = m.attemptEntry(m.NEW_PLAYER, car,
      car.entries.find(e => e.id === 'driver'), m.gameTool('lockpick'), m.simArea('LOW'), 1);
    return none.outcome === 'FAILED_LOCK' && !none.entered
      && wrongKind.outcome === 'FAILED_LOCK';
  })());
check('right tool beats lock: quiet entry exists; alarm entry adds wanted',
  (() => {
    const back = house.entries.find(e => e.id === 'back');
    let quiet = false; let alarm = false;
    for (let n = 1; n <= 60 && !(quiet && alarm); n++) {
      const r = m.attemptEntry(m.NEW_PLAYER, house, back, m.gameTool('lockpick'), m.simArea('MEDIUM'), n);
      if (r.outcome === 'ENTERED_QUIET' && r.entered && r.player.room === house.rooms[0]) quiet = true;
      if (r.outcome === 'ENTERED_ALARM' && r.entered && r.player.wanted === 1) alarm = true;
    }
    return quiet && alarm;
  })());
check('high-crime SIM area: confrontation and shot-at outcomes exist, health drops',
  (() => {
    const front = house.entries.find(e => e.id === 'front');
    let confronted = false; let shot = false;
    for (let n = 1; n <= 200 && !(confronted && shot); n++) {
      const r = m.attemptEntry(m.NEW_PLAYER, house, front, m.gameTool('crowbar'), m.simArea('HIGH'), n);
      if (r.outcome === 'CONFRONTED' && r.player.health < 100 && !r.entered) confronted = true;
      if (r.outcome === 'SHOT_AT' && r.player.health < 100 && r.player.wanted >= 2) shot = true;
    }
    return confronted && shot;
  })());
check('low-crime SIM area: police outcome exists, fake fine, wanted up',
  (() => {
    const front = house.entries.find(e => e.id === 'front');
    for (let n = 1; n <= 200; n++) {
      const r = m.attemptEntry(m.NEW_PLAYER, house, front, m.gameTool('crowbar'), m.simArea('LOW'), n);
      if (r.outcome === 'SPOTTED_POLICE') {
        return r.player.credits < 500 && r.player.wanted === 1 && !r.entered;
      }
    }
    return false;
  })());
check('area ordering: high confronts/arms more, police slower than low',
  m.simArea('HIGH').confrontChance > m.simArea('MEDIUM').confrontChance
  && m.simArea('MEDIUM').confrontChance > m.simArea('LOW').confrontChance
  && m.simArea('HIGH').armedChance > m.simArea('LOW').armedChance
  && m.simArea('HIGH').policeMinutes > m.simArea('LOW').policeMinutes);
check('deterministic: same attempt same outcome',
  (() => {
    const front = house.entries.find(e => e.id === 'front');
    const a = m.attemptEntry(m.NEW_PLAYER, house, front, m.gameTool('crowbar'), m.simArea('HIGH'), 7);
    const b = m.attemptEntry(m.NEW_PLAYER, house, front, m.gameTool('crowbar'), m.simArea('HIGH'), 7);
    return JSON.stringify(a) === JSON.stringify(b);
  })());
check('inside: move rooms, leave; jail blocks entry; rest + pay fine recover',
  (() => {
    const open = restaurant.entries.find(e => e.legal);
    const inside = m.attemptEntry(m.NEW_PLAYER, restaurant, open, m.gameTool('none'), m.simArea('LOW'), 1).player;
    const moved = m.moveInside(inside, restaurant, 'Kitchen');
    const jailed = { ...m.NEW_PLAYER, jailTurns: 2, wanted: 4 };
    const blocked = m.attemptEntry(jailed, house, house.entries[0], m.gameTool('crowbar'), m.simArea('LOW'), 1);
    const rested = m.restTurn({ ...jailed, health: 40 });
    const fined = m.payFine({ ...m.NEW_PLAYER, wanted: 2, credits: 500 });
    return moved.room === 'Kitchen'
      && m.leavePlace(moved).insidePlaceId === null
      && blocked.outcome === 'CAUGHT_JAIL'
      && rested.health === 60 && rested.wanted === 3 && rested.jailTurns === 1
      && fined.wanted === 0 && fined.credits === 200;
  })());
check('sanitize: junk player state clamped, canonical untouched',
  (() => {
    const s = m.sanitizePlayer({ health: 999, wanted: 99, credits: -5, jailTurns: 'x', insidePlaceId: 'nope' });
    return s.health === 100 && s.wanted === 5 && s.credits === 0
      && s.jailTurns === 0 && s.insidePlaceId === null && s.affectsCanonical === false;
  })());
check('panel wired into Free-Roam, honest label + 56px targets on screen',
  world.includes('EnterableEverythingPanel')
  && panel.includes('GAME_SIM_LABEL') && panel.includes('min-h-[56px]')
  && panel.includes('Everything enterable'));
finish(report);
