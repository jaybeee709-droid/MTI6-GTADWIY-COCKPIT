/* Town Approach Toggle — Free Roam / Drone / Story.
 * Approaching a town/city/state/country/island/water body shows a
 * toggle button; tap/click/controller-select opens a zoom-up screen
 * with ALL place info; bypass = keep moving, toggle fades, re-arms
 * after exit. Arrows/D-pad select options; every button/command is
 * remappable in Settings. People/places/things info is click-only
 * description (clothing colours; car/thing colour+type) — no
 * identity, face, plate, GPS or wifi tracking. Invest selector is
 * scrollable, prepare-only; earnings real vs paper separated,
 * NO_DATA never $0. CAN_EXECUTE=false. */
import{cameraUrl,civicUrl,type Place}from'./live-local-dashboard';
export const TOWN_CAN_EXECUTE=false as const;
export type ApproachKind=Place['kind']|'WATER'|'STREET'|'BUILDING';
export interface ApproachPlace extends Omit<Place,'kind'>{kind:ApproachKind;
 radiusKm:number}
export type ApproachState='OUTSIDE'|'TOGGLE_SHOWN'|'BYPASSED'|'OPEN';
export interface Approach{place:ApproachPlace;state:ApproachState;
 distKm:number;shownAt:number|null}
const rad=(d:number)=>d*Math.PI/180;
export function distKm(a:{lat:number;lon:number},b:{lat:number;lon:number}){
 const h=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*
  Math.cos(rad(b.lat))*Math.sin(rad(b.lon-a.lon)/2)**2;
 return 6371*2*Math.asin(Math.sqrt(h));}
/* Hysteresis: show inside radius, hide/bypass re-arm only after
 * leaving radius*1.25 so the toggle never flickers at the edge. */
export function approachTick(prev:Approach|null,place:ApproachPlace,
 pos:{lat:number;lon:number},now:number):Approach{
 const d=distKm(pos,place),inside=d<=place.radiusKm,
  exited=d>place.radiusKm*1.25;
 if(!prev||prev.place.name!==place.name)
  return{place,distKm:d,shownAt:inside?now:null,
   state:inside?'TOGGLE_SHOWN':'OUTSIDE'};
 if(prev.state==='OPEN')return{...prev,distKm:d};
 if(prev.state==='TOGGLE_SHOWN'&&exited)
  return{place,distKm:d,shownAt:null,state:'OUTSIDE'};
 if(prev.state==='BYPASSED')
  return exited?{place,distKm:d,shownAt:null,state:'OUTSIDE'}
   :{...prev,distKm:d};
 if(prev.state==='OUTSIDE'&&inside)
  return{place,distKm:d,shownAt:now,state:'TOGGLE_SHOWN'};
 return{...prev,distKm:d};}
export const bypass=(a:Approach):Approach=>
 a.state==='TOGGLE_SHOWN'?{...a,state:'BYPASSED'}:a;
export const openTown=(a:Approach):Approach=>
 a.state==='TOGGLE_SHOWN'||a.state==='BYPASSED'?{...a,state:'OPEN'}:a;
export const closeTown=(a:Approach):Approach=>
 a.state==='OPEN'?{...a,state:'BYPASSED'}:a;
/* --- Input: tap / click / arrows / any controller --- */
export type InputAction='SELECT_UP'|'SELECT_DOWN'|'SELECT_LEFT'|
 'SELECT_RIGHT'|'CONFIRM'|'BACK'|'BYPASS'|'OPEN_TOWN'|'SCROLL_UP'|
 'SCROLL_DOWN';
export interface Binding{action:InputAction;keyboard:string;
 controller:string;touch:string}
export const DEFAULT_BINDINGS:Binding[]=[
 {action:'SELECT_UP',keyboard:'ArrowUp',controller:'D-pad Up',touch:'Swipe up'},
 {action:'SELECT_DOWN',keyboard:'ArrowDown',controller:'D-pad Down',touch:'Swipe down'},
 {action:'SELECT_LEFT',keyboard:'ArrowLeft',controller:'D-pad Left',touch:'Swipe left'},
 {action:'SELECT_RIGHT',keyboard:'ArrowRight',controller:'D-pad Right',touch:'Swipe right'},
 {action:'CONFIRM',keyboard:'Enter',controller:'A / Cross',touch:'Tap'},
 {action:'BACK',keyboard:'Escape',controller:'B / Circle',touch:'Back button'},
 {action:'BYPASS',keyboard:'Tab',controller:'Y / Triangle',touch:'Swipe away'},
 {action:'OPEN_TOWN',keyboard:'E',controller:'X / Square',touch:'Tap toggle'},
 {action:'SCROLL_UP',keyboard:'PageUp',controller:'LB / L1',touch:'Scroll'},
 {action:'SCROLL_DOWN',keyboard:'PageDown',controller:'RB / R1',touch:'Scroll'}];
/* Settings remap: swap any button/command; conflicts reported,
 * never silently overwritten. Profiles persist per device. */
export function remap(bindings:Binding[],action:InputAction,
 device:'keyboard'|'controller'|'touch',value:string){
 const clash=bindings.find(b=>b.action!==action&&b[device]===value);
 if(clash)return{ok:false as const,bindings,
  error:`${value} already = ${clash.action}; swap or pick another`};
 return{ok:true as const,error:null,
  bindings:bindings.map(b=>b.action===action?{...b,[device]:value}:b)};}
export function moveSelection(index:number,count:number,
 action:InputAction):number{
 if(count<=0)return 0;
 if(action==='SELECT_DOWN'||action==='SELECT_RIGHT')
  return(index+1)%count;
 if(action==='SELECT_UP'||action==='SELECT_LEFT')
  return(index-1+count)%count;
 return Math.min(Math.max(index,0),count-1);}
/* --- Zoom-up screen: everything about the place --- */
export interface InfoSection{id:string;label:string;icon:string;
 truth:'CONNECTED'|'NO_DATA'|'NOT_CONNECTED'|'KEY_REQUIRED';
 note:string}
export function placeSections(p:ApproachPlace):InfoSection[]{
 const layers=[{layer:'cameras',status:cameraUrl(p as Place)?'CONNECTED':'NOT_CONNECTED'},{layer:'civic311',status:civicUrl(p as Place)?'CONNECTED':'NOT_CONNECTED'},{layer:'air-model',status:'CONNECTED'}];
 const rows='weather|Weather|🌦️|weather,air|Air quality|🌫️|air-model,cameras|Public cameras|📹|cameras,civic|311 / civic|🏛️|civic311,news|Local news|📰|news,social|Town social|💬|social,aircraft|Aircraft overhead|✈️|aircraft,quakes|Earthquakes|🌋|quakes,marine|Water / marine|🌊|marine,people|People (click only)|🚶|,places|Places & buildings|🏙️|,things|Cars & things (click only)|🚗|,invest|Invest here|💼|,earnings|My earnings here|💰|';
 return rows.split(',').map(r=>{const[id,label,icon,layer]=r.split('|');
  const st=layers.find(l=>l.layer===layer)?.status;
  return{id,label,icon,note:'',truth:!layer?'NO_DATA':st?st as InfoSection['truth']:'CONNECTED'} as InfoSection;});}
/* --- Invest selector (scrollable) + earnings --- */
export interface InvestRow{id:string;label:string;kind:'BUSINESS'|
 'PROPERTY'|'DEX'|'EARNING_APP'|'MARKET';truth:'NO_DATA'|'LINK_OUT';
 price:'NO_DATA';action:'PREPARE_ONLY'}
export const INVEST_KINDS:InvestRow['kind'][]=
 ['BUSINESS','PROPERTY','DEX','EARNING_APP','MARKET'];
export function investRows(p:ApproachPlace):InvestRow[]{
 return INVEST_KINDS.map(k=>({id:`${p.name}-${k}`.toLowerCase(),
  label:`${k.replace('_',' ')} in ${p.name}`,kind:k,truth:'NO_DATA',
  price:'NO_DATA',action:'PREPARE_ONLY'}));}
export interface EarningsHere{place:string;
 real:{amount:number|null;truth:'NO_DATA'|'CONNECTED'};
 paper:{amount:number|null;truth:'NO_DATA'|'CONNECTED'}}
export const earningsHere=(place:string,
 real:number|null=null,paper:number|null=null):EarningsHere=>({place,
 real:{amount:real,truth:real===null?'NO_DATA':'CONNECTED'},
 paper:{amount:paper,truth:paper===null?'NO_DATA':'CONNECTED'}});
export const TOWN_RULES=['toggle appears on approach, bypass anytime',
 'tap/click/arrows/controller all select; remap in Settings',
 'zoom screen = all place info in one place',
 'people/places/things click-only descriptions, no tracking',
 'invest prepare-only, owner approves every deal',
 'real vs paper earnings separate, NO_DATA never $0'] as const;
/* Extra place-info sources (scout-verified keyless, cached). */
export const PLACE_INFO_SOURCES=[
 {id:'wikipedia-geo',label:'Nearby notable places',auth:'KEYLESS',
  note:'',
  url:(p:ApproachPlace)=>`https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${p.lat}|${p.lon}&gsradius=10000&gslimit=50&format=json&origin=*`},
 {id:'osm-poi',label:'Shops & places (OSM)',auth:'KEYLESS',
  note:'',
  url:(_p:ApproachPlace)=>'https://overpass-api.de/api/interpreter'},
 {id:'census-acs',label:'Population & income (free key, owner tap)',auth:'KEY_REQUIRED',
  note:'',
  url:(_p:ApproachPlace)=>'https://api.census.gov/data/2023/acs/acs5'},
 {id:'nws',label:'Official alerts (US)',auth:'KEYLESS',
  note:'',
  url:(p:ApproachPlace)=>`https://api.weather.gov/alerts/active?point=${p.lat},${p.lon}`}] as const;
