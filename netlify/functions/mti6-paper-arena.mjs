// MTI6 Paper Competition — server ledger (2026-12-19, Daniel:
// "Start paper competition now"). PAPER ONLY: no real money, no
// signing, no orders, no wallet. STAR + 12 Tribes, Arena A $50
// PAPER each ranked fair; Arena B Academy separate hypothetical
// $1,000 PAPER, never ranked against A. Autonomous tick: every
// bot evaluated on the SAME server-fetched CoinGecko snapshot;
// stale/missing price = NO_DATA, no fill. Fees/slippage/gas are
// PAPER estimates. Durable ledger in Netlify Blobs (strong).
// Tick rate-limited; Netlify schedule fires only on published
// production (main frozen), so preview ticks are driven by the
// paper.arenaTick gateway action (panel auto-tick / Muse cron).
import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const PAPER_ARENA_LABEL = "PAPER";
export const PAPER_TICK_MIN_MS = 10 * 60 * 1000;
export const PAPER_PRICE_MAX_AGE_MS = 15 * 60 * 1000;
export const PAPER_BOTS = ["STAR","JUDAH","REUBEN","GAD","ASHER","NAPHTALI","MANASSEH","SIMEON","LEVI","ISSACHAR","ZEBULUN","JOSEPH","BENJAMIN"];
export const PAPER_IDS = { BTC:"bitcoin", ETH:"ethereum", SOL:"solana", DOGE:"dogecoin", XRP:"ripple", LTC:"litecoin", ADA:"cardano" };
// Distinct strategy per bot: momentum buys strength, dip buys
// weakness; thresholds in 24h-change %. Expected move estimate =
// |change24h| * 0.6, must beat 2x PAPER costs (edge rule).
export const PAPER_STRATEGIES = {
  STAR:{symbol:"BTC",kind:"MOMENTUM",thresholdPct:3.1},
  JUDAH:{symbol:"ETH",kind:"MOMENTUM",thresholdPct:3.1},
  REUBEN:{symbol:"SOL",kind:"DIP",thresholdPct:-3.1},
  GAD:{symbol:"DOGE",kind:"MOMENTUM",thresholdPct:4},
  ASHER:{symbol:"XRP",kind:"DIP",thresholdPct:-3.1},
  NAPHTALI:{symbol:"LTC",kind:"MOMENTUM",thresholdPct:3.1},
  MANASSEH:{symbol:"ADA",kind:"DIP",thresholdPct:-3.1},
  SIMEON:{symbol:"BTC",kind:"DIP",thresholdPct:-3.1},
  LEVI:{symbol:"ETH",kind:"DIP",thresholdPct:-3.1},
  ISSACHAR:{symbol:"SOL",kind:"MOMENTUM",thresholdPct:3.1},
  ZEBULUN:{symbol:"DOGE",kind:"DIP",thresholdPct:-4},
  JOSEPH:{symbol:"XRP",kind:"MOMENTUM",thresholdPct:3.1},
  BENJAMIN:{symbol:"LTC",kind:"DIP",thresholdPct:-3.1},
};
export const PAPER_ACTIVITIES=["Spot DEX swaps","CEX spot","Limit orders","DCA","Grid trading","Arbitrage CEX-DEX","Triangular arbitrage","Flash loans","Yield farming","Liquidity providing","Staking","Restaking","Lending","Borrowing","Liquidations","Perpetuals","Options","Futures","Prediction markets","NFT trading","NFT minting","Airdrop farming","Points farming","Testnets","Bridging","Cross-chain swaps","MEV protection","Copy trading","Social trading","Bot trading","Market making","Order-book trading","AMM trading","Stablecoin yield","Real-world assets","Tokenized stocks","Payments","Remittances","Savings vaults","Insurance","Privacy tools","Governance voting","DAO treasury","Launchpads","Presales","Mining","Node operation","Validator staking","MEV searching","Sandwich defense","Wallet security","Gas optimization","Tax tracking","Portfolio rebalancing","Index tokens","Synthetic assets","Gaming tokens","DePIN rewards","Data oracles","Smart-contract auditing"];
const slug=(x)=>x.toLowerCase().replace(/[^a-z0-9]+/g,"-");
export const strategyIdFor=(activityId)=>`STR-${String(activityId).padStart(2,"0")}-${slug(PAPER_ACTIVITIES[activityId-1])}`;
const RULES = {
  A:{startUsd:50,maxTradeUsd:10,maxExposureUsd:15,dailyLossCapUsd:-5,drawdownCapUsd:-15},
  B:{startUsd:1000,maxTradeUsd:100,maxExposureUsd:150,dailyLossCapUsd:-100,drawdownCapUsd:-300},
};
const r2=(n)=>Math.round(n*100)/100;
export function paperCosts(usd){
  const slippagePct=0.1+(usd/10)*0.02;
  return {feeUsd:r2(usd*0.003),slippagePct,slippageUsd:r2(usd*slippagePct/100),gasUsd:0.05};
}
function newBot(name,arena,now){
  const s=PAPER_STRATEGIES[name]; const start=RULES[arena].startUsd;
  return {name,kind:name==="STAR"?"STAR":"TRIBE",arena,strategy:s.kind,symbol:s.symbol,
    thresholdPct:s.thresholdPct,startUsd:start,cashUsd:start,positions:[],
    peakEquityUsd:start,troughEquityUsd:start,maxDrawdownUsd:0,
    dayKey:now.toISOString().slice(0,10),dayStartEquityUsd:start,
    paused:false,pauseReason:null,decisions:0,goodDecisions:0,lastDecision:null,activityIds:[],researchLog:[]};
}
export function newPaperSeason(now=new Date()){
  return {version:1,label:"PAPER",seasonId:"PAPER-SEASON-1",startedAt:now.toISOString(),
    lastTickAt:null,tickSeq:0,tradeSeq:0,lastPrices:{},ticks:[],
    arenaA:{bots:PAPER_BOTS.map((n)=>newBot(n,"A",now)),trades:[]},
    arenaB:{bots:PAPER_BOTS.map((n)=>newBot(n,"B",now)),trades:[]}};
}
export function freshPaperPrice(px,now=new Date()){
  if(!px||px.status!=="LIVE"||px.source!=="CoinGecko"||!Number.isFinite(px.price)||px.price<=0
    ||!Number.isFinite(px.updatedAt)||!Number.isFinite(px.change24h)) return null;
  const age=now.getTime()-px.updatedAt;
  return age>=-5000&&age<=PAPER_PRICE_MAX_AGE_MS?px.price:null;
}
export function botEquity(bot,prices,now=new Date()){
  let eq=bot.cashUsd;
  for(const p of bot.positions){
    const px=freshPaperPrice(prices[p.symbol],now);
    if(px===null) return null;
    const gross=p.qty*px; const c=paperCosts(gross);
    eq+=gross-c.feeUsd-c.slippageUsd-c.gasUsd;
  }
  return Number.isFinite(eq)?r2(eq):null;
}
function mark(bot,prices,now){
  const eq=botEquity(bot,prices,now); if(eq===null) return null;
  bot.peakEquityUsd=Math.max(bot.peakEquityUsd,eq);
  bot.troughEquityUsd=Math.min(bot.troughEquityUsd,eq);
  bot.maxDrawdownUsd=Math.min(bot.maxDrawdownUsd,r2(eq-bot.peakEquityUsd));
  return eq;
}
function trade(state,arenaKey,bot,side,usd,px,reason,expectedMovePct,now,symbol=bot.symbol,activityId=1){
  const book=state[arenaKey]; state.tradeSeq+=1;
  const t={id:`PAPER-${state.tradeSeq}`,at:now.toISOString(),bot:bot.name,arena:bot.arena,
    symbol,side,usd:r2(usd),activityId,strategyId:strategyIdFor(activityId),fillPrice:px.price,priceSource:"CoinGecko",
    priceUpdatedAt:new Date(px.updatedAt).toISOString(),change24h:r2(px.change24h),
    feeUsd:0,slippageUsd:0,gasUsd:0,netPnlUsd:null,reason,
    expectedMovePct:expectedMovePct??null,status:"PAPER_REJECTED"};
  const reject=(why)=>{t.rejectReason=why;book.trades.unshift(t);return t;};
  const rules=RULES[bot.arena];
  if(bot.paused&&side==="PAPER_BUY") return reject(`BOT_PAUSED:${bot.pauseReason}`);
  if(!(usd>0)||usd>rules.maxTradeUsd) return reject("SIZE_OVER_MAX");
  let costs=paperCosts(usd);
  const pos=bot.positions.find((p)=>p.symbol===symbol);
  if(side==="PAPER_BUY"){
    const costPct=0.3+costs.slippagePct+(costs.gasUsd/usd)*100;
    if(!Number.isFinite(expectedMovePct)||expectedMovePct<costPct*2) return reject("EDGE_UNDER_2X_COSTS");
    const total=r2(usd+costs.feeUsd+costs.slippageUsd+costs.gasUsd);
    if(total>bot.cashUsd) return reject("INSUFFICIENT_PAPER_CASH");
    if(pos&&pos.costUsd+usd>rules.maxExposureUsd) return reject("EXPOSURE_OVER_CAP");
    if(pos&&pos.qty*px.price<pos.costUsd) return reject("NO_DOUBLING_DOWN_ON_LOSER");
    bot.cashUsd=r2(bot.cashUsd-total);
    if(pos){pos.qty+=usd/px.price;pos.costUsd=r2(pos.costUsd+total);}
    else bot.positions.push({symbol,qty:usd/px.price,costUsd:total});
  }else{
    if(!pos) return reject("NO_POSITION_NO_SHORTING");
    const sellUsd=r2(Math.min(usd,pos.qty*px.price));
    if(!(sellUsd>0)) return reject("SELL_TOO_SMALL");
    costs=paperCosts(sellUsd); t.usd=sellUsd;
    const frac=sellUsd/(pos.qty*px.price);
    const basis=pos.costUsd*frac;
    const proceeds=r2(sellUsd-costs.feeUsd-costs.slippageUsd-costs.gasUsd);
    t.netPnlUsd=r2(proceeds-basis);
    bot.cashUsd=r2(bot.cashUsd+proceeds);
    pos.qty*=1-frac; pos.costUsd=r2(pos.costUsd-basis);
    if(pos.qty<=1e-12||pos.costUsd<=0.005) bot.positions=bot.positions.filter((p)=>p!==pos);
    if(t.netPnlUsd>0) bot.goodDecisions+=1;
  }
  t.status="PAPER_FILLED"; t.feeUsd=costs.feeUsd; t.slippageUsd=costs.slippageUsd; t.gasUsd=costs.gasUsd;
  book.trades.unshift(t);
  return t;
}
/** One autonomous tick on one shared snapshot. Pure given prices. */
export function runPaperTick(state,prices,now=new Date()){
  state.tickSeq+=1; state.lastTickAt=now.toISOString(); state.lastPrices=prices;
  const decisions=[];
  for(const arenaKey of ["arenaA","arenaB"]){
    state[arenaKey].bots.forEach((bot,botIdx)=>{
      bot.decisions+=1;
      // All-60 Crypto World coverage: rotating registry research
      // assignment every tick (research record, never a fake trade).
      const activityId=((botIdx+state.tickSeq-1)%60)+1;
      if(!bot.activityIds.includes(activityId)) bot.activityIds.push(activityId);
      bot.researchLog.unshift({at:now.toISOString(),activityId,
        activity:PAPER_ACTIVITIES[activityId-1],strategyId:strategyIdFor(activityId),
        mode:"PAPER_RESEARCH",executed:false});
      bot.researchLog=bot.researchLog.slice(0,60);
      if(bot.dayKey!==now.toISOString().slice(0,10)){
        bot.dayKey=now.toISOString().slice(0,10);
        const eq0=botEquity(bot,prices,now); if(eq0!==null) bot.dayStartEquityUsd=eq0;
        if(bot.pauseReason==="DAILY_LOSS_CAP"){bot.paused=false;bot.pauseReason=null;}
      }
      const rules=RULES[bot.arena];
      const eq=mark(bot,prices,now);
      if(eq!==null&&eq-bot.startUsd<=rules.drawdownCapUsd){bot.paused=true;bot.pauseReason="DRAWDOWN_CAP";}
      else if(eq!==null&&eq-bot.dayStartEquityUsd<=rules.dailyLossCapUsd){bot.paused=true;bot.pauseReason="DAILY_LOSS_CAP";}
      let action="HOLD",reason="no signal",filled=null,chosen=bot.symbol;
      // 1) Exits first across all positions (stop/take/fade).
      for(const pos of [...bot.positions]){
        const px=prices[pos.symbol];
        if(freshPaperPrice(px,now)===null) continue;
        const posPct=pos.costUsd>0?((pos.qty*px.price-pos.costUsd)/pos.costUsd)*100:0;
        if(posPct<=-8||posPct>=12||px.change24h<=-3){
          filled=trade(state,arenaKey,bot,"PAPER_SELL",rules.maxTradeUsd,px,
            posPct<=-8?`stop-loss ${r2(posPct)}% PAPER`:posPct>=12?`take-profit ${r2(posPct)}% PAPER`:`momentum fade ${pos.symbol} 24h ${r2(px.change24h)}%`,
            null,now,pos.symbol,54);
          chosen=pos.symbol; action=filled.status; reason=filled.reason; break;
        }
      }
      // 2) Smart scan: every symbol, same snapshot, best signal wins.
      if(!filled){
        const held=new Set(bot.positions.map((x)=>x.symbol));
        const cands=Object.keys(PAPER_IDS)
          .filter((sym)=>freshPaperPrice(prices[sym],now)!==null&&!held.has(sym))
          .map((sym)=>({sym,change:prices[sym].change24h,
            score:(bot.strategy==="MOMENTUM"?prices[sym].change24h:-prices[sym].change24h)+(sym===bot.symbol?0.75:0)}))
          .sort((a,b)=>b.score-a.score);
        const best=cands[0];
        if(!best){action="NO_DATA";reason="no fresh LIVE price on any symbol";}
        else if(bot.positions.length>=3){reason="max 3 open positions, holding";}
        else if(best.score>=Math.abs(bot.thresholdPct)){
          const expected=r2(best.score*0.6);
          const size=best.score>=5?rules.maxTradeUsd:best.score>=3.5?r2(rules.maxTradeUsd*0.75):r2(rules.maxTradeUsd*0.5);
          filled=trade(state,arenaKey,bot,"PAPER_BUY",size,prices[best.sym],
            `${bot.strategy} scan best ${best.sym} 24h ${r2(best.change)}% score ${r2(best.score)} threshold ${bot.thresholdPct}% PAPER`,
            expected,now,best.sym,bot.strategy==="DIP"?4:30);
          chosen=best.sym; action=filled.status;
          reason=filled.reason+(filled.rejectReason?` (${filled.rejectReason})`:"");
        }else reason=`${bot.strategy} scan best ${best.sym} score ${r2(best.score)} inside threshold ${Math.abs(bot.thresholdPct)}% — cash is a position`;
      }
      bot.lastDecision={at:now.toISOString(),action,reason,symbol:chosen,
        activityId,strategyId:strategyIdFor(activityId)};
      decisions.push({bot:bot.name,arena:bot.arena,symbol:chosen,action,reason,
        tradeId:filled?.id??null,activityId,strategyId:strategyIdFor(activityId),
        activityCoverage:`${bot.activityIds.length}/60`});
    });
  }
  state.ticks.unshift({tick:state.tickSeq,at:now.toISOString(),
    prices:Object.fromEntries(Object.entries(prices).map(([s,p])=>[s,{price:p.price,change24h:r2(p.change24h),status:p.status,source:p.source}])),
    filled:decisions.filter((d)=>d.action==="PAPER_FILLED").length});
  state.ticks=state.ticks.slice(0,96);
  for(const k of ["arenaA","arenaB"]) state[k].trades=state[k].trades.slice(0,500);
  return decisions;
}
export function paperBoard(state,prices,now=new Date()){
  const board=(arenaKey)=>{
    const rows=state[arenaKey].bots.map((bot)=>{
      const eq=botEquity(bot,prices,now);
      const mine=state[arenaKey].trades.filter((t)=>t.bot===bot.name&&t.status==="PAPER_FILLED");
      const sells=mine.filter((t)=>t.side==="PAPER_SELL");
      const scored=eq!==null&&mine.length>0;
      return {rank:null,bot:bot.name,kind:bot.kind,arena:bot.arena,strategy:bot.strategy,
        symbol:bot.symbol,status:scored?"SCORED":"NO_DATA",
        equityUsd:eq,pnlUsd:eq===null?null:r2(eq-bot.startUsd),
        pnlPct:eq===null?null:r2(((eq-bot.startUsd)/bot.startUsd)*100),
        cashUsd:bot.cashUsd,openPositions:bot.positions.length,trades:mine.length,
        sells:sells.length,wins:sells.filter((t)=>(t.netPnlUsd??0)>0).length,
        maxDrawdownUsd:bot.maxDrawdownUsd,decisions:bot.decisions,
        goodDecisions:bot.goodDecisions,paused:bot.paused,pauseReason:bot.pauseReason,
        activityCoverage:`${(bot.activityIds||[]).length}/60`,activityIds:bot.activityIds||[],
        lastDecision:bot.lastDecision,
        fairScore:eq===null||mine.length===0?null:r2((eq-bot.startUsd)-Math.abs(bot.maxDrawdownUsd)*0.5)};
    });
    const ranked=rows.filter((x)=>x.status==="SCORED")
      .sort((a,b)=>b.pnlUsd-a.pnlUsd||b.maxDrawdownUsd-a.maxDrawdownUsd||a.bot.localeCompare(b.bot));
    ranked.forEach((x,i)=>{x.rank=i>0&&x.pnlUsd===ranked[i-1].pnlUsd?ranked[i-1].rank:i+1;});
    return [...ranked,...rows.filter((x)=>x.status!=="SCORED").sort((a,b)=>a.bot.localeCompare(b.bot))];
  };
  return {label:"PAPER",seasonId:state.seasonId,startedAt:state.startedAt,
    lastTickAt:state.lastTickAt,tickSeq:state.tickSeq,
    arenaA:{startUsd:50,board:board("arenaA"),trades:state.arenaA.trades.slice(0,50)},
    arenaB:{startUsd:1000,note:"Academy hypothetical PAPER, separate, never ranked vs Arena A",
      board:board("arenaB"),trades:state.arenaB.trades.slice(0,50)},
    lastPrices:state.lastPrices,execution:"DISABLED",realMoney:false};
}
async function fetchPrices(key,fetchImpl){
  const ids=Object.values(PAPER_IDS).join(",");
  const url=`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true`;
  const res=await fetchImpl(url,{headers:{"x-cg-demo-api-key":key,accept:"application/json"},
    signal:AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)});
  if(res.status===429) return {error:"RATE_LIMITED"};
  if(!res.ok) return {error:`UPSTREAM_${res.status}`};
  const data=await res.json();
  const now=Date.now(); const prices={};
  for(const [sym,id] of Object.entries(PAPER_IDS)){
    const row=data?.[id];
    const updatedAt=Number.isFinite(row?.last_updated_at)?row.last_updated_at*1000:null;
    const fresh=updatedAt!==null&&now-updatedAt<=PAPER_PRICE_MAX_AGE_MS&&now-updatedAt>=-5000;
    prices[sym]={symbol:sym,price:Number.isFinite(row?.usd)?row.usd:null,
      change24h:Number.isFinite(row?.usd_24h_change)?row.usd_24h_change:null,
      source:"CoinGecko",status:fresh&&Number.isFinite(row?.usd)?"LIVE":"STALE",
      updatedAt,fetchedAt:now};
  }
  return {prices};
}
const KEY="season-v1";
async function loadState(store,now){
  const raw=await store.get(KEY,{type:"json"});
  if(raw&&raw.version===1&&raw.label==="PAPER"&&raw.arenaA&&raw.arenaB) return {state:raw,created:false};
  const state=newPaperSeason(now);
  await store.setJSON(KEY,state);
  return {state,created:true};
}
export async function handlePaperArena(action,payload,deps){
  if(!isPlainObject(payload)) payload={};
  const bad=unknownKey(payload,new Set([]));
  if(bad) return envelope(false,"paper-arena",null,{code:"INVALID_REQUEST",message:`Unknown parameter "${bad}".`},400);
  const now=deps.now?deps.now():new Date();
  let store;
  try{ store=deps.storeFactory(); }catch{
    return envelope(true,"paper-arena",{label:"PAPER",status:"STORE_UNAVAILABLE",execution:"DISABLED",realMoney:false},null,200);
  }
  try{
    const {state,created}=await loadState(store,now);
    if(action==="paper.arenaStatus"||action==="paper.arenaStart"){
      return envelope(true,"paper-arena",{...paperBoard(state,state.lastPrices||{},now),
        status:created?"STARTED":"RUNNING"},null,200);
    }
    // paper.arenaTick
    if(state.lastTickAt&&now.getTime()-Date.parse(state.lastTickAt)<PAPER_TICK_MIN_MS&&!created){
      return envelope(true,"paper-arena",{...paperBoard(state,state.lastPrices||{},now),
        status:"TICK_RATE_LIMITED",ran:false},null,200);
    }
    if(!deps.coingeckoKey){
      return envelope(true,"paper-arena",{...paperBoard(state,state.lastPrices||{},now),
        status:"NOT_CONFIGURED",ran:false,detail:"No CoinGecko key configured; no paper fill without verified live price."},null,200);
    }
    const got=await (deps.fetchPrices?deps.fetchPrices():fetchPrices(deps.coingeckoKey,deps.fetchImpl||fetch));
    if(got.error){
      return envelope(true,"paper-arena",{...paperBoard(state,state.lastPrices||{},now),
        status:got.error,ran:false},null,200);
    }
    const decisions=runPaperTick(state,got.prices,now);
    await store.setJSON(KEY,state);
    return envelope(true,"paper-arena",{...paperBoard(state,got.prices,now),
      status:"TICKED",ran:true,decisions},null,200);
  }catch{
    return envelope(true,"paper-arena",{label:"PAPER",status:"STORE_UNAVAILABLE_FAIL_CLOSED",execution:"DISABLED",realMoney:false},null,200);
  }
}
