/* Interiors realism pipeline (Lane E, Dec 30 2026).
 *
 * REPO-FIRST: plan truth already exists — floor-plan-sources.ts
 * (REAL_PUBLIC / OWNER_PROVIDED / BOT_GENERATED, privacy law, OSM
 * indoor parser) and drone-floorplans.ts (REAL_PUBLIC / BOT_BUILT /
 * NO_DATA, type-grid bot rooms, PLAN_SOURCES); enterable-buildings.ts
 * walks simulated rooms; freeroam-drone-realism.ts covers the
 * EXTERIOR look. This module adds only what was missing, reusing
 * those decisions instead of re-deciding them:
 *  1. One pipeline state per building, always labelled on screen:
 *     REAL_PUBLIC vs BOT_BUILT vs NO_DATA.
 *  2. Footprint-based generation: bot rooms scaled to the building's
 *     real footprint (OSM/Overture width/depth/levels), not a fixed
 *     9x8 type grid. No footprint and no real plan -> NO_DATA,
 *     honestly, instead of inventing a size.
 *  3. Photo/360 licence sources for interiors, with lawful use.
 *  4. Realism quality tiers (materials / lighting / photo texture)
 *     so BOT_BUILT reads as a real place, never cartoon flat colour.
 *
 * HONESTY, plain: NOT every interior is known. Most buildings on
 * Earth have no public interior record at all; those are BOT_BUILT
 * simulation or NO_DATA, and the label says so every time. A generic
 * stock photo is texture/reference only — never shown as "inside
 * this building". PRIVATE HOMES ARE EXCLUDED: no real plan, photo,
 * or 360 of a private residence is fetched, embedded, or inferred;
 * only a plan the owner himself provides, else a generic BOT_BUILT
 * simulation or NO_DATA. No fetch, no key, no credits in this
 * module. CAN_EXECUTE=false. */
import {
  resolveFloorPlan, privacyForType,
  type VerifiedPublicPlan,
} from './floor-plan-sources';
import type { PlaceType } from './drone-floorplans';

export const INTERIORS_CAN_EXECUTE = false as const;
export const INTERIORS_COVERAGE_NOTE =
  'NOT every interior is known: most buildings have no public interior '
  + 'record. REAL_PUBLIC only where a verified public plan/photo exists; '
  + 'BOT_BUILT is a labelled simulation scaled to the footprint; '
  + 'NO_DATA where neither exists. Private homes excluded.';

/* ---- 1. Pipeline state: three labels, always shown ---- */
export type InteriorState = 'REAL_PUBLIC' | 'BOT_BUILT' | 'NO_DATA';
export const INTERIOR_STATE_LABEL: Record<InteriorState, string> = {
  REAL_PUBLIC: 'REAL public interior — verified public source, credited + dated.',
  BOT_BUILT: 'BOT_BUILT interior — SIMULATED by the bots from the footprint. Not the real inside.',
  NO_DATA: 'NO_DATA — no public interior record and no footprint to build from. Nothing invented.',
};

/** Real footprint of the building shell (exterior data is public:
 * OSM/Overture footprints + levels). Interior layout is NOT in it. */
export interface Footprint {
  widthM: number; depthM: number; levels: number;
  source: 'osm' | 'overture' | 'owner' | 'unknown';
  attribution: string;
}
export const footprintAreaM2 = (f: Footprint): number =>
  Math.round(f.widthM * f.depthM * 10) / 10;
const usableFootprint = (f?: Footprint | null): f is Footprint =>
  !!f && f.widthM >= 3 && f.depthM >= 3 && f.levels >= 1
  && f.source !== 'unknown' && f.attribution.trim().length > 0;

export interface InteriorDecision {
  state: InteriorState;
  label: string;
  reason: string;
  /** True only for a verified real plan/photo shown as real. */
  showAsReal: boolean;
  /** Owner-provided own plan (private place) — provenance detail
   * under REAL_PUBLIC state, named in the label, never hidden. */
  ownerProvided: boolean;
  privacyExcluded: boolean;
}

/** Decide the pipeline state. Order: privacy first, then verified
 * real, then footprint-scaled BOT_BUILT, else NO_DATA. A type-only
 * template is allowed only when the caller explicitly opts in, and
 * it is still BOT_BUILT — size unknown is named in the reason. */
export function decideInterior(input: {
  type: PlaceType;
  plan?: VerifiedPublicPlan | null;
  footprint?: Footprint | null;
  allowTypeTemplate?: boolean;
}): InteriorDecision {
  const privacy = privacyForType(input.type);
  const plan = resolveFloorPlan({ type: input.type, plan: input.plan ?? null });
  if (plan.showAsReal) {
    return {
      state: 'REAL_PUBLIC', showAsReal: true,
      ownerProvided: plan.resolution === 'OWNER_PROVIDED',
      privacyExcluded: privacy === 'PRIVATE_HOME',
      label: plan.resolution === 'OWNER_PROVIDED'
        ? 'OWNER-PROVIDED interior — the owner gave this plan himself. Not fetched.'
        : INTERIOR_STATE_LABEL.REAL_PUBLIC,
      reason: plan.reason,
    };
  }
  const excluded = privacy === 'PRIVATE_HOME';
  if (usableFootprint(input.footprint)) {
    return {
      state: 'BOT_BUILT', showAsReal: false, ownerProvided: false,
      privacyExcluded: excluded, label: INTERIOR_STATE_LABEL.BOT_BUILT,
      reason: excluded
        ? 'Private home: real interior excluded (privacy). Generic BOT_BUILT simulation scaled to the public footprint only.'
        : `No verified public interior (${plan.reason}) Bots build from the ${input.footprint.source} footprint.`,
    };
  }
  if (input.allowTypeTemplate) {
    return {
      state: 'BOT_BUILT', showAsReal: false, ownerProvided: false,
      privacyExcluded: excluded, label: INTERIOR_STATE_LABEL.BOT_BUILT,
      reason: 'No footprint on record: BOT_BUILT from place type only — real size UNKNOWN, never claimed.',
    };
  }
  return {
    state: 'NO_DATA', showAsReal: false, ownerProvided: false,
    privacyExcluded: excluded, label: INTERIOR_STATE_LABEL.NO_DATA,
    reason: excluded
      ? 'Private home excluded and no footprint/owner plan: NO_DATA, nothing invented.'
      : 'No verified public interior and no usable footprint: NO_DATA.',
  };
}

/* ---- 2. Footprint-based generation model ---- */
export interface RoomProgram {
  kind: string; label: string;
  /** Share of one floor's area, shares per type sum to 1. */
  share: number; minAreaM2: number;
  floorMaterial: string; wallMaterial: string;
}
/* Room programs per place type. Shares include circulation, so
 * generated room areas + circulation = footprint area exactly
 * (parts=sum, checked in tests). Materials are PBR sets (section 4),
 * never flat cartoon colour. */
export const ROOM_PROGRAMS: Record<PlaceType, RoomProgram[]> = {
  house: [
    { kind: 'living', label: 'Living room', share: 0.30, minAreaM2: 12, floorMaterial: 'oak-plank', wallMaterial: 'warm-plaster' },
    { kind: 'kitchen', label: 'Kitchen', share: 0.18, minAreaM2: 8, floorMaterial: 'stone-tile', wallMaterial: 'warm-plaster' },
    { kind: 'bedroom', label: 'Bedroom', share: 0.24, minAreaM2: 10, floorMaterial: 'oak-plank', wallMaterial: 'soft-plaster' },
    { kind: 'bathroom', label: 'Bathroom', share: 0.10, minAreaM2: 4, floorMaterial: 'ceramic-tile', wallMaterial: 'glazed-tile' },
    { kind: 'circulation', label: 'Hall / stairs', share: 0.18, minAreaM2: 4, floorMaterial: 'oak-plank', wallMaterial: 'warm-plaster' },
  ],
  trailer: [
    { kind: 'living-kitchen', label: 'Living / kitchen', share: 0.48, minAreaM2: 10, floorMaterial: 'vinyl-wood', wallMaterial: 'panel' },
    { kind: 'bedroom', label: 'Bedroom', share: 0.30, minAreaM2: 7, floorMaterial: 'vinyl-wood', wallMaterial: 'panel' },
    { kind: 'bathroom', label: 'Bathroom', share: 0.12, minAreaM2: 3, floorMaterial: 'ceramic-tile', wallMaterial: 'glazed-tile' },
    { kind: 'circulation', label: 'Passage', share: 0.10, minAreaM2: 2, floorMaterial: 'vinyl-wood', wallMaterial: 'panel' },
  ],
  business: [
    { kind: 'sales', label: 'Sales floor', share: 0.52, minAreaM2: 25, floorMaterial: 'polished-concrete', wallMaterial: 'painted-block' },
    { kind: 'counter', label: 'Counter / till', share: 0.10, minAreaM2: 6, floorMaterial: 'polished-concrete', wallMaterial: 'painted-block' },
    { kind: 'stock', label: 'Stock room', share: 0.20, minAreaM2: 10, floorMaterial: 'sealed-concrete', wallMaterial: 'painted-block' },
    { kind: 'office', label: 'Office', share: 0.10, minAreaM2: 8, floorMaterial: 'carpet-tile', wallMaterial: 'soft-plaster' },
    { kind: 'restroom', label: 'Restroom', share: 0.08, minAreaM2: 4, floorMaterial: 'ceramic-tile', wallMaterial: 'glazed-tile' },
  ],
  building: [
    { kind: 'lobby', label: 'Lobby', share: 0.26, minAreaM2: 20, floorMaterial: 'stone-tile', wallMaterial: 'warm-plaster' },
    { kind: 'hall', label: 'Main hall', share: 0.40, minAreaM2: 30, floorMaterial: 'oak-plank', wallMaterial: 'warm-plaster' },
    { kind: 'rooms', label: 'Rooms / offices', share: 0.22, minAreaM2: 15, floorMaterial: 'carpet-tile', wallMaterial: 'soft-plaster' },
    { kind: 'circulation', label: 'Stairs / lift / services', share: 0.12, minAreaM2: 8, floorMaterial: 'stone-tile', wallMaterial: 'painted-block' },
  ],
  venue: [
    { kind: 'entrance', label: 'Entrance / foyer', share: 0.18, minAreaM2: 20, floorMaterial: 'stone-tile', wallMaterial: 'warm-plaster' },
    { kind: 'main-hall', label: 'Main hall', share: 0.56, minAreaM2: 60, floorMaterial: 'oak-plank', wallMaterial: 'acoustic-panel' },
    { kind: 'concessions', label: 'Concessions', share: 0.14, minAreaM2: 12, floorMaterial: 'polished-concrete', wallMaterial: 'painted-block' },
    { kind: 'restroom', label: 'Restrooms', share: 0.12, minAreaM2: 8, floorMaterial: 'ceramic-tile', wallMaterial: 'glazed-tile' },
  ],
  campground: [
    { kind: 'sites', label: 'Sites loop (grounds)', share: 0.70, minAreaM2: 200, floorMaterial: 'grass-gravel', wallMaterial: 'none-outdoor' },
    { kind: 'bathhouse', label: 'Bathhouse', share: 0.10, minAreaM2: 15, floorMaterial: 'ceramic-tile', wallMaterial: 'glazed-tile' },
    { kind: 'office', label: 'Office', share: 0.10, minAreaM2: 10, floorMaterial: 'vinyl-wood', wallMaterial: 'panel' },
    { kind: 'playground', label: 'Playground', share: 0.10, minAreaM2: 30, floorMaterial: 'grass-gravel', wallMaterial: 'none-outdoor' },
  ],
};
export const CEILING_HEIGHT_M: Record<PlaceType, number> = {
  house: 2.6, trailer: 2.2, business: 3.2, building: 3.4, venue: 5.0, campground: 2.6,
};

export interface GeneratedRoom {
  id: string; kind: string; label: string; level: number;
  /** Metres from footprint corner; w*d ~= areaM2. */
  xM: number; yM: number; wM: number; dM: number; areaM2: number;
  floorMaterial: string; wallMaterial: string;
  windows: number; doors: number;
}
export interface GeneratedInterior {
  state: 'BOT_BUILT'; type: PlaceType;
  footprint: Footprint; floorAreaM2: number; totalAreaM2: number;
  ceilingHeightM: number; rooms: GeneratedRoom[];
  /** Rooms on one floor sum to floorAreaM2 (parts=sum). */
  label: string; note: string;
}
const r1 = (n: number) => Math.round(n * 10) / 10;
/** Deterministic subdivision: rooms laid in strips across the real
 * footprint width, depths from area shares; every level repeats the
 * program (upper floors labelled simulated too). Same footprint in,
 * same interior out — no Math.random. Returns null on an unusable
 * footprint: caller shows NO_DATA, never a guessed size. */
export function generateFromFootprint(
  type: PlaceType, footprint: Footprint,
): GeneratedInterior | null {
  if (!usableFootprint(footprint)) return null;
  const program = ROOM_PROGRAMS[type];
  const floorArea = footprintAreaM2(footprint);
  const rooms: GeneratedRoom[] = [];
  for (let level = 0; level < footprint.levels; level++) {
    let y = 0; let allocated = 0;
    program.forEach((p, i) => {
      const last = i === program.length - 1;
      const area = last ? r1(floorArea - allocated) : r1(floorArea * p.share);
      allocated = r1(allocated + area);
      const dM = r1(area / footprint.widthM);
      rooms.push({
        id: `L${level}-${p.kind}`, kind: p.kind, label: p.label, level,
        xM: 0, yM: r1(y), wM: footprint.widthM, dM, areaM2: area,
        floorMaterial: p.floorMaterial, wallMaterial: p.wallMaterial,
        windows: Math.max(1, Math.round(footprint.widthM / 4)),
        doors: p.kind === 'circulation' ? program.length - 1 : 1,
      });
      y = r1(y + dM);
    });
  }
  return {
    state: 'BOT_BUILT', type, footprint,
    floorAreaM2: floorArea,
    totalAreaM2: r1(floorArea * footprint.levels),
    ceilingHeightM: CEILING_HEIGHT_M[type], rooms,
    label: INTERIOR_STATE_LABEL.BOT_BUILT,
    note: `Rooms scaled to the ${footprint.source} footprint `
      + `(${footprint.widthM}m x ${footprint.depthM}m x ${footprint.levels} level(s), `
      + `${footprint.attribution}). Layout inside is simulated — `
      + 'the real rooms are NOT known.',
  };
}

/* ---- 3. Photo / 360 licence sources ---- */
export type PhotoKind = 'PHOTO' | 'PANO_360' | 'TEXTURE' | 'HDRI' | 'MODEL_3D';
export type PhotoUse =
  | 'EMBED_WITH_ATTRIBUTION' // licence allows showing it, credited
  | 'TEXTURE_ONLY'           // generic surface/reference, never "this building"
  | 'LINK_ONLY'              // open their page, do not copy/embed
  | 'REFUSED';               // never fetch/embed
export interface PhotoSource {
  id: string; label: string; kind: PhotoKind; licence: string;
  lawfulUse: PhotoUse;
  /** May a result ever be shown as the inside of THIS building?
   * Only a verified public-place capture with place + date. */
  canShowAsThisBuilding: boolean;
  attribution: string; note: string;
}
export const PHOTO_360_SOURCES: PhotoSource[] = [
  { id: 'wikimedia-commons', label: 'Wikimedia Commons interior photos/panos', kind: 'PHOTO', licence: 'Per file: CC BY / CC BY-SA / public domain', lawfulUse: 'EMBED_WITH_ATTRIBUTION', canShowAsThisBuilding: true, attribution: 'Per-file author + licence (Commons)', note: 'Public places only (museums, stations, libraries). Check each file licence + date; people identifiable -> do not embed.' },
  { id: 'openverse', label: 'Openverse (CC image search)', kind: 'PHOTO', licence: 'Per result: CC licences', lawfulUse: 'EMBED_WITH_ATTRIBUTION', canShowAsThisBuilding: true, attribution: 'Per-result author + licence', note: 'Discovery layer over Commons/Flickr CC; licence verified per image before embed, never bulk-assumed.' },
  { id: 'mapillary', label: 'Mapillary street-level imagery', kind: 'PANO_360', licence: 'CC BY-SA', lawfulUse: 'EMBED_WITH_ATTRIBUTION', canShowAsThisBuilding: false, attribution: 'Mapillary contributors (CC BY-SA)', note: 'Mostly exterior/street; faces/plates blurred by Mapillary. Never presented as an interior.' },
  { id: 'panoramax', label: 'Panoramax open street imagery', kind: 'PANO_360', licence: 'CC BY-SA (per instance)', lawfulUse: 'EMBED_WITH_ATTRIBUTION', canShowAsThisBuilding: false, attribution: 'Panoramax contributors', note: 'Open alternative to Street View; exterior. Interior only if a public venue uploaded its own tour.' },
  { id: 'venue-virtual-tour', label: 'Venue virtual tour (museum/mall/campus 360)', kind: 'PANO_360', licence: 'Venue', lawfulUse: 'LINK_ONLY', canShowAsThisBuilding: true, attribution: 'The venue', note: 'Link to the venue tour; embed only where the venue licence/terms allow.' },
  { id: 'google-streetview', label: 'Google Street View / indoor imagery', kind: 'PANO_360', licence: 'Google Terms', lawfulUse: 'LINK_ONLY', canShowAsThisBuilding: true, attribution: 'Google', note: 'Official link/embed API under Google terms only; never scrape or copy imagery. Key/quota = owner tap.' },
  { id: 'matterport', label: 'Matterport / listing 3D tours', kind: 'PANO_360', licence: 'Property owner / Matterport', lawfulUse: 'REFUSED', canShowAsThisBuilding: false, attribution: 'Property owner', note: 'REFUSED: overwhelmingly private homes/listings. Privacy exclusion applies.' },
  { id: 'unsplash-pexels', label: 'Unsplash / Pexels interior photos', kind: 'PHOTO', licence: 'Unsplash/Pexels licence (free use)', lawfulUse: 'TEXTURE_ONLY', canShowAsThisBuilding: false, attribution: 'Photographer (courtesy)', note: 'Generic interiors: material/mood reference for BOT_BUILT only. NEVER captioned as inside this building.' },
  { id: 'poly-haven', label: 'Poly Haven HDRI + PBR textures + models', kind: 'HDRI', licence: 'CC0', lawfulUse: 'TEXTURE_ONLY', canShowAsThisBuilding: false, attribution: 'Poly Haven (CC0, courtesy credit)', note: 'Lighting environments + photo textures that make BOT_BUILT read real. Not a real place.' },
  { id: 'ambientcg', label: 'ambientCG PBR materials', kind: 'TEXTURE', licence: 'CC0', lawfulUse: 'TEXTURE_ONLY', canShowAsThisBuilding: false, attribution: 'ambientCG (CC0, courtesy credit)', note: 'Photo-scanned floor/wall materials (albedo/normal/roughness) for the material sets below.' },
  { id: 'sketchfab', label: 'Sketchfab interior models', kind: 'MODEL_3D', licence: 'Per model: CC / store licence', lawfulUse: 'LINK_ONLY', canShowAsThisBuilding: false, attribution: 'Per-model author + licence', note: 'Furniture/room models only where the model licence allows use; verify per model, no bulk download.' },
];
export const photoSource = (id: string): PhotoSource | null =>
  PHOTO_360_SOURCES.find((s) => s.id === id) ?? null;

/** May this photo/360 be shown as the inside of this building?
 * Privacy + licence + place/date evidence all required. */
export function photoShowableAsInterior(input: {
  type: PlaceType; sourceId: string;
  placeVerified: boolean; capturedAt?: string; peopleIdentifiable?: boolean;
}): { allowed: boolean; reason: string } {
  const src = photoSource(input.sourceId);
  if (!src) return { allowed: false, reason: `Unknown photo source "${input.sourceId}" — not trusted.` };
  if (privacyForType(input.type) === 'PRIVATE_HOME') {
    return { allowed: false, reason: 'Private home excluded: no real interior photo/360, whatever the source.' };
  }
  if (src.lawfulUse === 'REFUSED') return { allowed: false, reason: `${src.label}: REFUSED.` };
  if (src.lawfulUse === 'TEXTURE_ONLY' || !src.canShowAsThisBuilding) {
    return { allowed: false, reason: `${src.label} is generic reference/texture only — never shown as this building.` };
  }
  if (src.lawfulUse === 'LINK_ONLY') {
    return { allowed: false, reason: `${src.label} is link-only (${src.licence}): open their tour, do not embed.` };
  }
  if (input.peopleIdentifiable) {
    return { allowed: false, reason: 'Identifiable people in frame: do not embed.' };
  }
  const dated = !!input.capturedAt && /^\d{4}-\d{2}-\d{2}/.test(input.capturedAt);
  if (!input.placeVerified || !dated) {
    return { allowed: false, reason: 'Place + capture date not verified: not shown as this building.' };
  }
  return { allowed: true, reason: `Verified public interior, ${src.licence}, credit ${src.attribution}, captured ${input.capturedAt!.slice(0, 10)}.` };
}

/* ---- 4. Realism quality tiers — not cartoon ---- */
export type RealismTier =
  | 'TIER_0_NO_DATA'            // nothing to show, honestly
  | 'TIER_1_LABELLED_PLAN'      // 2D plan, flat but labelled
  | 'TIER_2_MATERIAL_3D'        // real proportions + PBR materials
  | 'TIER_3_LIT_PHOTO_TEXTURE'  // + photo textures, sun/shadow/AO lighting
  | 'TIER_4_REAL_PHOTO_360';    // verified real public photo/360
export interface TierSpec {
  tier: RealismTier; label: string;
  materials: string; lighting: string; texture: string;
  /** Hard ceiling: BOT_BUILT never reaches TIER_4. */
  botBuiltAllowed: boolean;
}
export const REALISM_TIERS: TierSpec[] = [
  { tier: 'TIER_0_NO_DATA', label: 'No interior data', materials: 'none', lighting: 'none', texture: 'none', botBuiltAllowed: false },
  { tier: 'TIER_1_LABELLED_PLAN', label: 'Labelled 2D plan', materials: 'flat fills allowed ONLY here, always with the BOT_BUILT/REAL_PUBLIC label', lighting: 'none (plan view)', texture: 'none', botBuiltAllowed: true },
  { tier: 'TIER_2_MATERIAL_3D', label: '3D, real proportions + materials', materials: 'PBR sets (albedo/normal/roughness) from CC0 libraries; real ceiling heights + door/window sizes', lighting: 'ambient + directional sun, soft shadows', texture: 'procedural/PBR, >=1k', botBuiltAllowed: true },
  { tier: 'TIER_3_LIT_PHOTO_TEXTURE', label: 'Photo-textured, lit interior (simulated)', materials: 'photo-scanned PBR (Poly Haven/ambientCG CC0), per-room floor/wall sets', lighting: 'sun through windows by time of day, HDRI ambient, ambient occlusion, practical lamps', texture: 'photo texture >=2k, no visible tiling', botBuiltAllowed: true },
  { tier: 'TIER_4_REAL_PHOTO_360', label: 'Real public photo / 360', materials: 'the real place itself', lighting: 'as captured, dated', texture: 'camera photo/360, licence + credit on screen', botBuiltAllowed: false },
];
/** Cartoon is a defect, named so a renderer can be checked:
 * flat untextured colour in 3D, no shadows, toy proportions. */
export const CARTOON_DEFECTS = [
  'flat-colour walls/floors in 3D view (TIER_1 plan only)',
  'no shadows / no ambient occlusion',
  'oversaturated toy palette instead of material colour',
  'ceiling/door/window sizes not to real scale',
  'furniture as untextured boxes at TIER_3',
] as const;

/** PBR material sets the room programs reference. Roughness is
 * physical (0 mirror .. 1 matte); metalness 0 for building fabric. */
export interface MaterialSet {
  id: string; label: string; roughness: number; metalness: number;
  textureSource: string; minTextureK: number;
}
export const MATERIAL_SETS: MaterialSet[] = [
  { id: 'oak-plank', label: 'Oak plank floor', roughness: 0.55, metalness: 0, textureSource: 'ambientcg', minTextureK: 2 },
  { id: 'stone-tile', label: 'Stone tile', roughness: 0.35, metalness: 0, textureSource: 'ambientcg', minTextureK: 2 },
  { id: 'ceramic-tile', label: 'Ceramic tile', roughness: 0.18, metalness: 0, textureSource: 'ambientcg', minTextureK: 2 },
  { id: 'glazed-tile', label: 'Glazed wall tile', roughness: 0.12, metalness: 0, textureSource: 'ambientcg', minTextureK: 2 },
  { id: 'polished-concrete', label: 'Polished concrete', roughness: 0.30, metalness: 0, textureSource: 'poly-haven', minTextureK: 2 },
  { id: 'sealed-concrete', label: 'Sealed concrete', roughness: 0.65, metalness: 0, textureSource: 'poly-haven', minTextureK: 2 },
  { id: 'carpet-tile', label: 'Carpet tile', roughness: 0.95, metalness: 0, textureSource: 'ambientcg', minTextureK: 1 },
  { id: 'vinyl-wood', label: 'Wood-effect vinyl', roughness: 0.45, metalness: 0, textureSource: 'ambientcg', minTextureK: 2 },
  { id: 'warm-plaster', label: 'Warm plaster wall', roughness: 0.90, metalness: 0, textureSource: 'poly-haven', minTextureK: 1 },
  { id: 'soft-plaster', label: 'Soft plaster wall', roughness: 0.92, metalness: 0, textureSource: 'poly-haven', minTextureK: 1 },
  { id: 'painted-block', label: 'Painted block wall', roughness: 0.85, metalness: 0, textureSource: 'ambientcg', minTextureK: 1 },
  { id: 'panel', label: 'Wall panel', roughness: 0.70, metalness: 0, textureSource: 'ambientcg', minTextureK: 1 },
  { id: 'acoustic-panel', label: 'Acoustic panel', roughness: 0.95, metalness: 0, textureSource: 'ambientcg', minTextureK: 1 },
  { id: 'grass-gravel', label: 'Grass / gravel ground', roughness: 1.0, metalness: 0, textureSource: 'poly-haven', minTextureK: 2 },
  { id: 'none-outdoor', label: 'Outdoor (no wall)', roughness: 1.0, metalness: 0, textureSource: 'poly-haven', minTextureK: 1 },
];
export const materialSet = (id: string): MaterialSet | null =>
  MATERIAL_SETS.find((m) => m.id === id) ?? null;

/** Assign the highest HONEST tier from evidence. BOT_BUILT caps at
 * TIER_3 however good it looks; TIER_4 needs a showable real photo. */
export function assignTier(input: {
  state: InteriorState;
  hasFootprintLayout?: boolean;
  pbrMaterials?: boolean;
  photoTextures?: boolean;
  litWithShadows?: boolean;
  realPhotoShowable?: boolean;
}): { tier: RealismTier; reason: string } {
  if (input.state === 'NO_DATA') {
    return { tier: 'TIER_0_NO_DATA', reason: 'NO_DATA: no tier, nothing rendered as an interior.' };
  }
  if (input.state === 'REAL_PUBLIC' && input.realPhotoShowable) {
    return { tier: 'TIER_4_REAL_PHOTO_360', reason: 'Verified real public photo/360, licence + date on record.' };
  }
  if (input.pbrMaterials && input.photoTextures && input.litWithShadows) {
    return {
      tier: 'TIER_3_LIT_PHOTO_TEXTURE',
      reason: input.state === 'BOT_BUILT'
        ? 'BOT_BUILT at its ceiling: photo texture + lighting, still labelled SIMULATED, never photo-real claim.'
        : 'Real plan rendered with photo texture + lighting; plan truth label still shown.',
    };
  }
  if (input.pbrMaterials && input.hasFootprintLayout) {
    return { tier: 'TIER_2_MATERIAL_3D', reason: 'Footprint proportions + PBR materials; photo texture/lighting not yet.' };
  }
  return { tier: 'TIER_1_LABELLED_PLAN', reason: 'Plan only so far — flat fills allowed at this tier, label always on.' };
}

/* ---- 5. Counts: parts=sum, categories separate ---- */
export interface InteriorCounts {
  total: number; realPublic: number; botBuilt: number; noData: number;
  privacyExcluded: number;
  tiers: Record<RealismTier, number>;
}
export function summarizeInteriors(
  rows: Array<{ decision: InteriorDecision; tier: RealismTier }>,
): InteriorCounts {
  const tiers = Object.fromEntries(
    REALISM_TIERS.map((t) => [t.tier, 0]),
  ) as Record<RealismTier, number>;
  const c: InteriorCounts = {
    total: rows.length, realPublic: 0, botBuilt: 0, noData: 0,
    privacyExcluded: 0, tiers,
  };
  for (const r of rows) {
    if (r.decision.state === 'REAL_PUBLIC') c.realPublic++;
    else if (r.decision.state === 'BOT_BUILT') c.botBuilt++;
    else c.noData++;
    if (r.decision.privacyExcluded) c.privacyExcluded++;
    c.tiers[r.tier]++;
  }
  return c;
}
export const countsSumOk = (c: InteriorCounts): boolean =>
  c.realPublic + c.botBuilt + c.noData === c.total
  && Object.values(c.tiers).reduce((a, b) => a + b, 0) === c.total;

/** Honesty/privacy/licence guard over the registries themselves. */
export function interiorsPipelineViolations(): string[] {
  const v: string[] = [];
  for (const s of PHOTO_360_SOURCES) {
    if (!s.licence.trim() || !s.attribution.trim()) v.push(`${s.id}:no-licence-or-credit`);
    if (s.lawfulUse === 'TEXTURE_ONLY' && s.canShowAsThisBuilding) {
      v.push(`${s.id}:texture-claims-building`);
    }
    if (s.lawfulUse === 'REFUSED' && s.canShowAsThisBuilding) {
      v.push(`${s.id}:refused-claims-building`);
    }
  }
  if (photoSource('matterport')?.lawfulUse !== 'REFUSED') v.push('matterport-not-refused');
  for (const [type, program] of Object.entries(ROOM_PROGRAMS)) {
    const sum = program.reduce((a, p) => a + p.share, 0);
    if (Math.abs(sum - 1) > 0.001) v.push(`${type}:shares-${sum.toFixed(3)}`);
    for (const p of program) {
      if (!materialSet(p.floorMaterial)) v.push(`${type}/${p.kind}:floor-material`);
      if (!materialSet(p.wallMaterial)) v.push(`${type}/${p.kind}:wall-material`);
    }
  }
  for (const m of MATERIAL_SETS) {
    if (!photoSource(m.textureSource)) v.push(`${m.id}:texture-source`);
    if (m.roughness < 0 || m.roughness > 1) v.push(`${m.id}:roughness`);
  }
  const tier4 = REALISM_TIERS.find((t) => t.tier === 'TIER_4_REAL_PHOTO_360');
  if (tier4?.botBuiltAllowed) v.push('bot-built-tier4');
  if (assignTier({
    state: 'BOT_BUILT', pbrMaterials: true, photoTextures: true,
    litWithShadows: true, realPhotoShowable: true,
  }).tier === 'TIER_4_REAL_PHOTO_360') v.push('bot-built-reaches-tier4');
  return v;
}
