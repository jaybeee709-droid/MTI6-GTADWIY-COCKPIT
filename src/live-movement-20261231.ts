/* Live Movement 2026-12-31 — everything that moves, everywhere.
 * Daniel: live cameras/feed, people walking, cars moving, all movement.
 * Audit: cameras-pics-livefeeds/world-camera-* own camera registry;
 * transport-live-layers/world-reality-transit own transit feeds;
 * renderer paints planes (adsb.lol gateway, explicit tap).
 * This adds only the movement-layer contract joining them.
 * Law: LIVE only with dated probe evidence; else CATALOG/
 * NOT_CONNECTED. SCHEDULED never live. SIMULATION labelled.
 * People: public camera view only, anonymous — NO facial
 * recognition, identification, or tracking individuals, ever.
 * Private/enforcement cameras excluded. Counts UNKNOWN.
 * Fallback NO_DATA. canExecute false. */
export const LIVE_MOVEMENT_CAN_EXECUTE = false as const;
export const LIVE_MOVEMENT_DATE = '2026-12-31' as const;
export const NO_DATA = 'NO_DATA' as const;

export type MovementLayerId = 'people'|'cars'|'transit'|'planes'|'ships'|'trains'|'bikes'|'animals'|'weather-motion';
export type MovementState = 'LIVE'|'CATALOG'|'NOT_CONNECTED'|'SCHEDULED'|'SIMULATION'|'NO_DATA';

export interface MovementLayer {
  id: MovementLayerId; label: string; state: MovementState;
  sourceTypes: string[]; structure: 'country>state>town';
  count: 'UNKNOWN'; privacy: string; liveEvidence: string;
  fallback: typeof NO_DATA; canExecute: false;
}

const L = (id: MovementLayerId, label: string, state: MovementState, sourceTypes: string[], privacy: string, liveEvidence: string): MovementLayer =>
  ({ id, label, state, sourceTypes, structure: 'country>state>town', count: 'UNKNOWN', privacy, liveEvidence, fallback: NO_DATA, canExecute: false });

export const MOVEMENT_LAYERS: MovementLayer[] = [
  L('people','People walking','CATALOG',['public-place-camera','official-city-camera'],'anonymous public view only; NO facial recognition/identification/tracking individuals','none dated; camera registry catalogued, connected/live 0'),
  L('cars','Cars moving','CATALOG',['official-traffic-camera','dot-511','traffic-flow-api'],'no plates, no driver identity; enforcement cameras excluded','none dated'),
  L('transit','Transit vehicles','SCHEDULED',['gtfs-rt','agency-api','mobility-database'],'public unit id only, never driver/passenger','predicted arrivals never positions; departures SCHEDULED'),
  L('planes','Planes','CATALOG',['adsb-aggregator','official-aviation-feed'],'public broadcast positions only','gateway flights.nearby explicit-tap; dated probe owed for LIVE'),
  L('ships','Ships','CATALOG',['ais-aggregator','official-maritime-feed'],'public broadcast positions only','none dated; AIS keys unverified'),
  L('trains','Trains','SCHEDULED',['gtfs-rt','rail-operator-feed'],'public unit id only','schedule labelled SCHEDULED, never live position without probe'),
  L('bikes','Bikes / scooters','CATALOG',['gbfs','city-bike-share-api'],'dock counts only, never rider identity','none dated'),
  L('animals','Animals / wildlife cams','CATALOG',['official-wildlife-camera','park-camera'],'public nature view only','none dated'),
  L('weather-motion','Weather motion (radar/satellite loop)','CATALOG',['official-weather-radar','satellite-imagery'],'none','none dated'),
];

export const MOVEMENT_LAWS = [
  'LIVE only with dated probe evidence recorded; otherwise CATALOG or NOT_CONNECTED',
  'SCHEDULED is never presented as live movement',
  'SIMULATION movement is labelled SIMULATION, never real people/cars',
  'People are anonymous public view only: no facial recognition, no identification, no tracking individuals',
  'Private and enforcement cameras excluded; no plates, drivers, passengers, riders',
  'Counts UNKNOWN until measured at country>state>town level; unknown is never zero',
  'Fallback ends NO_DATA; canExecute false; nothing dispatches or moves a real vehicle/person',
] as const;

export function validateLiveMovement(layers: MovementLayer[] = MOVEMENT_LAYERS): string[] {
  const errs: string[] = []; const ids = new Set<string>();
  for (const l of layers) {
    if (ids.has(l.id)) errs.push('dup ' + l.id); ids.add(l.id);
    if (l.state === 'LIVE' && !/dated probe \d{4}/.test(l.liveEvidence)) errs.push('live without dated evidence ' + l.id);
    if (l.count !== 'UNKNOWN') errs.push('count invented ' + l.id);
    if (l.fallback !== NO_DATA || l.canExecute !== false) errs.push('law ' + l.id);
    if (!l.sourceTypes.length) errs.push('no source ' + l.id);
  }
  const people = layers.find(l => l.id === 'people');
  if (!people || !/NO facial recognition/.test(people.privacy)) errs.push('people privacy law missing');
  return errs;
}

export const LIVE_MOVEMENT_COUNTS = {
  layers: MOVEMENT_LAYERS.length,
  live: MOVEMENT_LAYERS.filter(l => l.state === 'LIVE').length,
  catalog: MOVEMENT_LAYERS.filter(l => l.state === 'CATALOG').length,
  scheduled: MOVEMENT_LAYERS.filter(l => l.state === 'SCHEDULED').length,
  connected: 0, count: 'UNKNOWN' as const, execution: 'DISABLED' as const,
};
