// Real store ordering (owner Dec 19 2026): enter a real store that exists
// on the world map and order if they deliver. MTI6 prepares the cart only;
// owner approves and pays on the store's official site. No credentials,
// no payment, no order placed from MTI6. CAN_EXECUTE=false.
export interface RealStore{id:string;label:string;icon:string;kind:string;
 officialUrl:string;deliveryUrl:string;delivery:'CHECK_OFFICIAL_SITE';
 state:'NOT_CONNECTED';note:string}
const S=(id:string,label:string,icon:string,kind:string,officialUrl:string,deliveryUrl:string,note:string):RealStore=>
 ({id,label,icon,kind,officialUrl,deliveryUrl,delivery:'CHECK_OFFICIAL_SITE',state:'NOT_CONNECTED',note});
export const REAL_STORES:RealStore[]=[
 S('walmart','Walmart','🛒','Groceries & general','https://www.walmart.com/','https://www.walmart.com/grocery','Pickup/delivery where offered — check your store on official site.'),
 S('target','Target','🎯','General & groceries','https://www.target.com/','https://www.target.com/c/target-delivery/-/N-552uv','Same-day delivery via official site where offered.'),
 S('amazon','Amazon','📦','General & groceries','https://www.amazon.com/','https://www.amazon.com/fresh','Amazon Fresh/Whole Foods delivery where offered.'),
 S('cvs','CVS Pharmacy','💊','Pharmacy & health','https://www.cvs.com/','https://www.cvs.com/content/delivery','Pharmacy delivery where offered.'),
 S('walgreens','Walgreens','💊','Pharmacy & health','https://www.walgreens.com/','https://www.walgreens.com/topic/pharmacy/prescription-delivery.jsp','Prescription delivery where offered.'),
 S('kroger','Kroger','🥦','Groceries','https://www.kroger.com/','https://www.kroger.com/i/ways-to-shop/delivery','Grocery delivery where offered.'),
 S('instacart','Instacart','🧺','Grocery delivery','https://www.instacart.com/','https://www.instacart.com/','Delivery from local stores where offered.'),
 S('doordash','DoorDash','🍔','Food & store delivery','https://www.doordash.com/','https://www.doordash.com/','Restaurant/store delivery where offered.'),
 S('uber-eats','Uber Eats','🍔','Food delivery','https://www.ubereats.com/','https://www.ubereats.com/','Food delivery where offered.'),
 S('grubhub','Grubhub','🍕','Food delivery','https://www.grubhub.com/','https://www.grubhub.com/','Food delivery where offered.'),
];
export interface CartItem{id:string;storeId:string;label:string;qty:number}
export interface PreparedOrder{storeId:string;items:CartItem[];state:'PREPARED';
 deliveryStatus:'NOT_CONNECTED';total:'NO_DATA';note:string}
const KEY='mti6_store_cart_v1';
export function loadCart(st:Storage|null):CartItem[]{try{const p=JSON.parse(st?.getItem(KEY)??'[]');
 return Array.isArray(p)?p.filter(i=>i&&typeof i.label==='string'&&REAL_STORES.some(s=>s.id===i.storeId)):[];}catch{return[];}}
export function saveCart(st:Storage|null,c:CartItem[]){try{st?.setItem(KEY,JSON.stringify(c));}catch{}}
export function addToCart(c:CartItem[],storeId:string,label:string):CartItem[]{
 const t=label.trim(); if(!t||!REAL_STORES.some(s=>s.id===storeId))return c;
 const ex=c.find(i=>i.storeId===storeId&&i.label.toLowerCase()===t.toLowerCase());
 return ex?c.map(i=>i===ex?{...i,qty:i.qty+1}:i):[...c,{id:`${storeId}-${t.toLowerCase().replace(/\W+/g,'-')}`,storeId,label:t,qty:1}];}
export function prepareOrder(c:CartItem[],storeId:string):PreparedOrder{
 return{storeId,items:c.filter(i=>i.storeId===storeId),state:'PREPARED',
  deliveryStatus:'NOT_CONNECTED',total:'NO_DATA',
  note:'Prepared in MTI6 only. Owner approves and pays on the official store site; delivery availability, price and status are confirmed there — never invented here.'};}
export function validateStoreOrdering():string[]{const e:string[]=[];
 if(REAL_STORES.length!==10)e.push('stores');
 if(!REAL_STORES.every(s=>s.officialUrl.startsWith('https://')&&s.deliveryUrl.startsWith('https://')))e.push('https official');
 if(!REAL_STORES.every(s=>s.state==='NOT_CONNECTED'&&s.delivery==='CHECK_OFFICIAL_SITE'))e.push('honest state');
 const o=prepareOrder(addToCart([],'walmart','Milk'),'walmart');
 if(o.state!=='PREPARED'||o.deliveryStatus!=='NOT_CONNECTED'||o.total!=='NO_DATA'||o.items[0]?.qty!==1)e.push('prepare');
 return e;}
