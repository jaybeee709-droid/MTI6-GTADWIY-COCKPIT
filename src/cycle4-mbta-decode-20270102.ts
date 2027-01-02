/* Lane D cycle4 (2027-01-02, base c6a8123): MBTA GTFS-RT vehicle
 * entity DECODE + trip/route JOIN model. Fixture-verified only.
 *
 * WHERE THIS SITS (repo-first, nothing rebuilt):
 * - netlify/functions/mti6-proxy-bart-mbta-gtfsrt.mjs (cycle3) is
 *   surface-only by design: it counts field-2 entities, reads the
 *   FeedHeader, and returns entitiesDecoded:false /
 *   positionsDecoded:false / canPaintObserved:false. Its MBTA
 *   vehiclePositions paintBlockedBy named three blockers:
 *   "protobuf entity decode not done", "static GTFS join not
 *   done", "dated gateway probe owed". This module resolves the
 *   first two AT MODEL LEVEL (decoder + join over a caller-
 *   supplied static index, proven on hand-built protobuf
 *   fixtures in scripts/cycle4-mbta-decode-20270102-test.mjs).
 *   It does NOT resolve the third, and it cannot unblock paint.
 * - src/cycle2-20270102.ts holds the dated direct-probe evidence:
 *   MBTA KEYLESS_CONNECTION_TESTED_DIRECT_OBSERVED_CANDIDATE,
 *   BART KEYLESS_CONNECTION_TESTED_DIRECT_PREDICTED. Direct
 *   evidence is not a gateway/preview probe.
 * - src/transport-live-layers.ts owns paint truth (feedCanPaint =
 *   KEYLESS_WIRED + OBSERVED_POSITION, normalizeVehicle strips
 *   plate/driver and refuses unknown feed/layer). Neither MBTA
 *   nor BART has an AGENCY_FEEDS row today, so a candidate record
 *   from here is refused there — correctly, until an integrator
 *   adds the row after the probe below. This module imports
 *   nothing and re-derives no paint truth.
 *
 * PAINT LAW (the point of this lane):
 * - Paint is BLOCKED until a dated gateway Deploy Preview probe
 *   of mbta.gtfsRt succeeds. The preview is still behind the 401
 *   deploy wall unauthenticated (never claim live), the gateway
 *   leg still returns no decoded entities, and no static GTFS
 *   index has been fetched/provenanced. paintDecision() therefore
 *   returns canPaintObserved:false unconditionally — even if a
 *   caller hands it claimed probe evidence. Unblocking is an
 *   integrator commit (gateway returns decoded rows or bytes,
 *   static index provenance recorded, AGENCY_FEEDS row added,
 *   dated probe recorded), never a runtime flag this model flips
 *   on trust. A model that can talk itself into painting is how
 *   fake-live happens.
 * - BART is PREDICTED-ONLY PERMANENTLY: no BART vehicle-positions
 *   feed exists (cycle2/cycle3 evidence), so BART can never paint
 *   observed, no matter what a future probe shows. A vehicle
 *   entity appearing in BART bytes is refused as unexpected,
 *   never relabelled observed.
 * - Observed vs predicted is per-entity truth, never upgraded:
 *   a VehiclePosition with a real Position is an
 *   OBSERVED_CANDIDATE_DECODED (candidate because unpainted and
 *   gateway-unprobed, decoded because the bytes were read here);
 *   a TripUpdate is PREDICTED_ARRIVAL forever, and joining one to
 *   a vehicle by trip_id attaches predictions to the vehicle
 *   without changing the vehicle's position truth, just as a
 *   TripUpdate with no vehicle never creates one. A vehicle
 *   entity with no Position is refused NO_POSITION — it is not
 *   a schedule-based paint, and no coordinate is invented for
 *   it. A CANCELED trip's vehicle entity is refused, not painted.
 *
 * DECODER LAW:
 * - Standard GTFS-RT (gtfs-realtime.proto) field numbers, listed
 *   in GTFS_RT_FIELD_MAP. Fixture-verified only: which optional
 *   fields MBTA actually populates, and its enum usage, stay
 *   UNVERIFIED until real bytes come through the gateway probe.
 * - Strict like the gateway surface walk: any truncation,
 *   overlong varint, bad wire type, invalid UTF-8, missing
 *   header, or oversize body makes the WHOLE feed NO_DATA with
 *   zero vehicles — never a partial decode presented as measured.
 *   Unknown fields are skipped by wire type (proto evolution is
 *   not corruption). Header-only feed = EMPTY_ANSWERED with a
 *   measured entityCount 0, not NO_DATA.
 * - Absent optional = null, never 0. A measured 0 (speed 0,
 *   direction 0, delay 0) stays 0. Presence is tracked per field
 *   because proto2 optionals distinguish absent from zero.
 * - Privacy: VehicleDescriptor.license_plate is counted as
 *   stripped and never returned (transport-live-layers law:
 *   public unit ids only, no plate/driver/person). Odometer is
 *   not surfaced. Strings are capped; lat/lon are range-checked;
 *   bearing is normalized only when reported (absent = null,
 *   never an invented north); speed converts m/s -> km/h only
 *   when reported and non-negative.
 * - Counts are parts that sum to entityCount: decoded vehicles +
 *   trip updates + alerts (counted, not decoded) + deleted +
 *   refused + deduped + truncated. Truncation by the entity cap
 *   is counted, never silent. Dedupe keeps the newest fix per
 *   public unit id (absent timestamp = oldest).
 * - No fetch, no keys, no polling, no retry anything: bytes and
 *   the static index arrive as plain data from the caller.
 *   CAN_EXECUTE=false. Never LIVE. */

export const CYCLE4_MBTA_DECODE_CAN_EXECUTE = false as const;
export const CYCLE4_MBTA_DECODE_DATE = '2027-01-02' as const;
export const MBTA_PAINT_STATE =
  'BLOCKED_UNTIL_GATEWAY_PREVIEW_PROBE' as const;
export const BART_PAINT_STATE = 'PREDICTED_ONLY_PERMANENT' as const;

/** Blockers that remain after this lane. The first two cycle3
 *  blockers (decode, join) are resolved at model level only;
 *  these are what still stand between a decoded candidate and
 *  paint. Order is the order an integrator clears them. */
export const MBTA_PAINT_BLOCKERS = [
  'dated gateway Deploy Preview probe of mbta.gtfsRt owed (preview still 401 deploy wall unauthenticated; never claim live)',
  'gateway leg is surface-only (entitiesDecoded:false, positionsDecoded:false): decoded rows or bytes do not reach the client yet',
  'static GTFS index not fetched or provenanced: join model takes a caller-supplied index, none is wired',
  'no MBTA row in AGENCY_FEEDS (transport-live-layers): normalizeVehicle/feedCanPaint refuse the candidate until an integrator adds it after the probe',
] as const;

export const BART_PAINT_BLOCKERS = [
  'no BART vehicle-positions feed exists; predicted arrivals can never paint observed (permanent)',
] as const;

/** Model-level resolution of the cycle3 blockers, stated so the
 *  integrator does not re-derive or overclaim it. */
export const CYCLE4_MODEL_RESOLVED = [
  'protobuf entity decode: model + fixtures (this module)',
  'static GTFS join: model over caller-supplied index + fixtures (this module)',
] as const;

/** gtfs-realtime.proto field numbers used here. Anything not
 *  listed is skipped by wire type, never guessed at. */
export const GTFS_RT_FIELD_MAP = {
  feedMessage: { header: 1, entity: 2 },
  feedHeader: { gtfsRealtimeVersion: 1, incrementality: 2, timestamp: 3 },
  feedEntity: { id: 1, isDeleted: 2, tripUpdate: 3, vehicle: 4, alert: 5 },
  tripDescriptor: { tripId: 1, routeId: 2, directionId: 3,
    startTime: 4, startDate: 5, scheduleRelationship: 6 },
  vehiclePosition: { trip: 1, position: 2, currentStopSequence: 3,
    currentStatus: 4, timestamp: 5, congestionLevel: 6, stopId: 7,
    vehicle: 8, occupancyStatus: 9 },
  position: { latitude: 1, longitude: 2, bearing: 3, odometer: 4, speed: 5 },
  vehicleDescriptor: { id: 1, label: 2, licensePlate: 3 },
  tripUpdate: { trip: 1, stopTimeUpdate: 2, vehicle: 3, timestamp: 4, delay: 5 },
  stopTimeUpdate: { stopSequence: 1, stopId: 2, arrival: 3,
    departure: 4, scheduleRelationship: 5 },
  stopTimeEvent: { delay: 1, time: 2, uncertainty: 3 },
} as const;

/** Same body ceiling as the gateway leg. */
export const MBTA_DECODE_MAX_BYTES = 3_000_000;
export const MBTA_DECODE_DEFAULT_MAX_ENTITIES = 5_000;
const MAX_STRING = 120;
const MAX_STOP_TIME_UPDATES = 200;

export type GtfsRtSource = 'mbta' | 'bart';
export type VehicleTruth = 'OBSERVED_CANDIDATE_DECODED';
export type PredictedTruth = 'PREDICTED_ARRIVAL';

export interface TripDescriptor {
  tripId: string | null;
  routeId: string | null;
  /** 0/1 as reported; absent or out-of-range stays null. */
  directionId: number | null;
  startTime: string | null;
  startDate: string | null;
  scheduleRelationship: string | null;
  scheduleRelationshipRaw: number | null;
}

export interface DecodedVehicle {
  entityId: string;
  /** Public unit id (VehicleDescriptor.id, else label, else the
   *  entity id). Never a plate/driver/person. */
  unitId: string;
  unitLabel: string | null;
  truth: VehicleTruth;
  canPaintObserved: false;
  lat: number;
  lon: number;
  /** Degrees clockwise from north, only when reported. */
  bearingDeg: number | null;
  speedKmh: number | null;
  /** Epoch seconds as reported; absent = null, never 0. */
  timestampSec: number | null;
  currentStatus: string | null;
  currentStopSequence: number | null;
  stopId: string | null;
  congestionLevel: string | null;
  occupancyStatus: string | null;
  trip: TripDescriptor | null;
  /** Fields present in the bytes but refused surface (privacy). */
  strippedFields: string[];
}

export interface StopTimePrediction {
  stopSequence: number | null;
  stopId: string | null;
  /** Epoch seconds, predicted. Absent = null; a delay alone is
   *  never turned into a time (no static stop time to add to). */
  arrivalTimeSec: number | null;
  arrivalDelaySec: number | null;
  departureTimeSec: number | null;
  departureDelaySec: number | null;
  scheduleRelationship: string | null;
  truth: PredictedTruth;
}

export interface DecodedTripUpdate {
  entityId: string;
  truth: PredictedTruth;
  canPaintObserved: false;
  trip: TripDescriptor | null;
  vehicleUnitId: string | null;
  timestampSec: number | null;
  delaySec: number | null;
  stopTimeUpdates: StopTimePrediction[];
  /** Stop-time updates past the per-trip cap, counted. */
  stopTimeUpdatesTruncated: number;
}

export type RefuseReason =
  | 'NO_POSITION' | 'INVALID_POSITION' | 'NO_UNIT_ID'
  | 'TRIP_CANCELED' | 'BART_NO_VEHICLE_FEED_UNEXPECTED_ENTITY'
  | 'ENTITY_WITHOUT_VEHICLE_OR_TRIP_UPDATE'
  | 'ENTITY_WITH_MULTIPLE_PAYLOADS';

export interface RefusedEntity { entityId: string | null; reason: RefuseReason }

export interface GtfsRtDecodeResult {
  state: 'DECODED' | 'EMPTY_ANSWERED' | 'NO_DATA';
  source: GtfsRtSource;
  /** Why NO_DATA, when it is. Absent data is named, not zeroed. */
  noDataReason: string | null;
  headerVersion: string | null;
  headerIncrementality: number | null;
  headerTimestampSec: number | null;
  headerTimestampIso: string | null;
  entityCount: number;
  vehicles: DecodedVehicle[];
  tripUpdates: DecodedTripUpdate[];
  /** Alert entities are counted, never decoded into positions. */
  alertCount: number;
  deletedCount: number;
  refused: RefusedEntity[];
  /** Older duplicate fixes for a unit already kept (newest wins). */
  dedupedCount: number;
  /** Entities past the cap, counted, never silently dropped. */
  truncatedCount: number;
  canPaintObserved: false;
  paintState: typeof MBTA_PAINT_STATE | typeof BART_PAINT_STATE;
  paintBlockedBy: readonly string[];
  attribution: string;
  licence: string;
}

/* ------------------------------------------------------------------ */
/* Bounded protobuf reader. Every failure returns null/false and     */
/* the caller turns it into whole-feed NO_DATA.                       */
/* ------------------------------------------------------------------ */

class Reader {
  i: number;
  /** Set when a string field is invalid UTF-8: malformed bytes,
   *  not an absent field. walk() fails the whole message. */
  malformed = false;
  constructor(readonly buf: Uint8Array, start: number,
    readonly end: number) { this.i = start; }
  varint(): bigint | null {
    let v = 0n, s = 0n;
    for (let n = 0; n < 10; n++) {
      if (this.i >= this.end) return null;
      const x = this.buf[this.i++];
      v |= BigInt(x & 127) << s;
      if (!(x & 128)) return v;
      s += 7n;
    }
    return null; // overlong
  }
  /** Length-delimited sub-reader; advances past the payload. */
  sub(): Reader | null {
    const len = this.varint();
    if (len === null || len > BigInt(this.end - this.i)) return null;
    const r = new Reader(this.buf, this.i, this.i + Number(len));
    this.i += Number(len);
    return r;
  }
  string(): string | null {
    const r = this.sub();
    if (!r) return null;
    try {
      const s = new TextDecoder('utf-8', { fatal: true })
        .decode(this.buf.subarray(r.i, r.end));
      const t = s.trim().slice(0, MAX_STRING);
      return t || null;
    } catch { this.malformed = true; return null; }
  }
  float32(): number | null {
    if (this.i + 4 > this.end) return null;
    const v = new DataView(this.buf.buffer, this.buf.byteOffset + this.i, 4)
      .getFloat32(0, true);
    this.i += 4;
    return v;
  }
  float64(): number | null {
    if (this.i + 8 > this.end) return null;
    const v = new DataView(this.buf.buffer, this.buf.byteOffset + this.i, 8)
      .getFloat64(0, true);
    this.i += 8;
    return v;
  }
  skip(wire: number): boolean {
    if (wire === 0) return this.varint() !== null;
    if (wire === 1) { this.i += 8; return this.i <= this.end; }
    if (wire === 5) { this.i += 4; return this.i <= this.end; }
    if (wire === 2) return this.sub() !== null;
    return false; // groups/reserved: malformed for GTFS-RT
  }
  /** Walk fields; handler returns false on malformed known field.
   *  Unknown fields are the handler's job to skip via skip(). */
  walk(handler: (field: number, wire: number, r: Reader) => boolean): boolean {
    while (this.i < this.end) {
      const key = this.varint();
      if (key === null) return false;
      const field = Number(key >> 3n), wire = Number(key & 7n);
      if (field < 1) return false;
      if (!handler(field, wire, this)) return false;
      if (this.malformed || this.i > this.end) return false;
    }
    return this.i === this.end;
  }
}

const int32 = (v: bigint): number => Number(BigInt.asIntN(32, v));
const uint = (v: bigint): number | null =>
  v >= 0n && v <= 9007199254740991n ? Number(v) : null;

const TRIP_SCHEDULE_REL = ['SCHEDULED', 'ADDED', 'UNSCHEDULED', 'CANCELED'];
const STOP_SCHEDULE_REL = ['SCHEDULED', 'SKIPPED', 'NO_DATA', 'UNSCHEDULED'];
const VEHICLE_STATUS = ['INCOMING_AT', 'STOPPED_AT', 'IN_TRANSIT_TO'];
const CONGESTION = ['UNKNOWN_CONGESTION_LEVEL', 'RUNNING_SMOOTHLY',
  'STOP_AND_GO', 'CONGESTION', 'SEVERE_CONGESTION'];
const OCCUPANCY = ['EMPTY', 'MANY_SEATS_AVAILABLE', 'FEW_SEATS_AVAILABLE',
  'STANDING_ROOM_ONLY', 'CRUSHED_STANDING_ROOM_ONLY', 'FULL',
  'NOT_ACCEPTING_PASSENGERS', 'NO_DATA_AVAILABLE', 'NOT_BOARDABLE'];

/** Enum label, or UNKNOWN_<n> for values newer than this model —
 *  the raw number is kept beside it, never mapped to a guess. */
const enumLabel = (table: string[], raw: number): string =>
  table[raw] ?? `UNKNOWN_${raw}`;

function decodeTripDescriptor(r: Reader): TripDescriptor | null {
  const trip: TripDescriptor = { tripId: null, routeId: null,
    directionId: null, startTime: null, startDate: null,
    scheduleRelationship: null, scheduleRelationshipRaw: null };
  const ok = r.walk((f, w, rd) => {
    if (w === 2 && (f === 1 || f === 2 || f === 4 || f === 5)) {
      const s = rd.string();
      if (f === 1) trip.tripId = s; else if (f === 2) trip.routeId = s;
      else if (f === 4) trip.startTime = s; else trip.startDate = s;
      return true;
    }
    if (w === 0 && (f === 3 || f === 6)) {
      const v = rd.varint(); if (v === null) return false;
      if (f === 3) { const d = uint(v); trip.directionId = d === 0 || d === 1 ? d : null; }
      else {
        trip.scheduleRelationshipRaw = int32(v);
        trip.scheduleRelationship =
          enumLabel(TRIP_SCHEDULE_REL, trip.scheduleRelationshipRaw);
      }
      return true;
    }
    return rd.skip(w);
  });
  return ok ? trip : null;
}

interface VehicleDescriptorParts {
  id: string | null; label: string | null; stripped: string[];
}

function decodeVehicleDescriptor(r: Reader): VehicleDescriptorParts | null {
  const out: VehicleDescriptorParts = { id: null, label: null, stripped: [] };
  const ok = r.walk((f, w, rd) => {
    if (w === 2 && (f === 1 || f === 2 || f === 3)) {
      const s = rd.string();
      if (f === 3) { if (s !== null) out.stripped.push('licensePlate'); }
      else if (f === 1) out.id = s; else out.label = s;
      return true;
    }
    return rd.skip(w);
  });
  return ok ? out : null;
}

type VehicleOutcome =
  | { kind: 'vehicle'; vehicle: DecodedVehicle }
  | { kind: 'refused'; reason: RefuseReason };

function decodeVehiclePosition(r: Reader, entityId: string,
  source: GtfsRtSource): VehicleOutcome | null {
  const tripBox: { v: TripDescriptor | null } = { v: null };
  let lat: number | null = null, lon: number | null = null;
  let bearing: number | null = null, speedMs: number | null = null;
  let hasPosition = false;
  let seq: number | null = null, status: string | null = null;
  let ts: number | null = null, congestion: string | null = null;
  let stopId: string | null = null, occupancy: string | null = null;
  const descBox: { v: VehicleDescriptorParts | null } = { v: null };
  const ok = r.walk((f, w, rd) => {
    if (f === 1 && w === 2) { const s = rd.sub(); if (!s) return false;
      tripBox.v = decodeTripDescriptor(s); return tripBox.v !== null; }
    if (f === 2 && w === 2) { const s = rd.sub(); if (!s) return false;
      hasPosition = true;
      return s.walk((pf, pw, pr) => {
        if (pw === 5 && ((pf >= 1 && pf <= 3) || pf === 5)) {
          const v = pr.float32(); if (v === null) return false;
          if (pf === 1) lat = v; else if (pf === 2) lon = v;
          else if (pf === 3) bearing = v; else speedMs = v;
          return true;
        }
        if (pf === 4 && pw === 1) return pr.float64() !== null; // odometer: read, never surfaced
        return pr.skip(pw);
      }); }
    if (f === 8 && w === 2) { const s = rd.sub(); if (!s) return false;
      descBox.v = decodeVehicleDescriptor(s); return descBox.v !== null; }
    if (f === 7 && w === 2) { stopId = rd.string(); return true; }
    if (w === 0 && [3, 4, 5, 6, 9].includes(f)) {
      const v = rd.varint(); if (v === null) return false;
      if (f === 3) seq = uint(v);
      else if (f === 4) status = enumLabel(VEHICLE_STATUS, int32(v));
      else if (f === 5) ts = uint(v);
      else if (f === 6) congestion = enumLabel(CONGESTION, int32(v));
      else occupancy = enumLabel(OCCUPANCY, int32(v));
      return true;
    }
    return rd.skip(w);
  });
  if (!ok) return null;
  if (source === 'bart')
    return { kind: 'refused', reason: 'BART_NO_VEHICLE_FEED_UNEXPECTED_ENTITY' };
  const trip = tripBox.v; const desc = descBox.v;
  if (trip?.scheduleRelationship === 'CANCELED')
    return { kind: 'refused', reason: 'TRIP_CANCELED' };
  if (!hasPosition || lat === null || lon === null)
    return { kind: 'refused', reason: 'NO_POSITION' };
  if (!Number.isFinite(lat) || !Number.isFinite(lon)
    || lat < -90 || lat > 90 || lon < -180 || lon > 180)
    return { kind: 'refused', reason: 'INVALID_POSITION' };
  const unitId = desc?.id ?? desc?.label ?? entityId;
  if (!unitId) return { kind: 'refused', reason: 'NO_UNIT_ID' };
  return { kind: 'vehicle', vehicle: {
    entityId, unitId, unitLabel: desc?.label ?? null,
    truth: 'OBSERVED_CANDIDATE_DECODED', canPaintObserved: false,
    lat, lon,
    bearingDeg: bearing !== null && Number.isFinite(bearing)
      ? ((bearing % 360) + 360) % 360 : null,
    speedKmh: speedMs !== null && Number.isFinite(speedMs) && speedMs >= 0
      ? speedMs * 3.6 : null,
    timestampSec: ts, currentStatus: status,
    currentStopSequence: seq, stopId,
    congestionLevel: congestion, occupancyStatus: occupancy,
    trip, strippedFields: desc?.stripped ?? [],
  } };
}

function decodeStopTimeEvent(r: Reader)
  : { delaySec: number | null; timeSec: number | null } | null {
  let delaySec: number | null = null, timeSec: number | null = null;
  const ok = r.walk((f, w, rd) => {
    if (w === 0 && (f === 1 || f === 2 || f === 3)) {
      const v = rd.varint(); if (v === null) return false;
      if (f === 1) delaySec = int32(v);
      else if (f === 2) timeSec = uint(v);
      return true; // uncertainty read, not surfaced as a time
    }
    return rd.skip(w);
  });
  return ok ? { delaySec, timeSec } : null;
}

function decodeTripUpdate(r: Reader, entityId: string): DecodedTripUpdate | null {
  let trip: TripDescriptor | null = null;
  let vehicleUnitId: string | null = null;
  let ts: number | null = null, delaySec: number | null = null;
  const updates: StopTimePrediction[] = [];
  let truncated = 0;
  const ok = r.walk((f, w, rd) => {
    if (f === 1 && w === 2) { const s = rd.sub(); if (!s) return false;
      trip = decodeTripDescriptor(s); return trip !== null; }
    if (f === 3 && w === 2) { const s = rd.sub(); if (!s) return false;
      const d = decodeVehicleDescriptor(s); if (!d) return false;
      vehicleUnitId = d.id ?? d.label; return true; }
    if (f === 2 && w === 2) { const s = rd.sub(); if (!s) return false;
      const u: StopTimePrediction = { stopSequence: null, stopId: null,
        arrivalTimeSec: null, arrivalDelaySec: null,
        departureTimeSec: null, departureDelaySec: null,
        scheduleRelationship: null, truth: 'PREDICTED_ARRIVAL' };
      const inner = s.walk((sf, sw, sr) => {
        if (sf === 1 && sw === 0) { const v = sr.varint();
          if (v === null) return false; u.stopSequence = uint(v); return true; }
        if (sf === 2 && sw === 2) { u.stopId = sr.string(); return true; }
        if ((sf === 3 || sf === 4) && sw === 2) { const e = sr.sub();
          if (!e) return false; const ev = decodeStopTimeEvent(e);
          if (!ev) return false;
          if (sf === 3) { u.arrivalTimeSec = ev.timeSec; u.arrivalDelaySec = ev.delaySec; }
          else { u.departureTimeSec = ev.timeSec; u.departureDelaySec = ev.delaySec; }
          return true; }
        if (sf === 5 && sw === 0) { const v = sr.varint();
          if (v === null) return false;
          u.scheduleRelationship = enumLabel(STOP_SCHEDULE_REL, int32(v));
          return true; }
        return sr.skip(sw);
      });
      if (!inner) return false;
      if (updates.length < MAX_STOP_TIME_UPDATES) updates.push(u);
      else truncated++;
      return true; }
    if (w === 0 && (f === 4 || f === 5)) {
      const v = rd.varint(); if (v === null) return false;
      if (f === 4) ts = uint(v); else delaySec = int32(v);
      return true;
    }
    return rd.skip(w);
  });
  if (!ok) return null;
  return { entityId, truth: 'PREDICTED_ARRIVAL', canPaintObserved: false,
    trip, vehicleUnitId, timestampSec: ts, delaySec,
    stopTimeUpdates: updates, stopTimeUpdatesTruncated: truncated };
}

const SOURCE_META: Record<GtfsRtSource,
  { attribution: string; licence: string }> = {
  mbta: { attribution: 'MassDOT / MBTA',
    licence: 'MassDOT Developers License Agreement; must acknowledge MassDOT; no logos/trademarks' },
  bart: { attribution: 'BART',
    licence: 'BART Developer License Agreement; attribution requested; no logo/map/trademarks' },
};

/** Decode one GTFS-RT FeedMessage (VehiclePositions and/or
 *  TripUpdates entities) from caller-supplied bytes. Pure: no
 *  fetch, no clock, no state. Malformed bytes are whole-feed
 *  NO_DATA with zero vehicles, never a partial decode. */
export function decodeGtfsRtFeed(bytes: Uint8Array, source: GtfsRtSource,
  opts: { maxEntities?: number } = {}): GtfsRtDecodeResult {
  const meta = SOURCE_META[source] ?? SOURCE_META.mbta;
  const base: GtfsRtDecodeResult = {
    state: 'NO_DATA', source, noDataReason: null,
    headerVersion: null, headerIncrementality: null,
    headerTimestampSec: null, headerTimestampIso: null,
    entityCount: 0, vehicles: [], tripUpdates: [], alertCount: 0,
    deletedCount: 0, refused: [], dedupedCount: 0, truncatedCount: 0,
    canPaintObserved: false,
    paintState: source === 'bart' ? BART_PAINT_STATE : MBTA_PAINT_STATE,
    paintBlockedBy: source === 'bart' ? BART_PAINT_BLOCKERS : MBTA_PAINT_BLOCKERS,
    attribution: meta.attribution, licence: meta.licence,
  };
  const noData = (reason: string): GtfsRtDecodeResult =>
    ({ ...base, noDataReason: reason });
  if (source !== 'mbta' && source !== 'bart')
    return noData('unknown source; NO_DATA, nothing decoded');
  if (!(bytes instanceof Uint8Array) || bytes.length === 0)
    return noData('empty body; NO_DATA, nothing decoded');
  if (bytes.length > MBTA_DECODE_MAX_BYTES)
    return noData(`body over ${MBTA_DECODE_MAX_BYTES} bytes; NO_DATA, nothing decoded`);
  const maxEntities = typeof opts.maxEntities === 'number'
    && Number.isFinite(opts.maxEntities) && opts.maxEntities >= 0
    ? Math.floor(opts.maxEntities) : MBTA_DECODE_DEFAULT_MAX_ENTITIES;

  const headerBox: { v: { version: string | null;
    incrementality: number | null; timestampSec: number | null } | null }
    = { v: null };
  const vehiclesByUnit = new Map<string, DecodedVehicle>();
  const tripUpdates: DecodedTripUpdate[] = [];
  const refused: RefusedEntity[] = [];
  let entityCount = 0, alertCount = 0, deletedCount = 0;
  let dedupedCount = 0, truncatedCount = 0;

  const top = new Reader(bytes, 0, bytes.length);
  const ok = top.walk((f, w, rd) => {
    if (f === 1 && w === 2) {
      const s = rd.sub(); if (!s) return false;
      const h = { version: null as string | null,
        incrementality: null as number | null,
        timestampSec: null as number | null };
      const inner = s.walk((hf, hw, hr) => {
        if (hf === 1 && hw === 2) { h.version = hr.string(); return true; }
        if ((hf === 2 || hf === 3) && hw === 0) {
          const v = hr.varint(); if (v === null) return false;
          if (hf === 2) h.incrementality = uint(v);
          else h.timestampSec = uint(v);
          return true;
        }
        return hr.skip(hw);
      });
      if (!inner) return false;
      headerBox.v = h;
      return true;
    }
    if (f === 2 && w === 2) {
      const s = rd.sub(); if (!s) return false;
      entityCount++;
      if (entityCount > maxEntities) { truncatedCount++; return true; }
      let entityId: string | null = null, isDeleted = false;
      let vehicle: VehicleOutcome | null = null;
      let tripUpdate: DecodedTripUpdate | null = null;
      let sawAlert = false, sawVehicle = false, sawTripUpdate = false;
      /* Entity id may arrive after the payload fields, so payload
       * sub-readers are captured and decoded after the walk. */
      let vehicleBytes: Reader | null = null;
      let tripUpdateBytes: Reader | null = null;
      const inner = s.walk((ef, ew, er) => {
        if (ef === 1 && ew === 2) { entityId = er.string(); return true; }
        if (ef === 2 && ew === 0) { const v = er.varint();
          if (v === null) return false; isDeleted = v !== 0n; return true; }
        if (ef === 4 && ew === 2) { vehicleBytes = er.sub();
          sawVehicle = true; return vehicleBytes !== null; }
        if (ef === 3 && ew === 2) { tripUpdateBytes = er.sub();
          sawTripUpdate = true; return tripUpdateBytes !== null; }
        if (ef === 5 && ew === 2) { sawAlert = true; return er.skip(ew); }
        return er.skip(ew);
      });
      if (!inner) return false;
      if (isDeleted) { deletedCount++; return true; }
      const payloads = [sawVehicle, sawTripUpdate, sawAlert]
        .filter(Boolean).length;
      if (payloads > 1) {
        refused.push({ entityId, reason: 'ENTITY_WITH_MULTIPLE_PAYLOADS' });
        return true;
      }
      if (sawAlert) { alertCount++; return true; }
      if (sawVehicle && vehicleBytes) {
        vehicle = decodeVehiclePosition(vehicleBytes, entityId ?? '', source);
        if (!vehicle) return false;
        if (vehicle.kind === 'refused') {
          refused.push({ entityId, reason: vehicle.reason });
          return true;
        }
        const prev = vehiclesByUnit.get(vehicle.vehicle.unitId);
        if (prev) {
          dedupedCount++;
          const prevTs = prev.timestampSec ?? -1;
          const nextTs = vehicle.vehicle.timestampSec ?? -1;
          if (nextTs >= prevTs) vehiclesByUnit.set(vehicle.vehicle.unitId, vehicle.vehicle);
        } else vehiclesByUnit.set(vehicle.vehicle.unitId, vehicle.vehicle);
        return true;
      }
      if (sawTripUpdate && tripUpdateBytes) {
        tripUpdate = decodeTripUpdate(tripUpdateBytes, entityId ?? '');
        if (!tripUpdate) return false;
        tripUpdates.push(tripUpdate);
        return true;
      }
      refused.push({ entityId, reason: 'ENTITY_WITHOUT_VEHICLE_OR_TRIP_UPDATE' });
      return true;
    }
    return rd.skip(w);
  });
  const header = headerBox.v;
  if (!ok || !header)
    return noData('shape mismatch (malformed or headerless protobuf); NO_DATA, no partial decode');
  const ts = header.timestampSec;
  return { ...base,
    state: entityCount > 0 ? 'DECODED' : 'EMPTY_ANSWERED',
    headerVersion: header.version,
    headerIncrementality: header.incrementality,
    headerTimestampSec: ts,
    headerTimestampIso: ts !== null && ts > 0 && ts < 4102444800
      ? new Date(ts * 1000).toISOString() : null,
    entityCount,
    vehicles: [...vehiclesByUnit.values()],
    tripUpdates, alertCount, deletedCount, refused,
    dedupedCount, truncatedCount };
}

/* ------------------------------------------------------------------ */
/* Freshness: age from the vehicle's own reported timestamp only,    */
/* mirroring transport-live-layers bands. A future fix beyond clock   */
/* skew is NO_DATA, never fresh. This labels a candidate; it does     */
/* not make anything paintable or "live".                             */
/* ------------------------------------------------------------------ */

export const MBTA_DECODE_CLOCK_SKEW_SEC = 60;

export function vehicleFreshnessBand(v: DecodedVehicle, nowMs: number)
  : { band: 'FRESH' | 'DELAYED' | 'STALE' | 'NO_DATA'; ageSec: number | null } {
  if (v.timestampSec === null || !Number.isFinite(nowMs))
    return { band: 'NO_DATA', ageSec: null };
  const ageSec = nowMs / 1000 - v.timestampSec;
  if (ageSec < -MBTA_DECODE_CLOCK_SKEW_SEC)
    return { band: 'NO_DATA', ageSec: null };
  const age = Math.max(0, ageSec);
  return { band: age <= 60 ? 'FRESH' : age <= 300 ? 'DELAYED' : 'STALE',
    ageSec: age };
}

/* ------------------------------------------------------------------ */
/* Static GTFS join. The index is caller-supplied plain data (the     */
/* integrator fetches/provenances the real MBTA static GTFS later);   */
/* this module fetches nothing and invents no route/trip names.       */
/* ------------------------------------------------------------------ */

export interface StaticTripRow {
  tripId: string; routeId: string;
  directionId?: number | null; headsign?: string | null;
  serviceId?: string | null;
}
export interface StaticRouteRow {
  routeId: string; shortName?: string | null;
  longName?: string | null;
  /** GTFS route_type: 0 tram, 1 subway, 2 rail, 3 bus, 4 ferry. */
  routeType?: number | null;
}
export interface StaticStopRow {
  stopId: string; name?: string | null;
  lat?: number | null; lon?: number | null;
}
export interface StaticGtfsIndex {
  trips: Record<string, StaticTripRow>;
  routes: Record<string, StaticRouteRow>;
  stops: Record<string, StaticStopRow>;
  /** Rows refused while building (blank ids, conflicting dupes). */
  refusedRows: number;
  conflictingTripIds: string[];
}

const clean = (v: unknown): string | null =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, MAX_STRING) : null;

/** Build an index from static rows. A trip_id seen twice with
 *  different route_ids is a conflict: the trip is excluded from
 *  the index (joining it would be a coin flip) and counted.
 *  Identical duplicates are harmless and kept once. */
export function buildStaticGtfsIndex(input: {
  trips?: StaticTripRow[]; routes?: StaticRouteRow[]; stops?: StaticStopRow[];
}): StaticGtfsIndex {
  const index: StaticGtfsIndex = { trips: {}, routes: {}, stops: {},
    refusedRows: 0, conflictingTripIds: [] };
  const conflicted = new Set<string>();
  for (const row of input.trips ?? []) {
    const tripId = clean(row?.tripId), routeId = clean(row?.routeId);
    if (!tripId || !routeId) { index.refusedRows++; continue; }
    const prev = index.trips[tripId];
    if (prev && prev.routeId !== routeId) {
      delete index.trips[tripId];
      if (!conflicted.has(tripId)) {
        conflicted.add(tripId);
        index.conflictingTripIds.push(tripId);
      }
      index.refusedRows++;
      continue;
    }
    if (!prev) index.trips[tripId] = { tripId, routeId,
      directionId: row.directionId === 0 || row.directionId === 1
        ? row.directionId : null,
      headsign: clean(row.headsign), serviceId: clean(row.serviceId) };
  }
  for (const row of input.routes ?? []) {
    const routeId = clean(row?.routeId);
    if (!routeId) { index.refusedRows++; continue; }
    if (!index.routes[routeId]) index.routes[routeId] = { routeId,
      shortName: clean(row.shortName), longName: clean(row.longName),
      routeType: typeof row.routeType === 'number'
        && Number.isInteger(row.routeType) && row.routeType >= 0
        ? row.routeType : null };
  }
  for (const row of input.stops ?? []) {
    const stopId = clean(row?.stopId);
    if (!stopId) { index.refusedRows++; continue; }
    if (!index.stops[stopId]) index.stops[stopId] = { stopId,
      name: clean(row.name),
      lat: typeof row.lat === 'number' && Number.isFinite(row.lat)
        && row.lat >= -90 && row.lat <= 90 ? row.lat : null,
      lon: typeof row.lon === 'number' && Number.isFinite(row.lon)
        && row.lon >= -180 && row.lon <= 180 ? row.lon : null };
  }
  return index;
}

export type JoinState =
  | 'JOINED_TRIP_ROUTE' | 'JOINED_ROUTE_ONLY'
  | 'UNJOINED_NO_STATIC_INDEX' | 'UNJOINED_TRIP_NOT_IN_STATIC'
  | 'UNJOINED_NO_TRIP_ID' | 'ROUTE_MISMATCH';

export interface JoinedVehicle {
  vehicle: DecodedVehicle;
  joinState: JoinState;
  /** Static route row when joined; null when unjoined/mismatch.
   *  A route name is never invented for an unjoined vehicle —
   *  routeLabel falls back to the reported route_id or NO_DATA. */
  route: StaticRouteRow | null;
  routeLabel: string;
  headsign: string | null;
  /** Reported (RT) vs static route ids, both shown on mismatch. */
  reportedRouteId: string | null;
  staticRouteId: string | null;
  stopName: string | null;
  /** Predictions joined by trip_id. Attaching them never changes
   *  the vehicle's OBSERVED_CANDIDATE_DECODED truth. */
  predictions: StopTimePrediction[];
  predictionTruth: PredictedTruth | null;
  canPaintObserved: false;
}

/** Join decoded vehicles to trip/route (and optionally their
 *  TripUpdate predictions). Pure; index may be null, which is an
 *  honest UNJOINED state, not a failure and not a guess. */
export function joinVehicles(vehicles: DecodedVehicle[],
  index: StaticGtfsIndex | null,
  tripUpdates: DecodedTripUpdate[] = []): JoinedVehicle[] {
  const predictionsByTrip = new Map<string, StopTimePrediction[]>();
  for (const tu of tripUpdates) {
    const tripId = tu.trip?.tripId;
    if (!tripId) continue;
    const list = predictionsByTrip.get(tripId) ?? [];
    list.push(...tu.stopTimeUpdates);
    predictionsByTrip.set(tripId, list);
  }
  return vehicles.map((vehicle) => {
    const tripId = vehicle.trip?.tripId ?? null;
    const reportedRouteId = vehicle.trip?.routeId ?? null;
    const predictions = tripId ? predictionsByTrip.get(tripId) ?? [] : [];
    const out: JoinedVehicle = { vehicle, joinState: 'UNJOINED_NO_STATIC_INDEX',
      route: null, routeLabel: reportedRouteId ?? 'NO_DATA',
      headsign: null, reportedRouteId, staticRouteId: null,
      stopName: vehicle.stopId && index?.stops[vehicle.stopId]
        ? index.stops[vehicle.stopId].name ?? null : null,
      predictions,
      predictionTruth: predictions.length ? 'PREDICTED_ARRIVAL' : null,
      canPaintObserved: false };
    if (!index) return out;
    if (!tripId) {
      /* No trip to join, but a reported route_id may still resolve
       * to a route row — labelled route-only, never trip-joined. */
      const route = reportedRouteId ? index.routes[reportedRouteId] : undefined;
      if (route) {
        out.joinState = 'JOINED_ROUTE_ONLY';
        out.route = route;
        out.staticRouteId = route.routeId;
        out.routeLabel = route.shortName ?? route.longName ?? route.routeId;
      } else out.joinState = 'UNJOINED_NO_TRIP_ID';
      return out;
    }
    const staticTrip = index.trips[tripId];
    if (!staticTrip) {
      const route = reportedRouteId ? index.routes[reportedRouteId] : undefined;
      if (route) {
        out.joinState = 'JOINED_ROUTE_ONLY';
        out.route = route;
        out.staticRouteId = route.routeId;
        out.routeLabel = route.shortName ?? route.longName ?? route.routeId;
      } else out.joinState = 'UNJOINED_TRIP_NOT_IN_STATIC';
      return out;
    }
    out.staticRouteId = staticTrip.routeId;
    out.headsign = staticTrip.headsign ?? null;
    if (reportedRouteId && reportedRouteId !== staticTrip.routeId) {
      /* RT and static disagree: show both ids, trust neither
       * silently, paint nothing (paint is blocked anyway). */
      out.joinState = 'ROUTE_MISMATCH';
      out.routeLabel = 'NO_DATA';
      return out;
    }
    const route = index.routes[staticTrip.routeId];
    out.joinState = 'JOINED_TRIP_ROUTE';
    out.route = route ?? null;
    out.routeLabel = route?.shortName ?? route?.longName
      ?? staticTrip.routeId;
    return out;
  });
}

/** GTFS route_type -> transport layer. Unknown/absent route_type
 *  is null: the layer is never guessed from a route_id string
 *  ("Red" is not evidence a vehicle is a train). */
export function layerForRouteType(routeType: number | null | undefined)
  : 'trains' | 'buses' | 'ferry' | null {
  if (routeType === 0 || routeType === 1 || routeType === 2) return 'trains';
  if (routeType === 3) return 'buses';
  if (routeType === 4) return 'ferry';
  return null;
}

/** Candidate record in normalizeVehicle's raw shape, for the day
 *  an integrator adds the MBTA AGENCY_FEEDS row after the probe.
 *  Today normalizeVehicle refuses it (unknown feed 'mbta-gtfs-rt',
 *  and layer null when route_type is unknown) — that refusal is
 *  the paint block working, pinned by this lane's test. */
export function toTransportCandidate(joined: JoinedVehicle): {
  layer: string | null; feedId: string; unitId: string;
  operator: string; route: string | null; vehicleType: null;
  lat: number; lon: number; speed: number | null; speedUnit: 'kmh';
  headingDeg: number | null; nextStop: string | null;
  destination: string | null; observedAtMs: number | null;
  candidateOnly: true; canPaintObserved: false;
} {
  const v = joined.vehicle;
  return {
    layer: layerForRouteType(joined.route?.routeType),
    feedId: 'mbta-gtfs-rt',
    unitId: v.unitId,
    operator: 'MBTA',
    route: joined.routeLabel === 'NO_DATA' ? null : joined.routeLabel,
    vehicleType: null,
    lat: v.lat, lon: v.lon,
    speed: v.speedKmh, speedUnit: 'kmh',
    headingDeg: v.bearingDeg,
    nextStop: joined.stopName,
    destination: joined.headsign,
    observedAtMs: v.timestampSec === null ? null : v.timestampSec * 1000,
    candidateOnly: true, canPaintObserved: false,
  };
}

/* ------------------------------------------------------------------ */
/* Paint decision + plain-words label.                                */
/* ------------------------------------------------------------------ */

/** Always blocked in this module, by design. `claimedProbe` is
 *  accepted so callers can pass what they believe they have; it
 *  changes nothing — unblocking requires the dated probe recorded
 *  in repo plus the integrator wiring in MBTA_PAINT_BLOCKERS,
 *  after which this function is replaced, not flag-flipped.
 *  BART is permanent regardless of any probe. */
export function paintDecision(source: GtfsRtSource,
  _claimedProbe?: unknown): {
  canPaintObserved: false;
  state: typeof MBTA_PAINT_STATE | typeof BART_PAINT_STATE;
  blockers: readonly string[];
  note: string;
} {
  if (source === 'bart') return { canPaintObserved: false,
    state: BART_PAINT_STATE, blockers: BART_PAINT_BLOCKERS,
    note: 'BART is predicted-only permanently: no vehicle-positions feed exists, so no probe can ever unblock observed paint.' };
  return { canPaintObserved: false, state: MBTA_PAINT_STATE,
    blockers: MBTA_PAINT_BLOCKERS,
    note: 'MBTA decode+join model is fixture-verified; paint stays BLOCKED until the dated gateway Deploy Preview probe and integrator wiring land. Claimed probe evidence passed at runtime does not unblock paint.' };
}

export function decodeSummaryLabel(r: GtfsRtDecodeResult): string {
  if (r.state === 'NO_DATA')
    return `${r.source.toUpperCase()} GTFS-RT: NO_DATA (${r.noDataReason ?? 'no reason recorded'}); nothing painted.`;
  if (r.state === 'EMPTY_ANSWERED')
    return `${r.source.toUpperCase()} GTFS-RT: feed answered with 0 entities (measured, not NO_DATA); nothing painted.`;
  const paint = r.source === 'bart'
    ? 'BART predicted-only permanently, never observed paint'
    : 'paint BLOCKED until gateway preview probe';
  return `${r.source.toUpperCase()} GTFS-RT decoded: ${r.vehicles.length} observed candidate(s), `
    + `${r.tripUpdates.length} predicted trip update(s), ${r.refused.length} refused, `
    + `${r.alertCount} alert(s) counted; ${paint}; not live.`;
}

/** Parts-sum audit: every counted entity is exactly one of
 *  decoded vehicle / trip update / alert / deleted / refused /
 *  deduped / truncated. Integrator and tests check this instead
 *  of trusting the counts. */
export function decodeCountsSum(r: GtfsRtDecodeResult): boolean {
  return r.entityCount === r.vehicles.length + r.tripUpdates.length
    + r.alertCount + r.deletedCount + r.refused.length
    + r.dedupedCount + r.truncatedCount;
}
