/* Enterable buildings + interiors, Free-Roam (owner Dec 26:
 * "Building are enterable").
 *
 * TRUTH, plain: Daniel CAN now walk into buildings in Free-Roam —
 * door, rooms, floors, stairs/lift, furniture, SIM occupants, exit.
 * Every interior here is SIMULATED (BOT_BUILT from place type, the
 * existing drone-floorplans generator). It is NOT the real inside
 * of any real building: recorded/real interior data stays
 * NOT_CONNECTED, exactly as gtadwiy.ts pins it. Nothing is fetched,
 * no key, no credits, no network. A real public floor plan (OSM
 * indoor / venue map, PLAN_SOURCES) can replace the simulation per
 * building later; until then the label on screen says SIMULATED.
 * CAN_EXECUTE=false. affectsCanonical=false: entering a simulated
 * room changes no canonical data, money, or permissions. */
import {
  botBuildInterior, ENTERABLE_TYPES,
  type Interior, type PlaceType, type Room,
} from './drone-floorplans';

export const ENTERABLE_CAN_EXECUTE = false as const;
export const SIMULATED_INTERIOR_LABEL =
  'SIMULATED interior — bot-built rooms, not the real inside of this building. Real interior data NOT_CONNECTED.';
export type InteriorTruth = 'SIMULATED_INTERIOR';
export type RealInteriorState = 'NOT_CONNECTED';

export interface EnterableBuilding {
  id: string; label: string; type: PlaceType;
  /** Floors in the simulation (1 = single storey). */
  floors: number;
  truth: InteriorTruth;
  realInterior: RealInteriorState;
  note: string;
}

/* The buildings Daniel can enter in Free-Roam. Types reuse the
 * floor-plan generator; floor counts are simulation choices, named
 * as such, never measured from a real building. */
export const ENTERABLE_BUILDINGS: EnterableBuilding[] = [
  { id: 'house', label: '🏠 House', type: 'house', floors: 2, truth: 'SIMULATED_INTERIOR', realInterior: 'NOT_CONNECTED', note: 'Two simulated floors: living/kitchen down, bedrooms up.' },
  { id: 'trailer', label: '🚐 Trailer', type: 'trailer', floors: 1, truth: 'SIMULATED_INTERIOR', realInterior: 'NOT_CONNECTED', note: 'One simulated floor, compact rooms.' },
  { id: 'business', label: '🏪 Business / shop', type: 'business', floors: 2, truth: 'SIMULATED_INTERIOR', realInterior: 'NOT_CONNECTED', note: 'Sales floor down, office/stock up. No purchasing inside — simulation only.' },
  { id: 'building', label: '🏢 Building / tower', type: 'building', floors: 5, truth: 'SIMULATED_INTERIOR', realInterior: 'NOT_CONNECTED', note: 'Lobby + simulated floors, stairs/lift between them.' },
  { id: 'venue', label: '🏟️ Venue', type: 'venue', floors: 2, truth: 'SIMULATED_INTERIOR', realInterior: 'NOT_CONNECTED', note: 'Entrance, main hall, concessions — simulated.' },
  { id: 'campground', label: '🏕️ Campground', type: 'campground', floors: 1, truth: 'SIMULATED_INTERIOR', realInterior: 'NOT_CONNECTED', note: 'Sites loop, bathhouse, office — simulated grounds.' },
];
export const enterableBuilding = (id: string): EnterableBuilding | null =>
  ENTERABLE_BUILDINGS.find((b) => b.id === id) ?? null;

/* Deterministic per-building variation: same building, same rooms
 * every visit; a different building id furnishes differently.
 * Seeded hash only — no Math.random, so tests and revisits agree. */
export function buildingSeed(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const pick = <T,>(seed: number, salt: number, xs: readonly T[]): T =>
  xs[(seed + salt * 2654435761) % xs.length];

const FURNISHINGS = [
  'Sofa', 'Table', 'Chair', 'Desk', 'TV', 'Shelf', 'Lamp', 'Plant',
  'Bed', 'Counter', 'Register', 'Fridge', 'Sink', 'Rug', 'Clock',
] as const;
const SIM_OCCUPANTS = [
  'SIM neighbour', 'SIM shopkeeper', 'SIM visitor', 'SIM worker',
  'SIM family member', 'SIM guard', 'SIM cleaner',
] as const;

export interface InteriorRoom extends Room {
  floor: number;
  furnishings: string[];
  /** Simulated people in the room, always labelled SIM. */
  occupants: string[];
  /** Room ids reachable through a door from here (same floor). */
  doorsTo: string[];
  isEntrance: boolean;
  isStairs: boolean;
}
export interface BuildingInterior {
  buildingId: string; label: string; type: PlaceType;
  floors: number;
  rooms: InteriorRoom[];
  truth: InteriorTruth;
  realInterior: RealInteriorState;
  label_line: string;
  canExecute: false;
}

/* Rooms touching on an edge get a door; the entrance/hall/lobby
 * also connects to every room on its floor so no room is a dead
 * box Daniel cannot walk into. */
function doorsFor(rooms: Room[], i: number): string[] {
  const a = rooms[i];
  const out: string[] = [];
  rooms.forEach((b, j) => {
    if (i === j) return;
    const touchX = (a.x + a.w === b.x || b.x + b.w === a.x)
      && a.y < b.y + b.h && b.y < a.y + a.h;
    const touchY = (a.y + a.h === b.y || b.y + b.h === a.y)
      && a.x < b.x + b.w && b.x < a.x + a.w;
    if (touchX || touchY) out.push(b.id);
  });
  return out;
}
const HUB = /entrance|lobby|hall|living|sales floor|sites loop/i;
const STAIRS = /stairs|lift|hall/i;

/** Build the full simulated interior for one building: every floor,
 * rooms with doors, seeded furnishings + SIM occupants. Pure and
 * deterministic; the same building id always builds the same inside. */
export function buildBuildingInterior(
  building: EnterableBuilding, instanceId = building.id,
): BuildingInterior {
  const seed = buildingSeed(instanceId);
  const rooms: InteriorRoom[] = [];
  for (let floor = 0; floor < building.floors; floor++) {
    const base: Interior = botBuildInterior(
      `${instanceId}-f${floor}`, building.label, building.type);
    const floorRooms = base.rooms.map((r) => ({
      ...r, id: `f${floor}-${r.id}`,
      name: floor === 0 ? r.name : `${r.name} · floor ${floor + 1}`,
    }));
    const hub = floorRooms.find((r) => HUB.test(r.name)) ?? floorRooms[0];
    floorRooms.forEach((r, i) => {
      const doors = new Set(doorsFor(floorRooms, i));
      if (r.id !== hub.id) doors.add(hub.id);
      if (r.id === hub.id) floorRooms.forEach((o) => { if (o.id !== r.id) doors.add(o.id); });
      const furnishings = [0, 1, 2].map((k) =>
        pick(seed, floor * 31 + i * 7 + k, FURNISHINGS));
      const occupants = (seed + floor * 13 + i * 5) % 3 === 0
        ? [pick(seed, floor * 17 + i, SIM_OCCUPANTS)] : [];
      rooms.push({
        ...r, floor, furnishings: [...new Set(furnishings)], occupants,
        doorsTo: [...doors],
        isEntrance: floor === 0 && r.id === hub.id,
        isStairs: building.floors > 1 && STAIRS.test(r.name),
      });
    });
  }
  return {
    buildingId: instanceId, label: building.label, type: building.type,
    floors: building.floors, rooms,
    truth: 'SIMULATED_INTERIOR', realInterior: 'NOT_CONNECTED',
    label_line: SIMULATED_INTERIOR_LABEL, canExecute: false,
  };
}

/* ---- Walk state: outside -> inside -> room to room -> exit ---- */
export interface InteriorSession {
  buildingId: string | null;
  floor: number;
  roomId: string | null;
  /** Room ids walked this visit, entrance first. */
  trail: string[];
  inside: boolean;
}
export const OUTSIDE: InteriorSession = {
  buildingId: null, floor: 0, roomId: null, trail: [], inside: false,
};

export function enterBuilding(interior: BuildingInterior): InteriorSession {
  const entrance = interior.rooms.find((r) => r.isEntrance) ?? interior.rooms[0];
  return {
    buildingId: interior.buildingId, floor: entrance.floor,
    roomId: entrance.id, trail: [entrance.id], inside: true,
  };
}
export function exitBuilding(): InteriorSession { return { ...OUTSIDE, trail: [] }; }

export type WalkResult =
  | { ok: true; session: InteriorSession }
  | { ok: false; session: InteriorSession; reason: string };

/** Walk through a door. Refuses rooms with no door from here —
 * Daniel walks the floor plan, he does not teleport through walls. */
export function walkToRoom(
  interior: BuildingInterior, session: InteriorSession, roomId: string,
): WalkResult {
  if (!session.inside || session.buildingId !== interior.buildingId) {
    return { ok: false, session, reason: 'Not inside this building — enter first.' };
  }
  const here = interior.rooms.find((r) => r.id === session.roomId);
  const there = interior.rooms.find((r) => r.id === roomId);
  if (!here || !there) return { ok: false, session, reason: 'No such room.' };
  if (there.floor !== here.floor) {
    return { ok: false, session, reason: 'Different floor — use stairs / lift.' };
  }
  if (!here.doorsTo.includes(roomId)) {
    return { ok: false, session, reason: `No door from ${here.name} to ${there.name}.` };
  }
  return {
    ok: true,
    session: { ...session, roomId, trail: [...session.trail, roomId] },
  };
}

/** Stairs/lift: only from a stairs/hall room, one floor at a time,
 * landing in the same-named room on the next floor. */
export function takeStairs(
  interior: BuildingInterior, session: InteriorSession, dir: 1 | -1,
): WalkResult {
  if (!session.inside) return { ok: false, session, reason: 'Not inside — enter first.' };
  const here = interior.rooms.find((r) => r.id === session.roomId);
  if (!here) return { ok: false, session, reason: 'No such room.' };
  if (!here.isStairs) {
    return { ok: false, session, reason: 'Find the stairs / lift room first.' };
  }
  const target = here.floor + dir;
  if (target < 0 || target >= interior.floors) {
    return { ok: false, session, reason: dir > 0 ? 'Top floor already.' : 'Ground floor already.' };
  }
  const baseName = here.name.replace(/ · floor \d+$/, '');
  const landing = interior.rooms.find((r) =>
    r.floor === target && r.name.replace(/ · floor \d+$/, '') === baseName)
    ?? interior.rooms.find((r) => r.floor === target && r.isStairs)
    ?? interior.rooms.find((r) => r.floor === target);
  if (!landing) return { ok: false, session, reason: 'No landing on that floor.' };
  return {
    ok: true,
    session: {
      ...session, floor: target, roomId: landing.id,
      trail: [...session.trail, landing.id],
    },
  };
}

/* ---- Visit record (local only, sanitized) ---- */
export const INTERIOR_VISITS_KEY = 'mti6.enterable-buildings.v1';
export interface InteriorVisits {
  /** buildingId -> times entered (simulated visits, local record). */
  entered: Record<string, number>;
  affectsCanonical: false;
}
export function sanitizeVisits(raw: unknown): InteriorVisits {
  const entered: Record<string, number> = {};
  const src = (raw as { entered?: unknown })?.entered;
  if (src && typeof src === 'object') {
    for (const [k, v] of Object.entries(src as Record<string, unknown>).slice(0, 100)) {
      if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
        entered[k.slice(0, 80)] = Math.min(100000, Math.floor(v));
      }
    }
  }
  return { entered, affectsCanonical: false };
}
export function loadVisits(storage?: Pick<Storage, 'getItem'> | null): InteriorVisits {
  try {
    const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    return sanitizeVisits(JSON.parse(s?.getItem(INTERIOR_VISITS_KEY) ?? 'null'));
  } catch { return sanitizeVisits(null); }
}
export function recordVisit(
  buildingId: string,
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null,
): InteriorVisits {
  const next = loadVisits(storage);
  next.entered[buildingId] = (next.entered[buildingId] ?? 0) + 1;
  try {
    const s = storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
    s?.setItem(INTERIOR_VISITS_KEY, JSON.stringify(next));
  } catch { /* keep in-memory */ }
  return next;
}

/** Honesty guard: a simulated interior must never be presented as
 * real, connected, or executable. Returns violations (empty = ok). */
export function interiorViolations(i: BuildingInterior): string[] {
  const v: string[] = [];
  if (i.truth !== 'SIMULATED_INTERIOR') v.push('truth-not-simulated');
  if (i.realInterior !== 'NOT_CONNECTED') v.push('real-interior-claimed');
  if (i.canExecute !== false) v.push('execute-not-disabled');
  if (!i.label_line.includes('SIMULATED')) v.push('label-missing-simulated');
  if (i.rooms.some((r) => r.occupants.some((o) => !o.startsWith('SIM')))) {
    v.push('occupant-not-labelled-sim');
  }
  if (!i.rooms.some((r) => r.isEntrance)) v.push('no-entrance');
  return v;
}

export const ENTERABLE_TYPES_COVERED = ENTERABLE_TYPES.map((t) => t.type);
