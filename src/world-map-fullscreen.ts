/* World Map full-screen display design (owner Dec 26, 2026).
 *
 * "The map is the screen. Everything else is a small, optional
 * control floating over it."
 *
 * Pure registry + persisted edge-control preferences. Every view
 * and layer row maps onto an EXISTING seam (base style, terrain,
 * Cesium Earth overlay, lens, layer toggles, GTADWIY) — nothing
 * here invents a feed. Rows with no connected source say
 * NOT_CONNECTED and never apply. Appearance only:
 * affectsCanonical is false; no data, ID, taxonomy, provenance,
 * permission or execution state changes.
 */

export type WorldMapViewId =
  | 'flat' | 'landmask' | 'satellite' | 'streets' | 'terrain' | 'globe-3d'
  | 'city-3d' | 'command' | 'markets' | 'traffic' | 'weather'
  | 'live-activity' | 'free-roam' | 'drone';

export interface WorldMapView {
  id: WorldMapViewId;
  icon: string;
  label: string;
  blurb: string;
  /** WIRED = applies through an existing seam today.
   *  NOT_CONNECTED = named honestly, tap does not fake it. */
  state: 'WIRED' | 'NOT_CONNECTED';
}

export const WORLD_MAP_VIEWS: WorldMapView[] = [
  { id: 'flat', icon: '🌍', label: 'Flat Map', blurb: 'Traditional flat world map, edge to edge', state: 'WIRED' },
  { id: 'landmask', icon: '🗺️', label: 'Landmask', blurb: 'Land edges + country lines worldwide + US state lines, electric blue on dark — nothing else', state: 'WIRED' },
  { id: 'satellite', icon: '🛰️', label: 'Satellite', blurb: 'STARTING VIEW: satellite picture (dated, tile date UNKNOWN, never live video) + live movement layers on top', state: 'WIRED' },
  { id: 'streets', icon: '🗺️', label: 'Streets', blurb: 'Roads, streets and place names', state: 'WIRED' },
  { id: 'terrain', icon: '⛰️', label: 'Terrain', blurb: 'Mountains, elevation and landscape shading', state: 'WIRED' },
  { id: 'globe-3d', icon: '🌐', label: '3D Globe', blurb: 'Cesium Earth overlay, free tier; ULTRA is your explicit tap', state: 'WIRED' },
  { id: 'city-3d', icon: '🏙️', label: '3D City', blurb: 'Cesium Earth — photoreal buildings only on your ULTRA tap', state: 'WIRED' },
  { id: 'command', icon: '🔵', label: 'Command', blurb: 'Electric-blue intelligence styling over the vector floor', state: 'WIRED' },
  { id: 'markets', icon: '💱', label: 'Markets', blurb: 'Geographic financial intelligence lens (sphere, no map pins)', state: 'WIRED' },
  { id: 'traffic', icon: '🚦', label: 'Traffic', blurb: 'Road traffic feed NOT_CONNECTED — nothing shown, nothing faked', state: 'NOT_CONNECTED' },
  { id: 'weather', icon: '🌦️', label: 'Weather', blurb: 'Weather layer over the map (query on your tap)', state: 'WIRED' },
  { id: 'live-activity', icon: '✈️', label: 'Live Activity', blurb: 'Aircraft, cameras and streams layers — verified feeds only', state: 'WIRED' },
  { id: 'free-roam', icon: '🎮', label: 'Free-Roam', blurb: "Yahawah's World ground-level exploration", state: 'WIRED' },
  { id: 'drone', icon: '🚁', label: 'Drone', blurb: "Yahawah's World virtual aerial exploration", state: 'WIRED' },
];

export type WorldMapLayerId =
  | 'borders' | 'states-cities' | 'towns' | 'streets-buildings'
  | 'aircraft' | 'ships' | 'trains' | 'buses' | 'traffic'
  | 'cameras' | 'weather' | 'businesses' | 'markets'
  | 'opportunities' | 'poi';

export interface WorldMapLayer {
  id: WorldMapLayerId;
  label: string;
  /** always-on = part of the base map, cannot toggle off.
   *  toggle = existing layer/viewSel seam.
   *  NOT_CONNECTED = no verified feed; row is disabled. */
  kind: 'always-on' | 'toggle' | 'NOT_CONNECTED';
  note: string;
}

/* LAYERS changes what appears on the map; VIEW changes how the
 * world looks. Multiple layers stay on together (e.g. Satellite
 * view + Aircraft + Cameras). */
export const WORLD_MAP_LAYERS: WorldMapLayer[] = [
  { id: 'borders', label: 'Countries and borders', kind: 'always-on', note: 'Natural Earth vector floor, always on' },
  { id: 'states-cities', label: 'States and cities', kind: 'always-on', note: 'Base map labels, always on' },
  { id: 'towns', label: 'Towns and neighborhoods', kind: 'always-on', note: 'Base map labels at zoom, always on' },
  { id: 'streets-buildings', label: 'Streets and buildings', kind: 'always-on', note: 'Base map; 3D buildings via Cesium ULTRA tap' },
  { id: 'aircraft', label: 'Aircraft', kind: 'toggle', note: 'Flights layer (gateway feed, query on tap)' },
  { id: 'ships', label: 'Ships', kind: 'NOT_CONNECTED', note: 'AIS feed NOT_CONNECTED — no fake ships' },
  { id: 'trains', label: 'Trains', kind: 'toggle', note: 'Transit layer (Transitland, query on tap)' },
  { id: 'buses', label: 'Buses', kind: 'toggle', note: 'Transit layer (Transitland, query on tap)' },
  { id: 'traffic', label: 'Traffic', kind: 'NOT_CONNECTED', note: 'Traffic feed NOT_CONNECTED' },
  { id: 'cameras', label: 'Cameras', kind: 'toggle', note: 'Public camera layer' },
  { id: 'weather', label: 'Weather', kind: 'toggle', note: 'Weather layer (query on tap)' },
  { id: 'businesses', label: 'Businesses', kind: 'toggle', note: 'Places layer (OpenStreetMap, query on tap)' },
  { id: 'markets', label: 'Financial markets', kind: 'toggle', note: 'Crypto sphere lens — never pins the flat map' },
  { id: 'opportunities', label: 'Opportunities', kind: 'toggle', note: 'Recorded opportunities, provenance-gated pins only' },
  { id: 'poi', label: 'Points of interest', kind: 'toggle', note: 'Places layer (OpenStreetMap, query on tap)' },
];

export interface WorldMapEdgePrefs {
  /** One-tap clean map: hide every optional toggle, leaving the
   *  permanent top bar, STAR orb and the tiny restore button. */
  cleanMap: boolean;
  viewEdge: 'left' | 'right';
  layersEdge: 'left' | 'right';
  iconOnly: boolean;
  /** 44–64 px touch target for edge toggles. */
  toggleSize: number;
  /** 0.5–1 background opacity of edge toggles. */
  opacity: number;
  autoCollapse: boolean;
  defaultView: WorldMapViewId;
  affectsCanonical: false;
}

export const WORLD_MAP_PREFS_KEY = 'mti6.worldmap.fullscreen.v1';

export const DEFAULT_WORLD_MAP_PREFS: WorldMapEdgePrefs = {
  cleanMap: false,
  viewEdge: 'right',
  layersEdge: 'left',
  iconOnly: false,
  toggleSize: 56,
  opacity: 0.92,
  autoCollapse: true,
  defaultView: 'satellite',
  affectsCanonical: false,
};

const VIEW_IDS = new Set<string>(WORLD_MAP_VIEWS.map((v) => v.id));

/** Sanitize anything read from storage; junk can never enable a
 *  feed, a gate, or a view that does not exist. */
export function sanitizeWorldMapPrefs(raw: unknown): WorldMapEdgePrefs {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const size = typeof p.toggleSize === 'number' && Number.isFinite(p.toggleSize)
    ? Math.min(64, Math.max(44, Math.round(p.toggleSize))) : DEFAULT_WORLD_MAP_PREFS.toggleSize;
  const opacity = typeof p.opacity === 'number' && Number.isFinite(p.opacity)
    ? Math.min(1, Math.max(0.5, p.opacity)) : DEFAULT_WORLD_MAP_PREFS.opacity;
  return {
    cleanMap: p.cleanMap === true,
    viewEdge: p.viewEdge === 'left' ? 'left' : 'right',
    layersEdge: p.layersEdge === 'right' ? 'right' : 'left',
    iconOnly: p.iconOnly === true,
    toggleSize: size,
    opacity,
    autoCollapse: p.autoCollapse !== false,
    defaultView: typeof p.defaultView === 'string' && VIEW_IDS.has(p.defaultView)
      ? (p.defaultView as WorldMapViewId) : 'satellite',
    affectsCanonical: false,
  };
}

export function loadWorldMapPrefs(): WorldMapEdgePrefs {
  try {
    const raw = localStorage.getItem(WORLD_MAP_PREFS_KEY);
    return sanitizeWorldMapPrefs(raw ? JSON.parse(raw) : null);
  } catch {
    return { ...DEFAULT_WORLD_MAP_PREFS };
  }
}

export function saveWorldMapPrefs(prefs: WorldMapEdgePrefs): WorldMapEdgePrefs {
  const clean = sanitizeWorldMapPrefs(prefs);
  try {
    localStorage.setItem(WORLD_MAP_PREFS_KEY, JSON.stringify(clean));
  } catch {
    /* Persistence is a nicety — the choice still applies. */
  }
  return clean;
}

export function worldMapViewById(id: string): WorldMapView | null {
  return WORLD_MAP_VIEWS.find((v) => v.id === id) ?? null;
}

/** A NOT_CONNECTED view never applies and never claims a feed. */
export function canApplyWorldMapView(view: WorldMapView): boolean {
  return view.state === 'WIRED';
}
