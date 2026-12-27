export const UNIVERSAL_CAN_EXECUTE = false as const;
export const UNIVERSAL_HIERARCHY = ['CATEGORY','SUBCATEGORY','CAPABILITY','PROVIDERS','CONNECTIONS','DATA','STAR/TRIBE ASSIGNMENT','HEALTH','FALLBACK'] as const;
export const UNIVERSAL_ENVIRONMENTS = [
 {id:'REAL',label:'Real platform',detail:'STAR/bots/servers'},
 {id:'DATA',label:'Real-world data',detail:'geo/weather/transport'},
 {id:'SIM',label:"Yahawah's World simulation",detail:'Fictional pedestrians, moves, gauges, dialogue, missions'},
] as const;
export type UniversalType='API'|'WIRELESS'|'SOCKET'|'RPC'|'FEED'|'DATASET'|'LIBRARY'|'SERVER'|'PROTOCOL'|'DEVICE';
export type UniversalAccess='F'|'R'|'P'|'O'|'D';
export type UniversalStatus='L'|'C'|'V'|'N'|'G'|'E';
export const ACCESS_LABELS:Record<string,string>={F:'FREE/NO KEY',R:'REGISTRATION/KEY',P:'PAID/RESTRICTED',O:'OPEN SOURCE',D:'DEVICE PERMISSION'};
export const STATUS_LABELS:Record<string,string>={L:'KEYLESS LIVE',C:'LOCAL',V:'DISCOVERED',N:'NOT CONNECTED',G:'OWNER GATED',E:'REFERENCE'};
const TRIBES=['JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'];
const F=(
'Wi-Fi^WIRELESS^D^E^Android Wi-Fi/OpenWrt^settings -> NO_DATA^discovery|management|Direct/Aware|hotspot|RTT indoor|bandwidth|routers|security|diagnostics|config backup~'+
'Cellular^WIRELESS^D^E^Android Telephony/carrier^Wi-Fi -> NO_DATA^4G LTE|5G|signal|SIM/eSIM|roaming|dual-SIM|usage|handover|latency|alerts~'+
'5G carrier^API^R^G^GSMA/CAMARA^device APIs -> NO_DATA^number verify|SIM swap|device ID|reachability|roaming|location verify|geofencing|QoD|QoS profiles|edge~'+
'Bluetooth^WIRELESS^D^E^Android/Web Bluetooth^wired/USB -> NO_DATA^pairing|BLE scan|GATT|LE Audio|HID|MIDI|beacons|battery|multi|history~'+
'GPS/GNSS^DEVICE^D^C^Geolocation/GeoJSON^game position -> NO_DATA^GPS/Galileo/GLONASS/BeiDou|accuracy|geocoding|boundaries|routes|terrain|geofencing|offline|markers|virtual pos~'+
'NFC/UWB^WIRELESS^D^E^Android NFC/UWB^QR/manual entry -> NO_DATA^tag read|tag write|NDEF|reader|ranging|direction|nearby|files|pairing|permissions~'+
'Browser/PWA^LIBRARY^O^C^Web APIs^feature-detect -> text fallback -> NO_DATA^Fetch|WebSocket|SSE|SW|Push|IndexedDB|media|speech|Gamepad|auth/crypto~'+
'WebSockets^SOCKET^O^L^WSS/Durable Objects/Socket.IO^SSE -> NO_DATA^gateway|presence|topics|heartbeat|reconnect|acks|sequence|dedupe|rate limit|health~'+
'Bot messaging^PROTOCOL^O^N^NATS/RabbitMQ/Redis/MQTT^local queue -> NO_DATA^registration|assign|priority|acks|heartbeat|leases|checkpoint|retries|DLQ|auditing~'+
'Smart home/IoT^DEVICE^D^N^Matter/Thread/Home Assistant^manual control -> NO_DATA^lighting|climate|appliances|ESP32/Raspberry Pi|power|telemetry|battery|firmware|maintenance|e-stop~'+
'LoRaWAN^WIRELESS^R^N^Things Stack/ChirpStack^local gateway -> NO_DATA^gateway|activation|uplinks|downlinks|telemetry|battery|link stats|coverage|alerts|diagnostics~'+
'Satellite/earth^DATASET^F^L^NASA/CelesTrak/USGS/Copernicus^stale-labelled cache -> NO_DATA^imagery|temperature|vegetation|land|water|snow/cloud|terrain|urban|timestamps|licensing~'+
'Aviation^FEED^F^V^FAA/NOAA/OpenSky^airport reference -> NO_DATA^airports|runways|airspace|charts|METAR|TAF|SIGMET/AIRMET|visibility/wind|history|freshness~'+
'Maritime^FEED^F^L^NOAA tides/NDBC^coastal reference -> NO_DATA^tides|currents|buoys|wave height|water temp|forecasts|ports|depth|warnings|vessels~'+
'Traffic/transport^FEED^F^L^CityBikes/GTFS/NYC DOT/MTA^cached map -> NO_DATA^congestion|closures|incidents|alerts|transit|ferries|bikes|parking|bridges|roads~'+
'Voice/audio^API^F^C^speech/Audio/WebRTC^text always -> NO_DATA^synthesis|recognize|transcribe|regional|dialogue|ambience|spatial|mixing|mic|a11y~'+
'Monitoring^LIBRARY^O^V^Prometheus/Grafana/OTel/Uptime Kuma^manual health check -> NO_DATA^CPU/mem|latency|errors|queues|restarts|outages|backup|failover|recovery|dashboards~'+
'Private net/security^PROTOCOL^O^N^WireGuard/Tailscale/CF Tunnel^HTTPS+auth -> NO_DATA^VPN|passkeys|sessions|permissions|signed cmds|rate limit|audit|pause|secrets|incidents~'+
'VPS/24-7 compute^SERVER^P^G^OVH/Hetzner/DO/Vultr/Oracle/Railway/Render^simulated failover -> NO_DATA^gateway role|DB role|bots role|standby|backup|monitoring|snapshots|firewall|regions|billing~'+
'STAR/Tribes^API^O^C^STAR bus/routers^local brain -> NO_DATA^commands|voice/text|approvals|bot assign|monitoring|cancellation|verification|fallback|security|reports~'+
'World Engine^DATASET^F^L^OSM/Overture/Census/USGS/MapLibre^cached geography -> NO_DATA^places|boundaries|roads|terrain|businesses|weather|events|satellite|windows|freshness~'+
'Free Roam^LIBRARY^O^C^local game modules^offline simulation -> NO_DATA^characters|fighting|combos|equipment|remap|companions|pedestrians|vehicles/traffic|gauges|missions~'+
'Living towns^LIBRARY^O^C^Town Studio + Census^reality labels -> NO_DATA^structure|pedestrians|traffic|weather|voices|reality|hybrid|custom|inheritance|presets~'+
'Crypto research^RPC^F^L^Public RPC/DexScreener/DefiLlama^fallback RPC -> NO_DATA^networks|DEX/lending|bridges|RPC|WS|assets|risk|freshness|costs|simulation~'
).split('~').filter(r=>r.includes('^')).map(r=>r.split('^')) as unknown as [string,UniversalType,UniversalAccess,UniversalStatus,string,string,string][];
export interface UniversalEntry{id:string;family:string;subcategory:string;type:UniversalType;access:UniversalAccess;status:UniversalStatus;providers:string;fallback:string;assignment:string;starCommand:string}
export const UNIVERSAL_FAMILIES=F.map(f=>f[0]);
export const UNIVERSAL_ENTRIES:UniversalEntry[]=F.flatMap((f,fi)=>f[6].split('|').map((sub,si)=>({
 id:`UC${fi+1}-${si+1}`,family:f[0],subcategory:sub,type:f[1],access:f[2],status:f[3],
 providers:f[4],fallback:f[5],assignment:`STAR->${TRIBES[fi%12]} ${f[3]==='L'?'measured':f[3]==='C'?'device':'UNMEAS.'}`,
 starCommand:`STAR ${sub}`,
})));
export const UNIVERSAL_FILTERS=['ALL','FREE','NO CARD','NO KEY','OPEN SOURCE','CONNECTED','BACKUP READY'] as const;
export function selectUniversal(filter='ALL',family='All',q=''){
 const s=q.toLowerCase();
 return UNIVERSAL_ENTRIES.filter(e=>(family==='All'||e.family===family)
  &&(filter==='ALL'||(filter==='FREE'&&(e.access==='F'||e.access==='O'))
   ||(filter==='NO CARD'&&e.access!=='P')||(filter==='NO KEY'&&e.access==='F')
   ||(filter==='OPEN SOURCE'&&e.access==='O')
   ||(filter==='CONNECTED'&&(e.status==='L'||e.status==='C'))
   ||(filter==='BACKUP READY'&&e.fallback.includes('->')))
  &&(!s||`${e.family} ${e.subcategory} ${e.providers} ${e.type}`.toLowerCase().includes(s)));
}
export function searchUniversalEncyclopedia(q:string){return selectUniversal('ALL','All',q);}
export function parseStarUniversalCommand(text:string){
 const s=text.toLowerCase().replace(/^star[, ]*/,'');
 if(/not connected|disconnected/.test(s))return{action:'LIST_NOT_CONNECTED',count:UNIVERSAL_ENTRIES.filter(e=>e.status==='N'||e.status==='G').length};
 if(/free|no key|no card/.test(s))return{action:'FILTER_FREE',count:selectUniversal('FREE').length};
 if(/backup|fallback/.test(s))return{action:'FILTER_BACKUP',count:selectUniversal('BACKUP READY').length};
 const hit=UNIVERSAL_ENTRIES.find(e=>s.includes(e.family.toLowerCase().split(' ')[0])&&s.includes(e.subcategory.toLowerCase().split(' ')[0]));
 return hit?{action:'OPEN_ENTRY',id:hit.id,fallback:hit.fallback}:{action:'NO_MATCH',id:null,fallback:'NO_DATA — ask STAR to list the 24 families'};
}
export const DISCOVERY_CATEGORIES=['free','no-card','no-key','open-source','self-hosted','cloud','VPS','WebSocket','RPC','datasets','geography','voice','wireless','device SDKs','security','monitoring','backup','storage','AI','replacements'];
export const DISCOVERY_STEPS=['official docs','capabilities','connection type','auth requirements','free-tier check','card check','license check','devices/regions','limits','alternatives','source+date','propose (owner rules)'];
export interface DiscoveryCandidate{name:string;family:string;source:string;status:'CANDIDATE';truthState:'UNVERIFIED';gaps:string[];nextAction:string;createsAccount:false;createsKey:false}
export function proposeProvider(name:string,family:string,source=''):DiscoveryCandidate{
 return{name,family,source:source||'NO_DATA — official docs not yet recorded',status:'CANDIDATE',truthState:'UNVERIFIED',
  gaps:['free-tier/card terms unverified','limits unverified','license unverified'],nextAction:'verify official docs, then owner ruling before any sign-up',
  createsAccount:false,createsKey:false};
}
export const WIRELESS_KEYLESS_WIRED=[
 {name:'Geolocation',route:'D'},
 {name:'speech (synthesis/recognize)',route:'D'},
 {name:'media (mic/camera)',route:'D'},
 {name:'Gamepad API',route:'D'},
 {name:'Network/Permissions',route:'D'},
 {name:'SW + Push (local)',route:'D'},
 {name:'Open-Meteo',route:'F'},
 {name:'NWS alerts',route:'F'},
 {name:'NOAA tides/space',route:'F'},
 {name:'USGS/NASA EONET',route:'F'},
 {name:'CelesTrak/ISS',route:'F'},
 {name:'CityBikes/OSM',route:'F'},
 {name:'Exchange WebSockets',route:'F'},
 {name:'Public RPCs 15/21',route:'F'},
];
export const WIRELESS_SIGNUP_QUEUE=[
 {name:'Cloudflare free'},
 {name:'CoinGecko Demo'},
 {name:'Etherscan keys'},
 {name:'Helius'},
 {name:'Alchemy/Infura'},
 {name:'Finnhub free'},
 {name:'Alpha Vantage/Twelve'},
 {name:'GitHub token'},
 {name:'OpenWeatherMap rotate'},
 {name:'GSMA/CAMARA'},
 {name:'VPS (later)'},
];
export function universalCounts(){
 const by=(k:(e:UniversalEntry)=>string)=>UNIVERSAL_ENTRIES.reduce<Record<string,number>>((a,e)=>{a[k(e)]=(a[k(e)]??0)+1;return a;},{});
 return{families:UNIVERSAL_FAMILIES.length,entries:UNIVERSAL_ENTRIES.length,byStatus:by(e=>e.status),byAccess:by(e=>e.access),
  keylessWired:WIRELESS_KEYLESS_WIRED.length,signupQueue:WIRELESS_SIGNUP_QUEUE.length};
}
export function validateUniversal(){
 const e:string[]=[];
 if(UNIVERSAL_FAMILIES.length!==24)e.push('24families');
 if(new Set(UNIVERSAL_ENTRIES.map(x=>x.id)).size!==UNIVERSAL_ENTRIES.length)e.push('unique');
 if(UNIVERSAL_ENTRIES.some(x=>!x.providers||!x.fallback.includes('NO_DATA')||!x.starCommand||!x.assignment))e.push('fields');
 if(DISCOVERY_CATEGORIES.length!==20||DISCOVERY_STEPS.length!==12)e.push('discovery');
 const p=proposeProvider('X','Y'); if(p.createsAccount||p.createsKey||p.truthState!=='UNVERIFIED')e.push('discovery-honesty');
 if(UNIVERSAL_ENTRIES.some(x=>x.status==='L'&&x.access==='P'))e.push('live-paid');
 return e;
}

export const KEYLESS_CATALOGS=[
 {area:'RPC keyless',items:'15 chains/21 endpoints',route:'F'},
 {area:'RPC sign-up',items:'Alchemy Infura QuickNode Ankr dRPC Helius',route:'SIGNUP_QUEUE'},
 {area:'Sockets keyless',items:'Kraken Coinbase BinanceUS Bitstamp Hyperliquid mempool',route:'F'},
 {area:'Socket tech',items:'WSS SSE Socket.IO NATS MQTT gRPC WebRTC',route:'O'},
 {area:'Device/browser tech',items:'Fetch SW Push IDBv3 Geo media Speech Gamepad BT/NFC',route:'D'},
 {area:'Data keyless',items:'32 keyless feeds',route:'F'},
 {area:'GitHub keyless',items:'Public reads, Pages, Actions; PR #1 held',route:'F'},
 {area:'GitHub token queue',items:'Limits, private, dispatch, Dependabot',route:'SIGNUP_QUEUE'},
];
