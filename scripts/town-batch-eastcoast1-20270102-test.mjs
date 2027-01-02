// Town batch EASTCOAST1 x20 South Beach Miami..Cocoa Beach (Jan 2, 2027). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-eastcoast1-20270102.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townEastCoast1Problems().length === 0);
const counts = T.townEastCoast1Counts();
check('20 eastcoast1 towns South Beach Miami..Cocoa Beach',
  counts.towns === 20
  && JSON.stringify(counts.townNames) === JSON.stringify(['South Beach Miami', 'Miami Beach', 'Brickell Miami', 'Wynwood Miami', 'Coral Gables', 'Coconut Grove', 'Key West', 'Key Largo', 'Fort Lauderdale', 'Hollywood Florida', 'Boca Raton', 'Delray Beach', 'West Palm Beach', 'Palm Beach', 'Jupiter Florida', 'Stuart Florida', 'Port St Lucie', 'Vero Beach', 'Melbourne Florida', 'Cocoa Beach']).replace(/'/g,'"')
  && JSON.stringify(counts.countries) === JSON.stringify(["United States of America"]));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 420 && counts.exteriorRows === 240
  && T.TOWN_EASTCOAST1.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 420, VERIFIED 0, private refused 420',
  counts.labelSplit.RECONSTRUCTION === 420 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 420);
check('all town counts UNKNOWN (660), never zero-for-absence',
  counts.townCountsUnknown === 660
  && T.TOWN_EASTCOAST1.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (60 rows)',
  counts.platformRows === 60
  && T.TOWN_EASTCOAST1.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms US zillow/redfin/realtor',
  T.TOWN_EASTCOAST1.every((x) => x.platforms.map((p) => p.id).join() === 'zillow,redfin,realtor'));
check('camera path country -> region -> town each town',
  T.TOWN_EASTCOAST1.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_EASTCOAST1.every((t) => {
    const c = T.townEastCoast1CameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts Florida DOT FL511, South Beach first Cocoa Beach last',
  /Florida DOT FL511/.test(T.TOWN_EASTCOAST1[0].cameras.hunts.join(' '))
  && /South Beach Miami public transport/.test(T.TOWN_EASTCOAST1[0].cameras.hunts.join(' '))
  && /Cocoa Beach public transport/.test(T.TOWN_EASTCOAST1[19].cameras.hunts.join(' '))
  && T.TOWN_EASTCOAST1.every((t) => t.region === 'Florida'));
check('fallback ends NO_DATA everywhere',
  T.TOWN_EASTCOAST1.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townEastCoast1CanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-eastcoast1-20270102.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-eastcoast1-20270102: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
