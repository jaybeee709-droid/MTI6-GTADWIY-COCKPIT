/* Lane I fixture test: zero network/keys.
 * Run: node nyc-boroughs-stations-20270102-test.mjs */
import assert from 'node:assert';
import * as m from '../src/nyc-boroughs-stations-20270102.ts';
let n = 0; const check = (name, fn) => { fn(); n++; console.log(`ok ${n} - ${name}`); };
const NOW = 1767225600;

check('all 5 boroughs incl Staten Island, counties, figures UNKNOWN', () => {
  assert.deepEqual([...m.BOROUGH_IDS],
    ['bronx', 'queens', 'brooklyn', 'manhattan', 'staten-island']);
  assert.equal(m.BOROUGHS.length, 5);
  const si = m.BOROUGHS.find(b => b.id === 'staten-island');
  assert.equal(si.county, 'Richmond County');
  assert.ok(si.neighbourhoodsNamed.includes('St. George'));
  assert.ok(si.neighbourhoodsNamed.includes('Tottenville'));
  assert.ok(m.BOROUGHS.every(b => b.population === 'UNKNOWN'
    && b.neighbourhoodUniverse === 'UNKNOWN'
    && b.neighbourhoodsNamed.length >= 15));
  assert.equal(new Set(m.BOROUGHS.flatMap(b => b.neighbourhoodsNamed)).size,
    m.BOROUGHS.reduce((a, b) => a + b.neighbourhoodsNamed.length, 0));
});

check('islands: Rikers + Hart restricted exterior-only, others public', () => {
  const rikers = m.ISLANDS.find(i => i.id === 'rikers-island');
  assert.equal(rikers.access, 'RESTRICTED_EXTERIOR_ONLY');
  assert.equal(rikers.interiorDetail, 'REFUSED');
  assert.equal(rikers.borough, 'queens');
  assert.ok(m.ISLANDS.some(i => i.id === 'governors-island'));
  assert.ok(m.ISLANDS.some(i => i.id === 'city-island' && i.borough === 'bronx'));
});

check('restricted catalog: exterior only, interior/security fields refused', () => {
  assert.ok(m.RESTRICTED_NODES.length >= 4);
  assert.ok(m.RESTRICTED_NODES.every(r => r.exteriorOnly === true
    && r.interiorDetail === 'REFUSED' && r.securityDetail === 'REFUSED'));
  assert.ok(m.RESTRICTED_NODES.some(r => r.id === 'rikers-island-jails'));
  for (const f of m.RESTRICTED_REFUSED_FIELDS) {
    assert.equal(m.restrictedFieldVerdict(f).verdict, 'REFUSED', f);
  }
  assert.equal(m.restrictedFieldVerdict('anythingElse').verdict, 'REFUSED');
  assert.equal(m.restrictedFieldVerdict('name').verdict, 'ALLOWED_PUBLIC_CATALOG');
  assert.equal(m.restrictedFieldVerdict('exteriorLabel').verdict, 'ALLOWED_PUBLIC_CATALOG');
});

check('ferry: Staten Island Ferry both terminals, roster/fare UNKNOWN', () => {
  const si = m.FERRY_ROUTES.find(r => r.id === 'staten-island-ferry');
  assert.deepEqual(si.terminalsNamed.map(t => t.borough),
    ['manhattan', 'staten-island']);
  assert.equal(si.terminalUniverse, 2);
  assert.equal(si.vesselRoster, 'UNKNOWN'); assert.equal(si.fare, 'UNKNOWN');
  assert.ok(m.FERRY_ROUTES.some(r => r.id === 'nyc-ferry-system'
    && r.terminalUniverse === 'UNKNOWN'));
});

check('rail systems: subway/SIR/LIRR/Metro-North/PATH/Amtrak/AirTrain, universes UNKNOWN', () => {
  assert.deepEqual(m.RAIL_SYSTEMS.map(s => s.id),
    ['subway', 'sir', 'lirr', 'metro-north', 'path', 'amtrak', 'airtrain-jfk']);
  assert.ok(m.RAIL_SYSTEMS.every(s => s.stationUniverseNyc === 'UNKNOWN'
    && s.stationUniverseSystem === 'UNKNOWN' && s.sourceNeeded.length > 10));
  assert.ok(m.RAIL_SYSTEMS.find(s => s.id === 'subway').linesNamed.includes('7'));
  assert.equal(m.RAIL_SYSTEMS.find(s => s.id === 'sir').scope, 'NYC_ONLY');
});

check('named stations: majors only, stopId null, every borough + system present', () => {
  assert.ok(m.NAMED_STATIONS.every(s => s.major === true
    && s.complete === false && s.stopId === null));
  assert.equal(new Set(m.NAMED_STATIONS.map(s => s.id)).size,
    m.NAMED_STATIONS.length);
  for (const b of m.BOROUGH_IDS) {
    assert.ok(m.NAMED_STATIONS.some(s => s.borough === b), b);
  }
  for (const sys of m.RAIL_SYSTEMS) {
    assert.ok(m.NAMED_STATIONS.some(s => s.system === sys.id), sys.id);
  }
  // Staten Island rail = SIR only (no subway invented there)
  assert.ok(m.NAMED_STATIONS.filter(s => s.borough === 'staten-island')
    .every(s => s.system === 'sir'));
});

check('search picker: match, filters, no-match != no station, truncation sums', () => {
  const jam = m.searchStations('jamaica');
  assert.equal(jam.state, 'ROWS'); assert.equal(jam.complete, false);
  assert.ok(jam.stations.length >= 3); assert.ok(jam.countsSum);
  assert.match(jam.universeNote, /UNKNOWN/);
  const si = m.searchStations('', { borough: 'staten-island' });
  assert.ok(si.stations.every(s => s.system === 'sir'));
  assert.equal(si.counts.matched, 7);
  const path = m.searchStations('33', { system: 'path' });
  assert.ok(path.stations.some(s => s.id === 'path-33-st'));
  const none = m.searchStations('zzzz-not-a-station');
  assert.equal(none.state, 'NO_MATCH_IN_NAMED_SET');
  assert.equal(none.counts.matched, 0);
  const roots = m.searchStations('');
  assert.equal(roots.state, 'PICKER_ROOTS');
  const capped = m.searchStations('', { system: 'subway', limit: 5 });
  assert.equal(capped.counts.shown, 5);
  assert.equal(capped.counts.shown + capped.counts.truncated,
    capped.counts.matched);
  const line7 = m.searchStations('', { line: '7' });
  assert.ok(line7.stations.every(s => s.lines.includes('7')));
});

check('picker tree sums to named stations, all boroughs present', () => {
  const tree = m.stationPickerTree();
  assert.equal(tree.length, 5);
  assert.equal(tree.reduce((a, t) => a + t.namedStations, 0),
    m.NAMED_STATIONS.length);
  assert.ok(tree.every(t => t.systems.reduce((a, s) => a + s.namedStations, 0)
    === t.namedStations));
  assert.ok(tree.find(t => t.borough === 'staten-island').namedStations > 0);
});

check('arrival counts: predicted vs scheduled distinct, sums, never live', () => {
  const row = (over = {}) => ({ stationId: 'sir-st-george', system: 'sir',
    line: 'SIR', truth: 'PREDICTED_ARRIVAL', arrivalEpochSec: NOW + 300,
    tripId: 't1', ...over });
  const a = m.summarizeStationArrivals({ stationId: 'sir-st-george',
    nowEpochSec: NOW, feedTimestampEpochSec: NOW - 10, rows: [
      row(), row(), // duplicate
      row({ tripId: 's1', truth: 'SCHEDULED', arrivalEpochSec: NOW + 900 }),
      row({ tripId: 'x1', scheduleRelationship: 'CANCELED' }),
      row({ tripId: 'x2', arrivalEpochSec: null }),
      row({ tripId: 'x3', stationId: 'sir-tottenville' }),
      row({ tripId: 'x4', arrivalEpochSec: NOW + 600, latitude: 40.6 }),
    ] });
  assert.deepEqual([a.counts.input, a.counts.shown, a.counts.predicted,
    a.counts.scheduled, a.counts.refused, a.counts.deduped,
    a.counts.positionsStripped], [7, 3, 2, 1, 3, 1, 1]);
  assert.equal(a.nextPredictedMin, 5); assert.equal(a.nextScheduledMin, 15);
  assert.equal(a.isLive, false); assert.equal(a.canPaintObserved, false);
  assert.ok(a.countsSum);
});

check('arrival counts: NO_DATA vs EMPTY_ANSWERED vs stale withheld', () => {
  const empty = m.summarizeStationArrivals(
    { stationId: 'path-wtc', rows: [], nowEpochSec: NOW });
  assert.equal(empty.state, 'NO_DATA');
  assert.equal(empty.nextPredictedMin, null); // never 0-for-absence
  const answered = m.summarizeStationArrivals({ stationId: 'path-wtc',
    rows: [], nowEpochSec: NOW, feedAnsweredEmpty: true });
  assert.equal(answered.state, 'EMPTY_ANSWERED');
  const stale = m.summarizeStationArrivals({ stationId: 'path-wtc',
    nowEpochSec: NOW, feedTimestampEpochSec: NOW - 9999, rows: [
      { stationId: 'path-wtc', system: 'path', line: 'x',
        truth: 'PREDICTED_ARRIVAL', arrivalEpochSec: NOW + 300, tripId: 'p' },
      { stationId: 'path-wtc', system: 'path', line: 'x',
        truth: 'SCHEDULED', arrivalEpochSec: NOW + 900, tripId: 's' },
    ] });
  assert.equal(stale.counts.staleWithheld, 1);
  assert.equal(stale.counts.scheduled, 1); assert.ok(stale.countsSum);
  const unknownStation = m.summarizeStationArrivals(
    { stationId: 'nope', rows: [{ stationId: 'nope', system: 'subway',
      line: '1', truth: 'SCHEDULED', arrivalEpochSec: NOW + 60 }],
      nowEpochSec: NOW });
  assert.equal(unknownStation.counts.refused, 1);
  assert.equal(unknownStation.state, 'NO_DATA');
});

check('audit: partitions sum, gaps named, universe UNKNOWN, no execute', () => {
  const a = m.nycAudit();
  assert.equal(a.boroughs, 5); assert.equal(a.canExecute, false);
  assert.equal(a.stationUniverse, 'UNKNOWN');
  assert.ok(a.partitionsSum);
  assert.equal(Object.values(a.namedStationsBySystem).reduce((x, y) => x + y, 0),
    a.namedStations);
  assert.equal(Object.values(a.namedStationsByBorough).reduce((x, y) => x + y, 0),
    a.namedStations);
  assert.equal(Object.values(a.neighbourhoodsNamedByBorough)
    .reduce((x, y) => x + y, 0), a.neighbourhoodsNamed);
  assert.ok(a.namedStationsByBorough['staten-island'] > 0);
  assert.equal(a.gaps, m.NYC_GAPS.length);
  assert.ok(m.NYC_GAPS.every(g => g.lawfulOnly === true
    && g.sourceNeeded.length > 10));
  assert.ok(m.NYC_GAPS.some(g => g.id === 'gap-rikers-facilities'));
  assert.ok(m.NYC_GAPS.some(g => g.id === 'gap-ferry-roster-schedule'));
  console.log('audit:', JSON.stringify(a));
});
console.log(`\n${n}/${n} checks passed`);
