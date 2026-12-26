/* Appearance Studio / Visual Universe (v223).
 *
 * ONE RULE ABOVE ALL: the colour law is not themeable. Status
 * colours carry meaning — green = profit / verified / executed,
 * red = ACTIVE CRITICAL ALERT ONLY, amber = warning / watch,
 * violet = STAR / AI / bot workers — and no theme, preset or
 * custom colour may reassign them. Themes change the chrome:
 * background, surfaces, accent, glow, window chrome, particles.
 * The alert-colour slots below let Daniel pick the SHADE inside
 * each meaning (a deeper critical red, a brighter warning amber)
 * — never the meaning itself.
 *
 * SECOND RULE: canonical identities are not themeable. STAR's face
 * is Daniel's portrait and his body is the ruled heroic build; the
 * 12 Tribe principals and the Angels are ruled embodiments. Themes
 * change their glow, frame and presence treatment — never the face
 * or body underneath.
 *
 * Everything here applies LIVE (no save step) and persists in
 * localStorage under APPEARANCE_KEY. The engine is documentElement
 * CSS variables + data attributes; components that need a treatment
 * read them from the DOM, so no prop threading is required except
 * for the Studio screen itself. */

export const APPEARANCE_KEY = 'mti6_appearance_v1';

/* ---- colour law: fixed, never themeable ---- */
export const STATUS_COLORS = {
  profit: '#32D74B',
  verified: '#32D74B',
  critical: '#FF3B30',
  warning: '#FFB020',
  star: '#8B5CFF',
  normal: '#00B7FF',
  /* Colour-law gold: value/treasury only. One gold everywhere
   * (Lane 29 unify — see MTI6_COLORS.valueGold in tokens.ts). */
  value: '#D9A441',
} as const;

export interface ThemeDef {
  id: string;
  name: string;
  blurb: string;
  bg: string;
  surface: string;
  surface2: string;
  accent: string;
  text: string;
  muted: string;
  border: string;
  glow: string;
}

export const THEMES: ThemeDef[] = [
  { id: 'electric-blue', name: 'Electric Blue Command', blurb: 'The cockpit as built — matte black, electric blue command lines, purple STAR.', bg: '#050505', surface: '#101010', surface2: '#151515', accent: '#00B7FF', text: '#FFFFFF', muted: '#B8B8B8', border: '#202020', glow: 'rgba(0,183,255,0.45)' },
  { id: 'stainless-steel', name: 'Stainless Steel Silver', blurb: 'Steel panels, white lighting, silver globe, chrome effects.', bg: '#0B0D10', surface: '#171B20', surface2: '#1F242B', accent: '#C8CFD8', text: '#F2F5F8', muted: '#9AA4B0', border: '#2C333D', glow: 'rgba(200,207,216,0.35)' },
  { id: 'black-ops', name: 'Black Ops Tactical', blurb: 'Near-black deck, muted green-grey command, red reserved for real alerts.', bg: '#030403', surface: '#0C0F0C', surface2: '#12160F', accent: '#7A8B6F', text: '#E8EDE4', muted: '#8A9484', border: '#1E241C', glow: 'rgba(122,139,111,0.35)' },
  { id: 'purple-star', name: 'Purple STAR', blurb: 'STAR violet runs the whole deck — the AI civilization look.', bg: '#070510', surface: '#120E24', surface2: '#181230', accent: '#8B5CFF', text: '#FFFFFF', muted: '#B3A8D8', border: '#2A2145', glow: 'rgba(139,92,255,0.5)' },
  { id: 'cyberpunk-neon', name: 'Cyberpunk Neon', blurb: 'Hot magenta-cyan neon on black. Loud on purpose.', bg: '#050208', surface: '#12081C', surface2: '#1A0C28', accent: '#FF2E88', text: '#FFFFFF', muted: '#C49AC8', border: '#33184A', glow: 'rgba(255,46,136,0.45)' },
  /* Accent #0057D9 (W3-5): #0066FF was 4.39:1 on this bg — under
   * WCAG AA 4.5:1 for accent-as-text; #0057D9 measures 5.66:1. */
  { id: 'futuristic-white', name: 'Futuristic White', blurb: 'Light deck, dark text, blue command lines. Same engine, inverted.', bg: '#F2F4F7', surface: '#FFFFFF', surface2: '#E8ECF1', accent: '#0057D9', text: '#0B0D10', muted: '#5A6472', border: '#D4DAE2', glow: 'rgba(0,87,217,0.25)' },
  { id: 'space-command', name: 'Space Command', blurb: 'Deep-space navy, starfield blacks, cyan telemetry.', bg: '#02040A', surface: '#081120', surface2: '#0C1830', accent: '#33CFFF', text: '#EAF6FF', muted: '#8FA8C4', border: '#16283F', glow: 'rgba(51,207,255,0.4)' },
  { id: 'enterprise', name: 'Enterprise Control Room', blurb: 'Muted slate, calm blues, boardroom-grade restraint.', bg: '#0D1117', surface: '#161B22', surface2: '#1C2330', accent: '#4A90D9', text: '#E6EDF3', muted: '#8B949E', border: '#2A3340', glow: 'rgba(74,144,217,0.3)' },
  { id: 'holographic-glass', name: 'Holographic Glass', blurb: 'Translucent panels, soft violet-cyan light, glass everywhere.', bg: '#060A12', surface: 'rgba(16,24,40,0.72)', surface2: 'rgba(24,34,56,0.72)', accent: '#7DD3FC', text: '#F0F9FF', muted: '#A5C4D8', border: 'rgba(125,211,252,0.25)', glow: 'rgba(125,211,252,0.4)' },
  { id: 'military-ops', name: 'Military Operations Center', blurb: 'Olive drab, amber command, stencil discipline.', bg: '#0A0B06', surface: '#14160C', surface2: '#1B1E10', accent: '#D9A441', text: '#F2EDDC', muted: '#A89E7C', border: '#2A2D1A', glow: 'rgba(217,164,65,0.35)' },
  { id: 'custom', name: 'Custom Theme', blurb: 'Your own colours, built in the Custom Builder below.', bg: '#050505', surface: '#101010', surface2: '#151515', accent: '#00B7FF', text: '#FFFFFF', muted: '#B8B8B8', border: '#202020', glow: 'rgba(0,183,255,0.45)' },
];

export type WindowStyle = 'glass' | 'steel' | 'carbon' | 'neon' | 'hud' | 'transparent' | 'deck';
export type AlertStyle = 'futuristic' | 'tactical' | 'executive' | 'ai';
export type PresenceStyle = 'hologram' | 'realistic' | 'stylized' | 'tactical' | 'futuristic';
export type EffectsLevel = 'minimal' | 'standard' | 'enhanced' | 'cinematic' | 'extreme';
export type FontScale = 'compact' | 'standard' | 'comfortable';
export type StarGlow = 'blue' | 'purple' | 'silver' | 'white' | 'gold' | 'custom';
export type StarVoice = 'executive' | 'friendly' | 'strategic' | 'scientific' | 'mentor';
export type GlobeRoute = 'blue' | 'purple' | 'gold' | 'white';
export type RouteStyle = 'solid' | 'pulse' | 'lightning' | 'laser' | 'stream';
export type GlobeType =
  | 'realistic'
  | 'satellite'
  | 'wireframe'
  | 'terrain'
  | 'tron'
  | 'holographic'
  | 'data'
  | 'network'
  | 'steel'
  | 'electric';

export interface MediaAsset {
  id: string;
  name: string;
  kind: 'wallpaper';
  source: 'User Uploaded' | 'Public Domain' | 'Creative Commons' | 'Licensed' | 'MTI6 Original';
  license: string;
  dataUrl: string;
  createdAt: number;
}

export interface ThemePreset {
  id: string;
  name: string;
  createdAt: number;
  builtin?: boolean;
  snapshot: Omit<AppearanceSettings, 'presets' | 'media'>;
}

export interface AppearanceSettings {
  themeId: string;
  customTheme: { accent: string; surface: string; bg: string } | null;
  starGlow: StarGlow;
  starGlowCustom: string;
  starAura: boolean;
  starIdle: boolean;
  starVoice: StarVoice;
  windowStyle: WindowStyle;
  windowRadius: number;
  windowOpacity: number;
  windowGlow: number;
  particlesEnabled: boolean;
  effectsLevel: EffectsLevel;
  alertStyle: AlertStyle;
  alertColors: { normal: string; warning: string; critical: string; success: string };
  dynamicMood: boolean;
  fontScale: FontScale;
  globeType: GlobeType;
  globeRoute: GlobeRoute;
  routeStyle: RouteStyle;
  globeParticles: boolean;
  tribePresence: PresenceStyle;
  media: MediaAsset[];
  activeWallpaper: string | null;
  presets: ThemePreset[];
}

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  themeId: 'electric-blue',
  customTheme: null,
  starGlow: 'purple',
  starGlowCustom: '#8B5CFF',
  starAura: true,
  starIdle: true,
  starVoice: 'executive',
  windowStyle: 'glass',
  windowRadius: 16,
  windowOpacity: 1,
  windowGlow: 0.5,
  particlesEnabled: true,
  effectsLevel: 'standard',
  alertStyle: 'futuristic',
  alertColors: {
    normal: STATUS_COLORS.normal,
    warning: STATUS_COLORS.warning,
    critical: STATUS_COLORS.critical,
    success: STATUS_COLORS.profit,
  },
  dynamicMood: true,
  fontScale: 'standard',
  globeType: 'realistic',
  globeRoute: 'blue',
  routeStyle: 'solid',
  globeParticles: false,
  tribePresence: 'hologram',
  media: [],
  activeWallpaper: null,
  presets: [],
};

export const STAR_GLOW_COLORS: Record<StarGlow, string> = {
  blue: '#00B7FF',
  purple: '#8B5CFF',
  silver: '#C8CFD8',
  white: '#FFFFFF',
  gold: '#D9A441',
  custom: '#00B7FF',
};

export const GLOBE_ROUTE_COLORS: Record<GlobeRoute, string> = {
  blue: '#00B7FF',
  purple: '#8B5CFF',
  gold: '#D9A441',
  white: '#FFFFFF',
};

/* Built-in presets — the advisor's four example worlds, expressed
 * as snapshots of real settings (not pictures). */
export function builtinPresets(): ThemePreset[] {
  const base = (over: Partial<AppearanceSettings>): Omit<AppearanceSettings, 'presets' | 'media'> => {
    const { presets: _p, media: _m, ...rest } = { ...DEFAULT_APPEARANCE, ...over };
    return rest;
  };
  return [
    { id: 'preset-electric-blue', name: 'MTI6 Electric Blue', createdAt: 0, builtin: true, snapshot: base({ themeId: 'electric-blue', windowStyle: 'deck', tribePresence: 'hologram', effectsLevel: 'standard' }) },
    { id: 'preset-stainless', name: 'Stainless Steel', createdAt: 0, builtin: true, snapshot: base({ themeId: 'stainless-steel', windowStyle: 'steel', starGlow: 'silver', tribePresence: 'realistic', effectsLevel: 'minimal' }) },
    { id: 'preset-crypto', name: 'DEX and CEX World', createdAt: 0, builtin: true, snapshot: base({ themeId: 'electric-blue', globeRoute: 'gold', routeStyle: 'stream', globeParticles: true, effectsLevel: 'enhanced', windowStyle: 'glass' }) },
    { id: 'preset-ai-civ', name: 'AI Civilization', createdAt: 0, builtin: true, snapshot: base({ themeId: 'purple-star', starGlow: 'purple', particlesEnabled: true, effectsLevel: 'cinematic', tribePresence: 'futuristic', windowStyle: 'neon' }) },
  ];
}

/* ---- J1 safe slice (2026-12-15): validate persisted appearance ----
 * localStorage is user-writable and survives across builds, so a
 * stale/corrupt/hand-edited blob must never reach applyAppearance
 * raw: unknown theme/enum values fall back to defaults, numbers are
 * clamped to the Studio slider ranges, colours must be plain hex
 * (no CSS injection through a colour slot, and the colour law's
 * alert slots can only ever hold a shade), wallpaper dataUrls must
 * be inline images (no external/javascript: URLs into
 * backgroundImage), and malformed presets/media are dropped, never
 * guessed at. Appearance only: this touches no canonical data, no
 * IDs, no permissions, no routing — FORM, never identity. */
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  typeof v === 'string' && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
const boolOr = (v: unknown, fallback: boolean): boolean =>
  typeof v === 'boolean' ? v : fallback;
const clampOr = (v: unknown, min: number, max: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
const hexOr = (v: unknown, fallback: string): string =>
  typeof v === 'string' && HEX_COLOR.test(v) ? v : fallback;
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/* ---- W3-5 validation depth (2026-12-15) ----
 * J1 proved a persisted blob cannot inject CSS or name an unknown
 * theme/enum. Three holes remained, all reachable by hand-editing
 * localStorage (the Studio UI itself never offers them):
 *  1. Colour law by hue, not just hex shape: alertColors.critical
 *     accepted ANY hex, so critical could persist as green —
 *     the exact reassignment the Studio copy promises impossible
 *     ("Critical can never become green"). Each slot now accepts
 *     only its own hue family at readable saturation/lightness
 *     (a shade inside the meaning); anything else falls back to
 *     the law's colour. Grey/white/black cannot masquerade.
 *  2. Wallpaper dataUrls were prefix-checked only: a value like
 *     data:image/png;base64,AA),linear-gradient(...) could break
 *     out of the unquoted url() in applyAppearance, and size was
 *     unbounded (localStorage/perf DoS on every load). Now strict
 *     raster/svg base64 shape + the same caps the importer
 *     enforces (1.5 MB file ≈ 2M base64 chars, ~4M total).
 *  3. Unbounded/duplicated media + presets, and a preset snapshot
 *     whose activeWallpaper named no kept asset. Counts, string
 *     lengths and ids are now capped/deduped (first wins), and a
 *     snapshot wallpaper must resolve to kept media or null.
 * Appearance only, as ever: no canonical data, IDs, taxonomy,
 * permissions, routing or execution state is read or written. */
const ALERT_HUES = {
  normal: (h: number) => h >= 180 && h <= 230, // blue/cyan
  warning: (h: number) => h >= 25 && h <= 55, // amber/orange
  critical: (h: number) => h >= 345 || h <= 15, // red
  success: (h: number) => h >= 90 && h <= 165, // green
} as const;

function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  const m = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(hex);
  if (!m) return null;
  const raw = m[1].length === 3 ? m[1].split('').map((c) => c + c).join('') : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = max === r ? (g - b) / d + (g < b ? 6 : 0)
    : max === g ? (b - r) / d + 2
    : (r - g) / d + 4;
  h *= 60;
  return { h, s, l };
}

/** A shade inside the meaning, or the law's colour. Exported for
 * the checker; the Studio's offered shades all pass. */
export function alertShadeOr(
  slot: keyof typeof ALERT_HUES,
  v: unknown,
  fallback: string,
): string {
  if (typeof v !== 'string') return fallback;
  const hsl = hexToHsl(v);
  if (!hsl || hsl.s < 0.35 || hsl.l < 0.25 || hsl.l > 0.8) return fallback;
  return ALERT_HUES[slot](hsl.h) ? v : fallback;
}

export const WALLPAPER_MAX_CHARS = 2_000_000; // ~1.5 MB file as base64
export const MEDIA_TOTAL_MAX_CHARS = 4_000_000; // importer's ~4 MB cap
export const MEDIA_MAX_ITEMS = 24;
export const PRESETS_MAX_ITEMS = 50;
const WALLPAPER_DATA_URL =
  /^data:image\/(?:png|jpeg|jpg|webp|gif|avif|bmp|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/;

/** Strict inline-image shape: base64 alphabet only, so the value
 * can never break out of url(...) or smuggle a second layer. */
export function isSafeWallpaperDataUrl(v: unknown): v is string {
  return typeof v === 'string' && v.length <= WALLPAPER_MAX_CHARS && WALLPAPER_DATA_URL.test(v);
}

/* Wave6 normalize depth: names/licenses are rendered labels, so
 * control + bidi-override characters (label spoofing) are
 * stripped, ids must be plain key-shaped strings (they become
 * React keys and wallpaper references — no quotes/spaces), a
 * persisted preset can never claim builtin (built-ins are
 * generated in code; a spoofed flag hid Delete and a spoofed
 * builtin id duplicated a React key), and createdAt is clamped
 * to a sane epoch range instead of trusting any finite number. */
const cappedString = (v: unknown, max: number): string =>
  typeof v === 'string'
    ? v.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, max)
    : '';
const SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const BUILTIN_PRESET_IDS = new Set([
  'preset-electric-blue', 'preset-stainless', 'preset-crypto', 'preset-ai-civ',
]);
const createdAtOr0 = (v: unknown): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 4_102_444_800_000
    ? v : 0;

function normalizeCore(p: Record<string, unknown>): Omit<AppearanceSettings, 'presets' | 'media' | 'activeWallpaper'> {
  const d = DEFAULT_APPEARANCE;
  const custom = isRecord(p.customTheme)
    ? {
        accent: hexOr(p.customTheme.accent, d.customTheme?.accent ?? '#00B7FF'),
        surface: hexOr(p.customTheme.surface, '#101010'),
        bg: hexOr(p.customTheme.bg, '#050505'),
      }
    : null;
  const alerts = isRecord(p.alertColors) ? p.alertColors : {};
  return {
    themeId: THEMES.some((t) => t.id === p.themeId) ? (p.themeId as string) : d.themeId,
    customTheme: custom,
    starGlow: oneOf(p.starGlow, ['blue', 'purple', 'silver', 'white', 'gold', 'custom'] as const, d.starGlow),
    starGlowCustom: hexOr(p.starGlowCustom, d.starGlowCustom),
    starAura: boolOr(p.starAura, d.starAura),
    starIdle: boolOr(p.starIdle, d.starIdle),
    starVoice: oneOf(p.starVoice, ['executive', 'friendly', 'strategic', 'scientific', 'mentor'] as const, d.starVoice),
    windowStyle: oneOf(p.windowStyle, ['glass', 'steel', 'carbon', 'neon', 'hud', 'transparent', 'deck'] as const, d.windowStyle),
    windowRadius: clampOr(p.windowRadius, 0, 24, d.windowRadius),
    windowOpacity: clampOr(p.windowOpacity, 0.55, 1, d.windowOpacity),
    windowGlow: clampOr(p.windowGlow, 0, 1, d.windowGlow),
    particlesEnabled: boolOr(p.particlesEnabled, d.particlesEnabled),
    effectsLevel: oneOf(p.effectsLevel, ['minimal', 'standard', 'enhanced', 'cinematic', 'extreme'] as const, d.effectsLevel),
    alertStyle: oneOf(p.alertStyle, ['futuristic', 'tactical', 'executive', 'ai'] as const, d.alertStyle),
    alertColors: {
      normal: alertShadeOr('normal', alerts.normal, STATUS_COLORS.normal),
      warning: alertShadeOr('warning', alerts.warning, STATUS_COLORS.warning),
      critical: alertShadeOr('critical', alerts.critical, STATUS_COLORS.critical),
      success: alertShadeOr('success', alerts.success, STATUS_COLORS.profit),
    },
    dynamicMood: boolOr(p.dynamicMood, d.dynamicMood),
    fontScale: oneOf(p.fontScale, ['compact', 'standard', 'comfortable'] as const, d.fontScale),
    globeType: oneOf(p.globeType, ['realistic', 'satellite', 'wireframe', 'terrain', 'tron', 'holographic', 'data', 'network', 'steel', 'electric'] as const, d.globeType),
    globeRoute: oneOf(p.globeRoute, ['blue', 'purple', 'gold', 'white'] as const, d.globeRoute),
    routeStyle: oneOf(p.routeStyle, ['solid', 'pulse', 'lightning', 'laser', 'stream'] as const, d.routeStyle),
    globeParticles: boolOr(p.globeParticles, d.globeParticles),
    tribePresence: oneOf(p.tribePresence, ['hologram', 'realistic', 'stylized', 'tactical', 'futuristic'] as const, d.tribePresence),
  };
}

export function normalizeAppearance(input: unknown): AppearanceSettings {
  if (!isRecord(input)) return { ...DEFAULT_APPEARANCE, presets: [], media: [] };
  const media: MediaAsset[] = [];
  const seenMedia = new Set<string>();
  let mediaChars = 0;
  for (const m of Array.isArray(input.media) ? input.media : []) {
    if (media.length >= MEDIA_MAX_ITEMS) break;
    if (!isRecord(m)) continue;
    if (typeof m.id !== 'string' || !SAFE_ID.test(m.id)) continue;
    if (seenMedia.has(m.id) || typeof m.name !== 'string' || m.kind !== 'wallpaper') continue;
    if (!isSafeWallpaperDataUrl(m.dataUrl)) continue;
    if (mediaChars + m.dataUrl.length > MEDIA_TOTAL_MAX_CHARS) continue;
    seenMedia.add(m.id);
    mediaChars += m.dataUrl.length;
    media.push({
      id: m.id,
      name: cappedString(m.name, 200) || 'Wallpaper',
      kind: 'wallpaper' as const,
      source: oneOf(m.source, ['User Uploaded', 'Public Domain', 'Creative Commons', 'Licensed', 'MTI6 Original'] as const, 'User Uploaded'),
      license: cappedString(m.license, 500),
      dataUrl: m.dataUrl,
      createdAt: createdAtOr0(m.createdAt),
    });
  }
  const presets: ThemePreset[] = [];
  const seenPresets = new Set<string>();
  for (const pr of Array.isArray(input.presets) ? input.presets : []) {
    if (presets.length >= PRESETS_MAX_ITEMS) break;
    if (!isRecord(pr)) continue;
    if (typeof pr.id !== 'string' || !SAFE_ID.test(pr.id) || BUILTIN_PRESET_IDS.has(pr.id)) continue;
    if (seenPresets.has(pr.id) || typeof pr.name !== 'string' || !isRecord(pr.snapshot)) continue;
    seenPresets.add(pr.id);
    const snap = pr.snapshot as Record<string, unknown>;
    presets.push({
      id: pr.id,
      name: cappedString(pr.name, 120) || 'Untitled preset',
      createdAt: createdAtOr0(pr.createdAt),
      /* builtin is never read back from storage (Wave6): only
       * builtinPresets() in code may mint a built-in. */
      snapshot: {
        ...normalizeCore(snap),
        /* A snapshot wallpaper must name kept media — applying a
         * preset can never point at a ghost/external asset. */
        activeWallpaper:
          typeof snap.activeWallpaper === 'string' && seenMedia.has(snap.activeWallpaper)
            ? snap.activeWallpaper
            : null,
      },
    });
  }
  return {
    ...normalizeCore(input),
    media,
    activeWallpaper:
      typeof input.activeWallpaper === 'string' &&
      media.some((m) => m.id === input.activeWallpaper)
        ? input.activeWallpaper
        : null,
    presets,
  };
}

export function loadAppearance(): AppearanceSettings {
  try {
    const raw = localStorage.getItem(APPEARANCE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE, presets: [] };
    return normalizeAppearance(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_APPEARANCE, presets: [] };
  }
}

export function saveAppearance(s: AppearanceSettings): void {
  try {
    /* W3-5: persist only the normalized shape, so a caller bug or
     * a hand-built object can never store what load would reject.
     * Valid Studio state round-trips unchanged (caps match the
     * importer's own limits). */
    localStorage.setItem(APPEARANCE_KEY, JSON.stringify(normalizeAppearance(s)));
  } catch {
    // Persistence is a nicety — the live application already happened.
  }
}

/** Relative luminance of a hex colour (WCAG 2.x), 0..1. */
export function hexLuminance(hex: string): number {
  const hsl = hexToHsl(hex);
  if (!hsl) return 0;
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two hex colours, 1..21. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [hexLuminance(a), hexLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Mix a hex colour toward pure black/white by t (0..1). Hue
 * angle is preserved (neutral target), so a shaded alert/accent
 * stays inside its colour-law meaning. */
function mixHex(hex: string, target: '#000000' | '#FFFFFF', t: number): string {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const to = target === '#FFFFFF' ? 255 : 0;
  const parts = [0, 2, 4].map((i) => {
    const v = parseInt(full.slice(i, i + 2), 16);
    return Math.round(v + (to - v) * t).toString(16).padStart(2, '0');
  });
  return `#${parts.join('')}`.toUpperCase();
}

/** Composite an rgba()/hex colour over a hex backdrop, returning
 * hex. Wave6: holographic-glass surfaces are rgba, so Wave5's
 * AA census filtered them out and the guarantee silently did
 * not cover that theme. The effective (composited) surface is
 * what text actually sits on. Exported for the checker. */
export function compositeOver(fg: string, bg: string): string {
  if (HEX_COLOR.test(fg)) return fg;
  const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)$/.exec(fg);
  if (!m || !HEX_COLOR.test(bg)) return bg;
  const a = m[4] === undefined ? 1 : Math.min(1, Math.max(0, Number(m[4])));
  const raw = bg.replace('#', '');
  const full = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw;
  const parts = [0, 1, 2].map((i) => {
    const under = parseInt(full.slice(i * 2, i * 2 + 2), 16);
    const over = Number(m[i + 1]);
    return Math.round(over * a + under * (1 - a)).toString(16).padStart(2, '0');
  });
  return `#${parts.join('')}`.toUpperCase();
}

/** bg + effective surface + effective surface2 as hex — every
 * tone text can sit on, rgba surfaces composited over the bg. */
export function effectiveSurfaces(t: ThemeDef): string[] {
  return [t.bg, compositeOver(t.surface, t.bg), compositeOver(t.surface2, t.bg)]
    .filter((c) => HEX_COLOR.test(c));
}

/** The pick itself when it already meets `min` against every
 * background; otherwise the nearest shade toward black/white
 * that does. Exported for the checker. Form only — a shade
 * inside the meaning, never a reassignment. */
export function readableShade(
  hex: string,
  backgrounds: string[],
  min: number,
  toward: '#000000' | '#FFFFFF',
): string {
  const bgs = backgrounds.filter((b) => HEX_COLOR.test(b));
  if (!HEX_COLOR.test(hex) || bgs.length === 0) return hex;
  if (bgs.every((b) => contrastRatio(hex, b) >= min)) return hex;
  for (let t = 0.05; t <= 1.0001; t += 0.05) {
    const shaded = mixHex(hex, toward, Math.min(1, t));
    if (bgs.every((b) => contrastRatio(shaded, b) >= min)) return shaded;
  }
  return toward;
}

export function resolveTheme(s: AppearanceSettings): ThemeDef {
  const t = THEMES.find((x) => x.id === s.themeId) ?? THEMES[0];
  if (t.id !== 'custom' || !s.customTheme) {
    /* Wave5: built-in accent-as-text must clear AA on surface2
     * too (purple-star violet was 4.34:1 there). Shade-adjust
     * only the theme accent; STATUS_COLORS.star — the colour
     * law itself — is untouched, and every other built-in
     * accent already passes and stands byte-identical. */
    const toward = contrastRatio('#FFFFFF', t.bg) >= contrastRatio('#0B0D10', t.bg)
      ? '#FFFFFF' : '#000000';
    /* Wave6: guarantee covers rgba surfaces too (composited),
     * and text/muted as well as accent. Every built-in already
     * passes, so all three stand byte-identical today; the
     * shade only fires if a future theme edit breaks AA. */
    const surfaces = effectiveSurfaces(t);
    return {
      ...t,
      text: readableShade(t.text, surfaces, 4.5, toward),
      muted: readableShade(t.muted, surfaces, 4.5, toward),
      accent: readableShade(t.accent, surfaces, 4.5, toward),
    };
  }
  /* W3-5: a custom light background must not inherit white text
   * (white-on-white cockpit). Wave4 guaranteed text/muted/
   * accent >= WCAG AA 4.5:1 on the bg for ANY pick. Wave5
   * closes the surface hole Wave4 could not see: white surface
   * on a black bg rendered white card text at 1.00:1, because
   * cards sit on surface, not bg. Now the guarantee covers bg
   * AND surface AND surface2 (= surface for custom, so no
   * third tone can strand the text). Daniel's bg always
   * stands; his surface stands whenever a text colour can read
   * on both, and only an incompatible surface is shaded toward
   * the bg until it can. His accent stands whenever readable
   * on both, else it is shaded (hue preserved) — never
   * silently swapped for a different colour. */
  const { bg } = s.customTheme;
  const light = contrastRatio('#0B0D10', bg) >= contrastRatio('#FFFFFF', bg);
  const text = light ? '#0B0D10' : '#FFFFFF';
  const toward = light ? '#000000' : '#FFFFFF';
  let surface = s.customTheme.surface;
  if (contrastRatio(text, surface) < 4.5) {
    /* Shade the surface toward the bg's pole (mixHex target is
     * the bg side: dark bg pulls a light surface down). The
     * endpoint is the pole itself, where text always reads. */
    const pole = light ? '#FFFFFF' : '#000000';
    for (let step = 0.05; step <= 1.0001; step += 0.05) {
      const shaded = mixHex(s.customTheme.surface, pole, Math.min(1, step));
      if (contrastRatio(text, shaded) >= 4.5) { surface = shaded; break; }
      surface = shaded;
    }
  }
  const surfaces = [bg, surface];
  const muted = readableShade(light ? '#46505E' : '#B8B8B8', surfaces, 4.5, toward);
  const accent = readableShade(s.customTheme.accent, surfaces, 4.5, toward);
  return {
    ...t,
    accent,
    surface,
    surface2: surface,
    bg,
    text,
    muted,
    ...(light
      ? { border: '#C9D2DE', glow: 'rgba(0,87,217,0.25)' }
      : {}),
  };
}

/* Globe Designer → map mapping (v223). A globe type is a preset
 * over the map-view controls: base style + terrain + floor mode.
 * The overlay treatment (Tron grid, holographic scanlines, data /
 * network dots) comes from the CSS layer keyed on
 * data-mti6-globe. Galaxy has no geography source and is not
 * offered. */
export function globeTypeToMap(globeType: GlobeType): {
  base: 'streets' | 'satellite' | 'floor';
  terrain: 'off' | 'hillshade';
  floorMode: 'filled' | 'wireframe';
} {
  switch (globeType) {
    case 'satellite':
      return { base: 'satellite', terrain: 'off', floorMode: 'filled' };
    case 'wireframe':
      return { base: 'floor', terrain: 'off', floorMode: 'wireframe' };
    case 'terrain':
      return { base: 'floor', terrain: 'hillshade', floorMode: 'filled' };
    case 'tron':
      return { base: 'floor', terrain: 'off', floorMode: 'wireframe' };
    case 'holographic':
    case 'data':
    case 'network':
    case 'steel':
    case 'electric':
      return { base: 'floor', terrain: 'off', floorMode: 'filled' };
    case 'realistic':
    default:
      return { base: 'streets', terrain: 'off', floorMode: 'filled' };
  }
}

/* The map-view key lives here so the Globe Designer can retarget
 * the map even while the World Globe screen is unmounted (the
 * screen's live listener only fires while it is mounted). */
export const MAP_VIEW_SEL_KEY = 'mti6_map_view_v1';

/** Apply a globe type to the stored map-view selection as well as
 * the appearance settings. Called by the Studio when Daniel picks
 * a globe type; the World Globe reads this key at mount, so the
 * design lands whether or not the map is on screen. */
export function applyGlobeDesign(globeType: GlobeType): void {
  try {
    const m = globeTypeToMap(globeType);
    const raw = localStorage.getItem(MAP_VIEW_SEL_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    /* A hand-edited non-record blob (string/array) must not
     * spread index keys into the stored map-view selection. */
    const prev = isRecord(parsed) ? parsed : {};
    /* Wave6: carry forward only the known map-view keys with
     * primitive values. Spreading the raw blob let hand-edited
     * keys (unbounded, any shape) persist forever through every
     * globe-design apply; readViewSel re-validates values. */
    const keep: Record<string, string | number | boolean | null> = {};
    for (const k of ['lens', 'night', 'places', 'flights', 'weather', 'cameras',
      'quakes', 'disasters', 'streams', 'timeTravel', 'cinematic',
      'simTime', 'tilt', 'yaw']) {
      const v = prev[k];
      if (typeof v === 'string' || typeof v === 'boolean' || v === null ||
        (typeof v === 'number' && Number.isFinite(v))) {
        keep[k] = v as string | number | boolean | null;
      }
    }
    localStorage.setItem(
      MAP_VIEW_SEL_KEY,
      JSON.stringify({ ...keep, base: m.base, terrain: m.terrain }),
    );
  } catch {
    // The live listener covers the mounted case; this is the
    // unmounted fallback.
  }
}

export function starGlowHex(s: AppearanceSettings): string {
  return s.starGlow === 'custom' ? s.starGlowCustom : STAR_GLOW_COLORS[s.starGlow];
}

/** Apply the settings to the live document: CSS variables + data
 * attributes. Called on boot and on every change — there is no
 * save step; the cockpit IS the preview. */
export function applyAppearance(raw: AppearanceSettings): void {
  if (typeof document === 'undefined') return;
  /* W3-5 defense in depth: the DOM only ever receives validated
   * scalars (colour-law hues, clamped numbers, known enums), even
   * if a caller bypasses load/save. Core-only normalization —
   * media dataUrls are NOT rescanned here, so slider drags never
   * regex megabytes; the one active wallpaper is shape-checked
   * below before it reaches url(). */
  const core = normalizeCore(isRecord(raw) ? (raw as unknown as Record<string, unknown>) : {});
  const s: AppearanceSettings = {
    ...core,
    media: Array.isArray(raw?.media) ? raw.media : [],
    activeWallpaper: typeof raw?.activeWallpaper === 'string' ? raw.activeWallpaper : null,
    presets: [],
  };
  const t = resolveTheme(s);
  const root = document.documentElement;
  const set = (k: string, v: string) => root.style.setProperty(k, v);
  set('--mti6-bg', t.bg);
  set('--mti6-surface', t.surface);
  set('--mti6-surface2', t.surface2);
  set('--mti6-accent', t.accent);
  set('--mti6-text', t.text);
  set('--mti6-muted', t.muted);
  set('--mti6-border', t.border);
  set('--mti6-glow', t.glow);
  /* star-glow / route vars are set below, shade-guarded. */
  /* Wave5: alert vars paint borders/shadows (non-text, WCAG
   * 3:1) and the focus ring must be visible on the deck it
   * sits on — amber was 1.66:1 and focus blue 2.07:1 on the
   * light theme. Applied shades are guarded to >= 3:1 on bg +
   * surface, hue/meaning preserved; a readable pick (every
   * default on the dark deck) stands byte-identical. The
   * stored pick is never rewritten — form at paint time only. */
  const toward = contrastRatio('#FFFFFF', t.bg) >= contrastRatio('#0B0D10', t.bg)
    ? '#FFFFFF' : '#000000';
  /* Wave6: surface2 included (cards sit there; Wave5 guarded
   * bg+surface only) and rgba surfaces composited. The STAR
   * glow border and globe route line are non-text identifiers,
   * so they join the >=3:1 guard — a white glow/route on the
   * light theme was 1.00:1. Stored picks never rewritten. */
  const alertBg = effectiveSurfaces(t);
  set('--mti6-star-glow', readableShade(starGlowHex(s), alertBg, 3, toward));
  set('--mti6-route', readableShade(GLOBE_ROUTE_COLORS[s.globeRoute], alertBg, 3, toward));
  set('--mti6-alert-normal', readableShade(s.alertColors.normal, alertBg, 3, toward));
  set('--mti6-alert-warning', readableShade(s.alertColors.warning, alertBg, 3, toward));
  set('--mti6-alert-critical', readableShade(s.alertColors.critical, alertBg, 3, toward));
  set('--mti6-alert-success', readableShade(s.alertColors.success, alertBg, 3, toward));
  set('--mti6-focus', readableShade('#00B7FF', alertBg, 3, toward));
  set('--mti6-win-radius', `${s.windowRadius}px`);
  set('--mti6-win-opacity', String(s.windowOpacity));
  set('--mti6-win-glow', String(s.windowGlow));
  set('--mti6-font-scale', s.fontScale === 'compact' ? '13px' : s.fontScale === 'comfortable' ? '15px' : '14px');
  root.dataset.mti6Theme = t.id;
  root.dataset.mti6Window = s.windowStyle;
  root.dataset.mti6Alert = s.alertStyle;
  root.dataset.mti6Presence = s.tribePresence;
  root.dataset.mti6Globe = s.globeType;
  root.dataset.mti6Effects = s.effectsLevel;
  root.dataset.mti6StarIdle = s.starIdle ? 'on' : 'off';
  root.dataset.mti6StarAura = s.starAura ? 'on' : 'off';
  root.dataset.mti6Particles = s.particlesEnabled ? 'on' : 'off';
  root.dataset.mti6RouteStyle = s.routeStyle;
  const found = s.media.find((m) => isRecord(m) && m.id === s.activeWallpaper);
  const active = found && isSafeWallpaperDataUrl(found.dataUrl) ? found : undefined;
  document.body.style.backgroundImage = active ? `url("${active.dataUrl}")` : '';
  document.body.style.backgroundSize = active ? 'cover' : '';
  document.body.style.backgroundAttachment = active ? 'fixed' : '';
  document.body.style.backgroundPosition = active ? 'center' : '';
  // Let live surfaces that read appearance (the World Globe's globe
  // design) re-read without a reload.
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('mti6:appearance'));
  }
}
