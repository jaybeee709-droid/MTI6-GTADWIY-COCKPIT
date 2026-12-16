/* Wave 17 provider registry transition depth (2026-12-16).
 *
 * Extends Wave 13 provider-registry-chain-audit (static chain
 * audit) with TRANSITION legality over time. The chain is fixed:
 *   KEY_STORED -> BACKEND_CONFIGURED -> CONNECTION_TESTED
 *     -> PROVIDER_AVAILABLE -> STAR_ROUTING_AUTHORIZED
 * Rules:
 *  - KEY STORED is not connected. Only CONNECTION_TESTED or later
 *    may be described as connected, and only PROVIDER_AVAILABLE+
 *    as available; STAR routing needs its own authorization step.
 *  - Forward moves advance ONE step at a time with evidence for
 *    that step; skipping a step is REFUSED (no KEY_STORED ->
 *    PROVIDER_AVAILABLE jump, however confident the claim).
 *  - Downgrades are always legal and immediate: revocation,
 *    expiry, or a failed connection test drops the provider to
 *    the measured step (or NOT_CONNECTED) — a stored key that was
 *    revoked is not KEY_STORED anymore.
 *  - DeepSeek is excluded from every tier/list/role: any entry
 *    naming it is a defect, never a provider.
 *  - Names only: env-var NAMES may be recorded; value-shaped
 *    fields are refused and never echoed back.
 *
 * No fetch, no fs, no secrets, no execution. DISABLED stays.
 */

export const PROVIDER_CHAIN = [
  'NOT_CONNECTED',
  'KEY_STORED',
  'BACKEND_CONFIGURED',
  'CONNECTION_TESTED',
  'PROVIDER_AVAILABLE',
  'STAR_ROUTING_AUTHORIZED',
] as const;

export type ProviderStep = (typeof PROVIDER_CHAIN)[number];

const stepIndex = (s: ProviderStep): number => PROVIDER_CHAIN.indexOf(s);

export function mayClaimConnected(step: ProviderStep): boolean {
  return stepIndex(step) >= stepIndex('CONNECTION_TESTED');
}
export function mayClaimAvailable(step: ProviderStep): boolean {
  return stepIndex(step) >= stepIndex('PROVIDER_AVAILABLE');
}
export function mayRouteStar(step: ProviderStep): boolean {
  return step === 'STAR_ROUTING_AUTHORIZED';
}

export interface TransitionRequest {
  providerName: string;
  from: ProviderStep;
  to: ProviderStep;
  /** Evidence recorded for the destination step (test result,
   *  backend config record, Daniel's routing authorization...). */
  evidenceRecorded?: boolean;
  reason?: 'REVOKED' | 'EXPIRED' | 'CONNECTION_TEST_FAILED' | 'OWNER_RULING' | 'MEASURED';
}

export function classifyTransition(r: TransitionRequest): {
  state: 'LEGAL_ADVANCE' | 'LEGAL_DOWNGRADE' | 'NO_CHANGE' | 'REFUSED_SKIP' | 'REFUSED_NO_EVIDENCE' | 'DEFECT_EXCLUDED_PROVIDER' | 'INVALID';
  resultingStep: ProviderStep;
  label: string;
} {
  if (!r.providerName) {
    return { state: 'INVALID', resultingStep: r.from, label: 'INVALID — provider name required (names only)' };
  }
  if (/deepseek/i.test(r.providerName)) {
    return { state: 'DEFECT_EXCLUDED_PROVIDER', resultingStep: 'NOT_CONNECTED',
      label: 'DEFECT — DeepSeek is excluded from every provider tier/list/role; entry refused' };
  }
  const d = stepIndex(r.to) - stepIndex(r.from);
  if (d === 0) {
    return { state: 'NO_CHANGE', resultingStep: r.from, label: `NO_CHANGE — already ${r.from}` };
  }
  if (d < 0) {
    return { state: 'LEGAL_DOWNGRADE', resultingStep: r.to,
      label: `LEGAL_DOWNGRADE — ${r.from} -> ${r.to}${r.reason ? ` (${r.reason})` : ''}; downgrades are immediate, claims shrink with the step` };
  }
  if (d > 1) {
    return { state: 'REFUSED_SKIP', resultingStep: r.from,
      label: `REFUSED — ${r.from} -> ${r.to} skips chain step(s); KEY STORED is not connected, advance one evidenced step at a time` };
  }
  if (!r.evidenceRecorded) {
    return { state: 'REFUSED_NO_EVIDENCE', resultingStep: r.from,
      label: `REFUSED — advance to ${r.to} without recorded evidence for that step; stays ${r.from}` };
  }
  return { state: 'LEGAL_ADVANCE', resultingStep: r.to,
    label: `LEGAL_ADVANCE — ${r.from} -> ${r.to} with recorded evidence` };
}

export interface RegistryEntryNamesOnly {
  providerName: string;
  envName?: string;
  step: ProviderStep;
  /** Any extra fields are inspected for value-shaped content. */
  [extra: string]: unknown;
}

const VALUE_SHAPED_KEY = /(value|secret|token|password|credential|private)/i;
const ENV_NAME_OK = /^[A-Z][A-Z0-9_]*$/;

export function auditEntryNamesOnly(e: RegistryEntryNamesOnly): {
  state: 'OK_NAMES_ONLY' | 'DEFECT_EXCLUDED_PROVIDER' | 'REFUSED_VALUE_SHAPED' | 'INVALID';
  label: string;
} {
  if (/deepseek/i.test(e.providerName ?? '')) {
    return { state: 'DEFECT_EXCLUDED_PROVIDER',
      label: 'DEFECT — DeepSeek excluded; remove from every tier/list/role' };
  }
  if (!e.providerName || !PROVIDER_CHAIN.includes(e.step)) {
    return { state: 'INVALID', label: 'INVALID — provider name + a chain step are required' };
  }
  if (e.envName !== undefined && !ENV_NAME_OK.test(e.envName)) {
    return { state: 'REFUSED_VALUE_SHAPED',
      label: 'REFUSED — envName must be a NAME (UPPER_SNAKE), never a value; value not echoed' };
  }
  for (const k of Object.keys(e)) {
    if (['providerName', 'envName', 'step'].includes(k)) continue;
    if (VALUE_SHAPED_KEY.test(k) && e[k] !== undefined && e[k] !== false && e[k] !== null) {
      return { state: 'REFUSED_VALUE_SHAPED',
        label: `REFUSED — field "${k}" is value-shaped; registry holds names only, value not echoed` };
    }
  }
  return { state: 'OK_NAMES_ONLY',
    label: `OK — names only; step ${e.step}${e.step === 'KEY_STORED' ? ' (stored is NOT connected)' : ''}` };
}

export function auditClaimWording(step: ProviderStep, claim: string): {
  state: 'HONEST' | 'OVERCLAIM' | 'INVALID';
  label: string;
} {
  const c = claim.toLowerCase();
  if (!c.trim()) return { state: 'INVALID', label: 'INVALID — empty claim' };
  if (/\b(connected|live|online)\b/.test(c) && !mayClaimConnected(step)) {
    return { state: 'OVERCLAIM', label: `OVERCLAIM — "${claim}" at ${step}; connected needs CONNECTION_TESTED+` };
  }
  if (/\bavailable\b/.test(c) && !mayClaimAvailable(step)) {
    return { state: 'OVERCLAIM', label: `OVERCLAIM — "${claim}" at ${step}; available needs PROVIDER_AVAILABLE+` };
  }
  if (/(star|routing)/.test(c) && !mayRouteStar(step)) {
    return { state: 'OVERCLAIM', label: `OVERCLAIM — "${claim}" at ${step}; STAR routing needs STAR_ROUTING_AUTHORIZED` };
  }
  return { state: 'HONEST', label: `HONEST — claim matches step ${step}` };
}
