import assert from "node:assert";
import {handleMapboxGeocode,handleNvidiaChat,readMapboxNvidiaEnv} from "../netlify/functions/mti6-proxy-mapbox-nvidia.mjs";
let n=0;const ok=(c,m)=>{assert(c,m);n++;};
let calls=0;const fake=async()=>{calls++;return{ok:true,status:200,json:async()=>({features:[{id:"x"}],attribution:"© Mapbox",choices:[{message:{content:"OK"}}],model:"meta/llama-3.1-8b-instruct"})};};
ok((await handleMapboxGeocode({query:"Yankee Stadium"},null,fake)).status===503,"mapbox absent");
ok(calls===0,"zero upstream absent");
ok((await handleMapboxGeocode({query:"x",permanent:true},"pk.testtoken1",fake)).status===400,"permanent refused");
ok((await handleMapboxGeocode({query:"x"},"sk.test",fake)).status===503,"sk refused");
let r=await (await handleMapboxGeocode({query:"Yankee Stadium",limit:99},"pk.testtoken1",fake)).json();ok(r.ok&&r.data.storage==="temporary-no-store","mapbox fake success");
ok((await handleNvidiaChat({messages:[{role:"user",content:"hi"}]},null,fake)).status===503,"nvidia absent");
ok((await handleNvidiaChat({messages:[{role:"user",content:"hi"}],model:"deepseek/x"},"k",fake)).status===400,"deepseek refused");
r=await (await handleNvidiaChat({messages:[{role:"user",content:"hi"}],maxTokens:16},"k",fake)).json();ok(r.ok&&r.data.reply==="OK"&&r.data.label.includes("PROTOTYPE"),"nvidia fake");
ok(readMapboxNvidiaEnv({MTI6_MAPBOX_PUBLIC_TOKEN:"sk.x"}).mapbox===null,"presence pk only");
// Slice A: timeouts + 429 retryAfter
let seenSignal=false;
const fake429=async(url,init)=>{seenSignal=!!(init&&init.signal);return{ok:false,status:429,headers:{get:()=>"30"},json:async()=>({})};};
let r429=await handleMapboxGeocode({query:"x"},"pk.testtoken1",fake429);
ok(r429.status===429&&seenSignal,"mapbox timeout signal + 429");
ok((await r429.json()).error.retryAfterSec===30,"mapbox retryAfterSec");
seenSignal=false;
r429=await handleNvidiaChat({messages:[{role:"user",content:"hi"}]},"k",fake429);
ok(r429.status===429&&seenSignal,"nvidia timeout signal + 429");
ok((await r429.json()).error.retryAfterSec===30,"nvidia retryAfterSec");

// Lane5 fd38262 hardening: NOT_CONNECTED truth, no token/no scrape, fake-fetch only.
let c5=0,url5="";const fake5=async(u)=>{c5++;url5=u;return{ok:true,status:200,json:async()=>({features:[{id:1},{id:2},{id:3},{id:4},{id:5},{id:6},{id:7}],attribution:"x".repeat(500)})};};
let absent=await handleMapboxGeocode({query:"Yankee Stadium"},null,fake5);
ok(absent.status===503&&c5===0,"lane5 absent zero upstream");
ok((await absent.clone().json()).error.message.includes("NOT_CONNECTED"),"lane5 absent says NOT_CONNECTED");
for(const bad of ["pk.","pk.short","tk.testtoken1","sk.testtoken1",""]){
  const before=c5;const rr=await handleMapboxGeocode({query:"x"},bad||null,fake5);
  ok(rr.status===503&&c5===before,"lane5 bad token refused zero upstream: "+(bad.split(".")[0]||"empty"));
}
ok(readMapboxNvidiaEnv({MTI6_MAPBOX_PUBLIC_TOKEN:"pk."}).mapbox===null,"lane5 bare pk not configured");
ok(readMapboxNvidiaEnv({MTI6_MAPBOX_PUBLIC_TOKEN:"  pk.testtoken1  "}).mapbox==="pk.testtoken1","lane5 env trimmed");
for(const badPayload of [{query:"   "},{query:"x",limit:0},{query:"x",limit:1.5},{query:"x",batch:["y"]},{query:"a;b"}]){
  const before=c5;ok((await handleMapboxGeocode(badPayload,"pk.testtoken1",fake5)).status===400&&c5===before,"lane5 bad payload 400 zero upstream");
}
let ok5=await (await handleMapboxGeocode({query:"Yankee Stadium",limit:99},"pk.testtoken1",fake5)).json();
ok(ok5.data.state==="TEMPORARY_RESULT"&&ok5.data.cache===false,"lane5 no LIVE claim, no cache");
ok(ok5.data.features.length===5,"lane5 features capped at limit 5");
ok(ok5.data.attribution.upstream.length===200&&ok5.data.attribution.renderOnlyOnMapboxMap===true,"lane5 attribution capped + map-only");
const u5=new URL(url5);
ok(u5.hostname==="api.mapbox.com"&&u5.searchParams.get("permanent")==="false"&&u5.searchParams.get("limit")==="5","lane5 official host, permanent=false, limit clamped");
for(const [st,code] of [[401,"AUTH_REJECTED"],[403,"AUTH_REJECTED"],[500,"UPSTREAM_ERROR"]]){
  const f=async()=>({ok:false,status:st,json:async()=>({})});
  const rr=await handleMapboxGeocode({query:"x"},"pk.testtoken1",f);
  const body=await rr.text();
  ok(JSON.parse(body).error.code===code&&!body.includes("testtoken1"),"lane5 "+st+" "+code+" no token echo");
}
const throwF=async()=>{throw new Error("boom pk.testtoken1");};
const throwBody=await (await handleMapboxGeocode({query:"x"},"pk.testtoken1",throwF)).text();
ok(!throwBody.includes("testtoken1"),"lane5 throw sanitized no token echo");
const badJson=async()=>({ok:true,status:200,json:async()=>{throw new Error("bad");}});
ok((await handleMapboxGeocode({query:"x"},"pk.testtoken1",badJson)).status===502,"lane5 non-JSON 502");
// Lane5 7a669b3: empty/malformed upstream is NO_DATA, never a false TEMPORARY_RESULT;
// no-store header makes temporary-no-store literal; token never echoed via features/attribution.
for(const body of [{features:[]},{},{features:"x"},{features:[null,"x",42]}]){
  const f=async()=>({ok:true,status:200,json:async()=>body});
  const rr=await handleMapboxGeocode({query:"x"},"pk.testtoken1",f);
  const j=await rr.json();
  ok(rr.status===200&&j.data.state==="NO_DATA"&&j.data.features.length===0,"lane5 empty/malformed NO_DATA");
  ok(rr.headers.get("cache-control")==="no-store","lane5 NO_DATA no-store header");
}
const echoF=async()=>({ok:true,status:200,json:async()=>({features:[{id:"a",properties:{echo:"pk.testtoken1"}},{id:"b"}],attribution:"© Mapbox pk.testtoken1"})});
const echoRes=await handleMapboxGeocode({query:"x",limit:5},"pk.testtoken1",echoF);
const echoBody=await echoRes.text();
ok(!echoBody.includes("testtoken1"),"lane5 upstream token echo stripped");
const echoJson=JSON.parse(echoBody);
ok(echoJson.data.state==="TEMPORARY_RESULT"&&echoJson.data.features.length===1&&echoJson.data.features[0].id==="b"&&echoJson.data.attribution.upstream===null,"lane5 clean feature kept, dirty dropped");
ok(echoRes.headers.get("cache-control")==="no-store","lane5 success no-store header");
console.log(`mapbox-nvidia-seam ${n}/${n} passed`);
