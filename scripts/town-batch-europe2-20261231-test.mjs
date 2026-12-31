// Town batch EUROPE2-99 (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-europe2-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townEurope2Problems().length === 0);
const counts = T.townEurope2Counts();
check('10 europe2 towns Zurich..Minsk (89 -> 99)',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Zurich','Brussels','Helsinki','Reykjavik','Bucharest','Sofia','Zagreb','Belgrade','Kiev','Minsk']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_EUROPE2.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_EUROPE2.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_EUROPE2.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms CH homegate BE immoweb FI etuovi IS fasteignir RO imobiliare BG imot HR njuskalo RS halooglasi UA olx BY realt',
  T.TOWN_EUROPE2[0].platforms.some((p) => p.id === 'homegate-ch')
  && T.TOWN_EUROPE2[1].platforms.some((p) => p.id === 'immoweb-be')
  && T.TOWN_EUROPE2[2].platforms.some((p) => p.id === 'etuovi-fi')
  && T.TOWN_EUROPE2[3].platforms.some((p) => p.id === 'fasteignir-is')
  && T.TOWN_EUROPE2[4].platforms.some((p) => p.id === 'imobiliare-ro')
  && T.TOWN_EUROPE2[5].platforms.map((p) => p.id).join() === 'imot-bg,alo-bg,imoti-net-bg'
  && T.TOWN_EUROPE2[6].platforms.some((p) => p.id === 'njuskalo-hr')
  && T.TOWN_EUROPE2[7].platforms.some((p) => p.id === 'halooglasi-rs')
  && T.TOWN_EUROPE2[8].platforms.some((p) => p.id === 'olx-ua')
  && T.TOWN_EUROPE2[9].platforms.some((p) => p.id === 'realt-by'));
check('camera path country -> region -> town each town',
  T.TOWN_EUROPE2.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_EUROPE2.every((t) => {
    const c = T.townEurope2CameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts ASTRA BrusselsMobility Fintraffic Vegagerdin CNAIR RIA-BG HAC Putevi Ukravtodor Belavtodor',
  /ASTRA/.test(T.TOWN_EUROPE2[0].cameras.hunts.join(' '))
  && /Brussels Mobility/.test(T.TOWN_EUROPE2[1].cameras.hunts.join(' '))
  && /Fintraffic/.test(T.TOWN_EUROPE2[2].cameras.hunts.join(' '))
  && /Vegagerdin/.test(T.TOWN_EUROPE2[3].cameras.hunts.join(' '))
  && /CNAIR/.test(T.TOWN_EUROPE2[4].cameras.hunts.join(' '))
  && /Road Infrastructure Agency Bulgaria/.test(T.TOWN_EUROPE2[5].cameras.hunts.join(' '))
  && /HAC Croatia/.test(T.TOWN_EUROPE2[6].cameras.hunts.join(' '))
  && /Putevi Srbije/.test(T.TOWN_EUROPE2[7].cameras.hunts.join(' '))
  && /Ukravtodor/.test(T.TOWN_EUROPE2[8].cameras.hunts.join(' '))
  && /Belavtodor/.test(T.TOWN_EUROPE2[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_EUROPE2.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townEurope2CanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-europe2-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-europe2-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
