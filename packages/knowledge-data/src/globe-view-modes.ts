/* World Globe — View Mode Orb registry (Lane Y, Dec 14, 2026).
 *
 * Owner vision: a planet-scale intelligence globe with a far-right
 * View Mode Orb — standard real-world modes, MTI6 signature modes,
 * and future modes. Honesty law (Architecture Truth Rules):
 *  - A mode renders ONLY layers real data supports today. Its
 *    preset drives the existing map-view seams (base style, terrain
 *    hillshade, night terminator, POI/flights/weather/cameras/
 *    quakes/disasters/streams toggles, intelligence lens).
 *  - Unavailable layers are NAMED (unavailable[]) and read
 *    NOT_CONNECTED — never faked, never silently zero.
 *  - FUTURE modes have no preset and cannot be applied; selecting
 *    one shows its honest state, it never changes the map.
 *  - Red only for verified active alerts; green only for verified
 *    active opportunities; community evidence never lights a
 *    verified pin. Mode accents follow colour law and never use
 *    green/red as decoration.
 * Pure data + helpers: no React, no fetching, no storage.
 */

export type GlobeModeGroup = 'standard' | 'signature' | 'future';

/** Derived, never hand-asserted (globeModeDerivedState):
 *  LIVE = preset applies, every layer in layers[] is wired, and
 *  unavailable[] is empty. Extras the mode does NOT claim live in
 *  notClaimed[] and stay NOT_CONNECTED/UNKNOWN — named, never
 *  silently implied. PARTIAL = wired layers render, unavailable[]
 *  names core layers still NOT_CONNECTED. FUTURE = no preset. */
export type GlobeModeState = 'LIVE' | 'PARTIAL' | 'FUTURE';

export interface GlobeModePreset {
  base?: 'streets' | 'satellite' | 'floor';
  terrain?: 'off' | 'hillshade';
  lens?: 'world' | 'crypto' | 'earnings' | 'security' | 'transit' | 'coverage';
  night?: boolean;
  places?: boolean;
  flights?: boolean;
  weather?: boolean;
  cameras?: boolean;
  quakes?: boolean;
  disasters?: boolean;
  streams?: boolean;
  /** Globe Designer preset for floor treatments (wireframe etc.).
   *  Applied through applyGlobeDesign so floorMode follows. */
  globeType?: 'realistic' | 'satellite' | 'wireframe' | 'terrain' | 'electric' | 'holographic' | 'data' | 'network' | 'tron';
}

export interface GlobeViewMode {
  id: string;
  label: string;
  group: GlobeModeGroup;
  state: GlobeModeState;
  /** Colour-law accent (never green/red decoration). */
  accent: string;
  /** What the owner sees, in plain words. */
  blurb: string;
  /** Layers this mode actually renders from wired seams. */
  layers: string[];
  /** Core layers with no honest source — NOT_CONNECTED. Non-empty
   *  forces PARTIAL (or FUTURE) in the derived state. */
  unavailable: string[];
  /** Extras beyond this mode's claim — NOT_CONNECTED/UNKNOWN,
   *  named so LIVE never implies them. Does not demote LIVE. */
  notClaimed?: string[];
  /** Null for FUTURE modes: nothing to apply, map unchanged. */
  preset: GlobeModePreset | null;
}

export const DEFAULT_GLOBE_MODE_ID = 'electric-blue-command';

export const GLOBE_VIEW_MODES: GlobeViewMode[] = [
  // ---- Standard real-world modes -------------------------------------
  {
    id: 'political',
    label: 'Political',
    group: 'standard',
    state: 'LIVE',
    accent: '#00B7FF',
    blurb: 'Countries, states, cities and labels on the street base.',
    layers: ['Natural Earth vector floor', 'Keyless OSM raster labels', 'Recorded-focus markers'],
    unavailable: [],
    notClaimed: ['Parcel / building-level intelligence — NOT_CONNECTED'],
    preset: { base: 'streets', terrain: 'off', lens: 'world', globeType: 'realistic' },
  },
  {
    id: 'satellite',
    label: 'Satellite',
    group: 'standard',
    state: 'LIVE',
    accent: '#00B7FF',
    blurb: 'Real satellite imagery with roads and buildings from the tile base.',
    layers: ['Satellite tile base'],
    unavailable: [],
    notClaimed: ['Live imagery refresh date — UNKNOWN', '3D building extrusion — NOT_CONNECTED'],
    preset: { base: 'satellite', terrain: 'off', lens: 'world', globeType: 'satellite' },
  },
  {
    id: 'terrain',
    label: 'Terrain',
    group: 'standard',
    state: 'LIVE',
    accent: '#00B7FF',
    blurb: 'Mountains and valleys as hillshade over the vector floor.',
    layers: ['Terrain hillshade', 'Natural Earth vector floor'],
    unavailable: [],
    notClaimed: ['Elevation readout per point — NOT_CONNECTED', 'River flow data — NOT_CONNECTED'],
    preset: { base: 'floor', terrain: 'hillshade', lens: 'world', globeType: 'terrain' },
  },
  {
    id: 'night-earth',
    label: 'Night Earth',
    group: 'standard',
    state: 'PARTIAL',
    accent: '#00B7FF',
    blurb: 'Real day/night terminator from UTC time over the command floor.',
    layers: ['Computed night terminator (real UTC)', 'Vector floor'],
    unavailable: ['City-lights imagery layer — NOT_CONNECTED'],
    preset: { base: 'floor', terrain: 'off', lens: 'world', night: true },
  },
  {
    id: 'water-systems',
    label: 'Water Systems',
    group: 'standard',
    state: 'PARTIAL',
    accent: '#00B7FF',
    blurb: 'Oceans and water in the base, live weather on top.',
    layers: ['Water in street base', 'Live weather (Met Norway, on tap)'],
    unavailable: [
      'Watershed boundaries — NOT_CONNECTED',
      'Flood-plain layer — NOT_CONNECTED',
      'River/stream gauges — NOT_CONNECTED',
    ],
    preset: { base: 'streets', terrain: 'off', lens: 'world', weather: true },
  },
  {
    id: 'natural-earth',
    label: 'Natural Earth',
    group: 'standard',
    state: 'PARTIAL',
    accent: '#00B7FF',
    blurb: 'Landforms and hillshade; ecosystems are not wired yet.',
    layers: ['Natural Earth vector floor', 'Terrain hillshade'],
    unavailable: [
      'Forest / grassland cover — NOT_CONNECTED',
      'Wildlife areas — NOT_CONNECTED',
      'Tree-level detail — NOT_CONNECTED',
    ],
    preset: { base: 'floor', terrain: 'hillshade', lens: 'world', globeType: 'terrain' },
  },
  {
    id: 'urban-intelligence',
    label: 'Urban Intelligence',
    group: 'standard',
    state: 'PARTIAL',
    accent: '#00B7FF',
    blurb: 'Streets, real places from OpenStreetMap, traffic cameras on tap.',
    layers: ['Street base', 'OSM places/businesses (explicit tap)', 'Traffic cameras (on tap)'],
    unavailable: ['Zoning areas — NOT_CONNECTED', 'Parcel boundaries — NOT_CONNECTED'],
    preset: { base: 'streets', terrain: 'off', lens: 'world', places: true, cameras: true },
  },
  // ---- MTI6 signature modes ------------------------------------------
  {
    id: 'electric-blue-command',
    label: 'Electric Blue Command',
    group: 'signature',
    state: 'LIVE',
    accent: '#00B7FF',
    blurb: 'The signature look: black floor, electric-blue geography, night terminator. Default mode.',
    layers: ['Vector command floor', 'Night terminator', 'Recorded-focus markers'],
    unavailable: [],
    notClaimed: ['Verified alert pins light red only on verified active alerts'],
    preset: { base: 'floor', terrain: 'off', lens: 'world', night: true, globeType: 'electric' },
  },
  {
    id: 'star-intelligence',
    label: 'STAR Intelligence',
    group: 'signature',
    state: 'PARTIAL',
    accent: '#8B5CFF',
    blurb: 'Security lens: recorded alerts and Angel oversight state.',
    layers: ['Security lens', 'Recorded area alerts (red only when verified active)'],
    unavailable: [
      'Live bot positions — NOT_CONNECTED (workers heartbeat-gated)',
      'Mission tracks on map — NOT_CONNECTED',
    ],
    preset: { base: 'floor', terrain: 'off', lens: 'security', night: true },
  },
  {
    id: 'opportunity',
    label: 'Opportunity',
    group: 'signature',
    state: 'PARTIAL',
    accent: '#D9A441',
    blurb: 'Earnings lens. Green means verified active only — none are recorded, so nothing glows green.',
    layers: ['Earnings lens', 'Earnings location rules (place-bound / pin-from-record / never)'],
    unavailable: [
      'Recorded opportunities: {recordedOpportunities} — pins only from recorded locations (D4/D5), none invented',
      'Market clusters — NOT_CONNECTED',
    ],
    preset: { base: 'floor', terrain: 'off', lens: 'earnings', night: true },
  },
  {
    id: 'knowledge',
    label: 'Knowledge',
    group: 'signature',
    state: 'PARTIAL',
    accent: '#8B5CFF',
    blurb: 'The planet as encyclopedia index: places on tap, records stay UNVERIFIED until promoted.',
    layers: ['OSM places (explicit tap)', 'Encyclopedia index (UNVERIFIED — census derived on the Encyclopedia card)'],
    unavailable: [
      'Geo-pinned encyclopedia entities — NOT_CONNECTED',
      'Location history layer — NOT_CONNECTED',
    ],
    preset: { base: 'streets', terrain: 'off', lens: 'world', places: true },
  },
  {
    id: 'wireframe',
    label: 'Wireframe Earth',
    group: 'signature',
    state: 'LIVE',
    accent: '#00B7FF',
    blurb: 'Holographic wireframe floor with HUD overlays.',
    layers: ['Wireframe floor treatment', 'Night terminator'],
    unavailable: [],
    notClaimed: ['Transparent-ocean shader — NOT_CONNECTED'],
    preset: { base: 'floor', terrain: 'off', lens: 'world', night: true, globeType: 'wireframe' },
  },
  {
    id: 'wealth-pulse',
    label: 'Wealth Pulse',
    group: 'signature',
    state: 'PARTIAL',
    accent: '#D9A441',
    blurb: 'World Earnings Map Engine: earnings lens over the command floor. Gold is value context, never a claim of income.',
    layers: ['Earnings lens', 'Earnings location rules', 'Night terminator'],
    unavailable: [
      'Live wealth-flow streams — NOT_CONNECTED',
      'Recorded opportunities: {recordedOpportunities} — nothing pulses green without verified evidence',
    ],
    preset: { base: 'floor', terrain: 'off', lens: 'earnings', night: true },
  },
  {
    id: 'intelligence-grid',
    label: 'Intelligence Grid',
    group: 'signature',
    state: 'PARTIAL',
    accent: '#8B5CFF',
    blurb: 'Tribe Intelligence Earth: coverage lens showing every layer data state at once.',
    layers: ['Coverage lens (all layer states)', 'Recorded area alerts'],
    unavailable: [
      'Mission targets on map — NOT_CONNECTED',
      'Knowledge-gap heat layer — NOT_CONNECTED',
    ],
    preset: { base: 'floor', terrain: 'off', lens: 'coverage', night: true },
  },
  {
    id: 'holographic',
    label: 'Holographic',
    group: 'signature',
    state: 'LIVE',
    accent: '#00B7FF',
    blurb: 'Holographic floor treatment from the Globe Designer, HUD overlays on top.',
    layers: ['Holographic floor treatment', 'Night terminator'],
    unavailable: [],
    notClaimed: ['Volumetric 3D projection — NOT_CONNECTED'],
    preset: { base: 'floor', terrain: 'off', lens: 'world', night: true, globeType: 'holographic' },
  },
  {
    id: 'urban-pulse',
    label: 'Urban Pulse',
    group: 'signature',
    state: 'PARTIAL',
    accent: '#00B7FF',
    blurb: 'City heartbeat from real feeds: places, cameras, flights, transit lens.',
    layers: ['Street base', 'OSM places (tap)', 'Traffic cameras (tap)', 'Live flights', 'Transit lens'],
    unavailable: ['Live traffic-flow speeds — NOT_CONNECTED', 'Crowd density — NOT_CONNECTED'],
    preset: { base: 'streets', terrain: 'off', lens: 'transit', places: true, cameras: true, flights: true },
  },
  {
    id: 'civilization',
    label: 'Civilization',
    group: 'signature',
    state: 'PARTIAL',
    accent: '#00B7FF',
    blurb: 'Human activity that is actually wired: flights and public live streams of places.',
    layers: ['Live flights', 'Curated public place streams', 'Night terminator'],
    unavailable: [
      'Trade/money/people flow streams — NOT_CONNECTED (see Civilization Flow, FUTURE)',
    ],
    preset: { base: 'floor', terrain: 'off', lens: 'world', night: true, flights: true, streams: true },
  },
  {
    id: 'opportunity-constellation',
    label: 'Opportunity Constellation',
    group: 'signature',
    state: 'PARTIAL',
    accent: '#8B5CFF',
    blurb: 'Relationships as stars: Meaning Stars recorded constellations over the earnings lens.',
    layers: ['Meaning Stars recorded relationships', 'Earnings lens'],
    unavailable: [
      'Opportunity relationship graph — NOT_CONNECTED ({recordedOpportunities} recorded opportunities)',
      'Suggested constellations — never fabricated',
    ],
    preset: { base: 'floor', terrain: 'off', lens: 'earnings', night: true },
  },
  // ---- Future modes: labelled, never applied --------------------------
  {
    id: 'galactic-command',
    label: 'Galactic Command',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Planet in deep space, command-center styling.',
    layers: [],
    unavailable: ['Space backdrop engine — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
  {
    id: 'neural-network-earth',
    label: 'Neural Network Earth',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Cities as nodes, connections as neural pathways.',
    layers: [],
    unavailable: ['City-node graph with recorded edges — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
  {
    id: 'quantum-grid',
    label: 'Quantum Grid',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Geography as luminous energy geometry.',
    layers: [],
    unavailable: ['Energy-geometry renderer — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
  {
    id: 'civilization-flow',
    label: 'Civilization Flow',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Movement of people, trade, ideas, money and information as streams of light.',
    layers: [],
    unavailable: ['Flow datasets (trade/money/people) — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
  {
    id: 'historical-time-machine',
    label: 'Historical Time Machine',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Timeline slider from ancient world to future. Time-travel sim clock exists; historical map layers do not.',
    layers: [],
    unavailable: ['Historical boundary/imagery layers — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
  {
    id: 'ancient-earth',
    label: 'Ancient Earth',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Ancient coastlines, empires and trade routes.',
    layers: [],
    unavailable: ['Historical geography dataset — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
  {
    id: 'future-earth',
    label: 'Future Earth',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Projected cities, climate and infrastructure scenarios.',
    layers: [],
    unavailable: ['Scenario projection engine — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
  {
    id: 'cosmic-earth',
    label: 'Cosmic Earth',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Earth in its cosmic neighbourhood: orbits, near-Earth objects, space weather.',
    layers: [],
    unavailable: ['Orbital/space-weather feeds wired to globe — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
  {
    id: 'energy-earth',
    label: 'Energy Earth',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Power grids, generation and energy flows as light.',
    layers: [],
    unavailable: ['Grid/generation datasets — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
  {
    id: 'life-earth',
    label: 'Life Earth',
    group: 'future',
    state: 'FUTURE',
    accent: '#B8B8B8',
    blurb: 'Biosphere: ecosystems, species, seasonal life patterns.',
    layers: [],
    unavailable: ['Biodiversity/ecosystem datasets — FUTURE / NOT_CONNECTED'],
    preset: null,
  },
];

/* The four Earth layers + earnings data layers live in
 * globe-layers.ts (single home, derived rollup of the 17 PCC
 * toggle groups) and are re-exported here for existing imports. */
export { GLOBE_EARTH_LAYERS, EARNINGS_DATA_LAYERS } from './globe-layers';
export type { GlobeEarthLayer, EarningsDataLayer, EarthLayerId } from './globe-layers';

/** Zoom hierarchy the owner described, with honest coverage today. */
export const GLOBE_ZOOM_HIERARCHY: { level: string; coverage: string }[] = [
  { level: 'Earth → Continents → Countries', coverage: 'LIVE — vector floor + labels' },
  { level: 'States → Counties → Cities', coverage: 'LIVE — street/satellite base' },
  { level: 'Towns → Neighborhoods → Streets', coverage: 'LIVE — base tiles to z21' },
  { level: 'Addresses', coverage: 'PARTIAL — place search/geocode on tap; an address does not guarantee a visible building' },
  { level: 'Parcels / Lots', coverage: 'NOT_CONNECTED — no parcel dataset wired' },
  { level: 'Buildings', coverage: 'PARTIAL — satellite/street base only; no building intelligence' },
  { level: 'Businesses / POI', coverage: 'PARTIAL — OSM places on explicit tap; community evidence, never verified pins' },
  { level: 'Oceans → Rivers → Wetlands', coverage: 'PARTIAL — water in base; watershed/flood layers NOT_CONNECTED' },
];

export function globeModeById(id: string): GlobeViewMode | null {
  return GLOBE_VIEW_MODES.find((m) => m.id === id) ?? null;
}

export function globeModesByGroup(group: GlobeModeGroup): GlobeViewMode[] {
  return GLOBE_VIEW_MODES.filter((m) => m.group === group);
}

/** A mode may change the map only when it carries a real preset.
 *  FUTURE modes are display-only honesty, never applied. */
export function canApplyGlobeMode(mode: GlobeViewMode): boolean {
  return mode.state !== 'FUTURE' && mode.preset !== null;
}

/** State is DERIVED from preset + unavailable[], never trusted
 *  from the stored literal; globeModeViolations() fails on drift. */
export function globeModeDerivedState(mode: GlobeViewMode): GlobeModeState {
  if (mode.preset === null || mode.layers.length === 0) return 'FUTURE';
  return mode.unavailable.length > 0 ? 'PARTIAL' : 'LIVE';
}

export function globeModeViolations(): string[] {
  const bad: string[] = [];
  for (const m of GLOBE_VIEW_MODES) {
    const derived = globeModeDerivedState(m);
    if (m.state !== derived) bad.push(`${m.id}:state-${m.state}-derived-${derived}`);
    if (derived === 'LIVE' && m.unavailable.length > 0) bad.push(`${m.id}:live-with-unavailable`);
    if (derived === 'PARTIAL' && !m.unavailable.join(' ').includes('NOT_CONNECTED'))
      bad.push(`${m.id}:partial-unavailable-unnamed`);
    if (derived === 'FUTURE' && m.preset !== null) bad.push(`${m.id}:future-with-preset`);
  }
  return bad;
}

export function globeModeCensus(): { total: number; live: number; partial: number; future: number } {
  const states = GLOBE_VIEW_MODES.map(globeModeDerivedState);
  return {
    total: GLOBE_VIEW_MODES.length,
    live: states.filter((x) => x === 'LIVE').length,
    partial: states.filter((x) => x === 'PARTIAL').length,
    future: states.filter((x) => x === 'FUTURE').length,
  };
}

/** World Earnings Engine immersive map (owner expansion 2, Dec 14).
 * Pulsing-city legend: gold = wealth context, green = VERIFIED
 * earnings only, blue = knowledge, purple = AI/STAR, red = VERIFIED
 * risk only. Animated streams render only where real flow data
 * exists; otherwise labelled conceptual / NOT_CONNECTED. Scores only
 * from recorded evidence with dimensions shown — never one
 * unexplained score. Each data layer renders only sourced data. */
export const EARNINGS_PULSE_LEGEND: { colour: string; meaning: string; state: string }[] = [
  { colour: '#D9A441', meaning: 'Gold — wealth context / High Potential beacon only with recorded evidence + provenance', state: 'PARTIAL (lens + rules; {recordedOpportunities} recorded opportunities)' },
  { colour: '#32D74B', meaning: 'Green — verified earnings only', state: 'NONE_RECORDED — nothing pulses green today' },
  { colour: '#00B7FF', meaning: 'Blue — knowledge', state: 'PARTIAL (places on tap; encyclopedia UNVERIFIED)' },
  { colour: '#8B5CFF', meaning: 'Purple — AI / STAR', state: 'PARTIAL (security lens; bot positions NOT_CONNECTED)' },
  { colour: '#FF3B30', meaning: 'Red — verified risk only', state: 'CONFIRMED+ACTIVE alerts only, never decoration' },
];

/** D4: recorded-opportunity counts are DERIVED at render from
 *  the recorded store, never hardcoded in this registry. The
 *  {recordedOpportunities} marker resolves to the derived
 *  count, or UNKNOWN when the caller has not read the store —
 *  UNKNOWN is never silently zero. */
export function resolveRecordedCount(text: string, recorded: number | null): string {
  return text.split('{recordedOpportunities}').join(
    recorded === null ? 'UNKNOWN (recorded store not read)' : String(recorded));
}
export function earningsPulseLegend(recorded: number | null) {
  return EARNINGS_PULSE_LEGEND.map((l) => ({ ...l, state: resolveRecordedCount(l.state, recorded) }));
}
export function globeModeUnavailable(mode: GlobeViewMode, recorded: number | null): string[] {
  return mode.unavailable.map((u) => resolveRecordedCount(u, recorded));
}

export const EARNINGS_STREAM_RULE =
  'Animated streams render only where real flow data exists (live flights, curated place streams). Wealth/trade/money streams are conceptual — NOT_CONNECTED, never animated as if real.';


export const EARNINGS_SCORE_RULE =
  'Scores only from recorded evidence with dimensions shown; never one unexplained score. No recorded evidence = UNKNOWN, never zero.';
