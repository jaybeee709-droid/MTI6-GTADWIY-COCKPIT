// Town batch WORLD (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-west-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townWestProblems().length === 0);
const counts = T.townWestCounts();
check('10 west/asia towns LA..Dubai',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Los Angeles','San Francisco','Seattle','Denver','Chicago','Tokyo','Seoul','Singapore','Sydney','Dubai']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_WEST.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_WEST.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('US7/nonUS3 platforms official-link limits UNKNOWN (50 rows)',
  counts.platformRows === 50
  && T.TOWN_WEST.every((t) => t.platforms.length === (t.country === 'United States of America' ? 7 : 3)
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms US trulia, JP suumo, KR zigbang, SG propertyguru, AU realestate, AE bayut',
  T.TOWN_WEST[0].platforms.some((p) => p.id === 'trulia')
  && T.TOWN_WEST[5].platforms.map((p) => p.id).join() === 'suumo,athome,lifull-homes'
  && T.TOWN_WEST[6].platforms.some((p) => p.id === 'zigbang')
  && T.TOWN_WEST[7].platforms.some((p) => p.id === 'propertyguru-sg')
  && T.TOWN_WEST[8].platforms.some((p) => p.id === 'realestate-au')
  && T.TOWN_WEST[9].platforms.some((p) => p.id === 'bayut-ae'));
check('camera path country -> region -> town each town',
  T.TOWN_WEST.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_WEST.every((t) => {
    const c = T.townWestCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts Caltrans WSDOT CDOT IDOT MLIT TOPIS LTA LiveTraffic RTA',
  /Caltrans/.test(T.TOWN_WEST[0].cameras.hunts.join(' '))
  && /WSDOT/.test(T.TOWN_WEST[2].cameras.hunts.join(' '))
  && /CDOT/.test(T.TOWN_WEST[3].cameras.hunts.join(' '))
  && /IDOT/.test(T.TOWN_WEST[4].cameras.hunts.join(' '))
  && /MLIT/.test(T.TOWN_WEST[5].cameras.hunts.join(' '))
  && /TOPIS/.test(T.TOWN_WEST[6].cameras.hunts.join(' '))
  && /LTA DataMall/.test(T.TOWN_WEST[7].cameras.hunts.join(' '))
  && /Live Traffic/.test(T.TOWN_WEST[8].cameras.hunts.join(' '))
  && /RTA Dubai/.test(T.TOWN_WEST[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_WEST.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townWestCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-west-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-west-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
