/* Wave81 (2026-12-16, base 55a8f4f): Appearance depth honesty.
 * Composes Wave58 census + Wave52 appearance hardening +
 * Wave44 preset census on supplied honest input (absent =
 * UNMEASURED nulls, never assumed zero), none changed.
 * Appearance is look-only: it changes how MTI6 looks, never
 * what MTI6 is — never canonical data, IDs, taxonomy,
 * provenance, verification, financial state, permissions,
 * authority, routing, credentials, or execution. New here:
 * builtin + owner = presetsTotal rederived, forbidden keys
 * dropped = expected with none travelled, export carries no
 * media bytes and no builtin names, round-trip look equal,
 * hostile bundle named via composed leg. Execution
 * DISABLED, canExecute false, runtime NOT_ACTIVATED. Pure. */
import { wave58Census, wave58Violations, type Wave58Input } from './wave58-encyclopedia-knowledge-appearance-settings';
import { crosscheckWave52, wave52Violations } from './wave52-star-appearance-settings-depth';
import { wave44Verdict } from './wave44-encyclopedia-knowledge-appearance-settings-depth';
export const WAVE81_EXECUTION = 'DISABLED' as const;
export const WAVE81_RUNTIME = 'NOT_ACTIVATED' as const;
export type Wave81Input = Wave58Input;
export interface Wave81Depth {
  state: 'MEASURED_FROM_SUPPLIED_INPUT' | 'UNMEASURED_NO_INPUT_SUPPLIED';
  presetsTotal: number; builtin: number; owner: number; presetPartitionExact: boolean;
  forbiddenDropped: number | null; forbiddenExpected: number | null;
  forbiddenTravelled: number | null; exportHasMediaBytes: boolean | null;
  exportCarriesBuiltinNames: boolean | null; roundTripLookEqual: boolean | null;
  lookOnly: true; defects: string[]; flags: string[]; label: string;
  execution: 'DISABLED'; canExecute: false; runtimeActivation: 'NOT_ACTIVATED';
}
export function crosscheckWave81(input: Wave81Input = {}): Wave81Depth {
  const w58 = wave58Census(input);
  const w44 = wave44Verdict(input.encyclopedia ?? {});
  const w52 = input.starAppearanceSettings ? crosscheckWave52(input.starAppearanceSettings) : null;
  const defects: string[] = [...(w52 ? w52.defects : [])];
  const flags: string[] = [];
  const presetPartitionExact = w44.appearance.builtin + w44.appearance.owner === w44.appearance.presetsTotal
    && w58.appearance.presetsTotal === w44.appearance.presetsTotal;
  if (!presetPartitionExact) defects.push('W81_PRESET_PARTITION_BROKEN — builtin+owner must equal presetsTotal on both legs');
  if (w52) {
    const a = w52.appearance30;
    if (a.deepDroppedForbiddenKeys !== a.deepExpectedForbiddenKeys)
      defects.push(`W81_FORBIDDEN_DROP_MISMATCH — dropped ${a.deepDroppedForbiddenKeys} vs expected ${a.deepExpectedForbiddenKeys}`);
    if (a.importedSnapshotForbiddenKeys.length > 0)
      defects.push(`W81_FORBIDDEN_TRAVELLED — ${a.importedSnapshotForbiddenKeys.join(',')}`);
    if (a.exportHasMediaBytes) defects.push('W81_EXPORT_MEDIA_BYTES — export carries look only');
    if (a.exportCarriesBuiltinNames) defects.push('W81_EXPORT_BUILTIN_NAMES — export must not carry builtin identity');
    if (!a.roundTripLookEqual) defects.push('W81_ROUND_TRIP_LOOK_CHANGED — look must survive export/import unchanged');
    if (w52.lookOnly !== true || w58.appearance.lookOnly !== true) defects.push('W81_NOT_LOOK_ONLY');
  } else {
    flags.push('APPEARANCE_HARDENING_UNMEASURED — no Wave52 input supplied; nulls, never assumed zero');
  }
  return {
    state: w52 ? 'MEASURED_FROM_SUPPLIED_INPUT' : 'UNMEASURED_NO_INPUT_SUPPLIED',
    presetsTotal: w44.appearance.presetsTotal, builtin: w44.appearance.builtin, owner: w44.appearance.owner,
    presetPartitionExact,
    forbiddenDropped: w52 ? w52.appearance30.deepDroppedForbiddenKeys : null,
    forbiddenExpected: w52 ? w52.appearance30.deepExpectedForbiddenKeys : null,
    forbiddenTravelled: w52 ? w52.appearance30.importedSnapshotForbiddenKeys.length : null,
    exportHasMediaBytes: w52 ? w52.appearance30.exportHasMediaBytes : null,
    exportCarriesBuiltinNames: w52 ? w52.appearance30.exportCarriesBuiltinNames : null,
    roundTripLookEqual: w52 ? w52.appearance30.roundTripLookEqual : null,
    lookOnly: true, defects, flags,
    label: `WAVE81 APPEARANCE depth honesty — look-only, presets ${w44.appearance.builtin} builtin + ${w44.appearance.owner} owner = ${w44.appearance.presetsTotal}, hardening ${w52 ? `forbidden dropped ${w52.appearance30.deepDroppedForbiddenKeys}/${w52.appearance30.deepExpectedForbiddenKeys} none travelled, export no media bytes, round-trip equal` : 'UNMEASURED nulls'}`
      + (defects.length ? `; ${defects.length} defect(s)` : ''),
    execution: 'DISABLED', canExecute: false, runtimeActivation: 'NOT_ACTIVATED',
  };
}
export function wave81Violations(input: Wave81Input = {}): string[] {
  const c = crosscheckWave81(input);
  const bad = [...c.defects, ...wave58Violations(input).map((v) => `wave58:${v}`),
    ...(input.starAppearanceSettings ? wave52Violations(input.starAppearanceSettings).map((v) => `wave52:${v}`) : [])];
  if (c.lookOnly !== true) bad.push('not-look-only');
  if (c.execution !== 'DISABLED' || c.canExecute !== false) bad.push('execution-not-disabled');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') bad.push('runtime-activated');
  return [...new Set(bad)];
}
