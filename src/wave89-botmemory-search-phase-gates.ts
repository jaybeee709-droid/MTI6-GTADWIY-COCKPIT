/* Wave89 BotMemory + Search phase gates (2026-12-16, base
 * 55a8f4f). Bot memory entries need a named source and a
 * retention class before recall over them is even measurable;
 * recall claimed live without that provenance — or at all,
 * while full Bot Memory/recall scope awaits its own ruling —
 * is a defect. Universal Search Phases 2-4 stay gated
 * NOT_CONNECTED until their own rulings; a gated phase claimed
 * live, or a live claim with no measured evidence, is a defect,
 * never connectivity. Pure classification of supplied
 * evidence; nothing is stored, recalled, or searched.
 * Execution DISABLED. */

export interface Wave89MemoryEntry {
  id: string;
  source?: string | null;
  retentionClass?: string | null;
}
export interface Wave89SearchPhase {
  phase: number;
  gated: boolean;
  liveClaimed: boolean;
  measuredEvidence?: boolean;
}
export interface Wave89Census {
  state: 'MEASURED_FROM_SUPPLIED_EVIDENCE' | 'NO_INPUT_SUPPLIED';
  memoryEntries: number;
  provenanceComplete: number;
  provenanceIncomplete: number;
  recall: 'NOT_CONNECTED_GATED';
  searchPhases: { phase: number; state: 'LIVE_MEASURED' | 'NOT_CONNECTED_GATED' | 'UNKNOWN' }[];
  defects: string[];
  canExecute: false;
  execution: 'DISABLED';
  label: string;
}
export function wave89Census(
  input: { memory?: Wave89MemoryEntry[]; recallLiveClaimed?: boolean;
    search?: Wave89SearchPhase[] } = {},
): Wave89Census {
  const defects: string[] = [];
  const memory = input.memory ?? [];
  let provenanceComplete = 0;
  for (const e of memory) {
    if (e.source && e.retentionClass) provenanceComplete++;
    else defects.push(`memory ${e.id}: source/retention class missing — provenance incomplete, recall unmeasurable`);
  }
  if (input.recallLiveClaimed) {
    defects.push('recall claimed live — Bot Memory/recall scope gated until its own ruling');
  }
  const searchPhases = (input.search ?? []).map((p) => {
    if (p.phase >= 2 && p.liveClaimed) {
      defects.push(`search phase ${p.phase} live-claimed — Phases 2-4 gated NOT_CONNECTED until their own rulings`);
    }
    if (p.liveClaimed && !p.measuredEvidence) {
      defects.push(`search phase ${p.phase} live-claimed without measured evidence — claim is not connectivity`);
    }
    const state = p.phase >= 2 || p.gated ? 'NOT_CONNECTED_GATED' as const
      : p.measuredEvidence ? 'LIVE_MEASURED' as const : 'UNKNOWN' as const;
    return { phase: p.phase, state };
  });
  const hasInput = memory.length > 0 || searchPhases.length > 0;
  return {
    state: hasInput ? 'MEASURED_FROM_SUPPLIED_EVIDENCE' : 'NO_INPUT_SUPPLIED',
    memoryEntries: memory.length, provenanceComplete,
    provenanceIncomplete: memory.length - provenanceComplete,
    recall: 'NOT_CONNECTED_GATED', searchPhases, defects,
    canExecute: false, execution: 'DISABLED',
    label: 'Memory provenance before recall; recall gated; Search Phases 2-4 '
      + 'NOT_CONNECTED_GATED. Execution DISABLED.',
  };
}
export function wave89Violations(c: Wave89Census): string[] {
  const v: string[] = [];
  if (c.canExecute !== false || c.execution !== 'DISABLED') v.push('execution-not-disabled');
  if (c.recall !== 'NOT_CONNECTED_GATED') v.push('recall-ungated');
  if (c.provenanceComplete + c.provenanceIncomplete !== c.memoryEntries) {
    v.push('memory-partition-inexact');
  }
  if (c.searchPhases.some((p) => p.phase >= 2 && p.state === 'LIVE_MEASURED')) {
    v.push('gated-phase-live');
  }
  return v;
}
