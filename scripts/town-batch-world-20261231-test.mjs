// Town batch WORLD (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-world-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townBatchWorldProblems().length === 0);
const counts = T.townBatchWorldCounts();
check('10 world towns Toronto..Amsterdam',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Toronto','Montreal','Vancouver','Mexico City','London','Paris','Berlin','Madrid','Rome','Amsterdam']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_BATCH_WORLD.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_BATCH_WORLD.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms per town official-link, limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_BATCH_WORLD.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country-correct platforms: CA realtor.ca, MX inmuebles24, UK rightmove/zoopla, FR seloger, DE immobilienscout24, ES idealista, IT immobiliare, NL funda',
  T.TOWN_BATCH_WORLD[0].platforms.some((p) => p.id === 'realtor-ca')
  && T.TOWN_BATCH_WORLD[3].platforms.some((p) => p.id === 'inmuebles24')
  && T.TOWN_BATCH_WORLD[4].platforms.map((p) => p.id).join() === 'rightmove,zoopla,onthemarket'
  && T.TOWN_BATCH_WORLD[5].platforms.some((p) => p.id === 'seloger')
  && T.TOWN_BATCH_WORLD[6].platforms.some((p) => p.id === 'immobilienscout24')
  && T.TOWN_BATCH_WORLD[7].platforms.some((p) => p.id === 'idealista')
  && T.TOWN_BATCH_WORLD[8].platforms.some((p) => p.id === 'immobiliare-it')
  && T.TOWN_BATCH_WORLD[9].platforms.some((p) => p.id === 'funda'));
check('camera path country -> region -> town each town',
  T.TOWN_BATCH_WORLD.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_BATCH_WORLD.every((t) => {
    const c = T.townBatchWorldCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('country-correct hunts: Ontario511, Quebec511, DriveBC, TfL, Bison, Autobahn, DGT, ANAS, NDW',
  /Ontario 511/.test(T.TOWN_BATCH_WORLD[0].cameras.hunts.join(' '))
  && /Québec 511/.test(T.TOWN_BATCH_WORLD[1].cameras.hunts.join(' '))
  && /DriveBC/.test(T.TOWN_BATCH_WORLD[2].cameras.hunts.join(' '))
  && /TfL JamCams/.test(T.TOWN_BATCH_WORLD[4].cameras.hunts.join(' '))
  && /Bison Futé/.test(T.TOWN_BATCH_WORLD[5].cameras.hunts.join(' '))
  && /Autobahn/.test(T.TOWN_BATCH_WORLD[6].cameras.hunts.join(' '))
  && /DGT/.test(T.TOWN_BATCH_WORLD[7].cameras.hunts.join(' '))
  && /ANAS/.test(T.TOWN_BATCH_WORLD[8].cameras.hunts.join(' '))
  && /NDW/.test(T.TOWN_BATCH_WORLD[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_BATCH_WORLD.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townBatchWorldCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-world-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-world-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
