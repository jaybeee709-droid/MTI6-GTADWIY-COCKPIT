import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";
// Mapbox temporary geocode + NVIDIA prototype chat seams.
// Truth: NOT_CONNECTED until env presence + one genuine dated call.
// Keys server-side only, never logged/echoed. No card/phone/paid path.
const fail=(s,c,m,st,extra)=>envelope(false,s,null,{code:c,message:m,...(extra||{})},st);
const timeoutSignal=()=>typeof AbortSignal!=="undefined"&&typeof AbortSignal.timeout==="function"?AbortSignal.timeout(UPSTREAM_TIMEOUT_MS):undefined;
const retryAfterOf=(r)=>{const v=r&&r.headers&&typeof r.headers.get==="function"?Number(r.headers.get("retry-after")):NaN;return Number.isFinite(v)&&v>0?{retryAfterSec:v}:undefined;};
export const readMapboxNvidiaEnv=(env={})=>({
  mapbox: typeof env.MTI6_MAPBOX_PUBLIC_TOKEN==="string"&&env.MTI6_MAPBOX_PUBLIC_TOKEN.startsWith("pk.")?env.MTI6_MAPBOX_PUBLIC_TOKEN:null,
  nvidia: typeof env.MTI6_NVIDIA_API_KEY==="string"&&env.MTI6_NVIDIA_API_KEY.trim()?env.MTI6_NVIDIA_API_KEY.trim():null,
});
export async function handleMapboxGeocode(payload,token,fetchImpl=fetch){
  if(!isPlainObject(payload)||unknownKey(payload,new Set(["query","limit"])))return fail("mapbox","INVALID_REQUEST","query and optional limit only; permanent/batch refused.",400);
  const q=payload.query;
  if(typeof q!=="string"||!q.trim()||q.trim().length>200||q.includes(";"))return fail("mapbox","INVALID_REQUEST","query must be 1-200 chars, no semicolon.",400);
  if(payload.limit!==undefined&&(!Number.isInteger(payload.limit)||payload.limit<1))return fail("mapbox","INVALID_REQUEST","limit must be a positive integer.",400);
  const limit=Math.min(payload.limit??1,5);
  if(!token)return fail("mapbox","NOT_CONFIGURED","No Mapbox pk token configured (MTI6_MAPBOX_PUBLIC_TOKEN). NOT_CONNECTED.",503);
  if(!token.startsWith("pk."))return fail("mapbox","BLOCKED_TOKEN_TYPE","Only pk public token accepted; sk/tk refused.",503);
  let r;try{r=await fetchImpl("https://api.mapbox.com/search/geocode/v6/forward?q="+encodeURIComponent(q.trim())+"&limit="+limit+"&permanent=false&access_token="+encodeURIComponent(token),{headers:{accept:"application/json"},signal:timeoutSignal()});}catch{return fail("mapbox","UPSTREAM_ERROR","Mapbox could not be reached.",502);}
  if(r.status===401||r.status===403)return fail("mapbox","AUTH_REJECTED","Mapbox rejected token.",r.status);
  if(r.status===429)return fail("mapbox","QUOTA","Mapbox quota/rate limit; hard stop, no retry.",429,retryAfterOf(r));
  if(!r.ok)return fail("mapbox","UPSTREAM_ERROR","Mapbox returned an error.",502);
  let d;try{d=await r.json();}catch{return fail("mapbox","UPSTREAM_ERROR","Mapbox returned invalid data.",502);}
  return envelope(true,"mapbox",{state:"TEMPORARY_RESULT",storage:"temporary-no-store",cache:false,attribution:{text:"© Mapbox © OpenStreetMap",logoRequiredOnMap:true,improveThisMapLink:true,renderOnlyOnMapboxMap:true,upstream:typeof d?.attribution==="string"?d.attribution:null},features:Array.isArray(d?.features)?d.features:[]},null,200);
}
export const NVIDIA_MODELS=["meta/llama-3.1-8b-instruct"];
export async function handleNvidiaChat(payload,key,fetchImpl=fetch){
  if(!isPlainObject(payload)||unknownKey(payload,new Set(["messages","model","maxTokens"])))return fail("nvidia","INVALID_REQUEST","messages, model, maxTokens only.",400);
  const model=payload.model??NVIDIA_MODELS[0];
  if(typeof model!=="string"||/deepseek/i.test(model)||!NVIDIA_MODELS.includes(model))return fail("nvidia","MODEL_REFUSED","Model not allowlisted.",400);
  if(!Array.isArray(payload.messages)||payload.messages.length<1||payload.messages.length>20)return fail("nvidia","INVALID_REQUEST","messages 1-20.",400);
  for(const m of payload.messages)if(!isPlainObject(m)||unknownKey(m,new Set(["role","content"]))||!["system","user","assistant"].includes(m.role)||typeof m.content!=="string"||!m.content||m.content.length>8000)return fail("nvidia","INVALID_REQUEST","Each message role/content bounded.",400);
  const maxTokens=payload.maxTokens??256;
  if(!Number.isInteger(maxTokens)||maxTokens<1||maxTokens>256)return fail("nvidia","INVALID_REQUEST","maxTokens 1-256.",400);
  if(!key)return fail("nvidia","NOT_CONFIGURED","No NVIDIA key configured (MTI6_NVIDIA_API_KEY). NOT_CONNECTED, prototype only.",503);
  let r;try{r=await fetchImpl("https://integrate.api.nvidia.com/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model,messages:payload.messages,max_tokens:maxTokens,stream:false,temperature:0}),signal:timeoutSignal()});}catch{return fail("nvidia","UPSTREAM_ERROR","NVIDIA could not be reached.",502);}
  if(r.status===429)return fail("nvidia","QUOTA","NVIDIA quota; hard stop.",429,retryAfterOf(r));
  if(r.status===401||r.status===403)return fail("nvidia","AUTH_REJECTED","NVIDIA rejected key.",r.status);
  if(!r.ok)return fail("nvidia","UPSTREAM_ERROR","NVIDIA returned an error.",502);
  let d;try{d=await r.json();}catch{return fail("nvidia","UPSTREAM_ERROR","NVIDIA returned invalid data.",502);}
  const reply=d?.choices?.[0]?.message?.content;
  return envelope(true,"nvidia",{state:typeof reply==="string"&&reply?"REPLY":"NO_DATA",label:"PROTOTYPE_NOT_LIVE_VERIFIED",reply:typeof reply==="string"?reply:null,model:typeof d?.model==="string"?d.model:model},null,200);
}
