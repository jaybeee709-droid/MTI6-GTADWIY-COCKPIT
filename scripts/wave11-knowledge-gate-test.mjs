// Wave11 lane D — Knowledge gate matrix census (2026-12-15).
// 16 actor shapes × 7 domains measured through checkAccess.
// F2-OPEN-1 flag only (OPEN); Manasseh flag only; financial
// execution DENIED for every shape; execution DISABLED.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const K = await loadBundled(
  'packages/knowledge-data/src/knowledge-gate-census.ts', 'w11-knowledge-census');
const { check, report } = makeChecks('wave11-knowledge-gate');

const c = K.gateMatrixCensus();
console.log('gate census:', JSON.stringify({ actors: c.actors, domains: c.domains,
  cells: c.cells, byVerdict: c.byVerdict }));
check('16 actors × 7 domains = 112 cells',
  c.actors === 16 && c.domains === 7 && c.cells === 112);
check('verdict buckets sum to cells',
  Object.values(c.byVerdict).reduce((n, x) => n + x, 0) === 112);
check('financialExecution DENIED 16/16', c.financialExecutionDenied === 16);
check('settings NOT_REGISTERED 16/16', c.settingsNotRegistered === 16);
check('resourceEngine NOT_CONNECTED for 14 known actors',
  c.resourceEngineNotConnected === 14);
check('encyclopedia ALLOWED for 14 known actors',
  c.byDomain.encyclopedia.ALLOWED === 14 && c.byDomain.encyclopedia.DENIED === 2);
check('F2-OPEN-1 flagged OPEN, not closed',
  c.f2Open1.id === 'F2-OPEN-1' && c.f2Open1.status === 'OPEN');
check('Manasseh flag only, alias reported as-is',
  c.manassehFlag.aliasResolvesTo === 'tribe-manasseh'
  && /Flag only/.test(c.manassehFlag.note));
check('execution DISABLED', c.execution === 'DISABLED');
check('matrix violations empty', K.gateMatrixViolations().length === 0,
  K.gateMatrixViolations().join(','));
const cells = K.gateMatrix();
check('no ALLOWED financialExecution cell anywhere',
  cells.every((x) => !(x.domain === 'financialExecution' && x.verdict === 'ALLOWED')));
check('unknown + unhooked angel denied on actor axis for encyclopedia',
  cells.filter((x) => x.domain === 'encyclopedia' && x.verdict === 'DENIED')
    .every((x) => x.axis === 'actor'));
check('star encyclopedia ALLOWED',
  cells.some((x) => x.actor === 'star' && x.domain === 'encyclopedia' && x.verdict === 'ALLOWED'));
check('census deterministic',
  JSON.stringify(K.gateMatrixCensus()) === JSON.stringify(c));
check('tightened row denies that principal (gate reads rows live)', (() => {
  const rows = { 'tribe-judah': { permissionClass: ['INFORMATIONAL'],
    knowledgeAccess: { worldEngine: 'READ', encyclopedia: 'READ',
      lendingIntelligence: 'READ', search: 'READ', resourceEngine: 'READ',
      financialExecution: 'PROHIBITED' } } };
  const cell = K.gateMatrix(rows).find(
    (x) => x.actor === 'tribe-judah' && x.domain === 'encyclopedia');
  return cell.verdict === 'DENIED' && cell.axis === 'permissionClass';
})());

finish(report());
