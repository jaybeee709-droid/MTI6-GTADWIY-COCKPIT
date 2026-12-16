/* Wave86 Browser shadow record completeness (2026-12-16, base
 * 55a8f4f). Stage 0 shadow only: WOULD_ALLOW / WOULD_DENY are
 * recorded decisions, allowed is never true, and there is NO
 * live fetch, sign-in, click, or submit — live fetch needs its
 * own ruling. A shadow record without a reason or target class
 * is incomplete evidence, counted as such, never rounded up to
 * a verified decision. Partition must be exact. Pure
 * classification of supplied records; nothing fetches.
 * Execution DISABLED. */

export interface Wave86Record {
  decision: 'WOULD_ALLOW' | 'WOULD_DENY' | string;
  reason?: string | null;
  targetClass?: string | null;
  allowed?: boolean;
  liveFetchClaimed?: boolean;
  signInClaimed?: boolean;
  clickClaimed?: boolean;
  submitClaimed?: boolean;
}
export interface Wave86Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  mode: 'STAGE0_SHADOW_ONLY';
  records: number;
  partition: Record<'WOULD_ALLOW' | 'WOULD_DENY' | 'UNRECOGNIZED', number>;
  partitionExact: boolean;
  completeRecords: number;
  incompleteRecords: number;
  allowedTrue: number;
  liveFetch: 'NOT_PERFORMED_SHADOW_ONLY';
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
export function wave86Census(records: Wave86Record[] = []): Wave86Census {
  const defects: string[] = [];
  const partition = { WOULD_ALLOW: 0, WOULD_DENY: 0, UNRECOGNIZED: 0 };
  let complete = 0;
  let allowedTrue = 0;
  records.forEach((r, i) => {
    if (r.decision === 'WOULD_ALLOW' || r.decision === 'WOULD_DENY') partition[r.decision]++;
    else { partition.UNRECOGNIZED++; defects.push(`record ${i}: unrecognized decision ${r.decision} — not a shadow verdict`); }
    if (r.reason && r.targetClass) complete++;
    else defects.push(`record ${i}: incomplete shadow record (reason/targetClass missing) — not verified evidence`);
    if (r.allowed === true) { allowedTrue++; defects.push(`record ${i}: allowed=true — shadow decisions never allow`); }
    if (r.liveFetchClaimed) defects.push(`record ${i}: live fetch claimed — Stage 0 shadow only, live fetch needs its own ruling`);
    if (r.signInClaimed) defects.push(`record ${i}: sign-in claimed — bots do not sign in at Stage 0`);
    if (r.clickClaimed) defects.push(`record ${i}: click claimed — no live page interaction at Stage 0`);
    if (r.submitClaimed) defects.push(`record ${i}: form submit claimed — bots do not submit forms at Stage 0`);
  });
  const partitionExact =
    partition.WOULD_ALLOW + partition.WOULD_DENY + partition.UNRECOGNIZED === records.length;
  return {
    state: records.length ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    mode: 'STAGE0_SHADOW_ONLY', records: records.length, partition, partitionExact,
    completeRecords: complete, incompleteRecords: records.length - complete,
    allowedTrue, liveFetch: 'NOT_PERFORMED_SHADOW_ONLY',
    defects, canExecute: false, execution: 'DISABLED',
    label: 'WOULD_ALLOW/WOULD_DENY recorded only; allowed never true; NO live fetch. '
      + 'Execution DISABLED.',
  };
}
export function wave86Violations(c: Wave86Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (!c.partitionExact) v.push('partition-inexact');
  if (c.completeRecords + c.incompleteRecords !== c.records) v.push('completeness-partition-inexact');
  if (c.liveFetch !== 'NOT_PERFORMED_SHADOW_ONLY') v.push('live-fetch-performed');
  return v;
}
