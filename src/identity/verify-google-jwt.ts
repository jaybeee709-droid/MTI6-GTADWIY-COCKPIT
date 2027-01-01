/* Google ID token verification — shared by the Control Plane Worker
 * and the app (in-browser verification of the GIS token).
 *
 * F1 (Identity), 2026-12-07. Hand-rolled Web Crypto RS256 verification:
 * zero dependencies, the proven Workers path (Cloudflare's own blog
 * demonstrates the exact key-import-plus-verify flow). google-auth-library
 * is UNVERIFIED in a Worker — do not adopt it here. jose's exact API was
 * not fetched live — do not swap it in without verifying its docs first.
 *
 * What this module does (Knowledge Pack §1.7, the acceptance spec):
 *   1. shape — exactly three base64url segments
 *   2. header — pin alg to RS256 server-side; require kid
 *   3. key — look up kid in the cached JWKS from the PINNED URL
 *      (https://www.googleapis.com/oauth2/v3/certs); re-fetch once on an
 *      unknown kid (rotation); never fetch keys from a URL named in
 *      the token (no jku/x5u)
 *   4. signature — RSASSA-PKCS1-v1_5 + SHA-256 over the ASCII bytes
 *      of header.payload; on failure the payload is NEVER read
 *   5. claims — iss, aud (exact client ID, from server config),
 *      exp (present, in the future), iat, sub
 *   6. owner — email_verified true and email exactly the owner's
 *      address; sub is the stable user id, never the email
 *
 * The Google ID token is proof of identity, NOT a session. Verify it
 * once, then issue the Control Plane's own short-lived session token
 * (see session-token.ts) and never store or re-use the Google token.
 * Google cannot revoke an ID token — revocation is the Control
 * Plane's job (expiry + server-side session row / blocklist).
 *
 * Never use Google's tokeninfo endpoint in production (debugging
 * only, throttled, per-request round-trip to Google).
 */

/** The owner's Google account — the single source of truth for the
 *  owner-email constant. src/owner-lock.ts re-exports it so existing
 *  imports keep working; the Worker imports it from here. */
export const OWNER_EMAIL = 'jaybeee709@gmail.com';

/** Pinned Google JWKS URL. Never take a key URL from a token. */
export const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';

/** The only accepted issuers (Google's backend-auth guide). */
export const GOOGLE_ISSUERS = [
  'https://accounts.google.com',
  'accounts.google.com',
] as const;

export type GoogleJwtFailureReason =
  | 'NOT_CONFIGURED'
  | 'BAD_SHAPE'
  | 'BAD_HEADER'
  | 'BAD_ALG'
  | 'MISSING_KID'
  | 'JWKS_FETCH_FAILED'
  | 'UNKNOWN_KID'
  | 'BAD_SIGNATURE'
  | 'BAD_ISSUER'
  | 'BAD_AUDIENCE'
  | 'EXPIRED'
  | 'MISSING_EXP'
  | 'BAD_IAT'
  | 'MISSING_SUB'
  | 'BAD_OWNER';

export interface GoogleJwtSuccess {
  ok: true;
  /** Stable user id — the only identifier to key sessions on. */
  sub: string;
  /** Server-verified owner email (email_verified true + exact match). */
  email: string;
  emailVerified: true;
  /** Non-fatal observations (e.g. a token lifetime far beyond the
   *  expected ~1 hour). Logged by the caller, never silently ignored. */
  warnings: string[];
}

export interface GoogleJwtFailure {
  ok: false;
  reason: GoogleJwtFailureReason;
  message: string;
}

export type GoogleJwtResult = GoogleJwtSuccess | GoogleJwtFailure;

/* ------------------------------------------------------------------ */
/* base64url helpers (no atob — works in Workers, browsers, Node).     */
/* ------------------------------------------------------------------ */

const B64URL_RE = /^[A-Za-z0-9_-]*$/;

/** A JWK as Google publishes it. TS's lib.dom JsonWebKey omits
 *  `kid`, so the key id is declared here — it is a standard JWK
 *  member (RFC 7517) and Google's JWKS always carries it. */
export type JwkWithKid = JsonWebKey & { kid?: string };

export function base64UrlDecodeToBytes(input: string): Uint8Array<ArrayBuffer> {
  if (!B64URL_RE.test(input)) {
    throw new Error('Invalid base64url characters.');
  }
  const padded = input + '='.repeat((4 - (input.length % 4)) % 4);
  const b64 = padded.replace(/-/g, '+').replace(/_/g, '/');
  // Binary-string decode without atob: decode each quartet manually.
  const bytes: number[] = [];
  for (let i = 0; i < b64.length; i += 4) {
    const c0 = b64CharValue(b64[i]);
    const c1 = b64CharValue(b64[i + 1]);
    const c2 = b64[i + 2] === '=' ? 64 : b64CharValue(b64[i + 2]);
    const c3 = b64[i + 3] === '=' ? 64 : b64CharValue(b64[i + 3]);
    if (c0 > 63 || c1 > 63 || c2 > 64 || c3 > 64) {
      throw new Error('Invalid base64url characters.');
    }
    const triple = (c0 << 18) | (c1 << 12) | ((c2 & 63) << 6) | (c3 & 63);
    bytes.push((triple >> 16) & 0xff);
    if (c2 !== 64) bytes.push((triple >> 8) & 0xff);
    if (c3 !== 64) bytes.push(triple & 0xff);
  }
  return new Uint8Array(bytes);
}

function b64CharValue(ch: string): number {
  const code = ch.charCodeAt(0);
  if (code >= 65 && code <= 90) return code - 65; // A-Z
  if (code >= 97 && code <= 122) return code - 97 + 26; // a-z
  if (code >= 48 && code <= 57) return code - 48 + 52; // 0-9
  if (ch === '+') return 62;
  if (ch === '/') return 63;
  return 64; // '=' padding
}

export function base64UrlDecodeToString(input: string): string {
  return new TextDecoder().decode(base64UrlDecodeToBytes(input));
}

export function base64UrlEncode(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  // btoa-free: build base64 from the binary string via the same
  // quartet arithmetic, then make it URL-safe and unpadded.
  const alphabet =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < binary.length; i += 3) {
    const b0 = binary.charCodeAt(i);
    const b1 = i + 1 < binary.length ? binary.charCodeAt(i + 1) : 0;
    const b2 = i + 2 < binary.length ? binary.charCodeAt(i + 2) : 0;
    const triple = (b0 << 16) | (b1 << 8) | b2;
    out += alphabet[(triple >> 18) & 63];
    out += alphabet[(triple >> 12) & 63];
    out += i + 1 < binary.length ? alphabet[(triple >> 6) & 63] : '=';
    out += i + 2 < binary.length ? alphabet[triple & 63] : '=';
  }
  return out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function asciiBytes(s: string): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(s);
}

/* ------------------------------------------------------------------ */
/* JWKS fetching + caching.                                            */
/* ------------------------------------------------------------------ */

export interface JwksFetchResult {
  keys: JwkWithKid[];
  /** Cache lifetime in seconds, from the response Cache-Control. */
  maxAgeSeconds: number;
}

export type JwksFetcher = (url: string) => Promise<JwksFetchResult>;

function parseMaxAge(cacheControl: string | null): number {
  if (!cacheControl) return 3600;
  const m = /max-age\s*=\s*(\d+)/i.exec(cacheControl);
  const v = m ? Number.parseInt(m[1], 10) : Number.NaN;
  return Number.isFinite(v) && v > 0 ? v : 3600;
}

async function defaultFetchJwks(url: string): Promise<JwksFetchResult> {
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 10_000) : null;
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: 'application/json' },
      ...(controller ? { signal: controller.signal } : {}),
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
  if (!res.ok) {
    throw new Error(`JWKS fetch failed with HTTP ${res.status}.`);
  }
  const body = (await res.json()) as { keys?: unknown };
  if (!body || !Array.isArray(body.keys)) {
    throw new Error('JWKS response has no keys array.');
  }
  return {
    keys: body.keys as JwkWithKid[],
    maxAgeSeconds: parseMaxAge(res.headers.get('Cache-Control')),
  };
}

/* ------------------------------------------------------------------ */
/* Verifier.                                                           */
/* ------------------------------------------------------------------ */

export interface GoogleJwtVerifierOptions {
  /** Override the JWKS fetcher (tests inject a stub; production
   *  uses the default fetch against the pinned URL). */
  fetchJwks?: JwksFetcher;
  /** Clock-skew leeway in seconds (default 120). */
  clockSkewSeconds?: number;
}

export interface GoogleJwtVerifier {
  verify(
    token: string,
    clientId: string | null,
    ownerEmail?: string,
    nowMs?: number,
  ): Promise<GoogleJwtResult>;
}

/**
 * Create a verifier with its own JWKS cache. One instance per
 * isolate (Worker module scope) or per page (app module scope).
 * The cache honours the JWKS response's Cache-Control max-age and
 * re-fetches once on an unknown kid (key rotation) — never on
 * every request.
 */
export function createGoogleJwtVerifier(
  opts: GoogleJwtVerifierOptions = {},
): GoogleJwtVerifier {
  const fetchJwks = opts.fetchJwks ?? defaultFetchJwks;
  const clockSkewSeconds = opts.clockSkewSeconds ?? 120;
  let cache: { keys: Map<string, JwkWithKid>; fetchedAtMs: number; maxAgeMs: number } | null = null;

  async function loadJwks(
    forceRefresh: boolean,
    nowMs: number,
  ): Promise<Map<string, JwkWithKid> | null> {
    if (!forceRefresh && cache && nowMs - cache.fetchedAtMs < cache.maxAgeMs) {
      return cache.keys;
    }
    let result: JwksFetchResult;
    try {
      result = await fetchJwks(GOOGLE_JWKS_URL);
    } catch {
      return null;
    }
    const map = new Map<string, JwkWithKid>();
    for (const key of result.keys) {
      if (key && typeof key.kid === 'string' && key.kid.length > 0) {
        map.set(key.kid, key);
      }
    }
    cache = {
      keys: map,
      fetchedAtMs: nowMs,
      maxAgeMs: Math.max(60_000, result.maxAgeSeconds * 1000),
    };
    return map;
  }

  async function verify(
    token: string,
    clientId: string | null,
    ownerEmail: string = OWNER_EMAIL,
    nowMs: number = Date.now(),
  ): Promise<GoogleJwtResult> {
    const fail = (reason: GoogleJwtFailureReason, message: string): GoogleJwtFailure => ({
      ok: false,
      reason,
      message,
    });
    if (!clientId) {
      return fail(
        'NOT_CONFIGURED',
        'No Google client ID is configured, so the audience cannot be checked.',
      );
    }
    if (typeof token !== 'string' || token.length === 0) {
      return fail('BAD_SHAPE', 'No ID token was supplied.');
    }

    // 1. Shape — exactly three base64url segments.
    const parts = token.split('.');
    if (parts.length !== 3 || parts.some((p) => p.length === 0)) {
      return fail('BAD_SHAPE', 'The ID token is not three base64url segments.');
    }
    const [headerPart, payloadPart, signaturePart] = parts;

    // 2. Header — pin the algorithm server-side; require kid.
    //    The alg header is attacker-controlled: never let it choose.
    let header: { alg?: unknown; kid?: unknown };
    try {
      header = JSON.parse(base64UrlDecodeToString(headerPart)) as {
        alg?: unknown;
        kid?: unknown;
      };
    } catch {
      return fail('BAD_HEADER', 'The ID token header is not valid JSON.');
    }
    if (header.alg !== 'RS256') {
      return fail(
        'BAD_ALG',
        `The ID token algorithm is not RS256 (got ${String(header.alg)}).`,
      );
    }
    if (typeof header.kid !== 'string' || header.kid.length === 0) {
      return fail('MISSING_KID', 'The ID token header has no key id.');
    }

    // 3. Key — look up kid in the cached JWKS; re-fetch once on an
    //    unknown kid (rotation). Never fetch keys from a token URL.
    let keys = await loadJwks(false, nowMs);
    if (!keys) {
      return fail('JWKS_FETCH_FAILED', 'The Google JWKS could not be fetched.');
    }
    let jwk = keys.get(header.kid);
    if (!jwk) {
      keys = await loadJwks(true, nowMs);
      if (!keys) {
        return fail('JWKS_FETCH_FAILED', 'The Google JWKS could not be re-fetched.');
      }
      jwk = keys.get(header.kid);
    }
    if (!jwk) {
      return fail(
        'UNKNOWN_KID',
        'The ID token key id is not in the Google JWKS after a re-fetch.',
      );
    }

    // 4. Signature — RSASSA-PKCS1-v1_5 + SHA-256 over the ASCII
    //    bytes of header.payload. On failure the payload is NEVER read.
    let signature: Uint8Array<ArrayBuffer>;
    try {
      signature = base64UrlDecodeToBytes(signaturePart);
    } catch {
      return fail('BAD_SIGNATURE', 'The ID token signature is not valid base64url.');
    }
    let cryptoKey: CryptoKey;
    try {
      cryptoKey = await crypto.subtle.importKey(
        'jwk',
        jwk,
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['verify'],
      );
    } catch {
      return fail('BAD_SIGNATURE', 'The matched JWKS key could not be imported.');
    }
    let signatureOk: boolean;
    try {
      signatureOk = await crypto.subtle.verify(
        'RSASSA-PKCS1-v1_5',
        cryptoKey,
        signature,
        asciiBytes(`${headerPart}.${payloadPart}`),
      );
    } catch {
      return fail('BAD_SIGNATURE', 'Signature verification threw.');
    }
    if (!signatureOk) {
      return fail('BAD_SIGNATURE', 'The ID token signature does not verify.');
    }

    // 5. Claims — only now may the payload be trusted.
    let payload: {
      iss?: unknown;
      aud?: unknown;
      exp?: unknown;
      iat?: unknown;
      nbf?: unknown;
      sub?: unknown;
      email?: unknown;
      email_verified?: unknown;
    };
    try {
      payload = JSON.parse(base64UrlDecodeToString(payloadPart)) as typeof payload;
    } catch {
      return fail('BAD_SHAPE', 'The ID token payload is not valid JSON.');
    }
    const nowSeconds = Math.floor(nowMs / 1000);
    if (typeof payload.iss !== 'string' || !(GOOGLE_ISSUERS as readonly string[]).includes(payload.iss)) {
      return fail('BAD_ISSUER', 'The ID token issuer is not Google.');
    }
    if (payload.aud !== clientId) {
      return fail('BAD_AUDIENCE', 'The ID token was not issued for this app.');
    }
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
      return fail('MISSING_EXP', 'The ID token has no expiry.');
    }
    if (nowSeconds > payload.exp + clockSkewSeconds) {
      return fail('EXPIRED', 'The ID token has expired.');
    }
    if (typeof payload.iat !== 'number' || !Number.isFinite(payload.iat)) {
      return fail('BAD_IAT', 'The ID token has no issued-at time.');
    }
    if (payload.iat > nowSeconds + clockSkewSeconds) {
      return fail('BAD_IAT', 'The ID token was issued in the future.');
    }
    if (
      typeof payload.nbf === 'number' &&
      Number.isFinite(payload.nbf) &&
      nowSeconds < payload.nbf - clockSkewSeconds
    ) {
      return fail('BAD_IAT', 'The ID token is not yet valid.');
    }
    if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
      return fail('MISSING_SUB', 'The ID token has no subject.');
    }

    // 6. Owner — email_verified true and the exact owner address.
    //    sub is the stable identifier; the email is the owner check.
    if (
      payload.email_verified !== true ||
      typeof payload.email !== 'string' ||
      payload.email.trim().toLowerCase() !== ownerEmail.toLowerCase()
    ) {
      return fail('BAD_OWNER', 'The ID token is not the owner account.');
    }

    const warnings: string[] = [];
    const lifetimeSeconds = payload.exp - payload.iat;
    if (lifetimeSeconds > 2 * 3600) {
      // Google's example token lives 3,600 s. A wildly longer life is
      // not by itself a reject — but it must be logged and investigated,
      // never silently accepted. The caller logs warnings.
      warnings.push(
        `Google token lifetime is ${lifetimeSeconds} seconds, far beyond the expected ~1 hour.`,
      );
    }
    return {
      ok: true,
      sub: payload.sub,
      email: payload.email,
      emailVerified: true,
      warnings,
    };
  }

  return { verify };
}
