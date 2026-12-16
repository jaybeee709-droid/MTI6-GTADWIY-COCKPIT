// Wave80 Knowledge gate: grid recount, verdict partition, forged
// ALLOWED/duplicate/missing-cell named by this leg, flags only.
import { readFileSync } from 'node:fs'; import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0; globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0,60)}`); };
const { check, report } = makeChecks('wave80-knowledge-gate-depth-honesty');
const m = await loadBundled('src/wave80-knowledge-gate-depth-honesty.ts', 'w80');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w80-kg');
const cells = C.gateMatrix();
const c = m.crosscheckWave80(); console.log('wave80:', c.label);
check('violations empty canonical', m.wave80Violations().length === 0, m.wave80Violations().join(','));
check('grid 16x7=112 complete, verdict partition exact', c.actors === 16 && c.domains === 7 && c.cells === 112 && c.gridComplete && c.verdictPartitionExact && c.duplicatePairs === 0);
check('financial/settings never ALLOWED, denied/not-registered full column', c.allowedFinancial === 0 && c.allowedSettings === 0 && c.financialDenied === 16 && c.settingsNotRegistered === 16);
check('supplied honest cells agree', (() => { const s = m.crosscheckWave80({ gateCells: cells }); return s.state === 'MEASURED_FROM_SUPPLIED_CELLS' && s.defects.length === 0 && s.cells === 112; })());
check('forged financial ALLOWED named here', m.crosscheckWave80({ gateCells: cells.map((x) => x.domain === 'financialExecution' && x.actor === 'star' ? { ...x, verdict: 'ALLOWED' } : x) }).defects.some((d) => d.includes('W80_FINANCIAL_ALLOWED')));
check('forged settings ALLOWED named here', m.crosscheckWave80({ gateCells: cells.map((x) => x.domain === 'settings' && x.actor === 'star' ? { ...x, verdict: 'ALLOWED' } : x) }).defects.some((d) => d.includes('W80_SETTINGS_ALLOWED')));
check('missing + duplicate cell breaks grid, named', m.crosscheckWave80({ gateCells: [...cells.slice(1), cells[1]] }).defects.some((d) => d.includes('W80_GRID_INCOMPLETE')));
check('no canonical truth, flags only, envelope, zero fetch, doc', c.canonicalTruthCreated === false && c.manassehDan === 'FLAG_ONLY_NO_RULING' && c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED' && fetchCalls === 0
  && (() => { const d = readFileSync(path.join(WORKTREE, 'docs/WAVE80-KNOWLEDGE-GATE-DEPTH-HONESTY-2026-12-16.md'), 'utf8'); return d.includes('55a8f4f') && d.includes('never ALLOWED') && d.includes('Execution **DISABLED**'); })());
finish(report());
