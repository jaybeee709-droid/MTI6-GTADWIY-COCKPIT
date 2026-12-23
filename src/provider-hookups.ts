/* Provider hookups (owner Dec 22 2026: add named free providers
 * + cameras/traffic list, all hookup types). One denominator:
 * rows below. Status is registry truth, never LIVE: a feed is
 * LIVE only after a real timestamped fetch in its own panel.
 * JPEG still = NEAR-LIVE STILL + timestamp, never LIVE VIDEO.
 * No keys fetched, no signups, no scraping past logins. */
export const HOOKUP_CATS = ['SATELLITE','WIRELESS','RPC','HTTPS','CAMERAS','TRAFFIC'] as const;
export type HookupCat = typeof HOOKUP_CATS[number];
export const HOOKUP_TYPES = [
  'REST JSON/XML','GeoJSON/WZDx','GTFS + GTFS-RT protobuf','GBFS JSON',
  'JPEG still <img>','HLS/MP4/MJPEG video','XYZ/WMTS/WMS tiles',
  'RSS/KML/ArcGIS/Socrata','Embed/link-out','WebSocket','MQTT','Gateway proxy',
] as const;
export const HOOKUP_ACCESS: Record<string,string> = {
  K:'KEYLESS', F:'FREE KEY — owner tap', L:'LINK-OUT', X:'AVOID — card/paid', B:'BLOCKED',
};
export const HOOKUP_STATUS: Record<string,string> = {
  W:'WIRED', C:'CATALOG · NOT_CONNECTED', Q:'OWNER QUEUE', A:'AVOID', B:'BLOCKED',
};
/* [name, cat, hookup, access, status, note] */
type Row = readonly [string, HookupCat, string, string, string, string];
const R: Row[] = [
  // SATELLITE — near-live weather sats only; streets are dated photos
  ['NASA GIBS GOES/Himawari','SATELLITE','XYZ/WMTS/WMS tiles','K','W','10-min GeoColor loops ~1km/px, clouds not streets'],
  ['NOAA NESDIS STAR','SATELLITE','REST JSON/XML','K','C','fresher GOES images, credit CIRA/NOAA'],
  ['NOAA nowCOAST','SATELLITE','XYZ/WMTS/WMS tiles','K','C','WMS weather/radar layers'],
  ['EUMETView Meteosat','SATELLITE','XYZ/WMTS/WMS tiles','K','C','Europe/Africa 10-min, check <1h licence'],
  ['EOX Sentinel-2 2016','SATELLITE','XYZ/WMTS/WMS tiles','K','C','10m dated mosaic CC BY, never LIVE'],
  ['Copernicus Sentinel-2','SATELLITE','REST JSON/XML','F','Q','10m, 10k req/mo no card, key via proxy'],
  ['USGS Landsat','SATELLITE','REST JSON/XML','F','Q','30m archive, dated'],
  ['Planet/SkyWatch/UP42','SATELLITE','REST JSON/XML','X','A','paid/trial traps'],
  // WIRELESS
  ['BeaconDB','WIRELESS','REST JSON/XML','K','C','WiFi/cell/BLE location, MLS successor'],
  ['OpenWiFiMap','WIRELESS','REST JSON/XML','K','C','EU free networks'],
  ['Meshtastic MQTT','WIRELESS','MQTT','K','C','LoRa mesh public broker'],
  ['Open Waters AIS','WIRELESS','WebSocket','K','C','ships wss stream; aisstream dies Dec 31 2026'],
  ['adsb.lol aircraft','WIRELESS','REST JSON/XML','K','W','wired live-local/globe, relay for CORS'],
  ['OpenCelliD','WIRELESS','REST JSON/XML','F','Q','cell towers 1000/day CC BY-SA'],
  ['WiGLE','WIRELESS','REST JSON/XML','F','Q','WiFi/BT search, small quota'],
  ['LocationIQ','WIRELESS','REST JSON/XML','F','Q','geocoding 5000/day, keyed seam'],
  ['The Things Network','WIRELESS','MQTT','F','Q','LoRaWAN community'],
  ['aprs.fi','WIRELESS','REST JSON/XML','F','Q','ham/APRS, attribution'],
  ['Google/HERE geolocation','WIRELESS','REST JSON/XML','X','A','card required'],
  // RPC
  ['PublicNode','RPC','REST JSON/XML','K','W','78 chains, WS keyless, wired'],
  ['dRPC','RPC','REST JSON/XML','K','W','120+ EVM chains, wired'],
  ['Pocket/Grove','RPC','REST JSON/XML','K','C','60+ chains 2000 req/min/IP'],
  ['Tenderly public RPC','RPC','REST JSON/XML','K','C','public endpoints'],
  ['BlockPI public','RPC','WebSocket','K','C','70+ networks WS'],
  ['Alchemy','RPC','WebSocket','F','Q','30M CU/mo, gateway seam, owner tap'],
  ['Helius','RPC','WebSocket','F','Q','Solana 1M credits/mo, keyed seam'],
  ['Infura','RPC','WebSocket','F','Q','3M credits/day, verify no-card'],
  ['Chainstack','RPC','WebSocket','F','Q','3M RU/mo'],
  ['Ankr','RPC','REST JSON/XML','F','Q','key required, probed'],
  ['QuickNode','RPC','REST JSON/XML','X','A','1-month trial only'],
  // HTTPS (already wired/key-boxed — listed, not duplicated)
  ['DefiLlama','HTTPS','REST JSON/XML','K','W','primary, yields endpoint deprecated'],
  ['DexScreener','HTTPS','REST JSON/XML','K','W','300/min'],
  ['GeckoTerminal','HTTPS','REST JSON/XML','K','W','pools/OHLCV'],
  ['Jupiter','HTTPS','REST JSON/XML','K','W','Solana quotes prepare-only'],
  ['GoPlus','HTTPS','REST JSON/XML','K','W','token security'],
  ['Open-Meteo','HTTPS','REST JSON/XML','K','W','weather, non-commercial free'],
  ['GDELT','HTTPS','REST JSON/XML','K','W','news, keyless'],
  ['Photon','HTTPS','REST JSON/XML','K','W','geocoding/reverse'],
  ['USGS quakes/water','HTTPS','GeoJSON/WZDx','K','W','wired globe/local'],
  ['NOAA/NWS alerts','HTTPS','GeoJSON/WZDx','K','W','api.weather.gov keyless'],
  ['CoinGecko Demo','HTTPS','REST JSON/XML','F','Q','key stored Dec 18, verify'],
  ['Guardian','HTTPS','REST JSON/XML','F','Q','key ready, verify/paste owed'],
  ['NASA APIs','HTTPS','REST JSON/XML','F','Q','1000/hr, key box ready'],
  ['NYT','HTTPS','REST JSON/XML','F','Q','500/day, key box ready'],
  ['YouTube Data','HTTPS','REST JSON/XML','F','Q','10k units/day, key box ready'],
  ['Etherscan','HTTPS','REST JSON/XML','F','Q','100k/day signup queue'],
  ['Blockscout','HTTPS','REST JSON/XML','K','W','100+ chains'],
  ['OpenAQ','HTTPS','REST JSON/XML','F','B','pending, do not re-apply, proxy needed'],
  // CAMERAS — stills NEAR-LIVE + timestamp, HLS only LIVE while playing
  ['Caltrans CWWP2 CCTV','CAMERAS','HLS/MP4/MJPEG video','K','W','~3600 stills, 2/3 HLS, gateway wired'],
  ['TfL JamCams','CAMERAS','JPEG still <img>','K','W','~890 still+MP4, 50/min keyless'],
  ['WSDOT cameras','CAMERAS','RSS/KML/ArcGIS/Socrata','K','W','~1700 stills keyless layer'],
  ['Austin traffic cams','CAMERAS','RSS/KML/ArcGIS/Socrata','K','W','~800 Socrata catalog + JPEG'],
  ['Toronto/Ontario 511 cams','CAMERAS','JPEG still <img>','K','W','stills 2-3 min'],
  ['511NY cameras','CAMERAS','HLS/MP4/MJPEG video','F','B','submitted, do not re-apply, 10 calls/60s'],
  ['NYC DOT webcams','CAMERAS','JPEG still <img>','B','B','needs data-sharing agreement, link-out only'],
  ['Windy Webcams','CAMERAS','Embed/link-out','F','W','free tier embed, Pro €9990/yr trap'],
  ['State 511 Travel-IQ family','CAMERAS','HLS/MP4/MJPEG video','F','Q','GA AZ UT ID NV WI LA AK CT FL, own free key each'],
  ['Castle Rock CARS 511','CAMERAS','HLS/MP4/MJPEG video','F','Q','MN IA IN KS NE MA TN free key'],
  ['ODOT TripCheck','CAMERAS','REST JSON/XML','F','W','1000+ cams, free key portal'],
  ['CDOT COtrip','CAMERAS','HLS/MP4/MJPEG video','F','W','~1103 cams'],
  ['EarthCam','CAMERAS','Embed/link-out','L','C','no API, embed needs paid licence'],
  ['SkylineWebcams','CAMERAS','Embed/link-out','L','C','no API, link-out, never scrape HLS'],
  ['YouTube live cams','CAMERAS','Embed/link-out','L','W','official player embed only'],
  // TRAFFIC / TRANSIT
  ['NYC DOT Traffic Speeds','TRAFFIC','RSS/KML/ArcGIS/Socrata','K','W','Socrata i4gi-tjb9 link speeds'],
  ['MTA subway GTFS-RT','TRAFFIC','GTFS + GTFS-RT protobuf','K','C','arrivals/alerts keyless ~30s'],
  ['MTA Bus Time','TRAFFIC','GTFS + GTFS-RT protobuf','F','Q','SIRI+GTFS-RT free key, poll ≥30s'],
  ['511 SF Bay','TRAFFIC','GTFS + GTFS-RT protobuf','F','Q','events+regional GTFS-RT, 60 req/hr'],
  ['Mobility Database','TRAFFIC','GTFS + GTFS-RT protobuf','K','C','6000+ feed catalog, discovery not live'],
  ['GBFS Citi Bike etc','TRAFFIC','GBFS JSON','K','C','1250+ bike systems, ttl ~1min'],
  ['USDOT WZDx registry','TRAFFIC','GeoJSON/WZDx','K','C','work zones 43 feeds, filter dead'],
  ['TomTom Traffic','TRAFFIC','XYZ/WMTS/WMS tiles','F','Q','flow+incidents, free no card, quota governor'],
  ['Transitland','TRAFFIC','REST JSON/XML','F','W','10k queries/mo free, GraphQL paid trap'],
  ['Singapore LTA DataMall','TRAFFIC','REST JSON/XML','F','Q','traffic images/incidents free key'],
  ['UK National Highways','TRAFFIC','REST JSON/XML','F','Q','DATEX II closures/flow free key'],
  ['UK WebTRIS','TRAFFIC','REST JSON/XML','K','C','HISTORICAL ~1mo arrears, never live'],
  ['Google/HERE/Mapbox traffic','TRAFFIC','XYZ/WMTS/WMS tiles','X','A','card on file required'],
  ['INRIX / Waze CCP','TRAFFIC','REST JSON/XML','X','A','enterprise / gov-only'],
];
export interface ProviderHookup { name:string; cat:HookupCat; hookup:string;
  access:string; status:string; note:string }
export const PROVIDER_HOOKUPS: ProviderHookup[] = R.map(
  ([name,cat,hookup,access,status,note]) => ({ name,cat,hookup,access,status,note }));
export const hookupsFor = (cat: HookupCat|'ALL', query = '') => {
  const q = query.trim().toLowerCase();
  return PROVIDER_HOOKUPS.filter(p => (cat==='ALL'||p.cat===cat)
    && (!q || `${p.name} ${p.hookup} ${p.note}`.toLowerCase().includes(q)));
};
export const hookupCounts = () => Object.fromEntries(HOOKUP_CATS.map(
  c => [c, PROVIDER_HOOKUPS.filter(p => p.cat===c).length])) as Record<HookupCat,number>;
export const HOOKUP_RULES = [
  'JPEG still = NEAR-LIVE STILL + timestamp, never LIVE VIDEO',
  'HLS/MP4 = LIVE only while playing',
  'stale >5-10 min = STALE/NO_DATA, never zero',
  'reachable ≠ licensed — unlicensed map backends stay OFF',
  'free key = owner tap, one by one, no card, quota steps down never charges',
  'no tracking people, no face recognition, public cameras only',
] as const;
