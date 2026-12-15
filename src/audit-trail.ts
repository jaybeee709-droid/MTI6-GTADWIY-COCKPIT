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
 *  - Self-reads (Recall Q1/Q2/Q2a, ruled Dec 14, 2026):
 *    own audit records only — actor or target — with approval
 *    fields shown as recorded, enforced in src/recall-scope.ts
 *    + knowledge-layer readOwnAuditTrail + permission-engine
 *    checkAuditRead. Q3 (worker recall) remains unruled:
 *    worker audit self-reads stay denied. The in-app audit
 *    view is the owner's surface; STAR reads to report.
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
 *
 * F3 Part 1 — in-page hash chain (2026-12-07, foundation
 * Stage F3, in-page half only; the server-side AuditTrail
 * Durable Object half waits for F2/deploy):
 *  - Every record written by recordAuditEvent now carries
 *    `prevHash` (the previous record's hash, or the GENESIS
 *    marker for the first record) and `hash` (SHA-256 of the
 *    record's canonical content, via the Crypto Layer's
 *    SHA-256 primitive). Rewriting history is detectable:
 *    verifyAuditChain walks the chain and reports TAMPERED
 *    with the first bad index. Records written before F3
 *    carry no hash and verify as LEGACY, never as tampered.
 *  - recordAuditEvent is still synchronous in signature and
 *    best-effort, but the hash is async (Web Crypto), so
 *    writes are serialized through an internal promise queue
 *    to keep chain order. flushAuditChain waits for the
 *    queue (tests only). If hashing fails, the record is
 *    still written, unchained, with a warning — the audit
 *    record is never lost to a crypto failure.
 *  - Canonical audit timestamp is ms since epoch (number).
 *    auditTimestampToMs converts legacy ISO strings from
 *    the other audit stores; loaders accept both and
 *    normalize on load (lazy migration, no rewrite of
 *    stored data). Mission/registry snapshot history
 *    entries and other non-audit stores keep their ISO
 *    strings; the merged history view normalizes them at
 *    read time (see tribe-registry.ts).
 */
import { createCurrentCryptoLayer } from './security/crypto-layer';
import { resolvePrincipalAlias } from './principal-aliases';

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
  | { kind: 'system' } // no single target (e.g. a cap eviction)
  | { kind: 'browserFetch'; url: string; allowlistVersion: string } // Stage 0 browser.fetch — the fetched URL + the allowlist version it was checked against (Workstream D)
  | { kind: 'workforce'; component: string }; // a Workforce OS component (worker-registry, capability-registry, knowledge-registration — Workstream D)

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
  // Permission Engine verdicts (F2 Authority). One audit entry
  // per check, carrying the 8-field envelope (MAP §4.2).
  // WOULD-DENY is its own action so the shadow log is
  // queryable as shadow, not mixed into enforcement DENYs.
  'PERMISSION_ALLOWED',
  'PERMISSION_DENIED',
  'PERMISSION_WOULD_DENY',
  // Workforce OS (Workstream D, 2026-12-08) — the AuditPort needs
  // actions for browser fetches and registry changes. The F3
  // build confirms these kinds; they are additive and change no
  // existing action's meaning.
  'BROWSER_FETCH',
  'WORKFORCE_REGISTRY_CHANGE',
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
  /** F3 Part 1 — hash chain. `prevHash` is the previous
   *  record's `hash` (or AUDIT_CHAIN_GENESIS for the first
   *  record); `hash` is SHA-256 of this record's canonical
   *  content (see auditRecordChainContent). Both are absent
   *  on records written before F3 (legacy, unchained) and on
   *  records written when hashing was unavailable — never
   *  fabricate them. */
  prevHash?: string;
  hash?: string;
}

/** Derive the retention class for a record (OQ-P3-2). */
export function retentionFor(action: AuditAction, approval: AuditApproval | null): AuditRetention {
  if (approval !== null) return 'protected';
  return (APPROVAL_EVIDENCE_ACTIONS as readonly string[]).includes(action)
    ? 'protected'
    : 'operational';
}

/** Canonical audit timestamp: ms since epoch (F3 Part 1).
 *  Accepts a legacy ISO string (pre-F3 audit stores) or a
 *  number. Returns NaN for anything unparseable — loaders
 *  drop those records, as they already drop malformed ones. */
export function auditTimestampToMs(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? NaN : parsed;
  }
  return NaN;
}

/* ------------------------------------------------------------------ */
/* F3 Part 1 — in-page hash chain                                     */
/* ------------------------------------------------------------------ */

/** Marker for the first record's prevHash: no predecessor. */
export const AUDIT_CHAIN_GENESIS = 'GENESIS';

/** The Crypto Layer's SHA-256 primitive (Web Crypto), the one
 *  operation the layer genuinely performs. */
const auditCryptoLayer = createCurrentCryptoLayer();

/** SHA-256 of `data`, hex-encoded. */
async function sha256Hex(data: string): Promise<string> {
  const bytes = new TextEncoder().encode(data);
  const digest = await auditCryptoLayer.hash(bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** JSON with sorted keys, recursively — the canonical form
 *  the chain hashes. Undefined-valued keys are dropped (JSON
 *  semantics), so a record hashes the same however it was
 *  constructed. */
function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    const s = JSON.stringify(value);
    return s === undefined ? 'null' : s;
  }
  if (Array.isArray(value)) {
    return `[${value.map(canonicalJson).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',')}}`;
}

/** The canonical content a record's hash covers: every field
 *  except `hash` itself (a hash cannot cover itself), plus
 *  `prevHash` (so a record cannot be re-linked onto a
 *  different history without breaking its own hash). */
export function auditRecordChainContent(record: AuditRecord): string {
  return canonicalJson({
    recordId: record.recordId,
    at: record.at,
    actor: record.actor,
    target: record.target,
    action: record.action,
    inputs: record.inputs,
    outputs: record.outputs,
    result: record.result,
    reason: record.reason,
    approval: record.approval,
    gateType: record.gateType,
    retention: record.retention,
    ...(record.supersedes ? { supersedes: record.supersedes } : {}),
    ...(record.prevHash ? { prevHash: record.prevHash } : {}),
  });
}

/** Serialize hash-chain writes: recordAuditEvent stays
 *  synchronous in signature, but the hash is async, so
 *  appends run through this promise queue in call order —
 *  two records can never race for the same tail. */
let auditChainTail: Promise<void> = Promise.resolve();

/** Wait until all queued hash-chain writes have landed.
 *  Tests only — production code never awaits the chain. */
export function flushAuditChain(): Promise<void> {
  return auditChainTail;
}

/** Chain one record onto the tail of `events` and return it.
 *  A legacy (unchained) tail contributes the hash of its own
 *  content, so the new record chains onto pre-F3 history
 *  without rewriting it. */
async function chainRecord(
  base: Omit<AuditRecord, 'prevHash' | 'hash'>,
  events: AuditRecord[],
): Promise<AuditRecord> {
  const prev = events.length > 0 ? events[events.length - 1] : null;
  const prevHash = prev
    ? (prev.hash ?? (await sha256Hex(auditRecordChainContent(prev))))
    : AUDIT_CHAIN_GENESIS;
  const record: AuditRecord = { ...base, prevHash };
  record.hash = await sha256Hex(auditRecordChainContent(record));
  return record;
}

/** Append a chained record, with the original quota guard:
 *  on a save failure, evict oldest operational records and
 *  retry; protected records are never evicted. Oldest-first
 *  eviction preserves the tail, so the record's prevHash
 *  stays valid across the retry. Throws when even an
 *  all-protected store cannot grow. */
async function appendChainedRecord(
  base: Omit<AuditRecord, 'prevHash' | 'hash'>,
): Promise<void> {
  const events = loadAuditEvents();
  const record = await chainRecord(base, events);
  try {
    saveAuditEvents(capAuditEvents([...events, record]));
    return;
  } catch {
    const stored = loadAuditEvents();
    let operational = stored.filter((e) => e.retention === 'operational');
    const protectedRecords = stored.filter((e) => e.retention === 'protected');
    let saved = false;
    while (!saved) {
      try {
        saveAuditEvents([...protectedRecords, ...operational, record]);
        saved = true;
      } catch {
        if (operational.length === 0) {
          throw new Error('quota: no operational records left to evict');
        }
        operational = operational.slice(Math.max(1, Math.floor(operational.length / 2)));
      }
    }
  }
}

export interface AuditChainVerification {
  status: 'EMPTY' | 'VALID' | 'LEGACY' | 'TAMPERED';
  /** Records with a hash that were verified. */
  checked: number;
  /** Records with no hash (written before F3, or written
   *  when hashing was unavailable). */
  legacy: number;
  /** Index of the first record that fails verification, or
   *  null when nothing failed. */
  firstBadIndex: number | null;
  detail: string;
}

/** Verify the hash chain over `events` (default: the stored
 *  trail). Walks in stored order: each chained record must
 *  link to its predecessor's hash and must hash to its own
 *  stored hash. A legacy record contributes the hash of its
 *  content as the next record's expected prevHash. Returns
 *  TAMPERED at the first failure, LEGACY when no record
 *  failed but some predate the chain, VALID when every
 *  chained record verifies and none is legacy. */
export async function verifyAuditChain(
  events: AuditRecord[] = loadAuditEvents(),
): Promise<AuditChainVerification> {
  if (events.length === 0) {
    return {
      status: 'EMPTY',
      checked: 0,
      legacy: 0,
      firstBadIndex: null,
      detail: 'Audit trail is empty — nothing to verify.',
    };
  }
  let checked = 0;
  let legacy = 0;
  let expectedPrev = AUDIT_CHAIN_GENESIS;
  for (let i = 0; i < events.length; i += 1) {
    const record = events[i];
    if (typeof record.hash !== 'string' || record.hash === '') {
      legacy += 1;
      expectedPrev = await sha256Hex(auditRecordChainContent(record));
      continue;
    }
    if (record.prevHash !== expectedPrev) {
      return {
        status: 'TAMPERED',
        checked,
        legacy,
        firstBadIndex: i,
        detail: `Record ${i} (${record.recordId}) links to prevHash ${String(record.prevHash).slice(0, 12)}… but the previous record hashes to ${expectedPrev.slice(0, 12)}… — the chain is broken here (a record was removed or reordered).`,
      };
    }
    const actual = await sha256Hex(auditRecordChainContent(record));
    if (actual !== record.hash) {
      return {
        status: 'TAMPERED',
        checked,
        legacy,
        firstBadIndex: i,
        detail: `Record ${i} (${record.recordId}) fails its content hash — stored ${record.hash.slice(0, 12)}… vs computed ${actual.slice(0, 12)}… — the record was modified after it was written.`,
      };
    }
    checked += 1;
    expectedPrev = record.hash;
  }
  if (legacy > 0) {
    return {
      status: 'LEGACY',
      checked,
      legacy,
      firstBadIndex: null,
      detail: `${legacy} legacy record(s) precede the chained suffix and carry no hash (written before the F3 hash chain); the ${checked} chained record(s) after them verify.`,
    };
  }
  return {
    status: 'VALID',
    checked,
    legacy: 0,
    firstBadIndex: null,
    detail: `All ${checked} chained record(s) verify — no tampering detected.`,
  };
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
    case 'browserFetch':
      return typeof t.url === 'string' && typeof t.allowlistVersion === 'string';
    case 'workforce':
      return typeof t.component === 'string';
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
      if (r.hash !== undefined && typeof r.hash !== 'string') return false;
      if (r.prevHash !== undefined && typeof r.prevHash !== 'string') return false;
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
 *  fails the change that produced the record. F3 Part 1: the
 *  record is hash-chained onto the stored tail (see
 *  appendChainedRecord) through the internal queue, so
 *  callers keep the synchronous signature and chain order is
 *  preserved. If hashing is unavailable, the record is still
 *  appended unchained with a warning — the audit record is
 *  never lost to a crypto failure, and verification reports
 *  it as legacy, never as tampered. Quota guard (review
 *  option (a)): on a quota failure the writer evicts the
 *  oldest operational records and retries once; if it still
 *  cannot write, it warns — a stated degradation, never a
 *  silent drop — and the change itself still stands. */
/** Resolve legacy principal aliases (DAN → MANASSEH) in an
 *  audit actor before recording. Historical records on disk
 *  keep their original text; new records are canonical. */
export function canonicalAuditActor(actor: AuditActor): AuditActor {
  if (actor.kind === 'principal') return { ...actor, principalId: resolvePrincipalAlias(actor.principalId) };
  if (actor.kind === 'worker') return { ...actor, parentPrincipalId: resolvePrincipalAlias(actor.parentPrincipalId) };
  return actor;
}

export function canonicalAuditTarget(target: AuditTarget): AuditTarget {
  if (target.kind === 'principal') return { ...target, principalId: resolvePrincipalAlias(target.principalId) };
  if (target.kind === 'worker') return { ...target, parentPrincipalId: resolvePrincipalAlias(target.parentPrincipalId) };
  return target;
}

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
  if (typeof localStorage === 'undefined') return;
  // DAN → MANASSEH (owner ruling 2026-12-14): audit records
  // carry the canonical principal — one audit trail.
  input = {
    ...input,
    actor: canonicalAuditActor(input.actor),
    target: canonicalAuditTarget(input.target),
  };
  const now = Date.now();
  const base: Omit<AuditRecord, 'prevHash' | 'hash'> = {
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
  auditChainTail = auditChainTail.then(async () => {
    try {
      await appendChainedRecord(base);
    } catch (err) {
      // Chaining failed (hashing unavailable, or the store
      // holds only protected records and cannot grow): fall
      // back to an UNCHAINED append so the audit record
      // itself is never lost. Protected records are never
      // evicted, even for quota — if the store cannot grow,
      // the record is lost and warned about (a stated
      // degradation, never a silent drop).
      try {
        const events = loadAuditEvents();
        events.push({ ...base });
        saveAuditEvents(capAuditEvents(events));
      } catch {
        if (typeof console !== 'undefined' && typeof console.warn === 'function') {
          console.warn(
            `[audit-trail] record ${base.recordId} (${base.action}) could not be written: ${
              err instanceof Error ? err.message : 'storage unavailable'
            }. The change itself still stands; the audit record is lost.`,
          );
        }
      }
    }
  });
}
