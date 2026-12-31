// Town batch South/West (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-south-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townSouthProblems().length === 0);
const counts = T.townSouthCounts();
check('10 towns Atlanta..Phoenix',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Atlanta','Charlotte','Miami','Orlando','Tampa','New Orleans','Houston','Dallas','Austin','Phoenix']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_SOUTH.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_SOUTH.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('7 US platforms per town official-link, limits UNKNOWN (70 rows)',
  counts.platformRows === 70
  && T.TOWN_SOUTH.every((t) => t.platforms.length === 7
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('camera path USA -> state -> town each town',
  T.TOWN_SOUTH.every((t) =>
    JSON.stringify(t.cameras.path)
    === JSON.stringify(['United States of America', t.state, t.town])));
check('camera counts UNKNOWN without picker, hunts lawful, exclusions named',
  T.TOWN_SOUTH.every((t) => {
    const c = T.townSouthCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /511/.test(t.cameras.hunts.join(' '))
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('state-correct hunts GA/NC/FL/LA/TX/AZ',
  /511 Georgia/.test(T.TOWN_SOUTH[0].cameras.hunts.join(' ')) && /MARTA/.test(T.TOWN_SOUTH[0].cameras.hunts.join(' ')) && T.TOWN_SOUTH[0].state==='Georgia'
  && /DriveNC/.test(T.TOWN_SOUTH[1].cameras.hunts.join(' ')) && /CATS/.test(T.TOWN_SOUTH[1].cameras.hunts.join(' ')) && T.TOWN_SOUTH[1].state==='North Carolina'
  && T.TOWN_SOUTH.slice(2,5).every((t) => /FL511/.test(t.cameras.hunts.join(' ')) && t.state==='Florida')
  && /511 Louisiana/.test(T.TOWN_SOUTH[5].cameras.hunts.join(' ')) && /RTA New Orleans/.test(T.TOWN_SOUTH[5].cameras.hunts.join(' '))
  && T.TOWN_SOUTH.slice(6,9).every((t) => /DriveTexas/.test(t.cameras.hunts.join(' ')) && t.state==='Texas')
  && /AZ511/.test(T.TOWN_SOUTH[9].cameras.hunts.join(' ')) && /Valley Metro/.test(T.TOWN_SOUTH[9].cameras.hunts.join(' ')) && T.TOWN_SOUTH[9].state==='Arizona');
check('platform town labels state-correct',
  T.TOWN_SOUTH.every((t) => t.platforms.every((p) => p.town === `${t.town}, ${t.stateCode}`)));
check('fallback ends NO_DATA everywhere',
  T.TOWN_SOUTH.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townSouthCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-south-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));
check('no duplicate town vs prior batches in src names',
  !/town: '(Atlanta|Charlotte|Miami|Orlando|Tampa|New Orleans|Houston|Dallas|Austin|Phoenix)'/.test(
    read('src/town-batch3-20261231.ts') + read('src/town-batch2-20261231.ts') + read('src/town-batch-ny-metro.ts')));

console.log(`\ntown-batch-south-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
