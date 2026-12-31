// Place completeness (Lane D 2026-12-30): per-level buckets,
// sources, hierarchy checks. Plain node, no install/fetch.
import { readFileSync } from 'node:fs';
import * as P from '../src/place-completeness.ts';
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let pass = 0, fail = 0;
const check = (n, ok) => { ok ? pass++ : fail++; if (!ok) console.log('FAIL', n); };

/* Audit evidence really says what the model cites. */
check('town-cameras spine 177/52/292',
  read('src/town-cameras.ts').includes('177 countries / 52 US states / 292 cities'));
check('town-cameras unknown town NO_DATA never invented',
  read('src/town-cameras.ts').includes('unknown town = NO_DATA, never invented'));
check('research2928 spine 177 + HK/SG supplemental',
  read('src/research2928-worldcams.ts').includes('WORLD_CAM_SPINE_COUNT = 177')
  && read('src/research2928-worldcams.ts').includes("country: 'Hong Kong'")
  && read('src/research2928-worldcams.ts').includes("country: 'Singapore'"));
check('world-camera-engine 179 split',
  read('src/world-camera-engine.ts').includes('total: 179, wired: 12, catalog: 28, faded: 10, gap: 129'));
const legs = read('src/country-sources-data.ts');
const gate = (g) => (legs.match(new RegExp(`gate: '${g}'`, 'g')) ?? []).length;
check('country-source legs 6/2/1/1 = 10',
  gate('KEYLESS_LIVE') === 6 && gate('CATALOG_LINK_OUT') === 2
  && gate('EMAIL_ONLY_QUEUE') === 1 && gate('LICENSED_BILLING_GATE') === 1);
check('OSM keyless + GeoNames queue in country-sources',
  legs.includes('OpenStreetMap + Nominatim + Overpass') && legs.includes('GeoNames'));
check('Natural Earth floor + OSM chain in world-data',
  read('src/world-data.ts').includes('natural-earth-floor')
  && read('src/world-data.ts').includes('osm-raster'));
check('GeoNames owner-tap in gps-providers',
  /GeoNames.*OWNER_TAP_KEY/.test(read('src/gps-providers.ts')));

/* Measured geo spine, counted live from the vendored file. */
globalThis.self = globalThis;
eval(read('js/data/world-map.js'));
const geo = globalThis.WorldMapData;
check('geo spine measured 177/52/292',
  geo.countries.length === 177 && geo.states.length === 52 && geo.cities.length === 292);
check('geo spine no duplicate names per level',
  [geo.countries, geo.states, geo.cities].every(
    (a) => new Set(a.map((x) => x.n)).size === a.length));
check('52 states = 50 + DC + Puerto Rico',
  geo.states.some((s) => s.n === 'District of Columbia')
  && geo.states.some((s) => s.n === 'Puerto Rico'));

/* Model: levels, buckets separate, sums honest. */
check('self-problems empty', P.placeCompletenessProblems().length === 0);
check('canExecute false, whole-world not done',
  P.PLACE_COMPLETENESS_CAN_EXECUTE === false && P.PLACE_WHOLE_WORLD_DONE === false);
check('levels country/state/city/town in order',
  JSON.stringify(P.PLACE_LEVEL_COMPLETENESS.map((r) => r.level))
  === JSON.stringify(['country', 'state', 'city', 'town']));
const c = P.placeLevel('country');
check('country 12+28+10+129 sums to 179 universe',
  c.wired === 12 && c.catalog === 28 && c.faded === 10 && c.gap === 129
  && P.levelBucketSum(c) === 179 && P.levelSumsToUniverse(c) === true);
check('spine 177 + 2 supplemental = 179',
  P.PLACE_SPINE.countries === 177 && P.PLACE_SPINE.supplemental.length === 2
  && P.PLACE_SPINE.countries + P.PLACE_SPINE.supplemental.length === c.universe);
check('state catalog 52, universe/gap UNKNOWN not zero',
  P.placeLevel('state').catalog === 52
  && P.placeLevel('state').universe === 'UNKNOWN'
  && P.placeLevel('state').gap === 'UNKNOWN');
check('city catalog 292 floor, gap UNKNOWN not zero',
  P.placeLevel('city').catalog === 292 && P.placeLevel('city').gap === 'UNKNOWN');
check('town all UNKNOWN, never zero',
  ['universe', 'wired', 'catalog', 'faded', 'gap'].every(
    (k) => P.placeLevel('town')[k] === 'UNKNOWN'));
check('UNKNOWN parts never sum as zero',
  ['state', 'city', 'town'].every((l) =>
    P.levelBucketSum(P.placeLevel(l)) === 'UNKNOWN'
    && P.levelSumsToUniverse(P.placeLevel(l)) === 'UNKNOWN'));
check('no bucket anywhere is a fabricated 0',
  P.PLACE_LEVEL_COMPLETENESS.every((r) =>
    [r.universe, r.wired, r.catalog, r.faded, r.gap].every((b) => b !== 0)));
check('every level evidence + named gaps + note',
  P.PLACE_LEVEL_COMPLETENESS.every((r) =>
    r.evidence.length > 0 && r.namedGaps.length > 0 && r.note.length > 0));
check('named gaps cover 129, non-US admin-1, beyond-292, town unmeasured',
  P.placeNamedGaps().some((g) => g.includes('129 NO_DATA_GAP'))
  && P.placeNamedGaps().some((g) => g.includes('non-US state/region/province'))
  && P.placeNamedGaps().some((g) => g.includes('beyond the 292-city'))
  && P.placeNamedGaps().some((g) => g.includes('runtime town catalog size unmeasured')));
check('unknown level null', P.placeLevel('planet') === null);

/* Sources: Natural Earth/OSM wired, GeoNames faded. */
check('sources exactly NE/OSM/GeoNames',
  JSON.stringify(P.PLACE_SOURCES.map((s) => s.id))
  === JSON.stringify(['natural-earth', 'openstreetmap', 'geonames']));
const src = (id) => P.PLACE_SOURCES.find((s) => s.id === id);
check('Natural Earth WIRED public domain',
  src('natural-earth').status === 'WIRED' && /public domain/.test(src('natural-earth').licence));
check('OSM WIRED ODbL keyless',
  src('openstreetmap').status === 'WIRED' && /ODbL/.test(src('openstreetmap').licence)
  && /keyless/.test(src('openstreetmap').auth));
check('GeoNames FADED, licence UNKNOWN, owner tap',
  src('geonames').status === 'FADED' && /UNKNOWN/.test(src('geonames').licence)
  && /owner tap/.test(src('geonames').auth));
check('country-source leg snapshot sums to 10',
  P.COUNTRY_SOURCE_LEG_SNAPSHOT.keylessLive
  + P.COUNTRY_SOURCE_LEG_SNAPSHOT.catalogLinkOut
  + P.COUNTRY_SOURCE_LEG_SNAPSHOT.emailOnlyQueue
  + P.COUNTRY_SOURCE_LEG_SNAPSHOT.licensedBillingGate
  === P.COUNTRY_SOURCE_LEG_SNAPSHOT.total
  && P.COUNTRY_SOURCE_LEG_SNAPSHOT.total === 10);

/* Hierarchy checks on synthetic fixtures only (no real places
 * invented in the model; fixture names are labelled as such). */
const N = (id, level, name, parentId, source = 'fixture') =>
  ({ id, level, name, parentId, source });
const clean = [
  N('country:fixtureland', 'country', 'Fixtureland', null),
  N('state:fixture-state', 'state', 'Fixture State', 'country:fixtureland'),
  N('city:fixture-city', 'city', 'Fixture City', 'state:fixture-state'),
  N('town:fixture-town', 'town', 'Fixture Town', 'city:fixture-city'),
  N('town:direct-town', 'town', 'Direct Town', 'country:fixtureland'),
];
check('clean hierarchy incl. town->country direct: no problems',
  P.validatePlaceHierarchy(clean).length === 0);
const kinds = (nodes) => P.validatePlaceHierarchy(nodes).map((p) => p.kind);
check('orphan detected',
  kinds([N('town:x', 'town', 'X Town', 'city:missing')]).includes('ORPHAN'));
check('missing parent detected',
  kinds([N('city:x', 'city', 'X City', null)]).includes('MISSING_PARENT'));
check('duplicate id detected',
  kinds([...clean, N('town:fixture-town', 'town', 'Other Town', 'country:fixtureland')])
    .includes('DUPLICATE_ID'));
check('duplicate name under same parent detected, other parent ok',
  kinds([...clean, N('town:fixture-town-2', 'town', 'Fixture Town', 'city:fixture-city')])
    .includes('DUPLICATE_NAME_UNDER_PARENT')
  && !kinds([...clean, N('town:fixture-town-3', 'town', 'Fixture Town', 'country:fixtureland')])
    .includes('DUPLICATE_NAME_UNDER_PARENT'));
check('wrong-level parent detected (state under town)',
  kinds([...clean, N('state:bad', 'state', 'Bad State', 'town:fixture-town')])
    .includes('WRONG_LEVEL_PARENT'));
check('country with parent detected',
  kinds([N('country:a', 'country', 'A Land', 'country:b'),
    N('country:b', 'country', 'B Land', null)]).includes('COUNTRY_WITH_PARENT'));
check('parent cycle detected',
  kinds([N('city:a', 'city', 'A City', 'town:b'),
    N('town:b', 'town', 'B Town', 'city:a')]).includes('PARENT_CYCLE'));
check('empty name + missing source detected',
  kinds([N('town:x', 'town', '', 'country:fixtureland', '')])
    .includes('EMPTY_ID_OR_NAME')
  && kinds([N('town:x', 'town', '', 'country:fixtureland', '')])
    .includes('MISSING_SOURCE'));

/* No fetch/storage/execution surface in the model. */
const model = read('src/place-completeness.ts');
check('model fetches nothing, stores nothing',
  !/fetch\(|localStorage|XMLHttpRequest/.test(model));

const counts = P.placeCompletenessCounts();
console.log(`place-completeness: ${pass} pass, ${fail} fail; levels=4 `
  + `country=${c.wired}+${c.catalog}+${c.faded}+${c.gap}=${P.levelBucketSum(c)} `
  + `spine=${counts.spine.countries}/${counts.spine.usStates}/${counts.spine.cities} `
  + `sources=${counts.sources} legs=${counts.countrySourceLegs.total} `
  + `namedGaps=${counts.namedGaps}`);
process.exit(fail ? 1 : 0);
