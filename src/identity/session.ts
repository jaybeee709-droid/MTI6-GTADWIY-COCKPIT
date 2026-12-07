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

export function setSessionToken(session: LiveSession): void {
  current = session;
}

/** The live session token, or null when there is none or it has
 *  expired (an expired token is dropped, never returned). */
export function getSessionToken(): string | null {
  if (!current) return null;
  if (Date.now() >= current.expiresAtMs) {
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
  if (!sessionTokenLive()) return null;
  return current;
}

export function clearSessionToken(): void {
  current = null;
}
