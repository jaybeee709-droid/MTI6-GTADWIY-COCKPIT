/* Ultra-HD Everything — flagship World Engine mode system.
 * One shared Earth, multiple experiences: World / Earnings /
 * Crypto / Free Roam keep the same location, mode and layers.
 * Honesty: this is a mode/layer/camera system over the existing
 * globe. Keyless Esri satellite tiles already wired elsewhere are
 * labelled by measured tile state there (imagery date UNKNOWN,
 * never live). Photorealistic 3D-tile streaming (Google/Mapbox/
 * Cesium keyed) is NOT_CONNECTED until the owner connects a
 * licensed provider — never claimed, never faked. Artistic and
 * futuristic modes are local rendering styles; they never change
 * the underlying geographic data. CAN_EXECUTE=false. */
export const ULTRA_HD_CAN_EXECUTE = false as const;
export const ULTRA_HD_KEY = 'mti6_ultra_hd_earth_v1';

export type MapModeFamily = 'REALISTIC' | 'FUTURISTIC' | 'ARTISTIC';
export type MapModeTruth = 'LOCAL_STYLE' | 'KEYLESS_TILES' | 'NOT_CONNECTED';
export interface MapMode { id: string; label: string; family: MapModeFamily; truth: MapModeTruth; note: string }
/* Rows: id|label|family|truth|note — generated to stay compact. */
const MODE_ROWS = [
 'ultra-hd-everything|🌎 Ultra-HD Everything|R|K|Flagship default: satellite + streets + terrain + labels combined; photorealistic 3D tiles NOT_CONNECTED until licensed provider connected',
 'ultra-hd-satellite|🛰 Ultra-HD Satellite|R|K|Esri World Imagery keyless tiles, imagery date UNKNOWN, never live',
 'photorealistic-city|🏙 Photorealistic City|R|N|Needs licensed 3D tiles (Google/Mapbox/Cesium) — owner connects, key via proxy only',
 'hd-street|🛣 HD Street Map|R|K|OpenStreetMap raster keyless',
 'street-reality|🚶 Street Reality|R|N|Street-level imagery provider not connected',
 'drone-view|🚁 Drone View|R|L|Free aerial camera over the shared Earth',
 'night-earth|🌃 Night Earth|R|L|Illuminated-cities rendering style',
 'natural-terrain|🏔 Natural Terrain|R|L|Terrain rendering style over geographic data',
 'ocean-world|🌊 Ocean World|R|L|Water-systems rendering style',
 'nature-world|🌳 Nature World|R|L|Forests/vegetation rendering style',
 'electric-blue-command|⚡ Electric-Blue Command|F|L|Command rendering style',
 'holographic-earth|🔷 Holographic Earth|F|L|Hologram rendering style',
 'cyberpunk-earth|🌆 Cyberpunk Earth|F|L|',
 'galactic-command|🌌 Galactic Command|F|L|',
 'neural-earth|🧠 Neural Earth|F|L|',
 'quantum-grid|⚛ Quantum Grid|F|L|',
 'digital-wireframe|🕸 Digital Wireframe|F|L|',
 'civilization-network|🏛 Civilization Network|F|L|',
 'space-age-earth|🚀 Space-Age Earth|F|L|',
 'hd-cartoon-earth|🎨 HD Cartoon Earth|A|L|',
 'comic-book-earth|💥 Comic Book Earth|A|L|',
 'miniature-earth|🏘 Miniature Earth|A|L|',
 'retro-earth|📻 Retro Earth|A|L|',
 'watercolor-earth|🖌 Watercolor Earth|A|L|',
 'cel-shaded-earth|🌈 Cel-Shaded Earth|A|L|',
 'fantasy-earth|🐉 Fantasy Earth|A|L|',
 'historical-earth|🏺 Historical Earth|A|L|',
];
const FAM: Record<string, MapModeFamily> = { R: 'REALISTIC', F: 'FUTURISTIC', A: 'ARTISTIC' };
const TRU: Record<string, MapModeTruth> = { K: 'KEYLESS_TILES', N: 'NOT_CONNECTED', L: 'LOCAL_STYLE' };
export const MAP_MODES: MapMode[] = MODE_ROWS.map(r => {
  const [id, label, f, tr, note] = r.split('|');
  return { id, label, family: FAM[f], truth: TRU[tr],
    note: note || 'Local rendering style; geography unchanged' };
});
export const FLAGSHIP_MODE_ID = 'ultra-hd-everything';
export const mapModeById = (id: string): MapMode =>
  MAP_MODES.find(m => m.id === id) ?? MAP_MODES[0];

/* Right-side layer strip. Truth per layer: what actually backs it. */
export type LayerTruth = 'LOCAL' | 'KEYLESS_TILES' | 'LIVE_WHEN_CONNECTED' | 'NOT_CONNECTED' | 'SIMULATED';
export interface EarthLayer { id: string; label: string; truth: LayerTruth; defaultOn: boolean }
const LAYER_ROWS = [
 'imagery|🛰️ Imagery|KEYLESS_TILES|1', 'buildings|🏙️ Buildings|NOT_CONNECTED|1',
 'streets|🛣️ Streets|KEYLESS_TILES|1', 'nature|🌳 Nature|LOCAL|1',
 'water|🌊 Water|LOCAL|1', 'weather|🌪️ Weather|LIVE_WHEN_CONNECTED|0',
 'alerts|🚨 Alerts|LIVE_WHEN_CONNECTED|1', 'traffic|🚗 Traffic|LIVE_WHEN_CONNECTED|0',
 'transit|🚉 Transit|LIVE_WHEN_CONNECTED|0', 'businesses|🏢 Businesses|LOCAL|1',
 'earnings|💰 Earnings|LOCAL|0', 'tribes|🤖 Tribes|LOCAL|0',
 'knowledge|📚 Knowledge|LOCAL|1', 'labels|🏷️ Labels|LOCAL|1',
 'simulated-life|🚶 Simulated Life (NPCs)|SIMULATED|1',
 'public-cameras|📹 Public Cameras|KEYLESS_TILES|1',
];
export const EARTH_LAYERS: EarthLayer[] = LAYER_ROWS.map(r => {
  const [id, label, truth, on] = r.split('|');
  return { id, label, truth: truth as LayerTruth, defaultOn: on === '1' };
});

/* Quality profiles: Smart adapts to device, Maximum detail-first,
 * Cinematic lighting/transitions. Detail also follows altitude. */
export type QualityProfile = 'SMART' | 'MAXIMUM' | 'CINEMATIC';
export const QUALITY_PROFILES: { id: QualityProfile; label: string; note: string }[] = [
  { id: 'SMART', label: '🟢 Ultra-HD Smart', note: 'Adapts detail to this device' },
  { id: 'MAXIMUM', label: '🔵 Ultra-HD Maximum', note: 'Highest available detail first' },
  { id: 'CINEMATIC', label: '🟣 Ultra-HD Cinematic', note: 'Lighting, atmosphere, smooth transitions' },
];
export type AltitudeBand = 'ORBIT' | 'DESCENT' | 'CITY' | 'STREET';
export const altitudeBand = (altKm: number): AltitudeBand =>
  altKm >= 2000 ? 'ORBIT' : altKm >= 50 ? 'DESCENT' : altKm >= 2 ? 'CITY' : 'STREET';
/** Starfield fades out as you descend; back in at orbit. 0..1. */
export const starfieldOpacity = (altKm: number): number =>
  Math.max(0, Math.min(1, (Math.log10(Math.max(altKm, 0.05)) - 1) / 2.3));
export const detailFor = (band: AltitudeBand, q: QualityProfile): string =>
  band === 'ORBIT' ? 'Continents, oceans, boundaries, labels'
  : band === 'DESCENT' ? 'Cities, roads, terrain, weather systems'
  : band === 'CITY' ? 'Buildings, bridges, streets, businesses'
  : q === 'SMART' ? 'Storefronts and streets (device-adapted detail)'
  : 'Storefronts, sidewalks, signs, simulated life where enabled';

/* One shared Earth state across surfaces. Switching surface keeps
 * location/mode/layers — resume the same place, never restart. */
export type EarthSurface = 'WORLD' | 'EARNINGS' | 'CRYPTO' | 'FREEROAM';
export const EARTH_SURFACES: { id: EarthSurface; label: string; note: string }[] = [
  { id: 'WORLD', label: '🌎 World Engine', note: 'Master geographical intelligence' },
  { id: 'EARNINGS', label: '💰 Earnings World', note: 'Same Earth, economic layers, slightly smaller globe' },
  { id: 'CRYPTO', label: '💱 Crypto World', note: 'Same Earth spinning under stationary DEX panels' },
  { id: 'FREEROAM', label: '🎮 GTADWIY Free Roam', note: 'Become STAR at street level (game world)' },
];
export interface SharedEarth {
  modeId: string; quality: QualityProfile; surface: EarthSurface;
  layers: Record<string, boolean>;
  lat: number; lng: number; altKm: number; heading: number; pitch: number;
  droneControl: 'MOVE' | 'LOOK'; boost: boolean; hovering: boolean;
  starCamera: 'FIRST' | 'THIRD' | 'CINEMATIC';
}
export const defaultEarth = (): SharedEarth => ({
  modeId: FLAGSHIP_MODE_ID, quality: 'SMART', surface: 'WORLD',
  layers: Object.fromEntries(EARTH_LAYERS.map(l => [l.id, l.defaultOn])),
  lat: 40.7128, lng: -74.006, altKm: 12000, heading: 0, pitch: -45,
  droneControl: 'MOVE', boost: false, hovering: false, starCamera: 'THIRD',
});
const clamp = (v: unknown, lo: number, hi: number, fb: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fb;
const wrap360 = (v: number): number => ((v % 360) + 360) % 360;
export function normalizeEarth(raw: unknown): SharedEarth {
  const d = defaultEarth();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  const layers = { ...d.layers };
  if (r.layers && typeof r.layers === 'object') {
    for (const l of EARTH_LAYERS) {
      const v = (r.layers as Record<string, unknown>)[l.id];
      if (typeof v === 'boolean') layers[l.id] = v;
    }
  }
  return {
    modeId: MAP_MODES.some(m => m.id === r.modeId) ? (r.modeId as string) : d.modeId,
    quality: QUALITY_PROFILES.some(q => q.id === r.quality) ? (r.quality as QualityProfile) : d.quality,
    surface: EARTH_SURFACES.some(s => s.id === r.surface) ? (r.surface as EarthSurface) : d.surface,
    layers,
    lat: clamp(r.lat, -85, 85, d.lat), lng: clamp(r.lng, -180, 180, d.lng),
    altKm: clamp(r.altKm, 0.05, 40000, d.altKm),
    heading: wrap360(clamp(r.heading, -720, 720, 0)),
    pitch: clamp(r.pitch, -90, 90, d.pitch),
    droneControl: r.droneControl === 'LOOK' ? 'LOOK' : 'MOVE',
    boost: r.boost === true, hovering: r.hovering === true,
    starCamera: r.starCamera === 'FIRST' || r.starCamera === 'CINEMATIC' ? r.starCamera : 'THIRD',
  };
}
export const loadEarth = (): SharedEarth => {
  try { return normalizeEarth(JSON.parse(localStorage.getItem(ULTRA_HD_KEY) ?? 'null')); }
  catch { return defaultEarth(); }
};
export const saveEarth = (s: SharedEarth): void => {
  try { localStorage.setItem(ULTRA_HD_KEY, JSON.stringify(s)); } catch { /* in-session only */ }
};
/** Switch surface, keep the same Earth place/mode/layers. */
export const switchSurface = (s: SharedEarth, surface: EarthSurface): SharedEarth =>
  normalizeEarth({ ...s, surface });

/* Drone directional controller: center button toggles MOVE/LOOK.
 * MOVE: arrows fly. LOOK: arrows turn the viewpoint. Dual-stick:
 * left = fly, right = look (same reducer, explicit actions). */
export type DroneAction =
  | 'TOGGLE_CONTROL' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'
  | 'ASCEND' | 'DESCEND' | 'ROTATE' | 'ZOOM_IN' | 'ZOOM_OUT'
  | 'COMPASS' | 'BOOST' | 'HOVER' | 'ENTER_FREEROAM' | 'EXIT_FREEROAM';
export function applyDrone(s: SharedEarth, a: DroneAction): SharedEarth {
  const step = (s.boost ? 4 : 1) * Math.max(0.02, Math.min(5, s.altKm / 2000));
  const n = { ...s };
  if (a === 'TOGGLE_CONTROL') n.droneControl = s.droneControl === 'MOVE' ? 'LOOK' : 'MOVE';
  else if (a === 'ASCEND') n.altKm = s.altKm * 1.6;
  else if (a === 'DESCEND') n.altKm = s.altKm / 1.6;
  else if (a === 'ZOOM_IN') n.altKm = s.altKm / 2;
  else if (a === 'ZOOM_OUT') n.altKm = s.altKm * 2;
  else if (a === 'ROTATE') n.heading = s.heading + 30;
  else if (a === 'COMPASS') { n.heading = 0; n.pitch = -45; }
  else if (a === 'BOOST') n.boost = !s.boost;
  else if (a === 'HOVER') n.hovering = !s.hovering;
  else if (a === 'ENTER_FREEROAM') { n.surface = 'FREEROAM'; n.altKm = Math.min(s.altKm, 0.2); }
  else if (a === 'EXIT_FREEROAM') { n.surface = 'WORLD'; }
  else if (!s.hovering) {
    if (s.droneControl === 'MOVE') {
      const rad = (s.heading * Math.PI) / 180;
      if (a === 'UP') { n.lat += step * Math.cos(rad); n.lng += step * Math.sin(rad); }
      if (a === 'DOWN') { n.lat -= step * Math.cos(rad); n.lng -= step * Math.sin(rad); }
      if (a === 'LEFT') { n.lat += step * Math.sin(rad); n.lng -= step * Math.cos(rad); }
      if (a === 'RIGHT') { n.lat -= step * Math.sin(rad); n.lng += step * Math.cos(rad); }
    } else {
      if (a === 'UP') n.pitch = s.pitch + 10;
      if (a === 'DOWN') n.pitch = s.pitch - 10;
      if (a === 'LEFT') n.heading = s.heading - 15;
      if (a === 'RIGHT') n.heading = s.heading + 15;
    }
  }
  return normalizeEarth(n);
}
export const DRONE_BUTTONS: { action: DroneAction; label: string }[] = [
  { action: 'ASCEND', label: '⬆ Ascend' }, { action: 'DESCEND', label: '⬇ Descend' },
  { action: 'ROTATE', label: '⟳ Rotate' }, { action: 'ZOOM_IN', label: '🔍 Zoom in' },
  { action: 'ZOOM_OUT', label: '🔎 Zoom out' }, { action: 'COMPASS', label: '🧭 Compass' },
  { action: 'BOOST', label: '🚀 Boost' }, { action: 'HOVER', label: '⏸ Hover' },
];

/* Crypto globe: full-axis spin/tilt under stationary DEX panels.
 * Anchors stay attached to verified places; a DEX with no verified
 * place anchors to a non-geographic node — HQ never invented.
 * Anchor fades when its place rotates behind the globe. */
export type AnchorKind = 'VERIFIED_PLACE' | 'NONGEO_NODE';
export interface GlobeAnchor { id: string; label: string; kind: AnchorKind; lat: number | null; lng: number | null }
export const CRYPTO_ANCHORS: GlobeAnchor[] = [
  { id: 'nyc', label: 'New York (verified place)', kind: 'VERIFIED_PLACE', lat: 40.7128, lng: -74.006 },
  { id: 'london', label: 'London (verified place)', kind: 'VERIFIED_PLACE', lat: 51.5074, lng: -0.1278 },
  { id: 'dex-nongeo', label: 'Decentralized DEX (no HQ — non-geo node)', kind: 'NONGEO_NODE', lat: null, lng: null },
];
/** 0 = behind globe (fade/edge indicator), 1 = facing viewer. */
export function anchorVisibility(a: GlobeAnchor, centerLat: number, centerLng: number): number {
  if (a.kind === 'NONGEO_NODE' || a.lat === null || a.lng === null) return 1;
  const r = Math.PI / 180;
  const dot = Math.sin(a.lat * r) * Math.sin(centerLat * r)
    + Math.cos(a.lat * r) * Math.cos(centerLat * r) * Math.cos((a.lng - centerLng) * r);
  return Math.max(0, Math.min(1, dot));
}

/* Earnings layers on the same Earth; vehicle control profiles. */
export const EARNINGS_EARTH_LAYERS =
  'Income, Opportunities, Businesses, Assets, Investments, Jobs, Commerce, Markets, Real estate, Bot discoveries, Earnings activity, Verified data (NO_DATA until recorded)'.split(', ');
export const VEHICLE_PROFILES: { id: string; label: string; controls: string }[] = [
  ['car', '🚗 Car', 'Accelerate · brake · steer · camera'],
  ['motorcycle', '🏍 Motorcycle', 'Throttle · brake · lean · steering'],
  ['helicopter', '🚁 Helicopter', 'Collective · cyclic · yaw · camera'],
  ['airplane', '✈️ Airplane', 'Throttle · pitch · roll · yaw'],
  ['jet', '🛩 Jet', 'Flight controls · landing gear · camera'],
  ['drone', '🛸 Drone', 'Ascend · descend · translate · rotate'],
  ['train', '🚆 Train', 'Throttle · braking · doors · camera'],
  ['boat', '🚤 Boat', 'Throttle · steering · reverse'],
].map(([id, label, controls]) => ({ id, label, controls }));

/* Public agency cameras only — every street on Earth has no
 * camera; coverage is where agencies publish. LIVE only with a
 * fresh measured timestamp; stills labelled LIVE_STILL with
 * cadence; stale shown STALE; agreement/key sources never
 * scraped. No face/plate ID, no tracking people. */
export type CameraTruth='LIVE_STILL'|'NEAR_REALTIME'|'STALE'|'STREET_PHOTO'|'AGREEMENT_REQUIRED'|'KEY_REQUIRED'|'NOT_CONNECTED';
export interface CameraSource{id:string;label:string;area:string;truth:CameraTruth;cadence:string;url:string}
export const PUBLIC_CAMERA_SOURCES:CameraSource[]=[
 {id:'nyc-speeds',label:'NYC DOT Traffic Speeds',area:'New York City arterials',truth:'NEAR_REALTIME',cadence:'sensor feed; STALE if data_as_of old',url:'https://data.cityofnewyork.us/resource/i4gi-tjb9.json'},
 {id:'caltrans',label:'Caltrans CCTV',area:'California highways',truth:'LIVE_STILL',cadence:'stills 1-60 min per camera',url:'https://cwwp2.dot.ca.gov/data/d7/cctv/cctvStatusD07.json'},
 {id:'tfl',label:'TfL JamCams',area:'London',truth:'LIVE_STILL',cadence:'stills minutes-old; Powered by TfL Open Data',url:'https://api.tfl.gov.uk/Place/Type/JamCam'},
 {id:'austin',label:'City of Austin cameras',area:'Austin intersections',truth:'LIVE_STILL',cadence:'stills ~4-5 min',url:'https://data.austintexas.gov/resource/b4k4-adkb.json'},
 {id:'digitraffic',label:'Fintraffic Digitraffic',area:'Finland roads',truth:'LIVE_STILL',cadence:'~10 min, CC BY 4.0',url:'https://tie.digitraffic.fi/api/weathercam/v1/stations'},
 {id:'toronto',label:'Toronto traffic cameras',area:'Toronto',truth:'LIVE_STILL',cadence:'stills 2-3 min',url:'https://gis.toronto.ca/arcgis/rest/services/cot_geospatial2/MapServer/3'},
 {id:'panoramax',label:'Panoramax street photos',area:'crowdsourced, sparse US',truth:'STREET_PHOTO',cadence:'historic, capture date shown, never live',url:'https://api.panoramax.xyz/api/search'},
 {id:'nyc-dot-cams',label:'NYC DOT cameras',area:'five boroughs',truth:'AGREEMENT_REQUIRED',cadence:'data-sharing agreement first',url:'https://www.nyc.gov/html/dot/html/about/datafeeds.shtml'},
 {id:'511ny',label:'511NY cameras',area:'New York State',truth:'KEY_REQUIRED',cadence:'free developer key, owner sign-up',url:'https://511ny.org/'},
];
export const cameraFreshness=(tsMs:number,nowMs:number,cadenceMin:number):'LIVE'|'STALE'|'NO_DATA'=>
 !Number.isFinite(tsMs)||tsMs<=0?'NO_DATA':nowMs-tsMs<=cadenceMin*2*60000?'LIVE':'STALE';
export const ULTRA_HD_RULES = [
  'Ultra-HD Everything flagship default; all modes stay',
  'One shared Earth resumes same place everywhere',
  'Imagery never live footage; date UNKNOWN',
  'Photorealistic 3D NOT_CONNECTED until licensed provider (key via proxy)',
  'Artistic/futuristic = rendering only',
  'DEX panels stationary; no invented HQ',
  'Free Roam interiors = game content',
  'Public cameras: agency sources only, LIVE only fresh+timestamped, no tracking people',
 'CAN_EXECUTE=false — viewing and game movement only',
];
export function ultraHdViolations(): string[] {
  const bad: string[] = [];
  if (mapModeById(FLAGSHIP_MODE_ID).id !== FLAGSHIP_MODE_ID) bad.push('flagship-missing');
  for (const f of ['REALISTIC', 'FUTURISTIC', 'ARTISTIC'] as const)
    if (!MAP_MODES.some(m => m.family === f)) bad.push(`family-missing:${f}`);
  if (new Set(MAP_MODES.map(m => m.id)).size !== MAP_MODES.length) bad.push('duplicate-mode-id');
  if (!MAP_MODES.some(m => m.truth === 'NOT_CONNECTED')) bad.push('photorealistic-must-be-not-connected');
  if (defaultEarth().modeId !== FLAGSHIP_MODE_ID) bad.push('default-not-flagship');
  const moved = applyDrone(defaultEarth(), 'UP');
  if (moved.lat === defaultEarth().lat && moved.lng === defaultEarth().lng) bad.push('drone-move-dead');
  const looked = applyDrone({ ...defaultEarth(), droneControl: 'LOOK' }, 'LEFT');
  if (looked.heading === 0) bad.push('drone-look-dead');
  if (switchSurface(defaultEarth(), 'CRYPTO').lat !== defaultEarth().lat) bad.push('shared-earth-lost-place');
  if (anchorVisibility(CRYPTO_ANCHORS[0], -40, 106) !== 0) bad.push('anchor-behind-globe-not-faded');
  return bad;
}
