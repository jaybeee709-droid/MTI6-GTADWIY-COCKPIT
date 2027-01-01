/* Transport detail popup model (Bot 12/30 replacement, 2026-12-30).
 *
 * One popup shape for every transport mode (trains / buses / planes /
 * ships / taxis / ferry / company vehicles). Every field is always
 * present; a missing or invalid value renders NO_DATA — never
 * invented, never blank, never a fake 0. A measured 0 (stopped
 * speed, due-north heading, equator/prime-meridian fix) is real
 * data and is shown as 0, distinct from NO_DATA.
 *
 * PRIVACY LAW: plate / driver / passenger data (and rider / person /
 * phone / VIN / registration identifiers) is stripped recursively on
 * ingest — any nesting depth, any casing or separator style — before
 * any field is read, so it can never reach the popup. Stripped field
 * paths are reported by name only, never by value. Public unit ids
 * only (fleet number, callsign, ICAO hex, MMSI, agency vehicle id).
 *
 * Reused, not rebuilt: silhouette + layer truth from
 * src/transport-live-layers.ts, freshness bands from
 * src/vehicle-realistic-models.ts (classifyVehicleTruth).
 * CAN_EXECUTE=false. Nothing here moves a real vehicle; no shared /
 * App / CSS edits — the integrator wires the UI. */
import {
  silhouetteFor, transportLayer, type TransportLayerId,
} from './transport-live-layers';
import { classifyVehicleTruth, type VehicleTruth }
  from './vehicle-realistic-models';

export const TRANSPORT_POPUP_CAN_EXECUTE = false as const;
export const TRANSPORT_POPUP_DATE = '2026-12-30' as const;
export const NO_DATA = 'NO_DATA' as const;

/* ------------------------------------------------------------------ */
/* Field registry — the popup always renders exactly these fields,    */
/* in this order. Adding a field means adding it here, so a renderer  */
/* can never silently drop one or show a blank.                       */
/* ------------------------------------------------------------------ */

export type TransportPopupFieldKey =
  | 'mode' | 'unitId' | 'operator' | 'route' | 'model' | 'vehicleType'
  | 'status' | 'origin' | 'destination' | 'nextStop' | 'eta'
  | 'speed' | 'heading' | 'altitude' | 'position' | 'positionTruth'
  | 'freshness' | 'observedAt' | 'age' | 'source' | 'attribution';

export interface TransportPopupFieldSpec {
  key: TransportPopupFieldKey; label: string;
  group: 'identity' | 'journey' | 'motion' | 'truth';
}

export const TRANSPORT_POPUP_FIELDS: TransportPopupFieldSpec[] = [
  { key: 'mode', label: 'Mode', group: 'identity' },
  { key: 'unitId', label: 'Unit id (public)', group: 'identity' },
  { key: 'operator', label: 'Operator', group: 'identity' },
  { key: 'route', label: 'Route', group: 'identity' },
  { key: 'model', label: 'Model', group: 'identity' },
  { key: 'vehicleType', label: 'Vehicle type', group: 'identity' },
  { key: 'status', label: 'Status', group: 'journey' },
  { key: 'origin', label: 'Origin', group: 'journey' },
  { key: 'destination', label: 'Destination', group: 'journey' },
  { key: 'nextStop', label: 'Next stop', group: 'journey' },
  { key: 'eta', label: 'ETA', group: 'journey' },
  { key: 'speed', label: 'Speed', group: 'motion' },
  { key: 'heading', label: 'Heading', group: 'motion' },
  { key: 'altitude', label: 'Altitude', group: 'motion' },
  { key: 'position', label: 'Position', group: 'motion' },
  { key: 'positionTruth', label: 'Position truth', group: 'truth' },
  { key: 'freshness', label: 'Freshness', group: 'truth' },
  { key: 'observedAt', label: 'Observed at', group: 'truth' },
  { key: 'age', label: 'Fix age', group: 'truth' },
  { key: 'source', label: 'Source', group: 'truth' },
  { key: 'attribution', label: 'Attribution', group: 'truth' },
];

/* ------------------------------------------------------------------ */
/* Privacy stripping. A key is forbidden when any of its word tokens   */
/* (camelCase / snake_case / kebab-case split, lowercased) names a    */
/* plate, a driver, a passenger, or another person identifier. This   */
/* catches plate, licensePlate, licence_plate, plateNumber, driver,   */
/* driverName, driver_id, passenger, passengers, passengerName,       */
/* rider, personName, phone, vin, registrationNumber, ownerName.      */
/* ------------------------------------------------------------------ */

const FORBIDDEN_TOKENS = new Set([
  'plate', 'driver', 'passenger', 'passengers', 'rider', 'riders',
  'person', 'phone', 'vin', 'registration', 'owner',
]);

const keyTokens = (key: string): string[] =>
  key.replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

export const isForbiddenTransportField = (key: string): boolean =>
  keyTokens(key).some(t => FORBIDDEN_TOKENS.has(t));

const isRec = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Recursively strip forbidden fields from a raw record. Returns the
 *  cleaned copy plus the stripped field paths (names only — values
 *  are dropped, never copied into the report). Input is not mutated. */
export function stripTransportPopupPrivateFields(raw: unknown)
  : { clean: Record<string, unknown>; strippedFields: string[] } {
  const strippedFields: string[] = [];
  const walk = (v: unknown, path: string): unknown => {
    if (Array.isArray(v)) return v.map((x, i) => walk(x, `${path}[${i}]`));
    if (!isRec(v)) return v;
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) {
      const p = path ? `${path}.${k}` : k;
      if (isForbiddenTransportField(k)) { strippedFields.push(p); continue; }
      out[k] = walk(val, p);
    }
    return out;
  };
  const clean = walk(raw, '');
  return { clean: isRec(clean) ? clean : {}, strippedFields };
}

/* ------------------------------------------------------------------ */
/* Popup builder. Reads only the stripped record, accepts the common  */
/* feed aliases per field, validates ranges, and fills every field    */
/* with a real value or NO_DATA.                                      */
/* ------------------------------------------------------------------ */

export interface TransportPopupRow {
  key: TransportPopupFieldKey; label: string;
  group: TransportPopupFieldSpec['group']; value: string;
}

export interface TransportPopup {
  title: string;
  mode: TransportLayerId | null;
  fields: Record<TransportPopupFieldKey, string>;
  rows: TransportPopupRow[];
  /** Field keys whose value is NO_DATA, in registry order. */
  noDataFields: TransportPopupFieldKey[];
  freshnessTruth: VehicleTruth;
  /** Stripped private field paths (names only, never values). */
  strippedFields: string[];
}

const MODE_ALIASES: Record<string, TransportLayerId> = {
  train: 'trains', trains: 'trains', rail: 'trains', subway: 'trains',
  metro: 'trains', tram: 'trains',
  bus: 'buses', buses: 'buses', coach: 'buses',
  plane: 'planes', planes: 'planes', aircraft: 'planes',
  flight: 'planes', helicopter: 'planes',
  ship: 'ships', ships: 'ships', vessel: 'ships', boat: 'ships',
  taxi: 'taxis', taxis: 'taxis', cab: 'taxis',
  ferry: 'ferry', ferries: 'ferry',
  'company-vehicles': 'company-vehicles', company: 'company-vehicles',
  fleet: 'company-vehicles', truck: 'company-vehicles',
};

const str = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, 160)
  : typeof v === 'number' && Number.isFinite(v) ? String(v) : null;
const num = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;
const pick = (r: Record<string, unknown>, keys: string[]): unknown => {
  for (const k of keys) if (r[k] !== undefined && r[k] !== null) return r[k];
  return undefined;
};
const pickStr = (r: Record<string, unknown>, keys: string[]): string | null =>
  str(pick(r, keys));
const pickNum = (r: Record<string, unknown>, keys: string[]): number | null =>
  num(pick(r, keys));

const timeMs = (v: unknown): number | null => {
  const n = num(v);
  if (n !== null) return n;
  if (typeof v === 'string' && v.trim()) {
    const t = Date.parse(v);
    return Number.isFinite(t) ? t : null;
  }
  return null;
};

const compass = (deg: number): string =>
  ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8];

export function buildTransportPopup(raw: unknown, nowMs: number)
  : TransportPopup {
  const { clean: r, strippedFields } = stripTransportPopupPrivateFields(raw);

  const modeRaw = pickStr(r, ['mode', 'layer', 'kind', 'transportMode']);
  const mode = modeRaw
    ? MODE_ALIASES[modeRaw.trim().toLowerCase()] ?? null : null;
  const unitId = pickStr(r, ['unitId', 'unit_id', 'callsign', 'flightNumber',
    'trainNumber', 'fleetNumber', 'mmsi', 'icaoHex', 'vehicleId', 'id']);
  const vehicleType = pickStr(r,
    ['vehicleType', 'type', 'aircraftType', 'shipType', 'modelCode']);
  const lat = pickNum(r, ['lat', 'latitude']);
  const lon = pickNum(r, ['lon', 'lng', 'longitude']);
  const fixValid = lat !== null && lon !== null
    && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;

  /* Speed: explicit km/h wins; otherwise value + stated unit.
   * Unknown unit or negative speed = NO_DATA, never guessed. */
  const speedDirect = pickNum(r, ['speedKmh']);
  const speedRaw = pickNum(r, ['speed', 'sog', 'groundSpeed']);
  const speedUnit = pickStr(r, ['speedUnit', 'speed_unit'])?.toLowerCase();
  const speedKmh = speedDirect !== null && speedDirect >= 0 ? speedDirect
    : speedRaw === null || speedRaw < 0 ? null
    : speedUnit === 'kmh' || speedUnit === 'km/h' ? speedRaw
    : speedUnit === 'mph' ? speedRaw * 1.609344
    : speedUnit === 'kn' || speedUnit === 'knots' ? speedRaw * 1.852
    : speedUnit === 'ms' || speedUnit === 'm/s' ? speedRaw * 3.6
    : null;

  const headingRaw = pickNum(r, ['headingDeg', 'heading', 'course', 'cogDeg', 'cog']);
  const headingDeg = headingRaw === null ? null
    : ((headingRaw % 360) + 360) % 360;
  const altM = pickNum(r, ['altM', 'altitudeM'])
    ?? (() => { const ft = pickNum(r, ['altFt', 'altitudeFt']);
      return ft === null ? null : ft * 0.3048; })();

  const observedAtMs = timeMs(pick(r,
    ['observedAtMs', 'timestampMs', 'observedAt', 'timestamp', 'timeUtc']));
  const ageSec = observedAtMs === null || !Number.isFinite(nowMs)
    ? null : (nowMs - observedAtMs) / 1000;
  /* Future or unknown observation time is NO_DATA, never LIVE. */
  const freshnessTruth = classifyVehicleTruth(
    ageSec !== null && ageSec >= 0 ? ageSec : null);
  const etaMs = timeMs(pick(r, ['etaMs', 'eta', 'estimatedArrival',
    'estimatedArrivalMs', 'arrivalTime']));
  const positionTruthRaw = pickStr(r, ['positionTruth'])?.toUpperCase();
  const positionTruth = !fixValid ? NO_DATA
    : positionTruthRaw === 'OBSERVED' || positionTruthRaw === 'INTERPOLATED'
      || positionTruthRaw === 'ESTIMATED' ? positionTruthRaw
    : 'OBSERVED';

  const orNo = (s: string | null): string => s ?? NO_DATA;
  const fields: Record<TransportPopupFieldKey, string> = {
    mode: mode ? transportLayer(mode).label : NO_DATA,
    unitId: orNo(unitId),
    operator: orNo(pickStr(r,
      ['operator', 'agency', 'airline', 'carrier', 'company'])),
    route: orNo(pickStr(r, ['route', 'routeId', 'line', 'service'])),
    model: mode ? silhouetteFor(mode, vehicleType).modelLabel : NO_DATA,
    vehicleType: orNo(vehicleType),
    status: orNo(pickStr(r, ['status', 'state'])),
    origin: orNo(pickStr(r, ['origin', 'from', 'departure', 'originName'])),
    destination: orNo(pickStr(r,
      ['destination', 'dest', 'terminus', 'destinationName'])),
    nextStop: orNo(pickStr(r,
      ['nextStop', 'nextStation', 'nextPort', 'nextStopName'])),
    eta: etaMs === null ? NO_DATA : new Date(etaMs).toISOString(),
    speed: speedKmh === null ? NO_DATA
      : `${speedKmh.toFixed(0)} km/h (${(speedKmh / 1.609344).toFixed(0)} mph)`,
    heading: headingDeg === null ? NO_DATA
      : `${headingDeg.toFixed(0)}° ${compass(headingDeg)}`,
    altitude: altM === null ? NO_DATA : `${altM.toFixed(0)} m`,
    position: fixValid
      ? `${lat!.toFixed(5)}, ${lon!.toFixed(5)}` : NO_DATA,
    positionTruth,
    freshness: freshnessTruth,
    observedAt: observedAtMs === null ? NO_DATA
      : new Date(observedAtMs).toISOString(),
    age: ageSec === null || ageSec < 0 ? NO_DATA
      : `${Math.round(ageSec)}s ago`,
    source: orNo(pickStr(r, ['source', 'feed', 'feedId', 'feedLabel'])),
    attribution: orNo(pickStr(r, ['attribution', 'credit'])),
  };

  const rows = TRANSPORT_POPUP_FIELDS.map(f => ({
    key: f.key, label: f.label, group: f.group, value: fields[f.key],
  }));
  return {
    title: `${mode ? transportLayer(mode).emoji : '🧭'} `
      + `${unitId ?? NO_DATA}`,
    mode, fields, rows,
    noDataFields: rows.filter(x => x.value === NO_DATA).map(x => x.key),
    freshnessTruth, strippedFields,
  };
}

/** Self-audit: field registry integrity, NO_DATA honesty, privacy. */
export function transportPopupViolations(): string[] {
  const v: string[] = [];
  const keys = TRANSPORT_POPUP_FIELDS.map(f => f.key);
  if (new Set(keys).size !== keys.length) v.push('duplicate popup field key');
  if (TRANSPORT_POPUP_CAN_EXECUTE !== false) v.push('CAN_EXECUTE not false');

  /* Bare record: every field NO_DATA, none blank, none invented. */
  const bare = buildTransportPopup({}, 1_000_000);
  if (!bare.rows.every(x => x.value === NO_DATA)) {
    v.push('bare record invented a field value');
  }
  if (bare.noDataFields.length !== TRANSPORT_POPUP_FIELDS.length) {
    v.push('bare record noDataFields does not cover all fields');
  }
  if (bare.freshnessTruth !== 'NO_DATA') v.push('bare record not NO_DATA truth');

  /* Privacy: plate/driver/passenger stripped at any depth/style,
   * values never in the popup, input not mutated. */
  const dirty = { mode: 'taxis', unitId: 'T-1', lat: 40.7, lon: -74,
    plate: 'ABC123', license_plate: 'XYZ789',
    driver: { name: 'Some One' }, driverName: 'Some One',
    passengers: [{ name: 'Rider One' }], passengerName: 'Rider One',
    vehicle: { vin: 'VINSECRET', plateNumber: 'QWE456' } };
  const popup = buildTransportPopup(dirty, 0);
  const text = JSON.stringify(popup);
  for (const secret of ['ABC123', 'XYZ789', 'Some One', 'Rider One',
    'VINSECRET', 'QWE456']) {
    if (text.includes(secret)) v.push(`private value leaked: ${secret}`);
  }
  if (popup.strippedFields.length !== 8) {
    v.push(`expected 8 stripped fields, got ${popup.strippedFields.length}`);
  }
  if (!('plate' in dirty) || !('passengers' in dirty)) {
    v.push('strip mutated the input record');
  }
  if (popup.rows.some(x => /plate|driver|passenger/i.test(x.label))) {
    v.push('popup has a plate/driver/passenger row');
  }

  /* Measured zeros are data; missing stays NO_DATA. */
  const stopped = buildTransportPopup({ mode: 'buses', unitId: 'B-2',
    lat: 0, lon: 0, speedKmh: 0, headingDeg: 0, observedAtMs: 1_000_000 },
    1_030_000);
  if (!stopped.fields.speed.startsWith('0 km/h')) v.push('measured 0 speed lost');
  if (!stopped.fields.heading.startsWith('0°')) v.push('measured 0 heading lost');
  if (stopped.fields.position !== '0.00000, 0.00000') v.push('0,0 fix lost');
  if (stopped.freshnessTruth !== 'LIVE') v.push('30s fix not LIVE');
  if (stopped.fields.operator !== NO_DATA) v.push('missing operator invented');

  /* Invalid fix / unknown speed unit / future time: NO_DATA. */
  const bad = buildTransportPopup({ mode: 'planes', unitId: 'X1',
    lat: 999, lon: -74, speed: 100, observedAtMs: 2_000_000 }, 1_000_000);
  if (bad.fields.position !== NO_DATA) v.push('invalid fix shown');
  if (bad.fields.speed !== NO_DATA) v.push('unitless speed guessed');
  if (bad.freshnessTruth !== 'NO_DATA' || bad.fields.age !== NO_DATA) {
    v.push('future observation time not NO_DATA');
  }
  return v;
}
