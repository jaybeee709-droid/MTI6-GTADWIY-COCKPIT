/* Lane C — 3D asset manifest seam (declaration only, no loading).
 *
 * The manifest declares what a photoreal/3D scene WOULD need —
 * tiles, terrain, buildings, glTF models, textures — with LOD
 * variants sized against the per-device-tier budgets in
 * all-lane-c-photoreal3d.ts. Declaring an entry is not connecting
 * it: MANIFEST_DECLARED -> LICENSE_VERIFIED -> BUDGET_FITS ->
 * OWNER_TAP -> CONNECTION_TESTED, and this seam only covers the
 * first three. Nothing here fetches, loads Cesium, or holds a
 * token; URIs with credential query params are rejected outright.
 * Sizes are null = UNKNOWN (never 0) until an asset is measured.
 * Appearance only: affectsCanonical=false, execution NOT_CONNECTED,
 * no live feed claimed (imagery entries are dated). */
import type { GraphicsTier } from './appearance-modes.ts';
import {
  LOD_ORDER, budgetFor, fallbackChain,
  type LodLevel, type RenderPath,
} from './all-lane-c-photoreal3d.ts';

export type AssetKind = 'PHOTOREAL_TILES' | 'TERRAIN' | 'BUILDINGS' | 'GLTF_MODEL' | 'TEXTURE' | 'IMAGERY';
export type AssetStatus = 'NOT_CONNECTED' | 'SLOT_EMPTY' | 'READY_DECLARED' | 'BLOCKED_LICENSE' | 'OVER_BUDGET' | 'UNKNOWN';
export type AssetLicense = 'OPEN' | 'OWNER' | 'PROVIDER_TERMS' | 'UNKNOWN' | 'BLOCKED';

export interface AssetVariant {
  lod: LodLevel;
  /** Null = slot not filled; never invent a URL for an empty slot. */
  uri: string | null;
  texturePx: number | null; sizeMb: number | null; triangles: number | null;
}
export interface AssetEntry {
  id: string; kind: AssetKind; format: string;
  status: AssetStatus; license: AssetLicense;
  /** Required for tiles/imagery/buildings (Cesium/OSM/NASA credit). */
  attribution: string | null;
  /** Dated imagery only; a live-feed claim is a validation error. */
  liveFeed: false;
  /** Character models stay styled/realistic: no photoreal claim. */
  photorealCharacter: false;
  variants: AssetVariant[];
}
const slot = (lod: LodLevel): AssetVariant =>
  ({ lod, uri: null, texturePx: null, sizeMb: null, triangles: null });

/* Default manifest mirrors the seams already in cesium-viewer.ts /
 * cesium-yahawah.ts (Google tiles + OSM buildings + world terrain
 * behind the one ion token; NASA GIBS / OSM free dated layers;
 * MODEL_SLOTS glTF slots). Every entry starts NOT_CONNECTED or
 * SLOT_EMPTY — this list being present connects nothing. */
export const DEFAULT_ASSET_MANIFEST: AssetEntry[] = [
  { id: 'google-photoreal-tiles', kind: 'PHOTOREAL_TILES', format: '3d-tiles', status: 'NOT_CONNECTED',
    license: 'PROVIDER_TERMS', attribution: 'Google via Cesium ion', liveFeed: false, photorealCharacter: false,
    variants: [slot('LOD0'), slot('LOD1')] },
  { id: 'cesium-world-terrain', kind: 'TERRAIN', format: 'quantized-mesh', status: 'NOT_CONNECTED',
    license: 'PROVIDER_TERMS', attribution: 'Cesium ion', liveFeed: false, photorealCharacter: false,
    variants: [slot('LOD1'), slot('LOD2'), slot('LOD3')] },
  { id: 'osm-buildings', kind: 'BUILDINGS', format: '3d-tiles', status: 'NOT_CONNECTED',
    license: 'OPEN', attribution: '© OpenStreetMap contributors', liveFeed: false, photorealCharacter: false,
    variants: [slot('LOD0'), slot('LOD1'), slot('LOD2')] },
  { id: 'nasa-gibs-imagery', kind: 'IMAGERY', format: 'wmts', status: 'NOT_CONNECTED',
    license: 'OPEN', attribution: 'NASA GIBS', liveFeed: false, photorealCharacter: false,
    variants: [slot('LOD2'), slot('LOD3')] },
  { id: 'osm-imagery', kind: 'IMAGERY', format: 'raster-tiles', status: 'NOT_CONNECTED',
    license: 'OPEN', attribution: '© OpenStreetMap', liveFeed: false, photorealCharacter: false,
    variants: [slot('LOD1'), slot('LOD2'), slot('LOD3')] },
  { id: 'avatar-gltf-slot', kind: 'GLTF_MODEL', format: 'glb', status: 'SLOT_EMPTY',
    license: 'UNKNOWN', attribution: null, liveFeed: false, photorealCharacter: false,
    variants: [slot('LOD0'), slot('LOD1'), slot('LOD2')] },
  { id: 'landmark-gltf-slot', kind: 'GLTF_MODEL', format: 'glb', status: 'SLOT_EMPTY',
    license: 'UNKNOWN', attribution: null, liveFeed: false, photorealCharacter: false,
    variants: [slot('LOD0'), slot('LOD1')] },
];

const CREDENTIAL_IN_URI = /[?&](token|key|api[_-]?key|access_token|sig|signature)=/i;
const NEEDS_ATTRIBUTION: AssetKind[] = ['PHOTOREAL_TILES', 'BUILDINGS', 'IMAGERY'];

/** Structural + honesty validation. A READY_DECLARED entry must
 * have a verified licence, attribution where required, and at
 * least one filled variant; unknown sizes keep it from counting
 * as budget-proven (see variantFits). */
export function validateManifest(entries: AssetEntry[]): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  for (const e of entries) {
    if (ids.has(e.id)) bad.push(`dup-id-${e.id}`);
    ids.add(e.id);
    if ((e as { liveFeed: unknown }).liveFeed !== false) bad.push(`live-feed-claimed-${e.id}`);
    if ((e as { photorealCharacter: unknown }).photorealCharacter !== false) bad.push(`photoreal-character-claimed-${e.id}`);
    if (NEEDS_ATTRIBUTION.includes(e.kind) && !e.attribution) bad.push(`missing-attribution-${e.id}`);
    if (e.variants.length === 0) bad.push(`no-variants-${e.id}`);
    const lods = new Set(e.variants.map((v) => v.lod));
    if (lods.size !== e.variants.length) bad.push(`dup-lod-${e.id}`);
    for (const v of e.variants) {
      if (v.uri && CREDENTIAL_IN_URI.test(v.uri)) bad.push(`credential-in-uri-${e.id}`);
      if (v.uri && !/^https:\/\//.test(v.uri)) bad.push(`uri-not-https-${e.id}`);
      for (const n of [v.texturePx, v.sizeMb, v.triangles]) {
        if (n != null && (!Number.isFinite(n) || n < 0)) bad.push(`bad-measure-${e.id}`);
      }
    }
    if (e.status === 'READY_DECLARED') {
      if (e.license === 'UNKNOWN' || e.license === 'BLOCKED') bad.push(`ready-with-unverified-license-${e.id}`);
      if (!e.variants.some((v) => v.uri)) bad.push(`ready-with-empty-slot-${e.id}`);
    }
    if (e.status === 'SLOT_EMPTY' && e.variants.some((v) => v.uri)) bad.push(`slot-empty-but-filled-${e.id}`);
  }
  return bad;
}

/** A variant fits a tier only on measured numbers: any UNKNOWN
 * (null) size/texture/triangle count is not proof of fit. */
export function variantFits(v: AssetVariant, tier: GraphicsTier | null | undefined): boolean {
  const b = budgetFor(tier);
  return v.uri != null && v.texturePx != null && v.sizeMb != null && v.triangles != null
    && v.texturePx <= b.maxTexturePx && v.sizeMb <= b.maxAssetMb && v.triangles <= b.maxTriangles;
}

export interface VariantPick {
  entryId: string;
  variant: AssetVariant | null;
  /** LOD actually served; coarser than requested when budget forces it. */
  servedLod: LodLevel | null;
  downgraded: boolean;
  /** Where rendering goes if no variant fits this tier. */
  fallback: RenderPath[];
  reason: string;
}
/** Pick the finest variant at or coarser than the requested LOD
 * that fits the tier budget; if none fits, the caller steps down
 * the tier's fallback chain (…→ REALISTIC → ARROWS). */
export function selectVariant(
  entry: AssetEntry, tier: GraphicsTier | null | undefined, wantLod: LodLevel,
): VariantPick {
  const fallback = fallbackChain(tier);
  if (entry.license === 'BLOCKED' || entry.license === 'UNKNOWN') {
    return { entryId: entry.id, variant: null, servedLod: null, downgraded: false, fallback,
      reason: `license ${entry.license} — blocked until verified` };
  }
  const from = LOD_ORDER.indexOf(wantLod);
  const candidates = entry.variants
    .filter((v) => LOD_ORDER.indexOf(v.lod) >= from)
    .sort((a, b) => LOD_ORDER.indexOf(a.lod) - LOD_ORDER.indexOf(b.lod));
  const fit = candidates.find((v) => variantFits(v, tier));
  if (!fit) {
    return { entryId: entry.id, variant: null, servedLod: null, downgraded: false, fallback,
      reason: `no measured variant fits ${tier ?? 'LOW'} budget at/after ${wantLod}` };
  }
  return { entryId: entry.id, variant: fit, servedLod: fit.lod,
    downgraded: fit.lod !== wantLod, fallback,
    reason: fit.lod === wantLod ? `fits ${tier ?? 'LOW'} budget at ${wantLod}`
      : `downgraded ${wantLod}→${fit.lod} to fit ${tier ?? 'LOW'} budget` };
}

/** Manifest-level readiness for decidePhotoreal3d's manifestReady
 * gate: the photoreal-tiles entry must be READY_DECLARED with a
 * fitting measured variant on this tier. Still not "connected" —
 * token/tap/quota/online gates decide that separately. */
export function manifestReadyForPhotoreal(
  entries: AssetEntry[], tier: GraphicsTier | null | undefined, wantLod: LodLevel = 'LOD1',
): boolean {
  if (validateManifest(entries).length > 0) return false;
  const tiles = entries.find((e) => e.kind === 'PHOTOREAL_TILES');
  return !!tiles && tiles.status === 'READY_DECLARED'
    && selectVariant(tiles, tier, wantLod).variant != null;
}

export interface ManifestSummary {
  total: number;
  byStatus: Record<AssetStatus, number>;
  /** Sum of measured variant sizes only; unknownCount keeps the
   * UNKNOWN remainder visible instead of folding it into 0. */
  knownSizeMb: number; unknownSizeCount: number;
  readyDeclared: number; connected: 0;
  liveFeed: 'NOT_CONNECTED'; affectsCanonical: false;
}
export function summarizeManifest(entries: AssetEntry[]): ManifestSummary {
  const byStatus: Record<AssetStatus, number> = {
    NOT_CONNECTED: 0, SLOT_EMPTY: 0, READY_DECLARED: 0,
    BLOCKED_LICENSE: 0, OVER_BUDGET: 0, UNKNOWN: 0,
  };
  let knownSizeMb = 0, unknownSizeCount = 0;
  for (const e of entries) {
    byStatus[e.status]++;
    for (const v of e.variants) {
      if (v.sizeMb == null) unknownSizeCount++; else knownSizeMb += v.sizeMb;
    }
  }
  return {
    total: entries.length, byStatus, knownSizeMb, unknownSizeCount,
    readyDeclared: byStatus.READY_DECLARED,
    connected: 0, // declaration seam: connection is never claimed here
    liveFeed: 'NOT_CONNECTED', affectsCanonical: false,
  };
}
