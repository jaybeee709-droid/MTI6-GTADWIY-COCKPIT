/* Town cameras (owner Dec 25 19:36 EST): Live Feeds/Cameras
 * country -> state/region -> town -> every catalogued camera in
 * that town; Free Roam/Drone proximity pop-ups at exact camera
 * places. Pure derivation, no fetch here: hierarchy from world
 * geo (177 countries / 52 US states / 292 cities) + live-stream
 * places + exchange towns. Counts are "in catalog", never
 * real-world totals; unknown town = NO_DATA, never invented.
 * Camera status honest: streams UNMEASURED until player shows,
 * traffic stills NEAR-LIVE, providers keep registry truth. */
import { EXCHANGES } from './one-map';
import { LIVE_STREAMS } from './worlds/WorldGlobe-streams-data';
import { CAMERA_SOURCES } from './worlds/WorldGlobe-camera-data';
import type { WorldGeoData } from './world-data';

export interface TownPlace {
  id: string; town: string; state: string; country: string;
  lat: number; lon: number; assignedBy: 'catalog' | 'polygon' | 'nearest';
}
export interface TownStream {
  id: string; title: string; place: string; channel: string;
  lat: number; lon: number; videoId: string; status: 'UNMEASURED';
}
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const distKm = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const r = (d: number) => d * Math.PI / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2
    + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};
/* "New York, USA" / "Siena, Italy" -> town + country */
export function parsePlace(place: string): { town: string; country: string } {
  const parts = place.split(',').map((x) => x.trim()).filter(Boolean);
  if (parts.length >= 2) return { town: parts[0], country: parts[parts.length - 1] };
  return { town: place.trim(), country: 'World' };
}
const ALIAS: Record<string, string> = {
  'United States of America': 'USA', 'United States': 'USA', 'UK': 'United Kingdom',
  'Türkiye': 'Turkey',
};
export const canonCountry = (c: string) => ALIAS[c] ?? c;
/* Town alias (NYC lane Jan 2): stream town 'New York' and exchange
 * town 'New York City' were duplicate picker nodes (state '' vs
 * 'New York'); canonical town is New York City, merged below. */
const TOWN_ALIAS: Record<string, string> = { 'New York': 'New York City' };
export const canonTown = (t: string, country: string) =>
  country === 'USA' ? (TOWN_ALIAS[t] ?? t) : t;
/* NYC borough/neighbourhood picker nodes (owner Jan 2: whole NYC
 * + 14th St Union Square). Catalog centroids, labelled catalog;
 * Harlem is a Manhattan neighbourhood, Union Square a Manhattan
 * place node — neither claimed a borough. Counts derive from
 * picker items; cameras NYCDOT/511NY stay BLOCKED faded. */
export const NYC_PICKER_NODES: TownPlace[] = [
  { id: 'usa:bronx', town: 'Bronx', state: 'New York', country: 'USA', lat: 40.8448, lon: -73.8648, assignedBy: 'catalog' },
  { id: 'usa:queens', town: 'Queens', state: 'New York', country: 'USA', lat: 40.7282, lon: -73.7949, assignedBy: 'catalog' },
  { id: 'usa:brooklyn', town: 'Brooklyn', state: 'New York', country: 'USA', lat: 40.6782, lon: -73.9442, assignedBy: 'catalog' },
  { id: 'usa:manhattan', town: 'Manhattan', state: 'New York', country: 'USA', lat: 40.7831, lon: -73.9712, assignedBy: 'catalog' },
  { id: 'usa:harlem', town: 'Harlem', state: 'New York', country: 'USA', lat: 40.8116, lon: -73.9465, assignedBy: 'catalog' },
  { id: 'usa:staten-island', town: 'Staten Island', state: 'New York', country: 'USA', lat: 40.5795, lon: -74.1502, assignedBy: 'catalog' },
  { id: 'usa:union-square-14th-st', town: 'Union Square / 14th St', state: 'New York', country: 'USA', lat: 40.7359, lon: -73.9911, assignedBy: 'catalog' },
];

function inRing(lon: number, lat: number, ring: number[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1];
    if (((yi > lat) !== (yj > lat)) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export function featureAt(geo: WorldGeoData, kind: 'countries' | 'states', lat: number, lon: number): string | null {
  for (const f of geo[kind]) for (const ring of f.p) if (inRing(lon, lat, ring)) return f.n;
  return null;
}
function nearestFeature(geo: WorldGeoData, lat: number, lon: number, maxKm = 600): string | null {
  let best: string | null = null, bd = maxKm;
  for (const f of geo.countries) {
    const d = distKm({ lat, lon }, { lat: f.lp[1], lon: f.lp[0] });
    if (d < bd) { bd = d; best = f.n; }
  }
  return best;
}

/* Full town catalog: geo cities (polygon/nearest assigned) +
 * stream towns + exchange towns (catalog state/country). */
export function buildTowns(geo: WorldGeoData | null): TownPlace[] {
  const out = new Map<string, TownPlace>();
  const add = (raw: TownPlace) => {
    const town = canonTown(raw.town, raw.country);
    const t = { ...raw, town, id: `${slug(raw.country)}:${slug(town)}` };
    const prev = out.get(t.id);
    if (!prev) { out.set(t.id, t); return; }
    /* Merge duplicates: fill missing state, keep first coords. */
    if (!prev.state && t.state) out.set(t.id, { ...prev, state: t.state });
  };
  for (const n of NYC_PICKER_NODES) add(n);
  for (const s of LIVE_STREAMS) {
    const { town, country } = parsePlace(s.place);
    add({ id: `${slug(country)}:${slug(town)}`, town, state: '', country: canonCountry(country), lat: s.lat, lon: s.lon, assignedBy: 'catalog' });
  }
  for (const e of EXCHANGES) {
    add({ id: `${slug(e.country)}:${slug(e.town)}`, town: e.town, state: e.state ?? '', country: canonCountry(e.country), lat: e.lat, lon: e.lon, assignedBy: 'catalog' });
  }
  if (geo) for (const c of geo.cities) {
    const [lon, lat] = c.at;
    const hit = featureAt(geo, 'countries', lat, lon);
    const country = hit ? canonCountry(hit) : nearestFeature(geo, lat, lon);
    if (!country) continue;
    const state = country === 'USA' ? (featureAt(geo, 'states', lat, lon) ?? '') : '';
    add({
      id: `${slug(country)}:${slug(c.n)}`, town: c.n, state, country, lat, lon,
      assignedBy: hit ? 'polygon' : 'nearest',
    });
  }
  return [...out.values()].sort((a, b) => a.country.localeCompare(b.country) || a.town.localeCompare(b.town));
}
export function countriesOf(geo: WorldGeoData | null, towns: TownPlace[]): { name: string; towns: number }[] {
  const counts = new Map<string, number>();
  for (const t of towns) counts.set(t.country, (counts.get(t.country) ?? 0) + 1);
  if (geo) for (const f of geo.countries) {
    const n = canonCountry(f.n);
    if (!counts.has(n)) counts.set(n, 0);
  }
  return [...counts.entries()].map(([name, towns]) => ({ name, towns }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
export const statesOf = (towns: TownPlace[], country: string): { name: string; towns: number }[] => {
  const counts = new Map<string, number>();
  for (const t of towns.filter((x) => x.country === country && x.state))
    counts.set(t.state, (counts.get(t.state) ?? 0) + 1);
  return [...counts.entries()].map(([name, towns]) => ({ name, towns }))
    .sort((a, b) => a.name.localeCompare(b.name));
};
export const townsOf = (towns: TownPlace[], country: string, state?: string): TownPlace[] =>
  towns.filter((t) => t.country === country && (!state || t.state === state))
    .sort((a, b) => a.town.localeCompare(b.town));
export const searchTowns = (towns: TownPlace[], q: string): TownPlace[] => {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return towns.filter((t) => `${t.town} ${t.state} ${t.country}`.toLowerCase().includes(s)).slice(0, 40);
};
/* Every catalogued stream camera in/near the town (exact place). */
export function streamsForTown(town: TownPlace, radiusKm = 40): TownStream[] {
  return LIVE_STREAMS
    .filter((s) => canonTown(parsePlace(s.place).town, canonCountry(parsePlace(s.place).country)) === town.town || distKm(town, s) <= radiusKm)
    .map((s) => ({ ...s, status: 'UNMEASURED' as const }))
    .sort((a, b) => distKm(town, a) - distKm(town, b));
}
/* Traffic/public camera sources whose coverage covers the town. */
export const sourcesCovering = (town: { lat: number; lon: number }) =>
  CAMERA_SOURCES.filter((s) => town.lon >= s.bbox[0] && town.lat >= s.bbox[1]
    && town.lon <= s.bbox[2] && town.lat <= s.bbox[3]);
/* Roam/Drone proximity: catalogued camera places near position. */
export interface NearbyCamera extends TownStream { distKm: number }
export function nearbyCameras(pos: { lat: number; lon: number }, radiusKm = 25): NearbyCamera[] {
  return LIVE_STREAMS.map((s) => ({ ...s, status: 'UNMEASURED' as const, distKm: distKm(pos, s) }))
    .filter((s) => s.distKm <= radiusKm)
    .sort((a, b) => a.distKm - b.distKm);
}
export const TOWN_CAM_SETTINGS_KEY = 'mti6_town_cam_v1';
export interface TownCamSettings { proximityPopups: boolean; radiusKm: number; mimicForms: boolean;
  trafficLayer: boolean; peopleLayer: boolean; animalsLayer: boolean; fishLayer: boolean }
export const TOWN_CAM_DEFAULT: TownCamSettings = { proximityPopups: true, radiusKm: 25, mimicForms: true, trafficLayer: true, peopleLayer: true, animalsLayer: true, fishLayer: true };
export function loadTownCamSettings(): TownCamSettings {
  try {
    const r = JSON.parse(localStorage.getItem(TOWN_CAM_SETTINGS_KEY) ?? '{}');
    return {
      proximityPopups: r.proximityPopups !== false,
      radiusKm: [5, 25, 60].includes(r.radiusKm) ? r.radiusKm : 25,
      mimicForms: r.mimicForms !== false,
      trafficLayer: r.trafficLayer !== false, peopleLayer: r.peopleLayer !== false,
      animalsLayer: r.animalsLayer !== false, fishLayer: r.fishLayer !== false,
    };
  } catch { return { ...TOWN_CAM_DEFAULT }; }
}
export function saveTownCamSettings(s: TownCamSettings): void {
  try { localStorage.setItem(TOWN_CAM_SETTINGS_KEY, JSON.stringify(s)); } catch { /* device only */ }
}

/* Live movement layers (owner Dec 25 19:47-19:49): traffic
 * moving, people, animals, real fish underwater. Wildlife =
 * catalogued Africam/waterhole streams; fish = official
 * aquarium/reef cam links (LINK_OUT, never invented embeds). */
export const wildlifeStreams = (): TownStream[] => LIVE_STREAMS
  .filter((s) => /africam|waterhole|mara|hwange|amboseli|chobe|madikwe/i.test(`${s.title} ${s.channel} ${s.place}`))
  .map((s) => ({ ...s, status: 'UNMEASURED' as const }));
export const FISH_CAMS = [
  { id: 'fish-monterey', label: '🐠 Monterey Bay Aquarium — live cams', place: 'Monterey, California, USA', url: 'https://www.montereybayaquarium.org/animals/live-cams', status: 'LINK_OUT' },
  { id: 'fish-explore', label: '🐟 explore.org — ocean + animal cams', place: 'World', url: 'https://explore.org/livecams', status: 'LINK_OUT' },
  { id: 'fish-georgia', label: '🦈 Georgia Aquarium — Ocean Voyager cam', place: 'Atlanta, Georgia, USA', url: 'https://www.georgiaaquarium.org/webcam/ocean-voyager/', status: 'LINK_OUT' },
  { id: 'fish-reef', label: '🪸 Reef / underwater cams — explore.org', place: 'Oceans', url: 'https://explore.org/livecams/oceans', status: 'LINK_OUT' },
] as const;

/* Town feed assembly (owner Dec 25 19:51): bots put each
 * town's real live feeds together as he travels. */
export interface TownAssembly { town: TownPlace; distKm: number; streams: TownStream[];
  sources: ReturnType<typeof sourcesCovering>; next: TownPlace | null }
export function assembleTown(pos: { lat: number; lon: number }, towns: TownPlace[]): TownAssembly | null {
  if (!towns.length) return null;
  const sorted = [...towns].sort((a, b) => distKm(pos, a) - distKm(pos, b));
  const town = sorted[0];
  return { town, distKm: distKm(pos, town), streams: streamsForTown(town),
    sources: sourcesCovering(town), next: sorted[1] ?? null };
}
