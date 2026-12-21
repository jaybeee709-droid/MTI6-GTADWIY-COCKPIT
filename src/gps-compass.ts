/* GPS Compass — Free Roam/Drone/Story. Tap compass: full map,
 * place name top-center scrolling as pin hovers state/city/town/
 * water; bottom scrollable selector + toggle buttons. Pin drag/
 * click/voice: spawn now, auto-cruise, or manual (walk/car/bike).
 * Team pins colour-assigned. Place/people/thing info click-only
 * description, no tracking. Invest prepare-only, earnings NO_DATA
 * never $0, CAN_EXECUTE=false. Reverse-geocode/route keyless
 * Photon/Valhalla slots; offline = NO_DATA, never invented. */
import{distKm}from'./town-approach';
export const GPS_CAN_EXECUTE=false as const;
export interface Pin{lat:number;lon:number;name:string;kind:string;
 color:string;assignee:string}
export type TravelMode='SPAWN'|'CRUISE'|'MANUAL';
export type Vehicle='WALK'|'RUN'|'BIKE'|'CAR'|'BOAT'|'PLANE'|'DRONE';
export const TEAM_COLORS=['#00B7FF','#32D74B','#FFB020','#8B5CFF',
 '#FF6B9D','#00E5C7','#FF8A3D','#4D7CFE','#D9A441','#7CFF6B',
 '#FF4D6D','#B8F1FF','#E8FF47'];
export const SELECTOR=[
 ['gps','🧭 GPS'],['route','🛣️ Route'],['spawn','⚡ Spawn'],
 ['cruise','🚗 Cruise'],['manual','🚶 Manual'],
 ['team','👥 Team'],['voice','🎤 Voice'],
 ['town','🏙️ Town'],['invest','💼 Invest'],
 ['earnings','💰 Earnings'],['cameras','📹 Cameras'],
 ['weather','🌦️ Weather'],['news','📰 Local news'],
 ['traffic','🚦 Traffic'],['air','🌫️ Air'],['quakes','🌋 Quakes'],
 ['marine','🌊 Water/marine'],['places','📍 Places'],
 ['people','🧍 People'],
 ['things','🚙 Things'],
 ['quality','🗺️ Quality'],['layers','🎛️ Layers'],
 ['settings','⚙️ Remap']] as const;
export const TOGGLES=['GPS','ROUTE_LINE','TRAFFIC','CAMERAS','WEATHER',
 'NEWS','INVEST_PINS','EARNINGS','TEAM_PINS','LABELS','SATELLITE',
 'NIGHT','VOICE'] as const;
export function bearing(a:{lat:number;lon:number},b:{lat:number;lon:number}){
 const r=(d:number)=>d*Math.PI/180,y=Math.sin(r(b.lon-a.lon))*
  Math.cos(r(b.lat)),x=Math.cos(r(a.lat))*Math.sin(r(b.lat))-
  Math.sin(r(a.lat))*Math.cos(r(b.lat))*Math.cos(r(b.lon-a.lon));
 return(Math.atan2(y,x)*180/Math.PI+360)%360;}
export const compassLabel=(deg:number)=>['N','NE','E','SE','S','SW','W','NW']
 [Math.round(((deg%360)+360)%360/45)%8];
export function etaMin(km:number,v:Vehicle){const kmh:Record<Vehicle,number>=
 {WALK:5,RUN:12,BIKE:18,CAR:50,BOAT:35,PLANE:700,DRONE:60};
 return km/kmh[v]*60;}
export function plan(from:{lat:number;lon:number},pin:Pin,mode:TravelMode,
 vehicle:Vehicle){const km=distKm(from,pin);
 return{pin,mode,vehicle,km,bearing:bearing(from,pin),
  compass:compassLabel(bearing(from,pin)),
  etaMin:mode==='SPAWN'?0:etaMin(km,vehicle),
  truth:mode==='SPAWN'?'GAME_SPAWN':'GAME_ROUTE_ESTIMATE',
  note:mode};}
/* Voice: "go to Bronx", "spawn team GAD to Miami", "cruise to lake".
 * Parse only; geocode slot resolves name, unknown = NO_DATA. */
export function parseVoice(text:string){const t=text.toLowerCase().trim();
 const mode:TravelMode=/spawn|teleport|appear/.test(t)?'SPAWN'
  :/cruise|drive|auto/.test(t)?'CRUISE':'MANUAL';
 const m=t.match(/(?:go to|spawn(?: team)?(?: \w+)? to|cruise to|pin|destination)\s+(.+)$/);
 return{mode,destination:m?m[1].trim():null,
  truth:m?'PARSED_NEEDS_GEOCODE':'NO_DATA'};}
export const reverseGeocodeUrl=(lat:number,lon:number)=>
 `https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}`;
export const routeUrl=(a:{lat:number;lon:number},b:{lat:number;lon:number},
 v:Vehicle)=>`https://valhalla1.openstreetmap.de/route?json=`+
 encodeURIComponent(JSON.stringify({locations:[{lat:a.lat,lon:a.lon},
 {lat:b.lat,lon:b.lon}],costing:v==='WALK'||v==='RUN'?'pedestrian'
 :v==='BIKE'?'bicycle':'auto'}));
/* Hover name strip: pin crossing boundaries scrolls names. */
export function hoverName(pin:Pin,known:Pin[]){
 const near=[...known].sort((a,b)=>distKm(pin,a)-distKm(pin,b))[0];
 return near&&distKm(pin,near)<=nearRadius(near)?near.name
  :'NO_DATA — resolving place…';}
const nearRadius=(p:Pin)=>p.kind==='STATE'||p.kind==='COUNTRY'?300
 :p.kind==='WATER'?150:p.kind==='CITY'?40:15;
export const PLACE_INFO=['name','kind','state/country','weather','air',
 'cameras','311','news','traffic','invest selector','earnings real/paper',
 'people click-describe','places','cars/things click-describe',
 'on-body items','vehicle','health','coins'] as const;
