// Town batch WORLD (Dec 31, 2026). Plain node.
import { readFileSync } from 'node:fs';
import * as T from '../src/town-batch-asia-20261231.ts';
import { ENTERABLE_PLACE_CATEGORIES } from '../src/enterable-places.ts';
import { EXTERIOR_HUNT_CATEGORIES } from '../src/exterior-town-fill.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', T.townAsiaProblems().length === 0);
const counts = T.townAsiaCounts();
check('10 asia towns Mumbai..HCMC',
  counts.towns === 10
  && JSON.stringify(counts.townNames) === JSON.stringify(
    ['Mumbai','Delhi','Bangkok','Hong Kong','Shanghai','Beijing','Jakarta','Manila','Kuala Lumpur','Ho Chi Minh City']));
check('21 enterable + 12 exterior per town, exactly once',
  counts.enterableRows === 210 && counts.exteriorRows === 120
  && T.TOWN_ASIA.every((t) =>
    t.enterable.length === 21 && t.exterior.length === 12
    && ENTERABLE_PLACE_CATEGORIES.every((c) => t.enterable.some((r) => r.categoryId === c.id))
    && EXTERIOR_HUNT_CATEGORIES.every((c) => t.exterior.some((r) => r.categoryId === c.id))));
check('labels RECONSTRUCTION 210, VERIFIED 0, private refused 210',
  counts.labelSplit.RECONSTRUCTION === 210 && counts.labelSplit.VERIFIED === 0
  && counts.verifiedToday === 0 && counts.privateRefused === 210);
check('all town counts UNKNOWN (330), never zero-for-absence',
  counts.townCountsUnknown === 330
  && T.TOWN_ASIA.every((t) =>
    t.enterable.every((r) => r.townCount === 'UNKNOWN')
    && t.exterior.every((r) => r.townCount === 'UNKNOWN' && r.buildingCount === 'UNKNOWN')));
check('3 country platforms official-link limits UNKNOWN (30 rows)',
  counts.platformRows === 30
  && T.TOWN_ASIA.every((t) => t.platforms.length === 3
    && t.platforms.every((p) => p.use === 'OFFICIAL_LINK_ONLY'
      && p.url.startsWith('https://') && p.rateLimit === 'UNKNOWN' && p.limitLeft === 'UNKNOWN')));
check('country platforms IN magicbricks TH ddproperty HK 28hse CN lianjia ID rumah123 PH lamudi MY propertyguru VN batdongsan',
  T.TOWN_ASIA[0].platforms.some((p) => p.id === 'magicbricks-in')
  && T.TOWN_ASIA[2].platforms.some((p) => p.id === 'ddproperty-th')
  && T.TOWN_ASIA[3].platforms.some((p) => p.id === '28hse-hk')
  && T.TOWN_ASIA[4].platforms.map((p) => p.id).join() === 'lianjia-cn,anjuke-cn,fang-cn'
  && T.TOWN_ASIA[6].platforms.some((p) => p.id === 'rumah123-id')
  && T.TOWN_ASIA[7].platforms.some((p) => p.id === 'lamudi-ph')
  && T.TOWN_ASIA[8].platforms.some((p) => p.id === 'propertyguru-my')
  && T.TOWN_ASIA[9].platforms.some((p) => p.id === 'batdongsan-vn'));
check('camera path country -> region -> town each town',
  T.TOWN_ASIA.every((t) =>
    JSON.stringify(t.cameras.path) === JSON.stringify([t.country, t.region, t.town])));
check('camera counts UNKNOWN without picker, exclusions named',
  T.TOWN_ASIA.every((t) => {
    const c = T.townAsiaCameraCounts(t.id, null);
    return c.wired === 'UNKNOWN' && c.gap === 'UNKNOWN'
      && /private CCTV/.test(t.cameras.exclusions)
      && /enforcement/.test(t.cameras.exclusions);
  }));
check('hunts MMRDA DMRC BMA TransportDept Shanghai Beijing Dishub MMDA DBKL HCMC',
  /MMRDA/.test(T.TOWN_ASIA[0].cameras.hunts.join(' '))
  && /DMRC/.test(T.TOWN_ASIA[1].cameras.hunts.join(' '))
  && /BMA/.test(T.TOWN_ASIA[2].cameras.hunts.join(' '))
  && /Transport Department/.test(T.TOWN_ASIA[3].cameras.hunts.join(' '))
  && /Shanghai official/.test(T.TOWN_ASIA[4].cameras.hunts.join(' '))
  && /Beijing official/.test(T.TOWN_ASIA[5].cameras.hunts.join(' '))
  && /Dishub/.test(T.TOWN_ASIA[6].cameras.hunts.join(' '))
  && /MMDA/.test(T.TOWN_ASIA[7].cameras.hunts.join(' '))
  && /DBKL/.test(T.TOWN_ASIA[8].cameras.hunts.join(' '))
  && /HCMC official/.test(T.TOWN_ASIA[9].cameras.hunts.join(' ')));
check('fallback ends NO_DATA everywhere',
  T.TOWN_ASIA.every((t) =>
    [...t.enterable, ...t.exterior].every((r) => r.fallback[r.fallback.length - 1] === 'NO_DATA')
    && t.cameras.fallback[t.cameras.fallback.length - 1] === 'NO_DATA'));
check('canExecute false, execution DISABLED, connected/live 0',
  T.townAsiaCanExecute() === false && counts.execution === 'DISABLED'
  && counts.connected === 0 && counts.live === 0);
const src = read('src/town-batch-asia-20261231.ts');
check('no price/photo/listing fields, no network/secrets',
  !/\b(price|photoUrl|listingId|rent|beds|baths)\s*:/.test(src)
  && !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src));
check('imports existing registries, no duplicate engine',
  src.includes("from './enterable-places.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './camera-gap-hunts.ts'")
  && src.includes("from './cameras-place-picker'"));

console.log(`\ntown-batch-asia-20261231: ${pass} pass, ${fail} fail ${JSON.stringify(counts)}`);
process.exit(fail ? 1 : 0);
