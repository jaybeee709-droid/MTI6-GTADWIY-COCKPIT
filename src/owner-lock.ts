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
  return typeof v === 'string' && v.length > 0 ? v : null;
}

interface GatewayEnvelope {
  ok?: boolean;
  data?: unknown;
  error?: { code?: string; message?: string };
}

async function gateway(action: string, payload: unknown): Promise<unknown> {
  if (typeof fetch !== 'function') {
    throw new Error('No fetch in this environment.');
  }
  let res: Response;
  try {
    res = await fetch('/api/mti6', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
  } catch {
    throw new Error('The gateway could not be reached.');
  }
  const env = (await res.json().catch(() => null)) as GatewayEnvelope | null;
  if (!env || !env.ok) {
    throw new Error(env?.error?.message ?? 'The gateway request failed.');
  }
  return env.data;
}

/** The Control Plane Worker URL (direct fetch, not via the proxy),
 *  from VITE_MTI6_CONTROL_PLANE_URL. Null when it was never set —
 *  the Worker is not deployed yet, and the ceremony proceeds on the
 *  legacy path (proxy password check + in-browser-verified Google
 *  token) with the session binding pending deployment. */
export function controlPlaneUrl(): string | null {
  const env = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env;
  const v = env?.VITE_MTI6_CONTROL_PLANE_URL;
  return typeof v === 'string' && v.length > 0 ? v : null;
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
  if (controlPlaneUrl() !== null) return false;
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
    configured = data?.configured === true;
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

/** One server-side password check. Returns true only when the proxy
 *  answers { ok: true }. The password is sent for this single check
 *  and never stored; a failed check returns false with no reason
 *  (the proxy never says which part failed). */
export async function verifyPassword(password: string): Promise<boolean> {
  if (typeof password !== 'string' || password.length === 0) return false;
  try {
    const data = (await gateway('appLock.verify', { password })) as {
      ok?: unknown;
    } | null;
    return data?.ok === true;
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
  const cpUrl = controlPlaneUrl();
  if (!cpUrl) return { ok: false, reason: 'CONTROL_PLANE_NOT_CONFIGURED' };
  if (!verifiedGoogleToken) return { ok: false, reason: 'NO_GOOGLE_TOKEN' };
  let res: Response;
  try {
    res = await fetch(cpUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'auth.mint',
        payload: { idToken: verifiedGoogleToken.credential, appPassword: password },
      }),
    });
  } catch {
    return { ok: false, reason: 'CONTROL_PLANE_UNREACHABLE' };
  }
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
  if (
    !env ||
    !env.ok ||
    !env.data ||
    typeof env.data.sessionToken !== 'string' ||
    typeof env.data.sessionId !== 'string' ||
    typeof env.data.sub !== 'string' ||
    typeof env.data.expiresAt !== 'string'
  ) {
    return { ok: false, reason: env?.error?.code ?? 'MINT_FAILED' };
  }
  const expiresAtMs = Date.parse(env.data.expiresAt);
  if (!Number.isFinite(expiresAtMs)) return { ok: false, reason: 'MINT_FAILED' };
  setSessionToken({
    token: env.data.sessionToken,
    sessionId: env.data.sessionId,
    sub: env.data.sub,
    expiresAtMs,
  });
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
  if (!clientId) return { ok: false, reason: 'GOOGLE_NOT_SET_UP' };
  if (typeof credential !== 'string' || credential.length === 0) {
    return { ok: false, reason: 'NO_CREDENTIAL' };
  }
  const result = await browserGoogleVerifier.verify(credential, clientId);
  if (!result.ok) return { ok: false, reason: result.reason };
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
      void verifyGoogleIdToken(resp?.credential).then(onVerified);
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
