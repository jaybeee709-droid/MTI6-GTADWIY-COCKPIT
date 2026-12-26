/* Drone modes + floor plans/interiors (owner Dec 25 20:05 EST).
 * GLIDE = satellite, full movement layers; SIMPLE = labelled map,
 * no movement; MOVEMENT toggle works in any drone mode.
 * Fly styles: OVER-ONLY (above rooftops) / FULL DIRECTIONAL
 * (anywhere, between buildings, street level).
 * Plan truth: REAL_PUBLIC only from a public source link,
 * BOT_BUILT is simulation the bots built up, else NO_DATA.
 * Bot-built is never claimed real. */
export type DroneView = 'glide' | 'simple';
export type FlyStyle = 'over-only' | 'full-directional';
export type PlanStatus = 'REAL_PUBLIC' | 'BOT_BUILT' | 'NO_DATA';
export interface DroneState {
  view: DroneView; fly: FlyStyle; movement: boolean;
  lat: number; lon: number; altitudeM: number; speedKmh: number;
  headingDeg: number;
}
export const DRONE_KEY = 'mti6_drone_v1';
export const DRONE_DEFAULT: DroneState = {
  view: 'glide', fly: 'over-only', movement: true,
  lat: 40.8448, lon: -73.8648, altitudeM: 300, speedKmh: 40, headingDeg: 0,
};
export const ALT_MIN_OVER = 80;   // over-only stays above rooftops
export const ALT_MIN_FULL = 2;    // full directional: street level
export const ALT_MAX = 5000;
export function clampDrone(d: DroneState): DroneState {
  const min = d.fly === 'over-only' ? ALT_MIN_OVER : ALT_MIN_FULL;
  return {
    ...d,
    lat: Math.max(-85, Math.min(85, d.lat)),
    lon: ((d.lon + 540) % 360) - 180,
    altitudeM: Math.max(min, Math.min(ALT_MAX, d.altitudeM)),
    speedKmh: Math.max(0, Math.min(220, d.speedKmh)),
    headingDeg: ((d.headingDeg % 360) + 360) % 360,
    movement: d.view === 'simple' ? d.movement : true,
  };
}
export function loadDrone(): DroneState {
  try {
    const p = JSON.parse(localStorage.getItem(DRONE_KEY) ?? 'null') as Partial<DroneState> | null;
    return clampDrone({ ...DRONE_DEFAULT, ...(p ?? {}) });
  } catch { return { ...DRONE_DEFAULT }; }
}
export function saveDrone(d: DroneState): DroneState {
  const next = clampDrone(d);
  try { localStorage.setItem(DRONE_KEY, JSON.stringify(next)); } catch { /* keep in-memory */ }
  return next;
}
/** Move drone by heading/distance; returns new lat/lon. */
export function flyStep(d: DroneState, headingDeg: number, km: number): DroneState {
  const r = (x: number) => (x * Math.PI) / 180;
  const dLat = (km / 111.32) * Math.cos(r(headingDeg));
  const dLon = (km / (111.32 * Math.max(0.2, Math.cos(r(d.lat))))) * Math.sin(r(headingDeg));
  return clampDrone({ ...d, lat: d.lat + dLat, lon: d.lon + dLon, headingDeg });
}
/** Tile zoom from altitude: low = street detail, high = city/region. */
export function zoomForAltitude(altM: number): number {
  if (altM <= 30) return 19;
  if (altM <= 80) return 18;
  if (altM <= 200) return 17;
  if (altM <= 500) return 16;
  if (altM <= 1200) return 15;
  if (altM <= 3000) return 14;
  return 13;
}
export function tileXY(lat: number, lon: number, z: number): { x: number; y: number } {
  const n = 2 ** z;
  const r = (lat * Math.PI) / 180;
  return {
    x: Math.floor(((lon + 180) / 360) * n),
    y: Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n),
  };
}
/** Keyless tile URLs. SIMPLE = OSM labelled streets/addresses.
 * GLIDE = Esri World Imagery satellite. Attribution required. */
export function tileUrl(view: DroneView, z: number, x: number, y: number): string {
  const n = 2 ** z;
  const xx = ((x % n) + n) % n;
  const yy = Math.max(0, Math.min(n - 1, y));
  return view === 'simple'
    ? `https://tile.openstreetmap.org/${z}/${xx}/${yy}.png`
    : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${yy}/${xx}`;
}
export const TILE_ATTRIBUTION: Record<DroneView, string> = {
  simple: '© OpenStreetMap contributors',
  glide: 'Esri, Maxar, Earthstar Geographics — satellite imagery (dated, not live)',
};
/** Overpass query: named places/roads/water/parks + addressed
 * buildings around a centre (owner-tap fetch, keyless OSM). */
export function overpassQuery(lat: number, lon: number, radiusM = 600): string {
  return `[out:json][timeout:20];(
    node(around:${radiusM},${lat},${lon})[name];
    way(around:${radiusM},${lat},${lon})[name][highway];
    way(around:${radiusM},${lat},${lon})[name][natural];
    way(around:${radiusM},${lat},${lon})[name][leisure];
    way(around:${radiusM},${lat},${lon})["addr:housenumber"];
    node(around:${radiusM},${lat},${lon})["addr:housenumber"];
  );out center 120;`;
}
export interface LabelPin {
  id: string; name: string; kind: string; lat: number; lon: number;
  address: string; source: 'OpenStreetMap';
}
export function parseOverpassLabels(json: unknown): LabelPin[] {
  const els = (json as { elements?: unknown[] })?.elements;
  if (!Array.isArray(els)) return [];
  const out: LabelPin[] = [];
  for (const e of els as Array<Record<string, any>>) {
    const t = e.tags ?? {};
    const lat = e.lat ?? e.center?.lat;
    const lon = e.lon ?? e.center?.lon;
    if (typeof lat !== 'number' || typeof lon !== 'number') continue;
    const addr = [t['addr:housenumber'], t['addr:street'], t['addr:city']]
      .filter(Boolean).join(' ');
    const name = t.name ?? (addr || null);
    if (!name) continue;
    const kind = t.highway ? 'street/highway'
      : t.natural ? String(t.natural)
      : t.leisure ? String(t.leisure)
      : t.building ? 'building'
      : t.place ? String(t.place)
      : t.amenity ? String(t.amenity) : 'place';
    out.push({ id: `${e.type}-${e.id}`, name, kind, lat, lon, address: addr, source: 'OpenStreetMap' });
    if (out.length >= 80) break;
  }
  return out;
}
/* ---- Floor plans ---- */
export type PlaceType = 'house' | 'trailer' | 'campground' | 'business' | 'building' | 'venue';
export interface PlanSource {
  id: string; label: string; covers: string; url: string;
  access: 'keyless' | 'official-link' | 'owner-tap-key';
  licence: string; status: PlanStatus;
}
export const PLAN_SOURCES: PlanSource[] = [
  { id: 'osm-indoor', label: 'OpenStreetMap Indoor Mapping', covers: 'Indoor rooms/levels where mapped (malls, stations, campuses)', url: 'https://wiki.openstreetmap.org/wiki/Indoor_Mapping', access: 'keyless', licence: 'ODbL', status: 'REAL_PUBLIC' },
  { id: 'overpass-buildings', label: 'OSM building footprints + levels (Overpass)', covers: 'Footprint, levels, height for houses/buildings worldwide', url: 'https://overpass-turbo.eu/', access: 'keyless', licence: 'ODbL', status: 'REAL_PUBLIC' },
  { id: 'overture-buildings', label: 'Overture Maps Buildings', covers: 'Global footprints/heights, address spine', url: 'https://overturemaps.org/', access: 'keyless', licence: 'ODbL / CDLA', status: 'REAL_PUBLIC' },
  { id: 'recreation-gov', label: 'Recreation.gov campground maps', covers: 'US federal campground site maps', url: 'https://www.recreation.gov/', access: 'official-link', licence: 'Public agency', status: 'REAL_PUBLIC' },
  { id: 'nps-maps', label: 'National Park Service maps', covers: 'Park/campground/visitor building maps', url: 'https://www.nps.gov/', access: 'official-link', licence: 'Public agency', status: 'REAL_PUBLIC' },
  { id: 'listing-plans', label: 'Listing floor plans (Zillow/Realtor/Rightmove…)', covers: 'House/trailer plans on sale listings, per listing', url: 'https://www.zillow.com/', access: 'official-link', licence: 'Listing owner', status: 'REAL_PUBLIC' },
  { id: 'venue-maps', label: 'Venue / mall / airport / campus official maps', covers: 'Public interior maps per venue', url: 'https://www.openstreetmap.org/', access: 'official-link', licence: 'Venue', status: 'REAL_PUBLIC' },
  { id: 'bot-built', label: 'Bots build it up (MTI6 simulation)', covers: 'Any place we cannot see inside — generated from type/footprint', url: '', access: 'keyless', licence: 'MTI6 simulation', status: 'BOT_BUILT' },
];
export interface Room { id: string; name: string; x: number; y: number; w: number; h: number; color: string }
export interface Furnishing { id: string; kind: string; label: string; x: number; y: number }
export interface Interior {
  placeId: string; placeLabel: string; type: PlaceType;
  status: PlanStatus; rooms: Room[]; items: Furnishing[];
  updatedAt: string; note: string;
}
export const INTERIOR_KEY = 'mti6_interiors_v1';
const ROOM_COLORS = ['#123a5c', '#3a2a5c', '#14532d', '#5c3a12', '#0f4c5c', '#4c1d95', '#713f12', '#164e63'];
/** Bots build up an interior from place type — BOT_BUILT simulation. */
export function botBuildInterior(placeId: string, placeLabel: string, type: PlaceType): Interior {
  const layouts: Record<PlaceType, Array<[string, number, number, number, number]>> = {
    house: [['Living room', 0, 0, 5, 4], ['Kitchen', 5, 0, 4, 4], ['Bedroom', 0, 4, 5, 4], ['Bathroom', 5, 4, 2, 3], ['Hall', 7, 4, 2, 4]],
    trailer: [['Living / kitchen', 0, 0, 5, 3], ['Bedroom', 5, 0, 3, 3], ['Bathroom', 8, 0, 2, 3]],
    campground: [['Sites loop', 0, 0, 9, 6], ['Bathhouse', 0, 6, 3, 2], ['Office', 3, 6, 3, 2], ['Playground', 6, 6, 3, 2]],
    business: [['Sales floor', 0, 0, 6, 5], ['Counter', 6, 0, 3, 3], ['Stock room', 6, 3, 3, 3], ['Office', 0, 5, 4, 3], ['Restroom', 4, 5, 2, 3]],
    building: [['Lobby', 0, 0, 9, 3], ['Hall A', 0, 3, 4, 4], ['Hall B', 4, 3, 5, 4], ['Stairs / lift', 0, 7, 3, 2], ['Services', 3, 7, 6, 2]],
    venue: [['Entrance', 0, 0, 9, 2], ['Main hall', 0, 2, 9, 5], ['Concessions', 0, 7, 4, 2], ['Restrooms', 4, 7, 5, 2]],
  };
  const rooms = layouts[type].map(([name, x, y, w, h], i) => ({
    id: `room-${i}`, name, x, y, w, h, color: ROOM_COLORS[i % ROOM_COLORS.length],
  }));
  const items: Furnishing[] = rooms.slice(0, 4).map((r, i) => ({
    id: `item-${i}`, kind: 'furniture', label: ['Sofa', 'Table', 'Bed', 'Desk'][i] ?? 'Chair',
    x: r.x + 1, y: r.y + 1,
  }));
  return {
    placeId, placeLabel, type, status: 'BOT_BUILT', rooms, items,
    updatedAt: new Date().toISOString(),
    note: 'BOT_BUILT simulation from place type — redesign it your way. Not a real plan.',
  };
}
export function loadInteriors(): Record<string, Interior> {
  try {
    const raw = JSON.parse(localStorage.getItem(INTERIOR_KEY) ?? '{}') as Record<string, unknown>;
    const out: Record<string, Interior> = {};
    for (const [k, v] of Object.entries(raw).slice(0, 200)) {
      const i = v as Interior;
      if (!i || !Array.isArray(i.rooms) || !Array.isArray(i.items)) continue;
      out[k] = { ...i, rooms: i.rooms.slice(0, 40), items: i.items.slice(0, 200) };
    }
    return out;
  } catch { return {}; }
}
export function saveInterior(interior: Interior): Interior {
  const all = loadInteriors();
  const next = { ...interior, updatedAt: new Date().toISOString() };
  all[interior.placeId] = next;
  try { localStorage.setItem(INTERIOR_KEY, JSON.stringify(all)); } catch { /* keep in-memory */ }
  return next;
}
export const FURNISHING_KINDS = [
  'Sofa', 'Bed', 'Table', 'Chair', 'Desk', 'TV', 'Kitchen counter', 'Fridge',
  'Shower', 'Toilet', 'Sink', 'Shelf', 'Lamp', 'Plant', 'Counter', 'Register',
] as const;
export const ENTERABLE_TYPES: Array<{ type: PlaceType; label: string }> = [
  { type: 'house', label: '🏠 House' },
  { type: 'trailer', label: '🚐 Trailer' },
  { type: 'campground', label: '🏕️ Campground' },
  { type: 'business', label: '🏪 Business' },
  { type: 'building', label: '🏢 Building' },
  { type: 'venue', label: '🏟️ Venue' },
];
export function droneSelfCheck(): string[] {
  const e: string[] = [];
  if (clampDrone({ ...DRONE_DEFAULT, fly: 'over-only', altitudeM: 10 }).altitudeM !== ALT_MIN_OVER) e.push('over-floor');
  if (clampDrone({ ...DRONE_DEFAULT, fly: 'full-directional', altitudeM: 10 }).altitudeM !== 10) e.push('full-low');
  if (zoomForAltitude(20) !== 19 || zoomForAltitude(4000) !== 13) e.push('zoom');
  if (!tileUrl('simple', 16, 1, 2).includes('tile.openstreetmap.org/16/1/2')) e.push('osm-tile');
  if (!tileUrl('glide', 16, 1, 2).includes('World_Imagery')) e.push('sat-tile');
  if (botBuildInterior('x', 'X', 'house').status !== 'BOT_BUILT') e.push('bot-built');
  if (PLAN_SOURCES.filter((s) => s.status === 'REAL_PUBLIC').length < 6) e.push('plan-sources');
  const labels = parseOverpassLabels({ elements: [{ type: 'node', id: 1, lat: 1, lon: 2, tags: { name: 'Test Park', leisure: 'park' } }] });
  if (labels.length !== 1 || labels[0].kind !== 'park') e.push('labels');
  return e;
}
