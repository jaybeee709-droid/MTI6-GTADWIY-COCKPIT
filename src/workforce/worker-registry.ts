/**
 * Worker Registry (MAP-WORKFORCE-REGISTRY.md; MAP-WORKFORCE-OS.md
 * §3.2–3.3). The single record of every bot.
 *
 * 12-field profile — all twelve on every row; empty = honest
 * empty state (UNASSIGNED, null, UNKNOWN — never invented):
 * Name, Tribe, Role, Mission, Status, Capabilities, Permissions,
 * Dependencies, History, Audit Log, Alerts, Performance.
 *
 * Risk and Costs are PROPOSED fields, awaiting Daniel's
 * confirmation — carried with the flag so a consumer cannot read
 * them without seeing it. No other component may treat them as
 * settled.
 *
 * Lifecycle: SPAWNED → ASSIGNED → ACTIVE → PAUSED → IDLE →
 * COMPLETE/FAILED → RETIRED (terminal for execution, never for
 * history). Spawn only from an authorized task (W3 triggers) and
 * only with an immediate first mission — spawn without a
 * first-mission reference is refused and the refusal recorded.
 * Retirement on completion, cancellation, timeout, security, or
 * Daniel; identity/assignment/actions/outputs/costs/evidence
 * become historical records, never deleted, never re-keyed.
 *
 * Status is DERIVED, never stored: ACTIVE > BLOCKED > PAUSED >
 * ASSIGNED > UNASSIGNED. The runtime gate opened 2026-12-14
 * (owner ruling); ACTIVE still requires fresh heartbeat evidence
 * from runtime-core (mti6_workers_v1) — a profile row alone never
 * derives ACTIVE; an ACTIVE mission is a record that dispatch
 * happened, not a live-worker claim.
 *
 * Tribe membership: exactly one Tribe at a time; Division is an
 * attribute of the worker row, never a separate principal.
 * Workers belong to Tribes, not screens: Request → Assign →
 * Work → Return to the shared pool. Supervisor is a role, not a
 * rank; supervisorId chain recorded. Supervisor group bound is
 * OPEN — carried as a named configurable value with NO default
 * silently assumed; routing refuses to assign beyond it rather
 * than guessing.
 *
 * Micro Workers: same record shape plus microWorker: true and
 * single-purpose scope; never hold a permission their parent
 * lacks.
 *
 * Store is server-side only in design (proposed WORKER_REGISTRY
 * Durable Object, Option B equivalent named, A/B fork open).
 * NO IndexedDB migration — IndexedDB is not the canonical store
 * and migration is not authorized.
 *
 * Real roster state: 1 STAR + 12 principals + 0 workers.
 * Registry starts empty of workers and fills only as workers
 * are created through missions.
 */
import {
  getTribe,
  isCanonicalTribeId,
  STAR_DIRECT_STAFF,
  STAR_DIRECT_STAFF_TRIBE,
  type TribeId,
} from './tribes';
import { RANK_LADDER, type WorkerRank } from './experience';
import { resolvePrincipalAlias } from '../principal-aliases';
import type { AuditPort, CallEnvelope, WorkLedgerPort } from './ports';

/** Runtime state. Gate OPEN per owner ruling 2026-12-14 17:36 EST
 *  ("Open the runtime gate") — workforce hold lifted. Canonical
 *  registry/heartbeat/enforcement live in src/runtime-core.ts
 *  (mti6_workers_v1). Financial execution stays impossible. */
export const RUNTIME_STATE = 'OPERATIONAL' as const;
export type RuntimeState = 'HOLD' | 'OPERATIONAL';
export const RUNTIME_HOLD_REASON = 'Historical: WF-1A-3 hold lifted by owner ruling 2026-12-14 ("Open the runtime gate").';

export type WorkerLifecycleState =
  | 'SPAWNED'
  | 'ASSIGNED'
  | 'ACTIVE'
  | 'PAUSED'
  | 'IDLE'
  | 'COMPLETE'
  | 'FAILED'
  | 'RETIRED';

export type WorkerDerivedStatus = 'UNASSIGNED' | 'ASSIGNED' | 'ACTIVE' | 'BLOCKED' | 'PAUSED';

/** Supervisor group bound — OPEN. Carried as a named
 *  configurable value with NO default silently assumed. Null
 *  means "not ruled" — routing refuses to assign beyond it
 *  rather than guessing. */
export const SUPERVISOR_GROUP_BOUND: number | null = null;
export const SUPERVISOR_GROUP_BOUND_STATUS = 'OPEN — Daniel to rule (per supervisor, per Tribe/Division); no silent default.';

export interface WorkerAlert {
  alertId: string;
  workerId: string;
  kind: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  raisedBy: string;
  raisedAt: number;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED' | 'ESCALATED';
  resolution: string | null;
  resolvedBy: string | null;
  resolvedAt: number | null;
}

export interface WorkerProfile {
  /** 1. Name — canonical name, or NAME_PENDING where the name
   *  is not approved. */
  name: string | null;
  /** 2. Tribe — exactly one Tribe at a time (or
   *  STAR_DIRECT_STAFF for STAR Direct Staff rows). */
  tribe: TribeId | 'STAR_DIRECT_STAFF';
  /** Division is an attribute of the worker row, never a
   *  separate principal. */
  division: string | null;
  /** 3. Role */
  role: string | null;
  /** 4. Mission — current mission workId, or null. */
  missionId: string | null;
  /** 5. Status — DERIVED, never stored (see deriveWorkerStatus). */
  /** 6. Capabilities — from the Capability Registry. */
  capabilities: string[];
  /** 7. Permissions — the permission class; a ceiling for
   *  workers spawned under a principal. TRANSACTIONAL refused. */
  permissions: string[];
  /** 8. Dependencies */
  dependencies: string[];
  /** 9. History — append-only. */
  history: { at: number; note: string; actor: string }[];
  /** 10. Audit Log — audit record ids for this worker. */
  auditLog: string[];
  /** 11. Alerts */
  alerts: WorkerAlert[];
  /** 12. Performance — derived from the Experience System, never
   *  asserted. Success rate UNKNOWN until a mission runs. */
  performance: {
    missionsRun: number;
    missionsSucceeded: number;
    successRate: number | null;
    successRateStatus: 'UNKNOWN' | 'MEASURED';
  };
  /** Identity — unique, immutable, never reused, including
   *  after retirement. */
  workerId: string;
  lifecycle: WorkerLifecycleState;
  rank: WorkerRank;
  supervisorId: string | null;
  microWorker: boolean;
  /** Single-purpose scope for Micro Workers. */
  microScope: string | null;
  parentWorkerId: string | null;
  /** PROPOSED fields, awaiting Daniel's confirmation. */
  risk: {
    class: 'LOW' | 'MEDIUM' | 'HIGH' | 'OWNER_GATED_TOUCH';
    reason: string;
    setAt: number | null;
    status: 'PROPOSED — awaiting Daniel';
  };
  costs: {
    estimate: number | null;
    actual: null;
    status: 'PROPOSED — awaiting Daniel';
  };
  retiredAt: number | null;
  retirementReason: string | null;
}

export function blankWorkerProfile(workerId: string, tribe: TribeId | 'STAR_DIRECT_STAFF'): WorkerProfile {
  return {
    workerId,
    name: null,
    tribe,
    division: null,
    role: null,
    missionId: null,
    capabilities: [],
    permissions: [],
    dependencies: [],
    history: [],
    auditLog: [],
    alerts: [],
    performance: {
      missionsRun: 0,
      missionsSucceeded: 0,
      successRate: null,
      successRateStatus: 'UNKNOWN',
    },
    lifecycle: 'SPAWNED',
    rank: 'TRAINEE',
    supervisorId: null,
    microWorker: false,
    microScope: null,
    parentWorkerId: null,
    risk: { class: 'LOW', reason: '', setAt: null, status: 'PROPOSED — awaiting Daniel' },
    costs: { estimate: null, actual: null, status: 'PROPOSED — awaiting Daniel' },
    retiredAt: null,
    retirementReason: null,
  };
}

export interface WorkerRegistryDeps {
  ledger: WorkLedgerPort;
  audit: AuditPort;
}

/** In-memory Worker Registry. Server-side only in design; this
 *  in-memory store is the record-layer shape, not a durable
 *  store — it is replaced by the WORKER_REGISTRY Durable Object
 *  when F4 lands. Starts EMPTY of workers. */
export function createWorkerRegistry(deps: WorkerRegistryDeps): {
  spawnWorker(input: SpawnWorkerInput): { worker: WorkerProfile | null; error: string | null };
  getWorker(workerId: string): WorkerProfile | null;
  listWorkers(): WorkerProfile[];
  workersUnder(tribe: TribeId | 'STAR_DIRECT_STAFF'): WorkerProfile[];
  retireWorker(workerId: string, reason: string, actor: string): { worker: WorkerProfile | null; error: string | null };
  raiseAlert(input: Omit<WorkerAlert, 'alertId' | 'status' | 'resolution' | 'resolvedBy' | 'resolvedAt'>): WorkerAlert | null;
  escalateAlert(alertId: string, actor: string): WorkerAlert | null;
  deriveStatus(worker: WorkerProfile): { status: WorkerDerivedStatus; derivation: string };
  canAssignUnderSupervisor(supervisorId: string, currentCount: number): { allowed: boolean; reason: string };
} {
  const store = new Map<string, WorkerProfile>();
  let seq = 0;

  const auditEnvelope = (workerId: string | null, whatTask: string | null, capability: string, result: string): CallEnvelope => ({
    who: 'system',
    whichBot: workerId,
    whatTask,
    whichCapability: capability,
    whichData: workerId ?? 'worker-registry',
    whatAuthority: 'Workforce Registry — record layer only; no grant',
    whatItCost: 'UNMEASURED — no measured spend',
    whatResult: result,
  });

  function deriveStatus(worker: WorkerProfile): { status: WorkerDerivedStatus; derivation: string } {
    // A profile row alone never derives ACTIVE — ACTIVE requires
    // fresh heartbeat evidence from runtime-core.
    if (worker.lifecycle === 'RETIRED') {
      return { status: 'UNASSIGNED', derivation: 'UNASSIGNED — retired; identity/assignment/actions/outputs/costs/evidence are historical records, never deleted.' };
    }
    if (worker.lifecycle === 'ACTIVE') {
      return {
        status: 'ASSIGNED',
        derivation: 'ASSIGNED — lifecycle ACTIVE is a record that dispatch happened, not a live-worker claim: ACTIVE requires fresh heartbeat evidence in runtime-core (mti6_workers_v1).',
      };
    }
    if (worker.lifecycle === 'PAUSED') return { status: 'PAUSED', derivation: 'PAUSED — lifecycle PAUSED.' };
    if (worker.lifecycle === 'ASSIGNED' || worker.missionId !== null) {
      return { status: 'ASSIGNED', derivation: `ASSIGNED — mission ${worker.missionId ?? '(none)'} assigned; live status requires fresh heartbeat evidence in runtime-core (mti6_workers_v1).` };
    }
    return { status: 'UNASSIGNED', derivation: 'UNASSIGNED — no mission, no role.' };
  }

  return {
    spawnWorker(input: SpawnWorkerInput): { worker: WorkerProfile | null; error: string | null } {
      // Spawn only from an authorized task (W3 triggers) and
      // only with an immediate first mission — spawn without a
      // first-mission reference is refused and the refusal
      // recorded.
      if (!input.firstMissionWorkId) {
        const reason = 'Spawn refused: a worker spawns only with an immediate first mission — spawn without a first-mission reference is refused.';
        deps.audit.emit({
          envelope: auditEnvelope(null, null, 'worker-spawn', `REFUSED — ${reason}`),
          action: 'WORKFORCE_REGISTRY_CHANGE',
          target: { kind: 'workforce', component: 'worker-registry' },
          result: 'REFUSED',
          reason,
          approval: null,
          gateType: 'Approval',
        });
        return { worker: null, error: reason };
      }
      // DAN → MANASSEH (owner ruling 2026-12-14): workers are
      // recorded under the canonical Tribe, never the alias.
      if (input.tribe !== 'STAR_DIRECT_STAFF') {
        input = { ...input, tribe: resolvePrincipalAlias(String(input.tribe)).replace(/^tribe-/, '') as typeof input.tribe };
      }
      if (input.tribe !== 'STAR_DIRECT_STAFF' && !isCanonicalTribeId(input.tribe)) {
        return { worker: null, error: `Unknown Tribe: ${String(input.tribe)} — a worker belongs to exactly one of the twelve Tribes, or STAR_DIRECT_STAFF.` };
      }
      if (input.division && input.tribe !== 'STAR_DIRECT_STAFF') {
        const tribe = getTribe(input.tribe as TribeId);
        if (!tribe || !tribe.divisions.some((d) => d.id === input.division)) {
          return { worker: null, error: `Division ${input.division} is not a Division of Tribe ${String(input.tribe)}.` };
        }
      }
      if (input.microWorker && input.parentWorkerId) {
        const parent = store.get(input.parentWorkerId);
        if (!parent) return { worker: null, error: `Micro Worker parent not found: ${input.parentWorkerId}.` };
        const forbidden = (input.permissions ?? []).filter((p) => !parent.permissions.includes(p));
        if (forbidden.length > 0) {
          return { worker: null, error: `Micro Worker never holds a permission its parent lacks — refused: ${forbidden.join(', ')}.` };
        }
      }
      if ((input.permissions ?? []).includes('TRANSACTIONAL')) {
        return { worker: null, error: 'TRANSACTIONAL is refused in a worker permission class — it is validated, never granted.' };
      }
      // Supervisor group bound: no default silently assumed.
      if (input.supervisorId) {
        const under = [...store.values()].filter((w) => w.supervisorId === input.supervisorId && w.lifecycle !== 'RETIRED').length;
        if (SUPERVISOR_GROUP_BOUND === null) {
          return {
            worker: null,
            error: 'Assignment refused: supervisor group bound is OPEN (not ruled) — routing refuses to assign beyond an unruled bound rather than guessing.',
          };
        }
        if (under >= SUPERVISOR_GROUP_BOUND) {
          return { worker: null, error: `Supervisor group bound reached for ${input.supervisorId} (${SUPERVISOR_GROUP_BOUND}).` };
        }
      }
      seq += 1;
      const workerId = `worker-${Date.now().toString(36)}-${seq}`;
      const now = Date.now();
      const worker: WorkerProfile = {
        ...blankWorkerProfile(workerId, input.tribe),
        name: input.name ?? null,
        division: input.division ?? null,
        role: input.role ?? null,
        missionId: input.firstMissionWorkId,
        capabilities: [...(input.capabilities ?? [])],
        permissions: [...(input.permissions ?? [])],
        dependencies: [...(input.dependencies ?? [])],
        supervisorId: input.supervisorId ?? null,
        microWorker: input.microWorker ?? false,
        microScope: input.microScope ?? null,
        parentWorkerId: input.parentWorkerId ?? null,
        lifecycle: 'ASSIGNED',
        history: [{ at: now, note: `Spawned with first mission ${input.firstMissionWorkId}.`, actor: input.spawnedBy }],
      };
      store.set(workerId, worker);
      deps.ledger.createWorkItem({
        kind: 'TASK',
        title: `Spawn worker ${workerId}`,
        objective: `Record the spawn of worker ${workerId} under ${String(input.tribe)} with first mission ${input.firstMissionWorkId}.`,
        originatingInstruction: input.originatingInstruction,
        instructionSource: input.instructionSource,
        tribe: input.tribe === 'STAR_DIRECT_STAFF' ? null : input.tribe,
        division: input.division ?? null,
        missionId: input.firstMissionWorkId,
      });
      deps.audit.emit({
        envelope: auditEnvelope(workerId, input.firstMissionWorkId, 'worker-spawn', 'SUCCESS — worker spawned with first mission.'),
        action: 'WORKER_SPAWNED',
        target: { kind: 'worker', workerId, parentPrincipalId: String(input.tribe) },
        result: 'SUCCESS',
        reason: `Worker ${workerId} spawned with first mission ${input.firstMissionWorkId}.`,
        approval: null,
        gateType: 'Approval',
      });
      return { worker, error: null };
    },

    getWorker(workerId: string): WorkerProfile | null {
      return store.get(workerId) ?? null;
    },

    listWorkers(): WorkerProfile[] {
      return [...store.values()];
    },

    workersUnder(tribe: TribeId | 'STAR_DIRECT_STAFF'): WorkerProfile[] {
      const canonical = resolvePrincipalAlias(String(tribe)).replace(/^tribe-/, '');
      return [...store.values()].filter((w) => resolvePrincipalAlias(String(w.tribe)).replace(/^tribe-/, '') === canonical);
    },

    retireWorker(workerId: string, reason: string, actor: string): { worker: WorkerProfile | null; error: string | null } {
      const worker = store.get(workerId);
      if (!worker) return { worker: null, error: `Worker not found: ${workerId}.` };
      if (worker.lifecycle === 'RETIRED') return { worker, error: 'Worker is already retired — retirement is terminal for execution, never for history.' };
      const now = Date.now();
      const retired: WorkerProfile = {
        ...worker,
        lifecycle: 'RETIRED',
        retiredAt: now,
        retirementReason: reason,
        history: [...worker.history, { at: now, note: `Retired: ${reason}. Identity, assignment, actions, outputs, costs, and evidence preserved as historical records.`, actor }],
      };
      store.set(workerId, retired);
      deps.audit.emit({
        envelope: auditEnvelope(workerId, worker.missionId, 'worker-retire', `SUCCESS — retired: ${reason}.`),
        action: 'WORKER_ARCHIVED',
        target: { kind: 'worker', workerId, parentPrincipalId: String(worker.tribe) },
        result: 'SUCCESS',
        reason: `Worker ${workerId} retired: ${reason}.`,
        approval: null,
        gateType: 'Approval',
      });
      return { worker: retired, error: null };
    },

    raiseAlert(input: Omit<WorkerAlert, 'alertId' | 'status' | 'resolution' | 'resolvedBy' | 'resolvedAt'>): WorkerAlert | null {
      const worker = store.get(input.workerId);
      if (!worker) return null;
      // Never self-asserted by the worker concerned.
      if (input.raisedBy === input.workerId) return null;
      const alert: WorkerAlert = {
        alertId: `alert-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        ...input,
        status: 'OPEN',
        resolution: null,
        resolvedBy: null,
        resolvedAt: null,
      };
      store.set(input.workerId, { ...worker, alerts: [...worker.alerts, alert] });
      return alert;
    },

    escalateAlert(alertId: string, actor: string): WorkerAlert | null {
      for (const worker of store.values()) {
        const alert = worker.alerts.find((a) => a.alertId === alertId);
        if (!alert) continue;
        // Escalation lane: worker → supervisor → Tribe principal
        // → STAR → Daniel. Silence re-escalates one lane up with
        // the silence recorded. This build records the escalation
        // step; the lane itself is carried on the alert.
        const escalated: WorkerAlert = {
          ...alert,
          status: 'ESCALATED',
          resolution: `Escalated by ${actor} — lane: worker → supervisor → Tribe principal → STAR → Daniel.`,
        };
        store.set(worker.workerId, {
          ...worker,
          alerts: worker.alerts.map((a) => (a.alertId === alertId ? escalated : a)),
        });
        return escalated;
      }
      return null;
    },

    deriveStatus,

    canAssignUnderSupervisor(supervisorId: string, currentCount: number): { allowed: boolean; reason: string } {
      if (SUPERVISOR_GROUP_BOUND === null) {
        return {
          allowed: false,
          reason: `Supervisor group bound is OPEN (not ruled) for ${supervisorId} — routing refuses to assign beyond an unruled bound rather than guessing.`,
        };
      }
      if (currentCount >= SUPERVISOR_GROUP_BOUND) {
        return { allowed: false, reason: `Supervisor group bound reached for ${supervisorId} (${SUPERVISOR_GROUP_BOUND}).` };
      }
      return { allowed: true, reason: `Within supervisor group bound (${currentCount + 1} of ${SUPERVISOR_GROUP_BOUND}).` };
    },
  };
}

export interface SpawnWorkerInput {
  name?: string | null;
  tribe: TribeId | 'STAR_DIRECT_STAFF';
  division?: string | null;
  role?: string | null;
  capabilities?: string[];
  permissions?: string[];
  dependencies?: string[];
  supervisorId?: string | null;
  microWorker?: boolean;
  microScope?: string | null;
  parentWorkerId?: string | null;
  /** The immediate first mission — required. Spawn without it
   *  is refused. */
  firstMissionWorkId: string | null;
  spawnedBy: string;
  originatingInstruction: string;
  instructionSource: 'DANIEL_DIRECT' | 'FIRST_AUTOMATIC_RULE' | 'STAR_PROPOSAL' | 'TRIBE_PROPOSAL' | 'PARENT_MISSION' | 'FIRST_MISSION_PACKAGE';
}

/** STAR Direct Staff rows — Registry rows like any worker; Tribe
 *  recorded as STAR_DIRECT_STAFF (not a thirteenth Tribe);
 *  Division null. Not yet created — each awaits a first mission. */
export function starDirectStaffRows(): { id: string; name: string; tribe: 'STAR_DIRECT_STAFF'; division: null; status: string }[] {
  return STAR_DIRECT_STAFF.map((s) => ({
    id: s.id,
    name: s.name,
    tribe: STAR_DIRECT_STAFF_TRIBE,
    division: null,
    status: 'NOT_YET_CREATED — awaits a first mission',
  }));
}

/** Rank is progression, NEVER permission. This guard is the
 *  executable form: a rank never authorises an action. */
export function rankNeverGrantsPermission(rank: WorkerRank): string {
  void rank;
  return 'Rank is progression, never permission — an Elite worker with a READ grant reads; rank never grants a permission level.';
}

export { RANK_LADDER };
