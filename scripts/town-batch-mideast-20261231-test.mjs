// Town batch MIDEAST-109 (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-mideast-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townMideastProblems().length === 0);
const counts = T.townMideastCounts();
check('10 mideast towns Istanbul..Kathmandu (99 -> 109)',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Istanbul','Ankara','Tel Aviv','Riyadh','Doha','Kuwait City','Muscat','Karachi','Dhaka','Kathmandu']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_MIDEAST.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_MIDEAST.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_MIDEAST.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms TR sahibinden IL yad2 SA aqar QA propertyfinder KW 4sale OM bayut PK zameen BD bproperty NP nepalhomes',
  T.TOWN_MIDEAST[0].platforms.some((p) => p.id === 'sahibinden-tr')
  && T.TOWN_MIDEAST[1].platforms.some((p) => p.id === 'hepsiemlak-tr')
  && T.TOWN_MIDEAST[2].platforms.some((p) => p.id === 'yad2-il')
  && T.TOWN_MIDEAST[3].platforms.some((p) => p.id === 'aqar-sa')
  && T.TOWN_MIDEAST[4].platforms.some((p) => p.id === 'propertyfinder-qa')
  && T.TOWN_MIDEAST[5].platforms.map((p) => p.id).join() === '4sale-kw,propertyfinder-kw,opensooq-kw'
  && T.TOWN_MIDEAST[6].platforms.some((p) => p.id === 'bayut-om')
  && T.TOWN_MIDEAST[7].platforms.some((p) => p.id === 'zameen-pk')
  && T.TOWN_MIDEAST[8].platforms.some((p) => p.id === 'bproperty-bd')
  && T.TOWN_MIDEAST[9].platforms.some((p) => p.id === 'nepalhomes-np'));
check('camera path country -> region -> town each town',
  T.TOWN_MIDEAST.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_MIDEAST.every((t) => {
    const c = T.townMideastCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts KGM Netivei SaudiMOT Ashghal KuwaitMPW OmanMOT NHA-PK RHD-BD DoR-Nepal',
  /KGM Turkey/.test(T.TOWN_MIDEAST[0].cameras.hunts.join(' '))
  && /KGM Turkey/.test(T.TOWN_MIDEAST[1].cameras.hunts.join(' '))
  && /Netivei Israel/.test(T.TOWN_MIDEAST[2].cameras.hunts.join(' '))
  && /Saudi Ministry of Transport/.test(T.TOWN_MIDEAST[3].cameras.hunts.join(' '))
  && /Ashghal Qatar/.test(T.TOWN_MIDEAST[4].cameras.hunts.join(' '))
  && /Kuwait Ministry of Public Works/.test(T.TOWN_MIDEAST[5].cameras.hunts.join(' '))
  && /Oman Ministry of Transport/.test(T.TOWN_MIDEAST[6].cameras.hunts.join(' '))
  && /National Highway Authority Pakistan/.test(T.TOWN_MIDEAST[7].cameras.hunts.join(' '))
  && /Roads and Highways Department Bangladesh/.test(T.TOWN_MIDEAST[8].cameras.hunts.join(' '))
  && /Department of Roads Nepal/.test(T.TOWN_MIDEAST[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_MIDEAST.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townMideastCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-mideast-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-mideast-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
