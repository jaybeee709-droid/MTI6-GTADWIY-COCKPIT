/* Regional People + Place Gauges (owner Dec 22, 2026).
 * Auto-pick the city/region we're in, grab a persona: style,
 * dress, hair, walk, talk, car, phone, greeting — choices that
 * vary person to person, never a rule about real residents.
 * Personas/fashion = authored SIMULATED game content; live
 * gauges only from named keyless providers with timestamp,
 * else NO_DATA. Accent never faked (device voice or NO_DATA).
 * No tracking people. CAN_EXECUTE=false. */
import type{Place}from'./live-local-dashboard';
export const RP_CAN_EXECUTE=false as const;
export const RP_HONESTY='SIMULATED fictional people — style choices vary per person, not claims about real residents. Live = named source+time, missing = NO_DATA. No tracking.';
/* id|label|match|lang|fashion|talk|greeting (hair/walk/car/phone shared pools)
 * choices separated by ; — climate/context styles, mixed freely. */
const R=[
'bronx|Bronx, New York|bronx|en-US|hoodie+sneakers;puffer coat;denim set;athleisure|direct+friendly;expressive;quick greetings|Yo, welcome to the Bronx!',
'nyc|New York City|new york,brooklyn,queens,manhattan,staten|en-US|black coat+boots;streetwear;business casual;vintage denim|fast+direct;dry humor;multilingual mix|Hey, welcome to New York!',
'new-england|New England|boston,massachusetts,connecticut,vermont,maine,new hampshire,rhode island,ma,ct,vt,me,nh,ri|en-US|flannel layers;wool coat;boat shoes;preppy casual|reserved+friendly;dry wit|Hey, welcome in!',
'mid-atlantic|Mid-Atlantic|philadelphia,pennsylvania,new jersey,maryland,delaware,dc,pa,nj,md,de|en-US|hoodie+jeans;work boots;athleisure;blazer casual|warm+direct;sports talk|Hey, welcome!',
'south|Southern US|georgia,atlanta,alabama,mississippi,tennessee,carolina,kentucky,virginia,ga,al,ms,tn,sc,nc,ky|en-US|summer dress;jeans+tee;church formal;boots+hat|warm greetings;storytelling;polite+sir/maam|Hey yall, welcome!',
'texas|Texas|texas,houston,dallas,austin,san antonio,tx|en-US|boots+jeans;western shirt;summer casual;team gear|friendly+big greetings;bilingual mix|Howdy, welcome to Texas!',
'midwest|Midwest|chicago,illinois,ohio,michigan,wisconsin,minnesota,indiana,iowa,missouri,il,oh,mi,wi,mn,in,ia,mo|en-US|winter coat layers;flannel;team hoodie;workwear|friendly small talk;straightforward|Hey there, welcome!',
'mountain|Mountain West|denver,colorado,utah,arizona,nevada,montana,wyoming,idaho,co,ut,az,nv,mt,wy,id|en-US|hiking layers;puffer+boots;western casual;athleisure|easygoing;outdoors talk|Hey, welcome to the mountains!',
'california|California|california,los angeles,san francisco,san diego,sacramento,ca|en-US|hoodie+shorts;skate style;beach casual;tech casual|casual+friendly;slang mix|Hey, welcome to California!',
'pacific-nw|Pacific Northwest|seattle,portland,washington,oregon,wa,or|en-US|rain jacket;flannel;hiking boots;thrift vintage|calm+friendly;coffee talk|Hey, welcome!',
'louisiana|Louisiana|louisiana,new orleans,baton rouge,la|en-US|bright summer colors;festival style;jeans+tee;formal Sunday|warm+musical;French/Creole phrases|Hey cher, welcome!',
'florida-caribbean|Florida + Caribbean|florida,miami,orlando,tampa,jamaica,kingston,bahamas,haiti,dominican,puerto rico,trinidad,fl|en|bright colors;beach casual;linen;festival style|warm+expressive;Spanish/Creole mix|Welcome, make yourself at home!',
'uk|United Kingdom|london,united kingdom,england,scotland,wales,gb|en-GB|rain coat;smart casual;football scarf;vintage coat|dry humor;polite queue talk|Alright, welcome!',
'europe|Europe|paris,france,germany,berlin,spain,madrid,italy,rome,netherlands,amsterdam|en|tailored coat;smart casual;scarf layers;minimal style|reserved+friendly;multilingual|Welcome!',
'west-africa|West Africa|lagos,nigeria,ghana,accra,senegal,dakar|en|ankara prints;bright formal;casual tee+jeans;traditional robe|warm+expressive;multilingual greetings|Welcome, you are home!',
'middle-east|Middle East|dubai,uae,saudi,riyadh,qatar,doha,egypt,cairo|ar|modest formal;white robe;smart casual;summer linen|warm hospitality;tea talk|Ahlan wa sahlan, welcome!',
'south-asia|South Asia|mumbai,india,delhi,pakistan,karachi,bangladesh,dhaka|hi|kurta;bright sari colors;casual shirt+jeans;festival formal|warm+family talk;multilingual|Namaste, welcome!',
'east-asia|East Asia|tokyo,japan,seoul,korea,beijing,china,shanghai|ja|minimal streetwear;smart coat;anime tee;formal suit|polite+reserved;friendly bow|Welcome!',
'latin-america|Latin America|mexico,mexico city,colombia,bogota,peru,lima,brazil,sao paulo,argentina|es|bright casual;jeans+tee;football jersey;summer dress|warm+expressive;Spanish/Portuguese|Bienvenidos, welcome!',
'pacific-islands|Pacific Islands|fiji,suva,samoa,tonga,hawaii,honolulu|en|floral shirt;island dress;beach casual;formal lavalava|warm+welcoming;family talk|Bula, welcome!',
];
export interface Region{id:string;label:string;match:string[];lang:string;
 fashion:string[];talk:string[];greeting:string}
export const REGIONS:Region[]=R.map(r=>{const p=r.split('|');
 const c=(s:string)=>s.split(';').map(x=>x.trim());
 return{id:p[0],label:p[1],match:p[2].split(','),lang:p[3],fashion:c(p[4]),
  talk:c(p[5]),greeting:p[6]};});
export const regionById=(id:string)=>REGIONS.find(r=>r.id===id)??REGIONS[0];
/* Auto-pick region from resolved place; NO_DATA fallback = null. */
export function resolveRegion(p:Partial<Place>&{name?:string}):Region|null{
 const hay=[p.name,p.admin1,p.country,p.cc].filter(Boolean).join(' ').toLowerCase();
 if(!hay)return null;
 let best:Region|null=null,score=0;
 for(const r of REGIONS){let s=0;
  for(const t of r.match)if(hay.includes(t))s+=t.length;
  if(s>score){score=s;best=r;}}
 return best;}
const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)
 h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;};
const pick=<T,>(a:T[],seed:number,salt:number)=>a[(seed>>>salt)%a.length];
const HAIR=['braids','afro','fade','ponytail','locs','curls','bun','waves','bob','headwrap','beard+cap','short crop'];
const WALK=['fast city stride','relaxed stroll','brisk pace','easy stroll','trail pace','dance bounce','steady pace','hurried pace'];
const CARS=['SUV','sedan','pickup','hatchback','EV','bus rider','bike','motorbike','train rider','convertible'];
const PHONES=['Android','Galaxy','iPhone','Pixel'];
/* People roles everywhere — by place kind. */
export const ROLES:Record<string,string[]>={CITY:['shopkeeper','bus driver','student','nurse','musician','vendor','teacher','chef','barber','office worker','athlete','elder'],
TOWN:['farmer','shopkeeper','teacher','mechanic','nurse','vendor','coach','elder','student','driver'],
STATE:['teacher','nurse','farmer','driver','vendor','office worker','musician','mechanic','student','elder'],
COUNTRY:['teacher','farmer','vendor','nurse','musician','driver','student','elder','chef','athlete'],
WATER:['fisher','boat captain','lifeguard','dock worker','swimmer','ferry crew','vendor','diver'],
SKY:['pilot','flight crew','air traffic','traveler','drone operator','skydiver','mechanic'],
BUSINESS:['owner','cashier','manager','customer','delivery driver','cleaner'],
CHURCH:['pastor','usher','choir singer','greeter','member','visitor'],
SCHOOL:['teacher','student','principal','coach','librarian','parent'],
LAW:['officer','clerk','lawyer','judge','security','visitor'],
NEIGHBORHOOD:['elder','neighbor','kid','vendor','mail carrier','dog walker'],
HOSPITAL:['nurse','doctor','patient','reception','medic','visitor'],
MARKET:['vendor','shopper','butcher','baker','delivery driver','elder'],
PARK:['jogger','kid','elder','vendor','coach','dog walker'],
AIRPORT:['pilot','flight crew','traveler','security','clerk','driver'],
PORT:['captain','dock worker','fisher','ferry crew','customs','traveler']};
export const ROLE_PLACES=Object.keys(ROLES);
const PERSONALITY=['Friendly','Reserved','Cheerful','Calm','Energetic','Thoughtful','Funny','Proud'];
export interface Persona{seed:number;region:string;role:string;personality:string;fashion:string;
 hair:string;walk:string;talk:string;car:string;phone:string;greeting:string;
 lang:string;pitch:number;rate:number;truth:'SIMULATED'}
export function persona(seed:number,regionId:string,kind='CITY'):Persona{
 const r=regionById(regionId),s=hash(regionId+seed+kind);
 return{seed,region:r.label,role:pick(ROLES[kind]??ROLES.CITY,s,1),personality:pick(PERSONALITY,s,3),
  fashion:pick(r.fashion,s,5),hair:pick(HAIR,s,7),walk:pick(WALK,s,9),
  talk:pick(r.talk,s,11),car:pick(CARS,s,13),phone:pick(PHONES,s,15),
  greeting:r.greeting,lang:r.lang,pitch:0.8+((s>>17)%9)*0.05,
  rate:0.85+((s>>21)%7)*0.05,truth:'SIMULATED'};}
export const personas=(regionId:string,n=6,base=1,kind='CITY')=>
 Array.from({length:n},(_,i)=>persona(base+i*7,regionId,kind));
/* Gauges on entering country/state/city/town/water/sky.
 * id|label|icon|low|high|kinds(A land,C city,W water,S sky)|source */
const G=[
'mood|People mood|😊|Tense|Celebrating|A|SIM','friend|Friendliness|🤝|Reserved|Warm welcome|A|SIM',
'pace|Street pace|🚶|Slow|Fast|A|SIM','fashion|Fashion flair|👗|Plain|Bold|A|SIM',
'talk|Talkativeness|💬|Quiet|Talkative|A|SIM','accent|Accent influence|🗣️|Subtle|Strong|A|SIM',
'lang|Language variety|🌐|One|Many|A|SIM','safety|Safety feel (game)|🛡️|Watchful|Relaxed|A|SIM',
'traffic|Traffic|🚦|Empty|Gridlock|C|SIM','noise|Noise|🔊|Quiet|Loud|C|SIM',
'buzz|News buzz|📰|Quiet|Big stories|A|LIVE_NEWS','wx|Weather comfort|🌤️|Rough|Perfect|A|LIVE_WX',
'air|Air quality|🌫️|Poor|Clean|A|LIVE_AIR','opp|Opportunity|💼|Quiet|Booming|C|SIM',
'water|Water danger|🌊|Calm|Dangerous|W|SIM','waves|Wave height|🏄|Flat|Big surf|W|LIVE_WX',
'boats|Boats around|⛵|None|Busy harbor|W|SIM','sky|Air traffic|✈️|Empty|Busy skies|S|SIM',
'wind|Wind up high|💨|Calm|Strong|S|LIVE_WX','view|View clarity|🔭|Hazy|Crystal|S|SIM'];
export type PlaceKind2='COUNTRY'|'STATE'|'CITY'|'TOWN'|'WATER'|'SKY';
export const PLACE_KINDS2:PlaceKind2[]=['COUNTRY','STATE','CITY','TOWN','WATER','SKY'];
export interface Gauge{id:string;label:string;icon:string;low:string;high:string;
 kinds:string;source:string;value:number|null;truth:string}
export function gauges(place:string,kind:PlaceKind2,
 live:Record<string,number>={}):Gauge[]{
 const k=kind==='WATER'?'W':kind==='SKY'?'S':kind==='CITY'||kind==='TOWN'?'C':'A';
 return G.map(r=>r.split('|')).filter(p=>p[5].includes(k)||(k==='C'&&p[5]==='A'))
  .map(p=>{const liveV=live[p[0]];
   return{id:p[0],label:p[1],icon:p[2],low:p[3],high:p[4],kinds:p[5],source:p[6],
    value:liveV!=null?Math.max(0,Math.min(100,Math.round(liveV)))
     :p[6]==='SIM'?15+hash(place+p[0])%71:null,
    truth:liveV!=null?'LIVE':p[6]==='SIM'?'SIMULATED':'NO_DATA'};});}
/* Keyless providers per place (scout-verified Dec 22, 2026).
 * label|truth|url {q}=place query {lat}{lon} */
export const RP_PROVIDERS=[
'GDELT news (this place/state)|KEYLESS|LIVE','Photon place lookup (auto-pick city)|KEYLESS|LIVE',
'Open-Meteo weather+air+marine|KEYLESS|LIVE','USGS water gauges (US)|KEYLESS|LIVE',
'Wikipedia place facts|KEYLESS|REFERENCE','Wikidata (CC0)|KEYLESS|REFERENCE',
'Met Museum fashion by culture (CC0)|KEYLESS|REFERENCE','World Bank country data|KEYLESS|REFERENCE',
'Google News (link out, no CORS)|LINK_OUT|LINK','Guardian news|KEY_REQUIRED|OWNER_TAP',
'NYT news|KEY_REQUIRED|OWNER_TAP','US Census demographics|KEY_REQUIRED|OWNER_TAP',
'OpenAQ air stations|KEY_REQUIRED|OWNER_TAP'].map(r=>{const[label,truth,use]=r.split('|');
 return{label,truth,use};});
const enc=encodeURIComponent;
export const reverseUrl=(lat:number,lon:number)=>
 `https://photon.komoot.io/reverse?lon=${lon}&lat=${lat}`;
export function parsePhoton(j:any):Place|null{
 const f=j?.features?.[0]?.properties;if(!f)return null;
 const c=j.features[0].geometry?.coordinates??[0,0];
 return{name:f.city||f.name||f.county||'NO_DATA',admin1:f.state,
  country:f.country,cc:(f.countrycode||'').toUpperCase(),
  lat:c[1],lon:c[0],kind:'CITY'};}
export const newsUrl=(place:string)=>
 `https://api.gdeltproject.org/api/v2/doc/doc?query=${enc(place)}&mode=artlist&maxrecords=12&format=json&sort=datedesc`;
export const wxUrl=(lat:number,lon:number)=>
 `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m&timezone=auto`;
export const airUrl=(lat:number,lon:number)=>
 `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi`;
export const RP_KEY='mti6_regional_people_v1';
export interface RpState{regionId:string;kind:PlaceKind2;showGauges:boolean;seedBase:number}
export const loadRp=():RpState=>{try{const p=JSON.parse(localStorage.getItem(RP_KEY)??'null');
 return{regionId:REGIONS.some(r=>r.id===p?.regionId)?p.regionId:'bronx',
  kind:PLACE_KINDS2.includes(p?.kind)?p.kind:'CITY',
  showGauges:p?.showGauges!==false,seedBase:Number(p?.seedBase)||1};}
 catch{return{regionId:'bronx',kind:'CITY',showGauges:true,seedBase:1};}};
export const saveRp=(s:RpState)=>{try{localStorage.setItem(RP_KEY,JSON.stringify(s));}catch{}};
export function validateRegional():string[]{const bad:string[]=[];
 if(REGIONS.length!==20)bad.push('regions!=20');
 for(const r of REGIONS)if(!r.fashion.length||!r.talk.length)
  bad.push('empty:'+r.id);
 if(resolveRegion({name:'Houston',admin1:'TX'})?.id!=='texas')bad.push('resolve-texas');
 if(resolveRegion({name:'Nowhere'})!==null)bad.push('resolve-fallback');
 if(gauges('Bronx','WATER').some(g=>g.id==='traffic'))bad.push('water-gauges');
 if(gauges('Bronx','CITY').find(g=>g.id==='wx')?.value!==null)bad.push('wx-nodata');
 return bad;}
