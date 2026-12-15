/**
 * Runtime Core — worker registry, heartbeat, lifecycle, tool
 * grants, execution-time enforcement (Lane U, 2026-12-14).
 *
 * Owner ruling 2026-12-14 17:36 EST: "Open the runtime gate" —
 * the workforce hold is lifted. This module is the canonical
 * worker runtime core. It does NOT execute anything itself and
 * grants no financial capability: CAN_EXECUTE stays false
 * everywhere; the enforcement chain ends in EXECUTE only as an
 * authorization verdict for a governed tool call, never a
 * transaction.
 *
 * C1 — canonical registry key: `mti6_workers_v1`, ONE key, zero
 * aliases. Evidence: docs/FUTURE-WORK.md (WF-1A-3 note) names
 * `mti6_workers_v1` as the persistence key; `mti6_runtime_workers_v1`
 * appears nowhere in code or docs. The neighbouring runtime keys
 * are different records, not aliases: `mti6_runtime_kinds_v1`
 * (taskId → executor id, worker-runtime-core.ts) and
 * `mti6_runtime_events_v1` (spec-only audit kinds). Record fields
 * also carry zero alias pairs — unlike the frozen worker-engine
 * shape, every fact has exactly one field name here.
 *
 * C5 — mission linkage: `worker.missionId` references a Mission
 * id in `mti6_missions_v1` (missions.ts). Spawn requires a first
 * mission (worker-registry doctrine: spawn without a first-mission
 * reference is refused) and the mission must exist in the store
 * when a store is readable. The MissionAssignment `workerId`
 * field (always null in WF-2) is the return link.
 *
 * Storage: localStorage `mti6_workers_v1`, following the
 * mti6_missions_v1 / mti6_audit_trail_v1 pattern. IndexedDB stays
 * v3 — no new store, no migration. Lineage fields ship with the
 * key from v1 (parentPrincipalId/parentWorkerId/missionId/history),
 * per the WF-1A-3/WF-1D single-migration-path note. The server-side
 * WORKER_REGISTRY Durable Object design remains a future fork;
 * this local registry is the canonical record until ruled otherwise.
 *
 * Honesty: WORKERS ACTIVE counts only workers with a FRESH
 * heartbeat. Stale or missing heartbeat = NOT_CONNECTED, never
 * assumed alive. Capability states are truthful per worker/tool:
 * CONNECTED / NOT_CONNECTED / AVAILABLE / UNAVAILABLE /
 * CONFIGURED / NOT_CONFIGURED — no phantom integrations.
 *
 * Enforcement (owner-endorsed architecture, 2026-12-14):
 * Request → Runtime Core → Permission Law → Tool Router →
 * Execute or Deny, checked at execution time, fail-closed at
 * every stage. Tool grants are recorded per worker with
 * ceiling = parent; no grant = deny. Expansion is
 * parent-controlled: each worker carries `maxWorkers` (default
 * 0 — no spawning cascade unless a parent explicitly raises it).
 *
 * Knowledge: workers read only through the Knowledge Layer
 * single path (`knowledgeRead`), as actor
 * { kind: 'worker', workerId, parentPrincipalId } — ceiling =
 * parent principal. This module only mints that actor value;
 * it never reads records itself.
 */
import { isKnownPermission, type Permission } from './permissions';
import { resolvePrincipalAlias } from './principal-aliases';
import { getTool } from './tool-router-registry';
import { enforceToolUse } from './tool-router-equip';
import './tool-router-registrations';
import { CANONICAL_TRIBE } from './bot-presence-v4';

export const WORKERS_KEY = 'mti6_workers_v1';
export const MISSIONS_KEY = 'mti6_missions_v1';

/** Heartbeat freshness window. Older than this = NOT_CONNECTED. */
/** Aligned with existing HEARTBEAT_STALE_MS (worker-engine-vocab.ts). */
export const HEARTBEAT_FRESH_MS = 60_000;

export const RUNTIME_GATE = {
  state: 'OPEN',
  openedBy: 'owner ruling 2026-12-14 17:36 EST: "Open the runtime gate"',
} as const;

export type CapabilityState =
  | 'CONNECTED'
  | 'NOT_CONNECTED'
  | 'AVAILABLE'
  | 'UNAVAILABLE'
  | 'CONFIGURED'
  | 'NOT_CONFIGURED';

export type WorkerLifecycle = 'SPAWNED' | 'ARCHIVED';
export type WorkerConnection = 'CONNECTED' | 'NOT_CONNECTED';

export interface ToolGrant {
  toolId: string;
  /** Permission class this grant may be exercised under. */
  permissionClass: Permission;
  grantedBy: string;
  grantedAt: string; // ISO
  /** Truthful capability state of the tool for this worker. */
  capabilityState: CapabilityState;
  revokedAt: string | null;
}

export interface RuntimeWorker {
  workerId: string;
  canonicalName: string;
  /** Parent Tribe principal id, e.g. 'tribe-judah'. */
  parentPrincipalId: string;
  /** Parent worker id when spawned by a worker; null for principal-spawned. */
  parentWorkerId: string | null;
  /** C5: Mission id in mti6_missions_v1. Required at spawn. */
  missionId: string;
  autonomyLevel: 'MANUAL' | 'ASSISTED' | 'SUPERVISED';
  /** Deterministic workers run recorded procedures only, no AI prose. */
  deterministic: boolean;
  /** Archive-only workers produce records, never external effects. */
  archiveOnly: boolean;
  /** Worker permission classes; ceiling = parent (enforced at spawn/grant). */
  permissions: Permission[];
  /** Recorded tool grants. No grant = fail-closed deny. */
  toolGrants: ToolGrant[];
  /** Parent-controlled expansion ceiling. Default 0: no cascade. */
  maxWorkers: number;
  lifecycle: WorkerLifecycle;
  lastHeartbeatAt: number | null; // ms epoch
  createdAt: string; // ISO
  updatedAt: string; // ISO
  archivedAt: string | null;
  archiveReason: string | null;
  history: { at: string; note: string; actor: string }[];
}

export interface RuntimeResult<T> {
  ok: boolean;
  value: T | null;
  /** Denial/refusal reason, named. Null on success. Denials reveal
   *  no record identity beyond what the caller supplied. */
  error: string | null;
}

const ok = <T>(value: T): RuntimeResult<T> => ({ ok: true, value, error: null });
const deny = <T>(error: string): RuntimeResult<T> => ({ ok: false, value: null, error });

/* --- Store -------------------------------------------------------- */

interface WorkerStoreShape {
  version: 1;
  workers: RuntimeWorker[];
}

function readStore(): WorkerStoreShape {
  try {
    const raw = globalThis.localStorage?.getItem(WORKERS_KEY);
    if (!raw) return { version: 1, workers: [] };
    const parsed = JSON.parse(raw) as WorkerStoreShape;
    if (parsed?.version !== 1 || !Array.isArray(parsed.workers)) {
      return { version: 1, workers: [] };
    }
    return parsed;
  } catch {
    return { version: 1, workers: [] };
  }
}

function writeStore(store: WorkerStoreShape): void {
  globalThis.localStorage?.setItem(WORKERS_KEY, JSON.stringify(store));
}

export function listWorkers(): RuntimeWorker[] {
  return readStore().workers;
}

export function getWorker(workerId: string): RuntimeWorker | null {
  return readStore().workers.find((w) => w.workerId === workerId) ?? null;
}

function missionExists(missionId: string): boolean | null {
  // null = store unreadable/absent (cannot verify); false = store
  // readable and mission not in it; true = present.
  try {
    const raw = globalThis.localStorage?.getItem(MISSIONS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { missions?: { id: string }[] } | { id: string }[];
    const missions = Array.isArray(parsed) ? parsed : parsed.missions;
    if (!Array.isArray(missions)) return null;
    return missions.some((m) => m.id === missionId);
  } catch {
    return null;
  }
}

/* --- Permission law ------------------------------------------------ */

/** Classes that may never be granted to a worker. */
const NEVER_GRANTABLE: Permission[] = ['TRANSACTIONAL', 'UNAVAILABLE'];

export function checkPermissionCeiling(
  requested: Permission[],
  parentPermissions: Permission[],
): RuntimeResult<Permission[]> {
  for (const p of requested) {
    if (!isKnownPermission(p)) return deny(`Unknown permission class: ${String(p)}.`);
    if (NEVER_GRANTABLE.includes(p)) {
      return deny(`Permission class ${p} is never grantable to a worker.`);
    }
    if (!parentPermissions.includes(p)) {
      return deny(`Permission class ${p} exceeds the parent ceiling.`);
    }
  }
  return ok([...new Set(requested)]);
}

/* --- Canonical principal permission lookup (Lane 16) ---------------
 * Closes the Solomon gap: spawn previously trusted a caller-supplied
 * parentPermissions ceiling with no check that the parent seat exists
 * or what its canonical ceiling is. Now the ceiling is looked up from
 * the canonical roster (STAR + 12 Tribes, MANASSEH canonical, DAN
 * alias-resolved) and caller claims are intersected with it — an
 * inflated claim can never widen a worker. Unknown seat = deny. */
export const PRINCIPAL_PERMISSION_CEILING: Permission[] = ['INFORMATIONAL', 'READ_ONLY'];
export function canonicalPrincipalId(principalId: string): string {
  let id = resolvePrincipalAlias(principalId?.trim().toLowerCase() ?? '');
  if (CANONICAL_TRIBE.some((n) => n.toLowerCase() === id)) id = `tribe-${id}`;
  return id;
}
function registryCeiling(id: string): Permission[] | null {
  try {
    const raw = globalThis.localStorage?.getItem('mti6_tribe_registry_v1');
    if (!raw) return null;
    const rows = JSON.parse(raw) as { principalId?: string; permissionClass?: string[] }[];
    const row = Array.isArray(rows) ? rows.find((r) => r.principalId === id) : null;
    if (!row?.permissionClass) return null;
    return row.permissionClass.filter((x): x is Permission => isKnownPermission(x) && x !== 'TRANSACTIONAL' && x !== 'UNAVAILABLE');
  } catch { return null; }
}
export function canonicalPrincipalPermissions(principalId: string): {
  principalId: string; known: boolean; permissions: Permission[]; line: string;
} {
  const id = canonicalPrincipalId(principalId);
  const known = id === 'star' || CANONICAL_TRIBE.some((n) => `tribe-${n.toLowerCase()}` === id);
  const permissions = known ? (registryCeiling(id) ?? [...PRINCIPAL_PERMISSION_CEILING]) : [];
  return { principalId: id, known, permissions,
    line: known ? `${id} canonical seat · ceiling ${permissions.join(', ')} (registry row or KL default; TRANSACTIONAL never grantable)`
      : `${id || '(empty)'} is not a canonical STAR/Tribe seat — fail-closed, no ceiling` };
}
export function firstWorkerPermissionLookup() {
  const parent = canonicalPrincipalPermissions(FIRST_WORKER_SPEC.parentPrincipalId);
  return { worker: FIRST_WORKER_SPEC.canonicalName, parent,
    withinCeiling: FIRST_WORKER_SPEC.permissions.every((p) => parent.permissions.includes(p)) };
}

/* --- Spawn / archive lifecycle (fail-closed) ----------------------- */

export interface SpawnInput {
  canonicalName: string;
  parentPrincipalId: string;
  parentWorkerId?: string | null;
  missionId: string;
  /** Parent principal's permission classes — the ceiling. */
  parentPermissions: Permission[];
  permissions?: Permission[];
  autonomyLevel?: RuntimeWorker['autonomyLevel'];
  deterministic?: boolean;
  archiveOnly?: boolean;
  /** Expansion ceiling for this worker. Default 0. */
  maxWorkers?: number;
  actor?: string;
  now?: number;
}

export function spawnWorker(input: SpawnInput): RuntimeResult<RuntimeWorker> {
  const now = input.now ?? Date.now();
  const at = new Date(now).toISOString();
  if (!input.canonicalName?.trim()) return deny('Worker name is required (NAME_PENDING is not spawnable).');
  if (!input.parentPrincipalId?.trim()) return deny('Parent principal is required.');
  // DAN → MANASSEH (owner ruling 2026-12-14): workers spawn
  // under the canonical principal, never an alias profile.
  input = { ...input, parentPrincipalId: canonicalPrincipalId(input.parentPrincipalId) };
  if (!input.missionId?.trim()) {
    return deny('Spawn refused: a first mission reference is required (C5).');
  }
  const mission = missionExists(input.missionId);
  if (mission === false) return deny('Spawn refused: first mission not found in mti6_missions_v1.');

  const canonical = canonicalPrincipalPermissions(input.parentPrincipalId);
  if (!canonical.known) return deny(`Spawn refused: ${canonical.line}.`);
  const effectiveCeiling = input.parentPermissions.filter((p) => canonical.permissions.includes(p));
  const ceiling = checkPermissionCeiling(
    input.permissions ?? ['INFORMATIONAL', 'READ_ONLY'],
    effectiveCeiling,
  );
  if (!ceiling.ok || !ceiling.value) return deny(ceiling.error ?? 'Permission ceiling check failed.');

  const store = readStore();

  // Parent-controlled expansion: a worker parent may spawn only
  // under its recorded maxWorkers ceiling. Default 0 = no cascade.
  if (input.parentWorkerId) {
    const parent = store.workers.find((w) => w.workerId === input.parentWorkerId);
    if (!parent) return deny('Spawn refused: parent worker not found.');
    if (parent.lifecycle === 'ARCHIVED') return deny('Spawn refused: parent worker is archived.');
    const children = store.workers.filter(
      (w) => w.parentWorkerId === parent.workerId && w.lifecycle !== 'ARCHIVED',
    ).length;
    if (children >= parent.maxWorkers) {
      return deny(
        `Spawn refused: parent worker ceiling maxWorkers=${parent.maxWorkers} reached (${children} active children).`,
      );
    }
    // Child ceiling is also bounded by the parent worker itself.
    const childCeiling = checkPermissionCeiling(ceiling.value, parent.permissions);
    if (!childCeiling.ok) return deny(childCeiling.error ?? 'Child exceeds parent worker ceiling.');
  }

  const slug = input.canonicalName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
  let workerId = `worker-${slug}`;
  let n = 2;
  while (store.workers.some((w) => w.workerId === workerId)) {
    workerId = `worker-${slug}-${n}`;
    n += 1;
  }

  const worker: RuntimeWorker = {
    workerId,
    canonicalName: input.canonicalName.trim(),
    parentPrincipalId: input.parentPrincipalId,
    parentWorkerId: input.parentWorkerId ?? null,
    missionId: input.missionId,
    autonomyLevel: input.autonomyLevel ?? 'MANUAL',
    deterministic: input.deterministic ?? true,
    archiveOnly: input.archiveOnly ?? true,
    permissions: ceiling.value,
    toolGrants: [],
    maxWorkers: Math.max(0, Math.floor(input.maxWorkers ?? 0)),
    lifecycle: 'SPAWNED',
    lastHeartbeatAt: null,
    createdAt: at,
    updatedAt: at,
    archivedAt: null,
    archiveReason: null,
    history: [{ at, note: `Spawned under ${input.parentPrincipalId} for mission ${input.missionId}.`, actor: input.actor ?? 'owner' }],
  };
  store.workers.push(worker);
  writeStore(store);
  return ok(worker);
}

export function archiveWorker(
  workerId: string,
  reason: string,
  actor = 'owner',
  now = Date.now(),
): RuntimeResult<RuntimeWorker> {
  const store = readStore();
  const worker = store.workers.find((w) => w.workerId === workerId);
  if (!worker) return deny('Archive refused: worker not found.');
  if (worker.lifecycle === 'ARCHIVED') return deny('Archive refused: worker already archived (terminal).');
  const at = new Date(now).toISOString();
  worker.lifecycle = 'ARCHIVED';
  worker.archivedAt = at;
  worker.archiveReason = reason;
  worker.updatedAt = at;
  worker.history.push({ at, note: `Archived: ${reason}`, actor });
  writeStore(store);
  return ok(worker);
}

/* --- Heartbeat evidence -------------------------------------------- */

export function recordHeartbeat(workerId: string, now = Date.now()): RuntimeResult<RuntimeWorker> {
  const store = readStore();
  const worker = store.workers.find((w) => w.workerId === workerId);
  if (!worker) return deny('Heartbeat refused: worker not found.');
  if (worker.lifecycle === 'ARCHIVED') return deny('Heartbeat refused: archived workers do not heartbeat.');
  worker.lastHeartbeatAt = now;
  worker.updatedAt = new Date(now).toISOString();
  writeStore(store);
  return ok(worker);
}

export function workerConnection(worker: RuntimeWorker, now = Date.now()): WorkerConnection {
  if (worker.lifecycle === 'ARCHIVED') return 'NOT_CONNECTED';
  if (worker.lastHeartbeatAt === null) return 'NOT_CONNECTED';
  return now - worker.lastHeartbeatAt <= HEARTBEAT_FRESH_MS ? 'CONNECTED' : 'NOT_CONNECTED';
}

/** WORKERS ACTIVE: fresh-heartbeat workers only. Stale = NOT_CONNECTED. */
export function workersActive(now = Date.now()): {
  count: number;
  state: 'CONNECTED' | 'NOT_CONNECTED';
  recorded: number;
  note: string;
} {
  const workers = listWorkers();
  const count = workers.filter((w) => workerConnection(w, now) === 'CONNECTED').length;
  return {
    count,
    state: count > 0 ? 'CONNECTED' : 'NOT_CONNECTED',
    recorded: workers.length,
    note:
      count > 0
        ? `${count} worker(s) with fresh heartbeat evidence.`
        : 'No worker with fresh heartbeat evidence — NOT_CONNECTED, never assumed alive.',
  };
}

/* --- Tool grants (Lane W contract seam) ----------------------------- */

export interface GrantInput {
  toolId: string;
  permissionClass: Permission;
  grantedBy: string;
  /** Parent tool ids — the grant ceiling. Tool must be within it. */
  parentToolIds: string[];
  capabilityState?: CapabilityState;
  now?: number;
}

export function grantTool(workerId: string, input: GrantInput): RuntimeResult<ToolGrant> {
  const store = readStore();
  const worker = store.workers.find((w) => w.workerId === workerId);
  if (!worker) return deny('Grant refused: worker not found.');
  if (worker.lifecycle === 'ARCHIVED') return deny('Grant refused: archived workers hold no grants.');
  // Alignment P0 (2026-12-15): one grant authority. Grants are
  // owner-only and the tool must exist in the Tool Router registry
  // (single source of truth) — no free-form tool ids, no grant by
  // arbitrary string actor.
  if (input.grantedBy !== 'owner') {
    return deny('Grant refused: tool grants are owner-only.');
  }
  if (!getTool(input.toolId)) {
    return deny(`Grant refused: tool ${input.toolId} is not registered in the Tool Router.`);
  }
  if (!input.parentToolIds.includes(input.toolId)) {
    return deny(`Grant refused: tool ${input.toolId} exceeds the parent tool ceiling.`);
  }
  const ceiling = checkPermissionCeiling([input.permissionClass], worker.permissions);
  if (!ceiling.ok) return deny(ceiling.error ?? 'Grant exceeds worker permission ceiling.');
  const at = new Date(input.now ?? Date.now()).toISOString();
  const existing = worker.toolGrants.find((g) => g.toolId === input.toolId && g.revokedAt === null);
  if (existing) return deny(`Grant refused: tool ${input.toolId} already granted (revoke first).`);
  const grant: ToolGrant = {
    toolId: input.toolId,
    permissionClass: input.permissionClass,
    grantedBy: input.grantedBy,
    grantedAt: at,
    capabilityState: input.capabilityState ?? 'NOT_CONFIGURED',
    revokedAt: null,
  };
  worker.toolGrants.push(grant);
  worker.updatedAt = at;
  worker.history.push({ at, note: `Tool granted: ${input.toolId} (${input.permissionClass}).`, actor: input.grantedBy });
  writeStore(store);
  return ok(grant);
}

export function revokeTool(workerId: string, toolId: string, actor = 'owner', now = Date.now()): RuntimeResult<ToolGrant> {
  const store = readStore();
  const worker = store.workers.find((w) => w.workerId === workerId);
  if (!worker) return deny('Revoke refused: worker not found.');
  const grant = worker.toolGrants.find((g) => g.toolId === toolId && g.revokedAt === null);
  if (!grant) return deny('Revoke refused: no live grant for that tool.');
  const at = new Date(now).toISOString();
  grant.revokedAt = at;
  worker.updatedAt = at;
  worker.history.push({ at, note: `Tool grant revoked: ${toolId}.`, actor });
  writeStore(store);
  return ok(grant);
}

/** Fail-closed grant check. No live grant = deny. */
export function checkToolGrant(worker: RuntimeWorker, toolId: string): RuntimeResult<ToolGrant> {
  const grant = worker.toolGrants.find((g) => g.toolId === toolId && g.revokedAt === null);
  if (!grant) return deny(`No tool grant recorded for ${toolId} — fail-closed.`);
  return ok(grant);
}

/* --- Execution-time enforcement chain ------------------------------- */

export interface ExecutionRequest {
  workerId: string;
  toolId: string;
  permissionClass: Permission;
  /** DEPRECATED/IGNORED (2026-12-15): verdict computed internally. */
  routerDecision?: { allowed: boolean; reason: string } | null;
  now?: number;
}

export interface ExecutionVerdict {
  verdict: 'EXECUTE' | 'DENY';
  stage: 'RUNTIME_CORE' | 'PERMISSION_LAW' | 'TOOL_ROUTER' | 'EXECUTE';
  reason: string;
}

/**
 * Request → Runtime Core → Permission Law → Tool Router →
 * Execute or Deny. Checked at execution time; every stage
 * fail-closed. EXECUTE is an authorization verdict for a governed
 * tool call only — financial execution remains impossible
 * (TRANSACTIONAL is never grantable; CAN_EXECUTE=false).
 */
export function authorizeExecution(request: ExecutionRequest): ExecutionVerdict {
  const now = request.now ?? Date.now();
  const worker = getWorker(request.workerId);
  if (!worker) return { verdict: 'DENY', stage: 'RUNTIME_CORE', reason: 'Worker not found.' };
  if (worker.lifecycle === 'ARCHIVED') {
    return { verdict: 'DENY', stage: 'RUNTIME_CORE', reason: 'Worker is archived (terminal).' };
  }
  if (workerConnection(worker, now) !== 'CONNECTED') {
    return {
      verdict: 'DENY',
      stage: 'RUNTIME_CORE',
      reason: 'No fresh heartbeat evidence — worker NOT_CONNECTED.',
    };
  }
  // Permission Law
  if (NEVER_GRANTABLE.includes(request.permissionClass)) {
    return {
      verdict: 'DENY',
      stage: 'PERMISSION_LAW',
      reason: `Permission class ${request.permissionClass} is never grantable.`,
    };
  }
  if (!worker.permissions.includes(request.permissionClass)) {
    return {
      verdict: 'DENY',
      stage: 'PERMISSION_LAW',
      reason: `Permission class ${request.permissionClass} exceeds worker ceiling (parent-bounded).`,
    };
  }
  const grantCheck = checkToolGrant(worker, request.toolId);
  if (!grantCheck.ok || !grantCheck.value) {
    return { verdict: 'DENY', stage: 'PERMISSION_LAW', reason: grantCheck.error ?? 'No tool grant.' };
  }
  const grant = grantCheck.value;
  if (grant.permissionClass !== request.permissionClass) {
    return {
      verdict: 'DENY',
      stage: 'PERMISSION_LAW',
      reason: `Grant for ${request.toolId} is ${grant.permissionClass}, not ${request.permissionClass}.`,
    };
  }
  if (grant.capabilityState !== 'CONNECTED' && grant.capabilityState !== 'AVAILABLE') {
    return {
      verdict: 'DENY',
      stage: 'PERMISSION_LAW',
      reason: `Tool ${request.toolId} capability state is ${grant.capabilityState} — not executable.`,
    };
  }
  // Tool Router: single source of truth. Alignment P0
  // (2026-12-15): the verdict is COMPUTED here via enforceToolUse,
  // never accepted from the caller — a supplied routerDecision is
  // ignored (forge-proof seam).
  const routerVerdict = enforceToolUse(
    { kind: 'worker', workerId: worker.workerId, parentPrincipalId: worker.parentPrincipalId },
    request.toolId,
    { text: `runtime execution ${request.toolId} ${request.permissionClass}` },
  );
  if (!routerVerdict.execute) {
    return { verdict: 'DENY', stage: 'TOOL_ROUTER', reason: routerVerdict.reason };
  }
  return {
    verdict: 'EXECUTE',
    stage: 'EXECUTE',
    reason: `Authorized: ${worker.canonicalName} → ${request.toolId} (${request.permissionClass}); router: ${routerVerdict.reason}`,
  };
}

/* --- Knowledge Layer actor (single path) ---------------------------- */

/** Actor value for knowledgeRead(); ceiling = parent principal. */
export function workerKnowledgeActor(worker: RuntimeWorker): {
  kind: 'worker';
  workerId: string;
  parentPrincipalId: string;
} {
  return { kind: 'worker', workerId: worker.workerId, parentPrincipalId: worker.parentPrincipalId };
}

/* --- First worker spec ---------------------------------------------- */

/**
 * First worker: parent JUDAH, name Solomon, MANUAL,
 * deterministic, archive-only, no AI prose. Spawned only through
 * spawnWorker with a real first mission — this spec alone creates
 * no record and claims no activity.
 */
export const FIRST_WORKER_SPEC = {
  canonicalName: 'Solomon',
  parentPrincipalId: 'tribe-judah',
  autonomyLevel: 'MANUAL',
  deterministic: true,
  archiveOnly: true,
  permissions: ['INFORMATIONAL', 'READ_ONLY'] as Permission[],
  maxWorkers: 0,
  note: 'Archive-only deterministic worker. No AI prose, no external effects, no tool grants until recorded.',
} as const;

/* --- Sovereign workforce architecture (owner-endorsed 2026-12-14) ---
 * Folded compatibly: Tribe principals stay JUDAH..BENJAMIN (locked;
 * ATHENA/TITAN-style names in pasted material are NOT adopted —
 * roles are assignments only, never identity renames). One
 * permission vocabulary only: authority classes map ONTO the
 * existing 7-level Permission vocabulary, never beside it. */

/** Authority classes 0 Observer → 4 Commander (STAR) → 5 Owner.
 *  Each class is a ceiling over the ONE Permission vocabulary. */
export const AUTHORITY_CLASSES = [
  { level: 0, name: 'Observer', permissionCeiling: ['INFORMATIONAL'] as Permission[] },
  { level: 1, name: 'Worker', permissionCeiling: ['INFORMATIONAL', 'READ_ONLY'] as Permission[] },
  { level: 2, name: 'Specialist', permissionCeiling: ['INFORMATIONAL', 'READ_ONLY', 'NAVIGATIONAL', 'ASSISTED'] as Permission[] },
  { level: 3, name: 'Supervisor', permissionCeiling: ['INFORMATIONAL', 'READ_ONLY', 'NAVIGATIONAL', 'ASSISTED', 'APPROVAL_REQUIRED'] as Permission[] },
  { level: 4, name: 'Commander (STAR)', permissionCeiling: ['INFORMATIONAL', 'READ_ONLY', 'NAVIGATIONAL', 'ASSISTED', 'APPROVAL_REQUIRED'] as Permission[] },
  { level: 5, name: 'Owner', permissionCeiling: ['INFORMATIONAL', 'READ_ONLY', 'NAVIGATIONAL', 'ASSISTED', 'APPROVAL_REQUIRED'] as Permission[] },
] as const;

export type AuthorityLevel = (typeof AUTHORITY_CLASSES)[number]['level'];

/** TRANSACTIONAL/UNAVAILABLE appear in no ceiling — never grantable. */
export function authorityCeiling(level: AuthorityLevel): Permission[] {
  return [...(AUTHORITY_CLASSES.find((c) => c.level === level)?.permissionCeiling ?? ['INFORMATIONAL'])];
}

/** Worker economy: costs recorded, UNKNOWN never zero. */
export interface WorkerEconomy {
  spawnCost: number | null;
  runCost: number | null;
  toolCost: number | null;
  missionCost: number | null;
  /** 'UNKNOWN' until a cost is actually recorded. */
  costStatus: 'UNKNOWN' | 'RECORDED';
}

/** Reputation from RECORDED outcomes only. No invented skill
 *  scores; a skill appears only with measured evidence. */
export interface WorkerReputation {
  tasksCompleted: number;
  tasksFailed: number;
  /** null = UNKNOWN until outcomes are recorded. */
  accuracy: number | null;
  measuredSkills: { skill: string; evidence: string; recordedAt: string }[];
}

/** Three memory levels, all via Knowledge Layer single path. */
export type MemoryLevel = 'personal' | 'tribe' | 'world';

/** Bot DNA — no worker without DNA. The full identity record. */
export interface BotDNA {
  workerId: string;
  canonicalName: string;
  type: 'worker';
  parentPrincipalId: string;
  parentWorkerId: string | null;
  tribe: string; // parentPrincipalId's Tribe; departments sit under Tribes
  department: string | null;
  missionId: string;
  authorityLevel: AuthorityLevel;
  permissions: Permission[];
  toolGrants: ToolGrant[];
  knowledgeGrants: string[]; // Knowledge Layer domains granted; [] = none recorded
  memoryLevels: MemoryLevel[];
  maxWorkers: number;
  budgetCeiling: number | null; // null = UNKNOWN/not set, never zero-assumed
  economy: WorkerEconomy;
  reputation: WorkerReputation;
  riskClass: 'LOW' | 'MEDIUM' | 'HIGH' | 'OWNER_GATED_TOUCH';
  createdAt: string;
  retiredAt: string | null;
}

export function botDNA(
  worker: RuntimeWorker,
  extras: Partial<Pick<BotDNA, 'department' | 'authorityLevel' | 'knowledgeGrants' | 'memoryLevels' | 'budgetCeiling' | 'economy' | 'reputation' | 'riskClass'>> = {},
): BotDNA {
  return {
    workerId: worker.workerId,
    canonicalName: worker.canonicalName,
    type: 'worker',
    parentPrincipalId: worker.parentPrincipalId,
    parentWorkerId: worker.parentWorkerId,
    tribe: worker.parentPrincipalId,
    department: extras.department ?? null,
    missionId: worker.missionId,
    authorityLevel: extras.authorityLevel ?? 1,
    permissions: worker.permissions,
    toolGrants: worker.toolGrants,
    knowledgeGrants: extras.knowledgeGrants ?? [],
    memoryLevels: extras.memoryLevels ?? ['personal'],
    maxWorkers: worker.maxWorkers,
    budgetCeiling: extras.budgetCeiling ?? null,
    economy: extras.economy ?? {
      spawnCost: null, runCost: null, toolCost: null, missionCost: null, costStatus: 'UNKNOWN',
    },
    reputation: extras.reputation ?? {
      tasksCompleted: 0, tasksFailed: 0, accuracy: null, measuredSkills: [],
    },
    riskClass: extras.riskClass ?? 'LOW',
    createdAt: worker.createdAt,
    retiredAt: worker.archivedAt,
  };
}

/** Recorded-outcome reputation update. Accuracy derives only
 *  from recorded completions/failures; never asserted. */
export function recordOutcome(rep: WorkerReputation, outcome: 'COMPLETE' | 'FAILED'): WorkerReputation {
  const tasksCompleted = rep.tasksCompleted + (outcome === 'COMPLETE' ? 1 : 0);
  const tasksFailed = rep.tasksFailed + (outcome === 'FAILED' ? 1 : 0);
  const total = tasksCompleted + tasksFailed;
  return {
    ...rep,
    tasksCompleted,
    tasksFailed,
    accuracy: total > 0 ? tasksCompleted / total : null,
  };
}

/** 5-layer security check: permission / tool / data / cost / audit.
 *  Every layer fail-closed; first failure names its layer. */
export function fiveLayerCheck(input: {
  worker: RuntimeWorker;
  toolId: string;
  permissionClass: Permission;
  knowledgeDomain?: string | null;
  knowledgeGrants?: string[];
  estimatedCost?: number | null;
  budgetCeiling?: number | null;
  auditRecorded: boolean;
  now?: number;
}): { allowed: boolean; layer: 'PERMISSION' | 'TOOL' | 'DATA' | 'COST' | 'AUDIT' | 'PASS'; reason: string } {
  const { worker } = input;
  if (worker.lifecycle === 'ARCHIVED' || workerConnection(worker, input.now) !== 'CONNECTED') {
    return { allowed: false, layer: 'PERMISSION', reason: 'Worker archived or NOT_CONNECTED (no fresh heartbeat).' };
  }
  if (NEVER_GRANTABLE.includes(input.permissionClass) || !worker.permissions.includes(input.permissionClass)) {
    return { allowed: false, layer: 'PERMISSION', reason: `Permission class ${input.permissionClass} outside worker ceiling.` };
  }
  const grant = checkToolGrant(worker, input.toolId);
  if (!grant.ok || !grant.value) return { allowed: false, layer: 'TOOL', reason: grant.error ?? 'No tool grant.' };
  if (grant.value.capabilityState !== 'CONNECTED' && grant.value.capabilityState !== 'AVAILABLE') {
    return { allowed: false, layer: 'TOOL', reason: `Tool capability ${grant.value.capabilityState}.` };
  }
  if (input.knowledgeDomain && !(input.knowledgeGrants ?? []).includes(input.knowledgeDomain)) {
    return { allowed: false, layer: 'DATA', reason: `Knowledge domain ${input.knowledgeDomain} not granted (Knowledge Layer single path).` };
  }
  if (input.budgetCeiling != null) {
    if (input.estimatedCost == null) {
      return { allowed: false, layer: 'COST', reason: 'Cost UNKNOWN against a set budget ceiling — fail-closed, never zero.' };
    }
    if (input.estimatedCost > input.budgetCeiling) {
      return { allowed: false, layer: 'COST', reason: 'Estimated cost exceeds budget ceiling.' };
    }
  }
  if (!input.auditRecorded) {
    return { allowed: false, layer: 'AUDIT', reason: 'No audit record — execution without audit is refused.' };
  }
  return { allowed: true, layer: 'PASS', reason: 'All five layers pass (permission/tool/data/cost/audit).' };
}
