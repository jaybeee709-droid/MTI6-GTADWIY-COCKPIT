// Camera Safety (owner Dec 25 19:13 EST): HIS cameras as bot eyes —
// car, body, room/place cameras for travel + night-stay safety.
// Privacy law: generic motion / person-present only. NO face
// recognition, NO identity, NO tracking strangers. Free Roam bots
// mimic general appearance only, slightly-not-them, no identity claim.
// Footage is his: local-first, registry/settings/event-log in
// localStorage only, no footage blobs in IndexedDB (stays v3),
// no auto-share, no auto-call — officer view + 911 are owner taps.
export type CameraKind = 'car' | 'body' | 'room' | 'place';
export type CameraSource = 'hls' | 'jpeg' | 'device' | 'none';
export interface OwnerCamera {
  id: string; name: string; kind: CameraKind; place: string;
  source: CameraSource; url: string; armed: boolean; createdAt: number;
}
export interface CameraEvent {
  id: string; cameraId: string; cameraName: string; ts: number;
  kind: 'motion' | 'person-present' | 'manual' | 'night-guard';
  note: string; motionPct: number | null;
}
export interface CameraSettings {
  sensitivity: 'low' | 'medium' | 'high';
  nightGuard: boolean; sound: boolean; retentionDays: number;
  viewers: 'only-me' | 'officer-link'; shareExpiryHrs: number;
  shareLocationInSummary: boolean;
}
export const CAM_KEY = 'mti6_owner_cameras_v1';
export const CAM_EVENT_KEY = 'mti6_camera_events_v1';
export const CAM_SETTINGS_KEY = 'mti6_camera_settings_v1';
export const CAM_SHARE_KEY = 'mti6_camera_officer_shares_v1';
export const DEFAULT_CAM_SETTINGS: CameraSettings = {
  sensitivity: 'medium', nightGuard: false, sound: true,
  retentionDays: 7, viewers: 'only-me', shareExpiryHrs: 24,
  shareLocationInSummary: false,
};
export const SENSITIVITY_THRESHOLD: Record<CameraSettings['sensitivity'], number> =
  { low: 18, medium: 8, high: 3 }; // % of frame changed
function load<T>(key: string, fallback: T): T {
  try { const r = localStorage.getItem(key); return r ? (JSON.parse(r) as T) : fallback; }
  catch { return fallback; }
}
function save(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* full/blocked: state stays in memory */ }
}
export const loadCameras = (): OwnerCamera[] => {
  const v = load<OwnerCamera[]>(CAM_KEY, []);
  return Array.isArray(v) ? v.filter((c) => c && c.id && c.name) : [];
};
export const saveCameras = (c: OwnerCamera[]) => save(CAM_KEY, c);
export const loadCamSettings = (): CameraSettings =>
  ({ ...DEFAULT_CAM_SETTINGS, ...load<Partial<CameraSettings>>(CAM_SETTINGS_KEY, {}) });
export const saveCamSettings = (s: CameraSettings) => save(CAM_SETTINGS_KEY, s);
export function loadCamEvents(retentionDays: number): CameraEvent[] {
  const v = load<CameraEvent[]>(CAM_EVENT_KEY, []);
  const cut = Date.now() - retentionDays * 86400000;
  return (Array.isArray(v) ? v : []).filter((e) => e && e.ts >= cut).slice(0, 300);
}
export const saveCamEvents = (e: CameraEvent[]) => save(CAM_EVENT_KEY, e.slice(0, 300));
export function cameraStatus(c: OwnerCamera, playing: boolean): string {
  if (c.source === 'none' || (c.source !== 'device' && !c.url.trim())) return 'NOT_CONNECTED';
  if (playing) return c.source === 'jpeg' ? 'NEAR-LIVE STILL' : 'LIVE — PLAYING';
  return 'UNVERIFIED — tap TEST';
}
/** Stream label law: JPEG still is NEAR-LIVE w/ timestamp, never
 *  LIVE VIDEO; HLS is live only while actually playing. */
export function streamLabel(c: OwnerCamera, playing: boolean, ts: number): string {
  if (c.source === 'jpeg') return `NEAR-LIVE STILL · ${new Date(ts).toLocaleTimeString()}`;
  if (playing) return 'LIVE VIDEO — playing now';
  return 'NOT PLAYING — not live';
}
export interface OfficerShare { code: string; eventId: string; expiresAt: number; }
export function makeOfficerShare(eventId: string, expiryHrs: number): OfficerShare {
  const code = Array.from(crypto.getRandomValues(new Uint8Array(6)))
    .map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, 10).toUpperCase();
  const share = { code, eventId, expiresAt: Date.now() + expiryHrs * 3600000 };
  const all = load<OfficerShare[]>(CAM_SHARE_KEY, []).filter((s) => s.expiresAt > Date.now());
  save(CAM_SHARE_KEY, [...all, share]);
  return share;
}
/** Owner-tap officer package: plain summary an officer can read.
 *  Contains no footage blob and no secret; playback stays on the
 *  owner's device/platform, shown by him. */
export function officerPackage(ev: CameraEvent, cam: OwnerCamera | undefined,
  share: OfficerShare, locationNote: string): string {
  return [
    'MTI6 CAMERA SAFETY — OFFICER VIEW PACKAGE (owner-shared)',
    `Share code: ${share.code} · expires ${new Date(share.expiresAt).toLocaleString()}`,
    `Event: ${ev.kind} · ${new Date(ev.ts).toLocaleString()}`,
    `Camera: ${ev.cameraName}${cam ? ` (${cam.kind}${cam.place ? ` · ${cam.place}` : ''})` : ''}`,
    `Note: ${ev.note}`,
    locationNote ? `Location (owner chose to share): ${locationNote}` : 'Location: not shared',
    'Playback: owner opens MTI6 📹 Live Feed / Cameras → ▶ PLAYBACK and plays this event time for the officer.',
    'Detection is generic motion/person-present only — no face recognition or identity claim.',
  ].join('\n');
}
