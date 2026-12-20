// Failover Starter (owner Dec 20) — built IN REPO, no external download.
// Gateway routing design + read-only status failover simulation.
// NOT deployed, no live providers, no accounts, no secrets, CAN_EXECUTE=false.
export const FAILOVER_STARTER_DEPLOYED = false as const;
export const FAILOVER_STARTER_CAN_EXECUTE = false as const;
export type GatewayTier = 'primary'|'secondary'|'tertiary';
export interface GatewayBackend { id:string; tier:GatewayTier; provider:string; role:string; status:'NOT_CONNECTED'|'BLOCKED'|'CANDIDATE_ONLY'; healthPath:string; auth:'PLACEHOLDER_OWNER_SETS_SECRET'; }
export const GATEWAY_BACKENDS: GatewayBackend[] = [
  { id:'railway-1', tier:'primary', provider:'Railway', role:'Primary STAR backend', status:'NOT_CONNECTED', healthPath:'/health', auth:'PLACEHOLDER_OWNER_SETS_SECRET' },
  { id:'railway-2', tier:'secondary', provider:'Railway', role:'Secondary STAR backend', status:'NOT_CONNECTED', healthPath:'/health', auth:'PLACEHOLDER_OWNER_SETS_SECRET' },
  { id:'render-1', tier:'tertiary', provider:'Render', role:'Reserve (BLOCKED card — out of live chain until owner ruling)', status:'BLOCKED', healthPath:'/health', auth:'PLACEHOLDER_OWNER_SETS_SECRET' },
];
export const GATEWAY_PACKAGE = [
  'failover-starter/gateway-worker.mjs — Cloudflare Worker gateway (read-only status routing, auth placeholder)',
  'failover-starter/sample-backend.mjs — sample /health + /status backend for local testing',
  'failover-starter/README.md — setup + security, owner deploys, secrets never in repo',
] as const;
export interface RecoveryScenario { id:string; title:string; trigger:string; gateway:string; truth:string; }
export const RECOVERY_SCENARIOS: RecoveryScenario[] = [
  { id:'A', title:'Primary offline', trigger:'Railway primary fails health', gateway:'Try secondary, then tertiary if eligible', truth:'Recovered only if a backend actually responds' },
  { id:'B', title:'Secondary sleeping', trigger:'Free service slept after inactivity', gateway:'Use primary; wake attempt on request', truth:'Sleeping cannot coordinate instant failover' },
  { id:'C', title:'All backends unavailable', trigger:'Every endpoint fails', gateway:'Return BACKEND UNAVAILABLE', truth:'Saved info only; no fake completion' },
  { id:'D', title:'Phone disconnects', trigger:'Device offline', gateway:'Cockpit recovers state on reconnect', truth:'Server missions need durable storage (not yet live)' },
  { id:'E', title:'Bot/worker crashes', trigger:'Stale heartbeat', gateway:'Checkpoint preserved, reassign eligible work', truth:'Mission recovery simulated; live needs queue+DB' },
  { id:'F', title:'Gateway unavailable', trigger:'Cloudflare gateway down', gateway:'Cockpit shows NOT_CONNECTED, local data only', truth:'No silent direct-to-backend bypass with secrets' },
  { id:'G', title:'Auth rejected', trigger:'Missing/invalid owner token', gateway:'401, no routing', truth:'Auth placeholder until owner sets secret in provider' },
  { id:'H', title:'Version mismatch', trigger:'Backend version != expected', gateway:'Skip mismatched backend', truth:'Never route to incompatible version' },
  { id:'I', title:'Emergency pause', trigger:'Owner pauses', gateway:'Stop new assignments, preserve queue', truth:'Completed external actions cannot be undone by pause' },
];
export const STAR_FAILOVER_CONTROLS = [
  { id:'auto-failover', label:'Auto Failover', state:'SIMULATED_ONLY' },
  { id:'primary', label:'Primary Server', state:'railway-1 NOT_CONNECTED' },
  { id:'backup', label:'Backup Server', state:'railway-2 NOT_CONNECTED' },
  { id:'recovery', label:'Recovery Mode', state:'CHECKPOINT_SIM' },
  { id:'worker-restart', label:'Worker Restart', state:'SIMULATED_ONLY' },
  { id:'monitor', label:'Connection Monitor', state:'NO_DATA until measured' },
  { id:'emergency-pause', label:'Emergency Pause', state:'OWNER_TAP' },
  { id:'history', label:'Recovery History', state:'DEVICE_AUDIT_LOG' },
] as const;
export type HealthResult = 'ok'|'down'|'sleeping'|'auth_rejected'|'version_mismatch';
export function routeGatewayStatus(health: Record<string,HealthResult>, opts:{authorized:boolean; paused:boolean}) {
  const attempts:string[] = [];
  if (!opts.authorized) return { outcome:'DENIED_401' as const, backendId:null, attempts };
  if (opts.paused) return { outcome:'PAUSED' as const, backendId:null, attempts };
  for (const b of GATEWAY_BACKENDS) {
    if (b.status==='BLOCKED') { attempts.push(`${b.id}:blocked-out-of-chain`); continue; }
    attempts.push(`${b.id}:${health[b.id]??'down'}`);
    if (health[b.id]==='ok') return { outcome:'ROUTED' as const, backendId:b.id, attempts };
  }
  return { outcome:'BACKEND_UNAVAILABLE' as const, backendId:null, attempts };
}
export function validateFailoverStarter(): string[] {
  const e:string[]=[];
  if (RECOVERY_SCENARIOS.length!==9) e.push('9 scenarios');
  if (GATEWAY_BACKENDS.length!==3) e.push('3 tiers');
  if (FAILOVER_STARTER_DEPLOYED!==false||FAILOVER_STARTER_CAN_EXECUTE!==false) e.push('not deployed, no execute');
  if (GATEWAY_BACKENDS.some(b=>b.auth!=='PLACEHOLDER_OWNER_SETS_SECRET')) e.push('auth placeholder only');
  return e;
}
