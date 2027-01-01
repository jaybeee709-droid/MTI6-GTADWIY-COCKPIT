// Bot25/30 Asia camera gap, second pass. Text checks only —
// fetches nothing, signs up for nothing.
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const src = read('src/camera-gap-asia.ts');
const prior = read('src/worldcams2-as-oc.ts');
const streams = read('src/worlds/WorldGlobe-streams-data.ts');

/* Repo-first: prior hunt + streams really exist, not duplicated. */
check('prior worldcams2-as-oc: AS 47, Macau/Maldives/Bahrain absent',
  prior.includes("c.byRegion.AS?.total !== 47")
  && !prior.includes("'Macau'") && !prior.includes("'Maldives'")
  && !prior.includes("'Bahrain'") && src.includes('not duplicated'));
check('Fuji stream already catalogued',
  streams.includes('stream-fuji') && src.includes('not duplicated'));

/* Shape + counts: 4 catalog + 3 lead + 5 gap + 4 excluded = 16. */
const ids = [...src.matchAll(/id: '(as2-[^']+)'/g)].map((m) => m[1]);
const n = (cls) => [...src.matchAll(new RegExp(`cls: '${cls}'`, 'g'))].length;
check('16 unique as2 ids', ids.length === 16 && new Set(ids).size === 16);
check('counts 4+3+5+4=16',
  n('CATALOG_LINK_OUT_FADED') === 4 && n('LEAD_UNVERIFIED') === 3
  && n('GAP_NO_PUBLIC_FOUND') === 5 && n('EXCLUDED_ENFORCEMENT') === 4
  && ids.length === 16);
for (const id of ['as2-macau-dsat-traffic', 'as2-maldives-skyline-beach',
  'as2-philippines-phivolcs-volcan', 'as2-sri-lanka-weligama-beach',
  'as2-nepal-evk2-pyramid-lead', 'as2-brunei-gap', 'as2-turkmenistan-gap',
  'as2-bahrain-smart-cameras-excluded', 'as2-uzbekistan-plate-excluded'])
  check(`has ${id}`, ids.includes(id));

/* Every row: evidence, licence, turn-on, honest count. */
for (const f of ['evidence:', 'whatTurnsItOn:', 'licence:', 'cameraCount:'])
  check(`field ${f} x16`, [...src.matchAll(new RegExp(f, 'g'))].length >= 16);
check('all non-excluded faded inert, excluded marked',
  [...src.matchAll(/state: 'FADED_INERT', label:/g)].length === 12
  && [...src.matchAll(/state: 'EXCLUDED', label:/g)].length === 4);
check('catalog rows link-out with https',
  [...src.matchAll(/state: 'FADED_INERT', label: 'LINK_OUT',/g)].length === 4
  && [...src.matchAll(/url: 'https:\/\//g)].length >= 4);
check('UNKNOWN never zero + no bare counts',
  src.includes('UNKNOWN — never zero') && !/cameraCount: '\d+'/.test(src));
check('PHIVOLCS stills + not a safety source',
  src.includes('sampled every minute') && src.includes('not a safety source'));
check('enforcement excluded, exposed system never touched',
  src.includes('EXCLUDED_ENFORCEMENT') && src.includes('Never turns on')
  && src.includes('never touch'));
check('aggregator counts not evidence',
  src.includes('aggregator counts are not evidence'));
check('no fetch/embed/scrape/signup, execution disabled',
  !/fetch\(|<iframe|WebSocket/.test(src)
  && src.includes('CAMERA_GAP_ASIA_CAN_EXECUTE = false')
  && src.includes('signs up for nothing'));
check('problems fn pins 4+3+5+4=16',
  src.includes('expected 4+3+5+4=16'));

console.log(`camera-gap-asia: ${pass} pass, ${fail} fail`);
console.log('counts catalog=4 lead=3 gap=5 excluded=4 total=16');
process.exit(fail ? 1 : 0);
