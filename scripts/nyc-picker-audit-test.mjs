// NYC picker audit (Jan 2, 2027, Lane A). Plain node, type-strip
// import pattern as scripts/town-batch-ny-metro-test.mjs.
import { readFileSync } from 'node:fs';
import * as A from '../src/nyc-picker-audit.ts';
import { REAL_PHOTO_PACK } from '../src/real-photo-pack.ts';
import { TOWN_BATCH_DEFS } from '../src/town-batch-ny-metro.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}: ${name}`); };

check('problems empty', A.nycPickerAuditProblems().length === 0);
const c = A.nycPickerAuditCounts();
check('duplicate NY nodes 2: stream New York/state-empty vs exchange New York City/New York',
  c.duplicateNyNodes === 2
  && A.DUPLICATE_NY_NODES[0].id === 'usa:new-york' && A.DUPLICATE_NY_NODES[0].state === ''
  && A.DUPLICATE_NY_NODES[1].id === 'usa:new-york-city' && A.DUPLICATE_NY_NODES[1].state === 'New York');
const townCameras = read('src/town-cameras.ts');
const streams = read('src/worlds/WorldGlobe-streams-data.ts');
const oneMap = read('src/one-map.ts');
check('evidence in source: stream place New York, USA + buildTowns state empty leg',
  streams.includes("place: 'New York, USA'")
  && townCameras.includes("state: '', country: canonCountry(country)"));
check('evidence in source: exchange town New York City state New York, dedupe by slug id only',
  oneMap.includes("town: 'New York City', state: 'New York'")
  && townCameras.includes('if (!out.has(t.id)) out.set(t.id, t)'));
check('borough nodes needed 6, ny-metro holds Queens/Brooklyn/Manhattan/Harlem',
  c.boroughTownNodesNeeded === 6 && c.inNyMetroBatch === 4
  && ['Queens', 'Brooklyn', 'Manhattan', 'Harlem']
    .every((t) => TOWN_BATCH_DEFS.some((d) => d.town === t)));
check('missing from ny-metro exactly Bronx + Staten Island, defined elsewhere named',
  JSON.stringify(c.missingFromNyMetroBatch) === JSON.stringify(['Bronx', 'Staten Island'])
  && A.BOROUGH_TOWN_NODES_NEEDED.find((b) => b.town === 'Bronx').definedIn.includes('town-end-to-end-bronx')
  && A.BOROUGH_TOWN_NODES_NEEDED.find((b) => b.town === 'Staten Island').definedIn.includes('town-batch2'));
check('no borough claimed as buildTowns picker town; geo leg UNKNOWN_RUNTIME',
  c.inBuildTownsCatalogSources === 0
  && A.BOROUGH_TOWN_NODES_NEEDED.every((b) => b.geoCityLeg === 'UNKNOWN_RUNTIME' && b.actionOwed));
check('Harlem neighbourhood, other five boroughs',
  A.BOROUGH_TOWN_NODES_NEEDED.filter((b) => b.kind === 'borough').length === 5
  && A.BOROUGH_TOWN_NODES_NEEDED.find((b) => b.town === 'Harlem').kind === 'neighbourhood');
check('photos 25 = 14 with coords + 11 gaps, 0 half-null',
  c.photosTotal === 25 && c.photosWithCoords === 14
  && c.photoCoordGaps === 11 && c.photoCoordPartial === 0);
check('gap ids/titles match pack nulls exactly, coords stay null',
  A.PHOTO_COORD_GAPS.every((g) => {
    const p = REAL_PHOTO_PACK.find((x) => x.id === g.id);
    return p && p.lat === null && p.lng === null && p.title === g.title
      && g.lat === null && g.lng === null && g.knownCoordsInFile === null;
  }));
check('gaps by area Bronx4 Manhattan5 Brooklyn1 Staten Island1 Queens0',
  c.gapsByArea.Bronx === 4 && c.gapsByArea.Manhattan === 5
  && c.gapsByArea.Brooklyn === 1 && c.gapsByArea['Staten Island'] === 1
  && !c.gapsByArea.Queens);
check('yankee mis-tag flagged rejected, not copied as coords',
  A.PHOTO_COORD_GAPS.find((g) => g.id === 'yankee-stadium-real').rejectedCoordsInNote === true);
const src = read('src/nyc-picker-audit.ts');
check('no network/secrets/execution, audit-only',
  !/fetch\(|https?:\/\/|api[_-]?key|secret/i.test(src.replace(/sourceUrl/g, ''))
  && A.nycPickerAuditCanExecute() === false && c.execution === 'DISABLED');
console.log(`\n${pass}/${pass + fail} checks passed`);
console.log('counts', JSON.stringify(c));
console.log('gap ids', A.PHOTO_COORD_GAPS.map((g) => g.id).join(', '));
process.exit(fail ? 1 : 0);
