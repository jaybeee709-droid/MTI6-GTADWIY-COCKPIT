/* MTI6 Hooks Lane C — shared HTTPS fetch with timeout + retry.
 * Closes audit gap https.fetch-client ("no single shared client;
 * per-module fetch, inconsistent retry").
 *
 * Truth discipline:
 *  - This is a CLIENT mechanism only. Importing it connects to
 *    nothing; a returned Response is the only proof a leg worked,
 *    and only for that call. No provider is claimed connected.
 *  - HTTPS is enforced (plain http rejected except explicit
 *    loopback opt-in for local dev). TLS itself is the browser
 *    platform's — see hooks-lane-c-cert-pinning.ts: no pinning.
 *  - Retry only where replay is safe: idempotent methods with a
 *    replayable body. A streamed/one-shot body is never resent.
 *  - Caller abort is never retried and never swallowed.
 *  - Errors carry origin+path only — query strings (which may
 *    hold keys) and headers are never copied into errors/logs.
 *  - No signing, sending, or money movement lives here.
 * Erasable TS only (Node type-stripping imports it in tests).
 * fetch / sleep / random / clock are injectable for tests. */

export const HTTPS_FETCH_EXECUTION = 'DISABLED' as const;
export function canExecuteTransaction(): false { return false; }

export type FetchLike = (
  input: string,
  init: { method: string; headers?: Record<string, string>;
    body?: unknown; signal: AbortSignal },
) => Promise<Response>;

export interface HttpsFetchOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
  /** Per-attempt timeout. Default 10s, clamped 100ms..120s. */
  timeoutMs?: number;
  /** Total attempts incl. first. Default 3, clamped 1..6. */
  maxAttempts?: number;
  /** Backoff base; delay = jitter(0..base * 2^(attempt-1)), capped. */
  baseDelayMs?: number;
  maxDelayMs?: number;
  /** Caller cancellation; aborting stops everything, no retry. */
  signal?: AbortSignal;
  /** Allow http:// only for loopback hosts (local dev). Default false. */
  allowLoopbackHttp?: boolean;
  /** Opt-in: also retry PUT/DELETE (idempotent but state-changing). */
  retryStateChangingIdempotent?: boolean;
  fetchImpl?: FetchLike;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
  now?: () => number;
  onAttempt?: (a: AttemptRecord) => void;
}

export interface AttemptRecord {
  attempt: number;
  outcome: 'RESPONSE' | 'RETRYABLE_STATUS' | 'NETWORK_ERROR' | 'TIMEOUT';
  status: number | null;
  delayBeforeNextMs: number | null;
}

export type HttpsFetchErrorCode =
  | 'HTTPS_REQUIRED' | 'INVALID_URL' | 'TIMEOUT' | 'NETWORK_ERROR'
  | 'CALLER_ABORTED' | 'RETRIES_EXHAUSTED';

export class HttpsFetchError extends Error {
  code: HttpsFetchErrorCode;
  attempts: number;
  /** origin + path only; never the query string. */
  safeUrl: string;
  lastStatus: number | null;
  constructor(code: HttpsFetchErrorCode, safeUrl: string,
    attempts: number, lastStatus: number | null, message: string) {
    super(message);
    this.name = 'HttpsFetchError';
    this.code = code; this.safeUrl = safeUrl;
    this.attempts = attempts; this.lastStatus = lastStatus;
  }
}

const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));

export function safeUrlOf(raw: string): string {
  try { const u = new URL(raw); return u.origin + u.pathname; }
  catch { return '(invalid url)'; }
}

const LOOPBACK = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

/** Returns a problem string, or null if the URL may be fetched. */
export function httpsUrlProblem(raw: string, allowLoopbackHttp = false): string | null {
  let u: URL;
  try { u = new URL(raw); } catch { return 'INVALID_URL'; }
  if (u.protocol === 'https:') return null;
  if (u.protocol === 'http:' && allowLoopbackHttp && LOOPBACK.has(u.hostname)) return null;
  return 'HTTPS_REQUIRED';
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const STATE_CHANGING_IDEMPOTENT = new Set(['PUT', 'DELETE']);

/** A body we can send again byte-for-byte on a retry. */
export function isReplayableBody(body: unknown): boolean {
  if (body === undefined || body === null) return true;
  if (typeof body === 'string') return true;
  if (body instanceof URLSearchParams) return true;
  if (body instanceof ArrayBuffer) return true;
  if (ArrayBuffer.isView(body)) return true;
  return false; // FormData/Blob/streams: one-shot, never resent
}

export function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 425 || status === 429
    || (status >= 500 && status <= 599 && status !== 501);
}

/** Retry-After: delta-seconds or HTTP-date. Null if absent/invalid. */
export function retryAfterMs(header: string | null, nowMs: number): number | null {
  if (!header) return null;
  const secs = Number(header.trim());
  if (Number.isFinite(secs) && secs >= 0) return Math.round(secs * 1000);
  const at = Date.parse(header);
  if (Number.isFinite(at)) return Math.max(0, at - nowMs);
  return null;
}

const defaultSleep = (ms: number): Promise<void> =>
  new Promise((r) => setTimeout(r, ms));

export async function httpsFetchWithRetry(
  url: string, opts: HttpsFetchOptions = {},
): Promise<Response> {
  const safeUrl = safeUrlOf(url);
  const problem = httpsUrlProblem(url, opts.allowLoopbackHttp ?? false);
  if (problem) {
    throw new HttpsFetchError(problem as HttpsFetchErrorCode, safeUrl, 0, null,
      problem === 'INVALID_URL' ? 'invalid URL' : 'https required');
  }
  const method = (opts.method ?? 'GET').toUpperCase();
  const timeoutMs = clamp(opts.timeoutMs ?? 10_000, 100, 120_000);
  const baseDelayMs = clamp(opts.baseDelayMs ?? 250, 0, 30_000);
  const maxDelayMs = clamp(opts.maxDelayMs ?? 8_000, 0, 60_000);
  const mayRetry = isReplayableBody(opts.body) && (
    SAFE_METHODS.has(method)
    || (opts.retryStateChangingIdempotent === true
      && STATE_CHANGING_IDEMPOTENT.has(method)));
  const maxAttempts = mayRetry ? Math.round(clamp(opts.maxAttempts ?? 3, 1, 6)) : 1;
  const doFetch: FetchLike = opts.fetchImpl
    ?? ((input, init) => fetch(input, init as RequestInit));
  const sleep = opts.sleep ?? defaultSleep;
  const random = opts.random ?? Math.random;
  const now = opts.now ?? Date.now;

  let lastStatus: number | null = null;
  let lastCode: HttpsFetchErrorCode = 'NETWORK_ERROR';

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    if (opts.signal?.aborted) {
      throw new HttpsFetchError('CALLER_ABORTED', safeUrl, attempt - 1,
        lastStatus, 'aborted by caller');
    }
    const ctl = new AbortController();
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; ctl.abort(); }, timeoutMs);
    const onCallerAbort = (): void => ctl.abort();
    opts.signal?.addEventListener('abort', onCallerAbort, { once: true });
    try {
      const res = await doFetch(url, {
        method, headers: opts.headers, body: opts.body, signal: ctl.signal,
      });
      lastStatus = res.status;
      if (!isRetryableStatus(res.status) || attempt === maxAttempts) {
        opts.onAttempt?.({ attempt, outcome: 'RESPONSE',
          status: res.status, delayBeforeNextMs: null });
        if (isRetryableStatus(res.status) && maxAttempts > 1) {
          // Retries spent on a retryable status: surface it as an
          // error so callers do not mistake 503 for data. A single-
          // attempt call returns the Response untouched.
          throw new HttpsFetchError('RETRIES_EXHAUSTED', safeUrl, attempt,
            res.status, `retryable status ${res.status} after ${attempt} attempts`);
        }
        return res;
      }
      const hinted = retryAfterMs(res.headers?.get?.('retry-after') ?? null, now());
      const backoff = Math.floor(random()
        * Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1)));
      const delay = Math.min(maxDelayMs, Math.max(backoff, hinted ?? 0));
      opts.onAttempt?.({ attempt, outcome: 'RETRYABLE_STATUS',
        status: res.status, delayBeforeNextMs: delay });
      lastCode = 'RETRIES_EXHAUSTED';
      await sleep(delay);
    } catch (err) {
      if (err instanceof HttpsFetchError) throw err;
      if (opts.signal?.aborted) {
        throw new HttpsFetchError('CALLER_ABORTED', safeUrl, attempt,
          lastStatus, 'aborted by caller');
      }
      lastCode = timedOut ? 'TIMEOUT' : 'NETWORK_ERROR';
      if (attempt === maxAttempts) {
        opts.onAttempt?.({ attempt,
          outcome: timedOut ? 'TIMEOUT' : 'NETWORK_ERROR',
          status: lastStatus, delayBeforeNextMs: null });
        throw new HttpsFetchError(
          maxAttempts > 1 ? 'RETRIES_EXHAUSTED' : lastCode,
          safeUrl, attempt, lastStatus,
          `${timedOut ? 'timeout' : 'network error'} after ${attempt} attempt(s)`);
      }
      const delay = Math.floor(random()
        * Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1)));
      opts.onAttempt?.({ attempt,
        outcome: timedOut ? 'TIMEOUT' : 'NETWORK_ERROR',
        status: lastStatus, delayBeforeNextMs: delay });
      await sleep(delay);
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onCallerAbort);
    }
  }
  // Unreachable: loop always returns or throws. Kept for the checker.
  throw new HttpsFetchError(lastCode, safeUrl, maxAttempts, lastStatus, 'exhausted');
}
