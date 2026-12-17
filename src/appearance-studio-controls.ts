/* Appearance Studio controls expansion (2026-12-16).
 *
 * Expands the two Appearance Studio rows already in
 * settings-first.ts (appearance.theme-preset,
 * appearance.card-finish — reused verbatim, same ids/options/
 * defaults) into the full owner-controlled look surface:
 * density, font size, panel transparency, toggle/selector
 * styles, animation + reduced motion, globe appearance, avatar
 * frame, and reset. New ids are appearance.* and collide with
 * no existing settings-first control (validator proves it).
 *
 * PRINCIPLE (same law as appearance-studio.ts): appearance
 * changes how MTI6 looks, never what MTI6 is. Every control is
 * LOCAL_PREF, appearanceOnly, affectsCanonical:false. No
 * control can carry or write canonical data, IDs, taxonomy,
 * provenance, verification, financial state, permissions,
 * authority, routing, credentials or execution — those keys
 * have no slot in AppearancePrefs and are dropped, counted and
 * reported by normalizeAppearancePrefs, never honoured.
 *
 * PALETTE LAW: exactly the 11 tokens below, no others. Every
 * preset is composed only from them. #FF3B30 (red) is the
 * active-alert token only: no preset uses it as chrome/accent,
 * and nothing here reassigns status meanings (green stays
 * profit/verified, violet stays STAR/AI — see appearance.ts
 * STATUS_COLORS, which this module does not override).
 *
 * Pure functions only: inputs never mutated, no storage, no
 * DOM. Applying a pref returns a new prefs object; reset and
 * restore make every change reversible.
 */
import { THEMES, type EffectsLevel, type FontScale, type GlobeType } from './appearance';
import { SETTINGS_FIRST, type SettingsControl } from './settings-first';

/** The exact 11-token palette. Order is canonical; do not add. */
export const APPEARANCE_PALETTE = [
  { token: 'bg', hex: '#050505', role: 'App background (obsidian black)' },
  { token: 'surface', hex: '#101010', role: 'Panel surface' },
  { token: 'surface2', hex: '#151515', role: 'Raised card surface' },
  { token: 'accent', hex: '#00B7FF', role: 'Electric blue — primary accent / primary status' },
  { token: 'accentDeep', hex: '#0080FF', role: 'Deep blue — pressed / gradient depth' },
  { token: 'star', hex: '#8B5CFF', role: 'STAR violet — STAR / AI / bot workers' },
  { token: 'alertActive', hex: '#FF3B30', role: 'Red — ACTIVE ALERTS ONLY, never chrome' },
  /* Colour law: the red token above is reserved for a genuine
   * active alert condition. It is never decorative chrome, never
   * a preset colour, and the validator rejects any preset using it. */
  { token: 'success', hex: '#32D74B', role: 'Green — positive measured state' },
  { token: 'text', hex: '#FFFFFF', role: 'Primary text' },
  { token: 'muted', hex: '#B8B8B8', role: 'Muted text' },
  { token: 'silver', hex: '#C8CFD8', role: 'Silver — hairlines, frames, Silver Pro chrome' },
] as const;

export type PaletteToken = (typeof APPEARANCE_PALETTE)[number]['token'];
export const PALETTE_HEXES: readonly string[] = APPEARANCE_PALETTE.map((p) => p.hex);
const hexOf = (t: PaletteToken): string =>
  APPEARANCE_PALETTE.find((p) => p.token === t)!.hex;

/* ---- Theme presets: the five settings-first options, each a
 * token assignment drawn only from the 11. `engineThemeId` is
 * the nearest existing appearance.ts theme (a hint for the
 * engine, not a new theme and not a rename). ---- */
export interface AppearanceThemePreset {
  /** Exact settings-first option label. */
  name: 'Starlight' | 'Electric Blue' | 'Silver Pro' | 'Emerald' | 'Obsidian';
  bg: string; surface: string; surface2: string;
  accent: string; accentDeep: string; text: string; muted: string;
  hairline: string;
  engineThemeId: string;
  detail: string;
}

export const APPEARANCE_THEME_PRESETS: readonly AppearanceThemePreset[] = [
  { name: 'Starlight', bg: hexOf('bg'), surface: hexOf('surface'), surface2: hexOf('surface2'),
    accent: hexOf('star'), accentDeep: hexOf('accentDeep'), text: hexOf('text'),
    muted: hexOf('muted'), hairline: hexOf('silver'), engineThemeId: 'purple-star',
    detail: 'STAR violet lead with silver hairlines on obsidian (settings-first default)' },
  { name: 'Electric Blue', bg: hexOf('bg'), surface: hexOf('surface'), surface2: hexOf('surface2'),
    accent: hexOf('accent'), accentDeep: hexOf('accentDeep'), text: hexOf('text'),
    muted: hexOf('muted'), hairline: hexOf('accent'), engineThemeId: 'electric-blue',
    detail: 'The cockpit as built — electric blue command lines' },
  { name: 'Silver Pro', bg: hexOf('bg'), surface: hexOf('surface'), surface2: hexOf('surface2'),
    accent: hexOf('silver'), accentDeep: hexOf('muted'), text: hexOf('text'),
    muted: hexOf('muted'), hairline: hexOf('silver'), engineThemeId: 'stainless-steel',
    detail: 'Silver chrome, white lighting, quiet professional deck' },
  { name: 'Emerald', bg: hexOf('bg'), surface: hexOf('surface'), surface2: hexOf('surface2'),
    accent: hexOf('success'), accentDeep: hexOf('accentDeep'), text: hexOf('text'),
    muted: hexOf('muted'), hairline: hexOf('success'), engineThemeId: 'black-ops',
    detail: 'Emerald chrome accent; status meanings unchanged (green still profit/verified)' },
  { name: 'Obsidian', bg: hexOf('bg'), surface: hexOf('surface'), surface2: hexOf('surface2'),
    accent: hexOf('muted'), accentDeep: hexOf('surface2'), text: hexOf('text'),
    muted: hexOf('muted'), hairline: hexOf('surface2'), engineThemeId: 'electric-blue',
    detail: 'Near-monochrome matte black; colour only where it means something' },
] as const;

/* ---- Controls. First two rows reuse settings-first verbatim;
 * the rest are new appearance.* rows. All LOCAL_PREF. ---- */
const S = (id: string, label: string, detail: string,
  options: readonly string[], defaultOption: string): SettingsControl =>
  ({ id, kind: 'selector', label, detail, state: 'LOCAL_PREF',
    options, defaultOption, appearanceOnly: true, affectsCanonical: false });
const T = (id: string, label: string, detail: string, defaultOn: boolean): SettingsControl =>
  ({ id, kind: 'toggle', label, detail, state: 'LOCAL_PREF',
    defaultOn, appearanceOnly: true, affectsCanonical: false });

export const APPEARANCE_STUDIO_CONTROLS: readonly SettingsControl[] = [
  S('appearance.theme-preset', 'Theme Preset Selector',
    'Updates surface elevation, hairline borders, and accent glow',
    ['Starlight', 'Electric Blue', 'Silver Pro', 'Emerald', 'Obsidian'], 'Starlight'),
  S('appearance.card-finish', 'Card Finish & Glass Density',
    'Keeps secondary screens minimal and uncluttered',
    ['Frosted Slate', 'Crisp Paper', 'Matte Graphite'], 'Frosted Slate'),
  S('appearance.density', 'List & Card Density',
    'Row height and card padding only; same rows, same data (display.compact-density stays the Settings toggle)',
    ['Compact', 'Standard', 'Comfortable'], 'Standard'),
  S('appearance.font-size', 'Font Size',
    'Type scale only (appearance.ts fontScale); no content is hidden at any size',
    ['Compact', 'Standard', 'Comfortable'], 'Standard'),
  S('appearance.panel-transparency', 'Panel Transparency',
    'Panel opacity over the background (appearance.ts windowOpacity, clamped 0.55–1)',
    ['Solid', 'Slight Glass', 'Glass', 'Sheer'], 'Solid'),
  S('appearance.toggle-style', 'Toggle Style',
    'How every Settings toggle is drawn; what it flips is unchanged',
    ['Pill', 'Slim Track', 'Square'], 'Pill'),
  S('appearance.selector-style', 'Selector Style',
    'How selectors are drawn (core.scroll-selectors stays the on/off preference)',
    ['Scroll Pills', 'Segmented', 'List Rows'], 'Scroll Pills'),
  S('appearance.animation', 'Animation Level',
    'Motion richness (appearance.ts effectsLevel); reduced motion below overrides it',
    ['Off', 'Minimal', 'Standard', 'Enhanced'], 'Standard'),
  T('appearance.reduced-motion', 'Reduced Motion',
    'ON forces animation off regardless of Animation Level; accessibility preference, local only', false),
  S('appearance.globe', 'Globe Appearance',
    'World Map globe treatment (appearance.ts globeType subset); map data and layers unchanged',
    ['Realistic', 'Electric', 'Wireframe', 'Holographic', 'Steel'], 'Realistic'),
  S('appearance.avatar-frame', 'Avatar Frame',
    'Frame around STAR/Tribe avatars only — never the face or body underneath',
    ['None', 'Hairline', 'Glow', 'Double Ring'], 'Hairline'),
  S('appearance.reset', 'Reset Appearance',
    'Reversible: restore returns the exact prefs from before the reset; canonical state untouched',
    ['Keep Current', 'Reset to Defaults'], 'Keep Current'),
] as const;

/** Ids reused from settings-first (must stay identical there). */
export const REUSED_CONTROL_IDS = ['appearance.theme-preset', 'appearance.card-finish'] as const;

/* ---- Prefs: the whole look surface, nothing else. ---- */
export interface AppearancePrefs {
  themePreset: string;
  cardFinish: string;
  density: string;
  fontSize: string;
  panelTransparency: string;
  toggleStyle: string;
  selectorStyle: string;
  animation: string;
  reducedMotion: boolean;
  globe: string;
  avatarFrame: string;
}

export const DEFAULT_APPEARANCE_PREFS: AppearancePrefs = {
  themePreset: 'Starlight', cardFinish: 'Frosted Slate', density: 'Standard',
  fontSize: 'Standard', panelTransparency: 'Solid', toggleStyle: 'Pill',
  selectorStyle: 'Scroll Pills', animation: 'Standard', reducedMotion: false,
  globe: 'Realistic', avatarFrame: 'Hairline',
};

/** Control id -> prefs key. Reset is an action, not a pref. */
const PREF_KEY: Record<string, keyof AppearancePrefs> = {
  'appearance.theme-preset': 'themePreset',
  'appearance.card-finish': 'cardFinish',
  'appearance.density': 'density',
  'appearance.font-size': 'fontSize',
  'appearance.panel-transparency': 'panelTransparency',
  'appearance.toggle-style': 'toggleStyle',
  'appearance.selector-style': 'selectorStyle',
  'appearance.animation': 'animation',
  'appearance.reduced-motion': 'reducedMotion',
  'appearance.globe': 'globe',
  'appearance.avatar-frame': 'avatarFrame',
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Validate an untrusted prefs blob: allowlisted keys only,
 * option values only, defaults otherwise. Non-look keys
 * (canonical ids, taxonomy, money, permissions, routing,
 * credentials, execution…) are dropped and reported by name,
 * never honoured. Pure; input never mutated. */
export function normalizeAppearancePrefs(input: unknown): {
  prefs: AppearancePrefs; droppedKeys: string[]; correctedKeys: string[];
} {
  const src = isRecord(input) ? input : {};
  const prefs: AppearancePrefs = { ...DEFAULT_APPEARANCE_PREFS };
  const correctedKeys: string[] = [];
  for (const control of APPEARANCE_STUDIO_CONTROLS) {
    const key = PREF_KEY[control.id];
    if (!key || !(key in src)) continue;
    const value = src[key];
    if (control.kind === 'toggle') {
      if (typeof value === 'boolean') prefs[key] = value as never;
      else correctedKeys.push(key);
    } else if (typeof value === 'string' && control.options?.includes(value)) {
      prefs[key] = value as never;
    } else correctedKeys.push(key);
  }
  const allowed = new Set(Object.values(PREF_KEY));
  const droppedKeys = Object.keys(src).filter((k) => !allowed.has(k as keyof AppearancePrefs));
  return { prefs, droppedKeys, correctedKeys };
}

export interface ApplyPrefResult {
  prefs: AppearancePrefs;
  applied: boolean;
  /** Why not, when applied is false. */
  reason: string | null;
}

/** Apply one control change. Unknown control / invalid option
 * is a no-op with a reason, never a guess. `appearance.reset`
 * with 'Reset to Defaults' returns the defaults; pair it with
 * restoreAppearancePrefs(previous) to undo. Pure. */
export function applyAppearancePref(
  current: AppearancePrefs, controlId: string, value: string | boolean,
): ApplyPrefResult {
  const base = normalizeAppearancePrefs(current).prefs;
  const control = APPEARANCE_STUDIO_CONTROLS.find((c) => c.id === controlId);
  if (!control) return { prefs: base, applied: false, reason: `unknown control: ${controlId}` };
  if (controlId === 'appearance.reset') {
    if (value === 'Reset to Defaults') {
      return { prefs: { ...DEFAULT_APPEARANCE_PREFS }, applied: true, reason: null };
    }
    if (value === 'Keep Current') return { prefs: base, applied: false, reason: 'kept current' };
    return { prefs: base, applied: false, reason: `invalid option for ${controlId}` };
  }
  const key = PREF_KEY[controlId];
  if (control.kind === 'toggle') {
    if (typeof value !== 'boolean') {
      return { prefs: base, applied: false, reason: `${controlId} needs a boolean` };
    }
    return { prefs: { ...base, [key]: value }, applied: true, reason: null };
  }
  if (typeof value !== 'string' || !control.options?.includes(value)) {
    return { prefs: base, applied: false, reason: `invalid option for ${controlId}` };
  }
  return { prefs: { ...base, [key]: value }, applied: true, reason: null };
}

/** Reset to defaults (reversible via restore). Pure. */
export function resetAppearancePrefs(): AppearancePrefs {
  return { ...DEFAULT_APPEARANCE_PREFS };
}

/** Restore a previous prefs snapshot exactly (undo for reset
 * or any apply). The snapshot is re-validated, so a tampered
 * restore can only ever land inside the look allowlist. */
export function restoreAppearancePrefs(snapshot: unknown): AppearancePrefs {
  return normalizeAppearancePrefs(snapshot).prefs;
}

/** Reduced motion wins over Animation Level, always. */
export function effectiveAnimation(prefs: AppearancePrefs): string {
  const p = normalizeAppearancePrefs(prefs).prefs;
  return p.reducedMotion ? 'Off' : p.animation;
}

/** Look-only hints for the existing appearance.ts engine.
 * Maps prefs onto fields that already exist there — no new
 * engine state, no canonical field. Values stay inside the
 * engine's own clamps/enums. */
export function appearanceEngineHints(prefs: AppearancePrefs): {
  themeId: string; fontScale: FontScale; windowOpacity: number;
  effectsLevel: EffectsLevel; globeType: GlobeType; compactDensity: boolean;
} {
  const p = normalizeAppearancePrefs(prefs).prefs;
  const preset = APPEARANCE_THEME_PRESETS.find((t) => t.name === p.themePreset)!;
  const opacity: Record<string, number> = {
    Solid: 1, 'Slight Glass': 0.92, Glass: 0.82, Sheer: 0.7,
  };
  const effects: Record<string, EffectsLevel> = {
    Off: 'minimal', Minimal: 'minimal', Standard: 'standard', Enhanced: 'enhanced',
  };
  const globe: Record<string, GlobeType> = {
    Realistic: 'realistic', Electric: 'electric', Wireframe: 'wireframe',
    Holographic: 'holographic', Steel: 'steel',
  };
  return {
    themeId: preset.engineThemeId,
    fontScale: p.fontSize.toLowerCase() as FontScale,
    windowOpacity: opacity[p.panelTransparency],
    effectsLevel: effects[effectiveAnimation(p)],
    globeType: globe[p.globe],
    compactDensity: p.density === 'Compact',
  };
}

export const APPEARANCE_STUDIO_COUNTS = {
  controls: APPEARANCE_STUDIO_CONTROLS.length,
  selectors: APPEARANCE_STUDIO_CONTROLS.filter((c) => c.kind === 'selector').length,
  toggles: APPEARANCE_STUDIO_CONTROLS.filter((c) => c.kind === 'toggle').length,
  presets: APPEARANCE_THEME_PRESETS.length,
  paletteTokens: APPEARANCE_PALETTE.length,
} as const;

/** Structural validator: palette exactness, red law, reused-id
 * fidelity against settings-first, no id collisions, every
 * control LOCAL_PREF / appearanceOnly / affectsCanonical:false,
 * defaults inside options, preset colours inside the palette,
 * engine hints naming real appearance.ts themes. */
export function appearanceStudioControlsProblems(): string[] {
  const problems: string[] = [];
  const expectedHexes = ['#050505', '#101010', '#151515', '#00B7FF', '#0080FF',
    '#8B5CFF', '#FF3B30', '#32D74B', '#FFFFFF', '#B8B8B8', '#C8CFD8'];
  if (PALETTE_HEXES.join(',') !== expectedHexes.join(',')) {
    problems.push('palette is not the exact 11 tokens');
  }
  const existing = new Map(
    SETTINGS_FIRST.flatMap((g) => g.controls).map((c) => [c.id, c]));
  const seen = new Set<string>();
  for (const c of APPEARANCE_STUDIO_CONTROLS) {
    if (seen.has(c.id)) problems.push(`duplicate control: ${c.id}`);
    seen.add(c.id);
    if (c.state !== 'LOCAL_PREF') problems.push(`not LOCAL_PREF: ${c.id}`);
    if (!c.appearanceOnly) problems.push(`not appearanceOnly: ${c.id}`);
    if (c.affectsCanonical !== false) problems.push(`canonical effect: ${c.id}`);
    if (!c.label || !c.detail) problems.push(`empty field: ${c.id}`);
    if (c.kind === 'selector') {
      if (!c.options?.length) problems.push(`selector without options: ${c.id}`);
      if (!c.defaultOption || !c.options?.includes(c.defaultOption)) {
        problems.push(`default not in options: ${c.id}`);
      }
    }
    const prior = existing.get(c.id);
    if ((REUSED_CONTROL_IDS as readonly string[]).includes(c.id)) {
      if (!prior) problems.push(`reused id missing in settings-first: ${c.id}`);
      else if (prior.options?.join('|') !== c.options?.join('|')
        || prior.defaultOption !== c.defaultOption || prior.label !== c.label) {
        problems.push(`reused id contradicts settings-first: ${c.id}`);
      }
    } else if (prior) {
      problems.push(`new id collides with settings-first: ${c.id}`);
    }
    if (/deepseek/i.test(c.id + c.label + c.detail)) {
      problems.push(`excluded provider: ${c.id}`);
    }
  }
  const presetNames = APPEARANCE_THEME_PRESETS.map((p) => p.name).join('|');
  const themeControl = APPEARANCE_STUDIO_CONTROLS
    .find((c) => c.id === 'appearance.theme-preset');
  if (presetNames !== themeControl?.options?.join('|')) {
    problems.push('presets do not match theme-preset options');
  }
  for (const p of APPEARANCE_THEME_PRESETS) {
    for (const hex of [p.bg, p.surface, p.surface2, p.accent, p.accentDeep,
      p.text, p.muted, p.hairline]) {
      if (!PALETTE_HEXES.includes(hex)) problems.push(`off-palette colour ${hex} in ${p.name}`);
      if (hex === hexOf('alertActive')) problems.push(`red used as chrome in ${p.name}`);
    }
    if (!THEMES.some((t) => t.id === p.engineThemeId)) {
      problems.push(`unknown engine theme hint: ${p.engineThemeId}`);
    }
  }
  const d = normalizeAppearancePrefs(DEFAULT_APPEARANCE_PREFS);
  if (d.droppedKeys.length || d.correctedKeys.length) {
    problems.push('defaults do not normalize cleanly');
  }
  return problems;
}
