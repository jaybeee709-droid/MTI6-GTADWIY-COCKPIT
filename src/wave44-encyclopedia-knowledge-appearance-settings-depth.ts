/* Wave 44 (2026-12-16, base 3f35e5f): Encyclopedia /
 * Knowledge / Appearance / Settings depth — one verdict
 * joining the Wave39 crosscheck with encyclopedia structural
 * audit, appearance invariance census, and settings lock
 * census, without changing any of them.
 *
 * Encyclopedia: structural audit over caller-supplied rows
 * only (no new direct importer — F2-OPEN-1 stays a flag);
 * absent rows are UNMEASURED, never a zero census; truth
 * stays UNVERIFIED. Knowledge gate: financial/settings never
 * ALLOWED; STAR classifies/places/proposes, only Daniel's
 * approval creates canonical truth; Manasseh/Dan is a flag
 * only, no ruling taken here. Appearance: look-only —
 * never canonical data, IDs, taxonomy, provenance,
 * verification, financial state, permissions, authority,
 * routing, credentials, or execution. Settings: Owner Lock
 * authenticates and fails closed; Screen Lock is display
 * sleep only (OFF = request wake lock, ON = release it),
 * preference is not wake-lock state, and it never
 * authenticates. Execution DISABLED, runtime
 * NOT_ACTIVATED, canExecute false. Pure composition. */
import { builtinPresets, DEFAULT_APPEARANCE } from './appearance';
import {
  appearanceInvarianceViolations, presetLibraryCensus,
} from './appearance-invariance';
import {
  auditEncyclopediaRows, type EncyclopediaRowLike,
} from './encyclopedia-integrity-depth';
import {
  gateMatrix, gateMatrixCensus, gateMatrixViolations,
} from './knowledge-gate-census';
import {
  ownerLockInputCensus, settingsLockLines,
} from './settings-lock-honesty';
import {
  crosscheckWave39, wave39Violations,
} from './wave39-appearance-settings-star-knowledge-depth';

export const WAVE44_EXECUTION = 'DISABLED' as const;
export const WAVE44_RUNTIME = 'NOT_ACTIVATED' as const;

export interface Wave44Input {
  encyclopediaRows?: readonly EncyclopediaRowLike[];
  encyclopediaDeclaredTotal?: number;
  encyclopediaLevels?: readonly string[];
}

export interface Wave44Verdict {
  execution: 'DISABLED';
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
  encyclopedia: {
    state: 'MEASURED_FROM_SUPPLIED_ROWS' | 'UNMEASURED_NO_ROWS_SUPPLIED';
    total: number | null; declaredTotal: number | null;
    duplicateIds: number | null; orphanIds: number | null;
    cycleIds: number | null; truthState: 'UNVERIFIED';
    f2Open1: 'FLAG_ONLY_NOT_TOUCHED';
  };
  knowledge: {
    gateCells: number; actors: number; domains: number;
    allowedFinancial: number; allowedSettings: number;
    classifierProbes: number; classifierUnclassified: number;
    canonicalTruthCreated: false; manassehDan: 'FLAG_ONLY_NO_RULING';
  };
  appearance: {
    presetsTotal: number; builtin: number; owner: number;
    duplicateLooks: number; lookOnly: true;
  };
  settings: {
    ownerLockCombos: number; contradictions: number;
    screenNeverAuthenticates: true;
    absentInputFailsClosed: boolean;
  };
  violations: string[];
  note: string;
}

export function wave44Verdict(input: Wave44Input = {}): Wave44Verdict {
  const presets = builtinPresets();
  const cells = gateMatrix();
  const census = gateMatrixCensus();
  const actors = [...new Set(cells.map((c) => c.actor))];
  const domains = [...new Set(cells.map((c) => c.domain))];
  const honest = {
    presets, gateCells: cells, gateActors: actors,
    gateDomains: domains, gateFlags: census,
  };
  const w39 = crosscheckWave39(honest);
  const violations: string[] = [
    ...wave39Violations(honest).map((v) => `wave39:${v}`),
    ...gateMatrixViolations().map((v) => `gate:${v}`),
    ...appearanceInvarianceViolations(DEFAULT_APPEARANCE)
      .map((v) => `appearance-invariance:${v}`),
  ];
  const lib = presetLibraryCensus(presets);
  if (lib.builtin + lib.owner !== lib.total)
    violations.push('appearance-preset-partition');
  if (w39.gate.allowedFinancial.length !== 0)
    violations.push('knowledge-financial-allowed');
  if (w39.gate.allowedSettings.length !== 0)
    violations.push('knowledge-settings-allowed');
  if (w39.classifier.canonicalTruthCreated !== false)
    violations.push('classifier-canonical-truth');

  let encyclopedia: Wave44Verdict['encyclopedia'] = {
    state: 'UNMEASURED_NO_ROWS_SUPPLIED', total: null,
    declaredTotal: null, duplicateIds: null, orphanIds: null,
    cycleIds: null, truthState: 'UNVERIFIED',
    f2Open1: 'FLAG_ONLY_NOT_TOUCHED',
  };
  if (input.encyclopediaRows) {
    const declared = input.encyclopediaDeclaredTotal
      ?? input.encyclopediaRows.length;
    const levels = input.encyclopediaLevels ?? [];
    const audit = auditEncyclopediaRows(
      input.encyclopediaRows, declared, levels);
    /* Structural defects named from the audit itself; the
     * 2784-pinned checker is for the full corpus, not fixtures. */
    if (audit.total !== audit.declaredTotal)
      violations.push('encyclopedia:total-vs-declared');
    if (audit.duplicateIds.length) violations.push('encyclopedia:duplicate-ids');
    if (audit.orphanIds.length) violations.push('encyclopedia:orphan-ids');
    if (audit.cycleIds.length) violations.push('encyclopedia:cycle-ids');
    if (audit.selfParentIds.length) violations.push('encyclopedia:self-parent');
    const levelSum = Object.values(audit.byLevel).reduce((a, b) => a + b, 0);
    if (levelSum !== audit.total) violations.push('encyclopedia-level-partition');
    if (audit.definitionsPresent + audit.definitionsMissing !== audit.total)
      violations.push('encyclopedia-definition-partition');
    encyclopedia = {
      state: 'MEASURED_FROM_SUPPLIED_ROWS', total: audit.total,
      declaredTotal: audit.declaredTotal,
      duplicateIds: audit.duplicateIds.length,
      orphanIds: audit.orphanIds.length,
      cycleIds: audit.cycleIds.length,
      truthState: 'UNVERIFIED', f2Open1: 'FLAG_ONLY_NOT_TOUCHED',
    };
  }

  const lockCensus = ownerLockInputCensus();
  const absent = settingsLockLines(null, null);
  const absentFailsClosed = /UNKNOWN/.test(absent.ownerLock)
    && /never open by default/.test(absent.ownerLock);
  if (!absentFailsClosed) violations.push('settings-absent-not-fail-closed');

  return {
    execution: 'DISABLED', canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
    encyclopedia,
    knowledge: {
      gateCells: w39.gate.cells, actors: actors.length,
      domains: domains.length,
      allowedFinancial: w39.gate.allowedFinancial.length,
      allowedSettings: w39.gate.allowedSettings.length,
      classifierProbes: w39.classifier.probes,
      classifierUnclassified: w39.classifier.unclassified,
      canonicalTruthCreated: false,
      manassehDan: 'FLAG_ONLY_NO_RULING',
    },
    appearance: {
      presetsTotal: lib.total, builtin: lib.builtin, owner: lib.owner,
      duplicateLooks: lib.duplicateLooks, lookOnly: true,
    },
    settings: {
      ownerLockCombos: lockCensus.total,
      contradictions: lockCensus.contradictory,
      screenNeverAuthenticates: true,
      absentInputFailsClosed: absentFailsClosed,
    },
    violations,
    note: 'Depth verdict only: encyclopedia structure audited from supplied rows with truth UNVERIFIED and F2-OPEN-1 flagged untouched, knowledge gate never allows financial/settings and STAR creates no canonical truth, appearance is look-only, Owner Lock fails closed while Screen Lock never authenticates. Execution DISABLED, runtime NOT_ACTIVATED.',
  };
}

export function wave44Violations(input: Wave44Input = {}): string[] {
  return wave44Verdict(input).violations;
}
