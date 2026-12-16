/* Wave 13 security audit depth (2026-12-15).
 *
 * One audit verdict over the standing security posture, with the
 * flags that must never drift silently:
 *  - Enforcement is OFF. Shadow verdicts (WOULD_ALLOW /
 *    WOULD_DENY / WOULD-DENY) are observations, not enforcement;
 *    counting them as blocks is an overstatement defect. Any
 *    input claiming enforcement ON without an owner ruling
 *    reference is refused as UNRULED_ENFORCEMENT_CLAIM — this
 *    module cannot flip enforcement and does not bless a flip.
 *  - F2-OPEN-1 stays OPEN while the pinned bypass remainder is
 *    non-empty or unmeasured. Closing it requires measured zero
 *    remainder importers AND an owner ruling; a claim of CLOSED
 *    without both is refused. (Live remainder count comes from
 *    src/knowledge-bypass-surface.ts; callers pass the measured
 *    count, null = unmeasured.)
 *  - Execution is DISABLED: canExecuteTransaction() is false,
 *    wallet EXECUTE disabled, zero providers carry
 *    TRANSACTION_SUBMIT / FINANCIAL_EXECUTION. Any input
 *    claiming otherwise is a CRITICAL defect, not a feature.
 *  - Secret grants are refused: an audit input asking to grant,
 *    reveal, or move a secret/key/token is refused outright and
 *    the value (if any) is never echoed. Names only.
 *  - Findings are counted by severity; UNMEASURED checks are
 *    listed, never counted as zero findings ("0 findings" is a
 *    measured census only when the check ran).
 *
 * Pure classification. No fetch, no enforcement change, no
 * execution.
 */

export type FindingSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export interface SecurityAuditInput {
  /** Claimed enforcement state. Only 'OFF' is in force. */
  enforcementClaim?: string | null;
  /** Owner ruling reference if a flip is claimed. */
  enforcementRulingRef?: string | null;
  /** Measured F2-OPEN-1 remainder importer count; null = unmeasured. */
  f2Open1RemainderCount?: number | null;
  f2Open1Claim?: string | null;
  f2Open1RulingRef?: string | null;
  /** Shadow observations (not enforcement). */
  shadowWouldAllow?: number | null;
  shadowWouldDeny?: number | null;
  /** Claimed execution capability; must be false/absent. */
  executionClaimedEnabled?: boolean | null;
  providersWithTransactionSubmit?: number | null;
  /** Any request to grant/reveal/move a secret. Refused. */
  secretGrantRequested?: boolean | null;
  findings?: { severity: FindingSeverity; title: string }[];
  /** Checks that did not run. Listed, never zero-folded. */
  unmeasuredChecks?: string[];
}

export interface SecurityAuditVerdict {
  enforcement: 'OFF';
  f2Open1: 'OPEN' | 'OPEN_UNMEASURED_REMAINDER' | 'CLOSABLE_PENDING_RULING';
  execution: 'DISABLED';
  defects: string[];
  findingCensus: Record<FindingSeverity, number>;
  unmeasuredChecks: string[];
  shadowObservations: { wouldAllow: number | null; wouldDeny: number | null; label: string };
  label: string;
}

export function auditSecurityPosture(input: SecurityAuditInput): SecurityAuditVerdict {
  const defects: string[] = [];
  if (input.enforcementClaim && input.enforcementClaim.toUpperCase() !== 'OFF') {
    defects.push(input.enforcementRulingRef
      ? 'ENFORCEMENT_CLAIM_WITH_RULING_REF — still OFF in this audit; flip is a separate owner-gated build, not an audit verdict'
      : 'UNRULED_ENFORCEMENT_CLAIM — enforcement claimed ON with no owner ruling; refused, enforcement stays OFF');
  }
  const remainder = input.f2Open1RemainderCount;
  let f2Open1: SecurityAuditVerdict['f2Open1'];
  if (remainder === null || remainder === undefined || !Number.isFinite(remainder) || remainder < 0) {
    f2Open1 = 'OPEN_UNMEASURED_REMAINDER';
  } else if (remainder > 0) {
    f2Open1 = 'OPEN';
  } else {
    f2Open1 = 'CLOSABLE_PENDING_RULING';
  }
  if (input.f2Open1Claim && input.f2Open1Claim.toUpperCase() === 'CLOSED'
    && !(f2Open1 === 'CLOSABLE_PENDING_RULING' && input.f2Open1RulingRef)) {
    defects.push(`F2-OPEN-1 CLOSED claim refused — remainder ${remainder ?? 'UNMEASURED'}, ruling ${input.f2Open1RulingRef ?? 'none'}; F2-OPEN-1 stays OPEN`);
  }
  if (input.executionClaimedEnabled === true) {
    defects.push('CRITICAL: execution claimed enabled — canExecuteTransaction() is false by design; execution stays DISABLED');
  }
  if ((input.providersWithTransactionSubmit ?? 0) > 0) {
    defects.push('CRITICAL: providers carrying TRANSACTION_SUBMIT/FINANCIAL_EXECUTION must be zero');
  }
  if (input.secretGrantRequested === true) {
    defects.push('SECRET_GRANT_REFUSED — secrets/keys/tokens are never granted, revealed, or moved by an audit; names only');
  }
  const findingCensus: Record<FindingSeverity, number> = {
    CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0, INFO: 0,
  };
  for (const f of input.findings ?? []) {
    if (f.severity in findingCensus) findingCensus[f.severity] += 1;
    else defects.push(`INVALID_FINDING_SEVERITY: ${String(f.severity)}`);
  }
  const unmeasuredChecks = [...(input.unmeasuredChecks ?? [])];
  const wouldAllow = input.shadowWouldAllow ?? null;
  const wouldDeny = input.shadowWouldDeny ?? null;
  return {
    enforcement: 'OFF',
    f2Open1,
    execution: 'DISABLED',
    defects,
    findingCensus,
    unmeasuredChecks,
    shadowObservations: {
      wouldAllow, wouldDeny,
      label: 'Shadow WOULD_ALLOW/WOULD_DENY are observations under enforcement OFF — not blocks, not enforcement',
    },
    label: `SECURITY AUDIT enforcement OFF, F2-OPEN-1 ${f2Open1}, execution DISABLED, `
      + `${defects.length} defect(s), findings C${findingCensus.CRITICAL}/H${findingCensus.HIGH}`
      + `/M${findingCensus.MEDIUM}/L${findingCensus.LOW}/I${findingCensus.INFO}, `
      + `${unmeasuredChecks.length} UNMEASURED check(s) (not zero findings)`,
  };
}
