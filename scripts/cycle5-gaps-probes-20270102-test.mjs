import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('cycle5-gaps-probes-20270102');
const m = await loadBundled('src/cycle5-gaps-probes-20270102.ts', 'cycle5-gaps-probes');
const c = m.cycle5Counts();
console.log(JSON.stringify(c));
check('validator clean', m.cycle5Problems().length === 0, m.cycle5Problems().join('; '));
check('camera 49 = catalog1(Mongolia traffic) + gap48, faded3 inside gap, noFind2',
  c.camera.gapBefore === 49 && c.camera.catalogNew === 1 && c.camera.gapAfter === 48
  && c.camera.fadedCandidates === 3 && c.camera.noFind === 2 && c.camera.trafficGapClosed === 1
  && m.CAMERA_HUNT_CYCLE5[0].country === 'Mongolia' && !m.CAMERA_GAP49.includes('Qatar'));
check('property 3 = faded1(Guinea-Bissau) + gap2(Kiribati,North Korea), catalog0',
  c.property.total === 3 && c.property.catalogNew === 0 && c.property.faded === 1
  && c.property.gap === 2
  && m.PROPERTY_GAP_STILL_CYCLE5.map((r) => r.country).join(',') === 'Kiribati,North Korea');
check('probes 2 = fail1(gdelt 502) + carried429-1(cmc 0 calls), calls1',
  c.probes.total === 2 && c.probes.fail === 1 && c.probes.failCarried429 === 1
  && c.probes.upstreamCalls === 1
  && m.PROBE_RECHECKS_CYCLE5_20270102.find((e) => e.action === 'gdelt.articles').handlerStatus === 502
  && m.PROBE_RECHECKS_CYCLE5_20270102.find((e) => e.action === 'coinmarketcap.keyless').upstreamCalls === 0);
check('all hunt urls https, connected/live0 DISABLED',
  [...m.CAMERA_HUNT_CYCLE5, ...m.PROPERTY_HUNT_CYCLE5].every((r) => r.url.startsWith('https://'))
  && c.connected === 0 && c.live === 0 && c.execution === 'DISABLED');
finish(report());
