/* Appearance Studio hardening cross-check (Wave30, 2026-12-16).
 * Adversarial bundle audit: forbidden keys nested deep / inside
 * arrays are counted exactly once and dropped, wallpaper
 * references that are URLs/paths/data never survive a snapshot
 * or an export, export->import round-trips look only, built-ins
 * never travel. Look only — appearance never carries canonical
 * data, permissions, routing, credentials or execution. Pure. */
import { DEFAULT_APPEARANCE, builtinPresets, type ThemePreset } from './appearance';
import {
  FORBIDDEN_PRESET_KEYS, PRESET_BUNDLE_KIND, exportPresetBundle,
  importPresetBundle, snapshotAppearance,
} from './appearance-studio';

const deepKeys = (v: unknown, out: string[] = []): string[] => {
  if (!v || typeof v !== 'object') return out;
  if (Array.isArray(v)) { for (const x of v) deepKeys(x, out); return out; }
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    out.push(k);
    deepKeys(val, out);
  }
  return out;
};

/** Bundle whose smuggled keys sit >6 deep and inside arrays:
 *  exact expected count is returned alongside so the checker
 *  proves the counter neither misses depth nor double-counts. */
export function deepSmuggledBundle(): { text: string; forbiddenCount: number } {
  let nest: Record<string, unknown> = { token: 'x', secret: 'y' }; // 2
  for (let i = 0; i < 9; i++) nest = { wrap: nest };
  const entry = {
    name: 'Deep',
    id: 'entity-1', // 1
    snapshot: {
      themeId: 'purple-star',
      activeWallpaper: 'https://evil.example/wp.png',
      taxonomy: 'Earnings', // 1
      provenance: { verified: true }, // 2
      list: [{ apiKey: 'k' }, { wallet: 'w', balance: 1 }], // 3
      nest,
    },
  };
  return {
    text: JSON.stringify({ kind: PRESET_BUNDLE_KIND, version: 1, presets: [entry] }),
    forbiddenCount: 2 + 1 + 1 + 2 + 3,
  };
}

export interface AppearanceW30Audit {
  deepImported: number;
  deepDroppedForbiddenKeys: number;
  deepExpectedForbiddenKeys: number;
  importedSnapshotForbiddenKeys: string[];
  importedWallpaper: string | null;
  urlWallpaperSnapshot: string | null;
  dataWallpaperSnapshot: string | null;
  pathWallpaperSnapshot: string | null;
  safeWallpaperSnapshot: string | null;
  exportCarriesBuiltinNames: boolean;
  exportHasMediaBytes: boolean;
  roundTripImported: number;
  roundTripLookEqual: boolean;
  lookOnly: true;
}

export function auditAppearanceHardening(): AppearanceW30Audit {
  const deep = deepSmuggledBundle();
  const deepImport = importPresetBundle(deep.text, [], {
    now: 1, makeId: (i) => `imp-${i}`,
  });
  const importedSnap = deepImport.presets[deepImport.presets.length - 1]?.snapshot;
  const snapWith = (activeWallpaper: string) =>
    snapshotAppearance({ ...DEFAULT_APPEARANCE, activeWallpaper }).activeWallpaper;
  const owner: ThemePreset = {
    id: 'owner-1', name: 'Owner Look', createdAt: 1,
    snapshot: snapshotAppearance({ ...DEFAULT_APPEARANCE, windowRadius: 7 }),
  };
  const exported = exportPresetBundle([...builtinPresets(), owner]);
  const roundTrip = importPresetBundle(exported, [], {
    now: 2, makeId: (i) => `rt-${i}`,
  });
  return {
    deepImported: deepImport.imported,
    deepDroppedForbiddenKeys: deepImport.droppedForbiddenKeys,
    deepExpectedForbiddenKeys: deep.forbiddenCount,
    importedSnapshotForbiddenKeys: deepKeys(importedSnap)
      .filter((k) => (FORBIDDEN_PRESET_KEYS as readonly string[]).includes(k)),
    importedWallpaper: importedSnap?.activeWallpaper ?? null,
    urlWallpaperSnapshot: snapWith('https://evil.example/wp.png'),
    dataWallpaperSnapshot: snapWith('data:image/png;base64,AAAA'),
    pathWallpaperSnapshot: snapWith('../secret/wp'),
    safeWallpaperSnapshot: snapWith('wp-owner-1'),
    exportCarriesBuiltinNames: builtinPresets()
      .some((p) => exported.includes(JSON.stringify(p.name))),
    exportHasMediaBytes: exported.includes('data:image') || exported.includes('data:video'),
    roundTripImported: roundTrip.imported,
    roundTripLookEqual: JSON.stringify(roundTrip.presets[roundTrip.presets.length - 1]?.snapshot) ===
      JSON.stringify(owner.snapshot),
    lookOnly: true,
  };
}

export function appearanceW30Violations(): string[] {
  const a = auditAppearanceHardening();
  const bad: string[] = [];
  if (a.deepImported !== 1) bad.push(`deep-imported:${a.deepImported}`);
  if (a.deepDroppedForbiddenKeys !== a.deepExpectedForbiddenKeys)
    bad.push(`dropped-count:${a.deepDroppedForbiddenKeys}!=${a.deepExpectedForbiddenKeys}`);
  if (a.importedSnapshotForbiddenKeys.length)
    bad.push(`snapshot-forbidden:${a.importedSnapshotForbiddenKeys.join(',')}`);
  if (a.importedWallpaper !== null) bad.push('imported-wallpaper-travelled');
  if (a.urlWallpaperSnapshot !== null) bad.push('url-wallpaper-kept');
  if (a.dataWallpaperSnapshot !== null) bad.push('data-wallpaper-kept');
  if (a.pathWallpaperSnapshot !== null) bad.push('path-wallpaper-kept');
  if (a.safeWallpaperSnapshot !== 'wp-owner-1') bad.push('safe-wallpaper-ref-lost');
  if (a.exportCarriesBuiltinNames) bad.push('builtin-travelled');
  if (a.exportHasMediaBytes) bad.push('export-media-bytes');
  if (a.roundTripImported !== 1 || !a.roundTripLookEqual) bad.push('round-trip-look');
  return bad;
}
