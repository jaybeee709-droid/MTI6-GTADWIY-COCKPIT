// Free Roam finance places: DEX/stock/bank/crypto ATM/earning place.
// Enter + view PREPARE_ONLY, honest NO_DATA/paper, CAN_EXECUTE=false.
// Real ATM locations: public OSM queue only — none invented, NOT_CONNECTED
// until a public source is recorded with evidence.
export const FINANCE_PLACES=[
 {id:'dex',icon:'🔀',label:'DEX building',view:'DEX boards: 53 live-leg + 2 structured + 3 gated shells = 58. Swaps PREPARE_ONLY, paper race $60→$2,000, no signing.',state:'PREPARE_ONLY'},
 {id:'stock',icon:'📈',label:'Stock market building',view:'Stock boards prepare-only. Prices NO_DATA until public feed recorded; paper only.',state:'PREPARE_ONLY'},
 {id:'bank',icon:'🏦',label:'Bank',view:'Bank view only. Balance NO_DATA never $0, NOT_CONNECTED, no login, no money movement.',state:'NOT_CONNECTED'},
 {id:'crypto-atm',icon:'🏧',label:'Crypto ATM',view:'Real locations from public OpenStreetMap queue — NOT_CONNECTED, no locations invented. View only, no buy/sell.',state:'NOT_CONNECTED'},
 {id:'earning',icon:'💰',label:'Earning place',view:'Earning sources 101 catalogued, verified 0. Walkthroughs prepare-only. Earnings panel appears only if earning in this field.',state:'PREPARE_ONLY'},
] as const;
export const ATM_PUBLIC_SOURCE={source:'OpenStreetMap public POI (amenity=atm / bitcoin ATM tags)',state:'NOT_CONNECTED',note:'Locations appear only with recorded public evidence + credit; until then NO_DATA, never invented.'} as const;
export function validateFinance():string[]{const e:string[]=[];
 if(FINANCE_PLACES.length!==5)e.push('5 places');
 if(!FINANCE_PLACES.every(p=>p.state==='PREPARE_ONLY'||p.state==='NOT_CONNECTED'))e.push('prepare/notconnected');
 if(ATM_PUBLIC_SOURCE.state!=='NOT_CONNECTED')e.push('atm honest'); return e;}
