/* MTI6 Hooks Lane A — Server-Sent Events client (2026-12-23).
 * Fills the audit gap api.sse-client (MISSING: "No EventSource
 * hook anywhere in src"). Real EventSource client, owner-tap
 * only: constructing it connects NOTHING; connect() is the
 * explicit act. State starts NOT_CONNECTED and only a real
 * `open` event from the platform moves it to OPEN — a planned
 * or attempted connection is never labelled live.
 * EventSource cannot set headers, so no credential is accepted
 * or embedded here; keyed streams belong behind the gateway.
 * Execution DISABLED. Erasable TS only. */
import { backoffDelayMs, DEFAULT_BACKOFF, type BackoffPolicy }
  from './hooks-lane-a-backoff.ts';

export const SSE_EXECUTION = 'DISABLED' as const;

export type SseState =
  | 'NOT_CONNECTED'  // initial / after close; nothing claimed
  | 'CONNECTING'     // EventSource created, no open event yet
  | 'OPEN'           // platform fired open (real stream)
  | 'ERROR'          // platform fired error; may auto-retry natively
  | 'UNSUPPORTED'    // no EventSource in this runtime
  | 'CLOSED';        // owner closed it; terminal until connect()

export interface SseMessage {
  event: string;          // 'message' when unnamed
  data: string;           // raw payload, unparsed on purpose
  lastEventId: string;
  receivedAt: number;     // Date.now() at receipt, caller-observed
}

/** Minimal structural slice of EventSource (injectable in tests). */
export interface EventSourceLike {
  readyState: number;
  addEventListener(type: string, fn: (ev: SseRawEvent) => void): void;
  close(): void;
}
export interface SseRawEvent { data?: string; lastEventId?: string }
export type EventSourceFactory = (url: string, withCredentials: boolean) => EventSourceLike;

export function sseCapability(
  g: Record<string, unknown> = globalThis as Record<string, unknown>,
): { supported: boolean; connection: 'NOT_CONNECTED'; execution: 'DISABLED'; note: string } {
  const supported = typeof g.EventSource === 'function';
  return { supported, connection: 'NOT_CONNECTED', execution: 'DISABLED',
    note: supported
      ? 'EventSource present in runtime; no stream connected until owner-tap connect()'
      : 'EventSource absent in this runtime (UNSUPPORTED); use fetch-stream parsing or a panel fallback' };
}

/** https only, except http on loopback for local dev. No keys in URLs. */
export function sseUrlProblems(url: string): string[] {
  let u: URL;
  try { u = new URL(url); } catch { return ['not a valid URL']; }
  const out: string[] = [];
  const loopback = ['localhost', '127.0.0.1', '::1'].includes(u.hostname);
  if (u.protocol !== 'https:' && !(u.protocol === 'http:' && loopback)) {
    out.push('SSE URL must be https (http allowed on loopback only)');
  }
  if (u.username || u.password) out.push('credentials must not be embedded in the SSE URL');
  for (const k of u.searchParams.keys()) {
    if (/key|token|secret|password|auth/i.test(k)) {
      out.push(`credential-shaped query param "${k}" refused; keyed streams go via gateway`);
    }
  }
  return out;
}

export interface SseClientOptions {
  url: string;
  withCredentials?: boolean;
  namedEvents?: string[];
  factory?: EventSourceFactory;
  onMessage?: (m: SseMessage) => void;
  onState?: (s: SseState) => void;
  now?: () => number;
}

export class SseClient {
  readonly execution = 'DISABLED' as const;
  private opts: SseClientOptions;
  private src: EventSourceLike | null = null;
  private current: SseState = 'NOT_CONNECTED';
  private lastId = '';
  private messages = 0;

  constructor(opts: SseClientOptions) { this.opts = opts; }

  get state(): SseState { return this.current; }
  get lastEventId(): string { return this.lastId; }
  /** Count of messages actually received; 0 is measured, not assumed. */
  get messageCount(): number { return this.messages; }
  get connection(): 'NOT_CONNECTED' | 'OPEN' {
    return this.current === 'OPEN' ? 'OPEN' : 'NOT_CONNECTED';
  }

  private setState(s: SseState): void {
    this.current = s;
    this.opts.onState?.(s);
  }

  /** Explicit owner-tap connect. Returns problems; [] = attempt started. */
  connect(): string[] {
    const problems = sseUrlProblems(this.opts.url);
    if (problems.length) return problems;
    if (this.src) return ['already connecting/open; close() first'];
    const factory = this.opts.factory
      ?? (typeof EventSource === 'function'
        ? (url: string, wc: boolean) => new EventSource(url, { withCredentials: wc })
        : null);
    if (!factory) { this.setState('UNSUPPORTED'); return ['EventSource unsupported in this runtime']; }
    const src = factory(this.opts.url, this.opts.withCredentials ?? false);
    this.src = src;
    this.setState('CONNECTING');
    src.addEventListener('open', () => { if (this.src === src) this.setState('OPEN'); });
    src.addEventListener('error', () => {
      /* Native EventSource retries on its own; report ERROR
       * honestly, never OPEN, and never fake a reconnect. */
      if (this.src === src) this.setState(src.readyState === 2 ? 'CLOSED' : 'ERROR');
    });
    const deliver = (event: string) => (ev: SseRawEvent) => {
      if (this.src !== src) return;
      this.lastId = ev.lastEventId ?? this.lastId;
      this.messages += 1;
      this.opts.onMessage?.({ event, data: ev.data ?? '', lastEventId: this.lastId,
        receivedAt: (this.opts.now ?? Date.now)() });
    };
    src.addEventListener('message', deliver('message'));
    for (const name of this.opts.namedEvents ?? []) src.addEventListener(name, deliver(name));
    return [];
  }

  close(): void {
    this.src?.close();
    this.src = null;
    this.setState('CLOSED');
  }

  /** Suggested manual-retry delay if the stream died (plan only). */
  retryDelayMs(attempt: number, policy: BackoffPolicy = DEFAULT_BACKOFF,
    rng: () => number = Math.random): number | null {
    return backoffDelayMs(attempt, policy, rng);
  }
}

/* ---- Pure SSE frame parser (fetch-stream fallback / tests) ----
 * Parses text/event-stream frames per spec subset: data/event/
 * id/retry fields, comments, multi-line data. Pure: no I/O. */
export interface SseFrame {
  event: string; data: string; id: string | null; retryMs: number | null;
}

export function parseSseChunk(buffer: string): { frames: SseFrame[]; rest: string } {
  const frames: SseFrame[] = [];
  const parts = buffer.split(/\r\n\r\n|\n\n|\r\r/);
  const rest = parts.pop() ?? '';
  for (const block of parts) {
    let event = 'message'; let id: string | null = null;
    let retryMs: number | null = null; const dataLines: string[] = [];
    for (const line of block.split(/\r\n|\n|\r/)) {
      if (!line || line.startsWith(':')) continue; // comment / heartbeat
      const colon = line.indexOf(':');
      const field = colon === -1 ? line : line.slice(0, colon);
      let value = colon === -1 ? '' : line.slice(colon + 1);
      if (value.startsWith(' ')) value = value.slice(1);
      if (field === 'data') dataLines.push(value);
      else if (field === 'event') event = value || 'message';
      else if (field === 'id' && !value.includes('\0')) id = value;
      else if (field === 'retry' && /^\d+$/.test(value)) retryMs = Number(value);
    }
    if (dataLines.length) frames.push({ event, data: dataLines.join('\n'), id, retryMs });
  }
  return { frames, rest };
}
