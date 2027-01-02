/* Satellite Zoom 2027-01-01 — Daniel: satellite mode bigger,
 * zoom in and see everything moving (people, cars, everything);
 * World Map and Crypto Globe stay the same at normal level;
 * Free Roam and Drone toggles push anytime to go in those modes.
 * Extends live-movement-20261231 (9 moving layers, LIVE dated
 * probe only, people anonymous public) — duplicates none of it.
 * Satellite imagery is dated tiles, never claimed real-time.
 * Moving layers show only from lawful public feeds; counts
 * UNKNOWN; fallback NO_DATA; canExecute false. */
import { MOVEMENT_LAYERS, LIVE_MOVEMENT_COUNTS, NO_DATA } from './live-movement-20261231';
import type { MovementLayerId, MovementState } from './live-movement-20261231';

export const SATELLITE_ZOOM_CAN_EXECUTE = false as const;
export const SATELLITE_ZOOM_DATE = '2027-01-01' as const;
export { NO_DATA };

export type SatelliteState = 'PREPARED' | 'CATALOG' | 'NOT_CONNECTED' | 'NO_DATA';
export type SatelliteSurfaceId = 'world-map' | 'crypto-globe';
export type SatelliteToggleId = 'satellite' | 'free-roam' | 'drone' | 'moving-layers';

export interface SatelliteZoomBand {
  id: string; title: string; zoomMin: number; zoomMax: number;
  sees: string; movingLayerIds: MovementLayerId[];
  imagery: string; state: SatelliteState; canExecute: false;
}

/* Bigger satellite: each band closer, more movement visible.
 * Imagery freshness is tile-date labelled, never real-time. */
export const SATELLITE_ZOOM_BANDS: SatelliteZoomBand[] = [
  { id: 'planet', title: 'Planet', zoomMin: 0, zoomMax: 3, sees: 'whole Earth, day/night, weather motion', movingLayerIds: ['weather-motion', 'planes', 'ships'], imagery: 'satellite tiles, capture date shown', state: 'CATALOG', canExecute: false },
  { id: 'continent', title: 'Continent / country', zoomMin: 4, zoomMax: 6, sees: 'countries, storm systems, flight and ship lanes', movingLayerIds: ['weather-motion', 'planes', 'ships', 'trains'], imagery: 'satellite tiles, capture date shown', state: 'CATALOG', canExecute: false },
  { id: 'state-city', title: 'State / city', zoomMin: 7, zoomMax: 10, sees: 'cities, highways, transit networks', movingLayerIds: ['cars', 'transit', 'trains', 'planes'], imagery: 'satellite tiles, capture date shown', state: 'CATALOG', canExecute: false },
  { id: 'town', title: 'Town / neighbourhood', zoomMin: 11, zoomMax: 14, sees: 'streets, buildings, traffic flow, transit vehicles', movingLayerIds: ['cars', 'transit', 'bikes', 'people'], imagery: 'aerial/satellite tiles, capture date shown', state: 'PREPARED', canExecute: false },
  { id: 'street', title: 'Street', zoomMin: 15, zoomMax: 17, sees: 'people walking and cars moving on public cameras, anonymous', movingLayerIds: ['people', 'cars', 'bikes', 'animals'], imagery: 'public camera view only, never private', state: 'PREPARED', canExecute: false },
  { id: 'doorstep', title: 'Doorstep / enterable', zoomMin: 18, zoomMax: 20, sees: 'enterable places: VERIFIED exact, else RECONSTRUCTION labelled', movingLayerIds: ['people', 'cars'], imagery: 'reconstruction labelled, private interior NO_DATA', state: 'NO_DATA', canExecute: false },
];

export interface SatelliteSurface {
  id: SatelliteSurfaceId; title: string; normalLevel: string;
  satelliteAdds: string; state: SatelliteState; canExecute: false;
}

/* Normal level unchanged — satellite is a bigger mode on top. */
export const SATELLITE_SURFACES: SatelliteSurface[] = [
  { id: 'world-map', title: 'World Map Engine', normalLevel: 'globe home, maps, toggles, icons, settings stay the same', satelliteAdds: 'bigger satellite zoom with moving layers on the master map', state: 'PREPARED', canExecute: false },
  { id: 'crypto-globe', title: 'Crypto Globe', normalLevel: 'own Crypto Globe, counts distinct, stays the same', satelliteAdds: 'same satellite zoom and moving layers, crypto counts kept separate', state: 'PREPARED', canExecute: false },
];

export interface SatelliteToggle {
  id: SatelliteToggleId; title: string; pushAnytime: true;
  does: string; honestLimit: string; state: SatelliteState; canExecute: false;
}

export const SATELLITE_TOGGLES: SatelliteToggle[] = [
  { id: 'satellite', title: 'Satellite', pushAnytime: true, does: 'bigger satellite view, zoom bands planet to doorstep', honestLimit: 'tiles are dated captures, never claimed real-time', state: 'CATALOG', canExecute: false },
  { id: 'free-roam', title: 'Free Roam', pushAnytime: true, does: 'go in at street level anytime, walk the reconstruction', honestLimit: 'locked places SIMULATION labelled, real private interior NO_DATA', state: 'PREPARED', canExecute: false },
  { id: 'drone', title: 'Drone', pushAnytime: true, does: 'go in above the streets anytime, fly the view', honestLimit: 'simulated camera only, never a real drone, no private/enforcement view', state: 'PREPARED', canExecute: false },
  { id: 'moving-layers', title: 'Moving layers', pushAnytime: true, does: 'people, cars, transit, planes, ships, trains, bikes, animals, weather', honestLimit: 'LIVE only with dated probe evidence, else CATALOG/SCHEDULED/NO_DATA', state: 'NO_DATA', canExecute: false },
];

export const SATELLITE_LAWS = [
  'World Map and Crypto Globe stay the same at normal level; satellite is a bigger mode on top, never a replacement',
  'Satellite imagery is dated tiles with capture date shown, never claimed real-time',
  'Everything moving comes from lawful public feeds only; LIVE only with dated probe evidence',
  'People anonymous public view only: no facial recognition, identification, or tracking individuals',
  'No plates, drivers, passengers, or riders; private and enforcement cameras excluded',
  'Free Roam and Drone toggles push anytime; locked places SIMULATION labelled, private interior NO_DATA',
  'Counts UNKNOWN until measured; unknown is never zero; absence never green',
  'Fallback ends NO_DATA; canExecute false; nothing moves a real person, car, or drone',
] as const;

export function satelliteMovingStates(): { id: MovementLayerId; state: MovementState }[] {
  return MOVEMENT_LAYERS.map((l) => ({ id: l.id, state: l.state }));
}

export function validateSatelliteZoom(): string[] {
  const errs: string[] = [];
  const layerIds = new Set(MOVEMENT_LAYERS.map((l) => l.id));
  let prevMax = -1;
  for (const b of SATELLITE_ZOOM_BANDS) {
    if (b.zoomMin !== prevMax + 1 || b.zoomMax < b.zoomMin) errs.push('zoom gap/overlap ' + b.id);
    prevMax = b.zoomMax;
    for (const id of b.movingLayerIds) if (!layerIds.has(id)) errs.push('unknown layer ' + id);
    if (b.canExecute !== false) errs.push('execute ' + b.id);
  }
  if (prevMax !== 20) errs.push('zoom must end at 20');
  for (const t of SATELLITE_TOGGLES) if (!t.pushAnytime || t.canExecute !== false) errs.push('toggle ' + t.id);
  if (LIVE_MOVEMENT_COUNTS.live !== 0) errs.push('live claimed without dated probe');
  return errs;
}

export interface SatelliteZoomCounts {
  bands: number; surfaces: number; toggles: number; laws: number;
  movingLayers: number; live: number; connected: number;
  count: 'UNKNOWN'; execution: 'DISABLED';
}

export function satelliteZoomCounts(): SatelliteZoomCounts {
  return {
    bands: SATELLITE_ZOOM_BANDS.length,
    surfaces: SATELLITE_SURFACES.length,
    toggles: SATELLITE_TOGGLES.length,
    laws: SATELLITE_LAWS.length,
    movingLayers: LIVE_MOVEMENT_COUNTS.layers,
    live: LIVE_MOVEMENT_COUNTS.live,
    connected: 0,
    count: 'UNKNOWN',
    execution: 'DISABLED',
  };
}
