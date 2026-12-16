/* Appearance Studio depth (Wave7 lane F): preset library.
 *
 * PRINCIPLE, enforced here in code rather than only in copy:
 * appearance changes LOOK only. A preset is an allowlisted snapshot
 * of look fields (theme, chrome, glow, presence frame, effects,
 * alert SHADES inside the colour law, typography scale). It can
 * never carry — and applying/importing one can never write —
 * canonical data, canonical IDs, taxonomy, provenance,
 * verification, financial state, permissions, authority, routing,
 * credentials or execution state. Those keys have no slot in the
 * snapshot type, are stripped on export, and are dropped (never
 * honoured) on import via normalizeAppearance's allowlist.
 *
 * Everything here is pure: inputs are never mutated, and applying
 * a preset preserves the current media library and preset list by
 * reference — a preset changes how the cockpit looks, it does not
 * own, delete or rewrite the owner's library. The one reference a
 * snapshot may hold, activeWallpaper, only ever resolves against
 * media the owner already has; a ghost/external wallpaper becomes
 * null, never a fetch.
 *
 * Studio-specific module: deliberately separate from appearance.ts
 * (the engine + validation) and from the a11y/perf surface, so
 * this lane does not collide with Wave6 a11y/perf/appearance work.
 */
import {
  PRESETS_MAX_ITEMS,
  normalizeAppearance,
  type AppearanceSettings,
  type ThemePreset,
} from './appearance';

export type AppearanceSnapshot = Omit<AppearanceSettings, 'presets' | 'media'>;

/** The complete allowlist of fields a preset may carry. Anything
 * not named here — canonical IDs, taxonomy, provenance,
 * permissions, routing, credentials, execution, balances — has
 * no representation in a preset and cannot ride one. */
export const APPEARANCE_SNAPSHOT_KEYS = [
  'themeId', 'customTheme', 'starGlow', 'starGlowCustom', 'starAura',
  'starIdle', 'starVoice', 'windowStyle', 'windowRadius',
  'windowOpacity', 'windowGlow', 'particlesEnabled', 'effectsLevel',
  'alertStyle', 'alertColors', 'dynamicMood', 'fontScale',
  'globeType', 'globeRoute', 'routeStyle', 'globeParticles',
  'tribePresence', 'activeWallpaper',
] as const satisfies readonly (keyof AppearanceSnapshot)[];

/** Keys that must never appear in an exported bundle, at any
 * depth. Export is built from the allowlist so they cannot occur;
 * this list exists so the checker can prove it, and so import can
 * count (and report) smuggled keys it dropped. */
export const FORBIDDEN_PRESET_KEYS = [
  'id', 'canonicalId', 'entityId', 'taxonomy', 'category', 'provenance',
  'source', 'verified', 'verification', 'permission', 'permissions',
  'authority', 'role', 'route', 'routing', 'credential', 'credentials',
  'apiKey', 'token', 'secret', 'password', 'wallet', 'balance',
  'execution', 'execute', 'canExecuteTransaction', 'media', 'dataUrl',
  'presets',
] as const;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Normalized look-only snapshot of the current settings. Media
 * and the preset list are excluded by construction; every value
 * passes normalizeAppearance, so a snapshot can never hold an
 * unknown theme, an out-of-hue alert colour or an injected CSS
 * string even if the caller hand-built the settings object. */
export function snapshotAppearance(a: AppearanceSettings): AppearanceSnapshot {
  const n = normalizeAppearance(a);
  const { presets: _p, media: _m, ...snapshot } = n;
  /* A snapshot taken from another snapshot has no media list for
   * normalizeAppearance to resolve against; keep the wallpaper
   * REFERENCE (an owner-library id, never bytes or a URL). It is
   * re-resolved against real media at apply time and dropped to
   * null there if it names nothing the owner has. */
  /* Wave30: the kept reference must be an owner-library id shape
   * (same SAFE_ID law as media ids) — a URL, path, or data: string
   * is not a reference and must not ride a snapshot or an export. */
  if (snapshot.activeWallpaper === null && typeof a?.activeWallpaper === 'string'
    && /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(a.activeWallpaper)) {
    snapshot.activeWallpaper = a.activeWallpaper;
  }
  return snapshot;
}

/** Apply a preset snapshot to the current settings.
 * Invariance contract:
 *  - `current.media` and `current.presets` are preserved BY
 *    REFERENCE (the library is the owner's, not the preset's);
 *  - neither input is mutated;
 *  - the snapshot is normalized, so hostile/hand-edited values
 *    fall back inside the colour law instead of reaching the DOM;
 *  - activeWallpaper resolves only against current media. */
export function applyPresetSnapshot(
  current: AppearanceSettings,
  snapshot: unknown,
): AppearanceSettings {
  const snap = isRecord(snapshot) ? snapshot : {};
  const normalized = normalizeAppearance({
    ...snap,
    media: current.media,
    presets: [],
  });
  const { presets: _p, media: _m, ...look } = normalized;
  return { ...look, media: current.media, presets: current.presets };
}

export interface AppearanceChange {
  key: (typeof APPEARANCE_SNAPSHOT_KEYS)[number];
  from: unknown;
  to: unknown;
}

const stable = (v: unknown): string => JSON.stringify(v) ?? 'undefined';

/** Look-only diff between two settings/snapshots, in allowlist
 * order. Media contents and the preset list are not look fields
 * of a single design and are never reported as "changes". */
export function diffAppearance(
  from: AppearanceSettings | AppearanceSnapshot,
  to: AppearanceSettings | AppearanceSnapshot,
): AppearanceChange[] {
  const a = snapshotAppearance(from as AppearanceSettings);
  const b = snapshotAppearance(to as AppearanceSettings);
  return APPEARANCE_SNAPSHOT_KEYS
    .filter((key) => stable(a[key]) !== stable(b[key]))
    .map((key) => ({ key, from: a[key], to: b[key] }));
}

export function presetMatchesCurrent(
  current: AppearanceSettings,
  preset: ThemePreset,
): boolean {
  return diffAppearance(current, applyPresetSnapshot(current, preset.snapshot)).length === 0;
}

/** First existing preset (built-in or owner's) whose LOOK is
 * identical, ignoring name/id/createdAt. Lets the Studio say
 * "you already saved this design" instead of piling up copies. */
export function findDuplicatePreset(
  presets: readonly ThemePreset[],
  snapshot: AppearanceSnapshot,
): ThemePreset | undefined {
  const target = stable(snapshotAppearance(snapshot as AppearanceSettings));
  return presets.find(
    (p) => stable(snapshotAppearance(p.snapshot as AppearanceSettings)) === target,
  );
}

/** Pure preset-list operations. Built-ins are immutable through
 * these helpers (rename/duplicate-source/delete of a built-in is
 * a no-op or a copy, never a rewrite of the shipped design). */
export function renamePreset(
  presets: readonly ThemePreset[],
  id: string,
  name: string,
): ThemePreset[] {
  const clean = name.trim().slice(0, 120);
  if (!clean) return [...presets];
  return presets.map((p) => (p.id === id && !p.builtin ? { ...p, name: clean } : p));
}

export function deletePreset(
  presets: readonly ThemePreset[],
  id: string,
): ThemePreset[] {
  return presets.filter((p) => p.id !== id || p.builtin);
}

export function duplicatePreset(
  presets: readonly ThemePreset[],
  id: string,
  newId: string,
  now: number,
): ThemePreset[] {
  const src = presets.find((p) => p.id === id);
  if (!src || presets.length >= PRESETS_MAX_ITEMS) return [...presets];
  if (presets.some((p) => p.id === newId)) return [...presets];
  const copy: ThemePreset = {
    id: newId,
    name: `${src.name} copy`.slice(0, 120),
    createdAt: now,
    snapshot: snapshotAppearance(src.snapshot as AppearanceSettings),
  };
  return [...presets, copy];
}

/* ---- Preset bundle export / import ----
 * A bundle is how a design moves between cockpits (or into a
 * backup) without moving anything else: no media bytes (a
 * wallpaper reference does not travel — the receiving cockpit
 * resolves it against its own library or drops it to null), no
 * credentials, no canonical state. Import treats the file as
 * hostile until normalized: size-capped, kind/version-checked,
 * every snapshot allowlisted through normalizeAppearance, fresh
 * IDs minted so an import can never overwrite an existing preset,
 * duplicates by look skipped, and the library cap honoured. */
export const PRESET_BUNDLE_KIND = 'mti6-appearance-presets';
export const PRESET_BUNDLE_VERSION = 1;
export const PRESET_BUNDLE_MAX_CHARS = 262_144; // 256 KiB of look, no media

export function exportPresetBundle(presets: readonly ThemePreset[]): string {
  return JSON.stringify(
    {
      kind: PRESET_BUNDLE_KIND,
      version: PRESET_BUNDLE_VERSION,
      presets: presets
        .filter((p) => !p.builtin)
        .slice(0, PRESETS_MAX_ITEMS)
        .map((p) => ({
          name: p.name.slice(0, 120),
          snapshot: snapshotAppearance(p.snapshot as AppearanceSettings),
        })),
    },
    null,
    2,
  );
}

export interface PresetImportResult {
  presets: ThemePreset[];
  imported: number;
  skipped: number;
  /** Smuggled non-look keys found and dropped, counted at any
   * depth inside preset entries. Reported, never honoured. */
  droppedForbiddenKeys: number;
  error: string | null;
}

/* Wave30: exact count at ANY depth, each key once. The old
 * recursive counter stopped at depth 6 (deep smuggling went
 * unreported) and double-counted keys inside arrays. The bundle
 * is size-capped before parse, so an explicit stack over the
 * parsed tree is bounded and cannot recurse-overflow. */
function countForbiddenKeys(v: unknown): number {
  let n = 0;
  const stack: unknown[] = [v];
  const seen = new Set<object>();
  while (stack.length) {
    const cur = stack.pop();
    if (!cur || typeof cur !== 'object' || seen.has(cur)) continue;
    seen.add(cur);
    if (Array.isArray(cur)) { stack.push(...cur); continue; }
    for (const [k, val] of Object.entries(cur as Record<string, unknown>)) {
      if ((FORBIDDEN_PRESET_KEYS as readonly string[]).includes(k)) n += 1;
      stack.push(val);
    }
  }
  return n;
}

export function importPresetBundle(
  text: string,
  existing: readonly ThemePreset[],
  opts: { now: number; makeId: (index: number) => string },
): PresetImportResult {
  const fail = (error: string): PresetImportResult => ({
    presets: [...existing], imported: 0, skipped: 0,
    droppedForbiddenKeys: 0, error,
  });
  if (typeof text !== 'string' || text.length === 0) return fail('Empty bundle.');
  if (text.length > PRESET_BUNDLE_MAX_CHARS) {
    return fail('Bundle is over 256 KiB — presets carry look only, no media.');
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return fail('Not valid JSON.');
  }
  if (!isRecord(parsed) || parsed.kind !== PRESET_BUNDLE_KIND) {
    return fail('Not an MTI6 appearance preset bundle.');
  }
  if (parsed.version !== PRESET_BUNDLE_VERSION) {
    return fail(`Unsupported bundle version: ${String(parsed.version)}.`);
  }
  if (!Array.isArray(parsed.presets)) return fail('Bundle has no presets list.');

  const out: ThemePreset[] = [...existing];
  let imported = 0;
  let skipped = 0;
  let droppedForbiddenKeys = 0;
  for (const entry of parsed.presets) {
    if (!isRecord(entry) || typeof entry.name !== 'string' || !isRecord(entry.snapshot)) {
      skipped += 1;
      continue;
    }
    droppedForbiddenKeys += countForbiddenKeys(entry);
    if (out.length >= PRESETS_MAX_ITEMS) { skipped += 1; continue; }
    /* Normalize against NO media: a travelling wallpaper
     * reference must not resolve here; it lands as null and the
     * owner re-picks from their own library. */
    const snapshot = snapshotAppearance({
      ...(entry.snapshot as Record<string, unknown>),
      media: [],
      presets: [],
    } as unknown as AppearanceSettings);
    snapshot.activeWallpaper = null; // references do not travel
    if (findDuplicatePreset(out, snapshot)) { skipped += 1; continue; }
    let id = opts.makeId(imported);
    let guard = 0;
    while (out.some((p) => p.id === id) && guard < 100) {
      guard += 1;
      id = `${opts.makeId(imported)}-${guard}`;
    }
    if (out.some((p) => p.id === id)) { skipped += 1; continue; }
    out.push({
      id,
      name: entry.name.trim().slice(0, 120) || 'Imported preset',
      createdAt: opts.now,
      snapshot,
    });
    imported += 1;
  }
  return { presets: out, imported, skipped, droppedForbiddenKeys, error: null };
}
