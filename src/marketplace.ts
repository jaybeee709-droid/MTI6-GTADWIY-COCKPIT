// Wide-range marketplace (owner Dec 19 2026): buying / selling / renting
// out houses, businesses, vehicles, equipment etc. Prepare-only in MTI6,
// official marketplace links, owner approves and acts on official site.
// No listings, prices or earnings invented. CAN_EXECUTE=false.
export type MarketMode='buy'|'sell'|'rent-out'|'rent';
export interface MarketCategory{id:string;label:string;icon:string;modes:MarketMode[];
 official:{name:string;url:string}[];state:'NOT_CONNECTED';note:string}
const C=(id:string,label:string,icon:string,official:[string,string][],note:string):MarketCategory=>
 ({id,label,icon,modes:['buy','sell','rent-out','rent'],
  official:official.map(([name,url])=>({name,url})),state:'NOT_CONNECTED',note});
export const MARKET_CATEGORIES:MarketCategory[]=[
 C('houses','Houses','🏠',[['Zillow','https://www.zillow.com/'],['Realtor.com','https://www.realtor.com/'],['Redfin','https://www.redfin.com/']],'Buy/sell/rent out houses — public listings official only.'),
 C('businesses','Businesses','💼',[['BizBuySell','https://www.bizbuysell.com/'],['LoopNet','https://www.loopnet.com/'],['BizQuest','https://www.bizquest.com/']],'Buy/sell/rent out businesses & commercial space.'),
 C('vehicles','Vehicles','🚗',[['Cars.com','https://www.cars.com/'],['AutoTrader','https://www.autotrader.com/'],['Turo','https://turo.com/']],'Buy/sell cars; rent out via official platform rules.'),
 C('equipment','Equipment & tools','🛠️',[['eBay','https://www.ebay.com/'],['Facebook Marketplace','https://www.facebook.com/marketplace/'],['Home Depot rentals','https://www.homedepot.com/c/tool_and_truck_rental']],'Buy/sell/rent equipment & tools.'),
 C('electronics','Electronics','📱',[['eBay','https://www.ebay.com/'],['Best Buy','https://www.bestbuy.com/'],['Amazon','https://www.amazon.com/']],'Buy/sell electronics.'),
 C('furniture','Furniture & home','🛋️',[['IKEA','https://www.ikea.com/us/en/'],['Wayfair','https://www.wayfair.com/'],['Facebook Marketplace','https://www.facebook.com/marketplace/']],'Buy/sell/rent furniture.'),
 C('clothes','Clothes & shoes','👕',[['eBay','https://www.ebay.com/'],['Poshmark','https://poshmark.com/'],['Mercari','https://www.mercari.com/']],'Buy/sell clothes & shoes.'),
 C('boats-planes','Boats & planes','⛵',[['Boat Trader','https://www.boattrader.com/'],['Controller','https://www.controller.com/']],'Buy/sell/rent out boats & planes, official rules.'),
];
export interface MarketDraft{id:string;categoryId:string;mode:MarketMode;title:string;
 state:'PREPARED';price:'NO_DATA';note:string}
const KEY='mti6_marketplace_drafts_v1';
export function loadDrafts(st:Storage|null):MarketDraft[]{try{const p=JSON.parse(st?.getItem(KEY)??'[]');
 return Array.isArray(p)?p.filter(d=>d&&typeof d.title==='string'):[];}catch{return[];}}
export function saveDrafts(st:Storage|null,d:MarketDraft[]){try{st?.setItem(KEY,JSON.stringify(d));}catch{}}
export function prepareDraft(categoryId:string,mode:MarketMode,title:string):MarketDraft|null{
 if(!title.trim()||!MARKET_CATEGORIES.some(c=>c.id===categoryId))return null;
 return{id:`${categoryId}-${mode}-${title.trim().toLowerCase().replace(/\W+/g,'-')}`,categoryId,mode,
  title:title.trim(),state:'PREPARED',price:'NO_DATA',
  note:'Prepared in MTI6 only. Owner approves, lists/pays/rents on the official marketplace site.'};}
export function validateMarketplace():string[]{const e:string[]=[];
 if(MARKET_CATEGORIES.length!==8)e.push('categories');
 if(!MARKET_CATEGORIES.every(c=>c.modes.includes('rent-out')&&c.official.every(o=>o.url.startsWith('https://'))))e.push('modes official');
 if(prepareDraft('houses','rent-out','Test house')?.price!=='NO_DATA')e.push('draft');
 return e;}
