// Wave79 Encyclopedia: real rows partitions, UNVERIFIED, absent null
// vs measured zero, declared mismatch + structural defects named.
import { readFileSync } from 'node:fs'; import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0; globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0,60)}`); };
const { check, report } = makeChecks('wave79-encyclopedia-depth-honesty');
const m = await loadBundled('src/wave79-encyclopedia-depth-honesty.ts', 'w79');
const D = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'w79-enc');
const X = await loadBundled('packages/knowledge-data/src/encyclopedia-explorer.ts', 'w79-encx');
const input = { encyclopediaRows: D.ENCYCLOPEDIA_INDEX, encyclopediaDeclaredTotal: D.ENCYCLOPEDIA_INDEX.length, encyclopediaLevels: X.ENCYCLOPEDIA_LEVELS };
const c = m.crosscheckWave79(input); console.log('wave79:', c.label);
check('violations empty on real rows', m.wave79Violations(input).length === 0, m.wave79Violations(input).join(','));
check('2784 rows UNVERIFIED, partitions exact, structural clean', c.total === 2784 && c.truthState === 'UNVERIFIED' && c.levelPartitionExact && c.definitionsPartitionExact && c.structural.duplicateIds === 0 && c.structural.orphanIds === 0 && c.structural.cycleIds === 0);
check('absent rows UNMEASURED null, never zero', (() => { const a = m.crosscheckWave79(); return a.state === 'UNMEASURED_NO_ROWS_SUPPLIED' && a.total === null && a.structural === null && a.measuredZero === false; })());
check('supplied empty measured zero distinct', (() => { const z = m.crosscheckWave79({ encyclopediaRows: [], encyclopediaLevels: X.ENCYCLOPEDIA_LEVELS }); return z.total === 0 && z.measuredZero === true && z.label.includes('measured zero'); })());
check('declared mismatch named defect, never reconciled', m.crosscheckWave79({ ...input, encyclopediaDeclaredTotal: 9999 }).defects.some((d) => d.includes('W79_DECLARED_MISMATCH')));
check('structural defects counted per class', (() => { const rows = [
  { id: 'a', title: 'A', level: X.ENCYCLOPEDIA_LEVELS[0], parent: '', definition: 'x' },
  { id: 'a', title: '', level: 'bogus', parent: 'missing', definition: '' },
  { id: 'b', title: 'B', level: X.ENCYCLOPEDIA_LEVELS[0], parent: 'b', definition: 'y' }];
  const s = m.crosscheckWave79({ encyclopediaRows: rows, encyclopediaLevels: X.ENCYCLOPEDIA_LEVELS });
  return s.structural.duplicateIds === 1 && s.structural.orphanIds === 1 && s.structural.selfParentIds === 1 && s.structural.unknownLevels === 1 && s.structural.emptyTitles === 1 && s.truthState === 'UNVERIFIED'; })());
check('F2 flag only + envelope DISABLED, zero fetch', c.f2Open1 === 'FLAG_ONLY_NOT_TOUCHED' && c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED' && fetchCalls === 0);
check('doc records base + UNVERIFIED + DISABLED', (() => { const d = readFileSync(path.join(WORKTREE, 'docs/WAVE79-ENCYCLOPEDIA-DEPTH-HONESTY-2026-12-16.md'), 'utf8'); return d.includes('55a8f4f') && d.includes('UNVERIFIED') && d.includes('Execution **DISABLED**'); })());
finish(report());
