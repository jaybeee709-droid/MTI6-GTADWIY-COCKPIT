// MTI6 React app — Bot Memory (React mirror of js/bot-memory.js,
// the canonical engine; ported 2026-11-23 at the owner's word from
// the v102 package built for the earlier line).
//
// MTI6's own controlled memory layer for the bot system: records
// with provenance, a truth state they keep for life, and an
// optional reviewAfter freshness horizon. The discipline is the
// frozen note's: memory is NOT remember-everything-forever.
//
//  - 7 retention kinds; every record carries provenance
//    (source + recordedBy + recordedAt).
//  - Truth discipline at the write path: VERIFIED is refused
//    outright (verification is a separate owner process that does
//    not exist; there is no verify/promote function), SUPERSEDED
//    is set only by correct(), STALE is derived from reviewAfter
//    at read time and never stored.
//  - record() dedupes on kind + normalized subject + normalized
//    summary; a REJECTED memory blocks laundering back in as
//    UNVERIFIED (the dedupe returns the REJECTED record itself).
//  - correct() and forget() are OWNER acts: corrections supersede
//    with both-way links and the original content preserved;
//    deletion is a tombstone (content removed, existence + reason
//    retained).
//  - Secret-shaped keys are rejected recursively anywhere in a
//    record — a memory may state that something happened; it may
//    never hold a credential value.
//
// Wave8 W8-7 record/prep (2026-12-15, NO runtime activation):
// secret-shaped VALUES in free text (credential assignments,
// bearer tokens, provider-key shapes, private-key blocks) are
// refused at write and never surfaced at read; stored records
// are assessed whole (provenance, truth/status consistency,
// tombstone shape) before loadMemories returns them, so a
// planted/malformed local record cannot claim VERIFIED, crash
// provenance readers, or smuggle a credential into recall.
// memoryStoreCensus() reports accepted/refused as a MEASURED
// census. Nothing here starts a worker, writes on read, or
// claims live memory — records are local, recorded, and
// UNVERIFIED unless a future owner verification process exists.
//
// Ships EMPTY: no seeding, no automatic capture, no producers
// wired. Records enter only through the governed write functions
// below. Storage is this screen-layer's local record store
// (localStorage mti6_bot_memory_v1), the React mirror pattern; the
// canonical engine persists in the cryptoWorld store.
//
// One producer-side bridge lives here (v247): recordRunFailureLesson
// turns a failed runtime run into a Bot Lesson via the lessons
// store. The worker runtime calls it from its failure path; the
// lesson store duplicate-guards by title, so a repeated failure
// does not mint a second lesson.

import { recordLesson, type Lesson } from './bot-lessons';

/** Record a failed runtime run as a Bot Lesson (v247). The
 * lesson store duplicate-guards by title, so the same executor
 * failing with the same error records once. Best-effort: a
 * lessons-store refusal never throws — the task record is the
 * primary record of the failure. */
export function recordRunFailureLesson(
  executorLabel: string,
  reason: string,
  source = 'worker-runtime',
): { ok: boolean; deduped?: boolean; lesson?: Lesson } {
  try {
    const shortReason = reason.trim().slice(0, 160) || 'The run failed.';
    const r = recordLesson({
      title: `Run failure: ${executorLabel} — ${shortReason}`,
      whatWentWrong: `The ${executorLabel} executor run failed: ${shortReason}`,
      fix: 'Not yet fixed — this lesson was recorded automatically from the failed run so the next run consults it before acting. The owner or STAR fills in the fix once the cause is known.',
      source,
      changedWhat:
        'Recorded from the failed run itself: future runs of this executor consult this lesson before acting, and the failure is no longer silent.',
    });
    // v247 direction #10 — the caller also raises the owner alert
    // from the returned lesson (newly recorded only, never a
    // deduped repeat).
    return { ok: r.ok, deduped: r.deduped, lesson: r.lesson };
  } catch {
    return { ok: false };
  }
}

export const MEMORY_KINDS = [
  'ASSIGNMENT_OUTCOME',
  'RESEARCH_EVIDENCE',
  'ENTITY_KNOWLEDGE',
  'CANDIDATE_DISCOVERY',
  'DECISION',
  'CORRECTION',
  'WORKER_HANDOFF',
] as const;
export type MemoryKind = (typeof MEMORY_KINDS)[number];

export const MEMORY_TRUTH_STATES = ['VERIFIED', 'UNVERIFIED', 'STALE', 'SUPERSEDED', 'REJECTED'] as const;
const RECORDABLE_TRUTH_STATES = ['UNVERIFIED', 'REJECTED'];
export const MEMORY_STATUSES = ['ACTIVE', 'SUPERSEDED', 'DELETED'] as const;

const SECRET_KEYS = [
  'seedphrase', 'seed', 'mnemonic', 'privatekey', 'apikey', 'apisecret',
  'password', 'secret', 'accesstoken', 'refreshtoken', 'bearertoken',
  'tokenvalue', 'keyvalue', 'credentialvalue', 'credentials',
];

/** Secret-shaped VALUE patterns for free text (W8-7). Labels
 *  only are ever returned — the matched value is never echoed
 *  into an error, a record, or a log. Deliberately value-shaped:
 *  naming a credential kind ("the apiKey field was empty",
 *  "password policy") or a public tokenAddress is not refused. */
const SECRET_VALUE_PATTERNS: [string, RegExp][] = [
  ['private-key-block', /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
  ['bearer-token', /\bbearer\s+[A-Za-z0-9._~+/=-]{12,}/i],
  ['credential-assignment',
    /\b(?:api[_-]?key|api[_-]?secret|access[_-]?token|refresh[_-]?token|auth[_-]?token|client[_-]?secret|private[_-]?key|seed[_-]?phrase|mnemonic(?:\s+phrase)?|seed\s+phrase|password|passwd)\s*[:=]\s*(?!(?:required|policy|reset|field|input|missing|empty|none|unknown)\b)[A-Za-z0-9._~+/=-]{6,}/i],
  ['provider-key-shape',
    /\b(?:sk-(?:live|proj|ant)-[A-Za-z0-9_-]{12,}|sk-[A-Za-z0-9]{32,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{20,})/],
];

/** The label of the first secret-shaped value pattern in text,
 *  or null. Never returns the matched value itself. */
export function findSecretShapedValue(text: unknown): string | null {
  if (typeof text !== 'string') return null;
  for (const [label, re] of SECRET_VALUE_PATTERNS) {
    if (re.test(text)) return label;
  }
  return null;
}

/** Every secret-shaped key path / value label in a value,
 *  recursively and cycle-safe. Paths and labels only. */
export function memorySecretViolations(value: unknown): string[] {
  const out: string[] = [];
  const seen = new Set<object>();
  const walk = (v: unknown, path: string): void => {
    if (typeof v === 'string') {
      const label = findSecretShapedValue(v);
      if (label) out.push(`secret-shaped value (${label}) at ${path || '(root)'}`);
      return;
    }
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (Array.isArray(v)) {
      v.forEach((item, i) => walk(item, `${path}[${i}]`));
      return;
    }
    for (const k of Object.keys(v as Record<string, unknown>)) {
      const norm = k.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (SECRET_KEYS.includes(norm)) {
        out.push(`secret-shaped key at ${path ? `${path}.` : ''}${k}`);
      }
      walk((v as Record<string, unknown>)[k], path ? `${path}.${k}` : k);
    }
  };
  walk(value, '');
  return out;
}

const CONTROL_RE = /[\u0000-\u001f\u007f]/;
const isCleanText = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= max && !CONTROL_RE.test(v);
const isParseableDate = (v: unknown): v is string =>
  typeof v === 'string' && Number.isFinite(Date.parse(v));

export interface BotMemoryRecord {
  id: string;
  kind: MemoryKind;
  subject: string | null;
  summary: string | null;
  refs: string[];
  truthState: string;
  status: string;
  provenance: { source: string; recordedBy: string; recordedAt: string };
  reviewAfter: string | null;
  supersedes: string | null;
  supersededBy: string | null;
  supersededAt: string | null;
  deletedAt?: string;
  deletedBy?: string;
  forgetReason?: string;
  history: { action: string; actor: string; at: string; note?: string }[];
}

const STORAGE_KEY = 'mti6_bot_memory_v1';

const normText = (s: string): string => s.trim().toLowerCase().replace(/\s+/g, ' ');
const identityKey = (kind: string, subject: string, summary: string): string =>
  `${kind}|${normText(subject)}|${normText(summary)}`;
const slugify = (s: string): string =>
  normText(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'memory';

function secretKeyErrors(obj: unknown, _path: string, out: string[]): void {
  for (const v of memorySecretViolations(obj)) {
    out.push(`${v} — a memory may never hold a credential value.`);
  }
}

export interface MemoryRecordAssessment {
  ok: boolean;
  /** Refusal reasons (labels/paths only, never secret values). */
  errors: string[];
}

/** Assess one stored record whole (W8-7): identity, kind,
 *  truth/status consistency, provenance completeness, refs,
 *  review horizon, tombstone shape, and secret-shaped
 *  keys/values anywhere. A record that fails is not surfaced
 *  by loadMemories — in particular a planted VERIFIED claim
 *  (no verification process exists to have produced it), a
 *  record without provenance, and a DELETED tombstone still
 *  carrying content are refused, never repaired or promoted. */
export function assessMemoryRecord(rec: unknown): MemoryRecordAssessment {
  const errors: string[] = [];
  if (!rec || typeof rec !== 'object' || Array.isArray(rec)) {
    return { ok: false, errors: ['not a record object'] };
  }
  const r = rec as Partial<BotMemoryRecord> & Record<string, unknown>;
  if (!isCleanText(r.id, 128)) errors.push('id missing/unclean');
  if (!(MEMORY_KINDS as readonly string[]).includes(r.kind as string)) errors.push('kind not a memory kind');
  if (!(MEMORY_STATUSES as readonly string[]).includes(r.status as string)) errors.push('status not a memory status');
  if (!(MEMORY_TRUTH_STATES as readonly string[]).includes(r.truthState as string)) {
    errors.push('truthState not a memory truth state');
  } else if (r.truthState === 'VERIFIED') {
    errors.push('VERIFIED claimed with no verification process — refused, never surfaced as verified');
  } else if (r.status === 'SUPERSEDED' && r.truthState !== 'SUPERSEDED') {
    errors.push('SUPERSEDED status without SUPERSEDED truth state');
  } else if (r.status === 'ACTIVE' && r.truthState === 'SUPERSEDED') {
    errors.push('ACTIVE status with SUPERSEDED truth state');
  }
  if (r.status === 'DELETED') {
    if (r.subject !== null || r.summary !== null) errors.push('DELETED tombstone still carries content');
    if (!Array.isArray(r.refs) || r.refs.length !== 0) errors.push('DELETED tombstone still carries refs');
  } else {
    if (!isCleanText(r.subject, 500)) errors.push('subject missing/unclean');
    if (!isCleanText(r.summary, 8000)) errors.push('summary missing/unclean');
    if (!Array.isArray(r.refs) || r.refs.length > 32 || r.refs.some((x) => !isCleanText(x, 512))) {
      errors.push('refs must be <=32 clean strings');
    }
  }
  const p = r.provenance as BotMemoryRecord['provenance'] | undefined;
  if (!p || typeof p !== 'object'
    || !isCleanText(p.source, 200)
    || !isCleanText(p.recordedBy, 200)
    || !isParseableDate(p.recordedAt)) {
    errors.push('provenance incomplete (source + recordedBy + parseable recordedAt required)');
  }
  if (r.reviewAfter !== null && r.reviewAfter !== undefined && !isParseableDate(r.reviewAfter)) {
    errors.push('reviewAfter not a parseable date');
  }
  // Wave12 temporal consistency: provenance from the future,
  // review before recording, or supersession before recording
  // are record corruption — refused, never re-dated. (A future
  // reviewAfter is the normal horizon and stays valid.)
  const recordedMs = p && isParseableDate(p.recordedAt) ? Date.parse(p.recordedAt as string) : NaN;
  if (Number.isFinite(recordedMs) && recordedMs > Date.now() + 5 * 60_000)
    errors.push('provenance recordedAt in the future — not evidence');
  if (Number.isFinite(recordedMs) && isParseableDate(r.reviewAfter) &&
      Date.parse(r.reviewAfter as string) < recordedMs)
    errors.push('reviewAfter before recordedAt');
  if (Number.isFinite(recordedMs) && isParseableDate(r.supersededAt) &&
      Date.parse(r.supersededAt as string) < recordedMs)
    errors.push('supersededAt before recordedAt');
  if (r.status === 'SUPERSEDED' && !isCleanText(r.supersededBy, 128) && !isParseableDate(r.supersededAt))
    errors.push('SUPERSEDED without supersededBy/supersededAt provenance');
  if (r.status === 'ACTIVE' && (r.supersededBy || r.supersededAt))
    errors.push('ACTIVE carrying supersession provenance');
  // History must not predate the record it describes.
  if (Number.isFinite(recordedMs) && Array.isArray(r.history) &&
      r.history.some((h) => h && typeof h === 'object' &&
        isParseableDate((h as { at?: unknown }).at) &&
        Date.parse((h as { at: string }).at) < recordedMs - 5 * 60_000))
    errors.push('history entry predates recordedAt');
  for (const f of ['supersedes', 'supersededBy'] as const) {
    if (r[f] !== null && r[f] !== undefined && !isCleanText(r[f], 128)) errors.push(`${f} unclean`);
  }
  if (r.supersededAt !== null && r.supersededAt !== undefined && !isParseableDate(r.supersededAt)) {
    errors.push('supersededAt not a parseable date');
  }
  if (!Array.isArray(r.history) || r.history.length > 200
    || r.history.some((h) => !h || typeof h !== 'object'
      || !isCleanText((h as { action?: unknown }).action, 64)
      || !isCleanText((h as { actor?: unknown }).actor, 200)
      || !isParseableDate((h as { at?: unknown }).at))) {
    errors.push('history malformed');
  }
  errors.push(...memorySecretViolations(rec));
  return { ok: errors.length === 0, errors };
}

function readStoredMemories(): { stored: unknown[] | null; malformed: boolean } {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(raw)) return { stored: null, malformed: true };
    return { stored: raw, malformed: false };
  } catch {
    return { stored: null, malformed: true };
  }
}

export function loadMemories(): BotMemoryRecord[] {
  const { stored } = readStoredMemories();
  if (!stored) return [];
  return stored.filter(
    (r): r is BotMemoryRecord => assessMemoryRecord(r).ok,
  );
}

export interface MemoryStoreCensus {
  /** MEASURED: the census ran. Counts are real, including 0. */
  state: 'MEASURED';
  /** Stored rows, or null when the store itself is malformed
   *  (UNKNOWN count — never reported as 0). */
  stored: number | null;
  accepted: number;
  refused: number;
  /** First refusal reason per refused record, counted. */
  refusalReasons: Record<string, number>;
  malformedStore: boolean;
  /** Prep truth line: this census activates nothing. */
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
  note: string;
}

/** Measured census of the local memory store (W8-7). Read-only:
 *  writes nothing, starts no worker, claims no live memory. */
export function memoryStoreCensus(): MemoryStoreCensus {
  const { stored, malformed } = readStoredMemories();
  const refusalReasons: Record<string, number> = {};
  let accepted = 0;
  let refused = 0;
  for (const r of stored ?? []) {
    const a = assessMemoryRecord(r);
    if (a.ok) accepted += 1;
    else {
      refused += 1;
      const first = a.errors[0] ?? 'refused';
      refusalReasons[first] = (refusalReasons[first] ?? 0) + 1;
    }
  }
  return {
    state: 'MEASURED',
    stored: stored ? stored.length : null,
    accepted,
    refused,
    refusalReasons,
    malformedStore: malformed,
    runtimeActivation: 'NOT_ACTIVATED',
    liveMemoryClaim: false,
    note: malformed
      ? 'Memory store malformed — stored count UNKNOWN (not 0); no records surfaced. No runtime/worker activation; no live-memory claim.'
      : 'Local recorded memory only. No runtime/worker activation; no live-memory claim; refused records are counted, never surfaced.',
  };
}

/** Save the accepted set WITHOUT destroying refused stored
 *  rows (W8-7): read-refusal is not deletion. Refused rows stay
 *  stored, counted by the census, and unsurfaced until the
 *  owner deals with them; only forget() tombstones a record. */
function saveAcceptedPreservingRefused(records: BotMemoryRecord[]): void {
  const { stored } = readStoredMemories();
  const refused = (stored ?? []).filter((r) => !assessMemoryRecord(r).ok);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...records, ...refused]));
  } catch {
    /* storage full/blocked — the in-memory result still returns */
  }
}

export function isStale(rec: BotMemoryRecord, now?: string): boolean {
  if (!rec.reviewAfter) return false;
  const t = Date.parse(rec.reviewAfter);
  return Number.isFinite(t) && t <= Date.parse(now ?? new Date().toISOString());
}

export interface MemoryDraft {
  kind: string;
  subject: string;
  summary: string;
  truthState?: string;
  refs?: string[];
  reviewAfter?: string | null;
  source?: string;
}

function validateDraft(draft: MemoryDraft): string[] {
  const errors: string[] = [];
  if (!(MEMORY_KINDS as readonly string[]).includes(draft.kind)) {
    errors.push(`Memory kind must be one of: ${MEMORY_KINDS.join(', ')}.`);
  }
  if (typeof draft.subject !== 'string' || !draft.subject.trim()) {
    errors.push('Memory needs a subject — what the memory is about.');
  }
  if (typeof draft.summary !== 'string' || !draft.summary.trim()) {
    errors.push('Memory needs a summary — the claim or event being retained, in words.');
  }
  if (draft.truthState !== undefined) {
    if (draft.truthState === 'VERIFIED') {
      errors.push('VERIFIED is refused — verification is a separate owner process that does not exist in this module.');
    } else if (!RECORDABLE_TRUTH_STATES.includes(draft.truthState)) {
      errors.push(`Unknown truth state: ${draft.truthState}. Recordable states: ${RECORDABLE_TRUTH_STATES.join(', ')} (default UNVERIFIED).`);
    }
  }
  if (draft.refs !== undefined && (!Array.isArray(draft.refs) || draft.refs.length > 32
    || draft.refs.some((r) => !isCleanText(r, 512)))) {
    errors.push('refs must be an array of <=32 non-empty clean strings.');
  }
  if (typeof draft.subject === 'string' && draft.subject.length > 500) {
    errors.push('subject too long (<=500 chars).');
  }
  if (typeof draft.summary === 'string' && draft.summary.length > 8000) {
    errors.push('summary too long (<=8000 chars).');
  }
  if (draft.source !== undefined && !isCleanText(draft.source, 200)) {
    errors.push('source must be a non-empty clean provenance label (<=200 chars).');
  }
  if (draft.reviewAfter !== undefined && draft.reviewAfter !== null && !isParseableDate(draft.reviewAfter)) {
    errors.push('reviewAfter must be a parseable date or null — an unparseable horizon would never read STALE.');
  }
  secretKeyErrors(draft, '', errors);
  return errors;
}

export type RecordResult = { ok: boolean; record?: BotMemoryRecord; deduped?: boolean; errors?: string[] };

export function recordMemory(draft: MemoryDraft, actor: string): RecordResult {
  if (!isCleanText(actor, 200)) {
    return { ok: false, errors: ['A recorded-by actor is required — memory is always actor-recorded.'] };
  }
  if (findSecretShapedValue(actor)) {
    return { ok: false, errors: ['Secret-shaped value in actor — refused; the value is never recorded or echoed.'] };
  }
  const errors = validateDraft(draft);
  if (errors.length) return { ok: false, errors };
  const records = loadMemories();
  const key = identityKey(draft.kind, draft.subject, draft.summary);
  const existing = records.find(
    (r) => r.status === 'ACTIVE' && r.subject && r.summary && identityKey(r.kind, r.subject, r.summary) === key,
  );
  if (existing) return { ok: true, record: existing, deduped: true };
  const at = new Date().toISOString();
  const rec: BotMemoryRecord = {
    id: `mem-${slugify(draft.subject)}-${Date.now().toString(36)}`,
    kind: draft.kind as MemoryKind,
    subject: draft.subject.trim(),
    summary: draft.summary.trim(),
    refs: draft.refs ?? [],
    truthState: draft.truthState ?? 'UNVERIFIED',
    status: 'ACTIVE',
    provenance: { source: draft.source ?? 'owner', recordedBy: actor, recordedAt: at },
    reviewAfter: draft.reviewAfter ?? null,
    supersedes: null,
    supersededBy: null,
    supersededAt: null,
    history: [{ action: 'RECORDED', actor, at }],
  };
  saveAcceptedPreservingRefused([rec, ...records]);
  return { ok: true, record: rec };
}

// correct() — OWNER only. The replacement keeps the original's
// kind and subject; the original's content is NOT edited — only
// its lifecycle fields advance to SUPERSEDED.
export function correctMemory(id: string, draft: MemoryDraft, actor: string): RecordResult {
  if (actor !== 'owner') {
    return { ok: false, errors: ['Only the owner can correct a memory.'] };
  }
  const records = loadMemories();
  const orig = records.find((r) => r.id === id);
  if (!orig) return { ok: false, errors: [`Memory not found: ${id}.`] };
  if (orig.status !== 'ACTIVE') return { ok: false, errors: [`Memory ${id} is ${orig.status} — only an ACTIVE memory can be corrected.`] };
  const fixed: MemoryDraft = { ...draft, kind: orig.kind, subject: orig.subject ?? draft.subject };
  const errors = validateDraft(fixed);
  if (errors.length) return { ok: false, errors };
  const at = new Date().toISOString();
  const replacement: BotMemoryRecord = {
    id: `mem-${slugify(fixed.subject)}-${Date.now().toString(36)}`,
    kind: orig.kind,
    subject: orig.subject,
    summary: fixed.summary.trim(),
    refs: fixed.refs ?? [],
    truthState: fixed.truthState ?? 'UNVERIFIED',
    status: 'ACTIVE',
    provenance: { source: fixed.source ?? 'owner', recordedBy: actor, recordedAt: at },
    reviewAfter: fixed.reviewAfter ?? null,
    supersedes: orig.id,
    supersededBy: null,
    supersededAt: null,
    history: [{ action: 'RECORDED', actor, at, note: `Correction of ${orig.id}.` }],
  };
  const superseded: BotMemoryRecord = {
    ...orig,
    status: 'SUPERSEDED',
    truthState: 'SUPERSEDED',
    supersededBy: replacement.id,
    supersededAt: at,
    history: [...orig.history, { action: 'SUPERSEDED', actor, at, note: `Superseded by ${replacement.id}.` }],
  };
  saveAcceptedPreservingRefused([replacement, ...records.map((r) => (r.id === id ? superseded : r))]);
  return { ok: true, record: replacement };
}

// forget() — OWNER only, reason required. Deletion is a
// tombstone: content removed, existence + reason retained.
export function forgetMemory(id: string, reason: string, actor: string): RecordResult {
  if (actor !== 'owner') {
    return { ok: false, errors: ['Only the owner can delete a memory — deletion is a governed act, never a STAR or worker action.'] };
  }
  if (typeof reason !== 'string' || !reason.trim()) {
    return { ok: false, errors: ['forget() requires a reason — the tombstone retains the reason so the deletion stays reviewable.'] };
  }
  if (reason.length > 500 || CONTROL_RE.test(reason) || findSecretShapedValue(reason)) {
    return { ok: false, errors: ['forget() reason refused: too long, control characters, or secret-shaped value — the tombstone never retains a credential.'] };
  }
  const records = loadMemories();
  const orig = records.find((r) => r.id === id);
  if (!orig) return { ok: false, errors: [`Memory not found: ${id}.`] };
  if (orig.status === 'DELETED') return { ok: false, errors: [`Memory ${id} is already a deleted tombstone.`] };
  const at = new Date().toISOString();
  const tomb: BotMemoryRecord = {
    id: orig.id,
    kind: orig.kind,
    subject: null,
    summary: null,
    refs: [],
    truthState: orig.truthState,
    status: 'DELETED',
    provenance: orig.provenance,
    reviewAfter: null,
    supersedes: orig.supersedes,
    supersededBy: orig.supersededBy,
    supersededAt: orig.supersededAt,
    deletedAt: at,
    deletedBy: actor,
    forgetReason: reason.trim(),
    history: [...orig.history, { action: 'FORGOTTEN', actor, at, note: reason.trim() }],
  };
  saveAcceptedPreservingRefused(records.map((r) => (r.id === id ? tomb : r)));
  return { ok: true, record: tomb };
}

export interface MemorySummary {
  total: number;
  totalRetained: number;
  byKind: Record<string, number>;
  byTruthState: Record<string, number>;
  supersededCount: number;
  deletedCount: number;
  staleCount: number;
  recent: { id: string; kind: string; subject: string | null; summary: string | null; truthState: string }[];
}

// summary() — the single read-only derivation for STAR and the
// Bot Operations panel. It never writes. Truth counts cover
// ACTIVE records only; superseded and deleted records are their
// own counts, never folded in.
export function memorySummary(now?: string): MemorySummary {
  const list = loadMemories();
  const byKind: Record<string, number> = {};
  MEMORY_KINDS.forEach((k) => { byKind[k] = 0; });
  const byTruthState: Record<string, number> = {};
  MEMORY_TRUTH_STATES.forEach((t) => { byTruthState[t] = 0; });
  let active = 0;
  let supersededCount = 0;
  let deletedCount = 0;
  let staleCount = 0;
  for (const r of list) {
    if (r.status === 'DELETED') { deletedCount += 1; continue; }
    if (r.status === 'SUPERSEDED') { supersededCount += 1; continue; }
    active += 1;
    if (byKind[r.kind] !== undefined) byKind[r.kind] += 1;
    if (byTruthState[r.truthState] !== undefined) byTruthState[r.truthState] += 1;
    if (isStale(r, now)) staleCount += 1;
  }
  const recent = list
    .filter((r) => r.status === 'ACTIVE')
    .sort((a, b) => Date.parse(b.provenance.recordedAt) - Date.parse(a.provenance.recordedAt))
    .slice(0, 5)
    .map((r) => ({ id: r.id, kind: r.kind, subject: r.subject, summary: r.summary, truthState: r.truthState }));
  return { total: active, totalRetained: list.length, byKind, byTruthState, supersededCount, deletedCount, staleCount, recent };
}

/* ---------------- Wave12 prep envelope ----------------
 * One envelope for BotMemory/Knowledge prep surfaces: measured
 * census, runtime NOT_ACTIVATED, no live-memory claim, worker
 * recall (Q3) still Daniel's ruling. Building this envelope
 * starts no worker and grants no recall. */
export interface BotMemoryPrepEnvelope {
  census: MemoryStoreCensus;
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
  workerRecall: 'OWNER_GATED_Q3_NOT_RULED';
  canExecute: false;
}
export function botMemoryPrepEnvelope(): BotMemoryPrepEnvelope {
  return {
    census: memoryStoreCensus(),
    runtimeActivation: 'NOT_ACTIVATED',
    liveMemoryClaim: false,
    workerRecall: 'OWNER_GATED_Q3_NOT_RULED',
    canExecute: false,
  };
}

/* ---------------- Wave16 cross-record batch audit ----------------
 * Wave12 assessed each record alone (temporal/provenance). A
 * relayed batch can still lie across records: duplicate ids,
 * supersession links to records that are not in the batch,
 * supersession cycles, two ACTIVE records claiming to supersede
 * the same record, a SUPERSEDED record whose successor is
 * DELETED/absent. Named, never repaired; prep only — runtime
 * NOT_ACTIVATED, worker recall (Q3) still Daniel's ruling. */
export interface MemoryBatchAudit {
  checked: number;
  accepted: number;
  refused: number;
  violations: string[];
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
  workerRecall: 'OWNER_GATED_Q3_NOT_RULED';
  canExecute: false;
}

/* ---------------- Wave22 batch prep audit (no runtime) ----------------
 * Cross-record depth over a handed-in batch (relayed/imported
 * rows): per-record assessment plus the relations a single
 * record cannot show — duplicate ids, duplicate ACTIVE
 * identity, self/cyclic/asymmetric supersession. A
 * supersession target outside the batch is a NOTE, not a
 * violation (a batch may be a slice; outside is UNKNOWN, never
 * assumed missing or present). Pure: reads/writes no store,
 * starts no worker, grants no recall (Q3 stays Daniel's). */
export interface MemoryPrepBatchAudit {
  recordsTotal: number;
  accepted: number;
  refused: number;
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
  violations: string[];
  notes: string[];
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
  workerRecall: 'OWNER_GATED_Q3_NOT_RULED';
  canExecute: false;
}

export function auditMemoryRecordBatch(
  records: readonly unknown[],
): MemoryBatchAudit {
  const violations: string[] = [];
  const byId = new Map<string, Record<string, unknown>>();
  let accepted = 0;
  records.forEach((raw, i) => {
    const a = assessMemoryRecord(raw);
    if (!a.ok) { violations.push(`record-${i}:refused:${a.errors[0] ?? 'refused'}`); return; }
    accepted += 1;
    const r = raw as Record<string, unknown>;
    const id = r.id as string;
    if (byId.has(id)) violations.push(`duplicate-id:${id}`);
    else byId.set(id, r);
  });
  const supersededByClaim = new Map<string, string>();
  for (const [id, r] of byId) {
    const sup = typeof r.supersedes === 'string' ? r.supersedes : null;
    if (sup) {
      if (!byId.has(sup)) violations.push(`supersedes-dangling:${id}`);
      const prior = supersededByClaim.get(sup);
      if (prior && prior !== id && r.status === 'ACTIVE')
        violations.push(`supersedes-contested:${sup}`);
      else if (r.status === 'ACTIVE') supersededByClaim.set(sup, id);
    }
    const by = typeof r.supersededBy === 'string' ? r.supersededBy : null;
    if (by) {
      const successor = byId.get(by);
      if (!successor) violations.push(`supersededBy-dangling:${id}`);
      else if (successor.status === 'DELETED')
        violations.push(`supersededBy-deleted:${id}`);
    }
    /* Cycle walk over supersedes links, bounded by batch size. */
    const seen = new Set<string>([id]);
    let cur: Record<string, unknown> | undefined = r;
    for (let step = 0; step <= byId.size && cur; step += 1) {
      const next = typeof cur.supersedes === 'string' ? cur.supersedes : null;
      if (!next) break;
      if (seen.has(next)) { violations.push(`supersession-cycle:${id}`); break; }
      seen.add(next);
      cur = byId.get(next);
    }
  }
  return {
    checked: records.length, accepted, refused: records.length - accepted,
    violations, runtimeActivation: 'NOT_ACTIVATED', liveMemoryClaim: false,
    workerRecall: 'OWNER_GATED_Q3_NOT_RULED', canExecute: false,
  };
}

export function auditMemoryPrepBatch(
  records: readonly unknown[],
): MemoryPrepBatchAudit {
  const violations: string[] = [];
  const notes: string[] = [];
  let accepted = 0;
  let refused = 0;
  const byId = new Map<string, BotMemoryRecord>();
  const activeIdentity = new Map<string, string>();
  for (const raw of records) {
    const a = assessMemoryRecord(raw);
    if (!a.ok) {
      refused += 1;
      const id = raw && typeof raw === 'object'
        ? String((raw as { id?: unknown }).id ?? '(no id)')
        : '(not a record)';
      violations.push(`refused:${id}:${a.errors[0] ?? 'refused'}`);
      continue;
    }
    accepted += 1;
    const r = raw as BotMemoryRecord;
    if (byId.has(r.id)) violations.push(`duplicate-memory-id:${r.id}`);
    else byId.set(r.id, r);
    if (r.status === 'ACTIVE' && r.subject && r.summary) {
      const key = identityKey(r.kind, r.subject, r.summary);
      const prior = activeIdentity.get(key);
      if (prior && prior !== r.id)
        violations.push(`duplicate-active-identity:${prior}:${r.id}`);
      else activeIdentity.set(key, r.id);
    }
    if (r.supersedes && r.supersedes === r.id)
      violations.push(`self-supersession:${r.id}`);
    if (r.supersededBy && r.supersededBy === r.id)
      violations.push(`self-superseded-by:${r.id}`);
  }
  for (const r of byId.values()) {
    for (const [field, target] of [
      ['supersedes', r.supersedes],
      ['supersededBy', r.supersededBy],
    ] as const) {
      if (!target) continue;
      const other = byId.get(target);
      if (!other) {
        notes.push(`${field}-target-outside-batch:${r.id}:${target}`);
        continue;
      }
      if (field === 'supersededBy' && other.supersedes !== r.id)
        violations.push(`asymmetric-supersession:${r.id}:${target}`);
      if (field === 'supersedes' && other.supersededBy !== r.id &&
          other.status === 'SUPERSEDED')
        violations.push(`asymmetric-supersession:${target}:${r.id}`);
    }
    // Supersession cycle walk (bounded by batch size).
    const chain = new Set<string>([r.id]);
    let cur: BotMemoryRecord | undefined = r;
    while (cur?.supersededBy && byId.has(cur.supersededBy)) {
      if (chain.has(cur.supersededBy)) {
        violations.push(`supersession-cycle:${r.id}`);
        break;
      }
      chain.add(cur.supersededBy);
      cur = byId.get(cur.supersededBy);
    }
  }
  return {
    recordsTotal: records.length,
    accepted,
    refused,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
    violations,
    notes,
    runtimeActivation: 'NOT_ACTIVATED',
    liveMemoryClaim: false,
    workerRecall: 'OWNER_GATED_Q3_NOT_RULED',
    canExecute: false,
  };
}
