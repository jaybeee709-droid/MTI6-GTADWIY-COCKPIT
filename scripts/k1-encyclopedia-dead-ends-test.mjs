// K1 (2026-12-15): Encyclopedia dead-end evidence — non-leaf
// records with no recorded children, derived read-only from the
// frozen index. Terminal SUB_ACTION childlessness is by design.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const ex = await loadBundled('packages/knowledge-data/src/encyclopedia-explorer.ts', 'k1-explorer');
const data = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'k1-enc-data');
const { check, report } = makeChecks('K1 encyclopedia dead ends');
const d = ex.encyclopediaDeadEnds();
console.log('dead-end evidence:', JSON.stringify(d.levels.map(
  (l) => `${l.level} ${l.deadEnds}/${l.total}`)), 'total', d.totalDeadEnds);

check('one row per level, drill order', d.levels.map((l) => l.level).join(',') ===
  'FAMILY,MAJOR_ACTIVITY,TYPE,STRATEGY,ACTION,SUB_ACTION');
check('level totals sum to census 2784',
  d.levels.reduce((n, l) => n + l.total, 0) === data.ENCYCLOPEDIA_COUNTS.total);
check('withChildren + deadEnds = total at every non-leaf level',
  d.levels.slice(0, -1).every((l) => l.withChildren + l.deadEnds === l.total));
const leaf = d.levels[d.levels.length - 1];
check('terminal SUB_ACTION: 944 records, 0 dead ends by design',
  leaf.level === 'SUB_ACTION' && leaf.childLevel === null &&
  leaf.total === 944 && leaf.deadEnds === 0 && d.terminalRecords === 944);
const audit = ex.encyclopediaCensusAudit();
const byLevel = Object.fromEntries(d.levels.map((l) => [l.level, l]));
check('ACTION dead ends agree with census actionsWithNoSubActions (542)',
  byLevel.ACTION.deadEnds === audit.actionsWithNoSubActions && byLevel.ACTION.deadEnds === 542);
check('FAMILY dead ends agree with census familiesWithNoMajors',
  byLevel.FAMILY.deadEnds === audit.familiesWithNoMajors);
// Independent recount straight from the index (no explorer helpers).
const parents = new Set(data.ENCYCLOPEDIA_INDEX.map((e) => e.parent).filter(Boolean));
for (const l of d.levels.slice(0, -1)) {
  const recount = data.ENCYCLOPEDIA_INDEX
    .filter((e) => e.level === l.level && !parents.has(e.id)).length;
  check(`${l.level} dead ends match independent recount (${recount})`, l.deadEnds === recount);
}
check('sample ids are real dead ends, capped',
  d.levels.every((l) => l.sampleDeadEndIds.length <= 5 &&
    l.sampleDeadEndIds.every((id) => !parents.has(id))));
check('totalDeadEnds is the exact sum', d.totalDeadEnds ===
  d.levels.reduce((n, l) => n + l.deadEnds, 0));
check('truth state stays UNVERIFIED, honesty guard clean',
  d.truthState === 'UNVERIFIED' && ex.encyclopediaHonestyViolations().length === 0);
finish(report());
