/**
 * STAR Command — worker surface model (Lane V, owner ruling
 * Dec 14, 2026: "Open the runtime gate").
 *
 * Pure model; the one import is APPROVED_WORKER_NAMES from
 * principal-registry (single home — tests bundle via esbuild).
 * The UI passes roster data
 * in from the canonical registries; this module never invents
 * a worker, a heartbeat, or activity.
 *
 * Contract with the runtime core (Lane U): wired at integration
 * — the panel reads listWorkers() from runtime-core
 * (mti6_workers_v1). No recorded worker / no fresh heartbeat =
 * NOT_CONNECTED and WORKERS ACTIVE 0; opening the gate does not
 * fabricate a live worker. ACTIVE requires a fresh heartbeat
 * record (<=60s, same window as runtime-core), never a
 * lifecycle label.
 *
 * Prepare flows are PREPARED-terminal: spawn / assign /
 * archive packages are prepared for owner approval; approval
 * records the decision, execution belongs to the runtime
 * core. CAN_EXECUTE stays false for financial actions —
 * workers prepare, the owner approves/signs.
 */

export const STAR_COMMAND_GATE = {
  gate: 'OPEN',
  ruling: 'Owner ruling Dec 14, 2026: "Open the runtime gate"',
  heartbeatEvidence: 'runtime-core mti6_workers_v1 — NOT_CONNECTED until a fresh (<=60s) heartbeat record exists',
  canExecuteFinancial: false,
} as const;

export type RosterKind = 'STAR' | 'TRIBE' | 'ANGEL' | 'WORKER';

export interface RosterEntryInput {
  id: string;
  name: string;
  kind: RosterKind;
  /** Role/assignment label — never a rename of identity. */
  role: string | null;
  /** Parent principal id for workers; null otherwise. */
  parentId: string | null;
  /** Recorded mission id, or null. */
  missionId: string | null;
  lifecycle: string | null;
}

export interface HeartbeatEvidence {
  workerId: string;
  /** ms epoch of the last heartbeat record. */
  lastBeatAt: number;
  source: string;
}

export type WorkerBoardState =
  | 'ACTIVE'
  | 'STALE_HEARTBEAT'
  | 'NOT_CONNECTED'
  | 'ASSIGNED_NO_HEARTBEAT'
  | 'ARCHIVED';

export interface WorkerBoardRow {
  workerId: string;
  name: string;
  parentId: string | null;
  missionId: string | null;
  state: WorkerBoardState;
  derivation: string;
  lastBeatAt: number | null;
}

/** A heartbeat is fresh for 60 seconds; older is STALE, never
 *  silently ACTIVE. */
export const HEARTBEAT_FRESH_MS = 60_000; // matches runtime-core HEARTBEAT_FRESH_MS

export function deriveWorkerBoard(
  workers: RosterEntryInput[],
  heartbeats: HeartbeatEvidence[],
  nowMs: number,
): WorkerBoardRow[] {
  const beats = new Map(heartbeats.map((h) => [h.workerId, h]));
  return workers
    .filter((w) => w.kind === 'WORKER')
    .map((w) => {
      const beat = beats.get(w.id) ?? null;
      if (w.lifecycle === 'RETIRED' || w.lifecycle === 'ARCHIVED') {
        return {
          workerId: w.id, name: w.name, parentId: w.parentId, missionId: w.missionId,
          state: 'ARCHIVED' as const,
          derivation: 'ARCHIVED — history preserved, never deleted, never re-keyed.',
          lastBeatAt: beat?.lastBeatAt ?? null,
        };
      }
      if (beat && nowMs - beat.lastBeatAt <= HEARTBEAT_FRESH_MS) {
        return {
          workerId: w.id, name: w.name, parentId: w.parentId, missionId: w.missionId,
          state: 'ACTIVE' as const,
          derivation: `ACTIVE — fresh heartbeat from ${beat.source}.`,
          lastBeatAt: beat.lastBeatAt,
        };
      }
      if (beat) {
        return {
          workerId: w.id, name: w.name, parentId: w.parentId, missionId: w.missionId,
          state: 'STALE_HEARTBEAT' as const,
          derivation: 'STALE_HEARTBEAT — last heartbeat is older than the freshness window; not claimed active.',
          lastBeatAt: beat.lastBeatAt,
        };
      }
      if (w.missionId) {
        return {
          workerId: w.id, name: w.name, parentId: w.parentId, missionId: w.missionId,
          state: 'ASSIGNED_NO_HEARTBEAT' as const,
          derivation: 'ASSIGNED_NO_HEARTBEAT — mission recorded, no heartbeat evidence; assignment is not activity.',
          lastBeatAt: null,
        };
      }
      return {
        workerId: w.id, name: w.name, parentId: w.parentId, missionId: w.missionId,
        state: 'NOT_CONNECTED' as const,
        derivation: 'NOT_CONNECTED — no heartbeat evidence received.',
        lastBeatAt: null,
      };
    });
}

export interface RosterSummary {
  star: number;
  tribes: number;
  angels: number;
  workersRecorded: number;
  workersActive: number;
  line: string;
}

export function rosterSummary(roster: RosterEntryInput[], board: WorkerBoardRow[]): RosterSummary {
  const star = roster.filter((r) => r.kind === 'STAR').length;
  const tribes = roster.filter((r) => r.kind === 'TRIBE').length;
  const angels = roster.filter((r) => r.kind === 'ANGEL').length;
  const workersRecorded = roster.filter((r) => r.kind === 'WORKER').length;
  const workersActive = board.filter((b) => b.state === 'ACTIVE').length;
  return {
    star, tribes, angels, workersRecorded, workersActive,
    line: `${star} STAR + ${tribes} Tribes + ${angels} Angels + ${workersRecorded} workers recorded · WORKERS ACTIVE ${workersActive}${workersActive === 0 ? ' (NOT_CONNECTED — no heartbeat evidence)' : ''}`,
  };
}

/* ---------------- Prepare flows (owner approves) ---------------- */

/* Single home: principal-registry; re-exported unchanged. */
import { APPROVED_WORKER_NAMES } from './principal-registry';
export { APPROVED_WORKER_NAMES };

export type PrepareKind = 'SPAWN' | 'ASSIGN' | 'ARCHIVE';

export interface PreparePackage {
  kind: PrepareKind;
  state: 'PREPARED';
  summary: string;
  detail: Record<string, string | null>;
  approvalGate: 'OWNER_APPROVAL_REQUIRED';
  execution: 'RUNTIME_CORE — this surface prepares only; nothing spawns, assigns, or archives from the UI alone';
  preparedAt: number;
}

export interface PrepareResult {
  pkg: PreparePackage | null;
  refusal: string | null;
}

export interface PrepareSpawnInput {
  /** Approved registry name, or null for NAME_PENDING. */
  name: string | null;
  parentPrincipalId: string;
  role: string | null;
  firstMissionId: string | null;
  permissions: string[];
  roster: RosterEntryInput[];
  nowMs: number;
}

export function prepareSpawn(input: PrepareSpawnInput): PrepareResult {
  if (!input.firstMissionId) {
    return { pkg: null, refusal: 'Spawn refused: a worker spawns only with an immediate first mission.' };
  }
  const parent = input.roster.find((r) => r.id === input.parentPrincipalId);
  if (!parent) return { pkg: null, refusal: `Spawn refused: parent ${input.parentPrincipalId} is not on the roster.` };
  if (parent.kind === 'ANGEL') {
    return { pkg: null, refusal: 'Spawn refused: Angels are a separate oversight registry — a worker\'s parent is a Tribe principal (or STAR), never an Angel.' };
  }
  if (parent.kind === 'WORKER') {
    return { pkg: null, refusal: 'Spawn refused: parent must be a Tribe principal or STAR on this surface; micro-worker parenting goes through the runtime core.' };
  }
  if (input.name !== null && !(APPROVED_WORKER_NAMES as readonly string[]).includes(input.name)) {
    return { pkg: null, refusal: `Spawn refused: "${input.name}" is not an owner-approved worker name (Solomon, Jacob, David) — use NAME_PENDING instead of guessing.` };
  }
  if (input.permissions.includes('TRANSACTIONAL')) {
    return { pkg: null, refusal: 'Spawn refused: TRANSACTIONAL is validated, never granted to a worker.' };
  }
  const name = input.name ?? 'NAME_PENDING';
  return {
    refusal: null,
    pkg: {
      kind: 'SPAWN', state: 'PREPARED',
      summary: `Spawn ${name} under ${parent.name}${input.role ? ` as ${input.role}` : ''} · first mission ${input.firstMissionId}`,
      detail: {
        name, parentPrincipalId: input.parentPrincipalId, parentName: parent.name,
        role: input.role, firstMissionId: input.firstMissionId,
        permissions: input.permissions.join(', ') || 'INFORMATIONAL, READ_ONLY (default ceiling)',
      },
      approvalGate: 'OWNER_APPROVAL_REQUIRED',
      execution: 'RUNTIME_CORE — this surface prepares only; nothing spawns, assigns, or archives from the UI alone',
      preparedAt: input.nowMs,
    },
  };
}

export function prepareAssign(input: {
  workerId: string; missionId: string | null; roster: RosterEntryInput[]; nowMs: number;
}): PrepareResult {
  const worker = input.roster.find((r) => r.id === input.workerId && r.kind === 'WORKER');
  if (!worker) return { pkg: null, refusal: `Assign refused: ${input.workerId} is not a recorded worker.` };
  if (worker.lifecycle === 'RETIRED' || worker.lifecycle === 'ARCHIVED') {
    return { pkg: null, refusal: 'Assign refused: archived workers are history — never re-keyed, never reassigned.' };
  }
  if (!input.missionId) return { pkg: null, refusal: 'Assign refused: no mission selected.' };
  return {
    refusal: null,
    pkg: {
      kind: 'ASSIGN', state: 'PREPARED',
      summary: `Assign ${worker.name} to mission ${input.missionId}`,
      detail: { workerId: worker.id, workerName: worker.name, missionId: input.missionId, parentId: worker.parentId },
      approvalGate: 'OWNER_APPROVAL_REQUIRED',
      execution: 'RUNTIME_CORE — this surface prepares only; nothing spawns, assigns, or archives from the UI alone',
      preparedAt: input.nowMs,
    },
  };
}

export function prepareArchive(input: {
  workerId: string; reason: string; roster: RosterEntryInput[]; nowMs: number;
}): PrepareResult {
  const worker = input.roster.find((r) => r.id === input.workerId && r.kind === 'WORKER');
  if (!worker) return { pkg: null, refusal: `Archive refused: ${input.workerId} is not a recorded worker.` };
  if (!input.reason.trim()) return { pkg: null, refusal: 'Archive refused: a reason is required — retirement is recorded, never silent.' };
  return {
    refusal: null,
    pkg: {
      kind: 'ARCHIVE', state: 'PREPARED',
      summary: `Archive ${worker.name} — ${input.reason.trim()}`,
      detail: { workerId: worker.id, workerName: worker.name, reason: input.reason.trim(), parentId: worker.parentId },
      approvalGate: 'OWNER_APPROVAL_REQUIRED',
      execution: 'RUNTIME_CORE — this surface prepares only; nothing spawns, assigns, or archives from the UI alone',
      preparedAt: input.nowMs,
    },
  };
}

/* ---------------- Mission linkage + audit attribution ---------------- */

export interface MissionLinkRow {
  missionId: string;
  title: string;
  state: string;
  principalId: string | null;
  workers: string[];
  line: string;
}

export function missionLinkage(
  missions: { id: string; title: string; state: string; principalId: string | null }[],
  roster: RosterEntryInput[],
): MissionLinkRow[] {
  return missions.map((m) => {
    const workers = roster
      .filter((r) => r.kind === 'WORKER' && r.missionId === m.id)
      .map((r) => r.name);
    return {
      missionId: m.id, title: m.title, state: m.state, principalId: m.principalId, workers,
      line: workers.length
        ? `${workers.length} worker(s) recorded on this mission: ${workers.join(', ')}`
        : 'No worker recorded on this mission — principal-level record only.',
    };
  });
}

export interface AuditLike {
  recordId: string;
  at: number;
  actorKind: string;
  actorId: string | null;
  action: string;
  result: string;
  reason: string;
}

export function auditAttributionLine(a: AuditLike): string {
  const actor = a.actorKind === 'angel' && a.actorId
    ? `ANGEL ${a.actorId}`
    : a.actorId ?? a.actorKind;
  return `${actor} · ${a.action} · ${a.result} — ${a.reason}`;
}

export function workerAuditRows(audit: AuditLike[]): AuditLike[] {
  return audit.filter(
    (a) => a.actorKind === 'worker' || a.action.includes('WORKER') || a.action.includes('WORKFORCE'),
  );
}

/* ---- Sovereign workforce architecture (owner-endorsed Dec 14) ----
 * Owner → STAR → Tribes → Departments → Workers → Micro Workers.
 * NAME RULING PENDING: Tribe names JUDAH..BENJAMIN stay;
 * ATHENA/TITAN-style names are role assignments only unless the
 * owner rules otherwise — never identity renames. */

export const NAME_RULING = {
  status: 'PENDING',
  line: 'Tribe names JUDAH..BENJAMIN stay. ATHENA/TITAN-style names are role assignments only unless the owner rules otherwise.',
} as const;

export const SOVEREIGN_HIERARCHY = [
  'OWNER', 'STAR', 'TRIBES', 'DEPARTMENTS', 'WORKERS', 'MICRO_WORKERS',
] as const;

export type AuthorityClass =
  | 'OWNER_SOVEREIGN'
  | 'STAR_COMMAND'
  | 'TRIBE_PRINCIPAL'
  | 'ANGEL_OVERSIGHT'
  | 'WORKER_PREPARE_ONLY'
  | 'MICRO_WORKER_SCOPED';

export function authorityClassFor(entry: RosterEntryInput, microWorker = false): {
  cls: AuthorityClass; badge: string; line: string;
} {
  switch (entry.kind) {
    case 'STAR':
      return { cls: 'STAR_COMMAND', badge: 'STAR COMMAND', line: 'Commands Tribes/workers, reports to the owner. Prepares; owner approves/signs.' };
    case 'TRIBE':
      return { cls: 'TRIBE_PRINCIPAL', badge: 'TRIBE PRINCIPAL', line: 'Principal seat — identity permanent, role is an assignment. Permission ceiling for its workers.' };
    case 'ANGEL':
      return { cls: 'ANGEL_OVERSIGHT', badge: 'ANGEL OVERSIGHT', line: 'Separate oversight registry — visibility, not worker parenting.' };
    case 'WORKER':
      return microWorker
        ? { cls: 'MICRO_WORKER_SCOPED', badge: 'MICRO WORKER', line: 'Single-purpose scope; never holds a permission its parent lacks.' }
        : { cls: 'WORKER_PREPARE_ONLY', badge: 'WORKER · PREPARE ONLY', line: 'Prepares work for owner approval; no financial execution.' };
  }
}

export interface RecordedEvidence {
  missionsRun: number;
  missionsSucceeded: number;
  /** Recorded cost in USD, or null = UNKNOWN (never zero-filled). */
  recordedCostUsd: number | null;
}

export interface BotDnaCard {
  id: string;
  name: string;
  kind: RosterKind;
  authority: AuthorityClass;
  badge: string;
  parentId: string | null;
  role: string | null;
  missionId: string | null;
  costLine: string;
  reputationLine: string;
}

/** Bot DNA card — cost/reputation from recorded evidence ONLY.
 *  No evidence = UNKNOWN / UNMEASURED, never a score, never 0. */
export function botDnaCard(entry: RosterEntryInput, evidence: RecordedEvidence | null, microWorker = false): BotDnaCard {
  const auth = authorityClassFor(entry, microWorker);
  const costLine = evidence && evidence.recordedCostUsd !== null
    ? `Cost (recorded): $${evidence.recordedCostUsd.toFixed(2)}`
    : 'Cost: UNKNOWN — no recorded spend evidence (never zero-filled)';
  const reputationLine = evidence && evidence.missionsRun > 0
    ? `Reputation (recorded): ${evidence.missionsSucceeded}/${evidence.missionsRun} missions succeeded`
    : 'Reputation: UNMEASURED — no recorded missions yet (no score invented)';
  return {
    id: entry.id, name: entry.name, kind: entry.kind,
    authority: auth.cls, badge: auth.badge,
    parentId: entry.parentId, role: entry.role, missionId: entry.missionId,
    costLine, reputationLine,
  };
}

export interface HierarchyNode {
  level: string;
  label: string;
  count: number;
  line: string;
}

export function hierarchyView(roster: RosterEntryInput[], microWorkerCount = 0): HierarchyNode[] {
  const n = (k: RosterKind) => roster.filter((r) => r.kind === k).length;
  return [
    { level: 'OWNER', label: 'Owner', count: 1, line: 'Sovereign — approves and signs; bots prepare.' },
    { level: 'STAR', label: 'STAR', count: n('STAR'), line: 'Command above the Tribes.' },
    { level: 'TRIBES', label: 'Tribes', count: n('TRIBE'), line: '12 principal seats, JUDAH..BENJAMIN.' },
    { level: 'DEPARTMENTS', label: 'Departments', count: 0, line: 'Divisions are attributes of Tribe/worker rows, not separate principals — count UNKNOWN until recorded.' },
    { level: 'WORKERS', label: 'Workers', count: n('WORKER'), line: n('WORKER') === 0 ? '0 recorded — fills only through missions.' : 'Recorded workers.' },
    { level: 'MICRO_WORKERS', label: 'Micro Workers', count: microWorkerCount, line: microWorkerCount === 0 ? '0 recorded — single-purpose, parent-scoped.' : 'Recorded micro workers.' },
  ];
}
