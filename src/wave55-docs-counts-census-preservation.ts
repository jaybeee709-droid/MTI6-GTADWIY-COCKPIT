/* Wave55 docs/counts/census/preservation depth (2026-12-16, base 3f35e5f).
 * Counts are derived from a supplied census, never hand-typed into
 * a claim: a count without its census is UNMEASURED, a stale count
 * (census taken at a different head) is named STALE_HEAD, and
 * preservation is prep until archives exist and are verified —
 * a prep packet is never a completed backup, and nothing here
 * uploads, archives, or touches Drive/GitHub/main/PR #1.
 * Pure classification of supplied evidence. Execution DISABLED. */

export interface Wave55Counts {
  head: string;
  srcFiles: number;
  testSuites: number;
  docs: number;
}

export type PreservationLegState =
  | 'VERIFIED_PRESENT' | 'PREP_ONLY_NOT_ARCHIVED' | 'BLOCKED_NAMED' | 'UNMEASURED';

export interface Wave55Evidence {
  counts?: Wave55Counts;
  claimedHead?: string;
  legs?: { leg: string; state: PreservationLegState }[];
}

export interface Wave55Census {
  state: 'MEASURED_FROM_SUPPLIED_CENSUS' | 'NO_INPUT_SUPPLIED';
  countsState: 'DERIVED_AT_CLAIMED_HEAD' | 'STALE_HEAD' | 'UNMEASURED';
  counts: Wave55Counts | null;
  legs: Record<PreservationLegState, number>;
  legNames: Record<PreservationLegState, string[]>;
  backupComplete: boolean;
  defects: string[];
  execution: 'DISABLED';
  label: string;
}

const zeroLegs = (): Record<PreservationLegState, number> => ({
  VERIFIED_PRESENT: 0, PREP_ONLY_NOT_ARCHIVED: 0, BLOCKED_NAMED: 0, UNMEASURED: 0,
});
const emptyNames = (): Record<PreservationLegState, string[]> => ({
  VERIFIED_PRESENT: [], PREP_ONLY_NOT_ARCHIVED: [], BLOCKED_NAMED: [], UNMEASURED: [],
});

export function wave55Census(evidence: Wave55Evidence = {}): Wave55Census {
  const defects: string[] = [];
  const hasInput = Boolean(evidence.counts || evidence.legs);

  let countsState: Wave55Census['countsState'] = 'UNMEASURED';
  if (evidence.counts) {
    countsState = evidence.claimedHead && evidence.claimedHead !== evidence.counts.head
      ? 'STALE_HEAD' : 'DERIVED_AT_CLAIMED_HEAD';
    if (countsState === 'STALE_HEAD') {
      defects.push(`counts derived at ${evidence.counts.head} claimed for ${evidence.claimedHead} — STALE_HEAD, re-derive before claiming`);
    }
    for (const k of ['srcFiles', 'testSuites', 'docs'] as const) {
      if (!Number.isInteger(evidence.counts[k]) || evidence.counts[k] < 0) {
        defects.push(`count ${k} is not a non-negative integer — UNMEASURED, never rounded`);
      }
    }
  }

  const legs = zeroLegs();
  const legNames = emptyNames();
  for (const l of evidence.legs ?? []) {
    legs[l.state] += 1;
    legNames[l.state].push(l.leg);
  }
  const backupComplete = (evidence.legs ?? []).length > 0
    && legs.VERIFIED_PRESENT === (evidence.legs ?? []).length;

  return {
    state: hasInput ? 'MEASURED_FROM_SUPPLIED_CENSUS' : 'NO_INPUT_SUPPLIED',
    countsState, counts: evidence.counts ?? null,
    legs, legNames, backupComplete, defects,
    execution: 'DISABLED',
    label: 'Counts are derived at a named head or UNMEASURED; a prep packet is never a '
      + 'completed backup; blocked legs are named, never silently closed. Execution DISABLED.',
  };
}

export function wave55Violations(c: Wave55Census): string[] {
  const v: string[] = [];
  if (c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.backupComplete && (c.legs.PREP_ONLY_NOT_ARCHIVED > 0
    || c.legs.BLOCKED_NAMED > 0 || c.legs.UNMEASURED > 0)) {
    v.push('backup-complete-claimed-with-unverified-legs');
  }
  if (c.countsState === 'DERIVED_AT_CLAIMED_HEAD' && !c.counts) v.push('derived-claimed-without-census');
  const total = Object.values(c.legs).reduce((n, x) => n + x, 0);
  const named = Object.values(c.legNames).reduce((n, xs) => n + xs.length, 0);
  if (total !== named) v.push('leg-partition-broken');
  return v;
}
