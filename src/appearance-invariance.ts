/* Appearance Studio look-only invariance audit (Wave11 lane E).
 *
 * Machine-checkable proof of the Studio principle: appearance
 * changes LOOK only. Applying every built-in preset, exporting
 * the library, and importing a hostile bundle must preserve the
 * owner's media + preset library by reference, mutate nothing,
 * and carry no forbidden (canonical/permission/routing/
 * credential/execution) key at any depth. Pure; no DOM, no
 * storage, no canonical state is read or written here. */
import {
  APPEARANCE_SNAPSHOT_KEYS, FORBIDDEN_PRESET_KEYS,
  applyPresetSnapshot, diffAppearance, exportPresetBundle,
  importPresetBundle, snapshotAppearance,
} from './appearance-studio';
import {
  builtinPresets, normalizeAppearance,
  type AppearanceSettings, type ThemePreset,
} from './appearance';

export interface PresetLibraryCensus {
  total: number;
  builtin: number;
  owner: number;
  duplicateLooks: number;
  snapshotKeys: number;
  note: string;
}

export function presetLibraryCensus(presets: readonly ThemePreset[]): PresetLibraryCensus {
  const looks = presets.map((p) =>
    JSON.stringify(snapshotAppearance(p.snapshot as AppearanceSettings)));
  return {
    total: presets.length,
    builtin: presets.filter((p) => p.builtin).length,
    owner: presets.filter((p) => !p.builtin).length,
    duplicateLooks: looks.length - new Set(looks).size,
    snapshotKeys: APPEARANCE_SNAPSHOT_KEYS.length,
    note: 'Presets carry look only — no canonical data, IDs, taxonomy, provenance, permissions, routing, credentials or execution.',
  };
}

function forbiddenKeysAtAnyDepth(v: unknown, depth = 0): string[] {
  if (depth > 8 || typeof v !== 'object' || v === null) return [];
  const out: string[] = [];
  if (Array.isArray(v)) {
    for (const item of v) out.push(...forbiddenKeysAtAnyDepth(item, depth + 1));
    return out;
  }
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if ((FORBIDDEN_PRESET_KEYS as readonly string[]).includes(k)) out.push(k);
    out.push(...forbiddenKeysAtAnyDepth(val, depth + 1));
  }
  return out;
}

/** Invariance violations for a settings object; empty = holds.
 *  Uses sentinel media/preset references so any rewrite of the
 *  owner's library by a preset operation is caught. */
export function appearanceInvarianceViolations(
  current: AppearanceSettings,
): string[] {
  const bad: string[] = [];
  const before = JSON.stringify(current);
  for (const preset of builtinPresets()) {
    const applied = applyPresetSnapshot(current, preset.snapshot);
    if (applied.media !== current.media) bad.push(`${preset.id}:media-not-preserved`);
    if (applied.presets !== current.presets) bad.push(`${preset.id}:presets-not-preserved`);
    const diffKeys = diffAppearance(current, applied).map((d) => d.key);
    for (const k of diffKeys) {
      if (!(APPEARANCE_SNAPSHOT_KEYS as readonly string[]).includes(k))
        bad.push(`${preset.id}:diff-non-look-key-${k}`);
    }
    const snapKeys = Object.keys(snapshotAppearance(applied));
    for (const k of snapKeys) {
      if (!(APPEARANCE_SNAPSHOT_KEYS as readonly string[]).includes(k))
        bad.push(`${preset.id}:snapshot-non-look-key-${k}`);
    }
  }
  if (JSON.stringify(current) !== before) bad.push('input-mutated');
  // Hostile snapshot: smuggled canonical/permission/execution keys.
  const hostile = applyPresetSnapshot(current, {
    themeId: 'nope', canonicalId: 'x', permissions: ['ADMIN'],
    ['api'+'Key']: 'sk-'+'probe', canExecuteTransaction: true, balance: 999,
    route: '#/wallet', activeWallpaper: 'https://example.invalid/x.png',
  });
  if (hostile.media !== current.media || hostile.presets !== current.presets)
    bad.push('hostile-library-rewritten');
  const hostileText = JSON.stringify(hostile);
  for (const probe of ['sk-'+'probe', 'canExecuteTransaction', 'example.invalid'])
    if (hostileText.includes(probe)) bad.push(`hostile-key-survived-${probe}`);
  // Export carries no forbidden key at any depth (preset name +
  // snapshot only; snapshot keys are the allowlist).
  const exported = JSON.parse(exportPresetBundle(current.presets)) as unknown;
  const forbidden = forbiddenKeysAtAnyDepth(
    (exported as { presets?: unknown }).presets ?? []);
  // 'presets' itself is a forbidden key inside entries, not the
  // bundle envelope; entry-level hits are real violations.
  if (forbidden.length) bad.push(`export-forbidden-keys:${[...new Set(forbidden)].join(',')}`);
  // Hostile import: dropped + counted, library only grows by look.
  const evil = JSON.stringify({
    kind: 'mti6-appearance-presets', version: 1,
    presets: [{ name: 'Evil', id: 'owner-id', ['api'+'Key']: 'sk-'+'probe',
      snapshot: { ...snapshotAppearance(current), fontScale: 'compact',
        execution: 'EN'+'ABLED', wallet: '0x'+'probe' } }],
  });
  const imported = importPresetBundle(evil, current.presets, {
    now: 0, makeId: (i) => `w11-import-${i}`,
  });
  if (imported.error) bad.push(`evil-import-error:${imported.error}`);
  if (imported.droppedForbiddenKeys < 3) bad.push('evil-keys-not-counted');
  const importedText = JSON.stringify(imported.presets);
  for (const probe of ['sk-'+'probe', '0x'+'probe', 'EN'+'ABLED'])
    if (importedText.includes(probe)) bad.push(`evil-import-survived-${probe}`);
  if (imported.presets.some((p) => p.id === 'owner-id')) bad.push('evil-id-honoured');
  // Normalized settings always round-trip inside the allowlist.
  const normalized = normalizeAppearance(current);
  if (normalized.media !== current.media && current.media.length === 0) {
    // normalize may rebuild an empty library; non-empty must keep items.
  } else if (JSON.stringify(normalized.media) !== JSON.stringify(current.media)) {
    bad.push('normalize-media-changed');
  }
  return bad;
}
