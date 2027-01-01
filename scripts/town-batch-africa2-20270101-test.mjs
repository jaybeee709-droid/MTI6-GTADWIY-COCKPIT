// Town batch AFRICA2-149 (Jan 1, 2027). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-africa2-20270101.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townAfrica2Problems().length === 0);
const counts = T.townAfrica2Counts();
check('10 africa2 towns Addis Ababa..Abidjan (139 -> 149)',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Addis Ababa','Dar es Salaam','Kampala','Lusaka','Harare','Maputo','Luanda','Kinshasa','Dakar','Abidjan'])
  && counts.countries.length === 10);
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_AFRICA2.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_AFRICA2.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_AFRICA2.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms ET jiji TZ zoomtanzania UG property24 ZM property24 ZW property MZ casa24 AO imoangola CD immordc SN expatdakar CI jumiahouse',
  T.TOWN_AFRICA2[0].platforms.some((p) => p.id === 'jiji-et')
  && T.TOWN_AFRICA2[1].platforms.some((p) => p.id === 'zoomtanzania-tz')
  && T.TOWN_AFRICA2[2].platforms.some((p) => p.id === 'property24-ug')
  && T.TOWN_AFRICA2[3].platforms.map((p) => p.id).join() === 'property24-zm,zambiaproperty-zm,privateproperty-zm'
  && T.TOWN_AFRICA2[4].platforms.some((p) => p.id === 'property-zw')
  && T.TOWN_AFRICA2[5].platforms.some((p) => p.id === 'casa24-mz')
  && T.TOWN_AFRICA2[6].platforms.some((p) => p.id === 'imoangola-ao')
  && T.TOWN_AFRICA2[7].platforms.some((p) => p.id === 'immordc-cd')
  && T.TOWN_AFRICA2[8].platforms.some((p) => p.id === 'expatdakar-sn')
  && T.TOWN_AFRICA2[9].platforms.some((p) => p.id === 'jumiahouse-ci'));
check('camera path country -> region -> town each town',
  T.TOWN_AFRICA2.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_AFRICA2.every((t) => {
    const c = T.townAfrica2CameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts ERA-ET TANROADS-TZ UNRA-UG RDA-ZM ZINARA-ZW ANE-MZ INEA-AO OR-CD AGEROUTE-SN AGEROUTE-CI',
  /Ethiopian Roads Administration/.test(T.TOWN_AFRICA2[0].cameras.hunts.join(' '))
  && /TANROADS Tanzania/.test(T.TOWN_AFRICA2[1].cameras.hunts.join(' '))
  && /UNRA Uganda/.test(T.TOWN_AFRICA2[2].cameras.hunts.join(' '))
  && /RDA Zambia/.test(T.TOWN_AFRICA2[3].cameras.hunts.join(' '))
  && /ZINARA Zimbabwe/.test(T.TOWN_AFRICA2[4].cameras.hunts.join(' '))
  && /ANE Mozambique/.test(T.TOWN_AFRICA2[5].cameras.hunts.join(' '))
  && /INEA Angola/.test(T.TOWN_AFRICA2[6].cameras.hunts.join(' '))
  && /Office des Routes DR Congo/.test(T.TOWN_AFRICA2[7].cameras.hunts.join(' '))
  && /AGEROUTE Senegal/.test(T.TOWN_AFRICA2[8].cameras.hunts.join(' '))
  && /AGEROUTE Cote dIvoire/.test(T.TOWN_AFRICA2[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_AFRICA2.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townAfrica2CanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-africa2-20270101.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-africa2-20270101: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
