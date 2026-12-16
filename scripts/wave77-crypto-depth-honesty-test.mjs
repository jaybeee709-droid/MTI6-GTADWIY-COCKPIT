// Wave77 Crypto depth honesty: three-way 58 agreement, 6x58 checks,
// gaps NOT_RECORDED, absent Wave51 UNMEASURED, forged ALLOWED named.
import { readFileSync } from 'node:fs'; import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0; globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0,60)}`); };
const { check, report } = makeChecks('wave77-crypto-depth-honesty');
const m = await loadBundled('src/wave77-crypto-depth-honesty.ts', 'w77');
const D = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'w77-enc');
const X = await loadBundled('packages/knowledge-data/src/encyclopedia-explorer.ts', 'w77-encx');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w77-kg');
const cells = C.gateMatrix();
const crosscheck = { encyclopediaRows: D.ENCYCLOPEDIA_INDEX, encyclopediaLevels: X.ENCYCLOPEDIA_LEVELS, gateCells: cells,
  gateActors: [...new Set(cells.map((x) => x.actor))], gateDomains: [...new Set(cells.map((x) => x.domain))], gateFlags: C.gateMatrixCensus() };
const c = m.crosscheckWave77({ crosscheck }); console.log('wave77:', c.label);
check('violations empty on honest supplied input', m.wave77Violations({ crosscheck }).length === 0, m.wave77Violations({ crosscheck }).join(','));
check('three-way agree 58, gap partition, DISABLED 58/58', c.agreement.agrees === true && c.total === 58 && c.complete + c.withGaps === 58 && c.executionDisabled === 58 && c.wave51Agrees === true);
check('check partition 6x58=348, matrix exact', c.checkIds === 6 && c.checkCells === 348 && c.agreement.checkPartitionExact && c.agreement.matrixExact);
check('absent input UNMEASURED null, never assumed; direct legs still measured', (() => { const a = m.crosscheckWave77(); return a.state === 'UNMEASURED_NO_INPUT_SUPPLIED' && a.wave51Agrees === null && a.total === 58 && a.flags.some((f) => f.includes('WAVE51_UNMEASURED')); })());
check('gaps flagged NOT_RECORDED, no price/score claim', c.flags.some((f) => f.includes('NOT_RECORDED')) && !/guaranteed|risk score|bullish|bearish/i.test(c.label));
check('forged financial ALLOWED surfaces', m.crosscheckWave77({ crosscheck: { ...crosscheck, gateCells: cells.map((x) => x.domain === 'financialExecution' && x.actor === 'star' ? { ...x, verdict: 'ALLOWED' } : x) } }).defects.some((d) => /FINANCIAL_ALLOWED/.test(d)));
check('envelope DISABLED/NOT_ACTIVATED, zero fetch, deterministic', c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED' && fetchCalls === 0 && JSON.stringify(m.crosscheckWave77({ crosscheck })) === JSON.stringify(c));
check('doc records base 55a8f4f + NOT_RECORDED + DISABLED', (() => { const d = readFileSync(path.join(WORKTREE, 'docs/WAVE77-CRYPTO-DEPTH-HONESTY-2026-12-16.md'), 'utf8'); return d.includes('55a8f4f') && d.includes('NOT_RECORDED') && d.includes('Execution **DISABLED**'); })());
finish(report());
