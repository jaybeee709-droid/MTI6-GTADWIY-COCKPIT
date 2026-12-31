// Town end-to-end Bronx pattern (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-end-to-end-bronx.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES, EXTERIOR_PLATFORMS } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townBronxProblems().length === 0);
const counts = T.townBronxCounts();
check('21 enterable categories exactly once',
  counts.enterableCategories === 21
  && new Set(T.TOWN_BRONX_ENTERABLE.map((r) => r.categoryId)).size === 21
  && ENTERABLE_PLACE_CATEGORIES.every((c) =>
    T.TOWN_BRONX_ENTERABLE.some((r) => r.categoryId === c.id)));
check('12 exterior categories exactly once',
  counts.exteriorCategories === 12
  && EXTERIOR_HUNT_CATEGORIES.every((c) =>
    T.TOWN_BRONX_EXTERIOR.some((r) => r.categoryId === c.id)));
check('labels split RECONSTRUCTION 21, VERIFIED/FICTIONAL/NO_DATA 0 pattern',
  counts.labelSplit.RECONSTRUCTION === 21 && counts.labelSplit.VERIFIED === 0
  && counts.labelSplit.FICTIONAL === 0 && counts.labelSplit.NO_DATA === 0
  && counts.verifiedToday === 0);
check('private/restricted refused NO_DATA all 21', counts.privateRefused === 21);
check('all town counts UNKNOWN, never zero-for-absence',
  counts.townCountsUnknown === 33
  && T.TOWN_BRONX_ENTERABLE.every((r) => r.townCount === 'UNKNOWN')
  && T.TOWN_BRONX_EXTERIOR.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN'));
check('7 US platforms official-link, limits UNKNOWN',
  counts.platforms === 7
  && T.TOWN_BRONX_PLATFORMS.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
    && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')
  && ['trulia', 'hotpads', 'zillow', 'redfin', 'realtor', 'rentals-com', 'apartments-com']
    .every((id) => T.TOWN_BRONX_PLATFORMS.some((p) => p.id === id))
  && EXTERIOR_PLATFORMS.length === 15);
check('camera path USA -> New York -> Bronx',
  JSON.stringify(T.TOWN_BRONX_CAMERAS.path)
  === JSON.stringify(['United States of America', 'New York', 'Bronx']));
check('camera town counts UNKNOWN without picker evidence',
  counts.cameras.wired === 'UNKNOWN' && counts.cameras.catalog === 'UNKNOWN'
  && counts.cameras.faded === 'UNKNOWN' && counts.cameras.gap === 'UNKNOWN');
check('camera hunts lawful NYSDOT/511NY/MTA/NYC, private/enforcement refused',
  /511NY/.test(T.TOWN_BRONX_CAMERAS.hunts.join(' '))
  && /MTA/.test(T.TOWN_BRONX_CAMERAS.hunts.join(' '))
  && /NYC Open Data/.test(T.TOWN_BRONX_CAMERAS.hunts.join(' '))
  && /private CCTV/.test(T.TOWN_BRONX_CAMERAS.exclusions)
  && /enforcement/.test(T.TOWN_BRONX_CAMERAS.exclusions));
check('fallback ends NO_DATA everywhere',
  [...T.TOWN_BRONX_ENTERABLE, ...T.TOWN_BRONX_EXTERIOR]
    .every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
  && T.TOWN_BRONX_CAMERAS.fallback.at(-1) === 'NO_DATA');
check('canExecute false, execution DISABLED, connected/live 0',
  T.townBronxCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0
  && T.TOWN_BRONX_ENTERABLE.every((r) => r.canExecute === false));
const src = read('src/town-end-to-end-bronx.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-end-to-end-bronx: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
