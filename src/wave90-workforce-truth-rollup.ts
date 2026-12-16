/* Wave90 Workforce truth rollup (2026-12-16, base 55a8f4f).
 * Presenters are presentation, never live workers; Angel
 * approval is not activity; a worker-active count without a
 * fresh heartbeat census is UNMEASURED, never activity; tribe
 * seats are roster, not operations. The rollup takes supplied
 * lane verdicts (Waves84-89) as strings and partitions them
 * exact — a lane with no verdict supplied is UNMEASURED, never
 * assumed green. Runtime NOT_ACTIVATED, dispatch HOLD_WF_1A_3.
 * Pure classification; nothing spawns or dispatches.
 * Execution DISABLED. */

export type LaneVerdict90 = 'GREEN_MEASURED' | 'DEFECTS_PRESENT' | 'UNMEASURED';
export interface Wave90Input {
  presenters?: number | null;
  presentersClaimedLive?: boolean;
  angelsApproved?: number | null;
  angelsClaimedActive?: boolean;
  workersClaimedActive?: number | null;
  heartbeatCensusFresh?: boolean;
  tribeSeats?: number | null;
  laneVerdicts?: Partial<Record<'w84' | 'w85' | 'w86' | 'w87' | 'w88' | 'w89', LaneVerdict90>>;
}
export interface Wave90Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  presenters: number | 'UNMEASURED';
  presentersLive: false;
  angelsApproved: number | 'UNMEASURED';
  angelsActive: 'NOT_MEASURED_APPROVAL_ONLY';
  workersActive: number | 'UNMEASURED';
  tribeSeats: number | 'UNMEASURED';
  lanePartition: Record<LaneVerdict90, number>;
  runtimeActivation: 'NOT_ACTIVATED';
  dispatch: 'HOLD_WF_1A_3';
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
const LANES = ['w84', 'w85', 'w86', 'w87', 'w88', 'w89'] as const;
export function wave90Census(input: Wave90Input = {}): Wave90Census {
  const defects: string[] = [];
  if (input.presentersClaimedLive) {
    defects.push('presenters claimed live — presentation only, never live workers');
  }
  if (input.angelsClaimedActive) {
    defects.push('Angels claimed active — approval is not activity, no autonomous operations');
  }
  const workersActive = input.workersClaimedActive != null && input.heartbeatCensusFresh
    ? input.workersClaimedActive : 'UNMEASURED' as const;
  if (input.workersClaimedActive != null && !input.heartbeatCensusFresh) {
    defects.push('worker-active count without fresh heartbeat census — UNMEASURED, never activity');
  }
  const lanePartition: Record<LaneVerdict90, number> =
    { GREEN_MEASURED: 0, DEFECTS_PRESENT: 0, UNMEASURED: 0 };
  for (const lane of LANES) lanePartition[input.laneVerdicts?.[lane] ?? 'UNMEASURED']++;
  const hasInput = Object.keys(input).length > 0;
  return {
    state: hasInput ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    presenters: input.presenters ?? 'UNMEASURED', presentersLive: false,
    angelsApproved: input.angelsApproved ?? 'UNMEASURED',
    angelsActive: 'NOT_MEASURED_APPROVAL_ONLY',
    workersActive, tribeSeats: input.tribeSeats ?? 'UNMEASURED',
    lanePartition, runtimeActivation: 'NOT_ACTIVATED', dispatch: 'HOLD_WF_1A_3',
    defects, canExecute: false, execution: 'DISABLED',
    label: 'Presenters never live; approval is not activity; no heartbeat census = '
      + 'UNMEASURED workers; missing lane verdict UNMEASURED, never green. Execution DISABLED.',
  };
}
export function wave90Violations(c: Wave90Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.presentersLive !== false) v.push('presenters-live');
  if (c.runtimeActivation !== 'NOT_ACTIVATED' || c.dispatch !== 'HOLD_WF_1A_3') v.push('hold-moved');
  const total = Object.values(c.lanePartition).reduce((a, b) => a + b, 0);
  if (total !== 6) v.push('lane-partition-inexact');
  return v;
}
