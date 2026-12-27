/* Universal Realistic Map System (owner Dec 26, 2026).
 * One Earth Engine, four windows: World Map, World Globe,
 * Crypto World, Earnings World. Same renderer/providers; only
 * the intelligence layers differ. Earnings flat map enlarged to
 * nearly full-screen (dominant element, panels collapse).
 * Truth: LIVE only verified current; interpolation is ESTIMATED,
 * never a new observation; crypto activity gets NO physical
 * location without geographic evidence; real earnings and
 * GTADWIY game earnings never mix; amounts keep their currency.
 * Appearance only: affectsCanonical false, execution DISABLED. */
import { WORLD_MAP_VIEWS, WORLD_MAP_LAYERS } from './world-map-fullscreen';

export type MapSurfaceId = 'world-map' | 'world-globe' | 'crypto-world' | 'earnings-world';
export interface MapSurface {
  id: MapSurfaceId; label: string; size: string; engine: 'MTI6 WORLD ENGINE';
  renderer: string; layers: string[]; note: string;
}
export const MAP_SURFACES: MapSurface[] = [
  { id: 'world-map', label: '🌍 World Map', size: 'FULL-SCREEN', engine: 'MTI6 WORLD ENGINE',
    renderer: 'WorldMapEngine flat + Cesium Earth overlay',
    layers: WORLD_MAP_LAYERS.map((l) => l.label),
    note: 'Satellite/terrain base; live aircraft/ships/trains/traffic only where connected.' },
  { id: 'world-globe', label: '🌐 World Globe', size: 'FULL-SCREEN', engine: 'MTI6 WORLD ENGINE',
    renderer: 'CesiumJS spherical Earth (shared with World Map)',
    layers: ['Satellite imagery', 'Elevation', '3D buildings where available', 'Connected moving objects'],
    note: 'Same geographic data as flat map; zoom space → street.' },
  { id: 'crypto-world', label: '💱 Crypto World', size: 'LARGE · EXPANDABLE FULL-SCREEN', engine: 'MTI6 WORLD ENGINE',
    renderer: 'Crypto Globe 58 + Cesium Earth seam',
    layers: ['Cryptocurrency networks', 'Exchanges', 'Mining facilities', 'Blockchain infrastructure',
      'Validators and nodes', 'DeFi protocols', 'Crypto opportunities', 'Market intelligence'],
    note: 'No physical location for transactions/activity without reliable geographic evidence.' },
  { id: 'earnings-world', label: '💰 Earnings World', size: 'ENLARGED · NEARLY FULL-SCREEN', engine: 'MTI6 WORLD ENGINE',
    renderer: 'Earnings flat map (88dvh, edge-to-edge) + Cesium Earth',
    layers: ['Recorded opportunities (D4 pins only)', 'Earnings heatmap (verified sources only)',
      'Businesses', 'Cameras', 'Weather'],
    note: "Real earnings ≠ Yahawah's World game earnings; amounts keep correct currency; NO_DATA stays NO_DATA." },
];

export const SHARED_EDGE_TOGGLES = [
  { id: 'view', icon: '🌍', label: 'VIEW', note: 'Flat, Globe, Satellite, Terrain, 3D' },
  { id: 'layers', icon: '☷', label: 'LAYERS', note: 'Choose visible information (multi-select)' },
  { id: 'live', icon: '✈️', label: 'LIVE', note: 'Connected moving feeds only' },
  { id: 'data', icon: '💰', label: 'DATA', note: 'Earnings, markets, opportunities' },
  { id: 'mode', icon: '🚁', label: 'MODE', note: 'Map, Free-Roam, Drone' },
  { id: 'settings', icon: '⚙️', label: 'SETTINGS', note: 'Appearance and controls' },
  { id: 'expand', icon: '⛶', label: 'EXPAND', note: 'Hide optional panels — map is the screen' },
] as const;

export type FeedTruth = 'LIVE' | 'DELAYED' | 'STALE' | 'NOT_CONNECTED' | 'ERROR' | 'ESTIMATED';
/** Classify a feed honestly. Unknown age is never LIVE. */
export function classifyFeedTruth(input: {
  connected: boolean; error?: boolean; ageMs?: number | null;
  liveWindowMs?: number; delayed?: boolean; interpolated?: boolean;
}): FeedTruth {
  if (input.error) return 'ERROR';
  if (!input.connected) return 'NOT_CONNECTED';
  if (input.interpolated) return 'ESTIMATED';
  if (input.delayed) return 'DELAYED';
  const win = input.liveWindowMs ?? 120_000;
  if (input.ageMs == null || !Number.isFinite(input.ageMs)) return 'STALE';
  return input.ageMs <= win ? 'LIVE' : 'STALE';
}

/** Crypto geography guard: pin only with recorded evidence. */
export function canPinCryptoActivity(evidence: { lat?: number; lon?: number; source?: string }): boolean {
  return typeof evidence.lat === 'number' && typeof evidence.lon === 'number'
    && !!evidence.source?.trim();
}

export interface UniversalMapPrefs {
  expanded: boolean; toggle: string | null; affectsCanonical: false;
}
export const UNIVERSAL_MAP_PREFS_KEY = 'mti6.universal-maps.v1';
export function sanitizeUniversalMapPrefs(raw: unknown): UniversalMapPrefs {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const ids = new Set<string>(SHARED_EDGE_TOGGLES.map((t) => t.id));
  return {
    expanded: p.expanded === true,
    toggle: typeof p.toggle === 'string' && ids.has(p.toggle) ? p.toggle : null,
    affectsCanonical: false,
  };
}
export const SHARED_VIEW_COUNT = WORLD_MAP_VIEWS.length;
export const EXECUTION = 'DISABLED' as const;
