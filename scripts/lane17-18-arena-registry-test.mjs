// Lane17 arena paper + Lane18 registry/session retry @7a669b3.
// PAPER only, executed:false, flash HALTED, $10 cap, L3 Daniel+signature.
import assert from 'node:assert/strict';
import * as S from '../src/session-policy.ts';
import * as A from '../packages/knowledge-data/src/paper-dex-arena.ts';
import { validateSessionPolicy as V, STRATEGY_META } from '../netlify/functions/mti6-proxy-session-policy.mjs';
import { SUB_ACTIVITIES, SUB_TABLE } from '../netlify/functions/mti6-registry-validator.mjs';
let n=0; const ok=(c,m)=>{assert.ok(c,m);n++;};
const base={sessionId:'S1',strategyId:'STR-ARB-XDEX-001',arena:'A',mode:'PAPER',kind:'arb',tier:'major',
 trigger:{human:'spread',value:80},caps:{perTradeUsd:2,sessionUsd:4,dayUsd:5,totalUsd:10},
 slipBps:10,impactBps:10,liquidityUsd:100000,oracleAgeSec:5,costUsd:1,
 spentSessionUsd:0,spentDayUsd:0,spentTotalUsd:0,approval:'L0',
 now:2000,expiresAt:9999999,trades:0,maxTrades:5,cooldownSec:300,lastTradeAt:0,
 oracle:{provider:'chainlink',ageSec:5,devBps:10,confBps:10,heartbeatSec:60}};
ok(V(base).ok&&V(base).executed===false,'full PAPER payload ok, executed false');
// Derived L3/flash: caller cannot omit or mislabel its way out.
const flash={...base,strategyId:'STR-08-flash-loans',kind:'arb'};
ok(V(flash).reasons.includes('L3_DANIEL_APPROVAL_REQUIRED'),'flash strategy PAPER needs L3 even kind=arb');
ok(V({...flash,approval:'L3'}).ok,'flash PAPER L3 validation ok');
const fr=V({...flash,kind:undefined,mode:'REAL',approval:'L3',signed:true,killHalted:false});
ok(fr.reasons.includes('FLASH_HALTED')&&fr.executed===false,'flash REAL HALTED derived from strategyId');
ok(V({...base,activityId:8}).reasons.includes('ACTIVITY_MISMATCH'),'activity mismatch rejected');
ok(V({...base,kind:' flash-loans ',approval:'L0'}).reasons.includes('L3_DANIEL_APPROVAL_REQUIRED'),'kind alias/space normalized');
ok(STRATEGY_META.size===63&&STRATEGY_META.get('STR-08-flash-loans')===8,'meta 63, flash=8');
// Tier/oracle shields derived (major), caller cannot loosen.
ok(V({...base,tier:'mid',slipBps:90}).reasons.includes('TIER_MISMATCH'),'tier mismatch');
ok(V({...base,tier:'mid',slipBps:90}).reasons.includes('SLIPPAGE_SHIELD'),'major slip shield applies');
ok(V({...base,oracle:{...base.oracle,devBps:250}}).reasons.includes('ORACLE_DEVIATION'),'major dev shield 100');
ok(V({...base,oracle:{...base.oracle,confBps:140}}).reasons.includes('ORACLE_CONFIDENCE'),'major conf shield 50');
ok(V({...base,oracle:{provider:'chainlink',devBps:10,confBps:10}}).ok===false,'oracle age/heartbeat required');
// Optional fields fail closed now.
for(const k of ['approval','spentSessionUsd','spentDayUsd','now','expiresAt','trades','maxTrades','cooldownSec','lastTradeAt']){
  const p={...base}; delete p[k]; ok(V(p).ok===false,`omitted ${k} rejected`);}
ok(V({...base,trigger:{human:' ',value:1}}).reasons.includes('BAD_TRIGGER'),'empty trigger human');
ok(V({...base,costUsd:0.004}).reasons.includes('BAD_COST'),'sub-cent cost rejected');
ok(V({...base,maxTrades:99}).ok===false&&V({...base,cooldownSec:0}).ok===false,'maxTrades/cooldown cannot loosen');
// Client mirror.
const okIn={oracle:{provider:'chainlink',ageSec:5,devBps:10,confBps:10,heartbeatSec:60},
 costUsd:1,slipBps:10,impactBps:10,liquidityUsd:100000,oracleAgeSec:5,approval:'L0',signed:false,now:2000};
const fs=S.newSession('STAR','STR-08-flash-loans','A',1000);
ok(S.validateSessionTrade(fs,okIn).reasons.includes('L3_DANIEL_APPROVAL_REQUIRED'),'client L3 PAPER needs L3');
ok(S.validateSessionTrade(fs,{...okIn,approval:'L3'}).ok,'client L3 PAPER ok');
ok(S.validateSessionTrade({...fs,approval:'L0'},{...okIn,approval:'L3'}).reasons.includes('APPROVAL_MISMATCH'),'downgraded session approval');
ok(S.validateSessionTrade({...fs,mode:'FOO'},{...okIn,approval:'L3'}).ok===false,'bad mode rejected');
ok(S.validateSessionTrade({...fs,mode:'REAL',killHalted:false},{...okIn,approval:'L3',signed:'yes'}).reasons.includes('HUMAN_WALLET_SIGNATURE_REQUIRED'),'signed must be true');
ok(S.validateSessionTrade({...fs,mode:'REAL',killHalted:undefined},{...okIn,approval:'L3',signed:true}).reasons.includes('KILL_HALTED'),'kill must be explicit false for REAL validation');
const s1=S.newSession('STAR','STR-ARB-XDEX-001','A',1000),s2=S.newSession('STAR','STR-ARB-XDEX-001','B',1000);
ok(s1.id!==s2.id&&S.newSession('','STR-ARB-XDEX-001')===null&&S.newSession('STAR','STR-ARB-XDEX-001','C')===null,'session ids unique, bot/arena validated');
// Registry truth: derived coverage, subs count cross-checked server-side.
const cov=S.registryCoverage();
ok(cov.major===60&&cov.covered===60&&cov.examples===3,'coverage derived 60/60+3');
ok(SUB_ACTIVITIES.length===180&&SUB_TABLE.length===60&&cov.subActivities.startsWith('180 PROPOSED_V1'),'subs 180 PROPOSED_V1 truth');
ok(S.ALL_STRATEGIES.every(s=>s.caps.totalUsd===10&&s.humanSignature),'caps $10 + signature all');
// Arena: stale midnight does not unpause daily cap; fresh mark rolls.
const NOW=new Date('2026-12-18T12:00:00Z'),NEXT=new Date('2026-12-19T12:00:00Z');
const live=(price,at=NEXT)=>({ETH:{symbol:'ETH',price,source:'Coinbase',status:'LIVE',fetchedAt:at.getTime()}});
let a=A.newPaperArena(NOW);
A.paperTrade(a,{bot:'STAR',symbol:'ETH',side:'PAPER_BUY',usd:10,reason:'t',expectedMovePct:99},live(100,NOW),NOW);
let bot=a.bots[0]; bot.paused=true; bot.pauseReason='DAILY_LOSS_CAP';
const stale={ETH:{symbol:'ETH',price:100,source:'Coinbase',status:'STALE',fetchedAt:NEXT.getTime()}};
A.paperTrade(a,{bot:'STAR',symbol:'ETH',side:'PAPER_SELL',usd:5,reason:'exit'},stale,NEXT);
ok(bot.paused&&bot.dayKey==='2026-12-18','NO_DATA rollDay keeps pause + day');
A.paperTrade(a,{bot:'STAR',symbol:'ETH',side:'PAPER_SELL',usd:5,reason:'exit'},live(100),NEXT);
ok(!bot.paused&&bot.dayKey==='2026-12-19','fresh mark rolls day, clears daily pause');
// Parse: stripped edge claim on filled BUY resets; legit round-trips.
let b=A.newPaperArena(NOW);
A.paperTrade(b,{bot:'STAR',symbol:'ETH',side:'PAPER_BUY',usd:10,reason:'t',expectedMovePct:99},live(100,NOW),NOW);
ok(A.parsePaperArena(JSON.stringify(b)).trades.length===1,'legit season round-trips');
let tamper=JSON.parse(JSON.stringify(b)); delete tamper.trades[0].expectedMovePct;
ok(A.parsePaperArena(JSON.stringify(tamper)).trades.length===0,'stripped edge claim resets');
tamper=JSON.parse(JSON.stringify(b)); tamper.trades[0].expectedMovePct=0.1;
ok(A.parsePaperArena(JSON.stringify(tamper)).trades.length===0,'under-2x edge claim resets');
console.log(`lane17-18-arena-registry: ${n}/${n} passed`);
