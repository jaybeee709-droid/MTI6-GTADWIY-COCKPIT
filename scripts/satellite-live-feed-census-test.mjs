// Satellite/live-feed census + hookup types: honesty, sectors, planners.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('satellite-live-feed-census');
const m = await loadBundled('src/satellite-live-feed-census.ts', 'satellite-live-feed-census');
const h = await loadBundled('src/provider-hookup-types.ts', 'provider-hookup-types');
const panel = readFileSync(path.join(WORKTREE, 'src/worlds/TownCamerasPanel.tsx'), 'utf8');

const c = m.satCounts();
check('census counts sum, wired/keystored/notconnected/paid/park/dead split',
  c.wiredFree + c.keyStored + c.notConnected + c.skipPaid + c.park + c.dead === c.total
  && c.total >= 55 && c.wiredFree >= 6 && c.keyStored === 2 && c.dead === 1);
check('violations empty, execution disabled',
  m.satCensusViolations().length === 0 && m.SAT_CAN_EXECUTE === false
  && h.hookupViolations().length === 0 && h.HOOKUP_CAN_EXECUTE === false);
check('GEO ring covers every longitude sector',
  m.geoSectorForLongitude(-73.87).providerId === 'goes-east'
  && m.geoSectorForLongitude(-122).providerId === 'goes-west'
  && m.geoSectorForLongitude(0).providerId === 'meteosat-0'
  && m.geoSectorForLongitude(55).providerId === 'meteosat-iodc'
  && m.geoSectorForLongitude(140).providerId === 'himawari'
  && m.geoSectorForLongitude(190).providerId === 'goes-west');
check('imagery dated not live, paid skipped, AISStream dead do-not-get',
  m.SAT_PROVIDERS.filter(p => !['LIVE_FEED','TRACKING'].includes(p.category))
    .every(p => p.datedNotLive)
  && m.satProvider('planet').state === 'SKIP_PAID'
  && m.satProvider('aisstream').state === 'DEAD'
  && m.satProvider('aisstream').note.includes('DO NOT GET'));
check('cesium/mapbox key stored not connected, gibs/esri/celestrak wired free',
  m.satProvider('cesium-ion').state === 'KEY_STORED_NOT_CONNECTED'
  && m.satProvider('mapbox-satellite').state === 'KEY_STORED_NOT_CONNECTED'
  && ['gibs','esri-imagery','celestrak','goes-east']
    .every(id => m.satProvider(id).state === 'WIRED_FREE'));
check('planners build real requests, send nothing',
  m.gibsTileUrl('GOES-East_ABI_GeoColor', 'default', 3, 2, 1).includes('gibs.earthdata.nasa.gov/wmts')
  && m.celestrakGpUrl('stations').includes('GROUP=stations')
  && m.stacSearchPlan('cdse', 'sentinel-2-l2a', [0,0,1,1], '2026-12-01/2026-12-26')
    .body.collections[0] === 'sentinel-2-l2a'
  && m.stacSearchPlan('earth-search', 'sentinel-2-c1-l2a', [0,0,1,1], '2026-12-01/2026-12-26')
    .auth.includes('keyless'));
check('stack plan honest per layer',
  (() => { const s = m.planSatelliteStack(-73.87);
    return s.length === 6 && s[2].providerId === 'goes-east'
      && s.every(l => /dated|NO_DATA|computed|KEY_STORED|WIRED_FREE|NOT_CONNECTED/.test(l.truth)); })());
const hc = h.hookupCounts();
check('hookup types: present/partial/gated split, all transports named',
  hc.present + hc.partial + hc.missingGated === hc.total && hc.total >= 28
  && ['HTTPS_REST','OGC_WMTS','STAC','WEBSOCKET','MQTT','HLS_DASH','RTSP_RTP',
      'DVB_S_BROADCAST','WIRELESS_DEVICE','JSON_RPC','S3_HTTPS','FTP_SFTP']
    .every(id => h.HOOKUP_TYPES.some(t => t.id === id)));
check('gated hookups stay gated: rtsp/raw/kafka/dvb/satellite-direct',
  ['RTSP_RTP','UDP_TCP_RAW','AMQP_KAFKA','DVB_S_BROADCAST','SATELLITE_DIRECT']
    .every(id => h.HOOKUP_TYPES.find(t => t.id === id).state === 'MISSING_GATED'));
check('every hookup evidence file exists',
  h.HOOKUP_TYPES.every(t => t.evidence.every(f => existsSync(path.join(WORKTREE, f)))));
check('panel wired census + hookups, no live-video claim',
  panel.includes('satellite-census') && panel.includes('No live satellite video')
  && panel.includes('Hookup types a provider can connect by'));
check('no secret hardcoded in new modules',
  !/eyJ[A-Za-z0-9_-]{20,}/.test(readFileSync(path.join(WORKTREE, 'src/satellite-live-feed-census.ts'), 'utf8')));
finish(report);
