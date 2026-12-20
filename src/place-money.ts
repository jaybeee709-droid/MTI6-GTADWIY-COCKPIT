// Every building/place money can be made in shows its money ways under
// its place on the map (owner Dec 19 2026). Opportunity label only —
// earnings amounts/panel still only if actually earning in that field.
export const PLACE_MONEY:Record<string,string[]>={
 dex:['paper trading','swaps prepare-only','DEX strategies'],
 stock:['paper stocks','dividends research','stock strategies'],
 bank:['savings research','interest research'],
 'crypto-atm':['crypto access research'],
 earning:['earning sources','walkthroughs','paper race'],
 retail:['resale','retail arbitrage research','store deals'],
 grocery:['grocery deals','delivery earning research'],
 food:['food delivery earning research','restaurant deals'],
 pharmacy:['pharmacy deals','health earning research'],
 general:['business buying','rent research','resale'],
 house:['rent research','flip research','mortgage research'],
 business:['buying a business','business revenue research'],
 property:['rent research','property value research'],
 services:['trade services','service business research'],
 energy:['charging research','energy savings'],
 logistics:['delivery earning research','transport research'],
 hospital:['health — no earning claim'],
 home:['rest — no earning claim'],
 garage:['car repair','resale research'],
 hangar:['plane repair','charter research'],
 marina:['boat repair','charter research'],
};
export const moneyWaysFor=(place:string):string[]=>PLACE_MONEY[place]??['money research prepare-only'];
export function validatePlaceMoney():string[]{const e:string[]=[];
 if(!moneyWaysFor('dex').includes('paper trading'))e.push('dex money');
 if(moneyWaysFor('unknown-place').length===0)e.push('fallback');
 return e;}
