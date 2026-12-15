/* opportunity-dashboard-data.ts — derivation layer for the
 * Opportunity dashboard (Money Radar + Opportunity dashboard
 * build, Dec 4, 2026). Derived views only: this module reads the
 * existing opportunity store (mti6_opportunities_v1) and the
 * existing simulation store; it writes nothing except the
 * append-only pipeline-history log and the cross-screen focus
 * handoff (both localStorage / module state, no new IndexedDB
 * store, no schema change).
 *
 * Pipeline vocabulary — the canonical 13 states from
 * js/opportunity-intelligence-constants.js (Crypto spec §99).
 * PREPARED is terminal; there is no EXECUTED stage, and SIMULATED
 * is reachable only through simulateOpportunity().
 *
 * RECONCILIATION (recorded choice, §8 review): the React
 * opportunity store (src/worlds/OtherWorlds-opportunities.tsx)
 * records only 10 of these 13 states — it never writes
 * ELIGIBILITY_CHECKED, GROSS_ESTIMATED, COSTS_ESTIMATED or
 * FRESHNESS_CHECKED. The board therefore shows all 13 states with
 * counts by recorded state, and the four states this store never
 * records render as 0 with the reason named. The detail stepper
 * marks only states this store can record as PASSED; the other
 * four are labelled "not recorded by this store". No record is
 * rewritten to fit the 13-state vocabulary.
 */
import type { OppRecord } from '../worlds/OtherWorlds-opportunities';
import { OPPORTUNITY_PIPELINE } from '../structured-depth';
import { RISK_DIMENSIONS } from '../cost-risk-data';

/* Canonical 13-state pipeline (js/opportunity-intelligence-
 * constants.js PIPELINE_STATES), DERIVED from the single-home
 * 10-stage OPPORTUNITY_PIPELINE (structured-depth) by inserting
 * the three states this store never records, at their canonical
 * positions (Lane C unify, 2026-12-15). The shared 10 can never
 * drift from the stage board / intake / worker sweep.
 * (FRESHNESS_CHECKED is in the shared 10 and also in
 * STATES_NEVER_RECORDED_BY_STORE — shared vocabulary, simply
 * never written by this store.) Order/membership unchanged. */
export const PIPELINE_STATES_13 = [
  OPPORTUNITY_PIPELINE[0], // DISCOVERED
  OPPORTUNITY_PIPELINE[1], // IDENTIFIED
  OPPORTUNITY_PIPELINE[2], // DATA_VERIFIED
  'ELIGIBILITY_CHECKED',
  'GROSS_ESTIMATED',
  'COSTS_ESTIMATED',
  OPPORTUNITY_PIPELINE[3], // RISK_ANALYZED
  OPPORTUNITY_PIPELINE[4], // DEPENDENCIES_CHECKED
  OPPORTUNITY_PIPELINE[5], // FRESHNESS_CHECKED
  OPPORTUNITY_PIPELINE[6], // SIMULATED
  OPPORTUNITY_PIPELINE[7], // RANKED
  OPPORTUNITY_PIPELINE[8], // RECOMMENDED
  OPPORTUNITY_PIPELINE[9], // PREPARED (terminal)
] as const;

export type PipelineState13 = (typeof PIPELINE_STATES_13)[number];

/* The five board phases (spec §3.3) — a display grouping only.
 * A phase label never replaces or renames a recorded state; the
 * detail view always names the exact recorded state. */
export const PIPELINE_PHASES = [
  { id: 'DISCOVER', label: 'DISCOVER', states: ['DISCOVERED', 'IDENTIFIED'] },
  { id: 'VERIFY', label: 'VERIFY', states: ['DATA_VERIFIED', 'ELIGIBILITY_CHECKED'] },
  {
    id: 'ESTIMATE',
    label: 'ESTIMATE',
    states: ['GROSS_ESTIMATED', 'COSTS_ESTIMATED', 'RISK_ANALYZED', 'DEPENDENCIES_CHECKED', 'FRESHNESS_CHECKED'],
  },
  { id: 'SIMULATE', label: 'SIMULATE', states: ['SIMULATED'] },
  {
    id: 'RANK_RECOMMEND_PREPARE',
    label: 'RANK → RECOMMEND → FUTURE PREPARE',
    states: ['RANKED', 'RECOMMENDED', 'PREPARED'],
  },
] as const;

export type PipelinePhaseId = (typeof PIPELINE_PHASES)[number]['id'];

export function phaseOf(state: string): PipelinePhaseId | null {
  for (const p of PIPELINE_PHASES) if ((p.states as readonly string[]).includes(state)) return p.id;
  return null;
}

/* States the React opportunity store never writes (see header).
 * They render with a 0 count and the reason named. */
export const STATES_NEVER_RECORDED_BY_STORE: readonly string[] = [
  'ELIGIBILITY_CHECKED',
  'GROSS_ESTIMATED',
  'COSTS_ESTIMATED',
  'FRESHNESS_CHECKED',
];

/** Counts by recorded state, platform-wide over the given
 *  records — the same derivation js/crypto-workspace.js performs
 *  (counted by recorded stage; terminal PREPARED, never
 *  EXECUTED). States with no records count 0. */
export function pipelineCounts(records: OppRecord[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const s of PIPELINE_STATES_13) counts[s] = 0;
  for (const r of records) {
    if (Object.prototype.hasOwnProperty.call(counts, r.pipelineState)) counts[r.pipelineState] += 1;
  }
  return counts;
}

/* The 14 canonical cost kinds (js/opportunity-intelligence-
 * constants.js COST_KINDS). Opportunity records carry no sourced
 * cost values — every kind renders UNKNOWN, listed by name, never
 * zeroed, never folded into a total (spec §3.5).
 * NOT merged with cost-risk-data COST_KINDS (12 codes) in the
 * Lane C unify: swap/trading and api/model are separate kinds
 * here and folded there — reconciling the two vocabularies is
 * an owner ruling, not a refactor. No live consumer renders
 * this list today (OpportunityReadinessPanel renders the
 * canonical 12); it stays as the recorded spec vocabulary. */
export const COST_KINDS_14: readonly string[] = [
  'gas',
  'protocol fee',
  'swap fee',
  'trading fee',
  'slippage',
  'bridge cost',
  'borrow cost',
  'funding cost',
  'performance fee',
  'infrastructure cost',
  'api cost',
  'model cost',
  'exit cost',
  'other',
];

/* The 19 canonical risk dimensions — single home is
 * cost-risk-data RISK_DIMENSIONS (generated); this alias is the
 * same array (Lane C unify, 2026-12-15; the hand copy that
 * lived here was identical and could drift). Risk is
 * dimensions with notes, never a score — score/rating/weight/
 * probability/severity fields are FORBIDDEN. */
export const RISK_DIMENSIONS_19: readonly string[] = RISK_DIMENSIONS;

/* Eligibility outcomes (Wallet spec W5, constants.js). Records
 * carry no eligibility field — every record renders UNKNOWN until
 * an eligibility check is recorded for it. */
export const ELIGIBILITY_STATES = ['POSSIBLE', 'ELIGIBLE', 'NOT_ELIGIBLE', 'UNKNOWN'] as const;

/** Eligibility as recorded for a record: the store carries no
 *  eligibility field, so this is UNKNOWN by rule — never inferred
 *  from the pipeline state. */
export function eligibilityOf(_r: OppRecord): string {
  return 'UNKNOWN';
}

/** Freshness as recorded for a record: radar candidates carry
 *  the radar observation's freshness; owner-entered records
 *  carry none, so UNKNOWN. */
export function freshnessOf(r: OppRecord): string {
  const f = (r as unknown as { radar?: { freshness?: string } }).radar?.freshness;
  return typeof f === 'string' && f ? f : 'UNKNOWN';
}

/** Rank basis: no record carries a rank basis, and D-9 (ranking
 *  basis) is undecided — rank renders with basis NOT RECORDED. */
export function rankBasisOf(_r: OppRecord): string {
  return 'NOT RECORDED';
}

/** Recommendation: records carry no recommendation field. A
 *  RECOMMENDED record without one renders its recommendation as
 *  NOT RECORDED — the screen never upgrades "recommended" to
 *  "you should do this". */
export function recommendationOf(_r: OppRecord): { recommendation: string; reason: string } {
  return { recommendation: 'NOT RECORDED', reason: 'NOT RECORDED' };
}

/* ---------------- pipeline history (append-only) ----------------
 * Records carry no pipeline history, and advances made before
 * this build were not recorded. From this build on, every advance
 * and every simulation appends one entry here (actor 'owner',
 * reason NOT RECORDED unless supplied). The log is capped at 200
 * entries, newest first. */
export interface PipelineHistoryEntry {
  oppId: string;
  from: string;
  to: string;
  at: number;
  by: string;
  note: string;
  reason: string;
}

const PIPELINE_HISTORY_KEY = 'mti6_opportunity_pipeline_history_v1';
const MAX_HISTORY_ENTRIES = 200;

export function loadPipelineHistory(): PipelineHistoryEntry[] {
  try {
    const raw = localStorage.getItem(PIPELINE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PipelineHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function recordPipelineEvent(entry: Omit<PipelineHistoryEntry, 'at' | 'by'> & { at?: number; by?: string }): void {
  try {
    const full: PipelineHistoryEntry = {
      ...entry,
      at: entry.at ?? Date.now(),
      by: entry.by ?? 'owner',
    };
    const next = [full, ...loadPipelineHistory()].slice(0, MAX_HISTORY_ENTRIES);
    localStorage.setItem(PIPELINE_HISTORY_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable — the advance still happened; the
     * history entry is lost, and the detail view says so by
     * showing no entry for it */
  }
}

/* ---------------- cross-screen focus handoff ----------------
 * Money Radar's VIEW CANDIDATE links to a candidate on this
 * dashboard: the radar screen sets the pending focus id, navigates,
 * and the dashboard consumes it once on mount and opens that
 * record's detail view. Module state only — no storage, no URL. */
let pendingFocusId: string | null = null;

export function focusOpportunity(id: string): void {
  pendingFocusId = id;
}

export function consumeFocusOpportunity(): string | null {
  const id = pendingFocusId;
  pendingFocusId = null;
  return id;
}
