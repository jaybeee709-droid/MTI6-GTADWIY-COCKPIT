/* Wireless / sockets / RPC / HTTPS / satellites / live movement
 * (owner Dec 25 19:38-19:52 EST "make sure this is excellent").
 * Every endpoint below was live-probed Dec 25, 2026 EST by lane
 * workers (evidence in lane registry docs). Keyless browser-direct
 * only; tap-to-fetch/connect, never auto; LIVE only after a real
 * answer with timestamp, else NO_DATA/ERROR. Observation only,
 * CAN_EXECUTE=false, no signing, no keys in code/chat/memory.
 * Counts are per category, never summed into one blur. */
export interface TapFeed { id: string; label: string; cat: string; url: string;
  note: string; pick: (j: any) => string | null }
const s = (v: unknown) => v == null ? null : String(v).slice(0, 160);
export const WIRELESS_FEEDS: TapFeed[] = [
  { id:'iss', label:'🛰️ ISS live position', cat:'Satellites', url:'https://api.wheretheiss.at/v1/satellites/25544', note:'wheretheiss.at keyless', pick:j=>j?.latitude!=null?`ISS ${Number(j.latitude).toFixed(2)}, ${Number(j.longitude).toFixed(2)} · ${Math.round(j.altitude)} km · ${Math.round(j.velocity)} km/h`:null },
  { id:'swpc', label:'☀️ Space weather scales', cat:'Wireless', url:'https://services.swpc.noaa.gov/products/noaa-scales.json', note:'NOAA SWPC keyless', pick:j=>{const k=Object.keys(j??{})[0];return k?`NOAA scales ${k}: ${s(JSON.stringify(j[k]).slice(0,120))}`:null} },
  { id:'radio', label:'📻 Radio Browser stations', cat:'Wireless', url:'https://de1.api.radio-browser.info/json/stations/topvote/5', note:'Radio Browser public domain', pick:j=>Array.isArray(j)?j.map((x:any)=>x.name).join(' · '):null },
  { id:'somafm', label:'🎧 SomaFM channels', cat:'Wireless', url:'https://somafm.com/channels.json', note:'SomaFM keyless', pick:j=>Array.isArray(j?.channels)?`${j.channels.length} channels · ${j.channels.slice(0,4).map((c:any)=>c.title).join(' · ')}`:null },
  { id:'meshtastic', label:'📡 Meshtastic hardware', cat:'Wireless', url:'https://api.meshtastic.org/resource/deviceHardware', note:'Meshtastic catalogue keyless', pick:j=>Array.isArray(j)?`${j.length} devices catalogued`:null },
  { id:'ais-fi', label:'🚢 Ships AIS Finland', cat:'Movement', url:'https://meri.digitraffic.fi/api/ais/v1/locations', note:'Digitraffic CC BY, gzip', pick:j=>Array.isArray(j?.features)?`${j.features.length} vessels reporting (Finland AIS)`:null },
  { id:'trains-fi', label:'🚆 Trains GPS Finland', cat:'Movement', url:'https://rata.digitraffic.fi/api/v1/train-locations/latest/', note:'Digitraffic CC BY real GPS', pick:j=>Array.isArray(j)?`${j.length} trains with GPS fixes`:null },
  { id:'mbta', label:'🚇 MBTA vehicles Boston', cat:'Movement', url:'https://api-v3.mbta.com/vehicles?page[limit]=5', note:'MBTA keyless 20/min', pick:j=>Array.isArray(j?.data)?`${j.data.length} vehicles sampled · route ${s(j.data[0]?.relationships?.route?.data?.id)}`:null },
  { id:'rainviewer', label:'🌧️ Rain radar frames', cat:'Movement', url:'https://api.rainviewer.com/public/weather-maps.json', note:'RainViewer keyless radar', pick:j=>Array.isArray(j?.radar?.past)?`${j.radar.past.length} radar frames, latest ${new Date(j.radar.past.at(-1).time*1000).toLocaleTimeString()}`:null },
  { id:'citybikes', label:'🚲 CityBikes networks', cat:'Movement', url:'https://api.citybik.es/v2/networks', note:'CityBikes keyless', pick:j=>Array.isArray(j?.networks)?`${j.networks.length} bike networks worldwide`:null },
  { id:'emsc', label:'🌍 EMSC earthquakes', cat:'HTTPS', url:'https://www.seismicportal.eu/fdsnws/event/1/query?format=json&limit=3&orderby=time', note:'EMSC keyless', pick:j=>Array.isArray(j?.features)?j.features.map((f:any)=>`M${f.properties?.mag} ${s(f.properties?.flynn_region)}`).join(' · '):null },
  { id:'bmkg', label:'🌍 BMKG quake Indonesia', cat:'HTTPS', url:'https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json', note:'BMKG keyless', pick:j=>j?.Infogempa?.gempa?`M${j.Infogempa.gempa.Magnitude} ${s(j.Infogempa.gempa.Wilayah)}`:null },
  { id:'nbp', label:'💱 NBP FX table', cat:'HTTPS', url:'https://api.nbp.pl/api/exchangerates/tables/A/?format=json', note:'NBP keyless FX', pick:j=>Array.isArray(j?.[0]?.rates)?`${j[0].rates.length} currencies · ${j[0].effectiveDate}`:null },
  { id:'ecb', label:'💱 ECB euro FX', cat:'HTTPS', url:'https://api.frankfurter.dev/v1/latest?base=EUR', note:'Frankfurter/ECB keyless', pick:j=>j?.rates?`EUR→USD ${j.rates.USD} · ${j.date}`:null },
  { id:'hn', label:'📰 Hacker News top', cat:'HTTPS', url:'https://hacker-news.firebaseio.com/v0/topstories.json', note:'HN Algolia/Firebase keyless', pick:j=>Array.isArray(j)?`${j.length} top stories queued`:null },
  { id:'wiki', label:'📚 Wikimedia featured', cat:'HTTPS', url:'https://api.wikimedia.org/feed/v1/wikipedia/en/featured/{date}', note:'Wikimedia keyless', pick:j=>s(j?.tfa?.titles?.normalized) },
  { id:'zippo', label:'📍 Zippopotam Bronx 10451', cat:'HTTPS', url:'https://api.zippopotam.us/us/10451', note:'Zippopotam keyless', pick:j=>s(j?.places?.[0]?.['place name']) },
  { id:'geocode', label:'🗺️ Open-Meteo geocoding', cat:'HTTPS', url:'https://geocoding-api.open-meteo.com/v1/search?name=Bronx&count=3', note:'Open-Meteo keyless', pick:j=>Array.isArray(j?.results)?j.results.map((r:any)=>`${r.name}, ${r.admin1??''}`).join(' · '):null },
  { id:'treasury-yields', label:'🏛️ Treasury avg interest rates', cat:'Bonds', url:'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates?sort=-record_date&page[size]=5', note:'Treasury Fiscal Data keyless', pick:j=>Array.isArray(j?.data)?j.data.map((x:any)=>`${x.security_desc} ${x.avg_interest_rate_amt}% (${x.record_date})`).join(' · '):null },
  { id:'treasury-auctions', label:'🏛️ Treasury auctions', cat:'Bonds', url:'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/od/auctions_query?sort=-auction_date&page[size]=5&fields=auction_date,security_type,security_term,high_yield', note:'Treasury Fiscal Data keyless', pick:j=>Array.isArray(j?.data)?j.data.map((x:any)=>`${x.auction_date} ${x.security_term} ${x.security_type}${x.high_yield&&x.high_yield!=='null'?` yield ${x.high_yield}%`:''}`).join(' · '):null },
  { id:'ecb-sdmx', label:'💶 ECB SDMX EUR/USD', cat:'Forex', url:'https://data-api.ecb.europa.eu/service/data/EXR/D.USD.EUR.SP00.A?format=jsondata&lastNObservations=1', note:'ECB Data Portal SDMX keyless', pick:j=>{const ser=j?.dataSets?.[0]?.series;const k=ser&&Object.keys(ser)[0];const v=k&&ser[k]?.observations?.['0']?.[0];return v!=null?`EUR/USD reference ${v} (ECB SDMX)`:null} },
  { id:'ecb-rates', label:'💱 Forex rates USD base', cat:'Forex', url:'https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,JPY,CAD,AUD', note:'Frankfurter/ECB rates keyless', pick:j=>j?.rates?`USD→EUR ${j.rates.EUR} GBP ${j.rates.GBP} JPY ${j.rates.JPY} · ${j.date}`:null },
  { id:'lanova', label:'🛡️ LanovaCrypto token safety scan', cat:'Security', url:'https://lanovacrypto.com/api/v1/scan/summary', note:'Verdict by LanovaCrypto · keyless, PASS is not safe', pick:j=>j?.scanned_at?`Scan ${j.scanned_at} · freshness ${j.freshness??'UNKNOWN'} · PASS is not a guarantee`:null },
  { id:'metamask-phishing', label:'🎣 MetaMask phishing list', cat:'Security', url:'https://raw.githubusercontent.com/MetaMask/eth-phishing-detect/main/src/config.json', note:'eth-phishing-detect keyless', pick:j=>Array.isArray(j?.blacklist)?`${j.blacklist.length} blacklisted domains (MetaMask list)`:null },
  { id:'scamsniffer', label:'🎣 ScamSniffer blacklist', cat:'Security', url:'https://raw.githubusercontent.com/scamsniffer/scam-database/main/blacklist/domains.json', note:'ScamSniffer keyless', pick:j=>Array.isArray(j)?`${j.length} scam domains (ScamSniffer)`:null },
  { id:'cisa-kev', label:'🚨 CISA known exploited vulns', cat:'Security', url:'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json', note:'CISA KEV keyless (large feed)', pick:j=>j?.count?`${j.count} known exploited vulnerabilities · catalog ${j.catalogVersion}`:null },
];

export async function tapFeed(f: TapFeed, fetchFn: typeof fetch = fetch) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 12000);
  try {
    const r = await fetchFn(f.url.replace('{date}', new Date().toISOString().slice(0,10).split('-').join('/')), { signal: ctl.signal, headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const v = f.pick(await r.json());
    return v ? { state: 'LIVE' as const, value: v, at: new Date().toISOString() }
      : { state: 'NO_DATA' as const, value: 'Answered empty — NO_DATA, not guessed', at: new Date().toISOString() };
  } catch (e) {
    return { state: 'ERROR' as const, value: `Fetch failed (${e instanceof Error ? e.message : 'unknown'}) — NO_DATA`, at: null };
  } finally { clearTimeout(t); }
}
/* RPC legs: 3+ distinct operators per core chain, probed Dec 25.
 * Read-only eth_blockNumber/getSlot, sequential fallback. */
export const RPC_LEGS: Record<string, string[]> = {
  Ethereum: ['https://ethereum-rpc.publicnode.com','https://eth.drpc.org','https://cloudflare-eth.com','https://1rpc.io/eth'],
  Base: ['https://base-rpc.publicnode.com','https://base.drpc.org','https://mainnet.base.org','https://1rpc.io/base'],
  Arbitrum: ['https://arbitrum-one-rpc.publicnode.com','https://arbitrum.drpc.org','https://arb1.arbitrum.io/rpc','https://1rpc.io/arb'],
  Optimism: ['https://optimism-rpc.publicnode.com','https://optimism.drpc.org','https://mainnet.optimism.io','https://1rpc.io/op'],
  Polygon: ['https://polygon-bor-rpc.publicnode.com','https://polygon.drpc.org','https://1rpc.io/matic'],
  BNB: ['https://bsc-rpc.publicnode.com','https://bsc.drpc.org','https://bsc-dataseed.binance.org','https://1rpc.io/bnb'],
  Avalanche: ['https://avalanche-c-chain-rpc.publicnode.com','https://avalanche.drpc.org','https://api.avax.network/ext/bc/C/rpc'],
  Solana: ['https://solana-rpc.publicnode.com'],
  Linea: ['https://linea-rpc.publicnode.com','https://rpc.linea.build'],
  Celo: ['https://celo-rpc.publicnode.com','https://forno.celo.org'],
  zkSync: ['https://mainnet.era.zksync.io'],
  Mantle: ['https://rpc.mantle.xyz'],
  Gnosis: ['https://rpc.gnosischain.com'],
  Scroll: ['https://rpc.scroll.io'],
};
export async function rpcHead(chain: string, fetchFn: typeof fetch = fetch) {
  for (const url of RPC_LEGS[chain] ?? []) {
    try {
      const r = await fetchFn(url, { method: 'POST', signal: AbortSignal.timeout(10000), headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: chain === 'Solana' ? 'getSlot' : 'eth_blockNumber', params: [] }) });
      if (!r.ok) continue;
      const j = await r.json();
      const h = chain === 'Solana' ? j?.result : parseInt(j?.result, 16);
      if (Number.isFinite(h)) return { state: 'LIVE' as const, value: `${chain} head ${h.toLocaleString()} via ${new URL(url).host}`, at: new Date().toISOString() };
    } catch { /* next leg */ }
  }
  return { state: 'ERROR' as const, value: `${chain}: all legs failed — NO_DATA`, at: null };
}
/* Satellites A-Z categories (CelesTrak groups; gateway-cached TLE
 * owed — browsers must not poll CelesTrak per its policy). */
export const SATELLITE_CATEGORIES = [
  'Amateur / CubeSat','Beidou GNSS','Communications GEO','Earth Observation',
  'Galileo GNSS','GLONASS GNSS','GPS GNSS','Iridium / Globalstar','Last 30 Days',
  'Military / Radar (public)','OneWeb','SARSAT / TDRSS','Science','Starlink',
  'Stations (ISS etc)','Visual','Weather GEO','Weather LEO',
] as const;
export const SATELLITE_PROVIDERS = [
  ['wheretheiss.at','ISS position+TLE keyless LIVE','WIRED'],
  ['NASA GIBS GOES-East/West','GeoColor imagery NEAR-LIVE dated','WIRED'],
  ['NOAA SWPC','GOES X-ray + scales keyless','WIRED'],
  ['SatNOGS','2,900 sats DB, gateway owed (no CORS)','CATALOG'],
  ['CelesTrak','TLE groups, gateway 2h cache owed','CATALOG'],
  ['N2YO','Positions/passes, free key owner tap','SIGNUP'],
  ['Space-Track','Catalog account owner tap','SIGNUP'],
] as const;
/* Live-movement layers: shared toggles every mode (One Map). */
export type MovementTruth = 'LIVE'|'NEAR_LIVE'|'PROPAGATED'|'PREDICTED'|'SIMULATED'|'NO_DATA'|'NOT_CONNECTED';
export interface MovementLayer { id: string; label: string; source: string; truth: MovementTruth }
export const MOVEMENT_LAYERS: MovementLayer[] = [
  { id:'planes', label:'✈️ Planes', source:'adsb.lol gateway', truth:'LIVE' },
  { id:'trains', label:'🚆 Trains', source:'Digitraffic GPS + model routes', truth:'LIVE' },
  { id:'ships', label:'🚢 Ships AIS', source:'Digitraffic AIS Finland', truth:'LIVE' },
  { id:'satellites', label:'🛰️ Satellites', source:'ISS live + catalog', truth:'PROPAGATED' },
  { id:'cameras', label:'📹 Cameras', source:'Public camera catalog', truth:'NEAR_LIVE' },
  { id:'radar', label:'🌧️ Weather radar', source:'RainViewer frames', truth:'NEAR_LIVE' },
  { id:'transit', label:'🚇 Transit', source:'MBTA vehicles', truth:'LIVE' },
  { id:'bikes', label:'🚲 Bikes', source:'CityBikes/GBFS', truth:'LIVE' },
  { id:'quakes', label:'🌍 Quakes', source:'USGS/EMSC/BMKG', truth:'LIVE' },
  { id:'iss', label:'🛰️ ISS', source:'wheretheiss.at', truth:'LIVE' },
];
/* Signup-together queue: owner taps personal/terms/register,
 * Muse preps non-personal fields. Keys never in chat/memory. */
export interface SignupItem { name: string; unlocks: string; url: string; status: string; gate: string }
export const SIGNUP_QUEUE: SignupItem[] = [
  ['Guardian','News API — already registered, paste key + TEST LIVE','https://open-platform.theguardian.com/access/','FINISH FIRST'],
  ['NASA','api.nasa.gov key + TEST LIVE','https://api.nasa.gov/','FREE NO CARD'],
  ['NYT','News API key + TEST LIVE','https://developer.nytimes.com/','FREE NO CARD'],
  ['YouTube','Data API key + TEST LIVE','https://console.cloud.google.com/','FREE NO CARD'],
  ['GeoNames','Places A-Z (enable free web services tap)','https://www.geonames.org/login','FREE NO CARD'],
  ['OpenChargeMap','EV charging worldwide','https://openchargemap.org/site/develop/api','FREE NO CARD'],
  ['NREL/NLR','EV + energy data','https://developer.nlr.gov/signup/','FREE NO CARD'],
  ['NPS','National parks','https://www.nps.gov/subjects/developer/','FREE NO CARD'],
  ['RIDB','Recreation campsites','https://ridb.recreation.gov/','FREE NO CARD'],
  ['EIA','Energy prices','https://www.eia.gov/opendata/','FREE NO CARD'],
  ['Windy','Webcams everywhere','https://api.windy.com/','FREE NO CARD'],
  ['Geoapify','Geocoding/places','https://www.geoapify.com/','FREE NO CARD'],
  ['Transitland','Transit feeds','https://www.transit.land/','FREE NON-COMMERCIAL'],
  ['OpenSky','Flights OAuth2 id+secret','https://opensky-network.org/','FREE NO CARD'],
  ['Travelpayouts','Cached fares (affiliate terms tap)','https://www.travelpayouts.com/','AFFILIATE'],
  ['AirLabs','Flights — waitlist only','https://airlabs.co/','WAITLIST'],
  ['Yelp','SKIP — trial then paid, do not start','https://www.yelp.com/developers','SKIP PAID'],
  ['Alchemy','Multi-chain RPC (never tap upgrade)','https://www.alchemy.com/','FREE NO CARD'],
  ['Helius','Solana RPC redundancy','https://www.helius.dev/','FREE NO CARD'],
  ['N2YO','Satellite positions/passes','https://www.n2yo.com/api/','FREE NO CARD'],
  ['Space-Track','Satellite catalog account','https://www.space-track.org/','FREE ACCOUNT'],
  ['AISStream','Global ships AIS key','https://aisstream.io/','FREE NO CARD'],
].map(([name, unlocks, url, status]) => ({ name, unlocks, url, status,
  gate: status.includes('SKIP') ? 'SKIP — do not start'
    : name === 'Travelpayouts' ? 'AFFILIATE TERMS — owner ruling before tap'
    : name === 'Space-Track' ? 'IDENTITY FIELDS — may fail email-only, stop if it asks more'
    : name === 'YouTube' ? 'GOOGLE ACCOUNT + CLOUD PROJECT — existing account tap'
    : 'EMAIL-ONLY OR STOP — if it asks card/ID, it is over' }));
export const wirelessLiveCounts = () => ({
  feeds: WIRELESS_FEEDS.length,
  rpcChains: Object.keys(RPC_LEGS).length,
  rpcLegs: Object.values(RPC_LEGS).reduce((a, b) => a + b.length, 0),
  satelliteCategories: SATELLITE_CATEGORIES.length,
  movementLayers: MOVEMENT_LAYERS.length,
  signupQueue: SIGNUP_QUEUE.length,
});
export function validateWirelessLive(): string[] {
  const e: string[] = [];
  if (WIRELESS_FEEDS.length !== 26) e.push('feeds-26');
  if (!WIRELESS_FEEDS.every(f => f.url.startsWith('https://'))) e.push('https-only');
  if (Object.values(RPC_LEGS).some(l => l.length < 1)) e.push('rpc-legs');
  if (JSON.stringify(RPC_LEGS).includes('polygon-rpc.com')) e.push('dead-polygon-leg');
  if (JSON.stringify(RPC_LEGS).includes('api.mainnet-beta.solana.com')) e.push('dead-solana-leg');
  if (!SIGNUP_QUEUE.every(q => q.gate.length > 0)) e.push('signup-gate');
  if (MOVEMENT_LAYERS.length !== 10) e.push('movement-10');
  if (SIGNUP_QUEUE.length !== 22) e.push('signup-22');
  if (SIGNUP_QUEUE[0].name !== 'Guardian') e.push('guardian-first');
  return e;
}
