import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('seed-triage-20270102');
const m = await loadBundled('src/seed-triage-20270102.ts', 'seed-triage-20270102');
const c = m.seedTriageCounts();
console.log(JSON.stringify(c));
check('validator clean', m.seedTriageProblems().length === 0,
  m.seedTriageProblems().join('; '));
check('seed 2100 = base1016 + discovered1084, in-seed buckets sum to target',
  c.target === 2100 && c.seedUnique === 2100 && c.baseSeed === 1016
  && c.discovered === 1084 && c.inSeedSum === 2100
  && m.SEED_TRIAGE_BUCKETS.filter((b) => b.inSeed)
    .reduce((s, b) => s + b.count, 0) === 2100);
check('base parts 89 wired + 791 catalog + 131 faded + 5 avoid = 1016',
  c.baseParts.wired === 89 && c.baseParts.catalog === 791
  && c.baseParts.faded === 131 && c.baseParts.avoid === 5);
check('discovered A371+F119+G278+B316 = 1084, no C inside target',
  c.discoveredByAuth.A === 371 && c.discoveredByAuth.F === 119
  && c.discoveredByAuth.G === 278 && c.discoveredByAuth.B === 316
  && c.discoveredByAuth.C === 0);
check('surplus 382 = B237+C145 beyond target, never in seed sum',
  c.surplus === 382 && c.surplusByAuth.B === 237
  && c.surplusByAuth.C === 145
  && m.SEED_TRIAGE_BUCKETS.filter((b) => !b.inSeed)
    .reduce((s, b) => s + b.count, 0) === 382);
check('keyless probe queue 371 sequenced, waves of 25 = 15 waves, last wave 21',
  c.probeQueue === 371 && c.probeWaves === 15
  && m.KEYLESS_PROBE_QUEUE.every((r, i) => r.seq === i + 1
    && r.wave === Math.floor(i / 25) + 1 && r.authClass === 'A'
    && r.probeOwed && r.state === 'DISCOVERED' && r.faded && r.inert)
  && m.KEYLESS_PROBE_QUEUE.filter((r) => r.wave === 15).length === 21
  && new Set(m.KEYLESS_PROBE_QUEUE.map((r) => r.id)).size === 371);
check('probe rules name docs-first, one bounded read, 429/402 hard stop, no signup/key',
  m.KEYLESS_PROBE_RULES.length === 6
  && /never sign up, never fetch a key/.test(m.KEYLESS_PROBE_RULES[0])
  && /429\/402 = hard stop/.test(m.KEYLESS_PROBE_RULES[2])
  && /CONNECTION_TESTED, never LIVE/.test(m.KEYLESS_PROBE_RULES[4]));
check('catalog/manual queue 397 = F119 then G278, sequenced, faded/inert',
  c.catalogManualQueue === 397
  && m.CATALOG_MANUAL_QUEUE.every((r, i) => r.seq === i + 1
    && r.state === 'DISCOVERED' && r.faded && r.inert && !r.canExecute)
  && m.CATALOG_MANUAL_QUEUE[118].authClass === 'F'
  && m.CATALOG_MANUAL_QUEUE[119].authClass === 'G'
  && m.CATALOG_MANUAL_QUEUE[396].authClass === 'G');
check('tap queue 698 = 316 in-seed B + 237 surplus B + 145 surplus C, sequenced',
  c.tapQueue === 698 && c.tapQueueByRank.join(',') === '316,237,145'
  && m.SEED_TRIAGE_TAP_QUEUE.every((q, i) => q.seq === i + 1)
  && m.SEED_TRIAGE_TAP_QUEUE[0].rank === 1
  && m.SEED_TRIAGE_TAP_QUEUE[316].rank === 2
  && m.SEED_TRIAGE_TAP_QUEUE[553].rank === 3
  && m.SEED_TRIAGE_TAP_QUEUE[697].authClass === 'C');
check('no signup, no key fetch anywhere; taps owner-only one by one, skip hard captcha/charge/ID',
  c.signupsPerformed === 0 && c.keysFetched === 0
  && m.KEYLESS_PROBE_QUEUE.every((r) => !r.signupPerformed && !r.keyFetched)
  && m.CATALOG_MANUAL_QUEUE.every((r) => !r.signupPerformed && !r.keyFetched)
  && m.SEED_TRIAGE_TAP_QUEUE.every((q) => q.ownerTapOnly && q.oneByOne
    && !q.signupPerformed && !q.keyFetched && !q.canExecute
    && q.skipOn === 'HARD_CAPTCHA_OR_CHARGE_OR_ID'
    && /owner tap/i.test(q.nextStep)));
check('probe+catalog+in-seed taps cover discovered 1084 exactly once, surplus disjoint',
  (() => {
    const inSeed = [...m.KEYLESS_PROBE_QUEUE, ...m.CATALOG_MANUAL_QUEUE,
      ...m.SEED_TRIAGE_TAP_QUEUE.filter((q) => q.rank === 1)]
      .map((r) => r.id);
    const surplus = m.SEED_TRIAGE_TAP_QUEUE
      .filter((q) => q.rank > 1).map((q) => q.id);
    return inSeed.length === 1084 && new Set(inSeed).size === 1084
      && surplus.length === 382
      && surplus.every((id) => !inSeed.includes(id));
  })());
check('all queue source urls clean https, no excluded provider',
  [...m.KEYLESS_PROBE_QUEUE, ...m.CATALOG_MANUAL_QUEUE,
    ...m.SEED_TRIAGE_TAP_QUEUE].every((r) =>
    r.sourceUrl.startsWith('https://')
    && !/[?&](api[_-]?key|token|secret|password)=/i.test(r.sourceUrl)
    && !/deepseek/.test(r.id)));
check('plan phases 0-6 sequenced, rows cover discovered+surplus, owner action only on tap phases',
  c.planPhases === 7
  && m.SEED_TRIAGE_PLAN.every((ph, i) => ph.phase === i)
  && m.SEED_TRIAGE_PLAN.slice(1).reduce((s, ph) => s + ph.rows, 0)
    === 1084 + 382
  && m.SEED_TRIAGE_PLAN.slice(0, 4)
    .every((ph) => ph.ownerAction === 'NONE')
  && m.SEED_TRIAGE_PLAN.slice(4)
    .every((ph) => ph.ownerAction === 'TAP_ONE_BY_ONE'));
check('owed: probes371 catalog397 taps698 (316 in-seed + 382 surplus)',
  (() => {
    const o = m.seedTriageOwed();
    return o.probesOwed === 371 && o.catalogManualOwed === 397
      && o.tapsOwed === 698 && o.tapsOwedInSeed === 316
      && o.tapsOwedSurplus === 382;
  })());
check('connected/live 0, execution DISABLED, canExecute false',
  c.connected === 0 && c.live === 0 && c.execution === 'DISABLED'
  && c.canExecute === false && m.seedTriageCanExecute() === false);
finish(report());
