/* MTI6 Hooks Complete A (2026-12-23) — safe seams completing the
 * three PARTIAL audit rows in src/function-hooks-audit.ts:
 *   api.webhook-inbound  guard logic existed, no mounted receiver
 *   socket.ws-relay      server relay module existed, no client seam
 *   socket.socketio      labels/seam only, no client interface
 *
 * What this file IS: mountable/injectable seam code, reusing the
 * lane guards already in the repo (webhook HMAC+replay guard,
 * WS backoff policy, socket seam registry, owner-tap token).
 * What it is NOT: a mounted route, a deployed relay, a bundled
 * socket.io/mqtt/grpc-web library, or a live connection. Every
 * leg stays NOT_CONNECTED until a real verified webhook / real
 * socket message / real transport response is observed by the
 * caller, and even then only that instance may say so.
 *
 * Truth + safety discipline:
 *  - Execution DISABLED everywhere; canExecuteTransaction() false.
 *    No signing, sending, publishing, emitting, or money movement.
 *    Outbound writes are refused by design (observation only).
 *  - No secret VALUES here or in any result: the webhook secret
 *    (or a whole verifier) is injected by the server-side caller
 *    per receiver, used once per request, never stored on the
 *    receiver, logged, or echoed. Relay tokens never go in a
 *    browser URL — credential-shaped query params are refused.
 *  - Owner-tap: socket connects run only behind { ownerTap: true }
 *    minted by a real tap handler (hooks-lane-b-core). Importing
 *    or constructing anything here opens nothing.
 *  - OPEN is not CONNECTED: a socket that merely opened is still
 *    NOT_CONNECTED here until its first real message arrives.
 * Erasable TS only (Node type-stripping imports it in tests). */
import {
  verifyWebhook, MemoryReplayStore,
  type ReplayStore, type WebhookVerdict,
} from './hooks-lane-c-webhook-guard.ts';
import {
  backoffReduce, INITIAL_BACKOFF_STATE, DEFAULT_BACKOFF,
  type BackoffPolicy, type BackoffState,
} from './hooks-lane-a-backoff.ts';
import { socketSeams, type SocketSeamId } from './hooks-lane-a-socket-seams.ts';
import { hasOwnerTap, type OwnerTap } from './hooks-lane-b-core.ts';

export const HOOKS_COMPLETE_A_EXECUTION = 'DISABLED' as const;
export function canExecuteTransaction(): false { return false; }
export type { OwnerTap };

/* ==================================================================
 * 1. api.webhook-inbound — mountable receiver handler
 * ==================================================================
 * Mount server-side only (Netlify function / Worker / Node route):
 * the secret provider reads the platform secret store at request
 * time. Nothing is mounted by this module itself, and no provider
 * is connected until a real signed delivery verifies. */

export interface WebhookRequestLike {
  method: string;
  /** Header bag; lookup is case-insensitive, first array value wins. */
  headers: Record<string, string | string[] | undefined>;
  /** Raw body exactly as received — re-serialized JSON breaks HMAC. */
  rawBody: string | Uint8Array;
}

export interface WebhookAcceptedEvent {
  provider: string;
  eventId: string | null;
  replayKey: string;
  replayStoreKind: string;
  /** Raw verified body text (caller-owned; never echoed in results). */
  bodyText: string;
  /** Parsed JSON when the body is JSON, else null. */
  json: unknown;
  receivedAt: number;
}

export type WebhookReceiverCode =
  | 'ACCEPTED' | 'METHOD_NOT_ALLOWED' | 'BODY_TOO_LARGE'
  | 'NOT_CONFIGURED'           // no secret/verifier injected: refuse
  | 'MISSING_SIGNATURE' | 'MALFORMED_SIGNATURE' | 'BAD_SIGNATURE'
  | 'MISSING_TIMESTAMP' | 'MALFORMED_TIMESTAMP'
  | 'STALE_TIMESTAMP' | 'FUTURE_TIMESTAMP' | 'REPLAY'
  | 'HANDLER_ERROR';           // onEvent threw after verification

export interface WebhookReceiverResult {
  ok: boolean;
  status: number;              // HTTP status the mount should return
  code: WebhookReceiverCode;
  provider: string;
  execution: 'DISABLED';
  /** A verified delivery proves that delivery, not a standing
   *  provider connection; the audit leg stays NOT_CONNECTED. */
  connection: 'NOT_CONNECTED';
  replayStoreKind: string | null;
  eventId: string | null;
  note: string;
  // Deliberately absent: secret, signature, body. Never add them.
}

/** Injected verifier seam: replaces the built-in HMAC guard when a
 *  provider needs a different scheme. Receives no secret from us;
 *  it closes over its own server-side material. */
export type WebhookVerifier = (input: {
  signatureHeader: string | null;
  timestampHeader: string | null;
  rawBody: string | Uint8Array;
  eventId: string | null;
  provider: string;
}) => Promise<WebhookVerdict> | WebhookVerdict;

export interface WebhookReceiverOptions {
  provider: string;
  /** Server-side secret source, read per request, never retained.
   *  Return null/'' when unplaced: receiver answers NOT_CONFIGURED. */
  secretProvider?: () => string | null | Promise<string | null>;
  /** Alternative to secretProvider: fully injected verification. */
  verifier?: WebhookVerifier;
  signatureHeader?: string;    // default 'x-signature'
  timestampHeader?: string;    // default 'x-timestamp'
  eventIdHeader?: string;      // default 'x-event-id'
  signedPayload?: 'body' | 'timestamp.body';
  toleranceSec?: number;       // freshness window, default 300
  maxBodyBytes?: number;       // default 256 KiB, checked pre-verify
  /** Replay store; default a fresh MEMORY_LOCAL_ONLY store owned by
   *  this receiver (per-process, lost on restart — inject a durable
   *  store server-side for a real guarantee). */
  replayStore?: ReplayStore;
  /** Runs only after signature + freshness + replay all pass.
   *  Throwing yields HANDLER_ERROR; the replay key is already
   *  recorded, so a provider retry is answered REPLAY (at-most-once
   *  delivery to onEvent — make onEvent idempotent regardless). */
  onEvent?: (ev: WebhookAcceptedEvent) => void | Promise<void>;
  now?: () => number;
}

const enc = new TextEncoder();

function headerValue(
  headers: Record<string, string | string[] | undefined>, name: string,
): string | null {
  const want = name.toLowerCase();
  for (const k of Object.keys(headers)) {
    if (k.toLowerCase() !== want) continue;
    const v = headers[k];
    const first = Array.isArray(v) ? v[0] : v;
    return typeof first === 'string' && first !== '' ? first : null;
  }
  return null;
}

const REJECT_STATUS: Record<string, number> = {
  MISSING_SIGNATURE: 400, MALFORMED_SIGNATURE: 400, BAD_SIGNATURE: 401,
  MISSING_TIMESTAMP: 400, MALFORMED_TIMESTAMP: 400,
  STALE_TIMESTAMP: 400, FUTURE_TIMESTAMP: 400, REPLAY: 409,
};

export class WebhookReceiver {
  readonly execution = 'DISABLED' as const;
  readonly connection = 'NOT_CONNECTED' as const;
  private opts: WebhookReceiverOptions;
  private store: ReplayStore;
  private accepted = 0;
  private rejected = 0;

  constructor(opts: WebhookReceiverOptions) {
    this.opts = opts;
    // Default store shares the receiver clock, else replay entries
    // could be purged as "expired" against a different time base.
    this.store = opts.replayStore ?? new MemoryReplayStore({ now: opts.now });
  }

  get provider(): string { return this.opts.provider; }
  get replayStoreKind(): string { return this.store.kind; }
  /** Measured counts for THIS receiver instance; 0 = none seen. */
  get acceptedCount(): number { return this.accepted; }
  get rejectedCount(): number { return this.rejected; }
  /** Configured = a secret source or verifier was injected. This
   *  says nothing about whether a secret is actually placed. */
  get configured(): boolean {
    return typeof this.opts.verifier === 'function'
      || typeof this.opts.secretProvider === 'function';
  }

  private result(ok: boolean, status: number, code: WebhookReceiverCode,
    eventId: string | null, note: string): WebhookReceiverResult {
    if (ok) this.accepted += 1; else this.rejected += 1;
    return { ok, status, code, provider: this.opts.provider,
      execution: 'DISABLED', connection: 'NOT_CONNECTED',
      replayStoreKind: this.store.kind, eventId, note };
  }

  /** The mountable handler: normalized request in, result out.
   *  Order: method -> size -> configured -> verify (freshness ->
   *  signature -> replay, inside the guard) -> onEvent. A forged
   *  or replayed delivery never reaches onEvent. */
  async handle(req: WebhookRequestLike): Promise<WebhookReceiverResult> {
    const eventId = headerValue(req.headers,
      this.opts.eventIdHeader ?? 'x-event-id');
    if (req.method.toUpperCase() !== 'POST') {
      return this.result(false, 405, 'METHOD_NOT_ALLOWED', eventId,
        'webhook receiver accepts POST only');
    }
    const bodyBytes = typeof req.rawBody === 'string'
      ? enc.encode(req.rawBody) : req.rawBody;
    const max = this.opts.maxBodyBytes ?? 262_144;
    if (bodyBytes.length > max) {
      return this.result(false, 413, 'BODY_TOO_LARGE', eventId,
        `body exceeds ${max} bytes; refused before verification`);
    }
    if (!this.configured) {
      return this.result(false, 503, 'NOT_CONFIGURED', eventId,
        'no secret provider or verifier injected; receiver refuses '
        + 'every delivery and the leg stays NOT_CONNECTED');
    }
    const signatureHeader = headerValue(req.headers,
      this.opts.signatureHeader ?? 'x-signature');
    const timestampHeader = headerValue(req.headers,
      this.opts.timestampHeader ?? 'x-timestamp');
    let verdict: WebhookVerdict;
    if (this.opts.verifier) {
      verdict = await this.opts.verifier({ signatureHeader,
        timestampHeader, rawBody: req.rawBody, eventId,
        provider: this.opts.provider });
    } else {
      const secret = await this.opts.secretProvider?.();
      if (!secret) {
        return this.result(false, 503, 'NOT_CONFIGURED', eventId,
          'secret not placed server-side; receiver refuses every '
          + 'delivery and the leg stays NOT_CONNECTED');
      }
      verdict = await verifyWebhook({ secret, signatureHeader,
        timestampHeader, rawBody: req.rawBody,
        signedPayload: this.opts.signedPayload,
        toleranceSec: this.opts.toleranceSec,
        eventId: eventId ?? undefined, provider: this.opts.provider,
        replayStore: this.store, now: this.opts.now });
      // `secret` goes out of scope here; never stored or echoed.
    }
    if (!verdict.ok) {
      return this.result(false, REJECT_STATUS[verdict.reason] ?? 400,
        verdict.reason, eventId,
        verdict.reason === 'REPLAY'
          ? 'duplicate delivery refused by replay guard; onEvent not run again'
          : 'delivery refused by signature/freshness guard; onEvent not run');
    }
    const bodyText = typeof req.rawBody === 'string'
      ? req.rawBody : new TextDecoder().decode(req.rawBody);
    let json: unknown = null;
    try { json = JSON.parse(bodyText); } catch { json = null; }
    try {
      await this.opts.onEvent?.({ provider: this.opts.provider, eventId,
        replayKey: verdict.replayKey,
        replayStoreKind: verdict.replayStoreKind, bodyText, json,
        receivedAt: (this.opts.now ?? Date.now)() });
    } catch {
      return this.result(false, 500, 'HANDLER_ERROR', eventId,
        'verified delivery, but onEvent threw; replay key already '
        + 'recorded so a retry will be answered REPLAY');
    }
    return this.result(true, 200, 'ACCEPTED', eventId,
      'signature, freshness, and replay checks passed; onEvent ran once');
  }
}

export function createWebhookReceiver(
  opts: WebhookReceiverOptions,
): WebhookReceiver {
  return new WebhookReceiver(opts);
}

/** Fetch-API mount adapter (Netlify/Worker-style): structural
 *  Request in, plain {status, body} out for the caller to wrap in
 *  a Response. Reads the raw body once; never re-serializes it. */
export interface FetchRequestLike {
  method: string;
  headers: { get(name: string): string | null };
  arrayBuffer(): Promise<ArrayBuffer>;
}

export async function handleWebhookFetchRequest(
  receiver: WebhookReceiver, req: FetchRequestLike,
  headerNames: string[] = ['x-signature', 'x-timestamp', 'x-event-id'],
): Promise<{ status: number; body: WebhookReceiverResult }> {
  const headers: Record<string, string | undefined> = {};
  for (const name of headerNames) {
    headers[name] = req.headers.get(name) ?? undefined;
  }
  const rawBody = new Uint8Array(await req.arrayBuffer());
  const body = await receiver.handle({ method: req.method, headers, rawBody });
  return { status: body.status, body };
}

/* ==================================================================
 * 2. socket.ws-relay — owner-tap relay client seam
 * ==================================================================
 * Browser-direct relay sockets stay parked until gateway auth is
 * enforced and a short-lived credential can be issued (see
 * netlify/functions/mti6-proxy-wsrelay.mjs); this seam is the
 * client half ready for that ruling. Read-only: send() refuses.
 * NOT_CONNECTED until the first real message, open or not. */

export interface RelaySocketLike {
  readyState: number;
  addEventListener(type: string, fn: (ev: RelayRawEvent) => void): void;
  close(code?: number, reason?: string): void;
  send?(data: string): void;   // present on real sockets; never called
}
export interface RelayRawEvent { data?: unknown; code?: number }
export type RelaySocketFactory = (url: string) => RelaySocketLike;

export type WsRelayPhase =
  | 'IDLE'                    // never connected; NOT_CONNECTED
  | 'CONNECTING'              // factory called, no open yet
  | 'OPEN_AWAITING_MESSAGE'   // open, but NOT_CONNECTED (unmeasured)
  | 'MEASURED'                // >=1 real message received
  | 'WAITING_RECONNECT'       // backoff delay scheduled; NOT_CONNECTED
  | 'EXHAUSTED' | 'STOPPED' | 'CLOSED' | 'ERROR';

export interface WsRelayMessage {
  /** Text payload, or null for binary frames (never decoded/guessed). */
  text: string | null;
  byteLength: number | null;
  json: unknown;              // parsed when text is JSON, else null
  receivedAt: number;
  count: number;              // running measured message count
}

export interface WsRelaySnapshot {
  phase: WsRelayPhase;
  connection: 'NOT_CONNECTED' | 'CONNECTED_MEASURED';
  socketOpen: boolean;
  execution: 'DISABLED';
  messageCount: number;
  lastMessageAt: number | null;   // null = none measured, never 0
  reconnectAttempt: number;
  nextDelayMs: number | null;
  lastCloseCode: number | null;
}

/** wss only (ws on loopback for local dev); no embedded credentials
 *  and no credential-shaped query params — relay tokens stay
 *  server-side, never in a browser URL. */
export function wsRelayUrlProblems(url: string): string[] {
  let u: URL;
  try { u = new URL(url); } catch { return ['not a valid URL']; }
  const out: string[] = [];
  const loopback = ['localhost', '127.0.0.1', '::1'].includes(u.hostname);
  if (u.protocol !== 'wss:' && !(u.protocol === 'ws:' && loopback)) {
    out.push('relay URL must be wss (ws allowed on loopback only)');
  }
  if (u.username || u.password) {
    out.push('credentials must not be embedded in the relay URL');
  }
  for (const k of u.searchParams.keys()) {
    if (/key|token|secret|password|auth/i.test(k)) {
      out.push(`credential-shaped query param "${k}" refused; `
        + 'relay token stays server-side');
    }
  }
  return out;
}

export interface WsRelayClientOptions {
  url: string;
  /** Injected WebSocket constructor seam (tests pass a fake).
   *  Default: the runtime global WebSocket, if one exists. */
  factory?: RelaySocketFactory;
  /** Auto-reconnect with lane-A backoff after a retryable close.
   *  Default false: one owner tap = one attempt, no surprise sockets.
   *  When true, the tap that connected also authorizes the retries;
   *  stop()/close() cancels them. */
  autoReconnect?: boolean;
  backoffPolicy?: BackoffPolicy;
  /** Injected timer seam; default setTimeout/clearTimeout. */
  schedule?: (fn: () => void, ms: number) => unknown;
  cancelSchedule?: (handle: unknown) => void;
  rng?: () => number;
  now?: () => number;
  onMessage?: (m: WsRelayMessage) => void;
  onSnapshot?: (s: WsRelaySnapshot) => void;
}

export class WsRelayClient {
  readonly execution = 'DISABLED' as const;
  private opts: WsRelayClientOptions;
  private socket: RelaySocketLike | null = null;
  private generation = 0;      // stale-socket events are ignored
  private phase: WsRelayPhase = 'IDLE';
  private socketOpen = false;
  private messages = 0;
  private lastMessageAt: number | null = null;
  private backoff: BackoffState = { ...INITIAL_BACKOFF_STATE };
  private timer: unknown = null;
  private ownerStopped = false;

  constructor(opts: WsRelayClientOptions) { this.opts = opts; }

  get snapshot(): WsRelaySnapshot {
    return { phase: this.phase,
      connection: this.phase === 'MEASURED'
        ? 'CONNECTED_MEASURED' : 'NOT_CONNECTED',
      socketOpen: this.socketOpen, execution: 'DISABLED',
      messageCount: this.messages, lastMessageAt: this.lastMessageAt,
      reconnectAttempt: this.backoff.attempt,
      nextDelayMs: this.backoff.nextDelayMs,
      lastCloseCode: this.backoff.lastCloseCode };
  }
  get connection(): 'NOT_CONNECTED' | 'CONNECTED_MEASURED' {
    return this.snapshot.connection;
  }

  private emit(): void { this.opts.onSnapshot?.(this.snapshot); }
  private setPhase(p: WsRelayPhase): void { this.phase = p; this.emit(); }

  /** Owner-tap connect. Returns problems; [] = attempt started
   *  (started is not connected — see snapshot.connection). */
  connect(tap: OwnerTap): string[] {
    if (!hasOwnerTap(tap)) {
      return ['OWNER_TAP_REQUIRED: relay connect runs only behind '
        + 'an explicit owner tap; nothing was opened'];
    }
    const problems = wsRelayUrlProblems(this.opts.url);
    if (problems.length) return problems;
    if (this.socket || this.timer !== null) {
      return ['already connecting/open/waiting; close() first'];
    }
    this.ownerStopped = false;
    this.backoff = { ...INITIAL_BACKOFF_STATE };
    return this.openSocket();
  }

  private openSocket(): string[] {
    const factory = this.opts.factory
      ?? (typeof WebSocket === 'function'
        ? (url: string) => new WebSocket(url) as unknown as RelaySocketLike
        : null);
    if (!factory) {
      this.setPhase('ERROR');
      return ['WebSocket unsupported in this runtime; NOT_CONNECTED'];
    }
    let socket: RelaySocketLike;
    try { socket = factory(this.opts.url); } catch {
      this.setPhase('ERROR');
      return ['WebSocket factory threw; NOT_CONNECTED, nothing claimed'];
    }
    const gen = ++this.generation;
    this.socket = socket;
    this.socketOpen = false;
    this.setPhase('CONNECTING');
    socket.addEventListener('open', () => {
      if (gen !== this.generation) return;
      this.socketOpen = true;
      this.backoff = backoffReduce(this.backoff, { type: 'OPENED' },
        this.opts.backoffPolicy ?? DEFAULT_BACKOFF, this.opts.rng);
      // Open alone proves nothing about the relay stream.
      this.setPhase(this.messages > 0 ? 'MEASURED' : 'OPEN_AWAITING_MESSAGE');
    });
    socket.addEventListener('message', (ev) => {
      if (gen !== this.generation) return;
      const text = typeof ev.data === 'string' ? ev.data : null;
      const byteLength = text !== null ? enc.encode(text).length
        : ev.data instanceof ArrayBuffer ? ev.data.byteLength
        : ArrayBuffer.isView(ev.data) ? ev.data.byteLength : null;
      let json: unknown = null;
      if (text !== null) { try { json = JSON.parse(text); } catch { json = null; } }
      this.messages += 1;
      this.lastMessageAt = (this.opts.now ?? Date.now)();
      this.setPhase('MEASURED');   // first real message = measured
      this.opts.onMessage?.({ text, byteLength, json,
        receivedAt: this.lastMessageAt, count: this.messages });
    });
    socket.addEventListener('error', () => {
      if (gen !== this.generation) return;
      if (this.phase !== 'MEASURED') this.setPhase('ERROR');
    });
    socket.addEventListener('close', (ev) => {
      if (gen !== this.generation) return;
      this.socket = null;
      this.socketOpen = false;
      const code = typeof ev.code === 'number' ? ev.code : 1006;
      if (this.ownerStopped) { this.setPhase('STOPPED'); return; }
      this.backoff = backoffReduce(this.backoff, { type: 'CLOSED', code },
        this.opts.backoffPolicy ?? DEFAULT_BACKOFF, this.opts.rng);
      if (this.opts.autoReconnect && this.backoff.phase === 'WAITING'
        && this.backoff.nextDelayMs !== null) {
        const schedule = this.opts.schedule
          ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
        this.setPhase('WAITING_RECONNECT');
        this.timer = schedule(() => {
          this.timer = null;
          if (!this.ownerStopped) this.openSocket();
        }, this.backoff.nextDelayMs);
      } else {
        this.setPhase(this.backoff.phase === 'EXHAUSTED'
          ? 'EXHAUSTED' : 'CLOSED');
      }
    });
    return [];
  }

  /** Read-only seam: the relay exposes no subscribe/order surface
   *  to callers, so every send is refused, connected or not. */
  send(): { refused: true; reason: string; execution: 'DISABLED' } {
    return { refused: true, execution: 'DISABLED',
      reason: 'WS relay seam is observation-only; send/subscribe is '
        + 'not exposed and execution is DISABLED' };
  }

  /** Owner stop: cancel any pending reconnect and close the socket.
   *  Measured history (counts/timestamps) is kept, honestly labelled
   *  by phase STOPPED/CLOSED and connection NOT_CONNECTED. */
  close(): void {
    this.ownerStopped = true;
    if (this.timer !== null) {
      (this.opts.cancelSchedule
        ?? ((h: unknown) => clearTimeout(h as ReturnType<typeof setTimeout>))
      )(this.timer);
      this.timer = null;
    }
    this.generation += 1;      // in-flight events become stale
    const socket = this.socket;
    this.socket = null;
    this.socketOpen = false;
    this.backoff = backoffReduce(this.backoff, { type: 'STOP' },
      this.opts.backoffPolicy ?? DEFAULT_BACKOFF, this.opts.rng);
    try { socket?.close(1000, 'owner stop'); } catch { /* already gone */ }
    this.setPhase('STOPPED');
  }
}

export function createWsRelayClient(opts: WsRelayClientOptions): WsRelayClient {
  return new WsRelayClient(opts);
}

/* ==================================================================
 * 3. socket.socketio — Socket.IO / MQTT / gRPC-web injected-
 *    transport clients. No library is bundled; the caller injects
 *    a transport it constructed (after an owner ruling to add one).
 *    Without a transport every connect is an honest refusal naming
 *    the missing pieces. Writes (emit/publish) refuse always;
 *    gRPC-web calls refuse unless the method is on the caller's
 *    read-only allowlist. NOT_CONNECTED until a real message /
 *    successful read-only response is observed.
 * ================================================================== */

export interface InjectedMessage {
  channel: string;             // event name / topic / method
  payload: unknown;
  receivedAt: number;
  count: number;
}

export interface SocketIoTransportLike {
  connect(): void | Promise<void>;
  disconnect(): void;
  on(event: string, cb: (payload: unknown) => void): void;
  emit?(event: string, payload: unknown): void;  // never called
}
export interface MqttTransportLike {
  connect(): void | Promise<void>;
  disconnect(): void;
  subscribe(topic: string, cb: (payload: unknown) => void): void;
  publish?(topic: string, payload: unknown): void;  // never called
}
export interface GrpcWebTransportLike {
  connect?(): void | Promise<void>;
  disconnect?(): void;
  unary(method: string, request: unknown): Promise<unknown>;
}
export type InjectedTransport =
  SocketIoTransportLike | MqttTransportLike | GrpcWebTransportLike;

export type InjectedSocketPhase =
  | 'NOT_CONNECTED' | 'CONNECTING' | 'OPEN_AWAITING_MESSAGE'
  | 'MEASURED' | 'CLOSED' | 'ERROR' | 'REFUSED_NO_TRANSPORT';

export interface InjectedConnectResult {
  ok: boolean;                 // true = attempt started, not connected
  id: SocketSeamId;
  phase: InjectedSocketPhase;
  connection: 'NOT_CONNECTED' | 'CONNECTED_MEASURED';
  execution: 'DISABLED';
  refused: boolean;
  reason: string;
  missing: string[];
}

export interface InjectedSocketClientOptions {
  transport?: InjectedTransport;
  /** gRPC-web only: methods the caller attests are read-only.
   *  Anything else (and everything without a transport) refuses. */
  readOnlyMethods?: string[];
  now?: () => number;
  onMessage?: (m: InjectedMessage) => void;
}

export class InjectedSocketClient {
  readonly execution = 'DISABLED' as const;
  private id: SocketSeamId;
  private opts: InjectedSocketClientOptions;
  private phase: InjectedSocketPhase = 'NOT_CONNECTED';
  private messages = 0;
  private lastMessageAt: number | null = null;

  constructor(id: SocketSeamId, opts: InjectedSocketClientOptions = {}) {
    this.id = id;
    this.opts = opts;
  }

  get seamId(): SocketSeamId { return this.id; }
  get transportInjected(): boolean { return !!this.opts.transport; }
  get currentPhase(): InjectedSocketPhase { return this.phase; }
  get connection(): 'NOT_CONNECTED' | 'CONNECTED_MEASURED' {
    return this.phase === 'MEASURED' ? 'CONNECTED_MEASURED' : 'NOT_CONNECTED';
  }
  get messageCount(): number { return this.messages; }
  get lastMessageAtMs(): number | null { return this.lastMessageAt; }

  private missingPieces(): string[] {
    return socketSeams().find((s) => s.id === this.id)?.missing ?? [];
  }
  private refusal(phase: InjectedSocketPhase, reason: string,
    missing: string[] = []): InjectedConnectResult {
    this.phase = phase;
    return { ok: false, id: this.id, phase, connection: this.connection,
      execution: 'DISABLED', refused: true, reason, missing };
  }
  private measured(channel: string, payload: unknown): void {
    this.messages += 1;
    this.lastMessageAt = (this.opts.now ?? Date.now)();
    this.phase = 'MEASURED';
    this.opts.onMessage?.({ channel, payload,
      receivedAt: this.lastMessageAt, count: this.messages });
  }

  /** Owner-tap connect through the injected transport only.
   *  No transport = refusal; transport connect resolving is still
   *  only OPEN_AWAITING_MESSAGE, never a connection claim. */
  async connect(tap: OwnerTap): Promise<InjectedConnectResult> {
    if (!hasOwnerTap(tap)) {
      return this.refusal('NOT_CONNECTED',
        'OWNER_TAP_REQUIRED: socket connect runs only behind an '
        + 'explicit owner tap; transport was not touched');
    }
    const t = this.opts.transport;
    if (!t) {
      return this.refusal('REFUSED_NO_TRANSPORT',
        `${this.id} has no injected transport and no bundled library; `
        + 'refusing to fake a connect', this.missingPieces());
    }
    if (this.phase === 'CONNECTING' || this.phase === 'MEASURED'
      || this.phase === 'OPEN_AWAITING_MESSAGE') {
      return this.refusal(this.phase, 'already connecting/open; disconnect() first');
    }
    this.phase = 'CONNECTING';
    try {
      const connectable = t as { connect?: () => void | Promise<void> };
      await connectable.connect?.();
    } catch {
      return this.refusal('ERROR',
        `${this.id} transport connect failed; NOT_CONNECTED, nothing claimed`);
    }
    this.phase = 'OPEN_AWAITING_MESSAGE';
    return { ok: true, id: this.id, phase: this.phase,
      connection: 'NOT_CONNECTED', execution: 'DISABLED', refused: false,
      reason: 'transport connect resolved; still NOT_CONNECTED until '
        + 'the first real message/response is observed', missing: [] };
  }

  /** Subscribe/on through the transport (observation only).
   *  Refuses without a transport or before connect. */
  subscribe(channel: string): { ok: boolean; refused: boolean; reason: string } {
    const t = this.opts.transport;
    if (!t) {
      return { ok: false, refused: true,
        reason: `${this.id} has no injected transport; cannot subscribe` };
    }
    if (this.phase !== 'OPEN_AWAITING_MESSAGE' && this.phase !== 'MEASURED') {
      return { ok: false, refused: true,
        reason: 'not open; owner-tap connect() first' };
    }
    if (this.id === 'socket.io') {
      (t as SocketIoTransportLike).on(channel,
        (payload) => this.measured(channel, payload));
    } else if (this.id === 'mqtt') {
      (t as MqttTransportLike).subscribe(channel,
        (payload) => this.measured(channel, payload));
    } else {
      return { ok: false, refused: true,
        reason: 'gRPC-web has no subscribe here; use call() with a '
          + 'read-only allowlisted method' };
    }
    return { ok: true, refused: false,
      reason: `subscribed to ${channel}; NOT_CONNECTED until a real `
        + 'message arrives on it' };
  }

  /** Socket.IO emit / MQTT publish: writes, refused always. */
  emitOrPublish(): { refused: true; reason: string; execution: 'DISABLED' } {
    return { refused: true, execution: 'DISABLED',
      reason: `${this.id} emit/publish is a write and is not exposed; `
        + 'observation only, execution DISABLED' };
  }

  /** gRPC-web unary call: only with a transport AND a caller-
   *  attested read-only method. A real response is the measured
   *  event that may move this instance to CONNECTED_MEASURED. */
  async call(method: string, request: unknown): Promise<{
    ok: boolean; refused: boolean; reason: string; response: unknown;
    connection: 'NOT_CONNECTED' | 'CONNECTED_MEASURED';
    execution: 'DISABLED';
  }> {
    const base = { response: null as unknown, execution: 'DISABLED' as const };
    if (this.id !== 'grpc-web') {
      return { ...base, ok: false, refused: true, connection: this.connection,
        reason: `call() is gRPC-web only; ${this.id} is subscribe-only here` };
    }
    const t = this.opts.transport as GrpcWebTransportLike | undefined;
    if (!t || typeof t.unary !== 'function') {
      return { ...base, ok: false, refused: true, connection: this.connection,
        reason: 'grpc-web has no injected transport; refusing to fake a call' };
    }
    if (!(this.opts.readOnlyMethods ?? []).includes(method)) {
      return { ...base, ok: false, refused: true, connection: this.connection,
        reason: `method ${method} is not on the read-only allowlist; `
          + 'refused (mutations/writes need their own owner ruling)' };
    }
    if (this.phase !== 'OPEN_AWAITING_MESSAGE' && this.phase !== 'MEASURED') {
      return { ...base, ok: false, refused: true, connection: this.connection,
        reason: 'not open; owner-tap connect() first' };
    }
    try {
      const response = await t.unary(method, request);
      this.measured(method, response);
      return { ok: true, refused: false, response,
        connection: this.connection, execution: 'DISABLED',
        reason: 'read-only call answered by the injected transport' };
    } catch {
      this.phase = 'ERROR';
      return { ...base, ok: false, refused: false, connection: this.connection,
        reason: 'read-only call failed in transport; nothing claimed' };
    }
  }

  disconnect(): void {
    const t = this.opts.transport as
      { disconnect?: () => void } | undefined;
    try { t?.disconnect?.(); } catch { /* transport already gone */ }
    this.phase = 'CLOSED';
  }
}

export function createInjectedSocketClient(
  id: SocketSeamId, opts: InjectedSocketClientOptions = {},
): InjectedSocketClient {
  return new InjectedSocketClient(id, opts);
}

/* ---- Lane summary: the three completed PARTIAL rows, honestly ---- */

export interface HooksCompleteARow {
  id: 'api.webhook-inbound' | 'socket.ws-relay' | 'socket.socketio';
  hook: 'PRESENT_SEAM';        // seam code present; not mounted/live
  connection: 'NOT_CONNECTED'; // always, in this registry
  execution: 'DISABLED';
  evidence: string[];
  completes: string;           // what was PARTIAL, now seamed
  stillMissing: string;        // exact next honest step
}

export function hooksCompleteARows(): HooksCompleteARow[] {
  return [
    { id: 'api.webhook-inbound', hook: 'PRESENT_SEAM',
      connection: 'NOT_CONNECTED', execution: 'DISABLED',
      evidence: ['src/hooks-complete-a.ts', 'src/hooks-lane-c-webhook-guard.ts'],
      completes: 'Mountable WebhookReceiver handler (method/size gates, '
        + 'injected secret provider or verifier, HMAC freshness + replay '
        + 'guard, onEvent only after verification, Fetch adapter); '
        + 'secret values never stored or echoed',
      stillMissing: 'No route is mounted and no server secret is placed; '
        + 'mount server-side + place the provider secret in the platform '
        + 'secret store, then a real signed delivery measures the leg' },
    { id: 'socket.ws-relay', hook: 'PRESENT_SEAM',
      connection: 'NOT_CONNECTED', execution: 'DISABLED',
      evidence: ['src/hooks-complete-a.ts', 'src/hooks-lane-a-backoff.ts',
        'netlify/functions/mti6-proxy-wsrelay.mjs'],
      completes: 'Owner-tap WsRelayClient seam (injected WebSocket factory, '
        + 'wss/credential-URL refusal, lane-A backoff reconnect, read-only '
        + 'send refusal); NOT_CONNECTED until first real message',
      stillMissing: 'Relay deploy + gateway auth + short-lived credential '
        + 'ruling before any browser-direct socket; snapshot polling via '
        + 'the gateway remains the measured path today' },
    { id: 'socket.socketio', hook: 'PRESENT_SEAM',
      connection: 'NOT_CONNECTED', execution: 'DISABLED',
      evidence: ['src/hooks-complete-a.ts', 'src/hooks-lane-a-socket-seams.ts'],
      completes: 'Injected-transport clients for Socket.IO / MQTT / '
        + 'gRPC-web (owner-tap connect, subscribe-only, emit/publish '
        + 'refused, gRPC read-only allowlist); refusal without transport',
      stillMissing: 'No library bundled and no endpoint/broker/proxy '
        + 'configured; owner ruling to add a client + named endpoint, '
        + 'then inject its transport here' },
  ];
}

/** Honesty validator for the lane rows, [] = clean. */
export function hooksCompleteAProblems(
  rows: HooksCompleteARow[] = hooksCompleteARows(),
): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    if (seen.has(r.id)) out.push(`duplicate id ${r.id}`);
    seen.add(r.id);
    if (r.connection !== 'NOT_CONNECTED') {
      out.push(`${r.id}: registry claims a connection it never measured`);
    }
    if (r.execution !== 'DISABLED') out.push(`${r.id}: execution must be DISABLED`);
    if (!r.evidence.length || !r.stillMissing) {
      out.push(`${r.id}: evidence and stillMissing are required`);
    }
    if (/sk-[A-Za-z0-9]|Bearer\s+[A-Za-z0-9._-]{12,}/.test(JSON.stringify(r))) {
      out.push(`${r.id}: credential-shaped value in row`);
    }
  }
  for (const id of ['api.webhook-inbound', 'socket.ws-relay', 'socket.socketio']) {
    if (!seen.has(id)) out.push(`missing lane row ${id}`);
  }
  if (canExecuteTransaction() !== false) {
    out.push('canExecuteTransaction must return false');
  }
  return out;
}
