/* Fair scorecard — PAPER only, not real money until Daniel adds it.
   Same data + same $50 PAPER budget for STAR+12. Auditable inputs. */
export interface ScoreInput{name:string;grossUsd:number;feesUsd:number;gasUsd:number;
  slippageUsd:number;peakUsd:number;troughUsd:number;decisions:number;goodDecisions:number;
  capitalUsedUsd:number;activitiesCovered:number}
export function fairScore(i:ScoreInput){
  const netUsd=Math.round((i.grossUsd-i.feesUsd-i.gasUsd-i.slippageUsd)*100)/100;
  const drawdownPct=i.peakUsd>0?Math.max(0,(i.peakUsd-i.troughUsd)/i.peakUsd*100):0;
  const riskAdjusted=netUsd/(1+drawdownPct/10);
  const decisionQuality=i.decisions>0?i.goodDecisions/i.decisions*100:0;
  const capitalEfficiency=i.capitalUsedUsd>0?netUsd/i.capitalUsedUsd*100:0;
  const knowledgeCoverage=i.activitiesCovered/60*100;
  const total=Math.round((riskAdjusted*10+decisionQuality*0.3+capitalEfficiency+knowledgeCoverage*0.2)*10)/10;
  return {name:i.name,netUsd,drawdownPct:Math.round(drawdownPct*10)/10,
    riskAdjusted:Math.round(riskAdjusted*100)/100,decisionQuality:Math.round(decisionQuality),
    capitalEfficiency:Math.round(capitalEfficiency*10)/10,
    knowledgeCoverage:Math.round(knowledgeCoverage),total,label:'PAPER' as const};
}
export const SCORECARD_RULES=['Same data for every bot','Same $50 PAPER budget Arena A',
 'Net after fees/gas/slippage only','Drawdown penalized','Decision quality counted',
 'Capital efficiency counted','Knowledge coverage /60','Every input auditable',
 'PAPER only — not real money until Daniel adds it'] as const;
