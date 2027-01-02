// Lane K 2027-01-01 (base c32cb4ef): globe-engine marker paint
// seam + swim thunk lazy honest + Lane F 4 property catalog rows.
// Story refuses real transport on the globe too, altitude stays
// NO_DATA surface-projected, swim loader counted, property rows
// verbatim DISCOVERED link-out with counts that sum.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { makeChecks, loadBundled, WORKTREE } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('lane-k-globe-swim-property-20270101');

const gm = await loadBundled('src/globe-marker-paint.ts', 'laneK-globe');
const st = await loadBundled('src/swim-thunk.ts', 'laneK-swim-thunk');
const swim = await loadBundled('src/swim-scene-model.ts', 'laneK-swim');
const rows = await loadBundled('src/property-catalog-rows-20270101.ts', 'laneK-prop-rows');
const tp = await loadBundled('src/transport-paint-model.ts', 'laneK-tp');
const live = await loadBundled('src/transport-live-layers.ts', 'laneK-live');
const pp = await loadBundled('src/property-platforms.ts', 'laneK-pp');

const NOW = 1_700_000_000_000;
const ALL = ['trains', 'buses', 'planes', 'ships', 'taxis', 'ferry', 'company-vehicles'];
const planeRec = { layer: 'planes', feedId: 'adsb-lol', unitId: 'TEST123',
  operator: null, route: null, vehicleType: 'B738', lat: 40.85, lon: -73.87,
  speed: 250, speedUnit: 'kn', headingDeg: 270, observedAtMs: NOW - 10_000,
  source: 'adsb.lol via gateway flights.nearby', attribution: 'adsb.lol — ODbL 1.0' };
const staleRec = { ...planeRec, unitId: 'OLD999', lat: 40.9, lon: -73.8,
  headingDeg: null, observedAtMs: NOW - 3_600_000 };
const plan = tp.buildTransportPaint(
  live.planTransportLayers({ selected: ALL }, [planeRec, staleRec], NOW),
  { nowMs: NOW, zoom: 15 });

/* --- globe marker paint derivation --- */
const lazy = gm.buildGlobeMarkerPaint({ mode: 'LiveEarth' });
check('undefined plan = LAZY_NOT_LOADED, no markers',
  lazy.state === 'LAZY_NOT_LOADED' && lazy.markers.length === 0 && !!lazy.reason);
const story = gm.buildGlobeMarkerPaint({ mode: 'Story', plan });
check('Story refuses supplied real plan on globe: INACTIVE, dropped counted',
  story.state === 'INACTIVE_IN_MODE' && story.markers.length === 0
  && story.counts.planMarkers === plan.markers.length);
const paint = gm.buildGlobeMarkerPaint({ mode: 'LiveEarth', plan });
check('painted: 2 markers, freshness sums, stale faded+badged',
  paint.state === 'PAINT_READY' && paint.counts.painted === 2
  && paint.counts.byFreshness.LIVE === 1 && paint.counts.byFreshness.STALE === 1
  && paint.markers.find((m) => m.unitId === 'OLD999').faded === true
  && paint.markers.find((m) => m.unitId === 'OLD999').badge.includes('STALE'));
check('altitude NO_DATA surface-projected + depth test on, never claimed',
  paint.markers.every((m) => m.altM === null
    && m.altitudeTruth === 'NO_DATA_SURFACE_PROJECTED' && m.depthTest === true
    && m.label.includes('altitude NO_DATA')));
check('heading NO_DATA stays null (unrotated), reported heading kept',
  paint.markers.find((m) => m.unitId === 'OLD999').headingDeg === null
  && paint.markers.find((m) => m.unitId === 'TEST123').headingDeg === 270);
check('faded layers inert (only planes paintable), counts named',
  paint.fadedLayers.length === 6 && paint.counts.fadedLayers === 6);
const empty = gm.buildGlobeMarkerPaint({ mode: 'Drone',
  plan: tp.buildTransportPaint(
    live.planTransportLayers({ selected: ALL }, [], NOW), { nowMs: NOW }) });
check('empty plan = NO_DATA, never "no vehicles exist"',
  empty.state === 'NO_DATA' && /never "no vehicles exist"/.test(empty.reason));
check('globe validator clean on painted + default paints',
  gm.globeMarkerPaintViolations(paint).length === 0
  && gm.globeMarkerPaintViolations().length === 0,
  gm.globeMarkerPaintViolations(paint).join('; '));

/* --- Cesium painter with fake engine --- */
function fakeCesium() {
  const added = []; const removed = [];
  const C = {
    Cartesian3: { fromDegrees: (lon, lat, alt) => ({ lon, lat, alt }) },
    Cartesian2: class { constructor(x, y) { this.x = x; this.y = y; } },
    Color: { WHITE: { withAlpha: (a) => ({ a }) }, BLACK: {},
      fromCssColorString: (hex) => ({ hex, withAlpha: (a) => ({ hex, a }) }) },
    LabelStyle: { FILL_AND_OUTLINE: 1 },
    PolylineDashMaterialProperty: class { constructor(o) { Object.assign(this, o); } },
  };
  const viewer = { entities: {
    add: (spec) => { const e = { ...spec, show: true }; added.push(e); return e; },
    remove: (e) => { removed.push(e); },
  } };
  return { C, viewer, added, removed };
}
{
  const f = fakeCesium();
  const h = gm.paintGlobeMarkers(f.C, f.viewer, paint);
  check('painter adds marker entities, applied+label honest',
    h.entityCount === f.added.length && h.entityCount >= 2
    && h.applied[0].includes('globe markers x2')
    && f.added.every((e) => !e.point?.disableDepthTestDistance));
  const markerEnt = f.added.find((e) => e.id?.startsWith('globe-marker:'));
  check('marker entity surface-projected (alt 0), badge in label',
    markerEnt.position.alt === 0
    && f.added.some((e) => e.label?.text?.includes('STALE')));
  h.setShow(false);
  check('setShow toggles all entities', f.added.every((e) => e.show === false));
  h.clear(); h.clear();
  check('clear removes each entity once (idempotent)',
    f.removed.length === f.added.length);
}
{
  const f = fakeCesium();
  const h = gm.paintGlobeMarkers(f.C, f.viewer, story);
  check('Story paint paints nothing on globe engine',
    h.entityCount === 0 && f.added.length === 0 && h.applied.length === 0);
  const h2 = gm.paintGlobeMarkers(null, null, paint);
  check('missing Cesium API = honest empty applied, no fake claim',
    h2.entityCount === 0 && h2.applied.length === 0);
}

/* --- swim thunk laziness (counted loader) --- */
function countedSwim() {
  const calls = { scene: 0 };
  return { calls, loaders: { scene: async () => { calls.scene++; return swim; } } };
}
{
  const L = countedSwim();
  const t = st.createSwimThunk({ mode: 'LiveEarth', loaders: L.loaders });
  const out = await t.load();
  check('LiveEarth swim INACTIVE, loader never called, thunk null',
    out.state === 'INACTIVE_IN_MODE' && L.calls.scene === 0
    && t.swimThunk() === null);
}
{
  const L = countedSwim();
  const t = st.createSwimThunk({ mode: 'Drone', loaders: L.loaders });
  const out = await t.load();
  check('Drone swim INACTIVE, loader never called',
    out.state === 'INACTIVE_IN_MODE' && L.calls.scene === 0);
}
{
  const L = countedSwim();
  const t = st.createSwimThunk({ mode: 'FreeRoam', loaders: L.loaders,
    character: { context: 'FREE_ROAM', state: 'SURFACE_SWIM', depth: 0,
      oxygen: 100, stamina: 90 } });
  check('swim thunk starts LAZY_NOT_LOADED, loader untouched',
    t.result.state === 'LAZY_NOT_LOADED' && t.result.loaderCalls === 0
    && L.calls.scene === 0);
  const out = await t.load();
  await t.load();
  check('load paints SIMULATED scene once, repeat load cached (loader x1)',
    out.state === 'PAINT_READY' && L.calls.scene === 1
    && out.data.label.includes('SIMULATED') && t.swimThunk() !== null);
  check('unknown water = NO_DATA clarity/visibility, never a number',
    out.data.waterKind === 'unknown' && out.data.clarityM === 'NO_DATA'
    && out.data.visibilityM === 'NO_DATA');
  check('action counts sum; faded carry refusal reasons',
    out.data.counts.enabled + out.data.counts.faded === out.data.counts.actions
    && out.data.actions.faded.every((a) => !!a.reason));
}
{
  const L = countedSwim();
  const t = st.createSwimThunk({ mode: 'Story', loaders: L.loaders,
    waterKind: 'ocean',
    character: { context: 'STORY', state: 'FREE_DIVE', depth: 5,
      oxygen: 80, stamina: 70 } });
  const out = await t.load();
  check('Story swim paints (fictional), ocean preset labelled GAME_PRESET',
    out.state === 'PAINT_READY' && out.data.context === 'STORY'
    && out.data.conditionsTruth === 'GAME_PRESET'
    && typeof out.data.clarityM === 'number');
}
check('swim thunk validator clean',
  st.swimThunkViolations().length === 0,
  st.swimThunkViolations().join('; '));

/* --- Lane F property rows verbatim --- */
const EXPECTED = [
  ['Pam Golding Eswatini', 'Eswatini', 'https://www.pamgolding.co.za/explore/eswatini'],
  ['SuriHousing', 'Suriname', 'https://surihousing.com'],
  ['PropMarket Lesotho', 'Lesotho', 'https://www.propmarket.co.ls/about-us'],
  ['RE/MAX Saint Lucia', 'Saint Lucia', 'https://remax-caribbeanislands.com/showing-properties-in/st-lucia/any/newest-listings/home'],
];
check('4 rows verbatim name/country/URL, CATALOG LINK_OUT DISCOVERED',
  rows.PROPERTY_CATALOG_ROWS_20270101.length === 4
  && EXPECTED.every(([name, country, url], i) => {
    const r = rows.PROPERTY_CATALOG_ROWS_20270101[i];
    return r.name === name && r.country === country && r.officialUrl === url
      && r.state === 'CATALOG' && r.access === 'LINK_OUT'
      && r.truth === 'DISCOVERED';
  }));
const c = rows.propertyRows20270101Counts();
check('row counts: 4 catalog, 0 wired, 0 faded, 3 original + 1 unmapped',
  c.rows === 4 && c.catalog === 4 && c.wired === 0 && c.faded === 0
  && c.originalGap === 3 && c.unmappedGap === 1);
check('property rows validator clean (partition deltas sum)',
  rows.propertyRows20270101Violations().length === 0,
  rows.propertyRows20270101Violations().join('; '));

/* Cross-check against the live base catalog at c32cb4ef. */
const base = pp.propertyPlatformCounts().totals;
check('base partition live: 326 = 0 wired + 249 catalog + 7 faded + 70 gap',
  base.wired === 0 && base.catalog === 249 && base.faded === 7
  && base.gap === 70 && base.total === 326,
  JSON.stringify(base));
const baseNames = new Set(pp.PROPERTY_PLATFORMS_ALL.map((p) => p.name.toLowerCase()));
const baseUrls = new Set(pp.PROPERTY_PLATFORMS_ALL.map((p) => p.officialUrl));
check('new rows duplicate no base name or URL',
  rows.PROPERTY_CATALOG_ROWS_20270101.every(
    (r) => !baseNames.has(r.name.toLowerCase()) && !baseUrls.has(r.officialUrl)));
const gapCountries = new Set(pp.PROPERTY_GAP_COUNTRIES.map((g) => g.country));
check('Eswatini/Suriname/Lesotho are base gap slots; Saint Lucia unmapped',
  ['Eswatini', 'Suriname', 'Lesotho'].every((x) => gapCountries.has(x))
  && !gapCountries.has('Saint Lucia')
  && !pp.PROPERTY_COUNTRY_REGION['Saint Lucia']);
const part = rows.PROPERTY_PARTITION_20270101;
check('folded partition 327 = 0+253+7+67; remaining 16->13, unmapped 21->20',
  part.after.total === 327 && part.after.catalog === 253
  && part.after.gap === 67 && part.after.wired === 0
  && part.remainingOriginalGaps.after === 13
  && part.unmappedEntityGaps.after === 20);

/* --- wiring pins: disjoint new files, seam documented --- */
const globeSrc = readFileSync(path.join(WORKTREE, 'src/globe-marker-paint.ts'), 'utf8');
const swimSrc = readFileSync(path.join(WORKTREE, 'src/swim-thunk.ts'), 'utf8');
check('globe seam documents integrator GlobeHandle wiring, no fetch/poll',
  globeSrc.includes('setTransportMarkers')
  && !/fetch\(|setInterval/.test(globeSrc));
check('swim thunk loads scene only via dynamic import',
  swimSrc.includes("import('./swim-scene-model')")
  && !/^import \{[^}]*buildSwimScene/m.test(swimSrc));
check('execution disabled everywhere',
  gm.GLOBE_MARKER_PAINT_CAN_EXECUTE === false
  && st.SWIM_THUNK_CAN_EXECUTE === false
  && rows.PROPERTY_ROWS_20270101_CAN_EXECUTE === false);

report();
