// Town batch2 (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch2-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townBatch2Problems().length === 0);
const counts = T.townBatch2Counts();
check('10 towns named Staten Island..Philadelphia',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Staten Island','Jersey City','Newark','Hoboken','Paterson','Albany','Buffalo','Rochester','Syracuse','Philadelphia']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_BATCH2.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_BATCH2.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('7 US platforms per town official-link, limits UNKNOWN (70 rows)',
  counts.platformRows === 70
  && T.TOWN_BATCH2.every((t) => t.platforms.length === 7
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('camera path USA -> state -> town each town',
  T.TOWN_BATCH2.every((t) =>
    JSON.stringify(t.cameras.path)
    === JSON.stringify(['United States of America', t.state, t.town])));
check('camera counts UNKNOWN without picker, hunts lawful, exclusions named',
  T.TOWN_BATCH2.every((t) => {
    const c = T.townBatch2CameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /511(NY|NJ|PA)/.test(t.cameras.hunts.join(' '))
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('state-correct hunts: SI MTA, NJ 511NJ/NJ Transit, upstate regional, Philly 511PA/SEPTA',
  /MTA/.test(T.TOWN_BATCH2[0].cameras.hunts.join(' '))
  && T.TOWN_BATCH2.slice(1,5).every((t) => /511NJ/.test(t.cameras.hunts.join(' ')) && /NJ Transit/.test(t.cameras.hunts.join(' ')) && t.state==='New Jersey')
  && T.TOWN_BATCH2.slice(5,9).every((t) => /511NY/.test(t.cameras.hunts.join(' ')) && t.state==='New York')
  && /511PA/.test(T.TOWN_BATCH2[9].cameras.hunts.join(' ')) && /SEPTA/.test(T.TOWN_BATCH2[9].cameras.hunts.join(' ')));
check('platform town labels state-correct',
  T.TOWN_BATCH2.every((t) => t.platforms.every((p) => p.town === `${t.town}, ${t.stateCode}`)));
check('fallback ends NO_DATA everywhere',
  T.TOWN_BATCH2.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townBatch2CanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch2-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch2-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
