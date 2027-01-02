// Lane B cycle3 (base b21f7fa): globe setTransportMarkers caller
// + commerce panel consumer. Story never paints real transport,
// double-paint exclusive-owner documented + enforced in viewer
// source, commerce NO_DATA + official link + payment DISABLED +
// simulation never buys, lazy mounts only where surfaces exist.
// Run from worktree root:
//   node scripts/cycle3-laneb-globe-commerce-consumers-test.mjs
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  installLocalStorageShim, loadBundled, makeChecks, WORKTREE,
} from './workforce-test-helpers.mjs';

installLocalStorageShim();
const { check, report } = makeChecks('cycle3-laneb-globe-commerce-consumers');
const src = (p) => readFileSync(path.join(WORKTREE, p), 'utf8');

const consumer = await loadBundled(
  'src/globe-transport-markers-consumer.ts', 'cycle3-globe-consumer');
const gm = await loadBundled('src/globe-marker-paint.ts', 'cycle3-globe-paint');
const view = await loadBundled('src/commerce-seams-view.ts', 'cycle3-commerce-view');
const stores = await loadBundled('src/store-ordering.ts', 'cycle3-stores');

const NOW = 1_700_000_000_000;
const rows = [
  { hex: 'abc123', callsign: 'TEST123', lat: 40.85, lon: -73.87,
    alt: 10000, speed: 250, heading: 270, seenAgeSec: 10, type: 'B738' },
  { hex: 'def456', callsign: 'OLD999', lat: 40.9, lon: -73.8,
    alt: 'ground', speed: null, heading: null, seenAgeSec: 3600 },
  { hex: null, lat: 'x', lon: null },
];

/* Fake globe: records calls, answers with the real seam builder
 * so labels/states are the production ones, not test inventions. */
function fakeGlobe() {
  const calls = [];
  return { calls, globe: { setTransportMarkers: async (mode, plan) => {
    calls.push({ mode, plan });
    return gm.buildGlobeMarkerPaint({ mode, plan }).label;
  } } };
}

/* --- mode mapping + Story law --- */
check('surface modes: Story/FreeRoam/Drone/LiveEarth',
  consumer.surfaceToRendererMode('STORY WORLD') === 'Story'
  && consumer.surfaceToRendererMode('FREE-ROAM + DRONE — EARTH') === 'FreeRoam'
  && consumer.surfaceToRendererMode('DRONE') === 'Drone'
  && consumer.surfaceToRendererMode('WORLD MAP — EARTH') === 'LiveEarth');
check('consumer validator clean',
  consumer.globeTransportConsumerViolations().length === 0);
{
  const f = fakeGlobe();
  const records = await consumer.gatewayRowsToRecords(rows, NOW);
  const r = await consumer.paintGlobeTransportMarkers(
    { globe: f.globe, surface: 'STORY WORLD', records, nowMs: NOW });
  check('Story: no plan built, globe called Story+null to clear',
    r.mode === 'Story' && r.planBuilt === false
    && f.calls.length === 1 && f.calls[0].mode === 'Story'
    && f.calls[0].plan === null && /Story never paints/.test(r.label));
}
{
  const f = fakeGlobe();
  const r = await consumer.paintGlobeTransportMarkers(
    { globe: f.globe, surface: 'WORLD MAP — EARTH',
      records: null, nowMs: NOW });
  check('failed query: markers cleared, NO_DATA, no stale paint',
    r.planBuilt === false && f.calls[0].plan === null
    && /NO_DATA/.test(r.label) && /cleared/.test(r.label));
}

/* --- LiveEarth paint path --- */
{
  const records = await consumer.gatewayRowsToRecords(rows, NOW);
  check('gateway rows converted, invalid row dropped, age honest',
    records.length === 2 && records[0].unitId === 'TEST123'
    && records[0].observedAtMs === NOW - 10_000
    && records[1].observedAtMs === NOW - 3_600_000,
    JSON.stringify(records.map((r) => [r.unitId, r.observedAtMs])));
  const f = fakeGlobe();
  const r = await consumer.paintGlobeTransportMarkers(
    { globe: f.globe, surface: 'WORLD MAP — EARTH', records, nowMs: NOW });
  const paint = gm.buildGlobeMarkerPaint(
    { mode: 'LiveEarth', plan: f.calls[0].plan });
  check('LiveEarth: plan built + handed to setTransportMarkers, 2 painted',
    r.planBuilt === true && paint.state === 'PAINT_READY'
    && paint.counts.painted === 2
    && paint.counts.byFreshness.LIVE === 1
    && paint.counts.byFreshness.STALE === 1
    && paint.fadedLayers.length === 6);
  check('stale faded, altitude NO_DATA surface-projected',
    paint.markers.find((m) => m.unitId === 'OLD999').faded === true
    && paint.markers.every((m) => m.altM === null
      && m.altitudeTruth === 'NO_DATA_SURFACE_PROJECTED'));
  check('double-paint decision documented in consumer',
    consumer.DOUBLE_PAINT_DECISION === 'EXCLUSIVE_OWNER_LAST_TAP_WINS'
    && /never paint the same observed/.test(consumer.DOUBLE_PAINT_NOTE));
}
{
  const f = fakeGlobe();
  const r = await consumer.paintGlobeTransportMarkers(
    { globe: f.globe, surface: 'WORLD MAP — EARTH', records: [], nowMs: NOW });
  check('empty records = NO_DATA, never "no vehicles exist"',
    /NO_DATA/.test(r.label) && !/no vehicles exist(?!")/.test(r.label));
}

/* --- viewer seam wiring + double-paint enforcement (source) --- */
const viewer = src('src/cesium-viewer.ts');
check('GlobeHandle.setTransportMarkers exists, lazy dynamic import',
  viewer.includes('setTransportMarkers:')
  && viewer.includes("await import('./globe-marker-paint')")
  && !/^import .*globe-marker-paint/m.test(viewer));
check('markers clear live models; models clear markers (exclusive owner)',
  /PAINT_READY'\)\{livePlanes\?\.clear\(\);livePlanes=null;liveShips\?\.clear/.test(viewer)
  && (viewer.match(/globeMarkers\?\.clear\(\);globeMarkers=null/g) ?? []).length >= 3);
check('destroy clears markers + superseded async paint dropped',
  viewer.includes('destroy:()=>{markerPaintToken++;globeMarkers?.clear()')
  && viewer.includes('token!==markerPaintToken'));
const globe = src('src/worlds/CesiumGlobe.tsx');
check('CesiumGlobe caller: TRANSPORT MARKERS tap, one query, lazy consumer',
  globe.includes('TRANSPORT MARKERS')
  && globe.includes("await import('../globe-transport-markers-consumer')")
  && globe.includes('paintGlobeTransportMarkers')
  && !/^import .*globe-(marker-paint|transport-markers-consumer)/m.test(globe));

/* --- commerce view: honest NO_DATA consumer --- */
const store = stores.REAL_STORES[0];
const v = view.buildCommerceSeamView({
  storeId: store.id, lines: [{ label: 'Milk', qty: 2 }],
  nowIso: '2027-01-02T12:00:00.000Z',
});
check('catalog + delivery NO_DATA (no authorized provider)',
  v.catalogState === 'NO_DATA' && v.deliveryState === 'NO_DATA');
check('official-link fallback is the merchant official host',
  v.officialUrl === store.officialUrl
  && v.officialUrl.startsWith('https://'));
check('fees/total NO_DATA, never $0, blockers named',
  v.fees.grandTotal === 'NO_DATA' && v.fees.tax === 'NO_DATA'
  && v.fees.deliveryFee === 'NO_DATA' && v.fees.blockers.length > 0);
check('approval denied without owner, fingerprint bound',
  v.approval.state === 'DENIED' && /^cart-[0-9a-f]{8}$/.test(v.approval.fingerprint)
  && v.approval.reasons.some((r) => /no owner approval/.test(r)));
check('payment DISABLED, order/pay in MTI6 impossible',
  v.paymentExecution === 'DISABLED' && v.canPayInMti6 === false
  && v.canPlaceOrderInMti6 === false
  && v.actions.find((a) => a.mode === 'REAL_TRANSACTION' && a.action === 'pay').state === 'DISABLED'
  && v.actions.find((a) => a.mode === 'REAL_TRANSACTION' && a.action === 'place_order').state === 'DISABLED');
check('simulation never buys (pay + conversion denied)',
  v.simulationConversionState === 'DENIED_SIMULATION_CANNOT_PURCHASE'
  && v.actions.filter((a) => a.mode === 'SIMULATION')
    .every((a) => a.state === 'DENIED_SIMULATION_CANNOT_PURCHASE'));
check('commerce view validator clean',
  view.commerceSeamsViewViolations(v).length === 0,
  view.commerceSeamsViewViolations(v).join('; '));
{
  const unknown = view.buildCommerceSeamView({
    storeId: 'no-such-store', lines: [], nowIso: '2027-01-02T12:00:00.000Z',
  });
  check('unknown merchant: NO_DATA, no official link invented',
    unknown.catalogState === 'NO_DATA' && unknown.officialUrl === null);
}

/* --- commerce panel + the one lazy mount (source) --- */
const panel = src('src/CommerceSeamsPanel.tsx');
check('panel: DISABLED pay button, official link, no fetch/purchase',
  panel.includes('Pay in MTI6 — DISABLED') && panel.includes('disabled')
  && panel.includes('rel="noreferrer"')
  && !/fetch\(|placeOrder|chargeCard|connectWallet/i.test(panel));
const storePanel = src('src/worlds/StoreOrderingPanel.tsx');
check('one lazy mount edit: CommerceSeamsPanel lazy in store detail',
  (storePanel.match(/CommerceSeamsPanel/g) ?? []).length === 3
  && storePanel.includes("lazy(()=>import('../CommerceSeamsPanel'))")
  && storePanel.includes('<Suspense fallback={null}><CommerceSeamsPanel'));
check('no census/pins files touched by name in new modules',
  !/\bcensus\b|\bpins\b/i.test(src('src/globe-transport-markers-consumer.ts')
    + src('src/commerce-seams-view.ts')));

report();
