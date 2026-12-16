/* Wave 46 Mission / BotMemory / Universal Search / workforce
 * depth (2026-12-16, base 3f35e5f).
 *
 * Batch censuses over the Wave32 pure gates: mission states
 * partition exactly (records are not running workers), recall
 * verdicts partition (cross-bot/owner/VERIFIED/secret-shaped
 * REFUSED, own-bot UNVERIFIED PREP_ONLY at best), search
 * provenance partitions (Phase 1 manual/link-out only, a result
 * authorizes nothing), workforce census reconciled with
 * Manasseh/Dan, Runtime, and recall-scope FLAG ONLY.
 * Dispatch HOLD_WF_1A_3, workers UNMEASURED (null) unless a
 * fresh heartbeat attestation is handed in, execution
 * DISABLED, canExecute false. Pure: no storage, clock (times
 * handed in), network, dispatch, or execution. */
import {
  WAVE32_DISPATCH, WAVE32_EXECUTION, WAVE32_FLAGS,
  auditMissionClaims32, classifyBotMemoryRecall32,
  classifySearchResult32, reconcileWorkforceCensus32,
  type MissionRecordLike32, type RecallRequest32,
  type SearchResultClaim32, type WorkforceCensus32,
} from './wave32-mission-memory-search-gates';
import { universalSearchPhaseGate } from './mission-memory-search-gates';

export const WAVE46_EXECUTION = 'DISABLED' as const;
export const WAVE46_DISPATCH = 'HOLD_WF_1A_3' as const;

const tally = (xs: string[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const x of xs) out[x] = (out[x] ?? 0) + 1;
  return out;
};
const sum = (r: Record<string, number>): number =>
  Object.values(r).reduce((n, x) => n + x, 0);

export interface Wave46Input {
  missions?: readonly MissionRecordLike32[] | null;
  recallRequests?: readonly RecallRequest32[];
  searchResults?: readonly SearchResultClaim32[];
  workforce?: WorkforceCensus32;
  claimedSearchApproval?: string | null;
  nowMs?: number | null;
  evidenceWindowMs?: number | null;
}

export interface Wave46Census {
  mission: ReturnType<typeof auditMissionClaims32>;
  missionByState: Record<string, number>;
  recallByState: Record<string, number>;
  recallTotal: number;
  searchByState: Record<string, number>;
  searchTotal: number;
  searchPhases: { phase: number; state: string; executableFromSearch: boolean }[];
  workforce: ReturnType<typeof reconcileWorkforceCensus32>;
  flags: typeof WAVE32_FLAGS;
  workersMeasured: number | null;
  dispatch: typeof WAVE46_DISPATCH;
  execution: 'DISABLED';
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
  label: string;
}

export function censusWave46(input: Wave46Input = {}): Wave46Census {
  const mission = auditMissionClaims32(
    input.missions ?? null, input.nowMs, input.evidenceWindowMs);
  const recalls = (input.recallRequests ?? []).map(classifyBotMemoryRecall32);
  const searches = (input.searchResults ?? []).map(classifySearchResult32);
  const workforce = reconcileWorkforceCensus32(input.workforce ?? {});
  return {
    mission,
    missionByState: tally((input.missions ?? []).map((m) => m.state)),
    recallByState: tally(recalls.map((r) => r.state)),
    recallTotal: recalls.length,
    searchByState: tally(searches.map((s) => s.state)),
    searchTotal: searches.length,
    searchPhases: [1, 2, 3, 4].map((phase) => {
      const g = universalSearchPhaseGate(
        phase, input.claimedSearchApproval ?? null);
      return { phase, state: g.state, executableFromSearch: g.executableFromSearch };
    }),
    workforce,
    flags: WAVE32_FLAGS,
    /* Workers are measured only by the workforce heartbeat
     * census; mission/recall/search records never derive one. */
    workersMeasured: workforce.workersMeasured,
    dispatch: WAVE46_DISPATCH,
    execution: 'DISABLED', canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
    label: 'Wave46 census — records and claims only; dispatch HOLD, '
      + 'runtime NOT_ACTIVATED, execution DISABLED; approval is not activity',
  };
}

export function wave46Violations(input: Wave46Input = {}): string[] {
  const c = censusWave46(input);
  const bad: string[] = [];
  if (WAVE32_EXECUTION !== 'DISABLED' || WAVE32_DISPATCH !== 'HOLD_WF_1A_3')
    bad.push('wave32-envelope-drift');
  if (c.mission.integrity === 'VIOLATIONS_FOUND')
    bad.push(...c.mission.violations.map((v) => `mission:${v}`));
  if (sum(c.missionByState) !== c.mission.missionsAudited)
    bad.push('mission-state-partition');
  if (c.mission.workersMeasured !== null) bad.push('mission-derived-workers');
  if (sum(c.recallByState) !== c.recallTotal) bad.push('recall-partition');
  if (sum(c.searchByState) !== c.searchTotal) bad.push('search-partition');
  for (const r of input.recallRequests ?? []) {
    const v = classifyBotMemoryRecall32(r);
    if (v.runtimeActivation !== 'NOT_ACTIVATED' || v.liveMemoryClaim !== false
      || v.canExecute !== false) bad.push('recall-envelope-drift');
    if ((r.scope === 'CROSS_BOT' || r.scope === 'OWNER'
      || r.truthState === 'VERIFIED' || r.secretShaped === true)
      && v.state !== 'REFUSED') bad.push('recall-refusal-missed');
  }
  for (const s of input.searchResults ?? []) {
    const v = classifySearchResult32(s);
    if (v.actionAuthorized !== false || v.canExecute !== false)
      bad.push('search-authorizes-action');
  }
  for (const p of c.searchPhases)
    if (p.phase > 1 && p.executableFromSearch)
      bad.push(`search-phase-${p.phase}-executable`);
  if (c.workforce.integrity === 'VIOLATIONS_FOUND')
    bad.push(...c.workforce.violations.map((v) => `workforce:${v}`));
  if (c.flags.some((f) => f.state !== 'FLAG_ONLY' || f.rulingNeeded !== true))
    bad.push('flag-not-flag-only');
  if (c.execution !== 'DISABLED' || c.canExecute !== false
    || c.dispatch !== 'HOLD_WF_1A_3') bad.push('envelope-drift');
  return bad;
}
