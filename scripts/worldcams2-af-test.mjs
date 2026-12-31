// Lane B Africa gap cameras: 50 hunted rows == AF spine minus
// South Africa, class parts sum, catalog https, no gateway leg.
import { readFileSync } from 'node:fs';
import {
  handleWorldcams2AfLeg, WORLDCAMS2_AF_ACTIONS, worldcams2AfCanExecute,
} from '../netlify/functions/mti6-proxy-worldcams2-af.mjs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const src = read('src/worldcams2-af.ts');
const rows = [...src.matchAll(/\['([^']+)', '([CG])',/g)]
  .map((m) => [m[1], m[2]]);
const cote = src.match(/\["Côte d'Ivoire", '([CG])',/);
if (cote) rows.push(["Côte d'Ivoire", cote[1]]);
check('50 hunted rows', rows.length === 50);
check('unique countries', new Set(rows.map(([c]) => c)).size === 50);
const byClass = {};
for (const [, c] of rows) byClass[c] = (byClass[c] ?? 0) + 1;
console.log('AF gap hunt classes catalog/gap', byClass.C ?? 0, byClass.G ?? 0,
  'wired 0 faded 0 total', rows.length);
check('catalog 1 (Morocco)', byClass.C === 1
  && rows.some(([c, k]) => c === 'Morocco' && k === 'C'));
check('gap 49', byClass.G === 49);
check('parts sum 50', (byClass.C ?? 0) + (byClass.G ?? 0) === 50);

/* Rows must equal AF spine countries minus South Africa. */
const reg = read('src/research2928-worldcams.ts');
const spineEnc = [...reg.matchAll(/'((?:[A-Za-zÀ-ÿ.'|; -]|\\')+)' \+/g)]
  .map((m) => m[1]).join('').replace(/\\'/g, "'")
  + (reg.match(/'([A-Za-zÀ-ÿ.'|; -]+)';\n\/\* Overrides/)?.[1] ?? '');
const af = spineEnc.split(';').filter(Boolean)
  .map((e) => e.split('|')).filter(([, r]) => r === 'AF')
  .map(([c]) => c);
check('AF spine 51', af.length === 51);
check('rows == AF spine minus South Africa',
  JSON.stringify(rows.map(([c]) => c).sort())
    === JSON.stringify(af.filter((c) => c !== 'South Africa').sort()));
check('South Africa SANRAL recheck noted',
  src.includes('SANRAL i-TRAFFIC') && src.includes('POPIA'));
for (const s of ['afCamCounts', 'afCamProblems', 'AF_CAM_OVERRIDES',
  'reachable is not licensed', 'NEAR-LIVE_STILL',
  'WORLDCAMS2_AF_CAN_EXECUTE = false'])
  check(`src has ${s}`, src.includes(s));
check('Morocco official url', src.includes('https://admtrafic.ma')
  && src.includes('adm.co.ma links admtrafic.ma'));
check('Nigeria unverified domain not catalogued',
  src.includes('domain ownership UNVERIFIED'));
check('Lesotho private lead not catalogued',
  src.includes('PRIVATE telecom'));

/* Gateway: honestly empty, handler null, no execution. */
check('gateway actions empty', WORLDCAMS2_AF_ACTIONS.length === 0);
check('gateway handler null',
  (await handleWorldcams2AfLeg('cameras.morocco', {})) === null);
check('no execute', worldcams2AfCanExecute() === false);

const doc = read('docs/WORLDCAMS2-AF-2026-12-29.md');
check('doc counts', doc.includes('49') && doc.includes('Morocco')
  && doc.includes('parts sum') || doc.includes('parts-sum'));
console.log(`worldcams2-af: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
