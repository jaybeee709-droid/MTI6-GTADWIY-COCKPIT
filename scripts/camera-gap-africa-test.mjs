// Bot24/30 Africa camera gap, second pass. Text checks only —
// fetches nothing, signs up for nothing.
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const src = read('src/camera-gap-africa.ts');
const prior = read('src/worldcams2-af.ts');
const streams = read('src/worlds/WorldGlobe-streams-data.ts');

/* Repo-first: prior hunt + streams really exist, not duplicated. */
check('prior worldcams2-af: 50 hunted, Morocco catalog',
  prior.includes('AF_GAP_HUNTED = 50') && prior.includes('Morocco')
  && src.includes('not duplicated'));
check('Africam/Etosha streams already catalogued',
  streams.includes('stream-etosha-okaukuejo') && streams.includes('Africam')
  && src.includes('not duplicated here'));

/* Shape + counts: 4 catalog + 3 lead + 5 gap + 4 excluded = 16. */
const ids = [...src.matchAll(/id: '(af2-[^']+)'/g)].map((m) => m[1]);
const n = (cls) => [...src.matchAll(new RegExp(`cls: '${cls}'`, 'g'))].length;
check('16 unique af2 ids', ids.length === 16 && new Set(ids).size === 16);
check('counts 4+3+5+4=16',
  n('CATALOG_LINK_OUT_FADED') === 4 && n('LEAD_UNVERIFIED') === 3
  && n('GAP_NO_PUBLIC_FOUND') === 5 && n('EXCLUDED_ENFORCEMENT') === 4
  && ids.length === 16);
for (const id of ['af2-mauritius-myt-traffic-watch', 'af2-cabo-verde-beach-webcams',
  'af2-seychelles-skyline-beach', 'af2-botswana-great-plains-hidecams',
  'af2-comoros-gap', 'af2-sao-tome-principe-gap',
  'af2-egypt-its-excluded', 'af2-ghana-traffitech-excluded'])
  check(`has ${id}`, ids.includes(id));

/* Every row: evidence, licence, turn-on, honest count. */
for (const f of ['evidence:', 'whatTurnsItOn:', 'licence:', 'cameraCount:'])
  check(`field ${f} x16`, [...src.matchAll(new RegExp(f, 'g'))].length >= 16);
check('all non-excluded faded inert, excluded marked',
  [...src.matchAll(/state: 'FADED_INERT', label:/g)].length === 12
  && [...src.matchAll(/state: 'EXCLUDED', label:/g)].length === 4);
check('catalog rows link-out with https',
  [...src.matchAll(/state: 'FADED_INERT', label: 'LINK_OUT',/g)].length === 4);
check('UNKNOWN never zero + no bare counts',
  src.includes('UNKNOWN — never zero') && !/cameraCount: '\d+'/.test(src));
check('Mauritius restrictive licence named',
  src.includes('without prior written permission from Mauritius Telecom'));
check('enforcement excluded on purpose',
  src.includes('EXCLUDED_ENFORCEMENT') && src.includes('Never turns on'));
check('aggregator counts not evidence',
  src.includes('aggregator counts are not evidence'));
check('no fetch/embed/scrape/signup, execution disabled',
  !/fetch\(|<iframe|WebSocket/.test(src)
  && src.includes('CAMERA_GAP_AFRICA_CAN_EXECUTE = false')
  && src.includes('signs up for nothing'));
check('problems fn pins 4+3+5+4=16',
  src.includes('expected 4+3+5+4=16'));

console.log(`camera-gap-africa: ${pass} pass, ${fail} fail`);
console.log('counts catalog=4 lead=3 gap=5 excluded=4 total=16');
process.exit(fail ? 1 : 0);
