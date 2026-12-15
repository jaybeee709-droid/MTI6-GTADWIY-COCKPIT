/* Meaning Star events derived ONLY from real recorded state
 * (2026-12-13, Intelligent Meaning Stars track 1).
 *
 * Sources already recorded in code — nothing invented here:
 *  - recorded workspace visits (mti6_crypto_progress_v1, with
 *    first/last timestamps) -> white watching / double twinkle
 *  - recorded DEX Practice outcomes (mti6_dex_practice_v1, with
 *    timestamp, source and canonical principal): OBSERVED ->
 *    purple intelligence/research; NO_DATA / NOT_CONNECTED /
 *    GATED / BLOCKED_BY_LADDER / FAILED -> orange attention
 *  - structured-panel registry state (the 2 structured of 58 —
 *    globe/encyclopedia, RECORDED_ONLY — recorded 2026-12-12 in
 *    src/workspace-structured-panels.ts): RECORDED_ONLY -> white
 *    watching. Identity/gamefi/socialfi were opened honest-live
 *    by owner ruling 2026-12-14 and are no longer structured or
 *    OWNER_GATED; the OWNER_GATED branch below is retained only
 *    as a generic guard and matches no current structured panel.
 *    Registry date is the provenance timestamp; no fresher time
 *    is claimed.
 * Gold (opportunity PREPARED), green (sourced earnings/success),
 * blue (infrastructure) and red (CONFIRMED + ACTIVE alert) are
 * contract states with NO derivation yet — no recorded event of
 * those kinds reaches this surface today, so no star shows them.
 * That wiring is PLANNED, never faked. */
import {
  MEANING_STAR_FOUND_BY,
  type MeaningStarEvent,
  type MeaningStarFoundBy,
} from './meaning-stars';

export interface RecordedVisit { count: number; firstAt: string; lastAt: string }
export interface RecordedPracticeOutcome {
  id: string; at: string; workspaceId: string; kind: string;
  principal: string; state: string; source: string;
}
export interface RecordedStructuredState {
  state: string; tribe: string; gap: string;
}

const asFoundBy = (name: string): MeaningStarFoundBy =>
  (MEANING_STAR_FOUND_BY as string[]).includes(name)
    ? (name as MeaningStarFoundBy) : 'UNASSIGNED';

/** Registry recording date from the structured-panels file header. */
export const STRUCTURED_REGISTRY_RECORDED_AT = '2026-12-12';

export function meaningStarEventsForWorkspace(args: {
  workspaceId: string;
  category: string;
  mastery: string;
  visit?: RecordedVisit | null;
  outcomes?: readonly RecordedPracticeOutcome[];
  structured?: RecordedStructuredState | null;
}): MeaningStarEvent[] {
  const { workspaceId, category, mastery } = args;
  const events: MeaningStarEvent[] = [];

  if (args.visit && args.visit.count >= 1) {
    events.push({
      id: `mstar-visit-${workspaceId}`,
      starId: workspaceId,
      meaning: 'watching', twinkle: 'double', priority: 'WATCHING',
      category,
      status: `${mastery} — ${args.visit.count} recorded visit(s) on this device`,
      source: 'mti6_crypto_progress_v1 recorded visit (this device)',
      timestamp: args.visit.lastAt,
      foundBy: 'UNASSIGNED',
    });
  }

  const outcomes = [...(args.outcomes ?? [])]
    .filter((o) => o.workspaceId === workspaceId)
    .sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const latest = outcomes[0];
  if (latest) {
    const attention = latest.state !== 'OBSERVED';
    events.push({
      id: `mstar-practice-${latest.id}`,
      starId: workspaceId,
      meaning: attention ? 'attention' : 'intelligence',
      twinkle: attention ? 'rapid-pulse'
        : mastery === 'SEASONED' ? 'pulsing-glow' : 'double',
      priority: attention ? 'ATTENTION'
        : mastery === 'SEASONED' ? 'ACTION_SUGGESTED' : 'NOTED',
      category,
      status: `${mastery} — ${outcomes.length} recorded practice outcome(s); latest ${latest.kind}: ${latest.state}`,
      source: latest.source || 'mti6_dex_practice_v1 recorded practice outcome',
      timestamp: latest.at,
      foundBy: asFoundBy(latest.principal),
    });
  }

  if (args.structured) {
    const gated = args.structured.state === 'OWNER_GATED';
    events.push({
      id: `mstar-structured-${workspaceId}`,
      starId: workspaceId,
      meaning: gated ? 'attention' : 'watching',
      twinkle: gated ? 'rapid-pulse' : 'slow',
      priority: gated ? 'ATTENTION' : 'WATCHING',
      category,
      status: `${args.structured.state} — ${args.structured.gap}`,
      source: 'src/workspace-structured-panels.ts registry (recorded 2026-12-12)',
      timestamp: STRUCTURED_REGISTRY_RECORDED_AT,
      foundBy: asFoundBy(args.structured.tribe),
    });
  }

  return events;
}
