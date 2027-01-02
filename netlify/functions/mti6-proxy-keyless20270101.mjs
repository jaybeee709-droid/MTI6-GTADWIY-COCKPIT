/* Jan1 2027: 20 keyless legs wired (15K + 5 Jan1).
 * CONFIGURED_UNTESTED gateway legs; Jan1 four CONNECTION_TESTED
 * direct only, CMC 429 FAIL hard stop. No LIVE, execution
 * DISABLED, one upstream call, fixed hosts, bounded rows,
 * absent=null never 0. cdc/rss.feed allowlists server-owned
 * empty = fail closed. ORCAPOT verdict only, list never returned. */
import { createHash } from "node:crypto";
import { envelope, fail, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS, isPrivateOrReservedHost } from "./mti6-proxy-shared.mjs";

export const KEYLESS20270101_ACTIONS = [
  "worldbank.indicator","unesco.indicator","who.indicator","cdc.dataset","gdelt.articles",
  "panoramax.search","overture.catalog","copernicus.stac","digitraffic.trains","wikivoyage.search",
  "celestrak.group","dexscreener.search","geckoterminal.trending","rss.feed","rss.parse",
  "coinmarketcap.keyless","uogw.weather","perilscore.hazard","sofia.gtfs","orcapot.aibot",
];
export const keyless20270101CanExecute = () => false;
const UA = "MTI6-GTADWIY-COCKPIT/1.0 (owner gateway; contact via app)";
const MAX = 3_000_000;
const bad = (s,m)=>fail("INVALID_REQUEST",m,400,s);
const shape=(s)=>fail("UPSTREAM_ERROR",`${s} shape mismatch; NO_DATA.`,502,s);
const done=(source,provider,fields)=>envelope(true,source,{provider,connection:"CONFIGURED_UNTESTED",execution:"DISABLED",...fields},null,200);
const str=(v,max=300)=>typeof v==="string"&&v.trim()?v.trim().slice(0,max):null;
const lim=(v,d,max)=>v===undefined?d:Number.isInteger(v)&&v>=1&&v<=max?v:null;
function scalarRow(x){const o={};if(!isPlainObject(x))return o;
  for(const[k,v]of Object.entries(x).slice(0,24)){
    if(typeof v==="string")o[k]=v.slice(0,300);
    else if(typeof v==="number"&&Number.isFinite(v))o[k]=v;
    else if(typeof v==="boolean"||v===null)o[k]=v;}
  return o;}
/* Lane J 2027-01-01: panoramax/geckoterminal nest the useful
 * fields (properties/attributes) one+ levels down; scalarRow
 * dropped them (Lane A probe: id/type only). Flatten nested
 * plain objects to dotted keys, bounded: <=56 keys/row, depth
 * <=3, strings sliced, absent stays absent, null preserved.
 * Preferred nests first so licence/name/reserve survive the cap
 * ahead of assets/links bulk. Fixture-verified only; dated
 * upstream recheck owed, never LIVE. */
function nestedScalarRow(x){
  const o={};if(!isPlainObject(x))return o;
  const put=(k,v)=>{if(Object.keys(o).length>=56)return;
    if(typeof v==="string")o[k]=v.slice(0,300);
    else if(typeof v==="number"&&Number.isFinite(v))o[k]=v;
    else if(typeof v==="boolean"||v===null)o[k]=v;};
  const walk=(prefix,obj,depth)=>{
    for(const[k,v]of Object.entries(obj).slice(0,24)){
      if(Object.keys(o).length>=56)return;
      const key=prefix?`${prefix}.${k}`:k;
      if(isPlainObject(v)){if(depth<3)walk(key,v,depth+1);}
      else if(Array.isArray(v)){if(v.length<=4&&v.every(e=>typeof e==="number"&&Number.isFinite(e)))
        v.forEach((e,i)=>put(`${key}.${i}`,e));}
      else put(key,v);}};
  for(const[k,v]of Object.entries(x).slice(0,24))if(!isPlainObject(v)&&!Array.isArray(v))put(k,v);
  const pref=["properties","attributes","geometry","relationships"];
  for(const k of [...pref,...Object.keys(x).filter(k=>!pref.includes(k))]){
    if(isPlainObject(x[k]))walk(k,x[k],1);
    else if(Array.isArray(x[k])&&x[k].length<=4&&x[k].every(e=>typeof e==="number"&&Number.isFinite(e)))
      x[k].forEach((e,i)=>put(`${k}.${i}`,e));}
  return o;}
function rowsOf(data,max=50,rowFn=scalarRow){
  let a=null;
  if(Array.isArray(data)&&Array.isArray(data[1]))a=data[1];
  else if(Array.isArray(data))a=data;
  else if(isPlainObject(data)){
    for(const k of ["results","data","items","articles","features","pairs","collections","links","rows","records","value"])
      if(Array.isArray(data[k])){a=data[k];break;}
    if(!a&&Array.isArray(data[1]))a=data[1];
  }
  if(!a)return null;
  return a.slice(0,max).map(x=>isPlainObject(x)?rowFn(x):{value:typeof x==="string"?x.slice(0,300):x});
}
async function call(source,url,fetchImpl,{text=false,binary=false,method="GET",body=null,headers={}}={}){
  const f=fetchImpl||fetch;let res;
  try{res=await f(url,{method,headers:{"User-Agent":UA,Accept:text?"text/plain":binary?"application/octet-stream":"application/json",...headers},
    body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)});}
  catch{return{error:fail("UPSTREAM_ERROR",`${source} unreachable/timeout; NO_DATA, no retry.`,502,source)};}
  if(res.status===429)return{error:fail("RATE_LIMITED",`${source} rate limited (429); hard stop, no retry, no fallback.`,429,source)};
  if(res.status===402)return{error:fail("QUOTA",`${source} quota/payment; hard stop, no retry.`,402,source)};
  if(res.status===404)return{error:fail("NOT_FOUND",`${source} found nothing; NO_DATA.`,404,source)};
  if(!res.ok)return{error:fail("UPSTREAM_ERROR",`${source} HTTP ${res.status}; NO_DATA.`,502,source)};
  try{
    if(binary){const b=new Uint8Array(await res.arrayBuffer());
      if(b.length>MAX)return{error:shape(source)};return{bytes:b};}
    if(text){const t=await res.text();
      if(typeof t!=="string"||t.length>MAX)return{error:shape(source)};return{text:t};}
    const t=await res.text(); if(t.length>MAX)return{error:shape(source)};
    return{data:JSON.parse(t)};
  }catch{return{error:shape(source)};}
}
const META={
 "worldbank.indicator":{p:"World Bank Open Data",lic:"CC BY 4.0 most indicators, per-indicator terms",fr:"ANNUAL_SERIES_LAG_NOT_LIVE"},
 "unesco.indicator":{p:"UNESCO UIS",lic:"UIS terms, attribution",fr:"PERIODIC_STATS_NOT_LIVE",probe:"UPSTREAM_OK_HANDLER_SHAPE_GAP_2027-01-01 records[]; fix fixture-only, dated recheck owed, never LIVE"},
 "who.indicator":{p:"WHO GHO",lic:"WHO data terms, attribution; never medical advice",fr:"ESTIMATES_WITH_UNCERTAINTY_NOT_LIVE",probe:"FAIL_400_DIRECT_2027-01-01 SpatialDimension; SpatialDim fix fixture-only, dated recheck owed, never LIVE"},
 "cdc.dataset":{p:"CDC Socrata",lic:"Per-dataset terms per allowlist entry",fr:"PER_DATASET_CADENCE_NOT_LIVE"},
 "gdelt.articles":{p:"GDELT",lic:"GDELT terms; article rights with publishers, link-out",fr:"MACHINE_INDEXED_MENTIONS_NOT_VERIFIED"},
 "panoramax.search":{p:"Panoramax",lic:"Per-picture licence as reported, null=UNKNOWN",fr:"CROWDSOURCED_IMAGERY_PATCHY_NOT_LIVE"},
 "overture.catalog":{p:"Overture Maps",lic:"Per-theme ODbL/CDLA, catalog names it; discovery only",fr:"CATALOG_RELEASE_NOT_LIVE"},
 "copernicus.stac":{p:"Copernicus Data Space",lic:"Copernicus free/open, ESA/EU attribution; metadata only",fr:"SCENE_METADATA_NOT_LIVE_VIEW"},
 "digitraffic.trains":{p:"Digitraffic/Fintraffic",lic:"CC BY 4.0",fr:"CONFIGURED_UNTESTED_UPSTREAM_TIMESTAMPS_NEVER_LIVE"},
 "wikivoyage.search":{p:"Wikivoyage",lic:"CC BY-SA 3.0 share-alike",fr:"COMMUNITY_GUIDE_MAY_BE_STALE",probe:"UPSTREAM_OK_HANDLER_SHAPE_GAP_2027-01-01 query.search[]; fix fixture-only, dated recheck owed, never LIVE"},
 "celestrak.group":{p:"CelesTrak/NORAD",lic:"Free with attribution; do not hammer",fr:"EPOCH_ELEMENTS_NOT_LIVE_POSITION"},
 "dexscreener.search":{p:"DexScreener",lic:"API terms, QUOTE_ONLY observation; thin/manipulable pools",fr:"QUOTE_OBSERVATION_RETRIEVAL_TIME"},
 "geckoterminal.trending":{p:"GeckoTerminal",lic:"Terms, QUOTE_ONLY; trending is not quality/safety",fr:"QUOTE_OBSERVATION_RETRIEVAL_TIME"},
 "rss.feed":{p:"RSS publisher",lic:"Per-publisher; headlines/links only",fr:"FEED_PUBLISHED_TIMES"},
 "rss.parse":{p:"RSS publisher",lic:"Per-publisher; headlines/links only",fr:"FEED_PUBLISHED_TIMES"},
 "coinmarketcap.keyless":{p:"CoinMarketCap Keyless",lic:"UNKNOWN keyless/commercial, personal/prototype only, never sole provider",fr:"FAIL_429_2027-01-01_NO_DATA_NEVER_LIVE",probe:"FAIL_429_DIRECT_2027-01-01 hard stop no retry; later dated recheck only"},
 "uogw.weather":{p:"UOGW",lic:"CC BY 4.0 curated layer, DOI attribution",fr:"DAILY_SNAPSHOT_NEVER_LIVE_NEVER_WARNINGS",probe:"CONNECTION_TESTED_DIRECT_2027-01-01; gateway probe owed"},
 "perilscore.hazard":{p:"PerilScore",lic:"CC BY 4.0 with credit; screening only not underwriting",fr:"STATIC_VERSIONED_DATASET_NEVER_LIVE",probe:"CONNECTION_TESTED_DIRECT_2027-01-01; gateway probe owed"},
 "sofia.gtfs":{p:"Urban Mobility Centre Sofia",lic:"CC BY 4.0 secondary-indicated; catalogue CC BY-SA conflict; official terms unread captcha, no redistribution claim",fr:"SURFACE_ONLY_FRESHNESS_NOT_DECODED_NEVER_LIVE",probe:"CONNECTION_TESTED_DIRECT_2027-01-01 wire-level; gateway probe owed"},
 "orcapot.aibot":{p:"ORCAPOT",lic:"UNSTATED/UNKNOWN alert-only no redistribution no auto-block",fr:"ROLLING_30_DAY_WINDOW_NEVER_LIVE",probe:"CONNECTION_TESTED_DIRECT_2027-01-01; gateway probe owed"},
};
export function parseRssItems(xml,max=50){
  const items=[];const re=/<(?:item|entry)>([\s\S]*?)<\/(?:item|entry)>/gi;let m;
  const tag=(s,t)=>{const r=new RegExp(`<${t}[^>]*>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${t}>`,"i").exec(s);
    return r?r[1].replace(/<[^>]+>/g,"").trim().slice(0,300):null;};
  while((m=re.exec(xml))&&items.length<max){
    let link=tag(m[1],"link");
    if(!link){const h=/<link[^>]+href="([^"]+)"/i.exec(m[1]);link=h?h[1]:null;}
    items.push({title:tag(m[1],"title"),link:link&&link.startsWith("https://")?link:null,
      published:tag(m[1],"pubDate")||tag(m[1],"published")||tag(m[1],"updated")});}
  return items;
}
function finish(action,rows,extra={}){
  const meta=META[action];
  return done(action.split(".")[0],meta.p,{state:rows.length?"RESULTS":"NO_DATA",count:rows.length,rows,
    attribution:meta.p,licence:meta.lic,freshness:meta.fr,
    probeStatus:meta.probe||"CONFIGURED_UNTESTED; dated Deploy Preview probe owed",
    note:"Absent=null never 0; reported 0 stays 0. Never LIVE.",...extra});
}
export async function handleKeyless20270101Leg(action,payload={},fetchImpl,deps={}){
  if(!KEYLESS20270101_ACTIONS.includes(action))return bad("gateway","unknown action");
  if(!isPlainObject(payload))return bad(action,"payload object");
  const src=action.split(".")[0];
  // allowlist-gated, server-owned
  if(action==="cdc.dataset"){
    if(unknownKey(payload,new Set(["dataset","limit"])))return bad(src,"dataset/limit only; allowlist is server-owned");
    const allow=deps.cdcAllowlist||[];
    if(!allow.includes(payload.dataset))return fail("NOT_ALLOWLISTED","cdc.dataset wired but inert: no server allowlist entry named yet; zero upstream calls.",403,src);
    const n=lim(payload.limit,50,100);if(!n)return bad(src,"limit 1-100");
    const r=await call(src,`https://data.cdc.gov/resource/${payload.dataset}.json?$limit=${n}`,fetchImpl);
    if(r.error)return r.error;const rows=rowsOf(r.data,n);return rows?finish(action,rows):shape(src);
  }
  if(action==="rss.parse"){
    if(unknownKey(payload,new Set(["xml","limit"])))return bad(src,"xml/limit only");
    if(typeof payload.xml!=="string"||!payload.xml)return bad(src,"xml string required");
    const n=lim(payload.limit,50,50);if(!n)return bad(src,"limit 1-50");
    return finish(action,parseRssItems(payload.xml,n));
  }
  if(action==="rss.feed"){
    if(unknownKey(payload,new Set(["feed","limit"])))return bad(src,"feed/limit only; allowlist server-owned");
    const allow=deps.rssAllowlist||[];
    const entry=allow.find(e=>e&&e.id===payload.feed);
    if(!entry)return fail("NOT_ALLOWLISTED","rss.feed wired but inert: no server allowlist entry named yet; zero upstream calls.",403,src);
    let u;try{u=new URL(entry.url);}catch{return bad(src,"allowlist url invalid");}
    if(u.protocol!=="https:"||isPrivateOrReservedHost(u.hostname))return bad(src,"allowlist url must be public https");
    const n=lim(payload.limit,50,50);if(!n)return bad(src,"limit 1-50");
    const r=await call(src,u.href,fetchImpl,{text:true});
    if(r.error)return r.error;return finish(action,parseRssItems(r.text,n));
  }
  if(action==="sofia.gtfs"){
    if(unknownKey(payload,new Set([])))return bad(src,"no params; vehicle-positions only");
    const r=await call(src,"https://gtfs.sofiatraffic.bg/api/v1/vehicle-positions",fetchImpl,{binary:true});
    if(r.error)return r.error;
    // top-level protobuf wire walk: count field-2 entities, decode nothing
    let i=0,entities=0;const b=r.bytes;
    const varint=()=>{let v=0,s=0;while(i<b.length){const x=b[i++];v|=(x&127)<<s;if(!(x&128))break;s+=7;}return v;};
    try{while(i<b.length){const key=varint(),field=key>>3,wire=key&7;
      if(wire===0)varint();else if(wire===2){const len=varint();if(field===2)entities++;i+=len;}
      else if(wire===5)i+=4;else if(wire===1)i+=8;else break;}}catch{/* count so far */}
    return finish(action,[{entityCount:entities,bytes:b.length,positionsDecoded:false,metro:"NO_DATA timetable only"}],{state:entities?"RESULTS":"NO_DATA"});
  }
  if(action==="orcapot.aibot"){
    if(unknownKey(payload,new Set(["ip"])))return bad(src,"ip only");
    const ip=str(payload.ip,45);
    if(!ip||!/^[0-9a-fA-F:.]+$/.test(ip))return bad(src,"ip required");
    const r=await call(src,"https://orcapot.com/api/v1/public/aibot",fetchImpl,{text:true});
    if(r.error)return r.error;
    const lines=r.text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
    const hit=lines.includes(ip);
    return finish(action,[{verdict:hit?"LISTED_ALERT_ONLY":"NOT_LISTED",listCount:lines.length,
      sha256:createHash("sha256").update(r.text).digest("hex"),date:new Date().toISOString().slice(0,10)}]);
  }
  // generic fixed-host legs
  const spec={
   "worldbank.indicator":{keys:["country","indicator","limit"],url:p=>{
     if(!/^[A-Za-z]{2,3}$/.test(p.country||"")||!/^[A-Za-z0-9._-]{3,40}$/.test(p.indicator||""))return null;
     const n=lim(p.limit,50,100);return n&&`https://api.worldbank.org/v2/country/${p.country}/indicator/${p.indicator}?format=json&per_page=${n}`;}},
   "unesco.indicator":{keys:["indicator","geoUnit"],url:p=>{
     const i=str(p.indicator,80),g=str(p.geoUnit,20);return i&&g&&`https://api.uis.unesco.org/api/public/data/indicators?indicator=${encodeURIComponent(i)}&geoUnit=${encodeURIComponent(g)}`;}},
   "who.indicator":{keys:["indicator","country"],url:p=>{
     if(!/^[A-Za-z0-9_]{3,60}$/.test(p.indicator||"")||!/^[A-Z]{3}$/.test(p.country||""))return null;
     return `https://ghoapi.azureedge.net/api/${p.indicator}?$filter=${encodeURIComponent(`SpatialDim eq '${p.country}'`)}`;}},
   "gdelt.articles":{keys:["query","limit"],url:p=>{const q=str(p.query,200),n=lim(p.limit,25,50);
     return q&&n&&`https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(q)}&mode=artlist&maxrecords=${n}&format=json`;}},
   "panoramax.search":{keys:["bbox","limit"],url:p=>{const n=lim(p.limit,25,50);
     return typeof p.bbox==="string"&&/^-?\d+(\.\d+)?,-?\d+(\.\d+)?,-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(p.bbox)&&n&&`https://api.panoramax.xyz/api/search?bbox=${p.bbox}&limit=${n}`;}},
   "overture.catalog":{keys:[],url:()=>"https://stac.overturemaps.org/catalog.json"},
   "digitraffic.trains":{keys:["station"],url:p=>/^[A-Z]{2,10}$/.test(p.station||"")&&`https://rata.digitraffic.fi/api/v1/live-trains/station/${p.station}`,
     headers:{"Digitraffic-User":"MTI6-gateway","Accept-Encoding":"gzip"}},
   "wikivoyage.search":{keys:["query","limit"],url:p=>{const q=str(p.query,200),n=lim(p.limit,20,20);
     return q&&n&&`https://en.wikivoyage.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=${n}&format=json`;}},
   "celestrak.group":{keys:["group"],url:p=>/^[A-Za-z0-9-]{2,30}$/.test(p.group||"")&&`https://celestrak.org/NORAD/elements/gp.php?GROUP=${p.group}&FORMAT=json`},
   "dexscreener.search":{keys:["query"],url:p=>{const q=str(p.query,80);
     return q&&`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(q)}`;}},
   "geckoterminal.trending":{keys:["network"],url:p=>/^[a-z0-9-]{2,30}$/.test(p.network||"")&&`https://api.geckoterminal.com/api/v2/networks/${p.network}/trending_pools?page=1`},
   "coinmarketcap.keyless":{keys:["symbols"],url:p=>{
     const s=p.symbols===undefined?["BTC","ETH"]:p.symbols;
     return Array.isArray(s)&&s.length>=1&&s.length<=10&&s.every(x=>/^[A-Z0-9]{2,10}$/.test(x))&&
       `https://pro-api.coinmarketcap.com/public-api/v2/simple/price?symbol=${s.join(",")}&convert=USD`;}},
   "uogw.weather":{keys:[],url:()=>"https://raw.githubusercontent.com/Midwest-Stratospheric/Unified-Open-Global-Weather/main/data/latest/hub-endpoints.json"},
   "perilscore.hazard":{keys:["lat","lon"],url:p=>{
     const la=Number(p.lat),lo=Number(p.lon);
     return Number.isFinite(la)&&la>=-90&&la<=90&&Number.isFinite(lo)&&lo>=-180&&lo<=180&&
       `https://api.perilscore.com/v1/lookup?lat=${la}&lon=${lo}`;}},
  };
  if(action==="copernicus.stac"){
    if(unknownKey(payload,new Set(["collection","bbox","limit"])))return bad(src,"collection/bbox/limit");
    const c=str(payload.collection,80),n=lim(payload.limit,25,50);
    if(!c||!n)return bad(src,"collection + limit 1-50");
    const body={collections:[c],limit:n};
    if(payload.bbox!==undefined){if(!Array.isArray(payload.bbox)||payload.bbox.length!==4||!payload.bbox.every(Number.isFinite))return bad(src,"bbox [w,s,e,n]");body.bbox=payload.bbox;}
    const r=await call(src,"https://stac.dataspace.copernicus.eu/v1/search",fetchImpl,{method:"POST",body,headers:{"Content-Type":"application/json"}});
    if(r.error)return r.error;const rows=rowsOf(r.data,n);return rows?finish(action,rows):shape(src);
  }
  const s=spec[action]; if(!s)return bad(src,"unhandled");
  if(unknownKey(payload,new Set(s.keys)))return bad(src,`keys: ${s.keys.join(",")||"none"}`);
  const url=s.url(payload); if(!url)return bad(src,"invalid params");
  const r=await call(src,url,fetchImpl,{headers:s.headers||{}});
  if(r.error)return r.error;
  let rows;
  if(action==="wikivoyage.search"){
    const a=isPlainObject(r.data)&&isPlainObject(r.data.query)?r.data.query.search:null;
    rows=Array.isArray(a)?a.slice(0,50).map(x=>isPlainObject(x)?scalarRow(x):{value:null}):null;
  }else rows=rowsOf(r.data,50,
    (action==="panoramax.search"||action==="geckoterminal.trending")?nestedScalarRow:scalarRow);
  if(!rows&&action!=="wikivoyage.search"&&isPlainObject(r.data))rows=[scalarRow(r.data)];
  if(!rows)return shape(src);
  const extra={};
  if(action==="uogw.weather"&&isPlainObject(r.data))extra.dateUtc=str(r.data.date_utc,40);
  if(action==="perilscore.hazard"&&isPlainObject(r.data))extra.datasetVersion=str(r.data.dataset_version,40);
  return finish(action,rows,extra);
}
