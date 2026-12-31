// Town batch NY metro (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-ny-metro.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townBatchProblems().length === 0);
const counts = T.townBatchCounts();
check('8 towns named Queens..White Plains',
  counts.towns === 8
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Queens', 'Brooklyn', 'Manhattan', 'Harlem', 'Yonkers', 'Mount Vernon', 'New Rochelle', 'White Plains']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 168 && counts.exteriorRows === 96
  && T.TOWN_BATCH_NY_METRO.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 168, VERIFIED 0, private refused 168',
  counts.labelSplit.RECONSTRUCTION === 168 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 168);
check('all town counts UNKNOWN (264), never zero-for-absence',
  counts.townCountsUnknown === 264
  && T.TOWN_BATCH_NY_METRO.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('7 US platforms per town official-link, limits UNKNOWN (56 rows)',
  counts.platformRows === 56
  && T.TOWN_BATCH_NY_METRO.every((t) => t.platforms.length === 7
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('camera path USA -> New York -> town each town',
  T.TOWN_BATCH_NY_METRO.every((t) =>
    JSON.stringify(t.cameras.path)
    === JSON.stringify(['United States of America', 'New York', t.town])));
check('camera counts UNKNOWN without picker, hunts lawful, exclusions named',
  T.TOWN_BATCH_NY_METRO.every((t) => {
    const c = T.townBatchCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /511NY/.test(t.cameras.hunts.join(' '))
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('NYC towns MTA/NYC hunts, Westchester towns county/Metro-North hunts',
  T.TOWN_BATCH_NY_METRO.slice(0, 4).every((t) => /MTA/.test(t.cameras.hunts.join(' ')))
  && T.TOWN_BATCH_NY_METRO.slice(4).every((t) =>
    /Westchester/.test(t.cameras.hunts.join(' ')) && /Metro-North/.test(t.cameras.hunts.join(' '))));
check('fallback ends NO_DATA everywhere',
  T.TOWN_BATCH_NY_METRO.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townBatchCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-ny-metro.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-ny-metro: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
