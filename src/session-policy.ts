
import { ARENA_ACTIVITIES } from './tribe-arena.ts';
export type PairTier='stable'|'major'|'mid'|'longtail';
export type Approval='L0'|'L1'|'L2'|'L3';
export const TIER_SHIELD:Record<PairTier,{slipBps:number;impactBps:number;minLiqUsd:number;oracleAgeSec:number}>={
 stable:{slipBps:10,impactBps:5,minLiqUsd:100000,oracleAgeSec:30},
 major:{slipBps:50,impactBps:30,minLiqUsd:50000,oracleAgeSec:30},
 mid:{slipBps:100,impactBps:75,minLiqUsd:10000,oracleAgeSec:20},
 longtail:{slipBps:200,impactBps:150,minLiqUsd:25000,oracleAgeSec:10}};
export interface Trigger{kind:string;metric:string;op:'>'|'<'|'>='|'<='|'crosses';value:number;windowSec:number;human:string}
export interface Strategy{id:string;version:string;activityId:number;name:string;family:string;
 trigger:Trigger;venue:string;chain:string;pair:string;tier:PairTier;
 caps:{perTradeUsd:number;sessionUsd:number;dayUsd:number;totalUsd:number};
 expiryMin:number;cooldownSec:number;maxTrades:number;approval:Approval;
 humanSignature:boolean;arena:'A'|'B'|'AB';status:'PAPER'|'NOT_CONNECTED'|'GAP';
 risk:{maxLossUsd:number;minNetUsd:number}}
const slug=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
const L3ACT=new Set([8,15,16,17,18,25,26,35,36,44,45,49,56]);
export const STRATEGY_REGISTRY:Strategy[]=ARENA_ACTIVITIES.map(a=>{
 const l3=L3ACT.has(a.id);
 return{id:`STR-${String(a.id).padStart(2,'0')}-${slug(a.name)}`,version:'1.0.0',activityId:a.id,
  name:a.name,family:a.id<=8?'trading':a.id<=15?'yield':a.id<=20?'derivatives':'crypto-world',
  trigger:{kind:'market-change',metric:'net-edge-bps',op:'>=',value:50,windowSec:60,
   human:`Net edge ≥50bps after costs (${a.name})`},
  venue:'registry',chain:'base',pair:'USDC/WETH',tier:'major' as PairTier,
  caps:{perTradeUsd:2,sessionUsd:4,dayUsd:5,totalUsd:10},
  expiryMin:60,cooldownSec:300,maxTrades:5,approval:l3?'L3':'L0',
  humanSignature:true,arena:'AB',status:'PAPER',risk:{maxLossUsd:2,minNetUsd:1}};});

export const STRATEGY_EXAMPLES:Strategy[]=[
 {...STRATEGY_REGISTRY[5],id:'STR-ARB-XDEX-001',name:'Cross-DEX arbitrage',family:'arbitrage',
  trigger:{kind:'price-spread',metric:'spread-bps-net',op:'>=',value:80,windowSec:30,human:'Spread ≥80bps net of fees/gas/slippage'}},
 {...STRATEGY_REGISTRY[8],id:'STR-YIELD-001',name:'Yield rotate',family:'yield',
  trigger:{kind:'apy-delta',metric:'apy-delta-bps',op:'>=',value:200,windowSec:3600,human:'APY +200bps sustained 1h'}},
 {...STRATEGY_REGISTRY[9],id:'STR-LP-REBAL-001',name:'LP rebalance',family:'liquidity',
  trigger:{kind:'range-exit',metric:'range-distance-bps',op:'>=',value:300,windowSec:900,human:'Price 300bps from LP range edge'}}];
export const ALL_STRATEGIES=[...STRATEGY_REGISTRY,...STRATEGY_EXAMPLES];
export const lookupStrategy=(id:string)=>ALL_STRATEGIES.find(s=>s.id===id)||null;
export const queryStrategies=(q:{activityId?:number;family?:string;arena?:string}={})=>
 ALL_STRATEGIES.filter(s=>(!q.activityId||s.activityId===q.activityId)&&(!q.family||s.family===q.family)
  &&(!q.arena||s.arena==='AB'||s.arena===q.arena));
// Derived, not hardcoded. Subs: 180 PROPOSED_V1 live server-side only
// (netlify mti6-registry-validator SUB_TABLE 60x3, awaiting Daniel
// ratification, execution NOT_CONNECTED); client cannot query them yet,
// so panel must not claim client coverage or plain 'GAP' either.
export const registryCoverage=()=>({major:ARENA_ACTIVITIES.length,
 covered:STRATEGY_REGISTRY.length,examples:STRATEGY_EXAMPLES.length,
 subActivities:'180 PROPOSED_V1 server-side awaiting ratification, not wired to client'});
export interface Session{id:string;bot:string;arena:'A'|'B';strategyId:string;mode:'PAPER'|'REAL';
 approval:Approval;humanSignature:boolean;killHalted:boolean;expiresAt:number;
 spent:{sessionUsd:number;dayUsd:number;totalUsd:number};trades:number;lastTradeAt:number}
let sessionSeq=0;
export const newSession=(bot:string,strategyId:string,arena:'A'|'B'='A',now=Date.now()):Session|null=>{
 const s=lookupStrategy(strategyId);
 if(!s||typeof bot!=='string'||!bot.trim()||!['A','B'].includes(arena)
  ||!Number.isFinite(now)||now<=0)return null;
 sessionSeq+=1; // A/B + repeat sessions never share an id (was deterministic)
 return{id:`SES-${bot}-${strategyId}-${arena}-${now}-${sessionSeq}`,bot,arena,strategyId,mode:'PAPER',
  approval:s.approval,humanSignature:true,killHalted:true,
  expiresAt:now+s.expiryMin*60000,spent:{sessionUsd:0,dayUsd:0,totalUsd:0},trades:0,lastTradeAt:0};};
const fin=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
export function validateSessionTrade(ses:Session|null,i:{costUsd:number;slipBps:number;impactBps:number;
 liquidityUsd:number;oracleAgeSec:number;approval:Approval;signed:boolean;now?:number;oracle?:{provider?:string;ageSec?:number;devBps?:number;confBps?:number;heartbeatSec?:number}|null}){
 const r:string[]=[]; const now=i.now??Date.now();
 if(!ses)return{ok:false,reasons:['NO_SESSION'],executed:false as const};
 const s=lookupStrategy(ses.strategyId); if(!s)r.push('UNKNOWN_STRATEGY_ID');
 if(![i.costUsd,i.slipBps,i.impactBps,i.liquidityUsd,i.oracleAgeSec].every(fin))r.push('NON_FINITE');
 if(fin(i.costUsd)&&i.costUsd<0.01)r.push('COST_NOT_POSITIVE');
 if(ses.mode!=='PAPER'&&ses.mode!=='REAL')r.push('BAD_MODE');
 if(!['A','B'].includes(ses.arena)||typeof ses.bot!=='string'||!ses.bot.trim())r.push('BAD_SESSION_STATE');
 if(!['L0','L1','L2','L3'].includes(i.approval))r.push('BAD_APPROVAL');
 // L3 strategies need L3 Daniel approval in PAPER too (mirror server);
 // a downgraded session approval never lowers the strategy's level.
 if(s&&s.approval==='L3'&&i.approval!=='L3')r.push('L3_DANIEL_APPROVAL_REQUIRED');
 if(s&&ses.approval!==s.approval)r.push('APPROVAL_MISMATCH');
 // P1 (lane16-2): negative shield inputs are nonsense, not "extra safe" —
 // slipBps:-999 / oracleAgeSec:-5 used to pass every shield check.
 if(fin(i.slipBps)&&i.slipBps<0)r.push('SLIPPAGE_NEGATIVE');
 if(fin(i.impactBps)&&i.impactBps<0)r.push('IMPACT_NEGATIVE');
 if(fin(i.liquidityUsd)&&i.liquidityUsd<=0)r.push('LIQUIDITY_NOT_POSITIVE');
 if(fin(i.oracleAgeSec)&&i.oracleAgeSec<0)r.push('ORACLE_AGE_NEGATIVE');
 if(!fin(ses.expiresAt)||!Number.isInteger(ses.trades)||ses.trades<0
  ||!fin(ses.lastTradeAt)||ses.lastTradeAt<0
  ||!fin(ses.spent?.sessionUsd)||ses.spent.sessionUsd<0
  ||!fin(ses.spent?.dayUsd)||ses.spent.dayUsd<0
  ||!fin(ses.spent?.totalUsd)||ses.spent.totalUsd<0)r.push('BAD_SESSION_STATE');
 if(now>ses.expiresAt)r.push('SESSION_EXPIRED');
 if(s&&ses.trades>=s.maxTrades)r.push('MAX_TRADES');
 if(s&&ses.lastTradeAt&&now-ses.lastTradeAt<s.cooldownSec*1000)r.push('COOLDOWN');
 if(s){const sh=TIER_SHIELD[s.tier];
  if(i.slipBps>sh.slipBps)r.push('SLIPPAGE_SHIELD');
  if(i.impactBps>sh.impactBps)r.push('IMPACT_SHIELD');
  if(i.liquidityUsd<sh.minLiqUsd)r.push('LIQUIDITY_SHIELD');
  if(i.oracleAgeSec>sh.oracleAgeSec)r.push('ORACLE_STALE');
  if(i.costUsd>s.caps.perTradeUsd)r.push('PER_TRADE_CAP');
  if(ses.spent.sessionUsd+i.costUsd>s.caps.sessionUsd)r.push('SESSION_CAP');
  if(ses.spent.dayUsd+i.costUsd>s.caps.dayUsd)r.push('DAY_CAP');
  if(ses.spent.totalUsd+i.costUsd>Math.min(10,s.caps.totalUsd))r.push('TOTAL_$10_CAP');}
 if(s)r.push(...validateOracle(s.tier,i.oracle).reasons);
 if(ses.mode==='REAL'){
  if(ses.killHalted!==false)r.push('KILL_HALTED');
  if(i.approval!=='L3'&&!r.includes('L3_DANIEL_APPROVAL_REQUIRED'))r.push('L3_DANIEL_APPROVAL_REQUIRED');
  if(i.signed!==true)r.push('HUMAN_WALLET_SIGNATURE_REQUIRED');}
 return{ok:r.length===0,reasons:r,executed:false as const,
  label:ses.mode};}
export const SESSION_RULES='L0 paper · L1 bot · L2 STAR · L3 Daniel · REAL=L3+human signature (flash/bridge/deriv/longtail too) · HALTED $10';
export const ORACLES=[{id:'chainlink',status:'LIVE_READ',note:'ETH/USD keyless RPC'},
{id:'pyth',status:'NOT_CONNECTED',note:'Hermes 401 key req'},
{id:'redstone',status:'NOT_CONNECTED',note:'slot'},{id:'api3',status:'NOT_CONNECTED',note:'slot'}] as const;
export const ORACLE_SHIELD:Record<PairTier,{maxAgeSec:number;maxDevBps:number;maxConfBps:number;heartbeatSec:number}>={
 stable:{maxAgeSec:60,maxDevBps:30,maxConfBps:20,heartbeatSec:3600},
 major:{maxAgeSec:30,maxDevBps:100,maxConfBps:50,heartbeatSec:3600},
 mid:{maxAgeSec:20,maxDevBps:200,maxConfBps:100,heartbeatSec:3600},
 longtail:{maxAgeSec:10,maxDevBps:300,maxConfBps:150,heartbeatSec:3600}};
export function validateOracle(tier:PairTier,o?:{provider?:string;ageSec?:number;devBps?:number;confBps?:number;heartbeatSec?:number}|null){
 const r:string[]=[];const sh=ORACLE_SHIELD[tier];
 // P1 (lane16-2) fail-closed: a NOT_CONNECTED oracle slot (pyth/redstone/
 // api3 today) can never validate, however good the supplied numbers look.
 // Only a LIVE_READ provider (chainlink today) may pass. Negative age/
 // confidence/heartbeat are invalid, not fresh. devBps stays signed.
 const prov=o?ORACLES.find(x=>x.id===o.provider):undefined;
 if(!prov)r.push('ORACLE_REQUIRED');
 else if(prov.status!=='LIVE_READ')r.push('ORACLE_NOT_CONNECTED');
 if(!o||!fin(o.ageSec)||o.ageSec<0||o.ageSec>sh.maxAgeSec)r.push('ORACLE_STALE');
 if(!o||!fin(o.devBps)||Math.abs(o.devBps)>sh.maxDevBps)r.push('ORACLE_DEVIATION');
 if(!o||!fin(o.confBps)||o.confBps<0||o.confBps>sh.maxConfBps)r.push('ORACLE_CONFIDENCE');
 if(!o||!fin(o.heartbeatSec)||o.heartbeatSec<=0||o.heartbeatSec>sh.heartbeatSec)r.push('ORACLE_HEARTBEAT');
 return{ok:r.length===0,reasons:r};}
