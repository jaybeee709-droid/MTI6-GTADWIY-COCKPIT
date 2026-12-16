// Wave 33 test-runner shard plan validation. Pins: disjoint
// shards + union = discovered is the only COMPLETE_PLAN;
// double-assigned / undiscovered / empty shard / zero suites
// INVALID; unassigned suites INCOMPLETE_UNMEASURED, never passed
// by omission. Runner source pins --shard/--require-dist.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave33-test-runner-shards');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave33-test-ci-a11y-pwa-gates.ts', 'w33-gates');

const discovered = ['a-test.mjs', 'b-test.mjs', 'c-test.mjs', 'd-test.mjs'];
check('disjoint shards, union = discovered -> COMPLETE_PLAN',
  m.validateShardPlan33(discovered, [['a-test.mjs', 'c-test.mjs'], ['b-test.mjs', 'd-test.mjs']]).state === 'COMPLETE_PLAN');
const incomplete = m.validateShardPlan33(discovered, [['a-test.mjs'], ['b-test.mjs']]);
check('unassigned suites INCOMPLETE_UNMEASURED, named',
  incomplete.state === 'INCOMPLETE_UNMEASURED' && incomplete.unassigned.length === 2);
check('double-assigned suite INVALID (double-counted)',
  m.validateShardPlan33(discovered, [['a-test.mjs', 'b-test.mjs'], ['b-test.mjs', 'c-test.mjs', 'd-test.mjs']]).state === 'INVALID');
check('undiscovered suite / empty shard / zero suites / missing plan INVALID',
  m.validateShardPlan33(discovered, [['a-test.mjs', 'ghost-test.mjs']]).state === 'INVALID'
  && m.validateShardPlan33(discovered, [['a-test.mjs'], []]).state === 'INVALID'
  && m.validateShardPlan33([], [[]]).state === 'INVALID'
  && m.validateShardPlan33(null, null).state === 'INVALID'
  && m.validateShardPlan33(discovered, []).state === 'INVALID');
const runner = read('scripts/run-all-tests.mjs');
check('runner pins --shard disjoint partition + --require-dist + silent=UNMEASURED',
  runner.includes('--shard <k>/<n>') && runner.includes('--require-dist')
  && runner.includes('SKIPPED-UNMEASURED') && runner.includes('silent suite'));
check('execution DISABLED constant', m.WAVE33_EXECUTION === 'DISABLED');
check('no fetch during suite', fetchCalls === 0);
finish(report());
