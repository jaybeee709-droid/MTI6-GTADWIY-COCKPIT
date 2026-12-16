// Wave83 STAR: classifier no-guess partition, roles proposed, no
// canonical truth, forged ALLOWED/hostile bundle named, flags only.
import { readFileSync } from 'node:fs'; import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0; globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0,60)}`); };
const { check, report } = makeChecks('wave83-star-depth-honesty');
const m = await loadBundled('src/wave83-star-depth-honesty.ts', 'w83');
const S = await loadBundled('src/appearance-studio.ts', 'w83-studio');
const E = await loadBundled('src/appearance.ts', 'w83-engine');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w83-kg');
const owner = { id: 'owner-1', name: 'Mine', createdAt: 2, snapshot: S.snapshotAppearance(E.DEFAULT_APPEARANCE) };
const cells = C.gateMatrix();
const honest = { starAppearanceSettings: { presets: [...E.builtinPresets(), owner], gateCells: cells,
  gateActors: [...new Set(cells.map((x) => x.actor))], gateDomains: [...new Set(cells.map((x) => x.domain))], gateFlags: C.gateMatrixCensus() } };
const c = m.crosscheckWave83(honest); console.log('wave83:', c.label);
check('violations empty honest', m.wave83Violations(honest).length === 0, m.wave83Violations(honest).join(','));
check('classifier partition exact no-guess', c.classifier.partitionExact && c.classifier.classified + c.classifier.unclassified === c.classifier.probes);
check('roles proposed, no canonical truth, governed not autonomous', c.roleCatalogueState === 'PROPOSED_NOT_ASSIGNED' && c.canonicalTruthCreated === false && c.label.includes('not autonomous'));
check('knowledge never ALLOWED, legs agree, look-only, screen never authenticates', c.knowledgeFinancialAllowed === 0 && c.knowledgeSettingsAllowed === 0 && c.legsAgree && c.lookOnly === true && c.screenNeverAuthenticates === true);
check('forged financial ALLOWED named', m.wave83Violations({ starAppearanceSettings: { ...honest.starAppearanceSettings,
  gateCells: cells.map((x) => x.domain === 'financialExecution' && x.actor === 'star' ? { ...x, verdict: 'ALLOWED' } : x) } })
  .some((v) => v.includes('financial-allowed')));
check('Manasseh flag only, envelope DISABLED/NOT_ACTIVATED, zero fetch', c.flags.some((f) => f.includes('MANASSEH')) && c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED' && fetchCalls === 0 && JSON.stringify(m.crosscheckWave83(honest)) === JSON.stringify(c));
check('doc records base + no canonical truth + DISABLED', (() => { const d = readFileSync(path.join(WORKTREE, 'docs/WAVE83-STAR-DEPTH-HONESTY-2026-12-16.md'), 'utf8'); return d.includes('55a8f4f') && d.includes('canonical truth') && d.includes('Execution **DISABLED**'); })());
finish(report());
