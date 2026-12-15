/**
 * Planetary Control Center — single-home registry (Lane AB, Dec 14 2026).
 * World Engine as Planetary Control Center: top blue bubble slider,
 * right-side toggle wall, view modes, Alert Center.
 * Honesty: every layer state derives from a real seam named here;
 * NOT_CONNECTED layers toggle visibility only and render nothing fake.
 * Red/flashing ONLY verified active alerts. Counts derived, never invented.
 */
import { GLOBE_VIEW_MODES } from './globe-view-modes';

export type PccState = 'LIVE' | 'PARTIAL' | 'NOT_CONNECTED';
/** Literal union of real cockpit WorldIds (knowledge-data cannot
 *  import app-types; keep in sync — all 8 are valid WorldIds,
 *  'gtadwiy' included since Lane Z). */
export type PccWorldId = 'globe' | 'earnings' | 'crypto' | 'bots' | 'knowledge' | 'gtadwiy' | 'security' | 'settings';
export interface PccWorld { id: string; label: string; worldId: PccWorldId; note: string }
export const PCC_WORLDS: PccWorld[] = [
  { id: 'world', label: 'World', worldId: 'globe', note: 'World Engine — reality layer' },
  { id: 'earnings', label: 'Earnings', worldId: 'earnings', note: 'Planet Opportunities' },
  { id: 'crypto', label: 'Crypto', worldId: 'crypto', note: 'Planet Crypto' },
  { id: 'bots', label: 'Bots', worldId: 'bots', note: 'Bot Operations' },
  { id: 'knowledge', label: 'Knowledge', worldId: 'knowledge', note: 'Knowledge layer' },
  { id: 'gtadwiy', label: 'GTADWIY', worldId: 'gtadwiy', note: 'Free-roam exploration layer over the World Engine' },
  { id: 'security', label: 'Security', worldId: 'security', note: 'Security World — 7 Angels' },
  { id: 'settings', label: 'Settings', worldId: 'settings', note: 'Settings World' },
];
export interface PccLayer {
  id: string; label: string; icon: string; state: PccState;
  seam: string; sublayers: string[]; defaultOn: boolean;
}
export const PCC_LAYERS: PccLayer[] = [
  { id: 'weather', label: 'Weather', icon: '☀', state: 'PARTIAL', seam: 'Open-Meteo top bar + Met Norway globe weather (point queries, not a global raster)', sublayers: ['Temperature', 'Conditions', 'Rain', 'Snow', 'Clouds', 'Wind'], defaultOn: true },
  { id: 'storm', label: 'Storm Alerts', icon: '🌪', state: 'PARTIAL', seam: 'NWS severe alerts at map centre via useGlobeDisasters (query-on-tap)', sublayers: ['Tornadoes', 'Hurricanes', 'Tropical storms', 'Thunderstorms', 'Ice storms', 'Wind events'], defaultOn: false },
  { id: 'disaster', label: 'Disaster Mode', icon: '🚨', state: 'PARTIAL', seam: 'GDACS global events + USGS earthquakes; NASA FIRMS keyed seam NOT_CONNECTED until key placed', sublayers: ['Floods', 'Wildfires', 'Earthquakes', 'Volcanoes', 'Tsunamis', 'Major storms'], defaultOn: false },
  { id: 'water', label: 'Water', icon: '🌊', state: 'PARTIAL', seam: 'Base map water rendering; no hydrological dataset connected', sublayers: ['Oceans', 'Rivers', 'Lakes', 'Streams', 'Reservoirs', 'Wetlands', 'Springs'], defaultOn: true },
  { id: 'terrain', label: 'Terrain', icon: '🏔', state: 'PARTIAL', seam: 'Map terrain style where tile source supports it; elevation data NOT_CONNECTED', sublayers: ['Mountains', 'Elevation', 'Valleys', 'Canyons', 'Hills', 'Cliffs'], defaultOn: false },
  { id: 'nature', label: 'Nature', icon: '🌳', state: 'NOT_CONNECTED', seam: 'No vegetation/wildlife dataset connected; parks via POI query only', sublayers: ['Forests', 'Trees', 'Grasslands', 'Parks', 'National forests', 'Wildlife areas'], defaultOn: false },
  { id: 'roads', label: 'Roads', icon: '🚗', state: 'LIVE', seam: 'Base map road rendering', sublayers: ['Streets', 'Highways', 'Interstates'], defaultOn: true },
  { id: 'rail', label: 'Rail', icon: '🚉', state: 'PARTIAL', seam: 'Transitland stops/departures at focus; rail geometry from base map', sublayers: ['Freight rail', 'Passenger rail', 'Subway systems'], defaultOn: false },
  { id: 'air', label: 'Air', icon: '✈', state: 'PARTIAL', seam: 'adsb.lol aircraft query; airports/flight routes NOT_CONNECTED', sublayers: ['Airports', 'Flight routes', 'Live aircraft'], defaultOn: false },
  { id: 'maritime', label: 'Maritime', icon: '🚢', state: 'NOT_CONNECTED', seam: 'No AIS/shipping dataset connected', sublayers: ['Shipping lanes', 'Ports', 'Harbors'], defaultOn: false },
  { id: 'buildings', label: 'Buildings', icon: '🏢', state: 'PARTIAL', seam: 'Base map footprints + POI query; parcel/zoning NOT_CONNECTED', sublayers: ['Residential', 'Commercial', 'Industrial', 'Government', 'Education', 'Healthcare'], defaultOn: false },
  { id: 'business', label: 'Businesses', icon: '💼', state: 'PARTIAL', seam: 'Nominatim POI query at focus (community data, unverified)', sublayers: ['Restaurants', 'Stores', 'Hotels', 'Offices', 'Warehouses', 'Service providers'], defaultOn: false },
  { id: 'earnings', label: 'Earnings', icon: '💰', state: 'PARTIAL', seam: 'Earnings discovery seams recorded; opportunities UNVERIFIED, pipeline caps PREPARED', sublayers: ['Opportunities', 'Businesses', 'Retail', 'Finance', 'Investments', 'Services'], defaultOn: false },
  { id: 'real-estate', label: 'Real Estate', icon: '🏠', state: 'NOT_CONNECTED', seam: 'Property discovery recorded only; no listings feed connected', sublayers: ['Homes', 'Apartments', 'Commercial sites', 'Vacant land', 'Development sites'], defaultOn: false },
  { id: 'knowledge', label: 'Knowledge', icon: '📚', state: 'PARTIAL', seam: 'Encyclopedia 2,784 records UNVERIFIED; place intelligence panels', sublayers: ['Historical sites', 'Cultural locations', 'Museums', 'Landmarks', 'Encyclopedia nodes'], defaultOn: false },
  { id: 'bots', label: 'Bots', icon: '🤖', state: 'PARTIAL', seam: 'STAR + 12 Tribes + 7 Angels presence recorded; workers NOT_CONNECTED until heartbeat evidence', sublayers: ['STAR locations', 'Tribe operations', 'Research missions', 'Security missions', 'Earnings missions'], defaultOn: false },
  { id: 'activity', label: 'Global Activity', icon: '🌐', state: 'PARTIAL', seam: 'Recorded activity log + streams catalog; population/economic datasets NOT_CONNECTED', sublayers: ['Population centers', 'Economic activity', 'Opportunity clusters', 'Research clusters'], defaultOn: false },
];
export interface PccViewMode { id: string; label: string; state: PccState; note: string; globeModeId: string }
/** ONE vocabulary: PCC view modes are an alias subset of the globe
 *  28-mode registry (globe-view-modes.ts) — label/state derive from
 *  there (FUTURE reads NOT_CONNECTED here), never a second truth. */
const PCC_VIEW_ALIASES: { id: string; label: string; globeModeId: string; note: string }[] = [
  { id: 'command', label: 'Command Earth', globeModeId: 'electric-blue-command', note: 'Black + electric blue flagship' },
  { id: 'satellite', label: 'Satellite', globeModeId: 'satellite', note: 'Imagery where tile source serves it' },
  { id: 'terrain', label: 'Terrain Earth', globeModeId: 'terrain', note: 'Elevation focus, data-limited' },
  { id: 'night', label: 'Night Earth', globeModeId: 'night-earth', note: 'City-light styling; no live lights dataset' },
  { id: 'nature', label: 'Nature Earth', globeModeId: 'natural-earth', note: 'Natural-earth styling; vegetation dataset NOT_CONNECTED' },
  { id: 'water', label: 'Water Earth', globeModeId: 'water-systems', note: 'Hydrological emphasis on base map' },
  { id: 'earnings', label: 'Earnings Earth', globeModeId: 'opportunity', note: 'Recorded opportunities only, UNVERIFIED' },
  { id: 'operations', label: 'Operations Earth', globeModeId: 'star-intelligence', note: 'Recorded bot presence; workers NOT_CONNECTED' },
  { id: 'knowledge', label: 'Knowledge Earth', globeModeId: 'knowledge', note: 'Encyclopedia nodes UNVERIFIED' },
  { id: 'hologram', label: 'Hologram Earth', globeModeId: 'holographic', note: 'Wireframe/hologram styling' },
  { id: 'cosmic', label: 'Cosmic Earth', globeModeId: 'cosmic-earth', note: 'Future mode — selecting fakes nothing' },
  { id: 'neural', label: 'Neural Earth', globeModeId: 'neural-network-earth', note: 'Future mode — selecting fakes nothing' },
];
export const PCC_VIEW_MODES: PccViewMode[] = PCC_VIEW_ALIASES.map((a) => {
  const globe = GLOBE_VIEW_MODES.find((m) => m.id === a.globeModeId);
  return {
    ...a,
    state: !globe || globe.state === 'FUTURE' ? 'NOT_CONNECTED' : globe.state,
  };
});
export type PccAlertCategory = 'weather' | 'market' | 'security' | 'opportunity' | 'research';
export interface PccAlert { id: string; category: PccAlertCategory; title: string; state: string; verifiedActive: boolean }
export function pccAlertCounts(alerts: readonly PccAlert[]) {
  const by: Record<PccAlertCategory, number> = { weather: 0, market: 0, security: 0, opportunity: 0, research: 0 };
  let verifiedActive = 0;
  for (const a of alerts) { by[a.category] += 1; if (a.verifiedActive) verifiedActive += 1; }
  return { total: alerts.length, verifiedActive, by };
}
export function pccLayerCensus() {
  return {
    total: PCC_LAYERS.length,
    live: PCC_LAYERS.filter((l) => l.state === 'LIVE').length,
    partial: PCC_LAYERS.filter((l) => l.state === 'PARTIAL').length,
    notConnected: PCC_LAYERS.filter((l) => l.state === 'NOT_CONNECTED').length,
  };
}
