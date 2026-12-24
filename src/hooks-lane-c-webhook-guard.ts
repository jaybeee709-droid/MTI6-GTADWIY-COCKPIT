/* MTI6 Hooks Lane C — webhook signature + replay guard logic.
 * Closes audit gap api.webhook-inbound ("no general webhook
 * receiver; verified signature, replay guard" missing).
 *
 * Truth discipline:
 *  - This is verification LOGIC, not a receiver: no route is
 *    mounted, no provider is connected, nothing here claims a
 *    webhook has ever arrived. A server route must still be wired
 *    (and its secret placed server-side) before any leg is live.
 *  - The secret is passed in by the caller per call, never stored,
 *    logged, or echoed in results. Secrets never ship in client
 *    code — call this server-side only.
 *  - Default replay store is in-memory LOCAL_ONLY: it forgets on
 *    restart and does not span instances. Honest label, not a
 *    durable guarantee; inject a persistent store server-side.
 *  - Order matters: freshness -> signature -> replay-record, so a
 *    forged delivery cannot poison the replay store.
 *  - No signing of transactions, no sending, no money movement.
 *    (HMAC verification of an inbound payload is not execution.)
 * Erasable TS only. WebCrypto (browser + Node >= 19 global). */

export const WEBHOOK_GUARD_EXECUTION = 'DISABLED' as const;
export function canExecuteTransaction(): false { return false; }

export type WebhookRejectReason =
  | 'MISSING_SIGNATURE' | 'MALFORMED_SIGNATURE' | 'BAD_SIGNATURE'
  | 'MISSING_TIMESTAMP' | 'MALFORMED_TIMESTAMP'
  | 'STALE_TIMESTAMP' | 'FUTURE_TIMESTAMP' | 'REPLAY';

export type WebhookVerdict =
  | { ok: true; replayKey: string; replayStoreKind: string }
  | { ok: false; reason: WebhookRejectReason };

export interface ReplayStore {
  kind: string; // e.g. 'MEMORY_LOCAL_ONLY' — surfaced, never hidden
  /** Atomically record key if unseen. True = first sighting. */
  checkAndRecord(key: string, expiresAtMs: number): Promise<boolean> | boolean;
}

/** In-memory replay store with TTL + bounded size (oldest evicted).
 *  LOCAL_ONLY: per-process, lost on restart. */
export class MemoryReplayStore implements ReplayStore {
  kind = 'MEMORY_LOCAL_ONLY';
  private seen = new Map<string, number>();
  private maxEntries: number;
  private now: () => number;
  constructor(opts: { maxEntries?: number; now?: () => number } = {}) {
    this.maxEntries = Math.max(16, opts.maxEntries ?? 10_000);
    this.now = opts.now ?? Date.now;
  }
  checkAndRecord(key: string, expiresAtMs: number): boolean {
    const t = this.now();
    for (const [k, exp] of this.seen) if (exp <= t) this.seen.delete(k);
    if (this.seen.has(key)) return false;
    this.seen.set(key, expiresAtMs);
    while (this.seen.size > this.maxEntries) {
      const oldest = this.seen.keys().next().value as string;
      this.seen.delete(oldest);
    }
    return true;
  }
  get size(): number { return this.seen.size; }
}

/** Shared default: MEMORY_LOCAL_ONLY, per-process, lost on restart. */
export const defaultReplayStore = new MemoryReplayStore();

const enc = new TextEncoder();

function hexToBytes(hex: string): Uint8Array | null {
  if (!/^[0-9a-fA-F]+$/.test(hex) || hex.length % 2 !== 0) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function base64ToBytes(b64: string): Uint8Array | null {
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return out;
  } catch { return null; }
}

/** Parse common signature header shapes into raw HMAC bytes:
 *  "<hex>", "sha256=<hex>", "sha256=<base64>", and Stripe-style
 *  "t=<sec>,v1=<hex>" (timestamp also returned when present). */
export function parseSignatureHeader(
  header: string | null | undefined,
): { signature: Uint8Array; timestampSec: number | null } | null {
  if (!header || !header.trim()) return null;
  let value = header.trim();
  let timestampSec: number | null = null;
  if (value.includes('=') && value.includes(',')) {
    const parts = Object.fromEntries(value.split(',').map((p) => {
      const i = p.indexOf('=');
      return [p.slice(0, i).trim(), p.slice(i + 1).trim()];
    }));
    if (parts.t && /^\d+$/.test(parts.t)) timestampSec = Number(parts.t);
    value = parts.v1 ?? parts.sha256 ?? '';
    if (!value) return null;
  } else if (/^sha256=/i.test(value)) {
    value = value.slice('sha256='.length).trim();
  }
  const bytes = /^[0-9a-fA-F]+$/.test(value)
    ? hexToBytes(value) : base64ToBytes(value);
  if (!bytes || bytes.length === 0) return null;
  return { signature: bytes, timestampSec };
}

/** Constant-time equality (length leak only, as usual). */
export function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function hmacSha256(secret: string, data: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, data as BufferSource));
}

async function sha256Hex(data: Uint8Array): Promise<string> {
  const digest = new Uint8Array(
    await crypto.subtle.digest('SHA-256', data as BufferSource));
  return [...digest].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export interface WebhookGuardOptions {
  /** Server-side secret, supplied per call. Never stored/logged. */
  secret: string;
  signatureHeader: string | null | undefined;
  /** Header timestamp (sec or ms) when not inside the signature. */
  timestampHeader?: string | null;
  /** Raw body exactly as received — re-serialized JSON breaks HMAC. */
  rawBody: string | Uint8Array;
  /** 'body' = HMAC(body); 'timestamp.body' = Stripe-style. */
  signedPayload?: 'body' | 'timestamp.body';
  /** Freshness window. Default 300s. */
  toleranceSec?: number;
  /** Provider/event id for the replay key; falls back to a hash of
   *  signature+body so raw payloads are never stored. */
  eventId?: string;
  provider?: string;
  replayStore?: ReplayStore;
  now?: () => number;
}

export async function verifyWebhook(
  opts: WebhookGuardOptions,
): Promise<WebhookVerdict> {
  const now = opts.now ?? Date.now;
  const toleranceMs = Math.max(1, opts.toleranceSec ?? 300) * 1000;
  if (!opts.signatureHeader || !opts.signatureHeader.trim()) {
    return { ok: false, reason: 'MISSING_SIGNATURE' };
  }
  const parsed = parseSignatureHeader(opts.signatureHeader);
  if (!parsed) return { ok: false, reason: 'MALFORMED_SIGNATURE' };

  // Freshness first: cheap reject, and stale replays never reach
  // the signature check or the replay store.
  let tsMs: number | null = null;
  if (parsed.timestampSec !== null) tsMs = parsed.timestampSec * 1000;
  else if (opts.timestampHeader) {
    const raw = Number(opts.timestampHeader.trim());
    if (!Number.isFinite(raw) || raw <= 0) {
      return { ok: false, reason: 'MALFORMED_TIMESTAMP' };
    }
    tsMs = raw > 1e12 ? raw : raw * 1000; // ms vs sec
  }
  if (tsMs === null) return { ok: false, reason: 'MISSING_TIMESTAMP' };
  const skew = now() - tsMs;
  if (skew > toleranceMs) return { ok: false, reason: 'STALE_TIMESTAMP' };
  if (skew < -toleranceMs) return { ok: false, reason: 'FUTURE_TIMESTAMP' };

  const body = typeof opts.rawBody === 'string'
    ? enc.encode(opts.rawBody) : opts.rawBody;
  const signed = (opts.signedPayload ?? 'body') === 'timestamp.body'
    ? enc.encode(`${Math.floor(tsMs / 1000)}.`)
    : null;
  const payload = signed
    ? new Uint8Array([...signed, ...body]) : body;
  const expected = await hmacSha256(opts.secret, payload);
  if (!timingSafeEqual(expected, parsed.signature)) {
    return { ok: false, reason: 'BAD_SIGNATURE' };
  }

  // Signature proven: now replay. Key stores no raw body/secret.
  // Default store is a shared per-process singleton — a fresh
  // store per call would remember nothing and guard nothing.
  const store = opts.replayStore ?? defaultReplayStore;
  const replayKey = opts.eventId
    ? `${opts.provider ?? 'webhook'}:${opts.eventId}`
    : `${opts.provider ?? 'webhook'}:sha256:${await sha256Hex(
      new Uint8Array([...parsed.signature, ...body]))}`;
  const first = await store.checkAndRecord(replayKey, tsMs + toleranceMs);
  if (!first) return { ok: false, reason: 'REPLAY' };
  return { ok: true, replayKey, replayStoreKind: store.kind };
}
