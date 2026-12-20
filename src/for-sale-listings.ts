// Houses + businesses for sale on the map (owner Dec 19 2026): public
// listings via official sites only. No listings/prices invented in MTI6;
// pins appear only with recorded public evidence. NOT_CONNECTED until a
// public source is recorded. Prepare-only, owner acts on official site.
export interface ForSaleSource{id:string;label:string;icon:string;kind:'house'|'business';
 officialUrl:string;state:'NOT_CONNECTED';note:string}
const S=(id:string,label:string,icon:string,kind:'house'|'business',officialUrl:string,note:string):ForSaleSource=>
 ({id,label,icon,kind,officialUrl,state:'NOT_CONNECTED',note});
export const FOR_SALE_SOURCES:ForSaleSource[]=[
 S('zillow','Zillow','🏠','house','https://www.zillow.com/','Houses for sale — search public listings on official site.'),
 S('realtor','Realtor.com','🏡','house','https://www.realtor.com/','Houses for sale — public listings on official site.'),
 S('redfin','Redfin','🏘️','house','https://www.redfin.com/','Houses for sale — public listings on official site.'),
 S('loopnet','LoopNet','🏢','business','https://www.loopnet.com/','Commercial property / businesses for sale — official site.'),
 S('bizbuysell','BizBuySell','💼','business','https://www.bizbuysell.com/','Businesses for sale — public listings on official site.'),
 S('bizquest','BizQuest','💼','business','https://www.bizquest.com/','Businesses for sale — public listings on official site.'),
];
export const FOR_SALE_MAP={houses:'NO_DATA',businesses:'NO_DATA',
 note:'Map pins appear only with recorded public listing evidence + credit. Until then NO_DATA — no house, business, price or pin invented.'} as const;
export function validateForSale():string[]{const e:string[]=[];
 if(FOR_SALE_SOURCES.filter(s=>s.kind==='house').length!==3)e.push('houses');
 if(FOR_SALE_SOURCES.filter(s=>s.kind==='business').length!==3)e.push('businesses');
 if(!FOR_SALE_SOURCES.every(s=>s.officialUrl.startsWith('https://')&&s.state==='NOT_CONNECTED'))e.push('official honest');
 return e;}
