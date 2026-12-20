// Cloud Operations / multi-cloud continuity foundation (owner Dec 19).
// SIMULATED + REGISTRY ONLY: no network, no accounts, no credentials,
// no external deployment. Truthful statuses: UNVERIFIED/NOT_CONNECTED/
// NO_DATA until evidence. $0-first, no card. CAN_EXECUTE=false.
export const CLOUD_CAN_EXECUTE = false as const;
export const CLOUD_AUTO_FAILOVER_LIVE = false as const; // sim only until owner drill
export type CloudStatus = 'LIVE'|'HEALTHY'|'DEGRADED'|'OFFLINE'|'BLOCKED'|'UNVERIFIED'|'NOT_CONNECTED'|'NO_DATA'|'CANDIDATE_ONLY'|'NOT_PROVISIONED'|'UNFUNDED';
export interface ProviderSlot {
  id: string; provider: string; slot: 1|2|null; layer: 'gateway'|'frontend'|'relay'|'reserve'|'vps'|'gpu';
  role: string; status: CloudStatus; verification: 'UNVERIFIED'; connection: 'NOT_CONNECTED';
  provisioning: 'NOT_PROVISIONED'|'BLOCKED'|'CANDIDATE_ONLY'; funding: 'UNKNOWN'|'UNFUNDED';
  health: 'NO_DATA'; usage: 'NO_DATA'; costUsd: null; cardRequired: 'UNKNOWN'|'YES';
  failoverOrder: number|null; risk: string; nextStep: string;
}
const base = { verification:'UNVERIFIED', connection:'NOT_CONNECTED', health:'NO_DATA', usage:'NO_DATA', costUsd:null, cardRequired:'UNKNOWN' } as const;
function slot(p: Partial<ProviderSlot> & Pick<ProviderSlot,'id'|'provider'|'layer'|'role'|'risk'|'nextStep'>): ProviderSlot {
  return { slot:null, status:'NOT_CONNECTED', provisioning:'NOT_PROVISIONED', funding:'UNKNOWN', failoverOrder:null, ...base, ...p } as ProviderSlot;
}
export const PROVIDER_REGISTRY: ProviderSlot[] = [
  slot({id:'cloudflare-1',provider:'Cloudflare',slot:1,layer:'gateway',role:'Primary API gateway',failoverOrder:1,risk:'Worker scaffolding reported live; full gateway unverified',nextStep:'Owner confirms account + Worker evidence'}),
  slot({id:'cloudflare-2',provider:'Cloudflare',slot:2,layer:'gateway',role:'Backup API gateway',failoverOrder:2,risk:'Backup not assumed operational; no auto DNS failover assumed',nextStep:'Owner confirms second account'}),
  slot({id:'netlify-1',provider:'Netlify',slot:1,layer:'frontend',role:'Primary Cockpit frontend',failoverOrder:1,risk:'Deploy Preview known; account inventory unverified here',nextStep:'Owner confirms account/site evidence'}),
  slot({id:'netlify-2',provider:'Netlify',slot:2,layer:'frontend',role:'Backup Cockpit frontend',failoverOrder:2,risk:'Backup not provisioned/verified',nextStep:'Owner confirms second account'}),
  slot({id:'railway-1',provider:'Railway',slot:1,layer:'relay',role:'Primary STAR/backend relay',failoverOrder:1,risk:'Deployment reported underway; function unverified',nextStep:'Health evidence from owner-approved check'}),
  slot({id:'railway-2',provider:'Railway',slot:2,layer:'relay',role:'Secondary backend relay',failoverOrder:2,risk:'Secondary not assumed operational',nextStep:'Owner confirms second account'}),
  slot({id:'render-1',provider:'Render',slot:1,layer:'reserve',role:'Reserve backend',status:'BLOCKED',provisioning:'BLOCKED',cardRequired:'YES',risk:'Card verification requested; no card added, no service created',nextStep:'Owner ruling only — $0-first/no-card holds'}),
  slot({id:'render-2',provider:'Render',slot:2,layer:'reserve',role:'Additional reserve',status:'BLOCKED',provisioning:'BLOCKED',risk:'Not provisioned',nextStep:'Owner confirms account existence'}),
  slot({id:'vps-evolution',provider:'Evolution Host',layer:'vps',role:'Sponsored VPS candidate (highest priority)',status:'CANDIDATE_ONLY',provisioning:'CANDIDATE_ONLY',risk:'Approval required; verify legitimacy/terms/card/ID',nextStep:'Official terms review, $0/no-card check'}),
  slot({id:'vps-euserv',provider:'EUserv',layer:'vps',role:'Free IPv6 container VPS candidate',status:'CANDIDATE_ONLY',provisioning:'CANDIDATE_ONLY',risk:'Limited resources, manual renewal, eligibility',nextStep:'Official terms review'}),
  slot({id:'vps-hax',provider:'Hax',layer:'vps',role:'Free IPv6 VPS candidate',status:'CANDIDATE_ONLY',provisioning:'CANDIDATE_ONLY',risk:'Limited availability, recurring renewal',nextStep:'Official terms review'}),
  slot({id:'vps-vpswala',provider:'VPSWala',layer:'vps',role:'Advertised free VPS candidate',status:'CANDIDATE_ONLY',provisioning:'CANDIDATE_ONLY',risk:'Trustworthiness/provisioning unverified',nextStep:'Independent verification before any signup'}),
  slot({id:'vps-gratisvps',provider:'GratisVPS',layer:'vps',role:'High-risk experimental candidate',status:'CANDIDATE_ONLY',provisioning:'CANDIDATE_ONLY',risk:'HIGH RISK — no sensitive credentials/production',nextStep:'Terms review; isolated experiments only if ruled'}),
  ...(['Shadow PC','RunPod','Vast.ai','Paperspace'] as const).map((provider) =>
    slot({id:`gpu-${provider.toLowerCase().replace(/[^a-z]+/g,'-')}`,provider,layer:'gpu',role:'Optional GPU compute',status:'UNFUNDED',funding:'UNFUNDED',risk:'UNCONNECTED/UNFUNDED/NOT_PROVISIONED; paid only with owner permission',nextStep:'Research only; CPU routing stays default'})),
];
export const EXCLUDED_GPU = [{ provider:'NVIDIA GeForce NOW', reason:'Gaming streaming — not a general-purpose VPS/compute' }] as const;
export const VPS_ONBOARDING_TEMPLATE = [
  'Official terms + $0/no-card eligibility','Owner creates account personally (never Muse)',
  'Plan/limits/reset date/card requirement recorded','Non-secret evidence + slot/profile/store state',
  'Minimal provision only after owner authorization','Health/usage from named source or NO_DATA',
  'Owner-approved manual failover drill','Promotion only with owner ruling',
] as const;
export function validateRegistry(reg = PROVIDER_REGISTRY): string[] {
  const e: string[] = []; const ids = new Set<string>();
  for (const s of reg) {
    if (ids.has(s.id)) e.push(`dup ${s.id}`); ids.add(s.id);
    if (s.connection !== 'NOT_CONNECTED' || s.verification !== 'UNVERIFIED') e.push(`${s.id} must stay unverified/not-connected until evidence`);
    if (s.usage !== 'NO_DATA' || s.costUsd !== null || s.health !== 'NO_DATA') e.push(`${s.id} usage/cost/health must be NO_DATA/null`);
    if ((s.layer === 'vps' || s.layer === 'gpu' || s.layer === 'reserve') && s.failoverOrder !== null) e.push(`${s.id} candidate/reserve must not be in failover chain`);
    if (s.layer === 'gpu' && s.funding !== 'UNFUNDED') e.push(`${s.id} GPU must stay UNFUNDED`);
  }
  if (reg.length !== 17) e.push(`registry must be 17 slots, got ${reg.length}`);
  if (reg.some((s) => /geforce/i.test(s.provider))) e.push('GeForce NOW excluded');
  if (CLOUD_CAN_EXECUTE !== false) e.push('CAN_EXECUTE false');
  return e;
}
export function continuitySummary(reg = PROVIDER_REGISTRY) {
  return { total: reg.length, connected: reg.filter(s=>s.connection!=='NOT_CONNECTED').length,
    verified: 0, provisioned: reg.filter(s=>s.provisioning==='PROVISIONED' as never).length,
    readiness: 'NOT_READY' as const, usage: 'NO_DATA' as const, autoFailoverLive: false, canExecute: false };
}
// ---- Simulated failover engine (pure, no network) ----
export interface BackendNode { id: string; priority: number; healthy: boolean; version: string; creditExhausted?: boolean; credential?: 'valid'|'invalid'|'expired'; }
export interface FailoverState { emergencyPaused: boolean; circuitOpen: Record<string, number>; audit: string[]; }
export const newFailoverState = (): FailoverState => ({ emergencyPaused:false, circuitOpen:{}, audit:[] });
export interface RouteRequest { id: string; idempotent: boolean; financial?: boolean; correlationId: string; expectedVersion?: string; authorized: boolean; }
export function routeSimulated(nodes: BackendNode[], req: RouteRequest, st: FailoverState, now = 0):
  { outcome:'ROUTED'|'HONEST_OUTAGE'|'PAUSED'|'DENIED'; backendId: string|null; attempts: string[]; audit: string[] } {
  const audit = [...st.audit]; const attempts: string[] = [];
  const log = (m: string) => audit.push(`${req.correlationId} ${m}`);
  if (!req.authorized) { log('DENIED unauthorized worker request'); return { outcome:'DENIED', backendId:null, attempts, audit }; }
  if (st.emergencyPaused) { log('PAUSED emergency pause'); return { outcome:'PAUSED', backendId:null, attempts, audit }; }
  for (const n of [...nodes].sort((a,b)=>a.priority-b.priority)) {
    attempts.push(n.id);
    if ((st.circuitOpen[n.id] ?? 0) > now) { log(`skip ${n.id} circuit-open`); continue; }
    if (n.credential && n.credential !== 'valid') { log(`skip ${n.id} credential ${n.credential}`); continue; }
    if (n.creditExhausted) { log(`skip ${n.id} credit exhausted`); continue; }
    if (req.expectedVersion && n.version !== req.expectedVersion) { log(`skip ${n.id} version ${n.version}!=${req.expectedVersion}`); continue; }
    if (!n.healthy) { log(`fail ${n.id} unhealthy/timeout`); if (!req.idempotent || req.financial) { log('no blind retry: non-idempotent/financial stops'); break; } continue; }
    log(`routed ${n.id}`); return { outcome:'ROUTED', backendId:n.id, attempts, audit };
  }
  log('HONEST_OUTAGE all backends unavailable'); return { outcome:'HONEST_OUTAGE', backendId:null, attempts, audit };
}
export function tripCircuit(st: FailoverState, id: string, until: number): FailoverState {
  return { ...st, circuitOpen:{ ...st.circuitOpen, [id]: until }, audit:[...st.audit, `circuit open ${id} until ${until}`] };
}
// ---- Durable task-state abstraction (identity != execution) ----
export type TaskState = 'QUEUED'|'AUTHORIZED'|'RUNNING'|'CHECKPOINTED'|'COMPLETED'|'FAILED'|'RETRY_PENDING'|'CANCELLED'|'PAUSED';
export interface DurableTask { id: string; principal: string; state: TaskState; workerId: string|null; checkpoint: string|null; heartbeatAt: number|null; attempts: number; idempotencyKey: string; }
const TRANSITIONS: Record<TaskState, TaskState[]> = {
  QUEUED:['AUTHORIZED','CANCELLED','PAUSED'], AUTHORIZED:['RUNNING','CANCELLED','PAUSED'],
  RUNNING:['CHECKPOINTED','COMPLETED','FAILED','PAUSED'], CHECKPOINTED:['RUNNING','COMPLETED','FAILED','PAUSED','CANCELLED'],
  FAILED:['RETRY_PENDING','CANCELLED'], RETRY_PENDING:['QUEUED','CANCELLED'], PAUSED:['QUEUED','CANCELLED'],
  COMPLETED:[], CANCELLED:[],
};
export function transitionTask(t: DurableTask, to: TaskState, workerId?: string): DurableTask {
  if (!TRANSITIONS[t.state].includes(to)) throw new Error(`illegal ${t.state}->${to}`);
  return { ...t, state: to, workerId: workerId ?? t.workerId, attempts: to==='RUNNING' ? t.attempts+1 : t.attempts };
}
export function recoverStaleTasks(tasks: DurableTask[], now: number, staleMs = 60000): DurableTask[] {
  // Worker crash: RUNNING with stale heartbeat -> CHECKPOINTED for reassignment, checkpoint preserved.
  return tasks.map((t) => t.state==='RUNNING' && (t.heartbeatAt===null || now-t.heartbeatAt>staleMs)
    ? { ...t, state:'CHECKPOINTED' as const, workerId:null } : t);
}
export function dedupeTasks(tasks: DurableTask[]): DurableTask[] {
  const seen = new Set<string>(); return tasks.filter((t) => seen.has(t.idempotencyKey) ? false : (seen.add(t.idempotencyKey), true));
}
export const CLOUD_PANELS = ['Provider Registry','Server Inventory','Active Relay','Backup Relays','Cloud Health','VPS Health','Worker Health','Failover Status','Credit Monitor','Resource Usage','Deployment Versions','Security Alerts','Recovery History','Emergency Controls'] as const;
export const COST_POLICY = { policy:'$0 FIRST', card:'NO CREDIT CARD', paidUpgrades:'OWNER APPROVAL ONLY', usageUnknown:'NO_DATA' } as const;

// ---- STAR Automatic Failover simulation (owner Dec 20 spec) ----
// Design: Netlify frontend -> Cloudflare API controller (sim) -> STAR
// command bus -> PRIMARY railway-1 / BACKUP railway-2 (existing registry
// slots only) -> mission queue -> persistent checkpoint recovery.
// NO EXTRA ACCOUNTS: redundancy comes from failover + resume, never from
// duplicate free accounts (provider terms / sleep / allowance limits).
// Render reserve stays BLOCKED (card) and out of the chain. SIMULATED
// ONLY: no network, no accounts created, no 24/7 claim, CAN_EXECUTE=false.
export const STAR_FAILOVER_NO_EXTRA_ACCOUNTS = true as const;
export const STAR_FAILOVER_STORAGE_KEY = 'mti6_star_failover_sim_v1' as const;
export const STAR_FAILOVER_CHAIN = [
  { id:'netlify-1', role:'Cockpit frontend', kind:'frontend' },
  { id:'cloudflare-1', role:'API controller (simulated health checks)', kind:'controller' },
  { id:'railway-1', role:'PRIMARY STAR backend', kind:'primary' },
  { id:'railway-2', role:'BACKUP STAR backend', kind:'backup' },
] as const;
export type SimNodeHealth = 'healthy'|'down'|'sleeping';
export interface StarMission {
  id: string; principal: string; title: string; steps: string[];
  stepIndex: number; completedSteps: string[]; state: TaskState;
  assignedNode: string|null; heartbeatAt: number|null; attempts: number;
  idempotencyKey: string; financial: boolean;
}
export interface StarFailoverSim {
  version: 1; paused: boolean; seq: number;
  health: Record<string, SimNodeHealth>; wakeAttempts: Record<string, number>;
  queue: StarMission[]; audit: string[]; lastOutcome: string;
}
export const newStarFailoverSim = (): StarFailoverSim => ({
  version:1, paused:false, seq:0,
  health:{ 'railway-1':'healthy', 'railway-2':'healthy' },
  wakeAttempts:{}, queue:[], audit:['STAR failover sim ready — SIMULATED, no extra accounts, auto-failover live OFF'],
  lastOutcome:'NO_DATA',
});
const auditTail = (a: string[]) => a.slice(-60);
export function enqueueStarMission(sim: StarFailoverSim, m: Omit<StarMission,'stepIndex'|'completedSteps'|'state'|'assignedNode'|'heartbeatAt'|'attempts'>): StarFailoverSim {
  if (sim.queue.some((q) => q.idempotencyKey === m.idempotencyKey))
    return { ...sim, audit:auditTail([...sim.audit, `duplicate mission ${m.id} ignored (idempotency ${m.idempotencyKey})`]) };
  const mission: StarMission = { ...m, stepIndex:0, completedSteps:[], state:'QUEUED', assignedNode:null, heartbeatAt:null, attempts:0 };
  return { ...sim, queue:[...sim.queue, mission], audit:auditTail([...sim.audit, `queued ${m.id} for ${m.principal}: ${m.title} (${m.steps.length} steps)`]) };
}
export function setSimNodeHealth(sim: StarFailoverSim, id: string, health: SimNodeHealth): StarFailoverSim {
  return { ...sim, health:{ ...sim.health, [id]:health },
    audit:auditTail([...sim.audit, `controller health check: ${id} -> ${health} (simulated)`]) };
}
// One controller tick: health-check, route via routeSimulated, run ONE
// checkpointed step. Primary failure mid-mission -> backup resumes at
// stepIndex; completedSteps are never re-run. All down/sleeping ->
// HONEST_OUTAGE, queue preserved, nothing fake-completed.
export function tickStarFailover(sim: StarFailoverSim, now = 0): StarFailoverSim {
  const audit = [...sim.audit]; const log = (s: string) => audit.push(s);
  if (sim.paused) { log('PAUSED emergency pause — queue preserved'); return { ...sim, audit:auditTail(audit), lastOutcome:'PAUSED' }; }
  const idx = sim.queue.findIndex((q) => ['QUEUED','AUTHORIZED','RUNNING','CHECKPOINTED'].includes(q.state));
  if (idx < 0) { log('queue empty — NO_DATA, nothing invented'); return { ...sim, audit:auditTail(audit), lastOutcome:'NO_DATA' }; }
  const mission = { ...sim.queue[idx], completedSteps:[...sim.queue[idx].completedSteps] };
  const health = { ...sim.health }; const wakeAttempts = { ...sim.wakeAttempts };
  // Sleeping backup: controller sends one wake request; it answers next tick.
  for (const id of ['railway-1','railway-2']) if (health[id] === 'sleeping') {
    wakeAttempts[id] = (wakeAttempts[id] ?? 0) + 1;
    log(`wake request -> ${id} (attempt ${wakeAttempts[id]}, simulated; sleeping services cannot coordinate instant failover)`);
  }
  const nodes: BackendNode[] = ['railway-1','railway-2'].map((id, i) => ({
    id, priority:i+1, healthy:health[id] === 'healthy', version:'sim-1',
  }));
  const routed = routeSimulated(nodes,
    { id:mission.id, idempotent:!mission.financial, financial:mission.financial,
      correlationId:mission.id, expectedVersion:'sim-1', authorized:true },
    { emergencyPaused:false, circuitOpen:{}, audit:[] }, now);
  audit.push(...routed.audit);
  const queue = sim.queue.map((q, i) => i === idx ? mission : q);
  if (routed.outcome !== 'ROUTED' || !routed.backendId) {
    mission.state = mission.stepIndex > 0 ? 'CHECKPOINTED' : 'QUEUED';
    mission.assignedNode = null;
    log(`HONEST_OUTAGE ${mission.id} preserved at checkpoint step ${mission.stepIndex}/${mission.steps.length} — no fake completion`);
    // A woken node comes up for the next tick.
    for (const id of ['railway-1','railway-2']) if (health[id] === 'sleeping') health[id] = 'healthy';
    return { ...sim, health, wakeAttempts, queue, audit:auditTail(audit), lastOutcome:'HONEST_OUTAGE', seq:sim.seq+1 };
  }
  const node = routed.backendId;
  if (mission.assignedNode && mission.assignedNode !== node)
    log(`FAILOVER ${mission.id}: ${mission.assignedNode} -> ${node}, resuming at step ${mission.stepIndex+1} (completed steps not re-run)`);
  mission.assignedNode = node; mission.heartbeatAt = now; mission.attempts += 1;
  const step = mission.steps[mission.stepIndex];
  if (step !== undefined && !mission.completedSteps.includes(step)) mission.completedSteps.push(step);
  mission.stepIndex += 1;
  mission.state = mission.stepIndex >= mission.steps.length ? 'COMPLETED' : 'CHECKPOINTED';
  log(`${node} ran ${mission.id} step ${mission.stepIndex}/${mission.steps.length}: ${step ?? 'done'} -> ${mission.state} (checkpoint saved)`);
  return { ...sim, health, wakeAttempts, queue, audit:auditTail(audit),
    lastOutcome: mission.state === 'COMPLETED' ? 'COMPLETED' : `ROUTED:${node}`, seq:sim.seq+1 };
}
// Persistent recovery: serialize/validate/rehydrate. RUNNING with stale
// heartbeat on reload -> CHECKPOINTED unassigned, checkpoint preserved.
export function serializeStarFailover(sim: StarFailoverSim): string { return JSON.stringify(sim); }
const TASK_STATES: TaskState[] = ['QUEUED','AUTHORIZED','RUNNING','CHECKPOINTED','COMPLETED','FAILED','RETRY_PENDING','CANCELLED','PAUSED'];
export function parseStarFailover(raw: string|null, now = 0): { sim: StarFailoverSim; dropped: number; recovered: number } {
  if (!raw) return { sim:newStarFailoverSim(), dropped:0, recovered:0 };
  try {
    const p = JSON.parse(raw) as Partial<StarFailoverSim>;
    if (p.version !== 1 || !Array.isArray(p.queue)) return { sim:newStarFailoverSim(), dropped:1, recovered:0 };
    let dropped = 0; let recovered = 0;
    const queue: StarMission[] = [];
    for (const q of p.queue as StarMission[]) {
      if (!q || typeof q.id !== 'string' || !Array.isArray(q.steps) || !TASK_STATES.includes(q.state)
        || typeof q.stepIndex !== 'number' || q.stepIndex < 0 || q.stepIndex > q.steps.length
        || typeof q.idempotencyKey !== 'string') { dropped += 1; continue; }
      const m: StarMission = { ...q, completedSteps:Array.isArray(q.completedSteps) ? q.completedSteps : [],
        assignedNode:q.assignedNode ?? null, heartbeatAt:q.heartbeatAt ?? null,
        attempts:q.attempts ?? 0, financial:q.financial === true };
      if (m.state === 'RUNNING' && (m.heartbeatAt === null || now - m.heartbeatAt > 60000)) {
        m.state = 'CHECKPOINTED'; m.assignedNode = null; recovered += 1;
      }
      queue.push(m);
    }
    const deduped = queue.filter((q, i) => queue.findIndex((x) => x.idempotencyKey === q.idempotencyKey) === i);
    dropped += queue.length - deduped.length;
    const health: Record<string, SimNodeHealth> = { 'railway-1':'healthy', 'railway-2':'healthy' };
    for (const id of Object.keys(health)) {
      const h = (p.health ?? {})[id]; if (h === 'healthy' || h === 'down' || h === 'sleeping') health[id] = h;
    }
    return { dropped, recovered, sim:{ version:1, paused:p.paused === true, seq:p.seq ?? 0, health,
      wakeAttempts:p.wakeAttempts ?? {}, queue:deduped.slice(-50),
      audit:auditTail(Array.isArray(p.audit) ? p.audit.filter((a) => typeof a === 'string') : []),
      lastOutcome:typeof p.lastOutcome === 'string' ? p.lastOutcome : 'NO_DATA' } };
  } catch { return { sim:newStarFailoverSim(), dropped:1, recovered:0 }; }
}
export interface SimStorage { getItem(k: string): string|null; setItem(k: string, v: string): void; }
export function loadStarFailover(storage: SimStorage|null, now = 0) {
  try { return parseStarFailover(storage?.getItem(STAR_FAILOVER_STORAGE_KEY) ?? null, now); }
  catch { return { sim:newStarFailoverSim(), dropped:0, recovered:0 }; }
}
export function saveStarFailover(storage: SimStorage|null, sim: StarFailoverSim): boolean {
  try { storage?.setItem(STAR_FAILOVER_STORAGE_KEY, serializeStarFailover(sim)); return storage !== null; }
  catch { return false; }
}
export function starFailoverSummary(sim: StarFailoverSim) {
  const by = (s: TaskState) => sim.queue.filter((q) => q.state === s).length;
  return { total:sim.queue.length, queued:by('QUEUED'), running:by('RUNNING'),
    checkpointed:by('CHECKPOINTED'), completed:by('COMPLETED'),
    primary:sim.health['railway-1'], backup:sim.health['railway-2'],
    accountsCreated:0, noExtraAccounts:true, autoFailoverLive:false, canExecute:false,
    readiness:'SIMULATED_ONLY' as const };
}
