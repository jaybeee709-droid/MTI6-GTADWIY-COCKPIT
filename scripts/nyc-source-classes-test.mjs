// Lane F all-sources NYC test (2027-01-02). Plain node type-strip
// import (Lane E pattern), no network, no esbuild/node_modules.
import { readFileSync } from 'node:fs';
import * as M from '../src/nyc-source-classes.ts';
import { GATEWAY_CENSUS_COUNTS } from '../src/gateway-action-census.ts';
import { universalConnectorCounts } from '../src/universal-connector-registry.ts';
import { globalDatabaseCounts } from '../src/global-databases.ts';
import { globalDbCounts } from '../src/global-database-categories.ts';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  ok ? pass++ : fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}${ok || !detail ? '' : ` — ${detail}`}`);
};
const byId = (id) => M.nycSourceClass(id);
const src = read('src/nyc-source-classes.ts');

check('problems empty', M.nycSourceClassesProblems().length === 0,
  M.nycSourceClassesProblems().join('; '));
const c = M.nycSourceClassesCounts();
console.log(JSON.stringify(c));
check('17 classes, node Union Square, execution DISABLED, live/connected 0',
  c.classes === 17
  && c.node === 'usa:new-york:new-york-city:manhattan:union-square-14th-st'
  && c.execution === 'DISABLED' && M.nycSourceClassesCanExecute() === false
  && c.connected === 0 && c.live === 0 && c.cameraIngest === 0);
check('every class: home src/ + parts sum to total + fallback ends NO_DATA',
  M.NYC_SOURCE_CLASSES.every((r) => r.home.startsWith('src/')
    && r.globalParts.reduce((n, [, v]) => n + v, 0) === r.globalTotal
    && r.fallback.at(-1) === 'NO_DATA' && r.canExecute === false));
check('provider seed 2100 = 89+791+131+1084discovered+5avoid, NYC UNKNOWN',
  byId('provider-seed-2100').globalTotal === 2100
  && byId('provider-seed-2100').nyc.wired === 'UNKNOWN'
  && read('src/provider-registry-2100.ts').includes('PROVIDER_TARGET = 2100')
  && read('src/cycle4-seed-merge-20270102.ts')
    .includes('89+791+131+1084'));
check('universal connector auth A-G derived, NYC catalog 1 bright 0',
  c.authClasses === 'ABCDEFG'
  && byId('universal-connector').globalTotal === universalConnectorCounts().profiles
  && byId('universal-connector').nyc.catalog === 1
  && byId('universal-connector').nyc.wired === 0);
check('gateway derived 229 actions / 160 families, NYC 3w/1c/3f',
  GATEWAY_CENSUS_COUNTS.actions === 229 && GATEWAY_CENSUS_COUNTS.families === 160
  && byId('gateway').nyc.wired === 3 && byId('gateway').nyc.catalog === 1
  && byId('gateway').nyc.faded === 3);
check('mobility catalog keyless, NYC feed count UNKNOWN, token env NAME only',
  byId('mobility-catalog').authClass === 'A'
  && byId('mobility-catalog').nyc.gap === 'UNKNOWN'
  && byId('mobility-catalog').globalSeries.includes('MTI6_MOBILITY_DATABASE_REFRESH_TOKEN'));
check('MTA wired predicted-only + bus faded tap-queue, Union lines/buses named',
  byId('mta').nyc.wired === 1 && byId('mta').nyc.faded === 1
  && byId('mta').keylessWire.includes('PREDICTED_ONLY')
  && byId('mta').nycNote.includes('L N Q R W 4 5 6')
  && byId('mta').nycNote.includes('M103') && !!byId('mta').tapQueue);
check('OpenSky catalog 502 dated, fallback adsb.lol then NO_DATA',
  byId('opensky').nyc.catalog === 1 && byId('opensky').nyc.wired === 0
  && byId('opensky').keylessWire.includes('502')
  && byId('opensky').fallback[0].includes('adsb.lol'));
check('MarineTraffic + VesselFinder faded paid tap-queue, wired 0',
  ['marinetraffic', 'vesselfinder'].every((id) =>
    byId(id).authClass === 'D' && byId(id).nyc.faded === 1
    && byId(id).nyc.wired === 0 && !!byId(id).tapQueue)
  && byId('marinetraffic').tapQueue.includes('#58'));
check('Google Places DO_NOT_GET gap, never tap-queued, OSM fallback',
  byId('google-places').blocked.includes('DO_NOT_GET')
  && byId('google-places').tapQueue === null
  && byId('google-places').nyc.gap === 1
  && byId('google-places').fallback[0].includes('OpenStreetMap'));
check('Uber + DoorDash: partner faded + store catalog link-out, no dispatch',
  ['uber', 'doordash'].every((id) => byId(id).nyc.faded === 1
    && byId(id).nyc.catalog === 1 && byId(id).nyc.wired === 0
    && !!byId(id).tapQueue));
check('property 326 = 0+249+7+70 base, 327 fold owed, NYC catalog 7 wired 0',
  byId('property-platforms').globalTotal === 326
  && byId('property-platforms').globalSeries.includes('327')
  && byId('property-platforms').nyc.catalog === 7
  && byId('property-platforms').nyc.wired === 0);
check('camera-media 179 = 12+28+10+129, NYC 0w/1c/2f/2g blocked no-re-apply',
  byId('camera-media').globalTotal === 179
  && byId('camera-media').nyc.wired === 0
  && byId('camera-media').blocked.includes('BLOCKED_AGREEMENT')
  && byId('camera-media').blocked.includes('DO_NOT_REAPPLY')
  && read('src/world-camera-engine.ts')
    .includes('total: 179, wired: 12, catalog: 28, faded: 10, gap: 129'));
check('databases 22 categories both series derived, never summed, NYC UNKNOWN',
  globalDatabaseCounts().categories === 22 && globalDbCounts().categories === 22
  && byId('databases-22').globalTotal === globalDatabaseCounts().rows
  && byId('databases-22').nyc.wired === 'UNKNOWN'
  && byId('databases-22').globalSeries.includes('never summed'));
check('Socrata keyless wired CONNECTION_TESTED dated not LIVE, drift named',
  byId('nyc-open-data-socrata').nyc.wired === 1
  && byId('nyc-open-data-socrata').keylessWire.includes('CONNECTION_TESTED_DATED_2026-12-27_NOT_LIVE')
  && byId('nyc-open-data-socrata').nycNote.includes('Drift'));
check('Union Square node 53 = 10+24+14+5 recorded, source cross-check',
  byId('union-square-node').globalTotal === 53
  && byId('union-square-node').nyc.wired === 10
  && read('src/nyc-union-square.ts')
    .includes('usa:new-york:new-york-city:manhattan:union-square-14th-st'));
check('whole NYC derived 48 rows, blocked 6 ingest 0',
  byId('whole-nyc-coverage').globalTotal === 48
  && byId('whole-nyc-coverage').blocked.includes('6 rows'));
check('tap queue + blocked derived, do-not-get absent from tap queue',
  c.tapQueue === M.nycTapQueue().length && c.tapQueue > 0
  && !M.nycTapQueue().some((t) => t.id === 'google-places')
  && M.nycBlockedClasses().some((b) => b.id === 'camera-media'));
check('no fetch/signup/secrets/parallel rows in source',
  !/fetch\(|WebSocket\(|process\.env/.test(src)
  && !/api[_-]?key\s*[:=]\s*['"][^'"]+['"]/i.test(src)
  && src.includes("from './universal-connector-registry.ts'")
  && src.includes("from './gateway-action-census.ts'")
  && src.includes("from './global-databases.ts'")
  && src.includes("from './world-reality-sources.ts'")
  && src.includes("from './guardian-approvals.ts'"));

console.log(`nyc-source-classes: ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
