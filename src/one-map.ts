/* One Map everywhere (owner Dec 25, 2026): every map in MTI6 is
 * ONE map — shared centre/zoom/filter/pin carried between World
 * Map, Crypto Globe, Earnings, World Engine and Free-Roam GPS via
 * a little toggle top-right on each map.
 * Honesty: exchange places below are CITY-LEVEL public HQ/listing
 * locations authored Dec 25, 2026, labelled DISCOVERED (not
 * VERIFIED, not street addresses). Prices/analysis render only
 * from wired keyless feeds, else NO_DATA/NOT_CONNECTED. Residents
 * are SIMULATED spawned public people — never real-person
 * tracking/identity. Earnings pins only from recorded activity,
 * else NO_DATA (never $0). Telephone only when a real number is
 * in a catalog record; none is shipped, so TELEPHONE is honest
 * NOT_CONNECTED until a record carries one. */
export type OneMapId = 'world' | 'crypto' | 'stocks' | 'earnings' | 'engine' | 'freeroam' | 'gps';
export type GpsFilter = 'all' | 'residents' | 'houses' | 'land' | 'my-homes'
  | 'family-homes' | 'businesses' | 'earning' | 'opportunities' | 'exchanges'
  | 'gas-ev' | 'stays' | 'parks' | 'beaches' | 'cities' | 'trains' | 'flights'
  | 'rivers' | 'lakes' | 'mountains' | 'forests' | 'deserts' | 'islands'
  | 'countries' | 'states';
export const GPS_FILTERS: GpsFilter[] = [
  'all', 'residents', 'houses', 'land', 'my-homes', 'family-homes',
  'businesses', 'earning', 'opportunities', 'exchanges', 'gas-ev', 'stays',
  'parks', 'beaches', 'cities', 'trains', 'flights', 'rivers', 'lakes',
  'mountains', 'forests', 'deserts', 'islands', 'countries', 'states',
];
export interface OneMapPin { lat: number; lon: number; label: string; phone?: string }
export interface OneMapState {
  lat: number; lon: number; zoom: number; filter: GpsFilter;
  pin: OneMapPin | null; map: OneMapId; placeLabel: string; layers: string[];
}
export const ONE_MAP_KEY = 'mti6_one_map_v1';
export const ONE_MAP_EVENT = 'mti6:one-map';
export const ONE_MAP_DEFAULT: OneMapState = {
  lat: 40.8448, lon: -73.8648, zoom: 1, filter: 'all', pin: null,
  map: 'world', placeLabel: 'Bronx, New York, USA', layers: ['planes','satellites','cameras'],
};
export function loadOneMap(): OneMapState {
  try {
    const raw = localStorage.getItem(ONE_MAP_KEY);
    if (!raw) return { ...ONE_MAP_DEFAULT };
    const p = JSON.parse(raw) as Partial<OneMapState>;
    return {
      lat: typeof p.lat === 'number' ? p.lat : ONE_MAP_DEFAULT.lat,
      lon: typeof p.lon === 'number' ? p.lon : ONE_MAP_DEFAULT.lon,
      zoom: typeof p.zoom === 'number' ? p.zoom : 1,
      filter: p.filter && GPS_FILTERS.includes(p.filter) ? p.filter : 'all',
      pin: p.pin ?? null,
      map: p.map ?? 'world', placeLabel: p.placeLabel ?? ONE_MAP_DEFAULT.placeLabel,
      layers: Array.isArray(p.layers) ? p.layers.filter(x=>typeof x==='string') : [...ONE_MAP_DEFAULT.layers],
    };
  } catch { return { ...ONE_MAP_DEFAULT }; }
}
export function saveOneMap(patch: Partial<OneMapState>): OneMapState {
  const next = { ...loadOneMap(), ...patch };
  try {
    localStorage.setItem(ONE_MAP_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(ONE_MAP_EVENT, { detail: next }));
  } catch { /* storage unavailable: state still returned */ }
  return next;
}
/** Double-tap zoom ladder: each double-tap zooms a little; at the
 * top step the next double-tap enters Free-Roam at that place. */
export const ZOOM_LADDER = [1, 1.6, 2.5, 4, 6.5] as const;
export function nextZoomStep(zoom: number): { zoom: number; enterFreeRoam: boolean } {
  const i = ZOOM_LADDER.findIndex((z) => zoom < z - 0.01);
  if (i === -1) return { zoom: ZOOM_LADDER[ZOOM_LADDER.length - 1], enterFreeRoam: true };
  return { zoom: ZOOM_LADDER[i], enterFreeRoam: false };
}
export function distKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2
    + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function bearingDeg(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const y = Math.sin(r(b.lon - a.lon)) * Math.cos(r(b.lat));
  const x = Math.cos(r(a.lat)) * Math.sin(r(b.lat))
    - Math.sin(r(a.lat)) * Math.cos(r(b.lat)) * Math.cos(r(b.lon - a.lon));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
export const compass8 = (deg: number): string =>
  ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round((((deg % 360) + 360) % 360) / 45) % 8];
/** Equirectangular projection to % of a flat map box. */
export const projectPct = (lat: number, lon: number): { x: number; y: number } => ({
  x: ((lon + 180) / 360) * 100, y: ((90 - lat) / 180) * 100,
});
/** Orthographic globe projection: x/y in [-1,1], visible=false on
 * the far side. rotation = centre longitude facing viewer. */
export function globeProject(lat: number, lon: number, rotation: number):
  { x: number; y: number; visible: boolean } {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLon = r(lon - rotation);
  return {
    x: Math.cos(r(lat)) * Math.sin(dLon),
    y: -Math.sin(r(lat)),
    visible: Math.cos(r(lat)) * Math.cos(dLon) > 0.08,
  };
}
export interface ExchangePlace {
  id: string; name: string; kind: 'stock' | 'crypto';
  town: string; state: string; country: string;
  lat: number; lon: number;
  /** PRICE_SOURCES key in live-data-prices when a keyless venue
   * price is wired; absent = analysis NOT_CONNECTED/NO_DATA. */
  priceSource?: string;
  truth: 'DISCOVERED';
}
const X = (e: Omit<ExchangePlace, 'truth'>): ExchangePlace => ({ ...e, truth: 'DISCOVERED' });
export const EXCHANGES: ExchangePlace[] = [
  X({ id: 'nyse', name: 'New York Stock Exchange', kind: 'stock', town: 'New York City', state: 'New York', country: 'USA', lat: 40.71, lon: -74.01 }),
  X({ id: 'nasdaq', name: 'Nasdaq', kind: 'stock', town: 'New York City', state: 'New York', country: 'USA', lat: 40.76, lon: -73.99 }),
  X({ id: 'cme', name: 'CME Group', kind: 'stock', town: 'Chicago', state: 'Illinois', country: 'USA', lat: 41.88, lon: -87.63 }),
  X({ id: 'tsx', name: 'Toronto Stock Exchange', kind: 'stock', town: 'Toronto', state: 'Ontario', country: 'Canada', lat: 43.65, lon: -79.38 }),
  X({ id: 'lse', name: 'London Stock Exchange', kind: 'stock', town: 'London', state: 'England', country: 'United Kingdom', lat: 51.51, lon: -0.1 }),
  X({ id: 'euronext-paris', name: 'Euronext Paris', kind: 'stock', town: 'Paris', state: 'Île-de-France', country: 'France', lat: 48.87, lon: 2.34 }),
  X({ id: 'xetra', name: 'Frankfurt Stock Exchange (Xetra)', kind: 'stock', town: 'Frankfurt', state: 'Hesse', country: 'Germany', lat: 50.12, lon: 8.68 }),
  X({ id: 'six', name: 'SIX Swiss Exchange', kind: 'stock', town: 'Zurich', state: 'Zurich', country: 'Switzerland', lat: 47.37, lon: 8.54 }),
  X({ id: 'b3', name: 'B3 (Brasil Bolsa Balcão)', kind: 'stock', town: 'São Paulo', state: 'São Paulo', country: 'Brazil', lat: -23.55, lon: -46.63 }),
  X({ id: 'jse', name: 'Johannesburg Stock Exchange', kind: 'stock', town: 'Johannesburg', state: 'Gauteng', country: 'South Africa', lat: -26.2, lon: 28.04 }),
  X({ id: 'nse-india', name: 'National Stock Exchange of India', kind: 'stock', town: 'Mumbai', state: 'Maharashtra', country: 'India', lat: 19.06, lon: 72.87 }),
  X({ id: 'hkex', name: 'Hong Kong Stock Exchange', kind: 'stock', town: 'Hong Kong', state: 'Hong Kong', country: 'China', lat: 22.28, lon: 114.16 }),
  X({ id: 'sse', name: 'Shanghai Stock Exchange', kind: 'stock', town: 'Shanghai', state: 'Shanghai', country: 'China', lat: 31.23, lon: 121.47 }),
  X({ id: 'jpx', name: 'Japan Exchange Group (Tokyo)', kind: 'stock', town: 'Tokyo', state: 'Tokyo', country: 'Japan', lat: 35.68, lon: 139.77 }),
  X({ id: 'krx', name: 'Korea Exchange', kind: 'stock', town: 'Busan', state: 'Busan', country: 'South Korea', lat: 35.18, lon: 129.08 }),
  X({ id: 'asx', name: 'Australian Securities Exchange', kind: 'stock', town: 'Sydney', state: 'New South Wales', country: 'Australia', lat: -33.87, lon: 151.21 }),
  X({ id: 'coinbase', name: 'Coinbase', kind: 'crypto', town: 'San Francisco', state: 'California', country: 'USA', lat: 37.77, lon: -122.42, priceSource: 'Coinbase' }),
  X({ id: 'kraken', name: 'Kraken', kind: 'crypto', town: 'San Francisco', state: 'California', country: 'USA', lat: 37.79, lon: -122.4, priceSource: 'Kraken' }),
  X({ id: 'gemini', name: 'Gemini', kind: 'crypto', town: 'New York City', state: 'New York', country: 'USA', lat: 40.74, lon: -73.99, priceSource: 'Gemini' }),
  X({ id: 'binance-us', name: 'Binance US', kind: 'crypto', town: 'San Francisco', state: 'California', country: 'USA', lat: 37.75, lon: -122.44, priceSource: 'Binance US' }),
  X({ id: 'bitstamp', name: 'Bitstamp', kind: 'crypto', town: 'Luxembourg City', state: 'Luxembourg', country: 'Luxembourg', lat: 49.61, lon: 6.13, priceSource: 'Bitstamp' }),
  X({ id: 'bitfinex', name: 'Bitfinex', kind: 'crypto', town: 'Road Town', state: 'Tortola', country: 'British Virgin Islands', lat: 18.43, lon: -64.62, priceSource: 'Bitfinex' }),
  X({ id: 'okx', name: 'OKX', kind: 'crypto', town: 'Victoria', state: 'Mahé', country: 'Seychelles', lat: -4.62, lon: 55.45, priceSource: 'OKX' }),
  X({ id: 'kucoin', name: 'KuCoin', kind: 'crypto', town: 'Victoria', state: 'Mahé', country: 'Seychelles', lat: -4.64, lon: 55.47, priceSource: 'KuCoin' }),
  X({ id: 'gate', name: 'Gate.io', kind: 'crypto', town: 'George Town', state: 'Grand Cayman', country: 'Cayman Islands', lat: 19.3, lon: -81.38, priceSource: 'Gate.io' }),
  X({ id: 'mexc', name: 'MEXC', kind: 'crypto', town: 'Victoria', state: 'Mahé', country: 'Seychelles', lat: -4.6, lon: 55.43, priceSource: 'MEXC' }),
  X({ id: 'bitget', name: 'Bitget', kind: 'crypto', town: 'Victoria', state: 'Mahé', country: 'Seychelles', lat: -4.66, lon: 55.49, priceSource: 'Bitget' }),
];
export const exchangePlaceLabel = (e: ExchangePlace): string =>
  `${e.town}, ${e.state}, ${e.country}`;
/** SIMULATED spawned public people around a centre (game
 * residents — deterministic offsets, no real person/identity). */
export function simulatedResidents(centre: { lat: number; lon: number }, n = 12):
  Array<{ id: string; label: string; lat: number; lon: number; truth: 'SIMULATED' }> {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const d = 0.02 + (i % 4) * 0.015;
    return {
      id: `resident-${i}`, label: `Resident ${i + 1} (SIMULATED)`,
      lat: centre.lat + Math.sin(a) * d, lon: centre.lon + Math.cos(a) * d,
      truth: 'SIMULATED' as const,
    };
  });
}
