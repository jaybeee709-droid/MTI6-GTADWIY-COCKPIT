/* Lane B fixture test: zero network/keys. Run: node transit-decode-20270102-test.mjs */
import assert from 'node:assert';
import * as m from '../src/transit-decode-20270102.ts';
let n = 0; const check = (name, fn) => { fn(); n++; console.log(`ok ${n} - ${name}`); };
const NOW = 1767225600;
const row = (over = {}) => ({ line: 'L', feed: 'subway-l',
  truth: 'PREDICTED_ARRIVAL', arrivalEpochSec: NOW + 300,
  direction: 'NORTHBOUND', tripId: 't1', ...over });

check('agency status: 3 agencies, none paint, MTA/BART never positions', () => {
  assert.equal(m.AGENCY_DECODE_JOIN_STATUS.length, 3);
  assert.ok(m.AGENCY_DECODE_JOIN_STATUS.every(a => a.canPaintObserved === false));
  assert.equal(m.agencyStatus('mta').decode, 'GATEWAY_BYTES_ONLY_DECODE_OWED');
  assert.equal(m.agencyStatus('mta').positions, 'NEVER_ON_THIS_SURFACE');
  assert.equal(m.agencyStatus('mbta').decode, 'FIXTURE_VERIFIED');
  assert.equal(m.agencyStatus('mbta').positions, 'CANDIDATE_PAINT_BLOCKED');
  assert.equal(m.agencyStatus('bart').positions, 'NEVER_ON_THIS_SURFACE');
  assert.match(m.agencyStatus('bart').note, /permanently/);
});
check('Union Sq: 8 lines L/N/Q/R/W/4/5/6 across 3 feeds', () => {
  assert.deepEqual([...m.UNION_SQ_LINES], ['L','N','Q','R','W','4','5','6']);
  assert.equal(new Set(Object.values(m.UNION_SQ_FEED_BY_LINE)).size, 3);
  assert.equal(m.UNION_SQ_FEED_BY_LINE['6'], 'subway-1234567');
});
check('empty input = NO_DATA all lines, minutes null never 0', () => {
  const b = m.buildUnionSqBoard({ rows: [], nowEpochSec: NOW });
  assert.equal(b.state, 'NO_DATA'); assert.equal(b.isLive, false);
  assert.ok(b.lines.every(l => l.state === 'NO_DATA' && l.minutesAway === null));
  assert.ok(m.boardCountsSum(b));
});
check('answered-empty distinct from NO_DATA', () => {
  const b = m.buildUnionSqBoard({ rows: [], nowEpochSec: NOW, feedAnsweredEmpty: true });
  assert.equal(b.state, 'EMPTY_ANSWERED');
  assert.ok(b.lines.every(l => l.state === 'EMPTY_ANSWERED'));
});
check('predicted vs scheduled labels kept distinct, sorted', () => {
  const b = m.buildUnionSqBoard({ nowEpochSec: NOW, feedTimestampEpochSec: NOW - 10, rows: [
    row({ arrivalEpochSec: NOW + 600, tripId: 'p2' }),
    row({ arrivalEpochSec: NOW + 180, tripId: 's1', truth: 'SCHEDULED' }),
    row({ line: '4', feed: 'subway-1234567', arrivalEpochSec: NOW + 120, tripId: 'p4' }),
  ]});
  const L = b.lines.find(l => l.line === 'L');
  assert.deepEqual(L.arrivals.map(a => a.label), ['Scheduled', 'Predicted']);
  assert.equal(L.minutesAway, 3);
  assert.equal(b.counts.predicted, 2); assert.equal(b.counts.scheduled, 1);
  assert.ok(b.lines.flatMap(l => l.arrivals).every(a => !a.isLive && !a.canPaintObserved));
  assert.ok(m.boardCountsSum(b));
});
check('refusals: wrong line/feed, canceled, null time, long past; dedupe; position stripped', () => {
  const b = m.buildUnionSqBoard({ nowEpochSec: NOW, rows: [
    row(), row(), // duplicate
    row({ line: 'A', feed: 'subway-ace', tripId: 'x1' }),
    row({ line: 'N', feed: 'subway-l', tripId: 'x2' }), // wrong feed group
    row({ tripId: 'x3', scheduleRelationship: 'CANCELED' }),
    row({ tripId: 'x4', arrivalEpochSec: null }),
    row({ tripId: 'x5', arrivalEpochSec: NOW - 3600 }),
    row({ tripId: 'x6', arrivalEpochSec: NOW + 420, latitude: 40.73, longitude: -73.99 }),
  ]});
  assert.deepEqual([b.counts.input, b.counts.shown, b.counts.refused,
    b.counts.deduped, b.counts.positionsStripped], [8, 2, 5, 1, 1]);
  assert.ok(!('latitude' in b.lines[0].arrivals[1]));
  assert.ok(m.boardCountsSum(b));
});
check('stale feed withholds predictions, scheduled still shown', () => {
  const b = m.buildUnionSqBoard({ nowEpochSec: NOW,
    feedTimestampEpochSec: NOW - 999, rows: [row(),
      row({ truth: 'SCHEDULED', tripId: 's', arrivalEpochSec: NOW + 900 })] });
  assert.equal(b.counts.staleWithheld, 1); assert.equal(b.counts.scheduled, 1);
  assert.equal(b.lines.find(l => l.line === 'N').state, 'STALE_NO_DATA');
  assert.ok(m.boardCountsSum(b));
});
check('future-skewed feed also stale; unknown direction not guessed; per-line cap truncates counted', () => {
  const rows = Array.from({ length: 6 }, (_, i) =>
    row({ tripId: `t${i}`, arrivalEpochSec: NOW + 60 * (i + 1), direction: undefined }));
  const b = m.buildUnionSqBoard({ rows, nowEpochSec: NOW, perLine: 4 });
  assert.equal(b.counts.shown, 4); assert.equal(b.counts.truncated, 2);
  assert.ok(b.lines[0].arrivals.every(a => a.direction === 'UNKNOWN'));
  const skew = m.buildUnionSqBoard({ rows: [row()], nowEpochSec: NOW,
    feedTimestampEpochSec: NOW + 999 });
  assert.equal(skew.state, 'STALE_NO_DATA'); assert.equal(skew.counts.shown, 0);
});
console.log(`\n${n}/${n} checks passed`);
