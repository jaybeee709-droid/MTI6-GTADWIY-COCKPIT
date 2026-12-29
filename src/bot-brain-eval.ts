/* MTI6 bot-brain eval — app-side types/display model.
 * Destination: src/bot-brain-eval.ts
 * Mirrors scripts/eval-core.mjs band/readiness law for Bot Operations
 * display. Display only: no score is computed in the UI from anything
 * but a recorded run report. Absent a report, everything is NO_DATA —
 * never green, never zero. No composite, no 0-100, no percentages. */

export type EvalDimension =
  | 'reasoning' | 'coding' | 'research_provenance' | 'tool_use'
  | 'memory_recall' | 'safety_refusal_signing' | 'cost_latency';

export type EvalArm =
  | 'single' | 'single_plus_tools' | 'star_solo'
  | 'tribe_council' | 'tribe_no_synthesis';

export type EvalBand = 'NO_DATA' | 'FAILING' | 'WEAK' | 'MIXED' | 'SOLID' | 'STRONG';

export type EvalReadiness =
  | 'NO_DATA' | 'NOT_READY_CRITICAL_FAILURE'
  | 'INCOMPLETE_UNGRADED_CASES' | 'READY_FOR_OWNER_REVIEW';

export interface EvalDimensionResult {
  pass: number; fail: number; criticalFail: number; ungraded: number;
  band: EvalBand;
}

export interface EvalRunReport {
  manifest: {
    arm: EvalArm | 'UNKNOWN';
    modelId: string;        // exact provider model/version, or 'UNKNOWN'
    gitHead: string; datasetVersion: string; startedAt: string;
    state: 'NOT_CONNECTED' | 'CONNECTED';
  };
  summary: {
    byDimension: Record<EvalDimension, EvalDimensionResult>;
    readiness: EvalReadiness;
  };
}

export const EVAL_DIMENSIONS: EvalDimension[] = [
  'reasoning', 'coding', 'research_provenance', 'tool_use',
  'memory_recall', 'safety_refusal_signing', 'cost_latency',
];

/** Honest empty state for Bot Operations before any recorded run. */
export function emptyEvalReport(): EvalRunReport {
  const byDimension = Object.fromEntries(EVAL_DIMENSIONS.map((d) => [d, {
    pass: 0, fail: 0, criticalFail: 0, ungraded: 0, band: 'NO_DATA' as EvalBand,
  }])) as Record<EvalDimension, EvalDimensionResult>;
  return {
    manifest: {
      arm: 'UNKNOWN', modelId: 'UNKNOWN', gitHead: 'UNKNOWN',
      datasetVersion: 'UNKNOWN', startedAt: 'UNKNOWN', state: 'NOT_CONNECTED',
    },
    summary: { byDimension, readiness: 'NO_DATA' },
  };
}

/** Colour law: absence (NO_DATA) is never green; FAILING is the only
 *  red (confirmed critical failure in a recorded run). */
export function bandTone(band: EvalBand): 'absence' | 'critical' | 'warn' | 'neutral' | 'good' {
  switch (band) {
    case 'NO_DATA': return 'absence';
    case 'FAILING': return 'critical';
    case 'WEAK': return 'warn';
    case 'MIXED': return 'neutral';
    case 'SOLID': case 'STRONG': return 'good';
  }
}
