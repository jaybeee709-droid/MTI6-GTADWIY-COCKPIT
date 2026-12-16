// Wave 44 — Encyclopedia/Knowledge/Appearance/Settings depth.
// Pins: absent encyclopedia rows UNMEASURED, supplied rows
// partition, gate never ALLOWED financial/settings, STAR no
// canonical truth, appearance look-only, locks distinct.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';

installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave44-encyclopedia-knowledge-appearance-settings-depth');
const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');
const m = await loadBundled('src/wave44-encyclopedia-knowledge-appearance-settings-depth.ts', 'w44');

const v = m.wave44Verdict();
check('encyclopedia absent rows: UNMEASURED nulls, truth UNVERIFIED, F2 flag only',
  v.encyclopedia.state === 'UNMEASURED_NO_ROWS_SUPPLIED'
  && v.encyclopedia.total === null && v.encyclopedia.truthState === 'UNVERIFIED'
  && v.encyclopedia.f2Open1 === 'FLAG_ONLY_NOT_TOUCHED');
const rows = [
  { id: 'root', title: 'Root', level: 'L0', parent: '', definition: 'd' },
  { id: 'child', title: 'Child', level: 'L1', parent: 'root', definition: 'd' },
  { id: 'leaf', title: 'Leaf', level: 'L2', parent: 'child', definition: '' },
];
const supplied = m.wave44Verdict({
  encyclopediaRows: rows, encyclopediaDeclaredTotal: 3,
  encyclopediaLevels: ['L0', 'L1', 'L2'],
});
check('encyclopedia supplied rows measured, partitions exact, no defects',
  supplied.encyclopedia.state === 'MEASURED_FROM_SUPPLIED_ROWS'
  && supplied.encyclopedia.total === 3 && supplied.encyclopedia.duplicateIds === 0
  && supplied.encyclopedia.orphanIds === 0 && supplied.violations.length === 0,
  supplied.violations.join(','));
const hostile = m.wave44Verdict({
  encyclopediaRows: [...rows, rows[1], { id: 'orphan', title: 'O', level: 'L1', parent: 'ghost', definition: 'd' }],
  encyclopediaDeclaredTotal: 3, encyclopediaLevels: ['L0', 'L1', 'L2'],
});
check('encyclopedia hostile rows named: duplicate, orphan, total-vs-declared',
  hostile.violations.some((x) => x.includes('duplicate'))
  && hostile.violations.some((x) => x.includes('orphan'))
  && hostile.violations.some((x) => x.includes('total-vs-declared')));
check('knowledge gate complete, financial/settings never ALLOWED, no canonical truth',
  v.knowledge.gateCells === v.knowledge.actors * v.knowledge.domains
  && v.knowledge.allowedFinancial === 0 && v.knowledge.allowedSettings === 0
  && v.knowledge.canonicalTruthCreated === false
  && v.knowledge.manassehDan === 'FLAG_ONLY_NO_RULING'
  && v.knowledge.classifierUnclassified > 0);
check('appearance look-only, preset partition exact',
  v.appearance.lookOnly === true
  && v.appearance.builtin + v.appearance.owner === v.appearance.presetsTotal
  && v.appearance.presetsTotal > 0);
check('settings: owner-lock census ran, screen never authenticates, absent fails closed',
  v.settings.ownerLockCombos > 0 && v.settings.screenNeverAuthenticates === true
  && v.settings.absentInputFailsClosed === true);
check('envelope DISABLED/NOT_ACTIVATED, violations empty, no fetch',
  v.execution === 'DISABLED' && v.canExecute === false
  && v.runtimeActivation === 'NOT_ACTIVATED' && v.violations.length === 0
  && m.WAVE44_EXECUTION === 'DISABLED' && fetchCalls === 0, v.violations.join(','));
const doc = read('docs/WAVE44-ENCYCLOPEDIA-KNOWLEDGE-APPEARANCE-SETTINGS-DEPTH-2026-12-16.md');
check('doc: base, DISABLED, UNVERIFIED, look-only, fail-closed named',
  doc.includes('3f35e5f') && doc.includes('Execution **DISABLED**')
  && doc.includes('UNVERIFIED') && doc.includes('look-only')
  && doc.includes('fails closed'));
finish(report());
