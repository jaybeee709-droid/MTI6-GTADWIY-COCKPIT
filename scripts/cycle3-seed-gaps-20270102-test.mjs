import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('cycle3-seed-gaps-20270102');
const m = await loadBundled('src/cycle3-seed-gaps-20270102.ts', 'cycle3-seed-gaps');
const c = m.cycle3Counts();
console.log(JSON.stringify(c));
check('validator clean', m.cycle3Problems().length === 0, m.cycle3Problems().join('; '));
check('seed parts 89+791+131+1084+5=2100, after discovered1084 gap0 sum2100',
  c.seed.partsBeforeSum === 2100 && c.seed.partsAfterSum === 2100
  && m.SEED_MERGE_AUDIT.partsBefore.wired === 89
  && m.SEED_MERGE_AUDIT.partsAfterFill.discovered === 1084
  && m.SEED_MERGE_AUDIT.partsAfterFill.gap === 0);
check('fold DONE cycle8: base1016 + filled1084 = seed2100, merged1084, remains0, consumers2',
  c.seed.baseSeedUnique === 1016 && c.seed.seedUnique === 2100
  && c.seed.filledDiscovered === 1084
  && c.seed.mergedIntoSeed === 1084 && c.seed.mergeRemainsRows === 0
  && m.SEED_MERGE_AUDIT.consumerImports === 2
  && m.SEED_MERGE_AUDIT.mergeStepsOwed.length === 5);
check('surplus 382 = B237+C145 owner-tap only, beyond target',
  c.seed.surplus === 382 && c.seed.surplusParts.B === 237
  && c.seed.surplusParts.C === 145 && m.SURPLUS_TAP_QUEUE.surplusInTarget === 0);
check('tap queue 316+237+145=698 ranked filled-B, surplus-B, surplus-C',
  c.seed.ownerTapOwedTotal === 698
  && m.SURPLUS_TAP_QUEUE.queueOrder.map((q) => q.rows).join(',') === '316,237,145');
check('camera 52 = catalog2 + gap50, faded2 not closing, traffic0',
  c.camera.gapBefore === 52 && c.camera.catalogNew === 2
  && c.camera.fadedCandidates === 2 && c.camera.gapAfter === 50
  && c.camera.trafficGapClosed === 0);
check('property 6 = catalog1 + faded2 + gap3 still named',
  c.property.gapBefore === 6 && c.property.catalogNew === 1
  && c.property.fadedNew === 2 && c.property.gapAfter === 3
  && m.PROPERTY_GAP_STILL.map((r) => r.country).join(',')
    === 'Guinea-Bissau,Kiribati,North Korea');
check('all hunt urls https, DISCOVERED link-out, connected/live0 DISABLED',
  [...m.CAMERA_HUNT_20270102, ...m.PROPERTY_HUNT_20270102]
    .every((r) => r.url.startsWith('https://'))
  && c.connected === 0 && c.live === 0 && c.execution === 'DISABLED');
finish(report());
