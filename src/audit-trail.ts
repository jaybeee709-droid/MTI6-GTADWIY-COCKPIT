/**
 * Audit Trail — the audit store (P3 Audit Trail Design,
 * MTI6-Audit-Trail-Design-2026-12-04.md; OQ-P3-2–OQ-P3-5
 * RULED Dec 4 ~17:20 EST by the owner's bulk ruling
 * "If they stay ready put them in now").
 *
 * One audit record per auditable action. One recording per
 * change — never two records for one change (P3 §1, adopting
 * the Registry's rule, Registry spec §7.1). The store is the
 * answer to the genuine gap (P3 §2.3): owner approvals outside
 * the mission lifecycle had nowhere to live — push approvals,
 * assignment confirmations, spawn approvals, permission-change
 * approvals, deployment approvals. Mission approvals ARE already
 * recorded (MISSION_APPROVED / MISSION_DENIED in
 * mti6_mission_events_v1); this store does not duplicate them.
 *
 * Rules (P3):
 *  - Append-only (§7): records are appended, never edited,
 *    never deleted, never reordered. A correction is a NEW
 *    record that supersedes the old one by reference
 *    (`supersedes`); the old record stays. This module exposes
 *    append + read ONLY — there is no update/delete/clear API.
 *  - Best-effort, always: a storage failure never fails the
 *    change that produced the record (same rule as
 *    recordRegistryEvent / recordKnowledgeEvent /
 *    recordMissionEvent).
 *  - localStorage only; IndexedDB stays v3. No secrets in any
 *    record (P3 §1.3 — no seed phrases, keys, passwords,
 *    tokens, or session values, ever).
 *  - Cap (OQ-P3-2, option (a)): 200 on OPERATIONAL records;
 *    approval records are exempt via the `retention` flag
 *    (Ruling 3, Dec 4 ~15:15 — approval evidence must not be
 *    silently evicted). Protected records are never evicted;
 *    operational records are evicted oldest-first down to zero;
 *    if protected records alone exceed 200, the store grows
 *    past 200 and the view states the count honestly. Quota
 *    guard: on a quota failure the writer evicts the oldest
 *    operational records and retries once; if it still cannot
 *    write, it warns (a stated degradation, never a silent
 *    drop) and the change itself still stands.
 *  - Denials are existence-neutral (P3 §1.3): a denial's
 *    target is the DOMAIN, never the record id that was sought.
 *  - Financial kinds (FINANCIAL_EXECUTION_APPROVED /
 *    FINANCIAL_EXECUTED / FINANCIAL_REFUSED) are
 *    reserved-and-unused until financial execution is
 *    separately authorized (P3 §1.4). Nothing in v1 emits
 *    them; CAN_EXECUTE stays false.
 *  - Gate vocabulary (OQ-P3-3, option (a)): Read /
 *    Confirmation / Approval / Multi-Step Approval (P1 §6) is
 *    the shared vocabulary across P1, P2, and P3. Every audit
 *    record carries its `gateType`. Confirming the vocabulary
 *    does not rule the gates matrix (P2 §7 item 1) and does
 *    not decide P2 OQ-4 / P1 OQ-9 (whether a Confirmation
 *    needs the full §4 approval fields).
 *  - Angel scope (OQ-P3-4, option (a), reconciled with
 *    A-OQ-6(a) — see angelReadAuditTrail in knowledge-layer.ts):
 *    the audit trail's read-only view is the Angel's audit
 *    surface (newest 20, actor/action/reason); financial
 *    targets are never readable by Angels (excluded, not
 *    redacted). Registrations are covered by A-OQ-6(a) —
 *    "all three contents" — already implemented in
 *    angelReadKnowledge; the catalog stays excluded (it is a
 *    planning document, not live data, and is in neither
 *    ruling's scope).
 *  - Attribution (OQ-P3-5, option (c)): the new audit record
 *    uses the structured `actor` object (P3 §1.2); the
 *    existing mission, registry, and knowledge event shapes
 *    get the additive minimum (optional `angelId` + 'angel'
 *    in the `by` union). One meaning (A-OQ-9, ruled: Actor
 *    ANGEL, ActorId the approved Angel), two mechanisms — one
 *    per store generation. A record carries exactly one actor
 *    identity (never both a principalId and an angelId).
 *  - Self-reads (OQ-P3-6): DEFERRED to the recall-scope
 *    ruling (R4-OQ1, unruled). No principal or worker audit
 *    read is granted in v1. The in-app audit view is the
 *    owner's surface; STAR reads the same store to report.
 *
 * Per-kind input/output shapes (P3 §8.3 — the build defines
 * them for the kinds it writes; no universal input schema is
 * invented):
 *  - REGISTRY_PERMISSION_SET: inputs {before: string[],
 *    after: string[]}; outputs {resultingClass: string[]}.
 *  - REGISTRY_KNOWLEDGE_SET: inputs {domain: string,
 *    before: string, after: string};
 *    outputs {resultingLevel: string}.
 *  - REGISTRY_ROLE_SET: inputs {before: string | null,
 *    after: string | null}; outputs {resultingRole: string | null}.
 *  `at` format (P3 §8.3): ms since epoch (the Registry /
 *  Knowledge shape), recorded here as the choice. Mission
 *  events use ISO strings; the formats differ across stores
 *  and are not silently unified here.
 */
export const AUDIT_TRAIL_KEY = 'mti6_audit_trail_v1';

/** Cap on OPERATIONAL records (OQ-P3-2). Protected records
 *  are exempt and never evicted. */
export const AUDIT_TRAIL_OPERATIONAL_MAX = 200;

/** The shared gate-type vocabulary (OQ-P3-3, P1 §6). */
export const AUDIT_GATE_TYPES = ['Read', 'Confirmation', 'Approval', 'Multi-Step Approval'] as const;
export type AuditGateType = (typeof AUDIT_GATE_TYPES)[number];

export type AuditActor =
  | { kind: 'owner' } // the owner, sovereign
  | { kind: 'star' } // STAR 3.0, attributed as 'star' always (KL D14, O5)
  | { kind: 'principal'; principalId: string } // one of the 12 canonical principals
  | { kind: 'worker'; workerId: string; parentPrincipalId: string }
  | { kind: 'angel'; angelId: string } // ANGEL actor type (Lane G1, A-OQ-9)
  | { kind: 'system' }; // automatic/system process, no human or bot actor

export type AuditTarget =
  | { kind: 'principal'; principalId: string }
  | { kind: 'worker'; workerId: string; parentPrincipalId: string }
  | { kind: 'mission'; missionId: string }
  | { kind: 'task'; taskId: string; missionId?: string }
  | { kind: 'registry' } // the Tribe Registry as a whole
  | { kind: 'knowledge'; domain: string } // a Knowledge Layer domain (D6 domain name)
  | { kind: 'deployment'; commit: string }
  | { kind: 'financial'; wallet: string } // wallet identifier only — never a key
  | { kind: 'security'; alertId?: string }
  | { kind: 'system' }; // no single target (e.g. a cap eviction)

export const AUDIT_ACTIONS = [
  // From mti6_mission_events_v1 (WF-2 §7) — already recorded there
  'MISSION_CREATED',
  'MISSION_APPROVED',
  'MISSION_DENIED',
  'MISSION_ASSIGNED',
  'MISSION_STATE',
  'TASK_LINKED',
  'TASK_UNLINKED',
  'MISSION_COMPLETED',
  'MISSION_FAILED',
  'MISSION_CANCELED',
  // From mti6_registry_events_v1 (Registry §7.1) — already recorded there
  'REGISTRY_PERMISSION_SET',
  'REGISTRY_KNOWLEDGE_SET',
  'REGISTRY_ROLE_SET',
  'REGISTRY_ROW_CREATED',
  // From mti6_knowledge_events_v1 (KL §18) — already recorded there
  'KNOWLEDGE_DENIED',
  'KNOWLEDGE_FAILED',
  'KNOWLEDGE_REF_RESOLVED',
  'KNOWLEDGE_REF_UNRESOLVED',
  'KNOWLEDGE_SOURCE_REGISTERED',
  // From mti6_runtime_events_v1 (Runtime §12, spec-only) — kinds per the Runtime spec
  'WORKER_SPAWNED',
  'WORKER_ARCHIVED',
  // The approval record itself (P3 §1.4, NEW) — no existing store writes these
  'APPROVAL_GRANTED',
  'APPROVAL_DENIED',
  'APPROVAL_REVOKED',
  // Deployment and financial execution (P3 §1.4, NEW) — the
  // financial kinds are reserved-and-unused until financial
  // execution is separately authorized; nothing in v1 emits them.
  'DEPLOYMENT_APPROVED',
  'DEPLOYMENT_EXECUTED',
  'DEPLOYMENT_REFUSED',
  'FINANCIAL_EXECUTION_APPROVED',
  'FINANCIAL_EXECUTED',
  'FINANCIAL_REFUSED',
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export type AuditResult = 'SUCCESS' | 'DENIED' | 'FAILED' | 'REFUSED' | 'PENDING';

/** The owner approval that authorized the action (P3 §1.9).
 *  `null` means "no approval applies" — never "approval
 *  unknown". An approval-gated action that executed WITHOUT
 *  an approval record is a trail defect, not a `null`. */
export interface AuditApproval {
  approvedBy: 'owner'; // only the owner approves (Registry D5; Nov 14 bot ruling)
  approvedAt: number; // ms since epoch — when the owner approved
  scope: string; // what was approved, in words
  reason: string; // why the owner approved, if stated; UNKNOWN if not stated
  channel: 'chat' | 'approval-card' | 'UNKNOWN'; // where the approval happened
  approvalRef?: string; // reference to the approval card / message, if one exists
}

/** Retention class (OQ-P3-2, option (a)): 'protected'
 *  records are approval evidence and are never evicted;
 *  'operational' records rotate under the 200-cap. */
export type AuditRetention = 'protected' | 'operational';

/** Action kinds whose records ARE approval evidence (Ruling 3,
 *  Dec 4 ~15:15: permission changes, role changes,
 *  deployments, worker spawns, future financial approvals
 *  are retained) — plus the approval decisions themselves
 *  and the Confirmation-gate mission decisions (the confirm
 *  IS the decision, P1 §6). A record is protected when its
 *  action is in this set OR it carries a non-null approval. */
export const APPROVAL_EVIDENCE_ACTIONS: readonly AuditAction[] = [
  'APPROVAL_GRANTED',
  'APPROVAL_DENIED',
  'APPROVAL_REVOKED',
  'MISSION_APPROVED',
  'MISSION_DENIED',
  'REGISTRY_PERMISSION_SET',
  'REGISTRY_KNOWLEDGE_SET',
  'REGISTRY_ROLE_SET',
  'REGISTRY_ROW_CREATED',
  'WORKER_SPAWNED',
  'WORKER_ARCHIVED',
  'DEPLOYMENT_APPROVED',
  'DEPLOYMENT_EXECUTED',
  'DEPLOYMENT_REFUSED',
  'FINANCIAL_EXECUTION_APPROVED',
  'FINANCIAL_EXECUTED',
  'FINANCIAL_REFUSED',
];

export interface AuditRecord {
  recordId: string; // audit-<base36 timestamp>-<random>, unique per record
  at: number; // ms since epoch, the moment the action completed (or the denial/refusal was decided)
  actor: AuditActor; // who performed the action — exactly one actor identity
  target: AuditTarget; // what the action acted on (a denial's target is the domain, never the sought record id)
  action: AuditAction; // closed vocabulary (§1.4) — never free text
  inputs: Record<string, unknown>; // the decision-relevant inputs, per kind (see header)
  outputs: Record<string, unknown>; // what the action produced, per kind (see header)
  result: AuditResult; // SUCCESS | DENIED | FAILED | REFUSED | PENDING
  reason: string; // why — in words; the exact wording shown to the caller for a denial
  approval: AuditApproval | null; // the owner approval that authorized the action, or null
  gateType: AuditGateType; // the shared gate vocabulary (OQ-P3-3, P1 §6)
  retention: AuditRetention; // derived by the writer from action + approval (OQ-P3-2)
  supersedes?: string; // P3 §7 proposed field — the recordId this record corrects, if any
}

/** Derive the retention class for a record (OQ-P3-2). */
export function retentionFor(action: AuditAction, approval: AuditApproval | null): AuditRetention {
  if (approval !== null) return 'protected';
  return (APPROVAL_EVIDENCE_ACTIONS as readonly string[]).includes(action)
    ? 'protected'
    : 'operational';
}

/** Short label for an actor, for the audit view (same
 *  precedent as the KL audit view's "actor ANGEL <id> · by
 *  <by>" rendering). */
export function auditActorLabel(actor: AuditActor): string {
  switch (actor.kind) {
    case 'owner':
      return 'owner';
    case 'star':
      return 'star';
    case 'system':
      return 'system';
    case 'principal':
      return actor.principalId;
    case 'worker':
      return actor.workerId;
    case 'angel':
      return `ANGEL ${actor.angelId}`;
  }
}

function isValidActor(value: unknown): value is AuditActor {
  if (!value || typeof value !== 'object') return false;
  const a = value as AuditActor;
  switch (a.kind) {
    case 'owner':
    case 'star':
    case 'system':
      return true;
    case 'principal':
      return typeof a.principalId === 'string' && a.principalId !== '';
    case 'worker':
      return (
        typeof a.workerId === 'string' &&
        a.workerId !== '' &&
        typeof a.parentPrincipalId === 'string' &&
        a.parentPrincipalId !== ''
      );
    case 'angel':
      return typeof a.angelId === 'string' && a.angelId !== '';
    default:
      return false;
  }
}

function isValidTarget(value: unknown): value is AuditTarget {
  if (!value || typeof value !== 'object') return false;
  const t = value as AuditTarget;
  switch (t.kind) {
    case 'principal':
      return typeof t.principalId === 'string';
    case 'worker':
      return typeof t.workerId === 'string' && typeof t.parentPrincipalId === 'string';
    case 'mission':
      return typeof t.missionId === 'string';
    case 'task':
      return typeof t.taskId === 'string';
    case 'registry':
    case 'system':
      return true;
    case 'knowledge':
      return typeof t.domain === 'string';
    case 'deployment':
      return typeof t.commit === 'string';
    case 'financial':
      return typeof t.wallet === 'string';
    case 'security':
      return true;
    default:
      return false;
  }
}

export function loadAuditEvents(): AuditRecord[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(AUDIT_TRAIL_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((e): e is AuditRecord => {
      if (!e || typeof e !== 'object') return false;
      const r = e as AuditRecord;
      if (typeof r.recordId !== 'string') return false;
      if (typeof r.at !== 'number') return false;
      if (!isValidActor(r.actor)) return false;
      if (!isValidTarget(r.target)) return false;
      if (!(AUDIT_ACTIONS as readonly string[]).includes(r.action)) return false;
      if (r.inputs === null || typeof r.inputs !== 'object') return false;
      if (r.outputs === null || typeof r.outputs !== 'object') return false;
      if (!['SUCCESS', 'DENIED', 'FAILED', 'REFUSED', 'PENDING'].includes(r.result)) return false;
      if (typeof r.reason !== 'string') return false;
      if (
        r.approval !== null &&
        (typeof r.approval !== 'object' || r.approval.approvedBy !== 'owner')
      )
        return false;
      if (!(AUDIT_GATE_TYPES as readonly string[]).includes(r.gateType)) return false;
      if (r.retention !== 'protected' && r.retention !== 'operational') return false;
      return true;
    });
  } catch {
    return [];
  }
}

function saveAuditEvents(events: AuditRecord[]): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(AUDIT_TRAIL_KEY, JSON.stringify(events));
}

/** Enforce the cap on a record list (OQ-P3-2, option (a)):
 *  protected records are never evicted; operational records
 *  are evicted oldest-first down to zero; the store may grow
 *  past 200 on protected records alone. */
export function capAuditEvents(events: AuditRecord[]): AuditRecord[] {
  const operational = events.filter((e) => e.retention === 'operational');
  const protectedRecords = events.filter((e) => e.retention === 'protected');
  const keptOperational = operational.slice(-AUDIT_TRAIL_OPERATIONAL_MAX);
  // Stored order is append order: protected records keep
  // their positions, operational records keep theirs.
  const kept = new Set(keptOperational);
  return events.filter((e) => e.retention === 'protected' || kept.has(e));
}

export function auditTrailCounts(events: AuditRecord[]): {
  total: number;
  protectedCount: number;
  operationalCount: number;
  operationalCap: number;
  overOperationalCap: boolean;
} {
  const protectedCount = events.filter((e) => e.retention === 'protected').length;
  const operationalCount = events.length - protectedCount;
  return {
    total: events.length,
    protectedCount,
    operationalCount,
    operationalCap: AUDIT_TRAIL_OPERATIONAL_MAX,
    overOperationalCap: operationalCount > AUDIT_TRAIL_OPERATIONAL_MAX,
  };
}

/** The audit view's slice (P3 §3.3, KL §19.2 precedent):
 *  newest 20, newest first. The view reads the store at
 *  render time, writes nothing, offers no actions. */
export function loadAuditView(): AuditRecord[] {
  return loadAuditEvents().slice(-20).reverse();
}

/** Append one record. Best-effort: a storage failure never
 *  fails the change that produced the record. Quota guard
 *  (review option (a)): on a quota failure the writer evicts
 *  the oldest operational records and retries once; if it
 *  still cannot write, it warns — a stated degradation,
 *  never a silent drop — and the change itself still stands. */
export function recordAuditEvent(input: {
  actor: AuditActor;
  target: AuditTarget;
  action: AuditAction;
  inputs: Record<string, unknown>;
  outputs: Record<string, unknown>;
  result: AuditResult;
  reason: string;
  approval: AuditApproval | null;
  gateType: AuditGateType;
  supersedes?: string;
}): void {
  const now = Date.now();
  const record: AuditRecord = {
    recordId: `audit-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    at: now,
    actor: input.actor,
    target: input.target,
    action: input.action,
    inputs: input.inputs,
    outputs: input.outputs,
    result: input.result,
    reason: input.reason,
    approval: input.approval,
    gateType: input.gateType,
    retention: retentionFor(input.action, input.approval),
    ...(input.supersedes ? { supersedes: input.supersedes } : {}),
  };
  try {
    const events = loadAuditEvents();
    events.push(record);
    saveAuditEvents(capAuditEvents(events));
  } catch (err) {
    // Quota guard: evict operational records to make room and
    // retry. Protected records are never evicted, even for
    // quota — if the store holds only protected records and
    // still cannot grow, the record is lost and warned about
    // (a stated degradation, never a silent drop). The failed
    // first save changed nothing, so the store re-read here is
    // the store as it stands.
    try {
      const stored = loadAuditEvents();
      let operational = stored.filter((e) => e.retention === 'operational');
      const protectedRecords = stored.filter((e) => e.retention === 'protected');
      let saved = false;
      while (!saved) {
        try {
          saveAuditEvents([...protectedRecords, ...operational, record]);
          saved = true;
        } catch {
          if (operational.length === 0) throw new Error('quota: no operational records left to evict');
          operational = operational.slice(Math.max(1, Math.floor(operational.length / 2)));
        }
      }
    } catch {
      if (typeof console !== 'undefined' && typeof console.warn === 'function') {
        console.warn(
          `[audit-trail] record ${record.recordId} (${record.action}) could not be written: ${
            err instanceof Error ? err.message : 'storage unavailable'
          }. The change itself still stands; the audit record is lost.`,
        );
      }
    }
  }
}
