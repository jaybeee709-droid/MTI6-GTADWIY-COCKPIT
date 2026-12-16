/* Wave88 Mission HOLD record audit (2026-12-16, base 55a8f4f).
 * Mission records are records, not dispatch: dispatch stays
 * HOLD_WF_1A_3 and runtime NOT_ACTIVATED until their own
 * rulings. A record claiming DISPATCHED/RUNNING/COMPLETED_BY_
 * WORKER contradicts the hold and is a defect, never activity.
 * Manasseh/Dan naming and Runtime/recall scope stay FLAG_ONLY —
 * flagged for the owner's ruling, never settled in code. Pure
 * classification of supplied records; nothing dispatches.
 * Execution DISABLED. */

export const WAVE88_DISPATCH = 'HOLD_WF_1A_3' as const;
const HOLD_CONTRADICTIONS = ['DISPATCHED', 'RUNNING', 'COMPLETED_BY_WORKER', 'WORKER_ASSIGNED_LIVE'];
export interface Wave88Mission {
  id: string;
  state: string;
  ownerRulingRef?: string | null;
  tribeSeat?: string | null;
}
export interface Wave88Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  dispatch: typeof WAVE88_DISPATCH;
  runtimeActivation: 'NOT_ACTIVATED';
  missions: number;
  recordedOnly: number;
  holdContradictions: number;
  flagOnly: string[];
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
export function wave88Census(
  input: { missions?: Wave88Mission[]; dispatchClaimed?: string | null;
    runtimeClaimedActive?: boolean | null } = {},
): Wave88Census {
  const defects: string[] = [];
  const flagOnly: string[] = [];
  const list = input.missions ?? [];
  let recordedOnly = 0;
  let holdContradictions = 0;
  for (const m of list) {
    if (HOLD_CONTRADICTIONS.includes(m.state.toUpperCase())) {
      holdContradictions++;
      defects.push(`mission ${m.id}: state ${m.state} contradicts HOLD_WF_1A_3 — record is not dispatch`);
    } else recordedOnly++;
    if (m.tribeSeat && /manasseh|^dan$/i.test(m.tribeSeat)) {
      flagOnly.push(`mission ${m.id}: seat ${m.tribeSeat} — Manasseh/Dan naming FLAG_ONLY, owner ruling pending`);
    }
  }
  if (input.dispatchClaimed && input.dispatchClaimed !== WAVE88_DISPATCH) {
    defects.push(`dispatch claimed ${input.dispatchClaimed} — dispatch is HOLD_WF_1A_3 until its own ruling`);
  }
  if (input.runtimeClaimedActive) {
    defects.push('runtime claimed active — runtime NOT_ACTIVATED, workers are not a live workforce');
  }
  return {
    state: list.length ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    dispatch: WAVE88_DISPATCH, runtimeActivation: 'NOT_ACTIVATED',
    missions: list.length, recordedOnly, holdContradictions, flagOnly, defects,
    canExecute: false, execution: 'DISABLED',
    label: 'Records are not dispatch; HOLD_WF_1A_3, runtime NOT_ACTIVATED; '
      + 'Manasseh/Dan FLAG_ONLY. Execution DISABLED.',
  };
}
export function wave88Violations(c: Wave88Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.dispatch !== WAVE88_DISPATCH) v.push('dispatch-hold-moved');
  if (c.runtimeActivation !== 'NOT_ACTIVATED') v.push('runtime-activated');
  if (c.recordedOnly + c.holdContradictions !== c.missions) v.push('mission-partition-inexact');
  return v;
}
