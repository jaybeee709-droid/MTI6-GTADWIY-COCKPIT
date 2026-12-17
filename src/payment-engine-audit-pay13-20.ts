/* MTI6 Payment Engine audit + PAY-13..20 — Daniel paste 2026-12-16 21:50 EST.
 * Reconciled against current code at d64fef0 (PAY-1..12 landed same day).
 * Historical Drive handoff c3d2065 (2026-12-15) is NOT current HEAD and
 * proves nothing about today. Design/record only: no account accessed,
 * no funds moved, no quote/balance fabricated, execution DISABLED. */
export const AUDIT_BASES=[
 {id:'historical-handoff',ref:'c3d2065',date:'2026-12-15',role:'Google Drive backup MTI6-Copilot-Full-Project-Handoff-c3d2065.txt',currentHead:false,note:'Historical checkpoint only; architecture React/TypeScript/Vite/Tailwind/Expo, wallet watch-only, execution disabled at that time. Never cite as today state.'},
 {id:'current-code',ref:'d64fef0',date:'2026-12-16',role:'integration/live-prep HEAD when this audit was written (PAY-1..12 Universal Payment Engine)',currentHead:true,note:'Verify live branch before relying on this ref; it moves as lanes land. Push/save held to Daniel 95% rule.'},
] as const;
export type AuditStatus='EXISTING_FOUNDATION'|'PARTIAL'|'DESIGN_ONLY_NOT_CONNECTED'|'NOT_VERIFIED'|'PROPOSED';
export interface AuditRow{component:string;status:AuditStatus;evidence:string;missing:string}
export const INTEGRATION_AUDIT:readonly AuditRow[]=[
 {component:'Urban Wallet',status:'EXISTING_FOUNDATION',evidence:'src/worlds/UrbanWallet.tsx + master-wallet-stack/wallet-master-plan records',missing:'Payment apps not connected into it; balances NO_DATA, no public address recorded'},
 {component:'Crypto World',status:'EXISTING_FOUNDATION',evidence:'Crypto World screens/taxonomy in src (60 majors encyclopedia)',missing:'No payment/off-ramp execution path; observation only'},
 {component:'STAR and Tribes',status:'EXISTING_FOUNDATION',evidence:'STAR governed/record layer, Tribe slots; runtime not operational',missing:'No payment authority; proposals only, Daniel authorizes'},
 {component:'Wallet intelligence',status:'PARTIAL',evidence:'Watch-only wallet stack, RPC federation read-only, portfolio NO_DATA aggregator',missing:'No address, no live balances, Reown CONFIGURED_UNTESTED'},
 {component:'PayPal integration',status:'DESIGN_ONLY_NOT_CONNECTED',evidence:'PAY-1..12 record in universal-payment-engine.ts; mentions elsewhere are catalog/walkthrough text',missing:'No API connection, no account accessed, Payouts needs Business+approval'},
 {component:'Chime integration',status:'DESIGN_ONLY_NOT_CONNECTED',evidence:'Account-evidence record only (settings-first/payment engine)',missing:'No bank link, no balance, no money-movement API claimed'},
 {component:'Cash App integration',status:'DESIGN_ONLY_NOT_CONNECTED',evidence:'Account records; spending money kept separate from crypto wallet',missing:'No personal-balance API; Cash App Pay is merchant/partner only'},
 {component:'Crypto-to-cash routing',status:'DESIGN_ONLY_NOT_CONNECTED',evidence:'Master/PayPal/Chime/Cash App flows recorded PAY-4/PAY-6',missing:'Coinbase Offramp/MoonPay not connected; NY eligibility unverified; quotes PENDING_VERIFIED_QUOTE'},
 {component:'International currency conversion',status:'PARTIAL',evidence:'src/fx-rates.ts Frankfurter/ECB daily reference via gateway, live-verified 2026-12-16',missing:'Reference rate is NOT a tradable quote (no bid/ask); no conversion provider, Wise DESIGN_ONLY'},
 {component:'Google/Samsung Wallet handoff',status:'DESIGN_ONLY_NOT_CONNECTED',evidence:'Google Wallet account seams NOT_CONNECTED; NFC seams owner-explicit',missing:'No card provisioned by MTI6; Google/Samsung control NFC/default card; Galaxy proof UNMEASURED'},
 {component:'Unified payment dashboard',status:'PROPOSED',evidence:'One-tap panel sources/quick actions recorded in PAY engine, not wired as live dashboard',missing:'PAY-13 selector + wiring; balances stay NO_DATA until connected'},
 {component:'Payment security controls',status:'PARTIAL',evidence:'Owner lock, NY filter record, emergency pause proposal, audit design, execution disabled in code',missing:'Provider-hosted auth, destination allowlist enforcement, live audit trail for payments: gated PAY-7/PAY-12'},
];
export interface PayExtension{id:string;build:string;reconcilesWith:string;alreadyExists:string;buildOnlyMissing:string;status:'DESIGN_ONLY'|'GATED';execution:'DISABLED'}
export const PAY_EXTENSIONS:readonly PayExtension[]=[
 {id:'PAY-13',build:'Universal payment-method selector',reconcilesWith:'PAY-1 registry + one-tap panel sources',alreadyExists:'7 panel sources + 6 quick actions recorded, confirm-required',buildOnlyMissing:'Selector UI wiring into Urban Wallet; disabled/NOT_CONNECTED states per method',status:'DESIGN_ONLY',execution:'DISABLED'},
 {id:'PAY-14',build:'Stablecoin payment routing',reconcilesWith:'PAY-4 off-ramp adapters + currency router stablecoins',alreadyExists:'USDC/PYUSD category record; quote builder refuses unmeasured/NY-unknown',buildOnlyMissing:'Provider route records per stablecoin/network; no route claimed available',status:'DESIGN_ONLY',execution:'DISABLED'},
 {id:'PAY-15',build:'Automated fee comparison',reconcilesWith:'PAY-6 cost/route comparison + wallet cost engine',alreadyExists:'Round-trip cost engine rejects inadequate/unmeasured; STAR 12 checks',buildOnlyMissing:'Multi-provider quote comparison once providers connected; UNKNOWN fee never 0',status:'DESIGN_ONLY',execution:'DISABLED'},
 {id:'PAY-16',build:'International bank-transfer intelligence',reconcilesWith:'PAY-5 FX + PAY-9 international routing',alreadyExists:'Frankfurter daily FX reference (not tradable); Wise/Visa Direct/MoonPay Enterprise records',buildOnlyMissing:'Eligibility/limits/settlement records per corridor; commercial API approvals',status:'GATED',execution:'DISABLED'},
 {id:'PAY-17',build:'Debit-card and NFC payment handoffs',reconcilesWith:'PAY-8 tap-to-pay handoff',alreadyExists:'Google/Samsung/Apple Wallet handoff records; Chime card wallet compatibility note',buildOnlyMissing:'Handoff buttons to provider apps only; MTI6 never authorizes NFC or switches default card',status:'GATED',execution:'DISABLED'},
 {id:'PAY-18',build:'Payment failure and refund tracking',reconcilesWith:'PAY-11 reconciliation/audit',alreadyExists:'Audit-log design; no payment has ever run, so zero failures measured (not a success claim)',buildOnlyMissing:'Failure/refund state machine records; provider status webhooks when connected',status:'DESIGN_ONLY',execution:'DISABLED'},
 {id:'PAY-19',build:'Unified financial reconciliation',reconcilesWith:'PAY-11 + earnings/profit tracking',alreadyExists:'Realized vs unrealized vs estimate vs simulated distinction; NO_DATA never $0.00',buildOnlyMissing:'Cross-provider ledger matching once accounts connected; moving money is not profit',status:'DESIGN_ONLY',execution:'DISABLED'},
 {id:'PAY-20',build:'STAR payment recommendations and risk alerts',reconcilesWith:'PAY-10 STAR/Tribes intelligence + alert priority',alreadyExists:'STAR checks, 5-level alerts, profit/loss sound truth law',buildOnlyMissing:'Recommendation records with fees/risks shown before Daniel approval; never auto-sign/send',status:'GATED',execution:'DISABLED'},
];
export const PERMANENT_OBJECTIVE='One Urban Wallet interface: select crypto, dollars, supported foreign currencies, PayPal, Chime, Cash App, or eligible card; STAR compares routes, explains costs, presents provider authorization; Daniel approves; execution stays disabled until PAY-12 separate approval.';
export const AUDIT_RULES=['Not verified does not mean missing, and design record does not mean connected','Historical c3d2065 never substitutes for live HEAD verification','Build only missing capabilities; preserve PAY-1..12 and existing wallet stack, no duplication','No fabricated quotes, balances, eligibility, or settlement times','No seed phrase, private key, or financial password in STAR/MTI6','NY eligibility UNKNOWN blocks route recommendation'] as const;
export function payExtensionChecklist(){const by=(s:AuditStatus)=>INTEGRATION_AUDIT.filter(r=>r.status===s).length;
 return{auditRows:INTEGRATION_AUDIT.length,existing:by('EXISTING_FOUNDATION'),partial:by('PARTIAL'),designOnlyNotConnected:by('DESIGN_ONLY_NOT_CONNECTED'),proposed:by('PROPOSED'),payExtensions:PAY_EXTENSIONS.length,payTotal:12+PAY_EXTENSIONS.length,historicalIsCurrentHead:false,accountsAccessed:false,fundsMoved:false,execution:'DISABLED' as const};}
export function payExtensionExecutionAllowed():false{return false;}
export function validatePayExtensions():string[]{const e:string[]=[];const c=payExtensionChecklist();
 if(c.payExtensions!==8||c.payTotal!==20)e.push('pay-count');
 if(PAY_EXTENSIONS.map(p=>p.id).join(',')!=='PAY-13,PAY-14,PAY-15,PAY-16,PAY-17,PAY-18,PAY-19,PAY-20')e.push('pay-ids');
 if(PAY_EXTENSIONS.some(p=>p.execution!=='DISABLED'||!p.buildOnlyMissing))e.push('gate');
 if(AUDIT_BASES[0].currentHead!==false||AUDIT_BASES[1].currentHead!==true)e.push('bases');
 if(INTEGRATION_AUDIT.some(r=>!r.evidence||!r.missing))e.push('evidence');
 if(payExtensionExecutionAllowed()!==false)e.push('execute');return e;}
