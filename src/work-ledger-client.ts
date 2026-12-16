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
  return {
    status: value.status as LedgerChainVerification['status'],
    checked: value.checked,
    legacy: typeof value.legacy === 'number' ? value.legacy : 0,
    firstBadWorkId: typeof value.firstBadWorkId === 'string' ? value.firstBadWorkId : null,
    firstBadSeq: typeof value.firstBadSeq === 'number' ? value.firstBadSeq : null,
    detail: value.detail,
  };
}

function parseItems(value: unknown): WorkItem[] | null {
  if (!Array.isArray(value)) return null;
  for (const item of value) {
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
    if (typeof token !== 'string' || token.trim().length === 0 || /\s/.test(token)) {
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
          if (typeof row.at !== 'number' || typeof row.rule !== 'string') return null;
          if (typeof row.ownerAuthorized !== 'boolean' || typeof row.proceeded !== 'boolean') return null;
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
