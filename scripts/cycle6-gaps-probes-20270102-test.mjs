import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('cycle6-gaps-probes-20270102');
const m = await loadBundled('src/cycle6-gaps-probes-20270102.ts', 'cycle6-gaps-probes');
const c = m.cycle6Counts();
console.log(JSON.stringify(c));
check('validator clean', m.cycle6Problems().length === 0, m.cycle6Problems().join('; '));
check('camera 48 = catalog0 + gap48, faded4 inside gap, noFind3, Mongolia/Qatar closed out',
  c.camera.gapBefore === 48 && c.camera.catalogNew === 0 && c.camera.gapAfter === 48
  && c.camera.fadedCandidates === 4 && c.camera.noFind === 3 && c.camera.trafficGapClosed === 0
  && !m.CAMERA_GAP48.includes('Mongolia') && !m.CAMERA_GAP48.includes('Qatar')
  && m.CAMERA_HUNT_CYCLE6.map((r) => r.country).join(',') === 'Mozambique,Cuba,Gambia,Haiti');
check('property 3 = faded1(Guinea-Bissau) + gap2(Kiribati,North Korea), catalog0',
  c.property.total === 3 && c.property.catalogNew === 0 && c.property.faded === 1
  && c.property.gap === 2
  && m.PROPERTY_GAP_STILL_CYCLE6.map((r) => r.country).join(',') === 'Kiribati,North Korea');
check('probes 2 = gdelt 3rd-dated FAIL carried + cmc 429 carried, 0 calls both',
  c.probes.total === 2 && c.probes.failCarried3rdDated === 1 && c.probes.failCarried429 === 1
  && c.probes.upstreamCalls === 0
  && m.PROBE_STATUS_CYCLE6_20270102.find((e) => e.action === 'gdelt.articles').handlerStatus === 502
  && m.PROBE_STATUS_CYCLE6_20270102.every((e) => e.upstreamCalls === 0));
check('all hunt urls https, connected/live0 DISABLED',
  [...m.CAMERA_HUNT_CYCLE6, ...m.PROPERTY_HUNT_CYCLE6].every((r) => r.url.startsWith('https://'))
  && c.connected === 0 && c.live === 0 && c.execution === 'DISABLED');
finish(report());
