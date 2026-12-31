// World Reality vehicles: 15 categories, truth counts sum, panel
// NO_DATA defaults, public-record builder privacy/truth downgrades,
// selectable contract. Pattern: transport-live-layers-test.mjs.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('world-reality-vehicles');
const m = await loadBundled('src/world-reality-vehicles.ts', 'world-reality-vehicles');
const src = readFileSync(path.join(WORKTREE, 'src/world-reality-vehicles.ts'), 'utf8');
const field = (panel, section, key) => panel.sections
  .find(s => s.id === section)?.fields.find(f => f.key === key)?.value;
const action = (panel, id) => panel.actions.find(a => a.id === id);

check('15 categories in owner order, unique, CAN_EXECUTE=false',
  m.WORKING_VEHICLE_CATEGORIES.map(c => c.id).join() ===
    'semi,delivery,vans,construction,emergency,police,buses,trains,aircraft,ships,taxis,service,municipal,agricultural,couriers'
  && new Set(m.WORKING_VEHICLE_CATEGORIES.map(c => c.id)).size === 15
  && m.CAN_EXECUTE === false
  && m.WORLD_REALITY_VEHICLES_CAN_EXECUTE === false);
check('repo-first reuse: transport layers + silhouettes imported, not rebuilt',
  src.includes("from './transport-live-layers'")
  && src.includes("from './vehicle-realistic-models'")
  && src.includes('silhouetteFor') && src.includes('vehicleModel')
  && src.includes('layerCanPaint'));
check('counts sum: truth 1/2/0/0/12, domain 12/1/1/1, layers 5+10, explore 90',
  (() => { const c = m.workingVehicleCounts();
    return c.categories === 15
      && c.byTruth.VERIFIED_LIVE === 1 && c.byTruth.SCHEDULED === 2
      && c.byTruth.HISTORICAL === 0 && c.byTruth.SIMULATED === 0
      && c.byTruth.NOT_CONNECTED === 12
      && Object.values(c.byTruth).reduce((a, b) => a + b, 0) === 15
      && c.byDomain.ROAD === 12 && c.byDomain.RAIL === 1
      && c.byDomain.AIR === 1 && c.byDomain.WATER === 1
      && c.withTransportLayer === 5 && c.withoutTransportLayer === 10
      && c.exploreFields === 90 && c.panelFields === 37 && c.actions === 6; })());
check('each category: explore fields, public sources, truth note, model kind',
  m.WORKING_VEHICLE_CATEGORIES.every(c =>
    c.exploreFields.length === 6 && c.publicSourceKinds.length >= 1
    && c.truthNote.length > 0 && !!c.modelKind && !!c.label));
check('only aircraft defaults VERIFIED_LIVE; buses/trains SCHEDULED; police/emergency NOT_CONNECTED',
  m.WORKING_VEHICLE_CATEGORIES
    .filter(c => c.defaultTruth === 'VERIFIED_LIVE')
    .map(c => c.id).join() === 'aircraft'
  && ['buses', 'trains'].every(id =>
    m.workingVehicleCategory(id).defaultTruth === 'SCHEDULED')
  && ['police', 'emergency', 'semi', 'ships', 'taxis', 'couriers']
    .every(id => m.workingVehicleCategory(id).defaultTruth === 'NOT_CONNECTED')
  && m.workingVehicleCategory('hovercraft') === null);
check('transport mapping: 5 mapped layers, 10 honestly unmapped (no company-fleet misuse)',
  ['buses', 'trains', 'aircraft', 'ships', 'taxis']
    .every(id => m.workingVehicleCategory(id).transportLayerId !== null)
  && ['semi', 'delivery', 'vans', 'construction', 'emergency', 'police',
    'service', 'municipal', 'agricultural', 'couriers']
    .every(id => m.workingVehicleCategory(id).transportLayerId === null));
check('default panel: 5 sections, 37 fields all NO_DATA, 6 actions inert',
  (() => { const p = m.emptyVehicleIntelligencePanel();
    const fields = p.sections.flatMap(s => s.fields);
    return p.sections.map(s => s.label).join() ===
        'Identity,Operations,Equipment,Economic,Actions'
      && fields.length === 37
      && fields.every(f => f.value === 'NO_DATA')
      && p.actions.map(a => a.id).join() ===
        'Inspect,ViewRoute,ExploreCompany,ViewModel,Encyclopedia,EnterSimulation'
      && p.actions.every(a => !a.enabled && a.target === 'NO_DATA'
        && a.canExecute === false)
      && p.truth === 'NOT_CONNECTED' && p.canExecute === false; })());
check('category-only panel: category filled, rest NO_DATA, route/company inert',
  (() => { const p = m.buildVehicleIntelligencePanel({ category: 'buses' }, 0);
    return field(p, 'identity', 'category') === 'Buses'
      && field(p, 'identity', 'publicUnitId') === 'NO_DATA'
      && field(p, 'economic', 'fleetSizePublic') === 'NO_DATA'
      && action(p, 'Inspect').enabled && action(p, 'ViewModel').enabled
      && action(p, 'Encyclopedia').enabled
      && action(p, 'EnterSimulation').target === 'SIMULATED:vehicle:buses'
      && !action(p, 'ViewRoute').enabled
      && !action(p, 'ExploreCompany').enabled
      && p.truth === 'NOT_CONNECTED'; })());
const NOW = 2_000_000;
check('builder: public bus record fills sections, SCHEDULED from public route',
  (() => { const p = m.buildVehicleIntelligencePanel({
      category: 'buses', fleetNumber: 'BUS-42', operator: 'City Transit',
      vehicleType: 'articulated', route: 'M15', nextStop: 'Example St',
      schedule: 'Weekday', capacity: '90 passengers',
      accessibility: 'wheelchair lift', serviceArea: 'Example City',
      fleetSizePublic: '1200', equipment: ['bike rack', 'CCTV sign'],
    }, NOW);
    return p.truth === 'SCHEDULED'
      && field(p, 'identity', 'publicUnitId') === 'BUS-42'
      && field(p, 'operations', 'publicRoute') === 'M15'
      && field(p, 'equipment', 'equipment') === 'bike rack, CCTV sign'
      && field(p, 'economic', 'fleetSizePublic') === '1200'
      && field(p, 'identity', 'manufacturer') === 'NO_DATA'
      && action(p, 'ViewRoute').enabled
      && action(p, 'ExploreCompany').target === 'City Transit'
      && p.entity.entityId === 'vehicle:buses:BUS-42'; })());
check('builder privacy: driver/plate/VIN/phone/sensitive cargo/nonpublic route stripped',
  (() => { const p = m.buildVehicleIntelligencePanel({
      category: 'semi', unitId: 'FLEET-7', operator: 'Example Freight',
      driverName: 'Secret Driver', plate: 'SECRETPLATE1',
      vin: '1HGCM82633A004352', phone: '555-010-9999',
      sensitiveCargo: 'SECRET CARGO', nonpublicRoute: 'SECRET ROUTE',
      route: 'SECRET STOP LIST', cargoClass: 'SECRET CLASS',
      lat: 40.7, lon: -74,
    }, NOW);
    const text = JSON.stringify(p);
    return ['Secret Driver', 'SECRETPLATE1', '1HGCM82633A004352',
        '555-010-9999', 'SECRET CARGO', 'SECRET ROUTE',
        'SECRET STOP LIST', 'SECRET CLASS', '40.7000']
        .every(secret => !text.includes(secret))
      && p.strippedFields.length >= 8
      && p.truth === 'NOT_CONNECTED'
      && field(p, 'operations', 'publicRoute') === 'NO_DATA'
      && field(p, 'operations', 'publicPosition') === 'NO_DATA'
      && !action(p, 'ViewRoute').enabled; })());
check('public route/cargo shown only with explicit PUBLIC flag (semi)',
  (() => { const p = m.buildVehicleIntelligencePanel({
      category: 'semi', unitId: 'FLEET-8', route: 'I-95 corridor',
      routeVisibility: 'PUBLIC', cargoClass: 'dry goods',
      cargoVisibility: 'PUBLIC',
    }, NOW);
    return field(p, 'operations', 'publicRoute') === 'I-95 corridor'
      && field(p, 'equipment', 'cargoClass') === 'dry goods'
      && p.truth === 'NOT_CONNECTED'; })());
check('VERIFIED_LIVE: proven aircraft stands with public position',
  (() => { const p = m.buildVehicleIntelligencePanel({
      category: 'aircraft', callsign: 'TEST123', operator: 'Test Air',
      model: 'B738', source: 'adsb.lol ADS-B',
      observedAtMs: NOW - 30_000, trackingTruth: 'VERIFIED_LIVE',
      lat: 40.8, lon: -73.9, speed: 450, speedUnit: 'kn', headingDeg: 450,
    }, NOW);
    return p.truth === 'VERIFIED_LIVE'
      && field(p, 'operations', 'publicPosition').includes('40.8000')
      && field(p, 'operations', 'speed') === '833 km/h'
      && field(p, 'operations', 'heading') === '90°'
      && action(p, 'ViewModel').target.includes('Narrowbody'); })());
check('truth downgrades: unproven/stale live, police live, schedule without route',
  m.buildVehicleIntelligencePanel({ category: 'aircraft',
    callsign: 'TEST124', trackingTruth: 'VERIFIED_LIVE' }, NOW)
    .truth === 'NOT_CONNECTED'
  && m.buildVehicleIntelligencePanel({ category: 'aircraft',
    callsign: 'TEST125', source: 'adsb.lol ADS-B',
    observedAtMs: NOW - 3_600_000, trackingTruth: 'VERIFIED_LIVE' }, NOW)
    .truth === 'HISTORICAL'
  && m.buildVehicleIntelligencePanel({ category: 'police', unitId: 'P-1',
    source: 'claimed feed', observedAtMs: NOW - 10_000,
    trackingTruth: 'VERIFIED_LIVE', lat: 40.7, lon: -74 }, NOW)
    .truth === 'NOT_CONNECTED'
  && m.buildVehicleIntelligencePanel({ category: 'trains',
    trackingTruth: 'SCHEDULED' }, NOW).truth === 'NOT_CONNECTED'
  && m.buildVehicleIntelligencePanel({ category: 'couriers',
    trackingTruth: 'SIMULATED' }, NOW).truth === 'SIMULATED');
check('sensitive-looking allowlisted values refused (phone in operator)',
  (() => { const p = m.buildVehicleIntelligencePanel({
      category: 'delivery', unitId: 'D-1', operator: 'Call 555-010-9999',
    }, NOW);
    return field(p, 'identity', 'operator') === 'NO_DATA'
      && !JSON.stringify(p).includes('555-010-9999')
      && !action(p, 'ExploreCompany').enabled; })());
check('unknown category / junk refused, never guessed',
  m.buildVehicleIntelligencePanel({ category: 'hovercraft' }, NOW) === null
  && m.buildVehicleIntelligencePanel(null, NOW) === null
  && m.buildVehicleIntelligencePanel('buses', NOW) === null);
check('selectable contract: select/deselect, placeholder selectable, empty refused',
  (() => { const p = m.buildVehicleIntelligencePanel(
      { category: 'trains', trainNumber: 'T-9' }, NOW);
    const placeholder = m.categoryVehicleEntity('semi');
    let sel = m.selectVehicleEntity(m.emptyVehicleSelection(), p.entity);
    const selected = m.isVehicleSelected(sel, p.entity);
    sel = m.selectVehicleEntity(sel, placeholder);
    return p.entity.selectable === true
      && p.entity.entityKind === 'VEHICLE'
      && p.entity.selectionAction === 'INSPECT_VEHICLE'
      && p.entity.canExecute === false && selected
      && sel.selectedEntityId === 'vehicle:semi:NO_DATA'
      && m.deselectVehicleEntity().selectedEntityId === null
      && m.selectVehicleEntity(m.emptyVehicleSelection(),
        m.emptyVehicleIntelligencePanel().entity).selectedEntityId === null; })());
check('entity truth counts sum; unknown truth counted NOT_CONNECTED',
  (() => { const c = m.countVehicleTruths([
      { truth: 'VERIFIED_LIVE' }, { truth: 'SCHEDULED' },
      { truth: 'SIMULATED' }, { truth: 'BOGUS' }, {}]);
    return c.total === 5
      && Object.values(c.byTruth).reduce((a, b) => a + b, 0) === 5
      && c.byTruth.NOT_CONNECTED === 2; })());
check('violations empty; source has no execution surface',
  m.worldRealityVehiclesViolations().length === 0
  && !/CAN_EXECUTE\s*=\s*true/.test(src)
  && src.includes('public unit ids only'));
finish(report);
