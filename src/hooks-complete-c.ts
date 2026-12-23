/* MTI6 Hooks Complete — Lane C storage seams (2026-12-23).
 * Completes the safe seam half of five PARTIAL audit rows
 * (function-hooks-audit.ts): storage.indexeddb,
 * storage.netlify-blobs, storage.cloud-memory,
 * storage.service-worker-cache, storage.opfs-secure-enclave.
 *
 * Truth discipline / hard gates:
 *  - IndexedDB: READ-ONLY repository. open() is called with a
 *    name and NO version argument, so no upgrade/migration can
 *    be requested (migration is a reserved gate); an upgrade
 *    event is aborted, never serviced. Transactions are
 *    'readonly' by type. No write/delete/schema method exists.
 *  - Netlify Blobs: gateway client seam over an INJECTED fetch
 *    only (no global fetch fallback). Connection stays
 *    NOT_CONNECTED — a live round-trip is unmeasured here.
 *    Read actions only; writes are refused, never sent.
 *  - Cloud memory: pure sync-queue / conflict logic over
 *    metadata + ciphertext references. No secrets, no
 *    plaintext payloads, no network, NOT_CONNECTED.
 *  - Service-worker cache: inventory READER over injected
 *    CacheStorage, LOCAL_ONLY. Never registers a worker,
 *    never adds/puts/deletes a cache entry. Freshness of
 *    entries is UNMEASURED, never claimed.
 *  - OPFS / enclave: honest capability only. A PWA has NO
 *    secure enclave and this module never claims one. The
 *    WebCrypto seam mints a NON-EXTRACTABLE AES-GCM key
 *    (browser-managed, session-only, never exported, never
 *    persisted here) — that is not hardware-backed storage.
 *  - Execution DISABLED everywhere. Erasable TS only. */
import {
  errName, hasOwnerTap, result,
  type Capability, type HookResult, type OwnerTap,
} from './hooks-lane-b-core.ts';

export const HOOKS_COMPLETE_C_DATE = '2026-12-23';
export const HOOKS_COMPLETE_C_EXECUTION = 'DISABLED' as const;

/** Execution stays disabled by design; this lane changes nothing. */
export function canExecuteTransaction(): false { return false; }

export type CompleteCState =
  | HookResult['state']
  | 'NO_DATA' | 'BLOCKED' | 'UNMEASURED' | 'QUEUED' | 'CONFLICT';

export interface CResult extends Omit<HookResult, 'state'> {
  state: CompleteCState;
}

function cResult(
  state: CompleteCState, connection: HookResult['connection'],
  note: string, errorName: string | null = null,
): CResult {
  return { ...result('LOCAL', connection, note, errorName), state };
}

export interface CompleteCHook {
  id: string;
  connection: 'NOT_CONNECTED' | 'LOCAL_ONLY';
  execution: 'DISABLED';
  seam: string;
  /** What honestly remains unbuilt/unmeasured after this seam. */
  remainder: string;
}

export const HOOKS_COMPLETE_C: readonly CompleteCHook[] = [
  { id: 'storage.indexeddb', connection: 'LOCAL_ONLY',
    execution: 'DISABLED',
    seam: 'Read-only repository (get/getAll/count) over the existing DB, opened with no version argument.',
    remainder: 'Migration/version change stays a reserved gate; writes stay with existing owners.' },
  { id: 'storage.netlify-blobs', connection: 'NOT_CONNECTED',
    execution: 'DISABLED',
    seam: 'Injected-fetch gateway client, read actions only (memory.status / memory.load).',
    remainder: 'Live Blobs round-trip unmeasured; writes owner-gated elsewhere, refused here.' },
  { id: 'storage.cloud-memory', connection: 'NOT_CONNECTED',
    execution: 'DISABLED',
    seam: 'Pure sync queue + deterministic conflict resolution over metadata/ciphertext refs.',
    remainder: 'Sync leg itself unmeasured; encryption/passphrase stay in cloud-memory.ts.' },
  { id: 'storage.service-worker-cache', connection: 'LOCAL_ONLY',
    execution: 'DISABLED',
    seam: 'Injected CacheStorage inventory reader (names, counts, sanitized URL sample).',
    remainder: 'Per-device cache freshness UNMEASURED; no registration or mutation here.' },
  { id: 'storage.opfs-secure-enclave', connection: 'LOCAL_ONLY',
    execution: 'DISABLED',
    seam: 'OPFS/WebCrypto capability + non-extractable session AES-GCM key seam.',
    remainder: 'No secure enclave exists in a PWA; key is browser-managed and not persisted here.' },
];

/* ================================================================== */
/* 1. storage.indexeddb — read-only repository, NO migration          */
/* ================================================================== */

export const COCKPIT_DB_NAME = 'mti6_gtadwiy_cockpit';
export const IDB_GET_ALL_CAP = 1000;

export interface IdbRequestLike<T> {
  result: T;
  error: { name?: string } | null;
  onsuccess: (() => void) | null;
  onerror: (() => void) | null;
  onblocked?: (() => void) | null;
  onupgradeneeded?: ((event: { oldVersion: number }) => void) | null;
  transaction?: { abort: () => void } | null;
}
export interface IdbStoreLike {
  get: (key: string | number) => IdbRequestLike<unknown>;
  getAll: (query?: unknown, count?: number) => IdbRequestLike<unknown[]>;
  count: () => IdbRequestLike<number>;
}
export interface IdbTxLike {
  objectStore: (name: string) => IdbStoreLike;
  abort?: () => void;
}
export interface IdbDatabaseLike {
  name: string;
  version: number;
  objectStoreNames: {
    length: number;
    item?: (i: number) => string | null;
    contains?: (name: string) => boolean;
    [index: number]: string;
  };
  /* 'readonly' is the only mode this seam can even name. */
  transaction: (store: string, mode: 'readonly') => IdbTxLike;
  close: () => void;
  onversionchange: (() => void) | null;
}
export interface IdbFactoryLike {
  /* Name only — deliberately no version parameter exists here,
   * so this seam cannot request an upgrade/migration. */
  open: (name: string) => IdbRequestLike<IdbDatabaseLike>;
  databases?: () => Promise<Array<{ name?: string; version?: number }>>;
}

function defaultIdbFactory(): IdbFactoryLike | null {
  const g = globalThis as { indexedDB?: unknown };
  return g.indexedDB && typeof g.indexedDB === 'object'
    ? g.indexedDB as IdbFactoryLike : null;
}

export function detectIndexedDbCapability(
  factory?: IdbFactoryLike | null,
): Capability {
  const f = factory === undefined ? defaultIdbFactory() : factory;
  const present = typeof f?.open === 'function';
  return {
    id: 'storage.indexeddb', auditId: 'storage.indexeddb', present,
    state: present ? 'LOCAL' : 'UNSUPPORTED',
    connection: present ? 'LOCAL_ONLY' : 'NOT_CONNECTED',
    permission: 'NOT_REQUESTED', execution: 'DISABLED',
    note: present
      ? 'IndexedDB present; this seam opens read-only with no '
        + 'version argument — no migration is requested or performed.'
      : 'No IndexedDB in this browser.',
  };
}

function storeNamesOf(db: IdbDatabaseLike): string[] {
  const names: string[] = [];
  const list = db.objectStoreNames;
  for (let i = 0; i < list.length; i += 1) {
    const name = typeof list.item === 'function' ? list.item(i) : list[i];
    if (typeof name === 'string') names.push(name);
  }
  return names.sort();
}

export interface IdbRead<T> extends CResult { value: T | null }

export interface IdbReadOnlyRepository {
  dbName: string;
  /** Measured version of the existing DB; never changed here. */
  version: number;
  storeNames: readonly string[];
  get: (store: string, key: string | number) => Promise<IdbRead<unknown>>;
  getAll: (store: string, limit?: number) => Promise<IdbRead<unknown[]>>;
  count: (store: string) => Promise<IdbRead<number>>;
  close: () => void;
}

export interface IdbOpenResult extends CResult {
  repository: IdbReadOnlyRepository | null;
  version: number | null;
  storeNames: string[];
}

function requestValue<T>(req: IdbRequestLike<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IdbRequestError'));
  });
}

/**
 * Open the EXISTING database read-only. If databases() can prove
 * absence, return NO_DATA without opening (opening would create
 * an empty DB). An upgrade event means the DB did not exist:
 * abort it and report NO_DATA — schema is never created here.
 */
export async function openIndexedDbReadOnly(
  factory?: IdbFactoryLike | null, dbName: string = COCKPIT_DB_NAME,
): Promise<IdbOpenResult> {
  const empty = { repository: null, version: null, storeNames: [] as string[] };
  const f = factory === undefined ? defaultIdbFactory() : factory;
  if (typeof f?.open !== 'function') {
    return { ...cResult('UNSUPPORTED', 'NOT_CONNECTED',
      'No IndexedDB factory; nothing opened.'), ...empty };
  }
  if (typeof dbName !== 'string' || dbName.length === 0 || dbName.length > 128) {
    return { ...cResult('REJECTED', 'LOCAL_ONLY',
      'Database name refused (empty or over 128 chars).'), ...empty };
  }
  if (typeof f.databases === 'function') {
    try {
      const existing = await f.databases();
      if (!existing.some((d) => d?.name === dbName)) {
        return { ...cResult('NO_DATA', 'LOCAL_ONLY',
          'Database does not exist on this device; not created '
          + '(read-only seam, migration gate untouched).'), ...empty };
      }
    } catch { /* databases() unusable: fall through to open+abort guard */ }
  }
  return new Promise<IdbOpenResult>((resolve) => {
    let settled = false;
    const settle = (r: IdbOpenResult) => {
      if (!settled) { settled = true; resolve(r); }
    };
    let req: IdbRequestLike<IdbDatabaseLike>;
    try {
      req = f.open(dbName); /* name only: no version, no upgrade request */
    } catch (e) {
      settle({ ...cResult('ERROR', 'LOCAL_ONLY',
        'IndexedDB open threw.', errName(e)), ...empty });
      return;
    }
    req.onupgradeneeded = () => {
      /* DB absent (or schema change demanded): refuse both. */
      try { req.transaction?.abort(); } catch { /* already aborting */ }
      try { req.result?.close(); } catch { /* nothing to close */ }
      settle({ ...cResult('NO_DATA', 'LOCAL_ONLY',
        'Upgrade event aborted: this seam never creates or migrates '
        + 'schema. Database treated as NO_DATA.'), ...empty });
    };
    req.onblocked = () => {
      settle({ ...cResult('BLOCKED', 'LOCAL_ONLY',
        'IndexedDB blocked by another tab holding an older version; '
        + 'nothing read, nothing migrated.'), ...empty });
    };
    req.onerror = () => {
      const name = req.error?.name ?? 'UnknownError';
      settle(name === 'AbortError'
        ? { ...cResult('NO_DATA', 'LOCAL_ONLY',
            'Open aborted (database absent); nothing created.'), ...empty }
        : { ...cResult('ERROR', 'LOCAL_ONLY',
            'IndexedDB open failed.', name), ...empty });
    };
    req.onsuccess = () => {
      const db = req.result;
      if (settled) { try { db.close(); } catch { /* ignore */ } return; }
      const names = storeNamesOf(db);
      let closed = false;
      db.onversionchange = () => {
        /* Another tab wants a version change: step aside, never block. */
        closed = true;
        try { db.close(); } catch { /* ignore */ }
      };
      const read = async <T>(
        store: string, run: (s: IdbStoreLike) => IdbRequestLike<T>,
      ): Promise<IdbRead<T>> => {
        if (closed) {
          return { ...cResult('ERROR', 'LOCAL_ONLY',
            'Repository closed (version change elsewhere or close()).'),
            value: null };
        }
        if (!names.includes(store)) {
          return { ...cResult('NOT_FOUND', 'LOCAL_ONLY',
            'No such object store in the existing schema; '
            + 'schema is never created here.'), value: null };
        }
        try {
          const tx = db.transaction(store, 'readonly');
          const value = await requestValue(run(tx.objectStore(store)));
          return { ...cResult('LOCAL', 'LOCAL_ONLY',
            'Read from existing IndexedDB store (readonly transaction).'),
            value };
        } catch (e) {
          return { ...cResult('ERROR', 'LOCAL_ONLY',
            'IndexedDB read failed.', errName(e)), value: null };
        }
      };
      const repository: IdbReadOnlyRepository = {
        dbName, version: db.version, storeNames: names,
        get: (store, key) => (typeof key === 'string' || typeof key === 'number'
          ? read(store, (s) => s.get(key))
          : Promise.resolve({ ...cResult('REJECTED', 'LOCAL_ONLY',
              'Key refused: string|number keys only.'), value: null })),
        getAll: (store, limit = IDB_GET_ALL_CAP) => {
          const cap = Number.isFinite(limit)
            ? Math.max(0, Math.min(IDB_GET_ALL_CAP, Math.floor(limit)))
            : IDB_GET_ALL_CAP;
          return read(store, (s) => s.getAll(undefined, cap));
        },
        count: (store) => read(store, (s) => s.count()),
        close: () => {
          closed = true;
          try { db.close(); } catch { /* ignore */ }
        },
      };
      settle({ ...cResult(names.length ? 'LOCAL' : 'NO_DATA', 'LOCAL_ONLY',
        names.length
          ? `Opened existing database v${db.version} read-only `
            + `(${names.length} store(s) measured).`
          : `Existing database v${db.version} has zero stores; NO_DATA.`),
        repository, version: db.version, storeNames: names });
    };
  });
}

/* ================================================================== */
/* 2. storage.netlify-blobs — injected-fetch gateway client seam      */
/* ================================================================== */

export type BlobsFetchLike = (
  url: string,
  init: { method: string; headers: Record<string, string>; body: string },
) => Promise<{ status: number; json: () => Promise<unknown> }>;

export interface BlobsGatewayOptions {
  /** Injected only. Absent => NOT_CONNECTED, nothing is ever sent. */
  fetchImpl?: BlobsFetchLike | null;
  /** Same-origin path (default) or https URL without credentials. */
  endpoint?: string;
}

export const BLOBS_READ_ACTIONS = ['memory.status', 'memory.load'] as const;
export type BlobsReadAction = typeof BLOBS_READ_ACTIONS[number];

export function blobsEndpointProblem(endpoint: string): string | null {
  if (typeof endpoint !== 'string' || endpoint.length === 0
    || endpoint.length > 512) return 'INVALID_ENDPOINT';
  if (endpoint.startsWith('/') && !endpoint.startsWith('//')) return null;
  try {
    const u = new URL(endpoint);
    if (u.protocol !== 'https:') return 'HTTPS_REQUIRED';
    if (u.username || u.password) return 'CREDENTIALS_IN_URL';
    return null;
  } catch { return 'INVALID_ENDPOINT'; }
}

export function detectNetlifyBlobsCapability(
  options: BlobsGatewayOptions = {},
): Capability {
  const present = typeof options.fetchImpl === 'function';
  return {
    id: 'storage.netlify-blobs', auditId: 'storage.netlify-blobs',
    present, state: 'NOT_CONNECTED', connection: 'NOT_CONNECTED',
    permission: 'NOT_REQUESTED', execution: 'DISABLED',
    note: present
      ? 'Gateway client seam ready over injected fetch; live Netlify '
        + 'Blobs round-trip UNMEASURED, so NOT_CONNECTED is claimed.'
      : 'No fetch injected; seam is NOT_CONNECTED and sends nothing.',
  };
}

export interface BlobsReadResult extends CResult {
  action: string;
  httpStatus: number | null;
  data: Record<string, unknown> | null;
}

export interface BlobsGatewayClient {
  capability: Capability;
  status: () => Promise<BlobsReadResult>;
  /** Ciphertext envelope only; vaultId is a SHA-256 hex id, not a secret. */
  loadCiphertext: (vaultId: string) => Promise<BlobsReadResult>;
  /** Writes are not part of this seam: always refused, never sent. */
  save: () => Promise<BlobsReadResult>;
  clear: () => Promise<BlobsReadResult>;
}

const VAULT_ID_RE = /^[0-9a-f]{64}$/;

export function createNetlifyBlobsGatewayClient(
  options: BlobsGatewayOptions = {},
): BlobsGatewayClient {
  const endpoint = options.endpoint ?? '/api/mti6';
  const fetchImpl = typeof options.fetchImpl === 'function'
    ? options.fetchImpl : null;
  const capability = detectNetlifyBlobsCapability(options);

  async function read(
    action: BlobsReadAction, payload: Record<string, unknown>,
  ): Promise<BlobsReadResult> {
    const base = { action, httpStatus: null as number | null, data: null };
    if (!fetchImpl) {
      return { ...cResult('NOT_CONNECTED', 'NOT_CONNECTED',
        'No fetch injected; nothing sent. Netlify Blobs NOT_CONNECTED.'),
        ...base };
    }
    const problem = blobsEndpointProblem(endpoint);
    if (problem) {
      return { ...cResult('REJECTED', 'NOT_CONNECTED',
        `Endpoint refused (${problem}); nothing sent.`), ...base };
    }
    try {
      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      });
      const body = await res.json().catch(() => null) as
        { ok?: unknown; data?: unknown } | null;
      if (res.status < 200 || res.status >= 300 || body?.ok !== true) {
        /* Server error text is not echoed (may carry internals). */
        return { ...cResult('ERROR', 'NOT_CONNECTED',
          `Gateway read failed (HTTP ${res.status}); still NOT_CONNECTED.`),
          action, httpStatus: res.status, data: null };
      }
      const data = body.data && typeof body.data === 'object'
        ? body.data as Record<string, unknown> : {};
      const noData = data.state === 'NO_DATA';
      return { ...cResult(noData ? 'NO_DATA' : 'UNMEASURED', 'NOT_CONNECTED',
        noData
          ? 'Gateway answered NO_DATA (empty vault); connection '
            + 'still claimed NOT_CONNECTED until owner round-trip.'
          : 'Gateway answered via injected fetch; live connection '
            + 'remains UNMEASURED/NOT_CONNECTED in this seam.'),
        action, httpStatus: res.status, data };
    } catch (e) {
      return { ...cResult('ERROR', 'NOT_CONNECTED',
        'Gateway read threw; nothing claimed connected.', errName(e)),
        ...base };
    }
  }

  const writeRefused = (action: string): Promise<BlobsReadResult> =>
    Promise.resolve({ ...cResult('REJECTED', 'NOT_CONNECTED',
      'Blobs writes are refused in this seam (owner-gated elsewhere); '
      + 'nothing sent.'), action, httpStatus: null, data: null });

  return {
    capability,
    status: () => read('memory.status', {}),
    loadCiphertext: (vaultId) => (typeof vaultId === 'string'
      && VAULT_ID_RE.test(vaultId)
      ? read('memory.load', { vaultId })
      : Promise.resolve({ ...cResult('REJECTED', 'NOT_CONNECTED',
          'vaultId refused: expected 64-char lowercase hex id; '
          + 'nothing sent.'), action: 'memory.load',
          httpStatus: null, data: null })),
    save: () => writeRefused('memory.save'),
    clear: () => writeRefused('memory.clear'),
  };
}

/* ================================================================== */
/* 3. storage.cloud-memory — sync queue / conflict logic, no secrets  */
/* ================================================================== */

export const SYNC_QUEUE_CAP = 500;
const SECRET_KEY_RE =
  /pass(word|phrase)?|pin|secret|token|api[_-]?key|seed|mnemonic|private|card|cvv|ssn/i;
const SECRET_VALUE_RE =
  /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bsk-[A-Za-z0-9]{16,}\b|\bBearer\s+[A-Za-z0-9._-]{20,}\b/;

export interface SyncEntry {
  /** Allowlisted logical key, e.g. 'mti6_bot_memory_v1'. */
  key: string;
  op: 'upsert' | 'delete';
  /** Writer clock (ms). Caller-supplied; never invented here. */
  updatedAt: number;
  deviceId: string;
  /** Content hash of the ciphertext; null for deletes/unknown. */
  hash: string | null;
  /** Opaque reference to ciphertext held elsewhere. No plaintext. */
  ciphertextRef: string | null;
  attempts: number;
  nextRetryAt: number | null;
}

export function syncEntryProblem(e: unknown): string | null {
  if (!e || typeof e !== 'object') return 'NOT_AN_ENTRY';
  const s = e as Partial<SyncEntry>;
  if (typeof s.key !== 'string' || s.key.length === 0 || s.key.length > 128) {
    return 'BAD_KEY';
  }
  if (SECRET_KEY_RE.test(s.key)) return 'SECRET_KEY_REFUSED';
  if (s.op !== 'upsert' && s.op !== 'delete') return 'BAD_OP';
  if (typeof s.updatedAt !== 'number' || !Number.isFinite(s.updatedAt)
    || s.updatedAt < 0) return 'BAD_UPDATED_AT';
  if (typeof s.deviceId !== 'string' || s.deviceId.length === 0
    || s.deviceId.length > 128) return 'BAD_DEVICE_ID';
  if (s.hash !== null && s.hash !== undefined
    && (typeof s.hash !== 'string' || s.hash.length > 128
      || SECRET_VALUE_RE.test(s.hash))) return 'BAD_HASH';
  if (s.ciphertextRef !== null && s.ciphertextRef !== undefined
    && (typeof s.ciphertextRef !== 'string' || s.ciphertextRef.length > 512
      || SECRET_VALUE_RE.test(s.ciphertextRef))) return 'BAD_CIPHERTEXT_REF';
  if (s.op === 'upsert' && !s.ciphertextRef) return 'UPSERT_NEEDS_CIPHERTEXT_REF';
  return null;
}

function normalizeEntry(e: SyncEntry): SyncEntry {
  return {
    key: e.key, op: e.op, updatedAt: e.updatedAt, deviceId: e.deviceId,
    hash: e.hash ?? null,
    ciphertextRef: e.op === 'delete' ? null : (e.ciphertextRef ?? null),
    attempts: Number.isFinite(e.attempts) ? Math.max(0, Math.floor(e.attempts)) : 0,
    nextRetryAt: typeof e.nextRetryAt === 'number'
      && Number.isFinite(e.nextRetryAt) ? e.nextRetryAt : null,
  };
}

/**
 * Deterministic winner between two entries for the same key:
 * newer updatedAt wins; tie -> delete beats upsert (tombstone),
 * then deviceId, then hash, lexically. Same hash+op = no conflict.
 */
export function resolveSyncConflict(
  a: SyncEntry, b: SyncEntry,
): { winner: SyncEntry; loser: SyncEntry; conflict: boolean; reason: string } {
  const x = normalizeEntry(a); const y = normalizeEntry(b);
  if (x.op === y.op && x.hash !== null && x.hash === y.hash) {
    return { winner: x, loser: y, conflict: false,
      reason: 'Identical op and content hash; no conflict.' };
  }
  let winner = x; let reason = 'Newer updatedAt wins (last-writer-wins).';
  if (y.updatedAt !== x.updatedAt) {
    winner = y.updatedAt > x.updatedAt ? y : x;
  } else if (x.op !== y.op) {
    winner = x.op === 'delete' ? x : y;
    reason = 'Equal updatedAt: delete tombstone beats upsert.';
  } else if (x.deviceId !== y.deviceId) {
    winner = x.deviceId > y.deviceId ? x : y;
    reason = 'Equal updatedAt and op: deviceId tie-break (deterministic).';
  } else {
    winner = String(x.hash) >= String(y.hash) ? x : y;
    reason = 'Full tie: hash tie-break (deterministic).';
  }
  return { winner, loser: winner === x ? y : x, conflict: true, reason };
}

export interface EnqueueResult extends CResult {
  queue: SyncEntry[];
  droppedOldest: number;
}

/** Pure enqueue: one pending entry per key (newest wins), capped. */
export function enqueueSync(
  queue: readonly SyncEntry[], entry: SyncEntry,
  cap: number = SYNC_QUEUE_CAP,
): EnqueueResult {
  const problem = syncEntryProblem(entry);
  const clean = queue.filter((e) => !syncEntryProblem(e)).map(normalizeEntry);
  if (problem) {
    return { ...cResult('REJECTED', 'NOT_CONNECTED',
      `Sync entry refused (${problem}); queue unchanged, no secret `
      + 'or plaintext is ever queued.'),
      queue: clean, droppedOldest: 0 };
  }
  const next = normalizeEntry(entry);
  const existing = clean.find((e) => e.key === next.key);
  let merged = clean.filter((e) => e.key !== next.key);
  merged.push(existing
    ? resolveSyncConflict(existing, next).winner : next);
  merged.sort((p, q) => p.updatedAt - q.updatedAt || p.key.localeCompare(q.key));
  const limit = Number.isFinite(cap)
    ? Math.max(1, Math.min(SYNC_QUEUE_CAP, Math.floor(cap))) : SYNC_QUEUE_CAP;
  const droppedOldest = Math.max(0, merged.length - limit);
  if (droppedOldest) merged = merged.slice(droppedOldest);
  return { ...cResult('QUEUED', 'NOT_CONNECTED',
    'Entry queued locally (metadata/ciphertext ref only); sync leg '
    + 'NOT_CONNECTED until a measured round-trip.'
    + (droppedOldest ? ` ${droppedOldest} oldest entr(ies) dropped at cap.` : '')),
    queue: merged, droppedOldest };
}

/** Entries due for a sync attempt at `now` (caller-supplied clock). */
export function nextSyncBatch(
  queue: readonly SyncEntry[], now: number, limit: number = 50,
): SyncEntry[] {
  const cap = Number.isFinite(limit)
    ? Math.max(0, Math.min(SYNC_QUEUE_CAP, Math.floor(limit))) : 50;
  return queue.filter((e) => !syncEntryProblem(e)).map(normalizeEntry)
    .filter((e) => e.nextRetryAt === null || e.nextRetryAt <= now)
    .sort((p, q) => p.updatedAt - q.updatedAt || p.key.localeCompare(q.key))
    .slice(0, cap);
}

export function syncBackoffMs(attempts: number): number {
  const n = Number.isFinite(attempts) ? Math.max(0, Math.floor(attempts)) : 0;
  return Math.min(60_000, 1000 * 2 ** Math.min(n, 6));
}

/** Ack removes only acked keys; failures stay with backoff. Pure. */
export function ackSync(
  queue: readonly SyncEntry[], ackedKeys: readonly string[],
  failedKeys: readonly string[], now: number,
): SyncEntry[] {
  const acked = new Set(ackedKeys); const failed = new Set(failedKeys);
  return queue.filter((e) => !syncEntryProblem(e)).map(normalizeEntry)
    .filter((e) => !acked.has(e.key))
    .map((e) => (failed.has(e.key)
      ? { ...e, attempts: e.attempts + 1,
          nextRetryAt: now + syncBackoffMs(e.attempts + 1) }
      : e));
}

export interface MergeResult extends CResult {
  merged: SyncEntry[];
  conflicts: Array<{ key: string; reason: string; winnerDeviceId: string }>;
  onlyLocal: string[];
  onlyRemote: string[];
}

/** Merge local vs remote entry sets key-by-key. Pure, no network. */
export function mergeSyncEntries(
  local: readonly SyncEntry[], remote: readonly SyncEntry[],
): MergeResult {
  const byKey = new Map<string, SyncEntry>();
  const conflicts: MergeResult['conflicts'] = [];
  const localKeys = new Set<string>(); const remoteKeys = new Set<string>();
  for (const e of local) {
    if (syncEntryProblem(e)) continue;
    localKeys.add(e.key);
    const prev = byKey.get(e.key);
    byKey.set(e.key, prev
      ? resolveSyncConflict(prev, e).winner : normalizeEntry(e));
  }
  for (const e of remote) {
    if (syncEntryProblem(e)) continue;
    remoteKeys.add(e.key);
    const prev = byKey.get(e.key);
    if (!prev) { byKey.set(e.key, normalizeEntry(e)); continue; }
    const r = resolveSyncConflict(prev, e);
    byKey.set(e.key, r.winner);
    if (r.conflict) {
      conflicts.push({ key: e.key, reason: r.reason,
        winnerDeviceId: r.winner.deviceId });
    }
  }
  const merged = [...byKey.values()]
    .sort((p, q) => p.key.localeCompare(q.key));
  return { ...cResult(conflicts.length ? 'CONFLICT' : 'LOCAL',
      'NOT_CONNECTED',
      conflicts.length
        ? `${conflicts.length} conflict(s) resolved deterministically; `
          + 'losers reported, nothing synced (NOT_CONNECTED).'
        : 'No conflicts; merged locally, nothing synced (NOT_CONNECTED).'),
    merged, conflicts,
    onlyLocal: [...localKeys].filter((k) => !remoteKeys.has(k)).sort(),
    onlyRemote: [...remoteKeys].filter((k) => !localKeys.has(k)).sort() };
}

export function detectCloudMemoryCapability(): Capability {
  return {
    id: 'storage.cloud-memory', auditId: 'storage.cloud-memory',
    present: true, state: 'NOT_CONNECTED', connection: 'NOT_CONNECTED',
    permission: 'NOT_REQUESTED', execution: 'DISABLED',
    note: 'Sync queue/conflict logic present (pure, secret-free); '
      + 'the sync leg itself is unmeasured, so NOT_CONNECTED.',
  };
}

/* ================================================================== */
/* 4. storage.service-worker-cache — inventory reader, LOCAL_ONLY     */
/* ================================================================== */

export interface CacheRequestLike { url: string; method?: string }
export interface CacheLike {
  keys: () => Promise<CacheRequestLike[]>;
}
export interface CacheStorageLike {
  keys: () => Promise<string[]>;
  /* Only ever called with names keys() returned (open would
   * otherwise create an empty cache — a mutation). */
  open: (name: string) => Promise<CacheLike>;
}

export const SW_CACHE_CAP = 50;
export const SW_ENTRY_COUNT_CAP = 5000;
export const SW_URL_SAMPLE_CAP = 20;

/** Strip query/fragment: cached URLs can carry tokens. */
export function sanitizeCachedUrl(url: string): string {
  try {
    const u = new URL(url);
    return `${u.origin}${u.pathname}`;
  } catch {
    return String(url).split(/[?#]/)[0].slice(0, 256);
  }
}

function defaultCaches(): CacheStorageLike | null {
  const g = globalThis as { caches?: unknown };
  return g.caches && typeof g.caches === 'object'
    ? g.caches as CacheStorageLike : null;
}

export function detectServiceWorkerCacheCapability(
  caches?: CacheStorageLike | null,
  serviceWorkerPresent?: boolean,
): Capability {
  const c = caches === undefined ? defaultCaches() : caches;
  const present = typeof c?.keys === 'function';
  const sw = serviceWorkerPresent
    ?? (typeof navigator !== 'undefined' && 'serviceWorker' in navigator);
  return {
    id: 'storage.service-worker-cache',
    auditId: 'storage.service-worker-cache', present,
    state: present ? 'LOCAL' : 'UNSUPPORTED',
    connection: present ? 'LOCAL_ONLY' : 'NOT_CONNECTED',
    permission: 'NOT_REQUESTED', execution: 'DISABLED',
    note: present
      ? `CacheStorage present (serviceWorker API ${sw ? 'present' : 'absent'}); `
        + 'inventory is a local read only — registration and entry '
        + 'freshness are UNMEASURED here, offline is not claimed.'
      : 'No CacheStorage in this browser/context.',
  };
}

export interface CacheInventoryEntry {
  name: string;
  /** Measured count, capped; see truncated. Never faked. */
  entryCount: number;
  truncated: boolean;
  urlSample: string[];
  errorName: string | null;
}
export interface CacheInventory extends CResult {
  caches: CacheInventoryEntry[];
  totalEntries: number;
  /** Entry age/freshness is never measured by this reader. */
  freshness: 'UNMEASURED';
}

export async function readServiceWorkerCacheInventory(
  caches?: CacheStorageLike | null,
): Promise<CacheInventory> {
  const c = caches === undefined ? defaultCaches() : caches;
  const base = { caches: [] as CacheInventoryEntry[], totalEntries: 0,
    freshness: 'UNMEASURED' as const };
  if (typeof c?.keys !== 'function' || typeof c?.open !== 'function') {
    return { ...cResult('UNSUPPORTED', 'NOT_CONNECTED',
      'No CacheStorage injected/present; inventory UNMEASURED.'), ...base };
  }
  let names: string[];
  try {
    names = (await c.keys()).filter((n) => typeof n === 'string');
  } catch (e) {
    return { ...cResult('ERROR', 'LOCAL_ONLY',
      'CacheStorage keys() failed.', errName(e)), ...base };
  }
  const entries: CacheInventoryEntry[] = [];
  for (const name of names.slice(0, SW_CACHE_CAP)) {
    try {
      const cache = await c.open(name); /* name came from keys(): no creation */
      const requests = await cache.keys();
      const counted = requests.slice(0, SW_ENTRY_COUNT_CAP);
      entries.push({
        name, entryCount: counted.length,
        truncated: requests.length > SW_ENTRY_COUNT_CAP,
        urlSample: counted.slice(0, SW_URL_SAMPLE_CAP)
          .map((r) => sanitizeCachedUrl(String(r?.url ?? ''))),
        errorName: null,
      });
    } catch (e) {
      entries.push({ name, entryCount: 0, truncated: false,
        urlSample: [], errorName: errName(e) });
    }
  }
  const totalEntries = entries.reduce((sum, e) => sum + e.entryCount, 0);
  return { ...cResult('LOCAL', 'LOCAL_ONLY',
      `Measured ${entries.length} cache(s), ${totalEntries} entr(ies) `
      + 'locally. Freshness UNMEASURED; offline availability not claimed.'),
    caches: entries, totalEntries, freshness: 'UNMEASURED' };
}

/* ================================================================== */
/* 5. storage.opfs-secure-enclave — honest capability + key seam      */
/* ================================================================== */

export interface EnclaveEnvLike {
  navigator?: { storage?: { getDirectory?: unknown } } | null;
  crypto?: { subtle?: SubtleLike; getRandomValues?: unknown } | null;
  isSecureContext?: boolean;
}
export interface SubtleLike {
  generateKey: (
    algorithm: { name: string; length: number },
    extractable: boolean, usages: string[],
  ) => Promise<CryptoKeyLike>;
  encrypt: (
    algorithm: { name: string; iv: Uint8Array },
    key: CryptoKeyLike, data: Uint8Array,
  ) => Promise<ArrayBuffer>;
  decrypt: (
    algorithm: { name: string; iv: Uint8Array },
    key: CryptoKeyLike, data: Uint8Array,
  ) => Promise<ArrayBuffer>;
}
export interface CryptoKeyLike {
  extractable: boolean;
  type?: string;
  algorithm?: { name?: string; length?: number };
  usages?: string[];
}

export interface EnclaveCapability extends Capability {
  opfsPresent: boolean;
  webCryptoPresent: boolean;
  secureContext: boolean | null;
  /** Always false: a PWA has no hardware secure enclave. */
  secureEnclavePresent: false;
}

export function detectOpfsEnclaveCapability(
  env?: EnclaveEnvLike,
): EnclaveCapability {
  const nav = env?.navigator === undefined
    ? (typeof navigator !== 'undefined' ? navigator : null)
    : env.navigator;
  const cry = env?.crypto === undefined
    ? (typeof crypto !== 'undefined' ? crypto : null) : env.crypto;
  const opfsPresent = typeof nav?.storage?.getDirectory === 'function';
  const webCryptoPresent = typeof cry?.subtle?.generateKey === 'function';
  const secureContext = typeof env?.isSecureContext === 'boolean'
    ? env.isSecureContext
    : (typeof globalThis !== 'undefined'
      && typeof (globalThis as { isSecureContext?: unknown })
        .isSecureContext === 'boolean'
      ? (globalThis as { isSecureContext: boolean }).isSecureContext
      : null);
  return {
    id: 'storage.opfs-secure-enclave',
    auditId: 'storage.opfs-secure-enclave',
    present: opfsPresent || webCryptoPresent,
    state: opfsPresent || webCryptoPresent ? 'LOCAL' : 'UNSUPPORTED',
    connection: opfsPresent || webCryptoPresent
      ? 'LOCAL_ONLY' : 'NOT_CONNECTED',
    permission: 'NOT_REQUESTED', execution: 'DISABLED',
    note: 'OPFS is local files, NOT a secure enclave. No hardware '
      + 'enclave exists in a PWA; a non-extractable WebCrypto key '
      + 'is browser-managed, not hardware-backed.',
    opfsPresent, webCryptoPresent, secureContext,
    secureEnclavePresent: false,
  };
}

export interface NonExtractableKeyHandle {
  key: CryptoKeyLike;
  extractable: false;
  algorithm: 'AES-GCM-256';
  /** Session-only: this seam never persists the key anywhere. */
  persistence: 'SESSION_ONLY_NOT_PERSISTED';
  secureEnclave: false;
}
export interface KeySeamResult extends CResult {
  handle: NonExtractableKeyHandle | null;
}

/**
 * Mint a non-extractable AES-GCM key behind an owner tap.
 * extractable:false is requested AND verified on the returned
 * key; anything else is refused. There is deliberately no
 * export path in this module.
 */
export async function createNonExtractableKey(
  tap: OwnerTap | null | undefined, subtle?: SubtleLike | null,
): Promise<KeySeamResult> {
  if (!hasOwnerTap(tap)) {
    return { ...cResult('OWNER_TAP_REQUIRED', 'LOCAL_ONLY',
      'Key creation needs an explicit owner tap; nothing created.'),
      handle: null };
  }
  const s = subtle === undefined
    ? (typeof crypto !== 'undefined' ? crypto.subtle as SubtleLike : null)
    : subtle;
  if (typeof s?.generateKey !== 'function') {
    return { ...cResult('UNSUPPORTED', 'NOT_CONNECTED',
      'No WebCrypto subtle in this context; no key created.'),
      handle: null };
  }
  try {
    const key = await s.generateKey(
      { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    if (key.extractable !== false) {
      return { ...cResult('REJECTED', 'LOCAL_ONLY',
        'Generated key reported extractable; refused and discarded. '
        + 'No enclave claim is made either way.'), handle: null };
    }
    return { ...cResult('LOCAL', 'LOCAL_ONLY',
      'Non-extractable AES-GCM-256 key created (browser-managed, '
      + 'session-only, NOT a secure enclave, not persisted).'),
      handle: { key, extractable: false, algorithm: 'AES-GCM-256',
        persistence: 'SESSION_ONLY_NOT_PERSISTED', secureEnclave: false } };
  } catch (e) {
    return { ...cResult('ERROR', 'LOCAL_ONLY',
      'Key generation failed.', errName(e)), handle: null };
  }
}

export const ENCLAVE_CRYPTO_CAP_BYTES = 1_000_000;

export interface CipherResult extends CResult {
  iv: Uint8Array | null;
  data: Uint8Array | null;
}

export async function encryptWithNonExtractableKey(
  handle: NonExtractableKeyHandle | null,
  plaintext: Uint8Array, subtle?: SubtleLike | null,
  randomValues?: ((bytes: Uint8Array) => Uint8Array) | null,
): Promise<CipherResult> {
  const empty = { iv: null, data: null };
  if (!handle || handle.extractable !== false) {
    return { ...cResult('REJECTED', 'LOCAL_ONLY',
      'No verified non-extractable key handle; nothing encrypted.'),
      ...empty };
  }
  if (!(plaintext instanceof Uint8Array)
    || plaintext.length > ENCLAVE_CRYPTO_CAP_BYTES) {
    return { ...cResult('REJECTED', 'LOCAL_ONLY',
      `Plaintext refused (not bytes or over ${ENCLAVE_CRYPTO_CAP_BYTES}).`),
      ...empty };
  }
  const s = subtle === undefined
    ? (typeof crypto !== 'undefined' ? crypto.subtle as SubtleLike : null)
    : subtle;
  const fill = randomValues === undefined
    ? (typeof crypto !== 'undefined'
      ? (b: Uint8Array) => crypto.getRandomValues(b) : null)
    : randomValues;
  if (typeof s?.encrypt !== 'function' || typeof fill !== 'function') {
    return { ...cResult('UNSUPPORTED', 'NOT_CONNECTED',
      'WebCrypto encrypt/random unavailable; nothing encrypted.'),
      ...empty };
  }
  try {
    const iv = fill(new Uint8Array(12));
    const data = new Uint8Array(await s.encrypt(
      { name: 'AES-GCM', iv }, handle.key, plaintext));
    return { ...cResult('LOCAL', 'LOCAL_ONLY',
      'Encrypted locally with the session key; ciphertext storage '
      + 'is the caller\'s owner-gated choice, not done here.'),
      iv, data };
  } catch (e) {
    return { ...cResult('ERROR', 'LOCAL_ONLY',
      'Encryption failed.', errName(e)), ...empty };
  }
}

export async function decryptWithNonExtractableKey(
  handle: NonExtractableKeyHandle | null,
  iv: Uint8Array, ciphertext: Uint8Array, subtle?: SubtleLike | null,
): Promise<CipherResult> {
  const empty = { iv: null, data: null };
  if (!handle || handle.extractable !== false) {
    return { ...cResult('REJECTED', 'LOCAL_ONLY',
      'No verified non-extractable key handle; nothing decrypted.'),
      ...empty };
  }
  if (!(iv instanceof Uint8Array) || iv.length !== 12
    || !(ciphertext instanceof Uint8Array)
    || ciphertext.length > ENCLAVE_CRYPTO_CAP_BYTES + 16) {
    return { ...cResult('REJECTED', 'LOCAL_ONLY',
      'IV/ciphertext refused (bad shape or over cap).'), ...empty };
  }
  const s = subtle === undefined
    ? (typeof crypto !== 'undefined' ? crypto.subtle as SubtleLike : null)
    : subtle;
  if (typeof s?.decrypt !== 'function') {
    return { ...cResult('UNSUPPORTED', 'NOT_CONNECTED',
      'WebCrypto decrypt unavailable.'), ...empty };
  }
  try {
    const data = new Uint8Array(await s.decrypt(
      { name: 'AES-GCM', iv }, handle.key, ciphertext));
    return { ...cResult('LOCAL', 'LOCAL_ONLY',
      'Decrypted locally with the session key.'), iv, data };
  } catch (e) {
    return { ...cResult('ERROR', 'LOCAL_ONLY',
      'Decryption failed (wrong key or tampered ciphertext).',
      errName(e)), ...empty };
  }
}
