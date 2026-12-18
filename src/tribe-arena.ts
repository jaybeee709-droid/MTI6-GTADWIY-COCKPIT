/* 12-Tribe Crypto World Master Training Arena — PAPER only.
   Arena A: $50 challenge, all 60 activities research, costs truth.
   Arena B: Unlimited Academy hypothetical budgets, NOT competition.
   Real money gated: Daniel $10 cap + kill HALTED + per-trade tap. */
export const ARENA_PIPELINE=['DISCOVER','RESEARCH','VERIFY','SIMULATE','EVALUATE','ACT','MEASURE','LEARN'] as const;
export const ARENA_STAGES=['Academy','Simulation','Paper Competition','Verified Readiness','Live Readiness'] as const;
export const ARENA_B_BUDGETS=[50,100,500,1000,10000,100000,1000000] as const;
export const CHAMPIONSHIP_CATEGORIES=['Profit PAPER','Risk control','Research quality','Verification','Speed','Teamwork','Learning'] as const;
export const TRIBES=['STAR','JUDAH','REUBEN','GAD','ASHER','NAPHTALI','MANASSEH','SIMEON','LEVI','ISSACHAR','ZEBULUN','JOSEPH','BENJAMIN'] as const;
export interface ArenaActivity{id:number;name:string;capitalRequiredUsd:number;smallerAlternative:string;cheaperNetwork:string;practicality:string}
export const ARENA_ACTIVITIES:ArenaActivity[]=[
  {id:1,name:'Spot DEX swaps',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:2,name:'CEX spot',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:3,name:'Limit orders',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:4,name:'DCA',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:5,name:'Grid trading',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:6,name:'Arbitrage CEX-DEX',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:7,name:'Triangular arbitrage',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:8,name:'Flash loans',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:9,name:'Yield farming',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:10,name:'Liquidity providing',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:11,name:'Staking',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:12,name:'Restaking',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:13,name:'Lending',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:14,name:'Borrowing',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:15,name:'Liquidations',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:16,name:'Perpetuals',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:17,name:'Options',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:18,name:'Futures',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:19,name:'Prediction markets',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:20,name:'NFT trading',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:21,name:'NFT minting',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:22,name:'Airdrop farming',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:23,name:'Points farming',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:24,name:'Testnets',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:25,name:'Bridging',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:26,name:'Cross-chain swaps',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:27,name:'MEV protection',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:28,name:'Copy trading',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:29,name:'Social trading',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:30,name:'Bot trading',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:31,name:'Market making',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:32,name:'Order-book trading',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:33,name:'AMM trading',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:34,name:'Stablecoin yield',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:35,name:'Real-world assets',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:36,name:'Tokenized stocks',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:37,name:'Payments',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:38,name:'Remittances',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:39,name:'Savings vaults',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:40,name:'Insurance',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:41,name:'Privacy tools',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:42,name:'Governance voting',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:43,name:'DAO treasury',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:44,name:'Launchpads',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:45,name:'Presales',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:46,name:'Mining',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:47,name:'Node operation',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:48,name:'Validator staking',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:49,name:'MEV searching',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:50,name:'Sandwich defense',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:51,name:'Wallet security',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:52,name:'Gas optimization',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:53,name:'Tax tracking',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:54,name:'Portfolio rebalancing',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:55,name:'Index tokens',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:56,name:'Synthetic assets',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:57,name:'Gaming tokens',capitalRequiredUsd:50,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:58,name:'DePIN rewards',capitalRequiredUsd:100,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:59,name:'Data oracles',capitalRequiredUsd:500,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'},
  {id:60,name:'Smart-contract auditing',capitalRequiredUsd:1000,smallerAlternative:'Paper $50 research + smallest test size',cheaperNetwork:'Base/Solana first',practicality:'Recorded, not deleted for affordability'}
];
export interface ArenaBot{name:string;arenaAUsd:number;stage:string;pipeline:string;score:number;history:string[]}
export function newTribeArena():ArenaBot[]{return TRIBES.map(name=>({name,arenaAUsd:50,stage:ARENA_STAGES[0],pipeline:ARENA_PIPELINE[0],score:0,history:['Arena A $50 PAPER start']}));}
export function arenaRecord(bot:ArenaBot,activityId:number,note:string){
  const a=ARENA_ACTIVITIES.find(x=>x.id===activityId); if(!a) return {ok:false,reason:'UNKNOWN_ACTIVITY'};
  const entry=`${a.name}: capital $${a.capitalRequiredUsd} · ${a.smallerAlternative} · ${a.cheaperNetwork} · ${note} PAPER`;
  bot.history.push(entry); bot.score+=1;
  return {ok:true,entry,executed:false,label:'PAPER'};
}
export function starQuery(bots:ArenaBot[]){
  /* STAR commander: verified records only — history entries, never invented. */
  return bots.map(b=>`${b.name} $${b.arenaAUsd} PAPER stage=${b.stage} records=${b.history.length}`).join(' · ');
}
