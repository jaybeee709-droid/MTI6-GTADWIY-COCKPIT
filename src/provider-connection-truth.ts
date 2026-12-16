/* Provider connection truth (Wave 9, lane group D, 2026-12-15).
 *
 * The standing chain, as code:
 *   KEY_STORED -> BACKEND_CONFIGURED -> CONNECTION_TESTED
 *     -> PROVIDER_AVAILABLE -> STAR_ROUTING_AUTHORIZED
 *
 * KEY STORED is not CONNECTED. A key sitting in Netlify / Secure
 * Vault proves nothing about wiring, reachability, quota, or STAR
 * routing, and this module never lets a stored key be reported as
 * a connection. Each stage is reached only when every earlier
 * stage is evidenced true — a later claim with a gap in front of
 * it does not advance the stage; the gap is named as the next
 * gate instead.
 *
 * Evidence is tri-state: true / false / 'UNKNOWN'. UNKNOWN is not
 * false and not zero — it means the check did not run, and it
 * breaks the chain exactly where it sits without being reported
 * as an absence.
 *
 * DeepSeek is REVOKED: excluded everywhere, never mapped, never
 * routed, never presented as an available provider. Any input
 * naming it is refused before evaluation.
 *
 * No key material: inputs carrying value-shaped fields (apiKey,
 * secret, token, password, ...) with a non-empty string are
 * refused outright, and the value is never echoed back. Names
 * only, everywhere.
 *
 * Execution stays DISABLED. Nothing here connects, calls, routes,
 * or spends; it classifies evidence that other, separately
 * authorized work may one day produce.
 */

export const PROVIDER_CONNECTION_STAGES = [
  'KEY_STORED',
  'BACKEND_CONFIGURED',
  'CONNECTION_TESTED',
  'PROVIDER_AVAILABLE',
  'STAR_ROUTING_AUTHORIZED',
] as const;

export type ProviderConnectionStage =
  (typeof PROVIDER_CONNECTION_STAGES)[number];

export type EvidenceState = boolean | 'UNKNOWN';

export interface ProviderConnectionEvidence {
  /** Key present in Netlify env / Secure Vault. Proves storage only. */
  keyStored: EvidenceState;
  /** Backend code path configured to read that exact env name. */
  backendConfigured: EvidenceState;
  /** A real connection test ran and passed (not a stored key). */
  connectionTested: EvidenceState;
  /** Provider measured available (quota/health), not assumed. */
  providerAvailable: EvidenceState;
  /** Owner explicitly authorized STAR routing to this provider. */
  starRoutingAuthorized: EvidenceState;
}

export interface ProviderConnectionInput {
  providerId: string;
  providerName: string;
  evidence: ProviderConnectionEvidence;
}

export type ProviderConnectionVerdict =
  | 'REFUSED_EXCLUDED_PROVIDER'
  | 'REFUSED_KEY_MATERIAL'
  | 'REFUSED_INVALID_INPUT'
  | 'NOT_STORED'
  | 'KEY_STORED_ONLY'
  | 'BACKEND_CONFIGURED_NOT_TESTED'
  | 'CONNECTED_NOT_AVAILABLE'
  | 'AVAILABLE_NOT_ROUTING_AUTHORIZED'
  | 'STAR_ROUTING_AUTHORIZED'
  | 'UNMEASURED';

export interface ProviderConnectionAssessment {
  providerId: string;
  providerName: string;
  verdict: ProviderConnectionVerdict;
  /** Highest stage reached contiguously from KEY_STORED, or null. */
  stageReached: ProviderConnectionStage | null;
  /** First stage not evidenced true — the next gate, or null. */
  nextGate: ProviderConnectionStage | null;
  /** True only at CONNECTION_TESTED or beyond, contiguously. */
  isConnected: boolean;
  /** A stored key never counts as a connection. Always false. */
  keyStoredCountsAsConnected: false;
  /** Stages whose evidence is UNKNOWN (check did not run). */
  unmeasuredStages: ProviderConnectionStage[];
  /** Stages claimed true behind a gap — they do not advance. */
  claimsBehindGap: ProviderConnectionStage[];
  execution: 'DISABLED';
  reason: string;
}

const EVIDENCE_KEYS: Record<ProviderConnectionStage, keyof ProviderConnectionEvidence> = {
  KEY_STORED: 'keyStored',
  BACKEND_CONFIGURED: 'backendConfigured',
  CONNECTION_TESTED: 'connectionTested',
  PROVIDER_AVAILABLE: 'providerAvailable',
  STAR_ROUTING_AUTHORIZED: 'starRoutingAuthorized',
};

/** Field names that would carry key material. Presence of a
 *  non-empty string under any of these refuses the input; the
 *  value itself is never read into a message. */
const KEY_MATERIAL_FIELDS = [
  'apikey', 'api_key', 'keyvalue', 'key_value', 'secret',
  'clientsecret', 'client_secret', 'token', 'accesstoken',
  'access_token', 'password', 'privatekey', 'private_key',
  'credential', 'credentials', 'authorization',
];

export function isExcludedProvider(idOrName: string): boolean {
  return /deepseek/i.test(idOrName);
}

function carriesKeyMaterial(input: unknown): boolean {
  if (!input || typeof input !== 'object') return false;
  for (const [field, value] of Object.entries(input as Record<string, unknown>)) {
    const normalized = field.toLowerCase().replace(/[^a-z_]/g, '');
    if (
      KEY_MATERIAL_FIELDS.includes(normalized) &&
      typeof value === 'string' &&
      value.length > 0
    ) {
      return true;
    }
    if (value && typeof value === 'object' && carriesKeyMaterial(value)) {
      return true;
    }
  }
  return false;
}

function refused(
  input: Partial<ProviderConnectionInput>,
  verdict: ProviderConnectionVerdict,
  reason: string,
): ProviderConnectionAssessment {
  return {
    providerId: typeof input.providerId === 'string' ? input.providerId : '',
    providerName: typeof input.providerName === 'string' ? input.providerName : '',
    verdict,
    stageReached: null,
    nextGate: null,
    isConnected: false,
    keyStoredCountsAsConnected: false,
    unmeasuredStages: [],
    claimsBehindGap: [],
    execution: 'DISABLED',
    reason,
  };
}

export function assessProviderConnection(
  input: ProviderConnectionInput,
): ProviderConnectionAssessment {
  if (
    !input ||
    typeof input.providerId !== 'string' || input.providerId.trim() === '' ||
    typeof input.providerName !== 'string' || input.providerName.trim() === '' ||
    !input.evidence || typeof input.evidence !== 'object'
  ) {
    return refused(input ?? {}, 'REFUSED_INVALID_INPUT',
      'providerId, providerName and evidence are required; nothing was assessed.');
  }
  if (isExcludedProvider(input.providerId) || isExcludedProvider(input.providerName)) {
    return refused(input, 'REFUSED_EXCLUDED_PROVIDER',
      'DeepSeek is REVOKED — excluded everywhere; it is not mapped, routed, or presented as available.');
  }
  if (carriesKeyMaterial(input)) {
    return refused(input, 'REFUSED_KEY_MATERIAL',
      'Input carried a value-shaped field. Names only — key values never enter records, chat, or this module.');
  }

  const states = PROVIDER_CONNECTION_STAGES.map(
    (stage) => input.evidence[EVIDENCE_KEYS[stage]],
  );
  if (states.some((s) => s !== true && s !== false && s !== 'UNKNOWN')) {
    return refused(input, 'REFUSED_INVALID_INPUT',
      'Evidence must be true, false, or UNKNOWN per stage; anything else is not evidence.');
  }

  const unmeasuredStages = PROVIDER_CONNECTION_STAGES.filter(
    (_, i) => states[i] === 'UNKNOWN',
  );
  const firstGap = states.findIndex((s) => s !== true);
  const reachedCount = firstGap === -1 ? states.length : firstGap;
  const stageReached = reachedCount === 0
    ? null
    : PROVIDER_CONNECTION_STAGES[reachedCount - 1];
  const nextGate = firstGap === -1
    ? null
    : PROVIDER_CONNECTION_STAGES[firstGap];
  const claimsBehindGap = firstGap === -1
    ? []
    : PROVIDER_CONNECTION_STAGES.filter(
        (_, i) => i > firstGap && states[i] === true,
      );
  const isConnected = reachedCount >= 3; // CONNECTION_TESTED or beyond

  let verdict: ProviderConnectionVerdict;
  let reason: string;
  if (firstGap !== -1 && states[firstGap] === 'UNKNOWN' && reachedCount === 0) {
    verdict = 'UNMEASURED';
    reason = 'Key storage itself is UNKNOWN — the check did not run; UNKNOWN is not absent and not connected.';
  } else if (reachedCount === 0) {
    verdict = 'NOT_STORED';
    reason = 'No key stored; nothing is configured, tested, available, or authorized.';
  } else if (reachedCount === 1) {
    verdict = 'KEY_STORED_ONLY';
    reason = 'KEY STORED is not CONNECTED: storage alone proves no wiring, reachability, quota, or routing.';
  } else if (reachedCount === 2) {
    verdict = 'BACKEND_CONFIGURED_NOT_TESTED';
    reason = 'Backend configured but no connection test has passed; not connected.';
  } else if (reachedCount === 3) {
    verdict = 'CONNECTED_NOT_AVAILABLE';
    reason = 'Connection tested; provider availability is not yet measured.';
  } else if (reachedCount === 4) {
    verdict = 'AVAILABLE_NOT_ROUTING_AUTHORIZED';
    reason = 'Provider available; STAR routing still needs the owner\'s explicit authorization.';
  } else {
    verdict = 'STAR_ROUTING_AUTHORIZED';
    reason = 'Full chain evidenced including owner STAR-routing authorization. Execution remains DISABLED.';
  }
  if (claimsBehindGap.length > 0) {
    reason += ` Claims behind the gap (${claimsBehindGap.join(', ')}) do not advance the stage; ${nextGate} is the next gate.`;
  }

  return {
    providerId: input.providerId,
    providerName: input.providerName,
    verdict,
    stageReached,
    nextGate,
    isConnected,
    keyStoredCountsAsConnected: false,
    unmeasuredStages,
    claimsBehindGap,
    execution: 'DISABLED',
    reason,
  };
}

/** Map an api-registry entry's keyStatus onto the chain honestly:
 *  CONFIGURED in the registry means the env NAME was present at
 *  the last dashboard check — that is KEY_STORED at most, never
 *  CONNECTED. NOT_CONFIGURED means not stored under that name. */
export function evidenceFromRegistryKeyStatus(
  keyStatus: 'CONFIGURED' | 'NOT_CONFIGURED',
): ProviderConnectionEvidence {
  return {
    keyStored: keyStatus === 'CONFIGURED',
    backendConfigured: 'UNKNOWN',
    connectionTested: 'UNKNOWN',
    providerAvailable: 'UNKNOWN',
    starRoutingAuthorized: false,
  };
}

export interface ProviderConnectionSummary {
  total: number;
  connected: number;
  keyStoredOnly: number;
  notStored: number;
  unmeasured: number;
  refused: number;
  starRoutingAuthorized: number;
  execution: 'DISABLED';
}

export function summarizeProviderConnections(
  assessments: ProviderConnectionAssessment[],
): ProviderConnectionSummary {
  const count = (v: ProviderConnectionVerdict) =>
    assessments.filter((a) => a.verdict === v).length;
  return {
    total: assessments.length,
    connected: assessments.filter((a) => a.isConnected).length,
    keyStoredOnly: count('KEY_STORED_ONLY'),
    notStored: count('NOT_STORED'),
    unmeasured: count('UNMEASURED'),
    refused: assessments.filter((a) => a.verdict.startsWith('REFUSED')).length,
    starRoutingAuthorized: count('STAR_ROUTING_AUTHORIZED'),
    execution: 'DISABLED',
  };
}
