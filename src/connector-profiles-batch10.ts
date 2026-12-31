/* MTI6 connector profiles batch 10 (2026-12-31, Daniel
 * Proceed despite the check 4:40pm). Sweep7 133 + seed
 * remainder (137 unprofiled-by-name before, DEAD/OWNER
 * excluded). Prior 2,202. Denominators separate: 999 seed,
 * sweep total 830. CATALOG/NOT_CONNECTED only, listing
 * connects nothing, fallback NO_DATA, execution DISABLED. */
import { CONNECTOR_PROFILES, PROVIDER_CATEGORIES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { CONNECTOR_PROFILES_BATCH5 } from './connector-profiles-batch5.ts';
import { CONNECTOR_PROFILES_BATCH6 } from './connector-profiles-batch6.ts';
import { CONNECTOR_PROFILES_BATCH7 } from './connector-profiles-batch7.ts';
import { CONNECTOR_PROFILES_BATCH8 } from './connector-profiles-batch8.ts';
import { CONNECTOR_PROFILES_BATCH9 } from './connector-profiles-batch9.ts';
import { CONNECTOR_PROFILES_SEED_BATCH } from './connector-profiles-seed-batch-20261231.ts';
import { PROVIDER_REGISTRY_SEED, providerRegistryCounts, type Provider2100 } from './provider-registry-2100.ts';
import { PROVIDER_SWEEP7_20261231 } from './provider-sweep7-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH10_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch10CanExecute(): false { return false; }
export type Batch10CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'PAID'|'SELF_HOSTABLE'|'UNKNOWN';
export type Batch10State = 'CATALOG'|'NOT_CONNECTED';
export type Batch10Source = 'src/provider-registry-2100.ts'|'src/provider-sweep7-20261231.ts';
export interface ConnectorProfileBatch10 {
  id:string; name:string; category:string; hookupMethod:string;
  authClass:AuthClass; costClass:Batch10CostClass; rateLimit:string;
  state:Batch10State; fallbacks:string[]; source:Batch10Source;
  sourceClass:string; gateNote:string; canExecute:false;
}
const slug=(s:string):string=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=(s:string):string=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const PRIOR_ROWS=[...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,
 ...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,
 ...CONNECTOR_PROFILES_BATCH5,...CONNECTOR_PROFILES_BATCH6,
 ...CONNECTOR_PROFILES_BATCH7,...CONNECTOR_PROFILES_BATCH8,
 ...CONNECTOR_PROFILES_BATCH9,...CONNECTOR_PROFILES_SEED_BATCH];
const priorNames=new Set([...CONNECTOR_PROFILES.map(p=>norm(p.provider)),
 ...PRIOR_ROWS.map(p=>norm(p.name))]);
const seen=new Set<string>();
const fresh=(name:string):boolean=>{const n=norm(name);
 if(priorNames.has(n)||seen.has(n))return false; seen.add(n); return true;};
const PRIORITY:Record<string,number>={
 KEYLESS_VERIFIED:0, SELF_HOSTED_FREE:1, KEYLESS_CANDIDATE:2,
 FREE_REGISTRATION_CANDIDATE:3, FREE_REGISTRATION_KEY_STORED:4,
 FREE_ACCOUNT_EMBED:5, LOCAL_DEVICE:6, NEEDS_BRIDGE_OR_HUB:7,
 APPROVAL_GATED:8, UNKNOWN_TRIAGE:9};
const LANE_CATEGORY:Record<string,string>={
 'World Globe':'maps-geo','World Globe and geographic data':'maps-geo',
 'Crypto World':'crypto-chain','DeFi, swaps and routing (observe only)':'crypto-chain',
 'Blockchain RPC and node providers':'crypto-chain','Crypto market data':'crypto-chain',
 'Wallets, accounts and finance':'finance-markets',
 'Earnings':'commerce-selling','Earnings World and opportunities':'commerce-selling',
 'Guardian':'security-identity','Guardian, security and Angels':'security-identity',
 'Bots':'ai-ml','Angels':'ai-ml','AI intelligence and reasoning':'ai-ml',
 'Bot operations and workflow':'productivity-files',
 'Universal Connectors':'code-dev','Universal connection methods':'code-dev',
 'Platform infrastructure':'code-dev',
 'Traffic and road conditions':'transport-mobility',
 'Trains, subways and buses':'transport-mobility',
 'Aircraft tracking':'maritime-aviation','Ship and maritime tracking':'maritime-aviation',
 'Cameras and live video':'news-media','News, civic and public records':'news-media',
 'Weather and environment':'weather-climate',
 'Realistic avatars and expressions':'sports-entertainment',
 'Speech to text and text to speech':'communication-social',
 'Natural voice conversation':'communication-social',
 'Universal Search and knowledge':'knowledge-education',
 'Game world and character systems':'sports-entertainment',
 "Yahawah's World Game":'sports-entertainment',
 '3D cities, Free-Roam and Drone':'space-earth'};
const hookupFor=(p:Provider2100):string=>{
 const m=p.connectionMethod;
 if(/\bHLS\b/.test(m))return 'C:hls';
 if(/GTFS/i.test(m))return 'C:gtfs-realtime';
 if(/WMS|WMTS/i.test(m))return 'C:wms-wmts';
 if(/MQTT/i.test(m))return 'D:mqtt';
 if(/WebSocket/i.test(m))return 'D:websocket';
 if(/\bSSE\b|Server-Sent/i.test(m))return 'D:sse';
 if(/OAuth/i.test(m))return 'D:oauth2';
 if(/Bluetooth/i.test(m))return 'D:bluetooth';
 return 'D:rest-https';};
const authFor=(p:Provider2100):AuthClass=>
 p.freeAccess==='SELF_HOSTED_FREE'?'F'
 :p.freeAccess==='LOCAL_DEVICE'||p.freeAccess==='NEEDS_BRIDGE_OR_HUB'?'E'
 :p.freeAccess.startsWith('FREE_REGISTRATION')?'B'
 :p.freeAccess==='FREE_ACCOUNT_EMBED'?'C':'A';
const costFor=(p:Provider2100):Batch10CostClass=>
 p.freeAccess==='KEYLESS_VERIFIED'?'FREE_KEYLESS'
 :p.freeAccess==='SELF_HOSTED_FREE'?'SELF_HOSTABLE'
 :p.freeAccess.startsWith('FREE_REGISTRATION')?'FREE_KEY_REQUIRED'
 :'UNKNOWN';
const seedRows:ConnectorProfileBatch10[]=PROVIDER_REGISTRY_SEED
 .filter(p=>!priorNames.has(norm(p.name)))
 .filter(p=>p.freeAccess!=='DEAD_OR_SKIP'&&p.freeAccess!=='OWNER_RULING')
 .sort((a,b)=>(PRIORITY[a.freeAccess]-PRIORITY[b.freeAccess])
   ||a.name.localeCompare(b.name))
 .filter(p=>fresh(p.name)).map(p=>({
  id:`batch10-seed-${slug(p.name)}`,name:p.name,
  category:LANE_CATEGORY[p.lane]??'knowledge-education',
  hookupMethod:hookupFor(p),authClass:authFor(p),costClass:costFor(p),
  rateLimit:'UNKNOWN',
  state:(authFor(p)==='B'?'NOT_CONNECTED':'CATALOG') as Batch10State,
  fallbacks:['NO_DATA'],source:'src/provider-registry-2100.ts' as Batch10Source,
  sourceClass:p.freeAccess,
  gateNote:`Catalog profile only: seed row (${p.lane}; ${p.function}) is not connection/install; verify licence/limits, dated probe before any bright claim. Seed source: ${p.source}.`,
  canExecute:false as const}));
const SECTION_CATEGORY:Record<string,string>={
 'EV charging':'transport-mobility','Fuel prices':'transport-mobility',
 'Parking data':'transport-mobility','Tolls':'transport-mobility',
 'Bike/scooter share':'transport-mobility','Car specs/VIN':'transport-mobility',
 'Vehicle history':'transport-mobility','Traffic incidents':'transport-mobility',
 'Solar/rooftop':'energy-environment','Home energy':'energy-environment',
 'Smart home':'iot-device-wireless',
 'Contractors/home services':'commerce-selling','Moving/storage':'commerce-selling',
 'Tax data':'finance-markets','Mortgage/loan rates':'finance-markets',
 'Credit':'finance-markets','Bonds/treasuries':'finance-markets',
 'Commodities/metals':'finance-markets','Accounting/invoicing':'finance-markets',
 'Payroll/HR':'productivity-files','Company data':'finance-markets',
 'Shipping rates':'commerce-selling','Domains/hosting':'code-dev',
 'Wedding/events':'sports-entertainment','Childcare/eldercare':'health',
 'Funeral/memorial':'commerce-selling','Fitness/nutrition':'health',
 'Dating safety':'security-identity',
 'Textbooks/open courseware':'knowledge-education',
 'Flashcards/study':'knowledge-education','Calculators':'knowledge-education',
 'Math/science reference':'knowledge-education','Coding challenges':'code-dev',
 'Language learning':'knowledge-education','Music theory':'sports-entertainment',
 'Art/design tools':'sports-entertainment','Genealogy archives':'knowledge-education',
 'History timelines':'knowledge-education','Geography quizzes':'knowledge-education',
 'Birding/nature ID':'energy-environment','Rock/mineral':'space-earth',
 'Almanacs':'weather-climate','Health calculators':'health'};
const sweepRows:ConnectorProfileBatch10[]=PROVIDER_SWEEP7_20261231
 .filter(r=>fresh(r.name)).map(r=>({
  id:`batch10-sweep7-${slug(r.name)}`,name:r.name,
  category:SECTION_CATEGORY[r.section]??'knowledge-education',
  hookupMethod:r.hookupMethod,authClass:r.authClass,
  costClass:r.costClass as Batch10CostClass,rateLimit:r.rateLimit,
  state:r.state,fallbacks:['NO_DATA'],
  source:'src/provider-sweep7-20261231.ts' as Batch10Source,
  sourceClass:r.section,
  gateNote:'Catalog profile only: sweep listing is not signup/connection/booking/purchase; money/health/personal/smart-home-control owner-only prepare/link-out. '+r.note,
  canExecute:false as const}));
export const CONNECTOR_PROFILES_BATCH10:ConnectorProfileBatch10[]=
 [...seedRows,...sweepRows];
export const BATCH10_SWEEP7_NAMES=PROVIDER_SWEEP7_20261231.length;
export const BATCH10_SKIPPED_DUPLICATES=
 BATCH10_SWEEP7_NAMES-sweepRows.length;
const COST_CLASSES=new Set<Batch10CostClass>(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','PAID','SELF_HOSTABLE','UNKNOWN']);
export function connectorProfilesBatch10Problems(rows:ConnectorProfileBatch10[]=CONNECTOR_PROFILES_BATCH10):string[]{
 const out:string[]=[];
 const categories=new Set(PROVIDER_CATEGORIES.map(c=>c.id));
 const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 const priorIds=new Set([...CONNECTOR_PROFILES,...PRIOR_ROWS].map(p=>p.id));
 const named=new Set([...PROVIDER_REGISTRY_SEED,
  ...PROVIDER_SWEEP7_20261231].map(r=>norm(r.name)));
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){
  const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])
   if(k in raw)out.push(`${r.id}: forbidden secret field "${k}"`);
  if(ids.has(r.id))out.push(`dup-id:${r.id}`);ids.add(r.id);
  if(names.has(norm(r.name)))out.push(`dup-name:${r.name}`);names.add(norm(r.name));
  if(priorIds.has(r.id)||priorNames.has(norm(r.name)))out.push(`duplicates-prior-profile:${r.name}`);
  if(!named.has(norm(r.name)))out.push(`not-named-in-repo:${r.name}`);
  if(r.source==='src/provider-registry-2100.ts'&&
   (r.sourceClass==='DEAD_OR_SKIP'||r.sourceClass==='OWNER_RULING'))
   out.push(`excluded-class:${r.name}`);
  if(!categories.has(r.category))out.push(`category:${r.id}:${r.category}`);
  if(!hookups.has(r.hookupMethod))out.push(`hookup-not-in-113:${r.id}:${r.hookupMethod}`);
  if(!'ABCDEFG'.includes(r.authClass))out.push(`auth:${r.id}`);
  if(!COST_CLASSES.has(r.costClass))out.push(`cost:${r.id}:${r.costClass}`);
  if(!r.rateLimit)out.push(`rateLimit-empty:${r.id}`);
  if(r.state!=='CATALOG'&&r.state!=='NOT_CONNECTED')out.push(`state-not-honest:${r.id}:${r.state}`);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push(`fallback-not-no-data:${r.id}`);
  if(!r.gateNote)out.push(`gate:${r.id}`);
  if(r.canExecute!==false)out.push(`execute:${r.id}`);
 }
 if(connectorProfilesBatch10CanExecute()!==false)out.push('execution must stay DISABLED');
 return out;}
export function connectorProfilesBatch10Counts(rows:ConnectorProfileBatch10[]=CONNECTOR_PROFILES_BATCH10){
 const by=(k:(r:ConnectorProfileBatch10)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{}); 
 const prior=CONNECTOR_PROFILES.length+PRIOR_ROWS.length;
 const seed=providerRegistryCounts();
 const afterNames=new Set([...priorNames,...rows.map(r=>norm(r.name))]);
 const seedProfiledAfter=PROVIDER_REGISTRY_SEED
  .filter(p=>afterNames.has(norm(p.name))).length;
 const seedProfiledBefore=PROVIDER_REGISTRY_SEED
  .filter(p=>priorNames.has(norm(p.name))).length;
 return{total:rows.length,priorProfiles:prior,combinedProfiles:prior+rows.length,
  providerSeed:seed.seedUnique,seedShortfallTo2100:seed.shortfall,
  seedProfiledByNameBefore:seedProfiledBefore,
  seedUnprofiledByNameBefore:seed.seedUnique-seedProfiledBefore,
  seedProfiledByNameAfter:seedProfiledAfter,
  seedUnprofiledByNameAfter:seed.seedUnique-seedProfiledAfter,
  sweepTotal:830,sweep7Names:BATCH10_SWEEP7_NAMES,
  skippedDuplicates:BATCH10_SKIPPED_DUPLICATES,
  hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,
  bySource:by(r=>r.source),byCategory:by(r=>r.category),
  bySourceClass:by(r=>r.sourceClass),
  byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),
  byState:by(r=>r.state),
  rateLimitUnknown:rows.filter(r=>r.rateLimit.startsWith('UNKNOWN')).length};}
