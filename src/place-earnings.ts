// Place earnings (owner Dec 19 2026): earnings show inside a store /
// business / place ONLY if actually earning in that field. No recorded
// earning activity in that field = no earnings panel at all (not a
// NO_DATA/$0 panel). Recorded paper or verified activity only.
export type EarningField='dex'|'stock'|'bank'|'crypto-atm'|'earning'|'retail'|'grocery'|'food'|'pharmacy'|'general';
export interface EarningRecord{field:EarningField;source:string;state:'PAPER'|'VERIFIED';
 amount:number|null;recordedAt:string}
const KEY='mti6_place_earnings_v1';
export function loadEarningRecords(st:Storage|null):EarningRecord[]{try{
 const p=JSON.parse(st?.getItem(KEY)??'[]');
 return Array.isArray(p)?p.filter(r=>r&&typeof r.field==='string'&&typeof r.source==='string'
  &&(r.state==='PAPER'||r.state==='VERIFIED')):[];}catch{return[];}}
// Returns null when not earning in this field -> caller renders NO panel.
export function earningsForField(field:EarningField,records:EarningRecord[]):
 {field:EarningField;records:EarningRecord[];paperTotal:number|null;verifiedTotal:number|null}|null{
 const mine=records.filter(r=>r.field===field);
 if(mine.length===0)return null;
 const total=(s:string)=>{const a=mine.filter(r=>r.state===s&&typeof r.amount==='number');
  return a.length?a.reduce((x,r)=>x+(r.amount as number),0):null;};
 return{field,records:mine,paperTotal:total('PAPER'),verifiedTotal:total('VERIFIED')};}
export function validatePlaceEarnings():string[]{const e:string[]=[];
 if(earningsForField('retail',[])!==null)e.push('no earning no panel');
 const r:EarningRecord[]=[{field:'dex',source:'paper race',state:'PAPER',amount:1.5,recordedAt:'2026-12-19'}];
 if(earningsForField('retail',r)!==null)e.push('other field hidden');
 if(earningsForField('dex',r)?.paperTotal!==1.5)e.push('paper total');
 if(earningsForField('dex',r)?.verifiedTotal!==null)e.push('verified NO_DATA null');
 return e;}
