/* Wave58 Encyclopedia/Knowledge/Appearance/Settings census. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave58-encyclopedia-knowledge-appearance-settings');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave58-encyclopedia-knowledge-appearance-settings.ts', 'w58');
const S = await loadBundled('src/appearance-studio.ts', 'w58-studio');
const E = await loadBundled('src/appearance.ts', 'w58-engine');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w58-census');
const owner = { id: 'owner-1', name: 'Mine', createdAt: 2, snapshot: S.snapshotAppearance(E.DEFAULT_APPEARANCE) };
const cells = C.gateMatrix();
const honest = { presets: [...E.builtinPresets(), owner], gateCells: cells,
  gateActors: [...new Set(cells.map((x) => x.actor))],
  gateDomains: [...new Set(cells.map((x) => x.domain))],
  gateFlags: C.gateMatrixCensus() };
const rows = [
  { id: 'root', title: 'Root', level: 'L0', parent: '', definition: 'd' },
  { id: 'child', title: 'Child', level: 'L1', parent: 'root', definition: 'd' },
];
const v = m.wave58Census({
  encyclopedia: { encyclopediaRows: rows, encyclopediaDeclaredTotal: 2, encyclopediaLevels: ['L0', 'L1'] },
  starAppearanceSettings: honest,
});
check('encyclopedia supplied measured, truth UNVERIFIED, F2 flag only',
  v.encyclopedia.state === 'MEASURED_FROM_SUPPLIED_ROWS' && v.encyclopedia.total === 2
  && v.encyclopedia.truthState === 'UNVERIFIED'
  && v.encyclopedia.f2Open1 === 'FLAG_ONLY_NOT_TOUCHED');
check('absent input UNMEASURED nulls, never zero census',
  (() => { const a = m.wave58Census(); return a.encyclopedia.total === null
    && a.appearance.wave52State === 'UNMEASURED_NO_INPUT_SUPPLIED'
    && a.appearance.forbiddenKeysTravelled === null
    && a.settings.settings30Combos === null; })());
check('knowledge gate never ALLOWED financial/settings, no canonical truth, Manasseh flag only',
  v.knowledge.allowedFinancial === 0 && v.knowledge.allowedSettings === 0
  && v.knowledge.canonicalTruthCreated === false
  && v.knowledge.manassehDan === 'FLAG_ONLY_NO_RULING' && v.knowledge.gateCells > 0);
check('appearance look-only, forbidden keys 0 travelled, no media bytes',
  v.appearance.lookOnly === true && v.appearance.forbiddenKeysTravelled === 0
  && v.appearance.exportHasMediaBytes === false && v.appearance.presetsTotal > 0);
check('settings: owner lock fails closed, screen never authenticates, census 120',
  v.settings.absentInputFailsClosed === true
  && v.settings.screenNeverAuthenticates === true
  && v.settings.settings30Combos === 120);
check('violations empty, DISABLED/NOT_ACTIVATED, no fetch, doc honest',
  v.violations.length === 0 && v.execution === 'DISABLED'
  && v.runtimeActivation === 'NOT_ACTIVATED' && v.canExecute === false
  && fetchCalls === 0
  && read('docs/WAVE58-ENCYCLOPEDIA-KNOWLEDGE-APPEARANCE-SETTINGS-2026-12-16.md').includes('e95dee7'),
  v.violations.join(','));
finish(report());
