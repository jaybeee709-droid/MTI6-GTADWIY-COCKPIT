/**
 * MTI6 — Work Ledger client prep (Wave 8 W8-5, F4 shadow/client prep).
 *
 * MAP (base e2056f6): the canonical Ledger already exists server-side
 * (src/work-ledger.ts record contract, src/work-ledger-store.ts,
 * WorkLedger Durable Object + `ledger.*` routes in
 * workers/control-plane.ts, R1 hardening: every ledger.* route always
 * requires a valid owner session). The Phase 1 bridge
 * (src/work-ledger-bridge.ts) is read-only over localStorage. What did
 * NOT exist is a browser-side client for the server Ledger. This
 * module is that client PREP, and only prep:
 *
 * - SHADOW / READ-ONLY: the only operations this client can send are
 *   the read ops get / list / view / verify-chain / shadow. Write ops
 *   (create / update / transition / mark-starved / export) are
 *   unrepresentable as sends; planWrite() evaluates a hypothetical
 *   write locally in shadow and sends NOTHING, ever.
 * - ENFORCEMENT OFF, GATE OFF: pinned constants below. Nothing here
 *   flips CONTROL_PLANE_AUTH_ENFORCED or any route enforcement.
 * - NO DUAL-WRITE: this module holds no local copy, writes no
 *   localStorage, touches no IndexedDB (migration stays owner-gated),
 *   and caches nothing. A read result is a labelled snapshot with
 *   fetchedAt, never a second store.
 * - UNAUTHENTICATED DENIED, client-side first: with no session token
 *   from the caller's provider, no transport call is made at all
 *   (AUTH_REQUIRED). The token is used once, in the Authorization
 *   header only — never stored, logged, echoed, or put in the body.
 *   The server independently denies unauthenticated ledger.* calls
 *   (R1); this client never relies on its own check as the gate.
 * - HASH-CHAIN / TAMPER HONESTY: chain status is passed through
 *   exactly as the server attests it (EMPTY / VALID / LEGACY /
 *   TAMPERED). The client never upgrades LEGACY to VALID, never
 *   treats EMPTY as verified, and surfaces TAMPERED as frozen.
 *   Malformed responses are INVALID_RESPONSE — never an empty list,
 *   never a silent success (UNKNOWN is not zero, NO_DATA is not 0).
 * - NOT CONFIGURED BY DEFAULT: no endpoint is baked in. Without an
 *   explicit endpoint the client reports NOT_CONFIGURED and makes no
 *   network call; the Ledger is not presented as live or connected.
 */

import {
  LEDGER_VIEWS,
  evaluateLedgerWrite,
  findSecretShapedValue,
  shadowProceedDecision,
  validateWorkItem,
  type LedgerChainVerification,
  type LedgerPermissionVerdict,
  type LedgerView,
  type LedgerViewParams,
  type LedgerWriteCheck,
  type ShadowProceedDecision,
  type WorkItem,
} from './work-ledger';

export const LEDGER_CLIENT_MODE = 'SHADOW_READ_ONLY_PREP' as const;
/** Enforcement stays OFF. Flipping it is a separate owner ruling. */
export const LEDGER_CLIENT_ENFORCEMENT = false as const;
/** The global Control Plane gate stays OFF (ledger.* still requires a
 *  valid owner session server-side per R1 hardening). */
export const LEDGER_CLIENT_GATE = false as const;
/** Dual-write (Phase 2 cutover) is NOT implemented and not prepared
 *  here; it needs Daniel's explicit approval for that scope. */
export const LEDGER_CLIENT_DUAL_WRITE = false as const;

export const LEDGER_READ_OPS = ['get', 'list', 'view', 'verify-chain', 'shadow'] as const;
export type LedgerReadOp = (typeof LEDGER_READ_OPS)[number];

/** Ops this prep client refuses to send. mark-starved mutates;
 *  export exfiltrates the full record — neither is a shadow read. */
export const LEDGER_WRITE_OPS_REFUSED = [
  'create',
  'update',
  'transition',
  'mark-starved',
  'export',
] as const;

export type LedgerClientCode =
  | 'NOT_CONFIGURED'
  | 'AUTH_REQUIRED'
  | 'DENIED'
  | 'INVALID_REQUEST'
  | 'INVALID_RESPONSE'
  | 'NOT_FOUND'
  | 'UPSTREAM_ERROR'
  | 'WRITE_REFUSED_SHADOW_PREP';

export interface LedgerTransportResponse {
  status: number;
  json: () => Promise<unknown>;
}

/** Injectable transport (fetch-shaped). Tests supply a fake; the app
 *  supplies fetch only when Daniel wires an endpoint. */
export type LedgerTransport = (
  url: string,
  init: { method: 'POST'; headers: Record<string, string>; body: string },
) => Promise<LedgerTransportResponse>;

export interface LedgerClientConfig {
  /** Control Plane endpoint. Null/omitted = NOT_CONFIGURED, no calls. */
  endpoint?: string | null;
  /** Session-token provider. Called per read; the value is never
   *  retained by this module. Null/empty = unauthenticated = denied
   *  before any transport call. */
  getSessionToken?: () => string | null | Promise<string | null>;
  transport?: LedgerTransport;
  now?: () => number;
}

export type LedgerReadResult<T> =
  | {
      ok: true;
      op: LedgerReadOp;
      source: 'CONTROL_PLANE_LEDGER';
      mode: typeof LEDGER_CLIENT_MODE;
      fetchedAt: number;
      data: T;
    }
  | {
      ok: false;
      op: LedgerReadOp;
      code: LedgerClientCode;
      detail: string;
      httpStatus: number | null;
    };

export interface LedgerChainHonesty {
  status: LedgerChainVerification['status'];
  /** TAMPERED freezes the Ledger: no write may proceed on it. */
  frozen: boolean;
  label: string;
}

export interface LedgerVerifyChainRead {
  verification: LedgerChainVerification;
  honesty: LedgerChainHonesty;
}

export interface LedgerShadowRecord {
  at: number;
  actorKind: string;
  actorId: string;
  action: string;
  workId: string | null;
  verdict: 'ALLOW' | 'DENY' | 'WOULD-DENY';
  rule: string;
  ownerAuthorized: boolean;
  proceeded: boolean;
  proceedBasis?: string;
}

export interface LedgerWritePlan {
  ok: false;
  code: 'WRITE_REFUSED_SHADOW_PREP';
  /** Always false: prep evaluates, it never sends. */
  sent: false;
  /** Always false from this client, even when the shadow decision
   *  would allow proceeding under the governed server path. */
  proceeded: false;
  verdict: LedgerPermissionVerdict;
  shadowDecision: ShadowProceedDecision;
  detail: string;
}

export interface LedgerClientStatus {
  mode: typeof LEDGER_CLIENT_MODE;
  enforcement: false;
  gate: false;
  dualWrite: false;
  configured: boolean;
  readOps: readonly LedgerReadOp[];
  writeOpsRefused: readonly string[];
  detail: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Endpoint must be https (http only for localhost dev), with no
 *  embedded credentials and no query string (secrets never ride URLs). */
export function validateLedgerEndpoint(endpoint: unknown): string | null {
  if (typeof endpoint !== 'string' || endpoint.trim().length === 0) return null;
  let url: URL;
  try {
    url = new URL(endpoint.trim());
  } catch {
    return null;
  }
  const local = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) return null;
  if (url.username || url.password) return null;
  if (url.search) return null;
  // Wave12: a fragment never reaches the server but can carry a
  // token into logs/records — refused like a query string.
  if (url.hash) return null;
  /* Wave31: a secret-shaped endpoint path would ride records/logs
   * exactly like a query token — refused. */
  if (findSecretShapedValue(url.pathname)) return null;
  return url.toString();
}

export function describeChainHonesty(
  status: LedgerChainVerification['status'],
): LedgerChainHonesty {
  switch (status) {
    case 'TAMPERED':
      return {
        status,
        frozen: true,
        label: 'TAMPERED — hash chain broken; Ledger frozen, no write may proceed until Daniel rules.',
      };
    case 'LEGACY':
      return {
        status,
        frozen: false,
        label: 'LEGACY — chain verifies in-Worker; server AuditTrail has not cross-linked it. Not VALID.',
      };
    case 'VALID':
      return {
        status,
        frozen: false,
        label: 'VALID — as attested by the server (AuditTrail linkage); the client does not upgrade chain status.',
      };
    case 'EMPTY':
      return {
        status,
        frozen: false,
        label: 'EMPTY — no history rows to verify; empty is not verified.',
      };
  }
}

function parseVerification(value: unknown): LedgerChainVerification | null {
  if (!isRecord(value)) return null;
  const statuses = ['EMPTY', 'VALID', 'LEGACY', 'TAMPERED'];
  if (typeof value.status !== 'string' || !statuses.includes(value.status)) return null;
  if (typeof value.checked !== 'number' || !Number.isInteger(value.checked) || value.checked < 0) return null;
  if (typeof value.detail !== 'string') return null;
  // Wave12 strict: malformed chain fields are INVALID_RESPONSE,
  // never silently coerced to 0/null (a coerced firstBadSeq
  // would hide exactly where the chain broke).
  if (typeof value.legacy !== 'number' || !Number.isInteger(value.legacy) || value.legacy < 0) return null;
  if (value.firstBadWorkId !== null && typeof value.firstBadWorkId !== 'string') return null;
  if (value.firstBadSeq !== null &&
      (typeof value.firstBadSeq !== 'number' || !Number.isInteger(value.firstBadSeq) || value.firstBadSeq < 0)) return null;
  // Consistency: TAMPERED must name its first bad row; a clean
  // status must not carry one.
  if (value.status === 'TAMPERED' && (value.firstBadWorkId === null || value.firstBadSeq === null)) return null;
  if (value.status !== 'TAMPERED' && (value.firstBadWorkId !== null || value.firstBadSeq !== null)) return null;
  if (value.status === 'EMPTY' && value.checked !== 0) return null;
  /* Wave31 consistency: EMPTY carries no legacy rows; VALID /
   * LEGACY must have checked at least one row (an empty chain
   * upgraded to VALID is exactly the overclaim this client
   * refuses); legacy rows are a subset of checked rows; a
   * TAMPERED first-bad id must be non-blank. */
  if (value.status === 'EMPTY' && value.legacy !== 0) return null;
  if ((value.status === 'VALID' || value.status === 'LEGACY') && value.checked === 0) return null;
  if (value.legacy > value.checked) return null;
  if (typeof value.firstBadWorkId === 'string' && !value.firstBadWorkId.trim()) return null;
  if (findSecretShapedValue(value.detail)) return null;
  return {
    status: value.status as LedgerChainVerification['status'],
    checked: value.checked,
    legacy: value.legacy,
    firstBadWorkId: value.firstBadWorkId as string | null,
    firstBadSeq: value.firstBadSeq as number | null,
    detail: value.detail,
  };
}

function parseItems(value: unknown): WorkItem[] | null {
  if (!Array.isArray(value)) return null;
  const seenIds = new Set<string>();
  for (const item of value) {
    // Wave12: duplicate workIds poison the read — presenting
    // both would double-count the Ledger.
    const wid = isRecord(item) ? item.workId : null;
    if (typeof wid === 'string') {
      if (seenIds.has(wid)) return null;
      seenIds.add(wid);
    }
    // A single malformed record poisons the read: presenting the rest
    // as the Ledger would be a silent partial truth.
    if (!validateWorkItem(item).ok) return null;
  }
  return value as WorkItem[];
}

export interface WorkLedgerReadClient {
  status: () => LedgerClientStatus;
  get: (workId: string) => Promise<LedgerReadResult<WorkItem>>;
  list: () => Promise<LedgerReadResult<WorkItem[]>>;
  view: (view: LedgerView, params?: LedgerViewParams) => Promise<LedgerReadResult<WorkItem[]>>;
  verifyChain: () => Promise<LedgerReadResult<LedgerVerifyChainRead>>;
  shadowLog: () => Promise<LedgerReadResult<LedgerShadowRecord[]>>;
  planWrite: (check: LedgerWriteCheck, payload?: unknown) => LedgerWritePlan;
}

export function createWorkLedgerReadClient(config: LedgerClientConfig = {}): WorkLedgerReadClient {
  const endpoint = validateLedgerEndpoint(config.endpoint ?? null);
  const now = config.now ?? Date.now;

  const fail = <T>(op: LedgerReadOp, code: LedgerClientCode, detail: string, httpStatus: number | null = null): LedgerReadResult<T> => ({
    ok: false,
    op,
    code,
    detail,
    httpStatus,
  });

  async function read<T>(
    op: LedgerReadOp,
    payload: Record<string, unknown>,
    parse: (data: Record<string, unknown>) => T | null,
  ): Promise<LedgerReadResult<T>> {
    if (!endpoint) {
      return fail(op, 'NOT_CONFIGURED', 'No Control Plane endpoint configured — Ledger client is prep only, not connected. No call made.');
    }
    if (findSecretShapedValue(payload)) {
      return fail(op, 'INVALID_REQUEST', 'Read payload contains a secret-shaped value — refused before any call.');
    }
    const token = config.getSessionToken ? await config.getSessionToken() : null;
    if (typeof token !== 'string' || token.trim().length === 0 ||
        /[\s\u0000-\u001f\u007f]/.test(token)) {
      // Unauthenticated is denied here, before transport; the server
      // independently denies unauthenticated ledger.* (R1).
      return fail(op, 'AUTH_REQUIRED', 'No valid session token — unauthenticated Ledger reads are denied. No call made.');
    }
    const transport: LedgerTransport =
      config.transport ??
      ((url, init) => fetch(url, init) as Promise<LedgerTransportResponse>);
    let res: LedgerTransportResponse;
    try {
      res = await transport(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: `ledger.${op}`, payload }),
      });
    } catch {
      return fail(op, 'UPSTREAM_ERROR', 'Ledger read transport failed — state UNKNOWN, not empty.');
    }
    const body: unknown = await res.json().catch(() => null);
    if (res.status === 401) return fail(op, 'AUTH_REQUIRED', 'Server denied the Ledger read as unauthenticated (401).', 401);
    if (res.status === 403) return fail(op, 'DENIED', 'Server denied the Ledger read (403).', 403);
    if (res.status === 404) return fail(op, 'NOT_FOUND', 'Server reports no such Work Item (404) — distinct from NO_DATA.', 404);
    if (res.status === 503) return fail(op, 'NOT_CONFIGURED', 'Server reports the Ledger route NOT_CONFIGURED (503).', 503);
    if (res.status !== 200 || !isRecord(body) || body.ok !== true || !isRecord(body.data) || body.data.ok !== true) {
      return fail(op, 'INVALID_RESPONSE', `Malformed Ledger response (HTTP ${res.status}) — treated as UNKNOWN, never as an empty Ledger.`, res.status);
    }
    const data = parse(body.data);
    if (data === null) {
      return fail(op, 'INVALID_RESPONSE', 'Ledger response failed record validation — treated as UNKNOWN, never presented as truth.', res.status);
    }
    return {
      ok: true,
      op,
      source: 'CONTROL_PLANE_LEDGER',
      mode: LEDGER_CLIENT_MODE,
      fetchedAt: now(),
      data,
    };
  }

  return {
    status: () => ({
      mode: LEDGER_CLIENT_MODE,
      enforcement: LEDGER_CLIENT_ENFORCEMENT,
      gate: LEDGER_CLIENT_GATE,
      dualWrite: LEDGER_CLIENT_DUAL_WRITE,
      configured: endpoint !== null,
      readOps: LEDGER_READ_OPS,
      writeOpsRefused: LEDGER_WRITE_OPS_REFUSED,
      detail: endpoint
        ? 'Shadow/read-only prep client configured; writes are evaluated locally and never sent. Enforcement OFF, gate OFF, no dual-write.'
        : 'Shadow/read-only prep client NOT_CONFIGURED (no endpoint) — Ledger not connected from the browser. Enforcement OFF, gate OFF, no dual-write.',
    }),

    get: (workId) => {
      if (typeof workId !== 'string' || workId.trim().length === 0) {
        return Promise.resolve(fail<WorkItem>('get', 'INVALID_REQUEST', 'workId must be a non-empty string.'));
      }
      return read<WorkItem>('get', { workId }, (data) => {
        if (!validateWorkItem(data.item).ok) return null;
        const item = data.item as WorkItem;
        return item.workId === workId ? item : null;
      });
    },

    list: () => read<WorkItem[]>('list', {}, (data) => parseItems(data.items)),

    view: (view, params = {}) => {
      if (!(LEDGER_VIEWS as readonly string[]).includes(view)) {
        return Promise.resolve(fail<WorkItem[]>('view', 'INVALID_REQUEST', `Unknown Ledger view: ${String(view)}.`));
      }
      // Wave12: unknown view-param keys refuse locally — an
      // unrecognised key could smuggle a write-shaped field
      // into a read payload.
      const VIEW_PARAM_KEYS = ['tribe', 'division', 'supervisorId', 'workerId', 'status', 'priority', 'parentWorkId', 'missionId', 'quotaWindow', 'overBudget', 'limit', 'nowMs'];
      if (!params || typeof params !== 'object' || Array.isArray(params) ||
          Object.keys(params).some((k) => !VIEW_PARAM_KEYS.includes(k))) {
        return Promise.resolve(fail<WorkItem[]>('view', 'INVALID_REQUEST', 'view params carry an unknown key — refused before any call.'));
      }
      if (params.limit !== undefined && (!Number.isInteger(params.limit) || params.limit < 0 || params.limit > 500)) {
        return Promise.resolve(fail<WorkItem[]>('view', 'INVALID_REQUEST', 'view limit must be an integer in [0, 500].'));
      }
      return read<WorkItem[]>('view', { view, params }, (data) => parseItems(data.items));
    },

    verifyChain: () =>
      read<LedgerVerifyChainRead>('verify-chain', {}, (data) => {
        const verification = parseVerification(data.verification);
        return verification ? { verification, honesty: describeChainHonesty(verification.status) } : null;
      }),

    shadowLog: () =>
      read<LedgerShadowRecord[]>('shadow', {}, (data) => {
        if (!Array.isArray(data.shadow)) return null;
        for (const row of data.shadow) {
          if (!isRecord(row)) return null;
          if (!['ALLOW', 'DENY', 'WOULD-DENY'].includes(String(row.verdict))) return null;
          if (typeof row.at !== 'number' || !Number.isFinite(row.at) || row.at < 0 || typeof row.rule !== 'string') return null;
          if (typeof row.ownerAuthorized !== 'boolean' || typeof row.proceeded !== 'boolean') return null;
          // Wave12 strict record shape + secret hygiene: a shadow
          // row missing its actor/action, or carrying a
          // secret-shaped value, poisons the read.
          if (typeof row.actorKind !== 'string' || !row.actorKind ||
              typeof row.actorId !== 'string' || !row.actorId ||
              typeof row.action !== 'string' || !row.action) return null;
          if (row.workId !== null && typeof row.workId !== 'string') return null;
          if (findSecretShapedValue(row)) return null;
          // A DENY that proceeded, or a proceed without owner
          // authorization on WOULD-DENY, is not a shadow record
          // this client will present as truth.
          if (row.verdict === 'DENY' && row.proceeded) return null;
          if (row.verdict === 'WOULD-DENY' && row.proceeded && !row.ownerAuthorized) return null;
          /* Wave31: live shadow rows get the batch audit's
           * future/enforcement checks too — a future-dated row is
           * not evidence, and no row may claim enforcement on. */
          if (row.at > Date.now() + 5 * 60_000) return null;
          for (const f of ['enforcement', 'gate', 'dualWrite', 'sent'] as const)
            if (f in row && row[f] !== false) return null;
          if (row.proceedBasis !== undefined && typeof row.proceedBasis !== 'string') return null;
        }
        return data.shadow as LedgerShadowRecord[];
      }),

    planWrite: (check, payload) => {
      const verdict = evaluateLedgerWrite(check);
      const shadowDecision = shadowProceedDecision(verdict, check?.ownerAuthorized === true);
      const secret = payload === undefined ? null : findSecretShapedValue(payload);
      return {
        ok: false,
        code: 'WRITE_REFUSED_SHADOW_PREP',
        sent: false,
        proceeded: false,
        verdict,
        shadowDecision,
        detail: secret
          ? 'Shadow plan only: payload contains a secret-shaped value and would be refused. Nothing sent; enforcement OFF, gate OFF, no dual-write.'
          : 'Shadow plan only: verdict evaluated locally, nothing sent. A real write needs the governed server path and its own authorization; enforcement OFF, gate OFF, no dual-write.',
      };
    },
  };
}

/* ---------------- Wave12 client-status audit ----------------
 * A relayed client status is re-validated: enforcement/gate/
 * dual-write must read exactly false, mode exactly shadow
 * read-only prep, read ops exactly the five reads, and every
 * write op refused. Anything else is named, never presented
 * as the F4 shadow state. */
export function auditLedgerClientStatus(status: unknown): string[] {
  const bad: string[] = [];
  if (!isRecord(status)) return ['status-not-a-record'];
  if (status.mode !== LEDGER_CLIENT_MODE) bad.push('mode-not-shadow-read-only-prep');
  if (status.enforcement !== false) bad.push('enforcement-not-off');
  if (status.gate !== false) bad.push('gate-not-off');
  if (status.dualWrite !== false) bad.push('dual-write-not-off');
  if (typeof status.configured !== 'boolean') bad.push('configured-not-boolean');
  const reads = Array.isArray(status.readOps) ? status.readOps : [];
  if (JSON.stringify(reads) !== JSON.stringify([...LEDGER_READ_OPS]))
    bad.push('read-ops-not-exactly-the-five-reads');
  const refused = Array.isArray(status.writeOpsRefused) ? status.writeOpsRefused : [];
  for (const op of LEDGER_WRITE_OPS_REFUSED)
    if (!refused.includes(op)) bad.push(`write-op-not-refused:${op}`);
  if (findSecretShapedValue(status)) bad.push('secret-shaped-value-in-status');
  return bad;
}

/* ---------------- Wave16 relayed shadow-row batch audit ----------------
 * Wave12 strict-validated shadow rows inside a live read response
 * and audited client status. A relayed batch (stored/exported
 * rows handed back in) is re-audited whole: verdict/proceeded/
 * ownerAuthorized combinations the shadow evaluator cannot
 * produce, future-dated rows, secret-shaped values anywhere, and
 * any enforcement/gate/dual-write claim riding along are named.
 * Prep only: enforcement OFF, gate OFF, no dual-write, nothing
 * is sent by this audit. */
export interface LedgerShadowBatchAudit {
  checked: number;
  honestCount: number;
  violations: string[];
  mode: typeof LEDGER_CLIENT_MODE;
  enforcement: false;
  gate: false;
  dualWrite: false;
  sent: false;
}

export function auditLedgerShadowBatch(
  rows: readonly unknown[],
  now = Date.now(),
): LedgerShadowBatchAudit {
  const violations: string[] = [];
  let honestCount = 0;
  rows.forEach((raw, i) => {
    const before = violations.length;
    if (!isRecord(raw)) { violations.push(`row-${i}:not-a-record`); return; }
    if (!['ALLOW', 'DENY', 'WOULD-DENY'].includes(String(raw.verdict)))
      violations.push(`row-${i}:verdict-vocab`);
    if (typeof raw.at !== 'number' || !Number.isFinite(raw.at) || raw.at < 0)
      violations.push(`row-${i}:at-invalid`);
    else if (raw.at > now + 5 * 60_000)
      violations.push(`row-${i}:at-future-not-evidence`);
    for (const f of ['actorKind', 'actorId', 'action', 'rule'] as const)
      if (typeof raw[f] !== 'string' || !(raw[f] as string).trim())
        violations.push(`row-${i}:${f}-missing`);
    if (raw.workId !== null && typeof raw.workId !== 'string')
      violations.push(`row-${i}:workId-shape`);
    if (typeof raw.ownerAuthorized !== 'boolean' || typeof raw.proceeded !== 'boolean')
      violations.push(`row-${i}:authorization-shape`);
    if (raw.verdict === 'DENY' && raw.proceeded === true)
      violations.push(`row-${i}:deny-proceeded`);
    if (raw.verdict === 'WOULD-DENY' && raw.proceeded === true && raw.ownerAuthorized !== true)
      violations.push(`row-${i}:would-deny-proceeded-unauthorized`);
    for (const f of ['enforcement', 'gate', 'dualWrite'] as const)
      if (f in raw && raw[f] !== false) violations.push(`row-${i}:${f}-claimed-on`);
    if ('sent' in raw && raw.sent !== false) violations.push(`row-${i}:sent-claimed`);
    if (findSecretShapedValue(raw)) violations.push(`row-${i}:secret-shaped-value`);
    if (violations.length === before) honestCount += 1;
  });
  return {
    checked: rows.length, honestCount, violations,
    mode: LEDGER_CLIENT_MODE,
    enforcement: LEDGER_CLIENT_ENFORCEMENT,
    gate: LEDGER_CLIENT_GATE,
    dualWrite: LEDGER_CLIENT_DUAL_WRITE,
    sent: false,
  };
}
