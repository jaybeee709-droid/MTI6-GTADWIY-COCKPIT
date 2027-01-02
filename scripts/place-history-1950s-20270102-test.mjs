/* Lane K fixture test: zero network/keys.
 * Run: node place-history-1950s-20270102-test.mjs */
import assert from 'node:assert';
import * as m from '../src/place-history-1950s-20270102.ts';
let n = 0; const check = (name, fn) => { fn(); n++; console.log(`ok ${n} - ${name}`); };
const rows = m.TRANSPORT_NODE_ROWS;
const byId = (id) => rows.find(r => r.id === id);

check('catalog validates clean; all counts sum', () => {
  assert.deepEqual(m.placeHistoryProblems(), []);
  const c = m.transportCounts();
  assert.ok(m.countsSum(c));
  assert.equal(c.total, rows.length);
  assert.equal(c.byScope.NYC + c.byScope.US + c.byScope.WORLD, c.total);
  console.log('   transport:', JSON.stringify({ total: c.total, wired: c.wired, catalog: c.catalog, faded: c.faded, gap: c.gap, byScope: c.byScope }));
});

check('every node category present, buckets sum per category', () => {
  const c = m.transportCounts();
  assert.equal(m.NODE_CATEGORIES.length, 10);
  for (const cat of m.NODE_CATEGORIES) {
    assert.ok(c.byCategory[cat].total >= 1, cat);
    assert.ok(m.countsSum(c.byCategory[cat]), cat);
  }
  const catSum = m.NODE_CATEGORIES.reduce((s, cat) => s + c.byCategory[cat].total, 0);
  assert.equal(catSum, c.total);
  for (const b of ['wired', 'catalog', 'faded', 'gap']) assert.ok(c[b] >= 1, b);
});

check('airports/stations/bus stops each have a named gap (never "all")', () => {
  for (const id of ['gap-airport-completeness', 'gap-world-rail-stations',
    'gap-world-metro-stations', 'gap-world-bus-stops', 'gap-bus-terminal-registry'])
    assert.equal(byId(id)?.bucket, 'gap', id);
  for (const r of rows.filter(r => r.bucket === 'gap')) {
    assert.equal(r.link, null, r.id);
    assert.match(m.nodeLabel(r), /NO_DATA gap/);
  }
});

check('wired = repo evidence only; predicted never positions/LIVE', () => {
  const wired = rows.filter(r => r.bucket === 'wired');
  assert.deepEqual(wired.map(r => r.id).sort(), ['bart-stations', 'mta-subway-stations']);
  for (const r of wired) assert.ok(r.evidence.length > 10, r.id);
  assert.match(byId('mta-subway-stations').gives, /PREDICTED arrivals only/);
  assert.equal(byId('mbta-stations').bucket, 'faded'); // paint blocked
  assert.ok(rows.every(r => r.isLive === false));
  assert.equal(m.PLACE_HISTORY_CAN_EXECUTE, false);
});

check('faded rows inert + say what turns them on; keyed never wired', () => {
  for (const r of rows.filter(r => r.bucket === 'faded')) {
    assert.ok(r.turnsOn.length > 10, r.id);
    assert.match(m.nodeLabel(r), /waiting/);
  }
  assert.ok(rows.filter(r => r.access === 'key-required' || r.access === 'paid-licence')
    .every(r => r.bucket !== 'wired'));
  assert.equal(byId('faded-transitland-rest').bucket, 'faded');
});

check('licences stated per row; OurAirports public domain, OSM ODbL', () => {
  assert.ok(rows.every(r => r.licence.length > 0));
  assert.match(byId('ourairports-world').licence, /Public domain/);
  assert.match(byId('osm-bus-stops').licence, /ODbL/);
  assert.match(byId('transitland-atlas-stops').licence, /CC-BY/);
});

check('archives: Wikimedia/NARA/NYPL/LOC all present, counts sum', () => {
  assert.deepEqual(m.ARCHIVE_SOURCES.map(a => a.id).sort(),
    ['loc', 'nara', 'nypl', 'wikimedia-commons']);
  const hc = m.historyCounts();
  assert.ok(m.countsSum(hc.archives));
  assert.equal(hc.archives.total, 4);
  const wiki = m.ARCHIVE_SOURCES.find(a => a.id === 'wikimedia-commons');
  assert.equal(wiki.bucket, 'wired');
  assert.match(wiki.evidence, /25 credited/);
  assert.equal(m.ARCHIVE_SOURCES.find(a => a.id === 'nypl').bucket, 'faded');
  for (const a of m.ARCHIVE_SOURCES) {
    assert.match(a.licenceRule, /Per|filter|varies|decides/i, a.id);
    assert.ok(a.creditRule.length > 10, a.id);
  }
  console.log('   archives:', JSON.stringify(hc.archives));
});

check('decade buckets 1950s-2020s exactly 8, counts sum', () => {
  assert.deepEqual([...m.DECADES],
    ['1950s', '1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s']);
  assert.equal(m.decadeOf(1950), '1950s');
  assert.equal(m.decadeOf(1976), '1970s');
  assert.equal(m.decadeOf(2029), '2020s');
  assert.equal(m.decadeOf(1949), null);
  assert.equal(m.decadeOf(2030), null);
  const hc = m.historyCounts();
  assert.equal(hc.decades, 8);
  assert.equal(hc.decadesWithItems + hc.decadesNoData, 8);
  console.log('   history:', JSON.stringify(hc));
});

check('Union Square example: 2 sourced stories, 0 photos, rest NO_DATA', () => {
  const p = m.UNION_SQUARE_HISTORY;
  assert.equal(p.placeId, 'union-square-14th');
  assert.equal(p.canExecute, false);
  const hc = m.historyCounts(p);
  assert.equal(hc.items, 2); assert.equal(hc.stories, 2); assert.equal(hc.photos, 0);
  assert.equal(hc.decadesWithItems, 2); assert.equal(hc.decadesNoData, 6);
  const b70 = p.buckets.find(b => b.decade === '1970s');
  assert.equal(b70.items[0].year, 1976);
  assert.match(b70.items[0].summary, /August 30, 1976/);
  const b80 = p.buckets.find(b => b.decade === '1980s');
  assert.equal(b80.items[0].year, 1985);
  for (const b of p.buckets.filter(b => b.status === m.NO_DATA)) {
    assert.equal(b.items.length, 0, b.decade);
    assert.ok(b.searchRoutes.length >= 4, b.decade);
    assert.match(m.decadeLabel(b), /NO_DATA yet/);
  }
});

check('every history item: licence+credit+date+https source, gated', () => {
  for (const i of m.UNION_SQUARE_ITEMS) {
    assert.deepEqual(m.historyItemProblems(i), [], i.id);
    assert.equal(i.checkedDate, '2027-01-02');
  }
  // gate actually bites: invented/undated/uncredited items fail
  const bad = { id: 'x', kind: 'photo', year: 1965, title: 't', summary: 's',
    archive: 'web-source', licence: 'UNKNOWN', credit: '',
    sourceUrl: 'http://example.com', checkedDate: 'soon' };
  assert.ok(m.historyItemProblems(bad).length >= 5);
});

check('buildPlaceHistory is pure + generic (any place, empty = 8 NO_DATA)', () => {
  const p = m.buildPlaceHistory('test-place', 'Test Place', ['World', 'Test Place'], []);
  assert.equal(p.buckets.length, 8);
  assert.ok(p.buckets.every(b => b.status === m.NO_DATA && b.items.length === 0));
  assert.ok(p.buckets.every(b => b.searchRoutes.some(r => r.includes('Test Place'))));
  const item = { ...m.UNION_SQUARE_ITEMS[0], id: 'y', year: 1955 };
  const q = m.buildPlaceHistory('test-place', 'Test Place', ['World'], [item]);
  assert.equal(q.buckets[0].decade, '1950s');
  assert.equal(q.buckets[0].status, 'HAS_ITEMS');
  assert.equal(q.buckets.filter(b => b.status === m.NO_DATA).length, 7);
});

console.log(`\n${n}/${n} checks passed`);
