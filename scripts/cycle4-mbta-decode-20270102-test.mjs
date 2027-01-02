/* Lane D cycle4: MBTA GTFS-RT decode+join fixture tests.
 * Zero network, zero keys: every byte below is a hand-built
 * protobuf fixture. Paint must stay BLOCKED (gateway preview
 * probe owed, 401 wall) and BART predicted-only permanently. */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish }
  from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('cycle4-mbta-decode-20270102');
const m = await loadBundled('src/cycle4-mbta-decode-20270102.ts',
  'cycle4-mbta-decode');
const live = await loadBundled('src/transport-live-layers.ts',
  'transport-live-layers-cycle4');
const src = readFileSync(
  path.join(WORKTREE, 'src/cycle4-mbta-decode-20270102.ts'), 'utf8');

/* --- minimal protobuf fixture encoder (gtfs-realtime.proto) --- */
const varint = (v) => { const out = []; let n = BigInt(v);
  if (n < 0n) n = BigInt.asUintN(64, n); // int32 sign extension
  do { let b = Number(n & 127n); n >>= 7n; if (n) b |= 128; out.push(b); }
  while (n); return out; };
const tag = (field, wire) => varint((field << 3) | wire);
const lenF = (field, payload) =>
  [...tag(field, 2), ...varint(payload.length), ...payload];
const strF = (field, s) => lenF(field, [...Buffer.from(s, 'utf8')]);
const varF = (field, v) => [...tag(field, 0), ...varint(v)];
const f32F = (field, v) => { const b = Buffer.alloc(4);
  b.writeFloatLE(v); return [...tag(field, 5), ...b]; };
const f64F = (field, v) => { const b = Buffer.alloc(8);
  b.writeDoubleLE(v); return [...tag(field, 1), ...b]; };

const header = (ts) => lenF(1, [
  ...strF(1, '2.0'), ...varF(2, 0),
  ...(ts === null ? [] : varF(3, ts)),
]);
const tripDesc = ({ tripId, routeId, directionId, rel } = {}) => [
  ...(tripId ? strF(1, tripId) : []),
  ...(routeId ? strF(2, routeId) : []),
  ...(directionId !== undefined ? varF(3, directionId) : []),
  ...(rel !== undefined ? varF(6, rel) : []),
];
const vehicleEntity = (id, vp) => lenF(2, [...strF(1, id), ...lenF(4, vp)]);
const fullVehicle = (over = {}) => vehicleEntity(over.entityId ?? 'e1', [
  ...lenF(1, tripDesc({ tripId: 'trip-1', routeId: 'Red',
    directionId: 0, rel: 0 })),
  ...lenF(2, [...f32F(1, 42.3601), ...f32F(2, -71.0589),
    ...f32F(3, 90), ...f64F(4, 12345.5), ...f32F(5, 10)]),
  ...varF(3, 7), ...varF(4, 2), ...varF(5, 1767225600),
  ...strF(7, 'place-pktrm'),
  ...lenF(8, [...strF(1, '1701'), ...strF(2, '1701'),
    ...strF(3, 'PLATE-SECRET')]),
  ...varF(9, 2),
  ...(over.extra ?? []),
]);
const tripUpdateEntity = (id, tu) => lenF(2, [...strF(1, id), ...lenF(3, tu)]);
const predictedUpdate = () => tripUpdateEntity('tu1', [
  ...lenF(1, tripDesc({ tripId: 'trip-1', routeId: 'Red' })),
  ...lenF(2, [...varF(1, 8), ...strF(2, 'place-dwnxg'),
    ...lenF(3, [...varF(1, 120), ...varF(2, 1767225900)]),
    ...varF(5, 0)]),
  ...lenF(2, [...varF(1, 9), ...strF(2, 'place-sstat'),
    ...lenF(3, [...varF(1, -30)]), ...varF(5, 1)]),
  ...varF(4, 1767225600), ...varF(5, 60),
]);
const feed = (...entities) =>
  new Uint8Array([...header(1767225600), ...entities.flat()]);

/* --- constants / paint law --- */
check('execution disabled; paint BLOCKED state; BART permanent state',
  m.CYCLE4_MBTA_DECODE_CAN_EXECUTE === false
  && m.MBTA_PAINT_STATE === 'BLOCKED_UNTIL_GATEWAY_PREVIEW_PROBE'
  && m.BART_PAINT_STATE === 'PREDICTED_ONLY_PERMANENT'
  && m.MBTA_PAINT_BLOCKERS.some(b => /401 deploy wall/.test(b))
  && m.MBTA_PAINT_BLOCKERS.some(b => /surface-only/.test(b))
  && m.BART_PAINT_BLOCKERS.some(b => /permanent/.test(b)));
check('paintDecision never unblocks, even with claimed probe evidence',
  (() => { const a = m.paintDecision('mbta');
    const b = m.paintDecision('mbta',
      { probe: 'CONNECTION_TESTED', date: '2027-01-02', preview: 'ok' });
    const c = m.paintDecision('bart', { vehicleFeed: 'exists-now' });
    return a.canPaintObserved === false && b.canPaintObserved === false
      && c.canPaintObserved === false
      && b.state === 'BLOCKED_UNTIL_GATEWAY_PREVIEW_PROBE'
      && c.state === 'PREDICTED_ONLY_PERMANENT'; })());
check('module fetches nothing, holds no key, claims no LIVE state',
  !/fetch\(|XMLHttpRequest|api[_-]?key/i.test(src)
  && !/'LIVE'|"LIVE"/.test(src));

/* --- vehicle decode --- */
const one = m.decodeGtfsRtFeed(feed(fullVehicle()), 'mbta');
check('full vehicle entity decodes: position/trip/status/occupancy',
  one.state === 'DECODED' && one.entityCount === 1
  && one.vehicles.length === 1 && m.decodeCountsSum(one)
  && one.headerVersion === '2.0' && one.headerTimestampSec === 1767225600
  && one.headerTimestampIso === '2026-01-01T00:00:00.000Z'
  && (() => { const v = one.vehicles[0];
    return v.unitId === '1701' && v.truth === 'OBSERVED_CANDIDATE_DECODED'
      && v.canPaintObserved === false
      && Math.abs(v.lat - 42.3601) < 1e-4
      && Math.abs(v.lon - -71.0589) < 1e-4
      && v.bearingDeg === 90 && Math.abs(v.speedKmh - 36) < 1e-3
      && v.timestampSec === 1767225600 && v.currentStatus === 'IN_TRANSIT_TO'
      && v.currentStopSequence === 7 && v.stopId === 'place-pktrm'
      && v.occupancyStatus === 'FEW_SEATS_AVAILABLE'
      && v.trip.tripId === 'trip-1' && v.trip.routeId === 'Red'
      && v.trip.directionId === 0
      && v.trip.scheduleRelationship === 'SCHEDULED'; })());
check('license plate stripped, counted, never in output; odometer absent',
  one.vehicles[0].strippedFields.includes('licensePlate')
  && !JSON.stringify(one).includes('PLATE-SECRET')
  && !('odometer' in one.vehicles[0]));
check('absent optionals are null never 0; measured 0 speed/direction stays 0',
  (() => { const bare = vehicleEntity('e2', [
      ...lenF(1, tripDesc({ tripId: 't2', directionId: 0 })),
      ...lenF(2, [...f32F(1, 42.0), ...f32F(2, -71.0), ...f32F(5, 0)]),
      ...lenF(8, strF(1, '2002'))]);
    const r = m.decodeGtfsRtFeed(feed(bare), 'mbta');
    const v = r.vehicles[0];
    return v.bearingDeg === null && v.timestampSec === null
      && v.currentStatus === null && v.stopId === null
      && v.speedKmh === 0 && v.trip.directionId === 0
      && v.trip.routeId === null; })());
check('unknown enum kept as UNKNOWN_<n>, unknown fields skipped',
  (() => { const e = vehicleEntity('e3', [
      ...lenF(2, [...f32F(1, 42), ...f32F(2, -71)]),
      ...varF(4, 9), ...lenF(8, strF(1, '3003')),
      ...lenF(99, [...Buffer.from('future')]), ...varF(100, 5)]);
    const r = m.decodeGtfsRtFeed(feed(e), 'mbta');
    return r.vehicles.length === 1
      && r.vehicles[0].currentStatus === 'UNKNOWN_9'; })());
check('no-position / invalid lat / canceled / no-unit refused+counted',
  (() => { const noPos = vehicleEntity('a', [
      ...lenF(1, tripDesc({ tripId: 't' })), ...lenF(8, strF(1, '1'))]);
    const badLat = vehicleEntity('b', [
      ...lenF(2, [...f32F(1, 91), ...f32F(2, 0)]),
      ...lenF(8, strF(1, '2'))]);
    const canceled = vehicleEntity('c', [
      ...lenF(1, tripDesc({ tripId: 't', rel: 3 })),
      ...lenF(2, [...f32F(1, 42), ...f32F(2, -71)]),
      ...lenF(8, strF(1, '3'))]);
    const r = m.decodeGtfsRtFeed(feed(noPos, badLat, canceled), 'mbta');
    return r.vehicles.length === 0 && r.refused.length === 3
      && r.refused.map(x => x.reason).join(',')
        === 'NO_POSITION,INVALID_POSITION,TRIP_CANCELED'
      && m.decodeCountsSum(r); })());
check('deleted + alert counted not decoded; header-only EMPTY_ANSWERED 0',
  (() => { const deleted = lenF(2, [...strF(1, 'd'), ...varF(2, 1),
      ...lenF(4, [])]);
    const alert = lenF(2, [...strF(1, 'al'), ...lenF(5, strF(1, 'x'))]);
    const r = m.decodeGtfsRtFeed(feed(deleted, alert), 'mbta');
    const empty = m.decodeGtfsRtFeed(
      new Uint8Array(header(1767225600)), 'mbta');
    return r.deletedCount === 1 && r.alertCount === 1
      && r.vehicles.length === 0 && m.decodeCountsSum(r)
      && empty.state === 'EMPTY_ANSWERED' && empty.entityCount === 0; })());
check('malformed/truncated/headerless/empty/oversize -> NO_DATA, zero vehicles',
  (() => { const good = feed(fullVehicle());
    const cases = [good.subarray(0, good.length - 1),
      new Uint8Array([...fullVehicle()]), // no header
      new Uint8Array([]),
      new Uint8Array([0x0b, 0x00]), // wire type 3
      new Uint8Array(m.MBTA_DECODE_MAX_BYTES + 1),
      // invalid UTF-8 in entity id
      new Uint8Array([...header(1),
        ...lenF(2, [...lenF(1, [0xff, 0xfe]), ...lenF(4, [])])])];
    return cases.every(b => { const r = m.decodeGtfsRtFeed(b, 'mbta');
      return r.state === 'NO_DATA' && r.vehicles.length === 0
        && r.noDataReason && r.canPaintObserved === false; }); })());
check('dedupe newest fix per unit wins; truncation counted, sums hold',
  (() => { const older = vehicleEntity('x1', [
      ...lenF(2, [...f32F(1, 42), ...f32F(2, -71)]),
      ...varF(5, 100), ...lenF(8, strF(1, '4004'))]);
    const newer = vehicleEntity('x2', [
      ...lenF(2, [...f32F(1, 43), ...f32F(2, -71)]),
      ...varF(5, 200), ...lenF(8, strF(1, '4004'))]);
    const r = m.decodeGtfsRtFeed(feed(older, newer, fullVehicle()), 'mbta',
      { maxEntities: 2 });
    return r.vehicles.length === 1 && r.vehicles[0].lat === 43
      && r.dedupedCount === 1 && r.truncatedCount === 1
      && r.entityCount === 3 && m.decodeCountsSum(r); })());

/* --- predicted side + BART --- */
const mixed = m.decodeGtfsRtFeed(feed(fullVehicle(), predictedUpdate()), 'mbta');
check('trip update decodes as PREDICTED_ARRIVAL, delay-only stays timeless',
  mixed.tripUpdates.length === 1 && m.decodeCountsSum(mixed)
  && (() => { const tu = mixed.tripUpdates[0];
    return tu.truth === 'PREDICTED_ARRIVAL' && tu.canPaintObserved === false
      && tu.delaySec === 60 && tu.stopTimeUpdates.length === 2
      && tu.stopTimeUpdates[0].arrivalTimeSec === 1767225900
      && tu.stopTimeUpdates[0].arrivalDelaySec === 120
      && tu.stopTimeUpdates[1].arrivalTimeSec === null
      && tu.stopTimeUpdates[1].arrivalDelaySec === -30
      && tu.stopTimeUpdates[1].scheduleRelationship === 'SKIPPED'; })());
check('BART: trip updates predicted-only; vehicle entity refused unexpected',
  (() => { const r = m.decodeGtfsRtFeed(
      feed(predictedUpdate(), fullVehicle()), 'bart');
    return r.vehicles.length === 0 && r.tripUpdates.length === 1
      && r.refused.length === 1
      && r.refused[0].reason === 'BART_NO_VEHICLE_FEED_UNEXPECTED_ENTITY'
      && r.paintState === 'PREDICTED_ONLY_PERMANENT'
      && r.canPaintObserved === false && m.decodeCountsSum(r); })());
check('freshness bands from vehicle timestamp; future/absent NO_DATA',
  (() => { const v = one.vehicles[0];
    const t0 = 1767225600 * 1000;
    return m.vehicleFreshnessBand(v, t0 + 30_000).band === 'FRESH'
      && m.vehicleFreshnessBand(v, t0 + 120_000).band === 'DELAYED'
      && m.vehicleFreshnessBand(v, t0 + 3_600_000).band === 'STALE'
      && m.vehicleFreshnessBand(v, t0 - 3_600_000).band === 'NO_DATA'
      && m.vehicleFreshnessBand({ ...v, timestampSec: null }, t0).band
        === 'NO_DATA'; })());

/* --- static join --- */
const index = m.buildStaticGtfsIndex({
  trips: [
    { tripId: 'trip-1', routeId: 'Red', directionId: 0,
      headsign: 'Alewife' },
    { tripId: 'trip-conflict', routeId: 'Red' },
    { tripId: 'trip-conflict', routeId: 'Orange' },
    { tripId: '', routeId: 'Red' },
  ],
  routes: [
    { routeId: 'Red', shortName: 'Red Line', routeType: 1 },
    { routeId: '741', shortName: '741', routeType: 3 },
  ],
  stops: [{ stopId: 'place-pktrm', name: 'Park Street' }],
});
check('static index: conflicting trip excluded+counted, blank refused',
  index.trips['trip-1'].routeId === 'Red'
  && !('trip-conflict' in index.trips)
  && index.conflictingTripIds.includes('trip-conflict')
  && index.refusedRows === 2);
check('join trip+route: labels/headsign/stop, predictions attached, truth kept',
  (() => { const [j] = m.joinVehicles(mixed.vehicles, index,
      mixed.tripUpdates);
    return j.joinState === 'JOINED_TRIP_ROUTE'
      && j.routeLabel === 'Red Line' && j.headsign === 'Alewife'
      && j.stopName === 'Park Street'
      && j.predictions.length === 2
      && j.predictionTruth === 'PREDICTED_ARRIVAL'
      && j.vehicle.truth === 'OBSERVED_CANDIDATE_DECODED'
      && j.canPaintObserved === false; })());
check('unjoined states honest: no index / trip missing / route-only / mismatch',
  (() => { const v = one.vehicles[0];
    const noIndex = m.joinVehicles([v], null)[0];
    const missing = m.joinVehicles(
      [{ ...v, trip: { ...v.trip, tripId: 'nope', routeId: 'nope' } }],
      index)[0];
    const routeOnly = m.joinVehicles(
      [{ ...v, trip: { ...v.trip, tripId: 'nope' } }], index)[0];
    const mismatch = m.joinVehicles(
      [{ ...v, trip: { ...v.trip, routeId: 'Orange' } }], index)[0];
    return noIndex.joinState === 'UNJOINED_NO_STATIC_INDEX'
      && noIndex.routeLabel === 'Red' // reported id, no invented name
      && missing.joinState === 'UNJOINED_TRIP_NOT_IN_STATIC'
      && missing.route === null
      && routeOnly.joinState === 'JOINED_ROUTE_ONLY'
      && routeOnly.routeLabel === 'Red Line'
      && mismatch.joinState === 'ROUTE_MISMATCH'
      && mismatch.reportedRouteId === 'Orange'
      && mismatch.staticRouteId === 'Red'
      && mismatch.routeLabel === 'NO_DATA'; })());
check('layer from route_type only, never guessed from route_id string',
  m.layerForRouteType(1) === 'trains' && m.layerForRouteType(3) === 'buses'
  && m.layerForRouteType(4) === 'ferry'
  && m.layerForRouteType(null) === null
  && m.layerForRouteType(99) === null);
check('candidate refused by transport-live-layers today (paint block pin)',
  (() => { const [j] = m.joinVehicles(mixed.vehicles, index,
      mixed.tripUpdates);
    const cand = m.toTransportCandidate(j);
    return cand.feedId === 'mbta-gtfs-rt' && cand.layer === 'trains'
      && cand.candidateOnly === true && cand.canPaintObserved === false
      && live.agencyFeed('mbta-gtfs-rt') === null
      && live.normalizeVehicle(cand) === null; })());
check('summary label names blocked paint, never live',
  /paint BLOCKED until gateway preview probe/.test(
    m.decodeSummaryLabel(mixed))
  && /not live/.test(m.decodeSummaryLabel(mixed))
  && /predicted-only permanently/.test(m.decodeSummaryLabel(
    m.decodeGtfsRtFeed(feed(predictedUpdate()), 'bart'))));

finish(report);
