/* Lane F — Angel QA assignments + area streaming engine
 * (Dec 30, 2026, base 57df5d8).
 *
 * REPO-FIRST AUDIT (what already existed, reused not rebuilt):
 *  - Angels: packages/knowledge-data/src/angel-registry.ts is the
 *    single home of the 7 approved Angels (MICHAEL, GABRIEL,
 *    RAPHAEL, URIEL, RAGUEL, SARIEL/SARAQAEL one entry, REMIEL);
 *    src/angel-registry.ts re-exports it. Security/alert roles,
 *    derived ACTIVE/STANDBY status and the RQ5 denial (Angels
 *    hold no Tool Router actor kind until the owner rules) live
 *    there and in src/angel-security.ts / permission-engine.ts.
 *    This module adds QA roaming assignments only; it grants no
 *    actor kind, tool, permission or execution.
 *  - Appearance: src/bot-embodiment.ts owns the Angel look
 *    (sleek humanoid robot, dark glass face shield, glowing
 *    eyes/hands/feet, glowing center CHEST core, golden crown
 *    with jewels, RAPHAEL teal glow, no letters/emblems; wings
 *    deleted Dec 22, never re-added). QA checks verify THAT
 *    spec; they do not restyle anything.
 *  - LOD / budgets: src/all-lane-c-photoreal3d.ts owns
 *    LOD0..LOD3 distance bands, pickLod() and per-tier budgets
 *    (texture px/MB, geometry MB, Cesium cacheMb 48..192,
 *    preload off). src/all-lane-c-asset-manifest.ts owns asset
 *    variants + variantFits()/selectVariant(). Reused verbatim.
 *  - Spawn/team: src/world-engine-free-roam.ts owns spawnTeam/
 *    despawnBot and the STAR-first invariant. QA spawn checks
 *    verify against it; no second spawn system.
 *  - Cache: cesium-viewer caps tileset cacheBytes at 192MB and
 *    WorldMapEngine-tiles evicts far raster tiles; PWA world
 *    chunks are runtime-cached (pwa-offline-truth). No area
 *    streaming planner, cache-budget splitter, pop-in guard or
 *    Angel QA/verification-record model existed — that gap is
 *    this module. Pure seam: no fetch, no renderer load, no
 *    token/key value, no IndexedDB (v3 untouched), no CSS.
 *
 * OWNER QUESTION — "is area streaming smart?" YES: it is the
 * standard world-streaming pattern every large open world
 * uses, and the only way a whole-Earth Free Roam fits a phone.
 * STREAMING_RATIONALE below encodes why, principle by
 * principle, with the failure each one prevents.
 *
 * Honesty: this is a PLAN + verification-record model. The
 * loader/renderer wiring is NOT_CONNECTED until a renderer
 * consumes the plan and measured records exist. A planned
 * assignment is not a performed check; UNMEASURED never counts
 * as PASS; UNKNOWN sizes are never folded into 0. Counts in
 * every breakdown sum to their total (parts = sum). */
import { ANGEL_REGISTRY, isApprovedAngel } from '../packages/knowledge-data/src/angel-registry.ts';
import {
  LOD_BANDS,
  LOD_ORDER,
  TIER_BUDGETS,
  budgetFor,
  pickLod,
  type LodLevel,
} from './all-lane-c-photoreal3d.ts';
import type { GraphicsTier } from './appearance-modes.ts';

export const ANGEL_QA_STREAMING_CAN_EXECUTE = false as const;

export const ANGEL_QA_STREAMING_TRUTH = {
  /** Plan + records model only; no renderer consumes it yet. */
  loaderWiring: 'NOT_CONNECTED',
  /** QA assignments are proposals: RQ5 open, Angels hold no
   *  Tool Router actor kind, so nothing here activates one. */
  angelActivation: 'PLANNED_NOT_ACTIVATED_RQ5',
  grantsToolsOrPermissions: false,
  /** Appearance figures stay shaded illustration, never photo. */
  appearanceIsPhoto: false,
  wings: 'DELETED_DEC22_NEVER_READD',
  /** Imagery/tiles behind areas are dated, never live-claimed. */
  imageryDatedNotLive: true,
  affectsCanonical: false,
  execution: 'NOT_CONNECTED',
  canExecute: false,
} as const;

/* ---------------- why streaming is smart ---------------- */

export interface StreamingPrinciple {
  id: string;
  principle: string;
  whySmart: string;
  failureWithoutIt: string;
  guard: string;
}

/** The owner's "is this smart?" answered in data: six standard
 *  streaming principles, each with the failure it prevents. */
export const STREAMING_RATIONALE: StreamingPrinciple[] = [
  {
    id: 'current-full',
    principle: 'Current area loads FULL (highest LOD, full texture/geometry)',
    whySmart: 'The player only ever stands in one area; detail budget spent where the eyes are.',
    failureWithoutIt: 'Whole-world-at-full-detail never fits phone memory/bandwidth; load stalls or crashes.',
    guard: 'Current zone gets the largest cache slice and first load priority, always.',
  },
  {
    id: 'neighbor-prefetch',
    principle: 'Neighboring areas prefetch at mid LOD before they are entered',
    whySmart: 'Movement is mostly to adjacent areas; loading ahead hides latency behind travel time.',
    failureWithoutIt: 'Crossing a boundary shows holes/blank ground while the next area loads from zero.',
    guard: 'Ring-1 neighbors prefetch in heading order under a concurrency cap; quota/save-data can defer.',
  },
  {
    id: 'far-summary',
    principle: 'Far areas render as background summary (silhouette/impostor/labels), not full geometry',
    whySmart: 'Distant detail is invisible anyway; a summary keeps the horizon/world readable for ~5% of full cost.',
    failureWithoutIt: 'Either the far world is blank (feels broken) or it eats the budget the current area needs.',
    guard: 'Far zone is LOD3 summary only, smallest cache slice, first eviction candidate.',
  },
  {
    id: 'lod-tiers',
    principle: 'LOD tiers step detail down with distance (existing LOD0..LOD3 bands)',
    whySmart: 'Same area, cheaper representation as it recedes; triangles/textures scale with screen size.',
    failureWithoutIt: 'Full-detail everything: GPU/memory blowout on the Galaxy-class floor tier.',
    guard: 'pickLod() bands reused; per-tier texture/triangle budgets from TIER_BUDGETS, never exceeded silently.',
  },
  {
    id: 'cache-budget',
    principle: 'A hard cache budget split by zone, with eviction far-first',
    whySmart: 'Bounded memory on every tier; yesterday\'s areas cannot starve the area under the player.',
    failureWithoutIt: 'Unbounded cache growth: OS kills the app or the browser evicts unpredictably.',
    guard: 'Budget = tier cacheMb (<=192MB Cesium cap); current zone is never evicted.',
  },
  {
    id: 'pop-in-guard',
    principle: 'Pop-in guard: summary placeholder first, hysteresis + dwell before detail swaps',
    whySmart: 'A cheap summary that sharpens reads as loading; geometry appearing from nothing reads as broken.',
    failureWithoutIt: 'Visible pop-in/flicker at every boundary and LOD thrash when hovering on a threshold.',
    guard: 'No full-detail reveal without summary shown first or full already ready; demote threshold > promote.',
  },
];

/* ---------------- area streaming engine (plan) ---------------- */

/** Zones by Chebyshev ring distance from the current cell. */
export type StreamZone = 'CURRENT' | 'NEIGHBOR' | 'FAR' | 'UNLOADED';
export const STREAM_ZONES: StreamZone[] = ['CURRENT', 'NEIGHBOR', 'FAR', 'UNLOADED'];

export function zoneForRing(ring: number): StreamZone {
  if (!Number.isFinite(ring) || ring < 0) return 'UNLOADED';
  if (ring === 0) return 'CURRENT';
  if (ring === 1) return 'NEIGHBOR';
  if (ring === 2) return 'FAR';
  return 'UNLOADED';
}

/** What each zone loads. LOD comes from the existing bands:
 *  CURRENT=LOD0 (<=250m bubble), NEIGHBOR=LOD1 (<=3km),
 *  FAR=LOD3 summary, UNLOADED=nothing held. costFraction is
 *  the planned share of an area's full size held in cache:
 *  prefetch holds mid-LOD assets only, summary ~5%. */
export interface StreamLodTier {
  zone: StreamZone;
  lod: LodLevel | null;
  load: 'FULL' | 'PREFETCH' | 'SUMMARY' | 'NONE';
  costFraction: number;
  maxDistanceM: number | null;
}
export const STREAM_LOD_TIERS: StreamLodTier[] = [
  { zone: 'CURRENT', lod: 'LOD0', load: 'FULL', costFraction: 1, maxDistanceM: LOD_BANDS[0].maxDistanceM },
  { zone: 'NEIGHBOR', lod: 'LOD1', load: 'PREFETCH', costFraction: 0.5, maxDistanceM: LOD_BANDS[1].maxDistanceM },
  { zone: 'FAR', lod: 'LOD3', load: 'SUMMARY', costFraction: 0.05, maxDistanceM: null },
  { zone: 'UNLOADED', lod: null, load: 'NONE', costFraction: 0, maxDistanceM: null },
];
export const streamTierFor = (zone: StreamZone): StreamLodTier =>
  STREAM_LOD_TIERS.find((t) => t.zone === zone) ?? STREAM_LOD_TIERS[3];

/** Cache split of the tier budget. Parts sum to 100 (%). The
 *  reserve absorbs measurement error so a plan that fits on
 *  paper cannot overflow the real cache. */
export const CACHE_SPLIT_PCT: Record<'CURRENT' | 'NEIGHBOR' | 'FAR' | 'RESERVE', number> = {
  CURRENT: 55, NEIGHBOR: 30, FAR: 10, RESERVE: 5,
};

export interface CacheBudgetPlan {
  tier: GraphicsTier;
  totalMb: number;
  slicesMb: Record<'CURRENT' | 'NEIGHBOR' | 'FAR' | 'RESERVE', number>;
  /** Sum of slices; must equal totalMb (parts = sum). */
  slicesSumMb: number;
  maxTexturePx: number;
  textureBudgetMb: number;
  geometryBudgetMb: number;
  /** Parallel prefetch loads allowed; save-data forces 1 and
   *  defers far summaries (quota guard steps down, never up). */
  prefetchConcurrency: number;
  saveData: boolean;
}

const PREFETCH_CONCURRENCY: Record<GraphicsTier, number> = {
  LOW: 1, MEDIUM: 2, HIGH: 3, ULTRA: 4,
};

export function cacheBudgetPlan(
  tier: GraphicsTier | null | undefined,
  saveData = false,
): CacheBudgetPlan {
  const b = budgetFor(tier);
  const totalMb = b.cacheMb;
  const slicesMb = {
    CURRENT: (totalMb * CACHE_SPLIT_PCT.CURRENT) / 100,
    NEIGHBOR: (totalMb * CACHE_SPLIT_PCT.NEIGHBOR) / 100,
    FAR: (totalMb * CACHE_SPLIT_PCT.FAR) / 100,
    RESERVE: (totalMb * CACHE_SPLIT_PCT.RESERVE) / 100,
  };
  return {
    tier: b.tier,
    totalMb,
    slicesMb,
    slicesSumMb: slicesMb.CURRENT + slicesMb.NEIGHBOR + slicesMb.FAR + slicesMb.RESERVE,
    maxTexturePx: b.maxTexturePx,
    textureBudgetMb: b.textureBudgetMb,
    geometryBudgetMb: b.geometryBudgetMb,
    prefetchConcurrency: saveData ? 1 : PREFETCH_CONCURRENCY[b.tier],
    saveData,
  };
}

/* Grid cells: areas are addressed by integer cell coords so
 * ring/neighbor math is exact and testable. Cell size in
 * metres is the renderer's choice; the plan is cell-based. */
export const cellKey = (x: number, y: number): string => `${x},${y}`;
export const ringDistance = (ax: number, ay: number, bx: number, by: number): number =>
  Math.max(Math.abs(ax - bx), Math.abs(ay - by));
export function neighborCells(x: number, y: number, ring = 1): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (let dx = -ring; dx <= ring; dx++)
    for (let dy = -ring; dy <= ring; dy++)
      if (Math.max(Math.abs(dx), Math.abs(dy)) === ring) out.push({ x: x + dx, y: y + dy });
  return out;
}

export interface StreamArea {
  id: string;
  cellX: number;
  cellY: number;
  /** Measured full-detail size; null = UNKNOWN, never 0. */
  fullSizeMb: number | null;
  /** Already fully loaded in cache (measured by caller). */
  loadedFull?: boolean;
  /** Summary placeholder already available to show. */
  summaryReady?: boolean;
}

export type AreaLoadState =
  | 'FULL' | 'PREFETCH' | 'SUMMARY' | 'DEFERRED_BUDGET' | 'UNLOADED';
export const AREA_LOAD_STATES: AreaLoadState[] = [
  'FULL', 'PREFETCH', 'SUMMARY', 'DEFERRED_BUDGET', 'UNLOADED',
];

export interface AreaAssignment {
  areaId: string;
  zone: StreamZone;
  ring: number;
  lod: LodLevel | null;
  state: AreaLoadState;
  /** 1 = load first. Current, then neighbors toward heading,
   *  then far summaries; deferred/unloaded last. */
  priority: number;
  /** Planned cache MB; null when size UNKNOWN. */
  budgetedMb: number | null;
  reason: string;
}

export interface AreaStreamingPlan {
  assignments: AreaAssignment[];
  budget: CacheBudgetPlan;
  counts: { total: number; byZone: Record<StreamZone, number>; byState: Record<AreaLoadState, number> };
  /** Known planned MB per zone; unknownCount keeps UNKNOWN
   *  visible instead of folding it into the sum as 0. */
  knownBudgetedMb: number;
  unknownSizeCount: number;
  overBudgetZones: StreamZone[];
  loaderWiring: 'NOT_CONNECTED';
  canExecute: false;
}

export interface AreaStreamingInput {
  currentCellX: number;
  currentCellY: number;
  /** Movement heading; neighbors toward it prefetch first.
   *  Null/zero = no heading known, order by cell only. */
  heading?: { dx: number; dy: number } | null;
  tier?: GraphicsTier | null;
  saveData?: boolean;
  areas: StreamArea[];
}

/** Plan one streaming step. Deterministic: same input, same
 *  plan. Budget is enforced per zone slice in priority order;
 *  what does not fit is DEFERRED_BUDGET (named, not dropped
 *  silently) and far summaries defer first under save-data. */
export function planAreaStreaming(input: AreaStreamingInput): AreaStreamingPlan {
  const budget = cacheBudgetPlan(input.tier, input.saveData ?? false);
  const hx = input.heading?.dx ?? 0;
  const hy = input.heading?.dy ?? 0;
  const headingKnown = hx !== 0 || hy !== 0;

  const staged = input.areas.map((a) => {
    const ring = ringDistance(input.currentCellX, input.currentCellY, a.cellX, a.cellY);
    const zone = zoneForRing(ring);
    const dx = a.cellX - input.currentCellX;
    const dy = a.cellY - input.currentCellY;
    const toward = headingKnown ? dx * hx + dy * hy : 0;
    return { a, ring, zone, toward };
  });
  const zoneRank: Record<StreamZone, number> = { CURRENT: 0, NEIGHBOR: 1, FAR: 2, UNLOADED: 3 };
  staged.sort((p, q) =>
    zoneRank[p.zone] - zoneRank[q.zone]
    || q.toward - p.toward
    || p.ring - q.ring
    || p.a.id.localeCompare(q.a.id));

  const sliceLeft: Record<string, number> = { ...budget.slicesMb };
  const overBudgetZones: StreamZone[] = [];
  let knownBudgetedMb = 0;
  let unknownSizeCount = 0;

  const assignments: AreaAssignment[] = staged.map((s, i) => {
    const tierRow = streamTierFor(s.zone);
    const base = {
      areaId: s.a.id, zone: s.zone, ring: s.ring,
      lod: tierRow.lod, priority: i + 1,
    };
    if (s.zone === 'UNLOADED') {
      return { ...base, state: 'UNLOADED' as AreaLoadState, budgetedMb: 0,
        reason: 'beyond far ring — evict/not held; summary only if re-approached' };
    }
    if (s.a.fullSizeMb == null || !Number.isFinite(s.a.fullSizeMb) || s.a.fullSizeMb < 0) {
      unknownSizeCount++;
      return { ...base, state: 'DEFERRED_BUDGET' as AreaLoadState, budgetedMb: null,
        reason: 'size UNKNOWN — deferred until measured, never budgeted as 0' };
    }
    const cost = s.a.fullSizeMb * tierRow.costFraction;
    if (s.zone === 'FAR' && budget.saveData) {
      return { ...base, state: 'DEFERRED_BUDGET' as AreaLoadState, budgetedMb: cost,
        reason: 'save-data: far summaries deferred, quota protected' };
    }
    if (cost > sliceLeft[s.zone]) {
      if (!overBudgetZones.includes(s.zone)) overBudgetZones.push(s.zone);
      return { ...base, state: 'DEFERRED_BUDGET' as AreaLoadState, budgetedMb: cost,
        reason: `${s.zone} slice ${budget.slicesMb[s.zone as 'CURRENT']}MB exhausted — deferred in priority order, step LOD down or raise tier` };
    }
    sliceLeft[s.zone] -= cost;
    knownBudgetedMb += cost;
    const state: AreaLoadState =
      s.zone === 'CURRENT' ? 'FULL' : s.zone === 'NEIGHBOR' ? 'PREFETCH' : 'SUMMARY';
    return { ...base, state, budgetedMb: cost,
      reason: s.zone === 'CURRENT' ? 'current area: full load first'
        : s.zone === 'NEIGHBOR' ? 'ring-1 neighbor: prefetch mid-LOD before entry'
        : 'far ring: background summary only' };
  });

  const byZone: Record<StreamZone, number> = { CURRENT: 0, NEIGHBOR: 0, FAR: 0, UNLOADED: 0 };
  const byState: Record<AreaLoadState, number> = {
    FULL: 0, PREFETCH: 0, SUMMARY: 0, DEFERRED_BUDGET: 0, UNLOADED: 0,
  };
  for (const a of assignments) { byZone[a.zone]++; byState[a.state]++; }
  return {
    assignments, budget,
    counts: { total: assignments.length, byZone, byState },
    knownBudgetedMb, unknownSizeCount, overBudgetZones,
    loaderWiring: 'NOT_CONNECTED', canExecute: false,
  };
}

/* ---------------- cache eviction ---------------- */

export interface CacheEntry {
  areaId: string;
  zone: StreamZone;
  sizeMb: number;
  /** Epoch ms of last use; older evicts first within a zone. */
  lastUsedAt: number;
}
export interface EvictionPlan {
  evict: string[];
  keep: string[];
  freedMb: number;
  remainingMb: number;
  budgetMb: number;
  /** True when even evicting everything evictable cannot fit:
   *  current zone alone exceeds budget — step its LOD down. */
  stillOverBudget: boolean;
}

/** Evict far-first, then neighbor, oldest first; CURRENT is
 *  never evicted (the ground under the player stays). */
export function planEvictions(entries: CacheEntry[], budgetMb: number): EvictionPlan {
  const total = entries.reduce((s, e) => s + e.sizeMb, 0);
  const evictRank: Record<StreamZone, number> = { UNLOADED: 0, FAR: 1, NEIGHBOR: 2, CURRENT: 3 };
  const candidates = entries
    .filter((e) => e.zone !== 'CURRENT')
    .sort((p, q) => evictRank[p.zone] - evictRank[q.zone] || p.lastUsedAt - q.lastUsedAt
      || p.areaId.localeCompare(q.areaId));
  const evict: string[] = [];
  let remaining = total;
  for (const c of candidates) {
    if (remaining <= budgetMb) break;
    evict.push(c.areaId);
    remaining -= c.sizeMb;
  }
  const evictSet = new Set(evict);
  return {
    evict,
    keep: entries.filter((e) => !evictSet.has(e.areaId)).map((e) => e.areaId),
    freedMb: total - remaining,
    remainingMb: remaining,
    budgetMb,
    stillOverBudget: remaining > budgetMb,
  };
}

/* ---------------- pop-in guard + LOD hysteresis ---------------- */

/** Demote (detail down) only past band edge x this factor;
 *  promote at the band edge. The gap stops LOD thrash when
 *  hovering on a threshold. */
export const LOD_HYSTERESIS_FACTOR = 1.15;
/** Minimum time a summary/placeholder shows before a detail
 *  swap may reveal, so swaps never strobe. */
export const POP_IN_MIN_DWELL_MS = 300;

export function lodWithHysteresis(
  currentLod: LodLevel,
  distanceM: number | null | undefined,
): { lod: LodLevel; changed: boolean; known: boolean } {
  const picked = pickLod(distanceM);
  if (!picked.known || distanceM == null) return { lod: 'LOD3', changed: currentLod !== 'LOD3', known: false };
  const curIdx = LOD_ORDER.indexOf(currentLod);
  const pickIdx = LOD_ORDER.indexOf(picked.lod);
  if (pickIdx <= curIdx) return { lod: picked.lod, changed: pickIdx !== curIdx, known: true };
  // Demoting: hold current detail until clearly past its band.
  const bandEdge = LOD_BANDS[curIdx].maxDistanceM;
  if (Number.isFinite(bandEdge) && distanceM <= bandEdge * LOD_HYSTERESIS_FACTOR) {
    return { lod: currentLod, changed: false, known: true };
  }
  return { lod: picked.lod, changed: true, known: true };
}

export type PopInVerdict = 'ALLOW_REVEAL' | 'HOLD_SUMMARY' | 'BLOCK_POP_IN';
export interface PopInInput {
  /** Full detail finished loading (measured, not assumed). */
  fullReady: boolean;
  /** Summary placeholder is on screen right now. */
  summaryShowing: boolean;
  /** How long the summary has been showing, ms. */
  summaryDwellMs: number;
  /** Area entered the current ring this step. */
  enteringCurrent: boolean;
  /** Full detail was already ready BEFORE entry (prefetch
   *  worked) — revealing it is not pop-in. */
  preloadedBeforeEntry?: boolean;
}
export interface PopInDecision { verdict: PopInVerdict; reasons: string[] }

/** The guard Angel QA verifies: full detail may reveal only
 *  when it is ready AND (it was ready before entry, or a
 *  summary placeholder covered the wait for the dwell floor).
 *  Geometry appearing from nothing is BLOCK_POP_IN. */
export function popInGuard(input: PopInInput): PopInDecision {
  const reasons: string[] = [];
  if (!input.fullReady) {
    reasons.push(input.summaryShowing
      ? 'full detail not ready — summary placeholder holds the area'
      : 'full detail not ready and no summary showing — show summary, never blank/hole');
    return { verdict: input.summaryShowing ? 'HOLD_SUMMARY' : 'BLOCK_POP_IN', reasons };
  }
  if (input.enteringCurrent && !input.summaryShowing && !input.preloadedBeforeEntry) {
    reasons.push('entered current ring uncovered (no summary, not preloaded) — reveal would pop in from nothing');
    return { verdict: 'BLOCK_POP_IN', reasons };
  }
  if (input.summaryShowing && input.summaryDwellMs < POP_IN_MIN_DWELL_MS) {
    reasons.push(`summary dwell ${input.summaryDwellMs}ms < ${POP_IN_MIN_DWELL_MS}ms floor — hold to avoid strobe swap`);
    return { verdict: 'HOLD_SUMMARY', reasons };
  }
  reasons.push('full ready and wait was covered (or preloaded before entry) — reveal with fade');
  return { verdict: 'ALLOW_REVEAL', reasons };
}

/* ---------------- Angel QA assignments (roaming) ---------------- */

/** The five verification kinds every streamed area owes.
 *  APPEARANCE = Angel/bot look vs bot-embodiment spec;
 *  SPAWN = spawn points/team spawn vs free-roam rules;
 *  LOD = observed detail vs band/hysteresis expectation;
 *  TEXTURE = texture size/budget vs tier ceilings;
 *  POP_IN = boundary reveal vs popInGuard. */
export type QaCheckKind = 'APPEARANCE' | 'SPAWN' | 'LOD' | 'TEXTURE' | 'POP_IN';
export const QA_CHECK_KINDS: QaCheckKind[] = ['APPEARANCE', 'SPAWN', 'LOD', 'TEXTURE', 'POP_IN'];

/** Appearance checklist verified per Angel figure. Source:
 *  bot-embodiment.ts owner rulings — QA reads the spec, it
 *  never restyles. NO_WINGS is a check, not an omission. */
export interface AppearanceCheck { id: string; expect: string; failIf: string }
export const APPEARANCE_CHECKS: AppearanceCheck[] = [
  { id: 'sleek-robot', expect: 'sleek humanoid robot figure', failIf: 'human flesh/robes (Tribe look) on an Angel' },
  { id: 'dark-glass-shield', expect: 'dark glass face shield', failIf: 'bare human face or clear visor' },
  { id: 'glowing-eyes-hands-feet', expect: 'glowing eyes, hands and feet', failIf: 'any of eyes/hands/feet dark or missing' },
  { id: 'chest-core', expect: 'glowing center CHEST core', failIf: 'core on face/forehead or absent' },
  { id: 'golden-crown', expect: 'golden crown with jewels', failIf: 'no crown, or crown without jewels' },
  { id: 'no-wings', expect: 'no wings (deleted Dec 22, never re-added)', failIf: 'wings present in any form' },
  { id: 'no-letters-emblems', expect: 'no letters/emblems on the figure', failIf: 'text or emblem rendered on body/shield' },
  { id: 'raphael-teal', expect: 'RAPHAEL glow is teal (#2dd4bf)', failIf: 'RAPHAEL rendered in another Angel\'s glow' },
  { id: 'honest-illustration', expect: 'labelled shaded illustration', failIf: 'claimed as photograph/live person' },
];

export interface AngelQaBeat {
  angelId: string;
  name: string;
  /** Roaming ring this Angel patrols first. */
  homeZone: StreamZone;
  focusKinds: QaCheckKind[];
  beat: string;
}

/** One roaming beat per approved Angel, derived from the
 *  registry (identity single-home). Focus is advisory —
 *  assignments rotate across all seven so coverage and load
 *  stay balanced; a beat never grants a tool or actor kind
 *  (RQ5 open) and never changes the Angel's security role. */
const BEAT_ROWS: Record<string, { homeZone: StreamZone; focusKinds: QaCheckKind[]; beat: string }> = {
  'angel-michael': { homeZone: 'CURRENT', focusKinds: ['APPEARANCE', 'SPAWN'], beat: 'Current-area figures and spawn points: look spec + STAR-first team spawn.' },
  'angel-gabriel': { homeZone: 'NEIGHBOR', focusKinds: ['LOD', 'POP_IN'], beat: 'Neighbor ring: LOD step-down and boundary reveal fixes carried to verified.' },
  'angel-raphael': { homeZone: 'CURRENT', focusKinds: ['TEXTURE', 'APPEARANCE'], beat: 'Texture budgets held under tier ceilings; teal-glow identity check.' },
  'angel-uriel': { homeZone: 'FAR', focusKinds: ['POP_IN', 'LOD'], beat: 'Far ring + post-incident: summary quality and pop-in regressions reviewed.' },
  'angel-raguel': { homeZone: 'NEIGHBOR', focusKinds: ['SPAWN', 'LOD'], beat: 'Intake/triage: newly streamed areas queued for checks, none skipped silently.' },
  'angel-sariel': { homeZone: 'FAR', focusKinds: ['TEXTURE', 'POP_IN'], beat: 'Evidence: measured sizes/screenshots gathered; never invents a source or a pass.' },
  'angel-remiel': { homeZone: 'CURRENT', focusKinds: ['APPEARANCE', 'TEXTURE'], beat: 'Posture reporting: coverage counts for STAR; prepares, never executes.' },
};
export const ANGEL_QA_BEATS: AngelQaBeat[] = ANGEL_REGISTRY
  .filter((a) => a.approval === 'APPROVED' && BEAT_ROWS[a.id])
  .map((a) => ({ angelId: a.id, name: a.name, ...BEAT_ROWS[a.id] }));

export interface QaAssignment {
  id: string;
  angelId: string;
  areaId: string;
  kind: QaCheckKind;
  zone: StreamZone;
  /** Roaming order for the holding Angel (1-based). */
  patrolOrder: number;
  state: 'PLANNED_NOT_ACTIVATED';
  activationGate: 'OWNER_RULING_RQ5';
}

export interface QaAssignmentPlan {
  assignments: QaAssignment[];
  counts: {
    total: number;
    byKind: Record<QaCheckKind, number>;
    byAngel: Record<string, number>;
    byZone: Record<StreamZone, number>;
  };
  areasCovered: number;
  /** Areas with no assignment (only when areas list is empty
   *  or duplicated); named, never silently dropped. */
  uncoveredAreaIds: string[];
  canExecute: false;
}

/** Assign every area x every check kind, rotating Angels
 *  deterministically (areas sorted by ring then id) so each
 *  Angel roams a balanced route. Unknown/duplicate area ids
 *  are de-duplicated and reported uncovered if dropped. */
export function planAngelQaAssignments(
  areas: StreamArea[],
  currentCellX = 0,
  currentCellY = 0,
): QaAssignmentPlan {
  const seen = new Set<string>();
  const unique: StreamArea[] = [];
  const uncoveredAreaIds: string[] = [];
  for (const a of areas) {
    if (seen.has(a.id)) { uncoveredAreaIds.push(a.id); continue; }
    seen.add(a.id);
    unique.push(a);
  }
  const sorted = [...unique].sort((p, q) =>
    ringDistance(currentCellX, currentCellY, p.cellX, p.cellY)
      - ringDistance(currentCellX, currentCellY, q.cellX, q.cellY)
    || p.id.localeCompare(q.id));

  const assignments: QaAssignment[] = [];
  const patrolCount: Record<string, number> = {};
  let n = 0;
  for (const area of sorted) {
    const zone = zoneForRing(ringDistance(currentCellX, currentCellY, area.cellX, area.cellY));
    for (const kind of QA_CHECK_KINDS) {
      const beat = ANGEL_QA_BEATS[n % ANGEL_QA_BEATS.length];
      patrolCount[beat.angelId] = (patrolCount[beat.angelId] ?? 0) + 1;
      assignments.push({
        id: `qa-${area.id}-${kind.toLowerCase()}`,
        angelId: beat.angelId,
        areaId: area.id,
        kind,
        zone,
        patrolOrder: patrolCount[beat.angelId],
        state: 'PLANNED_NOT_ACTIVATED',
        activationGate: 'OWNER_RULING_RQ5',
      });
      n++;
    }
  }
  const byKind: Record<QaCheckKind, number> = {
    APPEARANCE: 0, SPAWN: 0, LOD: 0, TEXTURE: 0, POP_IN: 0,
  };
  const byAngel: Record<string, number> = {};
  for (const b of ANGEL_QA_BEATS) byAngel[b.angelId] = 0;
  const byZone: Record<StreamZone, number> = { CURRENT: 0, NEIGHBOR: 0, FAR: 0, UNLOADED: 0 };
  for (const a of assignments) { byKind[a.kind]++; byAngel[a.angelId]++; byZone[a.zone]++; }
  return {
    assignments,
    counts: { total: assignments.length, byKind, byAngel, byZone },
    areasCovered: sorted.length,
    uncoveredAreaIds,
    canExecute: false,
  };
}

/* ---------------- verification records ---------------- */

export type QaRecordState = 'PASS' | 'FAIL' | 'BLOCKED' | 'UNMEASURED';
export const QA_RECORD_STATES: QaRecordState[] = ['PASS', 'FAIL', 'BLOCKED', 'UNMEASURED'];

export type QaEvidenceKind = 'SCREENSHOT' | 'RENDER_PROBE' | 'OWNER_OBSERVATION' | 'LOG';
export interface QaEvidence {
  kind: QaEvidenceKind;
  /** Reference to the evidence (path/id), never the payload. */
  ref: string;
  recordedAt: string;
}

/** One performed (or owed) verification. A record is evidence
 *  about a check, not the check itself: PASS without evidence
 *  is invalid, and no record at all means UNMEASURED. */
export interface QaRecord {
  id: string;
  angelId: string;
  areaId: string;
  kind: QaCheckKind;
  state: QaRecordState;
  evidence: QaEvidence | null;
  /** Measured observations; null = not measured (UNKNOWN). */
  observedLod?: LodLevel | null;
  expectedLod?: LodLevel | null;
  texturePx?: number | null;
  tier?: GraphicsTier | null;
  popInObserved?: boolean | null;
  /** APPEARANCE: ids from APPEARANCE_CHECKS that failed. */
  failedAppearanceCheckIds?: string[];
  /** SPAWN: spawn area was FULL-loaded at spawn time. */
  spawnAreaFullLoaded?: boolean | null;
  note?: string;
}

export interface QaRecordVerdict {
  recordId: string;
  valid: boolean;
  /** State after honesty rules: an invalid PASS reads
   *  UNMEASURED, never PASS. */
  effectiveState: QaRecordState;
  problems: string[];
}

/** Honesty rules for one record. Derived failures (texture
 *  over tier ceiling, pop-in observed, LOD mismatch, failed
 *  appearance check, spawn into a non-full area) override a
 *  claimed PASS — measurement beats assertion. */
export function evaluateQaRecord(r: QaRecord): QaRecordVerdict {
  const problems: string[] = [];
  if (!isApprovedAngel(r.angelId)) problems.push(`unknown/unapproved Angel: ${r.angelId}`);
  if (!QA_CHECK_KINDS.includes(r.kind)) problems.push(`unknown check kind: ${r.kind}`);
  if (!r.areaId) problems.push('missing areaId');

  const derivedFail: string[] = [];
  if (r.kind === 'TEXTURE' && r.texturePx != null) {
    const cap = budgetFor(r.tier).maxTexturePx;
    if (r.texturePx > cap) derivedFail.push(`texture ${r.texturePx}px over ${budgetFor(r.tier).tier} ceiling ${cap}px`);
  }
  if (r.kind === 'POP_IN' && r.popInObserved === true) {
    derivedFail.push('pop-in observed at boundary reveal');
  }
  if (r.kind === 'LOD' && r.observedLod != null && r.expectedLod != null
      && LOD_ORDER.indexOf(r.observedLod) > LOD_ORDER.indexOf(r.expectedLod)) {
    derivedFail.push(`observed ${r.observedLod} coarser than expected ${r.expectedLod}`);
  }
  if (r.kind === 'APPEARANCE' && (r.failedAppearanceCheckIds?.length ?? 0) > 0) {
    derivedFail.push(`appearance checks failed: ${(r.failedAppearanceCheckIds ?? []).join(', ')}`);
  }
  if (r.kind === 'SPAWN' && r.spawnAreaFullLoaded === false) {
    derivedFail.push('spawned into area that was not FULL-loaded');
  }

  let effectiveState: QaRecordState = r.state;
  if (r.state === 'PASS') {
    if (!r.evidence || !r.evidence.ref || !r.evidence.recordedAt) {
      problems.push('PASS without dated evidence is not a pass');
      effectiveState = 'UNMEASURED';
    } else if (derivedFail.length > 0) {
      problems.push(...derivedFail);
      effectiveState = 'FAIL';
    }
  } else if (r.state === 'FAIL' && derivedFail.length === 0
      && !r.evidence && !r.note) {
    problems.push('FAIL with no evidence, observation or note');
  }
  if (derivedFail.length > 0 && r.state !== 'PASS') problems.push(...derivedFail);
  return { recordId: r.id, valid: problems.length === 0, effectiveState, problems };
}

export interface QaSummary {
  total: number;
  byState: Record<QaRecordState, number>;
  byKind: Record<QaCheckKind, number>;
  byAngel: Record<string, number>;
  invalidCount: number;
  /** PASS share of measured (PASS+FAIL) only; null when
   *  nothing measured — UNKNOWN, never 0% or 100%. */
  passRateOfMeasured: number | null;
}

/** Summarize records by EFFECTIVE state. Parts sum to total
 *  in every breakdown. */
export function summarizeQaRecords(records: QaRecord[]): QaSummary {
  const byState: Record<QaRecordState, number> = { PASS: 0, FAIL: 0, BLOCKED: 0, UNMEASURED: 0 };
  const byKind: Record<QaCheckKind, number> = {
    APPEARANCE: 0, SPAWN: 0, LOD: 0, TEXTURE: 0, POP_IN: 0,
  };
  const byAngel: Record<string, number> = {};
  for (const b of ANGEL_QA_BEATS) byAngel[b.angelId] = 0;
  let invalidCount = 0;
  for (const r of records) {
    const v = evaluateQaRecord(r);
    if (!v.valid) invalidCount++;
    byState[v.effectiveState]++;
    if (QA_CHECK_KINDS.includes(r.kind)) byKind[r.kind]++;
    byAngel[r.angelId] = (byAngel[r.angelId] ?? 0) + 1;
  }
  const measured = byState.PASS + byState.FAIL;
  return {
    total: records.length, byState, byKind, byAngel, invalidCount,
    passRateOfMeasured: measured === 0 ? null : byState.PASS / measured,
  };
}

export interface QaCoverage {
  areasTotal: number;
  /** All five kinds effectively PASS for the area. */
  verifiedAreaIds: string[];
  /** Some records, not fully verified. */
  partialAreaIds: string[];
  /** No records at all: UNMEASURED, never assumed good. */
  unmeasuredAreaIds: string[];
  counts: { verified: number; partial: number; unmeasured: number; total: number };
}

/** Coverage over an area list. Empty records => every area
 *  UNMEASURED and zero verified — the honest starting state. */
export function qaCoverage(areaIds: string[], records: QaRecord[]): QaCoverage {
  const passKinds = new Map<string, Set<QaCheckKind>>();
  const seenAreas = new Set<string>();
  for (const r of records) {
    seenAreas.add(r.areaId);
    if (evaluateQaRecord(r).effectiveState === 'PASS') {
      if (!passKinds.has(r.areaId)) passKinds.set(r.areaId, new Set());
      passKinds.get(r.areaId)?.add(r.kind);
    }
  }
  const verifiedAreaIds: string[] = [];
  const partialAreaIds: string[] = [];
  const unmeasuredAreaIds: string[] = [];
  for (const id of areaIds) {
    if ((passKinds.get(id)?.size ?? 0) >= QA_CHECK_KINDS.length) verifiedAreaIds.push(id);
    else if (seenAreas.has(id)) partialAreaIds.push(id);
    else unmeasuredAreaIds.push(id);
  }
  return {
    areasTotal: areaIds.length,
    verifiedAreaIds, partialAreaIds, unmeasuredAreaIds,
    counts: {
      verified: verifiedAreaIds.length,
      partial: partialAreaIds.length,
      unmeasured: unmeasuredAreaIds.length,
      total: areaIds.length,
    },
  };
}

/* ---------------- census + self-validation ---------------- */

export interface AngelQaStreamingCensus {
  angels: number;
  beats: number;
  checkKinds: number;
  appearanceChecks: number;
  rationalePrinciples: number;
  streamZones: number;
  lodTiers: number;
  cacheSplitPctSum: number;
  tierBudgets: number;
  loaderWiring: 'NOT_CONNECTED';
  canExecute: false;
}

export function angelQaStreamingCensus(): AngelQaStreamingCensus {
  return {
    angels: ANGEL_REGISTRY.filter((a) => a.approval === 'APPROVED').length,
    beats: ANGEL_QA_BEATS.length,
    checkKinds: QA_CHECK_KINDS.length,
    appearanceChecks: APPEARANCE_CHECKS.length,
    rationalePrinciples: STREAMING_RATIONALE.length,
    streamZones: STREAM_ZONES.length,
    lodTiers: STREAM_LOD_TIERS.length,
    cacheSplitPctSum: CACHE_SPLIT_PCT.CURRENT + CACHE_SPLIT_PCT.NEIGHBOR
      + CACHE_SPLIT_PCT.FAR + CACHE_SPLIT_PCT.RESERVE,
    tierBudgets: Object.keys(TIER_BUDGETS).length,
    loaderWiring: 'NOT_CONNECTED',
    canExecute: false,
  };
}

/** Self-check: registry/beats agree, splits sum, LOD tiers
 *  monotone, rationale complete. Empty = healthy. */
export function angelQaStreamingProblems(): string[] {
  const problems: string[] = [];
  const c = angelQaStreamingCensus();
  if (c.angels !== 7) problems.push(`expected 7 approved Angels, got ${c.angels}`);
  if (c.beats !== c.angels) problems.push(`beats ${c.beats} != angels ${c.angels}`);
  if (new Set(ANGEL_QA_BEATS.map((b) => b.angelId)).size !== c.beats) {
    problems.push('duplicate Angel beat');
  }
  for (const b of ANGEL_QA_BEATS) {
    if (!isApprovedAngel(b.angelId)) problems.push(`beat for unapproved Angel ${b.angelId}`);
    if (b.focusKinds.length === 0) problems.push(`beat ${b.angelId} has no focus kinds`);
  }
  if (c.cacheSplitPctSum !== 100) problems.push(`cache split sums to ${c.cacheSplitPctSum}, not 100`);
  for (const tier of Object.keys(TIER_BUDGETS) as GraphicsTier[]) {
    const plan = cacheBudgetPlan(tier);
    if (Math.abs(plan.slicesSumMb - plan.totalMb) > 1e-9) {
      problems.push(`${tier} cache slices do not sum to total`);
    }
    if (plan.totalMb > 192) problems.push(`${tier} cache ${plan.totalMb}MB over 192MB Cesium cap`);
  }
  const fractions = STREAM_LOD_TIERS.map((t) => t.costFraction);
  for (let i = 1; i < fractions.length; i++) {
    if (fractions[i] > fractions[i - 1]) problems.push('stream cost fractions not monotone by zone');
  }
  if (!APPEARANCE_CHECKS.some((a) => a.id === 'no-wings')) problems.push('no-wings check missing');
  if (!APPEARANCE_CHECKS.some((a) => a.id === 'chest-core')) problems.push('chest-core check missing');
  for (const p of STREAMING_RATIONALE) {
    if (!p.whySmart || !p.failureWithoutIt || !p.guard) {
      problems.push(`rationale ${p.id} incomplete`);
    }
  }
  if (ANGEL_QA_STREAMING_CAN_EXECUTE !== false) problems.push('canExecute must stay false');
  return problems;
}
