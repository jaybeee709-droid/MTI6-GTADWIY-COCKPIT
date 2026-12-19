// MTI6 Lane 10 isolated fill: sub-activity registry + hardened session policy.
// PROPOSED_V1 sub-activities (no canonical list existed in repo; not claimed
// as Daniel-ratified). Definitions are PAPER learning entries; execution is
// NOT_CONNECTED for every sub-entry. Nothing here signs or executes.
export const CAP_CEILINGS = { perTradeUsd: 2, sessionUsd: 4, dayUsd: 5, totalUsd: 10 };
export const L3_ACTIVITIES = new Set([8,15,16,17,18,25,26,35,36,44,45,49,56]);
export const TIER_SHIELD = {
  stable:{slipBps:10,impactBps:5,minLiqUsd:100000,oracleAgeSec:30},
  major:{slipBps:50,impactBps:30,minLiqUsd:50000,oracleAgeSec:30},
  mid:{slipBps:100,impactBps:75,minLiqUsd:10000,oracleAgeSec:20},
  longtail:{slipBps:200,impactBps:150,minLiqUsd:25000,oracleAgeSec:10}};
// Oracle truth at b5cad79: only Chainlink measured LIVE_READ (stale for exec
// shields at measure time); Pyth/RedStone/API3 NOT_CONNECTED.
export const ORACLE_STATUS = { chainlink:'LIVE_READ', pyth:'NOT_CONNECTED',
  redstone:'NOT_CONNECTED', api3:'NOT_CONNECTED' };

// [activityId, activityName (exact from tribe-arena.ts), sub1, sub2, sub3]
export const SUB_TABLE = [
[1,'Spot DEX swaps','Quote compare','Route split','Slippage guard'],
[2,'CEX spot','Order-book depth','Fee tier','Withdrawal check'],
[3,'Limit orders','Maker placement','Expiry / GTC','Partial-fill handling'],
[4,'DCA','Schedule','Dip boost','Pause rule'],
[5,'Grid trading','Range set','Grid spacing','Breakout stop'],
[6,'Arbitrage CEX-DEX','Spread scan','Transfer-time risk','Fee netting'],
[7,'Triangular arbitrage','Cycle scan','Leg sizing','Stale-leg guard'],
[8,'Flash loans','Fork simulation','Receiver audit','Repay check'],
[9,'Yield farming','APY source','Reward-token risk','Harvest rule'],
[10,'Liquidity providing','Range pick','Impermanent-loss check','Rebalance rule'],
[11,'Staking','Lockup terms','Slashing risk','Reward claim'],
[12,'Restaking','AVS risk','Unbonding period','Operator pick'],
[13,'Lending','Supply APY','Collateral factor','Withdraw liquidity'],
[14,'Borrowing','Health factor','Rate-spike guard','Repay trigger'],
[15,'Liquidations','Watchlist','Bonus calculation','Gas-race guard'],
[16,'Perpetuals','Funding rate','Leverage cap','Liquidation price'],
[17,'Options','Greeks check','Expiry handling','IV-crush guard'],
[18,'Futures','Basis check','Contract roll','Margin check'],
[19,'Prediction markets','Odds edge','Resolution source','Market liquidity'],
[20,'NFT trading','Floor depth','Trait rarity','Wash-trade guard'],
[21,'NFT minting','Allowlist check','Gas-war guard','Reveal risk'],
[22,'Airdrop farming','Eligibility check','Sybil rules','Claim window'],
[23,'Points farming','Multiplier check','Season end','Dilution risk'],
[24,'Testnets','Faucet route','Task list','Reset risk'],
[25,'Bridging','Route compare','Finality wait','Stuck-tx recovery'],
[26,'Cross-chain swaps','Intent solver','Fill-time check','Refund path'],
[27,'MEV protection','Private RPC','Bundle route','Revert guard'],
[28,'Copy trading','Leader audit','Copy lag','Stop-copy rule'],
[29,'Social trading','Signal source','Crowd crowding','Disclosure check'],
[30,'Bot trading','Backtest','Kill switch','Log audit'],
[31,'Market making','Spread quote','Inventory skew','Adverse-selection guard'],
[32,'Order-book trading','Depth imbalance','Queue position','Cancel race'],
[33,'AMM trading','Pool fee tier','Price impact','JIT-liquidity check'],
[34,'Stablecoin yield','Depeg watch','Reserve proof','Exit liquidity'],
[35,'Real-world assets','Issuer check','Custody check','Redemption terms'],
[36,'Tokenized stocks','Market hours','Dividend handling','Corporate actions'],
[37,'Payments','Invoice check','Confirmation count','Refund path'],
[38,'Remittances','FX spread','Corridor limits','Payout proof'],
[39,'Savings vaults','Strategy audit','Vault lockup','Share-price check'],
[40,'Insurance','Cover terms','Claims history','Premium vs risk'],
[41,'Privacy tools','Compliance check','Anonymity set','Exit proof'],
[42,'Governance voting','Proposal read','Delegate check','Vote window'],
[43,'DAO treasury','Runway check','Diversification','Multisig check'],
[44,'Launchpads','Vesting terms','Allocation check','Refund terms'],
[45,'Presales','Contract audit','Liquidity lock','Vesting cliff'],
[46,'Mining','Hashprice check','Power cost','Pool fees'],
[47,'Node operation','Uptime check','Hardware cost','Rewards vs cost'],
[48,'Validator staking','Commission check','Slashing risk','MEV share'],
[49,'MEV searching','Bundle simulation','Revert cost','Ethics allowlist'],
[50,'Sandwich defense','Slippage cap','Private mempool','Deadline guard'],
[51,'Wallet security','Approvals audit','Hardware signer','Recovery drill'],
[52,'Gas optimization','Fee forecast','Tx batching','L2 route'],
[53,'Tax tracking','Cost basis','Lot method','Report export'],
[54,'Portfolio rebalancing','Drift band','Tax lots','Minimum trade size'],
[55,'Index tokens','Constituents','Rebalance date','Premium / discount'],
[56,'Synthetic assets','Collateral ratio','Oracle check','Redemption terms'],
[57,'Gaming tokens','Emissions schedule','Player growth','Unlock schedule'],
[58,'DePIN rewards','Device uptime','Reward halving','Location proof'],
[59,'Data oracles','Heartbeat check','Deviation check','Fallback provider'],
[60,'Smart-contract auditing','Audit scope','Static analysis','Fork tests'],
];
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const SUB_ACTIVITIES = SUB_TABLE.flatMap(([activityId, activity, ...subs]) =>
  subs.map((name, i) => ({
    id: `SUB-${String(activityId).padStart(2,'0')}-${i+1}-${slug(name)}`,
    activityId, activity, name, version: '1.0.0-proposed',
    canonical: 'PROPOSED_V1', status: 'PAPER', execution: 'NOT_CONNECTED',
    arena: 'AB', approval: L3_ACTIVITIES.has(activityId) ? 'L3' : 'L0',
    humanSignature: true, caps: { ...CAP_CEILINGS },
  })));
export const lookupSub = id => SUB_ACTIVITIES.find(s => s.id === id) || null;
export const subsForActivity = activityId =>
  SUB_ACTIVITIES.filter(s => s.activityId === activityId);
export const subCoverage = () => ({
  major: 60, subActivities: SUB_ACTIVITIES.length,
  perActivity: 3, canonical: 'PROPOSED_V1 (awaiting ratification)',
  execution: 'NOT_CONNECTED', label: 'PAPER' });

// Hardened server-side session-policy validator (v2 proposal).
// Fixes vs b5cad79 mti6-proxy-session-policy.mjs, each covered by a test:
//  caps above $2/$4/$5 ceilings passed; spent session/day unchecked;
//  negative slip/impact/oracle-age passed; any STR-* id passed;
//  NOT_CONNECTED oracle accepted silently; approval enum unchecked;
//  expiry/cooldown/maxTrades unchecked; flash not HALTED-labelled.
const fin = n => typeof n === 'number' && Number.isFinite(n);
export function validateSessionPolicyV2(p = {}, knownStrategyIds = null) {
  const r = [];
  if (typeof p.sessionId !== 'string' || !p.sessionId) r.push('NO_SESSION_ID');
  if (typeof p.strategyId !== 'string' || !/^STR-/.test(p.strategyId)) r.push('BAD_STRATEGY_ID');
  else if (knownStrategyIds && !knownStrategyIds.has(p.strategyId)) r.push('UNKNOWN_STRATEGY_ID');
  if (!['A','B'].includes(p.arena)) r.push('BAD_ARENA');
  if (!['PAPER','REAL'].includes(p.mode)) r.push('BAD_MODE');
  if (!['L0','L1','L2','L3'].includes(p.approval)) r.push('BAD_APPROVAL');
  if (!p.trigger || typeof p.trigger.human !== 'string' || !p.trigger.human
      || !fin(p.trigger.value)) r.push('BAD_TRIGGER');
  const sh = TIER_SHIELD[p.tier]; if (!sh) r.push('BAD_PAIR_TIER');
  const caps = p.caps || {};
  for (const k of Object.keys(CAP_CEILINGS)) {
    if (!fin(caps[k]) || caps[k] <= 0) r.push('BAD_CAP_' + k);
    else if (caps[k] > CAP_CEILINGS[k]) r.push('CAP_OVER_CEILING_' + k);
  }
  if (fin(caps.perTradeUsd) && fin(caps.sessionUsd) && caps.perTradeUsd > caps.sessionUsd) r.push('CAP_ORDER');
  if (fin(caps.sessionUsd) && fin(caps.dayUsd) && caps.sessionUsd > caps.dayUsd) r.push('CAP_ORDER');
  if (fin(caps.dayUsd) && fin(caps.totalUsd) && caps.dayUsd > caps.totalUsd) r.push('CAP_ORDER');
  const nonNeg = (v, max, code) => { if (!fin(v) || v < 0 || v > max) r.push(code); };
  if (sh) {
    nonNeg(p.slipBps, sh.slipBps, 'SLIPPAGE_SHIELD');
    nonNeg(p.impactBps, sh.impactBps, 'IMPACT_SHIELD');
    if (!fin(p.liquidityUsd) || p.liquidityUsd < sh.minLiqUsd) r.push('LIQUIDITY_SHIELD');
    nonNeg(p.oracleAgeSec, sh.oracleAgeSec, 'ORACLE_STALE');
  }
  if (!fin(p.costUsd) || p.costUsd <= 0) r.push('BAD_COST');
  else {
    if (fin(caps.perTradeUsd) && p.costUsd > caps.perTradeUsd) r.push('PER_TRADE_CAP');
    for (const [spent, cap, code] of [
      [p.spentSessionUsd, caps.sessionUsd, 'SESSION_CAP'],
      [p.spentDayUsd, caps.dayUsd, 'DAY_CAP'],
      [p.spentTotalUsd, Math.min(10, caps.totalUsd ?? 10), 'TOTAL_$10_CAP']]) {
      if (!fin(spent) || spent < 0) r.push('BAD_SPENT_' + code);
      else if (fin(cap) && spent + p.costUsd > cap) r.push(code);
    }
  }
  const o = p.oracle || {};
  if (!(o.provider in ORACLE_STATUS)) r.push('ORACLE_REQUIRED');
  else if (ORACLE_STATUS[o.provider] === 'NOT_CONNECTED'
           && !(p.mode === 'PAPER' && p.oracleSimulated === true))
    r.push('ORACLE_NOT_CONNECTED');
  if (!fin(o.devBps) || Math.abs(o.devBps) > 300) r.push('ORACLE_DEVIATION');
  if (!fin(o.confBps) || o.confBps < 0 || o.confBps > 150) r.push('ORACLE_CONFIDENCE');
  if (fin(p.expiresAt) && fin(p.now) && p.now > p.expiresAt) r.push('SESSION_EXPIRED');
  if (fin(p.maxTrades) && fin(p.trades) && p.trades >= p.maxTrades) r.push('MAX_TRADES');
  if (fin(p.cooldownSec) && fin(p.lastTradeAt) && fin(p.now)
      && p.lastTradeAt > 0 && p.now - p.lastTradeAt < p.cooldownSec * 1000) r.push('COOLDOWN');
  const needsL3 = p.mode === 'REAL' || p.tier === 'longtail' || p.capChange === true
    || ['flash','bridge','derivatives','longtail'].includes(p.kind)
    || L3_ACTIVITIES.has(p.activityId);
  if (needsL3 && p.approval !== 'L3') r.push('L3_DANIEL_APPROVAL_REQUIRED');
  if (p.kind === 'flash' && p.mode === 'REAL') r.push('FLASH_HALTED');
  if (p.mode === 'REAL') {
    if (p.signed !== true) r.push('HUMAN_WALLET_SIGNATURE_REQUIRED');
    if (p.killHalted !== false) r.push('KILL_HALTED');
  }
  return { ok: r.length === 0, reasons: [...new Set(r)], executed: false,
    label: p.mode === 'PAPER' ? 'PAPER' : 'REAL_BLOCKED_UNTIL_L3_SIGNATURE',
    audit: { sessionId: p.sessionId || null, strategyId: p.strategyId || null,
             decision: r.length ? 'REJECT' : 'ALLOW_PAPER' } };
}
