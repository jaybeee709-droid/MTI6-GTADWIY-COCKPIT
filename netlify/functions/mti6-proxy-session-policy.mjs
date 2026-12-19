/* Server session-policy validation. PAPER default, fail-closed.
 Real always L3 + human signature; kill HALTED; $10 total cap.
 Validation only: never signs, broadcasts, or executes. */
import { SUB_TABLE } from "./mti6-registry-validator.mjs";
const slug=(s)=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-');
export const KNOWN_STRATEGY_IDS=new Set([
 ...SUB_TABLE.map(([id,name])=>`STR-${String(id).padStart(2,'0')}-${slug(name)}`),
 'STR-ARB-XDEX-001','STR-YIELD-001','STR-LP-REBAL-001']);
export const TIER_SHIELD={stable:{slipBps:10,impactBps:5,minLiqUsd:100000,oracleAgeSec:30},
 major:{slipBps:50,impactBps:30,minLiqUsd:50000,oracleAgeSec:30},
 mid:{slipBps:100,impactBps:75,minLiqUsd:10000,oracleAgeSec:20},
 longtail:{slipBps:200,impactBps:150,minLiqUsd:25000,oracleAgeSec:10}};
const L3_KINDS=new Set(['flash','bridge','derivatives','longtail']);
// Lane10 validator v2 ceilings: caps may tighten, never exceed $2/$4/$5/$10.
export const CAP_CEILINGS={perTradeUsd:2,sessionUsd:4,dayUsd:5,totalUsd:10};
const L3_ACTIVITIES=new Set([8,15,16,17,18,25,26,35,36,44,45,49,56]);
export function validateSessionPolicy(p={}){
 const r=[]; const fin=(n)=>typeof n==='number'&&Number.isFinite(n);
 if(typeof p.sessionId!=='string'||!p.sessionId)r.push('NO_SESSION_ID');
 if(typeof p.strategyId!=='string'||!/^STR-/.test(p.strategyId))r.push('BAD_STRATEGY_ID');
 else if(!KNOWN_STRATEGY_IDS.has(p.strategyId))r.push('UNKNOWN_STRATEGY_ID');
 const kind=typeof p.kind==='string'?p.kind.toLowerCase():p.kind;
 if(p.activityId!==undefined&&(!Number.isInteger(p.activityId)||p.activityId<1||p.activityId>60))r.push('BAD_ACTIVITY_ID');
 if(!['A','B'].includes(p.arena))r.push('BAD_ARENA');
 if(!p.trigger||typeof p.trigger.human!=='string'||!fin(p.trigger.value))r.push('BAD_TRIGGER');
 const sh=TIER_SHIELD[p.tier]; if(!sh)r.push('BAD_PAIR_TIER');
 const caps=p.caps||{};
 for(const k of Object.keys(CAP_CEILINGS)){
  if(!fin(caps[k])||caps[k]<=0)r.push('BAD_CAP_'+k);
  else if(caps[k]>CAP_CEILINGS[k])r.push('CAP_OVER_CEILING_'+k);}
 if(fin(caps.perTradeUsd)&&fin(caps.sessionUsd)&&caps.perTradeUsd>caps.sessionUsd)r.push('CAP_ORDER');
 if(fin(caps.sessionUsd)&&fin(caps.dayUsd)&&caps.sessionUsd>caps.dayUsd)r.push('CAP_ORDER');
 if(fin(caps.dayUsd)&&fin(caps.totalUsd)&&caps.dayUsd>caps.totalUsd)r.push('CAP_ORDER');
 if(p.approval!==undefined&&!['L0','L1','L2','L3'].includes(p.approval))r.push('BAD_APPROVAL');
 // P1 (lane16-2) fail-closed mirror of src/session-policy.ts: negative
 // shield inputs invalid; NOT_CONNECTED oracle slots never validate.
 if(sh){if(!fin(p.slipBps)||p.slipBps<0||p.slipBps>sh.slipBps)r.push('SLIPPAGE_SHIELD');
  if(!fin(p.impactBps)||p.impactBps<0||p.impactBps>sh.impactBps)r.push('IMPACT_SHIELD');
  if(!fin(p.liquidityUsd)||p.liquidityUsd<sh.minLiqUsd)r.push('LIQUIDITY_SHIELD');
  if(!fin(p.oracleAgeSec)||p.oracleAgeSec<0||p.oracleAgeSec>sh.oracleAgeSec)r.push('ORACLE_STALE');}
 if(!fin(p.costUsd)||p.costUsd<=0)r.push('BAD_COST');
 else{if(fin(caps.perTradeUsd)&&p.costUsd>caps.perTradeUsd)r.push('PER_TRADE_CAP');
  for(const [spent,cap,code] of [[p.spentSessionUsd,caps.sessionUsd,'SESSION_CAP'],[p.spentDayUsd,caps.dayUsd,'DAY_CAP'],[p.spentTotalUsd,Math.min(10,caps.totalUsd??10),'TOTAL_$10_CAP']]){
   if(spent===undefined&&code!=='TOTAL_$10_CAP')continue; // session/day spent optional until caller reports; total required (lane09)
   if(!fin(spent)||spent<0)r.push('BAD_SPENT_'+code);
   else if(fin(cap)&&spent+p.costUsd>cap)r.push(code);}}
 const o=p.oracle||{};
 // Only chainlink is LIVE_READ today; pyth/redstone/api3 are NOT_CONNECTED
 // slots (src ORACLES) and must not pass on supplied numbers alone.
 if(o.provider==='pyth'||o.provider==='redstone'||o.provider==='api3')r.push('ORACLE_NOT_CONNECTED');
 else if(o.provider!=='chainlink')r.push('ORACLE_REQUIRED');
 if(!fin(o.devBps)||Math.abs(o.devBps)>300)r.push('ORACLE_DEVIATION');
 if(!fin(o.confBps)||o.confBps<0||o.confBps>150)r.push('ORACLE_CONFIDENCE');
 const needsL3=p.mode==='REAL'||L3_KINDS.has(kind)||p.tier==='longtail'||p.capChange===true||L3_ACTIVITIES.has(p.activityId);
 if(needsL3&&p.approval!=='L3')r.push('L3_DANIEL_APPROVAL_REQUIRED');
 if(p.mode==='REAL'&&p.signed!==true)r.push('HUMAN_WALLET_SIGNATURE_REQUIRED');
 if(p.mode==='REAL'&&p.killHalted!==false)r.push('KILL_HALTED');
 if(p.mode!=='PAPER'&&p.mode!=='REAL')r.push('BAD_MODE');
 if(kind==='flash'&&p.mode==='REAL')r.push('FLASH_HALTED');
 if(fin(p.expiresAt)&&fin(p.now)&&p.now>p.expiresAt)r.push('SESSION_EXPIRED');
 if(fin(p.maxTrades)&&fin(p.trades)&&p.trades>=p.maxTrades)r.push('MAX_TRADES');
 if(fin(p.cooldownSec)&&fin(p.lastTradeAt)&&fin(p.now)&&p.lastTradeAt>0&&p.now-p.lastTradeAt<p.cooldownSec*1000)r.push('COOLDOWN');
 return{ok:r.length===0,reasons:r,executed:false,
  label:p.mode==='PAPER'?'PAPER':'REAL_BLOCKED_UNTIL_L3_SIGNATURE',
  audit:{sessionId:p.sessionId||null,strategyId:p.strategyId||null,decision:r.length?'REJECT':(p.mode==='REAL'?'ALLOW_REAL_VALIDATION_ONLY':'ALLOW_PAPER')}};}
