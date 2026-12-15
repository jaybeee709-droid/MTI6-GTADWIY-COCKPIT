/* Beacon derivation unify test (Lane 35, Dec 15 2026).
 * One home: packages/knowledge-data/src/beacons.ts.
 * Run: node scripts/beacons-test.mjs */
import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks } from './workforce-test-helpers.mjs';

const B = await loadBundled('src/beacons.ts', 'beacons');
const M = await loadBundled('src/earnings-map-modes.ts', 'earnings-map-modes');
const { check, report } = makeChecks('Beacon derivation unify');
const panel = readFileSync('src/worlds/EarningsMapModesPanel.tsx', 'utf8');
const mobilePanel = readFileSync('mobile/src/components/EarningsMapModesPanel.tsx', 'utf8');
const modesSrc = readFileSync('packages/knowledge-data/src/earnings-map-modes.ts', 'utf8');

check('5 beacon classes colour law, single home',
  B.BEACON_CLASSES.map((b) => `${b.id}:${b.color}`).join() ===
  'verified-active:#32D74B,high-potential:#D9A441,researching:#00B7FF,star-recommended:#8B5CFF,verified-risk:#FF3B30'
  && JSON.stringify(M.EARNINGS_BEACON_CLASSES) === JSON.stringify(B.BEACON_CLASSES));
check('earnings-map-modes holds no second derivation',
  !modesSrc.includes('researching: records.length')
  && modesSrc.includes("from './beacons'"));

const rec = (id, extra = {}) => ({
  id, category: 'Gig Economy Opportunities', title: id, source: 'recorded',
  recordedAt: '2026-12-14T00:00:00Z', truthState: 'UNVERIFIED', ...extra,
});
const pinned = rec('a', { lat: 40.8, lon: -73.9, placeLabel: 'Harlem' });
const pinned2 = rec('b', { lat: 40.81, lon: -73.91, placeLabel: 'Harlem' });
const unpinned = rec('c');

check('UNVERIFIED records = researching only, verified NONE_RECORDED', (() => {
  const c = B.deriveBeacons([pinned, unpinned]);
  return c.total === 2 && c.pinned === 1 && c.byClass.researching === 2
    && c.noneRecorded.includes('verified-active')
    && c.noneRecorded.includes('verified-risk');
})());
check('evidence without provenance never lifts a class',
  B.classifyBeacon({ ...pinned, verification: { source: '', recordedAt: '', active: true } }) === 'researching'
  && B.classifyBeacon({ ...pinned, starRecommendation: { source: 'STAR', recordedAt: 'not-a-date' } }) === 'researching');
check('recorded evidence with provenance classifies honestly',
  B.classifyBeacon({ ...pinned, verification: { source: 'owner', recordedAt: '2026-12-14T00:00:00Z', active: true } }) === 'verified-active'
  && B.classifyBeacon({ ...pinned, riskEvidence: { source: 'angel', recordedAt: '2026-12-14T00:00:00Z', verifiedActive: true } }) === 'verified-risk');
check('city clusters only where recorded pins cluster', (() => {
  const city = B.deriveCityBeacons([pinned, pinned2, unpinned]);
  return city.clusters.length === 1 && city.clusters[0].label === 'Harlem'
    && city.clusters[0].total === 2 && city.clusters[0].byClass.researching === 2
    && city.unpinned === 1;
})());
check('city + constellation totals agree with opportunity counts', (() => {
  const records = [pinned, pinned2, unpinned];
  const counts = B.deriveBeacons(records);
  const city = B.deriveCityBeacons(records);
  const star = B.deriveConstellationBeacons(records);
  return city.clusters.reduce((n, c) => n + c.total, 0) + city.unpinned === counts.total
    && star.reduce((n, c) => n + c.total, 0) === counts.total
    && star[0].pinned === counts.pinned;
})());
check('zero records = zero everywhere, no invented city',
  B.deriveCityBeacons([]).clusters.length === 0
  && B.deriveConstellationBeacons([]).length === 0
  && B.deriveBeacons([]).total === 0);
check('honesty guard clean', B.beaconHonestyViolations().length === 0,
  B.beaconHonestyViolations().join());
check('web + mobile panels consume unified city derivation',
  panel.includes('deriveCityBeacons') && panel.includes('CITY MODE')
  && mobilePanel.includes('deriveCityBeacons'));
/* --- Lane 3 D1/D4/D5 fixes --- */
const EW = await loadBundled('src/earnings-world.ts', 'earnings-world');
const mapSrc = readFileSync('src/worlds/EarningsWorldMap.tsx', 'utf8');
const shellSrc = readFileSync('src/worlds/EarningsImmersiveShell.tsx', 'utf8');
check('D1 pin colour = beacon class, gold only High Potential w/ provenance',
  B.beaconColorFor(pinned) === '#00B7FF'
  && B.beaconColorFor({ ...pinned, potential: { source: 's', recordedAt: '2026-12-14T00:00:00Z', dimensions: ['demand'] } }) === '#D9A441'
  && B.beaconColorFor({ ...pinned, potential: { source: '', recordedAt: '', dimensions: ['demand'] } }) === '#00B7FF'
  && mapSrc.includes('beaconColorFor(rec)') && !mapSrc.includes("color: '#D9A441'")
  && shellSrc.includes('pin.color'));
check('D5 one provenance gate: bare coordinates never pin anywhere',
  EW.pinForRecord({ ...pinned, source: ' ', recordedAt: 'not-a-date' }) === null
  && EW.hasRecordProvenance(pinned) === true
  && EW.pinRefusalReason({ ...pinned, source: '' }).includes('Provenance gate')
  && readFileSync('packages/knowledge-data/src/earnings-engine.ts', 'utf8').includes('hasRecordProvenance(rec)')
  && readFileSync('packages/knowledge-data/src/earnings-universal-dashboard.ts', 'utf8').includes('hasRecordProvenance(r)')
  && readFileSync('packages/knowledge-data/src/earnings-immersive.ts', 'utf8').includes('beaconColorFor(rec)'));
check('intel components: UNKNOWN never zero, provenance named, no score',
  (() => { const i = B.beaconIntelComponents([]);
    const j = B.beaconIntelComponents([pinned]);
    return i.profitability.state === 'UNKNOWN' && i.provenance.includes('NO_DATA')
      && j.risk.state === 'UNKNOWN' && j.provenance.includes('recorded')
      && !('score' in i); })());
check('D4 no hardcoded recorded-opportunity counts in globe surfaces',
  !/Recorded opportunities: 0|0 recorded opportunities/.test(
    readFileSync('packages/knowledge-data/src/globe-view-modes.ts', 'utf8')
    + readFileSync('src/worlds/WorldGlobe-data.ts', 'utf8')));
report();
