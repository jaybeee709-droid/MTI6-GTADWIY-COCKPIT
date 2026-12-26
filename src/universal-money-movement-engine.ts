/* MTI6 Universal Money Movement Engine — Daniel paste 2026-12-16 21:51 EST.
 * Sits inside Urban Wallet; connects STAR/Tribes, DEX and CEX World, World Globe,
 * Earnings, Cost Engine, Treasury, Security, Accounts & Finance, Universal
 * Search. Design/record only: no app installed, no financial account opened
 * or accessed, no funds moved, no quote/balance fabricated, execution
 * DISABLED. Provider claims below are dated paste records — verify against
 * provider docs and NY eligibility before any activation (PAY-12 gate). */
export type MoneyStatus='NOT_CONNECTED'|'DESIGN_ONLY'|'PURCHASE_GATED'|'EXCLUDED_NY';
export interface AcquisitionApp{n:number;id:string;name:string;use:string;priority:string;status:MoneyStatus;balance:'NO_DATA';execution:'DISABLED';note:string}
/* 11 cash/banking/payment apps (paste §1). Install/integrate catalog only;
 * do not create duplicate accounts where Daniel already has one — same app
 * under different emails stays separate account scopes. */
export const BANKING_APPS:readonly AcquisitionApp[]=[
 {n:1,id:'paypal',name:'PayPal',use:'Online payments, transfers, supported crypto',priority:'Essential',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Payouts API needs Business account + approved access; Xoom is its international arm'},
 {n:2,id:'chime',name:'Chime',use:'USD banking, debit cards, deposits',priority:'Essential',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Links with PayPal/Cash App/Venmo per Chime help; no money-movement API claimed'},
 {n:3,id:'cash-app',name:'Cash App',use:'Bitcoin, P2P transfers, cash spending',priority:'Essential',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Cash App Pay merchant API is not personal-balance access; spending money separate from crypto wallet'},
 {n:4,id:'venmo',name:'Venmo',use:'Additional P2P payments',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Eligible payment integrations only'},
 {n:5,id:'google-wallet',name:'Google Wallet',use:'Android NFC tap to pay',priority:'Essential',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Google controls NFC/default card; MTI6 only hands off, cannot authorize contactless payment'},
 {n:6,id:'samsung-wallet',name:'Samsung Wallet',use:'Samsung NFC alternative',priority:'Device-dependent',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Galaxy A14 5G compatibility UNMEASURED; Samsung controls NFC'},
 {n:7,id:'wise',name:'Wise',use:'International fiat currency exchange',priority:'Essential for FX',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'CRYPTO RESTRICTION: Wise generally prohibits buying/selling/trading crypto and restricts crypto-related incoming transfers — never treat as crypto off-ramp'},
 {n:8,id:'revolut',name:'Revolut',use:'International account and transfer alternative',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'US international transfers advertised 140+ countries, subject to eligibility/fees — verify NY before any account step'},
 {n:9,id:'xoom',name:'Xoom',use:'International remittances',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'PayPal international transfers run through Xoom'},
 {n:10,id:'western-union',name:'Western Union',use:'Cash pickup and global remittances',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Bank deposit/cash pickup/eligible mobile wallets per provider'},
 {n:11,id:'moneygram',name:'MoneyGram',use:'Additional international cash delivery',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Multiple delivery methods per provider; fees/eligibility unverified'},
];
/* 12 crypto wallets/exchanges (paste §2, items 12-23). Proposed roster,
 * not a requirement to fund 12 wallets; importing recovery phrases into
 * extra apps increases exposure — never requested or stored by MTI6. */
export const CRYPTO_APPS:readonly AcquisitionApp[]=[
 {n:12,id:'metamask',name:'MetaMask',use:'EVM wallet connectivity',priority:'First',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Two separate account scopes on record (rich169, jaysonb0777); no address recorded'},
 {n:13,id:'rabby',name:'Rabby',use:'EVM wallet operations',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Advanced multichain EVM interface; same accounts possible without new funding'},
 {n:14,id:'phantom',name:'Phantom',use:'Solana and supported networks',priority:'Second',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Not created on record'},
 {n:15,id:'coinbase',name:'Coinbase',use:'Crypto exchange and cash-out',priority:'Third',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Account evidence rich169 only; NY supported subject to supported-asset rules (paste record, verify)'},
 {n:16,id:'base-app',name:'Base app',use:'Coinbase ecosystem self-custody access',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Follow current Coinbase SDK naming, not older Wallet instructions'},
 {n:17,id:'xverse',name:'Xverse',use:'Bitcoin ecosystem (BTCFi, Ordinals, Runes)',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'PSBT signing stays in wallet only'},
 {n:18,id:'keplr',name:'Keplr',use:'Cosmos ecosystem (IBC, staking)',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Staking is observation/prepared only in MTI6'},
 {n:19,id:'slush',name:'Slush (Sui Wallet)',use:'Sui ecosystem',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Formerly Sui Wallet naming'},
 {n:20,id:'trust-wallet',name:'Trust Wallet',use:'Additional multichain coverage',priority:'Full coverage',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Coverage only; no duplicate funding required'},
 {n:21,id:'safe',name:'Safe',use:'Smart-account management, treasury, multisig',priority:'Treasury',status:'NOT_CONNECTED',balance:'NO_DATA',execution:'DISABLED',note:'Programmable controls design only; Daniel remains financial authority'},
 {n:22,id:'ledger',name:'Ledger',use:'Hardware custody',priority:'Later',status:'PURCHASE_GATED',balance:'NO_DATA',execution:'DISABLED',note:'Purchase needs Daniel specific yes; buy direct only'},
 {n:23,id:'trezor',name:'Trezor',use:'Alternative hardware custody',priority:'Later',status:'PURCHASE_GATED',balance:'NO_DATA',execution:'DISABLED',note:'Promo prices recorded in wallet stack; purchase gated'},
];
/* NY exclusion (paste §2): Kraken does not serve NY residents. */
export const NY_EXCLUDED=[{id:'kraken',name:'Kraken',status:'EXCLUDED_NY' as const,reason:'Provider states it does not serve New York residents (paste record 2026-12-16); excluded from account-acquisition list, re-verify only if provider policy changes'}] as const;
/* Crypto spending cards (paste §3): compare all fees before recommending. */
export const SPENDING_CARDS=[
 {id:'coinbase-card',name:'Coinbase Card',path:'Crypto → Coinbase → eligible spending balance → Coinbase Card → Tap to Pay',note:'Eligible crypto/USD balances, addable to digital wallets, NY subject to approval (paste record); approval/purchase gated, fees UNMEASURED'},
 {id:'chime-card',name:'Chime Card',path:'Crypto → Coinbase → USD withdrawal → Chime → Google Wallet',note:'Chime cards work with Google/Samsung/Apple Pay per Chime; card itself is provider-issued'},
 {id:'cash-app-card',name:'Cash App Card',path:'Bitcoin → Cash App → USD balance → Cash App Card → Google Wallet',note:'Cash App card addable to Google Wallet per Cash App; show standard vs instant withdrawal fees first'},
] as const;
export const SPENDING_ROUTES=['Route A: Coinbase Card tap to pay','Route B: Coinbase USD withdrawal to Chime to Google Wallet','Route C: Cash App BTC to USD to Cash App Card to Google Wallet'] as const;
/* Currencies (paste §4): discovery without assuming a valid route exists. */
export const FIAT_CURRENCIES=['USD','EUR','GBP','CAD','MXN','JPY','CNY','INR','BRL','AUD','CHF','Additional fiat currencies (discovery)'] as const;
export const CRYPTO_CURRENCIES=['BTC','ETH','SOL','USDC','PYUSD','Other verified supported cryptocurrencies'] as const;
export const CURRENCY_RULE='Currency discovery never assumes every currency has a valid conversion or payment route through every provider; Wise is fiat-only for MTI6 (crypto restriction), Revolut is the international alternative.';
/* Developer services (paste §5): infrastructure, not phone apps; each needs
 * credentials, eligibility, implementation, sometimes commercial approval. */
export const DEVELOPER_SERVICES=[
 {system:'Wallet connections',provider:'Reown AppKit',status:'CONFIGURED_UNTESTED',note:'Project ID name in Netlify; never claimed live until tested'},
 {system:'Banking data connections',provider:'Plaid',status:'NOT_CONNECTED',note:'Auth works with processors; Plaid does not itself move money'},
 {system:'Payment acceptance',provider:'Stripe',status:'NOT_CONNECTED',note:'Cash App Pay = eligible merchant acceptance, not personal Cash App withdrawals'},
 {system:'PayPal payments',provider:'PayPal Developer',status:'NOT_CONNECTED',note:'Payouts needs Business + approved access'},
 {system:'Crypto cash-out',provider:'Coinbase Offramp',status:'NOT_CONNECTED',note:'NY state info required for US quotes; eligibility unverified'},
 {system:'Alternative crypto cash-out',provider:'MoonPay',status:'NOT_CONNECTED',note:'Sell widget/payouts; Enterprise is commercial integration'},
 {system:'Blockchain data',provider:'Alchemy',status:'CONFIGURED_UNTESTED',note:'Key name in Netlify; portfolio/balance reads untested'},
 {system:'Transaction simulation',provider:'Tenderly',status:'NOT_CONNECTED',note:'Simulation before any owner approval; no signing'},
 {system:'EVM trading quotes',provider:'0x',status:'NOT_CONNECTED',note:'Quote/fee observation only'},
 {system:'Cross-chain routing',provider:'LI.FI',status:'NOT_CONNECTED',note:'Verification pending since 2026-12-13; quote observation only'},
 {system:'Smart accounts',provider:'Safe',status:'NOT_CONNECTED',note:'Treasury/multisig design only'},
 {system:'International payouts',provider:'Approved payment partners',status:'NOT_CONNECTED',note:'Visa Direct / MoonPay Enterprise are commercial, not personal APIs'},
] as const;
/* STAR Universal Currency Switcher (paste §6): source → destination →
 * compare real fees → check availability → Daniel approves → provider
 * executes → track result. MTI6/STAR never executes or auto-signs. */
export const SWITCHER_FLOW=['Select money source (crypto / USD / foreign)','Select destination (PayPal / Chime / Cash App / card / bank)','Compare real fees','Check availability and NY eligibility','Daniel approves','Provider executes','Track result and reconcile'] as const;
export const SWITCHER_BUTTONS=['Cash Out','Convert Crypto','Exchange Currency','Select Payment Card','Open Tap to Pay','Bank Transfer','Collect Earnings','Send Internationally','Receive Internationally','Compare Transfer Routes','Ask STAR','Emergency Financial Pause'] as const;
export interface SwitcherButton{label:string;confirmRequired:true;execution:'DISABLED';opens:string}
export const SWITCHER_PANEL:readonly SwitcherButton[]=SWITCHER_BUTTONS.map(label=>({label,confirmRequired:true,execution:'DISABLED',opens:'Contextual expandable panel; provider authorization presented, Daniel approves, provider executes'}));
/* Financial controls (paste §7). */
export const MONEY_CONTROLS=['Provider eligibility verification','New York compliance restrictions','Account ownership verification','Real-time exchange-rate comparison','Network-fee monitoring','Currency conversion fees','Transfer settlement tracking','Failed-payment reconciliation','Transaction history','Realized profit versus transfer accounting','Tax record exports','Security alerts','Spending limits','Explicit transaction approval','Protected treasury accounts'] as const;
export const STAR_MONEY_RULE='STAR compares and prepares only: no banking credentials, no seed phrase/private key, no unrestricted signing authority, no fabricated quote/balance/settlement time. Moving money between wallets does not create profit.';
/* Acquisition checklist (paste §8), derived counts in checklist fn. */
export const ACQUISITION_CHECKLIST=[
 {category:'Personal payments',items:['PayPal','Cash App','Venmo']},
 {category:'Banking',items:['Chime']},
 {category:'Tap to Pay',items:['Google Wallet','Samsung Wallet']},
 {category:'International currencies',items:['Wise','Revolut']},
 {category:'International remittances',items:['Xoom','Western Union','MoneyGram']},
 {category:'Crypto exchange and cash-out',items:['Coinbase']},
 {category:'Crypto wallets',items:['MetaMask','Rabby','Phantom','Base app','Xverse','Keplr','Slush','Trust Wallet']},
 {category:'Smart treasury',items:['Safe']},
 {category:'Hardware security',items:['Ledger','Trezor']},
 {category:'Spending bridge',items:['Coinbase Card','Chime Card','Cash App Card']},
 {category:'Developer infrastructure',items:['Reown','Plaid','Stripe','PayPal Developer','Coinbase integrations','MoonPay','Alchemy','Tenderly','0x','LI.FI']},
] as const;
export interface RouteQuoteInput{provider:string;source:string;destination:string;amount:number;conversionFee:number|null;networkFee:number|null;transferFee:number|null;fxRate:number|null;nyEligible:boolean|null}
export interface RouteQuote{provider:string;state:'PENDING_VERIFIED_QUOTE'|'ESTIMATED_QUOTE'|'REJECTED_NY_EXCLUDED';totalReceived:number|null;status:'NOT_AUTHORIZED';missing:string[]}
/* Route comparison refuses unmeasured fees (UNKNOWN != 0), unknown NY
 * eligibility, and NY-excluded providers. Even a measured estimate stays
 * NOT_AUTHORIZED pending Daniel review + PAY-12 activation. */
export function quoteMoneyRoute(q:RouteQuoteInput):RouteQuote{
 if(NY_EXCLUDED.some(x=>x.id===q.provider.toLowerCase()||x.name.toLowerCase()===q.provider.toLowerCase()))
  return{provider:q.provider,state:'REJECTED_NY_EXCLUDED',totalReceived:null,status:'NOT_AUTHORIZED',missing:['nyExcluded']};
 const missing:string[]=[];
 if(q.conversionFee===null)missing.push('conversionFee');
 if(q.networkFee===null)missing.push('networkFee');
 if(q.transferFee===null)missing.push('transferFee');
 if(q.fxRate===null)missing.push('fxRate');
 if(q.nyEligible!==true)missing.push('nyEligibility');
 if(q.provider.toLowerCase()==='wise'&&/crypto|btc|eth|sol|usdc|pyusd/i.test(q.source))missing.push('wiseCryptoRestriction');
 if(missing.length)return{provider:q.provider,state:'PENDING_VERIFIED_QUOTE',totalReceived:null,status:'NOT_AUTHORIZED',missing};
 const total=(q.amount-q.conversionFee!-q.networkFee!-q.transferFee!)*q.fxRate!;
 return{provider:q.provider,state:'ESTIMATED_QUOTE',totalReceived:Math.round(total*100)/100,status:'NOT_AUTHORIZED',missing:[]};
}
export function moneyMovementChecklist(){
 return{bankingApps:BANKING_APPS.length,cryptoApps:CRYPTO_APPS.length,acquisitionTotal:BANKING_APPS.length+CRYPTO_APPS.length,
  spendingCards:SPENDING_CARDS.length,developerServices:DEVELOPER_SERVICES.length,switcherButtons:SWITCHER_PANEL.length,
  controls:MONEY_CONTROLS.length,checklistCategories:ACQUISITION_CHECKLIST.length,
  nyExcluded:NY_EXCLUDED.map(x=>x.id),appsInstalled:false,accountsOpened:false,accountsAccessed:false,fundsMoved:false,
  designOnly:true,execution:'DISABLED' as const};
}
export function moneyMovementExecutionAllowed():false{return false;}
export function validateMoneyMovement():string[]{const e:string[]=[];const c=moneyMovementChecklist();
 if(c.bankingApps!==11||c.cryptoApps!==12||c.acquisitionTotal!==23)e.push('acquisition-count');
 if([...BANKING_APPS,...CRYPTO_APPS].map(a=>a.n).join(',')!==Array.from({length:23},(_,i)=>i+1).join(','))e.push('numbering');
 if([...BANKING_APPS,...CRYPTO_APPS].some(a=>a.balance!=='NO_DATA'||a.execution!=='DISABLED'))e.push('honest-state');
 if(!BANKING_APPS.find(a=>a.id==='wise')!.note.includes('CRYPTO RESTRICTION'))e.push('wise-restriction');
 if(NY_EXCLUDED[0].id!=='kraken')e.push('kraken-ny');
 if(c.spendingCards!==3||SPENDING_ROUTES.length!==3)e.push('cards');
 if(c.developerServices!==12||c.switcherButtons!==12||c.controls!==15)e.push('services-buttons-controls');
 if(SWITCHER_PANEL.some(b=>!b.confirmRequired||b.execution!=='DISABLED'))e.push('panel-gate');
 if(quoteMoneyRoute({provider:'Kraken',source:'BTC',destination:'Chime',amount:100,conversionFee:1,networkFee:1,transferFee:0,fxRate:1,nyEligible:true}).state!=='REJECTED_NY_EXCLUDED')e.push('ny-quote');
 if(quoteMoneyRoute({provider:'Wise',source:'USDC crypto',destination:'EUR bank',amount:100,conversionFee:1,networkFee:0,transferFee:0,fxRate:0.9,nyEligible:true}).missing.indexOf('wiseCryptoRestriction')<0)e.push('wise-quote');
 if(moneyMovementExecutionAllowed()!==false)e.push('execute');return e;}
