// Town batch WORLD (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-europe-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townEuropeProblems().length === 0);
const counts = T.townEuropeCounts();
check('10 europe towns Vienna..Oslo',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Vienna','Prague','Warsaw','Budapest','Athens','Lisbon','Dublin','Stockholm','Copenhagen','Oslo']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_EUROPE.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_EUROPE.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_EUROPE.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms AT willhaben CZ sreality PL otodom HU ingatlan GR spitogatos PT idealista IE daft SE hemnet DK boliga NO finn',
  T.TOWN_EUROPE[0].platforms.some((p) => p.id === 'willhaben-at')
  && T.TOWN_EUROPE[1].platforms.some((p) => p.id === 'sreality-cz')
  && T.TOWN_EUROPE[2].platforms.some((p) => p.id === 'otodom-pl')
  && T.TOWN_EUROPE[3].platforms.some((p) => p.id === 'ingatlan-hu')
  && T.TOWN_EUROPE[4].platforms.some((p) => p.id === 'spitogatos-gr')
  && T.TOWN_EUROPE[5].platforms.map((p) => p.id).join() === 'idealista-pt,imovirtual-pt,casasapo-pt'
  && T.TOWN_EUROPE[6].platforms.some((p) => p.id === 'daft-ie')
  && T.TOWN_EUROPE[7].platforms.some((p) => p.id === 'hemnet-se')
  && T.TOWN_EUROPE[8].platforms.some((p) => p.id === 'boliga-dk')
  && T.TOWN_EUROPE[9].platforms.some((p) => p.id === 'finn-no'));
check('camera path country -> region -> town each town',
  T.TOWN_EUROPE.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_EUROPE.every((t) => {
    const c = T.townEuropeCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts ASFINAG TSK GDDKiA Kozut Athens Infraestruturas TII Trafikverket Vejdirektoratet vegvesen',
  /ASFINAG/.test(T.TOWN_EUROPE[0].cameras.hunts.join(' '))
  && /TSK Prague/.test(T.TOWN_EUROPE[1].cameras.hunts.join(' '))
  && /GDDKiA/.test(T.TOWN_EUROPE[2].cameras.hunts.join(' '))
  && /Budapest Kozut/.test(T.TOWN_EUROPE[3].cameras.hunts.join(' '))
  && /Athens official/.test(T.TOWN_EUROPE[4].cameras.hunts.join(' '))
  && /Infraestruturas/.test(T.TOWN_EUROPE[5].cameras.hunts.join(' '))
  && /TII Ireland/.test(T.TOWN_EUROPE[6].cameras.hunts.join(' '))
  && /Trafikverket/.test(T.TOWN_EUROPE[7].cameras.hunts.join(' '))
  && /Vejdirektoratet/.test(T.TOWN_EUROPE[8].cameras.hunts.join(' '))
  && /Statens vegvesen/.test(T.TOWN_EUROPE[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_EUROPE.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townEuropeCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-europe-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-europe-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
