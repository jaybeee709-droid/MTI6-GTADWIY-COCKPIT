/* API fallback lane 11/20 — Cesium ion / Google photoreal (2026-12-26).
 * Self-contained record + pure picker: NO fetch, NO token value, NO
 * signup, NO credit use. Reading tiles is observation, never money.
 *
 * Truth: ion token is KEY_STORED, URL-restricted to Deploy Preview
 * only (src/cesium-readiness.ts CESIUM_STATE) — KEY_STORED is not
 * connected; preview tiles test is UNMEASURED, production token
 * NOT_CONFIGURED. Photoreal starts ONLY on an explicit ULTRA tap
 * (src/cesium-viewer.ts setTier) and burns Community quota
 * (1000 Google root tiles/mo, 15 GB stream/mo; over quota access
 * stops, never bills; ONE account, fallback never rotation).
 * All imagery is DATED, never live. ion/Google tiles are streamed
 * and NEVER cached offline (licence) — offline floor is free layers
 * where already cached, else 2D built-in geography, 3D = NO_DATA.
 *
 * Chain: Google photoreal (ULTRA tap, preview) -> Cesium World
 * Terrain + OSM Buildings + Esri dated aerial drape (existing
 * step-down in setTier catch) -> Esri dated aerial / NASA GIBS /
 * OSM free keyless layers (cesium-viewer FREE_LAYERS) -> free-tile
 * cache (unmeasured, free layers only) -> 2D built-in geography
 * (WorldMapEngine-fallback2d vendored canvas), 3D NO_DATA.
 * Bing aerial (ion asset 2) and the dated GIBS catalog are recorded
 * but NOT selectable: Bing is an open owner choice, the catalog is
 * an existing leg not chained into this fallback. */
export type LegKind =
  | 'EXISTING_RUNTIME'
  | 'EXISTING_LEG_NOT_CHAINED'
  | 'CANDIDATE_NOT_CONNECTED'
  | 'CACHE'
  | 'NO_DATA';

export interface FallbackLeg {
  id: string;
  provider: string; /* distinct-provider switch keys off this */
  kind: LegKind;
  tier: 'ULTRA_PHOTOREAL' | 'ION_TERRAIN_BUILDINGS' | 'FREE_DATED' | 'CACHE' | 'FLOOR_2D';
  selectable: boolean; /* picker may return it (gates still apply) */
  state: string; /* honest connection state, never inflated */
  keyState: 'KEY_STORED' | 'KEYLESS' | 'NOT_APPLICABLE';
  activation: 'EXPLICIT_ULTRA_TAP_ONLY' | 'STEP_DOWN_ONLY' | 'FREE_TIER' | 'OFFLINE_ONLY' | 'FLOOR' | 'OWNER_CHOICE_OPEN';
  previewOnly: boolean; /* stored token URL-restricted to preview */
  quota: string;
  freshness: 'DATED_NEVER_LIVE' | 'NO_DATA';
  cachePolicy: 'NEVER_CACHE_OFFLINE' | 'FREE_LAYERS_ONLY_WHERE_LICENCE_ALLOWS' | 'NOT_APPLICABLE';
  liveClaim: false;
  execution: 'DISABLED';
  seam: string; /* where the leg actually lives today */
  note: string;
}

const leg = (l: FallbackLeg): FallbackLeg => l;

export const API_FALLBACK_LANE = {
  lane: 11,
  id: 'cesium',
  primary: 'cesium-ion-google-photoreal',
  /* At/above 80% of any ion quota dimension, switch DOWN a tier to
   * free dated layers; never spend the last quota, never charge.
   * The runtime governor (cesium-yahawah QUOTA.warn=0.7) is stricter
   * and wins — this lane threshold never loosens it. */
  nearLimit80: 0.8,
  nearLimitAction: 'SWITCH_DOWN_TIER_TO_FREE_DATED',
  on429: 'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE',
  execution: 'DISABLED',
  liveClaim: false,
  datedNeverLive: true,
  ionGoogleOfflineCache: 'NEVER',
  legs: [
    leg({
      id: 'cesium-ion-google-photoreal',
      provider: 'cesium-ion',
      kind: 'EXISTING_RUNTIME',
      tier: 'ULTRA_PHOTOREAL',
      selectable: true,
      state: 'KEY_STORED_NOT_CONNECTED_PREVIEW_TILES_UNMEASURED',
      keyState: 'KEY_STORED',
      activation: 'EXPLICIT_ULTRA_TAP_ONLY',
      previewOnly: true,
      quota: 'Community: 1000 Google root tiles/mo, 15 GB stream/mo; over quota access stops, not billed',
      freshness: 'DATED_NEVER_LIVE',
      cachePolicy: 'NEVER_CACHE_OFFLINE',
      liveClaim: false,
      execution: 'DISABLED',
      seam: 'src/cesium-viewer.ts setTier createGooglePhotorealistic3DTileset (ion asset 2275207)',
      note: 'Google mesh replaces terrain+imagery (globe hidden); OSM Buildings never stacked under it. Asset-depot membership UNVERIFIED.',
    }),
    leg({
      id: 'cesium-terrain-osm-buildings',
      provider: 'cesium-ion',
      kind: 'EXISTING_RUNTIME',
      tier: 'ION_TERRAIN_BUILDINGS',
      selectable: true,
      state: 'KEY_STORED_NOT_CONNECTED_PREVIEW_TILES_UNMEASURED',
      keyState: 'KEY_STORED',
      activation: 'STEP_DOWN_ONLY',
      previewOnly: true,
      quota: 'Same ion Community quota pool as photoreal; step-down, not a second account',
      freshness: 'DATED_NEVER_LIVE',
      cachePolicy: 'NEVER_CACHE_OFFLINE',
      liveClaim: false,
      execution: 'DISABLED',
      seam: 'src/cesium-viewer.ts setTier catch: createWorldTerrainAsync (asset 1) + createOsmBuildingsAsync (asset 96188) + Esri dated aerial drape',
      note: 'Only when Google is unavailable/refused; same provider, so a 429 on ion skips this leg entirely.',
    }),
    leg({
      id: 'esri-dated-aerial',
      provider: 'esri',
      kind: 'EXISTING_RUNTIME',
      tier: 'FREE_DATED',
      selectable: true,
      state: 'WIRED_FREE',
      keyState: 'KEYLESS',
      activation: 'FREE_TIER',
      previewOnly: false,
      quota: 'Keyless, no ion quota; attribution required',
      freshness: 'DATED_NEVER_LIVE',
      cachePolicy: 'FREE_LAYERS_ONLY_WHERE_LICENCE_ALLOWS',
      liveClaim: false,
      execution: 'DISABLED',
      seam: 'src/cesium-viewer.ts FREE_LAYERS World_Imagery tile (z<=19)',
      note: 'Dated aerial detail; capture date varies by place, never presented as live or current.',
    }),
    leg({
      id: 'nasa-gibs-blue-marble',
      provider: 'nasa-gibs',
      kind: 'EXISTING_RUNTIME',
      tier: 'FREE_DATED',
      selectable: true,
      state: 'WIRED_FREE',
      keyState: 'KEYLESS',
      activation: 'FREE_TIER',
      previewOnly: false,
      quota: 'Keyless, no ion quota; NASA attribution',
      freshness: 'DATED_NEVER_LIVE',
      cachePolicy: 'FREE_LAYERS_ONLY_WHERE_LICENCE_ALLOWS',
      liveClaim: false,
      execution: 'DISABLED',
      seam: 'src/cesium-viewer.ts FREE_LAYERS BlueMarble_ShadedRelief_Bathymetry (z<=8)',
      note: 'Far-view dated base layer. Near-live GIBS products elsewhere are not this leg and make no live claim here.',
    }),
    leg({
      id: 'osm-tiles',
      provider: 'openstreetmap',
      kind: 'EXISTING_RUNTIME',
      tier: 'FREE_DATED',
      selectable: true,
      state: 'WIRED_FREE',
      keyState: 'KEYLESS',
      activation: 'FREE_TIER',
      previewOnly: false,
      quota: 'Keyless, no ion quota; © OpenStreetMap attribution, fair-use tile policy',
      freshness: 'DATED_NEVER_LIVE',
      cachePolicy: 'FREE_LAYERS_ONLY_WHERE_LICENCE_ALLOWS',
      liveClaim: false,
      execution: 'DISABLED',
      seam: 'src/cesium-viewer.ts FREE_LAYERS tile.openstreetmap.org (z<=19)',
      note: 'Streets/labels detail over dated aerial; map data edits are not a live feed claim.',
    }),
    leg({
      id: 'free-tile-cache',
      provider: 'local-cache',
      kind: 'CACHE',
      tier: 'CACHE',
      selectable: true,
      state: 'UNMEASURED_NOT_CONNECTED',
      keyState: 'NOT_APPLICABLE',
      activation: 'OFFLINE_ONLY',
      previewOnly: false,
      quota: 'No provider quota; only tiles already on device',
      freshness: 'DATED_NEVER_LIVE',
      cachePolicy: 'FREE_LAYERS_ONLY_WHERE_LICENCE_ALLOWS',
      liveClaim: false,
      execution: 'DISABLED',
      seam: 'No measured tile cache today (app shell only); picker returns this only when caller proves cacheAvailable',
      note: 'Esri/GIBS/OSM dated tiles only where licence allows. ion/Google tiles NEVER enter this cache, online or offline.',
    }),
    leg({
      id: 'cesium-ion-bing-aerial',
      provider: 'cesium-ion',
      kind: 'CANDIDATE_NOT_CONNECTED',
      tier: 'ION_TERRAIN_BUILDINGS',
      selectable: false,
      state: 'NOT_CONNECTED_OWNER_CHOICE_OPEN',
      keyState: 'KEY_STORED',
      activation: 'OWNER_CHOICE_OPEN',
      previewOnly: true,
      quota: 'Would count 1000 imagery sessions/mo if ever chosen',
      freshness: 'DATED_NEVER_LIVE',
      cachePolicy: 'NEVER_CACHE_OFFLINE',
      liveClaim: false,
      execution: 'DISABLED',
      seam: 'src/cesium-readiness.ts ION_ASSETS id 2, wired NOT_WIRED',
      note: 'Sharper satellite drape than free GIBS+OSM; Daniel tap choice still open, not needed for Google tier. Never auto-selected.',
    }),
    leg({
      id: 'nasa-gibs-dated-catalog',
      provider: 'nasa-gibs',
      kind: 'EXISTING_LEG_NOT_CHAINED',
      tier: 'FREE_DATED',
      selectable: false,
      state: 'EXISTING_NOT_CHAINED',
      keyState: 'KEYLESS',
      activation: 'FREE_TIER',
      previewOnly: false,
      quota: 'Keyless, no ion quota',
      freshness: 'DATED_NEVER_LIVE',
      cachePolicy: 'FREE_LAYERS_ONLY_WHERE_LICENCE_ALLOWS',
      liveClaim: false,
      execution: 'DISABLED',
      seam: 'src/cesium-yahawah.ts GIBS_CATALOG dated layers',
      note: 'Catalog exists outside this fallback chain; chaining it needs its own measured step, so the picker skips it.',
    }),
    leg({
      id: '2d-built-in-geography',
      provider: 'built-in',
      kind: 'NO_DATA',
      tier: 'FLOOR_2D',
      selectable: true,
      state: 'NO_DATA_3D',
      keyState: 'NOT_APPLICABLE',
      activation: 'FLOOR',
      previewOnly: false,
      quota: 'No provider, no quota, works offline / no-WebGL',
      freshness: 'NO_DATA',
      cachePolicy: 'NOT_APPLICABLE',
      liveClaim: false,
      execution: 'DISABLED',
      seam: 'src/worlds/WorldMapEngine-fallback2d.tsx vendored-geography canvas (no fetch)',
      note: 'Honest floor: 2D built-in geography only; photoreal/terrain/buildings are NO_DATA here, never faked.',
    }),
  ] as FallbackLeg[],
} as const;

export interface PickOptions {
  afterLegId?: string; /* leg that just failed / is being left */
  failedStatus?: number; /* 429 = hard stop that provider */
  quotaRatio?: number; /* max used fraction across ion quota dims */
  ultraTap?: boolean; /* explicit owner ULTRA tap this session */
  previewOrigin?: boolean; /* stored token only works on preview */
  webgl?: boolean;
  online?: boolean;
  cacheAvailable?: boolean; /* caller-measured free-tile cache */
  distinctSwitchesUsed?: number; /* 429 switches already spent */
}

const FLOOR = API_FALLBACK_LANE.legs[API_FALLBACK_LANE.legs.length - 1];

/* Pure picker. Defaults are the safe ones: no ULTRA tap and no
 * preview origin means ion legs are never returned, so a bare
 * pickNextLeg() lands on the free dated tier, not photoreal. */
export function pickNextLeg(opts: PickOptions = {}): FallbackLeg {
  const legs = API_FALLBACK_LANE.legs;
  if (opts.webgl === false) return FLOOR;
  if (opts.online === false) {
    const cache = legs.find((l) => l.kind === 'CACHE');
    return opts.cacheAvailable && cache ? cache : FLOOR;
  }
  const afterIdx = opts.afterLegId
    ? legs.findIndex((l) => l.id === opts.afterLegId)
    : -1;
  const after = afterIdx >= 0 ? legs[afterIdx] : undefined;
  const is429 = opts.failedStatus === 429;
  /* 429: hard stop that provider, never retry it, switch to a
   * distinct provider ONCE; a second 429 switch goes to the floor. */
  if (is429 && (opts.distinctSwitchesUsed ?? 0) >= 1) return FLOOR;
  const nearLimit = (opts.quotaRatio ?? 0) >= API_FALLBACK_LANE.nearLimit80;
  for (let i = afterIdx + 1; i < legs.length; i++) {
    const l = legs[i];
    if (!l.selectable) continue;
    if (l.kind === 'CACHE' && !opts.cacheAvailable) continue;
    if (is429 && after && l.provider === after.provider) continue;
    if (l.provider === 'cesium-ion') {
      if (!opts.ultraTap || !opts.previewOrigin) continue;
      if (nearLimit) continue; /* switch down tier before quota ends */
    }
    return l;
  }
  return FLOOR;
}

export function laneProblems(
  lane: typeof API_FALLBACK_LANE = API_FALLBACK_LANE,
): string[] {
  const v: string[] = [];
  if (lane.lane !== 11 || lane.id !== 'cesium') v.push('lane-identity');
  if (lane.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (lane.liveClaim !== false || lane.datedNeverLive !== true)
    v.push('live-claim');
  if (lane.ionGoogleOfflineCache !== 'NEVER') v.push('ion-offline-cache');
  if (lane.nearLimit80 !== 0.8) v.push('near-limit-not-80');
  if (
    lane.on429 !==
    'HARD_STOP_THIS_PROVIDER_NEVER_RETRY_SWITCH_DISTINCT_PROVIDER_ONCE'
  )
    v.push('on429-policy');
  const ids = new Set<string>();
  for (const l of lane.legs) {
    if (ids.has(l.id)) v.push(`duplicate-leg:${l.id}`);
    ids.add(l.id);
    if (l.liveClaim !== false) v.push(`leg-live-claim:${l.id}`);
    if (l.execution !== 'DISABLED') v.push(`leg-execution:${l.id}`);
    if (l.provider === 'cesium-ion') {
      if (l.cachePolicy !== 'NEVER_CACHE_OFFLINE')
        v.push(`ion-cacheable:${l.id}`);
      if (!l.previewOnly) v.push(`ion-not-preview-only:${l.id}`);
      if (l.keyState !== 'KEY_STORED') v.push(`ion-key-state:${l.id}`);
      if (/CONNECTED(?!_)/.test(l.state) && !l.state.includes('NOT_CONNECTED'))
        v.push(`ion-claims-connected:${l.id}`);
    }
    if (l.kind === 'CACHE' && l.cachePolicy === 'NEVER_CACHE_OFFLINE')
      v.push('cache-leg-contradiction');
    if (
      (l.kind === 'CANDIDATE_NOT_CONNECTED' ||
        l.kind === 'EXISTING_LEG_NOT_CHAINED') &&
      l.selectable
    )
      v.push(`unconnected-selectable:${l.id}`);
    if (l.freshness !== 'DATED_NEVER_LIVE' && l.kind !== 'NO_DATA')
      v.push(`freshness:${l.id}`);
  }
  if (lane.legs[0]?.id !== lane.primary) v.push('primary-not-first-leg');
  const primary = lane.legs[0];
  if (primary && primary.activation !== 'EXPLICIT_ULTRA_TAP_ONLY')
    v.push('primary-not-ultra-tap-only');
  const last = lane.legs[lane.legs.length - 1];
  if (!last || last.kind !== 'NO_DATA' || last.id !== '2d-built-in-geography')
    v.push('floor-not-2d-no-data');
  /* Selectable chain must step down: ion tiers before free, free
   * before cache, cache before the 2D floor. */
  const rank = {
    ULTRA_PHOTOREAL: 0,
    ION_TERRAIN_BUILDINGS: 1,
    FREE_DATED: 2,
    CACHE: 3,
    FLOOR_2D: 4,
  } as const;
  const chain = lane.legs.filter((l) => l.selectable);
  for (let i = 1; i < chain.length; i++) {
    if (rank[chain[i].tier] < rank[chain[i - 1].tier])
      v.push(`chain-not-stepping-down:${chain[i].id}`);
  }
  const providers = new Set(chain.map((l) => l.provider));
  if (providers.size < 3) v.push('no-distinct-provider-fallback');
  return v;
}
