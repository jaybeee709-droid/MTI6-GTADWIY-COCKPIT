// Keyless satellite sector legs: planners build, never send.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('keyless-satellite-sectors');
const m = await loadBundled('src/keyless-satellite-sectors.ts', 'keyless-satellite-sectors');
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/TownCamerasPanel.tsx'), 'utf8');
const src = readFileSync(path.join(WORKTREE, 'src/keyless-satellite-sectors.ts'), 'utf8');

const c = m.sectorLegCounts();
check('counts sum: planner-ready + wired + verify slots = total',
  c.plannerReady + c.alreadyWired + c.verifySlots === c.total
  && c.total === 12 && c.plannerReady === 9 && c.alreadyWired === 1 && c.verifySlots === 2
  && c.gibs === 4 && c.eumetview === 8);
check('violations empty, execution + network sending disabled',
  m.sectorViolations().length === 0
  && m.SECTOR_CAN_EXECUTE === false && m.SECTOR_SENDS_NETWORK === false
  && !/\bfetch\s*\(|XMLHttpRequest|WebSocket/.test(src));
check('every assigned sector has a planner-ready keyless leg',
  ['goes-west', 'himawari', 'meteosat-0', 'meteosat-iodc'].every((pid) =>
    m.SECTOR_LEGS.some((l) => l.providerId === pid
      && l.state === 'PLANNER_READY_NOT_CONNECTED' && l.layer && l.attribution)));
check('GIBS planners build exact verified-layer tile URLs, send nothing',
  (() => {
    const w = m.gibsSectorTilePlan('goes-west-geocolor', '2026-12-26T15:00:00Z', 3, 2, 1);
    const h = m.gibsSectorTilePlan('himawari-band13-ir', 'default', 3, 2, 1);
    return w.ok && w.send === false && w.auth === 'none keyless'
      && w.url === 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-West_ABI_GeoColor/default/2026-12-26T15:00:00Z/GoogleMapsCompatible_Level7/3/2/1.png'
      && h.ok && h.url.includes('Himawari_AHI_Band13_Clean_Infrared')
      && /dated still/.test(w.truth) && /never live/.test(w.truth)
      && /NO_DATA not clear sky/.test(w.truth);
  })());
check('EUMETView planners build WMS 1.3.0 GetMap, lat/lon axis swap, keyless',
  (() => {
    const g = m.eumetViewGetMapPlan('meteosat0-geocolour',
      { bboxLonLat: [-10, 35, 30, 60], width: 512, height: 512, timeISO: '2026-12-26T15:00:00Z' });
    const u = new URL(g.url);
    const i = m.eumetViewGetMapPlan('meteosat-iodc-airmass',
      { bboxLonLat: [40, -10, 80, 25], width: 512, height: 384 });
    return g.ok && g.send === false && u.hostname === 'view.eumetsat.int'
      && u.searchParams.get('layers') === 'mtg_fd:rgb_geocolour'
      && u.searchParams.get('version') === '1.3.0'
      && u.searchParams.get('bbox') === '35,-10,60,30'
      && u.searchParams.get('time') === '2026-12-26T15:00:00Z'
      && i.ok && new URL(i.url).searchParams.get('layers') === 'msg_iodc:rgb_airmass'
      && /EUMETSAT/.test(g.attribution) && /never live/.test(g.truth);
  })());
check('verify slots and bad inputs are NO_DATA, never guessed requests',
  !m.gibsSectorTilePlan('himawari-geocolor-slot', 'default', 3, 2, 1).ok
  && !m.eumetViewGetMapPlan('meteosat-iodc-ir108-slot',
    { bboxLonLat: [40, -10, 80, 25], width: 512, height: 512 }).ok
  && m.gibsSectorTilePlan('himawari-geocolor-slot', 'default', 3, 2, 1).reason.startsWith('NO_DATA')
  && !m.gibsSectorTilePlan('goes-west-geocolor', 'yesterday', 3, 2, 1).ok
  && !m.gibsSectorTilePlan('goes-west-geocolor', 'default', 9, 2, 1).ok
  && !m.gibsSectorTilePlan('goes-west-geocolor', 'default', 3, 99, 1).ok
  && !m.eumetViewGetMapPlan('meteosat0-geocolour',
    { bboxLonLat: [30, 35, -10, 60], width: 512, height: 512 }).ok
  && !m.eumetViewGetMapPlan('meteosat0-geocolour',
    { bboxLonLat: [-10, 35, 30, 60], width: 8192, height: 512 }).ok
  && !m.gibsSectorTilePlan('meteosat0-geocolor', 'default', 3, 2, 1).ok
  && !m.gibsSectorTilePlan('nope', 'default', 3, 2, 1).ok);
check('place plan picks sector by longitude, poles are named NO_DATA gaps',
  m.planSectorForPlace(34, -122).providerId === 'goes-west'
  && m.planSectorForPlace(35, 140).providerId === 'himawari'
  && m.planSectorForPlace(48, 2).providerId === 'meteosat-0'
  && m.planSectorForPlace(20, 55).providerId === 'meteosat-iodc'
  && m.planSectorForPlace(85, 0).gaps.some((g) => g.startsWith('NO_DATA'))
  && m.planSectorForPlace(35, 140).legs.every((l) => l.state !== 'VERIFY_ID_SLOT')
  && m.planSectorForPlace(35, 140).gaps.some((g) => /no live satellite video/.test(g)));
check('freshness is dated/stale/unknown, never live, unknown is not zero',
  /DATED still.*age 25 min.*never live/.test(
    m.sectorFreshnessLabel('goes-west-geocolor', '2026-12-26T15:00:00Z', '2026-12-26T15:25:00Z'))
  && /STALE still/.test(
    m.sectorFreshnessLabel('goes-west-geocolor', '2026-12-26T12:00:00Z', '2026-12-26T15:25:00Z'))
  && /UNKNOWN age/.test(m.sectorFreshnessLabel('meteosat0-geocolour', null, '2026-12-26T15:25:00Z'))
  && !/\bLIVE\b/.test(m.sectorFreshnessLabel('himawari-band13-ir', '2026-12-26T15:20:00Z', '2026-12-26T15:25:00Z')));
check('all legs dated-not-live with attribution + licence note',
  m.SECTOR_LEGS.every((l) => l.datedNotLive && l.attribution && l.licenceNote));
check('panel wired sector legs honestly, planner-ready not connected',
  panel.includes('keyless-satellite-sectors')
  && panel.includes('planner-ready not connected')
  && panel.includes('dated stills, never live'));
check('no secret or key parameter hardcoded',
  !/eyJ[A-Za-z0-9_-]{20,}|api[_-]?key\s*[:=]|access_token/.test(src));
finish(report);
