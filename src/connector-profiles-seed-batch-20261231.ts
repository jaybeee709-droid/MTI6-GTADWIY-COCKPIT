/* MTI6 connector profiles SEED batch (2026-12-31, Daniel:
 * keep going, complete everything). SEED AUDIT: the 999 seed
 * IS enumerable in-repo — PROVIDER_REGISTRY_SEED in
 * src/provider-registry-2100.ts, computed from keyless-420 +
 * master registry + proper census + world cameras +
 * social/live + wireless + verified additions; seedUnique
 * derives 999, shortfall 1,101 to the 2,100 target.
 * HONEST DENOMINATOR CORRECTION: batches 4-6 recorded
 * 418 profiled-from-seed / 581 unprofiled. Name-matching the
 * seed against seed14+batch1-6 (985 prior profiles) gives
 * 412 profiled-in-seed / 587 unprofiled-by-name; the 6 gap is
 * variant-name profiles (near-duplicates profiled under a
 * different name), never double-counted here. This batch
 * profiles the next 150 unprofiled-by-name seed rows,
 * triage-priority order (KEYLESS_VERIFIED, then
 * SELF_HOSTED_FREE, then the rest), alphabetical within
 * class, DEAD_OR_SKIP + OWNER_RULING excluded. After this
 * batch: 562 seed profiled-by-name, 437 seed rows still
 * unprofiled-by-name. Known-provider denominator unchanged
 * (seed rows were already known). CATALOG/NOT_CONNECTED
 * only; listing connects/installs nothing. Fallback ends
 * NO_DATA, execution DISABLED. */
import { CONNECTOR_PROFILES, PROVIDER_CATEGORIES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { CONNECTOR_PROFILES_BATCH5 } from './connector-profiles-batch5.ts';
import { CONNECTOR_PROFILES_BATCH6 } from './connector-profiles-batch6.ts';
import { PROVIDER_REGISTRY_SEED, providerRegistryCounts, type Provider2100 } from './provider-registry-2100.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_SEED_BATCH_EXECUTION = 'DISABLED' as const;
export function connectorProfilesSeedBatchCanExecute(): false { return false; }
export type SeedBatchCostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'PAID'|'SELF_HOSTABLE'|'UNKNOWN';
export type SeedBatchState = 'CATALOG'|'NOT_CONNECTED';
export interface ConnectorProfileSeedBatch {
  id:string; name:string; category:string; hookupMethod:string;
  authClass:AuthClass; costClass:SeedBatchCostClass; rateLimit:string;
  state:SeedBatchState; fallbacks:string[];
  source:'src/provider-registry-2100.ts';
  sourceClass:string; gateNote:string; canExecute:false;
}
const slug=(s:string):string=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=(s:string):string=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();

const priorNames=new Set([
 ...CONNECTOR_PROFILES.map(p=>norm(p.provider)),
 ...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH5.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH6.map(p=>norm(p.name))]);

export const SEED_UNPROFILED_BY_NAME: Provider2100[] =
 PROVIDER_REGISTRY_SEED.filter(p=>!priorNames.has(norm(p.name)));
export const SEED_PROFILED_BY_NAME_BEFORE =
 PROVIDER_REGISTRY_SEED.length - SEED_UNPROFILED_BY_NAME.length;

const PRIORITY:Record<string,number>={
 KEYLESS_VERIFIED:0, SELF_HOSTED_FREE:1, KEYLESS_CANDIDATE:2,
 FREE_REGISTRATION_CANDIDATE:3, FREE_REGISTRATION_KEY_STORED:4,
 FREE_ACCOUNT_EMBED:5, LOCAL_DEVICE:6, NEEDS_BRIDGE_OR_HUB:7,
 APPROVAL_GATED:8, UNKNOWN_TRIAGE:9};
const eligible=SEED_UNPROFILED_BY_NAME
 .filter(p=>p.freeAccess!=='DEAD_OR_SKIP'&&p.freeAccess!=='OWNER_RULING')
 .sort((a,b)=>(PRIORITY[a.freeAccess]-PRIORITY[b.freeAccess])
   ||a.name.localeCompare(b.name));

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
const costFor=(p:Provider2100):SeedBatchCostClass=>
 p.freeAccess==='KEYLESS_VERIFIED'?'FREE_KEYLESS'
 :p.freeAccess==='SELF_HOSTED_FREE'?'SELF_HOSTABLE'
 :p.freeAccess.startsWith('FREE_REGISTRATION')?'FREE_KEY_REQUIRED'
 :'UNKNOWN';

export const CONNECTOR_PROFILES_SEED_BATCH:ConnectorProfileSeedBatch[]=
 eligible.slice(0,150).map(p=>({
  id:`seedbatch-${slug(p.name)}`,name:p.name,
  category:LANE_CATEGORY[p.lane]??'knowledge-education',
  hookupMethod:hookupFor(p),authClass:authFor(p),costClass:costFor(p),
  rateLimit:'UNKNOWN',
  state:(authFor(p)==='B'?'NOT_CONNECTED':'CATALOG') as SeedBatchState,
  fallbacks:['NO_DATA'],source:'src/provider-registry-2100.ts',
  sourceClass:p.freeAccess,
  gateNote:`Catalog profile only: seed row (${p.lane}; ${p.function}) is not connection/install; verify licence/limits, dated probe before any bright claim. Seed source: ${p.source}.`,
  canExecute:false}));

const COST_CLASSES=new Set<SeedBatchCostClass>(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','PAID','SELF_HOSTABLE','UNKNOWN']);
export function connectorProfilesSeedBatchProblems(rows:ConnectorProfileSeedBatch[]=CONNECTOR_PROFILES_SEED_BATCH):string[]{
 const out:string[]=[];
 if(rows.length!==150)out.push(`seedbatch:${rows.length}!=150`);
 const categories=new Set(PROVIDER_CATEGORIES.map(c=>c.id));
 const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 const priorIds=new Set([...CONNECTOR_PROFILES,...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,...CONNECTOR_PROFILES_BATCH5,...CONNECTOR_PROFILES_BATCH6].map(p=>p.id));
 const seedNames=new Set(PROVIDER_REGISTRY_SEED.map(p=>norm(p.name)));
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){
  const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])
   if(k in raw)out.push(`${r.id}: forbidden secret field "${k}"`);
  if(ids.has(r.id))out.push(`dup-id:${r.id}`);ids.add(r.id);
  if(names.has(norm(r.name)))out.push(`dup-name:${r.name}`);names.add(norm(r.name));
  if(priorIds.has(r.id)||priorNames.has(norm(r.name)))out.push(`duplicates-prior-profile:${r.name}`);
  if(!seedNames.has(norm(r.name)))out.push(`not-in-seed:${r.name}`);
  if(r.sourceClass==='DEAD_OR_SKIP'||r.sourceClass==='OWNER_RULING')out.push(`excluded-class:${r.name}`);
  if(!categories.has(r.category))out.push(`category:${r.id}:${r.category}`);
  if(!hookups.has(r.hookupMethod))out.push(`hookup-not-in-113:${r.id}:${r.hookupMethod}`);
  if(!'ABCDEFG'.includes(r.authClass))out.push(`auth:${r.id}`);
  if(!COST_CLASSES.has(r.costClass))out.push(`cost:${r.id}:${r.costClass}`);
  if(r.rateLimit!=='UNKNOWN')out.push(`rateLimit-invented:${r.id}`);
  if(r.state!=='CATALOG'&&r.state!=='NOT_CONNECTED')out.push(`state-not-honest:${r.id}:${r.state}`);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push(`fallback-not-no-data:${r.id}`);
  if(!r.gateNote)out.push(`gate:${r.id}`);
  if(r.canExecute!==false)out.push(`execute:${r.id}`);
 }
 if(connectorProfilesSeedBatchCanExecute()!==false)out.push('execution must stay DISABLED');
 return out;}
export function connectorProfilesSeedBatchCounts(rows:ConnectorProfileSeedBatch[]=CONNECTOR_PROFILES_SEED_BATCH){
 const by=(k:(r:ConnectorProfileSeedBatch)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{}); 
 const prior=CONNECTOR_PROFILES.length+CONNECTOR_PROFILES_BATCH1.length+CONNECTOR_PROFILES_BATCH2.length+CONNECTOR_PROFILES_BATCH3.length+CONNECTOR_PROFILES_BATCH4.length+CONNECTOR_PROFILES_BATCH5.length+CONNECTOR_PROFILES_BATCH6.length;
 const seed=providerRegistryCounts();
 return{total:rows.length,priorProfiles:prior,combinedProfiles:prior+rows.length,
  providerSeed:seed.seedUnique,seedShortfallTo2100:seed.shortfall,
  seedProfiledByNameBefore:SEED_PROFILED_BY_NAME_BEFORE,
  seedUnprofiledByNameBefore:SEED_UNPROFILED_BY_NAME.length,
  seedProfiledByNameAfter:SEED_PROFILED_BY_NAME_BEFORE+rows.length,
  seedUnprofiledByNameAfter:SEED_UNPROFILED_BY_NAME.length-rows.length,
  recordedClaimBefore:'418 profiled / 581 unprofiled (batches 4-6); name-match audit 412 / 587, gap 6 variant-name profiles',
  hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,
  bySourceClass:by(r=>r.sourceClass),byCategory:by(r=>r.category),
  byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),
  byState:by(r=>r.state),byHookup:by(r=>r.hookupMethod),
  rateLimitUnknown:rows.filter(r=>r.rateLimit==='UNKNOWN').length};}
