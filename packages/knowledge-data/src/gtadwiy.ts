// GTADWIY Free Roam shell — owner endorsed Dec 14, 2026: World Engine
// first (reality layer), GTADWIY on top (free-roam layer), own major
// nav section. Honesty law: checkpoints are local-recorded real saved
// state only (empty = empty, never seeded); places/buildings render
// recorded data where it exists, else NOT_CONNECTED; STAR/Tribe
// presence is panel presence, no fake avatars walking; shopping is
// external merchant links only where real, no purchasing execution;
// launch art is conceptual CSS art, labelled conceptual — never
// claimed photorealistic. CAN_EXECUTE stays false platform-wide.

export const GTADWIY_CHECKPOINT_KEY = 'mti6_gtadwiy_checkpoints_v1';
// Session state reuses the existing GlobeX session record
// (mti6_globex_session_v1) — no second session key, no split-brain saves.
export const GTADWIY_MAX_CHECKPOINTS = 50;

export interface GtadwiyCheckpoint {
  id: string;
  label: string;
  placeId: string;
  savedAt: string; // ISO, recorded at save time
}

export interface GtadwiyPlace {
  id: string;
  label: string;
  kind: 'city' | 'district' | 'headquarters' | 'landmark';
  // Recorded-data state for enterable interiors. No recorded interior
  // data exists yet, so every place is honestly NOT_CONNECTED inside.
  interior: 'NOT_CONNECTED';
  note: string;
}

// Starting destinations are named places only — no invented building
// data, businesses, or opportunity figures attached to them.
export const GTADWIY_PLACES: GtadwiyPlace[] = [
  { id: 'bronx', label: 'Bronx', kind: 'district', interior: 'NOT_CONNECTED', note: 'Home district. Interior data not recorded yet.' },
  { id: 'manhattan', label: 'Manhattan', kind: 'district', interior: 'NOT_CONNECTED', note: 'Skyline district. Interior data not recorded yet.' },
  { id: 'brooklyn-bridge', label: 'Brooklyn Bridge', kind: 'landmark', interior: 'NOT_CONNECTED', note: 'Landmark crossing. Interior data not recorded yet.' },
  { id: 'star-hq', label: 'STAR Headquarters', kind: 'headquarters', interior: 'NOT_CONNECTED', note: 'Command presence panel. Facility data not recorded yet.' },
  { id: 'research-tower', label: 'Research Tower', kind: 'headquarters', interior: 'NOT_CONNECTED', note: 'Tribe facility concept. Interior data not recorded yet.' },
];

export function loadCheckpoints(storage: Pick<Storage, 'getItem'> | null): GtadwiyCheckpoint[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(GTADWIY_CHECKPOINT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is GtadwiyCheckpoint =>
        !!c && typeof c === 'object' &&
        typeof (c as GtadwiyCheckpoint).id === 'string' &&
        typeof (c as GtadwiyCheckpoint).label === 'string' &&
        typeof (c as GtadwiyCheckpoint).placeId === 'string' &&
        typeof (c as GtadwiyCheckpoint).savedAt === 'string' &&
        GTADWIY_PLACES.some((p) => p.id === (c as GtadwiyCheckpoint).placeId),
    ).slice(0, GTADWIY_MAX_CHECKPOINTS);
  } catch {
    return [];
  }
}

export function saveCheckpoint(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  place: GtadwiyPlace,
  now: Date,
): GtadwiyCheckpoint[] {
  const existing = loadCheckpoints(storage);
  const checkpoint: GtadwiyCheckpoint = {
    id: `checkpoint-${now.getTime()}-${existing.length}`,
    label: `${place.label} — ${now.toLocaleString()}`,
    placeId: place.id,
    savedAt: now.toISOString(),
  };
  const next = [checkpoint, ...existing].slice(0, GTADWIY_MAX_CHECKPOINTS);
  try {
    storage?.setItem(GTADWIY_CHECKPOINT_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: return recorded-in-session list, claim nothing persisted.
  }
  return next;
}

export function clearCheckpoints(storage: Pick<Storage, 'removeItem'> | null): void {
  try {
    storage?.removeItem(GTADWIY_CHECKPOINT_KEY);
  } catch {
    // Nothing persisted to clear.
  }
}

export const GTADWIY_MENU = [
  'CONTINUE',
  'NEW GAME',
  'LOAD CHECKPOINT',
  'FREE ROAM',
  'SETTINGS',
  'EXIT TO COCKPIT',
] as const;

export type GtadwiyMenuItem = (typeof GTADWIY_MENU)[number];

export const GTADWIY_HONESTY = {
  art: 'CONCEPTUAL ART — stylized skyline, not photorealistic imagery',
  interiors: 'SIMULATED interiors built and walkable; real interior data NOT_CONNECTED',
  presence: 'SIMULATED avatars walk the city, labelled SIM; live telemetry NOT_CONNECTED',
  shopping: "SIMULATED shops + global catalog built, fake credits only; real merchant links NOT_CONNECTED, no real purchasing in Yahawah's World",
  checkpoints: 'Local-recorded saved state only — empty means empty',
} as const;

// Owner addendum Dec 14, 2026 — depth structure, honest to data.
export type GtadwiyBuildingTier = 'small-interior-panel' | 'large-lobby-floors-departments' | 'house-knowledge-space' | 'tribe-headquarters' | 'construction-site';

export interface GtadwiyBuilding {
  id: string;
  label: string;
  tier: GtadwiyBuildingTier;
  access: 'OPEN_PANEL' | 'PERMISSION_LIMITED' | 'COMING_SOON';
  interior: 'NOT_CONNECTED';
  note: string;
}

export const GTADWIY_BUILDINGS: GtadwiyBuilding[] = [
  { id: 'corner-business', label: 'Small Business', tier: 'small-interior-panel', access: 'OPEN_PANEL', interior: 'NOT_CONNECTED', note: 'Small building: single interior panel when recorded data exists.' },
  { id: 'retail-store', label: 'Retail Store', tier: 'small-interior-panel', access: 'OPEN_PANEL', interior: 'NOT_CONNECTED', note: "Browse via real merchant links only when recorded; no purchasing in Yahawah's World." },
  { id: 'star-tower', label: 'STAR Tower', tier: 'large-lobby-floors-departments', access: 'OPEN_PANEL', interior: 'NOT_CONNECTED', note: 'Large building: lobby, floors, departments when recorded.' },
  { id: 'owner-house', label: 'Owner House', tier: 'house-knowledge-space', access: 'PERMISSION_LIMITED', interior: 'NOT_CONNECTED', note: 'Personal knowledge space, permission-limited. Exterior only until recorded + permitted.' },
  { id: 'tribe-hq', label: 'Tribe Headquarters', tier: 'tribe-headquarters', access: 'PERMISSION_LIMITED', interior: 'NOT_CONNECTED', note: 'One HQ location per Tribe principal when recorded; panel presence today.' },
  { id: 'coming-soon-wing', label: 'Construction Site', tier: 'construction-site', access: 'COMING_SOON', interior: 'NOT_CONNECTED', note: 'Planned systems wing — labelled coming soon, nothing claimed built.' },
];

export const GTADWIY_MOVEMENT_MODES = [
  { id: 'fly', label: 'Fly', state: 'NAVIGATION_MODE' },
  { id: 'walk', label: 'Walk', state: 'NAVIGATION_MODE' },
  { id: 'drive', label: 'Drive', state: 'NAVIGATION_MODE' },
  { id: 'teleport', label: 'Teleport', state: 'NAVIGATION_MODE' },
  { id: 'zoom', label: 'Zoom', state: 'NAVIGATION_MODE' },
] as const;
// Movement modes are navigation modes over recorded places today —
// not simulated travel. Cities-alive markers render recorded data
// only; none recorded yet, so none render. STAR roaming is a visual
// representation of operations, labelled as such, never a live avatar.
export const GTADWIY_PRESENCE_LABEL = 'STAR roaming = visual representation of operations, labelled as such';
