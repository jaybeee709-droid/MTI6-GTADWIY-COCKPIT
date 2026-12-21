// Toolbox catalog (owner Dec 19): every tool needed to work thru
// anything, mapped onto Tool Router classes (single source of truth
// for execution rights — this catalog grants nothing). Honest status:
// WIRED = seam exists in code, STRUCTURED = panel/registry only,
// NOT_CONNECTED = needs owner connection. Permission NOT_GRANTED by
// default; finance is PREPARE_ONLY. CAN_EXECUTE=false always.
export const TOOLBOX_CAN_EXECUTE = false as const;
export const TOOLBOX_CATEGORIES = [
  'research','data','code','files','media','comms','finance-prepare','cloud','security','a11y','geo','ops',
] as const;
export type ToolboxCategory = typeof TOOLBOX_CATEGORIES[number];
export interface ToolboxTool {
  id: string; label: string; category: ToolboxCategory; routerClass: string;
  status: 'WIRED'|'STRUCTURED'|'NOT_CONNECTED';
  permission: 'NOT_GRANTED'|'PREPARE_ONLY';
  assignedBot: string; risk: string; prepare: string;
}
const t = (id:string,label:string,category:ToolboxCategory,routerClass:string,
  status:ToolboxTool['status'],assignedBot:string,risk:string,prepare:string):ToolboxTool =>
  ({id,label,category,routerClass,status,
    permission: category==='finance-prepare' ? 'PREPARE_ONLY' : 'NOT_GRANTED',
    assignedBot,risk,prepare});
export const TOOLBOX_TOOLS: ToolboxTool[] = [
  t('web-search','Web Search','research','web','STRUCTURED','STAR','unverified sources','gather + cite, owner opens links'),
  t('encyclopedia','Encyclopedia Read','research','knowledge','WIRED','STAR','UNVERIFIED records','lookup via Knowledge Layer gate'),
  t('news-feeds','News & World Feeds','research','web','WIRED','ISSACHAR','stale feeds labelled','digest with timestamps'),
  t('api-panel','API Panel (84 keyless + 7 seams)','data','market-data','WIRED','ZEBULUN','rate limits','probe + NO_DATA honesty'),
  t('market-data','Market Data','data','market-data','WIRED','JUDAH','volatile prices','timestamped reads, never a trade'),
  t('dex58-read','DEX58 Live Read','data','dex','WIRED','GAD','gated shells labelled','read legs, flip needs ruling'),
  t('rpc-read','RPC / Network Read','data','rpc-network','WIRED','NAPHTALI','provider outage','fallback chain reads'),
  t('github-code','GitHub / Code','code','github-code','STRUCTURED','LEVI','approval-required','prepare diff, owner approves push'),
  t('local-compute','Local Compute','code','local-compute','STRUCTURED','JOSEPH','resource limits','run tests/builds locally'),
  t('files','Files & Drives','files','files','NOT_CONNECTED','ASHER','private data','index only after owner connects'),
  t('docs-sheets','Docs & Sheets','files','files','NOT_CONNECTED','ASHER','private data','draft, owner sends'),
  t('image-studio','Image Studio','media','local-compute','STRUCTURED','BENJAMIN','conceptual art labelled','prepare concepts, owner picks'),
  t('voice','Voice In/Out','media','voice','STRUCTURED','STAR','device permission','read-aloud, owner enables mic'),
  t('camera','Camera','media','camera','NOT_CONNECTED','MICHAEL','sensitive device','owner approval every use'),
  t('gmail','Gmail / All Mail','comms','web','NOT_CONNECTED','SIMEON','private mail','summarize after owner connects'),
  t('messenger','Messenger / Social','comms','web','NOT_CONNECTED','SIMEON','impersonation risk','draft only, owner sends'),
  t('notifications','Notifications','comms','device','STRUCTURED','REUBEN','alert fatigue','action-only alerts'),
  t('cashapp','Cash App (pinned)','finance-prepare','wallet-data','NOT_CONNECTED','JUDAH','money movement DISABLED','prepare records, balance NO_DATA'),
  t('paypal','PayPal (pinned)','finance-prepare','wallet-data','NOT_CONNECTED','JUDAH','money movement DISABLED','prepare records, balance NO_DATA'),
  t('chime','Chime (pinned)','finance-prepare','wallet-data','NOT_CONNECTED','JUDAH','money movement DISABLED','prepare records, balance NO_DATA'),
  t('earning','Earning Walkthroughs','finance-prepare','knowledge','WIRED','MANASSEH','small/slow earnings','one-by-one join prep, owner joins'),
  t('mining-hunt','Mining Discovery Hunt','finance-prepare','web','WIRED','MANASSEH','scams flagged AVOID','research only, never install'),
  t('netlify','Netlify Deploy Preview','cloud','cloud-compute','WIRED','LEVI','preview only','verify preview, main frozen'),
  t('cloudflare','Cloudflare Gateway','cloud','cloud-compute','STRUCTURED','URIEL','observe-only guard','health reads, flip needs ruling'),
  t('railway-render','Railway / Render Relays','cloud','cloud-compute','NOT_CONNECTED','URIEL','unverified backups','inventory, never assume live'),
  t('vps-gpu','VPS / GPU Candidates','cloud','cloud-compute','NOT_CONNECTED','GABRIEL','unfunded, unprovisioned','templates only, $0-first'),
  t('security-scan','Security Scan','security','security','STRUCTURED','MICHAEL','false positives','report, owner decides'),
  t('owner-lock','Owner Lock','security','security','WIRED','RAPHAEL','forgeable flag known','fail-closed lock screen'),
  t('secret-wall','Secret Wall','security','security','WIRED','RAPHAEL','no secrets in code/chat','vault-only credentials'),
  t('a11y-bar','Accessibility Bar','a11y','device','WIRED','STAR','vision-first','big text/contrast/read-to-me'),
  t('star-assist','STAR Assist Overlay','a11y','voice','STRUCTURED','STAR','voice fallback honest','one-tap type-or-speak help'),
  t('browser-cc','Browser Command Center','research','web','WIRED','STAR','pinning is not connecting','pinned tabs, official links'),
  t('translation','Translation','research','web','STRUCTURED','ISSACHAR','accent never faked','translate text, label source'),
  t('scheduling','Scheduling / Calendar','ops','device','NOT_CONNECTED','REUBEN','private calendar','prepare reminders, owner connects'),
  t('maps-gps','Maps / GPS / Town Intel','geo','web','WIRED','GAD','no tracking people','place info, public cameras only'),
  t('weather','Weather / Environment','geo','web','WIRED','NAPHTALI','stale labelled','timestamped forecasts/alerts'),
  t('spawn','Spawn / World Building','ops','local-compute','STRUCTURED','JOSEPH','game only','spawn catalog, GAME_ONLY'),
  t('aggregator','Aggregator Prepare','finance-prepare','aggregator','STRUCTURED','JUDAH','execution DISABLED','compare routes, owner signs'),
  t('bridge','Bridge Prepare','finance-prepare','bridge','STRUCTURED','JUDAH','execution DISABLED','compare, owner signs'),
  t('lending','Lending Prepare','finance-prepare','lending','STRUCTURED','MANASSEH','liquidation risk','simulate only'),
  t('staking','Staking Prepare','finance-prepare','staking','STRUCTURED','MANASSEH','lockup risk','simulate only'),
  t('yield','Yield Prepare','finance-prepare','yield','STRUCTURED','MANASSEH','APR/APY labelled','simulate only'),
  t('derivatives','Derivatives Prepare','finance-prepare','derivatives','STRUCTURED','GAD','high risk','paper only'),
  t('nft-rwa','NFT / RWA Prepare','finance-prepare','nft','STRUCTURED','BENJAMIN','illiquid risk','research only'),
  t('backup','Backup / Recovery','ops','files','STRUCTURED','ASHER','private data','owner-approved saves'),
  t('monitoring','Monitoring / Health','ops','cloud-compute','STRUCTURED','URIEL','false alerts','health checks, NO_DATA honest'),
];
export function toolboxByCategory(c: ToolboxCategory): ToolboxTool[] {
  return TOOLBOX_TOOLS.filter((x) => x.category === c);
}
export function validateToolbox(): string[] {
  const errs: string[] = [];
  if (TOOLBOX_CAN_EXECUTE !== false) errs.push('CAN_EXECUTE must be false');
  const ids = new Set<string>();
  for (const x of TOOLBOX_TOOLS) {
    if (ids.has(x.id)) errs.push('duplicate ' + x.id);
    ids.add(x.id);
    if (!TOOLBOX_CATEGORIES.includes(x.category)) errs.push('bad category ' + x.id);
    if (x.category === 'finance-prepare' && x.permission !== 'PREPARE_ONLY')
      errs.push('finance must be PREPARE_ONLY ' + x.id);
    if (x.permission !== 'NOT_GRANTED' && x.permission !== 'PREPARE_ONLY')
      errs.push('bad permission ' + x.id);
  }
  for (const c of TOOLBOX_CATEGORIES)
    if (!toolboxByCategory(c).length) errs.push('empty category ' + c);
  return errs;
}
