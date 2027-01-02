import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('cycle4-gaps-probes-20270102');
const m = await loadBundled('src/cycle4-gaps-probes-20270102.ts', 'cycle4-gaps-probes');
const c = m.cycle4Counts();
console.log(JSON.stringify(c));
check('validator clean', m.cycle4Problems().length === 0, m.cycle4Problems().join('; '));
check('camera 50 = catalog1(Qatar) + gap49, faded4 inside gap, noFind3, traffic0',
  c.camera.gapBefore === 50 && c.camera.catalogNew === 1 && c.camera.gapAfter === 49
  && c.camera.fadedCandidates === 4 && c.camera.noFind === 3 && c.camera.trafficGapClosed === 0
  && m.CAMERA_HUNT_CYCLE4[0].country === 'Qatar');
check('property 3 = faded1(Guinea-Bissau) + gap2(Kiribati,North Korea)',
  c.property.gapBefore === 3 && c.property.catalogNew === 0 && c.property.fadedNew === 1
  && c.property.gapAfter === 2
  && m.PROPERTY_GAP_STILL_CYCLE4.map((r) => r.country).join(',') === 'Kiribati,North Korea');
check('probes 6 = tested4 + fail1(gdelt) + carried429-1(cmc 0 calls), calls5',
  c.probes.total === 6 && c.probes.connectionTestedDirect === 4 && c.probes.fail === 1
  && c.probes.failCarried429 === 1 && c.probes.upstreamCalls === 5
  && m.PROBE_RECHECKS_20270102.find((e) => e.action === 'gdelt.articles').handlerStatus === 502);
check('all hunt urls https, connected/live0 DISABLED',
  [...m.CAMERA_HUNT_CYCLE4, ...m.PROPERTY_HUNT_CYCLE4].every((r) => r.url.startsWith('https://'))
  && c.connected === 0 && c.live === 0 && c.execution === 'DISABLED');
finish(report());
