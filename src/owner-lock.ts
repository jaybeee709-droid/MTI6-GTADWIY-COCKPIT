/* Owner lock (v248 part 1) — the shippable gate for the whole app.
 *
 * TWO requirements, BOTH needed (owner clarification 2026-11-25):
 *   (1) the device itself is signed in to the owner's Google account,
 *       jaybeee709@gmail.com — checked against exactly that address;
 *   (2) landing on the app page requires the FRESH APP PASSWORD.
 * Not the owner's Google password. No device runs the app without both.
 *
 * F1 (Identity), 2026-12-07: the Google half is now cryptographically
 * verified (RS256 signature against the Google JWKS, issuer/audience/
 * expiry, owner check — src/identity/verify-google-jwt.ts) instead of
 * base64-decoding the payload and trusting it. The verified Google
 * token is held in memory only, for the Control Plane mint step, and
 * never stored. When a Control Plane is configured
 * (VITE_MTI6_CONTROL_PLANE_URL), the unlock is bound to the live
 * Control Plane session token (30 minutes, in memory only — never
 * localStorage/sessionStorage); the sessionStorage flag below is then
 * only a legacy marker. While no Control Plane is configured (Worker
 * not deployed), the flag is still the unlock signal — today's
 * behavior, preserved, with the Google half now verified.
 *
 * Storage discipline: the session token lives in JavaScript memory
 * ONLY. The password, its hash, and the Google token are NEVER stored
 * anywhere on the client — the password is sent for server-side
 * checks and then dropped, and the Google ID token is verified and
 * dropped (held in memory only until the mint step completes).
 *
 * States: LOCK_NOT_SET_UP (no hash configured server-side), LOCKED
 * (hash configured, not yet unlocked this session), UNLOCKED.
 * The client never decides "configured" on its own: appLock.status
 * on the proxy is the authority. If the gateway cannot be reached,
 * the lock FAILS CLOSED — the app stays behind the lock screen with
 * an honest "could not be checked" message, never open by default.
 */

import { createGoogleJwtVerifier, OWNER_EMAIL } from './identity/verify-google-jwt';
import {
  clearSessionToken,
  getSessionToken,
  sessionTokenLive,
  setSessionToken,
} from './identity/session';

export { OWNER_EMAIL };

/** sessionStorage key for the per-tab unlocked flag. Tab-close clears it.
 *  F1: a legacy marker only. While no Control Plane is configured it
 *  is the unlock signal; once one is configured, only a live session
 *  token unlocks (see sessionUnlocked). */
const UNLOCK_SESSION_KEY = 'mti6_owner_lock_unlocked';

export type LockState = 'checking' | 'not-set-up' | 'locked' | 'unlocked';

export interface LockStatusResult {
  state: LockState;
  /** true when the server reports a lock hash is set; null when the
   *  gateway could not be reached and configured-ness is unknown. */
  configured: boolean | null;
  /** true when the gateway could not be reached at all. */
  unreachable: boolean;
}

/** The Google OAuth client ID, baked at build time from
 *  VITE_MTI6_GOOGLE_CLIENT_ID (Netlify env, redeploy to take effect).
 *  Null when it was never set — the Google step then reports
 *  "not set up yet" honestly instead of inventing a client ID. */
export function googleClientId(): string | null {
  const env = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env;
  const v = env?.VITE_MTI6_GOOGLE_CLIENT_ID;
  if (typeof v !== 'string') return null;
  const trimmed = v.trim();
  // A whitespace/control-bearing client id is a misconfiguration,
  // not a client id: report not-set-up (lock stays closed) rather
  // than handing GIS a value it will reject opaquely.
  return trimmed.length > 0 && trimmed.length <= 512 && !/[\s\x00-\x1f\x7f]/.test(trimmed)
    ? trimmed
    : null;
}

interface GatewayEnvelope {
  ok?: boolean;
  data?: unknown;
  error?: { code?: string; message?: string };
}

/** A gateway call that never answers must not leave the app on
 *  "Checking the owner lock…" forever — that is neither locked
 *  nor open and offers no retry. After this long the call is
 *  abandoned and the caller fails closed (status: locked +
 *  unreachable; password check: false). */
export const GATEWAY_TIMEOUT_MS = 10_000;

async function gateway(action: string, payload: unknown): Promise<unknown> {
  if (typeof fetch !== 'function') {
    throw new Error('No fetch in this environment.');
  }
  const controller =
    typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => controller.abort(), GATEWAY_TIMEOUT_MS)
    : null;
  try {
    const res = await fetch('/api/mti6', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
      ...(controller ? { signal: controller.signal } : {}),
    });
    const env = (await res.json().catch(() => null)) as GatewayEnvelope | null;
    // Wave9 + Wave7 union, strictest fail-closed: HTTP status and
    // envelope shape are both authority, inside the Wave7 timeout
    // above. A 500 carrying `{ok:true,data:{configured:false}}`, a
    // truthy non-boolean `ok`, a missing/array/non-object `data`,
    // or an unknown HTTP status previously could read as a
    // successful status answer and report the lock not-set-up
    // (app open). Any doubt throws here; callers fail closed
    // (status: locked + configured unknown, never not-set-up;
    // password check: false).
    if (
      res.ok !== true ||
      !env ||
      env.ok !== true ||
      !env.data ||
      typeof env.data !== 'object' ||
      Array.isArray(env.data)
    ) {
      // Server-answered failure: preserve its message, as before,
      // but only a bounded string — a malformed message field
      // falls back to the generic failure.
      const message = env?.error?.message;
      throw Object.assign(
        new Error(
          typeof message === 'string' && message.length > 0 && message.length <= 512
            ? message
            : 'The gateway request failed.',
        ),
        { gatewayAnswered: true },
      );
    }
    return env.data;
  } catch (e) {
    if ((e as { gatewayAnswered?: boolean } | null)?.gatewayAnswered) throw e;
    throw new Error('The gateway could not be reached.');
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

/** The Control Plane Worker URL (direct fetch, not via the proxy),
 *  from VITE_MTI6_CONTROL_PLANE_URL. Null when it was never set —
 *  the Worker is not deployed yet, and the ceremony proceeds on the
 *  legacy path (proxy password check + in-browser-verified Google
 *  token) with the session binding pending deployment. */
type ControlPlaneConfig =
  | { state: 'not-configured'; url: null }
  | { state: 'valid'; url: string }
  | { state: 'invalid'; url: null };

/** Wave9: distinguish "no Control Plane configured" (legacy path)
 *  from "configured but invalid" (fail closed). The mint step
 *  sends the Google ID token + app password to this URL, so only
 *  an https URL (or http on loopback for local development), with
 *  no embedded credentials, query, or fragment, is acceptable. An
 *  invalid value must never silently degrade to the legacy
 *  flag-only unlock. */
function controlPlaneConfig(): ControlPlaneConfig {
  const env = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env;
  const raw = env?.VITE_MTI6_CONTROL_PLANE_URL;
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return { state: 'not-configured', url: null };
  }
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return { state: 'invalid', url: null };
  }
  const loopback =
    url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]';
  if (
    (url.protocol !== 'https:' && !(url.protocol === 'http:' && loopback)) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    return { state: 'invalid', url: null };
  }
  return { state: 'valid', url: url.href.replace(/\/+$/, '') };
}

export function controlPlaneUrl(): string | null {
  return controlPlaneConfig().url;
}

/** The verified Google ID token, held in memory only for the mint
 *  step. Set by verifyGoogleIdToken, cleared by lockNow and after a
 *  mint attempt. Never stored anywhere. */
let verifiedGoogleToken: { credential: string; sub: string; email: string } | null = null;

function sessionUnlocked(): boolean {
  // A live Control Plane session binds the unlock. While no Control
  // Plane is configured (Worker not deployed), the legacy per-tab
  // flag is the unlock signal — today's behavior, preserved, with
  // the Google half now cryptographically verified. Once a Control
  // Plane URL is configured, the flag alone no longer unlocks: only
  // a live session does (a stale flag after a session expiry must
  // not reopen the app).
  if (sessionTokenLive()) return true;
  // Configured-but-invalid also fails closed: only a genuinely
  // absent Control Plane URL leaves the legacy flag as signal.
  if (controlPlaneConfig().state !== 'not-configured') return false;
  try {
    return sessionStorage.getItem(UNLOCK_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

/** Ask the proxy whether a lock hash is configured, and whether this
 *  tab already unlocked this session. Never throws: an unreachable
 *  gateway resolves to LOCKED + unreachable (fail closed). */
export async function checkLockStatus(): Promise<LockStatusResult> {
  let configured: boolean;
  try {
    const data = (await gateway('appLock.status', {})) as {
      configured?: unknown;
    } | null;
    // Wave9 fail-closed: only an explicit boolean is an answer.
    // A malformed status body (missing/string/numeric configured)
    // previously read as configured=false → 'not-set-up' → app
    // open. Unknown is locked, never open.
    if (!data || typeof data.configured !== 'boolean') {
      return { state: 'locked', configured: null, unreachable: true };
    }
    configured = data.configured;
  } catch {
    return { state: 'locked', configured: null, unreachable: true };
  }
  if (!configured) {
    return { state: 'not-set-up', configured: false, unreachable: false };
  }
  return {
    state: sessionUnlocked() ? 'unlocked' : 'locked',
    configured: true,
    unreachable: false,
  };
}

export interface OwnerLockPanelView {
  badge: 'CHECKING…' | 'UNLOCKED THIS SESSION' | 'LOCKED' | 'NOT SET UP YET' | 'UNKNOWN — COULD NOT CHECK';
  /** What is actually known about the app password. 'unknown' is
   *  NOT 'not-set': when the gateway cannot be reached (or the
   *  check has not finished) the panel must not claim the
   *  password is unset or that the app opens as today — the app
   *  is in fact staying locked (fail closed). */
  passwordStatus: 'checking' | 'unknown' | 'set' | 'not-set';
  /** Both halves configured: the lock can actually be satisfied. */
  lockEngaged: boolean;
  /** Setup steps are only honest once configured-ness is known. */
  showSetup: boolean;
  /** The labelled Google test only exists when Google is ready
   *  AND the password is known to be unset. */
  showGoogleTest: boolean;
}

/** Pure view derivation for Settings > Owner lock, so the
 *  checking / unreachable states can never render as "not set
 *  up" (the defect this replaces: configured=null fell through
 *  to passwordSet=false and the panel announced "app password
 *  not set — until then the app opens as today" while the app
 *  was staying locked). */
export function ownerLockPanelView(input: {
  state: LockState;
  configured: boolean | null;
  unreachable: boolean;
  googleReady: boolean;
}): OwnerLockPanelView {
  const { state, configured, unreachable, googleReady } = input;
  const passwordStatus: OwnerLockPanelView['passwordStatus'] =
    state === 'checking'
      ? 'checking'
      : unreachable || configured === null
        ? 'unknown'
        : configured
          ? 'set'
          : 'not-set';
  const known = passwordStatus === 'set' || passwordStatus === 'not-set';
  return {
    badge:
      passwordStatus === 'checking'
        ? 'CHECKING…'
        : passwordStatus === 'unknown'
          ? 'UNKNOWN — COULD NOT CHECK'
          : state === 'unlocked'
            ? 'UNLOCKED THIS SESSION'
            : state === 'locked'
              ? 'LOCKED'
              : 'NOT SET UP YET',
    passwordStatus,
    lockEngaged: passwordStatus === 'set' && googleReady,
    showSetup: known && !(passwordStatus === 'set' && googleReady),
    showGoogleTest: googleReady && passwordStatus === 'not-set',
  };
}

/** One server-side password check. Returns true only when the proxy
 *  answers { ok: true }. The password is sent for this single check
 *  and never stored; a failed check returns false with no reason
 *  (the proxy never says which part failed). */
export async function verifyPassword(password: string): Promise<boolean> {
  // Length cap mirrors the gateway's appLock.verify validation.
  if (typeof password !== 'string' || password.length === 0 || password.length > 1024) return false;
  try {
    const data = (await gateway('appLock.verify', { password })) as {
      ok?: unknown; sessionToken?: unknown; sessionExpiresAtMs?: unknown;
    } | null;
    if (data?.ok !== true) return false;
    // Lane C: hold the minted owner session in memory only (never
    // storage) so gateway owner writes/status can verify Daniel.
    if (typeof data.sessionToken === 'string' &&
        typeof data.sessionExpiresAtMs === 'number') {
      setSessionToken({ token: data.sessionToken, sessionId: 'owner-lock',
        sub: 'owner', expiresAtMs: data.sessionExpiresAtMs });
    }
    return true;
  } catch {
    return false;
  }
}

/** The Google step: the signed-in account's email must be exactly
 *  the owner's address. Case-insensitive compare only because Gmail
 *  addresses are case-insensitive; the value itself is exact. */
export function verifyGoogleEmail(email: string | null | undefined): boolean {
  return (
    typeof email === 'string' && email.trim().toLowerCase() === OWNER_EMAIL
  );
}

/** Mark this tab unlocked for the rest of the session. Call ONLY
 *  after BOTH the Google step and the password step have passed —
 *  and, when a Control Plane is configured, only after the session
 *  was minted (mintControlPlaneSession). Sets the legacy per-tab
 *  marker; the live session token (when minted) is the binding
 *  authority and is what sessionUnlocked() consults first. */
export function markUnlocked(): void {
  // Wave9 defense in depth: when a Control Plane is configured
  // (valid or invalid), the legacy flag is set only alongside a
  // live minted session — a caller that reaches here after a
  // failed/absent mint must not leave an unlock marker behind.
  if (controlPlaneConfig().state !== 'not-configured' && !sessionTokenLive()) return;
  try {
    sessionStorage.setItem(UNLOCK_SESSION_KEY, '1');
  } catch {
    /* storage unavailable — the tab simply stays locked */
  }
}

/** Re-lock this tab immediately (Settings > Devices "Lock now").
 *  Drops the in-memory session and the verified Google token first —
 *  the tab is locked even if the server-side revoke never lands
 *  (the 30-minute session expires on its own). The revoke is a
 *  best-effort call that never blocks the local lock. */
export function lockNow(): void {
  const token = getSessionToken();
  clearSessionToken();
  verifiedGoogleToken = null;
  const cpUrl = controlPlaneUrl();
  if (token && cpUrl) {
    void fetch(cpUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: 'auth.revoke', payload: {} }),
    }).catch(() => undefined);
  }
  try {
    sessionStorage.removeItem(UNLOCK_SESSION_KEY);
  } catch {
    /* nothing to clear */
  }
}

export interface MintSessionResult {
  ok: boolean;
  /** 'CONTROL_PLANE_NOT_CONFIGURED' means no Worker URL is set — the
   *  ceremony proceeds on the legacy path. Any other reason means
   *  the Control Plane IS configured and minting failed: the caller
   *  must fail closed (stay locked). */
  reason: string | null;
  expiresAt?: string;
}

/** Mint a Control Plane session for the verified Google token + the
 *  app password. The Worker verifies both server-side (Google token
 *  against the JWKS; password via the Netlify proxy) before minting.
 *  The session token is held in memory only. Returns
 *  CONTROL_PLANE_NOT_CONFIGURED when no Worker URL is set — the
 *  caller then proceeds on the legacy path. */
export async function mintControlPlaneSession(
  password: string,
): Promise<MintSessionResult> {
  const config = controlPlaneConfig();
  if (config.state === 'not-configured') {
    return { ok: false, reason: 'CONTROL_PLANE_NOT_CONFIGURED' };
  }
  // Configured-but-invalid is NOT the legacy path: fail closed.
  if (config.state === 'invalid') {
    verifiedGoogleToken = null;
    return { ok: false, reason: 'CONTROL_PLANE_URL_INVALID' };
  }
  if (!verifiedGoogleToken) return { ok: false, reason: 'NO_GOOGLE_TOKEN' };
  if (typeof password !== 'string' || password.length === 0 || password.length > 1024) {
    verifiedGoogleToken = null;
    return { ok: false, reason: 'MINT_FAILED' };
  }
  const expectedSub = verifiedGoogleToken.sub;
  let res: Response;
  const mintController = typeof AbortController === 'function' ? new AbortController() : null;
  const mintTimer = mintController ? setTimeout(() => mintController.abort(), GATEWAY_TIMEOUT_MS) : null;
  try {
    res = await fetch(config.url, {
      method: 'POST',
      ...(mintController ? { signal: mintController.signal } : {}),
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'auth.mint',
        payload: { idToken: verifiedGoogleToken.credential, appPassword: password },
      }),
    });
  } catch {
    // The verified Google token is single-ceremony: cleared after
    // any mint attempt, as the header promises, so a stale token
    // cannot be replayed into a later ceremony.
    verifiedGoogleToken = null;
    return { ok: false, reason: 'CONTROL_PLANE_UNREACHABLE' };
  } finally {
    if (mintTimer) clearTimeout(mintTimer);
  }
  verifiedGoogleToken = null;
  const env = (await res.json().catch(() => null)) as {
    ok?: boolean;
    data?: {
      sessionToken?: unknown;
      sub?: unknown;
      sessionId?: unknown;
      expiresAt?: unknown;
    };
    error?: { code?: string; message?: string };
  } | null;
  // Wave9: HTTP status, strict envelope, non-blank fields, sub
  // bound to the verified Google token, and a live, bounded
  // expiry are all required. Previously an HTTP 500, an empty
  // token, a mismatched sub, or an already-expired session all
  // returned ok:true — and the caller then unlocked the tab.
  if (
    !res.ok ||
    !env ||
    env.ok !== true ||
    !env.data ||
    typeof env.data.sessionToken !== 'string' ||
    env.data.sessionToken.length === 0 ||
    env.data.sessionToken.length > 8192 ||
    /\s/.test(env.data.sessionToken) ||
    typeof env.data.sessionId !== 'string' ||
    env.data.sessionId.trim().length === 0 ||
    typeof env.data.sub !== 'string' ||
    env.data.sub !== expectedSub ||
    typeof env.data.expiresAt !== 'string'
  ) {
    const code = env?.error?.code;
    return {
      ok: false,
      reason: typeof code === 'string' && /^[A-Z0-9_]{1,64}$/.test(code) ? code : 'MINT_FAILED',
    };
  }
  const expiresAtMs = Date.parse(env.data.expiresAt);
  const nowMs = Date.now();
  if (
    !Number.isFinite(expiresAtMs) ||
    expiresAtMs <= nowMs ||
    expiresAtMs > nowMs + 24 * 60 * 60 * 1000
  ) {
    return { ok: false, reason: 'MINT_FAILED' };
  }
  setSessionToken({
    token: env.data.sessionToken,
    sessionId: env.data.sessionId,
    sub: env.data.sub,
    expiresAtMs,
  });
  if (!sessionTokenLive()) return { ok: false, reason: 'MINT_FAILED' };
  return { ok: true, reason: null, expiresAt: env.data.expiresAt };
}

/* ------------------------------------------------------------------ */
/* Google Identity Services (step 1 of the lock).                      */
/* The GIS script is loaded on demand from Google; the ID token it    */
/* returns is VERIFIED (RS256 signature against the Google JWKS,      */
/* issuer/audience/expiry, owner check) before anything trusts it.    */
/* The old emailFromIdToken defect — base64-decoding the payload and  */
/* trusting the email without verifying the signature — is closed:    */
/* a forged payload can no longer pass step 1. The verified token is  */
/* held in memory only, for the mint step, and never stored.          */
/* ------------------------------------------------------------------ */

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (opts: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (
            el: HTMLElement,
            opts: { theme?: string; size?: string; width?: number },
          ) => void;
        };
      };
    };
  }
}

let gisLoadPromise: Promise<void> | null = null;

/** Load the Google Identity Services script once. Rejects when the
 *  script cannot be fetched (offline / blocked) so the UI can say
 *  so honestly instead of hanging on a missing button. */
export function loadGoogleIdentity(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window.'));
  }
  if (window.google?.accounts?.id) return Promise.resolve();
  if (gisLoadPromise) return gisLoadPromise;
  gisLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () =>
        reject(new Error('Google sign-in could not be loaded.')),
      );
      return;
    }
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Google sign-in could not be loaded.'));
    document.head.appendChild(s);
  });
  // A failed load must not poison later retries.
  gisLoadPromise.catch(() => {
    gisLoadPromise = null;
  });
  return gisLoadPromise;
}

/** One verifier for the page; its JWKS cache honours the JWKS
 *  Cache-Control max-age and re-fetches on an unknown kid only. */
const browserGoogleVerifier = createGoogleJwtVerifier();

export type GoogleVerificationResult =
  | { ok: true; email: string; sub: string }
  | { ok: false; reason: string };

/** Verify a Google ID token in the browser (RS256 signature, issuer,
 *  audience, expiry, owner check — the Knowledge Pack §1.7 checklist).
 *  On success the verified token is held in memory only (for the
 *  mint step) and the verified email + sub are returned. On failure
 *  nothing is trusted and the reason names the failing check. */
export async function verifyGoogleIdToken(
  credential: string | null | undefined,
): Promise<GoogleVerificationResult> {
  const clientId = googleClientId();
  if (!clientId) {
    verifiedGoogleToken = null;
    return { ok: false, reason: 'GOOGLE_NOT_SET_UP' };
  }
  if (
    typeof credential !== 'string' ||
    credential.length === 0 ||
    credential.length > 8192 ||
    /\s/.test(credential)
  ) {
    verifiedGoogleToken = null;
    return { ok: false, reason: 'NO_CREDENTIAL' };
  }
  const result = await browserGoogleVerifier.verify(credential, clientId);
  if (!result.ok) {
    // A failed re-verification must not leave an earlier verified
    // token held for the mint step.
    verifiedGoogleToken = null;
    return { ok: false, reason: result.reason };
  }
  verifiedGoogleToken = { credential, sub: result.sub, email: result.email };
  return { ok: true, email: result.email, sub: result.sub };
}

/** Render the "Continue with Google" button into `el`. Calls
 *  `onVerified` with the VERIFIED result (or the failing reason) —
 *  never a raw decoded email. The caller compares the verified email
 *  with verifyGoogleEmail — a wrong account never passes step 1, and
 *  a forged token never passes verification. */
export function renderGoogleButton(
  el: HTMLElement,
  onVerified: (result: GoogleVerificationResult) => void,
): void {
  const clientId = googleClientId();
  const gis = window.google?.accounts?.id;
  if (!clientId || !gis) {
    throw new Error('Google sign-in is not set up yet.');
  }
  gis.initialize({
    client_id: clientId,
    callback: (resp) => {
      // The GIS callback is synchronous; verification is async (JWKS
      // fetch). The caller gets the verified result, never a decode.
      void verifyGoogleIdToken(resp?.credential).then(onVerified).catch(() => onVerified({ ok: false, reason: 'VERIFY_FAILED' }));
    },
  });
  // 360px fit (preview gate): the lock card leaves only 250px for
  // the button at a 360px viewport (360 - 32px page padding - 2px
  // card border - 48px card padding - 28px step indent), so the old
  // fixed width:320 rendered a ~340px iframe past the edge, clipped
  // (overflow-x:clip kept document overflow at zero). Constrain the
  // wrapper (see .mti6-gsi-button in index.css: width/max-width 100%,
  // box-sizing, iframe capped at 100%) and ask Google for no more
  // than the space actually available. The GSI width is a MINIMUM
  // (200-400), so the CSS iframe cap is what guarantees no clipping
  // when a personalized button wants to render wider; the width
  // param keeps the requested size inside the container up front.
  // Desktop is unchanged: containers >=320px still get width 320.
  el.classList.add('mti6-gsi-button');
  const available = Math.floor(el.clientWidth);
  const width =
    available > 0 ? Math.max(200, Math.min(320, available)) : 320;
  gis.renderButton(el, { theme: 'filled_black', size: 'large', width });
}
