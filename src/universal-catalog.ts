/* Universal Web Catalog (owner Dec 19 late): if it's on the web,
 * get it + customize — wear, jewels, cars, planes, bikes, watches,
 * hats, phones, sneakers, land, formal. Free/fake = SIMULATION
 * labelled; real buy = official link, owner approves/pays.
 * No copyrighted assets/logos embedded; procedural custom versions. */
export const UC_CATEGORIES = [
  { id:'wear',label:'👕 Wear',icon:'👕' },{ id:'jewels',label:'💎 Jewels',icon:'💎' },
  { id:'cars',label:'🚗 Cars',icon:'🚗' },{ id:'planes',label:'✈️ Planes',icon:'✈️' },
  { id:'bikes',label:'🏍️ Bikes',icon:'🏍️' },{ id:'watches',label:'⌚ Watches',icon:'⌚' },
  { id:'hats',label:'🧢 Hats',icon:'🧢' },{ id:'phones',label:'📱 Phones',icon:'📱' },
  { id:'sneakers',label:'👟 Sneakers',icon:'👟' },{ id:'land',label:'🌍 Land',icon:'🌍' },
  { id:'formal',label:'🤵 Formal',icon:'🤵' },{ id:'crowns',label:'👑 Crowns & Armor',icon:'👑' },
] as const;
export type UcCategory = typeof UC_CATEGORIES[number]['id'];
export interface UcItem { id:string; name:string; category:UcCategory; tier:'high'|'mid'|'low'|'independent'; swatch:string; accent:string; search:string }
const mk=(category:UcCategory,rows:[string,string,string,string][]):UcItem[]=>rows.map(([name,tier,swatch,accent],i)=>({id:`uc-${category}-${i}`,name,category,tier:tier as UcItem['tier'],swatch,accent,search:name}));
export const UC_ITEMS: UcItem[] = [
 ...mk('wear',[['Luxury tailored outfit','high','#111827','#f5c542'],['Streetwear set','mid','#4c1d95','#fff'],['Everyday denim set','low','#1d4ed8','#f59e0b'],['Independent couture robe','independent','#7a1f2b','#e8b64c']]),
 ...mk('jewels',[['Diamond jewel set','high','#e0f2fe','#38bdf8'],['Gold chains layered','high','#f5c542','#e11d48'],['Gemstone rings','mid','#a855f7','#f5c542'],['Independent handmade jewels','independent','#10b981','#f5c542']]),
 ...mk('cars',[['Luxury supercar style','high','#111827','#f5c542'],['Classic muscle car style','mid','#7a1f2b','#e5e7eb'],['Everyday SUV style','low','#334155','#38bdf8'],['Custom lowrider style','independent','#4c1d95','#f59e0b']]),
 ...mk('planes',[['Private jet style','high','#f8fafc','#d9a441'],['Propeller plane style','mid','#7a1f2b','#fff'],['Glider style','low','#38bdf8','#fff'],['Custom stunt plane','independent','#f59e0b','#111827']]),
 ...mk('bikes',[['Luxury motorcycle style','high','#111827','#f5c542'],['Cruiser bike style','mid','#451a03','#e5e7eb'],['City bicycle','low','#14532d','#fff'],['Custom chopper style','independent','#7a1f2b','#f5c542']]),
 ...mk('watches',[['Diamond luxury watch style','high','#e0f2fe','#f5c542'],['Gold watch style','high','#f5c542','#111827'],['Sport watch','low','#111827','#32d74b'],['Independent designer watch','independent','#4c1d95','#e8b64c']]),
 ...mk('hats',[['Golden crown hat','high','#f5c542','#e11d48'],['Designer cap style','mid','#111827','#fff'],['Everyday cap','low','#1d4ed8','#fff'],['Independent custom hat','independent','#7a1f2b','#f5c542']]),
 ...mk('phones',[['Flagship phone style','high','#111827','#38bdf8'],['Gold phone style','high','#f5c542','#111827'],['Everyday phone','low','#334155','#fff'],['Custom jewel phone','independent','#4c1d95','#e11d48']]),
 ...mk('sneakers',[['Luxury sneaker style','high','#f8fafc','#f5c542'],['High-top sneaker style','mid','#7a1f2b','#fff'],['Running sneaker','low','#14532d','#32d74b'],['Independent custom sneaker','independent','#f59e0b','#111827']]),
 ...mk('land',[['Luxury estate land','high','#14532d','#f5c542'],['City plot','mid','#334155','#38bdf8'],['Country land','low','#65a30d','#fff'],['Island land','independent','#0ea5e9','#fef3c7']]),
 ...mk('formal',[['Black-tie tuxedo style','high','#111827','#f5c542'],['White formal suit','high','#f8fafc','#d9a441'],['Everyday formal blazer','low','#334155','#fff'],['Independent formal couture','independent','#4c1d95','#e8b64c']]),
 ...mk('crowns',[['Royal jewel crown','high','#f5c542','#e11d48'],['Ornate gold armor + wings','high','#e8b64c','#f8fafc'],['Silver armor + wings','high','#c8cfd8','#38bdf8'],['Custom crown design','independent','#a855f7','#f5c542']]),
];
export function ucSearch(term:string,cat?:string){const t=term.trim().toLowerCase();return UC_ITEMS.filter(i=>(!cat||cat==='all'||i.category===cat)&&(!t||`${i.name} ${i.category} ${i.tier}`.toLowerCase().includes(t)));}
export function ucWebLinks(term:string){const t=encodeURIComponent(term.trim()||'luxury crown armor');return[
 {label:'Web shopping search',url:`https://www.google.com/search?tbm=shop&q=${t}`},
 {label:'Wikimedia Commons images',url:`https://commons.wikimedia.org/w/index.php?search=${t}`},
 {label:'Met Open Access',url:`https://www.metmuseum.org/art/collection/search#!?q=${t}`},
 {label:'Official brand / store search',url:`https://www.google.com/search?q=${t}+official+store`}];}
/** STAR command: "STAR get me a gold car" / "customize red sneakers free" */
export function parseStarCatalogCommand(text:string){
 const t=text.toLowerCase();
 const cat=UC_CATEGORIES.find(c=>t.includes(c.id)||t.includes(c.label.split(' ')[1]?.toLowerCase()??'~')||(c.id==='cars'&&/\bcar\b/.test(t))||(c.id==='planes'&&/\b(plane|jet|fly)\b/.test(t))||(c.id==='bikes'&&/\b(bike|motorcycle)\b/.test(t))||(c.id==='wear'&&/\b(clothes|outfit|wear)\b/.test(t)));
 const colors:Record<string,string>={gold:'#f5c542',red:'#e11d48',blue:'#2563eb',purple:'#8B5CFF',green:'#32D74B',black:'#111827',white:'#f8fafc',silver:'#c8cfd8',pink:'#ec4899',orange:'#f97316'};
 const color=Object.keys(colors).find(c=>t.includes(c));
 const mode=/\b(buy|real|order)\b/.test(t)?'REAL_BUY_OWNER_APPROVES':'SIMULATION_FREE';
 const item=cat?UC_ITEMS.find(i=>i.category===cat.id):undefined;
 return {category:cat?.id??null,item:item??null,color:color?colors[color]:null,colorName:color??null,mode,
  reply:cat?`STAR: ${item?.name} ready${color?` in ${color}`:''} — ${mode==='SIMULATION_FREE'?'FREE SIMULATION, customize it your way.':'REAL buy: official link, you approve/pay.'}`:'STAR: say wear, jewels, car, plane, bike, watch, hat, phone, sneakers, land, formal or crown.'};
}
export interface UcOwned { itemId:string; name:string; category:string; color:string; accent:string; mode:string; at:string }
export const UC_KEY='mti6_universal_catalog_v1';
export function loadOwned():UcOwned[]{try{const v=JSON.parse(localStorage.getItem(UC_KEY)??'[]');return Array.isArray(v)?v:[];}catch{return[];}}
export function saveOwned(o:UcOwned[]){try{localStorage.setItem(UC_KEY,JSON.stringify(o.slice(0,200)));}catch{/*noop*/}}
