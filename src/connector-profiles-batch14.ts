/* MTI6 connector profiles batch 14 (2027-01-01, Daniel
 * keep building). Profiles sweep11 120 only. Prior 2,825,
 * combined 2,945. Denominators separate: sweep total 1,310.
 * CATALOG/NOT_CONNECTED only, listing connects nothing,
 * rateLimit UNKNOWN, fallback NO_DATA, execution DISABLED. */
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
import { CONNECTOR_PROFILES_BATCH10 } from './connector-profiles-batch10.ts';
import { CONNECTOR_PROFILES_BATCH11 } from './connector-profiles-batch11.ts';
import { CONNECTOR_PROFILES_SEED_BATCH } from './connector-profiles-seed-batch-20261231.ts';
import { CONNECTOR_PROFILES_BATCH12 } from './connector-profiles-batch12.ts';
import { CONNECTOR_PROFILES_BATCH13 } from './connector-profiles-batch13.ts';
import { PROVIDER_SWEEP11_20270101 } from './provider-sweep11-20270101.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH14_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch14CanExecute(): false { return false; }
export type Batch14CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'PAID'|'SELF_HOSTABLE'|'UNKNOWN';
export type Batch14State = 'CATALOG'|'NOT_CONNECTED';
export type Batch14Source = 'src/provider-sweep11-20270101.ts';
export interface ConnectorProfileBatch14 {
  id:string; name:string; category:string; hookupMethod:string;
  authClass:AuthClass; costClass:Batch14CostClass; rateLimit:string;
  state:Batch14State; fallbacks:string[]; source:Batch14Source;
  sourceClass:string; gateNote:string; canExecute:false;
}
const slug=(s:string):string=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=(s:string):string=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const PRIOR_ROWS=[...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,
 ...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,
 ...CONNECTOR_PROFILES_BATCH5,...CONNECTOR_PROFILES_BATCH6,
 ...CONNECTOR_PROFILES_BATCH7,...CONNECTOR_PROFILES_BATCH8,
 ...CONNECTOR_PROFILES_BATCH9,...CONNECTOR_PROFILES_BATCH10,
 ...CONNECTOR_PROFILES_BATCH11,...CONNECTOR_PROFILES_BATCH12,...CONNECTOR_PROFILES_BATCH13,
 ...CONNECTOR_PROFILES_SEED_BATCH];
const priorNames=new Set([...CONNECTOR_PROFILES.map(p=>norm(p.provider)),
 ...PRIOR_ROWS.map(p=>norm(p.name))]);
const seen=new Set<string>();
const fresh=(name:string):boolean=>{const n=norm(name);
 if(priorNames.has(n)||seen.has(n))return false; seen.add(n); return true;};
const SECTION_CATEGORY:Record<string,string>={
 'Education/learning':'knowledge-education','Jobs/hiring':'commerce-selling',
 'Travel/booking':'commerce-selling','Food/restaurants':'commerce-selling',
 'Retail/ecommerce tools':'commerce-selling','Real estate/property':'commerce-selling',
 'Construction/engineering':'commerce-selling','Manufacturing/supply':'commerce-selling',
 'News/media':'news-media','Music/audio':'news-media',
 'Video/streaming':'news-media','Social/community':'communication-social',
 'Messaging/comms':'communication-social','Email/marketing':'communication-social',
 'Productivity/calendar':'productivity-files','Developer tools':'code-dev',
 'Cloud/hosting':'code-dev','Databases/data infra':'code-dev',
 'AI/ML platforms':'ai-ml','Maps/location':'maps-geo',
 'Weather/climate':'weather-climate','Finance/market data':'finance-markets',
 'Crypto data/tools':'crypto-chain','Sports/fitness':'sports-entertainment',
 'Games/entertainment':'sports-entertainment','Books/publishing':'knowledge-education',
 'Translation/language':'knowledge-education','Accessibility/inclusion':'knowledge-education',
 'Home/services':'commerce-selling','Automotive/transport':'transport-mobility'};
const sweepRows:ConnectorProfileBatch14[]=PROVIDER_SWEEP11_20270101
 .filter(r=>fresh(r.name)).map(r=>({
  id:`batch14-sweep11-${slug(r.name)}`,name:r.name,
  category:SECTION_CATEGORY[r.section]??'knowledge-education',
  hookupMethod:r.hookupMethod,authClass:r.authClass,
  costClass:r.costClass as Batch14CostClass,rateLimit:'UNKNOWN',
  state:r.state,fallbacks:['NO_DATA'],
  source:'src/provider-sweep11-20270101.ts' as Batch14Source,
  sourceClass:r.section,
  gateNote:'Catalog profile only: sweep listing is not signup/connection/booking/purchase; personal/health/financial/legal owner-only prepare/link-out. '+r.note,
  canExecute:false as const}));
export const CONNECTOR_PROFILES_BATCH14:ConnectorProfileBatch14[]=sweepRows;
export const BATCH14_SWEEP11_NAMES=PROVIDER_SWEEP11_20270101.length;
export const BATCH14_SKIPPED_DUPLICATES=
 BATCH14_SWEEP11_NAMES-sweepRows.length;
const COST_CLASSES=new Set<Batch14CostClass>(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','PAID','SELF_HOSTABLE','UNKNOWN']);
export function connectorProfilesBatch14Problems(rows:ConnectorProfileBatch14[]=CONNECTOR_PROFILES_BATCH14):string[]{
 const out:string[]=[];
 const categories=new Set(PROVIDER_CATEGORIES.map(c=>c.id));
 const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const priorIds=new Set([...CONNECTOR_PROFILES,...PRIOR_ROWS].map(p=>p.id));
 const named=new Set(PROVIDER_SWEEP11_20270101.map(r=>norm(r.name)));
 const ids=new Set<string>();const names=new Set<string>();
 for(const r of rows){
  const raw=r as unknown as Record<string,unknown>;
  for(const k of ['secret','secretValue','apiKey','token','password','envName'])
   if(k in raw)out.push(`${r.id}: forbidden secret field "${k}"`);
  if(ids.has(r.id))out.push(`dup-id:${r.id}`);ids.add(r.id);
  if(names.has(norm(r.name)))out.push(`dup-name:${r.name}`);names.add(norm(r.name));
  if(priorIds.has(r.id)||priorNames.has(norm(r.name)))out.push(`duplicates-prior-profile:${r.name}`);
  if(!named.has(norm(r.name)))out.push(`not-named-in-repo:${r.name}`);
  if(!categories.has(r.category))out.push(`category:${r.id}:${r.category}`);
  if(!hookups.has(r.hookupMethod))out.push(`hookup-not-in-113:${r.id}:${r.hookupMethod}`);
  if(!'ABCDEFG'.includes(r.authClass))out.push(`auth:${r.id}`);
  if(!COST_CLASSES.has(r.costClass))out.push(`cost:${r.id}:${r.costClass}`);
  if(r.rateLimit!=='UNKNOWN')out.push(`rateLimit-not-unknown:${r.id}`);
  if(r.state!=='CATALOG'&&r.state!=='NOT_CONNECTED')out.push(`state-not-honest:${r.id}:${r.state}`);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push(`fallback-not-no-data:${r.id}`);
  if(!r.gateNote)out.push(`gate:${r.id}`);
  if(r.canExecute!==false)out.push(`execute:${r.id}`);
 }
 if(connectorProfilesBatch14CanExecute()!==false)out.push('execution must stay DISABLED');
 return out;}
export function connectorProfilesBatch14Counts(rows:ConnectorProfileBatch14[]=CONNECTOR_PROFILES_BATCH14){
 const by=(k:(r:ConnectorProfileBatch14)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 const prior=CONNECTOR_PROFILES.length+PRIOR_ROWS.length;
 return{total:rows.length,priorProfiles:prior,combinedProfiles:prior+rows.length,
  sweepTotal:1310,sweep11Names:BATCH14_SWEEP11_NAMES,
  skippedDuplicates:BATCH14_SKIPPED_DUPLICATES,
  hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,
  bySource:by(r=>r.source),byCategory:by(r=>r.category),
  bySourceClass:by(r=>r.sourceClass),
  byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),
  byState:by(r=>r.state),
  rateLimitUnknown:rows.filter(r=>r.rateLimit==='UNKNOWN').length};}
