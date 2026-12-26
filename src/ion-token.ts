/* Cesium ion token storage — dependency-free so Settings and every
 * globe surface share one field without dragging the viewer in.
 * ONE free Community account, owner sign-up tap, token pasted in-app
 * only (never chat/code/GitHub), this device only, removable. */
export const ION_SIGNUP='https://cesium.com/ion/signup/';
const KEY='mti6_ion_token_v1';
export const loadIonToken=()=>{try{return localStorage.getItem(KEY)??'';}catch{return'';}};
export const saveIonToken=(t:string)=>{try{t?localStorage.setItem(KEY,t.trim()):localStorage.removeItem(KEY);}catch{/*noop*/}};
export const ionTokenSet=()=>loadIonToken().length>0;
/** Whole-token sanity: ion tokens are long JWTs; catch partial paste. */
export const validIonToken=(t:string)=>t.trim().length>=40&&!/\s/.test(t.trim());
/** Stored-token truth (2026-12-24): the MTI6 ion token lives in
 * Netlify (MTI6_CESIUM_ION_TOKEN) and is URL-restricted to the
 * Deploy Preview origin only — editing that restriction would
 * regenerate/invalidate it, so it stays. Production/other origins
 * need their own token/restriction (owner step); free layers work
 * everywhere. KEY_STORED is not connected until a dated measured
 * tiles load in preview. */
export const ION_TOKEN_RESTRICTION='URL_RESTRICTED_DEPLOY_PREVIEW_ONLY' as const;
export type ServerIonTokenResult=
 |{state:'OK';token:string}
 |{state:'NOT_CONFIGURED'|'PREVIEW_ONLY'|'AUTH_REQUIRED'|'UNREACHABLE';token:''};
/** Fetch the stored preview token from the gateway (cesium.token:
 * owner session + deploy-preview context only). Memory only —
 * never written to localStorage; the paste box stays the fallback
 * for other origins/devices. Any failure is honest, no invention. */
export async function fetchServerIonToken(
 sessionToken:string|null,
 fetchImpl:typeof fetch|undefined=typeof fetch==='function'?fetch:undefined,
):Promise<ServerIonTokenResult>{
 if(!sessionToken)return{state:'AUTH_REQUIRED',token:''};
 if(!fetchImpl)return{state:'UNREACHABLE',token:''};
 try{
  const res=await fetchImpl('/api/mti6',{method:'POST',
   headers:{'Content-Type':'application/json',Authorization:`Bearer ${sessionToken}`},
   body:JSON.stringify({action:'cesium.token',payload:{}})});
  const env=await res.json().catch(()=>null) as
   {ok?:boolean;data?:{token?:unknown};error?:{code?:unknown}}|null;
  const tok=env?.data?.token;
  if(res.ok&&env?.ok===true&&typeof tok==='string'&&validIonToken(tok))
   return{state:'OK',token:tok.trim()};
  const code=env?.error?.code;
  if(code==='NOT_CONFIGURED'||code==='PREVIEW_ONLY'||code==='AUTH_REQUIRED')
   return{state:code,token:''};
  return{state:'UNREACHABLE',token:''};
 }catch{return{state:'UNREACHABLE',token:''};}}
