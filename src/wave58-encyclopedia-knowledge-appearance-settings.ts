/* Wave58 (2026-12-16, base e95dee7): Encyclopedia /
 * Knowledge / Appearance / Settings census — composing
 * Wave44 verdict whole with Wave52 STAR/appearance/settings
 * depth on supplied honest input (absent = UNMEASURED,
 * never assumed), without changing either.
 * Encyclopedia: supplied-rows structural audit only, absent
 * rows UNMEASURED nulls, truth UNVERIFIED, F2-OPEN-1 flag
 * only (no new direct importer, flag never closed here).
 * Knowledge: gate never ALLOWED financial/settings, STAR
 * classifies/places/proposes, only Daniel's approval
 * creates canonical truth, Manasseh/Dan flag only no ruling.
 * Appearance: look-only — never canonical data, IDs,
 * taxonomy, provenance, verification, financial state,
 * permissions, authority, routing, credentials, execution;
 * forbidden keys dropped, export carries no media bytes.
 * Settings: Owner Lock authenticates/fails closed; Screen
 * Lock is display sleep only (OFF=request wake lock,
 * ON=release), preference is not wake-lock state, ACTIVE
 * only supported+held, Screen Lock never authenticates.
 * Execution DISABLED, runtime NOT_ACTIVATED, canExecute
 * false. Pure composition, fetches nothing. */
import {
  wave44Verdict, wave44Violations, type Wave44Input,
} from './wave44-encyclopedia-knowledge-appearance-settings-depth';
import {
  crosscheckWave52, wave52Violations, type Wave52Input,
} from './wave52-star-appearance-settings-depth';

export const WAVE58_EXECUTION = 'DISABLED' as const;
export const WAVE58_RUNTIME = 'NOT_ACTIVATED' as const;

export interface Wave58Input {
  encyclopedia?: Wave44Input;
  /** Supplied honest Wave52 input; absent = UNMEASURED. */
  starAppearanceSettings?: Wave52Input;
}

export interface Wave58Census {
  execution: 'DISABLED';
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
  encyclopedia: {
    state: string; total: number | null; truthState: 'UNVERIFIED';
    f2Open1: 'FLAG_ONLY_NOT_TOUCHED';
  };
  knowledge: {
    gateCells: number; allowedFinancial: number;
    allowedSettings: number; canonicalTruthCreated: false;
    manassehDan: 'FLAG_ONLY_NO_RULING';
  };
  appearance: {
    presetsTotal: number; lookOnly: true;
    wave52State: 'MEASURED_FROM_SUPPLIED_INPUT' | 'UNMEASURED_NO_INPUT_SUPPLIED';
    forbiddenKeysTravelled: number | null;
    exportHasMediaBytes: boolean | null;
  };
  settings: {
    ownerLockCombos: number; contradictions: number;
    screenNeverAuthenticates: true; absentInputFailsClosed: boolean;
    settings30Combos: number | null;
  };
  violations: string[];
  note: string;
}

export function wave58Census(input: Wave58Input = {}): Wave58Census {
  const w44 = wave44Verdict(input.encyclopedia ?? {});
  const w52 = input.starAppearanceSettings
    ? crosscheckWave52(input.starAppearanceSettings) : null;
  const violations: string[] = [
    ...wave44Violations(input.encyclopedia ?? {}).map((v) => `wave44:${v}`),
    ...(input.starAppearanceSettings
      ? wave52Violations(input.starAppearanceSettings).map((v) => `wave52:${v}`)
      : []),
  ];
  if (w44.knowledge.allowedFinancial !== 0) violations.push('knowledge-financial-allowed');
  if (w44.knowledge.allowedSettings !== 0) violations.push('knowledge-settings-allowed');
  if (w44.knowledge.canonicalTruthCreated !== false) violations.push('canonical-truth-created');
  if (w44.appearance.lookOnly !== true) violations.push('appearance-not-look-only');
  if (w52 && w52.lookOnly !== true) violations.push('wave52-not-look-only');
  if (w52 && w52.appearance30.importedSnapshotForbiddenKeys.length > 0)
    violations.push('forbidden-keys-travelled');
  if (w52 && w52.appearance30.exportHasMediaBytes) violations.push('export-media-bytes');
  if (!w44.settings.absentInputFailsClosed) violations.push('settings-absent-not-fail-closed');
  if (w44.encyclopedia.truthState !== 'UNVERIFIED') violations.push('encyclopedia-truth-promoted');
  return {
    execution: 'DISABLED', canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
    encyclopedia: {
      state: w44.encyclopedia.state, total: w44.encyclopedia.total,
      truthState: 'UNVERIFIED', f2Open1: 'FLAG_ONLY_NOT_TOUCHED',
    },
    knowledge: {
      gateCells: w44.knowledge.gateCells,
      allowedFinancial: w44.knowledge.allowedFinancial,
      allowedSettings: w44.knowledge.allowedSettings,
      canonicalTruthCreated: false,
      manassehDan: 'FLAG_ONLY_NO_RULING',
    },
    appearance: {
      presetsTotal: w44.appearance.presetsTotal, lookOnly: true,
      wave52State: w52 ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'UNMEASURED_NO_INPUT_SUPPLIED',
      forbiddenKeysTravelled: w52
        ? w52.appearance30.importedSnapshotForbiddenKeys.length : null,
      exportHasMediaBytes: w52 ? w52.appearance30.exportHasMediaBytes : null,
    },
    settings: {
      ownerLockCombos: w44.settings.ownerLockCombos,
      contradictions: w44.settings.contradictions,
      screenNeverAuthenticates: true,
      absentInputFailsClosed: w44.settings.absentInputFailsClosed,
      settings30Combos: w52 ? w52.settings30.combos : null,
    },
    violations,
    note: 'Census only: encyclopedia truth UNVERIFIED with F2-OPEN-1 flagged untouched, knowledge gate never allows financial/settings and STAR creates no canonical truth (Manasseh/Dan flag only), appearance look-only with forbidden keys dropped and no media bytes, Owner Lock fails closed while Screen Lock never authenticates. Execution DISABLED, runtime NOT_ACTIVATED.',
  };
}

export function wave58Violations(input: Wave58Input = {}): string[] {
  const c = wave58Census(input);
  const bad = [...c.violations];
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  return bad;
}
