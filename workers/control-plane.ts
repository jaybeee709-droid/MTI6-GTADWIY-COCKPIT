/**
 * MTI6 Control Plane — Cloudflare Worker entry.
 *
 * STATUS: F1 (Identity) implemented 2026-12-07, gate still OFF, NOT
 * deployed. P1 (v252, 2026-11-25) was inert scaffolding; F1 makes the
 * identity half real in code; F4 (2026-12-08) implements the
 * WorkLedger Durable Object and the ledger.* routes (canonical Work
 * Item record, read-only bridge in the app, shadow/observe
 * permissions — enforcement still OFF, gate still OFF).
 * - verifyGoogleJwt() is IMPLEMENTED (hand-rolled Web Crypto RS256
 *   verification against the pinned Google JWKS — see
 *   src/identity/verify-google-jwt.ts). The Google ID token is proof
 *   of identity, NOT a session: it is verified once, then the Control
 *   Plane mints its own short-lived session token and never stores
 *   or re-uses the Google token.
 * - Session issuance + a Durable Object session store (SessionStore,
 *   one object per session) with revocation by expiry + row state.
 * - The gate computes a would-be verdict on every request and logs
 *   it (shadow / observe), but allows everything while
 *   CONTROL_PLANE_AUTH_ENFORCED is false. Enforcement flips only in
 *   a later package, per route, after the shadow exit criterion is
 *   met in real use — and only on Daniel's decision. Flipping the
 *   global flag first bricks STAR and Transitland.
 *
 * Shape (U24 option (a), U25 option (c), U26 option (a)):
 *   request → JWT gate → capability routing → quota routing → provider proxying
 * Capability routing, quota routing and provider proxying are still
 * stubs: the Netlify proxy remains the only gateway until the Worker
 * is deployed and the gate is enforced and tested.
 *
 * Honesty rules for this file:
 * - No token is ever accepted on the strength of scaffolding alone.
 * - No provider is wired. No key is stored here.
 * - Nothing here signs, broadcasts, sends, or moves funds. Execution
 *   stays DISABLED everywhere; D6 stays DRY_RUN.
 * - No agent runs `wrangler login` or any deploy — Daniel runs the
 *   login/deploy himself. Secrets live ONLY in the Cloudflare
 *   dashboard (entered by Daniel) — never in this file, the repo,
 *   or client JS.
 */

import {
  createGoogleJwtVerifier,
  OWNER_EMAIL,
  type GoogleJwtFailureReason,
} from '../src/identity/verify-google-jwt';
import {
  SESSION_TOKEN_LIFETIME_SECONDS,
  mintSessionToken,
  newSessionId,
  newTokenId,
  verifySessionToken,
} from '../src/identity/session-token';
import { WorkLedgerStore } from '../src/work-ledger-store';
import { exportLedger } from '../src/work-ledger-backup';
import {
  type CreateWorkItemInput,
  type LedgerView,
  type LedgerWriteCheck,
  type TransitionRequest,
  type WorkItem,
} from '../src/work-ledger';

export interface Env {
  WORK_LEDGER: DurableObjectNamespace;
  RESOURCE_STATE: DurableObjectNamespace;
  AUDIT_TRAIL: DurableObjectNamespace;
  /** F1: one SessionStore object per session (addressed by sid). */
  SESSION_STORE: DurableObjectNamespace;
  WORKER_JOBS: Queue;
  /** Expected audience (the MTI6 Google OAuth client ID). Must match
   *  VITE_MTI6_GOOGLE_CLIENT_ID in the app build. Dashboard secret,
   *  entered by Daniel — never in code. */
  GOOGLE_JWT_AUDIENCE?: string;
  /** HMAC secret for Control Plane session tokens (HS256). Dashboard
   *  secret, entered by Daniel — never in code. */
  MTI6_SESSION_SECRET?: string;
  /** Full Netlify gateway URL (e.g. https://<site>.netlify.app/api/mti6)
   *  for the server-side app-password check at mint time. */
  MTI6_PROXY_URL?: string;
}

/** Error vocabulary shared with the Netlify proxy (P1). */
export const CONTROL_PLANE_CODES = [
  "AUTH_REQUIRED",
  "QUOTA_EXHAUSTED",
  "RATE_LIMITED",
  "UPSTREAM_ERROR",
  "NOT_CONFIGURED",
  "INVALID_REQUEST",
  "UNSUPPORTED_ACTION",
  "NOT_FOUND",
] as const;

export type ControlPlaneCode = (typeof CONTROL_PLANE_CODES)[number];

function fail(code: ControlPlaneCode, message: string, status: number): Response {
  return Response.json(
    {
      ok: false,
      source: "control-plane",
      timestamp: new Date().toISOString(),
      error: { code, message },
    },
    { status },
  );
}

function envelope(data: unknown): Response {
  return Response.json(
    {
      ok: true,
      source: "control-plane",
      timestamp: new Date().toISOString(),
      data,
    },
    { status: 200 },
  );
}

/** Browser origins allowed to call the Control Plane directly.
 * Exact MTI6 origins only; no wildcard. CORS is transport access,
 * not authentication or authorization. */
const ALLOWED_CORS_ORIGINS = new Set([
  "https://deploy-preview-1--mti6-gtadwiy-cockpit.netlify.app",
  "https://mti6-gtadwiy-cockpit.netlify.app",
]);

function corsHeaders(request: Request): Headers | null {
  const origin = request.headers.get("Origin");
  if (!origin || !ALLOWED_CORS_ORIGINS.has(origin)) return null;
  return new Headers({
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  });
}

function withCors(response: Response, request: Request): Response {
  const headers = corsHeaders(request);
  if (!headers) return response;
  const merged = new Headers(response.headers);
  headers.forEach((value, key) => merged.set(key, value));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: merged,
  });
}

/* ------------------------------------------------------------------ */
/* Google signed-JWT verification (U25 option (c)) — F1: implemented.  */
/* ------------------------------------------------------------------ */

/** One verifier per isolate; its JWKS cache lives in module scope
 *  and honours the JWKS Cache-Control max-age (re-fetch on unknown
 *  kid only — never per request). */
const googleVerifier = createGoogleJwtVerifier();

function googleFailureToCode(reason: GoogleJwtFailureReason): ControlPlaneCode {
  return reason === "NOT_CONFIGURED" ? "NOT_CONFIGURED" : "AUTH_REQUIRED";
}

/**
 * Verify a Google ID token once (JWKS fetch, RS256 signature,
 * issuer/audience/expiry, owner check). The Google token is proof of
 * identity, NOT a session — callers must mint a Control Plane session
 * token afterwards and never store or re-use this token.
 */
export async function verifyGoogleJwt(
  token: string,
  env: Env,
): Promise<{ ok: true; sub: string; email: string } | { ok: false; code: ControlPlaneCode; message: string }> {
  if (!token) {
    return { ok: false, code: "AUTH_REQUIRED", message: "No bearer token was supplied." };
  }
  const audience = env.GOOGLE_JWT_AUDIENCE ?? null;
  if (!audience) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: "Google identity is not provisioned for this Worker (GOOGLE_JWT_AUDIENCE missing).",
    };
  }
  const result = await googleVerifier.verify(token, audience, OWNER_EMAIL);
  if (!result.ok) {
    return { ok: false, code: googleFailureToCode(result.reason), message: result.message };
  }
  for (const warning of result.warnings) {
    // A token lifetime far beyond the expected ~1 hour is logged,
    // never silently accepted.
    console.warn(JSON.stringify({ source: "control-plane", event: "google-token-warning", warning }));
  }
  return { ok: true, sub: result.sub, email: result.email };
}

/* ------------------------------------------------------------------ */
/* Session store — one Durable Object per session (F1).                */
/* The session row IS the revocation mechanism: a JWT alone cannot   */
/* be revoked, so every request checks the row is live and unrevoked. */
/* Storage uses the standard Durable Object storage API (get/put);    */
/* confirm it against Miniflare/a deployed Worker at deploy time —   */
/* the Worker has never run outside a bundle until Daniel deploys it.*/
/* ------------------------------------------------------------------ */

export interface SessionRow {
  sid: string;
  sub: string;
  jti: string;
  scope: string;
  /** Epoch seconds at which the session expires. */
  exp: number;
  /** Epoch milliseconds at which the row was created. */
  createdAtMs: number;
  revoked: boolean;
  /** Device label recorded at login (User-Agent, first 200 chars),
   *  surfaced in audit — not a fingerprint, not a secret. */
  device: string;
}

/** SessionStore Durable Object: create / get / revoke, keyed by sid.
 *  One object per session gives a single-threaded, single-writer
 *  authority for "is this session live?" — no race between a revoke
 *  write and a request read. */
export class SessionStore {
  private state: DurableObjectState;
  constructor(state: DurableObjectState) {
    this.state = state;
  }
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "POST" && url.pathname === "/create") {
      const row = (await request.json().catch(() => null)) as SessionRow | null;
      if (!row || typeof row.sid !== "string" || !row.sid || typeof row.sub !== "string" || !row.sub) {
        return Response.json({ ok: false, error: { code: "INVALID_REQUEST", message: "Invalid session row." } }, { status: 400 });
      }
      await this.state.storage.put(`session:${row.sid}`, row);
      return Response.json({ ok: true }, { status: 200 });
    }
    if (request.method === "GET" && url.pathname === "/get") {
      const sid = url.searchParams.get("sid") ?? "";
      if (!sid) {
        return Response.json({ ok: false, error: { code: "INVALID_REQUEST", message: "Missing sid." } }, { status: 400 });
      }
      const row = await this.state.storage.get<SessionRow>(`session:${sid}`);
      return Response.json({ ok: true, row: row ?? null }, { status: 200 });
    }
    if (request.method === "POST" && url.pathname === "/revoke") {
      const body = (await request.json().catch(() => null)) as { sid?: unknown; jti?: unknown } | null;
      const sid = typeof body?.sid === "string" ? body.sid : "";
      if (!sid) {
        return Response.json({ ok: false, error: { code: "INVALID_REQUEST", message: "Missing sid." } }, { status: 400 });
      }
      const row = await this.state.storage.get<SessionRow>(`session:${sid}`);
      if (!row) {
        return Response.json({ ok: true, revoked: false, message: "No such session." }, { status: 200 });
      }
      row.revoked = true;
      await this.state.storage.put(`session:${sid}`, row);
      return Response.json({ ok: true, revoked: true }, { status: 200 });
    }
    return Response.json({ ok: false, error: { code: "NOT_FOUND", message: "Unknown SessionStore route." } }, { status: 404 });
  }
}

function sessionStoreStub(env: Env, sid: string): DurableObjectStub {
  return env.SESSION_STORE.get(env.SESSION_STORE.idFromName(sid));
}

async function createSessionRow(env: Env, row: SessionRow): Promise<boolean> {
  const res = await sessionStoreStub(env, row.sid).fetch("https://session-store/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(row),
  });
  if (!res.ok) return false;
  const body = (await res.json().catch(() => null)) as { ok?: unknown } | null;
  return body?.ok === true;
}

async function getSessionRow(env: Env, sid: string): Promise<SessionRow | null> {
  const res = await sessionStoreStub(env, sid).fetch(
    `https://session-store/get?sid=${encodeURIComponent(sid)}`,
  );
  if (!res.ok) return null;
  const body = (await res.json().catch(() => null)) as { ok?: unknown; row?: unknown } | null;
  if (!body || body.ok !== true) return null;
  const row = body.row as SessionRow | null;
  return row && typeof row.sid === "string" ? row : null;
}

async function revokeSessionRow(env: Env, sid: string, jti: string): Promise<boolean> {
  const res = await sessionStoreStub(env, sid).fetch("https://session-store/revoke", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sid, jti }),
  });
  if (!res.ok) return false;
  const body = (await res.json().catch(() => null)) as { ok?: unknown } | null;
  return body?.ok === true;
}

/* ------------------------------------------------------------------ */
/* Session issuance (F1).                                              */
/* Second factor stays: a verified Google token alone never mints a  */
/* session. The app password is verified server-side by calling the   */
/* Netlify proxy's appLock.verify action (the single source of truth  */
/* for the password) before any session is minted. The password is    */
/* passed through and dropped — never stored, never logged.           */
/* ------------------------------------------------------------------ */

/**
 * Verify the app password against the Netlify proxy, server to
 * server. Fails closed on every path: unconfigured proxy URL,
 * unreachable proxy, or a non-ok answer all deny.
 */
async function verifyAppPasswordViaProxy(
  password: string,
  env: Env,
): Promise<{ ok: true } | { ok: false; code: ControlPlaneCode; message: string }> {
  if (!env.MTI6_PROXY_URL) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: "The proxy URL is not configured for this Worker (MTI6_PROXY_URL missing).",
    };
  }
  let res: Response;
  try {
    // 8-second timeout so a hung proxy cannot hang the mint; the
    // fetch continues in the background, but the mint denies.
    const timeout = new Promise<never>((_resolve, reject) => {
      setTimeout(() => reject(new Error('Proxy password check timed out.')), 8000);
    });
    res = await Promise.race([
      fetch(env.MTI6_PROXY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "appLock.verify", payload: { password } }),
      }),
      timeout,
    ]);
  } catch {
    return { ok: false, code: "UPSTREAM_ERROR", message: "The proxy could not be reached for the password check." };
  }
  const body = (await res.json().catch(() => null)) as { ok?: unknown; data?: { ok?: unknown } } | null;
  if (!body || body.ok !== true || body.data?.ok !== true) {
    return { ok: false, code: "AUTH_REQUIRED", message: "The app password did not pass." };
  }
  return { ok: true };
}

export interface MintResult {
  ok: true;
  sessionToken: string;
  sub: string;
  email: string;
  sessionId: string;
  expiresAt: string;
}

export type MintFailure = { ok: false; code: ControlPlaneCode; message: string };

/**
 * Mint a Control Plane session. Order: verify the Google token,
 * verify the app password (server-side, via the proxy), then mint
 * the short-lived session token and its server-side row. The Google
 * ID token and the password are never stored.
 */
export async function mintSession(
  googleIdToken: string,
  appPassword: string,
  request: Request,
  env: Env,
): Promise<MintResult | MintFailure> {
  if (typeof googleIdToken !== "string" || googleIdToken.length === 0) {
    return { ok: false, code: "AUTH_REQUIRED", message: "No Google ID token was supplied." };
  }
  if (typeof appPassword !== "string" || appPassword.length === 0 || appPassword.length > 1024) {
    return { ok: false, code: "INVALID_REQUEST", message: "The app password is missing or malformed." };
  }
  const google = await verifyGoogleJwt(googleIdToken, env);
  if (!google.ok) {
    return { ok: false, code: google.code, message: google.message };
  }
  const password = await verifyAppPasswordViaProxy(appPassword, env);
  if (!password.ok) {
    return { ok: false, code: password.code, message: password.message };
  }
  if (!env.MTI6_SESSION_SECRET) {
    return {
      ok: false,
      code: "NOT_CONFIGURED",
      message: "The session secret is not provisioned for this Worker (MTI6_SESSION_SECRET missing).",
    };
  }
  const nowMs = Date.now();
  const nowSeconds = Math.floor(nowMs / 1000);
  const sid = newSessionId();
  const jti = newTokenId();
  const row: SessionRow = {
    sid,
    sub: google.sub,
    jti,
    scope: "owner",
    exp: nowSeconds + SESSION_TOKEN_LIFETIME_SECONDS,
    createdAtMs: nowMs,
    revoked: false,
    device: (request.headers.get("User-Agent") ?? "unknown").slice(0, 200),
  };
  const stored = await createSessionRow(env, row);
  if (!stored) {
    return { ok: false, code: "UPSTREAM_ERROR", message: "The session row could not be stored." };
  }
  const sessionToken = await mintSessionToken(env.MTI6_SESSION_SECRET, {
    sub: google.sub,
    sid,
    jti,
    scope: "owner",
    lifetimeSeconds: SESSION_TOKEN_LIFETIME_SECONDS,
    nowMs,
  });
  return {
    ok: true,
    sessionToken,
    sub: google.sub,
    email: google.email,
    sessionId: sid,
    expiresAt: new Date(row.exp * 1000).toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/* Auth gate seam (F1).                                                */
/* The gate now verifies the CONTROL PLANE session token (not the     */
/* Google token — that is verified once, at mint time). Every         */
/* request checks the token's signature + claims AND the session row  */
/* (live, unrevoked). While enforcement is OFF the gate computes the  */
/* would-be verdict, logs it (shadow / observe), and allows anyway.   */
/* ------------------------------------------------------------------ */

/** F1: enforcement stays OFF. This flag is flipped only in a later
 *  package, per route, after the shadow exit criterion is met in
 *  real use — and only on Daniel's decision. */
export const CONTROL_PLANE_AUTH_ENFORCED = false;

/** Per-route enforcement set — the Phase 3 mechanism. Empty in F1:
 *  no route enforces yet. Routes are added here only by the flip
 *  package, one low-risk route at a time, each independently
 *  reversible.
 *
 *  R1 hardening exception: every ledger.* route ALWAYS requires a
 *  valid owner session, regardless of the global gate. The Ledger
 *  is the canonical record; a write that merely self-asserts
 *  ownerAuthorized must never reach it unauthenticated. This does
 *  not flip CONTROL_PLANE_AUTH_ENFORCED and does not change any
 *  non-ledger route, which stays shadow/observe while OFF. */
const ENFORCED_ROUTES: ReadonlySet<string> = new Set<string>([]);

export interface AuthGateResult {
  enforced: boolean;
  allowed: boolean;
  sub: string | null;
  sessionId: string | null;
  /** True when an Authorization bearer header was present. */
  authPresent: boolean;
  /** The verdict enforcement WOULD give (shadow). True means this
   *  request would be denied once enforced. */
  wouldDeny: boolean;
  wouldDenyReason: string | null;
  code?: ControlPlaneCode;
}

export async function requireControlPlaneAuth(
  request: Request,
  env: Env,
  action = "",
): Promise<AuthGateResult> {
  const enforceThisRoute =
    CONTROL_PLANE_AUTH_ENFORCED || ENFORCED_ROUTES.has(action) || action.startsWith("ledger.");
  const auth = request.headers.get("Authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice("Bearer ".length) : "";
  const noToken: AuthGateResult = {
    enforced: enforceThisRoute,
    allowed: !enforceThisRoute,
    sub: null,
    sessionId: null,
    authPresent: false,
    wouldDeny: enforceThisRoute,
    wouldDenyReason: enforceThisRoute ? "No bearer token was supplied." : null,
    ...(enforceThisRoute ? { code: "AUTH_REQUIRED" as ControlPlaneCode } : {}),
  };
  if (!token) return noToken;
  if (!env.MTI6_SESSION_SECRET) {
    return {
      enforced: enforceThisRoute,
      allowed: !enforceThisRoute,
      sub: null,
      sessionId: null,
      authPresent: true,
      wouldDeny: true,
      wouldDenyReason: "The session secret is not provisioned (MTI6_SESSION_SECRET missing).",
      ...(enforceThisRoute ? { code: "NOT_CONFIGURED" as ControlPlaneCode } : {}),
    };
  }
  const verified = await verifySessionToken(token, env.MTI6_SESSION_SECRET);
  if (!verified.ok) {
    return {
      enforced: enforceThisRoute,
      allowed: !enforceThisRoute,
      sub: null,
      sessionId: null,
      authPresent: true,
      wouldDeny: true,
      wouldDenyReason: verified.message,
      ...(enforceThisRoute ? { code: "AUTH_REQUIRED" as ControlPlaneCode } : {}),
    };
  }
  // Signature + claims pass — now the session row decides. A JWT
  // alone cannot be revoked; a missing, revoked, or expired row
  // denies even when the signature is valid.
  const row = await getSessionRow(env, verified.claims.sid);
  if (!row) {
    return {
      enforced: enforceThisRoute,
      allowed: !enforceThisRoute,
      sub: null,
      sessionId: null,
      authPresent: true,
      wouldDeny: true,
      wouldDenyReason: "No session row exists for this token.",
      ...(enforceThisRoute ? { code: "AUTH_REQUIRED" as ControlPlaneCode } : {}),
    };
  }
  if (row.revoked) {
    return {
      enforced: enforceThisRoute,
      allowed: !enforceThisRoute,
      sub: null,
      sessionId: null,
      authPresent: true,
      wouldDeny: true,
      wouldDenyReason: "The session has been revoked.",
      ...(enforceThisRoute ? { code: "AUTH_REQUIRED" as ControlPlaneCode } : {}),
    };
  }
  if (row.exp * 1000 <= Date.now()) {
    return {
      enforced: enforceThisRoute,
      allowed: !enforceThisRoute,
      sub: null,
      sessionId: null,
      authPresent: true,
      wouldDeny: true,
      wouldDenyReason: "The session has expired.",
      ...(enforceThisRoute ? { code: "AUTH_REQUIRED" as ControlPlaneCode } : {}),
    };
  }
  if (row.jti !== verified.claims.jti || row.sub !== verified.claims.sub) {
    return {
      enforced: enforceThisRoute,
      allowed: !enforceThisRoute,
      sub: null,
      sessionId: null,
      authPresent: true,
      wouldDeny: true,
      wouldDenyReason: "The session token does not match its session row.",
      ...(enforceThisRoute ? { code: "AUTH_REQUIRED" as ControlPlaneCode } : {}),
    };
  }
  return {
    enforced: enforceThisRoute,
    allowed: true,
    sub: verified.claims.sub,
    sessionId: verified.claims.sid,
    authPresent: true,
    wouldDeny: false,
    wouldDenyReason: null,
  };
}

/* ------------------------------------------------------------------ */
/* Durable Objects — WorkLedger implemented in F4 (W4); ResourceState */
/* / AuditTrail stay schema-only until their stages (F2/F3 server     */
/* half). SessionStore above is the F1 exception: it is implemented,  */
/* because F1 needs the session row to exist.                         */
/* ------------------------------------------------------------------ */

/**
 * The single canonical Work Ledger object. The Worker addresses it
 * by the fixed name 'singleton' — one object, one store, not one
 * object per mission (per-mission objects would fragment the joins
 * the Ledger exists to provide).
 *
 * The DO speaks only to the Control Plane Worker: Durable Objects
 * are reachable only through bindings, and every route additionally
 * requires the internal caller header the Worker sets. A direct
 * browser call can never reach this object.
 *
 * Storage: the DO's SQLite-backed storage API, keyed on workId with
 * Mission Control indexes, append-only history rows, and
 * optimistic-concurrency versions (see src/work-ledger-store.ts).
 * The F3 server-side AuditTrail store has NOT landed, so the
 * Ledger's chain status is LEGACY until it does (MAP §7.4) — the
 * DO never labels its own chain VALID.
 */
export class WorkLedger {
  private state: DurableObjectState;
  private store: WorkLedgerStore;
  constructor(state: DurableObjectState) {
    this.state = state;
    // DurableObjectStorage satisfies the LedgerStorage surface
    // (get/put/delete/list) — the same store class the Node tests
    // run over an in-memory Map.
    this.store = new WorkLedgerStore(state.storage);
  }

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('x-mti6-internal') !== 'control-plane') {
      return Response.json(
        { ok: false, error: { code: 'AUTH_REQUIRED', message: 'The Work Ledger accepts writes only from the Control Plane Worker.' } },
        { status: 401 },
      );
    }
    const body = (await request.json().catch(() => null)) as {
      op?: unknown;
      input?: unknown;
      check?: unknown;
      workId?: unknown;
      expectedVersion?: unknown;
      patch?: unknown;
      note?: unknown;
      req?: unknown;
      view?: unknown;
      params?: unknown;
      cadence?: unknown;
      exportedBy?: unknown;
      reason?: unknown;
      nowMs?: unknown;
    } | null;
    if (!body || typeof body.op !== 'string') {
      return Response.json({ ok: false, error: { code: 'INVALID_REQUEST', message: 'Missing op.' } }, { status: 400 });
    }
    const check = body.check as LedgerWriteCheck;
    try {
      switch (body.op) {
        case 'create': {
          const result = await this.store.create(body.input as CreateWorkItemInput, check);
          return Response.json({ ok: result.ok, item: result.item, refusal: result.refusal, shadow: result.shadow }, { status: result.ok ? 200 : 403 });
        }
        case 'get': {
          const item = await this.store.get(String(body.workId ?? ''));
          if (!item) {
            return Response.json({ ok: false, error: { code: 'NOT_FOUND', message: `No Work Item ${String(body.workId ?? '')}.` } }, { status: 404 });
          }
          return Response.json({ ok: true, item }, { status: 200 });
        }
        case 'list': {
          const items = await this.store.listAll();
          return Response.json({ ok: true, items }, { status: 200 });
        }
        case 'update': {
          const result = await this.store.update(
            String(body.workId ?? ''),
            Number(body.expectedVersion),
            (body.patch ?? {}) as Partial<WorkItem>,
            String(body.note ?? ''),
            check,
          );
          return Response.json({ ok: result.ok, item: result.item, refusal: result.refusal, shadow: result.shadow }, { status: result.ok ? 200 : 403 });
        }
        case 'transition': {
          const result = await this.store.transition(
            String(body.workId ?? ''),
            body.req as TransitionRequest,
            check,
          );
          return Response.json(
            { ok: result.ok, item: result.item, refusal: result.refusal, shadow: result.shadow, dispatch: result.dispatch },
            { status: result.ok ? 200 : 403 },
          );
        }
        case 'view': {
          const items = await this.store.queryView(
            body.view as LedgerView,
            (body.params ?? {}) as Record<string, unknown>,
          );
          return Response.json({ ok: true, items }, { status: 200 });
        }
        case 'verify-chain': {
          const verification = await this.store.verifyChain();
          return Response.json({ ok: true, verification }, { status: 200 });
        }
        case 'mark-starved': {
          const marked = await this.store.markStarved(
            typeof body.nowMs === 'number' ? body.nowMs : Date.now(),
          );
          return Response.json({ ok: true, marked }, { status: 200 });
        }
        case 'export': {
          const doc = await exportLedger(this.store, {
            cadence: (body.cadence as 'daily' | 'milestone' | 'pre-migration') ?? 'daily',
            exportedBy: String(body.exportedBy ?? 'control-plane'),
            reason: String(body.reason ?? ''),
          });
          return Response.json({ ok: true, export: doc }, { status: 200 });
        }
        case 'shadow': {
          const shadow = await this.store.listShadow();
          return Response.json({ ok: true, shadow }, { status: 200 });
        }
        default:
          return Response.json({ ok: false, error: { code: 'UNSUPPORTED_ACTION', message: `Unknown WorkLedger op: ${body.op}.` } }, { status: 400 });
      }
    } catch (err) {
      return Response.json(
        { ok: false, error: { code: 'UPSTREAM_ERROR', message: err instanceof Error ? err.message : 'Work Ledger error.' } },
        { status: 500 },
      );
    }
  }
}

/** Resource State (quota / provider-state store behind the P3 engine). */
export class ResourceState {
  private state: DurableObjectState;
  constructor(state: DurableObjectState) {
    this.state = state;
  }
  async fetch(request: Request): Promise<Response> {
    // Schema note (P1): per-provider usage ledgers keyed by provider
    // id + calendar window; the dashboard is authoritative and this
    // store is this-plane counts only. No enforcement logic in P1.
    return Response.json({ ok: false, error: { code: "NOT_CONFIGURED", message: "Resource State logic ships with the quota packages." } }, { status: 503 });
  }
}

/** Audit Trail (append-only decision / access record). */
export class AuditTrail {
  private state: DurableObjectState;
  constructor(state: DurableObjectState) {
    this.state = state;
  }
  async fetch(request: Request): Promise<Response> {
    // Schema note (P1): append-only rows (actor, action, decision,
    // timestamp, provenance). History is never deleted.
    return Response.json({ ok: false, error: { code: "NOT_CONFIGURED", message: "Audit Trail logic ships with the enforcement package." } }, { status: 503 });
  }
}

/* ------------------------------------------------------------------ */
/* Worker entry: JWT gate → capability routing → quota routing →       */
/* provider proxying (the last two steps are stubs in P1/F1).         */
/* Auth ceremony endpoints (auth.mint / auth.revoke / auth.status)    */
/* run before the gate would block them — gating the login itself    */
/* would be circular.                                                  */
/* ------------------------------------------------------------------ */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/* ------------------------------------------------------------------ */
/* F4 — Ledger routes.                                                 */
/* The actor on a Ledger write is the F1 session (gate.sub — the     */
/* owner): R1 hardening denies unauthenticated ledger.* calls at     */
/* the gate before they reach here. STAR does not call                */
/* the Control Plane yet (it still posts to /api/mti6); when it       */
/* does, its calls will carry a STAR actor through this same seam.    */
/* ------------------------------------------------------------------ */

function workLedgerStub(env: Env): DurableObjectStub {
  return env.WORK_LEDGER.get(env.WORK_LEDGER.idFromName("singleton"));
}

async function callWorkLedger(
  env: Env,
  op: string,
  fields: Record<string, unknown>,
): Promise<{ status: number; body: Record<string, unknown> }> {
  const res = await workLedgerStub(env).fetch("https://work-ledger/", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-mti6-internal": "control-plane" },
    body: JSON.stringify({ op, ...fields }),
  });
  const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  return { status: res.status, body: body ?? { ok: false, error: { code: "UPSTREAM_ERROR", message: "No response from the Work Ledger." } } };
}

async function handleLedgerAction(
  action: string,
  body: Record<string, unknown>,
  gate: AuthGateResult,
  env: Env,
): Promise<Response> {
  const payload = isRecord(body.payload) ? body.payload : {};
  // ownerAuthorized is a CLAIM recorded in the shadow log: the app
  // must set it only when Daniel explicitly authorized that
  // specific write in his own chat turn. It is never taken on
  // trust, and it never grants anything on its own.
  const ownerAuthorized = payload.ownerAuthorized === true;
  const check: LedgerWriteCheck = {
    actorKind: gate.sub ? "owner" : "screen",
    actorId: gate.sub ?? "unauthenticated-cockpit",
    action: "create",
    workId: null,
    scopeId: typeof payload.scopeId === "string" ? payload.scopeId : null,
    ownerAuthorized,
  };
  const op = action.slice("ledger.".length);
  const knownOps = [
    "create",
    "get",
    "list",
    "update",
    "transition",
    "view",
    "verify-chain",
    "mark-starved",
    "export",
    "shadow",
  ];
  if (!knownOps.includes(op)) {
    return fail("UNSUPPORTED_ACTION", `Unknown Ledger action: ${action}.`, 400);
  }
  const { status, body: result } = await callWorkLedger(env, op, { ...payload, check });
  if (op === "transition" && result.ok === true) {
    // Dispatch (QUEUED → ACTIVE) produces a WORKER_JOBS queue
    // message carrying only workId, version, and scope ref — never
    // the Work Item body, never a credential (MAP §3.4). The queue
    // consumer is empty in P1 (a build on top of the Ledger, not
    // inside it). A queue failure does not fail the write — the
    // write landed; the dispatch is reported as unqueued.
    const dispatch = result.dispatch as { workId?: unknown; version?: unknown; scopeRef?: unknown } | null;
    let dispatchQueued = false;
    if (dispatch && typeof dispatch.workId === "string") {
      try {
        await env.WORKER_JOBS.send({
          kind: "ledger-dispatch",
          workId: dispatch.workId,
          version: dispatch.version,
          scopeRef: dispatch.scopeRef ?? null,
        });
        dispatchQueued = true;
      } catch {
        dispatchQueued = false;
      }
    }
    return envelope({ ...result, dispatchQueued });
  }
  return Response.json(
    {
      ok: result.ok === true,
      source: "control-plane",
      timestamp: new Date().toISOString(),
      data: result,
    },
    { status },
  );
}

async function handleControlPlaneRequest(request: Request, env: Env): Promise<Response> {
    if (request.method !== "POST") {
      return fail("INVALID_REQUEST", "POST required.", 405);
    }
    const body = (await request.json().catch(() => null)) as unknown;
    if (!isRecord(body)) {
      return fail("INVALID_REQUEST", "Request body must be a JSON object.", 400);
    }
    const action = typeof body.action === "string" ? body.action : "";

    // Auth ceremony — the login itself cannot be gated.
    if (action === "auth.mint") {
      const payload = isRecord(body.payload) ? body.payload : {};
      const idToken = typeof payload.idToken === "string" ? payload.idToken : "";
      const appPassword = typeof payload.appPassword === "string" ? payload.appPassword : "";
      const minted = await mintSession(idToken, appPassword, request, env);
      if (!minted.ok) {
        const status = minted.code === "NOT_CONFIGURED" ? 503 : minted.code === "INVALID_REQUEST" ? 400 : 401;
        return fail(minted.code, minted.message, status);
      }
      return envelope({
        sessionToken: minted.sessionToken,
        sub: minted.sub,
        email: minted.email,
        sessionId: minted.sessionId,
        expiresAt: minted.expiresAt,
      });
    }
    if (action === "auth.revoke" || action === "auth.status") {
      const gate = await requireControlPlaneAuth(request, env, action);
      if (action === "auth.revoke") {
        if (!gate.sub || !gate.sessionId) {
          return fail("AUTH_REQUIRED", "No live session to revoke.", 401);
        }
        const revoked = await revokeSessionRow(env, gate.sessionId, "");
        return envelope({ revoked, sessionId: gate.sessionId });
      }
      return envelope({
        authenticated: gate.sub !== null,
        sub: gate.sub,
        sessionId: gate.sessionId,
        authEnforced: gate.enforced,
        wouldDeny: gate.wouldDeny,
        wouldDenyReason: gate.wouldDenyReason,
      });
    }

    const gate = await requireControlPlaneAuth(request, env, action);
    if (!gate.enforced) {
      // Shadow / observe (F1 Phase 2): compute the would-be verdict,
      // log it, allow anyway. Never log a token value.
      console.log(
        JSON.stringify({
          source: "control-plane",
          shadow: true,
          action: action || "(none)",
          authPresent: gate.authPresent,
          wouldDeny: gate.wouldDeny,
          wouldDenyReason: gate.wouldDenyReason,
        }),
      );
    }
    if (!gate.allowed) {
      return fail(gate.code ?? "AUTH_REQUIRED", "Control Plane authentication failed.", 401);
    }

    // F4 — Work Ledger routes (W4). All Ledger traffic passes this
    // gate; the browser never holds a Durable Object binding and
    // never calls WORK_LEDGER directly. R1 hardening: ledger.*
    // always requires a valid owner session (see ENFORCED_ROUTES
    // note), even while the global gate stays OFF — an
    // unauthenticated caller is denied above before reaching here,
    // so a self-asserted ownerAuthorized claim alone grants
    // nothing. Inside the store, the Ledger's own permission
    // evaluation still runs in shadow / observe mode.
    if (action.startsWith("ledger.")) {
      return handleLedgerAction(action, body, gate, env);
    }

    // F1 stops here: capability routing, quota routing and provider
    // proxying re-host the Netlify allowlist in a later package, once
    // the Worker is deployed and the gate is enforced and tested.
    // Until then the Netlify proxy remains the only gateway.
    return Response.json(
      {
        ok: true,
        source: "control-plane",
        timestamp: new Date().toISOString(),
        data: {
          controlPlane: "scaffolding-only",
          authEnforced: gate.enforced,
          authPresent: gate.authPresent,
          wouldDeny: gate.wouldDeny,
          note: "F1: identity implemented (Google JWT verification + sessions). F4: Work Ledger implemented (ledger.* routes). No provider is wired; the Netlify proxy remains the gateway.",
        },
      },
      { status: 200 },
    );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === "OPTIONS") {
      const headers = corsHeaders(request);
      if (!headers) return fail("AUTH_REQUIRED", "Origin not allowed.", 403);
      return new Response(null, { status: 204, headers });
    }
    return withCors(await handleControlPlaneRequest(request, env), request);
  },

  /** Queues consumer stub (WORKER_JOBS) — no jobs are produced or consumed in P1. */
  async queue(batch: MessageBatch, env: Env): Promise<void> {
    // Intentionally empty in P1: the queue exists so the binding is
    // real; job shapes and the consumer land with the worker runtime
    // packages, which are out of P1 scope.
    void batch;
    void env;
  },
};
