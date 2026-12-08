/**
 * Tribe Registry — Priority 2 of the owner's multi-track bot plan.
 *
 * The Registry is the roster the manager reads: 12 canonical
 * Tribe principals (identity — permanent, from the roster, never
 * stored), each with a changeable assignment role (from the
 * snapshot — the single role store), a permission class and a
 * knowledge-access table (Registry-owned, stored per-principal),
 * and derived mission queues, status, tasks, workers, and history.
 *
 * Design decisions (spec §3):
 *  - D1 WRAP: the Registry wraps the snapshot
 *    (mti6_principal_assignments_v1) — it never keeps a second
 *    copy of a principal's role. The Registry record is a JOIN
 *    at read time: roster identity + snapshot row + registry
 *    row + derived mission/task/worker views. principalRecordFor
 *    takes its inputs as arguments and never imports a store —
 *    exactly like angelStatusFor(angel, alerts).
 *  - D2: the directive's 12 roles are assignable; 'Analysis'
 *    stays loadable as LEGACY (never offered, refused for new
 *    assignments). The vocabulary lives in
 *    principal-assignments.ts — one authority; this module
 *    re-exports it.
 *  - D4: status is derived, never stored, strict precedence
 *    ACTIVE > BLOCKED > PAUSED > ASSIGNED > UNASSIGNED, always
 *    with a derivation line. A status never claims a live worker.
 *  - D5: permission class per principal, default
 *    [INFORMATIONAL, READ_ONLY]; owner-only UI changes; STAR
 *    cannot grant; TRANSACTIONAL refused always; a principal's
 *    class is a ceiling for workers spawned under it (Priority 6).
 *  - D6: knowledge access — one uniform default table, stored
 *    per-principal, enforced by Priority 3 at read time; until
 *    then stored + displayed only, with the "not yet live"
 *    notice.
 *  - D7: role/task changes record their true actor
 *    ('owner' | 'star' | 'system').
 *  - D9: the Registry stores no worker records. Ownership is
 *    derived from WorkerRecord.parentTribeId. Until Priority 6
 *    wires the engine, workers are [] and the UI shows
 *    "0 workers recorded — engine not connected".
 *  - D11: localStorage, same pattern as missions/tasks/
 *    telemetry. IndexedDB stays v3 — no v4 proposal.
 *
 * Truthfulness: exactly 12 principals, no fabricated roles,
 * missions, workers, or activity. A principal with no role
 * reads UNASSIGNED; with no missions, "0 missions"; with no
 * workers, "0 workers recorded — engine not connected".
 * UNKNOWN is never zero; NO DATA stays NO DATA.
 *
 * What this module does NOT do (spec §10): no worker spawning,
 * no Knowledge Layer enforcement, no console HUD, no WF-3
 * aggregation, no financial execution (CAN_EXECUTE = false,
 * always), no STAR status reporting from chat.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import {
  LEGACY_ROLE_REFUSAL,
  isAssignableRole,
  isLoadableRole,
  type AssignmentMap,
} from './principal-assignments';
import {
  MISSION_TERMINAL_STATES,
  principalDisplayName,
  type Mission,
  type MissionAssignment,
  type MissionState,
} from './missions';
import type { MissionEvent } from './mission-events';
import type { WorkerTask } from './worker-tasks';
import { isKnownPermission, type Permission } from './permissions';
import {
  REGISTRY_EVENTS_KEY,
  loadRegistryEvents,
  recordRegistryEvent,
  type RegistryEvent,
} from './registry-events';
import {
  auditTimestampToMs,
  recordAuditEvent,
  type AuditActor,
  type AuditApproval,
} from './audit-trail';
import type { WorkerRecord } from './worker-engine-types';

// Re-export the single role authority (principal-assignments.ts).
export {
  LEGACY_ROLE_LABELS,
  LEGACY_ROLE_REFUSAL,
  LOADABLE_ROLE_LABELS,
  ROLE_LABELS,
  isAssignableRole,
  isLoadableRole,
  type RoleLabel,
} from './principal-assignments';

export const REGISTRY_STORE_KEY = 'mti6_tribe_registry_v1';

/* --- Manasseh → Dan reconciliation (Workstream D, 2026-12-08) ------
 * Constitution v1.2 §22.1 item 19 (ruled: keep Dan; "Twelve Means
 * Twelve") + MAP-WORKFORCE-REGISTRY §2.2. Recorded HERE as the
 * reviewed change, before any Tribe profile is filled from the
 * code roster:
 *   1. Code roster entry MANASSEH ↔ canonical Tribe DAN
 *      (Sentinel + Verification Function, Sentinel Division).
 *      Every field the code roster holds for Manasseh is re-keyed
 *      to Dan in the record below, with the old key preserved as
 *      a SUPERSEDED ALIAS, never deleted.
 *   2. Manasseh is reserved as its own Registry entry: kind
 *      AUXILIARY_HOUSE_CANDIDATE, status RESERVED, no Tribe seat,
 *      no Division, no workers, no permissions. It is NOT a
 *      thirteenth Tribe.
 * The canonical twelve live in src/workforce/tribes.ts (the
 * Workforce Registry). The code roster itself (src/worlds-data.ts
 * TRIBE_PRINCIPALS, js/tribe-principals.js) is NOT silently edited
 * here: stored snapshots key on `tribe-manasseh`, and the roster
 * is the verbatim mirror of js/tribe-principals.js — the roster
 * re-key is a separate, Daniel-reviewed change. This record is
 * the bridge: workforce lookups translate `tribe-manasseh` to
 * `tribe-dan` via reconcileCodeRosterId, and a query for
 * Manasseh returns the RESERVED entry, not a Tribe. */
export const MANASSEH_DAN_RECONCILIATION = {
  codeRosterId: 'tribe-manasseh',
  codeRosterDisplayName: 'MANASSEH',
  codeRosterOrder: 6,
  canonicalTribeId: 'tribe-dan',
  canonicalTribeName: 'DAN',
  canonicalFunction: 'Sentinel + Verification Function',
  canonicalDivision: 'sentinel',
  supersededAlias: 'tribe-manasseh',
  supersededAliasStatus: 'SUPERSEDED — preserved, never deleted, never a Tribe seat',
  ruling: 'Constitution v1.2 §22.1 item 19 — keep Dan; "Twelve Means Twelve" (Daniel, 2026-12-07 22:34 EST).',
  rekeyedFields: [
    { field: 'id', from: 'tribe-manasseh', to: 'tribe-dan' },
    { field: 'displayName', from: 'MANASSEH', to: 'DAN' },
    { field: 'order', from: 6, to: 4 },
  ],
} as const;

export const RESERVED_MANASSEH_ENTRY = {
  id: 'reserved-manasseh',
  name: 'Manasseh',
  kind: 'AUXILIARY_HOUSE_CANDIDATE',
  status: 'RESERVED',
  tribeSeat: null,
  division: null,
  workers: [],
  permissions: [],
  note: 'Reserved as a possible future Auxiliary House / Expansion House / Sub-Order (Constitution v1.2 §22.1 item 19). Not a Tribe. Not a Division. No workers. No permissions.',
} as const;

/** Translate a code-roster principal id to its canonical Tribe
 *  id. `tribe-manasseh` reconciles to `tribe-dan`; other
 *  canonical code-roster ids pass through unchanged. Unknown ids
 *  return null — never guessed. */
export function reconcileCodeRosterId(codeRosterId: string): string | null {
  if (codeRosterId === 'tribe-manasseh') return 'tribe-dan';
  if (isCanonicalPrincipalId(codeRosterId)) return codeRosterId;
  return null;
}

const canonicalIds = new Set(TRIBE_PRINCIPALS.map((p) => p.id));

export function isCanonicalPrincipalId(value: unknown): value is string {
  return typeof value === 'string' && canonicalIds.has(value);
}

function principalRefusal(id: string): string {
  if (id.startsWith('angel-')) return 'Angels are never Tribe principals.';
  const lower = id.trim().toLowerCase();
  if (lower === 'star' || lower === 'star-3.0' || lower === 'star 3.0')
    return 'STAR is not a Tribe principal.';
  return `Unknown principal id: ${id}.`;
}

// --- Knowledge access (§4.5) -----------------------------------------------

export type KnowledgeAccessLevel = 'READ' | 'RESTRICTED' | 'PROHIBITED';

export interface KnowledgeAccess {
  worldEngine: KnowledgeAccessLevel;
  encyclopedia: KnowledgeAccessLevel;
  lendingIntelligence: KnowledgeAccessLevel;
  search: KnowledgeAccessLevel;
  /** Reserved connection point — the Resource Engine source does
   *  not exist yet in the app, so this row is a placeholder, not
   *  a live permission (added Dec 3 ~22:52 EST at the owner's
   *  direction). */
  resourceEngine: KnowledgeAccessLevel;
  /** Absent for Angels (G1-OQ-3 OPEN — Angels have no Settings
   *  row; a read against it is refused as unregistered-for-this-
   *  actor). Stored Registry rows always carry all seven keys;
   *  isValidKnowledgeAccess still requires them. */
  settings?: KnowledgeAccessLevel;
  financialExecution: KnowledgeAccessLevel;
}

export const DEFAULT_KNOWLEDGE_ACCESS: KnowledgeAccess = {
  worldEngine: 'READ',
  encyclopedia: 'READ',
  lendingIntelligence: 'READ',
  search: 'READ',
  resourceEngine: 'READ',
  settings: 'RESTRICTED',
  financialExecution: 'PROHIBITED',
};

export const KNOWLEDGE_DOMAINS: { key: keyof KnowledgeAccess; label: string; reserved?: boolean }[] = [
  { key: 'worldEngine', label: 'World Engine' },
  { key: 'encyclopedia', label: 'Encyclopedia' },
  { key: 'lendingIntelligence', label: 'Lending Intelligence' },
  { key: 'search', label: 'Search' },
  { key: 'resourceEngine', label: 'Resource Engine', reserved: true },
  { key: 'settings', label: 'Settings' },
  { key: 'financialExecution', label: 'Financial Execution' },
];

const KNOWLEDGE_LEVELS: readonly string[] = ['READ', 'RESTRICTED', 'PROHIBITED'];

// --- Registry rows (§5) -----------------------------------------------------

export interface RegistryRecord {
  principalId: string;
  permissionClass: Permission[];
  knowledgeAccess: KnowledgeAccess;
  updatedAt: number;
}

export type RegistryRowMap = Record<string, RegistryRecord>;

export const DEFAULT_PERMISSION_CLASS: Permission[] = ['INFORMATIONAL', 'READ_ONLY'];

/** A permission class is valid when it is a non-empty subset of
 *  PERMISSIONS with no TRANSACTIONAL and no UNAVAILABLE (spec §8,
 *  UQ-4 RULED Dec 4 ~15:24: UNAVAILABLE is a system state, not a
 *  grant — a stored class containing it is malformed). */
export function isValidPermissionClass(value: unknown): value is Permission[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((p) => isKnownPermission(p) && p !== 'TRANSACTIONAL' && p !== 'UNAVAILABLE')
  );
}

function isValidKnowledgeAccess(value: unknown): value is KnowledgeAccess {
  if (!value || typeof value !== 'object') return false;
  const k = value as KnowledgeAccess;
  for (const { key } of KNOWLEDGE_DOMAINS) {
    if (typeof k[key] !== 'string' || !KNOWLEDGE_LEVELS.includes(k[key])) return false;
  }
  // financialExecution is always PROHIBITED — a record that sets
  // it otherwise fails validation and is treated as missing.
  if (k.financialExecution !== 'PROHIBITED') return false;
  return true;
}

export function isStoredRegistryRow(raw: unknown): raw is RegistryRecord {
  if (!raw || typeof raw !== 'object') return false;
  const r = raw as RegistryRecord;
  if (typeof r.principalId !== 'string' || !canonicalIds.has(r.principalId)) return false;
  if (!isValidPermissionClass(r.permissionClass)) return false;
  if (!isValidKnowledgeAccess(r.knowledgeAccess)) return false;
  if (typeof r.updatedAt !== 'number') return false;
  return true;
}

export function loadRegistryRows(): RegistryRowMap {
  const map: RegistryRowMap = {};
  try {
    if (typeof localStorage === 'undefined') return map;
    const raw = localStorage.getItem(REGISTRY_STORE_KEY);
    if (!raw) return map;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return map;
    for (const row of parsed) {
      if (isStoredRegistryRow(row)) map[row.principalId] = row;
    }
  } catch {
    return {};
  }
  return map;
}

export function saveRegistryRows(rows: RegistryRowMap): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(REGISTRY_STORE_KEY, JSON.stringify(Object.values(rows)));
  } catch {
    /* storage unavailable — rows stay in memory for this session */
  }
}

// --- Permission + knowledge setters (§7) -----------------------------------
// Audit-trail wiring (P3 Audit Trail, OQ-P3-2–OQ-P3-5 RULED Dec 4
// ~17:20): every Registry change writes ONE audit record in the
// same function that performs the change (the WF-2 §7 "written
// together" rule). The RegistryEvent and the audit record are
// two records of the same change in two stores — the audit
// record is the one that carries the approval (P3 §1.9).
// The REGISTRY_ROW_CREATED side effect (upsertRow) writes NO
// separate audit record: one recording per change, and the row
// creation is part of the same change.

/** The audit actor for a Registry change: the `by` param is
 *  the performer ('owner' | 'star' | 'system' are all audit
 *  actor kinds). */
function registryChangeActor(by: 'owner' | 'star' | 'system'): AuditActor {
  return { kind: by };
}

/** Build the approval carried on an audit record for an
 *  owner-only Registry change (P3 §1.9). The owner performing
 *  the change IS the approver — the approval is the owner's
 *  decision in the console / Registry section, scope + reason
 *  from the change. Channel is 'UNKNOWN': the approval
 *  happened in-app, which is neither a chat approval nor an
 *  approval card, and the spec's channel union has no value
 *  for it — never guessed. Only the owner approves; a change
 *  performed by anyone else carries approval null (the record
 *  still stands — a STAR permission change would be a trail
 *  defect to surface, not a silent null). */
function registryChangeApproval(
  by: 'owner' | 'star' | 'system',
  scope: string,
  note?: string,
): AuditApproval | null {
  if (by !== 'owner') return null;
  return {
    approvedBy: 'owner',
    approvedAt: Date.now(),
    scope,
    reason: note && note.trim() ? note.trim() : 'UNKNOWN',
    channel: 'UNKNOWN',
  };
}

export interface RegistrySetResult {
  rows: RegistryRowMap;
  error: string | null;
}

function upsertRow(
  rows: RegistryRowMap,
  principalId: string,
  by: 'owner' | 'star' | 'system',
): { rows: RegistryRowMap; created: boolean; row: RegistryRecord } {
  const existing = rows[principalId];
  if (existing) return { rows, created: false, row: { ...existing } };
  // First write for this principal: the row comes into
  // existence with defaults. Rows are never seeded — a fresh
  // profile has no rows at all.
  const row: RegistryRecord = {
    principalId,
    permissionClass: [...DEFAULT_PERMISSION_CLASS],
    knowledgeAccess: { ...DEFAULT_KNOWLEDGE_ACCESS },
    updatedAt: Date.now(),
  };
  recordRegistryEvent({
    kind: 'REGISTRY_ROW_CREATED',
    principalId,
    by,
    detail: `First Registry row written for ${principalDisplayName(principalId)} (defaults applied).`,
  });
  return { rows: { ...rows, [principalId]: row }, created: true, row };
}

/** Set a principal's permission class (owner-only UI action).
 *  TRANSACTIONAL is refused always — and the refusal is logged
 *  as a REGISTRY_PERMISSION_SET refusal note, never silent.
 *  UNAVAILABLE is refused the same way (UQ-4 RULED Dec 4 ~15:24):
 *  it is a system state, not a grant, so a class containing it is
 *  malformed and never stored. */
export function setPermissionClass(
  rows: RegistryRowMap,
  principalId: string,
  permissionClass: Permission[],
  by: 'owner' | 'star' | 'system',
  note?: string,
): RegistrySetResult {
  if (!isCanonicalPrincipalId(principalId))
    return { rows, error: principalRefusal(principalId) };
  if (Array.isArray(permissionClass) && permissionClass.includes('TRANSACTIONAL' as Permission)) {
    recordRegistryEvent({
      kind: 'REGISTRY_PERMISSION_SET',
      principalId,
      by,
      detail: `Refused: TRANSACTIONAL cannot be granted to ${principalDisplayName(principalId)}.`,
      ...(note ? { note } : {}),
    });
    // Refused attempt at an approval-gated action (P3 §5.2):
    // result REFUSED, approval null — the change never happened.
    recordAuditEvent({
      actor: registryChangeActor(by),
      target: { kind: 'principal', principalId },
      action: 'REGISTRY_PERMISSION_SET',
      inputs: {
        before: [...(rows[principalId]?.permissionClass ?? DEFAULT_PERMISSION_CLASS)],
        after: [...permissionClass],
      },
      outputs: { resultingClass: [...(rows[principalId]?.permissionClass ?? DEFAULT_PERMISSION_CLASS)] },
      result: 'REFUSED',
      reason: 'TRANSACTIONAL is refused always — never granted, never enabled.',
      approval: null,
      gateType: 'Approval',
    });
    return {
      rows,
      error: 'TRANSACTIONAL is refused in a permission class — it is validated, never granted.',
    };
  }
  if (Array.isArray(permissionClass) && permissionClass.includes('UNAVAILABLE' as Permission)) {
    recordRegistryEvent({
      kind: 'REGISTRY_PERMISSION_SET',
      principalId,
      by,
      detail: `Refused: UNAVAILABLE cannot be stored in a permission class for ${principalDisplayName(principalId)} — it is a system state, not a grant.`,
      ...(note ? { note } : {}),
    });
    recordAuditEvent({
      actor: registryChangeActor(by),
      target: { kind: 'principal', principalId },
      action: 'REGISTRY_PERMISSION_SET',
      inputs: {
        before: [...(rows[principalId]?.permissionClass ?? DEFAULT_PERMISSION_CLASS)],
        after: [...permissionClass],
      },
      outputs: { resultingClass: [...(rows[principalId]?.permissionClass ?? DEFAULT_PERMISSION_CLASS)] },
      result: 'REFUSED',
      reason: 'UNAVAILABLE is refused in a permission class — it is a system state, not a grant.',
      approval: null,
      gateType: 'Approval',
    });
    return {
      rows,
      error: 'UNAVAILABLE is refused in a permission class — it is a system state, not a grant.',
    };
  }
  if (!isValidPermissionClass(permissionClass))
    return {
      rows,
      error: 'Permission class must name at least one known, non-transactional permission.',
    };
  const up = upsertRow(rows, principalId, by);
  const oldClass = up.created ? [...DEFAULT_PERMISSION_CLASS] : [...up.row.permissionClass];
  const next: RegistryRecord = {
    ...up.row,
    permissionClass: [...permissionClass],
    updatedAt: Date.now(),
  };
  const nextRows = { ...up.rows, [principalId]: next };
  saveRegistryRows(nextRows);
  recordRegistryEvent({
    kind: 'REGISTRY_PERMISSION_SET',
    principalId,
    by,
    detail: `Permissions: ${oldClass.join(', ')} → ${permissionClass.join(', ')}.`,
    ...(note ? { note } : {}),
  });
  recordAuditEvent({
    actor: registryChangeActor(by),
    target: { kind: 'principal', principalId },
    action: 'REGISTRY_PERMISSION_SET',
    inputs: { before: [...oldClass], after: [...permissionClass] },
    outputs: { resultingClass: [...permissionClass] },
    result: 'SUCCESS',
    reason:
      note && note.trim()
        ? note.trim()
        : `Permissions: ${oldClass.join(', ')} → ${permissionClass.join(', ')}.`,
    approval: registryChangeApproval(
      by,
      `Set ${principalDisplayName(principalId)} permission class to ${permissionClass.join(', ')} (owner Registry action)`,
      note,
    ),
    gateType: 'Approval',
  });
  return { rows: nextRows, error: null };
}

/** Set one domain of a principal's knowledge-access table
 *  (owner-only UI action). financialExecution is not editable —
 *  it is always PROHIBITED; changing it would be a new owner
 *  ruling, not a Registry edit. */
export function setKnowledgeAccess(
  rows: RegistryRowMap,
  principalId: string,
  domain: keyof KnowledgeAccess,
  level: KnowledgeAccessLevel,
  by: 'owner' | 'star' | 'system',
  note?: string,
): RegistrySetResult {
  if (!isCanonicalPrincipalId(principalId))
    return { rows, error: principalRefusal(principalId) };
  if (!KNOWLEDGE_DOMAINS.some((d) => d.key === domain))
    return { rows, error: `Unknown knowledge domain: ${String(domain)}.` };
  if (!KNOWLEDGE_LEVELS.includes(level))
    return { rows, error: `Unknown knowledge-access level: ${String(level)}.` };
  if (domain === 'financialExecution')
    return {
      rows,
      error: 'financialExecution is always PROHIBITED and cannot be changed.',
    };
  const up = upsertRow(rows, principalId, by);
  const label = KNOWLEDGE_DOMAINS.find((d) => d.key === domain)?.label ?? domain;
  const oldLevel = up.created ? DEFAULT_KNOWLEDGE_ACCESS[domain] : up.row.knowledgeAccess[domain];
  const next: RegistryRecord = {
    ...up.row,
    knowledgeAccess: { ...up.row.knowledgeAccess, [domain]: level },
    updatedAt: Date.now(),
  };
  const nextRows = { ...up.rows, [principalId]: next };
  saveRegistryRows(nextRows);
  recordRegistryEvent({
    kind: 'REGISTRY_KNOWLEDGE_SET',
    principalId,
    by,
    detail: `Knowledge: ${label} ${oldLevel} → ${level}.`,
    ...(note ? { note } : {}),
  });
  recordAuditEvent({
    actor: registryChangeActor(by),
    target: { kind: 'principal', principalId },
    action: 'REGISTRY_KNOWLEDGE_SET',
    inputs: { domain, before: oldLevel, after: level },
    outputs: { resultingLevel: level },
    result: 'SUCCESS',
    reason: note && note.trim() ? note.trim() : `Knowledge: ${label} ${oldLevel} → ${level}.`,
    approval: registryChangeApproval(
      by,
      `Set ${principalDisplayName(principalId)} knowledge access — ${label} ${oldLevel} → ${level} (owner Registry action)`,
      note,
    ),
    gateType: 'Approval',
  });
  return { rows: nextRows, error: null };
}

// --- Derived views (§4) ------------------------------------------------------

export type PrincipalStatus = 'UNASSIGNED' | 'ASSIGNED' | 'ACTIVE' | 'BLOCKED' | 'PAUSED';

export interface PrincipalMissionQueue {
  /** Assigned, not yet started: state DRAFT or QUEUED. Ordered by
   *  priority (Critical → High → Medium → Low), then createdAt. */
  queued: Mission[];
  /** Assigned and started or paused: state ACTIVE or PAUSED. */
  active: Mission[];
  /** Assigned and blocked: state BLOCKED. */
  blocked: Mission[];
  /** Assigned and terminal: state COMPLETE, FAILED, or CANCELED. */
  completed: Mission[];
  counts: { queued: number; active: number; blocked: number; completed: number };
}

export interface PrincipalTaskSummary {
  /** Tasks with task.principal === principal.id, state not terminal. */
  open: WorkerTask[];
  /** The same, state COMPLETE. */
  completed: WorkerTask[];
  openCount: number;
  /** The snapshot's free-text currentTask note (D8), or null. */
  note: string | null;
}

export interface PrincipalWorkerSummary {
  /** WorkerRecords whose parentTribeId === principal.id. */
  workers: WorkerRecord[];
  count: number;
  /** Engine truth: always 0 / NOT_CONNECTED until a real runtime
   *  exists (Priority 6). The Registry never claims a live worker. */
  liveCount: number;
  runtimeState: string;
  /** Canonical names, or NAME_PENDING where the name is not approved. */
  names: string[];
}

export interface RegistryHistoryEntry {
  /** F3 Part 1 — ms since epoch (canonical audit timestamp).
   *  Event sources already emit ms; snapshot/mission history
   *  entries (ISO strings in their own stores) are normalized
   *  to ms at construction in mergedHistoryFor, so the sort
   *  below always compares numbers. */
  at: number;
  source: 'ROLE' | 'REGISTRY' | 'MISSION';
  // 'angel' joined the union with OQ-P3-5 (additive `angelId`
  // + 'angel' in `by` on the mission and registry event
  // shapes): an Angel-attributed event renders as the Angel
  // in history, never coerced to 'owner'.
  by: 'owner' | 'star' | 'system' | 'angel' | null;
  change: string;
  note: string;
}

export interface TribePrincipalRecord {
  /** Identity — from the roster, never stored. */
  id: string;
  displayName: string;
  order: number;
  /** Current assignment — from the snapshot (D1). Null = UNASSIGNED. */
  currentRole: string | null;
  currentRoleIsLegacy: boolean;
  currentTask: string | null;
  /** Permissions + knowledge — from the Registry key (D5, D6).
   *  Effective values: stored row, or defaults when no row exists. */
  permissionClass: Permission[];
  knowledgeAccess: KnowledgeAccess;
  /** True when a Registry row is stored for this principal; false
   *  when the values above are defaults (spec §5 — the UI shows
   *  defaults as defaults, not as a stored record). */
  registryRowStored: boolean;
  /** Derived — missions, tasks, workers (§4.3, §4.6). Never stored. */
  status: PrincipalStatus;
  statusDerivation: string;
  missionQueue: PrincipalMissionQueue;
  openTasks: PrincipalTaskSummary;
  workers: PrincipalWorkerSummary;
  /** Audit — merged, newest first (§4.7). */
  history: RegistryHistoryEntry[];
}

export interface RegistryInputs {
  assignments: AssignmentMap;
  registryRows: RegistryRowMap;
  missions: Mission[];
  missionAssignments: MissionAssignment[];
  tasks: WorkerTask[];
  missionEvents: MissionEvent[];
  registryEvents: RegistryEvent[];
  workers: WorkerRecord[];
}

const PRIORITY_RANK: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

/** WorkerRecords owned by a principal (D9). Defined here for
 *  Priority 6 to call; the Registry stores nothing about workers. */
export function workersUnder(principalId: string, workers: WorkerRecord[]): WorkerRecord[] {
  return workers.filter(
    (w) => w.parentTribeId === principalId || w.parentPrincipalId === principalId,
  );
}

export function missionQueueFor(principalId: string, missions: Mission[]): PrincipalMissionQueue {
  const held = missions.filter((m) => m.principalId === principalId);
  const queued = held
    .filter((m) => m.state === 'DRAFT' || m.state === 'QUEUED')
    .sort(
      (a, b) =>
        (PRIORITY_RANK[a.priority] ?? 99) - (PRIORITY_RANK[b.priority] ?? 99) ||
        (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0),
    );
  // Active / blocked / completed keep store order (newest first,
  // matching the Missions section); only the queued bucket has a
  // specified order (spec §4.3).
  const active = held.filter((m) => m.state === 'ACTIVE' || m.state === 'PAUSED');
  const blocked = held.filter((m) => m.state === 'BLOCKED');
  const completed = held.filter((m) =>
    (MISSION_TERMINAL_STATES as readonly string[]).includes(m.state),
  );
  return {
    queued,
    active,
    blocked,
    completed,
    counts: {
      queued: queued.length,
      active: active.length,
      blocked: blocked.length,
      completed: completed.length,
    },
  };
}

/** Task terminal states (worker-tasks.ts: TASK_TRANSITIONS —
 *  COMPLETE / FAILED / CANCELED have no outgoing transition). */
const TASK_TERMINAL_STATES: readonly string[] = ['COMPLETE', 'FAILED', 'CANCELED'];

function taskSummaryFor(
  principalId: string,
  tasks: WorkerTask[],
  note: string | null,
): PrincipalTaskSummary {
  const mine = tasks.filter((t) => t.principal === principalId);
  const open = mine.filter((t) => !TASK_TERMINAL_STATES.includes(t.state));
  const completed = mine.filter((t) => t.state === 'COMPLETE');
  return { open, completed, openCount: open.length, note };
}

function workerSummaryFor(principalId: string, workers: WorkerRecord[]): PrincipalWorkerSummary {
  const owned = workersUnder(principalId, workers);
  return {
    workers: owned,
    count: owned.length,
    liveCount: 0,
    runtimeState: 'NOT_CONNECTED',
    names: owned.map((w) =>
      w.approvalState === 'APPROVED' && w.canonicalName ? w.canonicalName : 'NAME_PENDING',
    ),
  };
}

/** Missions a principal holds or held: current principalId, or
 *  any assignment row naming the principal (spec §4.3 rule 6). */
function heldMissionIds(
  principalId: string,
  missions: Mission[],
  missionAssignments: MissionAssignment[],
): Set<string> {
  const ids = new Set<string>();
  for (const m of missions) {
    if (m.principalId === principalId) ids.add(m.id);
  }
  for (const a of missionAssignments) {
    if (a.principalId === principalId) ids.add(a.missionId);
  }
  return ids;
}

function mergedHistoryFor(principalId: string, inputs: RegistryInputs): RegistryHistoryEntry[] {
  const entries: RegistryHistoryEntry[] = [];
  const snapshot = inputs.assignments[principalId];
  if (snapshot) {
    for (const h of snapshot.history) {
      entries.push({
        at: auditTimestampToMs(h.at),
        source: 'ROLE',
        by: h.by === 'star' ? 'star' : h.by === 'system' ? 'system' : 'owner',
        change: h.change,
        note: h.note,
      });
    }
  }
  for (const e of inputs.registryEvents) {
    if (e.principalId !== principalId) continue;
    entries.push({ at: e.at, source: 'REGISTRY', by: e.by, change: e.kind, note: e.detail });
  }
  const held = heldMissionIds(principalId, inputs.missions, inputs.missionAssignments);
  for (const e of inputs.missionEvents) {
    if (e.principalId !== principalId && !held.has(e.missionId)) continue;
    entries.push({ at: e.at, source: 'MISSION', by: e.by, change: e.kind, note: e.note });
  }
  for (const m of inputs.missions) {
    if (!held.has(m.id)) continue;
    for (const h of m.history) {
      entries.push({
        at: auditTimestampToMs(h.at),
        source: 'MISSION',
        // Mission history entries carry no actor — the actor is
        // not recorded, so it reads as unrecorded, never guessed.
        by: null,
        change: `${h.from ?? '—'} → ${h.to}`,
        note: h.note,
      });
    }
  }
  // Newest first. The sort is stable, so equal timestamps keep
  // their insertion order (snapshot, then registry, then mission).
  return entries.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
}

function deriveStatus(
  principalId: string,
  currentRole: string | null,
  currentTask: string | null,
  missionAssignments: MissionAssignment[],
  tasks: WorkerTask[],
  missions: Mission[],
): { status: PrincipalStatus; derivation: string } {
  const myAssignments = missionAssignments.filter((a) => a.principalId === principalId);
  const myMissionIds = new Set(missions.filter((m) => m.principalId === principalId).map((m) => m.id));
  const linked = tasks.filter(
    (t) => (t.missionId !== null && myMissionIds.has(t.missionId)) || t.principal === principalId,
  );
  const activeMissions = myAssignments.filter((a) => a.state === 'ACTIVE');
  const activeTasks = linked.filter((t) => t.state === 'ACTIVE');
  // Mission assignments carry no BLOCKED state — the blocked
  // signal comes from the mission itself (MissionState BLOCKED).
  const blockedMissions = myAssignments.filter((a) => {
    const m = missions.find((mm) => mm.id === a.missionId);
    return m?.state === 'BLOCKED';
  });
  const blockedTasks = linked.filter((t) => t.state === 'BLOCKED');
  const pausedMissions = myAssignments.filter((a) => a.state === 'PAUSED');
  const pausedTasks = linked.filter((t) => t.state === 'PAUSED');
  const completedCount = missions.filter(
    (m) =>
      m.principalId === principalId &&
      (MISSION_TERMINAL_STATES as readonly string[]).includes(m.state),
  ).length;

  // Derivation lines always state the live facts — including
  // completed missions when a principal holds nothing live, so
  // "no missions" is never written about a principal that has
  // completed ones.
  const completedTail = completedCount > 0 ? ` · ${completedCount} completed mission(s)` : '';
  const roleTail =
    currentRole !== null
      ? `role ${currentRole}`
      : currentTask !== null
        ? 'task note recorded'
        : 'no role, no task';

  if (activeMissions.length > 0 || activeTasks.length > 0) {
    if (activeMissions.length > 0) {
      const first = missions.find((m) => m.id === activeMissions[0].missionId);
      return {
        status: 'ACTIVE',
        derivation: `ACTIVE — ${activeMissions.length} active mission(s)${first ? `: ${first.id}` : ''}${completedTail}`,
      };
    }
    return {
      status: 'ACTIVE',
      derivation: `ACTIVE — ${activeTasks.length} active task(s): ${activeTasks[0].title}${completedTail}`,
    };
  }
  if (blockedMissions.length > 0 || blockedTasks.length > 0) {
    if (blockedMissions.length > 0) {
      const first = missions.find((m) => m.id === blockedMissions[0].missionId);
      const waiting =
        first && first.dependsOn.length > 0
          ? ` (WAITING ON: ${first.dependsOn
              .map((d) => {
                const dep = missions.find((m) => m.id === d);
                return dep ? `${dep.title} (${dep.state})` : d;
              })
              .join(', ')})`
          : '';
      return {
        status: 'BLOCKED',
        derivation: `BLOCKED — ${blockedMissions.length} blocked mission(s)${first ? `: ${first.id}` : ''}${waiting}${completedTail}`,
      };
    }
    return {
      status: 'BLOCKED',
      derivation: `BLOCKED — ${blockedTasks.length} blocked task(s): ${blockedTasks[0].title}${completedTail}`,
    };
  }
  if (pausedMissions.length > 0 || pausedTasks.length > 0) {
    if (pausedMissions.length > 0) {
      const first = missions.find((m) => m.id === pausedMissions[0].missionId);
      return {
        status: 'PAUSED',
        derivation: `PAUSED — ${pausedMissions.length} paused mission(s)${first ? `: ${first.id}` : ''}${completedTail}`,
      };
    }
    return {
      status: 'PAUSED',
      derivation: `PAUSED — ${pausedTasks.length} paused task(s): ${pausedTasks[0].title}${completedTail}`,
    };
  }
  if (currentRole !== null || currentTask !== null) {
    return {
      status: 'ASSIGNED',
      derivation: `ASSIGNED — ${roleTail}, no live missions${completedTail}`,
    };
  }
  return {
    status: 'UNASSIGNED',
    derivation:
      completedCount > 0
        ? `UNASSIGNED — no role, no task${completedTail}`
        : 'UNASSIGNED — no role, no task, no missions',
  };
}

/** Build one principal's joined Registry record from the four
 *  sources (spec §4.1). Never persisted as a whole. Returns null
 *  for a non-canonical id — the Registry holds exactly 12. */
export function principalRecordFor(
  id: string,
  inputs: RegistryInputs,
): TribePrincipalRecord | null {
  const roster = TRIBE_PRINCIPALS.find((p) => p.id === id);
  if (!roster) return null;
  const snapshot = inputs.assignments[id];
  const currentRole = snapshot?.currentRole ?? null;
  const currentTask = snapshot?.currentTask ?? null;
  const row = inputs.registryRows[id];
  const permissionClass = row ? [...row.permissionClass] : [...DEFAULT_PERMISSION_CLASS];
  const knowledgeAccess = row ? { ...row.knowledgeAccess } : { ...DEFAULT_KNOWLEDGE_ACCESS };
  const missionQueue = missionQueueFor(id, inputs.missions);
  const openTasks = taskSummaryFor(id, inputs.tasks, currentTask);
  const workers = workerSummaryFor(id, inputs.workers);
  const { status, derivation } = deriveStatus(
    id,
    currentRole,
    currentTask,
    inputs.missionAssignments,
    inputs.tasks,
    inputs.missions,
  );
  return {
    id: roster.id,
    displayName: roster.displayName,
    order: roster.order,
    currentRole,
    currentRoleIsLegacy: currentRole === 'Analysis',
    currentTask,
    permissionClass,
    knowledgeAccess,
    registryRowStored: !!row,
    status,
    statusDerivation: derivation,
    missionQueue,
    openTasks,
    workers,
    history: mergedHistoryFor(id, inputs),
  };
}

/** Build all 12 records, in roster order. */
export function allPrincipalRecords(inputs: RegistryInputs): TribePrincipalRecord[] {
  return TRIBE_PRINCIPALS.map((p) => principalRecordFor(p.id, inputs)).filter(
    (r): r is TribePrincipalRecord => r !== null,
  );
}

/** The ACTIVE-mission guard for unassign (Registry §4.2 /
 *  contract §6): a principal holding an ACTIVE mission cannot be
 *  unassigned until the mission is released or completed.
 *  Unassign clears the role and task note only — it never
 *  releases a mission assignment. Returns the refusal message,
 *  with the mission named, or null when unassign may proceed.
 *  One source for the message: the Registry detail handler and
 *  the console detail handler both call this, so the refusal
 *  can never drift between the two surfaces. */
export function unassignRefusalFor(record: TribePrincipalRecord): string | null {
  const active = (record.missionQueue.active ?? []).filter((mm) => mm.state === 'ACTIVE');
  if (active.length === 0) return null;
  return `Cannot unassign — ${record.displayName} holds an ACTIVE mission ("${active[0].title}"). Release or complete the mission first. Unassign clears the role and task note only; it never releases a mission assignment.`;
}

export interface RegistrySummary {
  assigned: number;
  active: number;
  blocked: number;
  paused: number;
  unassigned: number;
  /** Principals holding at least one non-terminal mission. */
  holdingMissions: number;
  /** "{n} assigned · {n} active · {n} blocked · {n} unassigned
   *  of 12" — with a paused segment appended only when a
   *  principal is PAUSED, so the counts always sum to 12. */
  countsLine: string;
}

/** One shared derivation for the Registry header and the
 *  Operations screen line (spec §6.4) — never a second one. */
export function registrySummary(records: TribePrincipalRecord[]): RegistrySummary {
  const count = (s: PrincipalStatus) => records.filter((r) => r.status === s).length;
  const assigned = count('ASSIGNED');
  const active = count('ACTIVE');
  const blocked = count('BLOCKED');
  const paused = count('PAUSED');
  const unassigned = count('UNASSIGNED');
  const holdingMissions = records.filter(
    (r) =>
      r.missionQueue.counts.queued > 0 ||
      r.missionQueue.counts.active > 0 ||
      r.missionQueue.counts.blocked > 0,
  ).length;
  const pausedSegment = paused > 0 ? ` · ${paused} paused` : '';
  return {
    assigned,
    active,
    blocked,
    paused,
    unassigned,
    holdingMissions,
    countsLine: `${assigned} assigned · ${active} active · ${blocked} blocked${pausedSegment} · ${unassigned} unassigned of 12`,
  };
}

/** Load the Registry audit events (read-only view for the UI). */
export function loadRegistryAuditEvents(): RegistryEvent[] {
  return loadRegistryEvents();
}
