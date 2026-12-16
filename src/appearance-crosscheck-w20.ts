/* Appearance Studio cross-check depth (Wave20, 2026-12-15).
 * Audits a preset library + its exported bundle text as data:
 * duplicate ids / normalized names, snapshot keys outside the
 * look-only allowlist, forbidden keys at any depth in the
 * bundle, media bytes in the export. Look only — appearance
 * never carries canonical data, permissions, routing,
 * credentials or execution. Pure; no DOM, no storage. */
import {
  APPEARANCE_SNAPSHOT_KEYS, FORBIDDEN_PRESET_KEYS, exportPresetBundle,
} from './appearance-studio';
import type { ThemePreset } from './appearance';

export interface AppearanceCrosscheck {
  total: number; builtin: number; owner: number;
  duplicateIds: string[]; duplicateNames: string[];
  nonLookSnapshotKeys: string[]; bundleForbiddenKeys: string[];
  bundleHasMediaBytes: boolean; bundlePresetCount: number | null;
  lookOnly: true;
}

function forbiddenAtDepth(v: unknown, depth = 0): string[] {
  if (depth > 8 || typeof v !== 'object' || v === null) return [];
  if (Array.isArray(v)) return v.flatMap((x) => forbiddenAtDepth(x, depth + 1));
  const out: string[] = [];
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    if ((FORBIDDEN_PRESET_KEYS as readonly string[]).includes(k)) out.push(k);
    out.push(...forbiddenAtDepth(val, depth + 1));
  }
  return out;
}

export function crosscheckPresetLibrary(
  presets: readonly ThemePreset[],
  bundleText?: string,
): AppearanceCrosscheck {
  const ids = new Set<string>(); const duplicateIds: string[] = [];
  const names = new Set<string>(); const duplicateNames: string[] = [];
  const nonLook = new Set<string>();
  for (const p of presets) {
    if (ids.has(p.id)) duplicateIds.push(p.id); else ids.add(p.id);
    const n = p.name.trim().toLowerCase().replace(/\s+/g, ' ');
    if (n && names.has(n)) duplicateNames.push(p.id); else if (n) names.add(n);
    for (const k of Object.keys(p.snapshot ?? {}))
      if (!(APPEARANCE_SNAPSHOT_KEYS as readonly string[]).includes(k)) nonLook.add(k);
  }
  const text = bundleText ?? exportPresetBundle(presets);
  let bundlePresetCount: number | null = null;
  let bundleForbiddenKeys: string[] = [];
  try {
    const parsed = JSON.parse(text) as { presets?: unknown };
    if (Array.isArray(parsed.presets)) {
      bundlePresetCount = parsed.presets.length;
      bundleForbiddenKeys = [...new Set(forbiddenAtDepth(parsed.presets))];
    }
  } catch { bundlePresetCount = null; }
  return {
    total: presets.length,
    builtin: presets.filter((p) => p.builtin).length,
    owner: presets.filter((p) => !p.builtin).length,
    duplicateIds, duplicateNames,
    nonLookSnapshotKeys: [...nonLook].sort(),
    bundleForbiddenKeys,
    bundleHasMediaBytes: text.includes('data:image') || text.includes('data:video'),
    bundlePresetCount, lookOnly: true,
  };
}

export function appearanceCrosscheckViolations(
  presets: readonly ThemePreset[],
  bundleText?: string,
): string[] {
  const c = crosscheckPresetLibrary(presets, bundleText);
  const bad: string[] = [];
  if (c.builtin + c.owner !== c.total) bad.push('library-partition');
  if (c.duplicateIds.length) bad.push(`duplicate-ids:${c.duplicateIds.join(',')}`);
  if (c.duplicateNames.length) bad.push(`duplicate-names:${c.duplicateNames.join(',')}`);
  if (c.nonLookSnapshotKeys.length) bad.push(`non-look-keys:${c.nonLookSnapshotKeys.join(',')}`);
  if (c.bundleForbiddenKeys.length) bad.push(`bundle-forbidden:${c.bundleForbiddenKeys.join(',')}`);
  if (c.bundleHasMediaBytes) bad.push('bundle-media-bytes');
  if (c.bundlePresetCount === null) bad.push('bundle-unparseable');
  else if (bundleText === undefined && c.bundlePresetCount !== c.owner)
    bad.push('bundle-count!=owner-count');
  return bad;
}
