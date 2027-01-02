import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('cycle8-gaps-20270102');
const m = await loadBundled('src/cycle8-gaps-20270102.ts', 'cycle8-gaps');
const c = m.cycle8Counts();
console.log(JSON.stringify(c));
check('validator clean', m.cycle8Problems().length === 0, m.cycle8Problems().join('; '));
check('camera 48 = catalog0 + gap48, faded5 inside gap, noFind6, hunted11, Mongolia/Qatar closed out',
  c.camera.gapBefore === 48 && c.camera.catalogNew === 0 && c.camera.gapAfter === 48
  && c.camera.fadedCandidates === 5 && c.camera.noFind === 6 && c.camera.hunted === 11
  && c.camera.trafficGapClosed === 0
  && !m.CAMERA_GAP48.includes('Mongolia') && !m.CAMERA_GAP48.includes('Qatar')
  && m.CAMERA_HUNT_CYCLE8.map((r) => r.country).join(',')
    === 'W. Sahara,North Korea,Syria,Turkmenistan,Gabon'
  && m.CAMERA_NO_FIND_CYCLE8.map((r) => r.country).join(',')
    === "Yemen,Burkina Faso,Mauritania,Côte d'Ivoire,Afghanistan,Sudan");
check('property 3 = faded1(Guinea-Bissau) + gap2(Kiribati,North Korea), catalog0',
  c.property.total === 3 && c.property.catalogNew === 0 && c.property.faded === 1
  && c.property.gap === 2
  && m.PROPERTY_GAP_STILL_CYCLE8.map((r) => r.country).join(',') === 'Kiribati,North Korea');
check('all hunt urls https, connected/live0 DISABLED',
  [...m.CAMERA_HUNT_CYCLE8, ...m.PROPERTY_HUNT_CYCLE8].every((r) => r.url.startsWith('https://'))
  && c.connected === 0 && c.live === 0 && c.execution === 'DISABLED');
finish(report());
