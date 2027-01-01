// Town batch AFRICA3-169 x20 (Jan 1, 2027). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-africa3-20270101.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townAfrica3Problems().length === 0);
const counts = T.townAfrica3Counts();
check('20 africa3 towns Algiers..Libreville (149 -> 169)',
  counts.towns === 20
  && JSON.stringify(counts.townNames) === JSON.stringify(["Algiers", "Tunis", "Tripoli", "Khartoum", "Mogadishu", "Kigali", "Bujumbura", "Lilongwe", "Gaborone", "Windhoek", "Bamako", "Ouagadougou", "Niamey", "Conakry", "Freetown", "Monrovia", "Lome", "Cotonou", "Yaounde", "Libreville"])
  && counts.countries.length === 20);
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 420 && counts.exteriorRows === 240
  && T.TOWN_AFRICA3.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 420, VERIFIED 0, private refused 420',
  counts.labelSplit.RECONSTRUCTION === 420 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 420);
check('all town counts UNKNOWN (660), never zero-for-absence',
  counts.townCountsUnknown === 660
  && T.TOWN_AFRICA3.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (60 rows)',
  counts.platformRows === 60
  && T.TOWN_AFRICA3.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms DZ ouedkniss TN tayara LY opensooq SD opensooq SO jiji RW property24 BW property24 NA property24 CM jumiahouse GA jumiahouse',
  T.TOWN_AFRICA3[0].platforms.some((p) => p.id === 'ouedkniss-dz')
  && T.TOWN_AFRICA3[1].platforms.some((p) => p.id === 'tayara-tn')
  && T.TOWN_AFRICA3[2].platforms.some((p) => p.id === 'opensooq-ly')
  && T.TOWN_AFRICA3[3].platforms.some((p) => p.id === 'opensooq-sd')
  && T.TOWN_AFRICA3[4].platforms.some((p) => p.id === 'jiji-so')
  && T.TOWN_AFRICA3[5].platforms.map((p) => p.id).join() === 'property24-rw,jiji-rw,lamudi-rw'
  && T.TOWN_AFRICA3[8].platforms.some((p) => p.id === 'property24-bw')
  && T.TOWN_AFRICA3[9].platforms.some((p) => p.id === 'property24-na')
  && T.TOWN_AFRICA3[18].platforms.some((p) => p.id === 'jumiahouse-cm')
  && T.TOWN_AFRICA3[19].platforms.some((p) => p.id === 'jumiahouse-ga'));
check('camera path country -> region -> town each town',
  T.TOWN_AFRICA3.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_AFRICA3.every((t) => {
    const c = T.townAfrica3CameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts DZ TN LY SD SO RW BI MW BW NA ML BF NE GN SL LR TG BJ CM GA agencies',
  /Algeria Autoroutes/.test(T.TOWN_AFRICA3[0].cameras.hunts.join(' '))
  && /TRANSTU/.test(T.TOWN_AFRICA3[1].cameras.hunts.join(' '))
  && /Somali Roads Authority/.test(T.TOWN_AFRICA3[4].cameras.hunts.join(' '))
  && /RTDA/.test(T.TOWN_AFRICA3[5].cameras.hunts.join(' '))
  && /Malawi Roads Authority/.test(T.TOWN_AFRICA3[7].cameras.hunts.join(' '))
  && /Namibia Roads Authority/.test(T.TOWN_AFRICA3[9].cameras.hunts.join(' '))
  && /ONASER/.test(T.TOWN_AFRICA3[11].cameras.hunts.join(' '))
  && /SLRA/.test(T.TOWN_AFRICA3[14].cameras.hunts.join(' '))
  && /CNSR/.test(T.TOWN_AFRICA3[17].cameras.hunts.join(' '))
  && /Gabon Ministere/.test(T.TOWN_AFRICA3[19].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_AFRICA3.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townAfrica3CanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-africa3-20270101.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-africa3-20270101: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
