// Camera gap hunts (Lane J 2026-12-30). Plain node, no install.
import { readFileSync } from 'node:fs';
import * as H from '../src/camera-gap-hunts.ts';
import { WORLD_CAM_ROWS } from '../src/research2928-worldcams.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', name); };

check('problems empty', H.cameraGapHuntsProblems().length === 0);
const counts = H.cameraGapHuntsCounts();
check('129 gap derived = recorded', counts.gapCountries === 129
  && WORLD_CAM_ROWS.filter((r) => r.cls === 'NO_DATA_GAP').length === 129);
check('179 sums, not done', 12 + 28 + 10 + 129 === counts.coverage179.total
  && counts.coverage179.wholeWorldDone === false);
check('region gaps AF49 AS37 NA15 EU12 SA9 OC5 AN2',
  JSON.stringify(counts.gapByRegion) === JSON.stringify(
    { NA: 15, SA: 9, EU: 12, AF: 49, AS: 37, OC: 5, AN: 2 }));
check('region sum 129', Object.values(counts.gapByRegion).reduce((a, b) => a + b, 0) === 129);
check('7 region + 10 subject + 4 picker hunts',
  counts.regionHunts === 7 && counts.subjectHunts === 10 && counts.pickerHunts === 4
  && counts.hunts === 21);
check('UNKNOWN_GAP subjects hunted', ['transit', 'airport', 'construction']
  .every((id) => H.CAMERA_GAP_HUNTS.some((h) => h.id === `gap-subject-${id}`)));
check('all state GAP, canExecute false, fallback ends NO_DATA',
  H.CAMERA_GAP_HUNTS.every((h) => h.state === 'GAP' && h.canExecute === false
    && h.fallback[h.fallback.length - 1] === 'NO_DATA'));
check('every hunt provider/hookup/lawful hunt present',
  H.CAMERA_GAP_HUNTS.every((h) => h.provider && h.hookups.length && h.lawfulHunt.length));
check('hookups only HLS/RTSP/WMS/HTTPS/LINK_OUT',
  H.CAMERA_GAP_HUNTS.every((h) => h.hookups.every((x) =>
    ['HLS', 'RTSP', 'WMS_WMTS', 'HTTPS_STILLS', 'LINK_OUT'].includes(x))));
check('DOT/transit/port/airport/weather hunts named',
  /DOT\/511/.test(JSON.stringify(H.CAMERA_GAP_HUNTS))
  && /transit agency/.test(JSON.stringify(H.CAMERA_GAP_HUNTS))
  && /port\/harbor/.test(JSON.stringify(H.CAMERA_GAP_HUNTS))
  && /airport authority/.test(JSON.stringify(H.CAMERA_GAP_HUNTS))
  && /weather service/.test(JSON.stringify(H.CAMERA_GAP_HUNTS)));
check('exclusions refuse private/enforcement/credential',
  H.CAMERA_GAP_HUNTS.every((h) => /private CCTV/.test(h.exclusions)
    && /enforcement/.test(h.exclusions) && /credential/.test(h.exclusions)));
check('unknown totals null never zero',
  H.CAMERA_GAP_HUNTS.filter((h) => h.gapCount === null).length === counts.unknownCountHunts
  && counts.unknownCountHunts === 12);
check('landmark 6 + named feeds 7 from repo',
  H.CAMERA_GAP_HUNTS.find((h) => h.id === 'gap-landmark-photos').gapCount === 6
  && H.CAMERA_GAP_HUNTS.find((h) => h.id === 'gap-named-feeds').gapCount === 7
  && read('src/world-landmarks-feeds.ts').includes('WORLD_LANDMARK_GAPS'));
check('zero new feeds catalogued', counts.newFeedsCatalogued === 0);
check('no network/secrets in module',
  !/fetch\(|https?:\/\/[^ ]*(key|token)=/i.test(read('src/camera-gap-hunts.ts')));
check('rules name 129 + NO_DATA + NEAR-LIVE',
  /129/.test(H.CAMERA_GAP_HUNTS_RULES.join(' '))
  && /NO_DATA/.test(H.CAMERA_GAP_HUNTS_RULES.join(' '))
  && /NEAR-LIVE/.test(H.CAMERA_GAP_HUNTS_RULES.join(' ')));

console.log(`camera-gap-hunts: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
