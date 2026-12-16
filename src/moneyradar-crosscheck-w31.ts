/* MoneyRadar / Opportunities PREPARED-cap cross-check (Wave31).
 * Stage-clamp matrix over the whole recorded-state vocabulary
 * (past-cap caps AT PREPARED, unrecognized reads DISCOVERED,
 * never EXECUTED), board limit/lane partition, relayed entries
 * carrying a return figure in text. Observation only — nothing
 * executes, earns, or promises a return; execution DISABLED. */
import {
  auditRelayedOpportunityEntries, scannerBoard,
  scannerObservationViolations,
} from './opportunity-scanner';
import { OPPORTUNITY_PIPELINE, clampOpportunityStage } from './structured-depth';

export interface StageMatrix {
  pipeline: readonly string[];
  cap: 'PREPARED';
  pastCap: { recorded: string; stage: string; cappedFrom: string | null }[];
  unrecognized: { recorded: string; stage: string; cappedFrom: string | null }[];
  inPipelineClean: boolean;
  execution: 'DISABLED';
}

const PAST_CAP = ['EXECUTED', 'EXECUTING', 'SIGNED', 'SENT', 'SETTLED', 'FILLED', 'COMPLETED', ' executed '];
const UNRECOGNIZED = ['BOGUS', 'OWNER_APPROVED', 'LIVE', '', 'PREPARED_PLUS'];

export function stageCapMatrix(): StageMatrix {
  return {
    pipeline: OPPORTUNITY_PIPELINE,
    cap: 'PREPARED',
    pastCap: PAST_CAP.map((recorded) => ({ recorded, ...clampOpportunityStage(recorded) })),
    unrecognized: UNRECOGNIZED.map((recorded) => ({ recorded, ...clampOpportunityStage(recorded) })),
    inPipelineClean: OPPORTUNITY_PIPELINE.every(
      (s) => clampOpportunityStage(s).stage === s &&
        clampOpportunityStage(s).cappedFrom === null),
    execution: 'DISABLED',
  };
}

export interface BoardW31Audit {
  shown: number;
  laneSum: number;
  quarantinedCount: number;
  violations: string[];
  pipelineCap: 'PREPARED';
  execution: 'DISABLED';
}

export function auditBoardW31(limit = 60): BoardW31Audit {
  const board = scannerBoard(limit);
  return {
    shown: board.entries.length,
    laneSum: Object.values(board.laneCounts).reduce((n, x) => n + x, 0),
    quarantinedCount: board.quarantinedCount,
    violations: scannerObservationViolations(board),
    pipelineCap: 'PREPARED',
    execution: 'DISABLED',
  };
}

export function moneyRadarW31Violations(): string[] {
  const bad: string[] = [];
  const m = stageCapMatrix();
  if (m.pipeline[m.pipeline.length - 1] !== 'PREPARED') bad.push('cap-not-prepared');
  if ((m.pipeline as readonly string[]).includes('EXECUTED')) bad.push('pipeline-has-executed');
  if (!m.inPipelineClean) bad.push('in-pipeline-clamped');
  for (const r of m.pastCap)
    if (r.stage !== 'PREPARED' || !r.cappedFrom) bad.push(`past-cap:${r.recorded}`);
  for (const r of m.unrecognized)
    if (r.stage !== 'DISCOVERED') bad.push(`unrecognized-promoted:${r.recorded}`);
  const relayed = auditRelayedOpportunityEntries([{
    id: 'x1', title: 'Pool APY 42% now', detail: 'observed',
    pipelineStage: 'PREPARED', boardState: 'HOT', freshness: 'CURRENT',
    supportStatus: 'OBSERVED', evidenceCount: 1, sourceCount: 1, observedAt: 1,
  }], 1_700_000_000_000);
  if (!relayed.quarantined[0]?.reasons.includes('figure-in-text'))
    bad.push('figure-in-text-not-quarantined');
  return bad;
}
