// Transport popup model: every field present, missing = NO_DATA,
// plate/driver/passenger stripped at any depth/style, measured
// zeros preserved, freshness honest (unknown/future never LIVE).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('transport-popup-model');
const m = await loadBundled('src/transport-popup-model.ts', 'transport-popup-model');
const src = readFileSync(path.join(WORKTREE, 'src/transport-popup-model.ts'), 'utf8');
const NOW = 1_700_000_000_000;

check('field registry: 21 unique fields, identity/journey/motion/truth groups',
  m.TRANSPORT_POPUP_FIELDS.length === 21
  && new Set(m.TRANSPORT_POPUP_FIELDS.map(f => f.key)).size === 21
  && ['mode','unitId','operator','route','model','vehicleType','status',
    'origin','destination','nextStop','eta','speed','heading','altitude',
    'position','positionTruth','freshness','observedAt','age','source',
    'attribution'].every(k => m.TRANSPORT_POPUP_FIELDS.some(f => f.key === k))
  && m.TRANSPORT_POPUP_CAN_EXECUTE === false
  && m.NO_DATA === 'NO_DATA');

check('bare/junk record: all fields NO_DATA, none blank or invented',
  [ {}, null, 'x', 42, [] ].every(raw => {
    const p = m.buildTransportPopup(raw, NOW);
    return p.rows.length === 21
      && p.rows.every(r => r.value === 'NO_DATA')
      && p.noDataFields.length === 21
      && p.mode === null && p.freshnessTruth === 'NO_DATA'
      && p.title.includes('NO_DATA');
  }));

const plane = (over = {}) => ({ mode: 'planes', unitId: 'TEST123',
  operator: 'Test Air', route: 'JFK-LAX', vehicleType: 'B738',
  status: 'En route', origin: 'JFK', destination: 'LAX',
  etaMs: NOW + 3_600_000, speed: 450, speedUnit: 'kn', headingDeg: 270,
  altFt: 35000, lat: 40.8, lon: -73.9, observedAtMs: NOW - 30_000,
  source: 'adsb.lol', attribution: 'adsb.lol — ODbL 1.0', ...over });

check('full record: fields populated, units converted, LIVE at 30s',
  (() => { const p = m.buildTransportPopup(plane(), NOW);
    return p.mode === 'planes' && p.title.includes('TEST123')
      && p.fields.mode === 'Planes' && p.fields.operator === 'Test Air'
      && p.fields.route === 'JFK-LAX' && p.fields.vehicleType === 'B738'
      && p.fields.model.includes('Narrowbody')
      && p.fields.speed.startsWith('833 km/h')
      && p.fields.heading === '270° W'
      && p.fields.altitude === '10668 m'
      && p.fields.position === '40.80000, -73.90000'
      && p.fields.positionTruth === 'OBSERVED'
      && p.fields.freshness === 'LIVE' && p.fields.age === '30s ago'
      && p.fields.eta === new Date(NOW + 3_600_000).toISOString()
      && p.fields.nextStop === 'NO_DATA'
      && p.noDataFields.join() === 'nextStop'; })());

check('aliases + mode aliases: callsign/agency/line/lng, train/taxi/ferry/fleet',
  (() => { const t = m.buildTransportPopup({ mode: 'train', trainNumber: '42',
      agency: 'MTA', line: 'A', latitude: 40.7, longitude: -74 }, NOW);
    return t.mode === 'trains' && t.fields.unitId === '42'
      && t.fields.operator === 'MTA' && t.fields.route === 'A'
      && t.fields.position === '40.70000, -74.00000'
      && m.buildTransportPopup({ mode: 'cab' }, NOW).mode === 'taxis'
      && m.buildTransportPopup({ mode: 'ferries' }, NOW).mode === 'ferry'
      && m.buildTransportPopup({ mode: 'fleet' }, NOW).mode === 'company-vehicles'
      && m.buildTransportPopup({ mode: 'spaceship' }, NOW).fields.mode === 'NO_DATA'; })());

check('unknown vehicle type: generic silhouette labelled, model NO_DATA inside',
  (() => { const p = m.buildTransportPopup({ mode: 'buses', unitId: 'B-1' }, NOW);
    return p.fields.model.includes('Generic') && p.fields.model.includes('NO_DATA')
      && p.fields.vehicleType === 'NO_DATA'; })());

check('privacy: plate/driver/passenger stripped any depth/style, values absent',
  (() => { const dirty = { mode: 'taxis', unitId: 'T-9', lat: 40.7, lon: -74,
      plate: 'ABC123', licensePlate: 'DEF456', licence_plate: 'GHI789',
      driver: 'Some One', driverName: 'Some One', driver_id: 'D-77',
      passenger: 'Rider One', passengers: [{ name: 'Rider Two' }],
      passengerName: 'Rider Three', phone: '555-0100', vin: 'VINSECRET',
      registrationNumber: 'REG123', ownerName: 'Owner One',
      vehicle: { plateNumber: 'QWE456', color: 'yellow' } };
    const p = m.buildTransportPopup(dirty, NOW);
    const text = JSON.stringify(p);
    return p.strippedFields.length === 14
      && p.strippedFields.includes('vehicle.plateNumber')
      && ['ABC123','DEF456','GHI789','Some One','D-77','Rider One',
        'Rider Two','Rider Three','555-0100','VINSECRET','REG123',
        'Owner One','QWE456'].every(s => !text.includes(s))
      && !p.rows.some(r => /plate|driver|passenger/i.test(r.label))
      && p.fields.unitId === 'T-9'; })());

check('strip helper: input not mutated, clean copy keeps public fields',
  (() => { const raw = { unitId: 'T-1', plate: 'ABC123',
      nested: { driverName: 'X', route: 'M15' } };
    const { clean, strippedFields } = m.stripTransportPopupPrivateFields(raw);
    return 'plate' in raw && 'driverName' in raw.nested
      && !('plate' in clean) && !('driverName' in clean.nested)
      && clean.unitId === 'T-1' && clean.nested.route === 'M15'
      && strippedFields.join() === 'plate,nested.driverName'
      && m.isForbiddenTransportField('licensePlate')
      && m.isForbiddenTransportField('passenger_name')
      && !m.isForbiddenTransportField('operator')
      && !m.isForbiddenTransportField('destination'); })());

check('measured zeros are data, distinct from NO_DATA',
  (() => { const p = m.buildTransportPopup({ mode: 'buses', unitId: 'B-2',
      lat: 0, lon: 0, speedKmh: 0, headingDeg: 0, altM: 0,
      observedAtMs: NOW }, NOW);
    return p.fields.speed.startsWith('0 km/h')
      && p.fields.heading === '0° N' && p.fields.altitude === '0 m'
      && p.fields.position === '0.00000, 0.00000'
      && p.fields.age === '0s ago' && p.freshnessTruth === 'LIVE'; })());

check('invalid values -> NO_DATA: bad fix, negative/unitless speed, bad eta/time',
  (() => { const p = m.buildTransportPopup(plane({ lat: 999, speed: -5,
      etaMs: 'not-a-time', observedAtMs: 'junk' }), NOW);
    const unitless = m.buildTransportPopup(plane({ speedUnit: undefined }), NOW);
    return p.fields.position === 'NO_DATA' && p.fields.positionTruth === 'NO_DATA'
      && p.fields.speed === 'NO_DATA' && p.fields.eta === 'NO_DATA'
      && p.fields.observedAt === 'NO_DATA' && p.fields.age === 'NO_DATA'
      && p.freshnessTruth === 'NO_DATA'
      && unitless.fields.speed === 'NO_DATA'; })());

check('freshness bands: LIVE <=60s, DELAYED <=300s, STALE after, future NO_DATA',
  [[30_000,'LIVE'],[120_000,'DELAYED'],[3_600_000,'STALE']].every(([ago, want]) =>
    m.buildTransportPopup(plane({ observedAtMs: NOW - ago }), NOW)
      .freshnessTruth === want)
  && (() => { const p = m.buildTransportPopup(
      plane({ observedAtMs: NOW + 60_000 }), NOW);
    return p.freshnessTruth === 'NO_DATA' && p.fields.age === 'NO_DATA'
      && p.fields.observedAt !== 'NO_DATA'; })());

check('heading wraps; positionTruth only OBSERVED/INTERPOLATED/ESTIMATED',
  m.buildTransportPopup(plane({ headingDeg: 450 }), NOW).fields.heading === '90° E'
  && m.buildTransportPopup(plane({ positionTruth: 'INTERPOLATED' }), NOW)
    .fields.positionTruth === 'INTERPOLATED'
  && m.buildTransportPopup(plane({ positionTruth: 'TELEPORTED' }), NOW)
    .fields.positionTruth === 'OBSERVED');

check('violations empty; source has no execution surface',
  m.transportPopupViolations().length === 0
  && !/CAN_EXECUTE\s*=\s*true/.test(src)
  && src.includes('stripped recursively'));
finish(report);
