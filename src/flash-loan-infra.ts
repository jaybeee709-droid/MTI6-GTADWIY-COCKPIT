/* MTI6 Flash Loan Infrastructure — PAPER / FORK ONLY.
 * No signing, no broadcast, no wallet, no real flash loan.
 * Real execution is NOT suitable yet: no deployed/audited receiver,
 * no signer, no verified balance, gateway auth off, kill HALTED.
 * This module is the safety/route/profit/audit layer that must pass
 * fork simulation before any future Daniel per-trade tap. */
export const FLASH_LABEL = 'PAPER_FLASH';
export const FLASH_REAL_SUITABLE = false;
export const FLASH_EXECUTION_CAP_USD = 10;
export const FLASH_KILL_DEFAULT = 'HALTED' as const;

export type FlashStatus = 'NOT_CONNECTED'|'UNMEASURED'|'BLOCKED'|'PAPER_ONLY';
export interface FlashProvider {
  id: string; name: string; chains: string[]; feeBps: number|null;
  receiver: string; status: FlashStatus; note: string;
}
export const FLASH_PROVIDERS: FlashProvider[] = [
  { id:'aave-v3', name:'Aave V3', chains:['ethereum','base','arbitrum','polygon'], feeBps:null,
    receiver:'executeOperation(assets,amounts,premiums,initiator,params)', status:'NOT_CONNECTED',
    note:'Premium must be read on-chain per reserve; never hardcode.' },
  { id:'balancer-v2', name:'Balancer V2 Vault', chains:['ethereum','base','arbitrum','polygon'], feeBps:0,
    receiver:'receiveFlashLoan(tokens,amounts,feeAmounts,userData)', status:'NOT_CONNECTED',
    note:'0 flash fee per docs; pool swap fees + gas separate; liquidity/pause re-verify on-chain.' },
  { id:'balancer-v3', name:'Balancer V3 unlock', chains:['ethereum','base'], feeBps:0,
    receiver:'unlock callback: sendTo -> logic -> settle', status:'UNMEASURED',
    note:'No flashLoan fn; settle required or revert.' },
  { id:'uniswap-v3', name:'Uniswap V3 flash', chains:['ethereum','base','arbitrum'], feeBps:null,
    receiver:'uniswapV3FlashCallback(fee0,fee1,data)', status:'NOT_CONNECTED',
    note:'Fee = pool fee tier; liquidity is pool-bound.' },
  { id:'solana', name:'Solana flash (marginfi/Kamino class)', chains:['solana'], feeBps:null,
    receiver:'Program-specific CPI / flash borrow-repay instructions', status:'UNMEASURED',
    note:'No EVM receiver; separate program + Jito/private route needed.' },
];

export interface FlashRouteInput {
  providerId: string; principalUsd: number; grossProfitUsd: number;
  dexFeeUsd: number; slippageUsd: number; gasUsd: number;
  oracleAgeSec: number; liquidityUsd: number; killHalted: boolean;
  forkSimPassed: boolean; minNetUsd?: number;
}
export interface FlashDecision {
  label:'PAPER_FLASH'; decision:'PAPER_WOULD_TRADE'|'REJECT';
  providerFeeUsd:number; totalCostUsd:number; netUsd:number;
  reasons:string[]; executed:false;
}
const r2=(n:number)=>Math.round(n*100)/100;
const fin=(n:number)=>typeof n==='number'&&Number.isFinite(n);
const nonNeg=(n:number)=>fin(n)&&n>=0;
export function evaluateFlashRoute(i:FlashRouteInput):FlashDecision{
  const p=FLASH_PROVIDERS.find(x=>x.id===i.providerId);
  const reasons:string[]=[];
  // Fail CLOSED: negative costs must never inflate net; NaN/Infinity
  // comparisons are false, so validate every numeric input first.
  if(!fin(i.principalUsd)||!fin(i.grossProfitUsd)) reasons.push('NON_FINITE_INPUT');
  if(!nonNeg(i.dexFeeUsd)||!nonNeg(i.slippageUsd)||!nonNeg(i.gasUsd)) reasons.push('NEGATIVE_OR_NON_FINITE_COST');
  if(!nonNeg(i.oracleAgeSec)||!nonNeg(i.liquidityUsd)) reasons.push('NEGATIVE_OR_NON_FINITE_MARKET_DATA');
  if(i.minNetUsd!==undefined&&!nonNeg(i.minNetUsd)) reasons.push('INVALID_MIN_NET');
  if(!p) reasons.push('UNKNOWN_PROVIDER');
  if(i.killHalted) reasons.push('KILL_SWITCH_HALTED');
  if(!i.forkSimPassed) reasons.push('FORK_SIM_NOT_PASSED');
  if(!(i.principalUsd>0)) reasons.push('PRINCIPAL_NOT_POSITIVE');
  if(i.liquidityUsd < i.principalUsd*1.2) reasons.push('LIQUIDITY_UNDER_120PCT_PRINCIPAL');
  if(i.oracleAgeSec>30) reasons.push('ORACLE_STALE_OVER_30S');
  if(p && p.feeBps===null) reasons.push('PROVIDER_FEE_UNMEASURED_READ_ONCHAIN');
  const providerFeeUsd=p?.feeBps!=null&&fin(i.principalUsd)?r2(Math.max(0,i.principalUsd)*p.feeBps/10000):0;
  const totalCostUsd=r2(providerFeeUsd+(nonNeg(i.dexFeeUsd)?i.dexFeeUsd:0)+(nonNeg(i.slippageUsd)?i.slippageUsd:0)+(nonNeg(i.gasUsd)?i.gasUsd:0));
  const netUsd=fin(i.grossProfitUsd)?r2(i.grossProfitUsd-totalCostUsd):0;
  // $10 cap = max real loss exposure incl gas/fees, not principal (repaid atomically)
  if(totalCostUsd>FLASH_EXECUTION_CAP_USD) reasons.push('COST_OVER_$10_CAP');
  if(netUsd < (i.minNetUsd ?? 1)) reasons.push('NET_UNDER_MIN_$1_AFTER_ALL_COSTS');
  if(i.gasUsd>0 && i.grossProfitUsd < totalCostUsd*2) reasons.push('GROSS_UNDER_2X_COSTS');
  return {label:'PAPER_FLASH',decision:reasons.length?'REJECT':'PAPER_WOULD_TRADE',
    providerFeeUsd,totalCostUsd,netUsd,reasons,executed:false};
}

/* Route optimizer: rank candidate routes by net after ALL costs. */
export function rankFlashRoutes(inputs:FlashRouteInput[]){
  return inputs.map(i=>({input:i,decision:evaluateFlashRoute(i)}))
    .sort((a,b)=>b.decision.netUsd-a.decision.netUsd);
}

/* Nonce/gas manager (pure planning; no signer exists). */
export function planGas(baseFeeGwei:number, priorityGwei:number, gasLimit:number, ethUsd:number){
  const ok=nonNeg(baseFeeGwei)&&nonNeg(priorityGwei)&&nonNeg(gasLimit)&&nonNeg(ethUsd);
  const maxFeeGwei=ok?baseFeeGwei*2+priorityGwei:0;
  const worstUsd=ok?r2((maxFeeGwei*1e-9)*gasLimit*ethUsd):0;
  return {maxFeeGwei,priorityGwei:ok?priorityGwei:0,gasLimit:ok?gasLimit:0,worstUsd,
    withinCap:ok&&worstUsd<=FLASH_EXECUTION_CAP_USD,
    replacementBumpPct:12.5}; // >=10% bump rule for replacement tx
}
export function nextNonce(confirmed:number, pending:number[]){
  if(!Number.isSafeInteger(confirmed)||confirmed<0) return -1;
  let n=confirmed; const s=new Set(pending.filter(x=>Number.isSafeInteger(x)&&x>=0));
  while(s.has(n)) n++; return n;
}

/* Audit hash-chain (tamper-evident log; FNV-1a, not crypto auth). */
export function auditHash(prev:string, entry:string){
  let h=0x811c9dc5; const s=prev+'|'+entry;
  for(let k=0;k<s.length;k++){h^=s.charCodeAt(k);h=Math.imul(h,0x01000193)>>>0;}
  return h.toString(16).padStart(8,'0');
}

/* Paper flash arena: STAR+12, $50 PAPER each, attempts only. */
export const FLASH_BOTS=['STAR','JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'] as const;
export interface PaperFlashBot{name:string;paperUsd:number;attempts:number;wouldTrade:number;rejected:number;paperNetUsd:number}
export function newPaperFlashArena():PaperFlashBot[]{
  return FLASH_BOTS.map(name=>({name,paperUsd:50,attempts:0,wouldTrade:0,rejected:0,paperNetUsd:0}));
}
export function paperFlashAttempt(bot:PaperFlashBot,input:FlashRouteInput){
  const d=evaluateFlashRoute({...input,killHalted:false,forkSimPassed:true});
  bot.attempts++;
  if(d.decision==='PAPER_WOULD_TRADE'){bot.wouldTrade++;bot.paperNetUsd=r2(bot.paperNetUsd+d.netUsd);bot.paperUsd=r2(50+bot.paperNetUsd);}
  else bot.rejected++;
  return d;
}

export const FLASH_GAPS=[
  'No deployed + audited atomic receiver contract (design/code in contracts/, not deployed)',
  'No signer / funded gas wallet (no seeds/private keys in app; hardware or smart-account needed)',
  'No verified balance; wallets 0 LIVE, no public watch-only address',
  'Gateway auth OFF, guard observe-only — must enforce before keys',
  'Fork simulation not yet run against live state (harness design only)',
  'MEV/private submission not connected (Flashbots/Jito NOT_CONNECTED)',
  'Provider fees/liquidity/pause not read on-chain yet (Aave/Uniswap/Solana UNMEASURED)',
  '$10 total cap: gas+fees must fit; Ethereum mainnet likely too expensive, Base first',
  'Execution gate push pending Daniel GitHub tap; kill switch HALTED',
] as const;
export const FLASH_READY=[
  'RPC Solana/Base/Ethereum LIVE (read-only)',
  'DEX quotes Jupiter/Raydium/Kraken/Binance.US LIVE read-only',
  'Paper DEX arena $50/bot pushed fa723b0',
  'Provider registry + profit-after-costs evaluator + route ranker (this module)',
  'Atomic receiver contract design/code + security rules (contracts/, undeployed)',
  'Nonce/gas planner, audit hash-chain, kill/cap checks (this module)',
] as const;
