/* Floor-plan renderer DATA (Bot9/30, Dec 30 2026).
 *
 * Turns a BOT_BUILT plan (botbuilt-floorplan.ts) into a pure,
 * renderer-agnostic draw list — walls, doors, labels, confidence
 * encoding — so any surface (SVG, canvas, 3D) draws the SAME
 * honest picture. No DOM, no React, no fetch, no Date/random:
 * same plan in, same model out. CAN_EXECUTE=false.
 *
 * COORDINATES: meters, origin at the plate's top-left corner,
 * x right, y DOWN (SVG-natural; the plan's yM is used as-is).
 * `viewBox` is in meters; a renderer scales it to pixels and
 * strokes walls with `thicknessM`. Nothing here is in pixels.
 *
 * HONESTY LAW, carried into the drawing itself:
 *  - showAsReal=false, reconstruction=true, and the BOT_BUILT
 *    label + inputsShown ride along: a renderer cannot draw
 *    this model without the disclaimer being in hand.
 *  - Doors do not exist in the source plan. Every door here is
 *    SIMULATED — placed so each room is reachable (spanning
 *    tree over shared walls, circulation preferred), never a
 *    claim about the real building. Doors say so in `note`,
 *    and the entry/stair access points say their position is
 *    invented/UNKNOWN.
 *  - Confidence is encoded, not hidden: assumed-count rooms
 *    render faded + dashed, known-count rooms solid; the
 *    per-room score is the plan score docked by room basis and
 *    capped at the reconstruction ceiling. It rates grounding
 *    in known inputs, NEVER that the room sits where drawn.
 *  - Walls are derived only from room edges the plan actually
 *    has (shared edges = interior walls, plate edge = exterior).
 *    No window, fixture, or stair geometry is invented; upper
 *    levels get an access MARKER labelled position UNKNOWN. */
import {
  BOTBUILT_LABEL, RECONSTRUCTION_CEILING,
  type BotBuiltPlan, type BotBuiltResult, type BotBuiltRoom,
} from './botbuilt-floorplan';

export const FLOORPLAN_RENDER_CAN_EXECUTE = false as const;
export const DOOR_NOTE =
  'SIMULATED door — position invented so the room is reachable; '
  + 'the real plan may differ.';
const EPS = 0.03; // room coords are rounded to cm; edges match within this
const r2 = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export interface Point { xM: number; yM: number }
export interface Segment { from: Point; to: Point }

export type ConfidenceBand = 'LOW' | 'MEDIUM' | 'HIGH';
const bandOf = (score: number): ConfidenceBand =>
  score >= 65 ? 'HIGH' : score >= 40 ? 'MEDIUM' : 'LOW';

/** Basis docking: a room whose very existence is assumed is
 * drawn (and scored) weaker than one from a known count. */
const BASIS_DOCK: Record<BotBuiltRoom['basis'], number> = {
  KNOWN_COUNT: 0, TYPE_PROGRAM: 10, ASSUMED_COUNT: 20,
};
export const BASIS_SHORT: Record<BotBuiltRoom['basis'], string> = {
  KNOWN_COUNT: 'count known',
  TYPE_PROGRAM: 'type program',
  ASSUMED_COUNT: 'count ASSUMED',
};

/* MTI6 palette tokens per room kind (dark navy/blue/cyan family;
 * gold = value, amber = caution). Unknown kinds fall back to a
 * neutral slate — never a colour that implies verified/live. */
const KIND_FILL: Record<string, string> = {
  living: '#123a5e', kitchen: '#0e4a56', dining: '#14365a',
  bedroom: '#1b2f5e', bathroom: '#0d4a4a', 'half-bath': '#0d4242',
  circulation: '#1c2733', laundry: '#24313d', open: '#20262e',
  sales: '#123a5e', stock: '#24313d', office: '#1b2f5e',
  storage: '#20262e', restrooms: '#0d4a4a', entrance: '#1c2733',
};
const FALLBACK_FILL = '#232a33';

export interface RenderRoom {
  id: string; kind: string; label: string; level: number;
  basis: BotBuiltRoom['basis'];
  rect: { xM: number; yM: number; wM: number; dM: number };
  areaM2: number;
  fill: string;
  /** 1 = solid (known count); assumed rooms fade + dash. */
  fillOpacity: number;
  strokeDasharray: string | null;
  confidence: { score: number; band: ConfidenceBand; basis: BotBuiltRoom['basis'] };
}
export interface RenderWall extends Segment {
  id: string; level: number;
  kind: 'exterior' | 'interior';
  /** Room ids either side; exterior walls name one room (or none
   * if a gap in tiling ever left plate edge unclaimed). */
  roomIds: string[];
  lengthM: number;
  thicknessM: number;
  /** Door openings cut into this wall, along its length. */
  gaps: { startM: number; endM: number; doorId: string }[];
  /** Wall pieces a renderer actually strokes (gaps removed). */
  drawSegments: Segment[];
}
export interface RenderDoor {
  id: string; level: number;
  kind: 'interior' | 'entry';
  simulated: true;
  note: string;
  /** Rooms it connects; entry doors connect [roomId, 'OUTSIDE']. */
  connects: [string, string];
  wallId: string;
  /** The opening itself, centered on the shared wall. */
  opening: Segment;
  widthM: number;
  /** Swing arc for renderers that draw it: hinge + radius +
   * the closed->open sweep in degrees (SVG y-down angles). */
  swing: { hinge: Point; radiusM: number; fromDeg: number; toDeg: number };
}
export interface RenderLabel {
  roomId: string; level: number;
  center: Point;
  lines: string[];
  /** Font size in meters (viewBox units), fit to the room. */
  fontSizeM: number;
  anchor: 'middle';
  /** False when the room is too small to label legibly — the
   * renderer should use a legend/key instead of cramming. */
  show: boolean;
  confidenceScore: number;
  basis: BotBuiltRoom['basis'];
}
export interface RenderLevel {
  level: number;
  /** 'Ground' / 'Level 2' … — display name only. */
  name: string;
  viewBox: { xM: number; yM: number; wM: number; dM: number };
  plate: { xM: number; yM: number; wM: number; dM: number; source: BotBuiltPlan['plate']['source'] };
  rooms: RenderRoom[];
  walls: RenderWall[];
  doors: RenderDoor[];
  labels: RenderLabel[];
  /** Entry (ground) / stair-arrival (upper) marker. Position is
   * invented or UNKNOWN and the note says which. */
  access: { kind: 'entry' | 'stair-arrival'; roomId: string; at: Point; note: string } | null;
}
export interface FloorplanRenderModel {
  status: 'BOT_BUILT'; showAsReal: false; reconstruction: true;
  label: string;
  type: BotBuiltPlan['type'];
  inputsShown: string;
  assumptions: string[];
  warnings: string[];
  confidence: {
    score: number; ceiling: number; band: ConfidenceBand; meaning: string;
    /** How the drawing encodes it, for the legend. */
    encoding: string;
  };
  legend: { swatch: string; text: string }[];
  levels: RenderLevel[];
  counts: { levels: number; rooms: number; walls: number; doors: number; labelsShown: number };
}
export interface RenderOptions {
  /** Door opening width, meters (default 0.8, clamped 0.6–1.2
   * and never wider than the wall it sits in). */
  doorWidthM?: number;
  /** Set false to draw walls uncut with no doors at all. */
  includeDoors?: boolean;
}

interface SharedEdge {
  a: BotBuiltRoom; b: BotBuiltRoom;
  vertical: boolean; // true: shared edge runs along y at fixed x
  at: number; start: number; end: number; lengthM: number;
}
function sharedEdge(a: BotBuiltRoom, b: BotBuiltRoom): SharedEdge | null {
  const overlap = (s1: number, e1: number, s2: number, e2: number) =>
    [Math.max(s1, s2), Math.min(e1, e2)] as const;
  // a's right edge against b's left, or vice versa.
  for (const [l, r] of [[a, b], [b, a]] as const) {
    if (Math.abs(l.xM + l.wM - r.xM) <= EPS) {
      const [s, e] = overlap(l.yM, l.yM + l.dM, r.yM, r.yM + r.dM);
      if (e - s > EPS) return { a, b, vertical: true, at: r2((l.xM + l.wM + r.xM) / 2), start: r2(s), end: r2(e), lengthM: r2(e - s) };
    }
    if (Math.abs(l.yM + l.dM - r.yM) <= EPS) {
      const [s, e] = overlap(l.xM, l.xM + l.wM, r.xM, r.xM + r.wM);
      if (e - s > EPS) return { a, b, vertical: false, at: r2((l.yM + l.dM + r.yM) / 2), start: r2(s), end: r2(e), lengthM: r2(e - s) };
    }
  }
  return null;
}
const segOf = (vertical: boolean, at: number, s: number, e: number): Segment =>
  vertical ? { from: { xM: at, yM: s }, to: { xM: at, yM: e } }
    : { from: { xM: s, yM: at }, to: { xM: e, yM: at } };

/** Cut door gaps out of a wall, returning the stroke pieces. */
function cutGaps(wall: RenderWall): Segment[] {
  const vertical = Math.abs(wall.from.xM - wall.to.xM) < Math.abs(wall.from.yM - wall.to.yM);
  const at = vertical ? wall.from.xM : wall.from.yM;
  const lo = vertical ? Math.min(wall.from.yM, wall.to.yM) : Math.min(wall.from.xM, wall.to.xM);
  const hi = vertical ? Math.max(wall.from.yM, wall.to.yM) : Math.max(wall.from.xM, wall.to.xM);
  const cuts = wall.gaps
    .map((g) => [lo + g.startM, lo + g.endM] as const)
    .sort((p, q) => p[0] - q[0]);
  const pieces: Segment[] = [];
  let cursor = lo;
  for (const [s, e] of cuts) {
    if (s - cursor > EPS) pieces.push(segOf(vertical, at, r2(cursor), r2(s)));
    cursor = Math.max(cursor, e);
  }
  if (hi - cursor > EPS) pieces.push(segOf(vertical, at, r2(cursor), r2(hi)));
  return pieces;
}

function renderLevel(plan: BotBuiltPlan, level: number, opts: Required<RenderOptions>): RenderLevel {
  const { widthM: W, depthM: D } = plan.plate;
  const rooms = plan.rooms.filter((r) => r.level === level);
  const roomConfidence = (r: BotBuiltRoom) => {
    const score = clamp(plan.confidence.score - BASIS_DOCK[r.basis], 5, RECONSTRUCTION_CEILING);
    return { score, band: bandOf(score), basis: r.basis };
  };
  const renderRooms: RenderRoom[] = rooms.map((r) => ({
    id: r.id, kind: r.kind, label: r.label, level,
    basis: r.basis,
    rect: { xM: r.xM, yM: r.yM, wM: r.wM, dM: r.dM },
    areaM2: r.areaM2,
    fill: KIND_FILL[r.kind] ?? FALLBACK_FILL,
    fillOpacity: r.basis === 'KNOWN_COUNT' ? 1 : r.basis === 'TYPE_PROGRAM' ? 0.82 : 0.55,
    strokeDasharray: r.basis === 'ASSUMED_COUNT' ? '0.18 0.12' : null,
    confidence: roomConfidence(r),
  }));

  /* Walls: one interior wall per shared room edge; exterior is
   * the four plate edges (rooms tile the plate, so the perimeter
   * is fully claimed — roomIds record which rooms touch it). */
  const walls: RenderWall[] = [];
  const edges: (SharedEdge & { wallId: string })[] = [];
  for (let i = 0; i < rooms.length; i++) {
    for (let j = i + 1; j < rooms.length; j++) {
      const e = sharedEdge(rooms[i], rooms[j]);
      if (!e) continue;
      const id = `L${level}-wall-${walls.length}`;
      walls.push({
        id, level, kind: 'interior', roomIds: [e.a.id, e.b.id],
        ...segOf(e.vertical, e.at, e.start, e.end),
        lengthM: e.lengthM, thicknessM: 0.12, gaps: [], drawSegments: [],
      });
      edges.push({ ...e, wallId: id });
    }
  }
  const touching = (side: 'N' | 'S' | 'W' | 'E') => rooms.filter((r) =>
    side === 'N' ? r.yM <= EPS
      : side === 'S' ? r.yM + r.dM >= D - EPS
        : side === 'W' ? r.xM <= EPS : r.xM + r.wM >= W - EPS).map((r) => r.id);
  const exterior: [string, Segment, string[]][] = [
    ['N', segOf(false, 0, 0, W), touching('N')],
    ['S', segOf(false, D, 0, W), touching('S')],
    ['W', segOf(true, 0, 0, D), touching('W')],
    ['E', segOf(true, W, 0, D), touching('E')],
  ];
  for (const [side, seg, ids] of exterior) {
    walls.push({
      id: `L${level}-wall-ext-${side}`, level, kind: 'exterior', roomIds: ids,
      ...seg, lengthM: side === 'N' || side === 'S' ? W : D,
      thicknessM: 0.24, gaps: [], drawSegments: [],
    });
  }
  const wallById = new Map(walls.map((w) => [w.id, w]));

  /* Doors: minimum spanning tree over shared walls so EVERY room
   * is reachable, preferring doors through circulation, then
   * living/open space, and longer shared walls (room to fit). */
  const doors: RenderDoor[] = [];
  const addDoor = (
    kind: RenderDoor['kind'], wall: RenderWall, connects: [string, string],
    vertical: boolean, at: number, center: number, wallStart: number, wallLen: number,
  ) => {
    const widthM = r2(Math.min(opts.doorWidthM, Math.max(0.5, wallLen - 0.2)));
    const c = clamp(center, wallStart + widthM / 2, wallStart + wallLen - widthM / 2);
    const s = r2(c - widthM / 2); const e = r2(c + widthM / 2);
    const id = `L${level}-door-${doors.length}`;
    wall.gaps.push({ startM: r2(s - wallStart), endM: r2(e - wallStart), doorId: id });
    const opening = segOf(vertical, at, s, e);
    doors.push({
      id, level, kind, simulated: true, note: DOOR_NOTE, connects,
      wallId: wall.id, opening, widthM,
      swing: {
        hinge: opening.from, radiusM: widthM,
        fromDeg: vertical ? 90 : 0, toDeg: vertical ? 0 : 90,
      },
    });
    return doors[doors.length - 1];
  };
  if (opts.includeDoors && rooms.length > 0) {
    const doorable = edges.filter((e) => e.lengthM >= 0.7);
    const rank = (e: SharedEdge) => {
      const kinds = [e.a.kind, e.b.kind];
      const via = kinds.includes('circulation') ? 0
        : kinds.some((k) => k === 'living' || k === 'open' || k === 'entrance' || k === 'sales') ? 1 : 2;
      return via * 1000 - e.lengthM;
    };
    const parent = new Map(rooms.map((r) => [r.id, r.id]));
    const find = (x: string): string => {
      let root = x;
      while (parent.get(root) !== root) root = parent.get(root)!;
      return root;
    };
    for (const e of [...doorable].sort((p, q) => rank(p) - rank(q))) {
      if (find(e.a.id) === find(e.b.id)) continue;
      parent.set(find(e.a.id), find(e.b.id));
      addDoor('interior', wallById.get(e.wallId)!, [e.a.id, e.b.id],
        e.vertical, e.at, (e.start + e.end) / 2, e.start, e.lengthM);
    }
  }

  /* Access: ground entry door through the exterior wall of the
   * circulation (else living/entrance, else largest) room; upper
   * levels get a stair-arrival marker only — no invented stair. */
  let access: RenderLevel['access'] = null;
  if (rooms.length > 0) {
    const pick = rooms.find((r) => r.kind === 'circulation')
      ?? rooms.find((r) => ['entrance', 'living', 'open', 'sales'].includes(r.kind))
      ?? [...rooms].sort((a, b) => b.areaM2 - a.areaM2)[0];
    if (level === 0 && opts.includeDoors) {
      // Prefer the south wall, then any exterior side the room touches.
      const sides: [string, boolean, number, number, number, boolean][] = [
        ['S', false, D, pick.xM, pick.wM, pick.yM + pick.dM >= D - EPS],
        ['N', false, 0, pick.xM, pick.wM, pick.yM <= EPS],
        ['W', true, 0, pick.yM, pick.dM, pick.xM <= EPS],
        ['E', true, W, pick.yM, pick.dM, pick.xM + pick.wM >= W - EPS],
      ];
      const side = sides.find((s) => s[5] && s[4] >= 0.7) ?? sides.find((s) => s[5]);
      if (side) {
        const [name, vertical, at, start, len] = side;
        const door = addDoor('entry', wallById.get(`L${level}-wall-ext-${name}`)!,
          [pick.id, 'OUTSIDE'], vertical, at, start + len / 2, 0, name === 'N' || name === 'S' ? W : D);
        access = {
          kind: 'entry', roomId: pick.id,
          at: { xM: r2((door.opening.from.xM + door.opening.to.xM) / 2), yM: r2((door.opening.from.yM + door.opening.to.yM) / 2) },
          note: 'SIMULATED entry — real entrance position UNKNOWN.',
        };
      }
    }
    if (!access) {
      access = {
        kind: level === 0 ? 'entry' : 'stair-arrival', roomId: pick.id,
        at: { xM: r2(pick.xM + pick.wM / 2), yM: r2(pick.yM + pick.dM / 2) },
        note: level === 0
          ? 'Entry room only — entrance position UNKNOWN (doors off or no exterior wall fits).'
          : 'Stair arrival assumed in this room — stair position UNKNOWN, not drawn.',
      };
    }
  }
  for (const w of walls) w.drawSegments = cutGaps(w);

  const labels: RenderLabel[] = rooms.map((r) => {
    const conf = roomConfidence(r);
    const fontSizeM = r2(clamp(Math.min(r.wM, r.dM) * 0.16, 0.22, 0.55));
    return {
      roomId: r.id, level,
      center: { xM: r2(r.xM + r.wM / 2), yM: r2(r.yM + r.dM / 2) },
      lines: [r.label, `${r.areaM2} m² · ${BASIS_SHORT[r.basis]}`],
      fontSizeM, anchor: 'middle',
      show: r.wM >= 1.1 && r.dM >= 0.9,
      confidenceScore: conf.score, basis: r.basis,
    };
  });

  return {
    level, name: level === 0 ? 'Ground' : `Level ${level + 1}`,
    viewBox: { xM: 0, yM: 0, wM: W, dM: D },
    plate: { xM: 0, yM: 0, wM: W, dM: D, source: plan.plate.source },
    rooms: renderRooms, walls, doors, labels, access,
  };
}

/** Build the draw list for a BOT_BUILT plan. Refuses (throws)
 * anything not labelled BOT_BUILT / showAsReal=false: this model
 * must never become a way to dress a reconstruction as real. */
export function buildFloorplanRenderModel(
  plan: BotBuiltPlan, options: RenderOptions = {},
): FloorplanRenderModel {
  if (!plan || plan.status !== 'BOT_BUILT' || plan.showAsReal !== false || !plan.reconstruction) {
    throw new Error('floorplan-render-model: only BOT_BUILT reconstructions render here');
  }
  const opts: Required<RenderOptions> = {
    doorWidthM: clamp(options.doorWidthM ?? 0.8, 0.6, 1.2),
    includeDoors: options.includeDoors ?? true,
  };
  const levels = Array.from({ length: plan.plate.levels }, (_, i) => renderLevel(plan, i, opts));
  return {
    status: 'BOT_BUILT', showAsReal: false, reconstruction: true,
    label: plan.label || BOTBUILT_LABEL,
    type: plan.type,
    inputsShown: plan.inputsShown,
    assumptions: [...plan.assumptions],
    warnings: [...plan.warnings],
    confidence: {
      score: plan.confidence.score, ceiling: plan.confidence.ceiling,
      band: plan.confidence.band, meaning: plan.confidence.meaning,
      encoding: 'Solid fill = room count known; faded + dashed outline = count ASSUMED; '
        + 'in between = standard type program. Doors/entry are simulated.',
    },
    legend: [
      { swatch: 'solid', text: 'Room count known (position still simulated)' },
      { swatch: 'faded-dashed', text: 'Room count ASSUMED — may not exist' },
      { swatch: 'door-gap', text: 'Simulated door (position invented)' },
      { swatch: 'thick-wall', text: plan.plate.source === 'footprint'
        ? 'Exterior wall from known footprint' : 'Exterior wall shape ASSUMED (no footprint)' },
    ],
    levels,
    counts: {
      levels: levels.length,
      rooms: levels.reduce((a, l) => a + l.rooms.length, 0),
      walls: levels.reduce((a, l) => a + l.walls.length, 0),
      doors: levels.reduce((a, l) => a + l.doors.length, 0),
      labelsShown: levels.reduce((a, l) => a + l.labels.filter((x) => x.show).length, 0),
    },
  };
}

/** Convenience: a refused reconstruction stays refused. */
export function renderModelFromResult(
  result: BotBuiltResult, options: RenderOptions = {},
): { rendered: true; model: FloorplanRenderModel } | { rendered: false; reason: string } {
  return result.built
    ? { rendered: true, model: buildFloorplanRenderModel(result.plan, options) }
    : { rendered: false, reason: result.reason };
}

/** Honesty/geometry guard: a model that breaks these must not draw. */
export function floorplanRenderViolations(model: FloorplanRenderModel): string[] {
  const v: string[] = [];
  if (model.status !== 'BOT_BUILT' || model.showAsReal !== false) v.push('claims-real');
  if (!model.label.includes('BOT_BUILT') || !model.label.includes('NOT the real')) v.push('unlabelled');
  if (model.confidence.score > RECONSTRUCTION_CEILING) v.push('confidence-over-ceiling');
  for (const lvl of model.levels) {
    const roomIds = new Set(lvl.rooms.map((r) => r.id));
    for (const r of lvl.rooms) {
      if (r.confidence.score > RECONSTRUCTION_CEILING) v.push(`${r.id}:room-confidence-over-ceiling`);
      if (r.basis === 'ASSUMED_COUNT' && (r.fillOpacity >= 1 || !r.strokeDasharray)) {
        v.push(`${r.id}:assumed-not-encoded`);
      }
      if (r.rect.xM < -EPS || r.rect.yM < -EPS
        || r.rect.xM + r.rect.wM > lvl.viewBox.wM + EPS
        || r.rect.yM + r.rect.dM > lvl.viewBox.dM + EPS) v.push(`${r.id}:out-of-plate`);
    }
    const wallIds = new Set<string>();
    for (const w of lvl.walls) {
      if (wallIds.has(w.id)) v.push(`${w.id}:duplicate-wall`);
      wallIds.add(w.id);
      for (const g of w.gaps) {
        if (g.startM < -EPS || g.endM > w.lengthM + EPS || g.endM <= g.startM) v.push(`${w.id}:gap-out-of-wall`);
      }
      const drawn = w.drawSegments.reduce((a, s) =>
        a + Math.hypot(s.to.xM - s.from.xM, s.to.yM - s.from.yM), 0);
      const gapped = w.gaps.reduce((a, g) => a + (g.endM - g.startM), 0);
      if (Math.abs(drawn + gapped - w.lengthM) > 0.05) v.push(`${w.id}:draw-plus-gaps-ne-length`);
    }
    for (const d of lvl.doors) {
      if (!d.simulated || !d.note.includes('SIMULATED')) v.push(`${d.id}:door-not-flagged`);
      if (!wallIds.has(d.wallId)) v.push(`${d.id}:door-wall-missing`);
      for (const c of d.connects) {
        if (c !== 'OUTSIDE' && !roomIds.has(c)) v.push(`${d.id}:door-room-missing`);
      }
    }
    // Reachability: interior doors must connect the level's rooms.
    if (lvl.doors.length > 0 && lvl.rooms.length > 1) {
      const adj = new Map<string, string[]>(lvl.rooms.map((r) => [r.id, []]));
      for (const d of lvl.doors) {
        if (d.kind !== 'interior') continue;
        adj.get(d.connects[0])?.push(d.connects[1]);
        adj.get(d.connects[1])?.push(d.connects[0]);
      }
      const seen = new Set<string>([lvl.rooms[0].id]);
      const queue = [lvl.rooms[0].id];
      while (queue.length) {
        for (const n of adj.get(queue.pop()!) ?? []) {
          if (!seen.has(n)) { seen.add(n); queue.push(n); }
        }
      }
      if (seen.size !== lvl.rooms.length) v.push(`level-${lvl.level}:rooms-unreachable`);
    }
    for (const lab of lvl.labels) {
      const room = lvl.rooms.find((r) => r.id === lab.roomId);
      if (!room) { v.push(`${lab.roomId}:label-room-missing`); continue; }
      if (lab.center.xM < room.rect.xM - EPS || lab.center.xM > room.rect.xM + room.rect.wM + EPS
        || lab.center.yM < room.rect.yM - EPS || lab.center.yM > room.rect.yM + room.rect.dM + EPS) {
        v.push(`${lab.roomId}:label-outside-room`);
      }
      if (room.basis === 'ASSUMED_COUNT' && !lab.lines.join(' ').includes('ASSUMED')) {
        v.push(`${lab.roomId}:label-hides-assumed`);
      }
    }
  }
  return v;
}
