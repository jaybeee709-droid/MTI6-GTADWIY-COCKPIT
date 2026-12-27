/* MTI6 World Engine Blueprint V1 fold-in (wave-3 lane 7, 2026-12-18).
 *
 * Canonical source: world-engine-blueprint-v1-summary.md (Daniel's
 * Blueprint V1 + his decisions: NYC all at once first, Explorer
 * setup, world landmarks + live PUBLIC street feeds).
 *
 * Pure typed data + helpers only. No renderer, no map, no fetch,
 * no storage, no React, no new dependencies. Ships UNWIRED as a
 * seed (see README.md merge table vs lane-5 world-engine-free-
 * roam.ts — symbol names here are deliberately distinct so both
 * files can land without duplicate exports).
 *
 * Free roam is a World Globe operating mode INDEPENDENT of the
 * GTADWIY game: explore, street photography, reconstructed
 * cities, STAR/Tribe exploration, World Engine investigation,
 * future missions, layer switching, infrastructure, route
 * planning, cinematic cameras — all on ONE master Earth.
 *
 * Honesty law (same as lane 5): real photos only, attribution
 * always, reconstruction never dressed as a photograph, spawning
 * a character never claims its AI worker is operational, no
 * people tracking, execution DISABLED, no money/secrets/APIs.
 */

/* ---------------- STAR invariant + Tribe principals ----------------
 * VERIFIED 2026-12-18 against the repo checkout @960fc1a:
 * packages/knowledge-data/src/principal-registry.ts
 *   CANONICAL_TRIBE (Revelation-7 order, MANASSEH canonical,
 *   DAN is a legacy alias only, never a seat) and
 *   TRIBE_PRINCIPALS derived as id `tribe-<lowercase name>`,
 *   displayName = name, order 1..12. STAR sits above the 12.
 *   Approved worker names there: Solomon, Jacob, David only.
 * This mirror exists for seed/test use; the integrator should
 * derive the roster from principal-registry (single home for
 * identity) and may then delete the mirror. Never re-type the
 * roster anywhere else. */

export const BLUEPRINT_MAIN_BOT = {
  id: 'star',
  displayName: 'STAR',
  kind: 'STAR',
  role: 'Main bot / Daniel primary assistant. Every free-roam session starts as STAR.',
} as const;

export interface TribePrincipalAvatar {
  id: string;
  displayName: string;
  /** Revelation-7 order, 1..12, as in principal-registry.ts. */
  order: number;
  kind: 'TRIBE_PRINCIPAL';
  persistent: true;
}

export const TRIBE_PRINCIPAL_AVATARS: TribePrincipalAvatar[] = [
  'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
  'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN',
].map((displayName, i) => ({
  id: `tribe-${displayName.toLowerCase()}`,
  displayName,
  order: i + 1,
  kind: 'TRIBE_PRINCIPAL' as const,
  persistent: true as const,
}));

/** Expandable task-worker slot. A slot is NOT an identity: a
 *  worker name is only real when owner-approved in the registry
 *  (Solomon / Jacob / David at seed time); anything else reads
 *  NAME_PENDING, never a guessed name. */
export interface TaskWorkerSlot {
  slotId: string;
  kind: 'TASK_WORKER';
  nameState: 'APPROVED_NAME' | 'NAME_PENDING';
  approvedName: string | null;
  /** Assignment role label (Research, Builder, ...) — an
   *  assignment, never an identity or a bot name. */
  roleLabel: string | null;
  persistent: false;
}

export const APPROVED_WORKER_NAMES_SEED = ['Solomon', 'Jacob', 'David'] as const;

export function makeTaskWorkerSlot(slotId: string, approvedName?: string): TaskWorkerSlot {
  const approved =
    approvedName !== undefined &&
    (APPROVED_WORKER_NAMES_SEED as readonly string[]).includes(approvedName);
  return {
    slotId,
    kind: 'TASK_WORKER',
    nameState: approved ? 'APPROVED_NAME' : 'NAME_PENDING',
    approvedName: approved ? (approvedName as string) : null,
    roleLabel: null,
    persistent: false,
  };
}

/** STAR-START INVARIANT: the starting character is always STAR,
 *  whatever was requested, saved, or played last session.
 *  Switching happens only after start (SPAWN_TEAM_CONTROLS). */
export function blueprintStartingCharacterId(requestedId?: string): string {
  void requestedId; // deliberately ignored at start
  return BLUEPRINT_MAIN_BOT.id;
}

/** Daniel's default team: STAR + 5 following. The five are the
 *  first five Tribe principals in canonical order as a SEED
 *  default only (Daniel has not named a fixed five); the UI must
 *  let him change the team, and must not present this pick as
 *  his ruling. */
export const DEFAULT_TEAM_FOLLOWER_IDS: string[] =
  TRIBE_PRINCIPAL_AVATARS.slice(0, 5).map((p) => p.id);

export const DEFAULT_TEAM = {
  leaderId: BLUEPRINT_MAIN_BOT.id,
  followerIds: DEFAULT_TEAM_FOLLOWER_IDS,
  formation: 'FOLLOW_ME',
  size: 1 + DEFAULT_TEAM_FOLLOWER_IDS.length, // STAR + 5 = 6
} as const;

/* ---------------- Spawn Team controls + availability truth ----------------
 * Const-tuple "enum" (erasable TS only, so plain node can run
 * the test; no TS enum syntax anywhere in this seed). */

export const SPAWN_TEAM_CONTROL_IDS = [
  'SPAWN_BOT', 'SPAWN_TRIBE', 'SPAWN_TEAM', 'FOLLOW_ME',
  'EXPLORE_AREA', 'HOLD_POSITION', 'RETURN', 'DESPAWN',
  'SWITCH_CHARACTER', 'TEAM_CAMERA',
] as const;
export type SpawnTeamControlId = (typeof SPAWN_TEAM_CONTROL_IDS)[number];

export interface SpawnTeamControl {
  id: SpawnTeamControlId;
  label: string;
  /** Honest wiring state in THIS seed. Nothing is LIVE here. */
  state: 'SEED_ONLY' | 'NOT_CONNECTED';
  requiresSpawnedBot: boolean;
  /** STAR can never be despawned; control returns to STAR. */
  starProtected: boolean;
  note: string;
}

export const SPAWN_TEAM_CONTROLS: SpawnTeamControl[] = [
  { id: 'SPAWN_BOT', label: 'Spawn Bot', state: 'SEED_ONLY', requiresSpawnedBot: false, starProtected: true, note: 'Spawn one task-worker slot. A spawned character is not proof its AI worker runs.' },
  { id: 'SPAWN_TRIBE', label: 'Spawn Tribe', state: 'SEED_ONLY', requiresSpawnedBot: false, starProtected: true, note: 'Spawn one of the 12 Tribe principal avatars by registry id.' },
  { id: 'SPAWN_TEAM', label: 'Spawn Team', state: 'SEED_ONLY', requiresSpawnedBot: false, starProtected: true, note: 'Spawn STAR + team (default STAR+5 following).' },
  { id: 'FOLLOW_ME', label: 'Follow Me', state: 'SEED_ONLY', requiresSpawnedBot: true, starProtected: true, note: 'Formation: spawned bots follow the active character.' },
  { id: 'EXPLORE_AREA', label: 'Explore Area', state: 'NOT_CONNECTED', requiresSpawnedBot: true, starProtected: true, note: 'Needs navigation/pathfinding slice; not built in this seed.' },
  { id: 'HOLD_POSITION', label: 'Hold Position', state: 'SEED_ONLY', requiresSpawnedBot: true, starProtected: true, note: 'Formation: spawned bots stay where placed.' },
  { id: 'RETURN', label: 'Return', state: 'SEED_ONLY', requiresSpawnedBot: true, starProtected: true, note: 'Recall spawned bots to the active character.' },
  { id: 'DESPAWN', label: 'Despawn', state: 'SEED_ONLY', requiresSpawnedBot: true, starProtected: true, note: 'Remove a spawned bot. STAR cannot be despawned.' },
  { id: 'SWITCH_CHARACTER', label: 'Switch Character', state: 'SEED_ONLY', requiresSpawnedBot: true, starProtected: true, note: 'Play as another SPAWNED bot only; unspawned/unknown is a no-op.' },
  { id: 'TEAM_CAMERA', label: 'Team Camera', state: 'NOT_CONNECTED', requiresSpawnedBot: true, starProtected: true, note: 'Needs renderer/camera slice; not built in this seed.' },
];

/** Availability truth for a spawned character. Spawning NEVER
 *  implies the AI worker is operational: every field starts
 *  UNMEASURED and only a real measured seam may fill it. */
export interface SpawnedCharacterTruth {
  botId: string;
  characterSpawned: boolean;
  aiWorkerOperational: boolean | 'UNMEASURED';
  toolsAvailable: string[] | 'UNMEASURED';
  permissions: string[] | 'UNMEASURED';
  currentActivity: string | 'UNMEASURED';
}

export function unmeasuredSpawnTruth(botId: string): SpawnedCharacterTruth {
  return {
    botId,
    characterSpawned: true,
    aiWorkerOperational: 'UNMEASURED',
    toolsAvailable: 'UNMEASURED',
    permissions: 'UNMEASURED',
    currentActivity: 'UNMEASURED',
  };
}

/* ---------------- Visual truth + coverage ----------------
 * Three experiences, never mixed up: real street photography,
 * reconstructed 3D Earth, hybrid transitions. Simulated
 * features stay distinguishable from verified observations. */

export const VISUAL_TRUTH_LABELS = [
  'REAL_PHOTO', 'RECONSTRUCTION_3D', 'SIMULATION', 'HYBRID',
] as const;
export type VisualTruthLabel = (typeof VISUAL_TRUTH_LABELS)[number];

export const VISUAL_TRUTH_DESCRIPTIONS: Record<VisualTruthLabel, string> = {
  REAL_PHOTO: 'Actual photograph/panorama from a named source, with credit + license + capture date shown.',
  RECONSTRUCTION_3D: 'Rendered from licensed geography/3D assets. Never presented as a photograph.',
  SIMULATION: 'Simulated feature (weather, traffic, movement). Distinguishable from verified observation.',
  HYBRID: 'Transition/blend of real photography and reconstruction; both parts labelled.',
};

export const COVERAGE_INDICATORS = [
  'REAL_AND_3D', 'REAL_ONLY', 'RECONSTRUCTION_ONLY', 'PARTIAL', 'NONE',
] as const;
export type CoverageIndicator = (typeof COVERAGE_INDICATORS)[number];

export const COVERAGE_DESCRIPTIONS: Record<CoverageIndicator, string> = {
  REAL_AND_3D: 'Verified real street imagery and 3D reconstruction both exist here.',
  REAL_ONLY: 'Verified real imagery only; no 3D reconstruction.',
  RECONSTRUCTION_ONLY: '3D reconstruction only; no verified real imagery. Labelled as rendered.',
  PARTIAL: 'Some verified coverage; gaps shown, never papered over.',
  NONE: 'No verified visual coverage. Reads as a GAP, never a fake picture.',
};

/* ---------------- Visibility Control Center ---------------- */

export const VISIBILITY_CATEGORY_IDS = [
  'PLANET_TERRAIN', 'WATER', 'TRANSPORTATION', 'BUILDINGS',
  'LANDMARKS', 'REAL_PHOTOGRAPHY', 'SIMULATION', 'LIVE_FEEDS',
] as const;
export type VisibilityCategoryId = (typeof VISIBILITY_CATEGORY_IDS)[number];

export interface VisibilityCategory {
  id: VisibilityCategoryId;
  label: string;
  state: 'SEED_ONLY' | 'AWAITING_REAL_PHOTO_PACK' | 'NOT_CONNECTED';
  seam: string;
  /** Real-photography filters (blueprint); empty elsewhere. */
  filters: string[];
}

export const VISIBILITY_CATEGORIES: VisibilityCategory[] = [
  { id: 'PLANET_TERRAIN', label: 'Planet & terrain', state: 'SEED_ONLY', seam: 'Base globe/terrain via existing globe; CesiumJS evaluated for the 3D slice (no new dep in this push).', filters: [] },
  { id: 'WATER', label: 'Water systems', state: 'SEED_ONLY', seam: 'Oceans/rivers/lakes/harbours; bridges+water highlighted in Explorer default.', filters: [] },
  { id: 'TRANSPORTATION', label: 'Transportation', state: 'SEED_ONLY', seam: 'Roads/rail/transit/ports from OSM (ODbL) / Overture; no live arrivals claimed here.', filters: [] },
  { id: 'BUILDINGS', label: 'Buildings & structures', state: 'NOT_CONNECTED', seam: 'Overture/OSM footprints + licensed 3D; interiors only where authorized content exists.', filters: [] },
  { id: 'LANDMARKS', label: 'Real landmarks', state: 'AWAITING_REAL_PHOTO_PACK', seam: 'Landmark pins from world-landmarks-feeds.ts; photo ids resolve in the lane-2/6 real-photo pack.', filters: [] },
  { id: 'REAL_PHOTOGRAPHY', label: 'Real-world photography', state: 'AWAITING_REAL_PHOTO_PACK', seam: 'Wikimedia Commons geolocated media (per-file license), Mapillary/Panoramax street-level later. No Google Street View scraping/bulk cache/derivative models.', filters: ['source', 'capture-date', 'resolution', 'verified-location', 'licensing', 'coverage'] },
  { id: 'SIMULATION', label: 'Free-roam simulation', state: 'NOT_CONNECTED', seam: 'Environment/vehicles/movement simulation; always labelled SIMULATION, never observation.', filters: [] },
  { id: 'LIVE_FEEDS', label: 'Live public feeds', state: 'SEED_ONLY', seam: 'Public/authorized DOT/511-style cameras via existing gateway actions only (world-landmarks-feeds.ts). No private cams, no face recognition, no tracking.', filters: [] },
];

/* ---------------- Three presets on ONE master Earth ---------------- */

export const WORLD_PRESET_IDS = ['REAL_WORLD', 'IMMERSIVE_WORLD', 'COMMAND_WORLD'] as const;
export type WorldPresetId = (typeof WORLD_PRESET_IDS)[number];

export interface ExplorerSetup {
  view: 'EXPLORER';
  farView: 'SATELLITE';
  closeView: 'STREETS';
  photoPins: 'GROUPED';
  highlightBridgesAndWater: boolean;
  bigLabels: boolean;
  voiceReadToMe: boolean;
  /** Daniel default: location OFF in every preset. Turning it
   *  on is his explicit act, never a preset side effect. */
  locationEnabled: boolean;
  team: 'STAR_PLUS_5_FOLLOWING';
}

/** Daniel's recommended Explorer setup (2026-12-18), verbatim
 *  choices: Explorer view, satellite far / streets close,
 *  grouped photo pins, bridges+water highlighted, big labels,
 *  voice/read-to-me, location OFF, team STAR+5 following. */
export const EXPLORER_DEFAULT_SETUP: ExplorerSetup = {
  view: 'EXPLORER',
  farView: 'SATELLITE',
  closeView: 'STREETS',
  photoPins: 'GROUPED',
  highlightBridgesAndWater: true,
  bigLabels: true,
  voiceReadToMe: true,
  locationEnabled: false,
  team: 'STAR_PLUS_5_FOLLOWING',
};

export interface WorldPreset {
  id: WorldPresetId;
  label: string;
  purpose: string;
  /** Same master Earth for all three — a preset is a lens,
   *  never a separate planet or a separate dataset. */
  masterEarth: 'ONE_MASTER_EARTH';
  defaultCameraMode: CameraModeId;
  categoryDefaults: Record<VisibilityCategoryId, boolean>;
  setup: ExplorerSetup;
  /** Individually configurable toggles under each preset. */
  userConfigurable: true;
}

const presetSetup = (): ExplorerSetup => ({ ...EXPLORER_DEFAULT_SETUP });

export const WORLD_PRESETS: WorldPreset[] = [
  {
    id: 'REAL_WORLD',
    label: 'REAL WORLD',
    purpose: 'Actual geography, sourced real photography, verified information. Default preset (Explorer setup).',
    masterEarth: 'ONE_MASTER_EARTH',
    defaultCameraMode: 'SATELLITE',
    categoryDefaults: {
      PLANET_TERRAIN: true, WATER: true, TRANSPORTATION: true, BUILDINGS: false,
      LANDMARKS: true, REAL_PHOTOGRAPHY: true, SIMULATION: false, LIVE_FEEDS: true,
    },
    setup: presetSetup(),
    userConfigurable: true,
  },
  {
    id: 'IMMERSIVE_WORLD',
    label: 'IMMERSIVE WORLD',
    purpose: '3D characters, movement, vehicles, simulation and reconstruction — always labelled RECONSTRUCTION_3D / SIMULATION.',
    masterEarth: 'ONE_MASTER_EARTH',
    defaultCameraMode: 'THIRD_PERSON',
    categoryDefaults: {
      PLANET_TERRAIN: true, WATER: true, TRANSPORTATION: true, BUILDINGS: true,
      LANDMARKS: true, REAL_PHOTOGRAPHY: false, SIMULATION: true, LIVE_FEEDS: false,
    },
    setup: presetSetup(),
    userConfigurable: true,
  },
  {
    id: 'COMMAND_WORLD',
    label: 'COMMAND WORLD',
    purpose: 'STAR, bot teams, intelligence overlays and World Engine investigation over the same Earth.',
    masterEarth: 'ONE_MASTER_EARTH',
    defaultCameraMode: 'GLOBE',
    categoryDefaults: {
      PLANET_TERRAIN: true, WATER: true, TRANSPORTATION: true, BUILDINGS: true,
      LANDMARKS: true, REAL_PHOTOGRAPHY: true, SIMULATION: false, LIVE_FEEDS: true,
    },
    setup: presetSetup(),
    userConfigurable: true,
  },
];

export const DEFAULT_WORLD_PRESET_ID: WorldPresetId = 'REAL_WORLD';

export function worldPreset(id: WorldPresetId): WorldPreset {
  const found = WORLD_PRESETS.find((p) => p.id === id);
  if (!found) throw new Error(`unknown world preset: ${id}`);
  return found;
}

/** Apply user toggles over a preset's defaults. Pure; a toggle
 *  can never turn location on — location is not a category. */
export function resolveCategoryToggles(
  presetId: WorldPresetId,
  userToggles: Partial<Record<VisibilityCategoryId, boolean>> = {},
): Record<VisibilityCategoryId, boolean> {
  return { ...worldPreset(presetId).categoryDefaults, ...userToggles };
}

/* ---------------- Camera modes ---------------- */

export const CAMERA_MODE_IDS = [
  'GLOBE', 'SATELLITE', 'CITY_3D', 'THIRD_PERSON',
  'FIRST_PERSON', 'REAL_STREET', 'FREE_CAMERA', 'CINEMATIC',
] as const;
export type CameraModeId = (typeof CAMERA_MODE_IDS)[number];

export interface CameraMode {
  id: CameraModeId;
  label: string;
  visualTruth: VisualTruthLabel;
  state: 'SEED_ONLY' | 'NOT_CONNECTED';
  note: string;
}

export const CAMERA_MODES: CameraMode[] = [
  { id: 'GLOBE', label: 'Globe', visualTruth: 'HYBRID', state: 'SEED_ONLY', note: 'Master Earth globe; existing globe renders this today, seed draws nothing.' },
  { id: 'SATELLITE', label: 'Satellite', visualTruth: 'REAL_PHOTO', state: 'SEED_ONLY', note: 'Authorized satellite imagery, source + date shown; Explorer far view.' },
  { id: 'CITY_3D', label: 'City 3D', visualTruth: 'RECONSTRUCTION_3D', state: 'NOT_CONNECTED', note: 'Rendered city; CesiumJS evaluation item, no new dep in this push.' },
  { id: 'THIRD_PERSON', label: 'Third Person', visualTruth: 'RECONSTRUCTION_3D', state: 'NOT_CONNECTED', note: 'Behind the active bot (starts as STAR); needs character controller slice.' },
  { id: 'FIRST_PERSON', label: 'First Person', visualTruth: 'RECONSTRUCTION_3D', state: 'NOT_CONNECTED', note: 'Through the active bot eyes; needs character controller slice.' },
  { id: 'REAL_STREET', label: 'Real Street', visualTruth: 'REAL_PHOTO', state: 'NOT_CONNECTED', note: 'Actual street photos/panoramas (Commons, Mapillary/Panoramax later; MapillaryJS evaluation item).' },
  { id: 'FREE_CAMERA', label: 'Free Camera', visualTruth: 'HYBRID', state: 'NOT_CONNECTED', note: 'Untethered camera; adjustable height/distance/sensitivity/speed/FOV/HUD.' },
  { id: 'CINEMATIC', label: 'Cinematic', visualTruth: 'HYBRID', state: 'NOT_CONNECTED', note: 'Slow cinematic moves; no flashing, ever.' },
];

export interface CameraSettings {
  height: number | 'UNMEASURED';
  distance: number | 'UNMEASURED';
  sensitivity: number | 'UNMEASURED';
  speed: number | 'UNMEASURED';
  fovDegrees: number | 'UNMEASURED';
  hudVisible: boolean;
}

/* ---------------- Object Panel field schema ----------------
 * For any bridge / road / river / port / landmark / city. */

export const OBJECT_PANEL_SECTIONS = [
  {
    id: 'IDENTITY', label: 'Identity',
    fields: ['name', 'kind', 'area', 'country', 'coordinates-or-UNKNOWN'],
  },
  {
    id: 'INFRASTRUCTURE', label: 'Infrastructure',
    fields: ['structure-type', 'connects', 'operator-or-UNKNOWN', 'status-or-UNKNOWN'],
  },
  {
    id: 'VISUALS', label: 'Real photos / panoramas / 3D',
    fields: ['visual-truth-label', 'photo-ids', 'attribution', 'license', 'capture-date', 'coverage-indicator'],
  },
  {
    id: 'INTELLIGENCE', label: 'Intelligence / sources / verification',
    fields: ['sources', 'verification-state', 'last-verified-or-UNMEASURED'],
  },
  {
    id: 'BOT_OPERATIONS', label: 'Bot operations',
    fields: ['spawned-bots-here', 'availability-truth', 'controls'],
  },
  {
    id: 'DATA_TRANSPARENCY', label: 'Data transparency',
    fields: ['provider', 'license', 'missing-information', 'gap-notes'],
  },
] as const;

export type ObjectPanelSectionId = (typeof OBJECT_PANEL_SECTIONS)[number]['id'];

/* ---------------- HUD layout + color tokens ---------------- */

export const HUD_ZONES = [
  { id: 'TOP_BAR', label: 'Permanent cockpit top bar', position: 'top' },
  { id: 'LOCATION_NAV', label: 'Location & navigation', position: 'upper-left' },
  { id: 'VISIBILITY', label: 'Visibility Control Center', position: 'upper-right' },
  { id: 'MOVEMENT_CAMERA', label: 'Movement & camera', position: 'left' },
  { id: 'BOT_TEAM', label: 'Bot team (Spawn Team controls)', position: 'right' },
  { id: 'INTERACTION', label: 'Movement / interaction', position: 'bottom-center' },
  { id: 'STAR_LAUNCHER', label: 'STAR launcher', position: 'bottom-right' },
  { id: 'MODE_SWITCH', label: 'WORLD <-> FREE ROAM switch', position: 'top-bar' },
] as const;

export const HUD_RULES = [
  'No flashing, ever.',
  'No enormous permanent menus; everything expands when needed.',
  'Big labels by default (Explorer setup); voice/read-to-me available.',
  'Red is for genuine alerts only — never decoration, never a preset accent.',
] as const;

export interface HudColorToken {
  id: string;
  /** Semantic role. Only role ALERT may carry a red value. */
  role: 'ACTIVE_INTELLIGENCE' | 'STAR_CONVERSATION' | 'NEUTRAL' | 'ALERT';
  value: string;
  usage: string;
}

export const HUD_COLOR_TOKENS: HudColorToken[] = [
  { id: 'electric-blue', role: 'ACTIVE_INTELLIGENCE', value: '#1e9bff', usage: 'Active controls, intelligence overlays, selection.' },
  { id: 'star-purple', role: 'STAR_CONVERSATION', value: '#8b5cf6', usage: 'STAR identity and conversation surfaces only.' },
  { id: 'silver', role: 'NEUTRAL', value: '#c0c6ce', usage: 'Neutral text, borders, inactive controls.' },
  { id: 'alert-red', role: 'ALERT', value: '#e5484d', usage: 'Genuine alerts only. No other token may be red.' },
];

/** True when a hex color is red-dominant (test guard for the
 *  red=alerts-only rule). Pure. */
export function isRedDominant(hex: string): boolean {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return r > 150 && r > g * 1.6 && r > b * 1.6;
}

/* ---------------- Blueprint rules (verbatim law for renderers) ---------------- */

export const BLUEPRINT_RULES = [
  'ONE MASTER EARTH: REAL / IMMERSIVE / COMMAND are presets (lenses) on the same Earth, never separate planets.',
  'STAR FIRST: every session starts as STAR; switch/spawn only after start. Spawning never claims the AI worker is operational.',
  'VISUAL TRUTH: every view is labelled REAL_PHOTO / RECONSTRUCTION_3D / SIMULATION / HYBRID, with a coverage indicator. Reconstruction is never a photograph.',
  'REAL PHOTOS ONLY: verified open sources (Wikimedia Commons per-file licenses, OSM ODbL, Overture, Mapillary/Panoramax, government open data) with source, permission, capture date and verification retained. No Google Street View scraping/bulk cache/derivative models. Load by viewed area; never download the whole planet.',
  'LOCATION OFF BY DEFAULT in every preset; only Daniel turns it on.',
  'LIVE FEEDS: public/authorized cameras only, source + timestamp shown, LIVE vs SNAPSHOT vs STALE labelled. No private cameras, no face recognition, no people tracking, no scraping.',
  "FREE ROAM IS INDEPENDENT OF YAHAWAH'S WORLD: a World Globe operating mode, not the game.",
  'EXECUTION DISABLED: this seed moves no money, calls no API, holds no secret.',
] as const;

export interface BlueprintCoverage {
  tribePrincipals: number;
  spawnControls: number;
  presets: number;
  visibilityCategories: number;
  cameraModes: number;
  note: string;
}

export function blueprintCoverage(): BlueprintCoverage {
  return {
    tribePrincipals: TRIBE_PRINCIPAL_AVATARS.length,
    spawnControls: SPAWN_TEAM_CONTROLS.length,
    presets: WORLD_PRESETS.length,
    visibilityCategories: VISIBILITY_CATEGORIES.length,
    cameraModes: CAMERA_MODES.length,
    note: 'Seed only, unwired: data + helpers, no renderer, no screen mounts this yet.',
  };
}
