/* Lane B: MTA GTFS-RT predicted-arrivals decoder fixture tests.
 * Zero network, zero keys: every byte below is hand-encoded
 * protobuf (gtfs-realtime.proto field numbers). Predicted-only:
 * a VehiclePosition entity must be dropped unread, and no
 * position-shaped key may appear anywhere in the board. */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish }
  from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('mta-arrivals');
const m = await loadBundled('src/mta-arrivals.ts', 'mta-arrivals');
const src = readFileSync(path.join(WORKTREE, 'src/mta-arrivals.ts'), 'utf8');

/* --- minimal protobuf fixture encoder --- */
const varint = (v) => { const out = []; let n = BigInt(v);
  if (n < 0n) n = BigInt.asUintN(64, n); // int32/int64 sign extension
  do { let b = Number(n & 127n); n >>= 7n; if (n) b |= 128; out.push(b); }
  while (n); return out; };
const tag = (field, wire) => varint((field << 3) | wire);
const lenF = (field, payload) =>
  [...tag(field, 2), ...varint(payload.length), ...payload];
const strF = (field, s) => lenF(field, [...Buffer.from(s, 'utf8')]);
const varF = (field, v) => [...tag(field, 0), ...varint(v)];
const f32F = (field, v) => { const b = Buffer.alloc(4);
  b.writeFloatLE(v); return [...tag(field, 5), ...b]; };

const TS = 1767225600; // feed header timestamp fixture
const header = (ts = TS) => lenF(1, [
  ...strF(1, '2.0'), ...varF(2, 0),
  ...(ts === null ? [] : varF(3, ts)),
]);
const tripDesc = ({ tripId, routeId, directionId } = {}) => [
  ...(tripId ? strF(1, tripId) : []),
  ...(routeId ? strF(2, routeId) : []),
  ...(directionId !== undefined ? varF(3, directionId) : []),
];
const event = ({ delay, time, uncertainty } = {}) => [
  ...(delay !== undefined ? varF(1, delay) : []),
  ...(time !== undefined ? varF(2, time) : []),
  ...(uncertainty !== undefined ? varF(3, uncertainty) : []),
];
const stu = ({ seq, stopId, arrival, departure, rel } = {}) => lenF(2, [
  ...(seq !== undefined ? varF(1, seq) : []),
  ...(stopId ? strF(2, stopId) : []),
  ...(arrival ? lenF(3, event(arrival)) : []),
  ...(departure ? lenF(4, event(departure)) : []),
  ...(rel !== undefined ? varF(5, rel) : []),
]);
const tripEntity = (id, trip, updates, extra = []) => lenF(2, [
  ...strF(1, id),
  ...lenF(3, [...lenF(1, tripDesc(trip)), ...updates.flat(), ...extra]),
]);
/* VehiclePosition entity: real lat/lon floats on the wire. The
 * decoder must drop it unread; none of it may surface. */
const vehicleEntity = (id) => lenF(2, [
  ...strF(1, id),
  ...lenF(4, [
    ...lenF(1, tripDesc({ tripId: 't-veh', routeId: '1' })),
    ...lenF(2, [...f32F(1, 40.7128), ...f32F(2, -74.006),
      ...f32F(3, 90), ...f32F(5, 12)]),
    ...varF(5, TS), ...strF(7, '101N'),
  ]),
]);
const feed = (...entities) =>
  new Uint8Array([...header(), ...entities.flat()]);

const mainFeed = feed(
  tripEntity('e1', { tripId: 'trip-1', routeId: '1', directionId: 0 }, [
    stu({ seq: 5, stopId: '101N',
      arrival: { delay: 120, time: TS + 600, uncertainty: 30 },
      departure: { delay: 120, time: TS + 660 } }),
    stu({ seq: 6, stopId: '103N',
      arrival: { delay: -30, time: TS + 300 } }),
  ]),
  tripEntity('e2', { tripId: 'trip-2', routeId: '2' }, [
    stu({ seq: 1, stopId: '101N', departure: { delay: 0, time: TS + 180 } }),
    stu({ seq: 2, stopId: '104N', arrival: { delay: 45 } }), // delay-only
  ]),
  vehicleEntity('e3'),
);
const board = m.decodeMtaGtfsRt(mainFeed, { feedId: 'subway-1234567' });

/* --- constants / law --- */
check('execution disabled, dated, PREDICTED temporal',
  m.MTA_ARRIVALS_CAN_EXECUTE === false
  && m.MTA_ARRIVALS_DATE === '2027-01-02'
  && m.MTA_ARRIVALS_TEMPORAL === 'PREDICTED'
  && board.execution === 'DISABLED' && board.temporal === 'PREDICTED');
check('feed ids mirror gateway legs; bus absent',
  m.MTA_GTFS_RT_FEED_IDS.includes('subway-1234567')
  && m.MTA_GTFS_RT_FEED_IDS.includes('lirr')
  && !m.MTA_GTFS_RT_FEED_IDS.some((f) => /bus/i.test(f)));
check('MTA Bus row is faded tap-queue, inert, unwired',
  m.MTA_BUS_TAP_QUEUE_ROW.state === 'FADED'
  && m.MTA_BUS_TAP_QUEUE_ROW.queue === 'TAP_QUEUE'
  && m.MTA_BUS_TAP_QUEUE_ROW.wired === false
  && m.MTA_BUS_TAP_QUEUE_ROW.inert === true
  && m.MTA_BUS_TAP_QUEUE_ROW.positions === 'NEVER'
  && /2027-01-02/.test(m.MTA_BUS_TAP_QUEUE_ROW.datedLabel)
  && /owner tap/i.test(m.MTA_BUS_TAP_QUEUE_ROW.unlock));
check('source has no fetch/network and no position decode path',
  !/fetch\(|XMLHttpRequest|WebSocket/.test(src)
  && /dropped unread/.test(src));

/* --- happy-path decode --- */
check('board PREDICTED with header version/timestamp',
  board.state === 'PREDICTED' && board.reason === null
  && board.feedVersion === '2.0'
  && board.feedTimestampEpochSec === TS
  && board.feedId === 'subway-1234567');
check('counts: 3 entities, 2 trip updates, 4 stop updates, 4 rows',
  board.counts.entityCount === 3
  && board.counts.tripUpdateCount === 2
  && board.counts.stopTimeUpdatesSeen === 4
  && board.counts.arrivalsEmitted === 4
  && board.rows.length === 4);
check('rows sorted by predicted time, delay-only last',
  board.rows.map((r) => r.stopId).join(',')
    === '101N,103N,101N,104N'
  && board.rows[3].predictedEpochSec === null
  && board.rows[3].delaySec === 45
  && board.rows[3].secondsUntil === null);
check('arrival+departure time/delay/uncertainty decoded',
  (() => { const r = board.rows.find((x) => x.stopSequence === 5);
    return r.routeId === '1' && r.tripId === 'trip-1'
      && r.directionId === 0 && r.entityId === 'e1'
      && r.arrival.timeEpochSec === TS + 600
      && r.arrival.delaySec === 120 && r.arrival.uncertaintySec === 30
      && r.departure.timeEpochSec === TS + 660
      && r.predictedEpochSec === TS + 600 && r.delaySec === 120
      && r.secondsUntil === 600 && r.temporal === 'PREDICTED'; })());
check('negative delay sign-extends; measured delay 0 stays 0',
  board.rows.find((r) => r.stopId === '103N').delaySec === -30
  && board.rows.find((r) => r.tripId === 'trip-2').delaySec === 0
  && board.rows.find((r) => r.tripId === 'trip-2').arrival === null
  && board.rows.find((r) => r.tripId === 'trip-2')
    .predictedEpochSec === TS + 180);
check('absent optionals are null, never 0',
  board.rows.find((r) => r.tripId === 'trip-2').directionId === null
  && board.rows.find((r) => r.stopId === '103N')
    .arrival.uncertaintySec === null);
check('dated label names PREDICTED, probe owed, never live claim',
  /PREDICTED arrivals/.test(board.label)
  && /2027-01-02/.test(board.label)
  && /not live positions/.test(board.label)
  && /probe still owed/.test(board.label));
check('arrivalsForStop filters soonest-first with limit',
  m.arrivalsForStop(board, '101N').length === 2
  && m.arrivalsForStop(board, '101N', 1)[0].tripId === 'trip-2'
  && m.arrivalsForStop(board, 'nope').length === 0);

/* --- NEVER positions --- */
check('vehicle entity dropped unread and counted',
  board.counts.vehiclePositionsDropped === 1
  && board.positionsEmitted === 0
  && !board.rows.some((r) => r.tripId === 't-veh'));
check('no position key or coordinate value anywhere in board JSON',
  (() => { const j = JSON.stringify(board);
    return !/"(lat|lon|lng|latitude|longitude|position|bearing|speed|odometer)"/i
      .test(j) && !j.includes('40.7128') && !j.includes('-74.006'); })());
check('assertNoPositions passes board, throws on injected position',
  (() => { m.assertNoPositions(board);
    try { m.assertNoPositions({ rows: [{ lat: 1 }] }); return false; }
    catch { return true; } })());
check('vehicle-only feed is NO_DATA, never a position board',
  (() => { const b = m.decodeMtaGtfsRt(feed(vehicleEntity('v1')));
    return b.state === 'NO_DATA' && b.reason === 'NO_USABLE_ARRIVALS'
      && b.rows.length === 0 && b.positionsEmitted === 0
      && b.counts.vehiclePositionsDropped === 1; })());

/* --- input shapes --- */
check('base64 string input decodes identically',
  (() => { const b64 = Buffer.from(mainFeed).toString('base64');
    const b = m.decodeMtaGtfsRt(b64, { feedId: 'subway-1234567' });
    return b.state === 'PREDICTED' && b.rows.length === 4
      && b.rows[0].predictedEpochSec === board.rows[0].predictedEpochSec; })());
check('ArrayBuffer input decodes; nowEpochSec overrides reference',
  (() => { const b = m.decodeMtaGtfsRt(
      mainFeed.buffer.slice(mainFeed.byteOffset,
        mainFeed.byteOffset + mainFeed.byteLength),
      { nowEpochSec: TS + 60 });
    return b.state === 'PREDICTED' && b.rows[0].secondsUntil === 120; })());

/* --- NO_DATA on empty / garbage --- */
const noData = (input, reason) => {
  const b = m.decodeMtaGtfsRt(input);
  return b.state === 'NO_DATA' && b.rows.length === 0
    && b.positionsEmitted === 0 && b.temporal === 'PREDICTED'
    && (reason === undefined || b.reason === reason)
    && /NO_DATA/.test(b.label) && /2027-01-02/.test(b.label);
};
check('empty inputs are NO_DATA EMPTY_INPUT',
  noData(null, 'EMPTY_INPUT') && noData(undefined, 'EMPTY_INPUT')
  && noData('', 'EMPTY_INPUT') && noData(new Uint8Array(0), 'EMPTY_INPUT'));
check('garbage bytes are NO_DATA, zero rows',
  noData(new Uint8Array([0xff, 0xff, 0xff, 0xff]), 'MALFORMED')
  && noData(new Uint8Array([0x08, 0x01]), 'MALFORMED')
  && noData('!!!not-base64!!!', 'INVALID_BASE64'));
check('truncated feed is NO_DATA, never partial rows',
  noData(mainFeed.slice(0, mainFeed.length - 3), 'MALFORMED'));
check('bad wire type and invalid UTF-8 are NO_DATA',
  noData(new Uint8Array([...header(), ...tag(2, 3), 0]), 'MALFORMED')
  && noData(feed(tripEntity('e9', { routeId: '1' }, [
      lenF(2, [...lenF(2, [0xff, 0xfe]),
        ...lenF(3, event({ time: TS + 60 }))])])), 'MALFORMED'));
check('header-only feed is NO_DATA EMPTY_FEED with measured 0',
  (() => { const b = m.decodeMtaGtfsRt(new Uint8Array(header()));
    return b.state === 'NO_DATA' && b.reason === 'EMPTY_FEED'
      && b.counts.entityCount === 0 && b.rows.length === 0; })());
check('missing header is NO_DATA even with entities',
  noData(new Uint8Array(tripEntity('e1', { routeId: '1' }, [
    stu({ stopId: '101N', arrival: { time: TS + 60 } })])),
    'MISSING_HEADER'));

/* --- exclusions counted, unknown fields skipped --- */
const messy = m.decodeMtaGtfsRt(feed(
  tripEntity('m1', { tripId: 'tm', routeId: 'A' }, [
    stu({ stopId: 'A01N', arrival: { time: TS + 120 } }),
    stu({ stopId: 'A02N', arrival: { time: TS + 240 }, rel: 1 }),
    stu({ stopId: 'A03N', arrival: { time: TS + 360 }, rel: 2 }),
    stu({ arrival: { time: TS + 480 } }),
    stu({ stopId: 'A04N' }),
  ], [...lenF(1001, strF(1, 'nyct-extension')), ...varF(4, TS)]),
  lenF(2, [...strF(1, 'alert-1'), ...lenF(5, strF(1, 'x'))]),
  lenF(2, [...strF(1, 'gone'), ...varF(2, 1),
    ...lenF(3, [...lenF(1, tripDesc({ routeId: 'A' })),
      stu({ stopId: 'A01N', arrival: { time: TS + 60 } })])]),
));
check('SKIPPED/NO_DATA/no-stop/no-event excluded and counted',
  messy.state === 'PREDICTED' && messy.rows.length === 1
  && messy.rows[0].stopId === 'A01N'
  && messy.counts.skippedScheduleRelationship === 2
  && messy.counts.skippedNoStopId === 1
  && messy.counts.skippedNoEvent === 1);
check('alert skipped, deleted entity honoured, extension skipped',
  messy.counts.alertsSkipped === 1
  && messy.counts.deletedSkipped === 1
  && messy.counts.entityCount === 3
  && messy.rows[0].predictedEpochSec === TS + 120);
check('maxArrivals truncates after sort and counts it',
  (() => { const b = m.decodeMtaGtfsRt(mainFeed, { maxArrivals: 2 });
    return b.rows.length === 2 && b.counts.truncatedArrivals === 2
      && b.counts.arrivalsEmitted === 2
      && b.rows[1].stopId === '103N'; })());
check('implausible event time becomes null, not clamped',
  (() => { const b = m.decodeMtaGtfsRt(feed(tripEntity('x1',
      { routeId: '1' }, [stu({ stopId: '101N',
        arrival: { delay: 10, time: 12345 } })])));
    return b.state === 'PREDICTED'
      && b.rows[0].arrival.timeEpochSec === null
      && b.rows[0].predictedEpochSec === null
      && b.rows[0].delaySec === 10; })());

finish(report);
