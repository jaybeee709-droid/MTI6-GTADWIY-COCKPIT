/* World Globe — shared types, constants and pure helpers (split from WorldGlobe.tsx, v262).
 *
 * Everything here is pure data: the layer system, the record types, the
 * curated catalogs (streams, Twitch, camera sources) and the geo math.
 * No React, no state, no fetching — hooks and panels import from here.
 * The two big catalogs live in companion files so this file stays small:
 * WorldGlobe-streams-data.ts (LIVE_STREAMS, TWITCH_CHANNELS) and
 * WorldGlobe-camera-data.ts (CAMERA_SOURCES and the camera caps).
 */

import type { ViewMode, WorldId } from '../App';
import { MTI6_LAYER } from '../tokens';
import { EARNINGS_LOCATION_RULES, type MapBaseStyle } from '../world-data';
import { loadOpportunities } from '../earnings-world';
import { deriveBeacons } from '../beacons';
import type { MapTerrainMode } from './WorldMapEngine';

export interface WorldGlobeProps {
  onSelectWorld?: (world: WorldId) => void;
  viewMode?: ViewMode;
}

export type MapLens = 'world' | 'crypto' | 'earnings' | 'security' | 'transit' | 'coverage';

/** The persisted map-view selection (v222): base style, terrain, lens, layer
 * toggles, time-travel/cinematic state and tilt/yaw. Read once from
 * localStorage, written back on every change. */
export interface ViewSel {
  base: MapBaseStyle;
  terrain: MapTerrainMode;
  lens: MapLens;
  night: boolean;
  places: boolean;
  flights: boolean;
  weather: boolean;
  cameras: boolean;
  quakes: boolean;
  disasters: boolean;
  streams: boolean;
  timeTravel: boolean;
  cinematic: boolean;
  simTime: number | null;
  tilt: number;
  yaw: number;
}

/* The canonical layer system (Phase 2, step 4 — owner directive
 * 2026-11-23). Eight layers on ONE map: base is always on; the other
 * seven toggle. A layer places a marker ONLY for a record with a
 * verified location — in this build every layer's record set is
 * empty or unconnected, so the map honestly carries zero markers,
 * and each layer's status line says why.
 * Track B (2026-12-13) adds a ninth, panel-only Infrastructure
 * layer: RPC federation + data acquisition surfaced in the edge
 * panel. It places NO markers — endpoints/domains have no
 * verified geographic location, so no node pin is invented. */
export type LayerId =
  | 'base'
  | 'crypto'
  | 'earnings'
  | 'opportunities'
  | 'positions'
  | 'transit'
  | 'security'
  | 'intelligence'
  | 'infrastructure';

export interface LayerMeta {
  id: LayerId;
  label: string;
  accent: string;
  statusText: string;
}

export const earningsRuleCounts = (() => {
  const counts = { PLACE_BOUND: 0, PIN_FROM_RECORD: 0, NEVER: 0 };
  for (const rule of Object.values(EARNINGS_LOCATION_RULES)) counts[rule] += 1;
  return counts;
})();

export const LAYERS: LayerMeta[] = [
  {
    id: 'base',
    label: 'Base',
    accent: MTI6_LAYER.all,
    statusText: 'ALWAYS ON — STATIC Natural Earth vector floor (bundled) + raster tiles fetched on settle when selected; tile imagery date UNKNOWN, never live. The map is never blank.',
  },
  {
    id: 'crypto',
    label: 'Crypto',
    accent: MTI6_LAYER.crypto,
    statusText:
      'SPHERE-ONLY (owner ruling D6) — crypto never pins the flat map; it opens as the Sphere lens. Zero verified crypto locations exist.',
  },
  {
    id: 'earnings',
    label: 'Earnings',
    accent: MTI6_LAYER.earnings,
    statusText: `LOCATION RULES (D4) — place-bound ${earningsRuleCounts.PLACE_BOUND} · pin-from-record ${earningsRuleCounts.PIN_FROM_RECORD} · never located ${earningsRuleCounts.NEVER}. Recorded count derived live from the recorded store (layerStatusText) — never hardcoded.`,
  },
  {
    id: 'opportunities',
    label: 'Opportunities',
    accent: MTI6_LAYER.all,
    statusText: 'Recorded count derived from the recorded store (layerStatusText) — NO_DATA only when that read returns zero records.',
  },
  {
    id: 'positions',
    label: 'Positions',
    accent: MTI6_LAYER.all,
    statusText: 'UNAVAILABLE — no account or wallet is connected; no position has a location to show.',
  },
  {
    id: 'transit',
    label: 'Transit',
    accent: MTI6_LAYER.all,
    statusText: 'UNMEASURED — Transitland proxy ready but not queried; no stops placed until a one-shot query runs.',
  },
  {
    id: 'security',
    label: 'Security',
    accent: MTI6_LAYER.all,
    statusText:
      'UNMEASURED — AngelSecurity has no verified active alerts in this build. The map turns red only for a CONFIRMED, active alert.',
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    accent: MTI6_LAYER.all,
    statusText: 'UNMEASURED — intelligence layer awaiting STAR backend connection.',
  },
  {
    id: 'infrastructure',
    label: 'Infrastructure',
    accent: MTI6_LAYER.all,
    statusText:
      'PANEL-ONLY — RPC federation + data acquisition in the Infrastructure edge panel. Health UNMEASURED until the gateway allowlist probe answers (LIVE / UNREACHABLE / UNMEASURED); no map pins, no invented nodes, keyed legs server-only, VPS nodes PLANNED.',
  },
];

/** D4: earnings layer status with the recorded count DERIVED
 *  from the recorded store at call/render time (beacon totals,
 *  so globe and Earnings map agree). Other layers return their
 *  static status. Never a hardcoded 0. */
export function layerStatusText(layer: LayerMeta): string {
  if (layer.id === 'opportunities') {
    const beacons = deriveBeacons(loadOpportunities());
    return beacons.total === 0
      ? 'NO_DATA — the recorded opportunity store read zero records; nothing exists to place.'
      : `RECORDED — ${beacons.total} opportunit${beacons.total === 1 ? 'y' : 'ies'} in the recorded store (UNVERIFIED); ${beacons.pinned} pin(s) through the provenance gate. Static recorded state, not live.`;
  }
  if (layer.id !== 'earnings') return layer.statusText;
  const beacons = deriveBeacons(loadOpportunities());
  return `LOCATION RULES (D4) — place-bound ${earningsRuleCounts.PLACE_BOUND} · pin-from-record ${earningsRuleCounts.PIN_FROM_RECORD} · never located ${earningsRuleCounts.NEVER}. `
    + `Recorded opportunities: ${beacons.total} (UNVERIFIED, blue Researching beacons) · ${beacons.pinned} pin(s) through the D5 provenance gate`
    + `${beacons.total === 0 ? ' — NO_DATA until a real opportunity is recorded' : ''}.`;
}

export const DOMAIN_RADARS: { id: string; label: string; world: WorldId; status: string }[] = [
  { id: 'opportunity-radar', label: 'Opportunity Radar', world: 'opportunities', status: 'STANDBY · NO DATA' },
  { id: 'earnings-radar', label: 'Earnings Radar', world: 'earnings', status: 'STANDBY · NO DATA' },
  { id: 'crypto-radar', label: 'Crypto Radar', world: 'crypto', status: 'RPC NOT CONNECTED' },
  { id: 'asset-radar', label: 'Asset Radar', world: 'positions', status: 'STANDBY · NO DATA' },
  { id: 'security-radar', label: 'Security Radar', world: 'security', status: 'UNMEASURED · NO DATA' },
];

export function fmtLon(lon: number): string {
  return `${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
}

export function fmtLat(lat: number): string {
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}`;
}

// v225 — Place Intelligence: measured proximity only. No name
// matching, no guessed links — the edge is a haversine distance
// between two real coordinates.
export function haversineM(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const r = 6371000;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const la1 = (aLat * Math.PI) / 180;
  const la2 = (bLat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * r * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const COMPASS_8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export function bearingCompass(aLat: number, aLon: number, bLat: number, bLon: number): string {
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const la1 = (aLat * Math.PI) / 180;
  const la2 = (bLat * Math.PI) / 180;
  const y = Math.sin(dLon) * Math.cos(la2);
  const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dLon);
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return COMPASS_8[Math.round(deg / 45) % 8];
}

// v226 — POI/business layer (D2 revisit): real businesses from
// OpenStreetMap via Nominatim, one explicit query (never a poll).
// Overpass was probed and is NOT wireable from this host
// (406/502 on the primary, 000 on both mirrors); the OSM map
// API answers but returns ~9 MB per small bbox — too heavy for
// a read layer. Nominatim's category search returns real local
// places with name, kind and address parts. Fair use: 1 req/s,
// so categories run sequentially with a 1.1 s gap (only after a
// successful request — a failed one costs no quota).
export interface PoiRecord {
  id: string;
  label: string;
  lat: number;
  lon: number;
  kind: string;
  road?: string;
  suburb?: string;
  postcode?: string;
  city?: string;
}

export const POI_CATEGORIES = [
  { param: 'amenity', value: 'restaurant', label: 'RESTAURANTS' },
  { param: 'amenity', value: 'cafe', label: 'CAFES' },
  { param: 'amenity', value: 'fast_food', label: 'FAST FOOD' },
  { param: 'shop', value: 'supermarket', label: 'SUPERMARKETS' },
  { param: 'amenity', value: 'bar', label: 'BARS' },
] as const;

// v227 — Living World atmosphere: live flights (adsb.lol via the
// gateway — the API sends no CORS header, so a browser fetch
// cannot read it) and weather (Met Norway, direct: it sends
// ACAO * and was verified live). OpenSky was probed twice and is
// unreachable from this host (000/timeout both times); adsb.lol
// was verified live (27–28 aircraft near NYC). Open-Meteo hit a
// 429 from this host — stopped, never re-probed.
export interface FlightRecord {
  id: string;
  label: string;
  lat: number;
  lon: number;
  alt: number | 'ground' | null;
  speed: number | null;
  heading: number | null;
  reg: string | null;
  type: string | null;
  vrate: number | null;
  distKm: number | null;
}

export interface WeatherData {
  tempC: number;
  symbol: string | null;
  windSpeed: number | null;
  windDir: number | null;
  pressure: number | null;
  humidity: number | null;
  cloud: number | null;
}

export const WEATHER_SYMBOLS: Record<string, string> = {
  clearsky_day: 'CLEAR SKY',
  clearsky_night: 'CLEAR SKY',
  fair_day: 'FAIR',
  fair_night: 'FAIR',
  partlycloudy_day: 'PARTLY CLOUDY',
  partlycloudy_night: 'PARTLY CLOUDY',
  cloudy: 'CLOUDY',
  fog: 'FOG',
  rain: 'RAIN',
  rainshowers_day: 'RAIN SHOWERS',
  rainshowers_night: 'RAIN SHOWERS',
  snow: 'SNOW',
  snowshowers_day: 'SNOW SHOWERS',
  snowshowers_night: 'SNOW SHOWERS',
  thunderstorm: 'THUNDERSTORM',
  sleet: 'SLEET',
};

// v233 — CCTV + live layers on the map (owner: "Add cctv and
// other sources like that to our map too"). Cameras are the
// NYCDOT traffic-camera list via the gateway (the list sends
// no CORS header, so a browser fetch cannot read it — the
// proxy is the only route, same as adsb.lol in v227); each
// snapshot is a plain <img> load (display needs no CORS).
// Quakes are the USGS past-day feed, direct from the browser
// (it sends ACAO * and was verified live: 237 quakes). Windy
// webcams are wired (v251, F6) through the gateway
// (cameras.windy — free tier, image URLs expire ~10 min
// after fetch per Windy's docs, so the client re-queries).
// The ISS position API was probed twice and is unreachable
// from this host (fetch failed both times). Camera snapshots
// are still images, never video.
export interface CameraRecord {
  id: string;
  label: string;
  lat: number;
  lon: number;
  area: string | null;
  imageUrl: string;
  source: 'NYCDOT' | 'CALTRANS' | 'GDOT' | 'TFL' | 'FL511' | 'KYTC' | 'OR-TRIPCHECK' | 'IADOT' | 'IDOT' | 'WSDOT-ARC' | 'MODOT' | 'MD-CHART' | 'ATD' | 'MCTX' | 'MTO' | 'NZTA' | 'TXDOT' | 'CDOT' | 'HI-DOT' | 'LA-511' | 'UT-IBI' | 'CARS-MN' | 'CARS-IN' | 'CARS-KS' | 'CARS-MA' | 'CARS-NE' | 'WINDY' | 'TORONTO';
  detail: string | null;
  // When set, the snapshot block shows a link with this label
  // instead of an inline image — used for video feeds
  // (Maryland CHART, Missouri HLS) and live camera streams
  // (Montgomery County TX). Plain-HTTP images also render as
  // links, with the label 'OPEN SNAPSHOT'.
  openLabel: string | null;
  // Windy only: source update time + timelapse player (never live video).
  updatedAt?: string | null;
  timelapseUrl?: string | null;
}

/** Map centre passed to camera fetchers (they were closures over mapView). */
export interface CameraCentre {
  lat: number;
  lon: number;
}
/** One camera fetch result: the record plus its distance from the centre. */
export type CameraFetchResult = { rec: CameraRecord; dist: number }[];

export interface QuakeRecord {
  id: string;
  label: string;
  mag: number;
  place: string;
  time: number;
  lat: number;
  lon: number;
  depth: number | null;
  url: string | null;
}

// v237 — social live streams: public YouTube live streams
// of places (EarthCam and other channels), curated from a
// public directory that re-checked them live on Nov 12,
// 2026, and re-verified live + embeddable from the shell on
// Nov 25, 2026 (all 12: isLive true, playableInEmbed true).
// A stream can go offline at any time — the player shows
// the current state, and the UI never claims otherwise.
// These are NOT traffic cameras: they are social live video
// of public places, shown with the official YouTube player.
export interface LiveStreamRecord {
  id: string;
  title: string;
  place: string;
  channel: string;
  lat: number;
  lon: number;
  videoId: string;
}

// v238 — Twitch IRL channels (Daniel: "every social media
// platform live stream"). The official player embeds by
// channel, keyless, no login:
// player.twitch.tv/?channel=<name>&parent=<domain>&muted=true
// — parent is REQUIRED and must list every domain the page
// opens on (production + Deploy Preview + localhost for the
// local preview). The player follows the CHANNEL, so it
// stays valid across streams and shows live or offline.
// Live status was verified from each channel page's own
// JSON-LD (publication.isLiveBroadcast) on Nov 25, 2026:
// jinnytty + robcdee were LIVE; asianandy, cyr,
// extraemily were offline at that check. IRL streamers
// MOVE — only robcdee's current city was named in his
// stream title ("Tokyo"), so only he carries a map pin
// (35.6762, 139.6503). The others carry no pin and no
// invented home city; their player renders in the
// STREAMS card, not in Place Intelligence, so no
// invented location ever enters the focus chain.
export interface TwitchChannel {
  id: string;
  channel: string;
  kind: string;
  place: string | null;
  lat: number | null;
  lon: number | null;
}

// v251 (F6) — Twitch Helix live status via the gateway
// (streams.twitch). Read-only observation: the gateway checks
// exactly the five recorded channels above and returns live /
// offline per channel. The player still shows live/offline
// on its own; Helix adds the badge + title + viewers without
// opening the player. When the Twitch keys are absent the
// gateway answers NOT_CONFIGURED and the UI says so — never
// a fake live badge.
export interface TwitchLiveStatus {
  channel: string;
  isLive: boolean;
  title: string | null;
  viewers: number | null;
  startedAt: string | null;
}

// v234 — disasters: hurricanes, volcanoes, tornadoes and
// everything else the map does not have yet. Two sources:
// GDACS (global — tropical cyclones, volcanoes, floods,
// wildfires, earthquakes, droughts; current + recent, each
// pin carries its dates) via the gateway (no CORS header),
// and NWS severe alerts (tornadoes, hurricanes, severe
// storms) direct from the browser at the map centre point
// (api.weather.gov sends ACAO *). Markers are amber —
// warning, never red: red is an MTI6 critical alert only,
// and these are external severity ratings.
export interface DisasterRecord {
  id: string;
  label: string;
  type: string;
  name: string;
  country: string | null;
  alertlevel: string | null;
  iscurrent: boolean;
  fromdate: string | null;
  todate: string | null;
  severitytext: string | null;
  headline: string | null;
  lat: number;
  lon: number;
  reportUrl: string | null;
  source: 'GDACS' | 'NWS';
}

// v233 — live earthquake layer: the USGS past-day feed,
// direct from the browser (it sends ACAO *). Magnitude 2.5
// and up only, strongest first, capped at 40 markers.
export const QUAKE_MIN_MAG = 2.5;

export const MAX_QUAKE_MARKERS = 40;

// v234 — disasters: GDACS (global, via the gateway) + NWS
// severe alerts (US, direct at the map centre point).
// GDACS events are current + recent — each pin carries its
// dates, current ones first. NWS alerts are placed at the
// centre of their warning area (the warning covers a region;
// the pin is its centre, never the whole region).
export const MAX_DISASTER_MARKERS = 40;

export const SEVERE_NWS_EVENTS = new Set([
  'Tornado Warning',
  'Tornado Watch',
  'Severe Thunderstorm Warning',
  'Severe Thunderstorm Watch',
  'Hurricane Warning',
  'Hurricane Watch',
  'Tropical Storm Warning',
  'Tropical Storm Watch',
  'Flash Flood Warning',
  'Flood Warning',
  'Extreme Wind Warning',
  'Blizzard Warning',
  'Winter Storm Warning',
  'Ice Storm Warning',
  'High Wind Warning',
  'Red Flag Warning',
  'Dust Storm Warning',
  'Tsunami Warning',
  'Tsunami Watch',
]);

// v228 — Cinematic tour start: 2773 Reservoir Ave, Bronx (the game's start).

export const TOUR_START = { lon: -73.8984971, lat: 40.8705769, label: '2773 RESERVOIR AVE, BRONX' };
