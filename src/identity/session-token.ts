/* Control Plane session token — the Control Plane's OWN token.
 *
 * F1 (Identity), 2026-12-07. After the Google ID token is verified
 * once (see verify-google-jwt.ts), the Control Plane mints this
 * short-lived, scope-bound token and never stores or re-uses the
 * Google token. The Google token is proof of identity, NOT a session.
 *
 * Design (Knowledge Pack §1.2–§1.3):
 * - Compact JWT, HS256 (HMAC-SHA-256) signed with the server-side
 *   session secret (MTI6_SESSION_SECRET, Cloudflare dashboard,
 *   entered by Daniel — never in code).
 * - Claims: sub (the Google sub, the stable user id), sid (session
 *   id), jti (unique token id), iss = the Control Plane itself,
 *   aud = the cockpit, scope (what the token authorises), iat, exp.
 * - Lifetime: 30 minutes (F1 decision — inside the brief's 15 min
 *   to 1 hour default). No refresh-token machinery in v1: re-auth
 *   (fresh Google sign-in + app password) mints a new one.
 * - Revocation is server-side, not in the token: every request
 *   checks the session row (Durable Object) is live and unrevoked,
 *   not just that the signature and exp pass. A JWT alone cannot
 *   be revoked — the session record IS the revocation mechanism.
 * - Keep personal data out of the payload: a signed JWT is readable
 *   by anyone holding it (base64, not encrypted).
 */

import { base64UrlDecodeToBytes, base64UrlDecodeToString, base64UrlEncode } from './verify-google-jwt';

export const SESSION_TOKEN_ISSUER = 'mti6-control-plane';
export const SESSION_TOKEN_AUDIENCE = 'mti6-cockpit';
/** F1 decision: 30-minute session lifetime (brief default 15 min–1 h). */
export const SESSION_TOKEN_LIFETIME_SECONDS = 1800;
/** The only scope minted in F1 — the owner scope. */
export const SESSION_TOKEN_SCOPE = 'owner';

export interface SessionClaims {
  sub: string;
  sid: string;
  jti: string;
  scope: string;
  iss: string;
  aud: string;
  iat: number;
  exp: number;
}

export type SessionTokenFailureReason =
  | 'BAD_SHAPE'
  | 'BAD_ALG'
  | 'BAD_SIGNATURE'
  | 'BAD_ISSUER'
  | 'BAD_AUDIENCE'
  | 'EXPIRED'
  | 'MISSING_CLAIM';

export type SessionTokenResult =
  | { ok: true; claims: SessionClaims }
  | { ok: false; reason: SessionTokenFailureReason; message: string };

function randomId(bytes = 16): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return base64UrlEncode(buf);
}

/** A fresh session id (the Durable Object address + the join key). */
export function newSessionId(): string {
  return `ses_${randomId(16)}`;
}

/** A fresh unique token id (jti). */
export function newTokenId(): string {
  return `jti_${randomId(16)}`;
}

async function importHmacKey(secret: string, usages: ('sign' | 'verify')[]): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    usages,
  );
}

/** Mint a session token. The caller must already have verified the
 *  Google token and the app password, and created the server-side
 *  session row this token joins to. */
export async function mintSessionToken(
  secret: string,
  opts: {
    sub: string;
    sid: string;
    jti?: string;
    scope?: string;
    lifetimeSeconds?: number;
    nowMs?: number;
  },
): Promise<string> {
  const nowSeconds = Math.floor((opts.nowMs ?? Date.now()) / 1000);
  const lifetime = opts.lifetimeSeconds ?? SESSION_TOKEN_LIFETIME_SECONDS;
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload: SessionClaims = {
    sub: opts.sub,
    sid: opts.sid,
    jti: opts.jti ?? newTokenId(),
    scope: opts.scope ?? SESSION_TOKEN_SCOPE,
    iss: SESSION_TOKEN_ISSUER,
    aud: SESSION_TOKEN_AUDIENCE,
    iat: nowSeconds,
    exp: nowSeconds + lifetime,
  };
  const headerPart = base64UrlEncode(new TextEncoder().encode(JSON.stringify(header)));
  const payloadPart = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const key = await importHmacKey(secret, ['sign']);
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`${headerPart}.${payloadPart}`),
  );
  return `${headerPart}.${payloadPart}.${base64UrlEncode(new Uint8Array(signature))}`;
}

/** Verify a session token's signature and claims. This alone does
 *  NOT prove the session is live — the caller must also look up the
 *  session row and require it live and unrevoked. */
export async function verifySessionToken(
  token: string,
  secret: string,
  opts: { nowMs?: number; clockSkewSeconds?: number } = {},
): Promise<SessionTokenResult> {
  const fail = (reason: SessionTokenFailureReason, message: string): SessionTokenResult => ({
    ok: false,
    reason,
    message,
  });
  if (typeof token !== 'string' || token.length === 0) {
    return fail('BAD_SHAPE', 'No session token was supplied.');
  }
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some((p) => p.length === 0)) {
    return fail('BAD_SHAPE', 'The session token is not three base64url segments.');
  }
  const [headerPart, payloadPart, signaturePart] = parts;
  let header: { alg?: unknown };
  try {
    header = JSON.parse(base64UrlDecodeToString(headerPart)) as { alg?: unknown };
  } catch {
    return fail('BAD_SHAPE', 'The session token header is not valid JSON.');
  }
  // Pin the algorithm server-side — the header never chooses it.
  if (header.alg !== 'HS256') {
    return fail('BAD_ALG', `The session token algorithm is not HS256 (got ${String(header.alg)}).`);
  }
  let signature: Uint8Array<ArrayBuffer>;
  try {
    signature = base64UrlDecodeToBytes(signaturePart);
  } catch {
    return fail('BAD_SIGNATURE', 'The session token signature is not valid base64url.');
  }
  const key = await importHmacKey(secret, ['verify']);
  let signatureOk: boolean;
  try {
    signatureOk = await crypto.subtle.verify(
      'HMAC',
      key,
      signature,
      new TextEncoder().encode(`${headerPart}.${payloadPart}`),
    );
  } catch {
    return fail('BAD_SIGNATURE', 'Session signature verification threw.');
  }
  if (!signatureOk) {
    return fail('BAD_SIGNATURE', 'The session token signature does not verify.');
  }
  let payload: Partial<SessionClaims>;
  try {
    payload = JSON.parse(base64UrlDecodeToString(payloadPart)) as Partial<SessionClaims>;
  } catch {
    return fail('BAD_SHAPE', 'The session token payload is not valid JSON.');
  }
  const nowSeconds = Math.floor((opts.nowMs ?? Date.now()) / 1000);
  const skew = opts.clockSkewSeconds ?? 120;
  if (payload.iss !== SESSION_TOKEN_ISSUER) {
    return fail('BAD_ISSUER', 'The session token was not issued by the Control Plane.');
  }
  if (payload.aud !== SESSION_TOKEN_AUDIENCE) {
    return fail('BAD_AUDIENCE', 'The session token was not issued for this cockpit.');
  }
  if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) {
    return fail('MISSING_CLAIM', 'The session token has no expiry.');
  }
  if (nowSeconds > payload.exp + skew) {
    return fail('EXPIRED', 'The session token has expired.');
  }
  if (
    typeof payload.sub !== 'string' ||
    payload.sub.length === 0 ||
    typeof payload.sid !== 'string' ||
    payload.sid.length === 0 ||
    typeof payload.jti !== 'string' ||
    payload.jti.length === 0 ||
    typeof payload.scope !== 'string' ||
    payload.scope.length === 0 ||
    typeof payload.iat !== 'number'
  ) {
    return fail('MISSING_CLAIM', 'The session token is missing a required claim.');
  }
  return {
    ok: true,
    claims: payload as SessionClaims,
  };
}
