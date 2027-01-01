// Town batch ASIA3-119 (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-asia3-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townAsia3Problems().length === 0);
const counts = T.townAsia3Counts();
check('10 asia3 towns Colombo..Busan (109 -> 119)',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Colombo','Yangon','Hanoi','Phnom Penh','Vientiane','Taipei','Osaka','Kyoto','Nagoya','Busan']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_ASIA3.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_ASIA3.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_ASIA3.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms LK ikman MM imyanmarhouse VN batdongsan KH khmer24 LA laoproperty TW 591 JP suumo KR zigbang',
  T.TOWN_ASIA3[0].platforms.some((p) => p.id === 'ikman-lk')
  && T.TOWN_ASIA3[1].platforms.some((p) => p.id === 'imyanmarhouse-mm')
  && T.TOWN_ASIA3[2].platforms.some((p) => p.id === 'batdongsan-vn')
  && T.TOWN_ASIA3[3].platforms.some((p) => p.id === 'khmer24-kh')
  && T.TOWN_ASIA3[4].platforms.some((p) => p.id === 'laoproperty-la')
  && T.TOWN_ASIA3[5].platforms.some((p) => p.id === '591-tw')
  && T.TOWN_ASIA3[6].platforms.map((p) => p.id).join() === 'suumo-jp,homes-jp,athome-jp'
  && T.TOWN_ASIA3[9].platforms.some((p) => p.id === 'zigbang-kr'));
check('camera path country -> region -> town each town',
  T.TOWN_ASIA3.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_ASIA3.every((t) => {
    const c = T.townAsia3CameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts RDA-SL Myanmar Hanoi Cambodia Laos Taiwan MLIT-JP Korea',
  /Road Development Authority Sri Lanka/.test(T.TOWN_ASIA3[0].cameras.hunts.join(' '))
  && /Ministry of Construction Myanmar/.test(T.TOWN_ASIA3[1].cameras.hunts.join(' '))
  && /Vietnam Directorate for Roads/.test(T.TOWN_ASIA3[2].cameras.hunts.join(' '))
  && /Cambodia/.test(T.TOWN_ASIA3[3].cameras.hunts.join(' '))
  && /Laos/.test(T.TOWN_ASIA3[4].cameras.hunts.join(' '))
  && /Taiwan Highway Bureau/.test(T.TOWN_ASIA3[5].cameras.hunts.join(' '))
  && /MLIT Japan Kinki/.test(T.TOWN_ASIA3[6].cameras.hunts.join(' '))
  && /MLIT Japan Chubu/.test(T.TOWN_ASIA3[8].cameras.hunts.join(' '))
  && /Korea Expressway Corporation/.test(T.TOWN_ASIA3[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_ASIA3.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townAsia3CanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-asia3-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-asia3-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
