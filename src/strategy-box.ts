// Strategy Box (owner Dec 19): full playbooks to get through anything.
// PAPER ONLY. CAN_EXECUTE=false. Prepare-only; owner approves/signs.
// Intelligence = component labels, never one unexplained score.
import { STRATEGY_REGISTRY, STRATEGY_EXAMPLES, registryCoverage, SESSION_RULES } from './session-policy.ts';
import { CAN_EXECUTE } from './wallet-pipeline.ts';
export { CAN_EXECUTE };
export type PlaybookCategory = 'earning'|'dex'|'risk'|'cloud'|'recovery'|'research'|'comms';
export interface Playbook { id:string; category:PlaybookCategory; name:string; when:string;
 steps:string[]; cap:string; stop:string; diversify:string; bot:string;
 intel:{evidence:string;risk:string;readiness:string;cost:string}; status:'PAPER'|'PREPARE_ONLY' }
const P=(id:string,category:PlaybookCategory,name:string,when:string,steps:string[],cap:string,stop:string,diversify:string,bot:string,risk:string):Playbook=>({
 id,category,name,when,steps,cap,stop,diversify,bot,status:'PREPARE_ONLY',
 intel:{evidence:'registry + verified sources only',risk,readiness:'prepare-only, owner tap to act',cost:'$0-first, NO_DATA never $0'}});
export const PLAYBOOKS:Playbook[]=[
 P('SB-EARN-1','earning','Stack verified earners','New earning source found',['Verify legitimacy + payout proof','Walkthrough: owner joins himself','Track payout NO_DATA until real','Scale only after verified payout'],'Time cap per source/day','Stop on scam flags or no payout proof','Many small sources, never one','ISSACHAR','medium: scams'),
 P('SB-EARN-2','earning','Mining hunt','Weekly sweep',['Discover candidates','Risk-flag scams AVOID','Queue owner cards','Never auto-install/mine'],'Research only','Stop if install/signup demanded','Spread across device-safe sources','GAD','medium: malware'),
 P('SB-EARN-3','earning','Surveys & tasks rotation','Idle time available',['Pick highest verified rate','Rotate to avoid fatigue bans','Log real earnings only'],'Daily time cap','Stop below minimum rate','Rotate platforms','ASHER','low'),
 P('SB-EARN-4','earning','Payout protection','Balance ready to withdraw',['Confirm payout mode first','Owner withdraws himself','Record real amount','Never fake balance'],'Owner-only withdrawal','Stop on fee surprise','Split payout rails','JOSEPH','low'),
 P('SB-DEX-1','dex','Paper DEX practice','Before any real trade',['Paper session L0','Caps $2/trade $5/day $10 total','Oracle + slippage shields','Review, never auto-execute'],'$10 total paper cap','20% loss stop, kill HALTED','Base DEX only, one position','JUDAH','high: market'),
 P('SB-DEX-2','dex','Cross-DEX spread watch','Spread signal appears',['Net edge ≥80bps after costs','Check liquidity + oracle age','Prepare ticket only','Owner signs or passes'],'Per-trade cap from registry','Stale oracle = no trade','Multiple venues watched','NAPHTALI','high: slippage'),
 P('SB-DEX-3','dex','Yield rotate watch','APY delta sustained',['APY +200bps for 1h','Check lockups + risks','Prepare rotation plan','Owner approves'],'Session cap','Stop on unaudited protocol','Spread across protocols','LEVI','medium: contract'),
 P('SB-DEX-4','dex','LP range guard','Price nears range edge',['Alert at 300bps from edge','Prepare rebalance plan','Impermanent-loss check','Owner decides'],'Position cap','Exit plan before entry','Multiple ranges/pairs','ZEBULUN','medium: IL'),
 P('SB-RISK-1','risk','Tight lock every corner','Any money-adjacent action',['Caps + stops set first','Diversification check','Verified-only scaling','Downside named plain'],'Hard caps, no exceptions','Kill switch HALTED default','Never all-in one place','SIMEON','guardrail'),
 P('SB-RISK-2','risk','Scam shield','Too-good offer appears',['Check official domain','No keys/passwords in chat','No upfront payment','Flag AVOID in queue'],'$0 to strangers','Stop on urgency pressure','Verify via 2 sources','MICHAEL (Angel)','guardrail'),
 P('SB-RISK-3','risk','Key & account safety','New API/account added',['Unique password in vault','Owner creates account himself','Fallback rotation wired','Rotate exposed keys'],'One account at a time','Stop on shared password','Primary + fallback accounts','RAPHAEL (Angel)','guardrail'),
 P('SB-RISK-4','risk','Loss stop drill','Paper losses mount',['Hit stop = session ends','Review what failed','Adjust caps down','Never revenge-trade'],'20% loss stop','Session expired = done','Smaller size next time','REUBEN','guardrail'),
 P('SB-CLOUD-1','cloud','Multi-cloud failover','Primary provider down',['Health check fails over','Backup relay takes traffic','Audit log entry','Owner notified'],'$0-first tiers','Emergency pause available','Cloudflare/Netlify/Railway/Render x2','MANASSEH','medium: outage'),
 P('SB-CLOUD-2','cloud','Free-tier guard','Credits running low',['Credit monitor alerts','Mark provider unavailable','Shift to healthy alternative','NO_DATA never invented'],'No card, no paid upgrade','Stop before charges','Spread across providers','BENJAMIN','low: cost'),
 P('SB-CLOUD-3','cloud','VPS onboarding','New VPS candidate',['Verify trust + policy','Security review','Simulated join first','No sensitive creds on high-risk'],'Research only, $0','Stop on ToS conflict','Independent providers','GAD','medium: trust'),
 P('SB-CLOUD-4','cloud','GPU on demand','Heavy compute needed',['GPU abstraction UNCONNECTED','Owner authorizes + funds','Activate only when needed','Shut down after job'],'Paid only with approval','Stop if idle','CPU default, GPU optional','ISSACHAR','medium: cost'),
 P('SB-REC-1','recovery','Save everywhere','Milestone or 20% usage',['Repo + email + drives save','START-HERE handoff','Verify heads live','Never trash old sets'],'Save rule honored','Stop if unverified','Multiple save locations','JOSEPH','low'),
 P('SB-REC-2','recovery','Bot task recovery','Worker crashes mid-task',['Checkpoint state saved','Reassign to healthy backend','Duplicate-action prevention','Audit trail kept'],'Controlled retries','Pause on repeated failure','Persistent identities','STAR','medium'),
 P('SB-REC-3','recovery','Account lockout','Sign-in blocked',['Secure vault entry','Owner takeover tap','Code from connected mail','MFA within deadline'],'Owner hands only','Stop on lockout risk','Fallback accounts','GABRIEL (Angel)','medium'),
 P('SB-REC-4','recovery','Outage honesty','All relays unavailable',['Honest outage response','NO_DATA shown, never fake','Queue work for recovery','Owner status plain'],'No fabricated uptime','Emergency pause','Frontend/backend separate','URIEL (Angel)','guardrail'),
 P('SB-RES-1','research','Evidence before build','New idea arrives',['Read before roadmap','Probe first PASS/FAIL/BLOCKED','Spec then review','Build only authorized'],'Research cap per lane','Stop at owner gates','Parallel lanes','NAPHTALI','low'),
 P('SB-RES-2','research','API hunt','New data needed',['Keyless wired directly','Sign-on queued owner card','Fallback rotation','Health checks monthly'],'$0-first APIs','Stop on paywall/login scrape','Primary + fallback APIs','ASHER','low'),
 P('SB-RES-3','research','Market intelligence','Opportunity scan',['Component distributions','Evidence-gap queue','Explain rank, no single score','Verified-only scaling'],'Paper only','UNKNOWN never zero','Many sources','JUDAH','medium'),
 P('SB-RES-4','research','Encyclopedia truth','Record promotion asked',['UNVERIFIED until evidence','Per-class owner ruling','Never regenerate IDs','Exact-match checks'],'No blind re-import','Stop without ruling','2,784 records guarded','LEVI','guardrail'),
 P('SB-COM-1','comms','One-tap owner cards','Decision needed',['One clear ask','Big tap targets','Voice/read-aloud','Plain downside named'],'One ask at a time','Stop stacking asks','Voice + text + tap','STAR','low'),
 P('SB-COM-2','comms','Security alert triage','Account alert arrives',['Confirm batch with owner','Never emailed links','Official site check','Close only confirmed batch'],'Read-only review','Stop on phishing signs','Daily summary','MICHAEL (Angel)','guardrail'),
 P('SB-COM-3','comms','Copilot handoff','Outside help needed',['Copy-paste plain block','Saved handoff updated','Heads verified live','Counts plain complete'],'After each freeze','Stop if stale','Repo/email/drives','SIMEON','low'),
 P('SB-COM-4','comms','Family register','Every reply',['Whole reply one box','Short approvals exact scope','Warm, direct, honest','Never guarantee earnings'],'Owner pace','Stop means stop','All channels same truth','STAR','low'),
];
export const PLAYBOOK_CATEGORIES:PlaybookCategory[]=['earning','dex','risk','cloud','recovery','research','comms'];
export const strategyBoxSummary=()=>({playbooks:PLAYBOOKS.length,categories:PLAYBOOK_CATEGORIES.length,
 registry:STRATEGY_REGISTRY.length,examples:STRATEGY_EXAMPLES.length,coverage:registryCoverage(),
 rules:SESSION_RULES,canExecute:CAN_EXECUTE,mode:'PAPER / PREPARE_ONLY'});
export const playbooksByCategory=(c:PlaybookCategory)=>PLAYBOOKS.filter(p=>p.category===c);
