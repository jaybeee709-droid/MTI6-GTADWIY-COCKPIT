// Transport live layers: selectable-only, feed truth, silhouettes,
// interpolation, route lines, popup NO_DATA, privacy stripping.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('transport-live-layers');
const m = await loadBundled('src/transport-live-layers.ts', 'transport-live-layers');
const src = readFileSync(path.join(WORKTREE, 'src/transport-live-layers.ts'), 'utf8');

check('7 selectable layers: trains/buses/planes/ships/taxis/ferry/company',
  m.TRANSPORT_LAYERS.length === 7
  && ['trains','buses','planes','ships','taxis','ferry','company-vehicles']
    .every(id => m.TRANSPORT_LAYERS.some(l => l.id === id))
  && m.TRANSPORT_LIVE_CAN_EXECUTE === false);
check('selection defaults empty, toggle adds/removes, order stable',
  m.emptySelection().selected.length === 0
  && (() => { let s = m.toggleLayer(m.emptySelection(), 'planes');
    s = m.toggleLayer(s, 'trains');
    const off = m.toggleLayer(s, 'planes');
    return s.selected.join() === 'trains,planes'
      && off.selected.join() === 'trains'
      && m.isLayerSelected(off, 'trains') && !m.isLayerSelected(off, 'planes'); })());
check('feed catalog counts: parts sum to total, every layer has a feed',
  (() => { const c = m.transportCounts();
    return Object.values(c.byAccess).reduce((a, b) => a + b, 0) === c.feeds
      && c.paintableLayers + c.fadedLayers === c.layers
      && m.TRANSPORT_LAYERS.every(l => m.feedsForLayer(l.id).length >= 1); })());
check('only wired observed-position feeds paint (adsb.lol yes; MTA predicted no)',
  m.feedCanPaint(m.agencyFeed('adsb-lol')) === true
  && m.feedCanPaint(m.agencyFeed('mta-gtfs-rt')) === false
  && m.agencyFeed('mta-gtfs-rt').positionKind === 'PREDICTED_ARRIVAL'
  && m.layerCanPaint('planes') === true
  && ['trains','buses','ships','taxis','ferry','company-vehicles']
    .every(id => m.layerCanPaint(id) === false));
check('AIS truth: Digitraffic catalog/aggregate, Open Waters faded, AISStream DO_NOT_GET',
  m.agencyFeed('digitraffic-ais').access === 'KEYLESS_CATALOG'
  && m.agencyFeed('digitraffic-ais').positionKind === 'AGGREGATE_ONLY'
  && m.agencyFeed('aishub-open-waters').access === 'FADED_TAP_QUEUE'
  && m.agencyFeed('aisstream').access === 'DO_NOT_GET'
  && m.feedCanPaint(m.agencyFeed('aisstream')) === false);
check('catalog feeds are discovery only (Mobility Database / Transitland)',
  ['mobility-database','transitland-atlas'].every(id =>
    m.agencyFeed(id).positionKind === 'CATALOG_ONLY'
    && m.feedCanPaint(m.agencyFeed(id)) === false));
check('silhouette by type class; unknown type generic labelled NO_DATA',
  (() => { const jet = m.silhouetteFor('planes', 'B738');
    const wide = m.silhouetteFor('planes', 'A359');
    const ship = m.silhouetteFor('ships', 'container');
    const unk = m.silhouetteFor('buses', null);
    const weird = m.silhouetteFor('trains', 'mystery-thing');
    return jet.exactness === 'TYPE_CLASS' && jet.label.includes('Narrowbody')
      && wide.dimsM.length > jet.dimsM.length
      && ship.baseKind === 'ship' && ship.partNames.includes('hull')
      && unk.exactness === 'GENERIC' && unk.modelLabel.includes('NO_DATA')
      && weird.exactness === 'GENERIC'; })());
const plane = (over = {}) => ({ layer: 'planes', feedId: 'adsb-lol',
  unitId: 'TEST123', operator: 'Test Air', route: 'JFK-LAX',
  vehicleType: 'B738', lat: 40.8, lon: -73.9, speed: 450, speedUnit: 'kn',
  headingDeg: 270, destination: 'LAX', observedAtMs: 1_000_000, ...over });
check('normalize: speed units converted, heading wrapped, missing stays null',
  (() => { const v = m.normalizeVehicle(plane({ headingDeg: 450 }));
    const bare = m.normalizeVehicle(plane({ speed: undefined, nextStop: undefined }));
    return Math.abs(v.speedKmh - 450 * 1.852) < 0.01 && v.headingDeg === 90
      && bare.speedKmh === null && bare.nextStop === null; })());
check('normalize refuses: no unit id, bad fix, feed/layer mismatch, junk',
  m.normalizeVehicle(plane({ unitId: '' })) === null
  && m.normalizeVehicle(plane({ lat: 999 })) === null
  && m.normalizeVehicle(plane({ layer: 'ships' })) === null
  && m.normalizeVehicle(null) === null && m.normalizeVehicle('x') === null);
check('privacy: plate/driver stripped on ingest, never in popup',
  (() => { const v = m.normalizeVehicle({ layer: 'taxis',
      feedId: 'taxi-agency-feed', unitId: 'T-9', lat: 40.7, lon: -74,
      plate: 'ABC123', driverName: 'Some One', phone: '555' });
    const text = JSON.stringify(m.vehicleDetail(v, 0));
    return v.strippedFields.length === 3
      && !text.includes('ABC123') && !text.includes('Some One')
      && !/plate|driver/i.test(text); })());
check('freshness bands from observed time; unknown time NO_DATA never LIVE',
  (() => { const v = m.normalizeVehicle(plane());
    return m.vehicleFreshness(v, 1_030_000).truth === 'LIVE'
      && m.vehicleFreshness(v, 1_120_000).truth === 'DELAYED'
      && m.vehicleFreshness(v, 2_000_000).truth === 'STALE'
      && m.vehicleFreshness(m.normalizeVehicle(plane({ observedAtMs: undefined })), 1_000_000).truth === 'NO_DATA'; })());
check('interpolation: midpoint + heading wrap, labelled with both timestamps',
  (() => { const a = m.normalizeVehicle(plane({ observedAtMs: 0, headingDeg: 350, lat: 40.8 }));
    const b = m.normalizeVehicle(plane({ observedAtMs: 60_000, headingDeg: 10, lat: 40.9 }));
    const mid = m.interpolateVehicle(a, b, 30_000);
    return mid && Math.abs(mid.lat - 40.85) < 1e-9
      && Math.abs(mid.headingDeg - 0) < 1e-9
      && mid.positionTruth === 'INTERPOLATED'
      && mid.label.includes('INTERPOLATED') && mid.label.includes('not a live fix'); })());
check('interpolation refused: gap too big, outside range, different unit',
  (() => { const a = m.normalizeVehicle(plane({ observedAtMs: 0 }));
    const far = m.normalizeVehicle(plane({ observedAtMs: 10_000_000 }));
    const other = m.normalizeVehicle(plane({ unitId: 'OTHER', observedAtMs: 60_000 }));
    const b = m.normalizeVehicle(plane({ observedAtMs: 60_000 }));
    return m.interpolateVehicle(a, far, 5_000_000) === null
      && m.interpolateVehicle(a, b, 90_000) === null
      && m.interpolateVehicle(a, other, 30_000) === null; })());
check('display position: ESTIMATED within cap, stale fix not sailed onward',
  (() => { const v = m.normalizeVehicle(plane());
    const est = m.displayPosition(v, 1_060_000);
    const stale = m.displayPosition(v, 1_000_000 + 3_600_000);
    return est.positionTruth === 'ESTIMATED' && est.label.includes('ESTIMATED')
      && stale.positionTruth === 'OBSERVED' && stale.truth === 'STALE'
      && stale.lat === v.lat && stale.lon === v.lon; })());
check('route line: scheduled shape length; <2 points NO_DATA, no line',
  (() => { const line = m.scheduledRouteLine('M15', 'buses',
      [{ lat: 40.7, lon: -74 }, { lat: 40.8, lon: -73.9 }, { lat: 40.8, lon: -73.9 }]);
    const none = m.scheduledRouteLine('M15', 'buses', [{ lat: 40.7, lon: -74 }]);
    return line.kind === 'SCHEDULED_SHAPE' && line.pointCount === 2
      && line.lengthKm > 10 && line.label.includes('not a live vehicle')
      && none.lengthKm === null && none.segments.length === 0
      && none.label.includes('NO_DATA'); })());
check('observed track: gap breaks segment, never bridged',
  (() => { const mk = (t, lat) => m.normalizeVehicle(plane({ observedAtMs: t, lat }));
    const track = m.observedTrackLine(mk(0, 40.8),
      [mk(0, 40.8), mk(60_000, 40.81), mk(3_600_000, 41.5), mk(3_660_000, 41.51)]);
    return track.kind === 'OBSERVED_TRACK' && track.segments.length === 2
      && track.pointCount === 4 && track.label.includes('gaps are gaps'); })());
check('popup: all fields, missing = NO_DATA never 0/invented',
  (() => { const d = m.vehicleDetail(m.normalizeVehicle(plane()), 1_030_000);
    const labels = d.rows.map(r => r.label);
    const bare = m.vehicleDetail(m.normalizeVehicle(
      plane({ operator: undefined, speed: undefined, nextStop: undefined })), 1_030_000);
    const val = (rows, l) => rows.find(r => r.label === l).value;
    return ['Model','Operator','Route','Unit id (public)','Vehicle type',
      'Speed','Heading','Next stop','Destination','Source','Freshness','Position']
      .every(l => labels.includes(l))
      && val(d.rows, 'Next stop') === 'NO_DATA'
      && val(bare.rows, 'Operator') === 'NO_DATA'
      && val(bare.rows, 'Speed') === 'NO_DATA'
      && d.freshnessTruth === 'LIVE'
      && d.silhouette.exactness === 'TYPE_CLASS'; })());
check('plan selectable-only: unselected excluded, selected wired paints, counts sum',
  (() => { const none = m.planTransportLayers(m.emptySelection(), [plane()], 1_030_000);
    const some = m.planTransportLayers({ selected: ['planes'] }, [plane()], 1_030_000);
    const p = some.layers.find(l => l.layer === 'planes');
    return none.counts.painted === 0 && none.counts.excludedUnselected === 1
      && some.counts.painted === 1 && p.state === 'PAINTING'
      && Object.values(p.truthCounts).reduce((a, b) => a + b, 0) === 1
      && some.counts.selectedLayers === 1 && some.counts.totalLayers === 7; })());
check('plan faded: taxis/ferry/company selected = tap card, zero painted, refused counted',
  (() => { const taxi = { layer: 'taxis', feedId: 'taxi-agency-feed',
      unitId: 'T-1', lat: 40.7, lon: -74, observedAtMs: 0 };
    const plan = m.planTransportLayers(
      { selected: ['taxis', 'ferry', 'company-vehicles'] }, [taxi], 0);
    return plan.counts.painted === 0 && plan.counts.refused === 1
      && plan.layers.filter(l => l.selected)
        .every(l => l.state === 'FADED_TAP' && l.tapCard && l.vehicles.length === 0); })());
check('plan refuses predicted-feed records painting as trains (MTA)',
  (() => { const rec = { layer: 'trains', feedId: 'mta-gtfs-rt',
      unitId: 'R1', lat: 40.7, lon: -74, observedAtMs: 0 };
    const plan = m.planTransportLayers({ selected: ['trains'] }, [rec], 0);
    const t = plan.layers.find(l => l.layer === 'trains');
    return plan.counts.painted === 0 && t.refused === 1 && t.tapCard !== null; })());
check('violations empty; source has no execution/person-tracking surface',
  m.transportLiveViolations().length === 0
  && !/CAN_EXECUTE\s*=\s*true/.test(src)
  && src.includes('public unit ids only'));
finish(report);
