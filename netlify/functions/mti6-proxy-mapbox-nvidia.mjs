import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";
import { sanitizeChatMessages } from "./mti6-bot-security.mjs";
// Mapbox temporary geocode + NVIDIA prototype chat seams.
// Truth: NOT_CONNECTED until env presence + one genuine dated call.
// Keys server-side only, never logged/echoed. No card/phone/paid path.
const fail=(s,c,m,st,extra)=>envelope(false,s,null,{code:c,message:m,...(extra||{})},st);
const timeoutSignal=()=>typeof AbortSignal!=="undefined"&&typeof AbortSignal.timeout==="function"?AbortSignal.timeout(UPSTREAM_TIMEOUT_MS):undefined;
const validPk=(t)=>typeof t==="string"&&/^pk\.[A-Za-z0-9_-]{8,}$/.test(t.trim());
const retryAfterOf=(r)=>{const v=r&&r.headers&&typeof r.headers.get==="function"?Number(r.headers.get("retry-after")):NaN;return Number.isFinite(v)&&v>0?{retryAfterSec:Math.min(Math.ceil(v),86400)}:undefined;};
export const readMapboxNvidiaEnv=(env={})=>({
  mapbox: validPk(env.MTI6_MAPBOX_PUBLIC_TOKEN)?env.MTI6_MAPBOX_PUBLIC_TOKEN.trim():null,
  nvidia: typeof env.MTI6_NVIDIA_API_KEY==="string"&&env.MTI6_NVIDIA_API_KEY.trim()?env.MTI6_NVIDIA_API_KEY.trim():null,
});
export async function handleMapboxGeocode(payload,token,fetchImpl=fetch){
  if(!isPlainObject(payload)||unknownKey(payload,new Set(["query","limit"])))return fail("mapbox","INVALID_REQUEST","query and optional limit only; permanent/batch refused.",400);
  const q=payload.query;
  if(typeof q!=="string"||!q.trim()||q.trim().length>200||q.includes(";"))return fail("mapbox","INVALID_REQUEST","query must be 1-200 chars, no semicolon.",400);
  if(payload.limit!==undefined&&(!Number.isInteger(payload.limit)||payload.limit<1))return fail("mapbox","INVALID_REQUEST","limit must be a positive integer.",400);
  const limit=Math.min(payload.limit??1,5);
  if(!token)return fail("mapbox","NOT_CONFIGURED","No Mapbox pk token configured (MTI6_MAPBOX_PUBLIC_TOKEN). NOT_CONNECTED.",503);
  if(!validPk(token))return fail("mapbox","BLOCKED_TOKEN_TYPE","Only pk public token accepted; sk/tk refused.",503);
  let r;try{r=await fetchImpl("https://api.mapbox.com/search/geocode/v6/forward?q="+encodeURIComponent(q.trim())+"&limit="+limit+"&permanent=false&access_token="+encodeURIComponent(token.trim()),{headers:{accept:"application/json"},signal:timeoutSignal()});}catch{return fail("mapbox","UPSTREAM_ERROR","Mapbox could not be reached.",502);}
  if(r.status===401||r.status===403)return fail("mapbox","AUTH_REJECTED","Mapbox rejected token.",r.status);
  if(r.status===429)return fail("mapbox","QUOTA","Mapbox quota/rate limit; hard stop, no retry.",429,retryAfterOf(r));
  if(!r.ok)return fail("mapbox","UPSTREAM_ERROR","Mapbox returned an error.",502);
  let d;try{d=await r.json();}catch{return fail("mapbox","UPSTREAM_ERROR","Mapbox returned invalid data.",502);}
  const tok=token.trim();
  const features=(Array.isArray(d?.features)?d.features:[]).filter((f)=>isPlainObject(f)&&!JSON.stringify(f).includes(tok)).slice(0,limit);
  const upstreamAttr=typeof d?.attribution==="string"&&!d.attribution.includes(tok)?d.attribution.slice(0,200):null;
  const res=envelope(true,"mapbox",{state:features.length?"TEMPORARY_RESULT":"NO_DATA",storage:"temporary-no-store",cache:false,attribution:{text:"© Mapbox © OpenStreetMap",logoRequiredOnMap:true,improveThisMapLink:true,renderOnlyOnMapboxMap:true,upstream:upstreamAttr},features},null,200);
  res.headers.set("cache-control","no-store");
  return res;
}
export const NVIDIA_MODELS=["meta/llama-3.1-8b-instruct"];
export const NVIDIA_MAX_TOTAL_CONTENT=24000;
export async function handleNvidiaChat(payload,key,fetchImpl=fetch){
  if(!isPlainObject(payload)||unknownKey(payload,new Set(["messages","model","maxTokens"])))return fail("nvidia","INVALID_REQUEST","messages, model, maxTokens only.",400);
  const model=payload.model===undefined?NVIDIA_MODELS[0]:payload.model;
  if(typeof model!=="string"||/deepseek/i.test(model)||!NVIDIA_MODELS.includes(model))return fail("nvidia","MODEL_REFUSED","Model not allowlisted.",400);
  if(!Array.isArray(payload.messages)||payload.messages.length<1||payload.messages.length>20)return fail("nvidia","INVALID_REQUEST","messages 1-20.",400);
  let total=0;
  for(const m of payload.messages){if(!isPlainObject(m)||unknownKey(m,new Set(["role","content"]))||!["user","assistant"].includes(m.role)||typeof m.content!=="string"||!m.content.trim()||m.content.length>8000)return fail("nvidia","INVALID_REQUEST","Each message role/content bounded.",400);total+=m.content.length;}
  if(total>NVIDIA_MAX_TOTAL_CONTENT)return fail("nvidia","INVALID_REQUEST","Total message content exceeds 24000 chars.",400);
  const maxTokens=payload.maxTokens===undefined?256:payload.maxTokens;
  if(!Number.isInteger(maxTokens)||maxTokens<1||maxTokens>256)return fail("nvidia","INVALID_REQUEST","maxTokens 1-256.",400);
  const apiKey=typeof key==="string"?key.trim():"";
  if(!apiKey)return fail("nvidia","NOT_CONFIGURED","No NVIDIA key configured (MTI6_NVIDIA_API_KEY). NOT_CONNECTED, prototype only.",503);
  let r;try{r=await fetchImpl("https://integrate.api.nvidia.com/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json"},body:JSON.stringify({model,messages:sanitizeChatMessages(payload.messages,{maxMessages:20,maxChars:8000,maxTotal:24000}).messages,max_tokens:maxTokens,stream:false,temperature:0}),signal:timeoutSignal()});}catch{return fail("nvidia","UPSTREAM_ERROR","NVIDIA could not be reached.",502);}
  if(r.status===429||r.status===402)return fail("nvidia","QUOTA","NVIDIA quota; hard stop.",r.status,retryAfterOf(r));
  if(r.status===401||r.status===403)return fail("nvidia","AUTH_REJECTED","NVIDIA rejected key.",r.status);
  if(r.status===404)return fail("nvidia","NOT_FOUND","NVIDIA model/endpoint not found.",404);
  if(!r.ok)return fail("nvidia","UPSTREAM_ERROR","NVIDIA returned an error.",502);
  let d;try{d=await r.json();}catch{return fail("nvidia","UPSTREAM_ERROR","NVIDIA returned invalid data.",502);}
  const choice=d?.choices?.[0];
  const reply=choice?.message?.content;
  const num=(v)=>Number.isFinite(v)&&v>=0&&v<=1000000?Math.floor(v):null;
  const usage=isPlainObject(d?.usage)?{promptTokens:num(d.usage.prompt_tokens),completionTokens:num(d.usage.completion_tokens),totalTokens:num(d.usage.total_tokens)}:null;
  return envelope(true,"nvidia",{state:typeof reply==="string"&&reply.trim()?"REPLY":"NO_DATA",label:"PROTOTYPE_NOT_LIVE_VERIFIED",reply:typeof reply==="string"&&reply.trim()?reply.slice(0,8000):null,model:NVIDIA_MODELS.includes(d?.model)?d.model:model,finishReason:typeof choice?.finish_reason==="string"?choice.finish_reason.slice(0,64):null,usage},null,200);
}
