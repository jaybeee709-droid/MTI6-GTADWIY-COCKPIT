/* Planes + Boats Moving 2027-01-02 — Daniel: can we see planes
 * and boats move on the map even if the bot plays the scheduled
 * routes? Yes: the bot plays the timetable, the icon moves along
 * the route, and it is labelled SCHEDULED — estimated from the
 * schedule, never tracked, never LIVE. LIVE only with dated
 * probe evidence from a real ADS-B / AIS feed.
 * Extends live-movement-20261231 (planes/ships layers) and
 * satellite-zoom-20270101 (bands/surfaces) — duplicates none.
 * Counts UNKNOWN; fallback NO_DATA; canExecute false. */
import { MOVEMENT_LAYERS, NO_DATA } from './live-movement-20261231';
import type { MovementLayerId, MovementState } from './live-movement-20261231';

export const PLANES_BOATS_CAN_EXECUTE = false as const;
export const PLANES_BOATS_DATE = '2027-01-02' as const;
export { NO_DATA };

export type VehicleKind = 'planes' | 'boats';
export type PlaybackState = 'SCHEDULED' | 'LIVE' | 'CATALOG' | 'NOT_CONNECTED' | 'STALE' | 'NO_DATA';

export interface VehicleLane {
  kind: VehicleKind; title: string; layerId: MovementLayerId;
  scheduledPlayback: string; liveFeed: string;
  scheduleSources: string[]; liveSources: string[];
  iconMoves: string; labelShown: string;
  state: PlaybackState; liveEvidence: string;
  count: 'UNKNOWN'; fallback: typeof NO_DATA; canExecute: false;
}

/* Both kinds move on the map today by schedule playback.
 * Neither is LIVE: no dated probe evidence recorded yet. */
export const VEHICLE_LANES: VehicleLane[] = [
  { kind: 'planes', title: 'Planes moving', layerId: 'planes',
    scheduledPlayback: 'bot plays the flight timetable: icon leaves the departure airport at scheduled time, moves along the route arc, lands at scheduled arrival',
    liveFeed: 'real broadcast positions only when an ADS-B feed answers a dated probe',
    scheduleSources: ['airline timetable', 'airport departure board', 'official aviation schedule feed'],
    liveSources: ['adsb-aggregator', 'official-aviation-feed'],
    iconMoves: 'smooth along the great-circle route arc between the two airports',
    labelShown: 'SCHEDULED — position estimated from timetable, not tracked',
    state: 'SCHEDULED', liveEvidence: 'none dated; gateway flights.nearby explicit-tap, dated probe owed for LIVE',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
  { kind: 'boats', title: 'Boats moving', layerId: 'ships',
    scheduledPlayback: 'bot plays the sailing timetable: icon leaves the departure port at scheduled time, moves along the sea lane, docks at scheduled arrival',
    liveFeed: 'real broadcast positions only when an AIS feed answers a dated probe',
    scheduleSources: ['ferry timetable', 'port sailing board', 'official maritime schedule feed'],
    liveSources: ['ais-aggregator', 'official-maritime-feed'],
    iconMoves: 'smooth along the sea-lane route between the two ports, never over land',
    labelShown: 'SCHEDULED — position estimated from timetable, not tracked',
    state: 'SCHEDULED', liveEvidence: 'none dated; AIS keys unverified, dated probe owed for LIVE',
    count: 'UNKNOWN', fallback: NO_DATA, canExecute: false },
];

export interface PlaybackStep {
  id: string; title: string; does: string; honestLimit: string;
  state: PlaybackState; canExecute: false;
}

/* How the bot plays a scheduled route, step by step. */
export const SCHEDULED_PLAYBACK_STEPS: PlaybackStep[] = [
  { id: 'load-timetable', title: 'Load timetable', does: 'bot reads lawful schedule sources: route, departure, arrival, days it runs', honestLimit: 'no timetable source, no icon — NO_DATA, never an invented route', state: 'CATALOG', canExecute: false },
  { id: 'wait-departure', title: 'Wait at departure', does: 'icon sits at the airport or port until scheduled departure time', honestLimit: 'real delay unknown unless a feed says so; never guessed', state: 'SCHEDULED', canExecute: false },
  { id: 'move-along-route', title: 'Move along route', does: 'icon moves smoothly along the route arc or sea lane by elapsed scheduled time', honestLimit: 'estimated position from the clock, labelled SCHEDULED, not a tracked position', state: 'SCHEDULED', canExecute: false },
  { id: 'arrive', title: 'Arrive', does: 'icon reaches the destination at scheduled arrival, then waits or plays the return leg', honestLimit: 'real arrival, cancellation, diversion unknown without a feed', state: 'SCHEDULED', canExecute: false },
  { id: 'upgrade-to-live', title: 'Upgrade to LIVE', does: 'when a real ADS-B or AIS feed answers, icon follows the broadcast position instead', honestLimit: 'LIVE label only with dated probe evidence recorded; stale feed drops back to SCHEDULED or STALE', state: 'NOT_CONNECTED', canExecute: false },
];

export interface PlanesBoatsToggle {
  id: string; title: string; pushAnytime: true; does: string;
  honestLimit: string; state: PlaybackState; canExecute: false;
}

export const PLANES_BOATS_TOGGLES: PlanesBoatsToggle[] = [
  { id: 'planes', title: 'Planes', pushAnytime: true, does: 'plane icons moving on World Map, Crypto Globe and satellite zoom', honestLimit: 'SCHEDULED playback until a dated ADS-B probe proves LIVE', state: 'SCHEDULED', canExecute: false },
  { id: 'boats', title: 'Boats', pushAnytime: true, does: 'boat icons moving along sea lanes on every map surface', honestLimit: 'SCHEDULED playback until a dated AIS probe proves LIVE', state: 'SCHEDULED', canExecute: false },
  { id: 'scheduled-routes', title: 'Scheduled routes', pushAnytime: true, does: 'route arcs and sea lanes drawn under the moving icons', honestLimit: 'planned route only; real flown or sailed path unknown without a feed', state: 'SCHEDULED', canExecute: false },
  { id: 'live-only', title: 'Live only', pushAnytime: true, does: 'hide scheduled playback, show only dated-probe LIVE positions', honestLimit: 'honest empty today: LIVE 0 until a probe proves a feed', state: 'NO_DATA', canExecute: false },
];

export const PLANES_BOATS_LAWS = [
  'SCHEDULED playback is labelled SCHEDULED on the icon, the route and the popup — never LIVE, never tracked',
  'LIVE only with dated probe evidence from a real ADS-B or AIS feed; otherwise SCHEDULED, CATALOG or NOT_CONNECTED',
  'Estimated position comes from the timetable clock only; delay, cancellation and diversion stay UNKNOWN without a feed',
  'No timetable source means no icon: NO_DATA, never an invented flight, sailing or route',
  'Public broadcast and public timetable only; no passengers, crew, cargo or private vessels and aircraft',
  'Counts UNKNOWN until measured; unknown is never zero; absence never green',
  'Maps and globe stay the same with toggles, icons and settings; planes and boats sit on top as moving layers',
  'Fallback ends NO_DATA; canExecute false; nothing dispatches, reroutes or moves a real plane or boat',
] as const;

export function planesBoatsLayerStates(): { kind: VehicleKind; layerId: MovementLayerId; layerState: MovementState | 'NO_DATA' }[] {
  return VEHICLE_LANES.map((v) => ({
    kind: v.kind, layerId: v.layerId,
    layerState: MOVEMENT_LAYERS.find((l) => l.id === v.layerId)?.state ?? NO_DATA,
  }));
}

export function validatePlanesBoats(): string[] {
  const errs: string[] = [];
  const layerIds = new Set(MOVEMENT_LAYERS.map((l) => l.id));
  for (const v of VEHICLE_LANES) {
    if (!layerIds.has(v.layerId)) errs.push('layer ref ' + v.kind);
    if (v.state === 'LIVE' && !/dated probe \d{4}/.test(v.liveEvidence)) errs.push('live without dated evidence ' + v.kind);
    if (!v.labelShown.includes('SCHEDULED')) errs.push('scheduled label missing ' + v.kind);
    if (v.count !== 'UNKNOWN' || v.fallback !== NO_DATA || v.canExecute !== false) errs.push('law ' + v.kind);
    if (!v.scheduleSources.length || !v.liveSources.length) errs.push('no source ' + v.kind);
  }
  for (const s of [...SCHEDULED_PLAYBACK_STEPS, ...PLANES_BOATS_TOGGLES]) {
    if (s.state === 'LIVE') errs.push('live claimed ' + s.id);
    if (s.canExecute !== false) errs.push('canExecute ' + s.id);
  }
  if (!PLANES_BOATS_LAWS.some((l) => l.includes('never LIVE'))) errs.push('scheduled-never-live law missing');
  return errs;
}

export const PLANES_BOATS_COUNTS = {
  kinds: VEHICLE_LANES.length,
  scheduled: VEHICLE_LANES.filter((v) => v.state === 'SCHEDULED').length,
  playbackSteps: SCHEDULED_PLAYBACK_STEPS.length,
  toggles: PLANES_BOATS_TOGGLES.length,
  laws: PLANES_BOATS_LAWS.length,
  live: VEHICLE_LANES.filter((v) => v.state === 'LIVE').length,
  connected: 0, count: 'UNKNOWN' as const, execution: 'DISABLED' as const,
};
