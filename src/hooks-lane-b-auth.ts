/* MTI6 Hooks Lane B — passkey / WebAuthn capability seam (2026-12-23).
 * Audit row: auth.passkey-webauthn (was MISSING: mentioned only).
 *
 * This is a CAPABILITY seam only. It reports whether the browser
 * and platform authenticator could do passkeys, and stops there:
 *  - No credential ceremony: navigator.credentials.create/get are
 *    NEVER called in this lane (no RP server, no challenge, no
 *    owner ruling to enrol a passkey yet). preparePasskeyCeremony
 *    always returns NOT_CONNECTED / SERVER_NOT_CONFIGURED, even
 *    with an owner tap — a tap cannot conjure a server.
 *  - Capability checks (isUserVerifyingPlatformAuthenticator-
 *    Available / isConditionalMediationAvailable) show no prompt
 *    and request no permission; they run only when explicitly
 *    called, never on import.
 *  - Owner lock (owner-lock.ts) remains the sign-in truth; a
 *    present passkey API does not unlock anything.
 *  - Execution DISABLED. No credential ids or attestation data
 *    are read, returned, or stored.
 * Erasable TS only. */
import {
  defaultNavigator, errName, hasOwnerTap, result, OWNER_TAP_NOTE,
  type Capability, type HookResult, type OwnerTap,
} from './hooks-lane-b-core.ts';

export interface PublicKeyCredentialLike {
  isUserVerifyingPlatformAuthenticatorAvailable?: () => Promise<boolean>;
  isConditionalMediationAvailable?: () => Promise<boolean>;
}
export interface PasskeyEnvLike {
  PublicKeyCredential?: PublicKeyCredentialLike;
  isSecureContext?: boolean;
  navigator?: { credentials?: unknown };
}

function envOrDefault(env?: PasskeyEnvLike | null): PasskeyEnvLike {
  if (env !== undefined && env !== null) return env;
  const g = globalThis as unknown as PasskeyEnvLike;
  return {
    PublicKeyCredential: g.PublicKeyCredential,
    isSecureContext: g.isSecureContext,
    navigator: defaultNavigator<{ credentials?: unknown }>() ?? undefined,
  };
}

export function detectPasskeyCapability(
  env?: PasskeyEnvLike | null,
): Capability {
  const e = envOrDefault(env);
  const present = !!e.PublicKeyCredential
    && typeof e.PublicKeyCredential === 'object';
  const secure = e.isSecureContext === true;
  return {
    id: 'auth.passkey-webauthn', auditId: 'auth.passkey-webauthn',
    present: present && secure,
    state: present && secure ? 'NOT_CONNECTED' : 'UNSUPPORTED',
    connection: 'NOT_CONNECTED', permission: 'NOT_REQUESTED',
    execution: 'DISABLED',
    note: !present
      ? 'No PublicKeyCredential (WebAuthn) in this browser.'
      : !secure
        ? 'WebAuthn present but context is not secure; passkeys unavailable.'
        : 'WebAuthn present in a secure context; no passkey enrolled, '
          + 'no RP server configured, NOT_CONNECTED. Owner lock still rules.',
  };
}

export interface PasskeyCheck extends HookResult {
  present: boolean;
  secureContext: boolean;
  platformAuthenticator: boolean | null;  // null = UNKNOWN/unmeasured
  conditionalMediation: boolean | null;   // null = UNKNOWN/unmeasured
  ceremony: 'DISABLED';
}

/** Explicit capability probe. No prompt, no ceremony, no permission. */
export async function checkPasskeyCapability(
  env?: PasskeyEnvLike | null,
): Promise<PasskeyCheck> {
  const e = envOrDefault(env);
  const pkc = e.PublicKeyCredential;
  const present = !!pkc && typeof pkc === 'object';
  const secureContext = e.isSecureContext === true;
  const base = {
    present, secureContext, platformAuthenticator: null as boolean | null,
    conditionalMediation: null as boolean | null,
    ceremony: 'DISABLED' as const,
  };
  if (!present || !secureContext) {
    return { ...result('UNSUPPORTED', 'NOT_CONNECTED',
      detectPasskeyCapability(e).note), ...base };
  }
  let platformAuthenticator: boolean | null = null;
  let conditionalMediation: boolean | null = null;
  let errorName: string | null = null;
  try {
    if (typeof pkc.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      platformAuthenticator =
        await pkc.isUserVerifyingPlatformAuthenticatorAvailable();
    }
  } catch (err) { errorName = errName(err); }
  try {
    if (typeof pkc.isConditionalMediationAvailable === 'function') {
      conditionalMediation = await pkc.isConditionalMediationAvailable();
    }
  } catch (err) { errorName = errorName ?? errName(err); }
  return {
    ...result('NOT_CONNECTED', 'NOT_CONNECTED',
      'Passkey capability measured locally; no credential created or '
      + 'requested, no server challenge, NOT_CONNECTED.', errorName),
    ...base, platformAuthenticator, conditionalMediation,
  };
}

export interface PasskeyCeremonyPrep extends HookResult {
  ceremony: 'DISABLED';
  rpConfigured: boolean;
}

/**
 * Seam for a future enrol/sign-in ceremony. Deliberately inert:
 * without an RP id + server-issued challenge it is
 * SERVER_NOT_CONFIGURED, and even with both named it stays
 * NOT_CONNECTED until the owner rules a ceremony build. This
 * function never touches navigator.credentials.
 */
export function preparePasskeyCeremony(
  tap: OwnerTap | null | undefined,
  config: { rpId?: string; serverChallengePresent?: boolean } = {},
): PasskeyCeremonyPrep {
  const rpConfigured = typeof config.rpId === 'string'
    && config.rpId.length > 0 && config.serverChallengePresent === true;
  if (!hasOwnerTap(tap)) {
    return { ...result('OWNER_TAP_REQUIRED', 'NOT_CONNECTED',
      OWNER_TAP_NOTE), ceremony: 'DISABLED', rpConfigured };
  }
  if (!rpConfigured) {
    return { ...result('SERVER_NOT_CONFIGURED', 'NOT_CONNECTED',
      'No RP id + server challenge configured; passkey ceremony '
      + 'cannot run and was not attempted.'),
      ceremony: 'DISABLED', rpConfigured };
  }
  return { ...result('NOT_CONNECTED', 'NOT_CONNECTED',
    'RP named, but the ceremony build needs its own owner ruling; '
    + 'no credential was created or requested.'),
    ceremony: 'DISABLED', rpConfigured };
}
