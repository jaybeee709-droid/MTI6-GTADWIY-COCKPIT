/* Lane L fixture test: zero network/keys.
 * Run: node building-history-20270102-test.mjs */
import assert from 'node:assert';
import * as m from '../src/building-history-20270102.ts';
let n = 0; const check = (name, fn) => { fn(); n++; console.log(`ok ${n} - ${name}`); };
const rows = m.BUILDING_SOURCE_ROWS;
const byId = (id) => rows.find(r => r.id === id);

check('catalog validates clean; counts wired+catalog+faded+gap+blocked sum', () => {
  assert.deepEqual(m.buildingProblems(), []);
  const c = m.buildingCounts();
  assert.ok(m.countsSum(c));
  assert.deepEqual(
    { wired: c.wired, catalog: c.catalog, faded: c.faded, gap: c.gap, blocked: c.blocked, total: c.total },
    { wired: 2, catalog: 16, faded: 2, gap: 5, blocked: 5, total: 30 });
  assert.equal(c.total, rows.length);
  console.log('   counts:', JSON.stringify({ total: c.total, wired: c.wired, catalog: c.catalog, faded: c.faded, gap: c.gap, blocked: c.blocked }));
});

check('every section present, buckets sum per section, sections sum to total', () => {
  const c = m.buildingCounts();
  assert.deepEqual([...m.BUILDING_SECTIONS],
    ['history-archive', 'cam', 'business', 'home', 'property-platform', 'occupant']);
  for (const s of m.BUILDING_SECTIONS) {
    assert.ok(c.bySection[s].total >= 1, s);
    assert.ok(m.countsSum(c.bySection[s]), s);
  }
  assert.equal(m.BUILDING_SECTIONS.reduce((sum, s) => sum + c.bySection[s].total, 0), c.total);
  for (const b of m.BUCKETS) assert.ok(c[b] >= 1, b);
});

check('decade buckets 1950s-2020s exactly 8; decadeOf edges', () => {
  assert.deepEqual([...m.DECADES],
    ['1950s', '1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s']);
  assert.equal(m.decadeOf(1950), '1950s');
  assert.equal(m.decadeOf(1999), '1990s');
  assert.equal(m.decadeOf(2029), '2020s');
  assert.equal(m.decadeOf(1949), null);
  assert.equal(m.decadeOf(2030), null);
  assert.equal(m.decadeOf(1976.5), null);
});

check('Union Square example invents nothing: all NO_DATA, 8 empty decades', () => {
  const b = m.UNION_SQUARE_BUILDING_EXAMPLE;
  assert.equal(b.placeRef, 'union-square-14th');
  for (const f of ['address', 'yearBuilt', 'floors', 'kind']) assert.equal(b[f], m.NO_DATA, f);
  assert.equal(b.spacesStatus, m.NO_DATA); assert.equal(b.spaces.length, 0);
  assert.equal(b.occupantsStatus, m.NO_DATA); assert.equal(b.occupants.length, 0);
  const tc = m.timelineCounts();
  assert.deepEqual(tc, { decades: 8, decadesWithItems: 0, decadesNoData: 8, items: 0, photos: 0, stories: 0 });
  for (const t of b.timeline) {
    assert.equal(t.status, m.NO_DATA, t.decade);
    assert.equal(t.items.length, 0, t.decade);
    assert.ok(t.searchRoutes.length >= 4, t.decade);
    assert.match(m.decadeLabel(t), /NO_DATA yet/);
  }
  assert.equal(b.canExecute, false); assert.equal(b.isLive, false);
  assert.equal(m.BUILDING_CAN_EXECUTE, false);
});

check('history gate: archive+licence+credit+item page or dropped to NO_DATA', () => {
  // Synthetic fixture item only — not a claimed building fact.
  const good = { id: 'fixture-1', kind: 'photo', year: 1976, summary: 'fixture',
    archive: 'wikimedia-commons', licence: 'CC BY 4.0', credit: 'Fixture Photographer',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fixture.jpg', checkedDate: '2027-01-02' };
  assert.deepEqual(m.historyItemProblems(good), []);
  const t = m.buildTimeline([good]);
  assert.equal(t.find(x => x.decade === '1970s').status, 'HAS_ITEMS');
  assert.equal(m.timelineCounts(t).decadesNoData, 7);
  for (const bad of [
    { ...good, licence: 'UNKNOWN' }, { ...good, credit: '' },
    { ...good, sourceUrl: 'https://commons.wikimedia.org/w/index.php?search=fixture' },
    { ...good, sourceUrl: 'http://example.org/item' },
    { ...good, year: 1940 }, { ...good, checkedDate: 'soon' },
  ]) {
    assert.ok(m.historyItemProblems(bad).length >= 1, JSON.stringify(bad));
    assert.equal(m.timelineCounts(m.buildTimeline([bad])).items, 0);
  }
});

check('archives credited: Commons wired, LOC/NARA/NYC catalog, NYPL faded', () => {
  assert.equal(byId('archive-wikimedia-commons').bucket, 'wired');
  assert.match(byId('archive-wikimedia-commons').evidence, /0 for Union Square/);
  for (const id of ['archive-loc', 'archive-nara', 'archive-nyc-records'])
    assert.equal(byId(id).bucket, 'catalog', id);
  assert.equal(byId('archive-nypl').bucket, 'faded');
  assert.match(m.rowLabel(byId('archive-nypl')), /waiting/);
  assert.equal(byId('gap-building-history-items').bucket, 'gap');
  assert.equal(byId('gap-building-history-items').link, null);
});

check('cams PUBLIC only: street/landmark/EarthCam allowed, private/security refused', () => {
  for (const k of ['street-public', 'landmark-public', 'earthcam-catalog'])
    assert.equal(m.camDecision(k).decision, 'ALLOW_PUBLIC_CATALOG', k);
  for (const k of ['private', 'security', 'doorbell', 'interior-private',
    'enforcement', 'credential-gated', 'pirate-restream'])
    assert.equal(m.camDecision(k).decision, 'REFUSED', k);
  assert.equal(byId('cam-earthcam-catalog').bucket, 'catalog');
  assert.equal(byId('cam-earthcam-catalog').link, 'https://www.earthcam.com/');
  assert.equal(byId('cam-windy-stills').bucket, 'wired');
  assert.match(byId('cam-windy-stills').turnsOn, /never live video/);
  assert.equal(byId('cam-private-security-refused').bucket, 'blocked');
  assert.equal(byId('cam-private-security-refused').link, null);
  assert.equal(byId('gap-cam-on-building').bucket, 'gap');
});

check('cam gates stay blocked: NYCDOT agreement, 511NY do-not-re-apply', () => {
  assert.equal(byId('cam-nycdot').bucket, 'blocked');
  assert.match(byId('cam-nycdot').evidence, /BLOCKED_AGREEMENT/);
  assert.equal(byId('cam-511ny').bucket, 'blocked');
  assert.match(byId('cam-511ny').turnsOn, /do NOT re-apply/);
  assert.match(m.rowLabel(byId('cam-nycdot')), /blocked gate/);
});

check('space labels: VERIFIED needs evidence; reconstructed capped, fictional honest', () => {
  const v = m.spaceLabel({ space: 'business', view: 'exterior', hasVerifiedEvidence: true,
    evidenceNote: 'official business photo, checked 2027-01-02', hasFootprintOrFacts: true });
  assert.equal(v.authenticity, 'VERIFIED'); assert.equal(v.showAsReal, true);
  const r = m.spaceLabel({ space: 'business', view: 'interior', hasVerifiedEvidence: false,
    evidenceNote: '', hasFootprintOrFacts: true });
  assert.equal(r.authenticity, 'RECONSTRUCTED'); assert.equal(r.showAsReal, false);
  assert.equal(r.confidenceCeiling, 85);
  const f = m.spaceLabel({ space: 'home', view: 'exterior', hasVerifiedEvidence: false,
    evidenceNote: '', hasFootprintOrFacts: false });
  assert.equal(f.authenticity, 'FICTIONAL'); assert.equal(f.showAsReal, false);
  // No evidence note = never VERIFIED, even if the flag is set.
  assert.notEqual(m.spaceLabel({ space: 'business', view: 'exterior',
    hasVerifiedEvidence: true, evidenceNote: '', hasFootprintOrFacts: false }).authenticity, 'VERIFIED');
});

check('private home interior never VERIFIED (listing or otherwise)', () => {
  for (const ev of [
    { space: 'home', view: 'interior', hasVerifiedEvidence: true,
      evidenceNote: 'listing photos', hasFootprintOrFacts: true, fromListingOnly: true },
    { space: 'home', view: 'interior', hasVerifiedEvidence: true,
      evidenceNote: 'claimed evidence', hasFootprintOrFacts: true },
  ]) {
    const l = m.spaceLabel(ev);
    assert.notEqual(l.authenticity, 'VERIFIED');
    assert.equal(l.showAsReal, false);
  }
  assert.ok(m.spaceProblems({ id: 'x', space: 'home', view: 'interior', publicName: m.NO_DATA,
    authenticity: 'VERIFIED', showAsReal: true, confidence: 100,
    credit: 'c', sourceUrl: 'https://example.org/' }).length >= 1);
  assert.ok(m.spaceProblems({ id: 'y', space: 'business', view: 'exterior', publicName: 'Fixture',
    authenticity: 'RECONSTRUCTED', showAsReal: false, confidence: 99,
    credit: 'c', sourceUrl: null }).length >= 1); // over 85 ceiling
  assert.equal(byId('home-interior-private-refused').bucket, 'blocked');
  assert.match(byId('home-interior-reconstruction').evidence, /ceiling 85/);
});

check('property platforms: 6 catalog official link-outs, no listing claimed', () => {
  const p = rows.filter(r => r.section === 'property-platform');
  assert.deepEqual(p.map(r => r.id).sort(), ['platform-apartments', 'platform-hotpads',
    'platform-realtor', 'platform-redfin', 'platform-trulia', 'platform-zillow']);
  for (const r of p) {
    assert.equal(r.bucket, 'catalog', r.id);
    assert.ok(r.link.startsWith('https://'), r.id);
    assert.match(r.turnsOn, /no scraping/);
    assert.match(r.turnsOn, /no listing at this building claimed/);
  }
  assert.equal(byId('platform-hotpads').link, 'https://hotpads.com/');
});

check('occupants public only: private residents refused, public needs source', () => {
  for (const k of ['business-public', 'public-office', 'public-venue'])
    assert.equal(m.occupantDecision(k).decision, 'ALLOW_PUBLIC', k);
  for (const k of ['private-resident', 'private-individual'])
    assert.equal(m.occupantDecision(k).decision, 'REFUSED', k);
  assert.ok(m.occupantProblems({ id: 'a', kind: 'private-resident', publicName: 'Fixture',
    sourceUrl: 'https://example.org/', credit: 'c' }).length >= 1);
  assert.ok(m.occupantProblems({ id: 'b', kind: 'business-public', publicName: 'Fixture',
    sourceUrl: '', credit: 'c' }).length >= 1);
  assert.deepEqual(m.occupantProblems({ id: 'c', kind: 'business-public', publicName: 'Fixture',
    sourceUrl: 'https://example.org/', credit: 'Fixture official site' }), []);
  assert.equal(byId('occupant-private-refused').bucket, 'blocked');
  assert.equal(byId('gap-occupants').bucket, 'gap');
});

check('faded inert + turnsOn; gap NO_DATA linkless; nothing live/executable', () => {
  for (const r of rows.filter(r => r.bucket === 'faded')) {
    assert.ok(r.turnsOn.length > 10, r.id);
    assert.match(m.rowLabel(r), /waiting/, r.id);
  }
  for (const r of rows.filter(r => r.bucket === 'gap')) {
    assert.equal(r.link, null, r.id);
    assert.match(m.rowLabel(r), /NO_DATA gap/, r.id);
  }
  assert.ok(rows.every(r => r.isLive === false && r.credit && r.evidence));
  const s = m.buildingSummary();
  assert.equal(s.live, 0); assert.equal(s.execution, 'DISABLED');
  assert.ok(m.BUILDING_RULES.length >= 6);
});

console.log(`\n${n}/${n} checks passed`);
