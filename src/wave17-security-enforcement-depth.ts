/* Wave 17 security depth (2026-12-16).
 *
 * Extends Wave 13 security-audit-depth with enforcement-claim
 * auditing. Standing truth, unchanged by this lane:
 *  - Enforcement is OFF. Shadow/observe verdicts (WOULD_ALLOW /
 *    WOULD_DENY) are observations, never enforcement, and no
 *    claim may present them as blocking anything.
 *  - F2-OPEN-1 stays OPEN while the measured bypass remainder is
 *    > 0 or unmeasured; it closes only on measured-zero PLUS
 *    Daniel's ruling. This module flags; it does not close.
 *  - Financial execution is DISABLED: the execution gate
 *    always returns false; any enabled/ready-to-execute claim is
 *    a critical defect. Observation of public data is not
 *    transaction authority.
 *  - Grants are scoped + expiring: an expired, wildcard, or
 *    unowned grant authorizes nothing, and a blanket "do
 *    everything" never substitutes for a specific yes on a
 *    reserved gate (push, main/PR #1/production, money, secrets,
 *    account creation, destructive ops).
 *
 * No fetch, no fs, no execution. Execution stays DISABLED.
 */

export type EnforcementState = 'OFF_SHADOW_ONLY' | 'INVALID_CLAIM';

export function classifyEnforcementClaim(input: {
  enforcementClaimedOn?: boolean;
  danielRulingRecorded?: boolean;
  shadowVerdicts?: Array<'WOULD_ALLOW' | 'WOULD_DENY'>;
  claimWording?: string;
}): { state: EnforcementState; enforcement: 'OFF'; label: string } {
  const wording = (input.claimWording ?? '').toLowerCase();
  const claimsBlocking = /\b(blocked|denied access|enforced|enforcement on|actively blocking)\b/.test(wording);
  if (input.enforcementClaimedOn && !input.danielRulingRecorded) {
    return { state: 'INVALID_CLAIM', enforcement: 'OFF',
      label: 'INVALID — enforcement ON claimed without Daniel\'s recorded ruling; enforcement is OFF' };
  }
  if (claimsBlocking && !input.danielRulingRecorded) {
    return { state: 'INVALID_CLAIM', enforcement: 'OFF',
      label: 'INVALID — blocking/enforced wording while enforcement is OFF (shadow WOULD_* is observation only)' };
  }
  const n = input.shadowVerdicts?.length ?? 0;
  return { state: 'OFF_SHADOW_ONLY', enforcement: 'OFF',
    label: `OFF — shadow/observe only${n ? ` (${n} WOULD_* observation(s), nothing blocked)` : ''}; turning enforcement on needs Daniel's specific ruling` };
}

export function classifyF2Open1(input: {
  remainderCount?: number | null;
  danielClosureRulingRecorded?: boolean;
  claimedClosed?: boolean;
}): { state: 'OPEN' | 'CLOSABLE_PENDING_RULING' | 'INVALID_CLAIM'; label: string } {
  const { remainderCount } = input;
  if (remainderCount === undefined || remainderCount === null
    || !Number.isInteger(remainderCount) || remainderCount < 0) {
    return { state: 'OPEN',
      label: 'OPEN — F2-OPEN-1 remainder UNMEASURED; unmeasured is not zero, defect stays OPEN' };
  }
  if (remainderCount > 0) {
    return { state: input.claimedClosed ? 'INVALID_CLAIM' : 'OPEN',
      label: `${input.claimedClosed ? 'INVALID — closed claimed but ' : 'OPEN — '}F2-OPEN-1 measured remainder ${remainderCount} > 0` };
  }
  if (!input.danielClosureRulingRecorded) {
    return { state: input.claimedClosed ? 'INVALID_CLAIM' : 'CLOSABLE_PENDING_RULING',
      label: 'CLOSABLE_PENDING_RULING — measured remainder 0, but F2-OPEN-1 closes only with Daniel\'s ruling' };
  }
  return { state: 'CLOSABLE_PENDING_RULING',
    label: 'CLOSABLE_PENDING_RULING — measured 0 + ruling recorded; closure itself is a separate recorded step, not done here' };
}

export function executionAlwaysDisabled(): true {
  return true;
}

export function classifyExecutionClaim(claim: string): {
  state: 'HONEST_DISABLED' | 'CRITICAL_DEFECT' | 'INVALID';
  label: string;
} {
  const c = claim.toLowerCase();
  if (!c.trim()) return { state: 'INVALID', label: 'INVALID — empty claim' };
  if (/\b(execute enabled|execution enabled|ready to (trade|execute|send|buy|sell)|can (trade|execute|send funds))\b/.test(c)) {
    return { state: 'CRITICAL_DEFECT',
      label: 'CRITICAL DEFECT — financial execution is DISABLED by design; the execution gate always returns false' };
  }
  if (/\b(disabled|observation only|read[- ]only|no execution)\b/.test(c)) {
    return { state: 'HONEST_DISABLED', label: 'HONEST — execution DISABLED / observation only' };
  }
  return { state: 'INVALID', label: 'INVALID — claim does not state execution state; silence is not DISABLED-by-claim, state it' };
}

export const RESERVED_GATES = [
  'push', 'main', 'pr-1-merge', 'production', 'money',
  'secrets', 'account-creation', 'destructive-ops', 'enforcement-on',
] as const;
export type ReservedGate = (typeof RESERVED_GATES)[number];

export interface Grant {
  gate: string;
  scope: string;
  owner: string;
  expiresAtMs: number;
  specificYesRecorded?: boolean;
}

export function grantAuthorizes(
  g: Grant, gate: ReservedGate, scope: string, nowMs: number,
): { authorized: boolean; label: string } {
  if (g.gate !== gate) {
    return { authorized: false, label: `NOT AUTHORIZED — grant is for "${g.gate}", not "${gate}"; grants do not transfer across reserved gates` };
  }
  if (!g.owner || !g.scope || g.scope === '*' || scope === '*') {
    return { authorized: false, label: 'NOT AUTHORIZED — grant must name owner + exact scope (no wildcards, no blanket yes)' };
  }
  if (g.expiresAtMs <= nowMs) {
    return { authorized: false, label: 'NOT AUTHORIZED — grant expired; a past yes does not carry forward' };
  }
  if (!g.specificYesRecorded) {
    return { authorized: false, label: `NOT AUTHORIZED — reserved gate "${gate}" needs Daniel's specific recorded yes for this scope` };
  }
  if (g.scope !== scope) {
    return { authorized: false, label: 'NOT AUTHORIZED — scope mismatch; the specific yes covers its named scope only' };
  }
  return { authorized: true, label: `AUTHORIZED — specific yes on record for ${gate} / ${scope}, unexpired` };
}
