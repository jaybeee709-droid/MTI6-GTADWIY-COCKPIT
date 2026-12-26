/* GPS category registry (owner Dec 25, 2026 18:57 EST): full
 * scrollable selector — select one, ONLY that kind is pinned.
 * Never tracking people: residents are SIMULATED spawned public
 * people. Static catalogs below are well-known world places with
 * approximate centre coordinates, labelled DISCOVERED (authored
 * Dec 25, 2026), not surveyed/VERIFIED. Prices render ONLY from
 * a real source with a date; otherwise NO_DATA + official links
 * for the owner's tap. "Good price / no rip-off" is claimed only
 * against a real area median; without one it reads UNVERIFIED.
 * Houses/land/BnB sale+stay listings are NOT scraped (scraping
 * OFF ruling): official search links, owner tap. My homes /
 * family homes / earnings / opportunities come from app records
 * only — empty is honest empty. Invest/join entries are
 * DISCOVERED research, prepare-only, owner approves, no
 * guarantee. Trains/flights: real feed where wired and labelled
 * LIVE, otherwise SIMULATED model movement, never claimed
 * real-time. Fares: real source or NOT_CONNECTED + official. */
import type { GpsFilter } from './one-map';

export interface GpsCategory {
  id: GpsFilter; label: string; icon: string;
  source: 'simulated' | 'osm' | 'catalog' | 'records' | 'transport' | 'links' | 'all';
  note: string;
}
export const GPS_CATEGORIES: GpsCategory[] = [
  { id: 'all', label: '🌐 ALL', icon: '🌐', source: 'all', note: 'Everything loaded' },
  { id: 'residents', label: '👥 ONLY RESIDENTS', icon: '🧍', source: 'simulated', note: 'SIMULATED spawned public people + public directory/demographics A-Z' },
  { id: 'houses', label: '🏠 ONLY HOUSES', icon: '🏠', source: 'osm', note: 'Houses near centre (OSM) + official for-sale/BnB listing links — yellow-pages style' },
  { id: 'land', label: '🌄 ONLY LAND', icon: '🌄', source: 'links', note: 'Land for sale: official listing links, owner tap; prices NO_DATA until a real listing is opened' },
  { id: 'my-homes', label: '🏡 MY HOMES', icon: '🏡', source: 'records', note: 'Your homes from app records only — empty is honest' },
  { id: 'family-homes', label: '👨‍👩‍👧 FAMILY HOMES', icon: '🏘️', source: 'records', note: 'Family homes from app records only — empty is honest' },
  { id: 'businesses', label: '🏪 ONLY BUSINESSES', icon: '🏪', source: 'osm', note: 'Businesses only + their information (OpenStreetMap on your tap)' },
  { id: 'earning', label: '💰 ONLY EARNING', icon: '💰', source: 'records', note: 'Only your earnings records — NO_DATA, never $0' },
  { id: 'opportunities', label: '🎯 OPPORTUNITIES', icon: '🎯', source: 'records', note: 'Opportunity records + DISCOVERED invest/join research, prepare-only' },
  { id: 'exchanges', label: '📈 ONLY EXCHANGES', icon: '📈', source: 'catalog', note: 'Stock + crypto exchanges, DISCOVERED city-level' },
  { id: 'gas-ev', label: '⛽ GAS + EV', icon: '⛽', source: 'osm', note: 'Gas stations + EV charging near centre (OSM); price NO_DATA unless a real source carries it' },
  { id: 'stays', label: '🏨 HOTELS / STAYS', icon: '🏨', source: 'osm', note: 'Hotels, motels, BnBs, resorts, cabins, campsites near centre (OSM) + booking links' },
  { id: 'parks', label: '🎢 PARKS + THEME PARKS', icon: '🎢', source: 'osm', note: 'Parks + theme parks near centre (OSM)' },
  { id: 'beaches', label: '🏖️ BEACHES', icon: '🏖️', source: 'osm', note: 'Beaches near centre (OSM)' },
  { id: 'cities', label: '🏙️ MAJOR CITIES', icon: '🏙️', source: 'catalog', note: 'Major world cities, DISCOVERED centres' },
  { id: 'trains', label: '🚆 TRAINS', icon: '🚆', source: 'transport', note: 'Model trains on routes; LIVE only where a real feed is wired, else SIMULATED' },
  { id: 'flights', label: '✈️ FLIGHTS', icon: '✈️', source: 'transport', note: 'Model planes; live positions keyless where wired, fares NOT_CONNECTED + official links' },
  { id: 'rivers', label: '🏞️ RIVERS', icon: '🏞️', source: 'catalog', note: 'Great rivers of the world, DISCOVERED' },
  { id: 'lakes', label: '💧 LAKES', icon: '💧', source: 'catalog', note: 'Great lakes, DISCOVERED' },
  { id: 'mountains', label: '⛰️ MOUNTAINS', icon: '⛰️', source: 'catalog', note: 'Great mountains/ranges, DISCOVERED' },
  { id: 'forests', label: '🌲 FORESTS', icon: '🌲', source: 'catalog', note: 'Great forests, DISCOVERED' },
  { id: 'deserts', label: '🏜️ DESERTS', icon: '🏜️', source: 'catalog', note: 'Great deserts, DISCOVERED' },
  { id: 'islands', label: '🏝️ ISLANDS', icon: '🏝️', source: 'catalog', note: 'Great islands, DISCOVERED' },
  { id: 'countries', label: '🌍 COUNTRIES', icon: '🌍', source: 'catalog', note: 'Countries (capital centres), DISCOVERED' },
  { id: 'states', label: '🗺️ STATES', icon: '🗺️', source: 'catalog', note: 'US states (capital centres), DISCOVERED' },
];
export const gpsCategory = (id: GpsFilter): GpsCategory =>
  GPS_CATEGORIES.find((c) => c.id === id) ?? GPS_CATEGORIES[0];

export interface CatalogPlace {
  name: string; lat: number; lon: number; detail: string;
}
const P = (name: string, lat: number, lon: number, detail: string): CatalogPlace =>
  ({ name, lat, lon, detail: `${detail} · DISCOVERED` });

export const MAJOR_CITIES: CatalogPlace[] = [
  P('New York City', 40.71, -74.01, 'USA'), P('Los Angeles', 34.05, -118.24, 'USA'),
  P('Chicago', 41.88, -87.63, 'USA'), P('Houston', 29.76, -95.37, 'USA'),
  P('Miami', 25.76, -80.19, 'USA'), P('Atlanta', 33.75, -84.39, 'USA'),
  P('Toronto', 43.65, -79.38, 'Canada'), P('Mexico City', 19.43, -99.13, 'Mexico'),
  P('São Paulo', -23.55, -46.63, 'Brazil'), P('Buenos Aires', -34.6, -58.38, 'Argentina'),
  P('London', 51.51, -0.13, 'United Kingdom'), P('Paris', 48.86, 2.35, 'France'),
  P('Berlin', 52.52, 13.4, 'Germany'), P('Madrid', 40.42, -3.7, 'Spain'),
  P('Rome', 41.9, 12.5, 'Italy'), P('Lagos', 6.52, 3.37, 'Nigeria'),
  P('Cairo', 30.04, 31.24, 'Egypt'), P('Johannesburg', -26.2, 28.05, 'South Africa'),
  P('Nairobi', -1.29, 36.82, 'Kenya'), P('Dubai', 25.2, 55.27, 'UAE'),
  P('Mumbai', 19.08, 72.88, 'India'), P('Delhi', 28.61, 77.21, 'India'),
  P('Singapore', 1.35, 103.82, 'Singapore'), P('Hong Kong', 22.32, 114.17, 'China'),
  P('Shanghai', 31.23, 121.47, 'China'), P('Beijing', 39.9, 116.4, 'China'),
  P('Tokyo', 35.68, 139.69, 'Japan'), P('Seoul', 37.57, 126.98, 'South Korea'),
  P('Sydney', -33.87, 151.21, 'Australia'), P('Auckland', -36.85, 174.76, 'New Zealand'),
];
export const RIVERS: CatalogPlace[] = [
  P('Nile River', 26.8, 30.8, 'Africa — longest river'), P('Amazon River', -3.1, -60, 'South America'),
  P('Mississippi River', 38, -90.2, 'USA'), P('Hudson River', 41.7, -73.95, 'New York, USA'),
  P('Colorado River', 36.1, -112.1, 'USA'), P('Rio Grande', 29.3, -104.5, 'USA/Mexico'),
  P('Danube River', 44.4, 26.1, 'Europe'),
  P('Rhine River', 50.9, 6.96, 'Europe'), P('Volga River', 56.8, 44, 'Russia'),
  P('Yangtze River', 30.6, 114.3, 'China'), P('Ganges River', 25.3, 83, 'India'),
  P('Mekong River', 15, 105.8, 'Southeast Asia'), P('Congo River', -1, 23, 'Africa'),
  P('Zambezi River', -17.9, 25.85, 'Africa — Victoria Falls'),
];
export const LAKES: CatalogPlace[] = [
  P('Lake Superior', 47.7, -87.5, 'USA/Canada — largest freshwater'), P('Lake Michigan', 44, -87, 'USA'),
  P('Lake Erie', 42.2, -81, 'USA/Canada'), P('Lake Ontario', 43.6, -77.9, 'USA/Canada'),
  P('Great Salt Lake', 41.2, -112.5, 'Utah, USA'), P('Lake Tahoe', 39.1, -120, 'California/Nevada, USA'),
  P('Lake Victoria', -1, 33, 'Africa'), P('Lake Tanganyika', -6, 29.5, 'Africa'),
  P('Lake Baikal', 53.5, 108, 'Russia — deepest'), P('Caspian Sea', 42, 51, 'Asia/Europe'),
  P('Lake Titicaca', -15.8, -69.3, 'Peru/Bolivia'), P('Dead Sea', 31.5, 35.55, 'Israel/Jordan'),
];
export const MOUNTAINS: CatalogPlace[] = [
  P('Mount Everest', 27.99, 86.93, 'Himalayas, Nepal — highest'), P('Kilimanjaro', -3.07, 37.35, 'Tanzania'),
  P('Mont Blanc', 45.83, 6.86, 'Alps, France/Italy'), P('Matterhorn', 45.98, 7.66, 'Alps, Switzerland'),
  P('Denali', 63.07, -151, 'Alaska, USA'), P('Mount Whitney', 36.58, -118.29, 'California, USA'),
  P('Pikes Peak', 38.84, -105.04, 'Colorado, USA'), P('Mount Fuji', 35.36, 138.73, 'Japan'),
  P('Aconcagua', -32.65, -70.01, 'Andes, Argentina'), P('Atlas Mountains', 31.1, -7.9, 'Morocco'),
  P('Rocky Mountains', 43.7, -110.8, 'North America'), P('Appalachian Mountains', 37, -80.5, 'Eastern USA'),
];
export const FORESTS: CatalogPlace[] = [
  P('Amazon Rainforest', -3.5, -62, 'South America'), P('Congo Basin Forest', 0, 23, 'Africa'),
  P('Boreal Forest (Taiga)', 58, 95, 'Russia'), P('Black Forest', 48.3, 8.2, 'Germany'),
  P('Redwood Forest', 41.3, -124, 'California, USA'), P('Olympic Rainforest', 47.8, -123.7, 'Washington, USA'),
  P('Great Smoky Mountains Forest', 35.6, -83.5, 'Tennessee, USA'), P('Daintree Rainforest', -16.2, 145.4, 'Australia'),
  P('Borneo Rainforest', 1, 114, 'Malaysia/Indonesia'), P('Madagascar Forests', -19, 47, 'Madagascar'),
];
export const DESERTS: CatalogPlace[] = [
  P('Sahara Desert', 23, 12, 'Africa — largest hot desert'), P('Arabian Desert', 22, 45, 'Middle East'),
  P('Gobi Desert', 42.5, 103, 'Mongolia/China'), P('Kalahari Desert', -24, 22, 'Southern Africa'),
  P('Namib Desert', -24.7, 15.3, 'Namibia'), P('Atacama Desert', -23.5, -69.2, 'Chile — driest'),
  P('Mojave Desert', 35.2, -115.5, 'California, USA'), P('Sonoran Desert', 32, -113, 'USA/Mexico'),
  P('Great Victoria Desert', -29.2, 125.5, 'Australia'), P('Antarctic Desert', -82, 55, 'Antarctica — largest desert'),
];
export const ISLANDS: CatalogPlace[] = [
  P('Greenland', 72, -40, 'Largest island'), P('Madagascar', -19, 47, 'Africa'),
  P('Borneo', 1, 114, 'Southeast Asia'), P('Sumatra', 0, 102, 'Indonesia'),
  P('Honshu (Japan)', 37, 138.5, 'Japan'), P('Great Britain', 54, -2.5, 'United Kingdom'),
  P('Iceland', 65, -19, 'North Atlantic'), P('Cuba', 21.5, -78, 'Caribbean'),
  P('Hispaniola', 19, -71, 'Haiti/Dominican Republic'), P('Jamaica', 18.1, -77.3, 'Caribbean'),
  P('Puerto Rico', 18.2, -66.45, 'Caribbean, USA'), P('Hawaii (Big Island)', 19.6, -155.5, 'USA'),
  P('New Guinea', -5, 141, 'Pacific'), P('New Zealand (South Island)', -43.6, 170.5, 'New Zealand'),
];
export const COUNTRIES: CatalogPlace[] = [
  P('USA (Washington DC)', 38.9, -77.04, 'United States'), P('Canada (Ottawa)', 45.42, -75.7, 'Canada'),
  P('Mexico (Mexico City)', 19.43, -99.13, 'Mexico'), P('Brazil (Brasília)', -15.79, -47.88, 'Brazil'),
  P('United Kingdom (London)', 51.51, -0.13, 'UK'), P('France (Paris)', 48.86, 2.35, 'France'),
  P('Germany (Berlin)', 52.52, 13.4, 'Germany'), P('Spain (Madrid)', 40.42, -3.7, 'Spain'),
  P('Italy (Rome)', 41.9, 12.5, 'Italy'), P('Nigeria (Abuja)', 9.06, 7.49, 'Nigeria'),
  P('Egypt (Cairo)', 30.04, 31.24, 'Egypt'), P('South Africa (Pretoria)', -25.75, 28.19, 'South Africa'),
  P('Kenya (Nairobi)', -1.29, 36.82, 'Kenya'), P('Ghana (Accra)', 5.6, -0.19, 'Ghana'),
  P('Jamaica (Kingston)', 17.97, -76.79, 'Jamaica'), P('Haiti (Port-au-Prince)', 18.54, -72.34, 'Haiti'),
  P('India (New Delhi)', 28.61, 77.21, 'India'), P('China (Beijing)', 39.9, 116.4, 'China'),
  P('Japan (Tokyo)', 35.68, 139.69, 'Japan'), P('Australia (Canberra)', -35.28, 149.13, 'Australia'),
];
export const STATES: CatalogPlace[] = [
  ['Alabama', 32.38, -86.3], ['Alaska', 58.3, -134.42], ['Arizona', 33.45, -112.07],
  ['Arkansas', 34.75, -92.29], ['California', 38.58, -121.49], ['Colorado', 39.74, -104.99],
  ['Connecticut', 41.76, -72.68], ['Delaware', 39.16, -75.52], ['Florida', 30.44, -84.28],
  ['Georgia', 33.75, -84.39], ['Hawaii', 21.31, -157.86], ['Idaho', 43.62, -116.21],
  ['Illinois', 39.78, -89.65], ['Indiana', 39.77, -86.16], ['Iowa', 41.59, -93.62],
  ['Kansas', 39.05, -95.68], ['Kentucky', 38.2, -84.87], ['Louisiana', 30.45, -91.15],
  ['Maine', 44.31, -69.78], ['Maryland', 38.98, -76.49], ['Massachusetts', 42.36, -71.06],
  ['Michigan', 42.73, -84.56], ['Minnesota', 44.95, -93.09], ['Mississippi', 32.3, -90.18],
  ['Missouri', 38.58, -92.17], ['Montana', 46.59, -112.04], ['Nebraska', 40.81, -96.7],
  ['Nevada', 39.16, -119.77], ['New Hampshire', 43.21, -71.54], ['New Jersey', 40.22, -74.76],
  ['New Mexico', 35.69, -105.94], ['New York', 42.65, -73.76], ['North Carolina', 35.78, -78.64],
  ['North Dakota', 46.81, -100.78], ['Ohio', 39.96, -83], ['Oklahoma', 35.47, -97.52],
  ['Oregon', 44.94, -123.04], ['Pennsylvania', 40.27, -76.88], ['Rhode Island', 41.82, -71.41],
  ['South Carolina', 34, -81.03], ['South Dakota', 44.37, -100.35], ['Tennessee', 36.16, -86.78],
  ['Texas', 30.27, -97.74], ['Utah', 40.76, -111.89], ['Vermont', 44.26, -72.58],
  ['Virginia', 37.54, -77.44], ['Washington', 47.04, -122.9], ['West Virginia', 38.35, -81.63],
  ['Wisconsin', 43.07, -89.4], ['Wyoming', 41.14, -104.82],
].map(([n, la, lo]) => P(`${n} (capital)`, la as number, lo as number, 'US state'));

export const CATALOGS: Partial<Record<GpsFilter, CatalogPlace[]>> = {
  cities: MAJOR_CITIES, rivers: RIVERS, lakes: LAKES, mountains: MOUNTAINS,
  forests: FORESTS, deserts: DESERTS, islands: ISLANDS,
  countries: COUNTRIES, states: STATES,
};

/* Official listing/booking search links (owner tap; no scraping,
 * prices live on the official site — in-app price NO_DATA). */
export const listingLinks = (kind: 'houses' | 'land' | 'stays', place: string):
  Array<{ label: string; url: string }> => {
  const q = encodeURIComponent(place);
  if (kind === 'houses') return [
    { label: '🏠 Zillow — houses for sale', url: `https://www.zillow.com/homes/for_sale/${q}_rb/` },
    { label: '🏠 Realtor.com — houses for sale', url: `https://www.realtor.com/realestateandhomes-search/${q}` },
    { label: '🏠 Redfin — houses for sale', url: `https://www.redfin.com/` },
    { label: '🛏️ Airbnb — BnB stays', url: `https://www.airbnb.com/s/${q}/homes` },
    { label: '🛏️ Vrbo — vacation homes', url: `https://www.vrbo.com/search?destination=${q}` },
  ];
  if (kind === 'land') return [
    { label: '🌄 LandWatch — land for sale', url: `https://www.landwatch.com/land` },
    { label: '🌄 Land.com — land for sale', url: `https://www.land.com/` },
    { label: '🌄 Zillow — lots/land', url: `https://www.zillow.com/homes/for_sale/${q}_rb/` },
  ];
  return [
    { label: '🏨 Booking.com — hotels/stays', url: `https://www.booking.com/searchresults.html?ss=${q}` },
    { label: '🛏️ Airbnb — BnB stays', url: `https://www.airbnb.com/s/${q}/homes` },
    { label: '🏕️ Hipcamp — cabins/campsites', url: `https://www.hipcamp.com/en-US/search?location=${q}` },
    { label: '🏕️ Recreation.gov — campsites', url: 'https://www.recreation.gov/' },
  ];
};

/* Invest/join research catalog (DISCOVERED, prepare-only): gas +
 * EV networks people can join/invest in to build more — owner
 * approves any step, no guarantee, verify terms on official. */
export const INVEST_JOIN: CatalogPlace[] = [
  P('ChargePoint — EV network host program', 37.39, -121.97, 'Join/invest research: host EV chargers · DISCOVERED, verify official terms'),
  P('EVgo — charging host/partner', 34.05, -118.24, 'Join/invest research: EV charging sites · DISCOVERED, verify official terms'),
  P('Tesla Supercharger host inquiry', 30.27, -97.74, 'Join/invest research: host Superchargers · DISCOVERED, verify official terms'),
  P('Blink Charging — host program', 25.76, -80.19, 'Join/invest research: host EV chargers · DISCOVERED, verify official terms'),
];

/* Model transport routes: authored corridors between real cities.
 * Movement is SIMULATED schedule animation unless a live feed
 * fetch succeeds in-app (flights adsb.lol probe; label LIVE only
 * then, with timestamp). Fares NOT_CONNECTED + official links. */
export interface ModelRoute {
  id: string; name: string; from: CatalogPlace; to: CatalogPlace;
  official: string; periodSec: number;
}
const R = (id: string, name: string, a: [string, number, number],
  b: [string, number, number], official: string, periodSec: number): ModelRoute => ({
  id, name, official, periodSec,
  from: P(a[0], a[1], a[2], name), to: P(b[0], b[1], b[2], name),
});
export const TRAIN_ROUTES: ModelRoute[] = [
  R('amtrak-nec', 'Amtrak Northeast Corridor', ['Boston', 42.35, -71.06], ['Washington DC', 38.9, -77.04], 'https://www.amtrak.com/', 90),
  R('amtrak-lsl', 'Amtrak Lake Shore Limited', ['New York City', 40.71, -74.01], ['Chicago', 41.88, -87.63], 'https://www.amtrak.com/', 140),
  R('amtrak-zephyr', 'Amtrak California Zephyr', ['Chicago', 41.88, -87.63], ['San Francisco', 37.77, -122.42], 'https://www.amtrak.com/', 180),
  R('amtrak-starlight', 'Amtrak Coast Starlight', ['Seattle', 47.61, -122.33], ['Los Angeles', 34.05, -118.24], 'https://www.amtrak.com/', 150),
  R('amtrak-silver', 'Amtrak Silver Meteor', ['New York City', 40.71, -74.01], ['Miami', 25.76, -80.19], 'https://www.amtrak.com/', 160),
  R('eurostar', 'Eurostar London–Paris', ['London', 51.51, -0.13], ['Paris', 48.86, 2.35], 'https://www.eurostar.com/', 70),
  R('shinkansen', 'Shinkansen Tokyo–Osaka', ['Tokyo', 35.68, 139.69], ['Osaka', 34.69, 135.5], 'https://www.japanrailpass.net/', 80),
];
export const FLIGHT_ROUTES: ModelRoute[] = [
  R('jfk-lhr', 'New York JFK → London', ['New York JFK', 40.64, -73.78], ['London', 51.47, -0.45], 'https://www.google.com/travel/flights', 120),
  R('jfk-lax', 'New York JFK → Los Angeles', ['New York JFK', 40.64, -73.78], ['Los Angeles', 33.94, -118.41], 'https://www.google.com/travel/flights', 110),
  R('atl-mia', 'Atlanta → Miami', ['Atlanta', 33.64, -84.43], ['Miami', 25.79, -80.29], 'https://www.google.com/travel/flights', 70),
  R('ord-dfw', 'Chicago → Dallas', ['Chicago', 41.97, -87.91], ['Dallas', 32.9, -97.04], 'https://www.google.com/travel/flights', 80),
  R('lhr-dxb', 'London → Dubai', ['London', 51.47, -0.45], ['Dubai', 25.25, 55.36], 'https://www.google.com/travel/flights', 130),
  R('sin-hnd', 'Singapore → Tokyo', ['Singapore', 1.36, 103.99], ['Tokyo', 35.55, 139.78], 'https://www.google.com/travel/flights', 140),
  R('jfk-mbj', 'New York JFK → Jamaica', ['New York JFK', 40.64, -73.78], ['Montego Bay, Jamaica', 18.5, -77.91], 'https://www.google.com/travel/flights', 90),
];
/** Position along a route at time t (ping-pong), SIMULATED. */
export function routePosition(route: ModelRoute, tSec: number, phase = 0):
  { lat: number; lon: number; heading: number } {
  const cycle = ((tSec / route.periodSec + phase) % 2 + 2) % 2;
  const f = cycle <= 1 ? cycle : 2 - cycle;
  const lat = route.from.lat + (route.to.lat - route.from.lat) * f;
  const lon = route.from.lon + (route.to.lon - route.from.lon) * f;
  const dLat = (route.to.lat - route.from.lat) * (cycle <= 1 ? 1 : -1);
  const dLon = (route.to.lon - route.from.lon) * (cycle <= 1 ? 1 : -1);
  return { lat, lon, heading: (Math.atan2(dLon, dLat) * 180) / Math.PI };
}

/* Owner home records (app records only, device-local). */
export interface HomeRecord { label: string; lat: number; lon: number; phone?: string }
export const MY_HOMES_KEY = 'mti6_my_homes_v1';
export const FAMILY_HOMES_KEY = 'mti6_family_homes_v1';
export function loadHomes(key: string): HomeRecord[] {
  try {
    const rows = JSON.parse(localStorage.getItem(key) ?? '[]') as HomeRecord[];
    return Array.isArray(rows)
      ? rows.filter((r) => typeof r?.lat === 'number' && typeof r?.lon === 'number')
      : [];
  } catch { return []; }
}
export function saveHome(key: string, home: HomeRecord): HomeRecord[] {
  const next = [...loadHomes(key).filter((h) => h.label !== home.label), home].slice(-50);
  try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* full/blocked */ }
  return next;
}
