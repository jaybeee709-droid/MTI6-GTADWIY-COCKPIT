/* Owner API keys — YouTube/Guardian/NYT/NASA wired for real:
 * free/no-card sign-up is owner's tap, key pasted in Settings
 * only (never chat/code/GitHub), stored this device, removable,
 * tap-to-test live fetch, NO_DATA on failure, never fake LIVE. */
export interface ApiProvider{id:string;name:string;signup:string;note:string;
 url:(k:string)=>string;parse:(j:any)=>string;}
const titles=(a:any[],f:(x:any)=>string)=>a.map(f).filter(Boolean).slice(0,3).join(' · ');
export const API_PROVIDERS:ApiProvider[]=[
 {id:'youtube',name:'YouTube Data API',signup:'https://console.cloud.google.com/',
  note:'free quota, no card — restrict key to this site',
  url:k=>`https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=3&q=world%20news&key=${encodeURIComponent(k)}`,
  parse:j=>titles(j?.items??[],x=>x?.snippet?.title??'')},
 {id:'guardian',name:'Guardian news',signup:'https://open-platform.theguardian.com/',
  note:'free key, no card',
  url:k=>`https://content.guardianapis.com/search?page-size=3&api-key=${encodeURIComponent(k)}`,
  parse:j=>titles(j?.response?.results??[],x=>x?.webTitle??'')},
 {id:'nyt',name:'NYT news',signup:'https://developer.nytimes.com/',
  note:'free key, no card',
  url:k=>`https://api.nytimes.com/svc/topstories/v2/home.json?api-key=${encodeURIComponent(k)}`,
  parse:j=>titles(j?.results??[],x=>x?.title??'')},
 {id:'nasa',name:'NASA api.nasa.gov',signup:'https://api.nasa.gov/',
  note:'free key, no card',
  url:k=>`https://api.nasa.gov/planetary/apod?api_key=${encodeURIComponent(k)}`,
  parse:j=>j?.title?`${j.title} (${j.date??''})`:''}];
const KEY=(id:string)=>`mti6_key_${id}_v1`;
export const loadApiKey=(id:string)=>{try{return localStorage.getItem(KEY(id))??'';}catch{return'';}};
export const saveApiKey=(id:string,k:string)=>{try{k.trim()?localStorage.setItem(KEY(id),k.trim()):localStorage.removeItem(KEY(id));}catch{/*noop*/}};
export const validApiKey=(k:string)=>k.trim().length>=8&&!/\s/.test(k.trim());
export type ApiTest={status:'LIVE'|'NO_DATA'|'NOT_CONNECTED'|'ERROR';line:string};
/** Real tap-to-test: LIVE only with parsed provider content. */
export async function testApiProvider(id:string,
 f:typeof fetch=fetch):Promise<ApiTest>{
 const p=API_PROVIDERS.find(x=>x.id===id),k=loadApiKey(id);
 if(!p||!k)return{status:'NOT_CONNECTED',line:'NOT_CONNECTED — paste key first'};
 try{const r=await f(p.url(k));
  if(!r.ok)return{status:'ERROR',line:`ERROR ${r.status} — key/quota, NO_DATA`};
  const line=p.parse(await r.json());
  return line?{status:'LIVE',line:`✅ LIVE — ${line}`}
   :{status:'NO_DATA',line:'NO_DATA — provider answered empty'};
 }catch{return{status:'NO_DATA',line:'NO_DATA — network/provider did not answer'};}}
