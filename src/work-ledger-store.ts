/**
 * MTI6 — Work Ledger store (W4 / F4): the server-side canonical store.
 *
 * One implementation, two backends: the `WorkLedger` Durable Object
 * (its SQLite-backed storage API) and the Node test harness (an
 * in-memory Map). The record contract (src/work-ledger.ts) is the
 * same in both — the store is storage-agnostic, so a later Option B
 * port (PostgreSQL tables per MAP §3.6) changes the backend, not the
 * record.
 *
 * STORAGE SHAPE (inside the single `WorkLedger` Durable Object,
 * bound as WORK_LEDGER):
 * - `item:<workId>` — the Work Item row, WITHOUT its history array
 *   (history lives only in its own rows; the row carries `history:
 *   []` as a placeholder so no reader mistakes a cached copy for
 *   the record).
 * - `history:<workId>:<seq>` — one append-only row per transition.
 *   Append-only is ENFORCED here: a put to an existing history key
 *   is refused, never an overwrite. History is the proof; the item
 *   row is the current state.
 * - `idx:<field>:<value>:<workId>` — secondary indexes (MAP §3.3):
 *   status, tribe, division, supervisor, worker, scheduling,
 *   priority, approval, parent, mission. Every Mission Control view
 *   is one of these indexes plus a filter — no view needs a scan.
 * - `shadow:<at>:<rand>` — shadow / observe verdict records
 *   (MAP §4.3). Append-only, like history.
 * - `meta:seq` — the Ledger's monotonic history sequence counter
 *   (used only for the shadow log's ordering, not for chain
 *   positions, which are per-item).
 *
 * No silent-eviction cap: the Ledger has no MAX_* cap. Growth is
 * handled by the archive tier (MAP §8), and admission past any
 * future cap is refused with the cap named — never silent eviction.
 *
 * The store never deletes a Work Item or a history row. There is no
 * delete path in this module at all.
 */

import {
  applyWrite,
  chainHistoryRow,
  createWorkItem,
  evaluateLedgerWrite,
  isStarved,
  shadowProceedDecision,
  queryLedgerView,
  rebuildDependents,
  transitionWorkItem,
  validateWorkItem,
  verifyLedgerChain,
  wouldCreateDependencyCycle,
  type CreateWorkItemInput,
  type LedgerChainVerification,
  type LedgerPermissionVerdict,
  type LedgerView,
  type LedgerViewParams,
  type LedgerWriteCheck,
  type TransitionRequest,
  type WorkHistoryRow,
  type WorkItem,
} from './work-ledger';
import { resolvePrincipalAlias } from './principal-aliases';

/** The minimal storage surface the store needs. Matches the
 *  Durable Object storage API (get/put/delete/list) and the
 *  in-memory test backend. */
export interface LedgerStorage {
  get<T>(key: string): Promise<T | undefined>;
  put<T>(key: string, value: T): Promise<void>;
  delete(key: string): Promise<boolean>;
  list<T>(opts?: { prefix?: string }): Promise<Map<string, T>>;
}

/** In-memory LedgerStorage for tests and for the backup rehearsal.
 *  Not a production backend — the production backend is the
 *  Durable Object's storage. */
export class MemoryLedgerStorage implements LedgerStorage {
  private store = new Map<string, unknown>();
  async get<T>(key: string): Promise<T | undefined> {
    return this.store.get(key) as T | undefined;
  }
  async put<T>(key: string, value: T): Promise<void> {
    this.store.set(key, value);
  }
  async delete(key: string): Promise<boolean> {
    return this.store.delete(key);
  }
  async list<T>(opts?: { prefix?: string }): Promise<Map<string, T>> {
    const out = new Map<string, T>();
    for (const [key, value] of this.store) {
      if (!opts?.prefix || key.startsWith(opts.prefix)) {
        out.set(key, value as T);
      }
    }
    return out;
  }
}

export interface ShadowVerdictRecord {
  at: number;
  actorKind: string;
  actorId: string;
  action: string;
  workId: string | null;
  verdict: string;
  rule: string;
  ownerAuthorized: boolean;
  proceeded: boolean;
  /** F4 proceed basis (Wave4); absent on pre-Wave4 records. */
  proceedBasis?: string;
}

export interface LedgerCreateResult {
  ok: boolean;
  item: WorkItem | null;
  refusal: string | null;
  shadow: LedgerPermissionVerdict | null;
}

export interface LedgerTransitionResult {
  ok: boolean;
  item: WorkItem | null;
  refusal: string | null;
  shadow: LedgerPermissionVerdict | null;
  /** QUEUED → ACTIVE dispatch info for the WORKER_JOBS queue: the
   *  message carries only workId, version, and scope ref — never
   *  the Work Item body, never a credential (MAP §3.4). */
  dispatch: { workId: string; version: number; scopeRef: string | null } | null;
}

const ITEM_PREFIX = 'item:';
const HISTORY_PREFIX = 'history:';
const INDEX_PREFIX = 'idx:';
const SHADOW_PREFIX = 'shadow:';

const INDEX_FIELDS = [
  'status',
  'tribe',
  'division',
  'supervisor',
  'worker',
  'scheduling',
  'priority',
  'approval',
  'parent',
  'mission',
] as const;
type IndexField = (typeof INDEX_FIELDS)[number];

function indexValue(item: WorkItem, field: IndexField): string | null {
  switch (field) {
    case 'status':
      return item.status;
    case 'tribe':
      return item.tribe;
    case 'division':
      return item.division;
    case 'supervisor':
      return item.supervisorId;
    case 'worker':
      return item.workerId;
    case 'scheduling':
      return item.schedulingState;
    case 'priority':
      return item.priority;
    case 'approval':
      return item.approvalStatus;
    case 'parent':
      return item.parentWorkId;
    case 'mission':
      return item.missionId;
    default:
      return null;
  }
}

function indexKey(field: IndexField, value: string, workId: string): string {
  return `${INDEX_PREFIX}${field}:${value}:${workId}`;
}

function historyKey(workId: string, seq: number): string {
  return `${HISTORY_PREFIX}${workId}:${String(seq).padStart(8, '0')}`;
}

/** The Ledger's schema version. A record written under a schema
 *  version is never silently re-interpreted under another. */
export const WORK_LEDGER_SCHEMA_VERSION = 1;

/** Single canonical store. One object per deployment (the Worker
 *  addresses it by the fixed name 'singleton'); per-mission objects
 *  would fragment the joins the Ledger exists to provide. */
export class WorkLedgerStore {
  private storage: LedgerStorage;
  private nowMs: () => number;

  constructor(storage: LedgerStorage, nowMs: () => number = () => Date.now()) {
    this.storage = storage;
    this.nowMs = nowMs;
  }

  /* --- reads --- */

  /** Read one Work Item with its history re-attached from the
   *  append-only history rows (the rows are the proof; the item row
   *  never carries history on its own). */
  async get(workId: string): Promise<WorkItem | null> {
    const row = await this.storage.get<WorkItem>(`${ITEM_PREFIX}${workId}`);
    if (!row) return null;
    const history = await this.readHistory(workId);
    return { ...row, history };
  }

  async readHistory(workId: string): Promise<WorkHistoryRow[]> {
    const rows = await this.storage.list<WorkHistoryRow>({
      prefix: `${HISTORY_PREFIX}${workId}:`,
    });
    return [...rows.values()].sort((a, b) => a.seq - b.seq);
  }

  /** All items, with history. Used by Mission Control views and by
   *  the backup export. The Ledger is small today (the local stores
   *  cap at 100 missions / 200 assignments); a read-replica /
   *  pagination step is a build-time measurement decision if the
   *  per-object query cost ever proves too high — not assumed here. */
  async listAll(): Promise<WorkItem[]> {
    const rows = await this.storage.list<WorkItem>({ prefix: ITEM_PREFIX });
    const items: WorkItem[] = [];
    for (const row of rows.values()) {
      items.push({ ...row, history: await this.readHistory(row.workId) });
    }
    items.sort((a, b) => a.createdAt - b.createdAt);
    return rebuildDependents(items);
  }

  /** Indexed read: the workIds under one index value. */
  async listByIndex(field: IndexField, value: string): Promise<string[]> {
    const rows = await this.storage.list<string>({
      prefix: `${INDEX_PREFIX}${field}:${value}:`,
    });
    return [...rows.values()].sort();
  }

  async listShadow(): Promise<ShadowVerdictRecord[]> {
    const rows = await this.storage.list<ShadowVerdictRecord>({ prefix: SHADOW_PREFIX });
    return [...rows.values()].sort((a, b) => a.at - b.at);
  }

  /* --- writes --- */

  private async recordShadow(
    verdict: LedgerPermissionVerdict,
    check: LedgerWriteCheck,
    proceeded: boolean,
    proceedBasis?: string,
  ): Promise<void> {
    const at = this.nowMs();
    const rand = Math.floor(Math.random() * 1679616)
      .toString(36)
      .padStart(4, '0');
    const record: ShadowVerdictRecord = {
      at,
      actorKind: check.actorKind,
      actorId: resolvePrincipalAlias(check.actorId), // DAN → MANASSEH
      action: check.action,
      workId: check.workId,
      verdict: verdict.verdict,
      rule: verdict.rule,
      ownerAuthorized: check.ownerAuthorized,
      proceeded,
      proceedBasis,
    };
    await this.storage.put(`${SHADOW_PREFIX}${at}:${rand}`, record);
  }

  private async writeIndexes(item: WorkItem, previous: WorkItem | null): Promise<void> {
    for (const field of INDEX_FIELDS) {
      const nextValue = indexValue(item, field);
      const prevValue = previous ? indexValue(previous, field) : null;
      if (prevValue !== null && prevValue !== nextValue) {
        await this.storage.delete(indexKey(field, prevValue, item.workId));
      }
      if (nextValue !== null) {
        await this.storage.put(indexKey(field, nextValue, item.workId), item.workId);
      }
    }
  }

  /** Append one history row. Append-only is enforced: a put to an
   *  existing history key is refused, never an overwrite. */
  private async appendHistoryRow(row: WorkHistoryRow): Promise<{ ok: boolean; refusal: string | null }> {
    const key = historyKey(row.workId, row.seq);
    const existing = await this.storage.get<WorkHistoryRow>(key);
    if (existing) {
      return {
        ok: false,
        refusal: `History row ${row.workId} seq ${row.seq} already exists — history is append-only and is never rewritten.`,
      };
    }
    await this.storage.put(key, row);
    return { ok: true, refusal: null };
  }

  /** Persist an item row (without history) plus its indexes. */
  private async putItemRow(item: WorkItem, previous: WorkItem | null): Promise<void> {
    const { history: _history, ...row } = item;
    void _history;
    await this.storage.put(`${ITEM_PREFIX}${item.workId}`, { ...row, history: [] });
    await this.writeIndexes(item, previous);
  }

  /** Create a Work Item. One request, one transaction in the
   *  Durable Object's single-threaded execution: validate → check
   *  the permission verdict (shadow/observe) → append the creation
   *  history row → write the item row → return the new version and
   *  the new chain hash. If any step fails, the whole write fails —
   *  a half-written Work Item (state changed, history missing) is
   *  impossible. */
  async create(
    input: CreateWorkItemInput,
    check: LedgerWriteCheck,
  ): Promise<LedgerCreateResult> {
    const verdict = evaluateLedgerWrite({ ...check, action: 'create', workId: null });
    const decision = shadowProceedDecision(verdict, check.ownerAuthorized);
    const proceeded = decision.proceeded;
    await this.recordShadow(verdict, { ...check, action: 'create', workId: null }, proceeded, decision.basis);
    if (!proceeded) {
      return {
        ok: false,
        item: null,
        refusal: `Write refused (shadow verdict ${verdict.verdict}): ${verdict.rule}`,
        shadow: verdict,
      };
    }
    const nowMs = this.nowMs();
    const item = createWorkItem({ ...input, nowMs });
    const existing = await this.storage.get<WorkItem>(`${ITEM_PREFIX}${item.workId}`);
    if (existing) {
      return { ok: false, item: null, refusal: `workId ${item.workId} already exists — ids are never reused.`, shadow: verdict };
    }
    const validation = validateWorkItem(item);
    if (!validation.ok) {
      return { ok: false, item: null, refusal: `Create refused by schema validation: ${validation.errors.join(' ')}`, shadow: verdict };
    }
    const creationRow = await chainHistoryRow(
      {
        workId: item.workId,
        seq: 0,
        at: nowMs,
        from: null,
        to: 'DRAFT',
        note: `Created: ${input.title} — originating instruction recorded verbatim.`,
        actor: resolvePrincipalAlias(check.actorId),
      },
      null,
    );
    const appended = await this.appendHistoryRow(creationRow);
    if (!appended.ok) {
      return { ok: false, item: null, refusal: appended.refusal, shadow: verdict };
    }
    const withChain: WorkItem = {
      ...item,
      history: [creationRow],
      auditChain: {
        prevHash: creationRow.prevHash,
        hash: creationRow.hash,
        chainPosition: 0,
        chainStatus: 'LEGACY',
        chainNote:
          'Server-side AuditTrail store not landed; the Ledger chain is the interim proof (MAP §7.4).',
      },
    };
    await this.putItemRow(withChain, null);
    return { ok: true, item: withChain, refusal: null, shadow: verdict };
  }

  /** Apply a field patch at an expected version (optimistic
   *  concurrency). The patch is validated as a whole Work Item
   *  before anything is written. */
  async update(
    workId: string,
    expectedVersion: number,
    patch: Partial<WorkItem>,
    note: string,
    check: LedgerWriteCheck,
  ): Promise<LedgerCreateResult> {
    const verdict = evaluateLedgerWrite({ ...check, action: 'update', workId });
    const decision = shadowProceedDecision(verdict, check.ownerAuthorized);
    const proceeded = decision.proceeded;
    await this.recordShadow(verdict, { ...check, action: 'update', workId }, proceeded, decision.basis);
    if (!proceeded) {
      return {
        ok: false,
        item: null,
        refusal: `Write refused (shadow verdict ${verdict.verdict}): ${verdict.rule}`,
        shadow: verdict,
      };
    }
    const current = await this.get(workId);
    if (!current) {
      return { ok: false, item: null, refusal: `No Work Item ${workId}.`, shadow: verdict };
    }
    if (patch.dependsOn !== undefined) {
      const others = (await this.listAll()).filter((i) => i.workId !== workId);
      if (wouldCreateDependencyCycle(others, workId, patch.dependsOn)) {
        return {
          ok: false,
          item: null,
          refusal: `Dependency cycle refused: ${workId} depending on ${patch.dependsOn.join(', ')} would create a cycle — a cycle can never dispatch, so it must never be storable.`,
          shadow: verdict,
        };
      }
    }
    const nowMs = this.nowMs();
    const applied = applyWrite(current, expectedVersion, patch, note, check.actorId, nowMs);
    if (!applied.ok || !applied.item) {
      return { ok: false, item: null, refusal: applied.refusal, shadow: verdict };
    }
    await this.putItemRow(applied.item, current);
    return { ok: true, item: applied.item, refusal: null, shadow: verdict };
  }

  /** Run a lifecycle transition: allowlist → evidence table →
   *  version bump → append the history row (chained) → write the
   *  item row → update the item's auditChain linkage. If any step
   *  fails, the whole write fails. A QUEUED → ACTIVE transition
   *  returns dispatch info for the WORKER_JOBS queue. */
  async transition(
    workId: string,
    req: TransitionRequest,
    check: LedgerWriteCheck,
  ): Promise<LedgerTransitionResult> {
    const verdict = evaluateLedgerWrite({ ...check, action: 'transition', workId });
    const decision = shadowProceedDecision(verdict, check.ownerAuthorized);
    const proceeded = decision.proceeded;
    await this.recordShadow(verdict, { ...check, action: 'transition', workId }, proceeded, decision.basis);
    if (!proceeded) {
      return {
        ok: false,
        item: null,
        refusal: `Write refused (shadow verdict ${verdict.verdict}): ${verdict.rule}`,
        shadow: verdict,
        dispatch: null,
      };
    }
    const current = await this.get(workId);
    if (!current) {
      return { ok: false, item: null, refusal: `No Work Item ${workId}.`, shadow: verdict, dispatch: null };
    }
    const nowMs = this.nowMs();
    const moved = transitionWorkItem(current, { ...req, nowMs });
    if (!moved.ok || !moved.item) {
      return { ok: false, item: null, refusal: moved.refusal, shadow: verdict, dispatch: null };
    }
    // Chain the new history row onto the item's tail. The
    // transition produced the row with an empty hash; chain it here.
    const rawRow = moved.item.history[moved.item.history.length - 1];
    const tail = current.history.length > 0 ? current.history[current.history.length - 1] : null;
    const chained = await chainHistoryRow(
      {
        workId: rawRow.workId,
        seq: rawRow.seq,
        at: rawRow.at,
        from: rawRow.from,
        to: rawRow.to,
        note: rawRow.note,
        actor: rawRow.actor,
      },
      tail,
    );
    const appended = await this.appendHistoryRow(chained);
    if (!appended.ok) {
      return { ok: false, item: null, refusal: appended.refusal, shadow: verdict, dispatch: null };
    }
    const history = [...current.history, chained];
    const withChain: WorkItem = {
      ...moved.item,
      history,
      auditChain: {
        prevHash: chained.prevHash,
        hash: chained.hash,
        chainPosition: chained.seq,
        chainStatus: 'LEGACY',
        chainNote:
          'Server-side AuditTrail store not landed; the Ledger chain is the interim proof (MAP §7.4).',
      },
    };
    await this.putItemRow(withChain, current);
    const dispatch =
      current.status === 'QUEUED' && req.to === 'ACTIVE'
        ? {
            workId: withChain.workId,
            version: withChain.version,
            scopeRef: withChain.provenance.sourceRef,
          }
        : null;
    return { ok: true, item: withChain, refusal: null, shadow: verdict, dispatch };
  }

  /** Run one Mission Control view over the Ledger. */
  async queryView(
    view: LedgerView,
    params: LedgerViewParams = {},
  ): Promise<WorkItem[]> {
    const items = await this.listAll();
    return queryLedgerView(items, view, params);
  }

  /** Load a snapshot of items + history rows directly into this
   *  store's storage, without going through the write path. Used
   *  ONLY by the restore rehearsal (into an isolated store) and by
   *  a real restore after Daniel's approval. A load never re-mints
   *  a workId, never rewrites history, and never bumps a version.
   *  Returns the number of history rows loaded. */
  async loadSnapshot(items: WorkItem[]): Promise<number> {
    // A snapshot load targets an EMPTY store (the rehearsal's
    // isolated store, or a restore target after Daniel's approval).
    // Loading over live items is refused — a restore never deletes
    // live work.
    const existing = await this.storage.list<WorkItem>({ prefix: ITEM_PREFIX });
    if (existing.size > 0) {
      throw new Error(
        'Snapshot load refused: the target store already holds Work Items. A restore never runs over a live Ledger.',
      );
    }
    let historyRows = 0;
    for (const item of items) {
      await this.putItemRow(item, null);
      for (const row of item.history) {
        await this.storage.put(historyKey(item.workId, row.seq), row);
        historyRows += 1;
      }
    }
    return historyRows;
  }

  /** Verify the Ledger's chain over all items. */
  async verifyChain(opts: { trailVerified?: boolean } = {}): Promise<LedgerChainVerification> {
    const items = await this.listAll();
    return verifyLedgerChain(items, opts);
  }

  /** The STARVED sweep: QUEUED items past their review window
   *  become STARVED (s22 §6). Returns the items it marked. A
   *  STARVED item is surfaced for a promote / split / cancel
   *  decision — "leave it in the queue" is not a review decision. */
  async markStarved(nowMs: number = this.nowMs()): Promise<WorkItem[]> {
    const items = await this.listAll();
    const marked: WorkItem[] = [];
    for (const item of items) {
      if (item.status === 'QUEUED' && item.schedulingState !== 'STARVED' && isStarved(item, nowMs)) {
        const next: WorkItem = {
          ...item,
          schedulingState: 'STARVED',
          updatedAt: nowMs,
          version: item.version + 1,
        };
        await this.putItemRow(next, item);
        marked.push(next);
      }
    }
    return marked;
  }
}
