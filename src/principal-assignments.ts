/**
 * Principal assignments — the React surface of the canonical
 * assignment system in js/tribe-principals.js (Item 5): the SAME
 * localStorage key (mti6_principal_assignments_v1) and the SAME
 * snapshot shape — an array of {id, currentRole, currentTask,
 * history: [{at, by, change, note}]}, saving only principals that
 * carry something, history capped at 100 entries.
 *
 * Identity is NEVER persisted and never changes: it comes from the
 * canonical roster (TRIBE_PRINCIPALS). Role labels are assignment
 * labels from the closed list — never bot names. STAR is not a
 * principal and cannot be assigned here. Assignments are records,
 * not activity: an assigned principal is not "live" — no worker
 * runtime exists, and workers stay 0 active / NOT_CONNECTED.
 */
import { TRIBE_PRINCIPALS } from './worlds-data';
import {
  ROLE_LABELS,
  LEGACY_ROLE_LABELS,
  LOADABLE_ROLE_LABELS,
  LEGACY_ROLE_REFUSAL,
  isAssignableRole,
  isLoadableRole,
  type RoleLabel,
} from './principal-registry';

/* Role-label vocabulary: single home principal-registry;
 * re-exported so every existing consumer is unchanged. */
export {
  ROLE_LABELS,
  LEGACY_ROLE_LABELS,
  LOADABLE_ROLE_LABELS,
  LEGACY_ROLE_REFUSAL,
  isAssignableRole,
  isLoadableRole,
  type RoleLabel,
};
import { recordAuditEvent } from './audit-trail';

export const ASSIGNMENT_STORE_KEY = 'mti6_principal_assignments_v1';
const MAX_PERSISTED_HISTORY = 100;

export interface AssignmentHistoryEntry {
  at: string;
  by: string;
  change: string;
  note: string;
}

export interface PrincipalAssignment {
  id: string;
  currentRole: string | null;
  currentTask: string | null;
  history: AssignmentHistoryEntry[];
}

export type AssignmentMap = Record<string, PrincipalAssignment>;

const canonicalIds = new Set(TRIBE_PRINCIPALS.map((p) => p.id));

export function loadAssignments(): AssignmentMap {
  const map: AssignmentMap = {};
  try {
    const raw = localStorage.getItem(ASSIGNMENT_STORE_KEY);
    if (!raw) return map;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return map;
    for (const saved of parsed) {
      if (!saved || typeof saved !== 'object' || !canonicalIds.has(saved.id)) continue;
      const history = Array.isArray(saved.history)
        ? saved.history
            .filter(
              (h: unknown): h is AssignmentHistoryEntry =>
                !!h &&
                typeof h === 'object' &&
                typeof (h as AssignmentHistoryEntry).at === 'string' &&
                typeof (h as AssignmentHistoryEntry).change === 'string',
            )
            .slice(-MAX_PERSISTED_HISTORY)
            .map((h: AssignmentHistoryEntry) => ({
              at: h.at,
              by: typeof h.by === 'string' && h.by ? h.by : 'system',
              change: h.change,
              note: typeof h.note === 'string' ? h.note : '',
            }))
        : [];
      map[saved.id] = {
        id: saved.id,
        // Registry D2: a stored role outside the loader-valid set
        // is not a role the app can honour — the row keeps its
        // history and task note, the role reads as unassigned.
        currentRole:
          typeof saved.currentRole === 'string' && saved.currentRole && isLoadableRole(saved.currentRole)
            ? saved.currentRole
            : null,
        currentTask: typeof saved.currentTask === 'string' && saved.currentTask ? saved.currentTask : null,
        history,
      };
    }
  } catch {
    return {};
  }
  return map;
}

export function saveAssignments(map: AssignmentMap): void {
  try {
    const snapshot = Object.values(map).filter(
      (a) => a.currentRole !== null || a.currentTask !== null || a.history.length > 0,
    );
    localStorage.setItem(ASSIGNMENT_STORE_KEY, JSON.stringify(snapshot));
  } catch {
    /* storage unavailable — assignments stay in memory for this session */
  }
}

function withEntry(
  map: AssignmentMap,
  id: string,
  change: string,
  note: string,
  apply: (a: PrincipalAssignment) => PrincipalAssignment,
  by: 'owner' | 'star' | 'system' = 'owner',
): AssignmentMap {
  if (!canonicalIds.has(id)) return map;
  const current: PrincipalAssignment =
    map[id] ?? { id, currentRole: null, currentTask: null, history: [] };
  const entry: AssignmentHistoryEntry = {
    at: new Date().toISOString(),
    // Registry D7: the true actor, not a hardcoded 'owner' — the
    // Builder track's system-initiated auto-assign used to be
    // recorded as the owner's act.
    by,
    change,
    note: note.trim(),
  };
  const next = apply({ ...current, history: [...current.history, entry].slice(-MAX_PERSISTED_HISTORY) });
  const out = { ...map, [id]: next };
  saveAssignments(out);
  return out;
}

export function assignRole(
  map: AssignmentMap,
  id: string,
  role: string,
  note: string,
  by: 'owner' | 'star' | 'system' = 'owner',
): AssignmentMap {
  if (!(ROLE_LABELS as readonly string[]).includes(role)) return map;
  if (!canonicalIds.has(id)) return map;
  const before = map[id]?.currentRole ?? null;
  const next = withEntry(map, id, `ROLE → ${role}`, note, (a) => ({ ...a, currentRole: role }), by);
  // Audit trail (P3): the role assignment is a
  // Confirmation-gate change — the confirm IS the decision
  // (P1 §6), so there is no separate approval record beyond
  // the confirm itself. The audit record carries approval
  // null and is protected as approval evidence (Ruling 3
  // lists role changes) via its action kind.
  recordAuditEvent({
    actor: { kind: by },
    target: { kind: 'principal', principalId: id },
    action: 'REGISTRY_ROLE_SET',
    inputs: { before, after: role },
    outputs: { resultingRole: role },
    result: 'SUCCESS',
    reason: note.trim() ? note.trim() : `Role set to ${role}.`,
    approval: null,
    gateType: 'Confirmation',
  });
  return next;
}

export function assignTask(
  map: AssignmentMap,
  id: string,
  task: string,
  note: string,
  by: 'owner' | 'star' | 'system' = 'owner',
): AssignmentMap {
  const t = task.trim();
  if (!t) return map;
  // No audit record here: a principal task NOTE has no kind
  // in the audit action vocabulary (P3 §1.4), and a kind is
  // added only by a frozen-spec amendment or an owner ruling,
  // never by a build inventing one. The task note is recorded
  // in the assignment snapshot history (above), which is the
  // Registry's own record for it (Registry §4.7: role/task
  // changes write snapshot history, not events).
  return withEntry(map, id, `TASK → ${t}`, note, (a) => ({ ...a, currentTask: t }), by);
}

export function unassign(
  map: AssignmentMap,
  id: string,
  note: string,
  by: 'owner' | 'star' | 'system' = 'owner',
): AssignmentMap {
  if (!canonicalIds.has(id)) return map;
  const before = map[id]?.currentRole ?? null;
  const next = withEntry(map, id, 'UNASSIGNED', note, (a) => ({ ...a, currentRole: null, currentTask: null }), by);
  // Audit trail (P3): same Confirmation-gate shape as
  // assignRole — the confirm is the decision, approval null,
  // protected via the REGISTRY_ROLE_SET action kind.
  recordAuditEvent({
    actor: { kind: by },
    target: { kind: 'principal', principalId: id },
    action: 'REGISTRY_ROLE_SET',
    inputs: { before, after: null },
    outputs: { resultingRole: null },
    result: 'SUCCESS',
    reason: note.trim() ? note.trim() : 'Principal unassigned (role and task note cleared).',
    approval: null,
    gateType: 'Confirmation',
  });
  return next;
}
