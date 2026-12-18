/* Server session-policy validation. PAPER default, fail-closed.
 Real always L3 + human signature; kill HALTED; $10 total cap.
 Validation only: never signs, broadcasts, or executes. */
export const TIER_SHIELD={stable:{slipBps:10,impactBps:5,minLiqUsd:100000,oracleAgeSec:30},
 major:{slipBps:50,impactBps:30,minLiqUsd:50000,oracleAgeSec:30},
 mid:{slipBps:100,impactBps:75,minLiqUsd:10000,oracleAgeSec:20},
 longtail:{slipBps:200,impactBps:150,minLiqUsd:25000,oracleAgeSec:10}};
const L3_KINDS=new Set(['flash','bridge','derivatives','longtail']);
export function validateSessionPolicy(p={}){
 const r=[]; const fin=(n)=>typeof n==='number'&&Number.isFinite(n);
 if(typeof p.sessionId!=='string'||!p.sessionId)r.push('NO_SESSION_ID');
 if(typeof p.strategyId!=='string'||!/^STR-/.test(p.strategyId))r.push('BAD_STRATEGY_ID');
 if(!['A','B'].includes(p.arena))r.push('BAD_ARENA');
 if(!p.trigger||typeof p.trigger.human!=='string'||!fin(p.trigger.value))r.push('BAD_TRIGGER');
 const sh=TIER_SHIELD[p.tier]; if(!sh)r.push('BAD_PAIR_TIER');
 const caps=p.caps||{};
 for(const k of ['perTradeUsd','sessionUsd','dayUsd','totalUsd'])
  if(!fin(caps[k])||caps[k]<=0)r.push('BAD_CAP_'+k);
 if(fin(caps.totalUsd)&&caps.totalUsd>10)r.push('TOTAL_OVER_$10');
 if(sh){if(!fin(p.slipBps)||p.slipBps>sh.slipBps)r.push('SLIPPAGE_SHIELD');
  if(!fin(p.impactBps)||p.impactBps>sh.impactBps)r.push('IMPACT_SHIELD');
  if(!fin(p.liquidityUsd)||p.liquidityUsd<sh.minLiqUsd)r.push('LIQUIDITY_SHIELD');
  if(!fin(p.oracleAgeSec)||p.oracleAgeSec>sh.oracleAgeSec)r.push('ORACLE_STALE');}
 if(!fin(p.costUsd)||p.costUsd<=0)r.push('BAD_COST');
 else{if(fin(caps.perTradeUsd)&&p.costUsd>caps.perTradeUsd)r.push('PER_TRADE_CAP');
  if(fin(p.spentTotalUsd)&&p.spentTotalUsd+p.costUsd>10)r.push('TOTAL_$10_CAP');}
 const o=p.oracle||{};
 if(!['chainlink','pyth','redstone','api3'].includes(o.provider))r.push('ORACLE_REQUIRED');
 if(!fin(o.devBps)||Math.abs(o.devBps)>300)r.push('ORACLE_DEVIATION');
 if(!fin(o.confBps)||o.confBps>150)r.push('ORACLE_CONFIDENCE');
 const needsL3=p.mode==='REAL'||L3_KINDS.has(p.kind)||p.tier==='longtail'||p.capChange===true;
 if(needsL3&&p.approval!=='L3')r.push('L3_DANIEL_APPROVAL_REQUIRED');
 if(p.mode==='REAL'&&p.signed!==true)r.push('HUMAN_WALLET_SIGNATURE_REQUIRED');
 if(p.mode==='REAL'&&p.killHalted!==false)r.push('KILL_HALTED');
 if(p.mode!=='PAPER'&&p.mode!=='REAL')r.push('BAD_MODE');
 return{ok:r.length===0,reasons:r,executed:false,
  label:p.mode==='PAPER'?'PAPER':'REAL_BLOCKED_UNTIL_L3_SIGNATURE',
  audit:{sessionId:p.sessionId||null,strategyId:p.strategyId||null,decision:r.length?'REJECT':'ALLOW_PAPER'}};}
