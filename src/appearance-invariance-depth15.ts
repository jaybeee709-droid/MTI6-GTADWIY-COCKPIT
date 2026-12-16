/* Appearance Studio look-only invariance depth (Wave15 lane E).
 * Operation census over every built-in preset: apply is
 * idempotent (second apply diffs nothing), diff keys stay inside
 * the look allowlist and are symmetric, export->import round-trip (owner presets only;
 * builtins are excluded by design) preserves look while minting fresh ids, and the owner's media
 * + preset library survive by reference. Appearance changes how
 * MTI6 looks, never what MTI6 is: no canonical data, IDs,
 * taxonomy, provenance, permissions, routing, credentials, or
 * execution is read or written here. Pure; no DOM/storage. */
import {
  APPEARANCE_SNAPSHOT_KEYS, FORBIDDEN_PRESET_KEYS,
  applyPresetSnapshot, diffAppearance, exportPresetBundle,
  importPresetBundle, snapshotAppearance,
} from './appearance-studio';
import {
  builtinPresets, type AppearanceSettings,
} from './appearance';

export interface AppearanceOperationCensus {
  builtins: number;
  idempotentApplies: number;
  symmetricDiffs: number;
  roundTripPresets: number;
  roundTripLookPreserved: number;
  snapshotKeys: number;
  forbiddenKeys: number;
  allowlistForbiddenOverlap: number;
  note: string;
}

export function appearanceOperationCensus(
  current: AppearanceSettings,
): AppearanceOperationCensus {
  let idempotentApplies = 0;
  let symmetricDiffs = 0;
  for (const preset of builtinPresets()) {
    const once = applyPresetSnapshot(current, preset.snapshot);
    const twice = applyPresetSnapshot(once, preset.snapshot);
    if (diffAppearance(once, twice).length === 0) idempotentApplies += 1;
    const fwd = diffAppearance(current, once).map((d) => d.key).sort();
    const back = diffAppearance(once, current).map((d) => d.key).sort();
    if (JSON.stringify(fwd) === JSON.stringify(back)) symmetricDiffs += 1;
  }
  const bundle = exportPresetBundle(current.presets);
  const imported = importPresetBundle(bundle, [], {
    now: 0, makeId: (i) => `w15-roundtrip-${i}`,
  });
  const beforeLooks = current.presets.filter((p) => !p.builtin).map((p) =>
    JSON.stringify(snapshotAppearance(p.snapshot as AppearanceSettings))).sort();
  const afterLooks = imported.presets.map((p) =>
    JSON.stringify(snapshotAppearance(p.snapshot as AppearanceSettings))).sort();
  return {
    builtins: builtinPresets().length,
    idempotentApplies, symmetricDiffs,
    roundTripPresets: imported.presets.length,
    roundTripLookPreserved:
      JSON.stringify(beforeLooks) === JSON.stringify(afterLooks)
        ? imported.presets.length : 0,
    snapshotKeys: APPEARANCE_SNAPSHOT_KEYS.length,
    forbiddenKeys: FORBIDDEN_PRESET_KEYS.length,
    allowlistForbiddenOverlap: APPEARANCE_SNAPSHOT_KEYS
      .filter((k) => (FORBIDDEN_PRESET_KEYS as readonly string[]).includes(k)).length,
    note: 'Look only: preset operations preserve the owner library and carry no canonical, permission, routing, credential, or execution key.',
  };
}

export function appearanceDepth15Violations(
  current: AppearanceSettings,
): string[] {
  const bad: string[] = [];
  const before = JSON.stringify(current);
  const c = appearanceOperationCensus(current);
  if (c.idempotentApplies !== c.builtins) bad.push('apply-not-idempotent');
  if (c.symmetricDiffs !== c.builtins) bad.push('diff-not-symmetric');
  if (c.roundTripPresets !== current.presets.filter((p) => !p.builtin).length)
    bad.push('roundtrip-count-changed');
  if (c.roundTripLookPreserved !== current.presets.filter((p) => !p.builtin).length)
    bad.push('roundtrip-look-changed');
  if (c.allowlistForbiddenOverlap !== 0) bad.push('allowlist-overlaps-forbidden');
  for (const preset of builtinPresets()) {
    const applied = applyPresetSnapshot(current, preset.snapshot);
    if (applied.media !== current.media) bad.push(`${preset.id}:media-rewritten`);
    if (applied.presets !== current.presets) bad.push(`${preset.id}:presets-rewritten`);
    for (const d of diffAppearance(current, applied)) {
      if (!(APPEARANCE_SNAPSHOT_KEYS as readonly string[]).includes(d.key))
        bad.push(`${preset.id}:diff-non-look-${d.key}`);
    }
  }
  // Round-trip ids are freshly minted, never the owner's ids.
  const imported = importPresetBundle(
    exportPresetBundle(current.presets), [],
    { now: 0, makeId: (i) => `w15-roundtrip-${i}` });
  const ownerIds = new Set(current.presets.map((p) => p.id));
  if (imported.presets.some((p) => ownerIds.has(p.id)))
    bad.push('roundtrip-honoured-owner-id');
  if (JSON.stringify(current) !== before) bad.push('input-mutated');
  return bad;
}
