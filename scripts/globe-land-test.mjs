import { readFileSync } from 'node:fs';
import { makeChecks, finish } from './workforce-test-helpers.mjs';
const { check, report } = makeChecks('globe-land');
const src = readFileSync('src/worlds/OneMapCryptoGlobe.tsx', 'utf8');
check('real Natural Earth land wired', src.includes("from '../world-data'") && src.includes('getWorldGeo()') && src.includes('geo.countries'));
check('land paths rendered bright', src.includes('data-testid="globe-land"') && src.includes('fill="#1E7A46"') && src.includes('landPaths.map'));
check('faint blue blobs gone as primary land', !src.includes('fill="#0B4F8A"'));
check('fallback land never blank ocean', src.includes('LAND_FALLBACK'));
check('orthographic projection centre lat', src.includes('export function orthoProject') && src.includes('cosC > 0.02'));
check('zoom ladder + FreeRoam kept', src.includes('nextZoomStep') && src.includes('onFreeRoam') && src.includes('onDoubleClick={zoomInStep}'));
check('pinch zoom kept', src.includes('pinch.current') && src.includes('clamp(pinch.current.zoom'));
check('satellite mode dated honest', src.includes('data-testid="satellite-mode"') && src.includes('dated pictures, not live video') && src.includes('World_Imagery'));
check('near-live NASA labelled', src.includes('NEAR-LIVE') && src.includes('gibs.earthdata.nasa.gov') && src.includes('not live video'));
check('live movement + satellites', src.includes('LOAD LIVE MOVEMENT') && src.includes('wheretheiss') && src.includes('adsb.lol'));
check('free roam + drone here', src.includes('FREE ROAM HERE') && src.includes('DRONE HERE') && src.includes('mti6_drone_entry'));
check('maps return same place', src.includes('MAPS — BACK TO GLOBE') && src.includes('persistCentre'));
const markets = readFileSync('src/worlds/MarketsWorld.tsx', 'utf8');
check('markets freeroam coords carried', markets.includes('mti6_freeroam_entry'));
/* Projection math mirror: centre visible, antipode hidden, NYC
 * lands left-of-centre when facing -30 lon. */
const rad = (d) => (d * Math.PI) / 180;
const ortho = (lat, lon, clat, rot) => {
  const phi = rad(lat); const phi0 = rad(clat); const dl = rad(lon - rot);
  const cosC = Math.sin(phi0) * Math.sin(phi) + Math.cos(phi0) * Math.cos(phi) * Math.cos(dl);
  return { x: Math.cos(phi) * Math.sin(dl), visible: cosC > 0.02 };
};
check('centre visible antipode hidden', ortho(40, -74, 40, -74).visible && !ortho(-40, 106, 40, -74).visible);
check('NYC west of centre facing Atlantic', ortho(40.7, -74, 30, -30).x < 0 && ortho(40.7, -74, 30, -30).visible);
finish(report);
