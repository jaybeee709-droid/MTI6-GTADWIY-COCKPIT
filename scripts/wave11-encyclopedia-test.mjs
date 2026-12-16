// Wave11 lane C — Encyclopedia structural integrity depth.
// Independent recount of the frozen 2,784 + fabricated corrupt
// rows proving every detector fires. Truth stays UNVERIFIED.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const E = await loadBundled('src/encyclopedia-integrity-depth.ts', 'w11-encyclopedia');
const DATA = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-data.ts', 'w11-encyclopedia-data');
const X = await loadBundled(
  'packages/knowledge-data/src/encyclopedia-explorer.ts', 'w11-encyclopedia-explorer');
const { check, report } = makeChecks('wave11-encyclopedia');

const LEVELS = X.ENCYCLOPEDIA_LEVELS;
const a = E.auditEncyclopediaRows(DATA.ENCYCLOPEDIA_INDEX, DATA.ENCYCLOPEDIA_COUNTS.total, LEVELS);
console.log('structural audit:', JSON.stringify({ total: a.total, byLevel: a.byLevel,
  roots: a.roots, definitions: `${a.definitionsPresent}/${a.total}` }));
check('total 2784 = declared', a.total === 2784 && a.declaredTotal === 2784);
check('byLevel 28/60/334/404/1014/944',
  a.byLevel.FAMILY === 28 && a.byLevel.MAJOR_ACTIVITY === 60 && a.byLevel.TYPE === 334
  && a.byLevel.STRATEGY === 404 && a.byLevel.ACTION === 1014 && a.byLevel.SUB_ACTION === 944);
check('level sum = total', Object.values(a.byLevel).reduce((n, c) => n + c, 0) === 2784);
check('roots 28', a.roots === 28);
check('0 dup/orphan/self-parent/cycle/parent-level/unknown/empty',
  [a.duplicateIds, a.orphanIds, a.selfParentIds, a.cycleIds,
   a.parentLevelViolations, a.unknownLevels, a.emptyTitles].every((x) => x.length === 0));
check('definitions partition sums to total',
  a.definitionsPresent + a.definitionsMissing === 2784);
check('truth UNVERIFIED, never promoted', a.truthState === 'UNVERIFIED');
check('structural violations empty',
  E.encyclopediaStructuralViolations(DATA.ENCYCLOPEDIA_INDEX, DATA.ENCYCLOPEDIA_COUNTS.total, LEVELS).length === 0,
  E.encyclopediaStructuralViolations(DATA.ENCYCLOPEDIA_INDEX, DATA.ENCYCLOPEDIA_COUNTS.total, LEVELS).join(','));
check('agrees with explorer census audit',
  X.encyclopediaCensusAudit().total === a.total
  && X.encyclopediaCensusAudit().roots === a.roots);
check('explorer honesty violations still empty',
  X.encyclopediaHonestyViolations().length === 0, X.encyclopediaHonestyViolations().join(','));

/* Fabricated corrupt rows: each detector must fire. */
const row = (id, level, parent, title = id, definition = 'd') =>
  ({ id, title, level, parent, definition });
const good = [row('f1', 'FAMILY', ''), row('m1', 'MAJOR_ACTIVITY', 'f1'),
  row('t1', 'TYPE', 'm1')];
const ga = E.auditEncyclopediaRows(good, 3, LEVELS);
check('fabricated good rows clean', ga.total === 3 && ga.roots === 1
  && ga.duplicateIds.length === 0 && ga.cycleIds.length === 0
  && ga.parentLevelViolations.length === 0);
check('dup id detected',
  E.auditEncyclopediaRows([...good, row('t1', 'TYPE', 'm1')], 4, LEVELS).duplicateIds.includes('t1'));
check('orphan detected',
  E.auditEncyclopediaRows([...good, row('t2', 'TYPE', 'ghost')], 4, LEVELS).orphanIds.includes('t2'));
check('self-parent detected',
  E.auditEncyclopediaRows([row('f1', 'FAMILY', 'f1')], 1, LEVELS).selfParentIds.includes('f1'));
check('cycle detected', (() => {
  const cyc = [row('a', 'TYPE', 'b'), row('b', 'MAJOR_ACTIVITY', 'a')];
  return E.auditEncyclopediaRows(cyc, 2, LEVELS).cycleIds.length > 0;
})());
check('parent-level skip detected',
  E.auditEncyclopediaRows([row('f1', 'FAMILY', ''), row('t1', 'TYPE', 'f1')], 2, LEVELS)
    .parentLevelViolations.includes('t1'));
check('non-family root detected',
  E.auditEncyclopediaRows([row('m1', 'MAJOR_ACTIVITY', '')], 1, LEVELS)
    .parentLevelViolations.includes('m1'));
check('unknown level detected',
  E.auditEncyclopediaRows([row('x', 'GALAXY', '')], 1, LEVELS).unknownLevels.includes('x'));
check('empty title + missing definition counted', (() => {
  const r = E.auditEncyclopediaRows([row('f1', 'FAMILY', '', '  ', '')], 1, LEVELS);
  return r.emptyTitles.includes('f1') && r.definitionsMissing === 1 && r.definitionsPresent === 0;
})());
check('empty rows = measured empty, not crash', (() => {
  const r = E.auditEncyclopediaRows([], 0, LEVELS);
  return r.total === 0 && r.roots === 0 && r.truthState === 'UNVERIFIED';
})());
check('audit deterministic',
  JSON.stringify(E.auditEncyclopediaRows(DATA.ENCYCLOPEDIA_INDEX, DATA.ENCYCLOPEDIA_COUNTS.total, LEVELS)) === JSON.stringify(a));

finish(report());
