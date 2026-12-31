// Town batch3 (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch3-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townBatch3Problems().length === 0);
const counts = T.townBatch3Counts();
check('10 towns named Boston..Norfolk',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Boston','Providence','Hartford','Bridgeport','New Haven','Pittsburgh','Baltimore','Washington DC','Richmond','Norfolk']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_BATCH3.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_BATCH3.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('7 US platforms per town official-link, limits UNKNOWN (70 rows)',
  counts.platformRows === 70
  && T.TOWN_BATCH3.every((t) => t.platforms.length === 7
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('camera path USA -> state -> town each town',
  T.TOWN_BATCH3.every((t) =>
    JSON.stringify(t.cameras.path)
    === JSON.stringify(['United States of America', t.state, t.town])));
check('camera counts UNKNOWN without picker, hunts lawful, exclusions named',
  T.TOWN_BATCH3.every((t) => {
    const c = T.townBatch3CameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /(511|DDOT)/.test(t.cameras.hunts.join(' '))
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('state-correct hunts: MA MBTA, RI RIPTA, CT CTtransit, PA 511PA, MD CHART, DC DDOT/WMATA, VA 511 Virginia',
  /MBTA/.test(T.TOWN_BATCH3[0].cameras.hunts.join(' ')) && T.TOWN_BATCH3[0].state==='Massachusetts'
  && /RIPTA/.test(T.TOWN_BATCH3[1].cameras.hunts.join(' ')) && T.TOWN_BATCH3[1].state==='Rhode Island'
  && T.TOWN_BATCH3.slice(2,5).every((t) => /CTroads/.test(t.cameras.hunts.join(' ')) && /CTtransit/.test(t.cameras.hunts.join(' ')) && t.state==='Connecticut')
  && /511PA/.test(T.TOWN_BATCH3[5].cameras.hunts.join(' ')) && /Pittsburgh Regional Transit/.test(T.TOWN_BATCH3[5].cameras.hunts.join(' '))
  && /CHART/.test(T.TOWN_BATCH3[6].cameras.hunts.join(' ')) && T.TOWN_BATCH3[6].state==='Maryland'
  && /DDOT/.test(T.TOWN_BATCH3[7].cameras.hunts.join(' ')) && /WMATA/.test(T.TOWN_BATCH3[7].cameras.hunts.join(' ')) && /federal\/security/.test(T.TOWN_BATCH3[7].cameras.hunts.join(' '))
  && T.TOWN_BATCH3.slice(8,10).every((t) => /511 Virginia/.test(t.cameras.hunts.join(' ')) && t.state==='Virginia'));
check('platform town labels state-correct',
  T.TOWN_BATCH3.every((t) => t.platforms.every((p) => p.town === (t.stateCode === 'DC' ? 'Washington, DC' : `${t.town}, ${t.stateCode}`))));
check('fallback ends NO_DATA everywhere',
  T.TOWN_BATCH3.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townBatch3CanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch3-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch3-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
