// Bot26/30 Europe/NA/Oceania camera gap, second pass.
// Text checks only — fetches nothing, signs up for nothing.
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const src = read('src/camera-gap-eunaoc.ts');
const eu = read('src/worldcams2-eu.ts');
const sana = read('src/worldcams2-sa-na.ts');
const asoc = read('src/worldcams2-as-oc.ts');
const spine = read('src/research2928-worldcams.ts');
const streams = read('src/worlds/WorldGlobe-streams-data.ts');

/* Repo-first: prior hunts + streams really exist, not duplicated,
 * and the new places really are absent from the 177 spine. */
check('prior EU/NA/OC hunts exist, not duplicated',
  eu.includes('Europe +') && sana.includes('NA 18')
  && asoc.includes('OC (7)') && src.includes('not duplicated'));
check('Abbey Road/Vatican/Klein Curacao streams already catalogued',
  streams.includes('stream-abbey-road') && streams.includes('stream-vatican')
  && streams.includes('stream-klein-curacao'));
for (const place of ['Malta', 'Andorra', 'Barbados', 'Bermuda', 'Grenada',
  'Liechtenstein', 'Tuvalu', 'Kiribati', 'Palau'])
  check(`${place} absent from spine`, !spine.includes(place));

/* Shape + counts: 8 catalog + 5 lead + 4 gap + 1 excluded = 18,
 * split EU/NA/OC 6/6/6. */
const ids = [...src.matchAll(/id: '((?:eu2|na2|oc2)-[^']+)'/g)].map((m) => m[1]);
const n = (cls) => [...src.matchAll(new RegExp(`cls: '${cls}'`, 'g'))].length;
const region = (g) => [...src.matchAll(new RegExp(`region: '${g}', country:`, 'g'))].length;
check('18 unique eu2/na2/oc2 ids', ids.length === 18 && new Set(ids).size === 18);
check('counts 8+5+4+1=18',
  n('CATALOG_LINK_OUT_FADED') === 8 && n('LEAD_UNVERIFIED') === 5
  && n('GAP_NO_PUBLIC_FOUND') === 4 && n('EXCLUDED_ENFORCEMENT') === 1
  && ids.length === 18);
check('regions EU/NA/OC = 6/6/6',
  region('EU') === 6 && region('NA') === 6 && region('OC') === 6);
for (const id of ['eu2-andorra-mobilitat-webcams', 'eu2-malta-transport-cctv-excluded',
  'eu2-monaco-infotrafic-gap', 'na2-barbados-iwcp-network',
  'na2-aruba-tourism-live-webcams', 'na2-cayman-seven-mile-beach',
  'oc2-french-polynesia-tahiti-ahonu', 'oc2-tuvalu-gap',
  'oc2-palau-marshall-micronesia-gap'])
  check(`has ${id}`, ids.includes(id));

/* Every row: evidence, licence, turn-on, honest count. */
for (const f of ['evidence:', 'whatTurnsItOn:', 'licence:', 'cameraCount:'])
  check(`field ${f} x18`, [...src.matchAll(new RegExp(f, 'g'))].length >= 18);
check('all non-excluded faded inert, excluded marked',
  [...src.matchAll(/state: 'FADED_INERT', label:/g)].length === 17
  && [...src.matchAll(/state: 'EXCLUDED', label:/g)].length === 1);
check('catalog rows link-out with https',
  [...src.matchAll(/state: 'FADED_INERT', label: 'LINK_OUT',/g)].length === 8
  && [...src.matchAll(/url: 'https:\/\//g)].length >= 8);
check('UNKNOWN never zero + no bare counts',
  src.includes('UNKNOWN — never zero') && !/cameraCount: '\d+'/.test(src));
check('Malta civil-enforcement exclusion named',
  src.includes('civil enforcement') && src.includes('EXCLUDED_ENFORCEMENT')
  && src.includes('Never turns on'));
check('Barbados conflicting operator counts not pinned',
  src.includes('conflicting operator claims are not a pinned count'));
check('aggregator counts not evidence',
  src.includes('aggregator counts are not evidence'));
check('no fetch/embed/scrape/signup, execution disabled',
  !/fetch\(|<iframe|WebSocket/.test(src)
  && src.includes('CAMERA_GAP_EUNAOC_CAN_EXECUTE = false')
  && src.includes('signs up for nothing'));
check('problems fn pins 8+5+4+1=18 and 6/6/6',
  src.includes('expected 8+5+4+1=18') && src.includes('expected EU/NA/OC 6/6/6'));

console.log(`camera-gap-eunaoc: ${pass} pass, ${fail} fail`);
console.log('counts catalog=8 lead=5 gap=4 excluded=1 total=18 (EU=6 NA=6 OC=6)');
process.exit(fail ? 1 : 0);
