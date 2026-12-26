import { readFileSync } from 'node:fs';
import { loadBundled, makeChecks, finish, installLocalStorageShim } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('gps-categories');
const m = await loadBundled('src/gps-categories.ts', 'gps-categories');
const om = await loadBundled('src/one-map.ts', 'one-map');
const ids = m.GPS_CATEGORIES.map((c) => c.id);
check('25 categories all..states', ids.length === 25 && ids[0] === 'all' && ids[24] === 'states');
check('registry matches GpsFilter list', JSON.stringify(ids) === JSON.stringify(om.GPS_FILTERS));
check('owner categories present', ['houses', 'land', 'my-homes', 'family-homes', 'opportunities',
  'gas-ev', 'stays', 'parks', 'beaches', 'cities', 'trains', 'flights', 'rivers', 'lakes',
  'mountains', 'forests', 'deserts', 'islands', 'countries', 'states']
  .every((id) => ids.includes(id)));
check('never tracking people label', m.gpsCategory('residents').note.includes('never tracking'));
const catalogTotal = Object.values(m.CATALOGS).reduce((a, c) => a + c.length, 0);
check('catalog places sane coords DISCOVERED', catalogTotal > 150
  && Object.values(m.CATALOGS).flat().every((p) =>
    Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180 && p.detail.includes('DISCOVERED')));
check('states 50', m.STATES.length === 50);
check('listing links official https', ['houses', 'land', 'stays']
  .every((k) => m.listingLinks(k, 'Bronx').every((l) => l.url.startsWith('https://'))));
check('invest join DISCOVERED prepare', m.INVEST_JOIN.length >= 4
  && m.INVEST_JOIN.every((p) => p.detail.includes('DISCOVERED')));
check('train+flight routes official', m.TRAIN_ROUTES.length >= 5 && m.FLIGHT_ROUTES.length >= 5
  && [...m.TRAIN_ROUTES, ...m.FLIGHT_ROUTES].every((r) => r.official.startsWith('https://')));
const a = m.routePosition(m.TRAIN_ROUTES[0], 0);
const b = m.routePosition(m.TRAIN_ROUTES[0], m.TRAIN_ROUTES[0].periodSec / 2);
check('model train moves', Math.abs(a.lat - b.lat) + Math.abs(a.lon - b.lon) > 0.1);
check('homes empty honest then save', m.loadHomes(m.MY_HOMES_KEY).length === 0
  && m.saveHome(m.MY_HOMES_KEY, { label: 'Home', lat: 40.8, lon: -73.9 }).length === 1
  && m.loadHomes(m.FAMILY_HOMES_KEY).length === 0);
om.saveOneMap({ filter: 'houses' });
check('filter persists', om.loadOneMap().filter === 'houses');
const gps = readFileSync('src/worlds/OneMapGps.tsx', 'utf8');
check('gps only-that-kind + osm + transport honesty',
  gps.includes('GPS_CATEGORIES') && gps.includes('overpass-api.de')
  && gps.includes('SIMULATED model') && gps.includes('NOT_CONNECTED')
  && gps.includes('SAVE AS MY HOME') && gps.includes('SAVE AS FAMILY HOME')
  && gps.includes('adsb.lol') && !gps.includes('watchPosition'));
check('prices NO_DATA never invented', gps.includes('Price: NO_DATA')
  && !/\$\d/.test(gps.replace(/never \$0/g, '')));
finish(report);
