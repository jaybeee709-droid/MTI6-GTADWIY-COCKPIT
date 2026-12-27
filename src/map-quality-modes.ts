/* Universal Map Appearance & Quality Selector (owner Dec 26,
 * 2026). Nothing removed: 3D, HD, Ultra 3D and 8K all stay,
 * on every map screen — World Map, World Globe, Crypto World,
 * Earnings World, Drone, Free-Roam. Three different axes that
 * combine: 3D = geographic depth/geometry, HD/4K/8K = render
 * resolution TARGET, Ultra 3D = detail/effects, Photorealistic
 * = presentation. Example: Satellite + Ultra 3D + 8K + Live
 * Aircraft + Weather.
 * Honesty: a resolution target never creates detail the source
 * imagery does not have, and never renders past what the device
 * can show — the effective scale is capped by the real canvas
 * and labelled stepped-down when capped. Ultra tiers keep the
 * existing quota guard: photoreal Google tiles start only on
 * Daniel's explicit tap in the Earth panel, never auto-load,
 * never cached offline, never charge. Appearance only:
 * affectsCanonical false, execution DISABLED. */
import { saveQMode } from './cesium-yahawah';

export const MAP_QUALITY_EXECUTION = 'DISABLED' as const;
export const MAP_QUALITY_PREFS_KEY = 'mti6.map.quality.v1';

/* ---- Display modes (how the world looks) ---- */
export type MapDisplayAxis = 'GEOMETRY' | 'RESOLUTION' | 'DETAIL' | 'PRESENTATION' | 'CAMERA';
export interface MapDisplayMode {
  id: string; icon: string; label: string; axis: MapDisplayAxis;
  seam: string; state: 'WIRED' | 'WIRED_FREE' | 'KEY_STORED' | 'NOT_CONNECTED';
  note: string;
}
export const MAP_DISPLAY_MODES: MapDisplayMode[] = [
  { id: 'flat-2d', icon: '🗺️', label: 'Flat 2D', axis: 'GEOMETRY', seam: 'WorldMapEngine flat + 2D no-WebGL fallback', state: 'WIRED_FREE', note: 'Full-screen flat world map' },
  { id: 'globe-3d', icon: '🌎', label: '3D Globe', axis: 'GEOMETRY', seam: 'CesiumJS spherical Earth', state: 'WIRED_FREE', note: 'Interactive spherical Earth, free layers' },
  { id: 'satellite', icon: '🛰️', label: 'Satellite', axis: 'PRESENTATION', seam: 'Esri dated aerial + NASA GIBS', state: 'WIRED_FREE', note: 'Real satellite/aerial imagery, dated — never live' },
  { id: 'city-3d', icon: '🏙️', label: '3D City', axis: 'GEOMETRY', seam: 'Google Photorealistic 3D Tiles via Cesium ion', state: 'KEY_STORED', note: 'Photoreal buildings on explicit ULTRA tap only' },
  { id: 'terrain-3d', icon: '🌄', label: 'Terrain 3D', axis: 'GEOMETRY', seam: 'Cesium World Terrain (ion) step-down tier', state: 'KEY_STORED', note: 'Mountains, valleys, elevation where available' },
  { id: 'hd', icon: '💎', label: 'HD', axis: 'RESOLUTION', seam: 'Cesium HD free tier (SSE 8)', state: 'WIRED_FREE', note: 'High-definition rendering, free detail' },
  { id: 'full-hd', icon: '🔷', label: 'Full HD', axis: 'RESOLUTION', seam: 'Quality ladder FULL_HD → HD renderer, 1080p target', state: 'WIRED_FREE', note: '1080p rendering target, device-capped' },
  { id: 'ultra-hd-4k', icon: '✨', label: 'Ultra HD 4K', axis: 'RESOLUTION', seam: 'Quality ladder ULTRA_HD_4K → ULTRA HD photoreal', state: 'KEY_STORED', note: '4K rendering target on explicit tap' },
  { id: 'ultra-3d', icon: '💠', label: 'Ultra 3D', axis: 'DETAIL', seam: 'Quality ladder ULTRA_3D → ULTRA HD photoreal', state: 'KEY_STORED', note: 'Highest available 3D detail and effects' },
  { id: 'ultra-8k', icon: '👑', label: '8K Ultra', axis: 'RESOLUTION', seam: 'Quality ladder ULTRA_8K → CINEMATIC 8K', state: 'KEY_STORED', note: '8K target on supported hardware only; source detail is the limit' },
  { id: 'photorealistic', icon: '🌅', label: 'Photorealistic', axis: 'PRESENTATION', seam: 'Google photoreal mesh + local sky/sun/water', state: 'KEY_STORED', note: 'Realistic lighting, textures, water, atmosphere' },
  { id: 'drone', icon: '🚁', label: 'Drone', axis: 'CAMERA', seam: "Yahawah's World virtual drone camera", state: 'WIRED', note: 'Virtual aerial exploration — never live drone footage' },
  { id: 'free-roam', icon: '🚶', label: 'Free-Roam', axis: 'CAMERA', seam: "Yahawah's World ground-level + Cesium Earth", state: 'WIRED', note: 'Ground-level interactive exploration' },
  { id: 'command', icon: '🔵', label: 'Command', axis: 'PRESENTATION', seam: 'Electric-blue intelligence styling (local)', state: 'WIRED', note: 'Local style; geography unchanged' },
];

/* ---- Quality ladder (render resolution + detail) ----
 * qMode maps onto the existing Cesium renderer modes
 * (cesium-yahawah QUALITY_MODES) so quota guards, entry clamp
 * and explicit-tap rules stay exactly as built. */
export type MapQualityId =
  | 'AUTO' | 'STANDARD' | 'HD' | 'FULL_HD'
  | 'ULTRA_HD_4K' | 'ULTRA_3D' | 'ULTRA_8K' | 'CUSTOM';
export interface MapQualityMode {
  id: MapQualityId; icon: string; label: string;
  targetWidth: number; /* render width target px; 0 = device */
  sse: number; /* Cesium maximumScreenSpaceError (lower = sharper) */
  scaleCap: number; /* resolutionScale ceiling, phone-safe */
  photoreal: boolean; /* Google tiles — explicit tap + token */
  qMode: string; /* existing renderer mode id */
  note: string;
}
export const MAP_QUALITY_MODES: MapQualityMode[] = [
  { id: 'AUTO', icon: '🧠', label: 'Auto', targetWidth: 0, sse: 8, scaleCap: 1, photoreal: false, qMode: 'AUTO', note: 'Bots pick best for this device + height' },
  { id: 'STANDARD', icon: '✨', label: 'Standard', targetWidth: 854, sse: 16, scaleCap: 0.5, photoreal: false, qMode: 'CLEAR', note: 'Fast + free, whole Earth, smooth on any phone' },
  { id: 'HD', icon: '💎', label: 'HD', targetWidth: 1280, sse: 8, scaleCap: 0.75, photoreal: false, qMode: 'HD', note: '720p target, free detail, streets + labels' },
  { id: 'FULL_HD', icon: '🔷', label: 'Full HD', targetWidth: 1920, sse: 6, scaleCap: 1, photoreal: false, qMode: 'HD', note: '1080p target, free layers at full sharpness' },
  { id: 'ULTRA_HD_4K', icon: '✨', label: 'Ultra HD 4K', targetWidth: 3840, sse: 3, scaleCap: 1, photoreal: true, qMode: 'ULTRA_HD', note: '4K target + photoreal places, explicit tap' },
  { id: 'ULTRA_3D', icon: '💠', label: 'Ultra 3D', targetWidth: 3840, sse: 2, scaleCap: 1, photoreal: true, qMode: 'ULTRA_HD', note: 'Highest 3D detail/effects, explicit tap' },
  { id: 'ULTRA_8K', icon: '👑', label: '8K Ultra', targetWidth: 7680, sse: 1.5, scaleCap: 1, photoreal: true, qMode: 'CINEMATIC_8K', note: '8K target near you, supported hardware only' },
  { id: 'CUSTOM', icon: '🎛️', label: 'Custom', targetWidth: 0, sse: 8, scaleCap: 1, photoreal: false, qMode: 'HD', note: 'Your advanced controls below decide' },
];
export const mapQualityById = (id: string): MapQualityMode =>
  MAP_QUALITY_MODES.find((m) => m.id === id) ?? MAP_QUALITY_MODES[0];

/* ---- Custom quality profiles (one tap combos) ---- */
export interface MapQualityProfile {
  id: string; icon: string; label: string; combo: string;
  quality: MapQualityId; display: string; note: string;
  /* Advanced controls this profile applies in one tap (owner
   * Dec 26 Data Saving). Absent = keep Daniel's controls. */
  controls?: Partial<WorldRenderingControls>;
}
export const MAP_QUALITY_PROFILES: MapQualityProfile[] = [
  { id: 'everyday', icon: '🌤️', label: 'Everyday', combo: 'Satellite + HD', quality: 'HD', display: 'satellite', note: 'Free, fast, every day' },
  { id: 'cinematic', icon: '🎬', label: 'Cinematic', combo: 'Photorealistic + Ultra 3D + 4K', quality: 'ULTRA_3D', display: 'photorealistic', note: 'Lighting + atmosphere, explicit tap for photoreal' },
  { id: 'maximum', icon: '👑', label: 'Maximum', combo: 'Photorealistic + Ultra 3D + 8K', quality: 'ULTRA_8K', display: 'photorealistic', note: 'Everything maxed where hardware + source allow' },
  { id: 'performance', icon: '⚡', label: 'Performance', combo: 'Standard + smooth', quality: 'STANDARD', display: 'flat-2d', note: 'Optimized detail, smooth movement first' },
  /* Data Saving (owner Dec 26): least data that still shows the
   * real world — Standard free layers only (never photoreal
   * Google tiles), half resolution, low detail everywhere,
   * vegetation/effects off, short draw distance, 30fps. Pair
   * with the Reality Bubble Data Saving profile (no preload,
   * small bubble + cache) so tiles are fetched only for what
   * Daniel is actually looking at. */
  { id: 'data-saving', icon: '📉', label: 'Data Saving', combo: 'Standard + no preload', quality: 'STANDARD', display: 'flat-2d', note: 'Least data: free layers, low detail, no photoreal tiles',
    controls: { resolutionScale: 0.5, textureQuality: 'LOW', terrainDetail: 'LOW',
      buildingDetail: 'LOW', lightingShadows: false, waterReflections: false,
      atmosphere: false, vegetationDetail: 'OFF', drawDistanceKm: 10,
      antiAliasing: false, frameRateTarget: 30, autoOptimize: true } },
];

/* ---- Advanced quality controls (Settings → Appearance
 * Studio → World Rendering). Local prefs only. ---- */
export interface WorldRenderingControls {
  resolutionScale: number; /* 0.5–1 phone-safe ceiling */
  textureQuality: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
  terrainDetail: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
  buildingDetail: 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
  lightingShadows: boolean;
  waterReflections: boolean;
  atmosphere: boolean;
  vegetationDetail: 'OFF' | 'LOW' | 'MEDIUM' | 'HIGH';
  drawDistanceKm: number;
  antiAliasing: boolean;
  frameRateTarget: 30 | 60 | 120;
  autoOptimize: boolean;
}
export const WORLD_RENDERING_DEFAULTS: WorldRenderingControls = {
  resolutionScale: 0.75, textureQuality: 'HIGH', terrainDetail: 'HIGH',
  buildingDetail: 'HIGH', lightingShadows: true, waterReflections: true,
  atmosphere: true, vegetationDetail: 'MEDIUM', drawDistanceKm: 50,
  antiAliasing: true, frameRateTarget: 60, autoOptimize: true,
};
const LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'];
const VEG = ['OFF', 'LOW', 'MEDIUM', 'HIGH'];
export function sanitizeWorldRendering(raw: unknown): WorldRenderingControls {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const lvl = (v: unknown, d: string) => (typeof v === 'string' && LEVELS.includes(v) ? v : d);
  const scale = typeof r.resolutionScale === 'number' && Number.isFinite(r.resolutionScale)
    ? Math.min(1, Math.max(0.5, r.resolutionScale)) : WORLD_RENDERING_DEFAULTS.resolutionScale;
  const draw = typeof r.drawDistanceKm === 'number' && Number.isFinite(r.drawDistanceKm)
    ? Math.min(500, Math.max(1, Math.round(r.drawDistanceKm))) : WORLD_RENDERING_DEFAULTS.drawDistanceKm;
  return {
    resolutionScale: scale,
    textureQuality: lvl(r.textureQuality, 'HIGH') as WorldRenderingControls['textureQuality'],
    terrainDetail: lvl(r.terrainDetail, 'HIGH') as WorldRenderingControls['terrainDetail'],
    buildingDetail: lvl(r.buildingDetail, 'HIGH') as WorldRenderingControls['buildingDetail'],
    lightingShadows: r.lightingShadows !== false,
    waterReflections: r.waterReflections !== false,
    atmosphere: r.atmosphere !== false,
    vegetationDetail: (typeof r.vegetationDetail === 'string' && VEG.includes(r.vegetationDetail)
      ? r.vegetationDetail : 'MEDIUM') as WorldRenderingControls['vegetationDetail'],
    drawDistanceKm: draw,
    antiAliasing: r.antiAliasing !== false,
    frameRateTarget: r.frameRateTarget === 30 || r.frameRateTarget === 120 ? r.frameRateTarget : 60,
    autoOptimize: r.autoOptimize !== false,
  };
}

/* ---- Persisted prefs: one quality for every map screen ---- */
export interface MapQualityPrefs {
  quality: MapQualityId;
  profile: string | null;
  display: string;
  controls: WorldRenderingControls;
  affectsCanonical: false;
}
export function sanitizeMapQualityPrefs(raw: unknown): MapQualityPrefs {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    quality: MAP_QUALITY_MODES.some((m) => m.id === r.quality)
      ? (r.quality as MapQualityId) : 'CUSTOM', // owner Dec 26: start quality custom mode
    profile: MAP_QUALITY_PROFILES.some((p) => p.id === r.profile)
      ? (r.profile as string) : null,
    display: MAP_DISPLAY_MODES.some((d) => d.id === r.display)
      ? (r.display as string) : 'satellite',
    controls: sanitizeWorldRendering(r.controls),
    affectsCanonical: false,
  };
}
/* One tap applies a profile whole: quality + display + any
 * advanced controls the profile carries (Data Saving). */
export function applyMapQualityProfile(
  prefs: MapQualityPrefs, profileId: string,
): MapQualityPrefs {
  const p = MAP_QUALITY_PROFILES.find((x) => x.id === profileId);
  if (!p) return sanitizeMapQualityPrefs(prefs);
  return sanitizeMapQualityPrefs({
    ...prefs, quality: p.quality, profile: p.id, display: p.display,
    controls: p.controls ? { ...prefs.controls, ...p.controls } : prefs.controls,
  });
}
export function loadMapQualityPrefs(): MapQualityPrefs {
  try { return sanitizeMapQualityPrefs(JSON.parse(localStorage.getItem(MAP_QUALITY_PREFS_KEY) ?? 'null')); }
  catch { return sanitizeMapQualityPrefs(null); }
}
/* Saving broadcasts to every mounted Earth (mti6-quality event
 * via saveQMode) so all map screens switch together. Ultra
 * photoreal still starts only on explicit tap in the Earth
 * panel — the entry clamp there is unchanged. */
export function saveMapQualityPrefs(next: MapQualityPrefs): MapQualityPrefs {
  const clean = sanitizeMapQualityPrefs(next);
  try { localStorage.setItem(MAP_QUALITY_PREFS_KEY, JSON.stringify(clean)); } catch { /* nicety */ }
  try { saveQMode(mapQualityById(clean.quality).qMode); } catch { /* nicety */ }
  return clean;
}

/* ---- Effective render plan: target vs real device ----
 * Unknown device facts stay UNKNOWN; the plan never claims a
 * resolution the canvas cannot show. */
export interface DeviceCaps {
  canvasWidth: number | null; /* CSS px of the map canvas */
  devicePixelRatio: number | null;
  cores: number | null;
  memoryGb: number | null;
}
export interface EffectiveQuality {
  quality: MapQualityId; qMode: string; sse: number;
  resolutionScale: number; photoreal: boolean;
  targetWidth: number; effectiveWidth: number | null;
  cappedByDevice: boolean; label: string;
}
export function effectiveQuality(
  quality: MapQualityId, caps: DeviceCaps,
  controls: WorldRenderingControls = WORLD_RENDERING_DEFAULTS,
): EffectiveQuality {
  const mode = mapQualityById(quality);
  const dpr = caps.devicePixelRatio && caps.devicePixelRatio > 0 ? caps.devicePixelRatio : null;
  const canvas = caps.canvasWidth && caps.canvasWidth > 0 ? caps.canvasWidth : null;
  let scale = Math.min(mode.scaleCap, controls.resolutionScale === 0.75 && quality !== 'CUSTOM' ? mode.scaleCap : controls.resolutionScale);
  if (quality === 'CUSTOM') scale = Math.min(1, controls.resolutionScale);
  /* AUTO: weak/unknown device steps down, strong device up. */
  if (quality === 'AUTO') {
    const weak = (caps.cores !== null && caps.cores <= 4)
      || (caps.memoryGb !== null && caps.memoryGb <= 4);
    scale = weak ? 0.5 : 0.75;
  }
  const deviceWidth = canvas !== null && dpr !== null ? Math.round(canvas * dpr) : null;
  const target = mode.targetWidth;
  const effectiveWidth = deviceWidth === null ? null
    : Math.min(target === 0 ? Number.POSITIVE_INFINITY : target,
      Math.round(deviceWidth * scale));
  const cappedByDevice = target > 0 && deviceWidth !== null && deviceWidth < target;
  const label = cappedByDevice
    ? `${mode.label} target ${target}px — this device shows ${deviceWidth}px, stepped down honestly`
    : target > 0
      ? `${mode.label} target ${target}px${effectiveWidth ? ` · rendering ${effectiveWidth}px` : ' · device width UNKNOWN'}`
      : `${mode.label} · device-sized rendering`;
  return {
    quality, qMode: mode.qMode, sse: mode.sse,
    resolutionScale: Math.round(scale * 100) / 100,
    photoreal: mode.photoreal, targetWidth: target,
    effectiveWidth, cappedByDevice, label,
  };
}

/* Screens the selector must appear on (owner Dec 26). */
export const MAP_QUALITY_SCREENS = [
  'world-map', 'world-globe', 'crypto-world',
  'earnings-world', 'drone', 'free-roam',
] as const;

export function mapQualityViolations(): string[] {
  const v: string[] = [];
  const ids = MAP_QUALITY_MODES.map((m) => m.id).join(',');
  if (ids !== 'AUTO,STANDARD,HD,FULL_HD,ULTRA_HD_4K,ULTRA_3D,ULTRA_8K,CUSTOM') v.push('ladder-order');
  if (MAP_DISPLAY_MODES.length !== 14) v.push('display-modes');
  if (MAP_QUALITY_PROFILES.length !== 5) v.push('profiles');
  const saver = MAP_QUALITY_PROFILES.find((p) => p.id === 'data-saving');
  if (!saver || saver.quality !== 'STANDARD'
    || mapQualityById(saver.quality).photoreal
    || saver.controls?.resolutionScale !== 0.5
    || saver.controls?.vegetationDetail !== 'OFF'
    || (saver.controls?.drawDistanceKm ?? 999) > 10) v.push('data-saving-not-lean');
  if (MAP_QUALITY_MODES.some((m) => m.scaleCap > 1)) v.push('scale-over-1');
  if (MAP_QUALITY_MODES.filter((m) => m.photoreal).some((m) => m.qMode !== 'ULTRA_HD' && m.qMode !== 'CINEMATIC_8K')) v.push('photoreal-not-ultra');
  if (MAP_DISPLAY_MODES.some((d) => d.state === 'NOT_CONNECTED')) v.push('dead-display-mode');
  const phone = effectiveQuality('ULTRA_8K', { canvasWidth: 360, devicePixelRatio: 2, cores: 8, memoryGb: 4 });
  if (!phone.cappedByDevice || (phone.effectiveWidth ?? 99999) > 720) v.push('8k-not-capped');
  return v;
}
