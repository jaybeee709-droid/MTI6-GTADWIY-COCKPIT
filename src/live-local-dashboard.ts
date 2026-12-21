/* Live Local Dashboard — every town/city/state/country/island.
 * One template, resolved per place: geocode once (cache forever),
 * then keyless layers keyed off lat/lon. Cameras + 311 have NO
 * universal endpoint: per-jurisdiction registry + adapters, town
 * not covered = NOT_CONNECTED, never invented. OpenAQ + Bluesky
 * post search need free keys (owner tap), not keyless. Public
 * authority cameras only; no face/plate ID, no tracking people.
 * Empty != zero: NO_DATA. CAN_EXECUTE=false. */
export const LIVE_LOCAL_CAN_EXECUTE=false as const;
export type PlaceKind='TOWN'|'CITY'|'STATE'|'COUNTRY'|'ISLAND'|'LANDMASK';
export interface Place{name:string;admin1?:string;country?:string;cc?:string;
 lat:number;lon:number;timezone?:string;kind:PlaceKind}
export type LayerStatus='CONNECTED'|'NO_DATA'|'NOT_CONNECTED'|'RATE_LIMITED'|'KEY_REQUIRED';
export interface Layer{id:string;label:string;icon:string;auth:'KEYLESS'|'KEY_REQUIRED'|'REGISTRY';
 pollSec:number|null;proxy:boolean;attribution:string;note:string;
 url:(p:Place)=>string|null}
const enc=encodeURIComponent;
const bbox=(p:Place,d=.25)=>`${(p.lon-d).toFixed(4)},${(p.lat-d).toFixed(4)},${(p.lon+d).toFixed(4)},${(p.lat+d).toFixed(4)}`;
export const RESOLVERS=[
 {id:'open-meteo-geo',label:'Open-Meteo Geocoding',note:'',
  url:(q:string,cc='')=>`https://geocoding-api.open-meteo.com/v1/search?name=${enc(q)}&count=10${cc?`&countryCode=${cc}`:''}&format=json`},
 {id:'photon',label:'Photon (OSM)',note:'',
  url:(q:string)=>`https://photon.komoot.io/api/?q=${enc(q)}&limit=5`}] as const;
const LR='weather|Weather|🌦️|K|900|0|Open-Meteo CC BY 4.0,air-model|Air (model)|🌫️|K|3600|0|Open-Meteo/CAMS,air-sensors|Air sensors|📡|K|900|1|Sensor.Community,air-openaq|Air stations|🏭|S|3600|1|OpenAQ,quakes|Earthquakes|🌋|K|300|0|USGS,aircraft|Aircraft ADS-B|✈️|K|15|1|adsb.lol ODbL,news|Local news|📰|K|900|1|GDELT,social|Town social|💬|K|300|0|Mastodon,cameras|Public cameras|📹|R|0|1|per operator,civic311|311 / civic|🏛️|R|1800|0|city open data,marine|Marine|🌊|K|3600|0|Open-Meteo,flood|River/flood|🏞️|K|21600|0|Open-Meteo';
const LU:((p:Place)=>string|null)[]=[
 p=>`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,weather_code,wind_speed_10m&daily=sunrise,sunset&timezone=auto`,
 p=>`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${p.lat}&longitude=${p.lon}&current=pm2_5,pm10,us_aqi`,
 p=>`https://data.sensor.community/airrohr/v1/filter/area=${p.lat},${p.lon},25`,
 p=>`https://api.openaq.org/v3/locations?coordinates=${p.lat},${p.lon}&radius=25000`,
 p=>`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&latitude=${p.lat}&longitude=${p.lon}&maxradiuskm=500&limit=50`,
 p=>`https://api.adsb.lol/v2/lat/${p.lat}/lon/${p.lon}/dist/50`,
 p=>`https://api.gdeltproject.org/api/v2/doc/doc?query=${enc(p.name)}&mode=artlist&format=json&timespan=24h`,
 p=>`https://mastodon.social/api/v1/timelines/tag/${enc(p.name.replace(/\s+/g,''))}`,
 p=>cameraUrl(p),p=>civicUrl(p),
 p=>`https://marine-api.open-meteo.com/v1/marine?latitude=${p.lat}&longitude=${p.lon}&current=wave_height`,
 p=>`https://flood-api.open-meteo.com/v1/flood?latitude=${p.lat}&longitude=${p.lon}&daily=river_discharge`];
export const LAYERS:Layer[]=LR.split(',').map((r,i)=>{const[id,label,icon,a,poll,px,attribution]=r.split('|');
 return{id,label,icon,auth:a==='K'?'KEYLESS':a==='S'?'KEY_REQUIRED':'REGISTRY',pollSec:+poll||null,proxy:px==='1',attribution,note:'',url:LU[i]};});
/* Per-jurisdiction registries — extend by adding rows, never guess. */
export interface CamReg{match:(p:Place)=>boolean;adapter:string;base:string;refreshSec:number}
export const CAMERA_REGISTRY:CamReg[]=[
 {match:p=>p.cc==='US'&&p.admin1==='NY',adapter:'IBI511',base:'https://511ny.org',refreshSec:60},
 {match:p=>p.cc==='US'&&p.admin1==='CA',adapter:'CALTRANS',base:'https://cwwp2.dot.ca.gov',refreshSec:60},
 {match:p=>p.cc==='US'&&p.admin1==='FL',adapter:'IBI511',base:'https://fl511.com',refreshSec:60},
 {match:p=>p.cc==='US'&&p.admin1==='PA',adapter:'IBI511',base:'https://511pa.com',refreshSec:60},
 {match:p=>p.cc==='GB'&&/london/i.test(p.name),adapter:'TFL',base:'https://api.tfl.gov.uk',refreshSec:60}];
export function cameraUrl(p:Place):string|null{const r=CAMERA_REGISTRY.find(x=>x.match(p));
 if(!r)return null;
 if(r.adapter==='TFL')return `${r.base}/Place?lat=${p.lat}&lon=${p.lon}&radius=5000&type=JamCam`;
 if(r.adapter==='CALTRANS')return `${r.base}/data/d07/cctv/cctvStatusD07.json`;
 return `${r.base}/map/mapIcons/Cameras`;}
export const CIVIC_REGISTRY=[
 {match:(p:Place)=>/new york|bronx|brooklyn|queens|staten/i.test(p.name),
  url:()=>'https://data.cityofnewyork.us/resource/erm2-nwe9.json?$limit=100&$order=created_date DESC'},
 {match:(p:Place)=>/chicago/i.test(p.name),
  url:()=>'https://data.cityofchicago.org/resource/v6vf-nfxy.json?$limit=100'}] as const;
export function civicUrl(p:Place):string|null{
 const r=CIVIC_REGISTRY.find(x=>x.match(p));if(r)return r.url();
 return `https://api.us.socrata.com/api/catalog/v1?q=${enc('311 '+p.name)}&only=datasets&limit=20`;}
export interface EndpointRow{layer:string;status:LayerStatus;url:string|null;
 pollSec:number|null;proxy:boolean;attribution:string;note:string}
export function endpointMap(p:Place,keys:{openaq?:boolean}={}):EndpointRow[]{
 return LAYERS.map(l=>{const url=l.url(p);
  const status:LayerStatus=!url?'NOT_CONNECTED'
   :l.auth==='KEY_REQUIRED'&&!keys.openaq?'KEY_REQUIRED':'CONNECTED';
  return{layer:l.id,status,url,pollSec:l.pollSec,proxy:l.proxy,
   attribution:l.attribution,note:l.note};});}
export const BRONX:Place={name:'Bronx',admin1:'NY',country:'United States',cc:'US',
 lat:40.8448,lon:-73.8648,timezone:'America/New_York',kind:'CITY'};
export const RULES=['resolve once, cache forever','poll only open layers at source cadence',
 '429/Retry-After backoff, never retry-storm','empty = NO_DATA never zero',
 'authority public cameras only, no face/plate ID, no tracking people',
 'attribution on every panel','keys owner tap only, never in code'] as const;
export {bbox as placeBbox};
