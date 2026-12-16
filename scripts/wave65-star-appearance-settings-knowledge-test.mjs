// Wave65 STAR/Appearance/Settings/Knowledge depth. Pins:
// Wave52+Wave44 whole and agreeing, look-only, Screen Lock
// never authenticates, classifier no-guess, knowledge
// financial/settings never ALLOWED, encyclopedia UNVERIFIED
// (UNMEASURED without rows), hostile/forged inputs named,
// execution DISABLED/NOT_ACTIVATED, no fetch.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE fetch ${String(a[0]).slice(0, 60)}`); };
const { check, report } = makeChecks('wave65-star-appearance-settings-knowledge');
const m = await loadBundled('src/wave65-star-appearance-settings-knowledge-depth.ts', 'wave65-depth');
const S = await loadBundled('src/appearance-studio.ts', 'w65-studio');
const E = await loadBundled('src/appearance.ts', 'w65-engine');
const C = await loadBundled('packages/knowledge-data/src/knowledge-gate-census.ts', 'w65-census');
const owner = { id: 'owner-1', name: 'Mine', createdAt: 2, snapshot: S.snapshotAppearance(E.DEFAULT_APPEARANCE) };
const presets = [...E.builtinPresets(), owner];
const cells = C.gateMatrix();
const honest = { starAppearanceSettings: { presets, gateCells: cells,
  gateActors: [...new Set(cells.map((x) => x.actor))],
  gateDomains: [...new Set(cells.map((x) => x.domain))],
  gateFlags: C.gateMatrixCensus() } };
const c = m.crosscheckWave65(honest);
console.log('wave65:', c.label);
check('violations empty on honest input', m.wave65Violations(honest).length === 0, m.wave65Violations(honest).join(','));
check('legs agree: look-only both, screen never authenticates both, classifier partition exact',
  c.agreement.agrees === true && c.agreement.lookOnlyBoth === true
  && c.agreement.screenNeverAuthenticatesBoth === true
  && c.agreement.classifierPartitionExact === true && c.defects.length === 0);
check('appearance hardening: forbidden dropped all, none travelled, no media bytes, round-trip equal',
  c.wave52.appearance30.deepDroppedForbiddenKeys === c.wave52.appearance30.deepExpectedForbiddenKeys
  && c.wave52.appearance30.importedSnapshotForbiddenKeys.length === 0
  && c.wave52.appearance30.exportHasMediaBytes === false
  && c.wave52.appearance30.roundTripLookEqual === true
  && c.wave44.appearance.builtin + c.wave44.appearance.owner === c.wave44.appearance.presetsTotal);
check('settings: 120 partition, ACTIVE only supported+held, owner lock fails closed',
  c.wave52.settings30.combos === 120
  && c.wave52.settings30.consistent + c.wave52.settings30.contradictory === 120
  && c.wave52.settings30.activeClaims === c.wave52.settings30.activeClaimsConsistent
  && c.wave44.settings.absentInputFailsClosed === true);
check('STAR/knowledge: no canonical truth, roles proposed, financial/settings never ALLOWED',
  c.wave52.star.canonicalTruthCreated === false
  && c.wave52.star.roleCatalogueState === 'PROPOSED_NOT_ASSIGNED'
  && c.agreement.knowledgeFinancialAllowed === 0
  && c.agreement.knowledgeSettingsAllowed === 0
  && c.wave44.knowledge.manassehDan === 'FLAG_ONLY_NO_RULING');
check('encyclopedia absent rows UNMEASURED (never zero), truth UNVERIFIED, F2 flag only',
  c.wave44.encyclopedia.state === 'UNMEASURED_NO_ROWS_SUPPLIED'
  && c.wave44.encyclopedia.total === null
  && c.wave44.encyclopedia.truthState === 'UNVERIFIED'
  && c.wave44.encyclopedia.f2Open1 === 'FLAG_ONLY_NOT_TOUCHED'
  && c.flags.some((f) => f.includes('ENCYCLOPEDIA_UNMEASURED')));
check('hostile bundle named via Wave52 leg',
  m.wave65Violations({ starAppearanceSettings: { ...honest.starAppearanceSettings,
      bundleText: JSON.stringify({ presets: [{ name: 'Evil', snapshot: { ...owner.snapshot }, execution: 'EN' + 'ABLED' }] }) } })
    .some((v) => v.startsWith('wave52:wave39:appearance:bundle-forbidden')));
check('forged gate ALLOWED named via Wave52 leg',
  m.wave65Violations({ starAppearanceSettings: { ...honest.starAppearanceSettings,
      gateCells: cells.map((x) => x.domain === 'financialExecution' && x.actor === 'star' ? { ...x, verdict: 'ALLOWED' } : x) } })
    .some((v) => v.startsWith('wave52:wave39:knowledge:financial-allowed')));
check('envelope DISABLED/NOT_ACTIVATED, zero fetch, deterministic',
  c.execution === 'DISABLED' && c.canExecute === false
  && c.runtimeActivation === 'NOT_ACTIVATED' && c.lookOnly === true
  && m.WAVE65_EXECUTION === 'DISABLED' && m.WAVE65_RUNTIME === 'NOT_ACTIVATED'
  && fetchCalls === 0 && JSON.stringify(m.crosscheckWave65(honest)) === JSON.stringify(c));
check('doc records base + look-only + never authenticates + DISABLED',
  (() => { const doc = readFileSync(path.join(WORKTREE, 'docs/WAVE65-STAR-APPEARANCE-SETTINGS-KNOWLEDGE-2026-12-16.md'), 'utf8');
    return doc.includes('e95dee7') && doc.includes('look-only')
      && doc.includes('never authenticates') && doc.includes('Execution **DISABLED**'); })());
finish(report());
