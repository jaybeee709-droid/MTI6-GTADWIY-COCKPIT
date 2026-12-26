/* Owner API keys — signup order Guardian→NASA→NYT→YouTube first,
 * then every queued email-only API (owner Dec 25 21:40): free/no-card
 * sign-up is owner's tap, key pasted in Settings only (never chat/
 * code/GitHub), stored this device, removable, tap TEST LIVE real
 * fetch, NO_DATA on failure, never fake LIVE. EMAIL-ONLY OR STOP:
 * if a signup asks card/ID, it is over — mark SKIP, never queue. */
export interface ApiProvider{id:string;name:string;signup:string;note:string;
 gate:string;minLen?:number;headers?:(k:string)=>Record<string,string>;
 body?:string;url:(k:string)=>string;parse:(j:any)=>string;}
const GATE='EMAIL-ONLY OR STOP — if it asks card/ID, it is over';
const titles=(a:any[],f:(x:any)=>string)=>a.map(f).filter(Boolean).slice(0,3).join(' · ');
const anyJson=(j:any)=>j&&typeof j==='object'
 ?Object.keys(j).slice(0,4).join(', '):'';
const P=(id:string,name:string,signup:string,note:string,
 url:(k:string)=>string,parse:(j:any)=>string=anyJson,
 extra:Partial<ApiProvider>={}):ApiProvider=>
 ({id,name,signup,note,gate:GATE,url,parse,...extra});
export const API_PROVIDERS:ApiProvider[]=[
 P('guardian','Guardian news','https://open-platform.theguardian.com/',
  'registered Dec 22, key created Dec 24 — paste + TEST LIVE first, free no card',
  k=>`https://content.guardianapis.com/search?page-size=3&api-key=${encodeURIComponent(k)}`,
  j=>titles(j?.response?.results??[],x=>x?.webTitle??'')),
 P('nasa','NASA api.nasa.gov','https://api.nasa.gov/','free key, no card',
  k=>`https://api.nasa.gov/planetary/apod?api_key=${encodeURIComponent(k)}`,
  j=>j?.title?`${j.title} (${j.date??''})`:''),
 P('nyt','NYT news','https://developer.nytimes.com/','free key, no card',
  k=>`https://api.nytimes.com/svc/topstories/v2/home.json?api-key=${encodeURIComponent(k)}`,
  j=>titles(j?.results??[],x=>x?.title??'')),
 P('youtube','YouTube Data API','https://console.cloud.google.com/',
  'free quota, no card — restrict key to this site',
  k=>`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=3&q=world%20news&key=${encodeURIComponent(k)}`,
  j=>titles(j?.items??[],x=>x?.snippet?.title??''),
  {gate:'GOOGLE ACCOUNT + CLOUD PROJECT — existing account tap, no card'}),
 P('mapricot','Mapricot geocoding/places','https://mapricot.com/',
  'email-only free key, no card, 250k req/30 days',
  k=>`https://api.mapricot.com/geocode?q=Bronx&key=${encodeURIComponent(k)}`),
 P('sparcero','Sparcero EU/UK stocks','https://sparcero.com/apis/eu-uk-exchanges',
  'email-only free key, no card, 15-min delayed labelled DELAYED',
  k=>`https://api.sparcero.com/v1/exchanges?key=${encodeURIComponent(k)}`),
 P('openchargemap','OpenChargeMap EV','https://openchargemap.org/site/develop/api',
  'free key, no card',
  k=>`https://api.openchargemap.io/v3/poi/?output=json&maxresults=3&key=${encodeURIComponent(k)}`,
  j=>Array.isArray(j)&&j.length?`${j.length} charging points`:''),
 P('nrel','NREL/NLR energy+EV','https://developer.nlr.gov/signup/',
  'free key, no card',
  k=>`https://developer.nrel.gov/api/alt-fuel-stations/v1.json?limit=3&api_key=${encodeURIComponent(k)}`,
  j=>j?.total_results!=null?`${j.total_results} stations`:''),
 P('geonames','GeoNames places username','https://www.geonames.org/login',
  'free username (not a key), no card — enable free web services',
  k=>`https://secure.geonames.org/searchJSON?q=Bronx&maxRows=3&username=${encodeURIComponent(k)}`,
  j=>titles(j?.geonames??[],x=>x?.name??''),{minLen:3}),
 P('geoapify','Geoapify geocoding/places','https://www.geoapify.com/',
  'free key, no card, 3k credits/day',
  k=>`https://api.geoapify.com/v1/geocode/search?text=Bronx&limit=3&apiKey=${encodeURIComponent(k)}`,
  j=>titles(j?.features??[],x=>x?.properties?.formatted??'')),
 P('twelvedata','TwelveData stocks','https://twelvedata.com/',
  'free key, no card, 800 credits/day',
  k=>`https://api.twelvedata.com/quote?symbol=SPY&apikey=${encodeURIComponent(k)}`,
  j=>j?.symbol?`${j.symbol} ${j.close??'NO_DATA'}`:''),
 P('coingecko','CoinGecko Demo','https://www.coingecko.com/en/api',
  'free demo key, no card, ~10k calls/mo',
  ()=>'https://api.coingecko.com/api/v3/ping',
  j=>j?.gecko_says??'',
  {headers:k=>({'x-cg-demo-api-key':k})}),
 P('transitland','Transitland transit','https://www.transit.land/',
  'free key, no card, non-commercial',
  k=>`https://transit.land/api/v2/rest/feeds?limit=3&apikey=${encodeURIComponent(k)}`,
  j=>Array.isArray(j?.feeds)?`${j.feeds.length} feeds`:''),
 P('airlabs','AirLabs flights','https://airlabs.co/',
  'free key, no card, 1k/mo — waitlist first',
  k=>`https://airlabs.co/api/v9/ping?api_key=${encodeURIComponent(k)}`),
 P('windy','Windy Webcams','https://api.windy.com/',
  'free key, no card, stills NEAR-LIVE never LIVE VIDEO',
  ()=>'https://api.windy.com/webcams/api/v3/webcams?limit=3',
  j=>Array.isArray(j?.webcams)?`${j.webcams.length} webcams`:'',
  {headers:k=>({'x-windy-api-key':k})}),
 P('eia','EIA energy prices','https://www.eia.gov/opendata/',
  'free key, no card',
  k=>`https://api.eia.gov/v2/petroleum/pri/gnd/data/?frequency=weekly&data[0]=value&length=3&api_key=${encodeURIComponent(k)}`,
  j=>Array.isArray(j?.response?.data)?`${j.response.data.length} price rows`:''),
 P('nps','NPS national parks','https://www.nps.gov/subjects/developer/',
  'free key, no card',
  k=>`https://developer.nps.gov/api/v1/parks?limit=3&api_key=${encodeURIComponent(k)}`,
  j=>titles(j?.data??[],x=>x?.fullName??'')),
 P('ridb','RIDB recreation/campsites','https://ridb.recreation.gov/',
  'free key, no card',
  ()=>'https://ridb.recreation.gov/api/v1/facilities?limit=3',
  j=>Array.isArray(j?.RECDATA)?`${j.RECDATA.length} facilities`:'',
  {headers:k=>({apikey:k})}),
 P('opengeocoding','OpenGeocoding','https://opengeocoding.com/geocoding-api',
  'email-only free key, no card, 50k/mo pauses at cap',
  k=>`https://api.opengeocoding.com/geocode?q=Bronx&key=${encodeURIComponent(k)}`),
 P('apisports','API-SPORTS scores','https://api-sports.io/',
  'free key, no card, 100/day per sport',
  ()=>'https://v3.football.api-sports.io/status',
  j=>j?.response?.account?.firstname?'account live':'',
  {headers:k=>({'x-apisports-key':k})}),
 P('openaq','OpenAQ air quality','https://openaq.org/',
  'free key, no card — verification pending, no second account',
  ()=>'https://api.openaq.org/v3/locations?limit=3',
  j=>Array.isArray(j?.results)?`${j.results.length} stations`:'',
  {headers:k=>({'X-API-Key':k})}),
 P('helius','Helius Solana RPC','https://www.helius.dev/',
  'free key, no card, dashboard signup only never CLI',
  k=>`https://mainnet.helius-rpc.com/?api-key=${encodeURIComponent(k)}`,
  j=>j?.result!=null?`slot ${j.result}`:'',
  {body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getSlot'})}),
 P('alchemy','Alchemy multi-chain RPC','https://www.alchemy.com/',
  'free key, no card — never tap upgrade',
  k=>`https://eth-mainnet.g.alchemy.com/v2/${encodeURIComponent(k)}`,
  j=>j?.result?`block ${parseInt(j.result,16)}`:'',
  {body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_blockNumber',params:[]})}),
 P('n2yo','N2YO satellites','https://www.n2yo.com/api/',
  'free key, no card',
  k=>`https://api.n2yo.com/rest/v1/satellite/positions/25544/40.85/-73.87/0/2/&apiKey=${encodeURIComponent(k)}`,
  j=>j?.info?.satname??''),
 P('gnews','GNews local/world news','https://gnews.io/',
  'email-only free key, no card, ~100/day',
  k=>`https://gnews.io/api/v4/top-headlines?category=general&lang=en&max=3&apikey=${encodeURIComponent(k)}`,
  j=>titles(j?.articles??[],x=>x?.title??'')),
 P('mediastack','MediaStack news','https://mediastack.com/',
  'email-only free key, no card, ~100/mo thin',
  k=>`https://api.mediastack.com/v1/news?access_key=${encodeURIComponent(k)}&limit=3`,
  j=>titles(j?.data??[],x=>x?.title??'')),
 P('aisstream','AISStream ships','https://aisstream.io/',
  'free key, no card — websocket feed, no REST test leg',
  ()=>'https://aisstream.io/',
  ()=>''),
];
const KEY=(id:string)=>`mti6_key_${id}_v1`;
export const loadApiKey=(id:string)=>{try{return localStorage.getItem(KEY(id))??'';}catch{return'';}};
export const saveApiKey=(id:string,k:string)=>{try{k.trim()?localStorage.setItem(KEY(id),k.trim()):localStorage.removeItem(KEY(id));}catch{/*noop*/}};
export const validApiKey=(k:string,minLen=8)=>k.trim().length>=minLen&&!/\s/.test(k.trim());
export type ApiTest={status:'LIVE'|'NO_DATA'|'NOT_CONNECTED'|'ERROR';line:string};
/** Real tap-to-test: LIVE only with parsed provider content. */
export async function testApiProvider(id:string,
 f:typeof fetch=fetch):Promise<ApiTest>{
 const p=API_PROVIDERS.find(x=>x.id===id),k=loadApiKey(id);
 if(!p||!k)return{status:'NOT_CONNECTED',line:'NOT_CONNECTED — paste key first'};
 try{const r=await f(p.url(k),{method:p.body?'POST':'GET',
   headers:{...(p.headers?p.headers(k):{}),
     ...(p.body?{'content-type':'application/json'}:{})},
   ...(p.body?{body:p.body}:{})});
  if(r.status===429)return{status:'ERROR',line:'ERROR 429 — quota hit, step down to fallback, NO_DATA'};
  if(!r.ok)return{status:'ERROR',line:`ERROR ${r.status} — key/quota, NO_DATA`};
  const line=p.parse(await r.json().catch(()=>null));
  return line?{status:'LIVE',line:`✅ LIVE — ${line}`}
   :{status:'NO_DATA',line:'NO_DATA — provider answered empty or no REST test leg'};
 }catch{return{status:'NO_DATA',line:'NO_DATA — network/provider did not answer'};}}
