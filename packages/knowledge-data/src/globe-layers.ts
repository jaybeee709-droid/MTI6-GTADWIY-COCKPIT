/**
 * Globe layers — SINGLE HOME (Overnight Lane 6, Dec 15 2026).
 * Reconciles the two layer truths that drifted apart Dec 14:
 *  - PCC_LAYERS: 17 fine-grained Planetary Control Center toggle
 *    groups (Lane AB), each naming its real seam.
 *  - GLOBE_EARTH_LAYERS: the 4 macro Earth layers of the World
 *    Map Engine (Lane Y), now DERIVED as a rollup of the 17 —
 *    every toggle group belongs to exactly one Earth layer
 *    (earthLayerId), and an Earth layer's state aggregates its
 *    constituents: LIVE only when every constituent is LIVE,
 *    PARTIAL when any is LIVE/PARTIAL, NOT_CONNECTED when none
 *    is connected. That corrects Physical Earth LIVE -> PARTIAL
 *    (only Roads is LIVE of its 11 groups; honesty law: LIVE =
 *    every named layer wired).
 *  - EARNINGS_DATA_LAYERS: earnings-axis rows, each cross-linked
 *    to its PCC toggle group (pccLayerId) instead of restating
 *    a third copy of the truth; its state stays earnings-axis
 *    (e.g. Opportunity NO_DATA = 0 recorded, while the Earnings
 *    toggle seam itself is PARTIAL).
 * planetary-control-center.ts and globe-view-modes.ts re-export
 * from here; consumers keep their imports. Pure data, no React.
 */

export type GlobeLayerState = 'LIVE' | 'PARTIAL' | 'NOT_CONNECTED';
export type EarthLayerId =
  | 'physical-earth' | 'earnings-earth'
  | 'tribe-intelligence-earth' | 'knowledge-earth';

export interface PccLayer {
  id: string; label: string; icon: string; state: GlobeLayerState;
  seam: string; sublayers: string[]; defaultOn: boolean;
  /** The one macro Earth layer this toggle group rolls up into. */
  earthLayerId: EarthLayerId;
}
export const PCC_LAYERS: PccLayer[] = [
{ id: 'weather', label: 'Weather', icon: '☀', state: 'PARTIAL', seam: 'Open-Meteo top bar + Met Norway globe weather (point queries, not a global raster)', sublayers: ['Temperature', 'Conditions', 'Rain', 'Snow', 'Clouds', 'Wind'], defaultOn: true , earthLayerId: 'physical-earth' },
  { id: 'storm', label: 'Storm Alerts', icon: '🌪', state: 'PARTIAL', seam: 'NWS severe alerts at map centre via useGlobeDisasters (query-on-tap)', sublayers: ['Tornadoes', 'Hurricanes', 'Tropical storms', 'Thunderstorms', 'Ice storms', 'Wind events'], defaultOn: false , earthLayerId: 'physical-earth' },
  { id: 'disaster', label: 'Disaster Mode', icon: '🚨', state: 'PARTIAL', seam: 'GDACS global events + USGS earthquakes; NASA FIRMS keyed seam NOT_CONNECTED until key placed', sublayers: ['Floods', 'Wildfires', 'Earthquakes', 'Volcanoes', 'Tsunamis', 'Major storms'], defaultOn: false , earthLayerId: 'physical-earth' },
  { id: 'water', label: 'Water', icon: '🌊', state: 'PARTIAL', seam: 'Base map water rendering; no hydrological dataset connected', sublayers: ['Oceans', 'Rivers', 'Lakes', 'Streams', 'Reservoirs', 'Wetlands', 'Springs'], defaultOn: true , earthLayerId: 'physical-earth' },
  { id: 'terrain', label: 'Terrain', icon: '🏔', state: 'PARTIAL', seam: 'Map terrain style where tile source supports it; elevation data NOT_CONNECTED', sublayers: ['Mountains', 'Elevation', 'Valleys', 'Canyons', 'Hills', 'Cliffs'], defaultOn: false , earthLayerId: 'physical-earth' },
  { id: 'nature', label: 'Nature', icon: '🌳', state: 'NOT_CONNECTED', seam: 'No vegetation/wildlife dataset connected; parks via POI query only', sublayers: ['Forests', 'Trees', 'Grasslands', 'Parks', 'National forests', 'Wildlife areas'], defaultOn: false , earthLayerId: 'physical-earth' },
  { id: 'roads', label: 'Roads', icon: '🚗', state: 'LIVE', seam: 'Base map road rendering', sublayers: ['Streets', 'Highways', 'Interstates'], defaultOn: true , earthLayerId: 'physical-earth' },
  { id: 'rail', label: 'Rail', icon: '🚉', state: 'PARTIAL', seam: 'Transitland stops/departures at focus; rail geometry from base map', sublayers: ['Freight rail', 'Passenger rail', 'Subway systems'], defaultOn: false , earthLayerId: 'physical-earth' },
  { id: 'air', label: 'Air', icon: '✈', state: 'PARTIAL', seam: 'adsb.lol aircraft query; airports/flight routes NOT_CONNECTED', sublayers: ['Airports', 'Flight routes', 'Live aircraft'], defaultOn: false , earthLayerId: 'physical-earth' },
  { id: 'maritime', label: 'Maritime', icon: '🚢', state: 'NOT_CONNECTED', seam: 'No AIS/shipping dataset connected', sublayers: ['Shipping lanes', 'Ports', 'Harbors'], defaultOn: false , earthLayerId: 'physical-earth' },
  { id: 'buildings', label: 'Buildings', icon: '🏢', state: 'PARTIAL', seam: 'Base map footprints + POI query; parcel/zoning NOT_CONNECTED', sublayers: ['Residential', 'Commercial', 'Industrial', 'Government', 'Education', 'Healthcare'], defaultOn: false , earthLayerId: 'physical-earth' },
  { id: 'business', label: 'Businesses', icon: '💼', state: 'PARTIAL', seam: 'Nominatim POI query at focus (community data, unverified)', sublayers: ['Restaurants', 'Stores', 'Hotels', 'Offices', 'Warehouses', 'Service providers'], defaultOn: false , earthLayerId: 'earnings-earth' },
  { id: 'earnings', label: 'Earnings', icon: '💰', state: 'PARTIAL', seam: 'Earnings discovery seams recorded; opportunities UNVERIFIED, pipeline caps PREPARED', sublayers: ['Opportunities', 'Businesses', 'Retail', 'Finance', 'Investments', 'Services'], defaultOn: false , earthLayerId: 'earnings-earth' },
  { id: 'real-estate', label: 'Real Estate', icon: '🏠', state: 'NOT_CONNECTED', seam: 'Property discovery recorded only; no listings feed connected', sublayers: ['Homes', 'Apartments', 'Commercial sites', 'Vacant land', 'Development sites'], defaultOn: false , earthLayerId: 'earnings-earth' },
  { id: 'knowledge', label: 'Knowledge', icon: '📚', state: 'PARTIAL', seam: 'Encyclopedia records UNVERIFIED (census derived on the Encyclopedia card); place intelligence panels', sublayers: ['Historical sites', 'Cultural locations', 'Museums', 'Landmarks', 'Encyclopedia nodes'], defaultOn: false , earthLayerId: 'knowledge-earth' },
  { id: 'bots', label: 'Bots', icon: '🤖', state: 'PARTIAL', seam: 'STAR + 12 Tribes + 7 Angels presence recorded; workers NOT_CONNECTED until heartbeat evidence', sublayers: ['STAR locations', 'Tribe operations', 'Research missions', 'Security missions', 'Earnings missions'], defaultOn: false , earthLayerId: 'tribe-intelligence-earth' },
  { id: 'activity', label: 'Global Activity', icon: '🌐', state: 'PARTIAL', seam: 'Recorded activity log + streams catalog; population/economic datasets NOT_CONNECTED', sublayers: ['Population centers', 'Economic activity', 'Opportunity clusters', 'Research clusters'], defaultOn: false , earthLayerId: 'tribe-intelligence-earth' },
];

export interface GlobeEarthLayer {
  id: EarthLayerId; label: string; state: GlobeLayerState;
  detail: string;
  /** Constituent PCC toggle-group ids, derived — never hand-listed. */
  layerIds: string[];
  census: { total: number; live: number; partial: number; notConnected: number };
}

const EARTH_LAYER_META: { id: EarthLayerId; label: string; detail: string }[] = [
  {
    id: 'physical-earth',
    label: 'Physical Earth',
    detail: 'Street/satellite/floor bases, hillshade, night terminator, weather, quakes, disasters. PARTIAL as a rollup: only Roads is LIVE of its toggle groups; Nature/Maritime NOT_CONNECTED.',
  },
  {
    id: 'earnings-earth',
    label: 'Earnings Earth',
    detail: 'Opportunity network lens + location rules; recorded opportunities 0 — NO DATA, no pins.',
  },
  {
    id: 'tribe-intelligence-earth',
    label: 'Tribe Intelligence Earth',
    detail: 'Security/coverage lenses + recorded alerts; missions/targets/risk/knowledge-gap map layers NOT_CONNECTED.',
  },
  {
    id: 'knowledge-earth',
    label: 'Knowledge Earth',
    detail: 'Click-anywhere place intelligence + OSM places on tap; encyclopedia UNVERIFIED (derived census on card), geo-pins NOT_CONNECTED.',
  },
];

export function aggregateLayerState(states: readonly GlobeLayerState[]): GlobeLayerState {
  if (states.length > 0 && states.every((s) => s === 'LIVE')) return 'LIVE';
  if (states.some((s) => s === 'LIVE' || s === 'PARTIAL')) return 'PARTIAL';
  return 'NOT_CONNECTED';
}

/** The four Earth layers, derived from PCC_LAYERS (single home). */
export const GLOBE_EARTH_LAYERS: GlobeEarthLayer[] = EARTH_LAYER_META.map((meta) => {
  const constituents = PCC_LAYERS.filter((l) => l.earthLayerId === meta.id);
  return {
    ...meta,
    state: aggregateLayerState(constituents.map((l) => l.state)),
    layerIds: constituents.map((l) => l.id),
    census: {
      total: constituents.length,
      live: constituents.filter((l) => l.state === 'LIVE').length,
      partial: constituents.filter((l) => l.state === 'PARTIAL').length,
      notConnected: constituents.filter((l) => l.state === 'NOT_CONNECTED').length,
    },
  };
});

export function pccLayersForEarthLayer(id: EarthLayerId): PccLayer[] {
  return PCC_LAYERS.filter((l) => l.earthLayerId === id);
}

export interface EarningsDataLayer {
  id: string; label: string; state: string; detail: string;
  /** PCC toggle group this earnings row cross-links to. */
  pccLayerId: string;
}
export const EARNINGS_DATA_LAYERS: EarningsDataLayer[] = [
  { id: 'business', label: 'Business', state: 'PARTIAL', pccLayerId: 'business', detail: 'OSM places/businesses on explicit tap (community evidence, never verified pins); business registry NOT_CONNECTED.' },
  { id: 'ai', label: 'AI', state: 'PARTIAL', pccLayerId: 'bots', detail: 'STAR/security lens + recorded alerts; AI opportunity geo-data NOT_CONNECTED.' },
  { id: 'commerce', label: 'Commerce', state: 'NOT_CONNECTED', pccLayerId: 'earnings', detail: 'No sourced commerce flow dataset wired; streams conceptual only.' },
  { id: 'real-estate', label: 'Real Estate', state: 'NOT_CONNECTED', pccLayerId: 'real-estate', detail: 'No parcel/property dataset wired; address does not guarantee a building.' },
  { id: 'resource', label: 'Resource', state: 'NOT_CONNECTED', pccLayerId: 'earnings', detail: 'No sourced resource-location dataset wired to the globe.' },
  { id: 'education', label: 'Education', state: 'PARTIAL', pccLayerId: 'knowledge', detail: 'Encyclopedia records UNVERIFIED (derived census on card); geo-pinned education entities NOT_CONNECTED.' },
  { id: 'employment', label: 'Employment', state: 'NOT_CONNECTED', pccLayerId: 'earnings', detail: 'No sourced jobs dataset wired; no scores invented.' },
  { id: 'opportunity', label: 'Opportunity', state: 'NO_DATA', pccLayerId: 'earnings', detail: 'Recorded opportunities 0; earnings location rules govern any future pin; green only when verified.' },
];
