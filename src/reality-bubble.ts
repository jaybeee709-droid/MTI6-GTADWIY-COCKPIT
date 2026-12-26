/* Reality Bubble — adaptive focus rendering (owner Dec 26, 2026).
 * Highest available quality follows Daniel's character / virtual
 * drone camera; distant + unseen areas render progressively
 * cheaper in 3D, and the bubble adapts as he moves.
 *
 * Zones: INNER (highest device-supported detail) → MID (detailed
 * optimized) → OUTER (lower-detail 3D) → BEYOND (minimal/unloaded).
 * CesiumJS reality: one tileset has ONE maximumScreenSpaceError
 * (SSE), so the bubble is honest about the knobs that exist —
 * SSE + resolutionScale + tile cache + preload ancestors/siblings
 * + fog/atmosphere — biased toward what the camera looks at.
 * It cannot invent 8K detail the source tiles do not contain,
 * cannot make dated imagery live, and never auto-loads Google
 * photoreal tiles (explicit ULTRA/CINEMATIC tap + quota rules in
 * cesium-yahawah.ts still govern). Appearance only:
 * affectsCanonical false, execution DISABLED. */
import { pickGraphics, readDeviceCaps, viewportClass,
  type DeviceCaps, type GraphicsTier } from './appearance-modes';

export const REALITY_BUBBLE_CAN_EXECUTE = false as const;
export type BubbleSurface = 'FREE_ROAM' | 'DRONE' | 'WORLD_MAP'
  | 'WORLD_GLOBE' | 'CRYPTO_WORLD' | 'EARNINGS_WORLD';
export const BUBBLE_SURFACES: BubbleSurface[] = ['FREE_ROAM', 'DRONE',
  'WORLD_MAP', 'WORLD_GLOBE', 'CRYPTO_WORLD', 'EARNINGS_WORLD'];
export type BubbleZoneId = 'INNER' | 'MID' | 'OUTER' | 'BEYOND';
export interface BubbleZone {
  id: BubbleZoneId; label: string; quality: string;
  /** Share of the bubble radius this zone spans (cumulative). */
  radiusShare: number;
  /** Cesium SSE target while this zone dominates the view. */
  sse: number; preload: boolean;
}
export const BUBBLE_ZONES: BubbleZone[] = [
  { id: 'INNER', label: '🔵 Inner Bubble', radiusShare: 0.25, sse: 1.5,
    quality: 'Highest available device-supported quality: building textures, roads, trees, water, sky, shadows, characters, animals, vehicles', preload: true },
  { id: 'MID', label: '🟣 Middle Zone', radiusShare: 0.6, sse: 4,
    quality: 'Detailed 3D with optimized textures', preload: true },
  { id: 'OUTER', label: '⚫ Outer Zone', radiusShare: 1, sse: 12,
    quality: 'Lower-detail 3D, still real geography', preload: false },
  { id: 'BEYOND', label: '🌐 Beyond View', radiusShare: Infinity, sse: 32,
    quality: 'Minimal rendering or unloaded until approached', preload: false },
];
export const zoneForDistance = (distanceM: number, radiusM: number): BubbleZoneId => {
  if (!Number.isFinite(distanceM) || radiusM <= 0) return 'BEYOND';
  const r = distanceM / radiusM;
  return r <= 0.25 ? 'INNER' : r <= 0.6 ? 'MID' : r <= 1 ? 'OUTER' : 'BEYOND';
};

/* ---- Quality settings a profile can actually control ---- */
export interface BubbleSettings {
  /** Inner-bubble radius in metres at street level. */
  innerRadiusM: number;
  /** 0..1 — how hard quality concentrates near Daniel. */
  focus: number;
  /** Render resolution scale cap (1 = device pixels). */
  resolutionScale: number;
  /** Tile cache budget MB for the bubble. */
  cacheMb: number;
  shadows: boolean; atmosphere: boolean; water: boolean;
  vegetation: boolean; characters: boolean;
  /** Prefer smooth movement over max detail when fps drops. */
  smoothFirst: boolean;
  /** Frame-rate target the adapter defends. */
  fpsTarget: number;
  /** Preload the direction of travel / camera facing. */
  preloadAhead: boolean;
}
export interface BubbleProfile {
  id: string; name: string; builtin: boolean;
  note: string; settings: BubbleSettings;
}
const S = (p: Partial<BubbleSettings>): BubbleSettings => ({
  innerRadiusM: 400, focus: 0.8, resolutionScale: 1, cacheMb: 192,
  shadows: true, atmosphere: true, water: true, vegetation: true,
  characters: true, smoothFirst: true, fpsTarget: 30,
  preloadAhead: true, ...p,
});
export const BUILTIN_PROFILES: BubbleProfile[] = [
  { id: 'reality-bubble', name: '💠 Reality Bubble', builtin: true,
    note: 'Max detail around you, adaptive 3D beyond — the built-in mode',
    settings: S({}) },
  { id: 'my-reality-bubble', name: '⭐ My Reality Bubble', builtin: true,
    note: 'Your personalized bubble — edit it or save your own under CUSTOM',
    settings: S({ innerRadiusM: 600, focus: 0.9 }) },
  { id: 'cinematic-world', name: '🎬 Cinematic World', builtin: true,
    note: 'Maximum lighting, shadows, textures, atmosphere',
    settings: S({ innerRadiusM: 800, focus: 0.7, cacheMb: 320, fpsTarget: 24, smoothFirst: false }) },
  { id: 'maximum-performance', name: '🚀 Maximum Performance', builtin: true,
    note: 'Reduced distant detail, stable frame rate, lower data',
    settings: S({ innerRadiusM: 200, focus: 0.6, resolutionScale: 0.75, cacheMb: 96, shadows: false, fpsTarget: 60 }) },
  { id: 'drone-explorer', name: '🚁 Drone Explorer', builtin: true,
    note: 'High-detail terrain, adaptive buildings, long view distance',
    settings: S({ innerRadiusM: 1500, focus: 0.65, cacheMb: 256 }) },
  { id: 'everyday', name: '🌤️ Everyday', builtin: true,
    note: 'Satellite + HD balance for daily use',
    settings: S({ innerRadiusM: 300, focus: 0.5, resolutionScale: 0.85, cacheMb: 128 }) },
  { id: 'maximum', name: '👑 Maximum', builtin: true,
    note: 'Photorealistic + Ultra 3D + 8K target where hardware + source allow',
    settings: S({ innerRadiusM: 1000, focus: 0.85, cacheMb: 384, fpsTarget: 24, smoothFirst: false }) },
  /* Data Saving (owner Dec 26): fetch only what Daniel looks
   * at — no preload ahead, tiny bubble + cache, half
   * resolution, effects/vegetation off, distant stays cheap.
   * Pairs with the 💎 QUALITY Data Saving profile (Standard
   * free layers, never photoreal Google tiles). */
  { id: 'data-saving', name: '📉 Data Saving', builtin: true,
    note: 'Least data: no preload, small bubble + cache, free layers',
    settings: S({ innerRadiusM: 120, focus: 0.9, resolutionScale: 0.5,
      cacheMb: 48, shadows: false, water: false, vegetation: false,
      fpsTarget: 30, preloadAhead: false }) },
];
export const builtinProfile = (id: string) =>
  BUILTIN_PROFILES.find((p) => p.id === id) ?? BUILTIN_PROFILES[0];

/* ---- Guardian: clamp a profile to this device, honestly ---- */
export interface GuardianResult {
  settings: BubbleSettings; tier: GraphicsTier; device: string;
  clamped: string[]; unsupported: string[];
}
const TIER_CAPS: Record<GraphicsTier, { radius: number; scale: number; cache: number }> = {
  LOW: { radius: 250, scale: 0.6, cache: 96 },
  MEDIUM: { radius: 500, scale: 0.85, cache: 160 },
  HIGH: { radius: 900, scale: 1, cache: 256 },
  ULTRA: { radius: 2000, scale: 1, cache: 384 },
};
export function guardianClamp(want: BubbleSettings,
  caps: DeviceCaps = readDeviceCaps()): GuardianResult {
  const pick = pickGraphics(caps);
  const cap = TIER_CAPS[pick.tier];
  const clamped: string[] = [];
  const s = { ...want };
  const clampNum = (k: 'innerRadiusM' | 'resolutionScale' | 'cacheMb', max: number) => {
    if (s[k] > max) { clamped.push(`${k} ${s[k]}→${max} (${pick.tier} device cap)`); s[k] = max; }
  };
  clampNum('innerRadiusM', cap.radius);
  clampNum('resolutionScale', cap.scale);
  clampNum('cacheMb', cap.cache);
  if (caps.saveData && s.preloadAhead) {
    s.preloadAhead = false; clamped.push('preloadAhead off (data saver on)');
  }
  if (caps.reducedMotion && s.smoothFirst === false) {
    s.smoothFirst = true; clamped.push('smoothFirst on (reduced motion)');
  }
  return { settings: s, tier: pick.tier, clamped, unsupported: [],
    device: `${viewportClass(caps.screenW)} · ${pick.tier} · ${pick.reason}` };
}

/* ---- The live plan the renderer applies ---- */
export interface BubblePlan {
  surface: BubbleSurface; profileId: string;
  /** Effective inner radius now (altitude/speed/fps adapted). */
  radiusM: number; sse: number; resolutionScale: number;
  cacheBytes: number; preloadAncestors: boolean; preloadSiblings: boolean;
  shadows: boolean; atmosphere: boolean; water: boolean;
  /** 0..1 adapter health; <1 means it stepped down to hold fps. */
  health: number; label: string; truth: string;
}
/* Bubble size slider (owner Dec 26): Daniel slides the bubble
 * big or small around his drone / character. 1 = profile size,
 * 0.25 = tight quarter, 3 = triple. Saved on-device in prefs;
 * bigger = more tiles/data, smaller = less. Guardian device
 * caps still clamp the base profile first. */
export const BUBBLE_SIZE_MIN = 0.25;
export const BUBBLE_SIZE_MAX = 3;
export const clampBubbleSize = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n)
    ? Math.min(BUBBLE_SIZE_MAX, Math.max(BUBBLE_SIZE_MIN, n)) : 1;
};
export const bubbleSizeLabel = (scale: number): string =>
  `${Math.round(clampBubbleSize(scale) * 100)}%`;
export function planBubble(input: {
  profile: BubbleProfile; surface: BubbleSurface;
  altitudeM?: number; speedMps?: number; fps?: number | null;
  caps?: DeviceCaps; sizeScale?: number;
}): BubblePlan {
  const g = guardianClamp(input.profile.settings, input.caps);
  const s = g.settings;
  const alt = Math.max(0, input.altitudeM ?? 0);
  const speed = Math.max(0, input.speedMps ?? 0);
  /* Bubble grows with altitude (drone high = terrain + big
   * structures) and speed (prepare where Daniel is heading),
   * shrinks when fps falls below target (smooth movement wins
   * when the profile says so). Unknown fps never shrinks it. */
  const sizeScale = clampBubbleSize(input.sizeScale ?? 1);
  let radius = s.innerRadiusM * sizeScale
    * (1 + Math.min(alt, 5000) / 2500)
    * (1 + Math.min(speed, 60) / 120);
  let health = 1;
  if (input.fps != null && Number.isFinite(input.fps) && input.fps > 0
    && input.fps < s.fpsTarget) {
    health = Math.max(0.35, input.fps / s.fpsTarget);
    if (s.smoothFirst) radius *= health;
  }
  /* SSE: focus concentrates detail — inner zone sharpest; the
   * single-tileset SSE is the inner/mid blend, outer stays cheap
   * because Cesium already drops detail with screen-space error. */
  const inner = BUBBLE_ZONES[0].sse, mid = BUBBLE_ZONES[1].sse;
  const sse = +(inner + (mid - inner) * (1 - s.focus) / Math.max(health, 0.35)).toFixed(2);
  return {
    surface: input.surface, profileId: input.profile.id,
    radiusM: Math.round(radius), sse: Math.min(sse, 16),
    resolutionScale: s.resolutionScale,
    cacheBytes: Math.round(s.cacheMb * Math.min(sizeScale, 2) * 1024 * 1024),
    preloadAncestors: s.preloadAhead, preloadSiblings: s.preloadAhead,
    shadows: s.shadows && g.tier !== 'LOW',
    atmosphere: s.atmosphere, water: s.water, health: +health.toFixed(2),
    label: `${input.profile.name} · bubble ${Math.round(radius)}m (${bubbleSizeLabel(sizeScale)}) · SSE ${Math.min(sse, 16)} · ${g.tier}`,
    truth: 'Adaptive focus rendering over dated/source-limited tiles — '
      + 'never live reconstruction, never fake 8K where source detail ends',
  };
}

/* ---- Custom profiles: create / rename / duplicate / delete /
 * set default. Stored on-device only; unlimited as practical
 * storage allows (sanitized cap 64, junk dropped). ---- */
export const BUBBLE_PREFS_KEY = 'mti6.reality-bubble.v1';
export interface BubblePrefs {
  activeId: string; defaultId: string;
  /** Slider size around drone/character: 0.25 tight … 3 big. */
  sizeScale: number;
  custom: BubbleProfile[]; affectsCanonical: false;
}
const cleanName = (n: unknown) =>
  typeof n === 'string' ? n.trim().slice(0, 48) : '';
export function sanitizeSettings(raw: unknown): BubbleSettings {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const num = (k: string, d: number, lo: number, hi: number) => {
    const v = Number(p[k]); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
  };
  const bool = (k: string, d: boolean) => typeof p[k] === 'boolean' ? p[k] as boolean : d;
  return {
    innerRadiusM: num('innerRadiusM', 400, 50, 5000),
    focus: num('focus', 0.8, 0, 1),
    resolutionScale: num('resolutionScale', 1, 0.4, 1),
    cacheMb: num('cacheMb', 192, 32, 512),
    shadows: bool('shadows', true), atmosphere: bool('atmosphere', true),
    water: bool('water', true), vegetation: bool('vegetation', true),
    characters: bool('characters', true), smoothFirst: bool('smoothFirst', true),
    fpsTarget: num('fpsTarget', 30, 12, 120),
    preloadAhead: bool('preloadAhead', true),
  };
}
export function sanitizeBubblePrefs(raw: unknown): BubblePrefs {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const seen = new Set<string>();
  const custom: BubbleProfile[] = [];
  for (const row of Array.isArray(p.custom) ? p.custom : []) {
    const r = (row && typeof row === 'object' ? row : {}) as Record<string, unknown>;
    const name = cleanName(r.name);
    const id = typeof r.id === 'string' && /^custom-[a-z0-9-]{1,40}$/.test(r.id) ? r.id : '';
    if (!name || !id || seen.has(id) || custom.length >= 64) continue;
    seen.add(id);
    custom.push({ id, name, builtin: false,
      note: cleanName(r.note) || 'Custom profile',
      settings: sanitizeSettings(r.settings) });
  }
  const known = (id: unknown) => typeof id === 'string'
    && (BUILTIN_PROFILES.some((b) => b.id === id) || seen.has(id)) ? id : 'reality-bubble';
  return { activeId: known(p.activeId), defaultId: known(p.defaultId),
    sizeScale: clampBubbleSize(p.sizeScale ?? 1),
    custom, affectsCanonical: false };
}
export const allProfiles = (prefs: BubblePrefs): BubbleProfile[] =>
  [...BUILTIN_PROFILES, ...prefs.custom];
export const profileById = (prefs: BubblePrefs, id: string): BubbleProfile =>
  allProfiles(prefs).find((p) => p.id === id) ?? BUILTIN_PROFILES[0];
export function loadBubblePrefs(): BubblePrefs {
  try { return sanitizeBubblePrefs(JSON.parse(localStorage.getItem(BUBBLE_PREFS_KEY) ?? 'null')); }
  catch { return sanitizeBubblePrefs(null); }
}
export function saveBubblePrefs(prefs: BubblePrefs): BubblePrefs {
  const clean = sanitizeBubblePrefs(prefs);
  try {
    localStorage.setItem(BUBBLE_PREFS_KEY, JSON.stringify(clean));
    window.dispatchEvent(new Event('mti6-reality-bubble'));
  } catch { /* local pref only */ }
  return clean;
}
const newId = (prefs: BubblePrefs) => {
  let n = prefs.custom.length + 1;
  while (prefs.custom.some((c) => c.id === `custom-${n}`)) n++;
  return `custom-${n}`;
};
export function createCustomProfile(prefs: BubblePrefs, name: string,
  settings: BubbleSettings, note = 'Custom profile'): BubblePrefs {
  const clean = cleanName(name);
  if (!clean) return prefs;
  const profile: BubbleProfile = { id: newId(prefs), name: clean,
    builtin: false, note: cleanName(note) || 'Custom profile',
    settings: sanitizeSettings(settings) };
  return saveBubblePrefs({ ...prefs, custom: [...prefs.custom, profile],
    activeId: profile.id });
}
export function renameProfile(prefs: BubblePrefs, id: string, name: string): BubblePrefs {
  const clean = cleanName(name);
  if (!clean) return prefs;
  return saveBubblePrefs({ ...prefs, custom: prefs.custom.map((c) =>
    c.id === id ? { ...c, name: clean } : c) });
}
export function duplicateProfile(prefs: BubblePrefs, id: string): BubblePrefs {
  const src = profileById(prefs, id);
  return createCustomProfile(prefs, `${src.name.replace(/^[^\w]+/, '')} copy`,
    { ...src.settings }, `Copy of ${src.name}`);
}
export function deleteProfile(prefs: BubblePrefs, id: string): BubblePrefs {
  const custom = prefs.custom.filter((c) => c.id !== id);
  return saveBubblePrefs({ ...prefs, custom,
    activeId: prefs.activeId === id ? 'reality-bubble' : prefs.activeId,
    defaultId: prefs.defaultId === id ? 'reality-bubble' : prefs.defaultId });
}
export const setActiveProfile = (prefs: BubblePrefs, id: string) =>
  saveBubblePrefs({ ...prefs, activeId: id });
export const setDefaultProfile = (prefs: BubblePrefs, id: string) =>
  saveBubblePrefs({ ...prefs, defaultId: id, activeId: id });
/** Slide bubble big/small; persists + broadcasts for live apply. */
export const setBubbleSizeScale = (prefs: BubblePrefs, scale: number) =>
  saveBubblePrefs({ ...prefs, sizeScale: clampBubbleSize(scale) });

/* ---- Type-or-speak creator: STAR/bots interpret only settings
 * the renderer actually supports; the rest is named unsupported,
 * never pretended enabled. ---- */
export interface InstructionResult {
  settings: BubbleSettings; applied: string[]; unsupported: string[];
}
export function settingsFromInstruction(text: string,
  base: BubbleSettings = BUILTIN_PROFILES[0].settings): InstructionResult {
  const q = ` ${text.toLowerCase()} `;
  const s = { ...base }; const applied: string[] = []; const unsupported: string[] = [];
  const hit = (re: RegExp, label: string, fn: () => void) => {
    if (re.test(q)) { fn(); applied.push(label); }
  };
  hit(/maximum|as realistic as|highest|ultra|8k|photoreal/, 'maximum nearby detail',
    () => { s.focus = 0.95; s.innerRadiusM = Math.max(s.innerRadiusM, 700); });
  hit(/smooth|frame ?rate|no lag|performance|fast/, 'smooth movement first',
    () => { s.smoothFirst = true; s.fpsTarget = Math.max(s.fpsTarget, 45); });
  hit(/distant|far away|basic 3d|lower.*detail/, 'distant areas basic 3D',
    () => { s.focus = Math.max(s.focus, 0.85); });
  hit(/drone|fly|aerial|terrain/, 'drone terrain + view distance',
    () => { s.innerRadiusM = Math.max(s.innerRadiusM, 1200); s.preloadAhead = true; });
  hit(/cinematic|lighting|shadow/, 'cinematic lighting + shadows',
    () => { s.shadows = true; s.atmosphere = true; });
  hit(/no shadow|shadows off/, 'shadows off', () => { s.shadows = false; });
  hit(/water|ocean|river/, 'water reflections on', () => { s.water = true; });
  hit(/people|animals|characters|vehicles/, 'characters + life near you',
    () => { s.characters = true; });
  hit(/trees|grass|vegetation|nature/, 'vegetation near you',
    () => { s.vegetation = true; });
  hit(/save data|data saving|less data|low data/, 'data saving: no preload, small bubble + cache',
    () => { s.preloadAhead = false; s.cacheMb = Math.min(s.cacheMb, 48);
      s.innerRadiusM = Math.min(s.innerRadiusM, 200);
      s.resolutionScale = Math.min(s.resolutionScale, 0.5);
      s.vegetation = false; s.shadows = false; });
  hit(/battery/, 'battery saver', () => {
    s.resolutionScale = Math.min(s.resolutionScale, 0.75); s.fpsTarget = 30; });
  for (const [re, label] of [
    [/live (people|traffic|cars)|real[- ]time (people|traffic)/, 'live people/traffic — no connected feed, stays SIM/NOT_CONNECTED'],
    [/inside|interior|indoors/, 'building interiors — not in source tiles'],
    [/8k everywhere|whole (earth|world) 8k/, '8K everywhere — source detail is the limit'],
    [/night vision|x-?ray/, 'night-vision/X-ray rendering — not supported'],
  ] as [RegExp, string][]) if (re.test(q)) unsupported.push(label);
  return { settings: sanitizeSettings(s), applied, unsupported };
}
export const BUBBLE_TRUTH = {
  followsCharacterOrDrone: true, zones: 4, customProfiles: true,
  sizeSlider: '0.25x-3x around drone/character, saved on-device',
  unsupportedNamedNeverFaked: true, googleTapQuotaRulesUnchanged: true,
  sourceDetailIsTheLimit: true, affectsCanonical: false,
  execution: 'DISABLED',
} as const;
