// Lane C counts-sum test. Run: node source-hunt-americas-europe-20270102.test.mjs
// Node >=22.6 type-stripping imports the erasable TS directly; no deps.
import assert from 'node:assert/strict';
import { LANE_C_SOURCES, LANE_C_WIRED, laneCCounts, validateLaneC }
  from '../src/source-hunt-americas-europe-20270102.ts';

const c = laneCCounts();
console.log(JSON.stringify(c, null, 2));

assert.deepEqual(validateLaneC(), [], 'validator errors');
assert.equal(LANE_C_WIRED, 0);
assert.equal(c.wired, 0, 'wired must be 0');
assert.equal(c.catalog + c.faded + c.gap, c.total, 'catalog+faded+gap = total');
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
assert.equal(sum(c.bySlice), c.total, 'bySlice sums to total');
assert.equal(sum(c.byRegion), c.total, 'byRegion sums to total');
assert.equal(sum(c.byCategory), c.total, 'byCategory sums to total');
assert.equal(sum(c.byAuthClass), c.total, 'byAuthClass sums to total');
assert.equal(new Set(LANE_C_SOURCES.map((x) => x.id)).size, c.total, 'unique ids');
for (const a of ['A', 'B', 'C', 'D', 'E', 'F', 'G'])
  assert.ok(c.byAuthClass[a] > 0, `auth ${a} present`);
for (const x of LANE_C_SOURCES) {
  assert.equal(x.wired, false); assert.equal(x.canExecute, false);
  assert.ok(x.licence && x.commercialUse, `${x.id} licence flags`);
  if (x.state === 'GAP') assert.equal(x.officialUrl, null, `${x.id} gap url null`);
  if (x.officialUrl) assert.ok(x.officialUrl.startsWith('https://'), `${x.id} https`);
  const blob = JSON.stringify(x).toLowerCase();
  assert.ok(!blob.includes('magnet:') && !blob.includes('infohash')
    && !blob.includes('.torrent'), `${x.id} no magnet/infohash/.torrent`);
  if (x.transport === 'ONION_SERVICE_METADATA_ONLY')
    assert.equal(x.state, 'FADED', `${x.id} onion faded link-out only`);
}
assert.ok(c.torrentMetadataOnly > 0 && c.onionMetadataOnly > 0);
console.log(`PASS laneC total=${c.total} wired=0 catalog=${c.catalog} faded=${c.faded} gap=${c.gap} torrentMeta=${c.torrentMetadataOnly} onionMeta=${c.onionMetadataOnly}`);
