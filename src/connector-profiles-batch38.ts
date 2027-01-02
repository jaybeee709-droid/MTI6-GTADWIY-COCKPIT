/* MTI6 connector profiles batch 38 (2027-01-02, Daniel
 * keep building). Profiles sweep35 120 only. Prior 5,772 (recount at a723213; base grew +50 since batch37
 * combined 5,722), combined 5,892. Denominators separate: sweep total 4,190.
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
import { CONNECTOR_PROFILES_BATCH16 } from './connector-profiles-batch16.ts';
import { CONNECTOR_PROFILES_BATCH17 } from './connector-profiles-batch17.ts';
import { CONNECTOR_PROFILES_BATCH18 } from './connector-profiles-batch18.ts';
import { CONNECTOR_PROFILES_BATCH19 } from './connector-profiles-batch19.ts';
import { CONNECTOR_PROFILES_BATCH20 } from './connector-profiles-batch20.ts';
import { CONNECTOR_PROFILES_BATCH21 } from './connector-profiles-batch21.ts';
import { CONNECTOR_PROFILES_BATCH22 } from './connector-profiles-batch22.ts';
import { CONNECTOR_PROFILES_BATCH23 } from './connector-profiles-batch23.ts';
import { CONNECTOR_PROFILES_BATCH24 } from './connector-profiles-batch24.ts';
import { CONNECTOR_PROFILES_BATCH25 } from './connector-profiles-batch25.ts';
import { CONNECTOR_PROFILES_BATCH26 } from './connector-profiles-batch26.ts';
import { CONNECTOR_PROFILES_BATCH27 } from './connector-profiles-batch27.ts';
import { CONNECTOR_PROFILES_BATCH28 } from './connector-profiles-batch28.ts';
import { CONNECTOR_PROFILES_BATCH29 } from './connector-profiles-batch29.ts';
import { CONNECTOR_PROFILES_BATCH30 } from './connector-profiles-batch30.ts';
import { CONNECTOR_PROFILES_BATCH31 } from './connector-profiles-batch31.ts';
import { CONNECTOR_PROFILES_BATCH32 } from './connector-profiles-batch32.ts';
import { CONNECTOR_PROFILES_BATCH33 } from './connector-profiles-batch33.ts';
import { CONNECTOR_PROFILES_BATCH34 } from './connector-profiles-batch34.ts';
import { CONNECTOR_PROFILES_BATCH35 } from './connector-profiles-batch35.ts';
import { CONNECTOR_PROFILES_BATCH36 } from './connector-profiles-batch36.ts';
import { CONNECTOR_PROFILES_BATCH37 } from './connector-profiles-batch37.ts';
import { PROVIDER_SWEEP35_20270102 } from './provider-sweep35-20270102.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH38_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch38CanExecute(): false { return false; }
export type Batch38CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'PAID'|'SELF_HOSTABLE'|'UNKNOWN';
export type Batch38State = 'CATALOG'|'NOT_CONNECTED';
export type Batch38Source = 'src/provider-sweep35-20270102.ts';
export interface ConnectorProfileBatch38 {
  id:string; name:string; category:string; hookupMethod:string;
  authClass:AuthClass; costClass:Batch38CostClass; rateLimit:string;
  state:Batch38State; fallbacks:string[]; source:Batch38Source;
  sourceClass:string; gateNote:string; canExecute:false;
}
const slug=(s:string):string=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=(s:string):string=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const PRIOR_ROWS=[...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,
 ...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,
 ...CONNECTOR_PROFILES_BATCH5,...CONNECTOR_PROFILES_BATCH6,
 ...CONNECTOR_PROFILES_BATCH7,...CONNECTOR_PROFILES_BATCH8,
 ...CONNECTOR_PROFILES_BATCH9,...CONNECTOR_PROFILES_BATCH10,
 ...CONNECTOR_PROFILES_BATCH11,...CONNECTOR_PROFILES_BATCH12,...CONNECTOR_PROFILES_BATCH13,...CONNECTOR_PROFILES_BATCH14,...CONNECTOR_PROFILES_BATCH15,...CONNECTOR_PROFILES_BATCH16,...CONNECTOR_PROFILES_BATCH17,...CONNECTOR_PROFILES_BATCH18,...CONNECTOR_PROFILES_BATCH19,...CONNECTOR_PROFILES_BATCH20,...CONNECTOR_PROFILES_BATCH21,...CONNECTOR_PROFILES_BATCH22,...CONNECTOR_PROFILES_BATCH23,...CONNECTOR_PROFILES_BATCH24,...CONNECTOR_PROFILES_BATCH25,...CONNECTOR_PROFILES_BATCH26,...CONNECTOR_PROFILES_BATCH27,...CONNECTOR_PROFILES_BATCH28,...CONNECTOR_PROFILES_BATCH29,...CONNECTOR_PROFILES_BATCH30,...CONNECTOR_PROFILES_BATCH31,...CONNECTOR_PROFILES_BATCH32,...CONNECTOR_PROFILES_BATCH33,...CONNECTOR_PROFILES_BATCH34,...CONNECTOR_PROFILES_BATCH35,...CONNECTOR_PROFILES_BATCH36,...CONNECTOR_PROFILES_BATCH37,
 ...CONNECTOR_PROFILES_SEED_BATCH];
const priorNames=new Set([...CONNECTOR_PROFILES.map(p=>norm(p.provider)),
 ...PRIOR_ROWS.map(p=>norm(p.name))]);
const seen=new Set<string>();
const fresh=(name:string):boolean=>{const n=norm(name);
 if(priorNames.has(n)||seen.has(n))return false; seen.add(n); return true;};
const SECTION_CATEGORY:Record<string,string>={
 'News/media publishing':'news-media','Music/audio production':'news-media',
 'Video/streaming infra':'news-media','Education/learning':'knowledge-education',
 'Health/wellness (owner-only)':'health','Finance/banking (owner-only)':'finance-markets',
 'Real estate/property':'commerce-selling','Transport/mobility':'transport-mobility',
 'Food/restaurant':'commerce-selling','Retail/ecommerce':'commerce-selling',
 'Weather/climate data':'weather-climate','Maps/geospatial':'maps-geo',
 'AI/ML platforms':'ai-ml','Developer tools':'code-dev',
 'Cloud/hosting infra':'code-dev','Data/analytics':'ai-ml',
 'Marketing/advertising':'commerce-selling','CRM/sales':'commerce-selling',
 'HR/payroll (owner-only)':'productivity-files','Accounting/tax (owner-only)':'finance-markets',
 'Sports/fitness data':'sports-entertainment','Science/research data':'knowledge-education',
 'Environment/conservation':'energy-environment','Construction/engineering':'commerce-selling',
 'Manufacturing/supply chain':'transport-mobility','Insurance (owner-only)':'finance-markets',
 'Nonprofit/fundraising':'government-open-data','Events/ticketing':'sports-entertainment',
 'Translation/language':'knowledge-education','Security/privacy tools':'security-identity'};
const sweepRows:ConnectorProfileBatch38[]=PROVIDER_SWEEP35_20270102
 .filter(r=>fresh(r.name)).map(r=>({
  id:`batch38-sweep35-${slug(r.name)}`,name:r.name,
  category:SECTION_CATEGORY[r.section]??'knowledge-education',
  hookupMethod:r.hookupMethod,authClass:r.authClass,
  costClass:r.costClass as Batch38CostClass,rateLimit:'UNKNOWN',
  state:r.state,fallbacks:['NO_DATA'],
  source:'src/provider-sweep35-20270102.ts' as Batch38Source,
  sourceClass:r.section,
  gateNote:'Catalog profile only: sweep listing is not signup/connection/booking/purchase; personal/health/financial/legal owner-only prepare/link-out. '+r.note,
  canExecute:false as const}));
export const CONNECTOR_PROFILES_BATCH38:ConnectorProfileBatch38[]=sweepRows;
export const BATCH38_SWEEP35_NAMES=PROVIDER_SWEEP35_20270102.length;
export const BATCH38_SKIPPED_DUPLICATES=
 BATCH38_SWEEP35_NAMES-sweepRows.length;
const COST_CLASSES=new Set<Batch38CostClass>(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','PAID','SELF_HOSTABLE','UNKNOWN']);
export function connectorProfilesBatch38Problems(rows:ConnectorProfileBatch38[]=CONNECTOR_PROFILES_BATCH38):string[]{
 const out:string[]=[];
 const categories=new Set(PROVIDER_CATEGORIES.map(c=>c.id));
 const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const priorIds=new Set([...CONNECTOR_PROFILES,...PRIOR_ROWS].map(p=>p.id));
 const named=new Set(PROVIDER_SWEEP35_20270102.map(r=>norm(r.name)));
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
 if(connectorProfilesBatch38CanExecute()!==false)out.push('execution must stay DISABLED');
 return out;}
export function connectorProfilesBatch38Counts(rows:ConnectorProfileBatch38[]=CONNECTOR_PROFILES_BATCH38){
 const by=(k:(r:ConnectorProfileBatch38)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 const prior=CONNECTOR_PROFILES.length+PRIOR_ROWS.length;
 return{total:rows.length,priorProfiles:prior,combinedProfiles:prior+rows.length,
  sweepTotal:4190,sweep35Names:BATCH38_SWEEP35_NAMES,
  skippedDuplicates:BATCH38_SKIPPED_DUPLICATES,
  hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,
  bySource:by(r=>r.source),byCategory:by(r=>r.category),
  bySourceClass:by(r=>r.sourceClass),
  byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),
  byState:by(r=>r.state),
  rateLimitUnknown:rows.filter(r=>r.rateLimit==='UNKNOWN').length};}
