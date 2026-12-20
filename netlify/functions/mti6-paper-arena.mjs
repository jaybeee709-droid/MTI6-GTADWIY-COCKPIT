// MTI6 Paper Competition — server ledger (2026-12-19, Daniel:
// "Start paper competition now"). PAPER ONLY: no real money, no
// signing, no orders, no wallet. 12 Tribe teams, STAR referee (not ranked), Arena A $60 PAPER each goal $2,000; Arena B Academy separate hypothetical
// $1,000 PAPER, never ranked against A. Autonomous tick: every
// bot evaluated on the SAME server-fetched CoinGecko snapshot;
// stale/missing price = NO_DATA, no fill. Fees/slippage/gas are
// PAPER estimates. Durable ledger in Netlify Blobs (strong).
// Tick rate-limited; Netlify schedule fires only on published
// production (main frozen), so preview ticks are driven by the
// paper.arenaTick gateway action (panel auto-tick / Muse cron).
// Depth (2026-12-19 lane): persisted ledger is validated fail-
// closed before any board/tick (validatePaperSeason) — tampered
// or corrupt balances never rank and never silently reset the
// season. Arena B Academy is unranked evidence only; readiness
// stages are derived from evidence and capped below Live —
// live readiness stays BLOCKED_HALTED, flash HALTED, no
// execution path exists in this module.
import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const PAPER_ARENA_LABEL = "PAPER";
export const PAPER_TICK_MIN_MS = 10 * 60 * 1000;
export const PAPER_PRICE_MAX_AGE_MS = 15 * 60 * 1000;
export const PAPER_REFEREE="STAR";
export const PAPER_GOAL_USD=2000;
export const PAPER_BOTS = ["JUDAH","REUBEN","GAD","ASHER","NAPHTALI","MANASSEH","SIMEON","LEVI","ISSACHAR","ZEBULUN","JOSEPH","BENJAMIN"];
export const PAPER_IDS = { BTC:"bitcoin", ETH:"ethereum", SOL:"solana", DOGE:"dogecoin", XRP:"ripple", LTC:"litecoin", ADA:"cardano" };
// Distinct strategy per bot: momentum buys strength, dip buys
// weakness; thresholds in 24h-change %. Expected move estimate =
// |change24h| * 0.6, must beat 2x PAPER costs (edge rule).
export const PAPER_STRATEGIES = {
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
  A:{startUsd:60,goalUsd:2000,maxTradeUsd:6,maxExposureUsd:12,dailyLossCapUsd:-3,drawdownCapUsd:-9},
  B:{startUsd:1000,maxTradeUsd:100,maxExposureUsd:150,dailyLossCapUsd:-100,drawdownCapUsd:-300},
};
export const PAPER_MAX_OPEN_POSITIONS = 3;
export const PAPER_SLIPPAGE_CAP_PCT = 1.5;
export const PAPER_TRADE_LOG_CAP = 500; // per arena; overflow folds into bot.archived
export const ACADEMY_STAGES = ["Academy","Simulation","Paper Competition","Verified Readiness"];
export const CHAMPIONSHIP_CATEGORIES = ["Profit PAPER","Risk control","Research quality","Verification","Speed","Teamwork","Learning"];
const r2=(n)=>Math.round(n*100)/100;
export function paperCosts(usd){
  const slippagePct=0.1+(usd/10)*0.02;
  return {feeUsd:r2(usd*0.003),slippagePct,slippageUsd:r2(usd*slippagePct/100),gasUsd:0.05};
}
function newBot(name,arena,now){
  const s=PAPER_STRATEGIES[name]; const start=RULES[arena].startUsd;
  return {name,kind:"TRIBE",arena,strategy:s.kind,symbol:s.symbol,
    thresholdPct:s.thresholdPct,startUsd:start,cashUsd:start,positions:[],
    peakEquityUsd:start,troughEquityUsd:start,maxDrawdownUsd:0,
    dayKey:now.toISOString().slice(0,10),dayStartEquityUsd:start,
    paused:false,pauseReason:null,decisions:0,goodDecisions:0,lastDecision:null,activityIds:[],researchLog:[],
    archived:{trades:0,realizedUsd:0,legs:{}}};
}
export function newPaperSeason(now=new Date()){
  return {version:1,label:"PAPER",seasonId:"PAPER-SEASON-60-TO-2000",referee:"STAR",goalUsd:2000,startedAt:now.toISOString(),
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
  if(costs.slippagePct>PAPER_SLIPPAGE_CAP_PCT) return reject("SLIPPAGE_OVER_CAP");
  const pos=bot.positions.find((p)=>p.symbol===symbol);
  if(side==="PAPER_BUY"){
    const costPct=0.3+costs.slippagePct+(costs.gasUsd/usd)*100;
    if(!Number.isFinite(expectedMovePct)||expectedMovePct<costPct*2) return reject("EDGE_UNDER_2X_COSTS");
    const total=r2(usd+costs.feeUsd+costs.slippageUsd+costs.gasUsd);
    if(total>bot.cashUsd) return reject("INSUFFICIENT_PAPER_CASH");
    if(!pos&&bot.positions.length>=PAPER_MAX_OPEN_POSITIONS) return reject("MAX_3_OPEN_POSITIONS");
    if(pos&&pos.costUsd+total>rules.maxExposureUsd) return reject("EXPOSURE_OVER_CAP");
    if(pos&&pos.qty*px.price<pos.costUsd) return reject("NO_DOUBLING_DOWN_ON_LOSER");
    bot.cashUsd=r2(bot.cashUsd-total);
    if(pos){pos.qty+=usd/px.price;pos.costUsd=r2(pos.costUsd+total);}
    else bot.positions.push({symbol,qty:usd/px.price,costUsd:total});
  }else{
    if(!pos) return reject("NO_POSITION_NO_SHORTING");
    const sellUsd=r2(Math.min(usd,pos.qty*px.price));
    if(!(sellUsd>0)) return reject("SELL_TOO_SMALL");
    costs=paperCosts(sellUsd); t.usd=sellUsd;
    const frac=Math.min(1,sellUsd/(pos.qty*px.price)); // r2 must not oversell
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
  // Research coverage is credited only on a tick with at least one
  // fresh LIVE price — a NO_DATA tick logs the assignment honestly
  // but earns no coverage (no evidence, no credit).
  const snapshotHasData=Object.keys(PAPER_IDS).some((s)=>freshPaperPrice(prices[s],now)!==null);
  for(const arenaKey of ["arenaA","arenaB"]){
    state[arenaKey].bots.forEach((bot,botIdx)=>{
      bot.decisions+=1;
      // All-60 Crypto World coverage: rotating registry research
      // assignment every tick (research record, never a fake trade).
      const activityId=((botIdx+state.tickSeq-1)%60)+1;
      if(snapshotHasData&&!bot.activityIds.includes(activityId)) bot.activityIds.push(activityId);
      bot.researchLog.unshift({at:now.toISOString(),activityId,
        activity:PAPER_ACTIVITIES[activityId-1],strategyId:strategyIdFor(activityId),
        mode:snapshotHasData?"PAPER_RESEARCH":"PAPER_RESEARCH_NO_DATA",executed:false});
      bot.researchLog=bot.researchLog.slice(0,60);
      if(bot.dayKey!==now.toISOString().slice(0,10)){
        // Fail-closed day roll (client parity): a NO_DATA mark at
        // midnight must not clear a daily-cap pause on a guess.
        const eq0=botEquity(bot,prices,now);
        if(eq0!==null){
          bot.dayKey=now.toISOString().slice(0,10);
          bot.dayStartEquityUsd=eq0;
          if(bot.pauseReason==="DAILY_LOSS_CAP"){bot.paused=false;bot.pauseReason=null;}
        }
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
        else if(eq===null&&bot.positions.length>0){action="NO_DATA";
          reason="RISK_MARK_NO_DATA: open position unmarkable, cap state unknown, BUY fails closed";}
        else if(bot.positions.length>=PAPER_MAX_OPEN_POSITIONS){reason="max 3 open positions, holding";}
        else if(best.score>=Math.abs(bot.thresholdPct)){
          const expected=r2(best.score*0.6);
          const size=best.score>=4?rules.maxTradeUsd:best.score>=3.5?r2(rules.maxTradeUsd*0.75):r2(rules.maxTradeUsd*0.5);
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
  // Trade-log cap folds dropped filled trades into per-bot archived
  // counters so ledger reconciliation stays exact forever — the
  // log is bounded, the accounting is not truncated.
  for(const k of ["arenaA","arenaB"]){
    const book=state[k];
    if(book.trades.length>PAPER_TRADE_LOG_CAP){
      for(const t of book.trades.slice(PAPER_TRADE_LOG_CAP)){
        if(t.status!=="PAPER_FILLED") continue;
        const bot=book.bots.find((b)=>b.name===t.bot); if(!bot) continue;
        bot.archived??={trades:0,realizedUsd:0,legs:{}};
        bot.archived.trades+=1;
        bot.archived.realizedUsd=r2(bot.archived.realizedUsd+(t.netPnlUsd??0));
        bot.archived.legs[t.symbol]=(bot.archived.legs[t.symbol]??0)
          +(t.side==="PAPER_BUY"?1:-1)*(t.usd/t.fillPrice);
      }
      book.trades=book.trades.slice(0,PAPER_TRADE_LOG_CAP);
    }
  }
  return decisions;
}
const fin=(n)=>typeof n==="number"&&Number.isFinite(n);
const isoOk=(s)=>typeof s==="string"&&Number.isFinite(Date.parse(s));
/** Fail-closed validation of the persisted PAPER season (client
 *  parsePaperArena parity). Persisted balances are NOT trusted:
 *  exact roster/starts, filled-trade rules, costs, edge claims and
 *  cash/position reconciliation against the log (+ archived fold)
 *  must all hold, else the handler serves no board and runs no
 *  tick — never a silent reset, never invented standings. */
export function validatePaperSeason(state){
  const reasons=[]; const bad=(c)=>{if(reasons.length<20)reasons.push(c);};
  if(!state||typeof state!=="object"||Array.isArray(state)) return {ok:false,reasons:["NOT_AN_OBJECT"]};
  if(state.version!==1) bad("VERSION");
  if(state.label!=="PAPER") bad("LABEL");
  if(typeof state.seasonId!=="string"||!state.seasonId) bad("SEASON_ID");
  if(!isoOk(state.startedAt)) bad("STARTED_AT");
  if(state.lastTickAt!==null&&!isoOk(state.lastTickAt)) bad("LAST_TICK_AT");
  if(!Number.isInteger(state.tickSeq)||state.tickSeq<0) bad("TICK_SEQ");
  if(!Number.isInteger(state.tradeSeq)||state.tradeSeq<0) bad("TRADE_SEQ");
  if(!Array.isArray(state.ticks)||state.ticks.length>96
    ||state.ticks.some((t)=>!t||!Number.isInteger(t.tick)||t.tick<1
      ||(Number.isInteger(state.tickSeq)&&t.tick>state.tickSeq)||!isoOk(t.at)
      ||!Number.isInteger(t.filled)||t.filled<0||!t.prices||typeof t.prices!=="object"))
    bad("TICKS");
  if(!state.lastPrices||typeof state.lastPrices!=="object"||Array.isArray(state.lastPrices)
    ||Object.values(state.lastPrices).some((p)=>!p||typeof p!=="object"
      ||(p.price!==null&&!fin(p.price))||(p.change24h!==null&&p.change24h!==undefined&&!fin(p.change24h))
      ||typeof p.status!=="string")) bad("LAST_PRICES");
  const tradeIds=new Set();
  for(const [arenaKey,arena] of [["arenaA","A"],["arenaB","B"]]){
    const book=state[arenaKey]; const rules=RULES[arena];
    if(!book||!Array.isArray(book.bots)||!Array.isArray(book.trades)){bad(`${arena}_BOOK`);continue;}
    if(book.trades.length>PAPER_TRADE_LOG_CAP) bad(`${arena}_TRADE_LOG_OVER_CAP`);
    const names=book.bots.map((b)=>b?.name);
    if(book.bots.length!==PAPER_BOTS.length
      ||PAPER_BOTS.some((n)=>!names.includes(n))||new Set(names).size!==names.length)
      bad(`${arena}_ROSTER`);
    for(const t of book.trades){
      const seq=typeof t?.id==="string"?/^PAPER-(\d+)$/.exec(t.id):null;
      const costs=t&&fin(t.usd)?paperCosts(t.usd):null;
      if(!t||!PAPER_BOTS.includes(t.bot)||t.arena!==arena||!seq||tradeIds.has(t.id)
        ||Number(seq[1])<1||(Number.isInteger(state.tradeSeq)&&Number(seq[1])>state.tradeSeq)
        ||!Object.hasOwn(PAPER_IDS,t.symbol??"")
        ||(t.side!=="PAPER_BUY"&&t.side!=="PAPER_SELL")
        ||(t.status!=="PAPER_FILLED"&&t.status!=="PAPER_REJECTED")
        ||!isoOk(t.at)||typeof t.reason!=="string"||!fin(t.usd)||!fin(t.fillPrice)
        ||!fin(t.feeUsd)||t.feeUsd<0||!fin(t.slippageUsd)||t.slippageUsd<0
        ||!fin(t.gasUsd)||t.gasUsd<0||!fin(t.change24h)||!isoOk(t.priceUpdatedAt)
        ||!Number.isInteger(t.activityId)||t.activityId<1||t.activityId>60
        ||t.strategyId!==strategyIdFor(t.activityId)
        ||(t.status==="PAPER_REJECTED"&&(typeof t.rejectReason!=="string"||!t.rejectReason
          ||t.feeUsd!==0||t.slippageUsd!==0||t.gasUsd!==0||t.netPnlUsd!==null))
        ||(t.status==="PAPER_FILLED"&&(t.usd<=0||t.usd>rules.maxTradeUsd||t.fillPrice<=0
          ||t.priceSource!=="CoinGecko"||t.rejectReason!==undefined
          ||t.feeUsd!==costs.feeUsd||t.slippageUsd!==costs.slippageUsd||t.gasUsd!==costs.gasUsd
          ||(t.side==="PAPER_BUY"&&(t.netPnlUsd!==null||!fin(t.expectedMovePct)
            ||t.expectedMovePct<(0.3+costs.slippagePct+(costs.gasUsd/t.usd)*100)*2))
          ||(t.side==="PAPER_SELL"&&(!fin(t.netPnlUsd)||t.expectedMovePct!==null)))))
        bad(`${arena}_TRADE_${t?.id??"?"}`);
      if(t?.id) tradeIds.add(t.id);
    }
    for(const bot of book.bots){
      const s=PAPER_STRATEGIES[bot?.name]; const tag=`${arena}_${bot?.name??"?"}`;
      if(!bot||!s){bad(`${tag}_UNKNOWN`);continue;}
      const arch=bot.archived??{trades:0,realizedUsd:0,legs:{}};
      const mine=book.trades.filter((t)=>t.bot===bot.name&&t.status==="PAPER_FILLED");
      const sells=mine.filter((t)=>t.side==="PAPER_SELL");
      const filledTotal=mine.length+(Number.isInteger(arch.trades)?arch.trades:0);
      if(bot.kind!=="TRIBE"||bot.arena!==arena
        ||bot.strategy!==s.kind||bot.symbol!==s.symbol||bot.thresholdPct!==s.thresholdPct
        ||bot.startUsd!==rules.startUsd||!fin(bot.cashUsd)||bot.cashUsd<0
        ||!Array.isArray(bot.positions)||bot.positions.length>PAPER_MAX_OPEN_POSITIONS
        ||bot.positions.some((p)=>!p||!Object.hasOwn(PAPER_IDS,p.symbol??"")
          ||!fin(p.qty)||p.qty<=0||!fin(p.costUsd)||p.costUsd<=0.005
          ||p.costUsd>rules.maxExposureUsd+1)
        ||new Set(bot.positions.map((p)=>p?.symbol)).size!==bot.positions.length
        ||!fin(bot.peakEquityUsd)||bot.peakEquityUsd<rules.startUsd
        ||!fin(bot.troughEquityUsd)||bot.troughEquityUsd>rules.startUsd
        ||bot.troughEquityUsd<-rules.startUsd||bot.troughEquityUsd>bot.peakEquityUsd
        ||!fin(bot.maxDrawdownUsd)||bot.maxDrawdownUsd>0
        ||bot.maxDrawdownUsd<bot.troughEquityUsd-bot.peakEquityUsd-0.01
        ||!fin(bot.dayStartEquityUsd)||bot.dayStartEquityUsd<-1
        ||bot.dayStartEquityUsd>bot.peakEquityUsd+0.01
        ||bot.dayStartEquityUsd<bot.troughEquityUsd-0.01
        ||typeof bot.dayKey!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(bot.dayKey)
        ||typeof bot.paused!=="boolean"
        ||(bot.paused?!["DAILY_LOSS_CAP","DRAWDOWN_CAP"].includes(bot.pauseReason):bot.pauseReason!==null)
        ||!Number.isInteger(bot.decisions)||bot.decisions<0
        ||(Number.isInteger(state.tickSeq)&&bot.decisions>state.tickSeq)
        ||!Number.isInteger(bot.goodDecisions)||bot.goodDecisions<0
        ||bot.goodDecisions>sells.length+(Number.isInteger(arch.trades)?arch.trades:0)
        ||!Array.isArray(bot.activityIds)
        ||bot.activityIds.some((x)=>!Number.isInteger(x)||x<1||x>60)
        ||new Set(bot.activityIds).size!==bot.activityIds.length
        ||!Array.isArray(bot.researchLog)||bot.researchLog.length>60
        ||bot.researchLog.some((e)=>!e||!isoOk(e.at)||!Number.isInteger(e.activityId)
          ||e.activityId<1||e.activityId>60||e.activity!==PAPER_ACTIVITIES[e.activityId-1]
          ||e.strategyId!==strategyIdFor(e.activityId)||e.executed!==false
          ||!["PAPER_RESEARCH","PAPER_RESEARCH_NO_DATA"].includes(e.mode))
        ||(bot.lastDecision!==null&&(!bot.lastDecision||!isoOk(bot.lastDecision.at)
          ||typeof bot.lastDecision.action!=="string"||typeof bot.lastDecision.reason!=="string"
          ||!Object.hasOwn(PAPER_IDS,bot.lastDecision.symbol??"")
          ||!Number.isInteger(bot.lastDecision.activityId)
          ||bot.lastDecision.activityId<1||bot.lastDecision.activityId>60
          ||bot.lastDecision.strategyId!==strategyIdFor(bot.lastDecision.activityId)))
        ||!Number.isInteger(arch.trades)||arch.trades<0||!fin(arch.realizedUsd)
        ||!arch.legs||typeof arch.legs!=="object"||Array.isArray(arch.legs)
        ||Object.entries(arch.legs).some(([k,v])=>!Object.hasOwn(PAPER_IDS,k)||!fin(v)))
        bad(tag);
      if(filledTotal===0&&(bot.cashUsd!==rules.startUsd||bot.positions.length>0
        ||bot.peakEquityUsd!==rules.startUsd||bot.troughEquityUsd!==rules.startUsd
        ||bot.dayStartEquityUsd!==rules.startUsd||bot.maxDrawdownUsd!==0
        ||bot.goodDecisions!==0||bot.paused)) bad(`${tag}_UNMOVED`);
      const realized=mine.reduce((x,t)=>x+(t.netPnlUsd??0),0)+(fin(arch.realizedUsd)?arch.realizedUsd:0);
      const held=(fin(bot.cashUsd)?bot.cashUsd:0)
        +bot.positions.reduce((x,p)=>x+(fin(p?.costUsd)?p.costUsd:0),0);
      if(Math.abs(held-realized-rules.startUsd)>0.05+0.02*filledTotal) bad(`${tag}_RECONCILE`);
      for(const sym of Object.keys(PAPER_IDS)){
        const legs=mine.filter((t)=>t.symbol===sym);
        const qty=legs.reduce((x,t)=>x+(t.side==="PAPER_BUY"?1:-1)*(t.usd/t.fillPrice),0)
          +(fin(arch.legs?.[sym])?arch.legs[sym]:0);
        const tol=legs.reduce((x,t)=>x+0.01/t.fillPrice,0)+1e-9;
        const pos=bot.positions.find((p)=>p.symbol===sym);
        if(pos?Math.abs(qty-pos.qty)>tol:Math.abs(qty)>tol) bad(`${tag}_LEGS_${sym}`);
      }
    }
  }
  return {ok:reasons.length===0,reasons};
}
/** Academy/readiness evidence, derived only — never granted Live.
 *  Stage caps at Verified Readiness (PAPER); liveReadiness stays
 *  BLOCKED_HALTED until Daniel's separate gates exist. Categories
 *  without tracked evidence stay NO_DATA, never invented. */
export function academyEvidence(bot,{equityUsd,filled,sells,wins}){
  const rules=RULES[bot.arena];
  const coverage=(bot.activityIds||[]).length;
  const winPct=sells>0?r2((wins/sells)*100):null;
  const verified=equityUsd!==null&&coverage>=30&&sells>=3&&winPct!==null&&winPct>=50
    &&bot.maxDrawdownUsd>rules.drawdownCapUsd/2&&!bot.paused;
  const stage=filled===0?"Academy":verified?"Verified Readiness"
    :bot.arena==="A"&&filled>=5?"Paper Competition":"Simulation";
  const pnlUsd=equityUsd===null?null:r2(equityUsd-bot.startUsd);
  const cat=(category,value,unit)=>({category,value,unit,
    status:value===null?"NO_DATA":"SCORED",label:"PAPER"});
  return {stage,stages:ACADEMY_STAGES,liveReadiness:"BLOCKED_HALTED",executed:false,
    coverage:`${coverage}/60`,winPct,
    championship:[
      cat("Profit PAPER",filled>0?pnlUsd:null,"USD PAPER"),
      cat("Risk control",filled>0?bot.maxDrawdownUsd:null,"USD PAPER max drawdown"),
      cat("Research quality",bot.decisions>0?r2((coverage/60)*100):null,"% of 60 activities"),
      cat("Verification",null,"not tracked separately"),
      cat("Speed",null,"not tracked"),
      cat("Teamwork",null,"no shared missions tracked"),
      cat("Learning",winPct,"% winning PAPER sells"),
    ]};
}
export function paperBoard(state,prices,now=new Date()){
  const board=(arenaKey)=>{
    const rows=state[arenaKey].bots.map((bot)=>{
      const eq=botEquity(bot,prices,now);
      const mine=state[arenaKey].trades.filter((t)=>t.bot===bot.name&&t.status==="PAPER_FILLED");
      const sells=mine.filter((t)=>t.side==="PAPER_SELL");
      const wins=sells.filter((t)=>(t.netPnlUsd??0)>0).length;
      const archivedTrades=bot.archived?.trades??0;
      const filled=mine.length+archivedTrades;
      const scored=eq!==null&&filled>0;
      // Arena B Academy is practice evidence, never ranked — not
      // against A and not within B. Only Arena A carries ranks.
      const status=bot.arena==="B"?(scored?"ACADEMY":"NO_DATA"):scored?"SCORED":"NO_DATA";
      let exitCostsUsd=0;
      for(const pos of bot.positions){
        const px=freshPaperPrice(prices[pos.symbol],now);
        if(px===null){exitCostsUsd=null;break;}
        const c=paperCosts(pos.qty*px);
        exitCostsUsd=r2(exitCostsUsd+c.feeUsd+c.slippageUsd+c.gasUsd);
      }
      const academy=academyEvidence(bot,{equityUsd:eq,filled,sells:sells.length,wins});
      return {rank:null,bot:bot.name,kind:bot.kind,arena:bot.arena,strategy:bot.strategy,
        symbol:bot.symbol,status,
        equityUsd:eq,pnlUsd:eq===null?null:r2(eq-bot.startUsd),
        pnlPct:eq===null?null:r2(((eq-bot.startUsd)/bot.startUsd)*100),
        exitCostsUsd,cashUsd:bot.cashUsd,openPositions:bot.positions.length,
        positions:bot.positions.map((x)=>({symbol:x.symbol,qty:x.qty,costUsd:x.costUsd})),
        trades:filled,tradesInLog:mine.length,archivedTrades,
        sells:sells.length,wins,winPct:academy.winPct,
        maxDrawdownUsd:bot.maxDrawdownUsd,decisions:bot.decisions,
        goodDecisions:bot.goodDecisions,paused:bot.paused,pauseReason:bot.pauseReason,
        activityCoverage:`${(bot.activityIds||[]).length}/60`,activityIds:bot.activityIds||[],
        stage:academy.stage,liveReadiness:academy.liveReadiness,
        championship:academy.championship,
        lastDecision:bot.lastDecision,
        goalUsd:bot.arena==="A"?2000:null,goalProgressPct:bot.arena==="A"&&eq!==null?r2((eq/2000)*100):null,goalReached:bot.arena==="A"&&eq!==null&&eq>=2000,fairScore:bot.arena==="A"&&scored?r2((eq-bot.startUsd)-Math.abs(bot.maxDrawdownUsd)*0.5):null};
    });
    if(arenaKey==="arenaB"){
      // Unranked practice order: evidence first, NO_DATA last.
      return rows.sort((a,b)=>(a.status==="ACADEMY"?0:1)-(b.status==="ACADEMY"?0:1)
        ||(b.pnlUsd??0)-(a.pnlUsd??0)||a.bot.localeCompare(b.bot));
    }
    const ranked=rows.filter((x)=>x.status==="SCORED")
      .sort((a,b)=>b.pnlUsd-a.pnlUsd||b.maxDrawdownUsd-a.maxDrawdownUsd||a.bot.localeCompare(b.bot));
    ranked.forEach((x,i)=>{x.rank=i>0&&x.pnlUsd===ranked[i-1].pnlUsd?ranked[i-1].rank:i+1;});
    return [...ranked,...rows.filter((x)=>x.status!=="SCORED").sort((a,b)=>a.bot.localeCompare(b.bot))];
  };
  const freshSymbols=Object.keys(PAPER_IDS).filter((s)=>freshPaperPrice(prices?.[s],now)!==null);
  return {label:"PAPER",seasonId:state.seasonId,startedAt:state.startedAt,
    lastTickAt:state.lastTickAt,tickSeq:state.tickSeq,
    nextTickEarliestAt:state.lastTickAt
      ?new Date(Date.parse(state.lastTickAt)+PAPER_TICK_MIN_MS).toISOString():null,
    priceFreshness:{freshSymbols,
      staleSymbols:Object.keys(PAPER_IDS).filter((s)=>!freshSymbols.includes(s)),
      maxAgeMs:PAPER_PRICE_MAX_AGE_MS,source:"CoinGecko"},
    arenaA:{startUsd:60,goalUsd:2000,referee:"STAR",rules:RULES.A,board:board("arenaA"),trades:state.arenaA.trades.slice(0,50)},
    arenaB:{startUsd:1000,rules:RULES.B,ranked:false,
      note:"Academy hypothetical PAPER, separate, unranked — never ranked vs Arena A or within B",
      board:board("arenaB"),trades:state.arenaB.trades.slice(0,50)},
    lastPrices:state.lastPrices,execution:"DISABLED",canExecute:false,
    flash:"HALTED",realMoney:false};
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
const KEY="season-60-to-2000-v1";
async function loadState(store,now){
  const raw=await store.get(KEY,{type:"json"});
  if(raw===null||raw===undefined){
    const state=newPaperSeason(now);
    await store.setJSON(KEY,state);
    return {state,created:true,valid:true,reasons:[]};
  }
  // Present but invalid = fail closed: no board, no tick, and the
  // stored season is never silently reset or overwritten.
  const v=validatePaperSeason(raw);
  return {state:raw,created:false,valid:v.ok,reasons:v.reasons};
}
const failClosed=(status,reasons)=>envelope(true,"paper-arena",
  {label:"PAPER",status,reasons:reasons??[],execution:"DISABLED",
   canExecute:false,flash:"HALTED",realMoney:false,ran:false},null,200);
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
    const {state,created,valid,reasons}=await loadState(store,now);
    if(!valid) return failClosed("STORE_INVALID_FAIL_CLOSED",reasons);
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
    // Writer self-check: never persist a ledger our own validator
    // would reject on the next read.
    const v=validatePaperSeason(state);
    if(!v.ok) return failClosed("TICK_INVALID_FAIL_CLOSED",v.reasons);
    await store.setJSON(KEY,state);
    return envelope(true,"paper-arena",{...paperBoard(state,got.prices,now),
      status:"TICKED",ran:true,decisions},null,200);
  }catch{
    return failClosed("STORE_UNAVAILABLE_FAIL_CLOSED",[]);
  }
}
