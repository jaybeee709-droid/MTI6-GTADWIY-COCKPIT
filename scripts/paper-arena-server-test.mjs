// Server PAPER competition tests (Daniel 2026-12-19). PAPER only.
import {newPaperSeason,runPaperTick,paperBoard,handlePaperArena,validatePaperSeason,academyEvidence,PAPER_TRADE_LOG_CAP} from "../netlify/functions/mti6-paper-arena.mjs";
let pass=0,fail=0;const ck=(n,c)=>{c?pass++:fail++;console.log(c?"PASS":"FAIL",n);};
const now=new Date("2026-12-19T07:30:00Z");
const mk=(change)=>Object.fromEntries(["BTC","ETH","SOL","DOGE","XRP","LTC","ADA"].map(s=>[s,{symbol:s,price:100,change24h:change,source:"CoinGecko",status:"LIVE",updatedAt:now.getTime()-60000,fetchedAt:now.getTime()}]));
let st=newPaperSeason(now);
ck("12 teams A $60 PAPER STAR referee",st.arenaA.bots.length===12&&st.referee==="STAR"&&st.goalUsd===2000&&st.arenaA.bots.every(b=>b.cashUsd===60));
ck("Arena B separate $1000",st.arenaB.bots.every(b=>b.cashUsd===1000));
let d=runPaperTick(st,mk(6),now);
let board=paperBoard(st,mk(6),now);
ck("momentum fills A",board.arenaA.trades.filter(t=>t.status==="PAPER_FILLED").length>=5);
ck("dip bots hold same snapshot",d.filter(x=>x.arena==="A"&&x.action==="HOLD").length>=5);
ck("ranked only filled",board.arenaA.board.filter(r=>r.rank!==null).every(r=>r.trades>0));
ck("fees/slippage/gas in equity",board.arenaA.board.filter(r=>r.rank!==null).every(r=>r.equityUsd<60));
ck("B separate ledger",board.arenaB.trades.length>0&&board.arenaB.board.every(r=>r.arena==="B"));
let st2=newPaperSeason(now);const stale=mk(6);
for(const k in stale){stale[k].status="STALE";stale[k].updatedAt=now.getTime()-3600000;}
runPaperTick(st2,stale,now);
ck("stale NO_DATA no fills",st2.arenaA.trades.length===0&&paperBoard(st2,stale,now).arenaA.board.every(r=>r.rank===null));
let p2=mk(6);for(const k in p2){p2[k].price=120;p2[k].updatedAt=now.getTime()+840000;}
runPaperTick(st,p2,new Date(now.getTime()+900000));
ck("take-profit PAPER sells",st.arenaA.trades.some(t=>t.side==="PAPER_SELL"&&t.status==="PAPER_FILLED"));
let mem=null;const store={get:async()=>mem,setJSON:async(k,v)=>{mem=JSON.parse(JSON.stringify(v));}};
const deps={storeFactory:()=>store,coingeckoKey:"test",now:()=>now,fetchPrices:async()=>({prices:mk(6)})};
let r1=await (await handlePaperArena("paper.arenaTick",{},deps)).json();
ck("handler tick fills+board",r1.data.ran===true&&r1.data.arenaA.board.some(r=>r.rank!==null));
let r2=await (await handlePaperArena("paper.arenaTick",{},deps)).json();
ck("tick rate limited",r2.data.ran===false&&r2.data.status==="TICK_RATE_LIMITED");

// --- Depth: fail-closed ledger validation + Academy evidence ---
const clone=(x)=>JSON.parse(JSON.stringify(x));
ck("writer state validates",validatePaperSeason(clone(st)).ok);
ck("fresh season validates",validatePaperSeason(newPaperSeason(now)).ok);
{const t=clone(st);t.arenaA.bots[0].cashUsd+=100;
 ck("tampered cash fails closed",!validatePaperSeason(t).ok);}
{const t=clone(st);t.arenaA.bots[0].startUsd=5000;
 ck("tampered start fails closed",!validatePaperSeason(t).ok);}
{const t=clone(st);t.arenaB.bots[1].name=t.arenaB.bots[0].name;
 ck("duplicate bot fails closed",!validatePaperSeason(t).ok);}
{const t=clone(st);const b=t.arenaA.bots.find(x=>x.positions.length===0);
 b.positions.push({symbol:"BTC",qty:1,costUsd:10});
 ck("invented position fails closed",!validatePaperSeason(t).ok);}
{const t=clone(st);const f=t.arenaA.trades.find(x=>x.status==="PAPER_FILLED");
 f.feeUsd=0;ck("stripped fee fails closed",!validatePaperSeason(t).ok);}
{const t=clone(st);const f=t.arenaA.trades.find(x=>x.status==="PAPER_FILLED"&&x.side==="PAPER_BUY");
 f.expectedMovePct=0;ck("stripped edge claim fails closed",!validatePaperSeason(t).ok);}
{const t=clone(st);t.tradeSeq=0;
 ck("tradeSeq rollback fails closed",!validatePaperSeason(t).ok);}
{const t=clone(st);t.arenaA.bots[0].cashUsd=Number.NaN;
 ck("NaN cash fails closed",!validatePaperSeason(JSON.parse(JSON.stringify(t))).ok);}
{const t=clone(st);delete t.arenaA.bots[0].archived;
 ck("legacy bot without archived still validates",validatePaperSeason(t).ok);}
{const b=paperBoard(st,mk(6),now);
 ck("Arena B unranked Academy",b.arenaB.ranked===false
   &&b.arenaB.board.every(r=>r.rank===null&&r.fairScore===null)
   &&b.arenaB.board.some(r=>r.status==="ACADEMY"));
 ck("board fail-closed meta",b.execution==="DISABLED"&&b.canExecute===false
   &&b.flash==="HALTED"&&b.realMoney===false&&b.nextTickEarliestAt!==null
   &&b.priceFreshness.freshSymbols.length===7);
 ck("academy stage capped, live blocked",b.arenaA.board.every(r=>
   ["Academy","Simulation","Paper Competition","Verified Readiness"].includes(r.stage)
   &&r.liveReadiness==="BLOCKED_HALTED"));
 ck("championship NO_DATA honest",b.arenaA.board.every(r=>r.championship.length===7
   &&r.championship.filter(c=>["Verification","Speed","Teamwork"].includes(c.category))
     .every(c=>c.status==="NO_DATA"&&c.value===null)));
 ck("exit costs disclosed",b.arenaA.board.filter(r=>r.openPositions>0)
   .every(r=>r.exitCostsUsd!==null&&r.exitCostsUsd>0));}
{const st3=newPaperSeason(now);const stale=mk(6);
 for(const k in stale){stale[k].status="STALE";stale[k].updatedAt=now.getTime()-3600000;}
 runPaperTick(st3,stale,now);
 ck("NO_DATA tick earns no research coverage",
   st3.arenaA.bots.every(b=>b.activityIds.length===0
     &&b.researchLog[0].mode==="PAPER_RESEARCH_NO_DATA"));
 ck("NO_DATA season still validates",validatePaperSeason(clone(st3)).ok);}
{const st4=newPaperSeason(now);runPaperTick(st4,mk(6),now);
 const bot=st4.arenaA.bots.find(b=>b.positions.length>0);
 bot.paused=true;bot.pauseReason="DAILY_LOSS_CAP";bot.dayKey="2026-12-18";
 const stale=mk(6);for(const k in stale){stale[k].status="STALE";stale[k].updatedAt=now.getTime()-3600000;}
 runPaperTick(st4,stale,new Date(now.getTime()+86400000));
 ck("stale midnight does not unpause daily cap",bot.paused===true&&bot.dayKey==="2026-12-18");}
{const st5=newPaperSeason(now);runPaperTick(st5,mk(6),now);
 const bot=st5.arenaA.bots.find(b=>b.positions.length>0);
 const held=bot.positions[0].symbol;const px=mk(-6);
 for(const k in px)px[k].updatedAt=now.getTime()+840000;
 px[held]={...px[held],status:"STALE",updatedAt:now.getTime()-3600000};
 const before=st5.arenaA.trades.length;
 const d=runPaperTick(st5,px,new Date(now.getTime()+900000));
 ck("unmarkable position blocks BUY fail-closed",
   d.find(x=>x.bot===bot.name&&x.arena==="A").reason.includes("RISK_MARK_NO_DATA")
   &&!st5.arenaA.trades.slice(0,st5.arenaA.trades.length-before)
     .some(t=>t.bot===bot.name&&t.side==="PAPER_BUY"&&t.status==="PAPER_FILLED"));}
{let mem2=clone(st);mem2.arenaA.bots[0].cashUsd+=500;
 const store2={get:async()=>clone(mem2),setJSON:async(k,v)=>{mem2=clone(v);}};
 const deps2={storeFactory:()=>store2,coingeckoKey:"test",now:()=>new Date(now.getTime()+3600000),
   fetchPrices:async()=>({prices:mk(6)})};
 const r=await (await handlePaperArena("paper.arenaTick",{},deps2)).json();
 ck("handler invalid store fail-closed, no tick, no reset",
   r.data.status==="STORE_INVALID_FAIL_CLOSED"&&r.data.ran===false
   &&!r.data.arenaA&&mem2.arenaA.bots[0].cashUsd===st.arenaA.bots[0].cashUsd+500);
 const rS=await (await handlePaperArena("paper.arenaStatus",{},deps2)).json();
 ck("handler invalid store serves no board",rS.data.status==="STORE_INVALID_FAIL_CLOSED"&&!rS.data.arenaA);}
{const st6=newPaperSeason(now);
 for(let i=0;i<40;i++) runPaperTick(st6,mk(i%2?6:-6),new Date(now.getTime()+i*900000));
 ck("many ticks validate",validatePaperSeason(clone(st6)).ok);
 ck("trade log bounded",st6.arenaA.trades.length<=PAPER_TRADE_LOG_CAP
   &&st6.arenaB.trades.length<=PAPER_TRADE_LOG_CAP);}
{const bot={...newPaperSeason(now).arenaB.bots[0],activityIds:Array.from({length:60},(_,i)=>i+1),
   decisions:99,maxDrawdownUsd:0};
 const ev=academyEvidence(bot,{equityUsd:1100,filled:20,sells:10,wins:9});
 ck("verified readiness is PAPER cap, never live",
   ev.stage==="Verified Readiness"&&ev.liveReadiness==="BLOCKED_HALTED"&&ev.executed===false);
 const ev0=academyEvidence(bot,{equityUsd:null,filled:0,sells:0,wins:0});
 ck("no evidence stays Academy NO_DATA",ev0.stage==="Academy"
   &&ev0.championship[0].status==="NO_DATA");}

{const st7=newPaperSeason(now);runPaperTick(st7,mk(6),now);
 const f=st7.arenaA.trades.find(t=>t.status==="PAPER_FILLED");
 for(let i=0;st7.arenaA.trades.length<=PAPER_TRADE_LOG_CAP;i++)
   st7.arenaA.trades.push({...f,id:`PAPER-${10000+i}`});
 runPaperTick(st7,mk(6),new Date(now.getTime()+900000));
 const bot7=st7.arenaA.bots.find(b=>b.name===f.bot);
 ck("log cap folds filled trades into archived counters",
   st7.arenaA.trades.length===PAPER_TRADE_LOG_CAP&&bot7.archived.trades>0);}

console.log(`paper-arena-server ${pass}/${pass+fail}`);if(fail)process.exit(1);
