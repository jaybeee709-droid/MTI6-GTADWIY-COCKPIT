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
