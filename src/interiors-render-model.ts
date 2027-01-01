/* Interiors render model (Bot14, Dec 30 2026).
 *
 * Turns a BOT_BUILT GeneratedInterior (interiors-realism-pipeline.ts)
 * into a pure, renderer-agnostic 3D draw list — floor/ceiling planes,
 * wall quads with door/window openings, PBR material refs, a lighting
 * rig, camera viewpoints, and generic furniture placeholders — so any
 * surface (Three.js, canvas, native) draws the SAME honest interior.
 * The 2D plan draw list is floorplan-render-model.ts; this is the
 * walk-inside companion. No DOM, no React, no fetch, no Date/random:
 * same interior in, same model out. CAN_EXECUTE=false.
 *
 * COORDINATES: meters. x right, y DOWN the plan (as generated), z UP.
 * Floor elevation per level = level * (ceilingHeight + slab). Walls
 * are vertical quads: base segment from->to plus heightM.
 *
 * HONESTY LAW, carried into the scene itself:
 *  - BOT_BUILT only: anything claiming to be real is refused (throw).
 *    showAsReal=false and the pipeline label + note ride along, so a
 *    renderer cannot draw this scene without the disclaimer in hand.
 *  - Tier is assigned by the pipeline (assignTier) from the caller's
 *    stated renderer capabilities and capped at TIER_3 for BOT_BUILT:
 *    however good it looks, it never becomes TIER_4 real photo/360.
 *  - Door/window positions, lamps, and furniture are SIMULATED generic
 *    placement (the source knows room strips + counts, not openings or
 *    contents). Every such item says so; furniture is labelled generic
 *    furnishing, never "what is in this building".
 *  - Materials are PBR set refs from the pipeline registry (CC0
 *    texture sources, credited) — no flat cartoon colour above the
 *    labelled-plan tier, and no texture is fetched here: a renderer
 *    loads `textureSource` assets itself or downgrades its tier claim.
 *  - Outdoor rooms (wallMaterial 'none-outdoor', e.g. campground
 *    sites) get a ground plane only: no invented walls or ceiling. */
import {
  INTERIOR_STATE_LABEL, assignTier, materialSet,
  type GeneratedInterior, type GeneratedRoom, type MaterialSet,
  type RealismTier,
} from './interiors-realism-pipeline';

export const INTERIORS_RENDER_CAN_EXECUTE = false as const;
export const OPENING_NOTE =
  'SIMULATED opening — position invented for walkability/light; '
  + 'the real openings are NOT known.';
export const FURNITURE_NOTE =
  'SIMULATED generic furnishing — scale/placement aid only, '
  + 'NOT the real contents of this building.';
/** Assumed floor-to-floor slab allowance above the ceiling, meters. */
export const SLAB_M = 0.3;
const EPS = 0.03;
const r2 = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export interface Vec3 { xM: number; yM: number; zM: number }
export interface Rect { xM: number; yM: number; wM: number; dM: number }

export interface RenderMaterial {
  id: string;
  /** Resolved pipeline PBR set; null = unknown id (guard flags it,
   * renderer must not silently substitute flat colour at TIER_2+). */
  set: MaterialSet | null;
  /** Texture repeat scale hint: one tile per this many meters. */
  tileM: number;
}
export interface RenderOpening {
  id: string;
  kind: 'door' | 'window' | 'entry-door';
  simulated: true;
  note: string;
  /** Wall side of the room it sits in: N = y-min edge, S = y-max. */
  side: 'N' | 'S' | 'E' | 'W';
  /** Center offset along that wall from its start corner, meters. */
  centerM: number;
  widthM: number;
  sillM: number; // height of opening bottom above the room floor
  headM: number; // height of opening top above the room floor
  /** Room on the other side; 'OUTSIDE' for windows/entry. */
  connectsTo: string;
}
export interface RenderWall {
  id: string; roomId: string; side: 'N' | 'S' | 'E' | 'W';
  from: Vec3; to: Vec3; heightM: number; lengthM: number;
  /** True when this edge is on the footprint perimeter. */
  exterior: boolean;
  material: RenderMaterial;
  openings: RenderOpening[];
}
export interface RenderFurniture {
  id: string; roomId: string; kind: string; label: string;
  simulated: true; note: string;
  /** Axis-aligned footprint + height; renderer draws a textured
   * model/box at this scale — never a claimed real object. */
  rect: Rect; heightM: number; floorZM: number;
}
export interface RenderRoomScene {
  id: string; kind: string; label: string; level: number;
  rect: Rect; areaM2: number;
  floorZM: number; ceilingHeightM: number;
  openAir: boolean;
  floor: { rect: Rect; zM: number; material: RenderMaterial };
  ceiling: { rect: Rect; zM: number; material: RenderMaterial } | null;
  walls: RenderWall[];
  furniture: RenderFurniture[];
  /** Eye-level viewpoint at room center (walk-in spawn/check). */
  viewpoint: { eye: Vec3; lookAt: Vec3; fovDeg: number };
  /** Simulated ceiling lamp (practical light), null open-air. */
  lamp: { at: Vec3; simulated: true; note: string } | null;
}
export interface InteriorsRenderModel {
  status: 'BOT_BUILT'; showAsReal: false; reconstruction: true;
  label: string; note: string;
  type: GeneratedInterior['type'];
  footprint: GeneratedInterior['footprint'];
  ceilingHeightM: number;
  tier: RealismTier; tierReason: string;
  /** Lighting rig the tier claims; renderer must actually provide
   * these or re-assign a lower tier — never claim lit unlit. */
  lighting: {
    ambient: { kind: 'hdri'; textureSource: string; intensity: number; note: string };
    sun: { azimuthDeg: number; elevationDeg: number; shadows: boolean; note: string };
    practicalLamps: number;
    ambientOcclusion: boolean;
  };
  rooms: RenderRoomScene[];
  /** Ground-floor entry viewpoint (circulation/entrance/largest). */
  spawn: { roomId: string; eye: Vec3; lookAt: Vec3; note: string };
  counts: {
    levels: number; rooms: number; walls: number; openings: number;
    doors: number; windows: number; furniture: number; lamps: number;
  };
}
export interface InteriorsRenderOptions {
  /** What the renderer can actually do; tier is assigned from this.
   * Defaults claim full TIER_3 capability — pass honest flags. */
  pbrMaterials?: boolean;
  photoTextures?: boolean;
  litWithShadows?: boolean;
  /** Local hour for the sun angle (default 12, clamped 6–20). A
   * lighting choice, never a claim about the real building. */
  timeOfDayHour?: number;
  includeFurniture?: boolean;
}

/* Generic furnishing per room kind: [kind, label, wM, dM, hM].
 * Scale aids in the MTI6 dark material family; unknown kinds get
 * none rather than invented contents. */
const FURNISHING: Record<string, [string, string, number, number, number][]> = {
  living: [['sofa', 'Sofa (generic)', 2.1, 0.95, 0.85], ['table', 'Coffee table (generic)', 1.1, 0.6, 0.42], ['shelf', 'Shelf (generic)', 1.6, 0.35, 1.8]],
  'living-kitchen': [['sofa', 'Sofa (generic)', 1.8, 0.9, 0.85], ['counter', 'Kitchen counter (generic)', 2.4, 0.65, 0.92]],
  kitchen: [['counter', 'Kitchen counter (generic)', 2.8, 0.65, 0.92], ['table', 'Table (generic)', 1.4, 0.9, 0.75]],
  bedroom: [['bed', 'Bed (generic)', 1.6, 2.1, 0.55], ['wardrobe', 'Wardrobe (generic)', 1.5, 0.6, 2.0]],
  bathroom: [['bath', 'Bath (generic)', 1.7, 0.75, 0.58], ['basin', 'Basin (generic)', 0.6, 0.5, 0.85]],
  restroom: [['basin', 'Basin (generic)', 0.6, 0.5, 0.85]],
  restrooms: [['basin', 'Basin (generic)', 0.6, 0.5, 0.85]],
  office: [['desk', 'Desk (generic)', 1.5, 0.75, 0.74], ['shelf', 'Shelf (generic)', 1.2, 0.35, 1.8]],
  rooms: [['desk', 'Desk (generic)', 1.5, 0.75, 0.74]],
  sales: [['shelf', 'Display shelf (generic)', 2.4, 0.6, 1.6], ['shelf', 'Display shelf (generic)', 2.4, 0.6, 1.6]],
  counter: [['counter', 'Counter (generic)', 2.6, 0.8, 1.05]],
  stock: [['rack', 'Storage rack (generic)', 2.4, 0.7, 2.0]],
  storage: [['rack', 'Storage rack (generic)', 2.0, 0.7, 2.0]],
  lobby: [['desk', 'Reception desk (generic)', 2.2, 0.8, 1.1], ['sofa', 'Sofa (generic)', 2.0, 0.9, 0.85]],
  hall: [['table', 'Table (generic)', 2.4, 1.0, 0.75]],
  'main-hall': [['table', 'Table (generic)', 2.4, 1.0, 0.75], ['table', 'Table (generic)', 2.4, 1.0, 0.75]],
  entrance: [['desk', 'Desk (generic)', 1.6, 0.7, 1.05]],
  concessions: [['counter', 'Counter (generic)', 2.6, 0.8, 1.05]],
  laundry: [['machine', 'Laundry machine (generic)', 0.65, 0.65, 0.9]],
  dining: [['table', 'Dining table (generic)', 1.8, 1.0, 0.75]],
};
const mat = (id: string, tileM: number): RenderMaterial =>
  ({ id, set: materialSet(id), tileM });

function roomScene(
  interior: GeneratedInterior, room: GeneratedRoom,
  levelRooms: GeneratedRoom[], includeFurniture: boolean,
): RenderRoomScene {
  const { widthM: W, depthM: D } = interior.footprint;
  const ceilH = interior.ceilingHeightM;
  const floorZM = r2(room.level * (ceilH + SLAB_M));
  const rect: Rect = { xM: room.xM, yM: room.yM, wM: room.wM, dM: room.dM };
  const openAir = room.wallMaterial === 'none-outdoor';
  const idx = levelRooms.findIndex((r) => r.id === room.id);
  const next = levelRooms[idx + 1] ?? null;
  const prev = levelRooms[idx - 1] ?? null;

  const walls: RenderWall[] = [];
  if (!openAir) {
    const doorHead = r2(Math.min(2.1, ceilH - 0.25));
    const winHead = r2(Math.min(2.2, ceilH - 0.2));
    const sides: { side: RenderWall['side']; from: Vec3; to: Vec3; exterior: boolean }[] = [
      { side: 'N', from: { xM: rect.xM, yM: rect.yM, zM: floorZM }, to: { xM: rect.xM + rect.wM, yM: rect.yM, zM: floorZM }, exterior: rect.yM <= EPS },
      { side: 'S', from: { xM: rect.xM, yM: rect.yM + rect.dM, zM: floorZM }, to: { xM: rect.xM + rect.wM, yM: rect.yM + rect.dM, zM: floorZM }, exterior: rect.yM + rect.dM >= D - EPS },
      { side: 'W', from: { xM: rect.xM, yM: rect.yM, zM: floorZM }, to: { xM: rect.xM, yM: rect.yM + rect.dM, zM: floorZM }, exterior: rect.xM <= EPS },
      { side: 'E', from: { xM: rect.xM + rect.wM, yM: rect.yM, zM: floorZM }, to: { xM: rect.xM + rect.wM, yM: rect.yM + rect.dM, zM: floorZM }, exterior: rect.xM + rect.wM >= W - EPS },
    ];
    for (const s of sides) {
      const lengthM = r2(Math.hypot(s.to.xM - s.from.xM, s.to.yM - s.from.yM));
      const openings: RenderOpening[] = [];
      const push = (o: Omit<RenderOpening, 'id' | 'simulated' | 'note' | 'side'>) => {
        if (o.widthM > lengthM - 0.2) return; // never wider than its wall
        openings.push({
          ...o, id: `${room.id}-${s.side}-opening-${openings.length}`,
          simulated: true, note: OPENING_NOTE, side: s.side,
          centerM: r2(clamp(o.centerM, o.widthM / 2 + 0.1, lengthM - o.widthM / 2 - 0.1)),
        });
      };
      // Doors on the shared strip boundaries: to the next room (S),
      // and the ground entry on the first room's exterior N wall.
      if (s.side === 'S' && next) {
        push({ kind: 'door', centerM: lengthM / 2, widthM: 0.9, sillM: 0, headM: doorHead, connectsTo: next.id });
      }
      if (s.side === 'N' && !prev && room.level === 0 && s.exterior) {
        push({ kind: 'entry-door', centerM: lengthM / 2, widthM: 1.0, sillM: 0, headM: doorHead, connectsTo: 'OUTSIDE' });
      }
      // Windows split across exterior E/W walls up to the generated
      // count; positions simulated, evenly spaced.
      if ((s.side === 'E' || s.side === 'W') && s.exterior && room.windows > 0) {
        const perSide = s.side === 'E' ? Math.ceil(room.windows / 2) : Math.floor(room.windows / 2);
        for (let i = 0; i < perSide; i++) {
          push({
            kind: 'window', centerM: lengthM * (i + 1) / (perSide + 1),
            widthM: 1.2, sillM: 0.9, headM: winHead, connectsTo: 'OUTSIDE',
          });
        }
      }
      walls.push({
        id: `${room.id}-wall-${s.side}`, roomId: room.id, side: s.side,
        from: s.from, to: s.to, heightM: ceilH, lengthM,
        exterior: s.exterior, material: mat(room.wallMaterial, 2), openings,
      });
    }
  }

  /* Furniture: deterministic row along the north wall, inset from
   * edges, dropped if it would not fit — never overlapping the
   * room boundary or claiming real contents. */
  const furniture: RenderFurniture[] = [];
  if (includeFurniture && !openAir) {
    let cursorX = rect.xM + 0.3;
    for (const [kind, label, wM, dM, heightM] of FURNISHING[room.kind] ?? []) {
      if (cursorX + wM > rect.xM + rect.wM - 0.3 || rect.dM < dM + 0.9) continue;
      furniture.push({
        id: `${room.id}-furniture-${furniture.length}`, roomId: room.id,
        kind, label, simulated: true, note: FURNITURE_NOTE,
        rect: { xM: r2(cursorX), yM: r2(rect.yM + 0.25), wM, dM },
        heightM, floorZM,
      });
      cursorX = r2(cursorX + wM + 0.4);
    }
  }

  const cx = r2(rect.xM + rect.wM / 2); const cy = r2(rect.yM + rect.dM / 2);
  return {
    id: room.id, kind: room.kind, label: room.label, level: room.level,
    rect, areaM2: room.areaM2, floorZM, ceilingHeightM: ceilH, openAir,
    floor: { rect, zM: floorZM, material: mat(room.floorMaterial, 3) },
    ceiling: openAir ? null
      : { rect, zM: r2(floorZM + ceilH), material: mat('warm-plaster', 3) },
    walls, furniture,
    viewpoint: {
      eye: { xM: cx, yM: cy, zM: r2(floorZM + Math.min(1.6, ceilH - 0.3)) },
      lookAt: { xM: cx, yM: rect.yM, zM: r2(floorZM + Math.min(1.5, ceilH - 0.4)) },
      fovDeg: 70,
    },
    lamp: openAir ? null : {
      at: { xM: cx, yM: cy, zM: r2(floorZM + ceilH - 0.15) },
      simulated: true,
      note: 'SIMULATED ceiling lamp — practical-light aid, real fittings NOT known.',
    },
  };
}

/** Build the 3D draw list for a BOT_BUILT interior. Refuses (throws)
 * anything not BOT_BUILT: this model must never dress a simulation
 * as the real inside, and REAL_PUBLIC interiors render from their
 * verified source, not from generated strips. */
export function buildInteriorsRenderModel(
  interior: GeneratedInterior, options: InteriorsRenderOptions = {},
): InteriorsRenderModel {
  if (!interior || interior.state !== 'BOT_BUILT' || !Array.isArray(interior.rooms)
    || interior.rooms.length === 0) {
    throw new Error('interiors-render-model: only BOT_BUILT generated interiors render here');
  }
  const lit = options.litWithShadows ?? true;
  const { tier, reason } = assignTier({
    state: 'BOT_BUILT', hasFootprintLayout: true,
    pbrMaterials: options.pbrMaterials ?? true,
    photoTextures: options.photoTextures ?? true,
    litWithShadows: lit,
  });
  const hour = clamp(options.timeOfDayHour ?? 12, 6, 20);
  const rooms = interior.rooms.map((room) => roomScene(
    interior, room,
    interior.rooms.filter((r) => r.level === room.level),
    options.includeFurniture ?? true,
  ));
  const ground = rooms.filter((r) => r.level === 0);
  const spawnRoom = ground.find((r) => r.kind === 'circulation' || r.kind === 'entrance' || r.kind === 'lobby')
    ?? [...ground].sort((a, b) => b.areaM2 - a.areaM2)[0];
  const openings = rooms.flatMap((r) => r.walls.flatMap((w) => w.openings));
  return {
    status: 'BOT_BUILT', showAsReal: false, reconstruction: true,
    label: interior.label || INTERIOR_STATE_LABEL.BOT_BUILT,
    note: interior.note,
    type: interior.type, footprint: interior.footprint,
    ceilingHeightM: interior.ceilingHeightM,
    tier, tierReason: reason,
    lighting: {
      ambient: {
        kind: 'hdri', textureSource: 'poly-haven', intensity: 0.55,
        note: 'Generic CC0 HDRI ambient (Poly Haven) — lighting aid, NOT this place.',
      },
      sun: {
        azimuthDeg: r2(90 + (hour - 6) * (180 / 14)),
        elevationDeg: r2(Math.max(8, 55 - Math.abs(hour - 13) * 7)),
        shadows: lit,
        note: `Simulated sun for ${hour}:00 — a lighting choice, not a site survey.`,
      },
      practicalLamps: rooms.filter((r) => r.lamp).length,
      ambientOcclusion: lit,
    },
    rooms,
    spawn: {
      roomId: spawnRoom.id, eye: spawnRoom.viewpoint.eye,
      lookAt: spawnRoom.viewpoint.lookAt,
      note: 'SIMULATED spawn inside the BOT_BUILT interior — not a real entrance survey.',
    },
    counts: {
      levels: interior.footprint.levels,
      rooms: rooms.length,
      walls: rooms.reduce((a, r) => a + r.walls.length, 0),
      openings: openings.length,
      doors: openings.filter((o) => o.kind !== 'window').length,
      windows: openings.filter((o) => o.kind === 'window').length,
      furniture: rooms.reduce((a, r) => a + r.furniture.length, 0),
      lamps: rooms.filter((r) => r.lamp).length,
    },
  };
}

/** Honesty/geometry guard: a model that breaks these must not draw. */
export function interiorsRenderViolations(model: InteriorsRenderModel): string[] {
  const v: string[] = [];
  if (model.status !== 'BOT_BUILT' || model.showAsReal !== false) v.push('claims-real');
  if (!model.label.includes('BOT_BUILT')) v.push('unlabelled');
  if (model.tier === 'TIER_4_REAL_PHOTO_360' || model.tier === 'TIER_0_NO_DATA') {
    v.push('botbuilt-tier-out-of-range');
  }
  const { widthM: W, depthM: D } = model.footprint;
  const roomIds = new Set(model.rooms.map((r) => r.id));
  if (!roomIds.has(model.spawn.roomId)) v.push('spawn-room-missing');
  for (const r of model.rooms) {
    if (r.rect.xM < -EPS || r.rect.yM < -EPS
      || r.rect.xM + r.rect.wM > W + EPS || r.rect.yM + r.rect.dM > D + EPS) {
      v.push(`${r.id}:out-of-footprint`);
    }
    if (r.floor.material.set === null) v.push(`${r.id}:unknown-floor-material`);
    if (r.openAir && (r.walls.length > 0 || r.ceiling !== null || r.lamp !== null)) {
      v.push(`${r.id}:openair-has-enclosure`);
    }
    if (!r.openAir && (r.walls.length !== 4 || r.ceiling === null)) {
      v.push(`${r.id}:enclosed-room-incomplete`);
    }
    if (r.ceiling && Math.abs(r.ceiling.zM - r.floorZM - model.ceilingHeightM) > EPS) {
      v.push(`${r.id}:ceiling-height-mismatch`);
    }
    const eye = r.viewpoint.eye;
    if (eye.xM < r.rect.xM - EPS || eye.xM > r.rect.xM + r.rect.wM + EPS
      || eye.yM < r.rect.yM - EPS || eye.yM > r.rect.yM + r.rect.dM + EPS
      || eye.zM <= r.floorZM || eye.zM >= r.floorZM + r.ceilingHeightM) {
      v.push(`${r.id}:viewpoint-outside-room`);
    }
    for (const w of r.walls) {
      if (w.material.set === null) v.push(`${w.id}:unknown-wall-material`);
      if (Math.abs(w.heightM - model.ceilingHeightM) > EPS) v.push(`${w.id}:wall-height-mismatch`);
      for (const o of w.openings) {
        if (!o.simulated || !o.note.includes('SIMULATED')) v.push(`${o.id}:opening-not-flagged`);
        if (o.centerM - o.widthM / 2 < -EPS || o.centerM + o.widthM / 2 > w.lengthM + EPS) {
          v.push(`${o.id}:opening-out-of-wall`);
        }
        if (o.sillM < 0 || o.headM > w.heightM + EPS || o.headM <= o.sillM) {
          v.push(`${o.id}:opening-height-invalid`);
        }
        if (o.connectsTo !== 'OUTSIDE' && !roomIds.has(o.connectsTo)) {
          v.push(`${o.id}:opening-room-missing`);
        }
      }
    }
    for (const f of r.furniture) {
      if (!f.simulated || !f.note.includes('SIMULATED')) v.push(`${f.id}:furniture-not-flagged`);
      if (f.rect.xM < r.rect.xM - EPS || f.rect.yM < r.rect.yM - EPS
        || f.rect.xM + f.rect.wM > r.rect.xM + r.rect.wM + EPS
        || f.rect.yM + f.rect.dM > r.rect.yM + r.rect.dM + EPS) {
        v.push(`${f.id}:furniture-outside-room`);
      }
    }
  }
  const openings = model.rooms.flatMap((r) => r.walls.flatMap((w) => w.openings));
  if (model.counts.rooms !== model.rooms.length
    || model.counts.openings !== openings.length
    || model.counts.doors + model.counts.windows !== openings.length
    || model.counts.walls !== model.rooms.reduce((a, r) => a + r.walls.length, 0)) {
    v.push('counts-mismatch');
  }
  return v;
}
