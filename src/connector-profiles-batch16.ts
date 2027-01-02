/* MTI6 connector profiles batch 16 (2027-01-01, Daniel
 * keep building). Profiles sweep13 120 only. Prior 3,080 (registry +15 since batch15),
 * combined 3,200. Denominators separate: sweep total 1,550.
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
import { CONNECTOR_PROFILES_BATCH14 } from './connector-profiles-batch14.ts';
import { CONNECTOR_PROFILES_BATCH15 } from './connector-profiles-batch15.ts';
import { PROVIDER_SWEEP13_20270101 } from './provider-sweep13-20270101.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH16_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch16CanExecute(): false { return false; }
export type Batch16CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'PAID'|'SELF_HOSTABLE'|'UNKNOWN';
export type Batch16State = 'CATALOG'|'NOT_CONNECTED';
export type Batch16Source = 'src/provider-sweep13-20270101.ts';
export interface ConnectorProfileBatch16 {
  id:string; name:string; category:string; hookupMethod:string;
  authClass:AuthClass; costClass:Batch16CostClass; rateLimit:string;
  state:Batch16State; fallbacks:string[]; source:Batch16Source;
  sourceClass:string; gateNote:string; canExecute:false;
}
const slug=(s:string):string=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=(s:string):string=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const PRIOR_ROWS=[...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,
 ...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,
 ...CONNECTOR_PROFILES_BATCH5,...CONNECTOR_PROFILES_BATCH6,
 ...CONNECTOR_PROFILES_BATCH7,...CONNECTOR_PROFILES_BATCH8,
 ...CONNECTOR_PROFILES_BATCH9,...CONNECTOR_PROFILES_BATCH10,
 ...CONNECTOR_PROFILES_BATCH11,...CONNECTOR_PROFILES_BATCH12,...CONNECTOR_PROFILES_BATCH13,...CONNECTOR_PROFILES_BATCH14,...CONNECTOR_PROFILES_BATCH15,
 ...CONNECTOR_PROFILES_SEED_BATCH];
const priorNames=new Set([...CONNECTOR_PROFILES.map(p=>norm(p.provider)),
 ...PRIOR_ROWS.map(p=>norm(p.name))]);
const seen=new Set<string>();
const fresh=(name:string):boolean=>{const n=norm(name);
 if(priorNames.has(n)||seen.has(n))return false; seen.add(n); return true;};
const SECTION_CATEGORY:Record<string,string>={
 'PropTech/buildings':'commerce-selling','Construction tech':'commerce-selling',
 'Mining/metals':'energy-environment','Oil gas/energy trading':'energy-environment',
 'Ports/maritime':'maritime-aviation','Rail/transit tech':'transport-mobility',
 'Hospitality/hotels':'commerce-selling','Restaurants/food service':'commerce-selling',
 'Retail/commerce tech':'commerce-selling','Insurance/insurtech':'finance-markets',
 'Manufacturing/industrial':'iot-device-wireless','Procurement/supply chain':'commerce-selling',
 'HR/payroll':'commerce-selling','Accounting/tax':'finance-markets',
 'Marketing/adtech':'commerce-selling','Sales/CRM':'commerce-selling',
 'Customer support':'communication-social','Analytics/BI':'productivity-files',
 'Data engineering':'code-dev','DevOps/observability':'code-dev',
 'AI agents/voice':'ai-ml','Translation/localization':'ai-ml',
 'Maps/geospatial':'maps-geo','Weather/climate risk':'weather-climate',
 'Care navigation/health':'health','Mental health':'health',
 'Fitness/nutrition':'health','Education/credentials':'knowledge-education',
 'Media/publishing':'news-media','Sports data':'sports-entertainment'};
const sweepRows:ConnectorProfileBatch16[]=PROVIDER_SWEEP13_20270101
 .filter(r=>fresh(r.name)).map(r=>({
  id:`batch16-sweep13-${slug(r.name)}`,name:r.name,
  category:SECTION_CATEGORY[r.section]??'knowledge-education',
  hookupMethod:r.hookupMethod,authClass:r.authClass,
  costClass:r.costClass as Batch16CostClass,rateLimit:'UNKNOWN',
  state:r.state,fallbacks:['NO_DATA'],
  source:'src/provider-sweep13-20270101.ts' as Batch16Source,
  sourceClass:r.section,
  gateNote:'Catalog profile only: sweep listing is not signup/connection/booking/purchase; personal/health/financial/legal owner-only prepare/link-out. '+r.note,
  canExecute:false as const}));
export const CONNECTOR_PROFILES_BATCH16:ConnectorProfileBatch16[]=sweepRows;
export const BATCH16_SWEEP13_NAMES=PROVIDER_SWEEP13_20270101.length;
export const BATCH16_SKIPPED_DUPLICATES=
 BATCH16_SWEEP13_NAMES-sweepRows.length;
const COST_CLASSES=new Set<Batch16CostClass>(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','PAID','SELF_HOSTABLE','UNKNOWN']);
export function connectorProfilesBatch16Problems(rows:ConnectorProfileBatch16[]=CONNECTOR_PROFILES_BATCH16):string[]{
 const out:string[]=[];
 const categories=new Set(PROVIDER_CATEGORIES.map(c=>c.id));
 const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const priorIds=new Set([...CONNECTOR_PROFILES,...PRIOR_ROWS].map(p=>p.id));
 const named=new Set(PROVIDER_SWEEP13_20270101.map(r=>norm(r.name)));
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
 if(connectorProfilesBatch16CanExecute()!==false)out.push('execution must stay DISABLED');
 return out;}
export function connectorProfilesBatch16Counts(rows:ConnectorProfileBatch16[]=CONNECTOR_PROFILES_BATCH16){
 const by=(k:(r:ConnectorProfileBatch16)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 const prior=CONNECTOR_PROFILES.length+PRIOR_ROWS.length;
 return{total:rows.length,priorProfiles:prior,combinedProfiles:prior+rows.length,
  sweepTotal:1550,sweep13Names:BATCH16_SWEEP13_NAMES,
  skippedDuplicates:BATCH16_SKIPPED_DUPLICATES,
  hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,
  bySource:by(r=>r.source),byCategory:by(r=>r.category),
  bySourceClass:by(r=>r.sourceClass),
  byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),
  byState:by(r=>r.state),
  rateLimitUnknown:rows.filter(r=>r.rateLimit==='UNKNOWN').length};}
