// Regional people + place gauges (owner Dec 22, 2026).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
const { check, report } = makeChecks('regional-people');
const m = await loadBundled('src/regional-people.ts', 'regional-people');
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/RegionalPeoplePanel.tsx'), 'utf8')
  + readFileSync(path.join(WORKTREE, 'src/worlds/FreeRoamDepthPanel.tsx'), 'utf8');
check('20 region packs, fashion/hair/walk/talk/car/phone each',
  m.REGIONS.length === 20 && m.validateRegional().length === 0
  && m.REGIONS.every(r => r.fashion.length >= 3 && r.talk.length >= 2));
check('auto-pick region from place, unknown = null NO_DATA',
  m.resolveRegion({ name: 'Houston', admin1: 'TX' }).id === 'texas'
  && m.resolveRegion({ name: 'Bronx', admin1: 'NY' }).id === 'bronx'
  && m.resolveRegion({ name: 'London', country: 'United Kingdom' }).id === 'uk'
  && m.resolveRegion({ name: 'Nowhere' }) === null);
check('personas simulated, varied within region, deterministic',
  m.personas('texas').every(p => p.truth === 'SIMULATED' && p.fashion && p.car && p.phone && p.role)
  && m.personas('florida-caribbean',6,1,'WATER').every(p => m.ROLES.WATER.includes(p.role))
  && m.personas('nyc',6,1,'SKY').every(p => m.ROLES.SKY.includes(p.role))
  && ['BUSINESS','CHURCH','SCHOOL','LAW','NEIGHBORHOOD','HOSPITAL','MARKET','PARK','AIRPORT','PORT'].every(k => m.ROLE_PLACES.includes(k) && m.personas('bronx',6,1,k).every(p => m.ROLES[k].includes(p.role)))
  && new Set(m.personas('texas').map(p => p.fashion + p.hair)).size > 2
  && m.persona(7, 'texas').fashion === m.persona(7, 'texas').fashion);
check('gauges switch by kind: water/sky/city sets differ, live overrides',
  m.gauges('Miami', 'WATER').some(g => g.id === 'water')
  && !m.gauges('Miami', 'WATER').some(g => g.id === 'traffic')
  && m.gauges('Miami', 'SKY').some(g => g.id === 'sky')
  && m.gauges('Miami', 'CITY', { wx: 88 }).find(g => g.id === 'wx').truth === 'LIVE'
  && m.gauges('Miami', 'CITY').find(g => g.id === 'wx').value === null);
check('providers honest: GDELT/Photon keyless, Guardian/NYT/Census key-required',
  m.RP_PROVIDERS.find(p => p.label.includes('GDELT')).truth === 'KEYLESS'
  && m.RP_PROVIDERS.filter(p => p.truth === 'KEY_REQUIRED').length >= 4
  && m.newsUrl('Bronx, NY').includes('api.gdeltproject.org')
  && m.reverseUrl(40.84, -73.86).includes('photon.komoot.io/reverse'));
check('panel: auto pick, my location consent, gauge toggle scroll, mounted',
  panel.includes('AUTO PICK CITY') && panel.includes('MY LOCATION')
  && panel.includes('GAUGES') && panel.includes('overflowY')
  && panel.includes('<RegionalPeoplePanel />')
  && panel.includes('accent never faked'));
check('photon parse + state round-trip',
  m.parsePhoton({ features: [{ properties: { city: 'Houston', state: 'Texas', country: 'United States', countrycode: 'us' }, geometry: { coordinates: [-95.36, 29.76] } }] }).name === 'Houston'
  && (m.saveRp({ regionId: 'texas', kind: 'WATER', showGauges: false, seedBase: 5 }),
      m.loadRp().regionId === 'texas' && m.loadRp().kind === 'WATER'));
finish(report);
