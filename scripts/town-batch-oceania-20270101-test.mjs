// Town batch OCEANIA-129 (Jan 1, 2027). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-oceania-20270101.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townOceaniaProblems().length === 0);
const counts = T.townOceaniaCounts();
check('10 oceania towns Perth..Port Moresby (119 -> 129)',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Perth','Brisbane','Auckland','Wellington','Melbourne','Adelaide','Canberra','Hobart','Darwin','Port Moresby']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_OCEANIA.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_OCEANIA.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_OCEANIA.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms AU realestate NZ trademe PG hausples',
  T.TOWN_OCEANIA[0].platforms.map((p) => p.id).join() === 'realestate-au,domain-au,view-au'
  && T.TOWN_OCEANIA[2].platforms.some((p) => p.id === 'trademe-nz')
  && T.TOWN_OCEANIA[9].platforms.some((p) => p.id === 'hausples-pg'));
check('camera path country -> region -> town each town',
  T.TOWN_OCEANIA.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_OCEANIA.every((t) => {
    const c = T.townOceaniaCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts MainRoadsWA TMR NZTA Vic SA ACT Tas NT PNG',
  /Main Roads Western Australia/.test(T.TOWN_OCEANIA[0].cameras.hunts.join(' '))
  && /Transport and Main Roads/.test(T.TOWN_OCEANIA[1].cameras.hunts.join(' '))
  && /Waka Kotahi/.test(T.TOWN_OCEANIA[2].cameras.hunts.join(' '))
  && /Transport Victoria/.test(T.TOWN_OCEANIA[4].cameras.hunts.join(' '))
  && /South Australia/.test(T.TOWN_OCEANIA[5].cameras.hunts.join(' '))
  && /Transport Canberra/.test(T.TOWN_OCEANIA[6].cameras.hunts.join(' '))
  && /State Growth/.test(T.TOWN_OCEANIA[7].cameras.hunts.join(' '))
  && /Northern Territory/.test(T.TOWN_OCEANIA[8].cameras.hunts.join(' '))
  && /Papua New Guinea Department of Works/.test(T.TOWN_OCEANIA[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_OCEANIA.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townOceaniaCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-oceania-20270101.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-oceania-20270101: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
