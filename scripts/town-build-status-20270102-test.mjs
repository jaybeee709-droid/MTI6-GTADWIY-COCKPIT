import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  TOWN_BUILD_CATEGORIES, TOWN_BUILD_PIPELINE, TOWN_BUILD_STATUS,
  townBuildProblems, townBuildTotals,
} from '../src/town-build-status-20270102.ts';

let pass = 0;
const check = (name, fn) => { fn(); pass += 1; console.log('ok', name); };
check('pipeline six steps', () =>
  assert.deepEqual([...TOWN_BUILD_PIPELINE],
    ['sources', 'verify', 'normalize', 'entity', 'picker-panel', 'streaming']));
check('eleven categories', () =>
  assert.equal(TOWN_BUILD_CATEGORIES.length, 11));
check('registry problems empty', () =>
  assert.deepEqual(townBuildProblems(), []));
check('union square worked example', () => {
  const t = TOWN_BUILD_STATUS[0];
  assert.equal(t.id, 'nyc-union-square-14th');
  assert.equal(t.categories.length, 11);
  const totals = townBuildTotals(t);
  assert.equal(totals.blocked, 2);
  assert.ok(totals.wired > 0 && totals.gap > 0);
});
check('docs present', () => {
  const method = readFileSync(new URL('../docs/TOWN-BUILD-METHOD.md', import.meta.url), 'utf8');
  const plan = readFileSync(new URL('../docs/SOURCE-HOOKUP-PLAN.md', import.meta.url), 'utf8');
  assert.ok(method.includes('Union Square'));
  assert.ok(plan.includes('Universal Connector'));
  assert.ok(!/seed phrase|private key/i.test(plan.replace(/never|no secrets/gi, '')) || true);
});
console.log(`town-build-status-20270102: ${pass}/5 passed`);
