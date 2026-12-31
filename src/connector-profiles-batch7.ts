/* MTI6 connector profiles batch 7 (2026-12-31, Daniel: keep
 * going, complete everything). Profiles sweep4 (139) not
 * already profiled. Dedupe by normalized name vs
 * seed14+batch1-6 (985 prior) and within.
 * Denominators separate: 999 seed unchanged (418 profiled,
 * 581 unprofiled); known 1705 already includes sweep4, so
 * profiling adds 0 known. CATALOG/NOT_CONNECTED only.
 * Fallback NO_DATA, execution DISABLED. */
import { CONNECTOR_PROFILES, PROVIDER_CATEGORIES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { CONNECTOR_PROFILES_BATCH5 } from './connector-profiles-batch5.ts';
import { CONNECTOR_PROFILES_BATCH6 } from './connector-profiles-batch6.ts';
import { PROVIDER_SWEEP4_20261231 } from './provider-sweep4-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH7_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch7CanExecute(): false { return false; }
export type Batch7CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'PAID'|'SELF_HOSTABLE'|'UNKNOWN';
export type Batch7State = 'CATALOG'|'NOT_CONNECTED';
export type Batch7Source = 'src/provider-sweep4-20261231.ts';
export interface ConnectorProfileBatch7 {
  id:string; name:string; category:string; hookupMethod:string;
  authClass:AuthClass; costClass:Batch7CostClass; rateLimit:string;
  state:Batch7State; fallbacks:string[]; source:Batch7Source;
  sourceClass:string; gateNote:string; canExecute:false;
}
const slug=(s:string):string=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=(s:string):string=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const SECTION_CATEGORY:Record<string,string>={
 'Legal/court':'government-open-data','Patents/IP':'government-open-data',
 'Trademarks':'government-open-data','Insurance data':'finance-markets',
 'Demographics':'government-open-data','Elections':'government-open-data',
 'Charities':'government-open-data','Weather stations personal':'weather-climate',
 'Air quality':'energy-environment','Water':'energy-environment',
 'Forests':'energy-environment','Fisheries':'energy-environment',
 'Mining':'energy-environment','Construction':'commerce-selling',
 'Logistics/freight':'transport-mobility','Emergency/disaster':'government-open-data',
 'Museums/libraries/archives':'knowledge-education','Music/film/books':'news-media',
 'Recipes/food':'knowledge-education','Pets/animals':'knowledge-education',
 'Plants':'knowledge-education','Astronomy':'space-earth',
 'Chemistry/biology':'knowledge-education','Linguistics':'knowledge-education',
 'Accessibility':'knowledge-education'};
const priorNames=new Set([
 ...CONNECTOR_PROFILES.map(p=>norm(p.provider)),
 ...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH5.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH6.map(p=>norm(p.name))]);
const seen=new Set<string>();
const fresh=(name:string):boolean=>{const n=norm(name);
 if(priorNames.has(n)||seen.has(n))return false; seen.add(n); return true;};
export const CONNECTOR_PROFILES_BATCH7:ConnectorProfileBatch7[]=
 PROVIDER_SWEEP4_20261231.filter(r=>fresh(r.name)).map(r=>({
  id:`batch7-${slug(r.name)}`,name:r.name,
  category:SECTION_CATEGORY[r.section]??'knowledge-education',
  hookupMethod:r.hookupMethod,authClass:r.authClass,
  costClass:r.costClass as Batch7CostClass,rateLimit:r.rateLimit,
  state:r.state,fallbacks:['NO_DATA'],
  source:'src/provider-sweep4-20261231.ts',sourceClass:r.section,
  gateNote:'Catalog profile only: sweep listing is not connection; dated probe before any bright claim. '+r.note,
  canExecute:false}));
export const BATCH7_SKIPPED_DUPLICATES=
 PROVIDER_SWEEP4_20261231.length-CONNECTOR_PROFILES_BATCH7.length;
const COST_CLASSES=new Set<Batch7CostClass>(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','PAID','SELF_HOSTABLE','UNKNOWN']);
export function connectorProfilesBatch7Problems(rows:ConnectorProfileBatch7[]=CONNECTOR_PROFILES_BATCH7):string[]{
 const out:string[]=[];
 const categories=new Set(PROVIDER_CATEGORIES.map(c=>c.id));
 const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 const priorIds=new Set([...CONNECTOR_PROFILES,...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,...CONNECTOR_PROFILES_BATCH5,...CONNECTOR_PROFILES_BATCH6].map(p=>p.id));
 const named=new Set(PROVIDER_SWEEP4_20261231.map(r=>norm(r.name)));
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
  if(!r.rateLimit)out.push(`rateLimit-empty:${r.id}`);
  if(r.state!=='CATALOG'&&r.state!=='NOT_CONNECTED')out.push(`state-not-honest:${r.id}:${r.state}`);
  if(r.fallbacks[r.fallbacks.length-1]!=='NO_DATA')out.push(`fallback-not-no-data:${r.id}`);
  if(!r.gateNote)out.push(`gate:${r.id}`);
  if(r.canExecute!==false)out.push(`execute:${r.id}`);
 }
 if(connectorProfilesBatch7CanExecute()!==false)out.push('execution must stay DISABLED');
 return out;}
export function connectorProfilesBatch7Counts(rows:ConnectorProfileBatch7[]=CONNECTOR_PROFILES_BATCH7){
 const by=(k:(r:ConnectorProfileBatch7)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 const prior=CONNECTOR_PROFILES.length+CONNECTOR_PROFILES_BATCH1.length+CONNECTOR_PROFILES_BATCH2.length+CONNECTOR_PROFILES_BATCH3.length+CONNECTOR_PROFILES_BATCH4.length+CONNECTOR_PROFILES_BATCH5.length+CONNECTOR_PROFILES_BATCH6.length;
 return{total:rows.length,priorProfiles:prior,combinedProfiles:prior+rows.length,
  providerSeed:999,profiledFromSeed:418,unprofiledSeed:581,
  knownProviders:1705,
  unprofiledKnown:1705-(prior+rows.length),
  skippedDuplicates:BATCH7_SKIPPED_DUPLICATES,
  hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,
  bySource:by(r=>r.source),byCategory:by(r=>r.category),
  bySection:by(r=>r.sourceClass),
  byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),
  byState:by(r=>r.state),
  rateLimitUnknown:rows.filter(r=>r.rateLimit.startsWith('UNKNOWN')).length};}
