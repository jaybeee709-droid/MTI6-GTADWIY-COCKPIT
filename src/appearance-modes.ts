/* Appearance modes switch (owner Dec 23 2026: "Lets do all
 * modes to switch between them 3d, live digital and hologram").
 * One cast (STAR + 12 Tribes + 7 Angels + workers), three looks:
 *  - 3D: depth stage, perspective tilt follows touch, layered
 *    shadow/scale. Honest: styled depth over the realistic
 *    figures, NOT a photoreal 3D model yet.
 *  - LIVE DIGITAL: real-time talking/moving figures (existing).
 *  - HOLOGRAM: translucent projection look in-page (scanlines,
 *    glow cone). Honest seam: AR/VR hologram in the room is
 *    NOT_CONNECTED — no device claimed, Daniel approves first.
 * Appearance only: never changes canonical data, IDs, taxonomy,
 * provenance, verification, financial state, permissions,
 * authority, routing, credentials or execution. */
export type AppearanceMode = 'ARROWS' | 'REALISTIC' | '3D' | 'LIVE_DIGITAL' | 'HOLOGRAM' | 'ROBOT';
import { ANGEL_LOOKS, TRIBE_LOOKS } from './bot-embodiment';

export const APPEARANCE_MODES: { id: AppearanceMode; label: string; blurb: string }[] = [
  { id: 'ARROWS', label: 'ARROWS', blurb: 'Color-code arrow people, fast read' },
  { id: 'REALISTIC', label: 'REALISTIC', blurb: 'Realistic royal people / robots' },
  { id: '3D', label: '3D', blurb: 'Depth stage, tilt follows your touch' },
  { id: 'LIVE_DIGITAL', label: 'LIVE DIGITAL', blurb: 'Real-time talking and moving' },
  { id: 'HOLOGRAM', label: 'HOLOGRAM', blurb: 'Projection look in-page; room AR not connected' },
  { id: 'ROBOT', label: 'ROBOT / MECH', blurb: 'Same team in robot form' },
];

/** Same identity color in every mode: STAR purple, Tribe robe,
 * Angel glow, worker blue. Identity never changes with mode. */
export function identityColor(id: string, kind: string): string {
  if (kind === 'STAR') return '#8B5CFF';
  if (kind === 'TRIBE') return TRIBE_LOOKS.find((l) => l.principalId === id)?.robe ?? '#00B7FF';
  if (kind === 'ANGEL') return ANGEL_LOOKS.find((a) => a.id === id)?.glow ?? '#00B7FF';
  return '#0080FF';
}

export const APPEARANCE_MODE_TRUTH = {
  photoreal3dModel: false,
  arHologramDevice: 'NOT_CONNECTED',
  hologramInPageProjection: true,
  affectsCanonical: false,
  execution: 'NOT_CONNECTED',
} as const;

const KEY = 'mti6-appearance-mode';
export function loadAppearanceMode(): AppearanceMode {
  try {
    const v = localStorage.getItem(KEY);
    return APPEARANCE_MODES.some((m) => m.id === v) ? (v as AppearanceMode) : 'LIVE_DIGITAL';
  } catch { return 'LIVE_DIGITAL'; }
}
export function saveAppearanceMode(m: AppearanceMode): void {
  try { localStorage.setItem(KEY, m); } catch { /* local pref only */ }
}

/** 3D stage tilt from pointer offset, clamped natural. */
export function tilt3d(px: number, py: number, cx: number, cy: number) {
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  return { rotateY: clamp((px - cx) / 18, 16), rotateX: clamp(-(py - cy) / 24, 10) };
}

export function validateAppearanceModes(): string[] {
  const bad: string[] = [];
  if (APPEARANCE_MODES.length !== 6) bad.push('modes-not-6');
  if (new Set(APPEARANCE_MODES.map((m) => m.id)).size !== 6) bad.push('dup-modes');
  if (APPEARANCE_MODE_TRUTH.arHologramDevice !== 'NOT_CONNECTED') bad.push('ar-claimed');
  if (APPEARANCE_MODE_TRUTH.affectsCanonical !== false) bad.push('canonical');
  if (APPEARANCE_MODE_TRUTH.execution !== 'NOT_CONNECTED') bad.push('execution');
  return bad;
}

/* Graphics mode (owner Dec 23 2026: "some devices might not
 * handle the graphics so bots set the best modes depending on
 * device; graphics mode in settings"). AUTO: bots read device
 * capability (cores, memory, pixel ratio, screen, data saver,
 * reduced motion, connection) and pick the best of the 6 modes
 * + quality. MANUAL: Daniel's tap overrides and sticks.
 * Capability is measured from the browser where available;
 * unknown values are UNKNOWN, never invented as strong. */
export type GraphicsControl = 'AUTO' | 'MANUAL';
export type GraphicsTier = 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';
export interface DeviceCaps {
  cores: number | null; memoryGb: number | null; dpr: number | null;
  screenW: number | null; saveData: boolean; reducedMotion: boolean;
  connection: string | null;
}
export interface GraphicsPick {
  tier: GraphicsTier; mode: AppearanceMode; score: number;
  animation: 'OFF' | 'REDUCED' | 'FULL'; shadows: boolean; particles: boolean;
  reason: string;
}
/** Viewport class for phone/tablet/desktop (blueprint
 * breakpoints: 360 phone, 640 large phone, 1024 tablet).
 * Measured from the live viewport, so rotate, split-screen
 * and foldable posture changes reclassify honestly. */
export type ViewportClass = 'PHONE' | 'TABLET' | 'DESKTOP' | 'UNKNOWN';
export function viewportClass(widthPx: number | null): ViewportClass {
  if (widthPx == null || !Number.isFinite(widthPx) || widthPx <= 0) return 'UNKNOWN';
  return widthPx <= 640 ? 'PHONE' : widthPx <= 1024 ? 'TABLET' : 'DESKTOP';
}
export function readDeviceCaps(): DeviceCaps {
  const nav = typeof navigator !== 'undefined' ? (navigator as any) : {};
  const conn = nav.connection ?? {};
  return {
    cores: nav.hardwareConcurrency ?? null,
    memoryGb: nav.deviceMemory ?? null,
    dpr: typeof window !== 'undefined' ? window.devicePixelRatio ?? null : null,
    /* Live viewport width, not physical screen width: a
     * tablet in split-screen or a rotated phone must pick
     * graphics for the space MTI6 actually has. */
    screenW: typeof window !== 'undefined'
      ? window.innerWidth || window.screen?.width || null : null,
    saveData: conn.saveData === true,
    reducedMotion: typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    connection: conn.effectiveType ?? null,
  };
}
export function pickGraphics(c: DeviceCaps): GraphicsPick {
  let score = 0;
  if (c.cores != null) score += c.cores >= 8 ? 3 : c.cores >= 4 ? 2 : c.cores >= 2 ? 1 : 0;
  if (c.memoryGb != null) score += c.memoryGb >= 8 ? 3 : c.memoryGb >= 4 ? 2 : c.memoryGb >= 2 ? 1 : 0;
  if (c.dpr != null && c.dpr >= 2) score += 1;
  if (c.screenW != null && c.screenW >= 1200) score += 1;
  if (c.saveData) score -= 3;
  if (c.connection === '2g' || c.connection === 'slow-2g') score -= 2;
  if (c.connection === '3g') score -= 1;
  const tier: GraphicsTier = score >= 7 ? 'ULTRA' : score >= 5 ? 'HIGH' : score >= 3 ? 'MEDIUM' : 'LOW';
  const mode: AppearanceMode = tier === 'ULTRA' ? 'HOLOGRAM' : tier === 'HIGH' ? 'LIVE_DIGITAL'
    : tier === 'MEDIUM' ? 'REALISTIC' : 'ARROWS';
  return {
    tier, mode, score,
    animation: c.reducedMotion ? 'OFF' : tier === 'LOW' ? 'REDUCED' : 'FULL',
    shadows: tier === 'HIGH' || tier === 'ULTRA',
    particles: tier === 'ULTRA',
    reason: `score ${score} from cores ${c.cores ?? 'UNKNOWN'}, memory ${c.memoryGb ?? 'UNKNOWN'}GB, dpr ${c.dpr ?? 'UNKNOWN'}, viewport ${c.screenW ?? 'UNKNOWN'}px ${viewportClass(c.screenW)}${c.saveData ? ', data saver on' : ''}${c.reducedMotion ? ', reduced motion' : ''}`,
  };
}
const GKEY = 'mti6-graphics-control';
export function loadGraphicsControl(): GraphicsControl {
  try {
    const v = localStorage.getItem(GKEY);
    if (v === 'AUTO' || v === 'MANUAL') return v;
    return localStorage.getItem(KEY) ? 'MANUAL' : 'AUTO';
  } catch { return 'AUTO'; }
}
export function saveGraphicsControl(g: GraphicsControl): void {
  try { localStorage.setItem(GKEY, g); } catch { /* local pref only */ }
}
/** Effective mode: AUTO = bots pick best for this device. */
export function effectiveAppearanceMode(): AppearanceMode {
  return loadGraphicsControl() === 'AUTO' ? pickGraphics(readDeviceCaps()).mode : loadAppearanceMode();
}
export const GRAPHICS_TRUTH = {
  autoPicksBestForDevice: true, manualOverrideSticks: true,
  unknownCapsNeverInvented: true, affectsCanonical: false, execution: 'NOT_CONNECTED',
} as const;
