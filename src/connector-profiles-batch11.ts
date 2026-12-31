/* MTI6 connector profiles batch 11 (2026-12-31, Daniel
 * proceed-despite-check, finish everything). Profiles sweep8
 * 121 only. Prior 2,465. Denominators separate: sweep total
 * 951. CATALOG/NOT_CONNECTED only, listing connects nothing,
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
import { CONNECTOR_PROFILES_SEED_BATCH } from './connector-profiles-seed-batch-20261231.ts';
import { PROVIDER_SWEEP8_20261231 } from './provider-sweep8-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH11_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch11CanExecute(): false { return false; }
export type Batch11CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'PAID'|'SELF_HOSTABLE'|'UNKNOWN';
export type Batch11State = 'CATALOG'|'NOT_CONNECTED';
export type Batch11Source = 'src/provider-sweep8-20261231.ts';
export interface ConnectorProfileBatch11 {
  id:string; name:string; category:string; hookupMethod:string;
  authClass:AuthClass; costClass:Batch11CostClass; rateLimit:string;
  state:Batch11State; fallbacks:string[]; source:Batch11Source;
  sourceClass:string; gateNote:string; canExecute:false;
}
const slug=(s:string):string=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=(s:string):string=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const PRIOR_ROWS=[...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,
 ...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,
 ...CONNECTOR_PROFILES_BATCH5,...CONNECTOR_PROFILES_BATCH6,
 ...CONNECTOR_PROFILES_BATCH7,...CONNECTOR_PROFILES_BATCH8,
 ...CONNECTOR_PROFILES_BATCH9,...CONNECTOR_PROFILES_BATCH10,
 ...CONNECTOR_PROFILES_SEED_BATCH];
const priorNames=new Set([...CONNECTOR_PROFILES.map(p=>norm(p.provider)),
 ...PRIOR_ROWS.map(p=>norm(p.name))]);
const seen=new Set<string>();
const fresh=(name:string):boolean=>{const n=norm(name);
 if(priorNames.has(n)||seen.has(n))return false; seen.add(n); return true;};
const SECTION_CATEGORY:Record<string,string>={
 'Agriculture/crops':'energy-environment','Food safety/recalls':'health',
 'Marine/fishing/tides':'maritime-aviation','Aviation/drones/airports':'maritime-aviation',
 'Rail/transit':'transport-mobility','Space/satellites':'space-earth',
 'Climate/disasters':'weather-climate','Water/rivers':'energy-environment',
 'Waste/recycling':'energy-environment','Air quality':'weather-climate',
 'Legal/courts':'government-open-data','Government benefits':'government-open-data',
 'Immigration/visas':'government-open-data','Patents/trademarks':'government-open-data',
 'Elections/voting':'government-open-data','Postal/tracking':'transport-mobility',
 'Telecom/phone':'communication-social','Internet speed/outages':'communication-social',
 'Cybersecurity/threat intel':'security-identity','Privacy/breach check':'security-identity',
 'Sports scores/stats':'sports-entertainment','Movies/TV':'sports-entertainment',
 'Books/comics/manga':'knowledge-education','Games':'sports-entertainment',
 'Travel/hotels/flights':'transport-mobility','Jobs/careers/salaries':'productivity-files',
 'Translation/dictionaries':'knowledge-education','Accessibility':'knowledge-education',
 'Pets/veterinary':'health','Plants/gardening':'energy-environment'};
const sweepRows:ConnectorProfileBatch11[]=PROVIDER_SWEEP8_20261231
 .filter(r=>fresh(r.name)).map(r=>({
  id:`batch11-sweep8-${slug(r.name)}`,name:r.name,
  category:SECTION_CATEGORY[r.section]??'knowledge-education',
  hookupMethod:r.hookupMethod,authClass:r.authClass,
  costClass:r.costClass as Batch11CostClass,rateLimit:'UNKNOWN',
  state:r.state,fallbacks:['NO_DATA'],
  source:'src/provider-sweep8-20261231.ts' as Batch11Source,
  sourceClass:r.section,
  gateNote:'Catalog profile only: sweep listing is not signup/connection/booking/purchase; personal/legal/health/immigration/benefits owner-only prepare/link-out. '+r.note,
  canExecute:false as const}));
export const CONNECTOR_PROFILES_BATCH11:ConnectorProfileBatch11[]=sweepRows;
export const BATCH11_SWEEP8_NAMES=PROVIDER_SWEEP8_20261231.length;
export const BATCH11_SKIPPED_DUPLICATES=
 BATCH11_SWEEP8_NAMES-sweepRows.length;
const COST_CLASSES=new Set<Batch11CostClass>(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','PAID','SELF_HOSTABLE','UNKNOWN']);
export function connectorProfilesBatch11Problems(rows:ConnectorProfileBatch11[]=CONNECTOR_PROFILES_BATCH11):string[]{
 const out:string[]=[];
 const categories=new Set(PROVIDER_CATEGORIES.map(c=>c.id));
 const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 const priorIds=new Set([...CONNECTOR_PROFILES,...PRIOR_ROWS].map(p=>p.id));
 const named=new Set(PROVIDER_SWEEP8_20261231.map(r=>norm(r.name)));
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
 if(connectorProfilesBatch11CanExecute()!==false)out.push('execution must stay DISABLED');
 return out;}
export function connectorProfilesBatch11Counts(rows:ConnectorProfileBatch11[]=CONNECTOR_PROFILES_BATCH11){
 const by=(k:(r:ConnectorProfileBatch11)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 const prior=CONNECTOR_PROFILES.length+PRIOR_ROWS.length;
 return{total:rows.length,priorProfiles:prior,combinedProfiles:prior+rows.length,
  sweepTotal:951,sweep8Names:BATCH11_SWEEP8_NAMES,
  skippedDuplicates:BATCH11_SKIPPED_DUPLICATES,
  hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,
  bySource:by(r=>r.source),byCategory:by(r=>r.category),
  bySourceClass:by(r=>r.sourceClass),
  byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),
  byState:by(r=>r.state),
  rateLimitUnknown:rows.filter(r=>r.rateLimit==='UNKNOWN').length};}
