import React from 'react';
import {earningsForField,loadEarningRecords,type EarningField,type EarningRecord} from '../place-earnings';
// Renders NOTHING unless earning in this field (owner rule).
export function PlaceEarningsPanel({field}:{field:EarningField}){
 let records:EarningRecord[];try{records=loadEarningRecords(window.localStorage);}catch{records=[];}
 const e=earningsForField(field,records);
 if(!e)return null;
 return <span aria-label={`Earnings in ${field}`} style={{display:'block',marginTop:10,border:'1px solid #32D74B',borderRadius:12,padding:12}}>
  <strong>💰 Earnings here — {field}</strong>
  <p style={{fontSize:14}}>Paper: {e.paperTotal===null?'NO_DATA':`$${e.paperTotal.toFixed(2)} PAPER`} ·
   Verified: {e.verifiedTotal===null?'NO_DATA':`$${e.verifiedTotal.toFixed(2)}`}</p>
  {e.records.map((r,i)=><p key={i} style={{fontSize:13,color:'#cbd5e1'}}>▸ {r.source} — {r.state}
   {r.amount===null?' · NO_DATA':` · $${r.amount.toFixed(2)}`} · {r.recordedAt}</p>)}
 </span>;}
