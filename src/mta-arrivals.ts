/* Lane B (2027-01-02): MTA GTFS-RT TripUpdate decode -> predicted
 * arrivals board model. Pure wire-format protobuf, no deps.
 *
 * WHERE THIS SITS (repo-first, nothing rebuilt, no shared edits):
 * - netlify/functions/mti6-proxy-universal.mjs action mta.gtfsRt is
 *   surface-only today (verified 2027-01-02): it fetches the keyless
 *   subway/LIRR/Metro-North protobuf, measures byte length, and
 *   returns state PREDICTED with NO bytes/base64 in the envelope.
 *   The matrix row (src/api-full-hookup-matrix.ts, mta) is WKU:
 *   "arrivals PREDICTED, bus leg unverified/omitted", dated probe
 *   still owed. This module is the client-side decoder for when an
 *   integrator surfaces the feed bytes (it accepts Uint8Array,
 *   ArrayBuffer, or a base64 string); it does not fetch, does not
 *   unblock anything, and claims no connection test. Fixture-
 *   verified only (scripts/mta-arrivals-test.mjs hand-encodes
 *   protobuf bytes); which optional fields MTA actually populates
 *   stays UNVERIFIED until real bytes arrive through the gateway.
 *
 * PREDICTED-ONLY LAW (the point of this lane):
 * - Only TripUpdate stop_time_update arrival/departure predictions
 *   are decoded. FeedEntity.vehicle (VehiclePosition, field 4) is
 *   counted as dropped and its bytes are skipped by length without
 *   ever being read: no latitude/longitude/bearing/speed/odometer
 *   can reach the board, because no code path parses them.
 *   assertNoPositions() re-checks the finished board recursively
 *   and decode runs it before returning; a board that somehow
 *   carried a position key becomes NO_DATA, never a paint.
 * - temporal is 'PREDICTED' on every board and row. Never LIVE,
 *   never observed, never a vehicle on a map.
 * - Absent optional = null, never 0. A measured delay 0 stays 0.
 * - Empty input, garbage bytes, bad base64, truncation, bad wire
 *   type, invalid UTF-8, missing header, oversize body, or a
 *   well-formed feed with zero usable arrivals all yield state
 *   NO_DATA with zero rows and a named reason — never a partial
 *   decode presented as measured, never an invented arrival.
 *   Unknown fields (incl. NYCT extensions) are skipped by wire
 *   type; proto evolution is not corruption.
 * - SKIPPED / NO_DATA schedule_relationship stop updates and rows
 *   with no stop_id or no arrival/departure event are excluded
 *   from the board and counted, never silently dropped.
 * - MTA Bus is NOT wired: keyless bus path unverified/omitted per
 *   the matrix row. MTA_BUS_TAP_QUEUE_ROW exports it as a faded,
 *   inert tap-queue row for the integrator; nothing here fetches
 *   or unlocks it.
 * - No fetch, no keys, no polling. CAN_EXECUTE=false. */

export const MTA_ARRIVALS_CAN_EXECUTE = false as const;
export const MTA_ARRIVALS_DATE = '2027-01-02' as const;
export const MTA_ARRIVALS_TEMPORAL = 'PREDICTED' as const;

/** Feed ids the gateway mta.gtfsRt leg accepts today (mirrored so
 *  a board can name its feed; bus is deliberately absent). */
export const MTA_GTFS_RT_FEED_IDS = [
  'subway-1234567', 'subway-ace', 'subway-bdfm', 'subway-g',
  'subway-jz', 'subway-nqrw', 'subway-l', 'subway-si',
  'lirr', 'metro-north',
] as const;
export type MtaGtfsRtFeedId = (typeof MTA_GTFS_RT_FEED_IDS)[number];

/** MTA Bus: faded tap-queue row. Inert until the owner taps the
 *  unlock step; this export is data for the integrator, not a leg. */
export const MTA_BUS_TAP_QUEUE_ROW = {
  id: 'mta-bus-gtfs-rt',
  provider: 'MTA Bus GTFS Realtime',
  state: 'FADED',
  queue: 'TAP_QUEUE',
  wired: false,
  inert: true,
  temporal: 'PREDICTED',
  positions: 'NEVER',
  reason:
    'Bus leg unverified/omitted (matrix mta row, WKU): gateway ' +
    'mta.gtfsRt carries subway/LIRR/Metro-North only, keyless bus ' +
    'path not verified.',
  unlock:
    'Owner tap: verify a keyless MTA Bus feed path, or sign up ' +
    'for an MTA Bus API key (his hands, secure box), then a ' +
    'dated probe before any row brightens.',
  datedLabel:
    `MTA Bus arrivals FADED/tap-queue as of ${MTA_ARRIVALS_DATE}; ` +
    'predicted-only if ever wired, never positions.',
  execution: 'DISABLED',
} as const;

/** gtfs-realtime.proto field numbers used here. Anything not
 *  listed is skipped by wire type, never guessed at. Note entity
 *  field 4 (vehicle) is listed only so it can be dropped. */
export const MTA_GTFS_RT_FIELD_MAP = {
  feedMessage: { header: 1, entity: 2 },
  feedHeader: { version: 1, incrementality: 2, timestamp: 3 },
  feedEntity: { id: 1, isDeleted: 2, tripUpdate: 3, vehicle: 4, alert: 5 },
  tripUpdate: { trip: 1, stopTimeUpdate: 2, vehicle: 3, timestamp: 4, delay: 5 },
  tripDescriptor: {
    tripId: 1, routeId: 2, directionId: 3,
    startTime: 4, startDate: 5, scheduleRelationship: 6,
  },
  stopTimeUpdate: {
    stopSequence: 1, stopId: 2, arrival: 3, departure: 4,
    scheduleRelationship: 5,
  },
  stopTimeEvent: { delay: 1, time: 2, uncertainty: 3 },
} as const;

export type MtaArrivalsState = 'PREDICTED' | 'NO_DATA';
export type MtaArrivalsNoDataReason =
  | 'EMPTY_INPUT' | 'INVALID_BASE64' | 'OVERSIZE' | 'MALFORMED'
  | 'MISSING_HEADER' | 'EMPTY_FEED' | 'NO_USABLE_ARRIVALS'
  | 'POSITION_LEAK_REFUSED';

export interface MtaStopTimeEvent {
  /** Epoch seconds, or null when the feed gave delay only. */
  timeEpochSec: number | null;
  /** Seconds vs schedule (negative = early), null when absent. */
  delaySec: number | null;
  uncertaintySec: number | null;
}

export interface MtaArrivalRow {
  entityId: string | null;
  tripId: string | null;
  routeId: string | null;
  directionId: number | null;
  stopId: string;
  stopSequence: number | null;
  /** 0 SCHEDULED, 3 UNSCHEDULED, null absent. 1/2 never emitted. */
  scheduleRelationship: number | null;
  arrival: MtaStopTimeEvent | null;
  departure: MtaStopTimeEvent | null;
  /** arrival.time ?? departure.time; null = delay-only prediction. */
  predictedEpochSec: number | null;
  /** arrival.delay ?? departure.delay. */
  delaySec: number | null;
  /** predicted - reference (header ts or caller now); null if
   *  either side is unknown. Negative = already due/past. */
  secondsUntil: number | null;
  temporal: 'PREDICTED';
}

export interface MtaArrivalsCounts {
  entityCount: number;
  tripUpdateCount: number;
  stopTimeUpdatesSeen: number;
  arrivalsEmitted: number;
  truncatedArrivals: number;
  vehiclePositionsDropped: number;
  alertsSkipped: number;
  deletedSkipped: number;
  skippedNoStopId: number;
  skippedNoEvent: number;
  skippedScheduleRelationship: number;
}

export interface MtaArrivalsBoard {
  state: MtaArrivalsState;
  reason: MtaArrivalsNoDataReason | null;
  reasonDetail: string | null;
  feedId: string | null;
  feedVersion: string | null;
  feedTimestampEpochSec: number | null;
  temporal: 'PREDICTED';
  /** Always 0: this decoder has no position code path. */
  positionsEmitted: 0;
  rows: MtaArrivalRow[];
  counts: MtaArrivalsCounts;
  /** Dated human label; PREDICTED named, live never claimed. */
  label: string;
  execution: 'DISABLED';
}

export interface MtaArrivalsOptions {
  feedId?: string;
  /** Reference "now" for secondsUntil; defaults to header ts. */
  nowEpochSec?: number;
  maxArrivals?: number;
}

const MAX_FEED_BYTES = 16 * 1024 * 1024;
const MAX_STRING_CHARS = 512;
const DEFAULT_MAX_ARRIVALS = 1000;
/** Plausible epoch window for a predicted time (2000..2100). */
const MIN_EPOCH_SEC = 946684800;
const MAX_EPOCH_SEC = 4102444800;

const POSITION_KEYS = new Set([
  'lat', 'lon', 'lng', 'latitude', 'longitude', 'position',
  'bearing', 'speed', 'odometer', 'coordinates', 'heading',
]);

/** Recursive guard: throws if any position-shaped key appears
 *  anywhere in the value. Exported so callers/tests can assert. */
export function assertNoPositions(value: unknown, path = 'board'): void {
  if (Array.isArray(value)) {
    value.forEach((v, i) => assertNoPositions(v, `${path}[${i}]`));
    return;
  }
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (POSITION_KEYS.has(k.toLowerCase())) {
        throw new Error(`position key "${k}" at ${path} refused`);
      }
      assertNoPositions(v, `${path}.${k}`);
    }
  }
}

/* ---------- pure protobuf wire reader (no deps) ---------- */

class DecodeError extends Error {
  reason: MtaArrivalsNoDataReason;
  constructor(reason: MtaArrivalsNoDataReason, detail: string) {
    super(detail);
    this.reason = reason;
  }
}

class Reader {
  pos: number;
  constructor(
    private bytes: Uint8Array,
    start: number,
    private end: number,
  ) { this.pos = start; }

  get done(): boolean { return this.pos >= this.end; }

  varint(): bigint {
    let result = 0n;
    for (let i = 0; i < 10; i++) {
      if (this.pos >= this.end) {
        throw new DecodeError('MALFORMED', 'truncated varint');
      }
      const b = this.bytes[this.pos++];
      result |= BigInt(b & 0x7f) << BigInt(7 * i);
      if ((b & 0x80) === 0) return result;
    }
    throw new DecodeError('MALFORMED', 'overlong varint (>10 bytes)');
  }

  tag(): { field: number; wire: number } {
    const t = this.varint();
    const field = Number(t >> 3n);
    const wire = Number(t & 7n);
    if (field <= 0) throw new DecodeError('MALFORMED', 'field number 0');
    if (wire !== 0 && wire !== 1 && wire !== 2 && wire !== 5) {
      throw new DecodeError('MALFORMED', `unsupported wire type ${wire}`);
    }
    return { field, wire };
  }

  /** Length-delimited payload as a sub-reader over the same bytes. */
  lengthDelimited(): Reader {
    const len = this.varint();
    if (len > BigInt(this.end - this.pos)) {
      throw new DecodeError('MALFORMED', 'length exceeds buffer');
    }
    const sub = new Reader(this.bytes, this.pos, this.pos + Number(len));
    this.pos += Number(len);
    return sub;
  }

  string(): string {
    const sub = this.lengthDelimited();
    const slice = this.bytes.subarray(sub.pos, sub.end);
    let text: string;
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(slice);
    } catch {
      throw new DecodeError('MALFORMED', 'invalid UTF-8 string');
    }
    if (text.length > MAX_STRING_CHARS) {
      throw new DecodeError('MALFORMED', 'string over length cap');
    }
    return text;
  }

  skip(wire: number): void {
    if (wire === 0) { this.varint(); return; }
    if (wire === 2) { this.lengthDelimited(); return; }
    const n = wire === 1 ? 8 : 4; // fixed64 / fixed32
    if (this.pos + n > this.end) {
      throw new DecodeError('MALFORMED', 'truncated fixed field');
    }
    this.pos += n;
  }
}

function expectWire(actual: number, wanted: number, what: string): void {
  if (actual !== wanted) {
    throw new DecodeError(
      'MALFORMED', `${what}: wire type ${actual}, expected ${wanted}`);
  }
}

const asInt32 = (v: bigint): number => Number(BigInt.asIntN(32, v));
const asUint32 = (v: bigint): number => Number(BigInt.asUintN(32, v));

/** Epoch seconds or null when outside the plausible window: an
 *  implausible time is unknown, never clamped into a fake one. */
function asEpochSec(v: bigint): number | null {
  const n = Number(BigInt.asIntN(64, v));
  return n >= MIN_EPOCH_SEC && n <= MAX_EPOCH_SEC ? n : null;
}

/* ---------- message decoders ---------- */

interface TripInfo {
  tripId: string | null;
  routeId: string | null;
  directionId: number | null;
}

function decodeTripDescriptor(r: Reader): TripInfo {
  const trip: TripInfo = { tripId: null, routeId: null, directionId: null };
  while (!r.done) {
    const { field, wire } = r.tag();
    if (field === 1) { expectWire(wire, 2, 'trip_id'); trip.tripId = r.string(); }
    else if (field === 2) { expectWire(wire, 2, 'route_id'); trip.routeId = r.string(); }
    else if (field === 3) { expectWire(wire, 0, 'direction_id'); trip.directionId = asUint32(r.varint()); }
    else r.skip(wire); // start_time/date, schedule_relationship, NYCT ext
  }
  return trip;
}

function decodeStopTimeEvent(r: Reader): MtaStopTimeEvent {
  const ev: MtaStopTimeEvent = {
    timeEpochSec: null, delaySec: null, uncertaintySec: null,
  };
  while (!r.done) {
    const { field, wire } = r.tag();
    if (field === 1) { expectWire(wire, 0, 'delay'); ev.delaySec = asInt32(r.varint()); }
    else if (field === 2) { expectWire(wire, 0, 'time'); ev.timeEpochSec = asEpochSec(r.varint()); }
    else if (field === 3) { expectWire(wire, 0, 'uncertainty'); ev.uncertaintySec = asInt32(r.varint()); }
    else r.skip(wire);
  }
  return ev;
}

interface RawStopUpdate {
  stopId: string | null;
  stopSequence: number | null;
  scheduleRelationship: number | null;
  arrival: MtaStopTimeEvent | null;
  departure: MtaStopTimeEvent | null;
}

function decodeStopTimeUpdate(r: Reader): RawStopUpdate {
  const stu: RawStopUpdate = {
    stopId: null, stopSequence: null, scheduleRelationship: null,
    arrival: null, departure: null,
  };
  while (!r.done) {
    const { field, wire } = r.tag();
    if (field === 1) { expectWire(wire, 0, 'stop_sequence'); stu.stopSequence = asUint32(r.varint()); }
    else if (field === 2) { expectWire(wire, 2, 'stop_id'); stu.stopId = r.string(); }
    else if (field === 3) { expectWire(wire, 2, 'arrival'); stu.arrival = decodeStopTimeEvent(r.lengthDelimited()); }
    else if (field === 4) { expectWire(wire, 2, 'departure'); stu.departure = decodeStopTimeEvent(r.lengthDelimited()); }
    else if (field === 5) { expectWire(wire, 0, 'schedule_relationship'); stu.scheduleRelationship = asInt32(r.varint()); }
    else r.skip(wire);
  }
  return stu;
}

function decodeTripUpdate(
  r: Reader,
  entityId: string | null,
  counts: MtaArrivalsCounts,
  rows: MtaArrivalRow[],
): void {
  let trip: TripInfo = { tripId: null, routeId: null, directionId: null };
  const updates: RawStopUpdate[] = [];
  while (!r.done) {
    const { field, wire } = r.tag();
    if (field === 1) { expectWire(wire, 2, 'trip'); trip = decodeTripDescriptor(r.lengthDelimited()); }
    else if (field === 2) { expectWire(wire, 2, 'stop_time_update'); updates.push(decodeStopTimeUpdate(r.lengthDelimited())); }
    else r.skip(wire); // vehicle descriptor, timestamp, delay, ext: not read
  }
  for (const stu of updates) {
    counts.stopTimeUpdatesSeen++;
    if (stu.scheduleRelationship === 1 || stu.scheduleRelationship === 2) {
      counts.skippedScheduleRelationship++; // SKIPPED / NO_DATA
      continue;
    }
    if (!stu.stopId) { counts.skippedNoStopId++; continue; }
    if (!stu.arrival && !stu.departure) { counts.skippedNoEvent++; continue; }
    rows.push({
      entityId,
      tripId: trip.tripId,
      routeId: trip.routeId,
      directionId: trip.directionId,
      stopId: stu.stopId,
      stopSequence: stu.stopSequence,
      scheduleRelationship: stu.scheduleRelationship,
      arrival: stu.arrival,
      departure: stu.departure,
      predictedEpochSec:
        stu.arrival?.timeEpochSec ?? stu.departure?.timeEpochSec ?? null,
      delaySec: stu.arrival?.delaySec ?? stu.departure?.delaySec ?? null,
      secondsUntil: null, // filled once the reference time is known
      temporal: 'PREDICTED',
    });
  }
}

/* ---------- base64 (pure, validating; no atob dependency) ---------- */

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function decodeBase64(text: string): Uint8Array {
  const clean = text.replace(/\s+/g, '').replace(/=+$/, '');
  if (clean.length === 0 || clean.length % 4 === 1) {
    throw new DecodeError('INVALID_BASE64', 'bad base64 length');
  }
  const out: number[] = [];
  let acc = 0;
  let bits = 0;
  for (const ch of clean) {
    const v = B64.indexOf(ch);
    if (v < 0) throw new DecodeError('INVALID_BASE64', `bad base64 char "${ch}"`);
    acc = (acc << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((acc >> bits) & 0xff);
    }
  }
  return new Uint8Array(out);
}

function toBytes(
  input: Uint8Array | ArrayBuffer | string | null | undefined,
): Uint8Array {
  if (input === null || input === undefined) {
    throw new DecodeError('EMPTY_INPUT', 'no input');
  }
  if (typeof input === 'string') {
    if (input.trim().length === 0) {
      throw new DecodeError('EMPTY_INPUT', 'empty string input');
    }
    return decodeBase64(input);
  }
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (bytes.length === 0) throw new DecodeError('EMPTY_INPUT', 'zero bytes');
  return bytes;
}

/* ---------- board assembly ---------- */

function emptyCounts(): MtaArrivalsCounts {
  return {
    entityCount: 0, tripUpdateCount: 0, stopTimeUpdatesSeen: 0,
    arrivalsEmitted: 0, truncatedArrivals: 0,
    vehiclePositionsDropped: 0, alertsSkipped: 0, deletedSkipped: 0,
    skippedNoStopId: 0, skippedNoEvent: 0, skippedScheduleRelationship: 0,
  };
}

function boardLabel(
  state: MtaArrivalsState,
  feedId: string | null,
  feedTimestampEpochSec: number | null,
  reason: MtaArrivalsNoDataReason | null,
): string {
  const feed = feedId ? ` ${feedId}` : '';
  if (state === 'NO_DATA') {
    return `MTA${feed} arrivals NO_DATA (${reason ?? 'unknown'}) ` +
      `as of ${MTA_ARRIVALS_DATE}; predicted-only model, ` +
      'no positions, nothing invented.';
  }
  const when = feedTimestampEpochSec !== null
    ? ` feed time ${new Date(feedTimestampEpochSec * 1000).toISOString()};`
    : ' feed time unknown;';
  return `MTA${feed} PREDICTED arrivals;${when} decoded by the ` +
    `${MTA_ARRIVALS_DATE} model — predictions only, not live ` +
    'positions, gateway probe still owed.';
}

function noDataBoard(
  reason: MtaArrivalsNoDataReason,
  detail: string,
  feedId: string | null,
  counts: MtaArrivalsCounts = emptyCounts(),
  feedVersion: string | null = null,
  feedTimestampEpochSec: number | null = null,
): MtaArrivalsBoard {
  return {
    state: 'NO_DATA', reason, reasonDetail: detail, feedId,
    feedVersion, feedTimestampEpochSec, temporal: 'PREDICTED',
    positionsEmitted: 0, rows: [], counts,
    label: boardLabel('NO_DATA', feedId, feedTimestampEpochSec, reason),
    execution: 'DISABLED',
  };
}

/** Decode one GTFS-RT FeedMessage into a predicted arrivals board.
 *  Never throws on bad input: garbage is NO_DATA with a reason. */
export function decodeMtaGtfsRt(
  input: Uint8Array | ArrayBuffer | string | null | undefined,
  options: MtaArrivalsOptions = {},
): MtaArrivalsBoard {
  const feedId = options.feedId ?? null;
  const counts = emptyCounts();
  let feedVersion: string | null = null;
  let feedTimestampEpochSec: number | null = null;
  try {
    const bytes = toBytes(input);
    if (bytes.length > MAX_FEED_BYTES) {
      throw new DecodeError(
        'OVERSIZE', `${bytes.length} bytes over ${MAX_FEED_BYTES} cap`);
    }
    const rows: MtaArrivalRow[] = [];
    let sawHeader = false;
    const feed = new Reader(bytes, 0, bytes.length);
    while (!feed.done) {
      const { field, wire } = feed.tag();
      if (field === 1) {
        expectWire(wire, 2, 'header');
        const h = feed.lengthDelimited();
        sawHeader = true;
        while (!h.done) {
          const hf = h.tag();
          if (hf.field === 1) { expectWire(hf.wire, 2, 'gtfs_realtime_version'); feedVersion = h.string(); }
          else if (hf.field === 3) { expectWire(hf.wire, 0, 'header timestamp'); feedTimestampEpochSec = asEpochSec(h.varint()); }
          else h.skip(hf.wire);
        }
      } else if (field === 2) {
        expectWire(wire, 2, 'entity');
        counts.entityCount++;
        const e = feed.lengthDelimited();
        let entityId: string | null = null;
        let isDeleted = false;
        // TripUpdate bytes are decoded after the whole entity is
        // scanned, so is_deleted / vehicle siblings are honoured
        // regardless of field order.
        let tripUpdateReader: Reader | null = null;
        let sawVehicle = false;
        while (!e.done) {
          const ef = e.tag();
          if (ef.field === 1) { expectWire(ef.wire, 2, 'entity id'); entityId = e.string(); }
          else if (ef.field === 2) { expectWire(ef.wire, 0, 'is_deleted'); isDeleted = e.varint() !== 0n; }
          else if (ef.field === 3) { expectWire(ef.wire, 2, 'trip_update'); tripUpdateReader = e.lengthDelimited(); }
          else if (ef.field === 4) {
            // VehiclePosition: dropped unread, by length only.
            expectWire(ef.wire, 2, 'vehicle');
            e.lengthDelimited();
            sawVehicle = true;
          } else if (ef.field === 5) {
            expectWire(ef.wire, 2, 'alert');
            e.lengthDelimited();
            counts.alertsSkipped++;
          } else e.skip(ef.wire);
        }
        if (sawVehicle) counts.vehiclePositionsDropped++;
        if (isDeleted) { counts.deletedSkipped++; continue; }
        if (tripUpdateReader) {
          counts.tripUpdateCount++;
          decodeTripUpdate(tripUpdateReader, entityId, counts, rows);
        }
      } else {
        feed.skip(wire);
      }
    }
    if (!sawHeader || !feedVersion) {
      return noDataBoard('MISSING_HEADER',
        'FeedMessage header/version absent; not a GTFS-RT feed',
        feedId, counts, feedVersion, feedTimestampEpochSec);
    }
    if (counts.entityCount === 0) {
      return noDataBoard('EMPTY_FEED',
        'header answered with zero entities; NO_DATA, not zero trains',
        feedId, counts, feedVersion, feedTimestampEpochSec);
    }
    if (rows.length === 0) {
      return noDataBoard('NO_USABLE_ARRIVALS',
        `${counts.entityCount} entities, no usable predicted arrivals`,
        feedId, counts, feedVersion, feedTimestampEpochSec);
    }
    const reference = options.nowEpochSec ?? feedTimestampEpochSec;
    for (const row of rows) {
      row.secondsUntil = row.predictedEpochSec !== null && reference !== null
        ? row.predictedEpochSec - reference
        : null;
    }
    rows.sort((a, b) =>
      (a.predictedEpochSec ?? Number.POSITIVE_INFINITY) -
      (b.predictedEpochSec ?? Number.POSITIVE_INFINITY));
    const max = Math.max(1, options.maxArrivals ?? DEFAULT_MAX_ARRIVALS);
    const kept = rows.slice(0, max);
    counts.truncatedArrivals = rows.length - kept.length;
    counts.arrivalsEmitted = kept.length;
    const board: MtaArrivalsBoard = {
      state: 'PREDICTED', reason: null, reasonDetail: null, feedId,
      feedVersion, feedTimestampEpochSec, temporal: 'PREDICTED',
      positionsEmitted: 0, rows: kept, counts,
      label: boardLabel('PREDICTED', feedId, feedTimestampEpochSec, null),
      execution: 'DISABLED',
    };
    assertNoPositions(board);
    return board;
  } catch (err) {
    if (err instanceof DecodeError) {
      return noDataBoard(err.reason, err.message, feedId, counts,
        feedVersion, feedTimestampEpochSec);
    }
    if (err instanceof Error && /position key/.test(err.message)) {
      return noDataBoard('POSITION_LEAK_REFUSED', err.message, feedId,
        counts, feedVersion, feedTimestampEpochSec);
    }
    return noDataBoard('MALFORMED',
      err instanceof Error ? err.message : 'undecodable input',
      feedId, counts, feedVersion, feedTimestampEpochSec);
  }
}

/** Board rows for one stop, soonest first (board order kept).
 *  NO_DATA board in = empty list out; never invents a row. */
export function arrivalsForStop(
  board: MtaArrivalsBoard,
  stopId: string,
  limit = 10,
): MtaArrivalRow[] {
  if (board.state !== 'PREDICTED') return [];
  return board.rows.filter((r) => r.stopId === stopId)
    .slice(0, Math.max(0, limit));
}
