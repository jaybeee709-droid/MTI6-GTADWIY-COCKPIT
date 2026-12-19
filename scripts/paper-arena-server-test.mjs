// Server PAPER competition tests (Daniel 2026-12-19). PAPER only.
import {newPaperSeason,runPaperTick,paperBoard,handlePaperArena} from "../netlify/functions/mti6-paper-arena.mjs";
let pass=0,fail=0;const ck=(n,c)=>{c?pass++:fail++;console.log(c?"PASS":"FAIL",n);};
const now=new Date("2026-12-19T07:30:00Z");
const mk=(change)=>Object.fromEntries(["BTC","ETH","SOL","DOGE","XRP","LTC","ADA"].map(s=>[s,{symbol:s,price:100,change24h:change,source:"CoinGecko",status:"LIVE",updatedAt:now.getTime()-60000,fetchedAt:now.getTime()}]));
let st=newPaperSeason(now);
ck("13 bots A $50 PAPER",st.arenaA.bots.length===13&&st.arenaA.bots.every(b=>b.cashUsd===50));
ck("Arena B separate $1000",st.arenaB.bots.every(b=>b.cashUsd===1000));
let d=runPaperTick(st,mk(6),now);
let board=paperBoard(st,mk(6),now);
ck("momentum fills A",board.arenaA.trades.filter(t=>t.status==="PAPER_FILLED").length>=5);
ck("dip bots hold same snapshot",d.filter(x=>x.arena==="A"&&x.action==="HOLD").length>=5);
ck("ranked only filled",board.arenaA.board.filter(r=>r.rank!==null).every(r=>r.trades>0));
ck("fees/slippage/gas in equity",board.arenaA.board.filter(r=>r.rank!==null).every(r=>r.equityUsd<50));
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
console.log(`paper-arena-server ${pass}/${pass+fail}`);if(fail)process.exit(1);
