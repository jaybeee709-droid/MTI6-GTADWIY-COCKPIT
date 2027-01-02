// Town batch ASIA18-449 x20 (Jan 1, 2027). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-asia18-20270101.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townAsia18Problems().length === 0);
const counts = T.townAsia18Counts();
check('20 asia18 towns Butwal..Mymensingh (449 -> 469)',
  counts.towns === 20
  && JSON.stringify(counts.townNames) === JSON.stringify(["Butwal", "Bharatpur Nepal", "Hetauda", "Janakpur", "Dhangadhi", "Nepalgunj", "Itahari", "Tulsipur", "Ghorahi", "Tikapur", "Chittagong", "Khulna", "Rajshahi", "Sylhet", "Barisal", "Rangpur", "Comilla", "Narayanganj", "Gazipur", "Mymensingh"])
  && JSON.stringify(counts.countries) === JSON.stringify(["Nepal", "Bangladesh"]));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 420 && counts.exteriorRows === 240
  && T.TOWN_ASIA18.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 420, VERIFIED 0, private refused 420',
  counts.labelSplit.RECONSTRUCTION === 420 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 420);
check('all town counts UNKNOWN (660), never zero-for-absence',
  counts.townCountsUnknown === 660
  && T.TOWN_ASIA18.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (60 rows)',
  counts.platformRows === 60
  && T.TOWN_ASIA18.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms NP nepalhomes/basobaas/hamrobazaar, BD bproperty/bikroy/pbazaar',
  T.TOWN_ASIA18.every((x) => x.platforms.map((p) => p.id).join() === (x.country === 'Nepal'
    ? 'nepalhomes-np,basobaas-np,hamrobazaar-np' : 'bproperty-bd,bikroy-bd,pbazaar-bd')));
check('camera path country -> region -> town each town',
  T.TOWN_ASIA18.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_ASIA18.every((t) => {
    const c = T.townAsia18CameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts NP Department of Roads + BD Roads and Highways Department',
  /Department of Roads Nepal/.test(T.TOWN_ASIA18[0].cameras.hunts.join(' '))
  && /Butwal public transport/.test(T.TOWN_ASIA18[0].cameras.hunts.join(' '))
  && /Roads and Highways Department Bangladesh/.test(T.TOWN_ASIA18[19].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_ASIA18.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townAsia18CanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-asia18-20270101.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-asia18-20270101: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
