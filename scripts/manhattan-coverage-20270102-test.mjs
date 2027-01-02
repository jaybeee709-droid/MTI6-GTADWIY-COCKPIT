import assert from 'node:assert/strict';
import { MANHATTAN_COVERAGE, MANHATTAN_NODES, manhattanProblems }
  from '../src/manhattan-coverage-20270102.ts';
let pass = 0;
const check = (name, fn) => { fn(); pass += 1; console.log('ok', name); };
check('13 neighbourhood nodes', () => assert.equal(MANHATTAN_NODES.length, 13));
check('not complete, cameras wired 0', () => {
  assert.equal(MANHATTAN_COVERAGE.complete, false);
  assert.equal(MANHATTAN_COVERAGE.camerasWired, 0);
});
check('problems empty', () => assert.deepEqual(manhattanProblems(), []));
check('union square + harlem present', () => {
  const ids = MANHATTAN_NODES.map((n) => n.id);
  assert.ok(ids.includes('union-square-14th') && ids.includes('harlem'));
});
console.log(`manhattan-coverage-20270102: ${pass}/4 passed`);
