// Wave15 lane B — World Map/Globe layer freshness census.
// Malformed = UNKNOWN never 0/live; partitions sum exactly.
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const M = await loadBundled('src/globe-honesty-depth15.ts', 'w15-globe');
const G = await loadBundled('src/globe-data-honesty.ts', 'w15-globe-base');
const { check, report } = makeChecks('wave15-worldmap');
const now = 1000000000;
const layers = [
  {state:'idle',rows:99,fetchedAt:now},{state:'ok',rows:0,fetchedAt:now},
  {state:'ok',rows:4,fetchedAt:now-60000},{state:'ok',rows:4,fetchedAt:null},
  {state:'ok',rows:NaN,fetchedAt:now},{state:'bogus',rows:1,fetchedAt:now},
  {state:'error',rows:2,fetchedAt:now},{state:'loading',rows:0,fetchedAt:null},
];
const c = M.globeLayerCensus(layers, now);
console.log('layer census:', JSON.stringify(c.byBucket), M.globeLayerCensusLine(c));
check('partition sums to layers', Object.values(c.byBucket).reduce((n,x)=>n+x,0)===layers.length && c.total===layers.length);
check('idle rows UNMEASURED not snapshot', c.byBucket.UNMEASURED===1);
check('measured empty distinct', c.byBucket.MEASURED_EMPTY===1);
check('unknown age/rows/state distinct', c.byBucket.UNKNOWN_AGE===1 && c.byBucket.UNKNOWN_ROWS===1 && c.byBucket.UNKNOWN_STATE===1);
check('none live', c.notLive===c.total && M.globeLayerCensusLine(c).includes('NONE IS LIVE'));
check('violations empty', M.globeHonestyDepth15Violations().length===0, M.globeHonestyDepth15Violations().join(','));
check('wave11 honesty violations still empty', G.globeHonestyViolations().length===0);
check('empty census honest', M.globeLayerCensus([],now).total===0);
finish(report());
