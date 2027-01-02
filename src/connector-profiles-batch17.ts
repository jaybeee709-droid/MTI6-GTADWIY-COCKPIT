/* MTI6 connector profiles batch 17 (2027-01-01, Daniel
 * keep building). Profiles sweep14 120 only. Prior 3,200,
 * combined 3,320. Denominators separate: sweep total 1,670.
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
import { PROVIDER_SWEEP14_20270101 } from './provider-sweep14-20270101.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH17_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch17CanExecute(): false { return false; }
export type Batch17CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'PAID'|'SELF_HOSTABLE'|'UNKNOWN';
export type Batch17State = 'CATALOG'|'NOT_CONNECTED';
export type Batch17Source = 'src/provider-sweep14-20270101.ts';
export interface ConnectorProfileBatch17 {
  id:string; name:string; category:string; hookupMethod:string;
  authClass:AuthClass; costClass:Batch17CostClass; rateLimit:string;
  state:Batch17State; fallbacks:string[]; source:Batch17Source;
  sourceClass:string; gateNote:string; canExecute:false;
}
const slug=(s:string):string=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=(s:string):string=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const PRIOR_ROWS=[...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,
 ...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,
 ...CONNECTOR_PROFILES_BATCH5,...CONNECTOR_PROFILES_BATCH6,
 ...CONNECTOR_PROFILES_BATCH7,...CONNECTOR_PROFILES_BATCH8,
 ...CONNECTOR_PROFILES_BATCH9,...CONNECTOR_PROFILES_BATCH10,
 ...CONNECTOR_PROFILES_BATCH11,...CONNECTOR_PROFILES_BATCH12,...CONNECTOR_PROFILES_BATCH13,...CONNECTOR_PROFILES_BATCH14,...CONNECTOR_PROFILES_BATCH15,...CONNECTOR_PROFILES_BATCH16,
 ...CONNECTOR_PROFILES_SEED_BATCH];
const priorNames=new Set([...CONNECTOR_PROFILES.map(p=>norm(p.provider)),
 ...PRIOR_ROWS.map(p=>norm(p.name))]);
const seen=new Set<string>();
const fresh=(name:string):boolean=>{const n=norm(name);
 if(priorNames.has(n)||seen.has(n))return false; seen.add(n); return true;};
const SECTION_CATEGORY:Record<string,string>={
 'Legal/court tech':'government-open-data','Government/civic':'government-open-data',
 'Energy/utilities grid':'energy-environment','Water/waste':'energy-environment',
 'Agriculture/food production':'energy-environment','Aviation/airports':'maritime-aviation',
 'Space/satellite':'space-earth','Ocean/marine':'maritime-aviation',
 'Emergency/public safety':'government-open-data','Logistics/freight':'transport-mobility',
 'Cybersecurity':'security-identity','Identity/auth':'security-identity',
 'Payments/fintech infra':'finance-markets','Lending/credit':'finance-markets',
 'Wealth/investing':'finance-markets','Crypto custody/exchange infra':'crypto-chain',
 'Gaming/esports':'sports-entertainment','Creator economy':'communication-social',
 'Podcast/audio':'news-media','Stock media/design':'news-media',
 '3D/AR/VR':'iot-device-wireless','Robotics/automation':'iot-device-wireless',
 'IoT/smart home':'iot-device-wireless','Wearables/health devices':'health',
 'Genomics/biotech':'health','Pharma/clinical':'health',
 'Veterinary/pets':'health','Gardening/plants':'energy-environment',
 'Jobs/recruiting':'commerce-selling','Travel/booking':'commerce-selling'};
const sweepRows:ConnectorProfileBatch17[]=PROVIDER_SWEEP14_20270101
 .filter(r=>fresh(r.name)).map(r=>({
  id:`batch17-sweep14-${slug(r.name)}`,name:r.name,
  category:SECTION_CATEGORY[r.section]??'knowledge-education',
  hookupMethod:r.hookupMethod,authClass:r.authClass,
  costClass:r.costClass as Batch17CostClass,rateLimit:'UNKNOWN',
  state:r.state,fallbacks:['NO_DATA'],
  source:'src/provider-sweep14-20270101.ts' as Batch17Source,
  sourceClass:r.section,
  gateNote:'Catalog profile only: sweep listing is not signup/connection/booking/purchase; personal/health/financial/legal owner-only prepare/link-out. '+r.note,
  canExecute:false as const}));
export const CONNECTOR_PROFILES_BATCH17:ConnectorProfileBatch17[]=sweepRows;
export const BATCH17_SWEEP14_NAMES=PROVIDER_SWEEP14_20270101.length;
export const BATCH17_SKIPPED_DUPLICATES=
 BATCH17_SWEEP14_NAMES-sweepRows.length;
const COST_CLASSES=new Set<Batch17CostClass>(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','PAID','SELF_HOSTABLE','UNKNOWN']);
export function connectorProfilesBatch17Problems(rows:ConnectorProfileBatch17[]=CONNECTOR_PROFILES_BATCH17):string[]{
 const out:string[]=[];
 const categories=new Set(PROVIDER_CATEGORIES.map(c=>c.id));
 const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 if(HOOKUP_RUNTIME_ROWS.length!==113)out.push('hookups!=113');
 const priorIds=new Set([...CONNECTOR_PROFILES,...PRIOR_ROWS].map(p=>p.id));
 const named=new Set(PROVIDER_SWEEP14_20270101.map(r=>norm(r.name)));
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
 if(connectorProfilesBatch17CanExecute()!==false)out.push('execution must stay DISABLED');
 return out;}
export function connectorProfilesBatch17Counts(rows:ConnectorProfileBatch17[]=CONNECTOR_PROFILES_BATCH17){
 const by=(k:(r:ConnectorProfileBatch17)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 const prior=CONNECTOR_PROFILES.length+PRIOR_ROWS.length;
 return{total:rows.length,priorProfiles:prior,combinedProfiles:prior+rows.length,
  sweepTotal:1670,sweep14Names:BATCH17_SWEEP14_NAMES,
  skippedDuplicates:BATCH17_SKIPPED_DUPLICATES,
  hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,
  bySource:by(r=>r.source),byCategory:by(r=>r.category),
  bySourceClass:by(r=>r.sourceClass),
  byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),
  byState:by(r=>r.state),
  rateLimitUnknown:rows.filter(r=>r.rateLimit==='UNKNOWN').length};}
