/* Lane J fixture test: zero network/keys. Run: node bus-train-cams-20270102-test.mjs */
import assert from 'node:assert';
import * as m from '../src/bus-train-cams-20270102.ts';
let n = 0; const check = (name, fn) => { fn(); n++; console.log(`ok ${n} - ${name}`); };
const rows = m.BUS_TRAIN_CAM_ROWS;
const byId = (id) => rows.find(r => r.id === id);

check('catalog validates clean; counts sum', () => {
  assert.deepEqual(m.busTrainCamProblems(), []);
  const c = m.busTrainCamCounts();
  assert.ok(m.countsSum(c));
  assert.equal(c.total, rows.length);
  console.log('   counts:', JSON.stringify(c));
});
check('every bucket present: wired/catalog/faded/gap/blocked', () => {
  const c = m.busTrainCamCounts();
  for (const b of ['wired', 'catalog', 'faded', 'gap', 'blocked'])
    assert.ok(c[b] >= 1, `${b} empty`);
  assert.ok(c.byScope.NYC >= 1 && c.byScope.US >= 1 && c.byScope.WORLD >= 1);
  assert.ok(c.byMode.bus >= 1 && c.byMode.train >= 1);
});
check('blocked = restricted security, no link, fully inert', () => {
  const blocked = rows.filter(r => r.bucket === 'blocked');
  assert.ok(blocked.length >= 5);
  for (const r of blocked) {
    assert.equal(r.kind, 'restricted-security');
    assert.equal(r.link, null);
    assert.equal(r.truth, 'NONE_BLOCKED');
    assert.equal(r.canEmbed, false);
    assert.equal(r.canPaintObserved, false);
    assert.match(m.rowLabel(r), /Blocked/);
  }
  // NYC onboard bus/train + platform + PATH/NJT all named
  for (const id of ['blocked-mta-onboard-bus', 'blocked-mta-onboard-train',
    'blocked-mta-station-security', 'blocked-path-njt-security',
    'blocked-world-onboard-security'])
    assert.equal(byId(id)?.bucket, 'blocked', id);
});
check('nothing claims live; nothing embeds; nothing paints observed', () => {
  assert.ok(rows.every(r => r.isLive === false));
  assert.ok(rows.every(r => r.canEmbed === false));
  assert.ok(rows.every(r => r.canPaintObserved === false));
  assert.equal(m.BUS_TRAIN_CAMS_CAN_EXECUTE, false);
});
check('predicted vs observed labels kept distinct', () => {
  assert.equal(byId('mta-subway-gtfsrt').truth, 'PREDICTED_ARRIVAL');
  assert.equal(byId('mta-subway-gtfsrt').bucket, 'wired');
  assert.match(m.rowLabel(byId('mta-subway-gtfsrt')), /predicted arrivals only/);
  assert.equal(byId('bart-gtfsrt').truth, 'PREDICTED_ARRIVAL'); // never positions
  assert.equal(byId('mbta-gtfsrt').truth, 'OBSERVED_CANDIDATE');
  assert.equal(byId('mbta-gtfsrt').bucket, 'faded'); // paint blocked till probe
  assert.equal(byId('mta-bus-time').truth, 'OBSERVED_CANDIDATE');
  assert.equal(byId('mta-bus-time').access, 'key-required');
  const c = m.busTrainCamCounts();
  assert.ok(c.predicted >= 1 && c.observedCandidate >= 1);
});
check('EarthCam/railfan = catalog link-out, never embed', () => {
  for (const id of ['earthcam-nyc-rail', 'earthcam-rail-us', 'virtual-railfan', 'railstream']) {
    assert.equal(byId(id).bucket, 'catalog', id);
    assert.equal(byId(id).truth, 'CAMERA_PUBLIC_LINK_OUT', id);
    assert.ok(byId(id).link?.startsWith('https://'), id);
  }
  assert.match(byId('earthcam-nyc-rail').licence, /paid licence/);
});
check('faded rows name what turns them on; keyed never wired', () => {
  for (const r of rows.filter(r => r.bucket === 'faded')) {
    assert.ok(r.turnsOn.length > 10, r.id);
    assert.match(m.rowLabel(r), /Waiting/);
  }
  assert.ok(rows.filter(r => r.access === 'key-required')
    .every(r => r.bucket !== 'wired'));
  assert.equal(byId('nycdot-traffic-cams').bucket, 'faded');
  assert.equal(byId('511ny-cams').bucket, 'faded');
});
check('gap rows named, link null, "all" never claimed', () => {
  const gaps = rows.filter(r => r.bucket === 'gap');
  assert.ok(gaps.length >= 3);
  assert.ok(gaps.every(r => r.link === null && r.truth === 'NONE_GAP'));
  assert.ok(byId('gap-world-bus-cams'));
  assert.ok(byId('gap-nyc-subway-platform-public-cam'));
});
check('cameras vs position feeds counted separately', () => {
  const c = m.busTrainCamCounts();
  assert.ok(c.cameras >= 1 && c.positionFeeds >= 1);
  assert.ok(c.cameras + c.positionFeeds + c.blocked <= c.total);
});
check('validator catches hostile rows', () => {
  const bad = [...rows,
    { ...byId('blocked-mta-onboard-bus'), id: 'x1', link: 'https://example.com/' },
    { ...byId('mta-subway-gtfsrt'), id: 'x2', canPaintObserved: true },
    { ...byId('earthcam-nyc-rail'), id: 'earthcam-nyc-rail' }, // dup id
  ];
  const p = m.busTrainCamProblems(bad);
  assert.ok(p.some(s => s.includes('blocked row must carry no link')));
  assert.ok(p.some(s => s.includes('predicted must never paint observed')));
  assert.ok(p.some(s => s.includes('duplicate id')));
});
console.log(`\n${n}/${n} checks passed`);
