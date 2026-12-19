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
    note:'Read premium on-chain.' },
  { id:'balancer-v2', name:'Balancer V2 Vault', chains:['ethereum','base','arbitrum','polygon'], feeBps:0,
    receiver:'receiveFlashLoan(tokens,amounts,feeAmounts,userData)', status:'NOT_CONNECTED',
    note:'0 fee docs; re-verify on-chain.' },
  { id:'balancer-v3', name:'Balancer V3 unlock', chains:['ethereum','base'], feeBps:0,
    receiver:'unlock callback: sendTo -> logic -> settle', status:'UNMEASURED',
    note:'No flashLoan fn; settle required or revert.' },
  { id:'uniswap-v3', name:'Uniswap V3 flash', chains:['ethereum','base','arbitrum'], feeBps:null,
    receiver:'uniswapV3FlashCallback(fee0,fee1,data)', status:'NOT_CONNECTED',
    note:'Pool fee tier.' },
  { id:'solana', name:'Solana flash (marginfi/Kamino class)', chains:['solana'], feeBps:null,
    receiver:'Program-specific CPI / flash borrow-repay instructions', status:'UNMEASURED',
    note:'Separate program.' },
];

export interface FlashRouteInput {
  providerId: string; principalUsd: number; grossProfitUsd: number;
  dexFeeUsd: number; slippageUsd: number; gasUsd: number;
  oracleAgeSec: number; liquidityUsd: number; killHalted: boolean;
  forkSimPassed: boolean; minNetUsd?: number;
  mevCostUsd?: number; submissionMode?: string; chain?: string;
}
export interface FlashDecision {
  label:'PAPER_FLASH'; decision:'PAPER_WOULD_TRADE'|'REJECT';
  providerFeeUsd:number; totalCostUsd:number; netUsd:number;
  reasons:string[]; warnings:string[]; providerStatus:string;
  feeProvenance:string; mev:string; executed:false;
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
  if(!nonNeg(i.dexFeeUsd)||!nonNeg(i.slippageUsd)||!nonNeg(i.gasUsd)||(i.mevCostUsd!==undefined&&!nonNeg(i.mevCostUsd))) reasons.push('NEGATIVE_OR_NON_FINITE_COST');
  if(!nonNeg(i.oracleAgeSec)||!nonNeg(i.liquidityUsd)) reasons.push('NEGATIVE_OR_NON_FINITE_MARKET_DATA');
  if(i.minNetUsd!==undefined&&!nonNeg(i.minNetUsd)) reasons.push('INVALID_MIN_NET');
  if(!p) reasons.push('UNKNOWN_PROVIDER');
  if(i.killHalted) reasons.push('KILL_SWITCH_HALTED');
  if(!i.forkSimPassed) reasons.push('FORK_SIM_NOT_PASSED');
  if(!(i.principalUsd>0)) reasons.push('PRINCIPAL_NOT_POSITIVE');
  // Lane11: paper principal bound — $1B caller numbers never pass.
  if(fin(i.principalUsd)&&i.principalUsd>100000) reasons.push('PRINCIPAL_OVER_PAPER_BOUND_100K');
  if(i.chain&&p&&!p.chains.includes(i.chain)) reasons.push('CHAIN_NOT_SUPPORTED_BY_PROVIDER');
  if(i.liquidityUsd < i.principalUsd*1.2) reasons.push('LIQUIDITY_UNDER_120PCT_PRINCIPAL');
  if(i.oracleAgeSec>30) reasons.push('ORACLE_STALE_OVER_30S');
  if(p && p.feeBps===null) reasons.push('PROVIDER_FEE_UNMEASURED_READ_ONCHAIN');
  const providerFeeUsd=p?.feeBps!=null&&fin(i.principalUsd)?r2(Math.max(0,i.principalUsd)*p.feeBps/10000):0;
  const totalCostUsd=r2(providerFeeUsd+(nonNeg(i.dexFeeUsd)?i.dexFeeUsd:0)+(nonNeg(i.slippageUsd)?i.slippageUsd:0)+(nonNeg(i.gasUsd)?i.gasUsd:0)+(nonNeg(i.mevCostUsd as number)?(i.mevCostUsd as number):0));
  const netUsd=fin(i.grossProfitUsd)?r2(i.grossProfitUsd-totalCostUsd):0;
  // $10 cap = max real loss exposure incl gas/fees, not principal (repaid atomically)
  if(totalCostUsd>FLASH_EXECUTION_CAP_USD) reasons.push('COST_OVER_$10_CAP');
  if(netUsd < (i.minNetUsd ?? 1)) reasons.push('NET_UNDER_MIN_$1_AFTER_ALL_COSTS');
  if(i.gasUsd>0 && i.grossProfitUsd < totalCostUsd*2) reasons.push('GROSS_UNDER_2X_COSTS');
  // Truth warnings (lane11): PAPER_WOULD_TRADE never implies a connected
  // provider, a measured fee, or MEV protection. All three are NC today.
  const warnings:string[]=[];
  if(p&&p.status!=='PAPER_ONLY')warnings.push('PROVIDER_'+p.status);
  if(p&&p.feeBps!==null)warnings.push('FEE_DOCS_ASSERTED_UNMEASURED');
  if(!i.submissionMode||i.submissionMode==='NOT_CONNECTED')warnings.push('MEV_NOT_CONNECTED_ZERO_ASSUMED');
  return {label:'PAPER_FLASH',decision:reasons.length?'REJECT':'PAPER_WOULD_TRADE',
    providerFeeUsd,totalCostUsd,netUsd,reasons,warnings,
    providerStatus:p?p.status:'UNKNOWN',
    feeProvenance:p&&p.feeBps!==null?'DOCS_ASSERTED_UNMEASURED':'UNMEASURED',
    mev:i.submissionMode&&i.submissionMode!=='NOT_CONNECTED'?i.submissionMode:'NOT_CONNECTED',
    executed:false};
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
export interface PaperFlashBot{name:string;arena:'A';paperUsd:number;attempts:number;wouldTrade:number;rejected:number;paperNetUsd:number;seen:string[]}
export function newPaperFlashArena():PaperFlashBot[]{
  return FLASH_BOTS.map(name=>({name,arena:'A' as const,paperUsd:50,attempts:0,wouldTrade:0,rejected:0,paperNetUsd:0,seen:[]}));
}
/** PAPER attempt honoring kill/fork inputs (never overridden); identical
 *  repeat attempt is a duplicate no-op, earns nothing. */
export function paperFlashAttempt(bot:PaperFlashBot,input:FlashRouteInput,attemptId=''){
  bot.seen??=[];
  const key=attemptId||JSON.stringify(input);
  if(bot.seen.includes(key))return{label:'PAPER_FLASH' as const,decision:'REJECT' as const,duplicate:true,providerFeeUsd:0,netUsd:0,totalCostUsd:0,
    reasons:['DUPLICATE_ATTEMPT'],warnings:[],providerStatus:'UNKNOWN',feeProvenance:'UNMEASURED',mev:'NOT_CONNECTED',executed:false as const};
  bot.seen.push(key);
  const d=evaluateFlashRoute(input);
  bot.attempts++;
  if(d.decision==='PAPER_WOULD_TRADE'){bot.wouldTrade++;bot.paperNetUsd=r2(bot.paperNetUsd+d.netUsd);bot.paperUsd=r2(50+bot.paperNetUsd);}
  else bot.rejected++;
  return d;
}

export const FLASH_GAPS=[
  'Receiver undeployed','No signer/balance','Auth observe','Fork not run','MEV NC','Fees UNMEASURED','HALTED $10',
] as const;
export const FLASH_READY=[
  'RPC LIVE read (dated, re-measure)','DEX quotes (dated, re-measure)','Paper $50','Evaluator (truth warnings)','Nonce/gas/audit',
] as const;
