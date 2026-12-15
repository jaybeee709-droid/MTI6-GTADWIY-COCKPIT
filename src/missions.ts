/**
 * WF-2 Mission System (Priority 1 of the owner's multi-track bot
 * plan): the manager's ledger. STAR without Missions is chat; STAR
 * with Missions is a manager — this module is the record layer that
 * makes the second sentence true, without spawning a single worker
 * and without executing anything.
 *
 * Design (spec §3–§5, decisions D1–D9):
 *  - D1: mission tasks ARE WorkerTask records, linked by one new
 *    nullable `missionId` field (worker-tasks.ts). No second Task
 *    type — one task vocabulary, per the Dec 1 rule.
 *  - D2: missions persist in localStorage (mti6_missions_v1),
 *    like tasks and telemetry — NOT in-memory, NOT IndexedDB
 *    (v3 stays v3; no new store, no version bump).
 *  - D3: progress is DERIVED, never stored: completed tasks /
 *    total tasks, computed from WorkerTask records at render.
 *  - D4: mission state is STORED and transitioned through an
 *    allowlist; progress is derived, state is decided.
 *  - D5: assignments reference Tribe principals by canonical ID
 *    only; `workerId` is ALWAYS null in WF-2 (Priority 6 is the
 *    first item allowed to fill it in).
 *  - D6: mission lifecycle events go to a SEPARATE telemetry key
 *    (mti6_mission_events_v1, mission-events.ts), not into
 *    MissionTelemetryRun.
 *  - D7: priority reuses Low / Medium / High / Critical.
 *  - D8: STAR-drafted missions are PENDING until the owner
 *    confirms; owner-created missions are APPROVED at creation.
 *  - D9: completion requires evidence — for missions exactly as
 *    for tasks.
 *
 * Truth boundary: these are OWNER-RECORDED management states. A
 * mission marked ACTIVE is a record that the owner moved it to
 * ACTIVE — it is NOT a live worker claim. The worker runtime stays
 * NOT_CONNECTED with workers active unmeasured in this module
 * (heartbeat census lives in runtime-core; unmeasured is never 0), and no mission here runs,
 * executes, signs, or spends anything.
 *
 * Assignment is a separate step from creation: createMission never
 * sets principalId/role (a mission is born DRAFT and unassigned).
 * assignMission is the only function that sets them, and it is the
 * only function that creates a MissionAssignment — so the mission
 * record and its assignment can never disagree about who holds it.
 * The UI create form offers principal/role and calls both, in
 * order; the store layer keeps the two steps distinct.
 *
 * Cap rule (fail-closed, §5): when a store is at its cap, the
 * OLDEST record in a terminal state is dropped to make room. If NO
 * record is terminal (everything is live work), creation is
 * REFUSED — "mission store full — complete or cancel a mission
 * first" — rather than dropping live work. This differs from
 * saveTasks (which slices to the newest 100 regardless of state);
 * missions are long-lived containers, and silently dropping an
 * ACTIVE mission would destroy the manager's own record.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import { LEGACY_ROLE_LABELS, LEGACY_ROLE_REFUSAL, LOADABLE_ROLE_LABELS, ROLE_LABELS } from './principal-assignments';
import { isKnownPermission, type Permission } from './permissions';
import { findSecretField } from './secret-pattern';
import { isAngelId } from './worker-engine-helpers';
import { recordMissionEvent } from './mission-events';
import { recordAuditEvent } from './audit-trail';
import { saveTasks, type WorkerTask } from './worker-tasks';

export const MISSION_STORE_KEY = 'mti6_missions_v1';
export const MISSION_ASSIGNMENT_STORE_KEY = 'mti6_mission_assignments_v1';
export const MAX_MISSIONS = 100;
export const MAX_MISSION_ASSIGNMENTS = 200;

export const MISSION_STATES = [
  'DRAFT',
  'QUEUED',
  'ACTIVE',
  'BLOCKED',
  'PAUSED',
  'COMPLETE',
  'FAILED',
  'CANCELED',
] as const;
export type MissionState = (typeof MISSION_STATES)[number];

export const MISSION_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
export type MissionPriority = (typeof MISSION_PRIORITIES)[number];

/** Terminal mission states — no transition out, exactly as tasks. */
export const MISSION_TERMINAL_STATES: readonly MissionState[] = ['COMPLETE', 'FAILED', 'CANCELED'];

export const MISSION_TRANSITIONS: Record<MissionState, MissionState[]> = {
  DRAFT: ['QUEUED', 'CANCELED'],
  QUEUED: ['ACTIVE', 'BLOCKED', 'PAUSED', 'CANCELED'],
  ACTIVE: ['BLOCKED', 'PAUSED', 'COMPLETE', 'FAILED', 'CANCELED'],
  BLOCKED: ['QUEUED', 'ACTIVE', 'CANCELED'],
  PAUSED: ['QUEUED', 'ACTIVE', 'CANCELED'],
  COMPLETE: [],
  FAILED: [],
  CANCELED: [],
};

export const ASSIGNMENT_STATES = ['ASSIGNED', 'ACTIVE', 'PAUSED', 'COMPLETE', 'FAILED', 'RELEASED'] as const;
export type AssignmentState = (typeof ASSIGNMENT_STATES)[number];

/** Terminal assignment states. */
export const ASSIGNMENT_TERMINAL_STATES: readonly AssignmentState[] = ['COMPLETE', 'FAILED', 'RELEASED'];

export interface MissionHistoryEntry {
  at: string; // ISO timestamp
  from: MissionState | null; // null on creation
  to: MissionState;
  note: string; // what changed and why, in words
}

export interface Mission {
  id: string; // mission-<slug(title)>, uniquified like task ids
  title: string; // required, non-empty
  objective: string; // required, non-empty — the completion criterion
  principalId: string | null; // canonical tribe id, null while unassigned; never an Angel id
  role: string | null; // ROLE_LABELS value while assigned; null otherwise
  state: MissionState;
  priority: MissionPriority; // default 'Medium'
  dependsOn: string[]; // mission ids this mission is blocked on; [] default
  blockerReason: string | null;
  permissionClass: Permission[]; // default ['INFORMATIONAL', 'READ_ONLY']; TRANSACTIONAL refused
  createdBy: 'owner' | 'star' | 'system';
  approvalStatus: 'PENDING' | 'APPROVED' | 'DENIED'; // STAR-drafted: PENDING until owner confirms
  refs: string[]; // provenance refs (record ids) supplied by owner or STAR; [] default; never invented
  history: MissionHistoryEntry[];
  completionEvidence: string | null; // required to COMPLETE (D9)
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export interface MissionAssignment {
  id: string; // assignment-<mission-slug>-<principal-suffix>
  missionId: string; // must be an existing mission
  principalId: string; // canonical tribe id; never an Angel id, never STAR
  role: string; // ROLE_LABELS value — the assignment's role
  workerId: string | null; // ALWAYS null in WF-2 (D5)
  state: AssignmentState;
  assignedBy: 'owner' | 'star';
  assignedAt: string; // ISO
  updatedAt: string; // ISO
}

export interface MissionProgress {
  total: number; // tasks with missionId === mission.id
  complete: number; // of those, state === 'COMPLETE'
  failed: number; // state === 'FAILED'
  canceled: number; // state === 'CANCELED'
  active: number; // state === 'ACTIVE'
  blocked: number; // state === 'BLOCKED'
  open: number; // total - complete - failed - canceled
}

const CANONICAL_TRIBE_IDS = new Set(TRIBE_PRINCIPALS.map((p) => p.id));

export function principalDisplayName(principalId: string | null): string {
  if (!principalId) return 'UNASSIGNED';
  return TRIBE_PRINCIPALS.find((p) => p.id === principalId)?.displayName ?? principalId;
}

function isStarId(value: string): boolean {
  const lower = value.trim().toLowerCase();
  return lower === 'star' || lower === 'star-3.0' || lower === 'star 3.0';
}

/** The principal refusal, with the reason named — Angel, STAR, or unknown. */
function principalRefusal(principalId: string): string {
  if (isAngelId(principalId)) return 'Angels are never mission assignees.';
  if (isStarId(principalId)) return 'STAR is not a Tribe principal and cannot be assigned a mission.';
  return `Unknown principal id: ${principalId}.`;
}

/** Mission slug (mission ids): the full title slug up to 64 chars;
 *  longer titles cut back to the last word boundary, never mid-word
 *  and never with a dangling hyphen — the WF-2 gates flagged ids
 *  ending "safe-to-" because the old slice(0, 40) cut after the
 *  edge-hyphen strip. Stored ids are never rewritten, so this only
 *  affects missions created after the fix. */
const slug = (s: string): string => {
  const raw = s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (raw.length <= 64) return raw || 'mission';
  const cut = raw.slice(0, 64);
  const lastHyphen = cut.lastIndexOf('-');
  const trimmed = lastHyphen > 0 ? cut.slice(0, lastHyphen) : cut;
  return trimmed.replace(/-+$/g, '') || 'mission';
};

// --- Validation ------------------------------------------------------------

/** Dependency cycle check: does the graph (all missions, with the
 *  candidate's dependsOn in place of its own entry) contain a cycle
 *  reachable from the candidate? Returns the cycle ids, or null. */
function findDependencyCycle(candidate: Mission, missions: Mission[]): string[] | null {
  const edges = new Map<string, string[]>();
  for (const m of missions) edges.set(m.id, m.id === candidate.id ? candidate.dependsOn : m.dependsOn);
  edges.set(candidate.id, candidate.dependsOn);
  const path: string[] = [];
  const visiting = new Set<string>();
  const visit = (id: string): string[] | null => {
    if (visiting.has(id)) return [...path.slice(path.indexOf(id)), id];
    visiting.add(id);
    path.push(id);
    for (const next of edges.get(id) ?? []) {
      const found = visit(next);
      if (found) return found;
    }
    path.pop();
    visiting.delete(id);
    return null;
  };
  return visit(candidate.id);
}

/**
 * Validate a mission record. Returns the list of errors (empty =
 * valid). Checks permissions, secrets, ids, dependencies, and
 * acyclicity. Refs are shape-checked only — WF-2 stores refs, it
 * does not resolve them (Priority 3 builds the layer that fills
 * refs by query); existence-checking a ref is a Priority 3 rule,
 * not a WF-2 assumption.
 */
export function validateMission(mission: Mission, missions: Mission[]): string[] {
  const errors: string[] = [];
  if (!mission || typeof mission !== 'object') return ['Mission record is not an object.'];
  if (typeof mission.id !== 'string' || !mission.id.trim()) errors.push('Mission id is required.');
  if (typeof mission.title !== 'string' || !mission.title.trim())
    errors.push('Mission title is required.');
  if (typeof mission.objective !== 'string' || !mission.objective.trim())
    errors.push('Mission objective is required — what success looks like.');
  if (!(MISSION_STATES as readonly string[]).includes(mission.state))
    errors.push(`Unknown mission state: ${String(mission.state)}.`);
  if (!(MISSION_PRIORITIES as readonly string[]).includes(mission.priority))
    errors.push(`Unknown mission priority: ${String(mission.priority)}.`);
  if (mission.approvalStatus !== 'PENDING' && mission.approvalStatus !== 'APPROVED' && mission.approvalStatus !== 'DENIED')
    errors.push(`Unknown approval status: ${String(mission.approvalStatus)}.`);
  if (mission.createdBy !== 'owner' && mission.createdBy !== 'star' && mission.createdBy !== 'system')
    errors.push(`Unknown createdBy: ${String(mission.createdBy)}.`);
  if (mission.principalId !== null) {
    if (typeof mission.principalId !== 'string' || !CANONICAL_TRIBE_IDS.has(mission.principalId))
      errors.push(principalRefusal(String(mission.principalId)));
  }
  if (mission.role !== null && !(ROLE_LABELS as readonly string[]).includes(mission.role))
    errors.push(`Unknown role: ${String(mission.role)}.`);
  if (!Array.isArray(mission.permissionClass) || mission.permissionClass.length === 0)
    errors.push('Mission permission class must name at least one permission.');
  else {
    for (const p of mission.permissionClass) {
      if (!isKnownPermission(p)) errors.push(`Unknown permission: ${String(p)}.`);
      else if (p === 'TRANSACTIONAL')
        errors.push('TRANSACTIONAL is refused in a mission permission class — it is validated, never granted.');
      else if (p === 'UNAVAILABLE')
        errors.push('UNAVAILABLE is refused in a mission permission class — it is a system state, not a grant.');
    }
  }
  if (!Array.isArray(mission.dependsOn) || mission.dependsOn.some((d) => typeof d !== 'string'))
    errors.push('Mission dependsOn must be an array of mission ids.');
  else {
    const ids = new Set(missions.map((m) => m.id));
    for (const d of mission.dependsOn) {
      if (d === mission.id) errors.push('A mission cannot depend on itself.');
      else if (!ids.has(d) && d !== mission.id) errors.push(`Unknown dependency mission: ${d}.`);
    }
    if (errors.length === 0) {
      const cycle = findDependencyCycle(mission, missions);
      if (cycle) errors.push(`Dependency cycle: ${cycle.join(' → ')}.`);
    }
  }
  if (!Array.isArray(mission.refs) || mission.refs.some((r) => typeof r !== 'string' || !r.trim()))
    errors.push('Mission refs must be an array of non-empty record ids.');
  if (!Array.isArray(mission.history)) errors.push('Mission history must be an array.');
  if (mission.completionEvidence !== null && typeof mission.completionEvidence !== 'string')
    errors.push('Mission completionEvidence must be a string or null.');
  if (mission.blockerReason !== null && typeof mission.blockerReason !== 'string')
    errors.push('Mission blockerReason must be a string or null.');
  const secretField = findSecretField(mission, [
    ['title', mission.title],
    ['objective', mission.objective],
    ['blockerReason', mission.blockerReason],
    ['completionEvidence', mission.completionEvidence],
    ['history', (mission.history ?? []).map((h) => h.note)],
  ]);
  if (secretField)
    errors.push(`Secret-looking content in mission field: ${secretField}. No key, password, or secret ever enters a mission record.`);
  return errors;
}

// --- Stores ----------------------------------------------------------------

export interface MissionStoreLoad {
  missions: Mission[];
  dropped: number;
}

function isStoredMission(raw: unknown): raw is Mission {
  if (!raw || typeof raw !== 'object') return false;
  const m = raw as Mission;
  if (typeof m.id !== 'string' || !m.id) return false;
  if (typeof m.title !== 'string' || !m.title.trim()) return false;
  if (typeof m.objective !== 'string' || !m.objective.trim()) return false;
  if (!(MISSION_STATES as readonly string[]).includes(m.state)) return false;
  if (!(MISSION_PRIORITIES as readonly string[]).includes(m.priority)) return false;
  if (m.approvalStatus !== 'PENDING' && m.approvalStatus !== 'APPROVED' && m.approvalStatus !== 'DENIED')
    return false;
  if (m.createdBy !== 'owner' && m.createdBy !== 'star' && m.createdBy !== 'system') return false;
  if (m.principalId !== null && (typeof m.principalId !== 'string' || !CANONICAL_TRIBE_IDS.has(m.principalId)))
    return false;
  if (m.role !== null && !LOADABLE_ROLE_LABELS.includes(m.role)) return false;
  if (
    !Array.isArray(m.permissionClass) ||
    m.permissionClass.length === 0 ||
    m.permissionClass.some((p) => !isKnownPermission(p) || p === 'TRANSACTIONAL' || p === 'UNAVAILABLE')
  )
    return false;
  if (!Array.isArray(m.dependsOn) || m.dependsOn.some((d) => typeof d !== 'string')) return false;
  if (!Array.isArray(m.refs) || m.refs.some((r) => typeof r !== 'string')) return false;
  if (!Array.isArray(m.history)) return false;
  if (m.completionEvidence !== null && typeof m.completionEvidence !== 'string') return false;
  if (m.blockerReason !== null && typeof m.blockerReason !== 'string') return false;
  if (typeof m.createdAt !== 'string' || typeof m.updatedAt !== 'string') return false;
  return true;
}

/** Load missions, dropping invalid stored records and counting
 *  them. A dependsOn id that no longer names a loaded mission is
 *  repaired (filtered out) — a mission must never stay blocked
 *  forever on a record the loader dropped. */
export function loadMissionStore(): MissionStoreLoad {
  try {
    if (typeof localStorage === 'undefined') return { missions: [], dropped: 0 };
    const raw = localStorage.getItem(MISSION_STORE_KEY);
    if (!raw) return { missions: [], dropped: 0 };
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return { missions: [], dropped: 0 };
    let dropped = 0;
    const kept = parsed.filter((m) => {
      const ok = isStoredMission(m);
      if (!ok) dropped += 1;
      return ok;
    }) as Mission[];
    const ids = new Set(kept.map((m) => m.id));
    for (const m of kept) m.dependsOn = m.dependsOn.filter((d) => ids.has(d));
    return { missions: kept, dropped };
  } catch {
    return { missions: [], dropped: 0 };
  }
}

export function loadMissions(): Mission[] {
  return loadMissionStore().missions;
}

export interface AssignmentStoreLoad {
  assignments: MissionAssignment[];
  dropped: number;
}

function isStoredAssignment(raw: unknown, missionIds: Set<string>): raw is MissionAssignment {
  if (!raw || typeof raw !== 'object') return false;
  const a = raw as MissionAssignment;
  if (typeof a.id !== 'string' || !a.id) return false;
  if (typeof a.missionId !== 'string' || !missionIds.has(a.missionId)) return false;
  if (typeof a.principalId !== 'string' || !CANONICAL_TRIBE_IDS.has(a.principalId)) return false;
  if (typeof a.role !== 'string' || !LOADABLE_ROLE_LABELS.includes(a.role)) return false;
  if (a.workerId !== null) return false; // WF-2: workerId is always null (D5)
  if (!(ASSIGNMENT_STATES as readonly string[]).includes(a.state)) return false;
  if (a.assignedBy !== 'owner' && a.assignedBy !== 'star') return false;
  if (typeof a.assignedAt !== 'string' || typeof a.updatedAt !== 'string') return false;
  return true;
}

/** Load assignments, dropping invalid stored records and counting
 *  them. An assignment whose mission no longer exists is dropped —
 *  an assignment without a mission is not an assignment. */
export function loadAssignmentStore(): AssignmentStoreLoad {
  try {
    if (typeof localStorage === 'undefined') return { assignments: [], dropped: 0 };
    const raw = localStorage.getItem(MISSION_ASSIGNMENT_STORE_KEY);
    if (!raw) return { assignments: [], dropped: 0 };
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return { assignments: [], dropped: 0 };
    const missionIds = new Set(loadMissions().map((m) => m.id));
    let dropped = 0;
    const kept = parsed.filter((a) => {
      const ok = isStoredAssignment(a, missionIds);
      if (!ok) dropped += 1;
      return ok;
    }) as MissionAssignment[];
    return { assignments: kept, dropped };
  } catch {
    return { assignments: [], dropped: 0 };
  }
}

export function loadMissionAssignments(): MissionAssignment[] {
  return loadAssignmentStore().assignments;
}

/** Drop the oldest terminal records until the store fits its cap.
 *  Records arrive in the save convention — NEWEST FIRST — so the
 *  oldest terminal record is the LAST terminal element in the
 *  array (no timestamp comparison, so same-millisecond creates
 *  cannot pick the wrong record). Returns the kept records and how
 *  many were dropped. If no terminal record exists, nothing is
 *  dropped — the caller (creation) refuses instead of dropping
 *  live work. */
function applyCap<T extends { state: string }>(
  records: T[],
  cap: number,
  terminal: readonly string[],
): { records: T[]; dropped: number } {
  if (records.length <= cap) return { records, dropped: 0 };
  const kept = [...records];
  let dropped = 0;
  while (kept.length > cap) {
    let idx = -1;
    for (let i = kept.length - 1; i >= 0; i--) {
      if (terminal.includes(kept[i].state)) {
        idx = i;
        break;
      }
    }
    if (idx === -1) break; // all live — refuse at creation, never drop live work here
    kept.splice(idx, 1);
    dropped += 1;
  }
  return { records: kept, dropped };
}

export function saveMissions(missions: Mission[]): Mission[] {
  // Newest-first order is maintained by construction (create
  // prepends, transitions map in place, the loader returns stored
  // order) — NO re-sort by createdAt here: same-millisecond
  // creates tie on the timestamp, and a tie-break sort would make
  // "oldest" undefined. applyCap drops the last terminal record
  // in the array, which is the oldest by construction.
  const { records } = applyCap([...missions], MAX_MISSIONS, MISSION_TERMINAL_STATES);
  try {
    if (typeof localStorage !== 'undefined')
      localStorage.setItem(MISSION_STORE_KEY, JSON.stringify(records));
  } catch {
    /* storage unavailable — missions stay in memory for this session */
  }
  return records;
}

export function saveMissionAssignments(assignments: MissionAssignment[]): MissionAssignment[] {
  // Same newest-first-by-construction rule as saveMissions.
  const { records } = applyCap([...assignments], MAX_MISSION_ASSIGNMENTS, ASSIGNMENT_TERMINAL_STATES);
  try {
    if (typeof localStorage !== 'undefined')
      localStorage.setItem(MISSION_ASSIGNMENT_STORE_KEY, JSON.stringify(records));
  } catch {
    /* storage unavailable — assignments stay in memory for this session */
  }
  return records;
}

// --- Creation --------------------------------------------------------------

export interface CreateMissionInput {
  title: string;
  objective: string;
  priority?: MissionPriority;
  dependsOn?: string[];
  permissionClass?: Permission[];
  refs?: string[];
  /** Refs classification, computed by the caller with
   *  classifyRefs (command-console.ts) — the caller already
   *  classifies for the preview/proposal, so the store layer
   *  does not re-derive it (and cannot: the classifier lives
   *  in the presentation layer, per Ruling 4). Carries the
   *  WF-2 note summary, the audit-record classification, and
   *  the duplicates-removed count. Absent only for direct
   *  callers that pass refs without classifying; the audit
   *  record then says so honestly (classification null). */
  refsMeta?: {
    summary: string;
    classification: RefClassificationCounts;
    duplicatesRemoved: number;
  };
  createdBy?: 'owner' | 'star' | 'system';
  note?: string;
}

/** Per-kind counts of a classified refs list (spec §5). One
 *  definition, owned here: the audit record's inputs carry it,
 *  and the classifier (command-console.ts) produces it. */
export interface RefClassificationCounts {
  encyclopedia: number;
  worldEngine: number;
  mission: number;
  task: number;
  unresolved: number;
}

export interface CreateMissionResult {
  missions: Mission[];
  mission: Mission | null;
  error: string | null;
}

export function createMission(missions: Mission[], input: CreateMissionInput): CreateMissionResult {
  const title = input.title.trim();
  if (!title) return { missions, mission: null, error: 'Mission title is required.' };
  const objective = input.objective.trim();
  if (!objective)
    return { missions, mission: null, error: 'Mission objective is required — what success looks like.' };
  const priority = input.priority ?? 'Medium';
  if (!(MISSION_PRIORITIES as readonly string[]).includes(priority))
    return { missions, mission: null, error: `Unknown mission priority: ${priority}.` };
  const permissionClass = input.permissionClass ?? (['INFORMATIONAL', 'READ_ONLY'] as Permission[]);
  if (permissionClass.length === 0)
    return { missions, mission: null, error: 'Mission permission class must name at least one permission.' };
  for (const p of permissionClass) {
    if (!isKnownPermission(p)) return { missions, mission: null, error: `Unknown permission: ${String(p)}.` };
    if (p === 'TRANSACTIONAL')
      return {
        missions,
        mission: null,
        error: 'TRANSACTIONAL is refused in a mission permission class — it is validated, never granted.',
      };
  }
  const dependsOn = input.dependsOn ?? [];
  const ids = new Set(missions.map((m) => m.id));
  for (const d of dependsOn) {
    if (!ids.has(d)) return { missions, mission: null, error: `Unknown dependency mission: ${d}.` };
  }
  const rawRefs = input.refs ?? [];
  if (rawRefs.some((r) => typeof r !== 'string' || !r.trim()))
    return { missions, mission: null, error: 'Mission refs must be an array of non-empty record ids.' };
  // Dedupe preserving first occurrence (D-MR-2(a) storage
  // hygiene — a duplicated ref would resolve twice and emit
  // two events). The caller already deduped (parseRefsInput);
  // this is defense in depth for direct callers, and the
  // count is folded into the audit record's duplicatesRemoved.
  const refs: string[] = [];
  let internalDuplicates = 0;
  for (const r of rawRefs) {
    if (refs.includes(r)) internalDuplicates += 1;
    else refs.push(r);
  }
  const stamp = new Date().toISOString();
  const base = `mission-${slug(title)}`;
  let id = base;
  let n = 2;
  while (missions.some((m) => m.id === id)) id = `${base}-${n++}`;
  const createdBy = input.createdBy ?? 'owner';
  const candidate: Mission = {
    id,
    title,
    objective,
    principalId: null,
    role: null,
    state: 'DRAFT',
    priority,
    dependsOn: [...dependsOn],
    blockerReason: null,
    permissionClass: [...permissionClass],
    createdBy,
    approvalStatus: createdBy === 'star' ? 'PENDING' : 'APPROVED',
    refs: [...refs],
    history: [{ at: stamp, from: null, to: 'DRAFT', note: input.note?.trim() || 'Mission created.' }],
    completionEvidence: null,
    createdAt: stamp,
    updatedAt: stamp,
  };
  const validationErrors = validateMission(candidate, missions);
  if (validationErrors.length > 0) return { missions, mission: null, error: validationErrors[0] };
  // Fail-closed cap (§5): at the cap with no terminal record to
  // drop, creation is refused rather than dropping live work.
  if (missions.length >= MAX_MISSIONS) {
    const hasTerminal = missions.some((m) => (MISSION_TERMINAL_STATES as readonly string[]).includes(m.state));
    if (!hasTerminal)
      return {
        missions,
        mission: null,
        error: 'Mission store is full — complete or cancel a mission first.',
      };
  }
  const baseNote = input.note?.trim() || 'Mission created.';
  // WF-2 note carries the refs summary (spec §5) — the caller
  // computed it with classifyRefs; without it the note stays
  // the base note (a direct caller that passes refs without
  // classifying gets no summary, never a fabricated one).
  const eventNote =
    refs.length > 0 && input.refsMeta ? `${baseNote} ${input.refsMeta.summary}` : baseNote;
  const next = saveMissions([candidate, ...missions]);
  recordMissionEvent({
    missionId: candidate.id,
    kind: 'MISSION_CREATED',
    by: createdBy,
    from: null,
    to: 'DRAFT',
    note: eventNote,
  });
  // Audit-trail record for the refs-writing act (spec §5/§6,
  // OQ-MR-3 (a)): only creations that attach ≥1 ref. One
  // record per creation-with-refs; the audit record evidences
  // the writing act, it does not duplicate every creation.
  // Best-effort (recordAuditEvent never fails the change).
  if (refs.length > 0) {
    recordAuditEvent({
      actor:
        createdBy === 'star'
          ? { kind: 'star' }
          : createdBy === 'system'
            ? { kind: 'system' }
            : { kind: 'owner' },
      target: { kind: 'mission', missionId: candidate.id },
      action: 'MISSION_CREATED',
      inputs: {
        title: candidate.title,
        refs: [...refs],
        refClassification: input.refsMeta?.classification ?? null,
        classified: input.refsMeta !== undefined,
      },
      outputs: {
        missionId: candidate.id,
        refsStored: refs.length,
        duplicatesRemoved: (input.refsMeta?.duplicatesRemoved ?? 0) + internalDuplicates,
      },
      result: 'SUCCESS',
      reason: 'Mission created with refs.',
      approval: null,
      gateType: 'Confirmation',
    });
  }
  return { missions: next, mission: candidate, error: null };
}

// --- Approval ---------------------------------------------------------------

export interface MissionActionResult {
  missions: Mission[];
  error: string | null;
}

/** Owner confirms a STAR-drafted mission. Approval changes only
 *  the approval status — the mission stays DRAFT until the owner
 *  queues it. */
export function approveMission(
  missions: Mission[],
  id: string,
  by: 'owner' | 'star' | 'system' = 'owner',
): MissionActionResult {
  const mission = missions.find((m) => m.id === id);
  if (!mission) return { missions, error: 'Mission not found.' };
  if (mission.approvalStatus !== 'PENDING')
    return { missions, error: 'Mission is not pending approval.' };
  const stamp = new Date().toISOString();
  const updated: Mission = {
    ...mission,
    approvalStatus: 'APPROVED',
    updatedAt: stamp,
    history: [...mission.history, { at: stamp, from: mission.state, to: mission.state, note: 'Mission approved.' }],
  };
  const next = saveMissions(missions.map((m) => (m.id === id ? updated : m)));
  recordMissionEvent({
    missionId: id,
    kind: 'MISSION_APPROVED',
    by,
    from: mission.state,
    to: mission.state,
    note: 'Mission approved.',
  });
  // Audit-trail record (spec §5/§6): the approval IS the
  // decision (P1 §6), so the record is protected approval
  // evidence (MISSION_APPROVED is in
  // APPROVAL_EVIDENCE_ACTIONS). Channel 'UNKNOWN' — the
  // approval happens in the Bot Operations UI, neither chat
  // nor an approval card. The approval is non-null only when
  // the owner approved; approveMission is owner-called in v1.
  recordAuditEvent({
    actor:
      by === 'star' ? { kind: 'star' } : by === 'system' ? { kind: 'system' } : { kind: 'owner' },
    target: { kind: 'mission', missionId: id },
    action: 'MISSION_APPROVED',
    inputs: { missionId: id, title: mission.title },
    outputs: { missionId: id, approvalStatus: 'APPROVED' },
    result: 'SUCCESS',
    reason: 'Mission approved.',
    approval:
      by === 'owner'
        ? {
            approvedBy: 'owner',
            approvedAt: Date.now(),
            scope: `Approve mission ${id}`,
            reason: 'UNKNOWN',
            channel: 'UNKNOWN',
          }
        : null,
    gateType: 'Confirmation',
  });
  return { missions: next, error: null };
}

/** Owner declines a STAR-drafted mission. It stays DRAFT with
 *  approvalStatus DENIED; it can still be canceled, never queued. */
export function denyMission(
  missions: Mission[],
  id: string,
  by: 'owner' | 'star' | 'system' = 'owner',
): MissionActionResult {
  const mission = missions.find((m) => m.id === id);
  if (!mission) return { missions, error: 'Mission not found.' };
  if (mission.approvalStatus !== 'PENDING')
    return { missions, error: 'Mission is not pending approval.' };
  const stamp = new Date().toISOString();
  const updated: Mission = {
    ...mission,
    approvalStatus: 'DENIED',
    updatedAt: stamp,
    history: [...mission.history, { at: stamp, from: mission.state, to: mission.state, note: 'Mission denied.' }],
  };
  const next = saveMissions(missions.map((m) => (m.id === id ? updated : m)));
  recordMissionEvent({
    missionId: id,
    kind: 'MISSION_DENIED',
    by,
    from: mission.state,
    to: mission.state,
    note: 'Mission denied.',
  });
  return { missions: next, error: null };
}

// --- Assignment -------------------------------------------------------------

export interface AssignMissionInput {
  missionId: string;
  principalId: string;
  role: string;
  assignedBy: 'owner' | 'star';
}

export interface AssignMissionResult {
  missions: Mission[];
  assignments: MissionAssignment[];
  assignment: MissionAssignment | null;
  error: string | null;
}

/** Assign a mission to a Tribe principal. The previous
 *  non-terminal assignment for the mission (if any) is RELEASED
 *  with a history note — the release is recorded, never silent.
 *  The assignment's initial state mirrors the mission: ACTIVE when
 *  the mission is ACTIVE, PAUSED when it is PAUSED, ASSIGNED
 *  otherwise. */
export function assignMission(
  missions: Mission[],
  assignments: MissionAssignment[],
  input: AssignMissionInput,
): AssignMissionResult {
  const mission = missions.find((m) => m.id === input.missionId);
  if (!mission) return { missions, assignments, assignment: null, error: 'Mission not found.' };
  if ((MISSION_TERMINAL_STATES as readonly string[]).includes(mission.state))
    return { missions, assignments, assignment: null, error: 'A terminal mission cannot be assigned.' };
  if (!CANONICAL_TRIBE_IDS.has(input.principalId))
    return { missions, assignments, assignment: null, error: principalRefusal(input.principalId) };
  // Registry D2: the assign gate accepts the 12 current roles
  // only. A legacy 'Analysis' assignment is refused with the
  // legacy message — it is a known role, not an unknown one.
  if ((LEGACY_ROLE_LABELS as readonly string[]).includes(input.role))
    return { missions, assignments, assignment: null, error: LEGACY_ROLE_REFUSAL };
  if (!(ROLE_LABELS as readonly string[]).includes(input.role))
    return { missions, assignments, assignment: null, error: `Unknown role: ${input.role}.` };
  const stamp = new Date().toISOString();
  const previous = assignments.find(
    (a) =>
      a.missionId === input.missionId &&
      !(ASSIGNMENT_TERMINAL_STATES as readonly string[]).includes(a.state),
  );
  let nextAssignments = assignments;
  let history = mission.history;
  if (previous) {
    const released: MissionAssignment = { ...previous, state: 'RELEASED', updatedAt: stamp };
    nextAssignments = assignments.map((a) => (a.id === previous.id ? released : a));
    history = [
      ...history,
      {
        at: stamp,
        from: mission.state,
        to: mission.state,
        note: `Assignment released: ${principalDisplayName(previous.principalId)} → ${principalDisplayName(input.principalId)}.`,
      },
    ];
  }
  const missionSlug = mission.id.replace(/^mission-/, '');
  const principalSuffix = principalDisplayName(input.principalId).toLowerCase();
  const base = `assignment-${missionSlug}-${principalSuffix}`;
  let assignmentId = base;
  let n = 2;
  while (nextAssignments.some((a) => a.id === assignmentId)) assignmentId = `${base}-${n++}`;
  const initialState: AssignmentState =
    mission.state === 'ACTIVE' ? 'ACTIVE' : mission.state === 'PAUSED' ? 'PAUSED' : 'ASSIGNED';
  const assignment: MissionAssignment = {
    id: assignmentId,
    missionId: input.missionId,
    principalId: input.principalId,
    role: input.role,
    workerId: null, // D5 — always null in WF-2
    state: initialState,
    assignedBy: input.assignedBy,
    assignedAt: stamp,
    updatedAt: stamp,
  };
  const updatedMission: Mission = {
    ...mission,
    principalId: input.principalId,
    role: input.role,
    updatedAt: stamp,
    history,
  };
  const nextMissions = saveMissions(missions.map((m) => (m.id === input.missionId ? updatedMission : m)));
  const savedAssignments = saveMissionAssignments([assignment, ...nextAssignments]);
  recordMissionEvent({
    missionId: input.missionId,
    kind: 'MISSION_ASSIGNED',
    by: input.assignedBy,
    from: previous ? previous.principalId : null,
    to: input.principalId,
    note: previous
      ? `Reassigned from ${principalDisplayName(previous.principalId)} to ${principalDisplayName(input.principalId)} (${input.role}).`
      : `Assigned to ${principalDisplayName(input.principalId)} (${input.role}).`,
    principalId: input.principalId,
  });
  return { missions: nextMissions, assignments: savedAssignments, assignment, error: null };
}

/** Release a mission's current assignment. An ACTIVE mission
 *  cannot lose its principal mid-run — pause it first. Releasing
 *  clears the mission's principalId/role; the mission itself is
 *  otherwise untouched. */
export function releaseAssignment(
  missions: Mission[],
  assignments: MissionAssignment[],
  assignmentId: string,
  by: 'owner' | 'star' | 'system' = 'owner',
): { missions: Mission[]; assignments: MissionAssignment[]; error: string | null } {
  const assignment = assignments.find((a) => a.id === assignmentId);
  if (!assignment) return { missions, assignments, error: 'Assignment not found.' };
  if ((ASSIGNMENT_TERMINAL_STATES as readonly string[]).includes(assignment.state))
    return { missions, assignments, error: 'Assignment is already terminal.' };
  const mission = missions.find((m) => m.id === assignment.missionId);
  if (!mission) return { missions, assignments, error: 'Mission not found.' };
  if (mission.state === 'ACTIVE')
    return {
      missions,
      assignments,
      error: 'Pause the mission before releasing its assignment — an ACTIVE mission needs its principal.',
    };
  const stamp = new Date().toISOString();
  const released: MissionAssignment = { ...assignment, state: 'RELEASED', updatedAt: stamp };
  const updatedMission: Mission =
    mission.principalId === assignment.principalId
      ? {
          ...mission,
          principalId: null,
          role: null,
          updatedAt: stamp,
          history: [
            ...mission.history,
            { at: stamp, from: mission.state, to: mission.state, note: 'Assignment released.' },
          ],
        }
      : mission;
  const nextMissions = saveMissions(missions.map((m) => (m.id === mission.id ? updatedMission : m)));
  const nextAssignments = saveMissionAssignments(
    assignments.map((a) => (a.id === assignmentId ? released : a)),
  );
  recordMissionEvent({
    missionId: mission.id,
    kind: 'MISSION_ASSIGNED',
    by,
    from: assignment.principalId,
    to: 'RELEASED',
    note: `Assignment released (${principalDisplayName(assignment.principalId)}).`,
    principalId: assignment.principalId,
  });
  return { missions: nextMissions, assignments: nextAssignments, error: null };
}

/** The mission's current (non-terminal) assignment, if any. */
export function currentAssignment(
  assignments: MissionAssignment[],
  missionId: string,
): MissionAssignment | null {
  return (
    assignments.find(
      (a) =>
        a.missionId === missionId &&
        !(ASSIGNMENT_TERMINAL_STATES as readonly string[]).includes(a.state),
    ) ?? null
  );
}

// --- Transitions ------------------------------------------------------------

export interface TransitionMissionOptions {
  note?: string;
  evidence?: string;
  reason?: string;
  blockerReason?: string;
}

export interface TransitionMissionResult {
  missions: Mission[];
  assignments: MissionAssignment[];
  error: string | null;
}

/** Mirror rule (§4.3): the assignment follows the mission. Only
 *  the transitions the spec enumerates move the assignment; a
 *  mission returning to QUEUED returns its assignment to ASSIGNED
 *  (work not yet started), and a mission going BLOCKED leaves its
 *  assignment holding the mission (there is no BLOCKED assignment
 *  state). */
function mirrorAssignmentState(
  assignment: MissionAssignment,
  missionTo: MissionState,
): AssignmentState {
  switch (missionTo) {
    case 'ACTIVE':
      return assignment.state === 'COMPLETE' || assignment.state === 'FAILED' || assignment.state === 'RELEASED'
        ? assignment.state
        : 'ACTIVE';
    case 'PAUSED':
      return assignment.state === 'COMPLETE' || assignment.state === 'FAILED' || assignment.state === 'RELEASED'
        ? assignment.state
        : 'PAUSED';
    case 'COMPLETE':
      return 'COMPLETE';
    case 'FAILED':
      return 'FAILED';
    case 'CANCELED':
      return 'RELEASED';
    case 'QUEUED':
      return assignment.state === 'ACTIVE' || assignment.state === 'PAUSED' ? 'ASSIGNED' : assignment.state;
    default:
      return assignment.state;
  }
}

export function transitionMission(
  missions: Mission[],
  assignments: MissionAssignment[],
  tasks: WorkerTask[],
  id: string,
  to: MissionState,
  opts: TransitionMissionOptions = {},
  by: 'owner' | 'star' | 'system' = 'owner',
): TransitionMissionResult {
  const mission = missions.find((m) => m.id === id);
  if (!mission) return { missions, assignments, error: 'Mission not found.' };
  if (!MISSION_TRANSITIONS[mission.state].includes(to))
    return { missions, assignments, error: `${mission.state} → ${to} is not an allowed transition.` };
  if (to === 'QUEUED' && mission.approvalStatus !== 'APPROVED')
    return {
      missions,
      assignments,
      error:
        mission.approvalStatus === 'PENDING'
          ? 'Mission is pending approval — approve it before queuing.'
          : 'Mission was denied — it cannot be queued.',
    };
  if (to === 'ACTIVE') {
    for (const depId of mission.dependsOn) {
      const dep = missions.find((m) => m.id === depId);
      if (!dep) return { missions, assignments, error: `Blocked by ${depId} (not found).` };
      if (dep.state !== 'COMPLETE')
        return { missions, assignments, error: `Blocked by ${depId} (${dep.state}).` };
    }
    const assignment = currentAssignment(assignments, id);
    if (!mission.principalId || !assignment || !(assignment.state === 'ASSIGNED' || assignment.state === 'ACTIVE'))
      return {
        missions,
        assignments,
        error: 'A mission needs an assigned principal before it can go ACTIVE.',
      };
  }
  if (to === 'COMPLETE') {
    if (!opts.evidence?.trim())
      return {
        missions,
        assignments,
        error: 'Completing a mission requires completion evidence — what was produced, in words.',
      };
    const linked = tasks.filter((t) => t.missionId === id);
    if (linked.length === 0)
      return {
        missions,
        assignments,
        error: 'A mission with no tasks cannot complete — no tasks, nothing was done.',
      };
    const nonTerminal = linked.filter(
      (t) => t.state !== 'COMPLETE' && t.state !== 'FAILED' && t.state !== 'CANCELED',
    );
    if (nonTerminal.length > 0)
      return {
        missions,
        assignments,
        error: `All linked tasks must be terminal before the mission can complete — ${nonTerminal.length} task(s) still open.`,
      };
    if (!linked.some((t) => t.state === 'COMPLETE'))
      return {
        missions,
        assignments,
        error: 'No linked task completed — a mission whose tasks all failed or were canceled must go FAILED, not COMPLETE.',
      };
  }
  if (to === 'FAILED') {
    const reason = (opts.reason ?? opts.note ?? '').trim();
    if (!reason)
      return { missions, assignments, error: 'Failing a mission requires a reason.' };
  }
  const stamp = new Date().toISOString();
  const reason = (opts.reason ?? opts.note ?? '').trim();
  const note =
    opts.note?.trim() ||
    (to === 'FAILED' ? `Mission failed: ${reason}` : `Mission moved to ${to}.`);
  const updated: Mission = {
    ...mission,
    state: to,
    updatedAt: stamp,
    blockerReason:
      to === 'BLOCKED'
        ? opts.blockerReason?.trim() || mission.blockerReason
        : to === 'FAILED'
          ? reason
          : mission.state === 'BLOCKED'
            ? null
            : mission.blockerReason,
    history: [...mission.history, { at: stamp, from: mission.state, to, note }],
    ...(to === 'COMPLETE' ? { completionEvidence: opts.evidence!.trim() } : {}),
  };
  let nextMissions = missions.map((m) => (m.id === id ? updated : m));
  // Assignment mirror (§4.3).
  const assignment = currentAssignment(assignments, id);
  let nextAssignments = assignments;
  if (assignment) {
    const mirrored = mirrorAssignmentState(assignment, to);
    if (mirrored !== assignment.state) {
      nextAssignments = assignments.map((a) =>
        a.id === assignment.id ? { ...a, state: mirrored, updatedAt: stamp } : a,
      );
    }
  }
  // Dependency-failure propagation (§4.1 rule 7): a mission that
  // FAILED or was CANCELED blocks its dependents.
  if (to === 'FAILED' || to === 'CANCELED') {
    const dependents = nextMissions.filter(
      (m) =>
        m.id !== id &&
        m.dependsOn.includes(id) &&
        (m.state === 'QUEUED' || m.state === 'ACTIVE'),
    );
    for (const dep of dependents) {
      const depReason = `Dependency ${id} ${to}.`;
      nextMissions = nextMissions.map((m) =>
        m.id === dep.id
          ? {
              ...m,
              state: 'BLOCKED',
              blockerReason: depReason,
              updatedAt: stamp,
              history: [
                ...m.history,
                { at: stamp, from: m.state, to: 'BLOCKED', note: depReason },
              ],
            }
          : m,
      );
      recordMissionEvent({
        missionId: dep.id,
        kind: 'MISSION_STATE',
        by: 'system',
        from: dep.state,
        to: 'BLOCKED',
        note: depReason,
      });
    }
  }
  nextMissions = saveMissions(nextMissions);
  nextAssignments = saveMissionAssignments(nextAssignments);
  const kind =
    to === 'COMPLETE'
      ? 'MISSION_COMPLETED'
      : to === 'FAILED'
        ? 'MISSION_FAILED'
        : to === 'CANCELED'
          ? 'MISSION_CANCELED'
          : 'MISSION_STATE';
  recordMissionEvent({
    missionId: id,
    kind,
    by,
    from: mission.state,
    to,
    note,
  });
  return { missions: nextMissions, assignments: nextAssignments, error: null };
}

// --- Task linking (D1) -------------------------------------------------------

export interface LinkTaskResult {
  tasks: WorkerTask[];
  error: string | null;
}

/** Task states that may join a mission (§4.2): set at creation or
 *  while the task is UNASSIGNED / QUEUED / WAITING. An ACTIVE task
 *  never changes missions mid-run. */
export const MISSION_LINKABLE_TASK_STATES: readonly string[] = ['UNASSIGNED', 'QUEUED', 'WAITING'];

const LINKABLE_TASK_STATES: readonly string[] = MISSION_LINKABLE_TASK_STATES;

/** Link an existing task to a mission. The task keeps its own
 *  principal / tribeId / role — the mission assigns the principal,
 *  the task keeps its own record. A mismatch is visible in Bot
 *  Operations, not silently corrected. */
export function linkTask(
  tasks: WorkerTask[],
  missions: Mission[],
  missionId: string,
  taskId: string,
  by: 'owner' | 'star' | 'system' = 'owner',
): LinkTaskResult {
  const mission = missions.find((m) => m.id === missionId);
  if (!mission) return { tasks, error: 'Mission not found.' };
  if ((MISSION_TERMINAL_STATES as readonly string[]).includes(mission.state))
    return { tasks, error: 'A terminal mission cannot take new tasks.' };
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return { tasks, error: 'Task not found.' };
  if (task.missionId === missionId)
    return { tasks, error: 'Task is already linked to this mission.' };
  if (!LINKABLE_TASK_STATES.includes(task.state))
    return {
      tasks,
      error: `Only an unassigned, queued, or waiting task can join a mission (task is ${task.state}).`,
    };
  const next = saveTasks(tasks.map((t) => (t.id === taskId ? { ...t, missionId } : t)));
  recordMissionEvent({
    missionId,
    kind: 'TASK_LINKED',
    by,
    from: task.missionId,
    to: missionId,
    note: `Task ${taskId} linked to mission.`,
    taskId,
  });
  return { tasks: next, error: null };
}

/** Unlink a task from its mission. An ACTIVE task cannot leave
 *  mid-run — cancel it first. */
export function unlinkTask(
  tasks: WorkerTask[],
  missions: Mission[],
  missionId: string,
  taskId: string,
  by: 'owner' | 'star' | 'system' = 'owner',
): LinkTaskResult {
  const mission = missions.find((m) => m.id === missionId);
  if (!mission) return { tasks, error: 'Mission not found.' };
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return { tasks, error: 'Task not found.' };
  if (task.missionId !== missionId)
    return { tasks, error: 'Task is not linked to this mission.' };
  if (task.state === 'ACTIVE')
    return { tasks, error: 'An active task cannot leave its mission mid-run — cancel it first.' };
  const next = saveTasks(tasks.map((t) => (t.id === taskId ? { ...t, missionId: null } : t)));
  recordMissionEvent({
    missionId,
    kind: 'TASK_UNLINKED',
    by,
    from: missionId,
    to: 'UNLINKED',
    note: `Task ${taskId} unlinked from mission.`,
    taskId,
  });
  return { tasks: next, error: null };
}

// --- Progress (derived — D3) -------------------------------------------------

export function missionProgress(mission: Mission, tasks: WorkerTask[]): MissionProgress {
  const linked = tasks.filter((t) => t.missionId === mission.id);
  const total = linked.length;
  const complete = linked.filter((t) => t.state === 'COMPLETE').length;
  const failed = linked.filter((t) => t.state === 'FAILED').length;
  const canceled = linked.filter((t) => t.state === 'CANCELED').length;
  const active = linked.filter((t) => t.state === 'ACTIVE').length;
  const blocked = linked.filter((t) => t.state === 'BLOCKED').length;
  return { total, complete, failed, canceled, active, blocked, open: total - complete - failed - canceled };
}

/** Display rule (§4.1, §9): counts, never a percentage. A mission
 *  with zero tasks shows "0 tasks — NO DATA". A DRAFT / QUEUED
 *  mission with no started task shows NOT STARTED. */
export function missionProgressLine(mission: Mission, tasks: WorkerTask[]): string {
  const p = missionProgress(mission, tasks);
  if (p.total === 0) return '0 tasks — NO DATA';
  const started = p.total - tasks.filter((t) => t.missionId === mission.id && (t.state === 'UNASSIGNED' || t.state === 'QUEUED' || t.state === 'WAITING')).length;
  if ((mission.state === 'DRAFT' || mission.state === 'QUEUED') && started === 0) return 'NOT STARTED';
  let line = `${p.complete} of ${p.total} tasks complete`;
  if (p.blocked > 0) line += ` · ${p.blocked} blocked`;
  if (p.failed > 0) line += ` · ${p.failed} failed`;
  return line;
}
