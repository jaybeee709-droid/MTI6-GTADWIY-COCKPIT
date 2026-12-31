// Town batch WORLD (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-africa-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townAfricaProblems().length === 0);
const counts = T.townAfricaCounts();
check('10 africa/samerica towns Lagos..Bogota',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Lagos','Cairo','Johannesburg','Nairobi','Accra','Sao Paulo','Rio de Janeiro','Buenos Aires','Santiago','Bogota']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_AFRICA.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_AFRICA.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_AFRICA.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms NG propertypro EG aqarmap ZA property24 KE buyrentkenya GH meqasa BR zapimoveis AR zonaprop CL portalinmobiliario CO fincaraiz',
  T.TOWN_AFRICA[0].platforms.some((p) => p.id === 'propertypro-ng')
  && T.TOWN_AFRICA[1].platforms.some((p) => p.id === 'aqarmap-eg')
  && T.TOWN_AFRICA[2].platforms.some((p) => p.id === 'property24-za')
  && T.TOWN_AFRICA[3].platforms.some((p) => p.id === 'buyrentkenya-ke')
  && T.TOWN_AFRICA[4].platforms.some((p) => p.id === 'meqasa-gh')
  && T.TOWN_AFRICA[5].platforms.map((p) => p.id).join() === 'zapimoveis-br,vivareal-br,quintoandar-br'
  && T.TOWN_AFRICA[7].platforms.some((p) => p.id === 'zonaprop-ar')
  && T.TOWN_AFRICA[8].platforms.some((p) => p.id === 'portalinmobiliario-cl')
  && T.TOWN_AFRICA[9].platforms.some((p) => p.id === 'fincaraiz-co'));
check('camera path country -> region -> town each town',
  T.TOWN_AFRICA.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_AFRICA.every((t) => {
    const c = T.townAfricaCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts LASTMA Cairo SANRAL KeNHA Ghana CET-SP CET-Rio Buenos UOCT Bogota',
  /LASTMA/.test(T.TOWN_AFRICA[0].cameras.hunts.join(' '))
  && /Cairo official/.test(T.TOWN_AFRICA[1].cameras.hunts.join(' '))
  && /SANRAL/.test(T.TOWN_AFRICA[2].cameras.hunts.join(' '))
  && /KeNHA/.test(T.TOWN_AFRICA[3].cameras.hunts.join(' '))
  && /Ghana Highway/.test(T.TOWN_AFRICA[4].cameras.hunts.join(' '))
  && /CET-SP/.test(T.TOWN_AFRICA[5].cameras.hunts.join(' '))
  && /CET-Rio/.test(T.TOWN_AFRICA[6].cameras.hunts.join(' '))
  && /Buenos Aires official/.test(T.TOWN_AFRICA[7].cameras.hunts.join(' '))
  && /UOCT/.test(T.TOWN_AFRICA[8].cameras.hunts.join(' '))
  && /Bogota Movilidad/.test(T.TOWN_AFRICA[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_AFRICA.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townAfricaCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-africa-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-africa-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
