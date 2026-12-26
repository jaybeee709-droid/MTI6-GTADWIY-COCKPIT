/* Keyless satellite sector legs (owner Dec 26 2026, lane C).
 * Next legs from satellite-live-feed-census.ts: GOES-West and
 * Himawari via NASA GIBS WMTS, Meteosat 0 + IODC via EUMETView
 * WMS. Pure request planners: build the request, NEVER send it.
 * No account, no key, no credits, no requester-pays. Sending
 * stays with the existing tile/viewer seam + owner tap, so every
 * new leg here is PLANNER_READY_NOT_CONNECTED until a viewer leg
 * actually serves it and is measured. Imagery is dated stills
 * (~10-15 min cadence, ~40 min GIBS latency), never live video.
 * Layer ids below are only ones verified against provider docs/
 * catalogues on 2026-12-26; unverified ids are null slots
 * (VERIFY_ID_SLOT), never invented. Execution DISABLED. */
import { geoSectorForLongitude } from './satellite-live-feed-census';

export type SectorTransport = 'GIBS_WMTS' | 'EUMETVIEW_WMS';
export type SectorLegState =
  | 'ALREADY_WIRED_ELSEWHERE'      /* GOES-East: census WIRED_FREE */
  | 'PLANNER_READY_NOT_CONNECTED'  /* planner builds, viewer not serving yet */
  | 'VERIFY_ID_SLOT';              /* layer id unverified, no request built */

export interface SectorLeg {
  id: string;
  /** Census provider id this leg belongs to. */
  providerId: string;
  sector: string;
  label: string;
  transport: SectorTransport;
  /** Verified provider layer id, or null for a verify slot. */
  layer: string | null;
  format: 'png' | 'jpeg';
  cadenceMin: number;
  attribution: string;
  licenceNote: string;
  state: SectorLegState;
  datedNotLive: true;
  note: string;
}

const GIBS_LICENCE = 'NASA GIBS keyless, acknowledge NASA ESDIS/GIBS; upstream NOAA/JMA credit';
const EUMET_LICENCE = 'EUMETView keyless view; EUMETSAT data policy, <1h level-1 licence limits, credit EUMETSAT';

export const SECTOR_LEGS: SectorLeg[] = [
  { id: 'goes-east-geocolor', providerId: 'goes-east', sector: 'GOES-East',
    label: 'GOES-East ABI GeoColor (Americas)', transport: 'GIBS_WMTS',
    layer: 'GOES-East_ABI_GeoColor', format: 'png', cadenceMin: 10,
    attribution: 'NOAA / NASA GIBS', licenceNote: GIBS_LICENCE,
    state: 'ALREADY_WIRED_ELSEWHERE', datedNotLive: true,
    note: 'Reference leg: already WIRED_FREE in census/viewer; planner here only for parity' },
  { id: 'goes-west-geocolor', providerId: 'goes-west', sector: 'GOES-West',
    label: 'GOES-West ABI GeoColor (Pacific + W Americas)', transport: 'GIBS_WMTS',
    layer: 'GOES-West_ABI_GeoColor', format: 'png', cadenceMin: 10,
    attribution: 'NOAA / NASA GIBS', licenceNote: GIBS_LICENCE,
    state: 'PLANNER_READY_NOT_CONNECTED', datedNotLive: true,
    note: 'GOES-18 at 137.2W, 1km, rolling 90 days, ~40 min GIBS latency; sector leg not yet in viewer' },
  { id: 'himawari-band13-ir', providerId: 'himawari', sector: 'Himawari',
    label: 'Himawari-9 AHI Band 13 Clean Infrared (Asia/Pacific)', transport: 'GIBS_WMTS',
    layer: 'Himawari_AHI_Band13_Clean_Infrared', format: 'png', cadenceMin: 10,
    attribution: 'JMA via NOAA/NASA GIBS', licenceNote: GIBS_LICENCE,
    state: 'PLANNER_READY_NOT_CONNECTED', datedNotLive: true,
    note: 'Himawari-9 at 140.7E, 2km IR day+night, rolling 90 days, ~40 min GIBS latency' },
  { id: 'himawari-geocolor-slot', providerId: 'himawari', sector: 'Himawari',
    label: 'Himawari GeoColor (unverified GIBS id)', transport: 'GIBS_WMTS',
    layer: null, format: 'png', cadenceMin: 10,
    attribution: 'JMA via NOAA/NASA GIBS', licenceNote: GIBS_LICENCE,
    state: 'VERIFY_ID_SLOT', datedNotLive: true,
    note: 'No request built until the exact GIBS layer id is read from WMTS GetCapabilities; Band 13 IR covers sector meanwhile' },
  { id: 'meteosat0-geocolour', providerId: 'meteosat-0', sector: 'Meteosat 0',
    label: 'Meteosat MTG FCI GeoColour RGB (Europe/Africa)', transport: 'EUMETVIEW_WMS',
    layer: 'mtg_fd:rgb_geocolour', format: 'png', cadenceMin: 10,
    attribution: 'EUMETSAT; NASA Black Marble night background', licenceNote: EUMET_LICENCE,
    state: 'PLANNER_READY_NOT_CONNECTED', datedNotLive: true,
    note: 'MTG full disk 0 deg; day true-colour, night IR over Black Marble, credit EUMETSAT + NASA' },
  { id: 'meteosat0-cloudtype', providerId: 'meteosat-0', sector: 'Meteosat 0',
    label: 'Meteosat MTG FCI Cloud Type RGB', transport: 'EUMETVIEW_WMS',
    layer: 'mtg_fd:rgb_cloudtype', format: 'jpeg', cadenceMin: 10,
    attribution: 'EUMETSAT', licenceNote: EUMET_LICENCE,
    state: 'PLANNER_READY_NOT_CONNECTED', datedNotLive: true,
    note: 'Fixed-URL GetMap pattern published by EUMETSAT for 10-min downloads; planner only here' },
  { id: 'meteosat0-ir108', providerId: 'meteosat-0', sector: 'Meteosat 0',
    label: 'Meteosat MSG IR 10.8 (Europe/Africa)', transport: 'EUMETVIEW_WMS',
    layer: 'msg_fes:ir108', format: 'jpeg', cadenceMin: 15,
    attribution: 'EUMETSAT', licenceNote: EUMET_LICENCE,
    state: 'PLANNER_READY_NOT_CONNECTED', datedNotLive: true,
    note: 'MSG full-earth-scan IR window, day+night cloud tops' },
  { id: 'meteosat-iodc-airmass', providerId: 'meteosat-iodc', sector: 'Meteosat IODC',
    label: 'Meteosat IODC Airmass RGB (Indian Ocean)', transport: 'EUMETVIEW_WMS',
    layer: 'msg_iodc:rgb_airmass', format: 'jpeg', cadenceMin: 15,
    attribution: 'EUMETSAT', licenceNote: EUMET_LICENCE,
    state: 'PLANNER_READY_NOT_CONNECTED', datedNotLive: true,
    note: 'Meteosat-9 at 45.5E since 2022-06-01; WV/IR composite, limb angles limited' },
  { id: 'meteosat-iodc-ash', providerId: 'meteosat-iodc', sector: 'Meteosat IODC',
    label: 'Meteosat IODC Ash RGB (Indian Ocean)', transport: 'EUMETVIEW_WMS',
    layer: 'msg_iodc:rgb_ash', format: 'jpeg', cadenceMin: 15,
    attribution: 'EUMETSAT', licenceNote: EUMET_LICENCE,
    state: 'PLANNER_READY_NOT_CONNECTED', datedNotLive: true,
    note: 'Volcanic ash / SO2 discrimination RGB' },
  { id: 'meteosat-iodc-fog', providerId: 'meteosat-iodc', sector: 'Meteosat IODC',
    label: 'Meteosat IODC Fog/Low Cloud RGB (Indian Ocean)', transport: 'EUMETVIEW_WMS',
    layer: 'msg_iodc:rgb_fog', format: 'jpeg', cadenceMin: 15,
    attribution: 'EUMETSAT', licenceNote: EUMET_LICENCE,
    state: 'PLANNER_READY_NOT_CONNECTED', datedNotLive: true,
    note: 'Night-tuned fog/low-stratus RGB; limited daytime use' },
  { id: 'meteosat-iodc-ir108-slot', providerId: 'meteosat-iodc', sector: 'Meteosat IODC',
    label: 'Meteosat IODC IR 10.8 (unverified WMS id)', transport: 'EUMETVIEW_WMS',
    layer: null, format: 'jpeg', cadenceMin: 15,
    attribution: 'EUMETSAT', licenceNote: EUMET_LICENCE,
    state: 'VERIFY_ID_SLOT', datedNotLive: true,
    note: 'Pattern suggests msg_iodc:ir108 but unverified: no request built until read from EUMETView GetCapabilities; RGB legs cover sector meanwhile' },
  { id: 'geo-ring-ir108', providerId: 'meteosat-0', sector: 'GEO ring (all sectors)',
    label: 'Geostationary Ring IR 10.8 mosaic (GOES+Meteosat+Himawari)', transport: 'EUMETVIEW_WMS',
    layer: 'mumi:worldcloudmap_ir108', format: 'jpeg', cadenceMin: 180,
    attribution: 'EUMETSAT + NOAA + JMA ring contributors', licenceNote: EUMET_LICENCE,
    state: 'PLANNER_READY_NOT_CONNECTED', datedNotLive: true,
    note: 'Level-3 3-hourly aggregate 60N-60S; whole-globe fallback, much older than sector legs, never call it near-live' },
];

export const sectorLeg = (id: string) =>
  SECTOR_LEGS.find((l) => l.id === id) ?? null;

export const sectorLegCounts = () => ({
  total: SECTOR_LEGS.length,
  gibs: SECTOR_LEGS.filter((l) => l.transport === 'GIBS_WMTS').length,
  eumetview: SECTOR_LEGS.filter((l) => l.transport === 'EUMETVIEW_WMS').length,
  plannerReady: SECTOR_LEGS.filter((l) => l.state === 'PLANNER_READY_NOT_CONNECTED').length,
  alreadyWired: SECTOR_LEGS.filter((l) => l.state === 'ALREADY_WIRED_ELSEWHERE').length,
  verifySlots: SECTOR_LEGS.filter((l) => l.state === 'VERIFY_ID_SLOT').length,
});

/* ---- Planners: build-never-send. Every plan carries send:false;
 * the existing tile/viewer seam decides if/when a tap sends it. */
export interface SectorRequestPlan {
  ok: boolean;
  /** NO_DATA reason when ok is false; never a guessed request. */
  reason: string;
  legId: string;
  method: 'GET';
  url: string | null;
  auth: 'none keyless';
  attribution: string;
  truth: string;
  send: false;
}
const noData = (leg: SectorLeg | null, legId: string, reason: string): SectorRequestPlan => ({
  ok: false, reason: `NO_DATA: ${reason}`, legId, method: 'GET', url: null,
  auth: 'none keyless', attribution: leg?.attribution ?? 'UNKNOWN',
  truth: 'no request built; gap is NO_DATA, never filled with a guessed layer or frame',
  send: false,
});
const ISO_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

/** GIBS WMTS tile (EPSG:3857, GoogleMapsCompatible_Level7 max,
 * matching the census gibsTileUrl seam). timeISO is a frame time
 * or 'default' (provider default frame, age UNKNOWN until read
 * back). A missing frame can return HTTP 200 with an empty PNG:
 * the viewer must treat an empty/transparent tile as NO_DATA,
 * never as clear sky. */
export function gibsSectorTilePlan(
  legId: string, timeISO: string, z: number, y: number, x: number,
): SectorRequestPlan {
  const leg = sectorLeg(legId);
  if (!leg) return noData(null, legId, `unknown sector leg ${legId}`);
  if (leg.transport !== 'GIBS_WMTS') return noData(leg, legId, `${legId} is EUMETView WMS, use eumetViewGetMapPlan`);
  if (!leg.layer) return noData(leg, legId, `${legId} layer id unverified (VERIFY_ID_SLOT)`);
  if (timeISO !== 'default' && !ISO_TIME.test(timeISO))
    return noData(leg, legId, 'frame time must be YYYY-MM-DDTHH:MM:SSZ or default');
  if (!Number.isInteger(z) || z < 0 || z > 7)
    return noData(leg, legId, 'zoom outside GIBS Level7 sector grid 0-7');
  const n = 2 ** z;
  if (![x, y].every((v) => Number.isInteger(v) && v >= 0 && v < n))
    return noData(leg, legId, `tile x/y outside 0-${n - 1} at zoom ${z}`);
  return {
    ok: true, reason: '', legId, method: 'GET',
    url: `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${leg.layer}/default/${timeISO}/GoogleMapsCompatible_Level7/${z}/${y}/${x}.${leg.format}`,
    auth: 'none keyless', attribution: leg.attribution,
    truth: `${leg.label}: dated still, ${leg.cadenceMin}-min cadence, ~40 min latency, never live; empty tile = NO_DATA not clear sky`,
    send: false,
  };
}

export interface EumetViewOptions {
  /** [west, south, east, north] in degrees lon/lat. */
  bboxLonLat: [number, number, number, number];
  width: number; height: number;
  /** Frame time YYYY-MM-DDTHH:MM:SSZ; omit = latest, age UNKNOWN. */
  timeISO?: string;
  format?: 'image/png' | 'image/jpeg';
}
/** EUMETView WMS 1.3.0 GetMap, EPSG:4326. WMS 1.3.0 axis order
 * for EPSG:4326 is lat,lon, so the planner swaps the caller's
 * lon/lat bbox. Size capped at 2048px (phone-safe, polite).
 * Native geostationary AUTO:97004 full-disk requests are a
 * viewer choice; this planner stays on the map seam CRS. */
export function eumetViewGetMapPlan(legId: string, o: EumetViewOptions): SectorRequestPlan {
  const leg = sectorLeg(legId);
  if (!leg) return noData(null, legId, `unknown sector leg ${legId}`);
  if (leg.transport !== 'EUMETVIEW_WMS') return noData(leg, legId, `${legId} is GIBS WMTS, use gibsSectorTilePlan`);
  if (!leg.layer) return noData(leg, legId, `${legId} layer id unverified (VERIFY_ID_SLOT)`);
  const [w, s, e, n] = o.bboxLonLat;
  if (![w, s, e, n].every(Number.isFinite) || w < -180 || e > 180 || s < -90 || n > 90 || w >= e || s >= n)
    return noData(leg, legId, 'bbox must be finite [west,south,east,north] lon/lat with west<east, south<north');
  if (![o.width, o.height].every((v) => Number.isInteger(v) && v >= 64 && v <= 2048))
    return noData(leg, legId, 'width/height must be integers 64-2048');
  if (o.timeISO !== undefined && !ISO_TIME.test(o.timeISO))
    return noData(leg, legId, 'frame time must be YYYY-MM-DDTHH:MM:SSZ');
  const q = new URLSearchParams({
    service: 'WMS', version: '1.3.0', request: 'GetMap',
    layers: leg.layer, styles: '', crs: 'EPSG:4326',
    bbox: `${s},${w},${n},${e}`, /* 1.3.0 EPSG:4326 = lat,lon */
    width: String(o.width), height: String(o.height),
    format: o.format ?? `image/${leg.format}`,
    transparent: 'true',
  });
  if (o.timeISO) q.set('time', o.timeISO);
  return {
    ok: true, reason: '', legId, method: 'GET',
    url: `https://view.eumetsat.int/geoserver/wms?${q.toString()}`,
    auth: 'none keyless', attribution: leg.attribution,
    truth: `${leg.label}: dated still, ${leg.cadenceMin}-min cadence, never live; ${leg.licenceNote}`,
    send: false,
  };
}

/** Which legs serve a place, honestly. GEO cannot see the poles:
 * beyond ~60 deg latitude the sector leg is limb-degraded and
 * the gap is named NO_DATA (polar orbiters are a census leg,
 * not this one). Longitude picks the sector via the census. */
export interface SectorPlacePlan {
  sector: string; providerId: string;
  legs: SectorLeg[]; gaps: string[];
}
export function planSectorForPlace(lat: number, lon: number): SectorPlacePlan {
  const geo = geoSectorForLongitude(lon);
  const legs = SECTOR_LEGS.filter(
    (l) => l.providerId === geo.providerId && l.state !== 'VERIFY_ID_SLOT');
  const gaps: string[] = [];
  if (!Number.isFinite(lat) || Math.abs(lat) > 90) gaps.push('NO_DATA: latitude unknown/invalid');
  else if (Math.abs(lat) > 60)
    gaps.push(`NO_DATA: |lat| ${Math.abs(lat).toFixed(1)} beyond GEO sector quality (~60 deg); polar-orbiter dated scenes only, no GEO still claimed`);
  if (SECTOR_LEGS.some((l) => l.providerId === geo.providerId && l.state === 'VERIFY_ID_SLOT'))
    gaps.push(`NO_DATA: one ${geo.sector} layer id still VERIFY_ID_SLOT, not requested`);
  gaps.push('dated stills only: no live satellite video in any sector');
  return { sector: geo.sector, providerId: geo.providerId, legs, gaps };
}

/** Frame-age label. Never LIVE: a GEO still is dated, and a
 * frame with no timestamp has UNKNOWN age, not age zero. */
export function sectorFreshnessLabel(
  legId: string, frameTimeISO: string | null, nowISO: string,
): string {
  const leg = sectorLeg(legId);
  if (!leg) return 'NO_DATA: unknown sector leg';
  if (!frameTimeISO || !ISO_TIME.test(frameTimeISO))
    return `UNKNOWN age dated still (${leg.sector}, ${leg.cadenceMin}-min cadence) — never live`;
  const ageMin = (Date.parse(nowISO) - Date.parse(frameTimeISO)) / 60000;
  if (!Number.isFinite(ageMin) || ageMin < 0)
    return `UNKNOWN age dated still (${leg.sector}) — frame time unusable, never live`;
  const stale = ageMin > leg.cadenceMin * 3;
  return `${stale ? 'STALE' : 'DATED'} still, frame ${frameTimeISO}, age ${Math.round(ageMin)} min (${leg.sector} ${leg.cadenceMin}-min cadence) — never live`;
}

export const SECTOR_CAN_EXECUTE = false as const;
export const SECTOR_SENDS_NETWORK = false as const;

const ALLOWED_HOSTS = ['gibs.earthdata.nasa.gov', 'view.eumetsat.int'];
export function sectorViolations(): string[] {
  const v: string[] = [];
  const ids = new Set<string>();
  for (const l of SECTOR_LEGS) {
    if (ids.has(l.id)) v.push(`duplicate:${l.id}`);
    ids.add(l.id);
    if (!l.attribution || !l.licenceNote || !l.note) v.push(`thin:${l.id}`);
    if (!l.datedNotLive) v.push(`imagery-claimed-live:${l.id}`);
    if (l.state === 'VERIFY_ID_SLOT' && l.layer) v.push(`slot-has-layer:${l.id}`);
    if (l.state !== 'VERIFY_ID_SLOT' && !l.layer) v.push(`ready-without-layer:${l.id}`);
    if (l.cadenceMin <= 0) v.push(`cadence:${l.id}`);
    const plan = l.transport === 'GIBS_WMTS'
      ? gibsSectorTilePlan(l.id, 'default', 3, 2, 1)
      : eumetViewGetMapPlan(l.id, { bboxLonLat: [-10, 35, 30, 60], width: 512, height: 512 });
    if (l.state === 'VERIFY_ID_SLOT' && plan.ok) v.push(`slot-built-request:${l.id}`);
    if (l.state !== 'VERIFY_ID_SLOT') {
      if (!plan.ok || !plan.url) v.push(`ready-plan-failed:${l.id}`);
      else if (!ALLOWED_HOSTS.includes(new URL(plan.url).hostname))
        v.push(`host-not-allowlisted:${l.id}`);
      if (plan.send !== false) v.push(`plan-sends:${l.id}`);
    }
  }
  for (const pid of ['goes-west', 'himawari', 'meteosat-0', 'meteosat-iodc'])
    if (!SECTOR_LEGS.some((l) => l.providerId === pid && l.state === 'PLANNER_READY_NOT_CONNECTED'))
      v.push(`sector-without-planner-leg:${pid}`);
  const c = sectorLegCounts();
  if (c.plannerReady + c.alreadyWired + c.verifySlots !== c.total)
    v.push('counts-do-not-sum');
  return v;
}
