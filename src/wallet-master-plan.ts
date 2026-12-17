/* MTI6 Complete Wallet Master Plan — all three options, Daniel paste
 * 2026-12-16 21:20 EST. Architecture/provider plan, NOT installed/connected.
 * No seed/private key ever; no address recorded; balances NO_DATA;
 * earnings proven none; execution DISABLED; canExecuteTransaction false.
 * Treasury separate from high-risk; STAR no unrestricted signing. */
export type WalletAppStatus='ACCOUNT_EVIDENCE'|'RECOMMENDED_NOT_CREATED'|'PURCHASE_GATED'|'NOT_CONNECTED';
export interface WalletApp{rank:number;id:string;app:string;responsibility:string;status:WalletAppStatus;execution:'DISABLED';earningsGuaranteed:false;note:string}
export const WALLET_APPS:readonly WalletApp[]=[
 {rank:1,id:"metamask",app:"MetaMask",responsibility:"Ethereum and EVM ecosystem",status:"ACCOUNT_EVIDENCE",execution:'DISABLED',earningsGuaranteed:false,note:"Duplicate accounts separate per email; marketing is not an account."},
 {rank:2,id:"rabby",app:"Rabby Wallet",responsibility:"Advanced multichain EVM operations",status:"RECOMMENDED_NOT_CREATED",execution:'DISABLED',earningsGuaranteed:false,note:"No purchase/creation authorized by this record."},
 {rank:3,id:"phantom",app:"Phantom",responsibility:"Solana and supported multichain assets",status:"RECOMMENDED_NOT_CREATED",execution:'DISABLED',earningsGuaranteed:false,note:"No purchase/creation authorized by this record."},
 {rank:4,id:"coinbase",app:"Coinbase Wallet",responsibility:"Coinbase ecosystem, Base and payments; follow current SDK naming",status:"ACCOUNT_EVIDENCE",execution:'DISABLED',earningsGuaranteed:false,note:"Duplicate accounts separate per email; marketing is not an account."},
 {rank:5,id:"xverse",app:"Xverse",responsibility:"Bitcoin, BTCFi, Ordinals, Runes",status:"RECOMMENDED_NOT_CREATED",execution:'DISABLED',earningsGuaranteed:false,note:"No purchase/creation authorized by this record."},
 {rank:6,id:"keplr",app:"Keplr",responsibility:"Cosmos, IBC, staking observation",status:"RECOMMENDED_NOT_CREATED",execution:'DISABLED',earningsGuaranteed:false,note:"No purchase/creation authorized by this record."},
 {rank:7,id:"slush",app:"Sui Wallet (Slush)",responsibility:"Sui ecosystem",status:"RECOMMENDED_NOT_CREATED",execution:'DISABLED',earningsGuaranteed:false,note:"No purchase/creation authorized by this record."},
 {rank:8,id:"ledger",app:"Ledger",responsibility:"Hardware-secured assets",status:"PURCHASE_GATED",execution:'DISABLED',earningsGuaranteed:false,note:"No purchase/creation authorized by this record."},
 {rank:9,id:"trezor",app:"Trezor",responsibility:"Independent hardware custody",status:"PURCHASE_GATED",execution:'DISABLED',earningsGuaranteed:false,note:"No purchase/creation authorized by this record."},
 {rank:10,id:"safe",app:"Safe",responsibility:"Smart accounts, treasury and multisignature",status:"NOT_CONNECTED",execution:'DISABLED',earningsGuaranteed:false,note:"No Safe deployed; Daniel ruling first."},
];
export interface AccountCategory{order:number;name:string;purpose:string;riskTier:'TREASURY'|'OPERATING'|'HIGH_RISK'|'COLLECTION';status:'RECORD_ONLY';execution:'DISABLED';separateFromTreasury:boolean}
export const ACCOUNT_CATEGORIES:readonly AccountCategory[]=[
 {order:1,name:"Master Treasury",purpose:"Protected platform capital",riskTier:"TREASURY",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:false},
 {order:2,name:"Cold Storage",purpose:"Long-term asset storage",riskTier:"TREASURY",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:false},
 {order:3,name:"Operating Capital",purpose:"Fund approved operations",riskTier:"OPERATING",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:4,name:"Trading",purpose:"Spot trading observation",riskTier:"HIGH_RISK",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:5,name:"Arbitrage",purpose:"Arbitrage observation",riskTier:"HIGH_RISK",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:6,name:"Staking",purpose:"Staked assets and rewards observation",riskTier:"OPERATING",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:7,name:"Liquidity",purpose:"Liquidity pool observation",riskTier:"OPERATING",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:8,name:"Yield Farming",purpose:"Farming positions observation",riskTier:"HIGH_RISK",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:9,name:"Lending",purpose:"Lending/borrowing observation",riskTier:"OPERATING",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:10,name:"Derivatives",purpose:"Margin/derivatives collateral observation",riskTier:"HIGH_RISK",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:11,name:"BTCFi",purpose:"Bitcoin financial activities observation",riskTier:"OPERATING",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:12,name:"NFT",purpose:"NFT activities observation",riskTier:"OPERATING",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:13,name:"Cross-Chain",purpose:"Routing/bridge observation",riskTier:"OPERATING",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:14,name:"Earnings Collection",purpose:"Receive platform earnings if verified",riskTier:"COLLECTION",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
 {order:15,name:"Profit Reserve",purpose:"Segregate realized profits if verified",riskTier:"TREASURY",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:false},
 {order:16,name:"Experimental",purpose:"Restricted high-risk testing record",riskTier:"HIGH_RISK",status:'RECORD_ONLY',execution:'DISABLED',separateFromTreasury:true},
];
export const CONNECTION_COMPONENTS=[
 {component:"Universal wallet connection",provider:"Reown AppKit",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"WalletConnect protocol",provider:"WalletConnect",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"EVM provider discovery",provider:"EIP-6963",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"EVM blockchain interaction",provider:"Viem (reads only)",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"MetaMask integration",provider:"MetaMask Connect",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Solana wallet integration",provider:"Solana Wallet Standard",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Bitcoin transaction signing",provider:"PSBT-compatible integrations (signing in wallet only)",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Smart contract accounts",provider:"Safe",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Base account integration",provider:"Coinbase Wallet SDK (current)",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
] as const;
export const INTELLIGENCE_COMPONENTS=[
 {component:"Multichain balance tracking",provider:"Alchemy",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Blockchain RPC access",provider:"Alchemy",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Independent RPC fallback",provider:"Approved secondary RPC providers",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Price intelligence",provider:"Chainlink",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Transaction history",provider:"Alchemy Portfolio APIs",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Portfolio calculations",provider:"MTI6 Portfolio Engine",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Earnings reconciliation",provider:"MTI6 Earnings Engine",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Wallet verification",provider:"MTI6 Security Engine",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
] as const;
export const TRANSACTION_COMPONENTS=[
 {component:"EVM swap quotes",provider:"0x",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Cross-chain routes",provider:"LI.FI",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Transaction simulation",provider:"Tenderly",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Network fee calculations",provider:"Chain-specific RPCs",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Swap fee analysis",provider:"0x",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Bridge fee analysis",provider:"LI.FI and route-specific quotes",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Profit calculations",provider:"MTI6 Cost Engine",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Risk decisions",provider:"MTI6 Risk Engine",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
 {component:"Transaction authorization",provider:"Wallet signing and MTI6 permissions (owner only)",status:'NOT_CONNECTED' as const,execution:'DISABLED' as const,note:'Mapped provider only; verify support layer, licence, quota and dated live test before any LIVE claim.'},
] as const;

export interface ProfitabilityInput{grossEarnings:number|null;tradingFees:number|null;networkGas:number|null;bridgeFees:number|null;slippage:number|null;borrowingCosts:number|null;platformCosts:number|null;otherExpenses:number|null}
export type ProfitabilityResult={state:'ESTIMATED_NET';estimatedNet:number;guaranteed:false;next:'RISK_EVALUATION_THEN_OWNER_APPROVAL'}|{state:'REJECT_UNMEASURED';missing:string[];guaranteed:false};
export function estimateNetEarnings(i:ProfitabilityInput):ProfitabilityResult{
 const entries=Object.entries(i); const missing=entries.filter(([,v])=>v===null||!Number.isFinite(v)).map(([k])=>k);
 if(missing.length) return {state:'REJECT_UNMEASURED',missing,guaranteed:false}; // UNKNOWN is not zero
 const c=i as unknown as Record<string,number>;
 return {state:'ESTIMATED_NET',estimatedNet:c.grossEarnings-c.tradingFees-c.networkGas-c.bridgeFees-c.slippage-c.borrowingCosts-c.platformCosts-c.otherExpenses,guaranteed:false,next:'RISK_EVALUATION_THEN_OWNER_APPROVAL'};
}
export const PROFITABILITY_FORMULA=['GROSS EARNINGS','- Trading Fees','- Network Gas','- Bridge Fees','- Slippage','- Borrowing Costs','- Platform Costs','- Other Applicable Expenses','= ESTIMATED NET EARNINGS','RISK EVALUATION','OWNER APPROVAL'] as const;
export const PROFITABILITY_CAVEATS=['Account for unrealized losses, liquidation exposure and uncertainty.','Positive projected net does not guarantee a profitable transaction.','Projected/estimate/simulated never sounds or reads as verified realized profit.'] as const;
export interface RoadmapPhase{phase:number;name:string;capabilities:readonly string[];result:string;status:'RECORD_ONLY'|'GATED';execution:'DISABLED'}
export const WALLET_ROADMAP:readonly RoadmapPhase[]=[
 {phase:1,name:"Wallet Foundation",capabilities:["Universal Wallet Registry", "Wallet Account Manager", "Blockchain Network Registry", "Address Verification", "Wallet Connection Manager", "Read-Only Wallet Monitoring", "Provider Availability Tracking", "Connection Status Dashboard"],result:"Urban Wallet recognizes configured accounts/networks",status:"RECORD_ONLY",execution:'DISABLED'},
 {phase:2,name:"Multichain Intelligence",capabilities:["Balance Aggregator", "Token Intelligence", "NFT Intelligence", "Transaction History", "Portfolio Valuation", "Realized Profit/Loss Tracking", "Unrealized Profit/Loss Tracking", "Blockchain Data Freshness Monitoring"],result:"One dashboard for connected assets",status:"RECORD_ONLY",execution:'DISABLED'},
 {phase:3,name:"Earnings Infrastructure",capabilities:["Trading Opportunity Scanner", "Arbitrage Scanner", "Staking Intelligence", "Yield Farming Intelligence", "Lending Intelligence", "Liquidity Intelligence", "BTCFi Intelligence", "NFT Opportunity Intelligence"],result:"Scanners connect to Crypto World taxonomy, observation only",status:"RECORD_ONLY",execution:'DISABLED'},
 {phase:4,name:"STAR and Tribes",capabilities:["STAR Wallet Command Console", "Tribe Wallet Assignment Registry", "Financial Research Workers", "Opportunity Analysis Workers", "Risk Monitoring Workers", "Cost Monitoring Workers", "Transaction Proposal Workers", "Financial Audit Workers"],result:"STAR central, Daniel financial authority",status:"RECORD_ONLY",execution:'DISABLED'},
 {phase:5,name:"Security",capabilities:["Hardware Wallet Integration", "Safe Smart Account Integration", "Transaction Simulation", "Smart Contract Risk Checks", "Approval Monitoring", "Spending Limit Enforcement", "Emergency Pause", "Immutable-where-practical Audit Records"],result:"No seed in PWA/prompts, no silent execution",status:"GATED",execution:'DISABLED'},
 {phase:6,name:"Financial Operations",capabilities:["Swap Interface", "Cross-Chain Routing", "Staking Interface", "Lending Interface", "Liquidity Management", "Vault Management", "Yield Aggregation", "Treasury Management"],result:"Opportunity to reconciliation pipeline, execution disabled",status:"GATED",execution:'DISABLED'},
 {phase:7,name:"Urban Wallet Command Center",capabilities:[],result:"14 permanent screens, clean selectors/panels",status:"GATED",execution:'DISABLED'},
];
export const URBAN_WALLET_SCREENS=["Master Overview", "Wallet Accounts", "Total Wealth", "Capital Allocation", "Earnings", "Profit/Loss", "Trading", "DeFi", "Treasury", "Transactions", "Security", "STAR Operations", "Cost Engine", "World Globe"] as const;

export const WORKER_PERMISSIONS=[
 {capability:'Read balances',authorization:'Owner-approved access'},{capability:'Monitor transactions',authorization:'Owner-approved access'},
 {capability:'Research opportunities',authorization:'Allowed (observation)'},{capability:'Calculate profitability',authorization:'Allowed (estimate labelled)'},
 {capability:'Prepare proposed transactions',authorization:'Allowed (proposal only)'},{capability:'Sign transactions',authorization:'No unrestricted authority'},
 {capability:'Move treasury funds',authorization:'Separate explicit authorization'},{capability:'Change spending limits',authorization:'Daniel-controlled'}] as const;
export const SECURITY_RULES=['Private signing credentials never enter STAR prompts.','No seed phrases stored in the PWA.','No unrestricted bot withdrawals.','No fabricated balances or earnings.','No silent financial execution.','Clear separation of live, simulated and unavailable data.','Treasury separate from high-risk operating accounts.','Importing recovery phrases into extra apps increases exposure; avoid unnecessary duplication.'] as const;
export const ARCHITECTURAL_DECISIONS=['Urban Wallet is complete financial command center.','Crypto World supplies earning activities/strategy intelligence.','STAR/Tribes research, monitor, analyze, prepare.','Cost Engine calculates actual/projected expenses.','Security Engine controls transaction authority.','World Globe displays financial/blockchain intelligence.','Wallet Hub supports provider ecosystem without unnecessary duplicate accounts.','Existing development checkpoint stays intact; main/PR #1/production untouched.'] as const;
export function walletMasterChecklist(){
 return {walletApplications:WALLET_APPS.length,accountCategories:ACCOUNT_CATEGORIES.length,
 connectionComponents:CONNECTION_COMPONENTS.length,intelligenceComponents:INTELLIGENCE_COMPONENTS.length,
 transactionComponents:TRANSACTION_COMPONENTS.length,
 roadmapCapabilities:WALLET_ROADMAP.reduce((n,p)=>n+p.capabilities.length,0),
 roadmapPhases:WALLET_ROADMAP.length,urbanWalletScreens:URBAN_WALLET_SCREENS.length,
 designInventoryOnly:true,installedClaimed:false,connectedClaimed:false,execution:'DISABLED' as const};
}
export function walletExecutionAllowed():false{return false;}
export function validateWalletMasterPlan():string[]{
 const e:string[]=[]; const c=walletMasterChecklist();
 if(c.walletApplications!==10)e.push('apps'); if(c.accountCategories!==16)e.push('categories');
 if(c.connectionComponents!==9||c.intelligenceComponents!==8||c.transactionComponents!==9)e.push('components');
 if(c.roadmapCapabilities!==48||c.roadmapPhases!==7)e.push('roadmap'); if(c.urbanWalletScreens!==14)e.push('screens');
 if(WALLET_APPS.some(a=>a.execution!=='DISABLED'||a.earningsGuaranteed!==false))e.push('app-gate');
 if(ACCOUNT_CATEGORIES.filter(x=>x.riskTier==='TREASURY').some(x=>x.separateFromTreasury))e.push('treasury');
 if(walletExecutionAllowed()!==false)e.push('execute');
 return e;
}
