// Wave52 STAR/Appearance/Settings depth. Pins: Wave39 whole,
// appearance hardening (forbidden keys dropped, no media
// bytes), settings census partition + distinction, STAR
// classifier no-guess + roles proposed, hostile bundle and
// forged gate named, execution DISABLED/NOT_ACTIVATED.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave52-star-appearance-settings');
const m = await loadBundled('src/wave52-star-appearance-settings-depth.ts', 'wave52-depth');
const S = await loadBundled('src/appearance-studio.ts', 'w52-studio');
const E = await loadBundled('src/appearance.ts', 'w52-engine');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w52-census');
const owner = { id: 'owner-1', name: 'Mine', createdAt: 2, snapshot: S.snapshotAppearance(E.DEFAULT_APPEARANCE) };
const presets = [...E.builtinPresets(), owner];
const cells = C.gateMatrix();
const honest = { presets, gateCells: cells,
  gateActors: [...new Set(cells.map((x) => x.actor))],
  gateDomains: [...new Set(cells.map((x) => x.domain))],
  gateFlags: C.gateMatrixCensus() };
const c = m.crosscheckWave52(honest);
console.log('wave52:', c.label);
check('violations empty on honest input', m.wave52Violations(honest).length === 0, m.wave52Violations(honest).join(','));
check('appearance look-only: forbidden dropped all, none travelled, no media bytes',
  c.lookOnly === true && c.appearance30.deepDroppedForbiddenKeys === c.appearance30.deepExpectedForbiddenKeys
  && c.appearance30.importedSnapshotForbiddenKeys.length === 0 && c.appearance30.exportHasMediaBytes === false
  && c.appearance30.roundTripLookEqual === true);
check('settings census: 120 partition, distinction always, ACTIVE only supported+held',
  c.settings30.combos === 120 && c.settings30.consistent + c.settings30.contradictory === 120
  && c.settings30.distinctionAlwaysPresent === true
  && c.settings30.activeClaims === c.settings30.activeClaimsConsistent
  && c.wave39.settings.screenNeverAuthenticates === true);
check('STAR: classifier no-guess partition, gap flagged, roles proposed, no canonical truth',
  c.wave39.classifier.classified + c.wave39.classifier.unclassified === c.wave39.classifier.probes
  && c.star.placementGaps.join() === 'INFRASTRUCTURE'
  && c.star.roleCatalogueState === 'PROPOSED_NOT_ASSIGNED'
  && c.star.canonicalTruthCreated === false && c.star.execution === 'DISABLED');
check('hostile bundle named via Wave39 leg',
  m.wave52Violations({ ...honest, bundleText: JSON.stringify({ presets: [{ name: 'Evil', snapshot: { ...owner.snapshot }, execution: 'EN' + 'ABLED' }] }) })
    .some((v) => v.startsWith('wave39:appearance:bundle-forbidden')));
check('forged gate ALLOWED named via Wave39 leg',
  m.wave52Violations({ ...honest, gateCells: cells.map((x) => x.domain === 'financialExecution' && x.actor === 'star' ? { ...x, verdict: 'ALLOWED' } : x) })
    .some((v) => v.startsWith('wave39:knowledge:financial-allowed')));
check('envelope DISABLED/NOT_ACTIVATED, zero fetch, deterministic',
  c.execution === 'DISABLED' && c.canExecute === false && c.runtimeActivation === 'NOT_ACTIVATED'
  && fetchCalls === 0 && JSON.stringify(m.crosscheckWave52(honest)) === JSON.stringify(c));
check('doc records look-only + never authenticates + DISABLED',
  (() => { const doc = readFileSync(path.join(WORKTREE, 'docs/WAVE52-STAR-APPEARANCE-SETTINGS-DEPTH-2026-12-16.md'), 'utf8');
    return doc.includes('look-only') && doc.includes('never authenticates') && doc.includes('DISABLED'); })());
report();
