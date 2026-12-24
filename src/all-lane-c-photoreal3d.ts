/* Lane C — photoreal-3D readiness + quality tiers (safe slice).
 *
 * Builds on src/appearance-modes.ts (6 modes, graphics AUTO/MANUAL,
 * GraphicsTier/DeviceCaps, APPEARANCE_MODE_TRUTH.photoreal3dModel=false)
 * and src/cesium-viewer.ts + src/cesium-yahawah.ts (Cesium lazy-loaded
 * on owner tap, Google Photorealistic 3D Tiles behind one ion token,
 * quota step-down to free dated layers, resolveQMode altitude bands).
 *
 * Honest states, never blurred:
 *  - STYLED_3D is depth/tilt/shadow over realistic figures. It is
 *    NOT a photoreal 3D model, of a character or anything else.
 *  - PHOTOREAL_TILES is streamed map tiles (dated imagery) and only
 *    ever READY when every measured gate below passes. Declaring a
 *    manifest entry or holding a token is not "connected".
 *  - No live feed is claimed anywhere here: imagery is dated.
 * Appearance only: never changes canonical data, IDs, taxonomy,
 * provenance, verification, financial state, permissions, authority,
 * routing, credentials or execution. Pure seam: no fetch, no Cesium
 * load, no token value accepted (presence boolean only). */
import type { AppearanceMode, DeviceCaps, GraphicsControl, GraphicsTier } from './appearance-modes.ts';

export const PHOTOREAL3D_TRUTH = {
  styledDepthIsPhotorealModel: false,
  photorealCharacterModel: false,
  photorealTiles: 'TOKEN_TAP_QUOTA_GATED',
  manifestDeclaredIsConnected: false,
  liveFeed: 'NOT_CONNECTED',
  imageryDatedNotLive: true,
  affectsCanonical: false,
  execution: 'NOT_CONNECTED',
  canExecute: false,
} as const;

/** Render path actually used, best to safest. STYLED_3D sits between
 * photoreal tiles and REALISTIC so a failed gate steps down one rung
 * at a time instead of collapsing straight to arrows. */
export type RenderPath = 'PHOTOREAL_TILES' | 'STYLED_3D' | 'REALISTIC' | 'ARROWS';
export const RENDER_PATHS: RenderPath[] = ['PHOTOREAL_TILES', 'STYLED_3D', 'REALISTIC', 'ARROWS'];

/** LOD0 = nearest/highest detail. Bands align with cesium-yahawah
 * BUBBLE (250m / 3km) and resolveQMode (photoreal bubble <=5km alt,
 * HD <=50km, CLEAR beyond): photoreal is a near bubble, never
 * whole-globe. */
export type LodLevel = 'LOD0' | 'LOD1' | 'LOD2' | 'LOD3';
export const LOD_ORDER: LodLevel[] = ['LOD0', 'LOD1', 'LOD2', 'LOD3'];
export const LOD_BANDS: { lod: LodLevel; maxDistanceM: number; photorealEligible: boolean }[] = [
  { lod: 'LOD0', maxDistanceM: 250, photorealEligible: true },
  { lod: 'LOD1', maxDistanceM: 3_000, photorealEligible: true },
  { lod: 'LOD2', maxDistanceM: 50_000, photorealEligible: false },
  { lod: 'LOD3', maxDistanceM: Infinity, photorealEligible: false },
];

/** Unknown / unmeasured / negative distance is UNKNOWN, never
 * invented as "near": it resolves to the safest band, LOD3. */
export function pickLod(distanceM: number | null | undefined): { lod: LodLevel; known: boolean } {
  if (distanceM == null || !Number.isFinite(distanceM) || distanceM < 0) return { lod: 'LOD3', known: false };
  const band = LOD_BANDS.find((b) => distanceM <= b.maxDistanceM) ?? LOD_BANDS[3];
  return { lod: band.lod, known: true };
}
export const lodPhotorealEligible = (lod: LodLevel): boolean =>
  LOD_BANDS.find((b) => b.lod === lod)?.photorealEligible ?? false;

export interface TierBudget {
  tier: GraphicsTier;
  /** Per-texture ceiling and whole-scene texture/geometry budgets. */
  maxTexturePx: number; textureBudgetMb: number; geometryBudgetMb: number;
  maxTriangles: number; maxAssetMb: number;
  /** Cesium knobs, mirroring cesium-viewer setTier: SSE, resolution
   * scale, tileset cacheBytes. Preload stays off on every tier:
   * quota is protected by not fetching what is not on screen. */
  maximumScreenSpaceError: number; resolutionScale: number; cacheMb: number;
  preloadAncestors: false; preloadSiblings: false;
  bestPath: RenderPath;
}
/* Budgets are ceilings for the manifest seam to enforce, not
 * measurements of any real device. LOW is the Galaxy-class floor:
 * arrows always fit. Cache caps stay <= the 192MB cesium-viewer
 * already sets, scaled down per tier. */
export const TIER_BUDGETS: Record<GraphicsTier, TierBudget> = {
  LOW:    { tier: 'LOW',    maxTexturePx: 512,  textureBudgetMb: 32,  geometryBudgetMb: 16,  maxTriangles: 150_000,   maxAssetMb: 8,   maximumScreenSpaceError: 16,  resolutionScale: 0.5,  cacheMb: 48,  preloadAncestors: false, preloadSiblings: false, bestPath: 'ARROWS' },
  MEDIUM: { tier: 'MEDIUM', maxTexturePx: 1024, textureBudgetMb: 96,  geometryBudgetMb: 48,  maxTriangles: 600_000,   maxAssetMb: 25,  maximumScreenSpaceError: 8,   resolutionScale: 0.75, cacheMb: 96,  preloadAncestors: false, preloadSiblings: false, bestPath: 'REALISTIC' },
  HIGH:   { tier: 'HIGH',   maxTexturePx: 2048, textureBudgetMb: 192, geometryBudgetMb: 96,  maxTriangles: 2_000_000, maxAssetMb: 50,  maximumScreenSpaceError: 4,   resolutionScale: 1,    cacheMb: 144, preloadAncestors: false, preloadSiblings: false, bestPath: 'PHOTOREAL_TILES' },
  ULTRA:  { tier: 'ULTRA',  maxTexturePx: 4096, textureBudgetMb: 384, geometryBudgetMb: 192, maxTriangles: 5_000_000, maxAssetMb: 100, maximumScreenSpaceError: 1.5, resolutionScale: 1,    cacheMb: 192, preloadAncestors: false, preloadSiblings: false, bestPath: 'PHOTOREAL_TILES' },
};
export const budgetFor = (tier: GraphicsTier | null | undefined): TierBudget =>
  TIER_BUDGETS[tier ?? 'LOW'];

/** Step-down chain for a tier: every chain ends at ARROWS, which
 * needs no assets, no token and no network. */
export function fallbackChain(tier: GraphicsTier | null | undefined): RenderPath[] {
  const best = budgetFor(tier).bestPath;
  return RENDER_PATHS.slice(RENDER_PATHS.indexOf(best));
}
export const pathToMode = (p: RenderPath): AppearanceMode =>
  p === 'ARROWS' ? 'ARROWS' : p === 'REALISTIC' ? 'REALISTIC' : '3D';

export interface PhotorealGates {
  control: GraphicsControl;
  /** Daniel's MANUAL pick; preserved verbatim in the result. */
  manualMode?: AppearanceMode | null;
  /** From pickGraphics(readDeviceCaps()); null = UNKNOWN device. */
  deviceTier: GraphicsTier | null;
  caps?: Pick<DeviceCaps, 'saveData' | 'reducedMotion' | 'connection'> | null;
  /** Presence only. A token VALUE must never reach this seam. */
  hasIonToken: boolean;
  /** Photoreal tiles load on owner tap only, never auto-load. */
  explicitTap: boolean;
  online: boolean;
  /** Local quota estimate ratio (cesium-yahawah quotaRatio);
   * null = UNKNOWN, which is not zero and not headroom. */
  quotaRatio: number | null;
  /** Manifest seam verdict; declared != connected, so this alone
   * can never make photoreal READY. */
  manifestReady: boolean;
  distanceM?: number | null;
}
export type ReadinessState =
  | 'READY_PHOTOREAL_TILES' | 'READY_STYLED_3D'
  | 'FALLBACK_REALISTIC' | 'FALLBACK_ARROWS' | 'MANUAL_MODE_HELD';
export interface PhotorealDecision {
  state: ReadinessState;
  path: RenderPath;
  /** Mode to render now; preferredMode is what was asked for. */
  effectiveMode: AppearanceMode;
  preferredMode: AppearanceMode | null;
  tier: GraphicsTier; tierKnown: boolean;
  lod: LodLevel; lodKnown: boolean;
  budget: TierBudget;
  chain: RenderPath[];
  animation: 'OFF' | 'REDUCED' | 'FULL';
  /** Gate names that blocked photoreal, in check order. */
  blockedBy: string[];
  label: string; reason: string;
  liveFeed: 'NOT_CONNECTED'; affectsCanonical: false; canExecute: false;
}

const LABELS: Record<RenderPath, string> = {
  PHOTOREAL_TILES: 'Photorealistic map tiles — dated imagery, not a live feed',
  STYLED_3D: 'Styled 3D depth — not a photoreal model',
  REALISTIC: 'Realistic figures (fallback)',
  ARROWS: 'Arrow people (fallback, always fits)',
};

/** Decide the render path. AUTO picks the best the device + gates
 * allow; MANUAL holds Daniel's mode and only clamps quality budget
 * (a manual 3D pick on a LOW device renders styled depth at LOW
 * budget — it is never silently upgraded to photoreal, and a manual
 * ARROWS/REALISTIC pick is never upgraded at all). */
export function decidePhotoreal3d(g: PhotorealGates): PhotorealDecision {
  const tierKnown = g.deviceTier != null;
  const tier: GraphicsTier = g.deviceTier ?? 'LOW';
  const budget = budgetFor(tier);
  const { lod, known: lodKnown } = pickLod(g.distanceM);
  const saveData = g.caps?.saveData === true;
  const slowNet = g.caps?.connection === '2g' || g.caps?.connection === 'slow-2g';
  const animation: PhotorealDecision['animation'] =
    g.caps?.reducedMotion ? 'OFF' : tier === 'LOW' ? 'REDUCED' : 'FULL';
  const base = {
    tier, tierKnown, lod, lodKnown, budget, animation,
    liveFeed: 'NOT_CONNECTED' as const, affectsCanonical: false as const, canExecute: false as const,
  };

  if (g.control === 'MANUAL' && g.manualMode) {
    const path: RenderPath = g.manualMode === 'ARROWS' ? 'ARROWS'
      : g.manualMode === 'REALISTIC' ? 'REALISTIC' : 'STYLED_3D';
    return {
      ...base, state: 'MANUAL_MODE_HELD', path,
      effectiveMode: g.manualMode, preferredMode: g.manualMode,
      chain: RENDER_PATHS.slice(RENDER_PATHS.indexOf(path)),
      blockedBy: path === 'STYLED_3D' ? ['MANUAL_NEVER_AUTO_UPGRADES_TO_PHOTOREAL'] : [],
      label: LABELS[path],
      reason: `MANUAL ${g.manualMode} held; ${tier} budget clamps quality only`,
    };
  }

  const blockedBy: string[] = [];
  if (!tierKnown) blockedBy.push('DEVICE_TIER_UNKNOWN');
  if (tier === 'LOW' || tier === 'MEDIUM') blockedBy.push(`DEVICE_TIER_${tier}`);
  if (saveData) blockedBy.push('DATA_SAVER_ON');
  if (slowNet) blockedBy.push('CONNECTION_TOO_SLOW');
  if (!g.online) blockedBy.push('OFFLINE');
  if (!g.hasIonToken) blockedBy.push('ION_TOKEN_ABSENT');
  if (!g.explicitTap) blockedBy.push('OWNER_TAP_REQUIRED');
  if (g.quotaRatio == null || !Number.isFinite(g.quotaRatio)) blockedBy.push('QUOTA_UNKNOWN');
  else if (g.quotaRatio >= 0.7) blockedBy.push('QUOTA_STEP_DOWN'); // cesium-yahawah QUOTA.warn
  if (!g.manifestReady) blockedBy.push('ASSET_MANIFEST_NOT_READY');
  if (!lodKnown) blockedBy.push('DISTANCE_UNKNOWN');
  else if (!lodPhotorealEligible(lod)) blockedBy.push(`OUTSIDE_PHOTOREAL_BUBBLE_${lod}`);

  if (blockedBy.length === 0) {
    return {
      ...base, state: 'READY_PHOTOREAL_TILES', path: 'PHOTOREAL_TILES',
      effectiveMode: '3D', preferredMode: null, chain: fallbackChain(tier),
      blockedBy, label: LABELS.PHOTOREAL_TILES,
      reason: `${tier} device, ${lod} bubble, token present, owner tap, quota headroom, manifest ready`,
    };
  }
  // Step down: HIGH/ULTRA keep styled depth, MEDIUM realistic,
  // LOW / data-saver / unknown device land on arrows.
  const path: RenderPath = saveData || slowNet || !tierKnown || tier === 'LOW' ? 'ARROWS'
    : tier === 'MEDIUM' ? 'REALISTIC' : 'STYLED_3D';
  const state: ReadinessState = path === 'STYLED_3D' ? 'READY_STYLED_3D'
    : path === 'REALISTIC' ? 'FALLBACK_REALISTIC' : 'FALLBACK_ARROWS';
  return {
    ...base, state, path, effectiveMode: pathToMode(path), preferredMode: null,
    chain: RENDER_PATHS.slice(RENDER_PATHS.indexOf(path)), blockedBy,
    label: LABELS[path],
    reason: `photoreal blocked by ${blockedBy.join(', ')}; stepped down to ${path}`,
  };
}

export function validatePhotoreal3d(): string[] {
  const bad: string[] = [];
  const tiers: GraphicsTier[] = ['LOW', 'MEDIUM', 'HIGH', 'ULTRA'];
  for (let i = 1; i < tiers.length; i++) {
    const a = TIER_BUDGETS[tiers[i - 1]], b = TIER_BUDGETS[tiers[i]];
    if (!(b.maxTexturePx > a.maxTexturePx && b.textureBudgetMb > a.textureBudgetMb
      && b.maxTriangles > a.maxTriangles && b.cacheMb >= a.cacheMb
      && b.maximumScreenSpaceError < a.maximumScreenSpaceError)) bad.push(`budget-not-monotonic-${tiers[i]}`);
  }
  if (TIER_BUDGETS.ULTRA.cacheMb > 192) bad.push('cache-over-cesium-viewer-cap');
  if (tiers.some((t) => { const c = fallbackChain(t); return c[c.length - 1] !== 'ARROWS'; })) bad.push('chain-must-end-arrows');
  if (PHOTOREAL3D_TRUTH.styledDepthIsPhotorealModel !== false) bad.push('styled-claimed-photoreal');
  if (PHOTOREAL3D_TRUTH.photorealCharacterModel !== false) bad.push('character-claimed-photoreal');
  if (PHOTOREAL3D_TRUTH.liveFeed !== 'NOT_CONNECTED') bad.push('live-feed-claimed');
  if (PHOTOREAL3D_TRUTH.affectsCanonical !== false || PHOTOREAL3D_TRUTH.canExecute !== false) bad.push('canonical-or-execution');
  if (LOD_BANDS.filter((b) => b.photorealEligible).some((b) => b.maxDistanceM > 3_000)) bad.push('photoreal-bubble-too-wide');
  return bad;
}
