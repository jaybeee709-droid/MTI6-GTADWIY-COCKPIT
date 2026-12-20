// Landmark windows (owner, Dec 19 2026): every landmark gets a
// little toggle button; clicking opens a resizable info screen —
// main photo top half, information bottom half, photo selector,
// video-camera toggle for past videos / present live feeds in a
// scrollable selector. Joined to the EXISTING models (single
// homes, no duplicate registry): landmarks from
// world-landmarks-feeds.ts ALL_LANDMARKS, credited real photos
// from real-photo-pack.ts (attribution + source link always
// rendered), live selector from PUBLIC_FEED_ENTRIES (rights
// gates honoured, freshness UNMEASURED until a real fetch),
// past selector honest NOT_CONNECTED (no archive wired).
// People/cars/things: description only when clicked in the info
// area — clothing colours, never identification, never tracking.
// Drag edges resize, square full/medium, line minimize to thin
// purple bottom bar, green bubble dot restores. CAN_EXECUTE=false.
import { ALL_LANDMARKS, PUBLIC_FEED_ENTRIES, FEED_GAPS } from './world-landmarks-feeds';
import { REAL_PHOTO_PACK, type RealPhoto } from './real-photo-pack';

export const LANDMARK_CAN_EXECUTE = false as const;
export const MINIMIZE_BAR_COLOR = '#8B5CFF' as const; // purple, owner pick
export const RESTORE_DOT_COLOR = '#32D74B' as const; // green bubble
export const LANDMARK_STORAGE_KEY = 'mti6-landmark-windows-v1';

export interface LandmarkPhoto {
  id: string; label: string;
  status: 'REAL_PHOTO_CREDITED' | 'GAP_AWAITING_VERIFIED_PHOTO';
  note: string; photo: RealPhoto | null;
}
export interface LandmarkVideo {
  id: string; label: string; kind: 'past' | 'live';
  status: string; note: string;
}
export interface Landmark {
  id: string; name: string; place: string; kind: string; icon: string; accent: string;
  info: string; investSignal: string;
  peopleClothingColors: 'NO_DATA';
  photos: LandmarkPhoto[]; videos: LandmarkVideo[];
}
const ICONS: Record<string, string> = { LANDMARK: '📍', BRIDGE: '🌉', WATER: '💦', STREET: '🛣️', PARK: '🌳', TRANSIT: '🚠', STRUCTURE: '🏛️' };
const photoById = new Map(REAL_PHOTO_PACK.map((p) => [p.id, p]));
const liveVideos = (): LandmarkVideo[] => PUBLIC_FEED_ENTRIES.map((f) => ({
  id: f.id, label: f.label, kind: 'live' as const,
  status: f.rightsGate === 'PUBLIC_TERMS' ? 'UNMEASURED' : f.rightsGate,
  note: `${f.area} · ${f.source}`,
}));
const pastVideos = (): LandmarkVideo[] => [
  { id: 'past-archive', label: 'Past videos — archive', kind: 'past', status: 'NOT_CONNECTED',
    note: 'No past-video archive wired yet; present public feeds only, nothing recorded or tracked.' },
  ...FEED_GAPS.map((g) => ({ id: g.id, label: g.label, kind: 'past' as const, status: 'GAP', note: g.reason })),
];
export const LANDMARKS: Landmark[] = ALL_LANDMARKS.map((e) => {
  const photos: LandmarkPhoto[] = e.photoIds.length
    ? e.photoIds.map((pid) => {
        const photo = photoById.get(pid) ?? null;
        return { id: pid, label: photo?.title ?? pid,
          status: photo ? 'REAL_PHOTO_CREDITED' as const : 'GAP_AWAITING_VERIFIED_PHOTO' as const,
          note: photo ? photo.attribution : 'Photo id recorded, pack entry missing — GAP, never fake imagery.',
          photo };
      })
    : [{ id: 'gap', label: 'Photo — GAP', status: 'GAP_AWAITING_VERIFIED_PHOTO' as const,
        note: e.note, photo: null }];
  return {
    id: e.id, name: e.label, place: `${e.area}, ${e.country}`, kind: e.kind,
    icon: ICONS[e.kind] ?? '📍', accent: '#00B7FF',
    info: e.note,
    investSignal: 'Place activity / tourism signal — NO_DATA until a public feed fetch is measured.',
    peopleClothingColors: 'NO_DATA' as const,
    photos, videos: [...liveVideos(), ...pastVideos()],
  };
});

export type WindowSizeMode = 'medium' | 'full';
export interface LandmarkWindowState {
  landmarkId: string; open: boolean; minimized: boolean;
  sizeMode: WindowSizeMode; width: number; height: number;
  photoId: string; videoKind: 'past' | 'live'; videoId: string;
}
export const WINDOW_MIN = { width: 320, height: 380 } as const;
export const WINDOW_MAX = { width: 1400, height: 1100 } as const;
export function defaultWindow(landmarkId: string, viewportWidth?: number): LandmarkWindowState {
  const size = clampWindowSize(560, 720, viewportWidth);
  return { landmarkId, open: true, minimized: false, sizeMode: 'medium', ...size, photoId: '', videoKind: 'live', videoId: '' };
}
/** Viewport-capped clamp (Lane 5 mobile proof): on a 360px phone the
 *  window can never exceed viewport-24px, so right-offset stacking
 *  cannot push it off the left edge. Desktop max stays 1400. */
export function clampWindowSize(width: number, height: number, viewportWidth?: number): { width: number; height: number } {
  const cap = viewportWidth && viewportWidth > 0
    ? Math.min(WINDOW_MAX.width, Math.max(280, viewportWidth - 24))
    : WINDOW_MAX.width;
  return {
    width: Math.min(cap, Math.max(Math.min(WINDOW_MIN.width, cap), Math.round(width))),
    height: Math.min(WINDOW_MAX.height, Math.max(WINDOW_MIN.height, Math.round(height))),
  };
}
/** Square toggle: full <-> medium. Line toggle: minimize to purple bar. */
export function toggleFull(w: LandmarkWindowState): LandmarkWindowState {
  return { ...w, sizeMode: w.sizeMode === 'full' ? 'medium' : 'full', minimized: false };
}
export function minimizeWindow(w: LandmarkWindowState): LandmarkWindowState {
  return { ...w, minimized: true };
}
export function restoreWindow(w: LandmarkWindowState): LandmarkWindowState {
  return { ...w, open: true, minimized: false };
}
export function parseLandmarkWindows(raw: string | null): LandmarkWindowState[] {
  try {
    const p = JSON.parse(raw ?? '[]') as Partial<LandmarkWindowState>[];
    if (!Array.isArray(p)) return [];
    const known = new Set(LANDMARKS.map((l) => l.id));
    return p.filter((w) => typeof w.landmarkId === 'string' && known.has(w.landmarkId)).map((w) => {
      const d = defaultWindow(w.landmarkId as string);
      const size = clampWindowSize(typeof w.width === 'number' ? w.width : d.width, typeof w.height === 'number' ? w.height : d.height);
      return { ...d, ...size, open: w.open !== false, minimized: w.minimized === true,
        sizeMode: w.sizeMode === 'full' ? 'full' as const : 'medium' as const,
        photoId: typeof w.photoId === 'string' ? w.photoId : d.photoId,
        videoKind: w.videoKind === 'past' ? 'past' as const : 'live' as const,
        videoId: typeof w.videoId === 'string' ? w.videoId : d.videoId };
    });
  } catch { return []; }
}
export function loadLandmarkWindows(): LandmarkWindowState[] {
  try { return parseLandmarkWindows(localStorage.getItem(LANDMARK_STORAGE_KEY)); } catch { return []; }
}
export function saveLandmarkWindows(ws: LandmarkWindowState[]): void {
  try { localStorage.setItem(LANDMARK_STORAGE_KEY, JSON.stringify(ws)); } catch { /* session-only, never claimed saved */ }
}
export function validateLandmarks(): string[] {
  const e: string[] = [];
  if (LANDMARK_CAN_EXECUTE !== false) e.push('CAN_EXECUTE false');
  for (const l of LANDMARKS) {
    if (l.peopleClothingColors !== 'NO_DATA') e.push(`${l.id} people clothing NO_DATA`);
    if (!l.photos.length || l.photos.some((p) => p.status === 'REAL_PHOTO_CREDITED' && !p.photo?.attribution)) e.push(`${l.id} credited photos`);
    if (l.photos.some((p) => p.status === 'GAP_AWAITING_VERIFIED_PHOTO' && p.photo)) e.push(`${l.id} gap pictureless`);
    if (!l.videos.some((v) => v.kind === 'live') || !l.videos.some((v) => v.kind === 'past')) e.push(`${l.id} past+live`);
  }
  return e;
}
