/* MTI6 bot brain lane B — persistent memory design (patch-ready,
 * staged 2026-12-29, NOT applied to the tree).
 *
 * Extends, does not replace: src/bot-memory.ts (7 kinds, provenance,
 * VERIFIED refused, supersede/tombstone, secret refusal, localStorage
 * mti6_bot_memory_v1), src/cloud-memory.ts (device-encrypted snapshot,
 * ciphertext-only Blobs via memory.load/save/clear, owner tier), and
 * src/bot-knowledge.ts (read index, governed read, UNKNOWN gaps).
 *
 * What this layer adds:
 *  1. VISIBILITY SCOPES with actor ACLs enforced BEFORE retrieval —
 *     owner-private memory is a separate compartment bots cannot
 *     read, search, count, or infer existence from.
 *  2. SOURCE-KIND law: raw inbox / phone / message content is never
 *     a memory source. Only owner-authored summaries, recorded bot
 *     work, and cited public evidence enter.
 *  3. A persistence contract (adapter interface) so the same records
 *     can live in localStorage today, encrypted cloud snapshot next,
 *     and a server store later — without changing record shape.
 *     IndexedDB stays v3; no migration is proposed here.
 *  4. Retention/review horizons per kind (STALE is derived, never
 *     stored — same law as bot-memory.ts).
 *
 * Honesty: this module activates nothing. No worker starts, no
 * automatic capture, no live-memory claim. In-app workers remain
 * NOT_CONNECTED / active 0; server bots tick separately (25 enabled:
 * STAR + 12 principals + 12 recorded workers, execution DISABLED).
 * STAR is he/him; the canonical 12 are derived, never re-typed here —
 * callers pass principal ids from the principal registry.
 */

export const BRAIN_MEMORY_VERSION = 'bot-brain-memory-v1-2026-12-29';

/* ---- Actors ---------------------------------------------------- */
/* Identity is permanent; role labels are assignments only. Worker /
 * micro-worker actors exist for ACL ceilings only — they are record
 * actors, not live workers (in-app runtime NOT_CONNECTED, active 0). */
export type BrainActor =
  | { kind: 'owner' }
  | { kind: 'star' }
  | { kind: 'principal'; principalId: string }
  | { kind: 'angel'; angelId: string }
  | { kind: 'worker'; parentPrincipalId: string }
  | { kind: 'micro-worker'; parentPrincipalId: string };

/* ---- Visibility scopes (owner-private separation) -------------- */
/* OWNER_PRIVATE: owner only. Bots get no read, no search hit, no
 *   count, no existence signal. STAR included — he is a bot.
 * PRINCIPAL:     the named principal + STAR (supervisor) + owner.
 * SHARED_BOT:    STAR + all 12 principals + owner. Angels: no
 *   (separate registry, proposal-only until owner ruling).
 * PUBLIC_EVIDENCE: any actor, including workers (cited public data).
 * Workers/micro-workers never exceed PUBLIC_EVIDENCE + their parent
 * principal's PRINCIPAL scope reads delegated per-task by STAR;
 * default here is PUBLIC_EVIDENCE only (fail-closed). */
export const VISIBILITY_SCOPES = [
  'OWNER_PRIVATE',
  'PRINCIPAL',
  'SHARED_BOT',
  'PUBLIC_EVIDENCE',
] as const;
export type VisibilityScope = (typeof VISIBILITY_SCOPES)[number];

/* ---- Source kinds (no raw inbox / phone) ----------------------- */
/* Deliberately absent and refused at write: raw email/inbox content,
 * SMS/phone threads, messenger transcripts, call recordings,
 * contacts dumps. If Daniel wants something remembered from a
 * private source, HE authors or approves a summary and it enters as
 * OWNER_AUTHORED — the raw source never enters bot memory. */
export const SOURCE_KINDS = [
  'OWNER_AUTHORED',      // Daniel wrote/approved the summary himself
  'OWNER_DECISION',      // recorded owner ruling (provenance cites it)
  'BOT_WORK_RECORD',     // tick/task/research record a bot produced
  'PUBLIC_EVIDENCE',     // cited public source (URL/ref in refs)
  'SYSTEM_RECORD',       // gateway/runtime census, health, budgets
  'CORRECTION',          // supersedes an earlier record
] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];

const REFUSED_SOURCE_RE =
  /\b(inbox|gmail|email body|sms|text message|phone (thread|log|call)|messenger|whatsapp|call recording|contacts dump)\b/i;

/* ---- Record shape ---------------------------------------------- */
/* Superset of BotMemoryRecord (bot-memory.ts) + scope/sourceKind/
 * ownerPrincipalId. Existing records migrate by defaulting to
 * SHARED_BOT + BOT_WORK_RECORD only after owner review — never
 * silently (see 01-PERSISTENT-MEMORY.md migration step). */
export const BRAIN_MEMORY_KINDS = [
  'ASSIGNMENT_OUTCOME',
  'RESEARCH_EVIDENCE',
  'ENTITY_KNOWLEDGE',
  'CANDIDATE_DISCOVERY',
  'DECISION',
  'CORRECTION',
  'WORKER_HANDOFF',
  'LESSON',
  'OWNER_PREFERENCE',
] as const;
export type BrainMemoryKind = (typeof BRAIN_MEMORY_KINDS)[number];

export interface BrainMemoryRecord {
  id: string;
  kind: BrainMemoryKind;
  subject: string | null;   // null only on DELETED tombstone
  summary: string | null;   // null only on DELETED tombstone
  refs: string[];           // citations: record ids, URLs, tick ids
  scope: VisibilityScope;
  ownerPrincipalId: string | null; // set iff scope === 'PRINCIPAL'
  sourceKind: SourceKind;
  truthState: 'UNVERIFIED' | 'REJECTED' | 'SUPERSEDED'; // VERIFIED refused; STALE derived
  status: 'ACTIVE' | 'SUPERSEDED' | 'DELETED';
  provenance: { source: string; recordedBy: string; recordedAt: string };
  reviewAfter: string | null;
  supersedes: string | null;
  supersededBy: string | null;
  history: { action: string; actor: string; at: string; note?: string }[];
}

/* Default review horizons (days) per kind; null = no horizon.
 * Past reviewAfter the record reads STALE and retrieval demotes it;
 * it is never auto-deleted and never silently refreshed. */
export const REVIEW_HORIZON_DAYS: Record<BrainMemoryKind, number | null> = {
  ASSIGNMENT_OUTCOME: 90,
  RESEARCH_EVIDENCE: 30,
  ENTITY_KNOWLEDGE: 180,
  CANDIDATE_DISCOVERY: 14,
  DECISION: null,
  CORRECTION: null,
  WORKER_HANDOFF: 30,
  LESSON: null,
  OWNER_PREFERENCE: null,
};

/* ---- Secret refusal (labels only, never echo values) ----------- */
const SECRET_VALUE_PATTERNS: [string, RegExp][] = [
  ['private-key-block', /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
  ['bearer-token', /\bbearer\s+[A-Za-z0-9._~+/=-]{12,}/i],
  ['credential-assignment',
    /\b(?:api[_-]?key|api[_-]?secret|access[_-]?token|refresh[_-]?token|auth[_-]?token|client[_-]?secret|private[_-]?key|seed[_-]?phrase|mnemonic|password|passwd)\s*[:=]\s*[A-Za-z0-9._~+/=-]{6,}/i],
  ['provider-key-shape',
    /\b(?:sk-(?:live|proj|ant)-[A-Za-z0-9_-]{12,}|sk-[A-Za-z0-9]{32,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{20,})/],
];
export function secretLabelIn(text: string): string | null {
  for (const [label, re] of SECRET_VALUE_PATTERNS) if (re.test(text)) return label;
  return null;
}

/* ---- ACL -------------------------------------------------------- */
export function canRead(actor: BrainActor, rec: BrainMemoryRecord): boolean {
  if (rec.status === 'DELETED') return actor.kind === 'owner';
  switch (rec.scope) {
    case 'OWNER_PRIVATE':
      return actor.kind === 'owner';
    case 'PRINCIPAL':
      return actor.kind === 'owner' || actor.kind === 'star' ||
        (actor.kind === 'principal' && actor.principalId === rec.ownerPrincipalId);
    case 'SHARED_BOT':
      return actor.kind === 'owner' || actor.kind === 'star' || actor.kind === 'principal';
    case 'PUBLIC_EVIDENCE':
      return true;
  }
}

/* Write law: bots write only their own compartment, always
 * UNVERIFIED. OWNER_PRIVATE and OWNER_PREFERENCE are owner-only.
 * Angels/workers do not write memory (proposal via STAR record). */
export function canWrite(
  actor: BrainActor,
  scope: VisibilityScope,
  kind: BrainMemoryKind,
  ownerPrincipalId: string | null,
): { ok: boolean; reason?: string } {
  if (kind === 'OWNER_PREFERENCE' && actor.kind !== 'owner')
    return { ok: false, reason: 'OWNER_PREFERENCE is owner-authored only.' };
  switch (scope) {
    case 'OWNER_PRIVATE':
      return actor.kind === 'owner'
        ? { ok: true }
        : { ok: false, reason: 'OWNER_PRIVATE is owner-only; bots cannot write or read it.' };
    case 'PRINCIPAL':
      if (actor.kind === 'owner' || actor.kind === 'star') return { ok: true };
      if (actor.kind === 'principal' && actor.principalId === ownerPrincipalId) return { ok: true };
      return { ok: false, reason: 'A principal writes only its own PRINCIPAL scope.' };
    case 'SHARED_BOT':
      return actor.kind === 'owner' || actor.kind === 'star' || actor.kind === 'principal'
        ? { ok: true }
        : { ok: false, reason: 'SHARED_BOT writes: owner, STAR, or a principal only.' };
    case 'PUBLIC_EVIDENCE':
      return actor.kind === 'owner' || actor.kind === 'star' || actor.kind === 'principal'
        ? { ok: true }
        : { ok: false, reason: 'PUBLIC_EVIDENCE writes: owner, STAR, or a principal only.' };
  }
}

/* ---- Draft validation + record construction --------------------- */
export interface BrainMemoryDraft {
  kind: BrainMemoryKind;
  subject: string;
  summary: string;
  refs?: string[];
  scope: VisibilityScope;
  ownerPrincipalId?: string | null;
  sourceKind: SourceKind;
  source: string;           // provenance label, e.g. 'tick:2026-12-29#42'
  reviewAfter?: string | null;
  truthState?: string;      // only UNVERIFIED / REJECTED accepted
}

export function validateDraft(
  actor: BrainActor,
  draft: BrainMemoryDraft,
): string[] {
  const errors: string[] = [];
  if (!(BRAIN_MEMORY_KINDS as readonly string[]).includes(draft.kind))
    errors.push(`kind must be one of: ${BRAIN_MEMORY_KINDS.join(', ')}`);
  if (!(VISIBILITY_SCOPES as readonly string[]).includes(draft.scope))
    errors.push('scope not a visibility scope');
  if (!(SOURCE_KINDS as readonly string[]).includes(draft.sourceKind))
    errors.push('sourceKind not allowed — raw inbox/phone/message sources are refused');
  if (draft.scope === 'PRINCIPAL' && !draft.ownerPrincipalId)
    errors.push('PRINCIPAL scope requires ownerPrincipalId');
  if (draft.scope !== 'PRINCIPAL' && draft.ownerPrincipalId)
    errors.push('ownerPrincipalId set only for PRINCIPAL scope');
  if (!draft.subject?.trim() || draft.subject.length > 500) errors.push('subject required, <=500 chars');
  if (!draft.summary?.trim() || draft.summary.length > 8000) errors.push('summary required, <=8000 chars');
  if (!draft.source?.trim() || draft.source.length > 200) errors.push('provenance source required, <=200 chars');
  if (draft.truthState !== undefined && !['UNVERIFIED', 'REJECTED'].includes(draft.truthState))
    errors.push('truthState: only UNVERIFIED/REJECTED recordable; VERIFIED is refused (no verification process), STALE is derived, SUPERSEDED only via correction');
  if (draft.refs && (draft.refs.length > 32 || draft.refs.some((r) => !r.trim() || r.length > 512)))
    errors.push('refs must be <=32 clean strings');
  const joined = `${draft.subject} ${draft.summary} ${draft.source} ${(draft.refs ?? []).join(' ')}`;
  if (REFUSED_SOURCE_RE.test(joined) && draft.sourceKind !== 'OWNER_AUTHORED')
    errors.push('private-source content refused: raw inbox/phone/message material never enters bot memory; owner may author a summary as OWNER_AUTHORED');
  const secret = secretLabelIn(joined);
  if (secret) errors.push(`secret-shaped value (${secret}) refused — labels only, value never stored or echoed`);
  const w = canWrite(actor, draft.scope, draft.kind, draft.ownerPrincipalId ?? null);
  if (!w.ok) errors.push(w.reason as string);
  return errors;
}

let seq = 0;
export function buildRecord(
  actor: BrainActor,
  draft: BrainMemoryDraft,
  now: Date = new Date(),
): { ok: boolean; record?: BrainMemoryRecord; errors?: string[] } {
  const errors = validateDraft(actor, draft);
  if (errors.length) return { ok: false, errors };
  const horizon = REVIEW_HORIZON_DAYS[draft.kind];
  const reviewAfter = draft.reviewAfter !== undefined
    ? draft.reviewAfter
    : horizon === null ? null : new Date(now.getTime() + horizon * 86400_000).toISOString();
  const actorLabel = actor.kind === 'principal' ? actor.principalId
    : actor.kind === 'angel' ? actor.angelId : actor.kind;
  seq += 1;
  return {
    ok: true,
    record: {
      id: `mem-${now.getTime().toString(36)}-${seq}`,
      kind: draft.kind,
      subject: draft.subject.trim(),
      summary: draft.summary.trim(),
      refs: draft.refs ?? [],
      scope: draft.scope,
      ownerPrincipalId: draft.ownerPrincipalId ?? null,
      sourceKind: draft.sourceKind,
      truthState: draft.truthState === 'REJECTED' ? 'REJECTED' : 'UNVERIFIED',
      status: 'ACTIVE',
      provenance: { source: draft.source.trim(), recordedBy: actorLabel, recordedAt: now.toISOString() },
      reviewAfter,
      supersedes: null,
      supersededBy: null,
      history: [{ action: 'record', actor: actorLabel, at: now.toISOString() }],
    },
  };
}

export function isStale(rec: BrainMemoryRecord, now: Date = new Date()): boolean {
  if (!rec.reviewAfter || rec.status !== 'ACTIVE') return false;
  const t = Date.parse(rec.reviewAfter);
  return Number.isFinite(t) && t <= now.getTime();
}

/* Correction / forget are OWNER acts (same law as bot-memory.ts):
 * correction supersedes with both-way links, original preserved;
 * forget tombstones (content removed, existence + reason kept). */
export function correctRecord(
  actor: BrainActor,
  original: BrainMemoryRecord,
  replacement: BrainMemoryRecord,
  now: Date = new Date(),
): { ok: boolean; errors?: string[]; superseded?: BrainMemoryRecord; current?: BrainMemoryRecord } {
  if (actor.kind !== 'owner') return { ok: false, errors: ['correction is an owner act'] };
  if (original.status !== 'ACTIVE') return { ok: false, errors: ['only an ACTIVE record can be corrected'] };
  const superseded: BrainMemoryRecord = {
    ...original, status: 'SUPERSEDED', truthState: 'SUPERSEDED',
    supersededBy: replacement.id,
    history: [...original.history, { action: 'superseded', actor: 'owner', at: now.toISOString() }],
  };
  const current: BrainMemoryRecord = {
    ...replacement, supersedes: original.id,
    history: [...replacement.history, { action: 'corrects', actor: 'owner', at: now.toISOString(), note: original.id }],
  };
  return { ok: true, superseded, current };
}

export function forgetRecord(
  actor: BrainActor,
  rec: BrainMemoryRecord,
  reason: string,
  now: Date = new Date(),
): { ok: boolean; errors?: string[]; tombstone?: BrainMemoryRecord } {
  if (actor.kind !== 'owner') return { ok: false, errors: ['forget is an owner act'] };
  if (!reason.trim()) return { ok: false, errors: ['forget requires a reason'] };
  return {
    ok: true,
    tombstone: {
      ...rec, subject: null, summary: null, refs: [], status: 'DELETED',
      history: [...rec.history, { action: 'forget', actor: 'owner', at: now.toISOString(), note: reason.trim() }],
    },
  };
}

/* ---- Persistence contract --------------------------------------- */
/* Adapters: (1) localStorage mti6_bot_memory_v2 (today's pattern,
 * v1 preserved read-only until owner-reviewed migration);
 * (2) encrypted cloud snapshot — add the v2 key to SYNC_KEYS in
 * cloud-memory.ts ONLY after owner tap, ciphertext-only as today;
 * (3) server Blobs store beside mti6-bot-runtime (SHARED_BOT /
 * PUBLIC_EVIDENCE / PRINCIPAL only — OWNER_PRIVATE never leaves the
 * device-encrypted compartment). No adapter is wired by this file. */
export interface BrainMemoryStore {
  loadAll(): Promise<BrainMemoryRecord[]>;
  saveAll(records: BrainMemoryRecord[]): Promise<void>;
  readonly state: 'LOCAL' | 'ENCRYPTED_CLOUD' | 'SERVER_BLOBS' | 'NOT_CONNECTED';
}

/* Measured census, ACL-safe: a bot actor's census counts only what
 * it may read — OWNER_PRIVATE is invisible, not zero-claimed. */
export function memoryCensus(actor: BrainActor, records: BrainMemoryRecord[], now: Date = new Date()) {
  const visible = records.filter((r) => canRead(actor, r));
  const byScope: Record<string, number> = {};
  let stale = 0;
  for (const r of visible) {
    byScope[r.scope] = (byScope[r.scope] ?? 0) + 1;
    if (isStale(r, now)) stale += 1;
  }
  return {
    state: 'MEASURED' as const,
    visibleToActor: visible.length,
    byScope,
    stale,
    runtimeActivation: 'NOT_ACTIVATED' as const,
    liveMemoryClaim: false as const,
    note: 'Counts cover only records this actor may read; compartments outside its ACL are not counted or claimed empty.',
  };
}
