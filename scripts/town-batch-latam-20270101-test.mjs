// Town batch LATAM-139 (Jan 1, 2027). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-latam-20270101.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townLatamProblems().length === 0);
const counts = T.townLatamCounts();
check('10 latam towns Lima..Santo Domingo (129 -> 139)',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Lima','Quito','La Paz','Asuncion','Montevideo','Caracas','Panama City','San Jose','Guatemala City','Santo Domingo'])
  && counts.countries.length === 10);
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_LATAM.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_LATAM.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_LATAM.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms PE urbania EC plusvalia BO ultracasas PY infocasas UY infocasas VE tuinmueble PA encuentra24 CR encuentra24 GT encuentra24 DO supercasas',
  T.TOWN_LATAM[0].platforms.some((p) => p.id === 'urbania-pe')
  && T.TOWN_LATAM[1].platforms.some((p) => p.id === 'plusvalia-ec')
  && T.TOWN_LATAM[2].platforms.some((p) => p.id === 'ultracasas-bo')
  && T.TOWN_LATAM[3].platforms.some((p) => p.id === 'infocasas-py')
  && T.TOWN_LATAM[4].platforms.map((p) => p.id).join() === 'infocasas-uy,mercadolibre-uy,properati-uy'
  && T.TOWN_LATAM[5].platforms.some((p) => p.id === 'tuinmueble-ve')
  && T.TOWN_LATAM[6].platforms.some((p) => p.id === 'encuentra24-pa')
  && T.TOWN_LATAM[7].platforms.some((p) => p.id === 'encuentra24-cr')
  && T.TOWN_LATAM[8].platforms.some((p) => p.id === 'encuentra24-gt')
  && T.TOWN_LATAM[9].platforms.some((p) => p.id === 'supercasas-do'));
check('camera path country -> region -> town each town',
  T.TOWN_LATAM.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_LATAM.every((t) => {
    const c = T.townLatamCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts MTC-PE ANT-EC ABC-BO MOPC-PY MTOP-UY INTT-VE ATTT-PA MOPT-CR CIV-GT INTRANT-DO',
  /MTC Peru/.test(T.TOWN_LATAM[0].cameras.hunts.join(' '))
  && /ANT Ecuador/.test(T.TOWN_LATAM[1].cameras.hunts.join(' '))
  && /ABC Bolivia/.test(T.TOWN_LATAM[2].cameras.hunts.join(' '))
  && /MOPC Paraguay/.test(T.TOWN_LATAM[3].cameras.hunts.join(' '))
  && /MTOP Uruguay/.test(T.TOWN_LATAM[4].cameras.hunts.join(' '))
  && /INTT Venezuela/.test(T.TOWN_LATAM[5].cameras.hunts.join(' '))
  && /ATTT Panama/.test(T.TOWN_LATAM[6].cameras.hunts.join(' '))
  && /MOPT Costa Rica/.test(T.TOWN_LATAM[7].cameras.hunts.join(' '))
  && /CIV Guatemala/.test(T.TOWN_LATAM[8].cameras.hunts.join(' '))
  && /INTRANT Dominican Republic/.test(T.TOWN_LATAM[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_LATAM.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townLatamCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-latam-20270101.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-latam-20270101: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
