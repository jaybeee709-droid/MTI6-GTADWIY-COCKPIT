import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('cycle4-seed-merge');
const m = await loadBundled('src/cycle4-seed-merge-20270102.ts', 'cycle4-seed-merge');
const c = m.cycle4SeedMergeCounts();
console.log(JSON.stringify(c));
check('validator clean', m.cycle4SeedMergeProblems().length === 0,
  m.cycle4SeedMergeProblems().join('; '));
check('merge 1016 seed + 1084 discovered = 2100 unique, 0 collisions',
  c.seedUnique === 1016 && c.filledDiscovered === 1084
  && c.mergedTotal === 2100 && c.mergedUniqueIds === 2100
  && c.byOrigin.SEED === 1016 && c.byOrigin.DISCOVERED_FILL === 1084
  && c.collisions === 0 && m.SEED_MERGE_COLLISIONS.length === 0);
check('parts after merge 89+791+131+1084discovered+0gap+5avoid = 2100',
  c.partsAfterSum === 2100 && c.partsAfterMerge.wired === 89
  && c.partsAfterMerge.catalog === 791 && c.partsAfterMerge.faded === 131
  && c.partsAfterMerge.discovered === 1084 && c.partsAfterMerge.gap === 0
  && c.partsAfterMerge.avoid === 5);
check('discovered by auth A371+F119+G278+B316 = 1084, no C inside target',
  c.discoveredByAuth.A === 371 && c.discoveredByAuth.F === 119
  && c.discoveredByAuth.G === 278 && c.discoveredByAuth.B === 316
  && !c.discoveredByAuth.C);
check('every discovered row faded/inert DISCOVERED, clean https, DISABLED',
  m.MERGED_SEED_2100.filter((r) => r.origin === 'DISCOVERED_FILL')
    .every((r) => r.state === 'DISCOVERED' && r.faded && r.inert
      && !r.canExecute && r.execution === 'DISABLED'
      && r.sourceUrl.startsWith('https://'))
  && m.MERGED_SEED_2100.every((r) => !r.canExecute
    && r.execution === 'DISABLED' && !/deepseek/.test(r.id)));
check('surplus 382 = B237+C145 beyond target, 0 leaked into merged',
  c.surplus === 382 && c.surplusByAuth.B === 237
  && c.surplusByAuth.C === 145 && c.surplusInMerged === 0);
check('tap queue sequenced 316 filled-B + 237 surplus-B + 145 surplus-C = 698',
  c.tapQueueTotal === 698
  && c.tapQueueByRank.join(',') === '316,237,145'
  && m.OWNER_TAP_QUEUE_SEQUENCED.every((q, i) => q.seq === i + 1
    && q.ownerTapOnly && !q.signupPerformed && !q.canExecute)
  && m.OWNER_TAP_QUEUE_SEQUENCED[0].rank === 1
  && m.OWNER_TAP_QUEUE_SEQUENCED[316].rank === 2
  && m.OWNER_TAP_QUEUE_SEQUENCED[553].rank === 3
  && m.OWNER_TAP_QUEUE_SEQUENCED[697].authClass === 'C');
check('dedupe rules R1-R6 named, pin deltas cover 5 shared files',
  m.SEED_MERGE_DEDUPE_RULES.length === 6
  && m.PIN_DELTAS_FOR_INTEGRATOR.length === 5
  && m.PIN_DELTAS_FOR_INTEGRATOR[0].file === 'src/provider-registry-2100.ts'
  && /2100/.test(m.PIN_DELTAS_FOR_INTEGRATOR[0].to));
check('connected/live 0, execution DISABLED, canExecute false',
  c.connected === 0 && c.live === 0 && c.execution === 'DISABLED'
  && c.canExecute === false && m.cycle4SeedMergeCanExecute() === false);
finish(report());
