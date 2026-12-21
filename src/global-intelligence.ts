
import {BRONX,endpointMap,type Place} from './live-local-dashboard';
export const GI_CAN_EXECUTE=false as const;
export const PLACE_KINDS=['CITY','TOWN','ISLAND','COUNTRY','OCEAN'];
export const TRUTH=['LIVE','NO_DATA','NOT_CONNECTED','KEY_REQUIRED'];

const CR='traffic|Live Traffic|🚦|cameras,cameras|Public Cameras|📹|cameras,roads|Road Conditions|🛣️|civic311,transport|Transportation|🚌|-,transit|Public Transit|🚇|-,aviation|Aviation|✈️|aircraft,maritime|Maritime|🚢|marine,air|Air Quality|🌱|air-model,weather|Weather|🌤️|weather,env|Environment|🌍|flood,alerts|Alerts|🚨|quakes,emergency|Emergency|⚠️|quakes,civic|Civic Reports|🏛️|civic311,infra|Infrastructure|🏗️|-,utilities|Utilities|💡|-,construction|Construction|🚧|civic311,events|Public Events|🎉|news,news|Local News|📰|news,social|Public Social|💬|social,business|Businesses|🏪|-,economy|Economy|📊|-,geography|Geography|🗺️|-,population|Population|👥|-,history|Historical|📜|-,gov|Gov Services|🏛️|civic311,opportunity|Opportunities|💰|-,facilities|Public Facilities|🏥|-,parks|Parks & Recreation|🌳|-,ports|Ports & Airports|⚓|aircraft,livecams|Live Cameras|📷|cameras';
export interface Category{id:string;label:string;icon:string;layer:string|null;
 status:string;url:string|null;source:string}
export function dashboard(p:Place,keys:{openaq?:boolean}={}):Category[]{
 const rows=new Map(endpointMap(p,keys).map(r=>[r.layer,r]));
 return CR.split(',').map(c=>{const[id,label,icon,layer]=c.split('|');
  const r=layer==='-'?undefined:rows.get(layer);
  return{id,label,icon,layer:layer==='-'?null:layer,
   status:r?r.status:'NOT_CONNECTED',url:r?.url??null,
   source:r?r.attribution:'pending'};});}
export const OVERLAYS=CR.split(',').map(c=>c.split('|')[0].toUpperCase());

export const COVERAGE=[
 {match:(p:Place)=>/bronx|new york/i.test(p.name),sources:'511NY KEY_REQUIRED · NYC 311 KEYLESS · O…'},
 {match:(p:Place)=>/london/i.test(p.name),sources:'TfL JamCams · UK open data · global feeds'},
 {match:(p:Place)=>/tokyo/i.test(p.name),sources:'Japan/Tokyo open data · global feeds'},
 {match:(p:Place)=>p.kind==='ISLAND',sources:'marine+weather'},
 {match:()=>true,sources:'global keyless'}] as const;
export const coverage=(p:Place)=>COVERAGE.find(c=>c.match(p))!.sources;
export function hierarchy(p:Place):string[]{
 return['WORLD',p.country,p.admin1,p.name].filter(Boolean) as string[];}
export const PILOT={place:BRONX,note:'Bronx pilot: 311/weather/air-model/quake…'} as const;
export function starCommand(text:string):{action:string;place:string}|null{
 const m=text.match(/(?:open|show|compare)\s+(?:the\s+)?(.+?)(?:\s+in\s+(.+))?$/i);
 if(!m)return null;
 return{action:/compare/i.test(text)?'COMPARE':'OPEN',place:(m[2]??m[1]).trim()};}
export const GI_RULES=['one dashboard','truth labels','red verified only'] as const;

export const toggleState=(on:string[]=OVERLAYS)=>Object.fromEntries(OVERLAYS.map(o=>[o,on.includes(o)]));
export const flip=(s:Record<string,boolean>,k:string)=>({...s,[k]:!s[k]});

export function scan(p:Place){const d=dashboard(p);const c=(s:string)=>d.filter(x=>x.status===s).length;
 return{place:p.name,total:d.length,connected:c('CONNECTED'),notConnected:c('NOT_CONNECTED'),
  keyRequired:c('KEY_REQUIRED'),coverage:coverage(p)};}

export const CONTROLLER={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',
 confirm:'Enter',back:'Escape',toggle:'KeyT',scan:'KeyS'} as const;
export const move=(i:number,d:number,len:number)=>len?((i+d)%len+len)%len:0;

export interface LedgerRow{place:string;kind:'REAL'|'PAPER';amount:number|null;source:string}
export const ledgerSummary=(rows:LedgerRow[])=>({real:rows.filter(r=>r.kind==='REAL'),
 paper:rows.filter(r=>r.kind==='PAPER'),
 realTotal:rows.some(r=>r.kind==='REAL'&&r.amount!=null)?rows.filter(r=>r.kind==='REAL').reduce((a,r)=>a+(r.amount??0),0):null,
 note:'NO_DATA never $0; PREPARE_ONLY; owner approves'});

export const ENTITIES:Place[]=[BRONX,
 {name:'London',country:'United Kingdom',cc:'GB',lat:51.5074,lon:-0.1278,kind:'CITY'},
 {name:'Tokyo',country:'Japan',cc:'JP',lat:35.6762,lon:139.6503,kind:'CITY'},
 {name:'Suva',country:'Fiji',cc:'FJ',lat:-18.1248,lon:178.4501,kind:'ISLAND'}];
export const findEntity=(q:string)=>ENTITIES.filter(e=>e.name.toLowerCase().includes(q.toLowerCase()));

export const welcomeHeader=(name='Family')=>`🌎 Welcome, ${name} — Global Intelligence`;
export const dynamicHeader=(p:Place)=>`📍 ${hierarchy(p).slice(1).join(', ')} · ${scan(p).connected}/30`;
export interface Pin{id:string;place:Place;color:string;mode:'SPAWN'|'CRUISE'|'MANUAL'}
export const makePin=(p:Place,color='#00B7FF',mode:Pin['mode']='MANUAL'):Pin=>
 ({id:`${p.name}-${p.lat},${p.lon}`,place:p,color,mode});
export const WATER_KINDS='OCEAN SEA LAKE RIVER BAY PORT HARBOR WATERWAY COASTLINE'.split(' ');
export const isWater=(k:string)=>WATER_KINDS.includes(k);
export const contextualDeck=(p:Place)=>dashboard(p).filter(c=>c.status==='CONNECTED')
 .concat(dashboard(p).filter(c=>c.status!=='CONNECTED')).slice(0,12);

export const MEDIA_CATS='PHOTOS VIDEOS ARTICLES NEWS SOCIAL OFFICIAL'.split(' ');
export const WORKERS=['STAR','JUDAH','GAD','ASHER','LEVI'].map(id=>({id,role:'verify',status:'PREPARE_ONLY'}));
export const SETTINGS={toggles:true,scanner:true,controller:true,media:true,ledgers:true,truthLabels:true};
export const verify=(p:Place)=>({place:p.name,scan:scan(p),truth:'DISCOVERED≠CONNECTED',
 checks:['source named','timestamp required','empty=NO_DATA','no tracking']});
export const MASTER={appearance:1,sound:1,voice:1,avatar:1,transform:1,search:1,spawn:1,controller:1,
 note:'custom everything, consent for voice/avatar mimic, own/licensed media'};
export const INVENTORY={bots:'STAR+12+7',tools:'Tool Router',categories:30,apis:88,layers:26};
