// Lane E whole-NYC coverage test (Jan 2, 2027). Plain node,
// type-strip import pattern as scripts/nyc-picker-audit-test.mjs.
import { readFileSync } from 'node:fs';
import * as W from '../src/nyc-whole-coverage.ts';
import { REAL_PHOTO_PACK } from '../src/real-photo-pack.ts';
import { LIVE_STREAMS } from '../src/worlds/WorldGlobe-streams-data.ts';
import { NYC_PINS } from '../src/world-engine-free-roam.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', W.nycWholeCoverageProblems().length === 0);
const c = W.nycWholeCoverageCounts();
console.log(JSON.stringify(c));
for (const n of W.NYC_NODES) console.log(n.id, n.centroid, n.counts);

check('6 nodes = 5 boroughs + Harlem neighbourhood of Manhattan',
  c.nodes === 6 && c.boroughs === 5 && c.neighbourhoods === 1
  && W.NYC_NODES.find((n) => n.id === 'harlem').parent === 'manhattan'
  && ['bronx', 'queens', 'brooklyn', 'manhattan', 'harlem', 'staten-island']
    .every((id) => W.NYC_NODES.some((n) => n.id === id)));
check('centroids catalog-derived x5, Harlem UNKNOWN gap',
  c.centroidsCatalogDerived === 5
  && JSON.stringify(c.centroidsUnknownGap) === '["Harlem"]'
  && W.NYC_NODES.filter((n) => n.centroid)
    .every((n) => n.centroid.assignedBy === 'catalog'
      && n.centroid.method.includes('NOT an official borough centroid')));
check('photo parts sum to pack (25 = withCoords + gaps)',
  c.photosCatalog === REAL_PHOTO_PACK.length && c.photosCatalog === 25
  && c.photosWithCoords + c.photoCoordGaps === 25);
check('per-borough photos derived: Bronx10 Manhattan6 Brooklyn4 Queens2 Staten3 Harlem0-catalog',
  JSON.stringify(W.NYC_NODES.map((n) => n.counts.photosCatalog))
    === JSON.stringify([10, 2, 4, 6, 0, 3]));
check('pin parts sum to NYC_PINS, Harlem places GAP',
  c.pinsCatalog === NYC_PINS.length
  && W.NYC_COVERAGE_ROWS.find((r) => r.nodeId === 'harlem' && r.domain === 'places').state === 'GAP');
check('NY streams assigned once each to nearest centroid (3)',
  c.streamsNearAssigned === LIVE_STREAMS.filter((s) => s.place === 'New York, USA').length
  && c.streamsNearAssigned === 3);
check('coverage rows 48, state parts sum',
  c.coverageRows === 48 && c.rowsByStateSum === 48
  && c.rowsByState.BLOCKED === 6 && c.rowsByState.FADED === 6
  && c.rowsByState.GAP === 1 && c.rowsByState.CATALOG === 35);
check('cameras BLOCKED every node, ingest 0, never LIVE',
  W.NYC_COVERAGE_ROWS.filter((r) => r.domain === 'cameras')
    .every((r) => r.state === 'BLOCKED' && r.catalogCount === 0
      && r.evidence.includes('BLOCKED_AGREEMENT_UNSIGNED')
      && r.evidence.includes('APPLICATION_SUBMITTED_DO_NOT_REAPPLY'))
  && c.cameraIngest === 0);
check('transit PREDICTED only, bus faded, feed ids citywide',
  W.NYC_COVERAGE_ROWS.filter((r) => r.domain === 'transit')
    .every((r) => r.evidence.includes('PREDICTED')
      && r.evidence.includes('positions dropped')
      && r.catalogCount === c.mtaFeedIds && r.sharedCitywide));
check('enterable/exterior/property catalog per node, verified 0, counts UNKNOWN',
  W.NYC_NODES.every((n) => n.counts.enterableCategories === 21
    && n.counts.exteriorCategories === 12
    && n.counts.propertyPlatforms === 7
    && n.counts.enterableVerified === 0
    && n.counts.townRealWorldCounts === 'UNKNOWN'));
check('radio shared citywide not summed, weather faded UNKNOWN',
  W.NYC_COVERAGE_ROWS.filter((r) => r.domain === 'radio')
    .every((r) => r.sharedCitywide && r.catalogCount === c.radioCitywideRows)
  && W.NYC_COVERAGE_ROWS.filter((r) => r.domain === 'weather')
    .every((r) => r.state === 'FADED' && r.catalogCount === null));
check('MTA mirror matches src/mta-arrivals.ts text (feed ids, PREDICTED, bus FADED unwired)',
  (() => { const m = read('src/mta-arrivals.ts');
    return ['subway-1234567','subway-ace','subway-bdfm','subway-g','subway-jz',
      'subway-nqrw','subway-l','subway-si','lirr','metro-north']
      .every((id) => m.includes(`'${id}'`))
      && m.includes("MTA_ARRIVALS_TEMPORAL = 'PREDICTED'")
      && m.includes("state: 'FADED'") && m.includes('wired: false')
      && c.mtaFeedIds === 10; })());
check('evidence in source: weather matrix row + Harlem gap pin exist',
  read('src/api-full-hookup-matrix.ts').includes('openweather')
  && read('src/world-engine-free-roam.ts').includes('gap-manhattan-harlem-125th'));
check('execution DISABLED everywhere',
  W.NYC_WHOLE_COVERAGE_EXECUTION === 'DISABLED'
  && W.nycWholeCoverageCanExecute() === false
  && W.NYC_NODES.every((n) => n.canExecute === false)
  && W.NYC_COVERAGE_ROWS.every((r) => r.canExecute === false
    && r.realWorldCount === 'UNKNOWN'));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
