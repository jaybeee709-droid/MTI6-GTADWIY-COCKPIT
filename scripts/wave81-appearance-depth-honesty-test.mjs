// Wave81 Appearance: look-only, preset partition, forbidden dropped
// none travelled, no media bytes, hostile bundle, absent UNMEASURED.
import { readFileSync } from 'node:fs'; import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0; globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0,60)}`); };
const { check, report } = makeChecks('wave81-appearance-depth-honesty');
const m = await loadBundled('src/wave81-appearance-depth-honesty.ts', 'w81');
const S = await loadBundled('src/appearance-studio.ts', 'w81-studio');
const E = await loadBundled('src/appearance.ts', 'w81-engine');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w81-kg');
const owner = { id: 'owner-1', name: 'Mine', createdAt: 2, snapshot: S.snapshotAppearance(E.DEFAULT_APPEARANCE) };
const cells = C.gateMatrix();
const honest = { starAppearanceSettings: { presets: [...E.builtinPresets(), owner], gateCells: cells,
  gateActors: [...new Set(cells.map((x) => x.actor))], gateDomains: [...new Set(cells.map((x) => x.domain))], gateFlags: C.gateMatrixCensus() } };
const c = m.crosscheckWave81(honest); console.log('wave81:', c.label);
check('violations empty honest', m.wave81Violations(honest).length === 0, m.wave81Violations(honest).join(','));
check('preset partition builtin+owner=total, look-only', c.presetPartitionExact && c.builtin + c.owner === c.presetsTotal && c.lookOnly === true);
check('forbidden dropped all, none travelled, no media/builtin names, round-trip equal',
  c.forbiddenDropped === c.forbiddenExpected && c.forbiddenTravelled === 0 && c.exportHasMediaBytes === false && c.exportCarriesBuiltinNames === false && c.roundTripLookEqual === true);
check('absent input UNMEASURED nulls, never zero', (() => { const a = m.crosscheckWave81(); return a.state === 'UNMEASURED_NO_INPUT_SUPPLIED' && a.forbiddenTravelled === null && a.exportHasMediaBytes === null && a.flags.some((f) => f.includes('UNMEASURED')); })());
check('hostile bundle named via composed leg', m.wave81Violations({ starAppearanceSettings: { ...honest.starAppearanceSettings,
  bundleText: JSON.stringify({ presets: [{ name: 'Evil', snapshot: { ...owner.snapshot }, execution: 'EN' + 'ABLED' }] }) } })
  .some((v) => v.includes('bundle-forbidden')));
check('envelope DISABLED/NOT_ACTIVATED, zero fetch, deterministic', c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED' && fetchCalls === 0 && JSON.stringify(m.crosscheckWave81(honest)) === JSON.stringify(c));
check('doc records base + look-only + DISABLED', (() => { const d = readFileSync(path.join(WORKTREE, 'docs/WAVE81-APPEARANCE-DEPTH-HONESTY-2026-12-16.md'), 'utf8'); return d.includes('55a8f4f') && d.includes('look-only') && d.includes('Execution **DISABLED**'); })());
finish(report());
