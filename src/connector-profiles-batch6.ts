/* MTI6 connector profiles batch 6 (2026-12-31, Daniel: keep
 * going, complete everything). Profiles thin sweep3 (77) +
 * zero-hookup providers (79) not already profiled. Dedupe by
 * normalized name vs seed14+batch1-5 (832 prior) and within.
 * Denominators separate: 999 seed unchanged (418 profiled,
 * 581 unprofiled); known grows by new count only.
 * CATALOG/NOT_CONNECTED only (SELF_HOSTED deploy path maps
 * CATALOG, not running). Fallback NO_DATA, execution DISABLED. */
import { CONNECTOR_PROFILES, PROVIDER_CATEGORIES, type AuthClass } from './universal-connector-registry.ts';
import { CONNECTOR_PROFILES_BATCH1 } from './connector-profiles-batch1.ts';
import { CONNECTOR_PROFILES_BATCH2 } from './connector-profiles-batch2.ts';
import { CONNECTOR_PROFILES_BATCH3 } from './connector-profiles-batch3.ts';
import { CONNECTOR_PROFILES_BATCH4 } from './connector-profiles-batch4.ts';
import { CONNECTOR_PROFILES_BATCH5 } from './connector-profiles-batch5.ts';
import { PROVIDER_SWEEP3_THIN_20261231 } from './provider-sweep3-thin-20261231.ts';
import { ZERO_HOOKUP_PROVIDERS_20261231 } from './zero-hookup-providers-20261231.ts';
import { HOOKUP_RUNTIME_ROWS } from './hookup-categories-runtime.ts';

export const CONNECTOR_PROFILES_BATCH6_EXECUTION = 'DISABLED' as const;
export function connectorProfilesBatch6CanExecute(): false { return false; }
export type Batch6CostClass = 'FREE_KEYLESS'|'FREE_KEY_REQUIRED'|'FREE_OAUTH'|'FREE_WITH_LIMITS'|'FREE_WITH_ATTRIBUTION'|'FREEMIUM'|'PAID'|'SELF_HOSTABLE'|'UNKNOWN';
export type Batch6State = 'CATALOG'|'NOT_CONNECTED';
export type Batch6Source = 'src/provider-sweep3-thin-20261231.ts'|'src/zero-hookup-providers-20261231.ts';
export interface ConnectorProfileBatch6 {
  id:string; name:string; category:string; hookupMethod:string;
  authClass:AuthClass; costClass:Batch6CostClass; rateLimit:string;
  state:Batch6State; fallbacks:string[]; source:Batch6Source;
  sourceClass:string; gateNote:string; canExecute:false;
}
const slug=(s:string):string=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const norm=(s:string):string=>s.toLowerCase().replace(/\(.*?\)/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const SECTION_CATEGORY:Record<string,string>={
 'Crypto/DEX':'crypto-chain','Bots/brains':'ai-ml','Weather/earth':'weather-climate',
 'Health':'health','Sports-entertainment':'sports-entertainment',
 'Communication-social':'communication-social','Code-dev':'code-dev'};
const hookupCategory=(h:string):string=>{
 if(/wallet|lightning|eip|solana/.test(h))return 'crypto-chain';
 if(/ads-b|ais|aprs|nmea|can-bus|obd2|j1939/.test(h))return 'transport-mobility';
 if(/onvif|dash|airplay|chromecast|dlna|miracast|hdmi/.test(h))return 'news-media';
 if(/ldap|saml|kerberos|radius|webauthn|jwt|mtls|tor|i2p/.test(h))return 'security-identity';
 if(/caldav|carddav|webdav|smtp|imap|deltasync/.test(h))return 'productivity-files';
 if(/activitypub|nostr|matrix|xmpp|sip/.test(h))return 'communication-social';
 return 'iot-device-wireless';};
const priorNames=new Set([
 ...CONNECTOR_PROFILES.map(p=>norm(p.provider)),
 ...CONNECTOR_PROFILES_BATCH1.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH2.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH3.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH4.map(p=>norm(p.name)),
 ...CONNECTOR_PROFILES_BATCH5.map(p=>norm(p.name))]);
const seen=new Set<string>();
const fresh=(name:string):boolean=>{const n=norm(name);
 if(priorNames.has(n)||seen.has(n))return false; seen.add(n); return true;};
const thinProfiles:ConnectorProfileBatch6[]=
 PROVIDER_SWEEP3_THIN_20261231.filter(r=>fresh(r.name)).map(r=>({
  id:`batch6-${slug(r.name)}`,name:r.name,
  category:SECTION_CATEGORY[r.section]??'knowledge-education',
  hookupMethod:r.hookupMethod,authClass:r.authClass,
  costClass:r.costClass as Batch6CostClass,rateLimit:r.rateLimit,
  state:r.state,fallbacks:['NO_DATA'],
  source:'src/provider-sweep3-thin-20261231.ts',sourceClass:r.section,
  gateNote:'Catalog profile only: sweep listing is not connection; dated probe before any bright claim. '+r.note,
  canExecute:false}));
const zeroProfiles:ConnectorProfileBatch6[]=
 ZERO_HOOKUP_PROVIDERS_20261231.filter(r=>fresh(r.provider)).map(r=>({
  id:`batch6-${slug(r.provider)}`,name:r.provider,
  category:hookupCategory(r.hookup),hookupMethod:r.hookup,
  authClass:r.authClass as AuthClass,
  costClass:r.costClass as Batch6CostClass,rateLimit:'UNKNOWN',
  state:(r.state==='NOT_CONNECTED'?'NOT_CONNECTED':'CATALOG') as Batch6State,
  fallbacks:['NO_DATA'],source:'src/zero-hookup-providers-20261231.ts',
  sourceClass:r.state,
  gateNote:'Catalog profile only: zero-hookup provider not connected/installed; SELF_HOSTED means deploy path exists, not running. '+r.note,
  canExecute:false}));
export const CONNECTOR_PROFILES_BATCH6:ConnectorProfileBatch6[]=[...thinProfiles,...zeroProfiles];
export const BATCH6_SKIPPED_DUPLICATES=
 PROVIDER_SWEEP3_THIN_20261231.length+ZERO_HOOKUP_PROVIDERS_20261231.length-CONNECTOR_PROFILES_BATCH6.length;
const COST_CLASSES=new Set<Batch6CostClass>(['FREE_KEYLESS','FREE_KEY_REQUIRED','FREE_OAUTH','FREE_WITH_LIMITS','FREE_WITH_ATTRIBUTION','FREEMIUM','PAID','SELF_HOSTABLE','UNKNOWN']);
export function connectorProfilesBatch6Problems(rows:ConnectorProfileBatch6[]=CONNECTOR_PROFILES_BATCH6):string[]{
 const out:string[]=[];
 const categories=new Set(PROVIDER_CATEGORIES.map(c=>c.id));
 const hookups=new Set(HOOKUP_RUNTIME_ROWS.map(r=>r.key));
 const priorIds=new Set([...CONNECTOR_PROFILES,...CONNECTOR_PROFILES_BATCH1,...CONNECTOR_PROFILES_BATCH2,...CONNECTOR_PROFILES_BATCH3,...CONNECTOR_PROFILES_BATCH4,...CONNECTOR_PROFILES_BATCH5].map(p=>p.id));
 const named=new Set([...PROVIDER_SWEEP3_THIN_20261231.map(r=>norm(r.name)),...ZERO_HOOKUP_PROVIDERS_20261231.map(r=>norm(r.provider))]);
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
 if(connectorProfilesBatch6CanExecute()!==false)out.push('execution must stay DISABLED');
 return out;}
export function connectorProfilesBatch6Counts(rows:ConnectorProfileBatch6[]=CONNECTOR_PROFILES_BATCH6){
 const by=(k:(r:ConnectorProfileBatch6)=>string)=>rows.reduce<Record<string,number>>((m,r)=>{m[k(r)]=(m[k(r)]??0)+1;return m;},{});
 const prior=CONNECTOR_PROFILES.length+CONNECTOR_PROFILES_BATCH1.length+CONNECTOR_PROFILES_BATCH2.length+CONNECTOR_PROFILES_BATCH3.length+CONNECTOR_PROFILES_BATCH4.length+CONNECTOR_PROFILES_BATCH5.length;
 return{total:rows.length,priorProfiles:prior,combinedProfiles:prior+rows.length,
  providerSeed:999,profiledFromSeed:418,unprofiledSeed:581,
  knownProvidersBefore:1413,knownProviders:1413+rows.length,
  unprofiledKnown:1413+rows.length-(prior+rows.length),
  skippedDuplicates:BATCH6_SKIPPED_DUPLICATES,
  hookupMethodsUsed:new Set(rows.map(r=>r.hookupMethod)).size,
  bySource:by(r=>r.source),byCategory:by(r=>r.category),
  byAuthClass:by(r=>r.authClass),byCostClass:by(r=>r.costClass),
  byState:by(r=>r.state),
  rateLimitUnknown:rows.filter(r=>r.rateLimit==='UNKNOWN').length};}
