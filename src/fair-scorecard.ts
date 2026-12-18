/* Fair scorecard — PAPER only, not real money until Daniel adds it.
   Same data + same $50 PAPER Arena A. Invalid/NO_DATA never ranks. */
export interface ScoreInput{name:string;arena?:'A'|'B';grossUsd:number;feesUsd:number;gasUsd:number;
  slippageUsd:number;exitCostsUsd?:number;peakUsd:number;troughUsd:number;decisions:number;
  goodDecisions:number;capitalUsedUsd:number;activitiesCovered:number;activityIds?:readonly number[]}
const clamp=(n:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,n));
const r=(n:number,d=2)=>Math.round(n*10**d)/10**d;
export function fairScore(i:ScoreInput){
  const arena=i.arena??'A';
  const distinct=i.activityIds?new Set(i.activityIds.filter(x=>Number.isInteger(x)&&x>=1&&x<=60)).size:null;
  const covered=distinct??i.activitiesCovered;
  const nums=[i.grossUsd,i.feesUsd,i.gasUsd,i.slippageUsd,i.exitCostsUsd??0,i.peakUsd,i.troughUsd,
    i.decisions,i.goodDecisions,i.capitalUsedUsd,covered];
  const bad=!i.name||nums.some(n=>!Number.isFinite(n)||Math.abs(n)>1e9)||i.feesUsd<0||i.gasUsd<0
    ||i.slippageUsd<0||(i.exitCostsUsd??0)<0||i.peakUsd<0||i.troughUsd<0||i.troughUsd>i.peakUsd
    ||!Number.isInteger(i.decisions)||i.decisions<0||!Number.isInteger(i.goodDecisions)
    ||i.goodDecisions<0||i.goodDecisions>i.decisions||i.capitalUsedUsd<=0
    ||covered<0||covered>60||(distinct===null&&!Number.isInteger(covered));
  const base={name:i.name,arena,rank:null as number|null,label:'PAPER' as const,
    knowledgeCoverage:r(clamp(covered,0,60)/60*100,0),activitiesCovered:clamp(covered,0,60)};
  if(bad||i.decisions===0)return{...base,status:'NO_DATA' as const,netUsd:null,drawdownPct:null,
    riskAdjusted:null,decisionQuality:null,capitalEfficiency:null,total:null};
  const netUsd=r(i.grossUsd-i.feesUsd-i.gasUsd-i.slippageUsd-(i.exitCostsUsd??0));
  const drawdownPct=clamp(i.peakUsd>0?(i.peakUsd-i.troughUsd)/i.peakUsd*100:0,0,100);
  const riskAdjusted=netUsd>=0?netUsd/(1+drawdownPct/10):netUsd*(1+drawdownPct/10);
  const decisionQuality=clamp(i.goodDecisions/i.decisions*100,0,100);
  const capitalEfficiency=clamp(netUsd/Math.max(i.capitalUsedUsd,arena==='A'?50:1)*100,-100,100);
  const total=r(riskAdjusted*10+decisionQuality*0.3+capitalEfficiency+base.knowledgeCoverage*0.2,1);
  return{...base,status:'SCORED' as const,netUsd,drawdownPct:r(drawdownPct,1),
    riskAdjusted:r(riskAdjusted),decisionQuality:r(decisionQuality,0),
    capitalEfficiency:r(capitalEfficiency,1),total};
}
export type FairScore=ReturnType<typeof fairScore>;
/** Arena A + SCORED only; equal total = shared rank, next rank skips. */
export function rankScores(rows:FairScore[]):FairScore[]{
  const ranked=rows.filter(x=>x.arena==='A'&&x.status==='SCORED'&&x.total!==null)
    .sort((a,b)=>(b.total??0)-(a.total??0)||a.name.localeCompare(b.name));
  const rest=rows.filter(x=>!ranked.includes(x)).sort((a,b)=>a.name.localeCompare(b.name));
  ranked.forEach((x,idx)=>{x.rank=idx>0&&x.total===ranked[idx-1].total?ranked[idx-1].rank:idx+1;});
  rest.forEach(x=>{x.rank=null;});
  return[...ranked,...rest];
}
export const SCORECARD_RULES=['Same data, same $50 PAPER Arena A','Arena B hypothetical, never ranked in A',
 'Net after fees/gas/slippage/exit costs','Stale/missing price = NO_DATA, not ranked',
 'NO_DATA not ranked until real decisions','Ties share rank','Drawdown penalized, never rewards losses',
 'Distinct coverage /60, repeats earn nothing','NaN/invalid rejected, percents clamped',
 'PAPER only — not real money until Daniel adds it'] as const;
