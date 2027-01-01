// Bot23/30 South America camera gap, second pass. Text checks
// only — fetches nothing, signs up for nothing.
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const src = read('src/camera-gap-sa.ts');
const prior = read('src/worldcams2-sa-na.ts');
const registry = read('src/world-camera-registry.ts');

/* Repo-first: prior hunt + DNIT block really exist, not duplicated. */
check('prior worldcams2-sa-na: SA 13 spine, Brazil/Chile/Uruguay catalog, Colombia wired',
  prior.includes('SA 13') && prior.includes("'Brazil', 'SA', 'CATALOG_OFFICIAL_LINK'")
  && prior.includes("'Colombia', 'SA', 'WIRED_KEYLESS'")
  && src.includes('not duplicated'));
check('French Guiana absent from prior SA spine',
  !prior.includes('French Guiana') && src.includes('absent from the 13-row SA spine'));
check('Brazil DNIT blocked in registry, not re-hunted',
  registry.includes('brazil-dnit') && src.includes('Brazil DNIT is BLOCKED'));

/* Shape + counts: 6 catalog + 3 lead + 5 gap + 1 excluded = 15. */
const ids = [...src.matchAll(/id: '(sa2-[^']+)'/g)].map((m) => m[1]);
const n = (cls) => [...src.matchAll(new RegExp(`cls: '${cls}'`, 'g'))].length;
check('15 unique sa2 ids', ids.length === 15 && new Set(ids).size === 15);
check('counts 6+3+5+1=15',
  n('CATALOG_LINK_OUT_FADED') === 6 && n('LEAD_UNVERIFIED') === 3
  && n('GAP_NO_PUBLIC_FOUND') === 5 && n('EXCLUDED_ENFORCEMENT') === 1
  && ids.length === 15);
for (const id of ['sa2-ecuador-igepn-volcano-webcams', 'sa2-colombia-sgc-volcano-cameras',
  'sa2-chile-eso-observatory-webcams', 'sa2-argentina-iguazu-park-stream',
  'sa2-falkland-stanley-visitor-webcam', 'sa2-guyana-kaieteur-live',
  'sa2-french-guiana-gap', 'sa2-uruguay-canelones-beach-excluded'])
  check(`has ${id}`, ids.includes(id));

/* Every row: evidence, licence, turn-on, honest count. */
for (const f of ['evidence:', 'whatTurnsItOn:', 'licence:', 'cameraCount:'])
  check(`field ${f} x15`, [...src.matchAll(new RegExp(f, 'g'))].length >= 15);
check('all non-excluded faded inert, excluded marked',
  [...src.matchAll(/state: 'FADED_INERT', label:/g)].length === 14
  && [...src.matchAll(/state: 'EXCLUDED', label:/g)].length === 1);
check('catalog rows link-out with https',
  [...src.matchAll(/state: 'FADED_INERT', label: 'LINK_OUT',/g)].length === 6
  && [...src.matchAll(/url: 'https:\/\//g)].length >= 6);
check('UNKNOWN never zero + no bare counts',
  src.includes('UNKNOWN — never zero') && !/cameraCount: '\d+'/.test(src));
check('volcano frame sequences are stills, never live video',
  src.includes('20-frame sequences (NEAR-LIVE_STILL at best, never live video)'));
check('Iguazu replay dated, never presented as live',
  src.includes('never presented as live'));
check('launch webcast is not a standing camera',
  src.includes('never catalogued as a standing camera'));
check('enforcement excluded on purpose',
  src.includes('EXCLUDED_ENFORCEMENT') && src.includes('Never turns on'));
check('aggregator counts not evidence',
  src.includes('aggregator counts are not evidence'));
check('no fetch/embed/scrape/signup, execution disabled',
  !/fetch\(|<iframe|WebSocket/.test(src)
  && src.includes('CAMERA_GAP_SA_CAN_EXECUTE = false')
  && src.includes('signs up for nothing'));
check('problems fn pins 6+3+5+1=15',
  src.includes('expected 6+3+5+1=15'));

console.log(`camera-gap-sa: ${pass} pass, ${fail} fail`);
console.log('counts catalog=6 lead=3 gap=5 excluded=1 total=15');
process.exit(fail ? 1 : 0);
