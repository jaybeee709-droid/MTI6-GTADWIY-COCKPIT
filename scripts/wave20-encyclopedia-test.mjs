// Wave20 — Encyclopedia cross-check (second independent pass).
// Import-free module (rows passed in): F2-OPEN-1 importer pins
// untouched, flag only. Census 2,784; truth UNVERIFIED.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const X = await loadBundled('src/encyclopedia-crosscheck-w20.ts', 'w20-encyclopedia-crosscheck');
const DATA = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-data.ts', 'w20-encyclopedia-data');
const EX = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-explorer.ts', 'w20-encyclopedia-explorer');
const { check, report } = makeChecks('wave20-encyclopedia');

const rows = DATA.ENCYCLOPEDIA_INDEX;
const levels = EX.ENCYCLOPEDIA_LEVELS;
const x = X.crosscheckEncyclopediaRows(rows);
console.log('encyclopedia crosscheck:', JSON.stringify(x));
check('total 2784, roots 28', x.total === 2784 && x.roots === 28);
check('leaf/internal partition sums to total',
  x.leaves + x.internal === 2784 && x.leaves > 0 && x.internal > 0);
check('depth histogram + unreachable = total, unreachable 0',
  Object.values(x.depthHistogram).reduce((n, v) => n + v, 0) === 2784
  && x.unreachableFromRoot === 0);
check('maxDepth within level ladder', x.maxDepth <= levels.length - 1 && x.maxDepth > 0);
check('definition buckets partition total',
  Object.values(x.definitionBuckets).reduce((n, v) => n + v, 0) === 2784);
check('no sibling title collisions', x.siblingTitleCollisions.length === 0);
check('branching measured', x.maxChildren > 1);
check('truth UNVERIFIED, never promoted', x.truthState === 'UNVERIFIED');
check('crosscheck violations empty',
  X.encyclopediaCrosscheckViolations(rows, levels).length === 0,
  X.encyclopediaCrosscheckViolations(rows, levels).join(','));

const row = (id, parent, title = id, definition = 'd') =>
  ({ id, title, level: 'FAMILY', parent, definition });
check('orphan unreachable, not depth 0', (() => {
  const r = X.crosscheckEncyclopediaRows([row('a', ''), row('b', 'ghost')]);
  return r.unreachableFromRoot === 1 && r.depthHistogram['0'] === 1;
})());
check('cycle unreachable', (() => {
  const r = X.crosscheckEncyclopediaRows([row('a', 'b'), row('b', 'a')]);
  return r.unreachableFromRoot === 2 && r.roots === 0;
})());
check('sibling title collision detected (normalized)', (() => {
  const r = X.crosscheckEncyclopediaRows(
    [row('a', ''), row('b', 'a', 'Same  Title'), row('c', 'a', 'same title')]);
  return r.siblingTitleCollisions.includes('c') && r.duplicateNormalizedTitles === 1;
})());
check('same title under different parents is not a sibling collision', (() => {
  const r = X.crosscheckEncyclopediaRows(
    [row('a', ''), row('z', ''), row('b', 'a', 'T'), row('c', 'z', 'T')]);
  return r.siblingTitleCollisions.length === 0 && r.duplicateNormalizedTitles === 1;
})());
check('definition buckets classify lengths', (() => {
  const r = X.crosscheckEncyclopediaRows([row('a', '', 'a', ''),
    row('b', 'a', 'b', 'x'.repeat(10)), row('c', 'a', 'c', 'x'.repeat(100)),
    row('d', 'a', 'd', 'x'.repeat(200))]);
  return r.definitionBuckets.missing === 1 && r.definitionBuckets.short === 1
    && r.definitionBuckets.medium === 1 && r.definitionBuckets.long === 1;
})());
check('empty rows measured empty', (() => {
  const r = X.crosscheckEncyclopediaRows([]);
  return r.total === 0 && r.leaves === 0 && r.truthState === 'UNVERIFIED';
})());
check('deterministic',
  JSON.stringify(X.crosscheckEncyclopediaRows(rows)) === JSON.stringify(x));

finish(report());
