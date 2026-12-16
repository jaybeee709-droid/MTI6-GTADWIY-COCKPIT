// Wave20 — Knowledge gate cross-check (second independent pass).
// F2-OPEN-1 flag only (OPEN); Manasseh flag only; no ALLOWED
// financialExecution/settings cell; execution DISABLED.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

const X = await loadBundled('src/knowledge-gate-crosscheck-w20.ts', 'w20-knowledge-crosscheck');
const C = await loadBundled(
  'packages/knowledge-data/src/knowledge-gate-census.ts', 'w20-knowledge-census');
const { check, report } = makeChecks('wave20-knowledge-gate');

const cells = C.gateMatrix();
const census = C.gateMatrixCensus();
const actors = [...new Set(cells.map((c) => c.actor))];
const domains = [...new Set(cells.map((c) => c.domain))];
const x = X.crosscheckGateCells(cells, actors, domains);
console.log('gate crosscheck:', JSON.stringify(x));
check('16 actors x 7 domains = 112 cells, no dup/missing',
  x.actors === 16 && x.domains === 7 && x.cells === 112
  && x.duplicateCells.length === 0 && x.missingCells.length === 0);
check('verdict histogram sums to cells and matches census',
  Object.values(x.verdicts).reduce((n, v) => n + v, 0) === 112
  && JSON.stringify(x.verdicts) === JSON.stringify(census.byVerdict));
check('per-actor histograms each sum to 7 domains',
  actors.every((a) => Object.values(x.perActor[a]).reduce((n, v) => n + v, 0) === 7));
check('no ALLOWED financialExecution or settings cell',
  x.allowedFinancial.length === 0 && x.allowedSettings.length === 0);
check('crosscheck violations empty on real matrix',
  X.gateCrosscheckViolations(cells, actors, domains, census).length === 0,
  X.gateCrosscheckViolations(cells, actors, domains, census).join(','));
check('F2-OPEN-1 flagged OPEN, not closed',
  census.f2Open1.id === 'F2-OPEN-1' && census.f2Open1.status === 'OPEN');
check('Manasseh flag only', /Flag only/.test(census.manassehFlag.note));
check('execution DISABLED', x.execution === 'DISABLED' && census.execution === 'DISABLED');
check('duplicate cell detected',
  X.crosscheckGateCells([...cells, cells[0]], actors, domains).duplicateCells.length === 1);
check('missing cell detected',
  X.crosscheckGateCells(cells.slice(1), actors, domains).missingCells.length === 1);
check('fabricated ALLOWED financial cell flagged', (() => {
  const bad = cells.map((c) => c.domain === 'financialExecution' && c.actor === 'star'
    ? { ...c, verdict: 'ALLOWED' } : c);
  return X.gateCrosscheckViolations(bad, actors, domains, census)
    .some((v) => v.startsWith('financial-allowed'));
})());
check('fabricated ALLOWED settings cell flagged', (() => {
  const bad = cells.map((c) => c.domain === 'settings' && c.actor === 'star'
    ? { ...c, verdict: 'ALLOWED' } : c);
  return X.gateCrosscheckViolations(bad, actors, domains, census)
    .some((v) => v.startsWith('settings-allowed'));
})());
check('closed F2 flag would be flagged, never accepted', (() => {
  const flags = { ...census, f2Open1: { id: 'F2-OPEN-1', status: 'CLOSED' } };
  return X.gateCrosscheckViolations(cells, actors, domains, flags)
    .includes('F2-OPEN-1-not-OPEN-flag');
})());
check('deterministic',
  JSON.stringify(X.crosscheckGateCells(cells, actors, domains)) === JSON.stringify(x));

finish(report());
