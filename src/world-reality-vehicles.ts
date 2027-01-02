/* World Reality — working vehicles (Lane A, 2026-12-30, base c4fbd33).
 *
 * REPO-FIRST (reused, not rebuilt):
 * - src/transport-live-layers.ts: 7 selectable transport layers,
 *   agency-feed catalog, silhouetteFor(), layerCanPaint() (only
 *   planes paint today via keyless adsb.lol), NO_DATA, and its
 *   public-unit-id-only privacy law. Five categories below map
 *   onto those layers (buses/trains/aircraft/ships/taxis); the
 *   other ten have NO live layer — company-vehicles there is an
 *   owner-authorized fleet seam, not public tracking of other
 *   companies' semis/vans, so it is deliberately not mapped.
 * - src/vehicle-realistic-models.ts: 9 procedural silhouettes
 *   (car/truck/bus/train/motorcycle/plane/helicopter/boat/ship)
 *   via vehicleModel(). Categories pick a base silhouette kind;
 *   no model is redrawn here and a realistic model never makes
 *   a position real.
 *
 * WHAT IS BUILT HERE: the 15 working-vehicle categories with
 * per-category explore fields, tracking-truth classes
 * (VERIFIED_LIVE / SCHEDULED / HISTORICAL / SIMULATED /
 * NOT_CONNECTED) with counts that sum, the Vehicle Intelligence
 * Panel model (Identity / Operations / Equipment / Economic /
 * Actions), a builder from a PUBLIC record only, and the entity
 * selectable contract.
 *
 * PRIVACY LAW: public unit ids only. Driver, plate, VIN, phone,
 * email, passenger, owner, sensitive cargo and nonpublic route
 * fields are stripped on ingest (names recorded, values never
 * kept). Police/emergency precise live position is refused.
 * A route/cargo class is shown only when public. Unknown is
 * NO_DATA, never 0, never invented. CAN_EXECUTE=false: no
 * action here dispatches, contacts or moves a real vehicle. */
import {
  NO_DATA, TRANSPORT_LAYERS, layerCanPaint, silhouetteFor,
  transportLayer, type TransportLayerId,
} from './transport-live-layers';
import { vehicleModel, type VehicleKind } from './vehicle-realistic-models';

export const WORLD_REALITY_VEHICLES_CAN_EXECUTE = false as const;
/* Canonical CAN_EXECUTE lives in wallet-pipeline (single definition,
 * honesty-gates pin); re-exported here, never redefined. */
export { CAN_EXECUTE } from './wallet-pipeline';
import { CAN_EXECUTE } from './wallet-pipeline';
export const WORLD_REALITY_VEHICLES_DATE = '2026-12-30' as const;
export { NO_DATA };

/* ------------------------------------------------------------------ */
/* Tracking truth. A category default is what the repo can honestly    */
/* show today; a single entity may earn a stronger class only with     */
/* public evidence (see resolveTrackingTruth). SIMULATED is a label,   */
/* never a tracking claim.                                             */
/* ------------------------------------------------------------------ */

export type VehicleTrackingTruth = 'VERIFIED_LIVE' | 'SCHEDULED'
  | 'HISTORICAL' | 'SIMULATED' | 'NOT_CONNECTED';

export const VEHICLE_TRACKING_TRUTHS: VehicleTrackingTruth[] = [
  'VERIFIED_LIVE', 'SCHEDULED', 'HISTORICAL', 'SIMULATED', 'NOT_CONNECTED',
];

export type WorkingVehicleCategoryId = 'semi' | 'delivery' | 'vans'
  | 'construction' | 'emergency' | 'police' | 'buses' | 'trains'
  | 'aircraft' | 'ships' | 'taxis' | 'service' | 'municipal'
  | 'agricultural' | 'couriers';

export type WorkingVehicleDomain = 'ROAD' | 'RAIL' | 'AIR' | 'WATER';

export interface WorkingVehicleCategory {
  id: WorkingVehicleCategoryId;
  label: string;
  emoji: string;
  domain: WorkingVehicleDomain;
  /** Base silhouette in vehicle-realistic-models.ts (generic). */
  modelKind: VehicleKind;
  /** Existing transport-live-layers layer, or null = no live layer. */
  transportLayerId: TransportLayerId | null;
  defaultTruth: VehicleTrackingTruth;
  /** Public source kinds that may feed this category (not wired
   *  unless defaultTruth / the mapped layer says so). */
  publicSourceKinds: string[];
  /** Fields the explore surface offers for this category. */
  exploreFields: string[];
  truthNote: string;
}

const C = (c: WorkingVehicleCategory): WorkingVehicleCategory => c;

export const WORKING_VEHICLE_CATEGORIES: WorkingVehicleCategory[] = [
  C({ id: 'semi', label: 'Semi trucks', emoji: '🚛', domain: 'ROAD',
    modelKind: 'truck', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['operator public fleet page', 'freight corridor aggregates', 'encyclopedia', 'simulation'],
    exploreFields: ['tractor type', 'trailer type', 'public freight class', 'freight corridor', 'operator fleet size (public)', 'fuel / energy'],
    truthNote: 'No public live feed; another company\'s trucks are never tracked. Corridor aggregates only.' }),
  C({ id: 'delivery', label: 'Delivery vehicles', emoji: '🚚', domain: 'ROAD',
    modelKind: 'truck', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['operator public fleet page', 'service-area pages', 'encyclopedia', 'simulation'],
    exploreFields: ['vehicle type', 'operator', 'service area', 'capacity class', 'fuel / energy', 'depot region (public)'],
    truthNote: 'No public live feed; parcel routes and addresses are nonpublic and stripped.' }),
  C({ id: 'vans', label: 'Vans', emoji: '🚐', domain: 'ROAD',
    modelKind: 'truck', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['operator public fleet page', 'encyclopedia', 'simulation'],
    exploreFields: ['van type', 'operator', 'seating / cargo class', 'service area', 'fuel / energy', 'accessibility'],
    truthNote: 'No public live feed; generic truck silhouette labelled generic.' }),
  C({ id: 'construction', label: 'Construction vehicles', emoji: '🏗️', domain: 'ROAD',
    modelKind: 'truck', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['public works project pages', 'equipment encyclopedia', 'simulation'],
    exploreFields: ['equipment type', 'public project', 'capacity class', 'operator type', 'fuel / energy', 'site region (public)'],
    truthNote: 'No live feed; public project pages may name equipment classes, never a tracked unit.' }),
  C({ id: 'emergency', label: 'Emergency vehicles', emoji: '🚑', domain: 'ROAD',
    modelKind: 'truck', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['agency public fleet pages', 'public incident aggregates', 'encyclopedia', 'simulation'],
    exploreFields: ['vehicle type', 'agency', 'station region (public)', 'equipment class', 'capacity class', 'fleet size (public)'],
    truthNote: 'Precise live position refused by design; aggregates and fleet facts only.' }),
  C({ id: 'police', label: 'Police vehicles', emoji: '🚓', domain: 'ROAD',
    modelKind: 'car', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['agency public fleet pages', 'encyclopedia', 'simulation'],
    exploreFields: ['vehicle type', 'agency', 'precinct region (public)', 'equipment class', 'fleet size (public)', 'fuel / energy'],
    truthNote: 'Never live-tracked; patrol routes are nonpublic and stripped.' }),
  C({ id: 'buses', label: 'Buses', emoji: '🚌', domain: 'ROAD',
    modelKind: 'bus', transportLayerId: 'buses',
    defaultTruth: 'SCHEDULED',
    publicSourceKinds: ['agency GTFS schedule', 'agency GTFS-RT where published', 'Mobility Database catalog'],
    exploreFields: ['route (public)', 'operator', 'vehicle type', 'next stop', 'schedule', 'accessibility'],
    truthNote: 'Schedule/catalog truth today; live bus positions are a faded tap in transport-live-layers.' }),
  C({ id: 'trains', label: 'Trains', emoji: '🚆', domain: 'RAIL',
    modelKind: 'train', transportLayerId: 'trains',
    defaultTruth: 'SCHEDULED',
    publicSourceKinds: ['agency GTFS schedule', 'predicted arrivals where published', 'Mobility Database catalog'],
    exploreFields: ['route (public)', 'operator', 'train type', 'next stop', 'schedule', 'capacity class'],
    truthNote: 'Predicted arrivals are not live positions; no train is painted as live from them.' }),
  C({ id: 'aircraft', label: 'Aircraft', emoji: '✈️', domain: 'AIR',
    modelKind: 'plane', transportLayerId: 'planes',
    defaultTruth: 'VERIFIED_LIVE',
    publicSourceKinds: ['adsb.lol ADS-B via gateway flights.nearby', 'public schedules'],
    exploreFields: ['callsign (public)', 'operator', 'aircraft type', 'route (public)', 'altitude / speed', 'destination'],
    truthNote: 'Only category with a wired observed-position feed; per-record freshness still decides.' }),
  C({ id: 'ships', label: 'Ships', emoji: '🚢', domain: 'WATER',
    modelKind: 'ship', transportLayerId: 'ships',
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['AIS aggregates where lawful', 'port schedules (public)', 'encyclopedia', 'simulation'],
    exploreFields: ['vessel type', 'operator', 'public cargo class', 'port schedule', 'capacity class', 'flag / registry region'],
    truthNote: 'No AIS paint leg in repo (Digitraffic aggregate-only, AISStream dead); zero fake ships.' }),
  C({ id: 'taxis', label: 'Taxis', emoji: '🚕', domain: 'ROAD',
    modelKind: 'car', transportLayerId: 'taxis',
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['agency-published public unit feed only', 'licensing aggregates', 'encyclopedia', 'simulation'],
    exploreFields: ['vehicle type', 'operator / fleet', 'service area', 'accessibility', 'fuel / energy', 'fleet size (public)'],
    truthNote: 'Only an agency public-unit feed may turn this on; plate/driver tracking refused.' }),
  C({ id: 'service', label: 'Service vehicles', emoji: '🔧', domain: 'ROAD',
    modelKind: 'truck', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['operator public fleet page', 'utility public notices', 'encyclopedia', 'simulation'],
    exploreFields: ['service type', 'operator', 'service area', 'equipment class', 'vehicle type', 'fuel / energy'],
    truthNote: 'No public live feed; customer addresses and job routes are nonpublic.' }),
  C({ id: 'municipal', label: 'Municipal vehicles', emoji: '🏙️', domain: 'ROAD',
    modelKind: 'truck', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['city public fleet / works pages', 'public service schedules', 'encyclopedia', 'simulation'],
    exploreFields: ['vehicle type', 'department', 'service type', 'service area', 'public schedule', 'fleet size (public)'],
    truthNote: 'No live feed wired; a city-published schedule would be SCHEDULED, never live by default.' }),
  C({ id: 'agricultural', label: 'Agricultural vehicles', emoji: '🚜', domain: 'ROAD',
    modelKind: 'truck', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['equipment encyclopedia', 'public agricultural aggregates', 'simulation'],
    exploreFields: ['equipment type', 'capacity class', 'fuel / energy', 'region (public aggregate)', 'seasonal role', 'manufacturer / model'],
    truthNote: 'No live feed; farm-level location is private. Generic truck silhouette labelled generic.' }),
  C({ id: 'couriers', label: 'Couriers', emoji: '🛵', domain: 'ROAD',
    modelKind: 'motorcycle', transportLayerId: null,
    defaultTruth: 'NOT_CONNECTED',
    publicSourceKinds: ['operator public service pages', 'encyclopedia', 'simulation'],
    exploreFields: ['vehicle type', 'operator', 'service area', 'capacity class', 'fuel / energy', 'delivery class'],
    truthNote: 'No public live feed; a courier is a person — never tracked.' }),
];

export const workingVehicleCategory = (
  id: string,
): WorkingVehicleCategory | null =>
  WORKING_VEHICLE_CATEGORIES.find(c => c.id === id) ?? null;

/** Categories that may ever claim VERIFIED_LIVE: public modes with
 *  an existing transport layer. Private/company/person categories
 *  and police/emergency can never earn it here. */
const LIVE_ELIGIBLE: ReadonlySet<WorkingVehicleCategoryId> = new Set([
  'buses', 'trains', 'aircraft', 'ships', 'taxis',
]);
const SCHEDULE_ELIGIBLE: ReadonlySet<WorkingVehicleCategoryId> = new Set([
  'buses', 'trains', 'aircraft', 'ships', 'taxis', 'municipal',
]);

/* ------------------------------------------------------------------ */
/* Counts — parts always sum to the total.                             */
/* ------------------------------------------------------------------ */

const zeroTruthCounts = (): Record<VehicleTrackingTruth, number> => ({
  VERIFIED_LIVE: 0, SCHEDULED: 0, HISTORICAL: 0,
  SIMULATED: 0, NOT_CONNECTED: 0,
});

export function workingVehicleCounts(): {
  categories: number;
  byTruth: Record<VehicleTrackingTruth, number>;
  byDomain: Record<WorkingVehicleDomain, number>;
  withTransportLayer: number;
  withoutTransportLayer: number;
  exploreFields: number;
  panelFields: number;
  actions: number;
} {
  const byTruth = zeroTruthCounts();
  const byDomain: Record<WorkingVehicleDomain, number> = {
    ROAD: 0, RAIL: 0, AIR: 0, WATER: 0,
  };
  for (const c of WORKING_VEHICLE_CATEGORIES) {
    byTruth[c.defaultTruth]++;
    byDomain[c.domain]++;
  }
  const withTransportLayer = WORKING_VEHICLE_CATEGORIES
    .filter(c => c.transportLayerId !== null).length;
  return {
    categories: WORKING_VEHICLE_CATEGORIES.length,
    byTruth, byDomain, withTransportLayer,
    withoutTransportLayer:
      WORKING_VEHICLE_CATEGORIES.length - withTransportLayer,
    exploreFields: WORKING_VEHICLE_CATEGORIES
      .reduce((n, c) => n + c.exploreFields.length, 0),
    panelFields: PANEL_FIELD_SPECS.reduce((n, s) => n + s.fields.length, 0)
      + VEHICLE_PANEL_ACTIONS.length,
    actions: VEHICLE_PANEL_ACTIONS.length,
  };
}

/** Truth counts over built panels/entities; unknown entries are
 *  counted as NOT_CONNECTED so parts still sum to the total. */
export function countVehicleTruths(
  items: readonly { truth?: unknown }[],
): { total: number; byTruth: Record<VehicleTrackingTruth, number> } {
  const byTruth = zeroTruthCounts();
  const list = Array.isArray(items) ? items : [];
  for (const item of list) {
    const truth = VEHICLE_TRACKING_TRUTHS
      .includes(item?.truth as VehicleTrackingTruth)
      ? item.truth as VehicleTrackingTruth : 'NOT_CONNECTED';
    byTruth[truth]++;
  }
  return { total: list.length, byTruth };
}

/* ------------------------------------------------------------------ */
/* Vehicle Intelligence Panel model. Every field exists on every       */
/* panel; missing is NO_DATA, never invented, never 0.                 */
/* ------------------------------------------------------------------ */

export type VehiclePanelSectionId = 'identity' | 'operations'
  | 'equipment' | 'economic' | 'actions';

export interface VehiclePanelField {
  key: string; label: string; value: string;
}
export interface VehiclePanelSection {
  id: VehiclePanelSectionId; label: string;
  fields: VehiclePanelField[];
}

export const PANEL_FIELD_SPECS: {
  id: Exclude<VehiclePanelSectionId, 'actions'>;
  label: string;
  fields: { key: string; label: string }[];
}[] = [
  { id: 'identity', label: 'Identity', fields: [
    { key: 'publicUnitId', label: 'Public unit id' },
    { key: 'category', label: 'Category' },
    { key: 'vehicleType', label: 'Vehicle type' },
    { key: 'manufacturer', label: 'Manufacturer' },
    { key: 'model', label: 'Model' },
    { key: 'modelYear', label: 'Model year' },
    { key: 'operator', label: 'Operator / company' },
    { key: 'homeRegion', label: 'Home region (public)' },
  ] },
  { id: 'operations', label: 'Operations', fields: [
    { key: 'status', label: 'Status' },
    { key: 'publicRoute', label: 'Route (public)' },
    { key: 'origin', label: 'Origin' },
    { key: 'destination', label: 'Destination' },
    { key: 'nextStop', label: 'Next stop' },
    { key: 'schedule', label: 'Schedule' },
    { key: 'observedAt', label: 'Observed at' },
    { key: 'speed', label: 'Speed' },
    { key: 'heading', label: 'Heading' },
    { key: 'publicPosition', label: 'Position (public)' },
  ] },
  { id: 'equipment', label: 'Equipment', fields: [
    { key: 'capacity', label: 'Capacity' },
    { key: 'dimensions', label: 'Dimensions' },
    { key: 'fuelOrEnergy', label: 'Fuel / energy' },
    { key: 'equipment', label: 'Equipment' },
    { key: 'accessibility', label: 'Accessibility' },
    { key: 'emissionsClass', label: 'Emissions class' },
    { key: 'cargoClass', label: 'Cargo class (public)' },
  ] },
  { id: 'economic', label: 'Economic', fields: [
    { key: 'ownershipType', label: 'Ownership type' },
    { key: 'operatorType', label: 'Operator type' },
    { key: 'serviceArea', label: 'Service area' },
    { key: 'fleetSizePublic', label: 'Fleet size (public)' },
    { key: 'marketSegment', label: 'Market segment' },
    { key: 'economicRole', label: 'Economic role' },
  ] },
];

export type VehiclePanelActionId = 'Inspect' | 'ViewRoute'
  | 'ExploreCompany' | 'ViewModel' | 'Encyclopedia' | 'EnterSimulation';

export const VEHICLE_PANEL_ACTIONS: {
  id: VehiclePanelActionId; label: string; note: string;
}[] = [
  { id: 'Inspect', label: 'Inspect', note: 'Open this intelligence panel.' },
  { id: 'ViewRoute', label: 'View route', note: 'Public route/schedule only; nonpublic routes never shown.' },
  { id: 'ExploreCompany', label: 'Explore company', note: 'Public operator/company facts only.' },
  { id: 'ViewModel', label: 'View model', note: 'Existing silhouette; generic labelled when exact model is NO_DATA.' },
  { id: 'Encyclopedia', label: 'Encyclopedia', note: 'Category/type reference entry.' },
  { id: 'EnterSimulation', label: 'Enter simulation', note: 'SIMULATED world entry; never moves a real vehicle.' },
];

export interface VehiclePanelAction {
  id: VehiclePanelActionId; label: string;
  enabled: boolean;
  /** Target reference, or NO_DATA when the action is inert. */
  target: string;
  reason: string;
  canExecute: false;
}

/* ------------------------------------------------------------------ */
/* Entity selectable contract. A vehicle entity is selectable for      */
/* inspection only; selection fetches nothing and executes nothing.    */
/* ------------------------------------------------------------------ */

export interface VehicleEntity {
  entityId: string;
  entityKind: 'VEHICLE';
  categoryId: WorkingVehicleCategoryId | typeof NO_DATA;
  selectable: true;
  selectionAction: 'INSPECT_VEHICLE';
  truth: VehicleTrackingTruth;
  label: string;
  canExecute: false;
}

export interface VehicleSelection { selectedEntityId: string | null }
export const emptyVehicleSelection = (): VehicleSelection =>
  ({ selectedEntityId: null });

/** Select one entity (single selection). The empty NO_DATA entity
 *  is refused (selection returned unchanged); a category placeholder
 *  (`vehicle:<category>:NO_DATA`) is selectable for inspection. */
export function selectVehicleEntity(
  sel: VehicleSelection, entity: VehicleEntity | null | undefined,
): VehicleSelection {
  if (!entity || entity.selectable !== true
    || !entity.entityId || entity.entityId === NO_DATA) return sel;
  return { selectedEntityId: entity.entityId };
}
export const deselectVehicleEntity = (): VehicleSelection =>
  emptyVehicleSelection();
export const isVehicleSelected = (
  sel: VehicleSelection, entity: VehicleEntity,
): boolean => sel.selectedEntityId === entity.entityId;

export interface VehicleIntelligencePanel {
  entity: VehicleEntity;
  categoryId: WorkingVehicleCategoryId | typeof NO_DATA;
  truth: VehicleTrackingTruth;
  sections: VehiclePanelSection[];
  actions: VehiclePanelAction[];
  /** Public source label, or NO_DATA. */
  source: string;
  /** Names (never values) of forbidden fields stripped on ingest. */
  strippedFields: string[];
  canExecute: false;
  label: string;
}

const noDataSections = (): VehiclePanelSection[] => [
  ...PANEL_FIELD_SPECS.map(s => ({
    id: s.id as VehiclePanelSectionId, label: s.label,
    fields: s.fields.map(f => ({ ...f, value: NO_DATA as string })),
  })),
  { id: 'actions' as const, label: 'Actions',
    fields: VEHICLE_PANEL_ACTIONS.map(a => ({
      key: a.id, label: a.label, value: NO_DATA as string })) },
];

/** The default panel: every field NO_DATA, every action inert. */
export function emptyVehicleIntelligencePanel(): VehicleIntelligencePanel {
  return {
    entity: {
      entityId: NO_DATA, entityKind: 'VEHICLE', categoryId: NO_DATA,
      selectable: true, selectionAction: 'INSPECT_VEHICLE',
      truth: 'NOT_CONNECTED', label: `Vehicle ${NO_DATA}`,
      canExecute: false,
    },
    categoryId: NO_DATA, truth: 'NOT_CONNECTED',
    sections: noDataSections(),
    actions: VEHICLE_PANEL_ACTIONS.map(a => ({
      id: a.id, label: a.label, enabled: false, target: NO_DATA,
      reason: `${a.note} No vehicle selected — ${NO_DATA}.`,
      canExecute: false as const,
    })),
    source: NO_DATA, strippedFields: [], canExecute: false,
    label: `Vehicle Intelligence: ${NO_DATA} (NOT_CONNECTED)`,
  };
}

/* ------------------------------------------------------------------ */
/* Builder from a public record. Allowlist only: anything not read     */
/* below cannot reach the panel. Forbidden fields are stripped and     */
/* counted by name. Truth claims are downgraded without evidence.     */
/* ------------------------------------------------------------------ */

const FORBIDDEN_FIELDS = [
  'driver', 'driverName', 'driverId', 'operatorName', 'crew', 'crewName',
  'plate', 'licensePlate', 'licencePlate', 'registrationPlate',
  'vin', 'chassisNumber', 'serialNumber',
  'phone', 'phoneNumber', 'email', 'contact',
  'passenger', 'passengers', 'rider', 'ownerName', 'homeAddress',
  'exactAddress', 'depotAddress',
  'sensitiveCargo', 'cargoManifest', 'cargoContents', 'hazmatDetails',
  'nonpublicRoute', 'privateRoute', 'routeWaypoints', 'gpsTrace',
  'trackerId', 'deviceId', 'imei', 'telematicsId',
] as const;

const isRec = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/* A value that looks like a VIN, phone or email is refused even in
 * an allowlisted field — it is not a public vehicle fact. */
const looksSensitive = (s: string): boolean =>
  /\b[A-HJ-NPR-Z0-9]{17}\b/.test(s)
  || /[\w.+-]+@[\w-]+\.[\w.]+/.test(s)
  || /(?:\+?\d[\s().-]?){9,}\d/.test(s);

const clean = (
  raw: Record<string, unknown>, keys: string[],
  stripped: string[],
): string | null => {
  for (const key of keys) {
    const v = raw[key];
    if (typeof v === 'string' && v.trim()) {
      const s = v.trim().slice(0, 160);
      if (looksSensitive(s)) { stripped.push(key); return null; }
      return s;
    }
    if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  }
  return null;
};

const cleanList = (
  raw: Record<string, unknown>, key: string, stripped: string[],
): string | null => {
  const v = raw[key];
  const items = Array.isArray(v) ? v : typeof v === 'string' ? [v] : [];
  const safe = items
    .filter((x): x is string => typeof x === 'string' && !!x.trim())
    .map(x => x.trim().slice(0, 80))
    .filter(x => !looksSensitive(x));
  if (items.length && safe.length < items.length) stripped.push(key);
  return safe.length ? safe.slice(0, 8).join(', ') : null;
};

const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;

/** Resolve the honest tracking truth for one public record.
 *  VERIFIED_LIVE needs a live-eligible public category, a public
 *  unit id, a named public source and a fresh (<=300s) observation.
 *  SCHEDULED needs a schedule-eligible category plus a public
 *  route/schedule. HISTORICAL needs source + observation time.
 *  Anything unproven downgrades — never upgrades. */
export function resolveTrackingTruth(input: {
  categoryId: WorkingVehicleCategoryId;
  claim?: unknown;
  publicUnitId?: string | null;
  source?: string | null;
  observedAtMs?: number | null;
  hasPublicRouteOrSchedule?: boolean;
  nowMs: number;
}): VehicleTrackingTruth {
  const { categoryId, nowMs } = input;
  const observed = input.observedAtMs ?? null;
  const ageSec = observed === null || !Number.isFinite(nowMs)
    ? null : (nowMs - observed) / 1000;
  const fresh = ageSec !== null && ageSec >= -60 && ageSec <= 300;
  const provenLive = LIVE_ELIGIBLE.has(categoryId)
    && !!input.publicUnitId && !!input.source && fresh;
  const provenScheduled = SCHEDULE_ELIGIBLE.has(categoryId)
    && !!input.hasPublicRouteOrSchedule;
  const provenHistorical = !!input.source && observed !== null
    && ageSec !== null && ageSec > 300;
  const claim = VEHICLE_TRACKING_TRUTHS.includes(
    input.claim as VehicleTrackingTruth)
    ? input.claim as VehicleTrackingTruth : null;
  if (claim === 'SIMULATED') return 'SIMULATED';
  if (claim === 'VERIFIED_LIVE') {
    return provenLive ? 'VERIFIED_LIVE'
      : provenHistorical ? 'HISTORICAL' : 'NOT_CONNECTED';
  }
  if (claim === 'SCHEDULED') {
    return provenScheduled ? 'SCHEDULED' : 'NOT_CONNECTED';
  }
  if (claim === 'HISTORICAL') {
    return provenHistorical ? 'HISTORICAL' : 'NOT_CONNECTED';
  }
  if (claim === 'NOT_CONNECTED') return 'NOT_CONNECTED';
  /* No claim: infer only from evidence, strongest proven first. */
  if (provenLive) return 'VERIFIED_LIVE';
  if (provenScheduled) return 'SCHEDULED';
  if (provenHistorical) return 'HISTORICAL';
  return 'NOT_CONNECTED';
}

/** Build a panel from a public record. Returns null only when the
 *  category is unknown (refused, never guessed). */
export function buildVehicleIntelligencePanel(
  raw: unknown, nowMs: number = Date.now(),
): VehicleIntelligencePanel | null {
  if (!isRec(raw)) return null;
  const category = typeof raw.category === 'string'
    ? workingVehicleCategory(raw.category)
    : typeof raw.categoryId === 'string'
      ? workingVehicleCategory(raw.categoryId) : null;
  if (!category) return null;

  const strippedFields: string[] = FORBIDDEN_FIELDS
    .filter(k => k in raw) as unknown as string[];

  const publicUnitId = clean(raw,
    ['publicUnitId', 'unitId', 'fleetNumber', 'callsign', 'mmsi',
      'flightNumber', 'trainNumber'], strippedFields);
  const operator = clean(raw, ['operator', 'company', 'agency'],
    strippedFields);
  const vehicleType = clean(raw, ['vehicleType', 'type', 'vehicleClass'],
    strippedFields);
  const source = clean(raw, ['source', 'publicSource', 'sourceLabel'],
    strippedFields);
  const observedAtMs = num(raw.observedAtMs)
    ?? (typeof raw.observedAt === 'string'
      && Number.isFinite(Date.parse(raw.observedAt))
      ? Date.parse(raw.observedAt) : null);

  /* Route: public only. Scheduled public modes publish routes;
   * every other category needs an explicit public flag. */
  const routeRaw = clean(raw, ['publicRoute', 'routeName', 'route'],
    strippedFields);
  const routeIsPublic = routeRaw !== null
    && (SCHEDULE_ELIGIBLE.has(category.id) || raw.routeVisibility === 'PUBLIC');
  if (routeRaw !== null && !routeIsPublic) strippedFields.push('route');
  const publicRoute = routeIsPublic ? routeRaw : null;
  const schedule = clean(raw, ['schedule', 'scheduleLabel'], strippedFields);

  /* Cargo: generic class only, and only when marked public. */
  const cargoRaw = clean(raw, ['cargoClass'], strippedFields);
  const cargoClass = cargoRaw !== null && raw.cargoVisibility === 'PUBLIC'
    ? cargoRaw : null;
  if (cargoRaw !== null && cargoClass === null) {
    strippedFields.push('cargoClass');
  }

  const truth = resolveTrackingTruth({
    categoryId: category.id,
    claim: raw.trackingTruth ?? raw.truth,
    publicUnitId, source, observedAtMs,
    hasPublicRouteOrSchedule: !!(publicRoute || schedule),
    nowMs,
  });

  /* Precise position: shown only for a proven VERIFIED_LIVE public
   * record. Supplied coordinates otherwise are stripped, so a
   * police/emergency/company unit can never be pinpointed here. */
  const lat = num(raw.lat); const lon = num(raw.lon);
  const hasFix = lat !== null && lon !== null
    && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
  if ((lat !== null || lon !== null) && !(hasFix && truth === 'VERIFIED_LIVE')) {
    strippedFields.push('precisePosition');
  }
  const publicPosition = hasFix && truth === 'VERIFIED_LIVE'
    ? `${lat.toFixed(4)}, ${lon.toFixed(4)} (public feed)` : null;

  const speedKmh = num(raw.speedKmh)
    ?? (num(raw.speed) !== null && raw.speedUnit === 'kmh' ? num(raw.speed)
      : num(raw.speed) !== null && raw.speedUnit === 'mph'
        ? (num(raw.speed) as number) * 1.609344
        : num(raw.speed) !== null && raw.speedUnit === 'kn'
          ? (num(raw.speed) as number) * 1.852 : null);
  const headingRaw = num(raw.headingDeg) ?? num(raw.heading);
  const heading = headingRaw === null ? null
    : ((headingRaw % 360) + 360) % 360;

  const values: Record<string, string | null> = {
    publicUnitId, category: category.label, vehicleType,
    manufacturer: clean(raw, ['manufacturer', 'make'], strippedFields),
    model: clean(raw, ['model'], strippedFields),
    modelYear: clean(raw, ['modelYear', 'year'], strippedFields),
    operator,
    homeRegion: clean(raw, ['homeRegion', 'homeBaseRegion', 'depotRegion'],
      strippedFields),
    status: clean(raw, ['status'], strippedFields),
    publicRoute,
    origin: clean(raw, ['origin'], strippedFields),
    destination: clean(raw, ['destination'], strippedFields),
    nextStop: clean(raw, ['nextStop'], strippedFields),
    schedule,
    observedAt: observedAtMs === null ? null
      : new Date(observedAtMs).toISOString(),
    speed: speedKmh === null || speedKmh < 0 ? null
      : `${speedKmh.toFixed(0)} km/h`,
    heading: heading === null ? null : `${heading.toFixed(0)}°`,
    publicPosition,
    capacity: clean(raw, ['capacity', 'capacityClass'], strippedFields),
    dimensions: clean(raw, ['dimensions', 'dimensionsLabel'], strippedFields),
    fuelOrEnergy: clean(raw, ['fuelOrEnergy', 'fuel', 'energy'],
      strippedFields),
    equipment: cleanList(raw, 'equipment', strippedFields),
    accessibility: clean(raw, ['accessibility'], strippedFields),
    emissionsClass: clean(raw, ['emissionsClass'], strippedFields),
    cargoClass,
    ownershipType: clean(raw, ['ownershipType'], strippedFields),
    operatorType: clean(raw, ['operatorType'], strippedFields),
    serviceArea: clean(raw, ['serviceArea'], strippedFields),
    fleetSizePublic: clean(raw, ['fleetSizePublic', 'fleetSize'],
      strippedFields),
    marketSegment: clean(raw, ['marketSegment'], strippedFields),
    economicRole: clean(raw, ['economicRole'], strippedFields),
  };

  const entityId = `vehicle:${category.id}:${publicUnitId ?? NO_DATA}`;
  const modelLabel = category.transportLayerId
    ? silhouetteFor(category.transportLayerId, values.model ?? vehicleType)
      .modelLabel
    : `${vehicleModel(category.modelKind).label} silhouette (generic) — `
      + `exact model ${values.model ?? NO_DATA}`;
  const actionTargets: Record<VehiclePanelActionId, string | null> = {
    Inspect: entityId,
    ViewRoute: publicRoute ?? schedule,
    ExploreCompany: operator,
    ViewModel: modelLabel,
    Encyclopedia: `encyclopedia:vehicle:${category.id}`,
    EnterSimulation: `SIMULATED:vehicle:${category.id}`,
  };
  const actions: VehiclePanelAction[] = VEHICLE_PANEL_ACTIONS.map(a => {
    const target = actionTargets[a.id];
    return {
      id: a.id, label: a.label, enabled: target !== null,
      target: target ?? NO_DATA,
      reason: target !== null ? a.note
        : `${a.note} Nothing public on record — ${NO_DATA}.`,
      canExecute: false as const,
    };
  });

  const sections: VehiclePanelSection[] = [
    ...PANEL_FIELD_SPECS.map(s => ({
      id: s.id as VehiclePanelSectionId, label: s.label,
      fields: s.fields.map(f => ({
        ...f, value: values[f.key] ?? (NO_DATA as string) })),
    })),
    { id: 'actions' as const, label: 'Actions',
      fields: actions.map(a => ({
        key: a.id, label: a.label, value: a.target })) },
  ];

  return {
    entity: {
      entityId, entityKind: 'VEHICLE', categoryId: category.id,
      selectable: true, selectionAction: 'INSPECT_VEHICLE', truth,
      label: `${category.emoji} ${publicUnitId ?? category.label} (${truth})`,
      canExecute: false,
    },
    categoryId: category.id, truth, sections, actions,
    source: source ?? NO_DATA,
    strippedFields: [...new Set(strippedFields)],
    canExecute: false,
    label: `${category.emoji} ${category.label} intelligence — ${truth}`
      + (source ? ` · source: ${source}` : ` · source ${NO_DATA}`),
  };
}

/** Convenience: one selectable placeholder entity per category. */
export const categoryVehicleEntity = (
  id: WorkingVehicleCategoryId,
): VehicleEntity | null => {
  const panel = buildVehicleIntelligencePanel({ category: id }, 0);
  return panel ? panel.entity : null;
};

/* ------------------------------------------------------------------ */
/* Validation. Empty array = every invariant below holds.              */
/* ------------------------------------------------------------------ */

export function worldRealityVehiclesViolations(): string[] {
  const v: string[] = [];
  const expected: WorkingVehicleCategoryId[] = [
    'semi', 'delivery', 'vans', 'construction', 'emergency', 'police',
    'buses', 'trains', 'aircraft', 'ships', 'taxis', 'service',
    'municipal', 'agricultural', 'couriers',
  ];
  if (WORKING_VEHICLE_CATEGORIES.length !== 15) {
    v.push('expected 15 working-vehicle categories');
  }
  if (new Set(WORKING_VEHICLE_CATEGORIES.map(c => c.id)).size !== 15) {
    v.push('category ids not unique');
  }
  for (const id of expected) {
    if (!workingVehicleCategory(id)) v.push(`missing category ${id}`);
  }
  const counts = workingVehicleCounts();
  const truthSum = Object.values(counts.byTruth).reduce((a, b) => a + b, 0);
  if (truthSum !== counts.categories) v.push('truth counts do not sum');
  const domainSum = Object.values(counts.byDomain).reduce((a, b) => a + b, 0);
  if (domainSum !== counts.categories) v.push('domain counts do not sum');
  if (counts.withTransportLayer + counts.withoutTransportLayer
    !== counts.categories) v.push('transport-layer counts do not sum');

  for (const c of WORKING_VEHICLE_CATEGORIES) {
    if (c.exploreFields.length < 4) v.push(`${c.id}: too few explore fields`);
    if (!c.publicSourceKinds.length) v.push(`${c.id}: no public source kinds`);
    if (!vehicleModel(c.modelKind)) v.push(`${c.id}: unknown silhouette kind`);
    if (c.transportLayerId) {
      if (!TRANSPORT_LAYERS.some(l => l.id === c.transportLayerId)) {
        v.push(`${c.id}: maps to unknown transport layer`);
      } else if (transportLayer(c.transportLayerId).genericKind
        !== c.modelKind && c.id !== 'aircraft') {
        v.push(`${c.id}: silhouette kind disagrees with transport layer`);
      }
    }
    /* Only a paintable transport layer may default to VERIFIED_LIVE. */
    if (c.defaultTruth === 'VERIFIED_LIVE'
      && !(c.transportLayerId && layerCanPaint(c.transportLayerId))) {
      v.push(`${c.id}: VERIFIED_LIVE without a paintable layer`);
    }
  }
  for (const id of ['police', 'emergency'] as const) {
    if (workingVehicleCategory(id)?.defaultTruth !== 'NOT_CONNECTED') {
      v.push(`${id}: must default NOT_CONNECTED`);
    }
  }

  /* Default panel: all fields NO_DATA, all actions inert. */
  const empty = emptyVehicleIntelligencePanel();
  if (empty.sections.length !== 5) v.push('panel must have 5 sections');
  if (!empty.sections.every(s => s.fields.every(f => f.value === NO_DATA))) {
    v.push('default panel field is not NO_DATA');
  }
  if (empty.actions.length !== 6
    || empty.actions.some(a => a.enabled || a.canExecute)) {
    v.push('default panel actions must be 6 and inert');
  }
  if (selectVehicleEntity(emptyVehicleSelection(), empty.entity)
    .selectedEntityId !== null) v.push('NO_DATA entity was selectable');

  /* Privacy: forbidden values never reach the panel. */
  const dirty = buildVehicleIntelligencePanel({
    category: 'semi', unitId: 'FLEET-7', operator: 'Example Freight',
    driverName: 'Secret Driver', plate: 'SECRETPLATE1',
    vin: '1HGCM82633A004352', phone: '555-010-9999',
    sensitiveCargo: 'SECRET CARGO', nonpublicRoute: 'SECRET ROUTE',
    route: 'SECRET STOP LIST', lat: 40.7, lon: -74,
  }, 1_000_000);
  if (!dirty) v.push('dirty public record refused outright');
  else {
    const text = JSON.stringify(dirty);
    for (const secret of ['Secret Driver', 'SECRETPLATE1',
      '1HGCM82633A004352', '555-010-9999', 'SECRET CARGO',
      'SECRET ROUTE', 'SECRET STOP LIST', '40.7000']) {
      if (text.includes(secret)) v.push(`forbidden value leaked: ${secret}`);
    }
    if (dirty.truth !== 'NOT_CONNECTED') v.push('semi claimed a live truth');
    if (dirty.actions.find(a => a.id === 'ViewRoute')?.enabled) {
      v.push('nonpublic route action enabled');
    }
  }

  /* Truth honesty: unproven live downgrades, proven live stands,
   * police live is refused even with evidence-shaped fields. */
  const now = 2_000_000;
  const proven = buildVehicleIntelligencePanel({
    category: 'aircraft', callsign: 'TEST123', operator: 'Test Air',
    source: 'adsb.lol ADS-B', observedAtMs: now - 30_000,
    trackingTruth: 'VERIFIED_LIVE', lat: 40.8, lon: -73.9,
  }, now);
  if (proven?.truth !== 'VERIFIED_LIVE') v.push('proven aircraft not live');
  const unproven = buildVehicleIntelligencePanel({
    category: 'aircraft', callsign: 'TEST124',
    trackingTruth: 'VERIFIED_LIVE',
  }, now);
  if (unproven?.truth === 'VERIFIED_LIVE') v.push('unproven live claim stood');
  const police = buildVehicleIntelligencePanel({
    category: 'police', unitId: 'P-1', source: 'claimed feed',
    observedAtMs: now - 10_000, trackingTruth: 'VERIFIED_LIVE',
    lat: 40.7, lon: -74,
  }, now);
  if (police?.truth === 'VERIFIED_LIVE') v.push('police live claim stood');
  if (police && JSON.stringify(police).includes('40.7000')) {
    v.push('police precise position leaked');
  }

  /* Selectable contract + entity truth counts sum. */
  const panels = [proven, unproven, police, dirty]
    .filter((p): p is VehicleIntelligencePanel => p !== null);
  const entityCounts = countVehicleTruths(panels);
  if (Object.values(entityCounts.byTruth).reduce((a, b) => a + b, 0)
    !== entityCounts.total) v.push('entity truth counts do not sum');
  if (proven) {
    const sel = selectVehicleEntity(emptyVehicleSelection(), proven.entity);
    if (!isVehicleSelected(sel, proven.entity)) v.push('entity not selectable');
    if (deselectVehicleEntity().selectedEntityId !== null) {
      v.push('deselect did not clear');
    }
  }
  if (buildVehicleIntelligencePanel({ category: 'hovercraft' }, now) !== null) {
    v.push('unknown category not refused');
  }
  if (CAN_EXECUTE !== false) v.push('CAN_EXECUTE must be false');
  return v;
}
