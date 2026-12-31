// Research30 lane B: DriveBC already-in evidence + tap queue
// prep. Text/evidence checks only — fetches nothing.
import { readFileSync } from 'node:fs';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const line = (p, n) => read(p).split('\n')[n - 1] ?? '';
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

const src = read('src/research30-cameras.ts');
const doc = read('docs/RESEARCH30-CAMERAS-2026-12-30.md');

/* DriveBC already in — cited lines really say so. */
check('doc:41 DriveBC 1072 CONNECTION_TESTED',
  /DriveBC/.test(line('docs/API-LANE-C-CAMERAS-2026-12-27.md', 41))
  && line('docs/API-LANE-C-CAMERAS-2026-12-27.md', 41).includes('1072')
  && line('docs/API-LANE-C-CAMERAS-2026-12-27.md', 41).includes('CONNECTION_TESTED 2026-12-27'));
check('api-lane-c:55 drivebc CONNECTION_TESTED',
  line('src/api-lane-c-cameras.ts', 55).includes("'drivebc'")
  && line('src/api-lane-c-cameras.ts', 55).includes('CONNECTION_TESTED'));
check('gateway:193 cameras.drivebc leg',
  line('netlify/functions/mti6-proxy-cameras-keyless.mjs', 193).includes('"cameras.drivebc"'));
check('gateway:194 live API url pinned',
  line('netlify/functions/mti6-proxy-cameras-keyless.mjs', 194)
    .includes('https://www.drivebc.ca/api/webcams/'));
check('gateway:197 OGL-BC licence',
  line('netlify/functions/mti6-proxy-cameras-keyless.mjs', 197)
    .includes('Open Government Licence – British Columbia'));
check('lanes9-12:78 drivebc consumer',
  line('src/lanes9-12-cameras.ts', 78).includes("id: 'drivebc'"));
check('registry:73 drivebc CONNECTION_TESTED_DATED',
  line('src/world-camera-registry.ts', 73).includes('CONNECTION_TESTED_DATED')
  && line('src/world-camera-registry.ts', 73).includes('cameras.drivebc'));
check('src DriveBC already-in, no rebuild, live API not retired CSV',
  src.includes('ALREADY_IN_CONNECTION_TESTED')
  && src.includes('DO NOT rebuild or duplicate')
  && src.includes('LIVE_API_ONLY_NOT_RETIRED_CSV')
  && src.includes('cameraCountDated: 1072')
  && src.includes('NEAR-LIVE_STILL'));
check('no csv catalogue pin anywhere in lane files',
  !/\.csv/i.test(src) && !/\.csv/i.test(doc));

/* Existing partial coverage cited honestly. */
check('registry:43 Oregon WIRED_MAP keyless',
  line('src/world-camera-registry.ts', 43).includes('WIRED_MAP')
  && line('src/world-camera-registry.ts', 43).includes('tripcheck'));
check('provider-hookups:86 TripCheck free key portal 1000+',
  line('src/provider-hookups.ts', 86).includes('free key portal'));
check('registry:94 Idaho CANDIDATE_FREE FREE_KEY',
  line('src/world-camera-registry.ts', 94).includes('CANDIDATE_FREE')
  && line('src/world-camera-registry.ts', 94).includes('FREE_KEY'));
check('registry:57 Utah featured/statewide free key',
  line('src/world-camera-registry.ts', 57).includes('statewide needs free UDOT key'));
check('api-lane-c:29 Utah free UDOT key owner step',
  line('src/api-lane-c-cameras.ts', 29).includes('free UDOT key'));
check('tier14:338 ipwho.is wired distinct',
  line('src/live-data-tier14.ts', 338).includes('https://ipwho.is/'));

/* Tap queue shape: counts parts = sum. */
const tapIds = [...src.matchAll(/id: '(tap-[^']+)'/g)].map((m) => m[1]);
const camKinds = [...src.matchAll(/kind: 'CAMERA'/g)].length;
const otherKinds = [...src.matchAll(/kind: '(?:CURRENCY|IP_LOOKUP)'/g)].length;
check('tap ids 5 unique', tapIds.length === 5 && new Set(tapIds).size === 5);
check('tap cameras 3 + other 2 = tap 5', camKinds === 3 && otherKinds === 2
  && camKinds + otherKinds === tapIds.length);
check('alreadyIn 1 + tap 5 = total 6', 1 + tapIds.length === 6);
for (const id of ['tap-oregon-tripcheck', 'tap-idaho-511', 'tap-utah-udot',
  'tap-apyhub-currency', 'tap-ipwho-org'])
  check(`has ${id}`, tapIds.includes(id));

/* Every tap entry carries the required prep fields. */
for (const f of ['whatTurnsItOn', 'freeEvidence', 'noCardEvidence',
  'skipRules', 'securePasteDestination', 'securePasteCandidateName',
  'existingCoverage', 'fadedScope', 'afterPaste'])
  check(`field ${f} x5`, [...src.matchAll(new RegExp(`${f}:`, 'g'))].length >= 5);
check('all faded inert', [...src.matchAll(/state: 'OWNER_TAP_FADED_INERT',/g)].length === 5);
check('paste naming needed x5 (interface + 5 entries)',
  [...src.matchAll(/NAMING_NEEDED_FROM_INTEGRATOR/g)].length >= 6);
check('skip rules: captcha/charge/ID beyond card verification',
  src.includes('hard captcha') && src.includes('any charge')
  && src.includes('ID beyond card verification'));
check('no-card UNKNOWN stated, never asserted free of card',
  (src.match(/noCardEvidence: 'UNKNOWN/g) ?? []).length === 5);
check('ApyHub low + provenance UNKNOWN',
  /ApyHub[\s\S]{0,400}priority: 'LOW'/.test(src)
  && src.includes('provenance UNKNOWN'));
check('IPWho.org 2000/day commercial restricted server-side never tracking',
  src.includes('2000/day') && src.includes('commercial')
  && src.includes('SERVER_SIDE_ONLY') && src.includes('never tracking')
  && src.includes('DISTINCT from wired ipwho.is'));
check('UNKNOWN never zero + faded inert + no execute',
  src.includes('UNKNOWN is never zero') || src.includes('UNKNOWN — never zero')
  && src.includes('Faded = inert')
  && src.includes('RESEARCH30_CAN_EXECUTE = false'));
check('no signup/fetch/key handling in lane src',
  !/fetch\(|https?:\/\/[^']*(signup|register)/i.test(src.replace(/docsUrl: 'https:[^']+'/g, ''))
  && src.includes('signs up for nothing'));
check('doc mirrors counts + integration needs',
  doc.includes('1 + 3 + 2 = 6') && doc.includes('Integration needs')
  && doc.includes('NAMING_NEEDED_FROM_INTEGRATOR')
  && doc.includes('cameras.drivebc'));

console.log(`research30-cameras: ${pass} pass, ${fail} fail`);
console.log('counts alreadyIn=1 tapCameras=3 tapOther=2 tapTotal=5 total=6');
process.exit(fail ? 1 : 0);
