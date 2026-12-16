/* Wave85 MoneyRadar provenance + figure quarantine (2026-12-16,
 * base 55a8f4f). Each candidate needs a named source and an
 * attested scan time before it is even a measured read; numeric
 * return/APY figures are quarantined wherever they appear (the
 * pipeline caps at PREPARED and numeric returns are forbidden),
 * and a figure riding a non-MEASURED read is a defect, never
 * displayed as earnings. Stale scans are STALE_MEASURED, missing
 * scan time is UNKNOWN freshness — neither is current. Pure
 * classification of supplied evidence; nothing scans, connects,
 * or spends. Execution DISABLED. */

export interface Wave85Candidate {
  id: string;
  source?: string | null;
  scannedAtMs?: number | null;
  stage: string;
  returnFigure?: number | null;
  apyFigure?: number | null;
}
export interface Wave85Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  cap: 'PREPARED';
  candidates: number;
  measuredReads: number;
  quarantinedFigures: number;
  freshness: Record<'FRESH_MEASURED' | 'STALE_MEASURED' | 'UNKNOWN_NO_SCAN_TIME', number>;
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
const PAST_CAP = ['EXECUTED', 'ENROLLED', 'CLAIMED', 'PAID', 'LIVE_EARNING'];
export function wave85Census(
  input: { candidates?: Wave85Candidate[]; nowMs?: number; windowMs?: number } = {},
): Wave85Census {
  const defects: string[] = [];
  const list = input.candidates ?? [];
  const freshness = { FRESH_MEASURED: 0, STALE_MEASURED: 0, UNKNOWN_NO_SCAN_TIME: 0 };
  let measuredReads = 0;
  let quarantinedFigures = 0;
  for (const c of list) {
    const measured = Boolean(c.source) && c.scannedAtMs != null;
    if (measured) measuredReads++;
    if (c.scannedAtMs == null || input.nowMs === undefined) freshness.UNKNOWN_NO_SCAN_TIME++;
    else if (input.nowMs - c.scannedAtMs <= (input.windowMs ?? 0)) freshness.FRESH_MEASURED++;
    else freshness.STALE_MEASURED++;
    const figures = [c.returnFigure, c.apyFigure].filter((f) => f != null).length;
    quarantinedFigures += figures;
    if (figures > 0 && !measured) {
      defects.push(`candidate ${c.id}: numeric figure on a non-MEASURED read — quarantined, never earnings`);
    } else if (figures > 0) {
      defects.push(`candidate ${c.id}: numeric return/APY figure present — quarantined, returns are forbidden`);
    }
    if (PAST_CAP.includes(c.stage.toUpperCase())) {
      defects.push(`candidate ${c.id}: stage ${c.stage} past PREPARED cap — pipeline ends at PREPARED`);
    }
    if (!c.source) defects.push(`candidate ${c.id}: no named source — provenance incomplete, not a measured read`);
  }
  return {
    state: list.length ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    cap: 'PREPARED', candidates: list.length, measuredReads, quarantinedFigures,
    freshness, defects, canExecute: false, execution: 'DISABLED',
    label: 'PREPARED is the ceiling; numeric figures quarantined, never earnings; '
      + 'stale/unknown freshness is not current. Execution DISABLED.',
  };
}
export function wave85Violations(c: Wave85Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.cap !== 'PREPARED') v.push('cap-moved');
  const freshTotal = Object.values(c.freshness).reduce((a, b) => a + b, 0);
  if (freshTotal !== c.candidates) v.push('freshness-partition-inexact');
  if (c.measuredReads > c.candidates) v.push('measured-exceeds-candidates');
  return v;
}
