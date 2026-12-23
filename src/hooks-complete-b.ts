/* MTI6 Hooks Complete B — safe seams for the PARTIAL audit rows
 * wireless.tailscale, wireless.bluetooth-nfc-usb,
 * auth.session-token, auth.passkey-webauthn,
 * auth.oauth-providers, auth.walletconnect (2026-12-23).
 *
 * These seams complete the LOCAL logic each row was missing.
 * They connect nothing:
 *  - Tailscale: owner-explicit status record only. No tailnet
 *    join is attempted, no auth key is accepted or stored, and
 *    an owner-reported join stays UNMEASURED / NOT_CONNECTED
 *    until a measured on-device check exists.
 *  - Bluetooth/NFC/USB/Serial: a pure device-session state
 *    machine. Selection lands in SELECTED_NOT_CONNECTED;
 *    CONNECT / OPEN / WRITE events are refused by construction.
 *  - Session token: binding + expiry logic over claims metadata
 *    in memory only. The token value itself is never accepted,
 *    stored, or persisted (no web storage anywhere here).
 *  - Passkey: builds WebAuthn ceremony OPTIONS only, inert.
 *    No credential API is called and no server verification is
 *    claimed — a server-issued challenge is required input.
 *  - OAuth: PKCE (S256) + state/nonce + authorization-URL
 *    builder for public clients. No client secret is accepted,
 *    nothing is opened, no code is exchanged or stored.
 *  - WalletConnect: watch-only session record. Execution and
 *    signing DISABLED; no address is invented (null = NO_DATA
 *    unless the owner supplies one, labelled unverified).
 * Execution DISABLED everywhere. Erasable TS only, no imports,
 * no network, no storage, no permission API. */

export const HOOKS_COMPLETE_B_DATE = '2026-12-23';
export const HOOKS_COMPLETE_B_EXECUTION = 'DISABLED' as const;

/** Execution stays disabled by design; this file changes nothing. */
export function canExecuteTransaction(): false { return false; }

/** Proof-of-tap token: only a real owner tap handler may mint one. */
export interface OwnerTap { ownerTap: true }
export function hasOwnerTap(v: unknown): v is OwnerTap {
  return typeof v === 'object' && v !== null
    && (v as { ownerTap?: unknown }).ownerTap === true;
}

const SECRET_FIELD = /^(auth_?key|api_?key|client_?secret|secret|password|private_?key|seed|mnemonic|token|access_?token|refresh_?token)$/i;
function secretFieldIn(input: unknown): string | null {
  if (typeof input !== 'object' || input === null) return null;
  for (const k of Object.keys(input as Record<string, unknown>)) {
    if (SECRET_FIELD.test(k)) return k;
  }
  return null;
}
const isNonEmpty = (v: unknown): v is string =>
  typeof v === 'string' && v.trim().length > 0;

/* ================= wireless.tailscale ================= */

export type TailscaleStatus =
  | 'OWNER_RULING_REQUIRED'           // no explicit owner approval named
  | 'OWNER_APPROVED_NOT_JOINED'       // approved, join not attempted here
  | 'OWNER_REPORTED_JOINED_UNMEASURED'// owner says joined; not measured
  | 'REJECTED';                       // secret material offered

export interface TailscaleStatusRecord {
  auditId: 'wireless.tailscale';
  status: TailscaleStatus;
  connection: 'NOT_CONNECTED';
  activation: 'OWNER_ONLY_EXPLICIT';
  silentActivation: 'FORBIDDEN';
  joinAttempted: false;
  authKeyCollected: false;
  deviceLabel: string | null;        // owner-named label, else null
  tailnetName: string | null;        // owner-reported only, else null
  joinedDeviceCount: number | null;  // null = UNKNOWN, never 0-faked
  healthState: 'UNMEASURED';
  execution: 'DISABLED';
  note: string;
}

export interface TailscaleStatusInput {
  ownerExplicitApproval?: boolean;
  ownerReportedJoined?: boolean;
  deviceLabel?: string;
  tailnetName?: string;
  joinedDeviceCount?: number;
}

/** Build the owner-explicit Tailscale status record. Pure: joins
 *  nothing, probes nothing, accepts no auth key. */
export function tailscaleStatusRecord(
  input: TailscaleStatusInput = {},
): TailscaleStatusRecord {
  const base = {
    auditId: 'wireless.tailscale' as const,
    connection: 'NOT_CONNECTED' as const,
    activation: 'OWNER_ONLY_EXPLICIT' as const,
    silentActivation: 'FORBIDDEN' as const,
    joinAttempted: false as const,
    authKeyCollected: false as const,
    deviceLabel: isNonEmpty(input.deviceLabel) ? input.deviceLabel : null,
    tailnetName: isNonEmpty(input.tailnetName) ? input.tailnetName : null,
    joinedDeviceCount:
      typeof input.joinedDeviceCount === 'number'
      && Number.isInteger(input.joinedDeviceCount)
      && input.joinedDeviceCount >= 0
        ? input.joinedDeviceCount : null,
    healthState: 'UNMEASURED' as const,
    execution: 'DISABLED' as const,
  };
  const secret = secretFieldIn(input);
  if (secret) {
    return { ...base, status: 'REJECTED', deviceLabel: null,
      tailnetName: null, joinedDeviceCount: null,
      note: `Refused: field "${secret}" must never enter MTI6. `
        + 'Auth keys live in Tailscale and on the device only.' };
  }
  if (input.ownerExplicitApproval !== true) {
    return { ...base, status: 'OWNER_RULING_REQUIRED',
      note: 'Tailscale needs Daniel\'s explicit approval for account '
        + 'creation and for each device join. Nothing joined.' };
  }
  if (input.ownerReportedJoined === true) {
    return { ...base, status: 'OWNER_REPORTED_JOINED_UNMEASURED',
      note: 'Owner reports a join; MTI6 has not measured tailnet '
        + 'reach, so connection stays NOT_CONNECTED / UNMEASURED.' };
  }
  return { ...base, status: 'OWNER_APPROVED_NOT_JOINED',
    note: 'Owner approval recorded. The join itself happens in the '
      + 'Tailscale app on each device, never from this seam.' };
}

/** Seam for a future join action: deliberately inert. Even with
 *  an owner tap it attempts no join and collects no key. */
export function requestTailscaleJoin(
  tap: OwnerTap | null | undefined,
  input: TailscaleStatusInput = {},
): TailscaleStatusRecord {
  if (!hasOwnerTap(tap)) {
    return tailscaleStatusRecord({ ...input, ownerExplicitApproval: false });
  }
  return tailscaleStatusRecord(input);
}

/* ============ wireless.bluetooth-nfc-usb ============ */

export type DeviceKind = 'bluetooth' | 'nfc' | 'usb' | 'serial';
export const DEVICE_KINDS: DeviceKind[] =
  ['bluetooth', 'nfc', 'usb', 'serial'];

export type DeviceSessionState =
  | 'IDLE_NOT_CONNECTED'
  | 'SELECTED_NOT_CONNECTED'
  | 'DESELECTED_NOT_CONNECTED';

export interface DeviceSession {
  auditId: 'wireless.bluetooth-nfc-usb';
  kind: DeviceKind;
  state: DeviceSessionState;
  connection: 'NOT_CONNECTED';
  deviceLabel: string | null;
  connected: false;
  opened: false;
  written: false;
  execution: 'DISABLED';
}

export type DeviceSessionEvent =
  | { type: 'SELECT'; deviceLabel?: string }
  | { type: 'DESELECT' }
  | { type: 'RESET' }
  | { type: 'CONNECT' }
  | { type: 'OPEN' }
  | { type: 'WRITE' };

export interface DeviceTransition {
  session: DeviceSession;
  accepted: boolean;
  refusal: 'FORBIDDEN_BY_DESIGN' | null;
  note: string;
}

export function createDeviceSession(kind: DeviceKind): DeviceSession {
  return {
    auditId: 'wireless.bluetooth-nfc-usb', kind,
    state: 'IDLE_NOT_CONNECTED', connection: 'NOT_CONNECTED',
    deviceLabel: null, connected: false, opened: false,
    written: false, execution: 'DISABLED',
  };
}

/** Pure state machine. SELECT records an owner chooser pick and
 *  stops at SELECTED_NOT_CONNECTED. CONNECT/OPEN/WRITE are
 *  refused in every state — there is no transition to connected. */
export function transitionDeviceSession(
  session: DeviceSession, event: DeviceSessionEvent,
): DeviceTransition {
  const refuse = (note: string): DeviceTransition => ({
    session, accepted: false, refusal: 'FORBIDDEN_BY_DESIGN', note,
  });
  switch (event.type) {
    case 'CONNECT':
      return refuse('Connect is forbidden in this seam; a selected '
        + 'device stays SELECTED_NOT_CONNECTED.');
    case 'OPEN':
      return refuse('Open/claim is forbidden in this seam; nothing '
        + 'was opened.');
    case 'WRITE':
      return refuse('Write is forbidden in this seam; nothing was '
        + 'written.');
    case 'SELECT':
      return {
        session: { ...session, state: 'SELECTED_NOT_CONNECTED',
          deviceLabel: isNonEmpty(event.deviceLabel)
            ? event.deviceLabel : null },
        accepted: true, refusal: null,
        note: 'Owner selection recorded only; not connected, not '
          + 'opened, nothing read or written.',
      };
    case 'DESELECT':
      return {
        session: { ...session, state: 'DESELECTED_NOT_CONNECTED',
          deviceLabel: null },
        accepted: true, refusal: null,
        note: 'Selection cleared; still not connected.',
      };
    case 'RESET':
      return {
        session: createDeviceSession(session.kind),
        accepted: true, refusal: null, note: 'Session reset to idle.',
      };
  }
}

/* ================= auth.session-token ================= */

/** F1 decision on record: 30-minute session lifetime. */
export const SESSION_MAX_LIFETIME_SECONDS = 1800;

export interface SessionBinding {
  auditId: 'auth.session-token';
  sid: string;          // session id (metadata, not the token)
  jti: string;          // token id (metadata, not the token)
  scope: string;
  issuedAtSeconds: number;
  expiresAtSeconds: number;
  persistence: 'MEMORY_ONLY';
  tokenValueStored: false;
  execution: 'DISABLED';
}

export type SessionBindingResult =
  | { ok: true; binding: SessionBinding }
  | { ok: false; reason: string };

const looksLikeTokenValue = (v: string): boolean =>
  v.split('.').length === 3 && v.length > 40;

/** Validate + build a memory-only binding from claims metadata.
 *  Refuses token-shaped values: the token itself never lands here. */
export function createSessionBinding(input: {
  sid?: string; jti?: string; scope?: string;
  issuedAtSeconds?: number; expiresAtSeconds?: number;
}): SessionBindingResult {
  const secret = secretFieldIn(input);
  if (secret) return { ok: false, reason: `field "${secret}" refused: `
    + 'the token value is never stored, memory or otherwise' };
  if (!isNonEmpty(input.sid) || !isNonEmpty(input.jti)) {
    return { ok: false, reason: 'sid and jti are required metadata' };
  }
  if (looksLikeTokenValue(input.sid) || looksLikeTokenValue(input.jti)) {
    return { ok: false, reason: 'sid/jti look like a token value; '
      + 'only ids may be bound' };
  }
  const iat = input.issuedAtSeconds;
  const exp = input.expiresAtSeconds;
  if (typeof iat !== 'number' || typeof exp !== 'number'
      || !Number.isFinite(iat) || !Number.isFinite(exp)) {
    return { ok: false, reason: 'issuedAtSeconds/expiresAtSeconds '
      + 'must be finite epoch seconds' };
  }
  if (exp <= iat) return { ok: false, reason: 'expiry must be after issue' };
  if (exp - iat > SESSION_MAX_LIFETIME_SECONDS) {
    return { ok: false, reason: `lifetime exceeds `
      + `${SESSION_MAX_LIFETIME_SECONDS}s F1 cap` };
  }
  return { ok: true, binding: {
    auditId: 'auth.session-token', sid: input.sid, jti: input.jti,
    scope: isNonEmpty(input.scope) ? input.scope : 'owner',
    issuedAtSeconds: iat, expiresAtSeconds: exp,
    persistence: 'MEMORY_ONLY', tokenValueStored: false,
    execution: 'DISABLED',
  } };
}

export type SessionBindingState =
  | 'ACTIVE_MEMORY_ONLY' | 'EXPIRED' | 'NOT_YET_VALID'
  | 'BINDING_MISMATCH' | 'REVOKED' | 'NO_BINDING';

/** Binding + expiry check. Pure logic over metadata; signature
 *  verification stays with the Control Plane / session-token.ts. */
export function evaluateSessionBinding(
  binding: SessionBinding | null | undefined,
  presented: { sid?: string; jti?: string; scope?: string },
  nowSeconds: number,
  revokedJtis: ReadonlySet<string> = new Set(),
): { state: SessionBindingState; execution: 'DISABLED'; note: string } {
  const out = (state: SessionBindingState, note: string) =>
    ({ state, execution: 'DISABLED' as const, note });
  if (!binding) return out('NO_BINDING', 'No session binding in memory.');
  if (revokedJtis.has(binding.jti)) {
    return out('REVOKED', 'Token id is on the revocation list.');
  }
  if (presented.sid !== binding.sid || presented.jti !== binding.jti
      || (presented.scope !== undefined
        && presented.scope !== binding.scope)) {
    return out('BINDING_MISMATCH',
      'Presented ids/scope do not match the bound session.');
  }
  if (nowSeconds < binding.issuedAtSeconds) {
    return out('NOT_YET_VALID', 'Session issue time is in the future.');
  }
  if (nowSeconds >= binding.expiresAtSeconds) {
    return out('EXPIRED', 'Session expired; re-auth mints a new one.');
  }
  return out('ACTIVE_MEMORY_ONLY',
    'Binding matches and is unexpired; memory only, nothing persisted.');
}

export interface MemorySessionStore {
  persistence: 'MEMORY_ONLY';
  put(binding: SessionBinding): void;
  get(sid: string): SessionBinding | null;
  revoke(jti: string): void;
  isRevoked(jti: string): boolean;
  clear(): void;
  size(): number;
}

/** Closure-backed store: dies with the page/process, by design. */
export function createMemorySessionStore(): MemorySessionStore {
  const bySid = new Map<string, SessionBinding>();
  const revoked = new Set<string>();
  return {
    persistence: 'MEMORY_ONLY',
    put: (b) => { bySid.set(b.sid, b); },
    get: (sid) => bySid.get(sid) ?? null,
    revoke: (jti) => { revoked.add(jti); },
    isRevoked: (jti) => revoked.has(jti),
    clear: () => { bySid.clear(); revoked.clear(); },
    size: () => bySid.size,
  };
}

/* ================= auth.passkey-webauthn ================= */

export interface PasskeyCeremonyOptions {
  auditId: 'auth.passkey-webauthn';
  state: 'OPTIONS_BUILT_INERT' | 'SERVER_NOT_CONFIGURED' | 'REJECTED';
  connection: 'NOT_CONNECTED';
  ceremony: 'create' | 'get';
  ceremonyStarted: false;
  serverClaim: 'NONE_NOT_VERIFIED';
  /** WebAuthn options shape, or null when not buildable. Building
   *  options runs no ceremony and claims no server verification. */
  publicKey: Record<string, unknown> | null;
  execution: 'DISABLED';
  note: string;
}

const B64U = /^[A-Za-z0-9_-]+$/;
const HOSTNAME = /^(?=.{1,253}$)[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i;

/** Build inert ceremony options. Requires a server-issued
 *  challenge (base64url, >= 16 bytes) — this seam never invents
 *  one and never calls the credential API. */
export function buildPasskeyCeremonyOptions(input: {
  ceremony?: 'create' | 'get';
  rpId?: string;
  rpName?: string;
  serverChallengeB64u?: string;
  userIdB64u?: string;
  userName?: string;
  timeoutMs?: number;
} = {}): PasskeyCeremonyOptions {
  const ceremony: 'create' | 'get' =
    input.ceremony === 'get' ? 'get' : 'create';
  const base = {
    auditId: 'auth.passkey-webauthn' as const,
    connection: 'NOT_CONNECTED' as const, ceremony,
    ceremonyStarted: false as const,
    serverClaim: 'NONE_NOT_VERIFIED' as const,
    execution: 'DISABLED' as const,
  };
  const secret = secretFieldIn(input);
  if (secret) {
    return { ...base, state: 'REJECTED', publicKey: null,
      note: `Refused: field "${secret}" has no place in ceremony options.` };
  }
  if (!isNonEmpty(input.rpId) || !HOSTNAME.test(input.rpId)) {
    return { ...base, state: 'SERVER_NOT_CONFIGURED', publicKey: null,
      note: 'No valid RP id configured; ceremony cannot be built.' };
  }
  const challenge = input.serverChallengeB64u;
  if (!isNonEmpty(challenge) || !B64U.test(challenge)
      || challenge.length < 22) { // 22 b64u chars ~ 16 bytes
    return { ...base, state: 'SERVER_NOT_CONFIGURED', publicKey: null,
      note: 'No server-issued challenge (>=16 bytes, base64url). '
        + 'This seam never invents one; no ceremony attempted.' };
  }
  const timeout = typeof input.timeoutMs === 'number'
    && Number.isFinite(input.timeoutMs)
    ? Math.min(Math.max(Math.floor(input.timeoutMs), 1000), 120000)
    : 60000;
  const publicKey: Record<string, unknown> = ceremony === 'create'
    ? {
        rp: { id: input.rpId,
          name: isNonEmpty(input.rpName) ? input.rpName : input.rpId },
        user: {
          id: isNonEmpty(input.userIdB64u) && B64U.test(input.userIdB64u)
            ? input.userIdB64u : null,
          name: isNonEmpty(input.userName) ? input.userName : null,
          displayName: isNonEmpty(input.userName) ? input.userName : null,
        },
        challenge,
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },   // ES256
          { type: 'public-key', alg: -257 }, // RS256
        ],
        timeout,
        attestation: 'none',
        authenticatorSelection: {
          residentKey: 'preferred', userVerification: 'required',
        },
      }
    : {
        rpId: input.rpId, challenge, timeout,
        userVerification: 'required', allowCredentials: [],
      };
  return { ...base, state: 'OPTIONS_BUILT_INERT', publicKey,
    note: 'Options built only. No credential was created or '
      + 'requested, and no server verification is claimed; a real '
      + 'ceremony needs its own owner ruling + RP server.' };
}

/* ================= auth.oauth-providers ================= */

function b64uEncode(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_')
    .replace(/=+$/, '');
}
function randomB64u(byteCount: number): string {
  const buf = new Uint8Array(byteCount);
  crypto.getRandomValues(buf);
  return b64uEncode(buf);
}

/** RFC 7636 code_verifier: 43-128 chars, unreserved set. */
export function isValidCodeVerifier(v: unknown): v is string {
  return typeof v === 'string' && /^[A-Za-z0-9\-._~]{43,128}$/.test(v);
}

/** S256 challenge for a verifier. Pure crypto, no network. */
export async function pkceS256Challenge(verifier: string): Promise<string> {
  if (!isValidCodeVerifier(verifier)) {
    throw new Error('invalid code_verifier shape');
  }
  const digest = await crypto.subtle.digest(
    'SHA-256', new TextEncoder().encode(verifier));
  return b64uEncode(new Uint8Array(digest));
}

export interface OAuthPkceRequest {
  auditId: 'auth.oauth-providers';
  state: 'REQUEST_BUILT_NOT_OPENED' | 'REJECTED';
  connection: 'NOT_CONNECTED';
  providerId: string | null;
  authorizationUrl: string | null;
  /** Memory-only: hand to the token exchange, never persist/log. */
  codeVerifier: string | null;
  codeChallengeMethod: 'S256';
  oauthState: string | null;
  nonce: string | null;
  clientSecretUsed: false;
  opened: false;
  execution: 'DISABLED';
  note: string;
}

const isHttpsOrLocalhost = (v: string): boolean => {
  try {
    const u = new URL(v);
    return u.protocol === 'https:'
      || (u.protocol === 'http:'
        && (u.hostname === 'localhost' || u.hostname === '127.0.0.1'));
  } catch { return false; }
};

/** Build a public-client authorization request (PKCE + state +
 *  nonce). Refuses any client secret, opens nothing, exchanges
 *  nothing. The verifier/state stay memory-only in the caller. */
export async function buildOAuthPkceRequest(input: {
  providerId?: string;
  clientId?: string;              // public client id, not a secret
  authorizationEndpoint?: string;
  redirectUri?: string;
  scopes?: string[];
} = {}): Promise<OAuthPkceRequest> {
  const base = {
    auditId: 'auth.oauth-providers' as const,
    connection: 'NOT_CONNECTED' as const,
    codeChallengeMethod: 'S256' as const,
    clientSecretUsed: false as const, opened: false as const,
    execution: 'DISABLED' as const,
  };
  const reject = (note: string): OAuthPkceRequest => ({
    ...base, state: 'REJECTED', providerId: null,
    authorizationUrl: null, codeVerifier: null, oauthState: null,
    nonce: null, note,
  });
  const secret = secretFieldIn(input);
  if (secret) {
    return reject(`Refused: field "${secret}" — public-client PKCE `
      + 'only; secrets never enter this seam or the browser.');
  }
  if (!isNonEmpty(input.providerId) || !isNonEmpty(input.clientId)) {
    return reject('providerId and public clientId are required.');
  }
  if (!isNonEmpty(input.authorizationEndpoint)
      || !isHttpsOrLocalhost(input.authorizationEndpoint)) {
    return reject('authorizationEndpoint must be https (or localhost).');
  }
  if (!isNonEmpty(input.redirectUri)
      || !isHttpsOrLocalhost(input.redirectUri)) {
    return reject('redirectUri must be https (or localhost).');
  }
  const codeVerifier = randomB64u(32); // 43 chars
  const codeChallenge = await pkceS256Challenge(codeVerifier);
  const oauthState = randomB64u(24);
  const nonce = randomB64u(24);
  const url = new URL(input.authorizationEndpoint);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('client_id', input.clientId);
  url.searchParams.set('redirect_uri', input.redirectUri);
  const scopes = (input.scopes ?? []).filter(isNonEmpty);
  if (scopes.length) url.searchParams.set('scope', scopes.join(' '));
  url.searchParams.set('state', oauthState);
  url.searchParams.set('nonce', nonce);
  url.searchParams.set('code_challenge', codeChallenge);
  url.searchParams.set('code_challenge_method', 'S256');
  return {
    ...base, state: 'REQUEST_BUILT_NOT_OPENED',
    providerId: input.providerId, authorizationUrl: url.toString(),
    codeVerifier, oauthState, nonce,
    note: 'Request built only; nothing opened, no provider account '
      + 'connected. Keep verifier/state in memory only.',
  };
}

/** Validate a callback's state binding. The code itself is never
 *  echoed or stored — only its presence is reported. */
export function validateOAuthCallback(input: {
  expectedState?: string | null;
  returnedState?: string | null;
  codePresent?: boolean;
  errorPresent?: boolean;
}): { state: 'STATE_MATCH_CODE_PRESENT' | 'STATE_MISMATCH'
    | 'PROVIDER_ERROR' | 'NO_CODE';
  codeStored: false; execution: 'DISABLED'; note: string } {
  const out = (state: 'STATE_MATCH_CODE_PRESENT' | 'STATE_MISMATCH'
    | 'PROVIDER_ERROR' | 'NO_CODE', note: string) =>
    ({ state, codeStored: false as const,
      execution: 'DISABLED' as const, note });
  if (input.errorPresent === true) {
    return out('PROVIDER_ERROR', 'Provider returned an error; '
      + 'nothing exchanged or stored.');
  }
  if (!isNonEmpty(input.expectedState)
      || input.returnedState !== input.expectedState) {
    return out('STATE_MISMATCH',
      'State does not match the request; refuse the callback.');
  }
  if (input.codePresent !== true) {
    return out('NO_CODE', 'State matched but no code was returned.');
  }
  return out('STATE_MATCH_CODE_PRESENT',
    'State bound to the request. Code exchange still needs a '
    + 'server leg; the code was not stored or echoed here.');
}

/* ================= auth.walletconnect ================= */

export const WALLETCONNECT_READ_ONLY_METHODS = [
  'eth_accounts', 'eth_chainId',
] as const;
export const WALLETCONNECT_FORBIDDEN_METHODS = [
  'eth_sendTransaction', 'eth_sign', 'personal_sign',
  'eth_signTypedData', 'eth_signTypedData_v4',
  'wallet_switchEthereumChain', 'wallet_addEthereumChain',
] as const;

export interface WalletConnectWatchOnlyRecord {
  auditId: 'auth.walletconnect';
  state: 'NOT_CONNECTED' | 'RECORDED_WATCH_ONLY_NOT_CONNECTED'
    | 'REJECTED';
  connection: 'NOT_CONNECTED';
  watchOnly: true;
  /** null = NO_DATA. Never invented; owner-supplied only. */
  address: string | null;
  addressSource: 'NONE_NO_DATA' | 'OWNER_SUPPLIED_UNVERIFIED';
  chainId: number | null;   // null = UNKNOWN
  allowedMethods: readonly string[];
  forbiddenMethods: readonly string[];
  signing: 'DISABLED';
  execution: 'DISABLED';
  note: string;
}

const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;

/** Watch-only WalletConnect session record. Creates no session,
 *  pairs nothing, signs nothing, invents no address. */
export function walletConnectWatchOnlyRecord(input: {
  ownerSuppliedAddress?: string;
  chainId?: number;
} = {}): WalletConnectWatchOnlyRecord {
  const base = {
    auditId: 'auth.walletconnect' as const,
    connection: 'NOT_CONNECTED' as const, watchOnly: true as const,
    allowedMethods: WALLETCONNECT_READ_ONLY_METHODS,
    forbiddenMethods: WALLETCONNECT_FORBIDDEN_METHODS,
    signing: 'DISABLED' as const, execution: 'DISABLED' as const,
  };
  const secret = secretFieldIn(input);
  if (secret) {
    return { ...base, state: 'REJECTED', address: null,
      addressSource: 'NONE_NO_DATA', chainId: null,
      note: `Refused: field "${secret}" — seed/private keys are `
        + 'never collected, in any lane, ever.' };
  }
  const chainId = typeof input.chainId === 'number'
    && Number.isInteger(input.chainId) && input.chainId > 0
    ? input.chainId : null;
  if (input.ownerSuppliedAddress === undefined) {
    return { ...base, state: 'NOT_CONNECTED', address: null,
      addressSource: 'NONE_NO_DATA', chainId,
      note: 'No wallet address recorded (NO_DATA, not zero). '
        + 'Watch-only record only; no session created.' };
  }
  if (!EVM_ADDRESS.test(input.ownerSuppliedAddress)) {
    return { ...base, state: 'REJECTED', address: null,
      addressSource: 'NONE_NO_DATA', chainId: null,
      note: 'Owner-supplied address failed shape check; not recorded.' };
  }
  return { ...base, state: 'RECORDED_WATCH_ONLY_NOT_CONNECTED',
    address: input.ownerSuppliedAddress,
    addressSource: 'OWNER_SUPPLIED_UNVERIFIED', chainId,
    note: 'Address recorded as owner-supplied and unverified. '
      + 'Watch-only; signing and execution DISABLED; no session.' };
}

/** Method gate: read-only observation only, everything else refused. */
export function walletConnectMethodAllowed(method: string): boolean {
  return (WALLETCONNECT_READ_ONLY_METHODS as readonly string[])
    .includes(method);
}

/* ================= registry ================= */

export interface HooksCompleteBRow {
  auditId: string;
  seam: string;
  connection: 'NOT_CONNECTED' | 'LOCAL_ONLY';
  stillMissing: string;
  execution: 'DISABLED';
}

export const HOOKS_COMPLETE_B: HooksCompleteBRow[] = [
  { auditId: 'wireless.tailscale',
    seam: 'tailscaleStatusRecord / requestTailscaleJoin',
    connection: 'NOT_CONNECTED',
    stillMissing: 'Account creation + each device join are owner-explicit steps in the Tailscale app; tailnet reach UNMEASURED',
    execution: 'DISABLED' },
  { auditId: 'wireless.bluetooth-nfc-usb',
    seam: 'createDeviceSession / transitionDeviceSession',
    connection: 'NOT_CONNECTED',
    stillMissing: 'Connect/open/write remain forbidden; chooser lives in hooks-lane-b-wireless, selection only',
    execution: 'DISABLED' },
  { auditId: 'auth.session-token',
    seam: 'createSessionBinding / evaluateSessionBinding / createMemorySessionStore',
    connection: 'LOCAL_ONLY',
    stillMissing: 'Binds only when a Control Plane URL is configured; signature verification stays server-side',
    execution: 'DISABLED' },
  { auditId: 'auth.passkey-webauthn',
    seam: 'buildPasskeyCeremonyOptions',
    connection: 'NOT_CONNECTED',
    stillMissing: 'RP server + owner ceremony ruling; options builder is inert, no server claim',
    execution: 'DISABLED' },
  { auditId: 'auth.oauth-providers',
    seam: 'buildOAuthPkceRequest / validateOAuthCallback',
    connection: 'NOT_CONNECTED',
    stillMissing: 'Provider accounts + server code exchange NOT_CONNECTED; request builder only, no secrets',
    execution: 'DISABLED' },
  { auditId: 'auth.walletconnect',
    seam: 'walletConnectWatchOnlyRecord / walletConnectMethodAllowed',
    connection: 'NOT_CONNECTED',
    stillMissing: 'No address on record (NO_DATA), no session; watch-only, signing/execution DISABLED',
    execution: 'DISABLED' },
];

/** Honesty validator: returns problems, [] = clean. */
export function hooksCompleteBProblems(
  rows: HooksCompleteBRow[] = HOOKS_COMPLETE_B,
): string[] {
  const problems: string[] = [];
  const expected = [
    'wireless.tailscale', 'wireless.bluetooth-nfc-usb',
    'auth.session-token', 'auth.passkey-webauthn',
    'auth.oauth-providers', 'auth.walletconnect',
  ];
  const seen = new Set<string>();
  for (const r of rows) {
    if (seen.has(r.auditId)) problems.push(`duplicate id ${r.auditId}`);
    seen.add(r.auditId);
    if (!expected.includes(r.auditId)) {
      problems.push(`${r.auditId}: not a lane-B PARTIAL row`);
    }
    if (r.execution !== 'DISABLED') {
      problems.push(`${r.auditId}: execution must be DISABLED`);
    }
    if (r.connection !== 'NOT_CONNECTED' && r.connection !== 'LOCAL_ONLY') {
      problems.push(`${r.auditId}: connection must not claim a live leg`);
    }
    if (!r.seam || !r.stillMissing) {
      problems.push(`${r.auditId}: seam and stillMissing required`);
    }
  }
  for (const id of expected) {
    if (!seen.has(id)) problems.push(`missing row ${id}`);
  }
  if (canExecuteTransaction() !== false) {
    problems.push('canExecuteTransaction must return false');
  }
  return problems;
}
