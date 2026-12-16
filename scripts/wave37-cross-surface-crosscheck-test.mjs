// Wave 37 Crypto/WorldMap/Encyclopedia/Knowledge depth-2
// cross-check. Pins: real surfaces clean side by side, totals
// per surface never summed (no grand total), worldmap count
// UNMEASURED (null, never 0), encyclopedia UNVERIFIED,
// F2-OPEN-1/Manasseh flags only, forged financial ALLOWED /
// closed F2 / corrupt encyclopedia rows surface as defects,
// execution DISABLED.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave37-cross-surface-crosscheck');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/cross-surface-crosscheck-w37.ts', 'cross-surface-w37');
const D = await loadBundled('packages/knowledge-data/src/encyclopedia-data.ts', 'w37-enc-data');
const X = await loadBundled('packages/knowledge-data/src/encyclopedia-explorer.ts', 'w37-enc-x');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w37-kg-census');

const cells = C.gateMatrix();
const input = {
  encyclopediaRows: D.ENCYCLOPEDIA_INDEX,
  encyclopediaLevels: X.ENCYCLOPEDIA_LEVELS,
  gateCells: cells,
  gateActors: [...new Set(cells.map((x) => x.actor))],
  gateDomains: [...new Set(cells.map((x) => x.domain))],
  gateFlags: C.gateMatrixCensus(),
};
const c = m.crossSurfaceWave37(input);
console.log('wave37:', c.label);

check('violations empty on real surfaces',
  m.crossSurfaceWave37Violations(input).length === 0,
  m.crossSurfaceWave37Violations(input).join(','));
check('four surfaces, each own violations empty',
  c.surfaces.length === 4 && c.surfaces.every((s) => s.violations.length === 0)
  && c.defects.length === 0);
check('totals per surface: crypto 58, encyclopedia 2784, knowledge 112, worldmap null UNMEASURED',
  c.totalsBySurface.crypto === 58 && c.totalsBySurface.encyclopedia === 2784
  && c.totalsBySurface.knowledge === 112 && c.totalsBySurface.worldmap === null);
check('no grand total fabricated (different universes never summed)',
  !('grandTotal' in c) && /never summed/.test(c.label));
check('states distinct, none promoted: crypto DISABLED, worldmap NONE_LIVE, enc UNVERIFIED, F2 OPEN flag',
  c.surfaces[0].state === 'EXECUTION_DISABLED_58/58'
  && /NONE_LIVE/.test(c.surfaces[1].state)
  && c.surfaces[2].state === 'UNVERIFIED'
  && /F2-OPEN-1_OPEN_FLAG_ONLY/.test(c.surfaces[3].state));
check('forged financial ALLOWED surfaces as knowledge defect',
  m.crossSurfaceWave37({ ...input, gateCells: cells.map((x) =>
    x.domain === 'financialExecution' && x.actor === 'star' ? { ...x, verdict: 'ALLOWED' } : x) })
    .defects.some((d) => /KNOWLEDGE_FINANCIAL_ALLOWED/.test(d)));
check('forged closed F2-OPEN-1 flagged, never closed here',
  m.crossSurfaceWave37({ ...input, gateFlags: { ...input.gateFlags,
      f2Open1: { id: 'F2-OPEN-1', status: 'CLOSED' } } })
    .defects.some((d) => /F2-OPEN-1-NOT-OPEN/.test(d)));
check('Manasseh note without flag-only wording flagged, never ruled here',
  m.crossSurfaceWave37({ ...input, gateFlags: { ...input.gateFlags,
      manassehFlag: { ...input.gateFlags.manassehFlag, note: 'settled' } } })
    .defects.some((d) => /MANASSEH-NOT-FLAG-ONLY/.test(d)));
check('corrupt encyclopedia rows (orphan) surface as encyclopedia defect',
  m.crossSurfaceWave37({ ...input, encyclopediaRows: [
      { id: 'x', title: 'X', level: 'TYPE', parent: 'ghost', definition: 'd'.repeat(50) }] })
    .defects.some((d) => d.startsWith('ENCYCLOPEDIA:')));
check('empty encyclopedia input flagged measured-empty, not corpus',
  m.crossSurfaceWave37({ ...input, encyclopediaRows: [] })
    .flags.some((f) => /ENCYCLOPEDIA_EMPTY_INPUT/.test(f)));
check('missing gate cell surfaces as knowledge defect',
  m.crossSurfaceWave37({ ...input, gateCells: cells.slice(1) })
    .defects.some((d) => d.startsWith('KNOWLEDGE:')));
check('deterministic; no forbidden claim text; execution DISABLED canExecute false',
  JSON.stringify(m.crossSurfaceWave37(input)) === JSON.stringify(c)
  && !/\d+(\.\d+)?\s*%|guaranteed|bullish|bearish/i.test(JSON.stringify(c))
  && c.execution === 'DISABLED' && c.canExecute === false);
check('doc: four surfaces, UNVERIFIED, flags only, never summed named',
  (() => { const d = read('docs/WAVE37-CROSS-SURFACE-CROSSCHECK-2026-12-16.md');
    return d.includes('UNVERIFIED') && d.includes('F2-OPEN-1')
      && d.includes('never summed') && d.includes('DISABLED'); })());
check('no fetch during suite', fetchCalls === 0);
finish(report());
