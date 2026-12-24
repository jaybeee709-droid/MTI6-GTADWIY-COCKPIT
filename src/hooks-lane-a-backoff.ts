/* MTI6 Hooks Lane A — WebSocket reconnect backoff (2026-12-23).
 * Fills the audit gap socket.public-ws: "no auto-reconnect/
 * backoff hook in the panel" (src/function-hooks-audit.ts).
 *
 * Pure logic only: this module opens NO socket, starts NO
 * timer, and claims NO connection. A caller (owner-tap panel)
 * owns the WebSocket and the setTimeout; it asks here how
 * long to wait and whether another attempt is allowed.
 * Delay is a plan, never proof a reconnect happened.
 * Execution DISABLED. Erasable TS only. */

export const BACKOFF_EXECUTION = 'DISABLED' as const;

export interface BackoffPolicy {
  baseMs: number;       // first retry delay before jitter
  maxMs: number;        // hard cap on any single delay
  factor: number;       // exponential multiplier per attempt
  maxAttempts: number;  // retries allowed; 0 = never retry
  jitterRatio: number;  // 0..1, fraction of delay randomised
}

export const DEFAULT_BACKOFF: BackoffPolicy = {
  baseMs: 1_000, maxMs: 30_000, factor: 2, maxAttempts: 8, jitterRatio: 0.25,
};

/** Returns problems with a policy, [] = usable. Never throws. */
export function backoffPolicyProblems(p: BackoffPolicy): string[] {
  const out: string[] = [];
  if (!Number.isFinite(p.baseMs) || p.baseMs <= 0) out.push('baseMs must be > 0');
  if (!Number.isFinite(p.maxMs) || p.maxMs < p.baseMs) out.push('maxMs must be >= baseMs');
  if (!Number.isFinite(p.factor) || p.factor < 1) out.push('factor must be >= 1');
  if (!Number.isInteger(p.maxAttempts) || p.maxAttempts < 0) out.push('maxAttempts must be an integer >= 0');
  if (!Number.isFinite(p.jitterRatio) || p.jitterRatio < 0 || p.jitterRatio > 1) {
    out.push('jitterRatio must be within 0..1');
  }
  return out;
}

/**
 * Delay before retry `attempt` (1-based: 1 = first retry).
 * Returns null when attempts are exhausted or the policy is
 * invalid — null means "do not reconnect", never "retry now".
 * `rng` is injectable so tests are deterministic; it must
 * return [0,1). Jitter is symmetric: delay * (1 ± jitterRatio),
 * then clamped to [0, maxMs].
 */
export function backoffDelayMs(
  attempt: number,
  policy: BackoffPolicy = DEFAULT_BACKOFF,
  rng: () => number = Math.random,
): number | null {
  if (backoffPolicyProblems(policy).length) return null;
  if (!Number.isInteger(attempt) || attempt < 1 || attempt > policy.maxAttempts) return null;
  const raw = Math.min(policy.maxMs, policy.baseMs * policy.factor ** (attempt - 1));
  const r = Math.min(0.999999, Math.max(0, rng()));
  const jittered = raw * (1 + policy.jitterRatio * (r * 2 - 1));
  return Math.round(Math.min(policy.maxMs, Math.max(0, jittered)));
}

/* WebSocket close codes that must NOT auto-reconnect:
 * 1000 normal (owner/panel closed on purpose), 1001 going
 * away is retryable, 1008 policy violation, 1011 server
 * error is retryable, 4000-4999 app codes are the app's own
 * decision — treated as do-not-retry unless caller overrides. */
const NO_RETRY_CODES = new Set([1000, 1008, 1010, 1015]);

export function shouldReconnect(closeCode: number, attempt: number,
  policy: BackoffPolicy = DEFAULT_BACKOFF): boolean {
  if (NO_RETRY_CODES.has(closeCode)) return false;
  if (closeCode >= 4000 && closeCode <= 4999) return false;
  return backoffDelayMs(attempt, policy, () => 0.5) !== null;
}

export type BackoffPhase =
  | 'IDLE'        // never connected / reset; NOT_CONNECTED
  | 'CONNECTED'   // caller reported a real open socket
  | 'WAITING'     // a retry delay was computed; not connected
  | 'EXHAUSTED'   // maxAttempts reached; NOT_CONNECTED
  | 'STOPPED';    // owner stop or no-retry close; NOT_CONNECTED

export interface BackoffState {
  phase: BackoffPhase;
  attempt: number;          // retries already scheduled
  nextDelayMs: number | null;
  lastCloseCode: number | null;
  connection: 'NOT_CONNECTED' | 'CONNECTED';
  execution: 'DISABLED';
}

export const INITIAL_BACKOFF_STATE: BackoffState = {
  phase: 'IDLE', attempt: 0, nextDelayMs: null, lastCloseCode: null,
  connection: 'NOT_CONNECTED', execution: 'DISABLED',
};

export type BackoffEvent =
  | { type: 'OPENED' }                              // real socket open, caller-observed
  | { type: 'CLOSED'; code: number }
  | { type: 'STOP' }                                // owner tap: stop retrying
  | { type: 'RESET' };

/**
 * Pure reducer. CONNECTED is claimed only on OPENED (a real
 * socket the caller observed) — scheduling a retry keeps the
 * state NOT_CONNECTED. OPENED resets the attempt counter.
 */
export function backoffReduce(
  state: BackoffState,
  event: BackoffEvent,
  policy: BackoffPolicy = DEFAULT_BACKOFF,
  rng: () => number = Math.random,
): BackoffState {
  const base = { execution: 'DISABLED' as const };
  switch (event.type) {
    case 'OPENED':
      return { ...base, phase: 'CONNECTED', attempt: 0, nextDelayMs: null,
        lastCloseCode: state.lastCloseCode, connection: 'CONNECTED' };
    case 'STOP':
      return { ...base, phase: 'STOPPED', attempt: state.attempt, nextDelayMs: null,
        lastCloseCode: state.lastCloseCode, connection: 'NOT_CONNECTED' };
    case 'RESET':
      return { ...INITIAL_BACKOFF_STATE };
    case 'CLOSED': {
      const attempt = state.attempt + 1;
      if (!shouldReconnect(event.code, attempt, policy)) {
        const exhausted = attempt > policy.maxAttempts
          && !NO_RETRY_CODES.has(event.code)
          && !(event.code >= 4000 && event.code <= 4999);
        return { ...base, phase: exhausted ? 'EXHAUSTED' : 'STOPPED',
          attempt: state.attempt, nextDelayMs: null,
          lastCloseCode: event.code, connection: 'NOT_CONNECTED' };
      }
      return { ...base, phase: 'WAITING', attempt,
        nextDelayMs: backoffDelayMs(attempt, policy, rng),
        lastCloseCode: event.code, connection: 'NOT_CONNECTED' };
    }
  }
}
