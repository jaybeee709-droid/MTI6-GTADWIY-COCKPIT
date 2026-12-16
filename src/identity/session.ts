/* In-memory Control Plane session holder (browser side).
 *
 * F1 (Identity), 2026-12-07. The session token lives in JavaScript
 * memory ONLY — never localStorage, never sessionStorage. Both are
 * readable by any script on the origin, so one XSS flaw would become
 * full session theft (Knowledge Pack §1.2). A reload loses the token;
 * that is acceptable — re-authentication is cheap for one user, and
 * the 30-minute session lifetime bounds the window anyway.
 *
 * This module is the single holder both the lock flow (writer) and
 * the STAR gateway client (reader) use, so the token is attached to
 * every gateway call from exactly one place.
 */

export interface LiveSession {
  token: string;
  /** Session id (sid) — the Durable Object join key. */
  sessionId: string;
  /** The Google sub the session was minted for. */
  sub: string;
  /** Epoch milliseconds at which the token expires. */
  expiresAtMs: number;
}

let current: LiveSession | null = null;

/** Wave9 fail-closed shape check. Previously an empty token with a
 *  NaN expiry read as LIVE forever (`Date.now() >= NaN` is false,
 *  and '' !== null), so a malformed mint response could satisfy
 *  sessionTokenLive() and unlock the app. A session is live only
 *  with a non-blank, whitespace-free token, non-blank session id
 *  and sub, and a finite expiry still in the future. */
function validSession(session: unknown): session is LiveSession {
  if (!session || typeof session !== 'object') return false;
  const s = session as LiveSession;
  return (
    typeof s.token === 'string' &&
    s.token.length > 0 &&
    s.token.length <= 8192 &&
    !/\s/.test(s.token) &&
    typeof s.sessionId === 'string' &&
    s.sessionId.trim().length > 0 &&
    typeof s.sub === 'string' &&
    s.sub.trim().length > 0 &&
    typeof s.expiresAtMs === 'number' &&
    Number.isFinite(s.expiresAtMs) &&
    Date.now() < s.expiresAtMs
  );
}

export function setSessionToken(session: LiveSession): void {
  // Store a copy: the caller keeping a reference must not be able
  // to mutate the held expiry/token after the fact. A malformed
  // or already-expired session clears any held session instead of
  // replacing it with something that reads as live.
  current = validSession(session) ? { ...session } : null;
}

/** The live session token, or null when there is none or it has
 *  expired (an expired token is dropped, never returned). */
export function getSessionToken(): string | null {
  if (!validSession(current)) {
    current = null;
    return null;
  }
  return current.token;
}

/** True when a live (unexpired) session token is held. */
export function sessionTokenLive(): boolean {
  return getSessionToken() !== null;
}

export function getSessionInfo(): LiveSession | null {
  if (!sessionTokenLive() || !current) return null;
  // Copy out, for the same reason setSessionToken copies in.
  return { ...current };
}

export function clearSessionToken(): void {
  current = null;
}
