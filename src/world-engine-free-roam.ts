/* World Engine free-roam — NYC all at once (wave-3 lane 6,
 * 2026-12-18; expands the lane-5 seed).
 *
 * Daniel's choices baked in as DEFAULTS (2026-12-18): NYC all at
 * once first; Explorer view; satellite far / streets close;
 * grouped photo pins; bridges + water highlighted; big labels;
 * voice / read-to-me on; his location OFF; start always as main
 * bot STAR; team main + 5 following.
 *
 * Pure typed data + helpers only. No renderer, no map, no fetch,
 * no storage, no React, no money. Photo ids below reconcile 1:1
 * with src/real-photo-pack.ts (25 verified real photos, lane 2 +
 * lane 6); this module holds no imagery and no attribution text —
 * renderers MUST join the pack and show attribution + source on
 * every photo card (attributionRequired: true, no exceptions).
 *
 * Honesty law (world-engine-map.ts pin refusal): no provenance =
 * no pin. Every NYC pin here has >=1 verified pack photo; areas
 * without one are GAP cards (NYC_GAP_CARDS) that say "No real
 * photo here yet" and name the exact photo needed — never a fake
 * or AI image, never invented coordinates (null = UNKNOWN).
 * Coverage is NYC seed only; the rest of the world is
 * NOT_CONNECTED until recorded. Execution stays DISABLED.
 *
 * Roster identity single-home: packages/knowledge-data
 * principal-registry (STAR + 12 Tribe). SEED_ROSTER is a mirror
 * for seed/test use; integrator passes the registry roster.
 */

/* ---------------- bots: main-bot start + main+5 following ---------------- */

export const MAIN_BOT_ID = 'star';
export const DEFAULT_FOLLOWER_COUNT = 5;

export type BotKind = 'STAR' | 'TRIBE' | 'ANGEL' | 'WORKER';

export interface FreeRoamBot {
  id: string;
  displayName: string;
  kind: BotKind;
}

export const SEED_ROSTER: FreeRoamBot[] = [
  { id: MAIN_BOT_ID, displayName: 'STAR', kind: 'STAR' },
  ...[
    'JUDAH', 'REUBEN', 'GAD', 'ASHER', 'NAPHTALI', 'MANASSEH',
    'SIMEON', 'LEVI', 'ISSACHAR', 'ZEBULUN', 'JOSEPH', 'BENJAMIN',
  ].map((displayName) => ({
    id: `tribe-${displayName.toLowerCase()}`,
    displayName,
    kind: 'TRIBE' as BotKind,
  })),
];

export type TeamFormation = 'FOLLOW' | 'SPREAD' | 'GUARD' | 'ANCHOR';

/* ---------------- zoom bands, base map, Explorer preset ---------------- */

export type ZoomBand = 'world' | 'country' | 'city' | 'street';

export const ZOOM_BANDS: { id: ZoomBand; label: string; minZoom: number }[] = [
  { id: 'world', label: 'World', minZoom: 0 },
  { id: 'country', label: 'Country', minZoom: 4 },
  { id: 'city', label: 'City', minZoom: 8 },
  { id: 'street', label: 'Street', minZoom: 13 },
];

export function zoomToBand(zoom: number): ZoomBand {
  if (!Number.isFinite(zoom) || zoom < 4) return 'world';
  if (zoom < 8) return 'country';
  if (zoom < 13) return 'city';
  return 'street';
}

export function bandIndex(band: ZoomBand): number {
  return ZOOM_BANDS.findIndex((b) => b.id === band);
}

/** Daniel's base-map choice: satellite far, streets close.
 *  Pure data for the renderer; no tile source is connected here
 *  (open sources only — NASA GIBS satellite far, OSM streets
 *  close; Google/Bing/Mapbox imagery must never be ingested). */
export type BaseMapKind = 'SATELLITE' | 'STREETS';

export function baseMapForBand(band: ZoomBand): BaseMapKind {
  return band === 'world' || band === 'country' ? 'SATELLITE' : 'STREETS';
}

export type LayerState =
  | 'SEED_ONLY'
  | 'RECORDED'
  | 'NOT_CONNECTED'
  | 'WIRED';

export interface VisibilityLayer {
  id: string;
  label: string;
  minBand: ZoomBand;
  maxBand: ZoomBand;
  defaultOn: boolean;
  /** Bridges+water highlight layer renders emphasised. */
  highlighted: boolean;
  state: LayerState;
  seam: string;
}

export const VISIBILITY_LAYERS: VisibilityLayer[] = [
  { id: 'countries', label: 'Countries & borders', minBand: 'world', maxBand: 'country', defaultOn: true, highlighted: false, state: 'SEED_ONLY', seam: 'Base-map country geometry via existing globe; not drawn by this seed.' },
  { id: 'satellite-base', label: 'Satellite (far)', minBand: 'world', maxBand: 'country', defaultOn: true, highlighted: false, state: 'NOT_CONNECTED', seam: 'NASA GIBS open satellite tiles; no tile source connected in this seed.' },
  { id: 'streets-base', label: 'Streets (close)', minBand: 'city', maxBand: 'street', defaultOn: true, highlighted: false, state: 'NOT_CONNECTED', seam: 'Self-hosted OSM vector tiles (ODbL, attribution required); not connected in this seed.' },
  { id: 'water', label: 'Water (oceans, rivers, lakes)', minBand: 'world', maxBand: 'street', defaultOn: true, highlighted: true, state: 'RECORDED', seam: 'NYC water pins recorded (Hudson, Harlem River, Narrows, harbor); base-map water rendering is a UI slice.' },
  { id: 'bridges', label: 'Bridges', minBand: 'city', maxBand: 'street', defaultOn: true, highlighted: true, state: 'RECORDED', seam: 'NYC bridge pins recorded with verified photos (Brooklyn, George Washington, Verrazzano-Narrows, Harlem River lift, Triborough/Hell Gate).' },
  { id: 'bridges-water-highlight', label: 'Bridges + water highlighted', minBand: 'city', maxBand: 'street', defaultOn: true, highlighted: true, state: 'RECORDED', seam: 'Emphasis pass over bridge/water pins (highlightedPinIds); renderer draws the glow, this seed names the set.' },
  { id: 'landmarks', label: 'Landmarks', minBand: 'country', maxBand: 'street', defaultOn: true, highlighted: false, state: 'RECORDED', seam: 'NYC landmark pins recorded from the verified real-photo pack.' },
  { id: 'roads', label: 'Roads & streets', minBand: 'city', maxBand: 'street', defaultOn: true, highlighted: false, state: 'SEED_ONLY', seam: 'Base-map road rendering; Grand Concourse street pin recorded, no road geometry here.' },
  { id: 'transit', label: 'Transit (subway / rail / ferry / tram)', minBand: 'city', maxBand: 'street', defaultOn: true, highlighted: false, state: 'SEED_ONLY', seam: 'Named NYC stations/ferry/tram pins only; no live arrivals, no GTFS feed connected.' },
  { id: 'real-photo-pins', label: 'Real-photo pins (grouped)', minBand: 'city', maxBand: 'street', defaultOn: true, highlighted: false, state: 'RECORDED', seam: 'src/real-photo-pack.ts: 25 verified photos; pins group by borough until street band (pinGroupsForBand).' },
  { id: 'gap-cards', label: 'No-photo-yet (GAP) cards', minBand: 'city', maxBand: 'street', defaultOn: true, highlighted: false, state: 'RECORDED', seam: 'NYC_GAP_CARDS: honest no-real-photo-yet areas naming the photo needed; never a placeholder image.' },
  { id: 'street-photo', label: 'Street-level walk-through photos', minBand: 'street', maxBand: 'street', defaultOn: false, highlighted: false, state: 'NOT_CONNECTED', seam: 'No street-sequence source connected; open-licensed only (Panoramax/KartaView; Mapillary only on Daniel sign-up tap).' },
  { id: 'bot-team', label: 'Bot team (main + 5 following)', minBand: 'city', maxBand: 'street', defaultOn: true, highlighted: false, state: 'SEED_ONLY', seam: 'Spawn state below; character rendering is a later UI slice.' },
  { id: 'labels', label: 'Place labels (big)', minBand: 'world', maxBand: 'street', defaultOn: true, highlighted: false, state: 'SEED_ONLY', seam: 'Big labels, fewer of them (Daniel choice); renderer owns type size, seed carries the flag.' },
];

export function layersForBand(
  band: ZoomBand,
  toggles: Record<string, boolean> = {},
): VisibilityLayer[] {
  const i = bandIndex(band);
  return VISIBILITY_LAYERS.filter(
    (l) =>
      bandIndex(l.minBand) <= i &&
      i <= bandIndex(l.maxBand) &&
      (toggles[l.id] ?? l.defaultOn),
  );
}

/* ---------------- Daniel's recommended setup (defaults) ---------------- */

export interface FreeRoamDefaults {
  preset: 'EXPLORER';
  baseMap: 'SATELLITE_FAR_STREETS_CLOSE';
  photoPins: 'GROUPED';
  bridgesWaterHighlighted: true;
  bigLabels: true;
  voiceTalk: true;
  readToMe: true;
  /** Daniel's own location: OFF. Favorites/last-place spawn. */
  location: 'OFF';
  teamFormation: TeamFormation;
  followerCount: number;
  startBotId: string;
  startArea: 'NYC_ALL_BOROUGHS';
}

export const FREE_ROAM_DEFAULTS: FreeRoamDefaults = {
  preset: 'EXPLORER',
  baseMap: 'SATELLITE_FAR_STREETS_CLOSE',
  photoPins: 'GROUPED',
  bridgesWaterHighlighted: true,
  bigLabels: true,
  voiceTalk: true,
  readToMe: true,
  location: 'OFF',
  teamFormation: 'FOLLOW',
  followerCount: DEFAULT_FOLLOWER_COUNT,
  startBotId: MAIN_BOT_ID,
  startArea: 'NYC_ALL_BOROUGHS',
};

/* ---------------- NYC all-borough pins (verified photos only) ---------------- */

export type Borough =
  | 'Bronx'
  | 'Manhattan'
  | 'Brooklyn'
  | 'Queens'
  | 'Staten Island';

export const BOROUGHS: Borough[] = [
  'Bronx', 'Manhattan', 'Brooklyn', 'Queens', 'Staten Island',
];

export type PinKind = 'landmark' | 'transit' | 'street' | 'water' | 'bridge';

export interface FreeRoamPin {
  id: string;
  label: string;
  kind: PinKind;
  borough: Borough;
  area: string;
  /** Commons-recorded coordinates from the pack, or null =
   *  UNKNOWN. Never guessed (no provenance = no pin position). */
  lat: number | null;
  lng: number | null;
  coordState: 'NOT_RECORDED' | 'RECORDED';
  /** Ids in src/real-photo-pack.ts. Every id must exist there. */
  photoIds: string[];
  photoState: 'RECORDED';
  attributionRequired: true;
  /** Bridges + water highlight set membership. */
  highlighted: boolean;
  minBand: ZoomBand;
  coverageNote: string;
}

const pin = (p: Omit<FreeRoamPin, 'photoState' | 'attributionRequired' | 'coordState'>): FreeRoamPin => ({
  ...p,
  coordState: p.lat !== null && p.lng !== null ? 'RECORDED' : 'NOT_RECORDED',
  photoState: 'RECORDED',
  attributionRequired: true,
});

export const NYC_PINS: FreeRoamPin[] = [
  /* Bronx */
  pin({ id: 'bronx-yankee-stadium', label: 'Yankee Stadium', kind: 'landmark', borough: 'Bronx', area: 'Bronx — Yankee Stadium / Jerome Ave', lat: 40.827575, lng: -73.926248, photoIds: ['yankee-stadium-real', 'yankee-jerome-facade', 'yankee-jerome-stadium', 'yankee-jerome-exterior'], highlighted: false, minBand: 'city', coverageNote: '4 verified photos incl. old (1923) stadium labelled honestly. Pin coords from the facade photo; aerial GPS was a mis-tag and ships null in the pack.' }),
  pin({ id: 'bronx-kingsbridge-rd-concourse-bd', label: 'Kingsbridge Rd — Grand Concourse (B/D)', kind: 'transit', borough: 'Bronx', area: 'Bronx — Kingsbridge', lat: 40.8682, lng: -73.89315, photoIds: ['kingsbridge-bd-entrance'], highlighted: false, minBand: 'street', coverageNote: 'B/D street stair, verified CC0 photo. No live train data.' }),
  pin({ id: 'bronx-kingsbridge-rd-jerome-4', label: 'Kingsbridge Rd — Jerome Ave (4) + Armory', kind: 'transit', borough: 'Bronx', area: 'Bronx — Kingsbridge', lat: 40.868333, lng: -73.896667, photoIds: ['kingsbridge-road-real', 'kingsbridge-4line-jerome'], highlighted: false, minBand: 'street', coverageNote: '4-line station + Kingsbridge Armory, 2 verified photos.' }),
  pin({ id: 'bronx-library-center', label: 'Bronx Library Center, Kingsbridge Rd', kind: 'landmark', borough: 'Bronx', area: 'Bronx — Kingsbridge', lat: 40.862778, lng: -73.894, photoIds: ['kingsbridge-bronx-library'], highlighted: false, minBand: 'street', coverageNote: 'Verified photo (852px original).' }),
  pin({ id: 'bronx-grand-concourse', label: 'Grand Concourse at McClellan St', kind: 'street', borough: 'Bronx', area: 'Bronx — Grand Concourse', lat: null, lng: null, photoIds: ['grand-concourse-bronx-real'], highlighted: false, minBand: 'street', coverageNote: 'Street pin, verified 2007 photo; Commons has no coordinates, so position is UNKNOWN until sourced.' }),
  pin({ id: 'bronx-harlem-river-lift-bridge', label: 'Harlem River lift bridge (Triborough)', kind: 'bridge', borough: 'Bronx', area: 'Bronx — Harlem River', lat: 40.795222, lng: -73.927972, photoIds: ['harlem-river-lift-bridge-real'], highlighted: true, minBand: 'city', coverageNote: 'Bridge + water highlight pin over the Harlem River.' }),
  /* Manhattan */
  pin({ id: 'manhattan-times-square', label: 'Times Square', kind: 'landmark', borough: 'Manhattan', area: 'Manhattan — Times Square', lat: null, lng: null, photoIds: ['times-square-real'], highlighted: false, minBand: 'city', coverageNote: 'Verified night photo; Commons has no coordinates (UNKNOWN, not guessed).' }),
  pin({ id: 'manhattan-central-park', label: 'Central Park — Sheep Meadow', kind: 'landmark', borough: 'Manhattan', area: 'Manhattan — Central Park', lat: 40.772, lng: -73.9763, photoIds: ['central-park-midtown-real'], highlighted: false, minBand: 'city', coverageNote: 'Verified winter photo toward Midtown.' }),
  pin({ id: 'manhattan-battery-park-statue', label: 'Battery Park — Statue of Liberty view', kind: 'water', borough: 'Manhattan', area: 'Manhattan — Battery Park / New York Harbor', lat: null, lng: null, photoIds: ['statue-of-liberty-battery-park-real'], highlighted: true, minBand: 'city', coverageNote: 'Harbor water highlight pin; statue distant in frame, labelled honestly. No Commons coordinates.' }),
  pin({ id: 'manhattan-hudson-river', label: 'Hudson River at Clinton Cove', kind: 'water', borough: 'Manhattan', area: 'Manhattan — Hudson River Park', lat: null, lng: null, photoIds: ['hudson-river-clinton-cove-real'], highlighted: true, minBand: 'city', coverageNote: 'Water highlight pin; no Commons coordinates.' }),
  pin({ id: 'manhattan-george-washington-bridge', label: 'George Washington Bridge', kind: 'bridge', borough: 'Manhattan', area: 'Manhattan — Washington Heights / Hudson River', lat: null, lng: null, photoIds: ['george-washington-bridge-real'], highlighted: true, minBand: 'city', coverageNote: 'Bridge + water highlight pin; no Commons coordinates.' }),
  pin({ id: 'manhattan-roosevelt-island-tram', label: 'Roosevelt Island Tramway', kind: 'transit', borough: 'Manhattan', area: 'Manhattan — Roosevelt Island Tramway', lat: null, lng: null, photoIds: ['roosevelt-island-tram-real'], highlighted: false, minBand: 'city', coverageNote: 'Tram cabin over the East River; no Commons coordinates, no live service data.' }),
  /* Brooklyn */
  pin({ id: 'brooklyn-heights-promenade', label: 'Brooklyn Heights Promenade', kind: 'landmark', borough: 'Brooklyn', area: 'Brooklyn — Brooklyn Heights', lat: 40.696583, lng: -73.997811, photoIds: ['brooklyn-heights-real'], highlighted: false, minBand: 'city', coverageNote: 'Verified photo; Manhattan skyline + Brooklyn Bridge in frame.' }),
  pin({ id: 'brooklyn-bridge', label: 'Brooklyn Bridge', kind: 'bridge', borough: 'Brooklyn', area: 'Brooklyn — Brooklyn Bridge', lat: null, lng: null, photoIds: ['brooklyn-bridge-real'], highlighted: true, minBand: 'city', coverageNote: 'Bridge highlight pin, on-deck verified photo; no Commons coordinates.' }),
  pin({ id: 'brooklyn-coney-island-wonder-wheel', label: 'Coney Island — Wonder Wheel', kind: 'landmark', borough: 'Brooklyn', area: 'Brooklyn — Coney Island', lat: 40.573259, lng: -73.979244, photoIds: ['coney-island-wonder-wheel-real'], highlighted: false, minBand: 'city', coverageNote: 'Verified off-season photo.' }),
  pin({ id: 'brooklyn-prospect-park-boathouse', label: 'Prospect Park boathouse', kind: 'landmark', borough: 'Brooklyn', area: 'Brooklyn — Prospect Park', lat: 40.669175, lng: -73.968123, photoIds: ['prospect-park-boathouse-real'], highlighted: false, minBand: 'city', coverageNote: 'Verified panorama on the lake.' }),
  /* Queens */
  pin({ id: 'queens-astoria-park', label: 'Astoria Park — Triborough + Hell Gate bridges', kind: 'bridge', borough: 'Queens', area: 'Queens — Astoria', lat: 40.780556, lng: -73.922222, photoIds: ['astoria-queens-real'], highlighted: true, minBand: 'city', coverageNote: 'Bridge + water highlight panorama over the East River.' }),
  pin({ id: 'queens-flushing-meadows-unisphere', label: 'Flushing Meadows — Unisphere', kind: 'landmark', borough: 'Queens', area: 'Queens — Flushing Meadows', lat: 40.747558, lng: -73.845392, photoIds: ['flushing-meadows-unisphere-real'], highlighted: false, minBand: 'city', coverageNote: 'Verified 2021 photo of the 1964 Worlds Fair Unisphere.' }),
  /* Staten Island */
  pin({ id: 'staten-island-st-george-ferry', label: 'St. George Ferry Terminal', kind: 'transit', borough: 'Staten Island', area: 'Staten Island — St. George', lat: 40.645925, lng: -74.066976, photoIds: ['st-george-ferry-terminal-real'], highlighted: true, minBand: 'city', coverageNote: 'Waterfront terminal from the ferry; coords are the Commons camera position on the water. Highlighted as water/ferry gateway.' }),
  pin({ id: 'staten-island-verrazzano-bridge', label: 'Verrazzano-Narrows Bridge', kind: 'bridge', borough: 'Staten Island', area: 'Staten Island — The Narrows', lat: 40.67544, lng: -74.043235, photoIds: ['verrazzano-bridge-real'], highlighted: true, minBand: 'city', coverageNote: 'Bridge + water highlight pin; coords are the ferry camera position, not bridge centre. Connects Staten Island and Brooklyn.' }),
  pin({ id: 'staten-island-snug-harbor', label: 'Snug Harbor Cultural Center', kind: 'landmark', borough: 'Staten Island', area: 'Staten Island — Snug Harbor', lat: null, lng: null, photoIds: ['snug-harbor-greenhouse-real'], highlighted: false, minBand: 'city', coverageNote: 'Verified greenhouse photo; Commons has no coordinates.' }),
];

/** Lane-5 compatibility: the Bronx pilot subset, now reconciled
 *  to real pack ids + recorded coordinates. */
export const BRONX_PILOT_PINS: FreeRoamPin[] = NYC_PINS.filter((p) =>
  ['bronx-yankee-stadium', 'bronx-kingsbridge-rd-concourse-bd', 'bronx-kingsbridge-rd-jerome-4'].includes(p.id),
);

export interface FreeRoamRoute {
  id: string;
  label: string;
  pinIds: string[];
  coverage: 'PARTIAL_SEED';
  note: string;
}

export const BRONX_PILOT_ROUTE: FreeRoamRoute = {
  id: 'bronx-kingsbridge-pilot',
  label: 'Bronx pilot: Yankee Stadium → Kingsbridge Rd (Concourse B/D) → Kingsbridge Rd (Jerome 4)',
  pinIds: BRONX_PILOT_PINS.map((p) => p.id),
  coverage: 'PARTIAL_SEED',
  note: 'Named pilot route inside the NYC all-borough seed. No routing engine, no live transit, no street walk-through connected.',
};

export function pinsForBand(band: ZoomBand): FreeRoamPin[] {
  const i = bandIndex(band);
  return NYC_PINS.filter((p) => bandIndex(p.minBand) <= i);
}

export function pinsByBorough(borough: Borough): FreeRoamPin[] {
  return NYC_PINS.filter((p) => p.borough === borough);
}

export function highlightedPinIds(): string[] {
  return NYC_PINS.filter((p) => p.highlighted).map((p) => p.id);
}

/** Grouped photo pins (Daniel choice): below street band, pins
 *  collapse into one group per borough with counts; at street
 *  band they ungroup into individual pins. Pure. */
export interface PinGroup {
  id: string;
  label: string;
  borough: Borough | null;
  pinIds: string[];
  photoCount: number;
  grouped: boolean;
}

export function pinGroupsForBand(band: ZoomBand): PinGroup[] {
  const pins = pinsForBand(band);
  if (band === 'street') {
    return pins.map((p) => ({
      id: `pin:${p.id}`,
      label: p.label,
      borough: p.borough,
      pinIds: [p.id],
      photoCount: p.photoIds.length,
      grouped: false,
    }));
  }
  return BOROUGHS.map((borough) => {
    const inBorough = pins.filter((p) => p.borough === borough);
    return {
      id: `borough:${borough}`,
      label: `${borough} — ${inBorough.length} places`,
      borough,
      pinIds: inBorough.map((p) => p.id),
      photoCount: inBorough.reduce((n, p) => n + p.photoIds.length, 0),
      grouped: true,
    };
  }).filter((g) => g.pinIds.length > 0);
}

/* ---------------- GAP cards: honest no-photo-yet areas ---------------- */

export interface GapCard {
  id: string;
  label: string;
  borough: Borough;
  area: string;
  coverage: 'GAP';
  /** Big plain words for the card + read-to-me. */
  message: 'No real photo here yet';
  /** The exact verified photo that would close this gap. */
  neededPhoto: string;
  /** Always empty: a GAP card must never carry an image. */
  photoIds: [];
  attributionRequired: true;
}

const gap = (g: Omit<GapCard, 'coverage' | 'message' | 'photoIds' | 'attributionRequired'>): GapCard => ({
  ...g,
  coverage: 'GAP',
  message: 'No real photo here yet',
  photoIds: [],
  attributionRequired: true,
});

/** Areas with no verified photo IN THIS PACK yet. This does not
 *  claim Commons has none — only that none has been verified and
 *  recorded here. Each names the photo needed to close it. */
export const NYC_GAP_CARDS: GapCard[] = [
  gap({ id: 'gap-staten-island-richmond-town', label: 'Richmond Town', borough: 'Staten Island', area: 'Staten Island — Richmond Town', neededPhoto: 'Verified Commons photo of Historic Richmond Town main street/buildings with author + CC license + coordinates.' }),
  gap({ id: 'gap-staten-island-interior-streets', label: 'Staten Island interior streets', borough: 'Staten Island', area: 'Staten Island — interior (e.g. New Dorp / Great Kills)', neededPhoto: 'Verified Commons street-level photo of an interior Staten Island main street with author + CC license + coordinates.' }),
  gap({ id: 'gap-bronx-arthur-avenue', label: 'Arthur Avenue', borough: 'Bronx', area: 'Bronx — Belmont / Arthur Avenue', neededPhoto: 'Verified Commons street photo of Arthur Avenue storefronts with author + CC license + coordinates.' }),
  gap({ id: 'gap-manhattan-harlem-125th', label: 'Harlem — 125th Street', borough: 'Manhattan', area: 'Manhattan — Harlem', neededPhoto: 'Verified Commons street photo of W 125th St (e.g. Apollo Theater frontage) with author + CC license + coordinates.' }),
  gap({ id: 'gap-brooklyn-williamsburg', label: 'Williamsburg streets', borough: 'Brooklyn', area: 'Brooklyn — Williamsburg', neededPhoto: 'Verified Commons street photo of Bedford Ave, Williamsburg, with author + CC license + coordinates.' }),
  gap({ id: 'gap-queens-jackson-heights', label: 'Jackson Heights', borough: 'Queens', area: 'Queens — Jackson Heights', neededPhoto: 'Verified Commons street photo of Roosevelt Ave, Jackson Heights, with author + CC license + coordinates.' }),
  gap({ id: 'gap-queens-rockaway-beach', label: 'Rockaway Beach', borough: 'Queens', area: 'Queens — Rockaway', neededPhoto: 'Verified Commons photo of Rockaway Beach boardwalk/shoreline with author + CC license + coordinates.' }),
];

/* ---------------- free-roam state (pure transitions) ---------------- */

export interface FreeRoamState {
  version: 2;
  activeBotId: string;
  spawnedBotIds: string[];
  teamFormation: TeamFormation;
  zoomBand: ZoomBand;
  focusPinId: string | null;
  layerToggles: Record<string, boolean>;
  preset: 'EXPLORER';
  bigLabels: true;
  voiceTalk: true;
  readToMe: true;
  /** Never auto-on: Daniel location stays OFF in this seed. */
  location: 'OFF';
}

/** Fresh session. MAIN-BOT START INVARIANT: active character is
 *  always STAR at start, whatever was requested/saved. Default
 *  team = main + 5 following (first five roster bots after STAR;
 *  fewer if the roster is smaller — never invented bots). */
export function createFreeRoamState(
  roster: FreeRoamBot[] = SEED_ROSTER,
  opts: { requestedActiveBotId?: string; zoomBand?: ZoomBand; followerCount?: number } = {},
): FreeRoamState {
  if (!roster.some((b) => b.id === MAIN_BOT_ID)) {
    throw new Error(`free-roam roster must include main bot '${MAIN_BOT_ID}'`);
  }
  void opts.requestedActiveBotId; // deliberately ignored at start
  const followers = roster
    .filter((b) => b.id !== MAIN_BOT_ID)
    .slice(0, Math.max(0, opts.followerCount ?? DEFAULT_FOLLOWER_COUNT))
    .map((b) => b.id);
  return {
    version: 2,
    activeBotId: MAIN_BOT_ID,
    spawnedBotIds: [MAIN_BOT_ID, ...followers],
    teamFormation: FREE_ROAM_DEFAULTS.teamFormation,
    zoomBand: opts.zoomBand ?? 'city',
    focusPinId: null,
    layerToggles: {},
    preset: 'EXPLORER',
    bigLabels: true,
    voiceTalk: true,
    readToMe: true,
    location: 'OFF',
  };
}

export function spawnTeam(
  state: FreeRoamState,
  roster: FreeRoamBot[],
  botIds: string[],
): FreeRoamState {
  const known = new Set(roster.map((b) => b.id));
  const spawned = [...state.spawnedBotIds];
  for (const id of botIds) {
    if (known.has(id) && !spawned.includes(id)) spawned.push(id);
  }
  if (!spawned.includes(MAIN_BOT_ID)) spawned.unshift(MAIN_BOT_ID);
  return { ...state, spawnedBotIds: spawned };
}

export function despawnBot(state: FreeRoamState, botId: string): FreeRoamState {
  if (botId === MAIN_BOT_ID) return state;
  const spawnedBotIds = state.spawnedBotIds.filter((id) => id !== botId);
  return {
    ...state,
    spawnedBotIds,
    activeBotId: state.activeBotId === botId ? MAIN_BOT_ID : state.activeBotId,
  };
}

export function switchActiveBot(state: FreeRoamState, botId: string): FreeRoamState {
  if (!state.spawnedBotIds.includes(botId)) return state;
  return { ...state, activeBotId: botId };
}

export function setTeamFormation(state: FreeRoamState, formation: TeamFormation): FreeRoamState {
  return { ...state, teamFormation: formation };
}

export function setZoomBand(state: FreeRoamState, band: ZoomBand): FreeRoamState {
  return { ...state, zoomBand: band };
}

export function focusPin(state: FreeRoamState, pinId: string | null): FreeRoamState {
  if (pinId !== null && !NYC_PINS.some((p) => p.id === pinId)) return state;
  return { ...state, focusPinId: pinId };
}

export function validateFreeRoamState(
  state: FreeRoamState,
  roster: FreeRoamBot[] = SEED_ROSTER,
): string[] {
  const issues: string[] = [];
  const known = new Set(roster.map((b) => b.id));
  if (!state.spawnedBotIds.includes(MAIN_BOT_ID)) issues.push('main bot not spawned');
  if (!state.spawnedBotIds.includes(state.activeBotId)) issues.push('active bot not spawned');
  for (const id of state.spawnedBotIds) {
    if (!known.has(id)) issues.push(`unknown bot spawned: ${id}`);
  }
  if (new Set(state.spawnedBotIds).size !== state.spawnedBotIds.length) {
    issues.push('duplicate spawned bots');
  }
  if (state.focusPinId !== null && !NYC_PINS.some((p) => p.id === state.focusPinId)) {
    issues.push(`unknown focus pin: ${state.focusPinId}`);
  }
  if (state.location !== 'OFF') issues.push('location must stay OFF in this seed');
  return issues;
}

/* ---------------- honest coverage summary ---------------- */

export const FREE_ROAM_RULES = [
  'REAL PHOTOS ONLY: street/water/bridge/landmark imagery comes from verified open sources (Wikimedia Commons etc.) with attribution kept with each photo — no AI or fake imagery.',
  'MAIN BOT FIRST: every free-roam session starts as STAR, the main bot, with main + 5 following by default; Daniel switches or re-forms the team after start.',
  'NO LIVE PEOPLE TRACKING: bot characters are Daniel\u2019s own; his location is OFF by default and no person, device, or GPS location is tracked or shown.',
  'HONEST COVERAGE: NYC all five boroughs seeded with verified pins; named GAP cards where no verified photo is recorded yet; everywhere else NOT_CONNECTED until recorded.',
  'ATTRIBUTION ON EVERY PHOTO CARD: author + license + source link render with the image, big labels, read-to-me available.',
  'EXECUTION DISABLED: free roam moves no money, calls no paid API, and prepares nothing for signing.',
] as const;

export interface FreeRoamCoverage {
  coverageLabel: 'NYC_ALL_BOROUGHS_SEED';
  pins: number;
  pinsByBorough: Record<Borough, number>;
  photosReferenced: number;
  pinsWithRecordedCoords: number;
  pinsCoordsUnknown: number;
  highlightedPins: number;
  gapCards: number;
  layersRecorded: number;
  layersSeedOnly: number;
  layersNotConnected: number;
  layersWired: number;
  note: string;
}

export function freeRoamCoverage(): FreeRoamCoverage {
  const byBorough = Object.fromEntries(
    BOROUGHS.map((b) => [b, pinsByBorough(b).length]),
  ) as Record<Borough, number>;
  return {
    coverageLabel: 'NYC_ALL_BOROUGHS_SEED',
    pins: NYC_PINS.length,
    pinsByBorough: byBorough,
    photosReferenced: new Set(NYC_PINS.flatMap((p) => p.photoIds)).size,
    pinsWithRecordedCoords: NYC_PINS.filter((p) => p.coordState === 'RECORDED').length,
    pinsCoordsUnknown: NYC_PINS.filter((p) => p.coordState === 'NOT_RECORDED').length,
    highlightedPins: highlightedPinIds().length,
    gapCards: NYC_GAP_CARDS.length,
    layersRecorded: VISIBILITY_LAYERS.filter((l) => l.state === 'RECORDED').length,
    layersSeedOnly: VISIBILITY_LAYERS.filter((l) => l.state === 'SEED_ONLY').length,
    layersNotConnected: VISIBILITY_LAYERS.filter((l) => l.state === 'NOT_CONNECTED').length,
    layersWired: VISIBILITY_LAYERS.filter((l) => l.state === 'WIRED').length,
    note: 'NYC seed, unwired: no screen renders this yet, no base-map tiles or street walk-through connected, and no place outside NYC has pins. GAP cards name what is missing.',
  };
}
