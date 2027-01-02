// Lane D Union Square deep node (2027-01-02). Plain node, no network.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish }
  from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('nyc-union-square');
const T = await loadBundled('src/nyc-union-square.ts', 'nyc-union-square');
const src = readFileSync(path.join(WORKTREE, 'src/nyc-union-square.ts'), 'utf8');
const rows = T.NYC_UNION_SQUARE_ROWS;
const byId = (id) => rows.find((r) => r.id === id);
const counts = T.nycUnionSquareCounts();

check('problems empty', T.nycUnionSquareProblems().length === 0,
  T.nycUnionSquareProblems().join('; '));
check('node path USA>NY>NYC>Manhattan>Union Square/14th St',
  T.NYC_UNION_SQUARE_NODE.path.join('>')
    === 'USA>New York>New York City>Manhattan>Union Square/14th St');
check('coords 40.7359,-73.9911 labelled catalog centroid approx',
  T.NYC_UNION_SQUARE_NODE.lat === 40.7359 && T.NYC_UNION_SQUARE_NODE.lon === -73.9911
  && T.NYC_UNION_SQUARE_NODE.coordLabel === 'CATALOG_CENTROID_APPROX');
check('counts wired+catalog+faded+gap = total, ids unique',
  counts.partsSum === counts.total
  && counts.wired + counts.catalog + counts.faded + counts.gap === counts.total
  && new Set(rows.map((r) => r.id)).size === counts.total && counts.total > 0);
check('EarthCam catalog link-out UNMEASURED, never embedded/live',
  byId('media-earthcam').bucket === 'CATALOG'
  && byId('media-earthcam').state.includes('UNMEASURED')
  && byId('media-earthcam').officialUrl.startsWith('https://'));
check('NYCDOT faded BLOCKED_AGREEMENT inert',
  byId('media-nycdot').bucket === 'FADED'
  && byId('media-nycdot').state === 'BLOCKED_AGREEMENT'
  && byId('media-nycdot').officialUrl === null);
check('511NY faded BLOCKED_APPROVAL do-not-re-apply inert',
  byId('media-511ny').bucket === 'FADED'
  && byId('media-511ny').state === 'BLOCKED_APPROVAL'
  && byId('media-511ny').note.includes('do NOT re-apply')
  && byId('media-511ny').officialUrl === null);
check('pics/videos NO_DATA gap, no invented media',
  byId('media-pics').bucket === 'GAP' && byId('media-videos').bucket === 'GAP'
  && byId('media-pics').temporal === 'NO_DATA');
const subway = rows.filter((r) => r.section === 'transit-subway');
check('subway exactly L N Q R W 4 5 6, PREDICTED-only, NO_DATA board note',
  subway.map((r) => r.name[0]).join('') === 'LNQRW456'
  && subway.every((r) => r.temporal === 'PREDICTED'
    && r.note.includes('positions dropped') && r.note.includes('NO_DATA')
    && r.note.includes('Never LIVE')));
const buses = rows.filter((r) => r.section === 'transit-bus');
check('buses exactly M14A M14D M1 M2 M3 M5 M7 M9 M101 M102 M103 faded tap-queue',
  buses.map((r) => r.name.split(' ')[0]).join(',')
    === 'M14A,M14D,M1,M2,M3,M5,M7,M9,M101,M102,M103'
  && buses.every((r) => r.bucket === 'FADED' && r.officialUrl === null
    && r.temporal === 'NO_DATA'));
check('places official https link-out, facts NO_DATA',
  ['place-union-square-park', 'place-greenmarket', 'place-strand']
    .every((id) => byId(id)?.bucket === 'CATALOG'
      && byId(id).officialUrl.startsWith('https://')
      && byId(id).note.includes('NO_DATA')));
check('7 property platforms official-link catalog',
  rows.filter((r) => r.section === 'property').length === 7
  && rows.filter((r) => r.section === 'property')
    .every((r) => r.bucket === 'CATALOG' && r.officialUrl.startsWith('https://')));
check('radio NYC catalog link-out, blocked/gap inert-or-labelled',
  rows.filter((r) => r.section === 'radio').length > 0
  && rows.filter((r) => r.section === 'radio')
    .every((r) => r.note.includes('never embedded')));
check('weather wired dated-elsewhere, air wired untested, tide catalog',
  byId('env-weather').bucket === 'WIRED'
  && byId('env-weather').measured === 'DATED_ELSEWHERE'
  && byId('env-air').state.includes('CONFIGURED_UNTESTED')
  && byId('env-tide').bucket === 'CATALOG'
  && byId('env-tide').note.includes('8518750'));
check('exterior/interior NO_DATA today, VERIFIED 0, FICTIONAL story-only',
  T.NYC_UNION_SQUARE_PLACE_TRUTH.every((t) =>
    t.exteriorLabel === 'NO_DATA' && t.interiorLabel === 'NO_DATA'
    && t.fictionalLabel === 'FICTIONAL')
  && counts.verifiedToday === 0);
check('enterable reused: categories>0, UNKNOWN counts, private NO_DATA',
  counts.enterableCategories === T.NYC_UNION_SQUARE_ENTERABLE.length
  && counts.enterableCategories > 0
  && T.NYC_UNION_SQUARE_ENTERABLE.every((r) => r.nodeCount === 'UNKNOWN'
    && r.privateLabel === 'NO_DATA' && r.fallback.at(-1) === 'NO_DATA'));
check('no LIVE state, connected/live 0, execution DISABLED',
  rows.every((r) => !/\bLIVE\b/.test(r.state) && r.canExecute === false)
  && counts.connected === 0 && counts.live === 0
  && counts.execution === 'DISABLED' && T.nycUnionSquareCanExecute() === false);
check('no fetch/signup/secrets/invented fields in source',
  !/fetch\(|WebSocket\(|process\.env|api[_-]?key/i.test(src)
  && !/\b(price|photoUrl|listingId|hours|aqi|temperature)\s*:/i.test(src));
check('reuses mta-arrivals/enterable/interior/property/radio, no duplicate engine',
  src.includes("from './mta-arrivals.ts'")
  && src.includes("from './enterable-places.ts'")
  && src.includes("from './world-reality-buildings.ts'")
  && src.includes("from './exterior-town-fill.ts'")
  && src.includes("from './dispatcher-radio.ts'"));

finish(report);
