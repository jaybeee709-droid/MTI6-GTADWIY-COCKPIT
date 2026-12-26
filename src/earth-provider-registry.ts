/* Master Markets Globe blueprint (owner Dec 26 02:05 EST):
 * one Earth engine, World/Markets/Game views, provider registry
 * with full fields, honest connection states and transit labels.
 * NAMING: "Connection Guardian" here is connection control only.
 * The Guardian news API signup (queue first) is a different thing
 * and keeps its name/order unless the owner rules a rename. */
export type ConnectionState =
  | 'NOT_CONNECTED' | 'KEY_REQUIRED' | 'APPROVAL_REQUIRED' | 'CONNECTING'
  | 'LIVE' | 'DELAYED' | 'STALE' | 'OFFLINE' | 'RATE_LIMITED'
  | 'RESTRICTED' | 'ERROR';
export type TransitLabel =
  | 'LIVE POSITION' | 'PREDICTED' | 'SCHEDULED' | 'ESTIMATED' | 'UNAVAILABLE';

export interface EarthProvider {
  provider: string; category: string; url: string; endpoint: string;
  auth: string; keyless: boolean; cost: string; coverage: string;
  dataType: string; refresh: string; license: string;
  permissions: string; status: ConnectionState; layers: string[];
  fallback: string;
}

const P = (p: EarthProvider): EarthProvider => p;

export const EARTH_PROVIDERS: EarthProvider[] = [
  P({ provider: 'Esri World Imagery', category: 'Satellite imagery', url: 'https://server.arcgisonline.com', endpoint: '/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', auth: 'none', keyless: true, cost: 'free with attribution', coverage: 'global', dataType: 'dated satellite tiles', refresh: 'dated, not live', license: 'Esri/Maxar/Earthstar attribution', permissions: 'display only', status: 'DELAYED', layers: ['satellite'], fallback: 'NASA GIBS' }),
  P({ provider: 'NASA GIBS GOES-East GeoColor', category: 'Near-live Earth', url: 'https://gibs.earthdata.nasa.gov', endpoint: '/wmts/epsg3857/best/GOES-East_ABI_GeoColor/default/default/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png', auth: 'none', keyless: true, cost: 'free', coverage: 'Americas', dataType: 'near-live satellite image', refresh: '~10 min', license: 'NASA public', permissions: 'display', status: 'DELAYED', layers: ['near-live', 'weather'], fallback: 'Esri World Imagery' }),
  P({ provider: 'OpenStreetMap', category: 'Streets', url: 'https://tile.openstreetmap.org', endpoint: '/{z}/{x}/{y}.png', auth: 'none', keyless: true, cost: 'free, tile policy', coverage: 'global', dataType: 'street tiles', refresh: 'dated', license: 'ODbL, © OpenStreetMap contributors', permissions: 'display with attribution', status: 'DELAYED', layers: ['streets'], fallback: 'Natural Earth landmask' }),
  P({ provider: 'Natural Earth (vendored)', category: 'Landmask', url: 'in-repo js/data/world-map.js', endpoint: 'local', auth: 'none', keyless: true, cost: 'free', coverage: 'global', dataType: 'country polygons', refresh: 'static', license: 'public domain', permissions: 'full', status: 'LIVE', layers: ['land'], fallback: 'fallback ellipses' }),
  P({ provider: 'adsb.lol', category: 'Flights', url: 'https://api.adsb.lol', endpoint: '/v2/point/{lat}/{lon}/{nm}', auth: 'none', keyless: true, cost: 'free personal', coverage: 'global receivers', dataType: 'live aircraft positions', refresh: 'seconds', license: 'personal use', permissions: 'display', status: 'LIVE', layers: ['planes'], fallback: 'adsb.fi / OpenSky' }),
  P({ provider: 'OpenSky Network', category: 'Flights', url: 'https://opensky-network.org', endpoint: '/api/states/all', auth: 'anonymous limited / account', keyless: true, cost: 'free anonymous limited', coverage: 'global', dataType: 'aircraft states', refresh: '10s anonymous limited', license: 'research/personal terms', permissions: 'display', status: 'RATE_LIMITED', layers: ['planes'], fallback: 'adsb.lol' }),
  P({ provider: 'WhereTheISS', category: 'Satellites', url: 'https://api.wheretheiss.at', endpoint: '/v1/satellites/25544', auth: 'none', keyless: true, cost: 'free', coverage: 'ISS', dataType: 'live ISS position', refresh: 'seconds', license: 'free API', permissions: 'display', status: 'LIVE', layers: ['iss', 'satellites'], fallback: 'CelesTrak TLE propagated' }),
  P({ provider: 'Digitraffic AIS (Finland)', category: 'Ships', url: 'https://meri.digitraffic.fi', endpoint: 'MQTT/REST AIS', auth: 'none', keyless: true, cost: 'free', coverage: 'Baltic/Finland', dataType: 'live ship positions', refresh: 'seconds', license: 'CC BY 4.0 Fintraffic', permissions: 'display', status: 'LIVE', layers: ['ships'], fallback: 'NO_DATA elsewhere' }),
  P({ provider: 'AISStream', category: 'Ships', url: 'https://aisstream.io', endpoint: 'WebSocket AIS', auth: 'API key', keyless: false, cost: 'free tier was key-gated', coverage: 'global', dataType: 'live ship positions', refresh: 'seconds', license: 'provider terms', permissions: 'do not foundation', status: 'RESTRICTED', layers: ['ships'], fallback: 'Digitraffic / NO_DATA' }),
  P({ provider: 'MTA GTFS-RT', category: 'Transit NYC', url: 'https://api-endpoint.mta.info', endpoint: 'GTFS-RT feeds', auth: 'keyless feeds published', keyless: true, cost: 'free', coverage: 'NYC subway/bus', dataType: 'vehicle positions/trip updates', refresh: '~30s', license: 'MTA terms', permissions: 'display, label predicted vs live', status: 'NOT_CONNECTED', layers: ['traffic', 'transit'], fallback: 'SCHEDULED GTFS' }),
  P({ provider: 'NWS api.weather.gov', category: 'Weather', url: 'https://api.weather.gov', endpoint: '/points/{lat},{lon}', auth: 'none, User-Agent', keyless: true, cost: 'free', coverage: 'USA', dataType: 'forecast/alerts', refresh: 'hourly/alerts', license: 'public domain', permissions: 'display', status: 'NOT_CONNECTED', layers: ['weather'], fallback: 'Open-Meteo keyless' }),
  P({ provider: 'NYC Open Data (Socrata)', category: 'City data', url: 'https://data.cityofnewyork.us', endpoint: '/resource/{dataset}.json', auth: 'none / app token optional', keyless: true, cost: 'free', coverage: 'NYC', dataType: 'traffic/cameras/city datasets', refresh: 'dataset dependent', license: 'NYC open data terms', permissions: 'display', status: 'NOT_CONNECTED', layers: ['traffic', 'cameras'], fallback: '511NY approval queue' }),
  P({ provider: '511NY', category: 'Traffic NY', url: 'https://511ny.org', endpoint: 'developer API', auth: 'approval/application', keyless: false, cost: 'free if approved', coverage: 'New York State', dataType: 'traffic/cameras/incidents', refresh: 'minutes', license: '511NY terms', permissions: 'application submitted — do not re-apply', status: 'APPROVAL_REQUIRED', layers: ['traffic', 'cameras'], fallback: 'NYC Open Data / DOT catalogs' }),
  P({ provider: 'Cesium ion', category: '3D Earth', url: 'https://ion.cesium.com', endpoint: '3D tiles/imagery', auth: 'owner token, one Community account', keyless: false, cost: 'free Community quota, step down never charge', coverage: 'global', dataType: '3D Earth', refresh: 'dated/streamed', license: 'Cesium ion terms', permissions: 'Ultra tap-only', status: 'KEY_REQUIRED', layers: ['3d-globe', '3d-city'], fallback: 'Esri/GIBS/OSM keyless' }),
];

export const CONNECTION_GUARDIAN_NOTE =
  'Connection Guardian = connection control for Earth providers. Guardian news API signup is separate and stays first in the signup queue.';
