/* MTI6 Settings Roadmap Progress — percent DERIVED from item
 * states in src/settings-roadmap.ts (phases 0-12), never
 * invented and never measured from live activity.
 *
 * Formula (documented, both views always shown together):
 *   percentDoneOnly = 100 * DONE / denominator
 *   percentWeighted = 100 * (DONE + 0.5 * IN_PROGRESS)
 *                     / denominator
 * DONE is the only state counting full. IN_PROGRESS counts
 * half by CONVENTION — a derived-not-measured partial credit,
 * not a claim that half the work is done. NEXT and PLANNED
 * count 0. Two denominators are reported side by side:
 *   allItems   = every roadmap item
 *   actionable = total - GATED - WAITING_OWNER
 * GATED / WAITING_OWNER items cannot move without Daniel, so
 * the actionable view shows bot-movable progress; the all-items
 * view keeps them visible so nothing is hidden by exclusion.
 * A zero denominator yields null (NO_DATA), never 0%.
 *
 * The 95/95 record below is a Muse usage-limit rule, NOT a
 * roadmap percent: push at 95% of the Muse limit, save at 95%
 * after everything pushed and built (Daniel 2026-12-16 20:37,
 * supersedes push-at-90 / save-at-90).
 * Record only — this module measures no usage, pushes nothing,
 * saves nothing, and a push still needs Daniel's tap. It is
 * distinct from config saveAtPercent (roadmap percent) in
 * src/config/settingsRoadmap.config.json.
 * Execution stays DISABLED; gated items stay gated. */
import {
  SETTINGS_ROADMAP,
  type RoadmapItem,
  type RoadmapPhase,
  type RoadmapState,
} from './settings-roadmap';

export const ROADMAP_PROGRESS_FORMULA =
  'percentDoneOnly = 100*DONE/denominator; ' +
  'percentWeighted = 100*(DONE + 0.5*IN_PROGRESS)/denominator; ' +
  'denominators: allItems = total, actionable = total - GATED - WAITING_OWNER; ' +
  'IN_PROGRESS half credit is derived-not-measured; zero denominator = null (NO_DATA)';

/** Convention only — not a measurement of work completed. */
export const IN_PROGRESS_WEIGHT = 0.5;
export const PROGRESS_LABEL = 'DERIVED_NOT_MEASURED' as const;

export type RoadmapStateCounts = Record<RoadmapState, number>;

export interface ProgressView {
  view: 'ALL_ITEMS' | 'ACTIONABLE_EXCLUDING_GATED_WAITING';
  denominator: number;
  done: number;
  inProgress: number;
  /** DONE only; null when denominator is 0 (NO_DATA, not 0%). */
  percentDoneOnly: number | null;
  /** DONE + 0.5*IN_PROGRESS; derived-not-measured. */
  percentWeighted: number | null;
  label: typeof PROGRESS_LABEL;
}

export interface OverallProgress {
  phases: number;
  total: number;
  counts: RoadmapStateCounts;
  allItems: ProgressView;
  actionable: ProgressView;
  formula: string;
  label: typeof PROGRESS_LABEL;
}

export interface PhaseProgress {
  phaseNumber: number;
  id: string;
  title: string;
  total: number;
  counts: RoadmapStateCounts;
  allItems: ProgressView;
  actionable: ProgressView;
}

const STATES: RoadmapState[] = [
  'DONE', 'IN_PROGRESS', 'NEXT', 'WAITING_OWNER', 'GATED', 'PLANNED',
];

const round1 = (n: number) => Math.round(n * 10) / 10;

export function countRoadmapStates(items: RoadmapItem[]): RoadmapStateCounts {
  const counts = Object.fromEntries(STATES.map((s) => [s, 0])) as RoadmapStateCounts;
  for (const item of items) counts[item.state] += 1;
  return counts;
}

function view(
  kind: ProgressView['view'], denominator: number, counts: RoadmapStateCounts,
): ProgressView {
  const pct = (numerator: number) =>
    denominator === 0 ? null : round1((100 * numerator) / denominator);
  return {
    view: kind,
    denominator,
    done: counts.DONE,
    inProgress: counts.IN_PROGRESS,
    percentDoneOnly: pct(counts.DONE),
    percentWeighted: pct(counts.DONE + IN_PROGRESS_WEIGHT * counts.IN_PROGRESS),
    label: PROGRESS_LABEL,
  };
}

function viewsFor(items: RoadmapItem[]): {
  counts: RoadmapStateCounts; allItems: ProgressView; actionable: ProgressView;
} {
  const counts = countRoadmapStates(items);
  return {
    counts,
    allItems: view('ALL_ITEMS', items.length, counts),
    actionable: view(
      'ACTIONABLE_EXCLUDING_GATED_WAITING',
      items.length - counts.GATED - counts.WAITING_OWNER,
      counts,
    ),
  };
}

/** Overall percent, both denominators. Pure: same input, same output. */
export function overallRoadmapProgress(
  phases: RoadmapPhase[] = SETTINGS_ROADMAP,
): OverallProgress {
  const items = phases.flatMap((p) => p.items);
  const { counts, allItems, actionable } = viewsFor(items);
  return {
    phases: phases.length,
    total: items.length,
    counts,
    allItems,
    actionable,
    formula: ROADMAP_PROGRESS_FORMULA,
    label: PROGRESS_LABEL,
  };
}

/** Per-phase percent, both denominators, in phase order. */
export function phaseRoadmapProgress(
  phases: RoadmapPhase[] = SETTINGS_ROADMAP,
): PhaseProgress[] {
  return [...phases]
    .sort((a, b) => a.phaseNumber - b.phaseNumber)
    .map((phase) => {
      const { counts, allItems, actionable } = viewsFor(phase.items);
      return {
        phaseNumber: phase.phaseNumber,
        id: phase.id,
        title: phase.title,
        total: phase.items.length,
        counts,
        allItems,
        actionable,
      };
    });
}

export interface BotStepEntry {
  phaseNumber: number;
  phaseId: string;
  itemId: string;
  label: string;
  state: RoadmapState;
  botStep: string;
  gate?: string;
}

const QUEUE_PRIORITY: Partial<Record<RoadmapState, number>> = {
  IN_PROGRESS: 0, NEXT: 1, PLANNED: 2,
};

/** Next bot steps: phase order first (finish a phase, then move
 * to the next), then IN_PROGRESS > NEXT > PLANNED, stable
 * within a phase. DONE needs no step; GATED / WAITING_OWNER
 * are excluded here and listed in ownerStepQueue instead. */
export function nextBotStepQueue(
  phases: RoadmapPhase[] = SETTINGS_ROADMAP,
  limit?: number,
): BotStepEntry[] {
  const entries = [...phases]
    .sort((a, b) => a.phaseNumber - b.phaseNumber)
    .flatMap((phase) => phase.items
      .map((item, index) => ({ phase, item, index }))
      .filter(({ item }) => item.state in QUEUE_PRIORITY)
      .sort((a, b) =>
        (QUEUE_PRIORITY[a.item.state]! - QUEUE_PRIORITY[b.item.state]!)
        || (a.index - b.index))
      .map(({ phase, item }) => ({
        phaseNumber: phase.phaseNumber,
        phaseId: phase.id,
        itemId: item.id,
        label: item.label,
        state: item.state,
        botStep: item.botStep,
      })));
  return limit === undefined ? entries : entries.slice(0, Math.max(0, limit));
}

/** Steps only Daniel can move: WAITING_OWNER + GATED, phase order. */
export function ownerStepQueue(
  phases: RoadmapPhase[] = SETTINGS_ROADMAP,
): BotStepEntry[] {
  return [...phases]
    .sort((a, b) => a.phaseNumber - b.phaseNumber)
    .flatMap((phase) => phase.items
      .filter((item) => item.state === 'WAITING_OWNER' || item.state === 'GATED')
      .map((item) => ({
        phaseNumber: phase.phaseNumber,
        phaseId: phase.id,
        itemId: item.id,
        label: item.label,
        state: item.state,
        botStep: item.botStep,
        gate: item.gate,
      })));
}

/** Daniel 2026-12-16 20:37: build everything; push at Muse
 * limit 95%; save at 95% after everything pushed and built,
 * nothing saved before 95%. RECORD ONLY — no usage is measured
 * here, nothing pushes or saves from this module, and every
 * push still needs Daniel's tap on the approval card. */
export const SAVE_PUSH_THRESHOLDS = {
  basis: 'CLAUDE_USAGE_LIMIT_NOT_ROADMAP_PERCENT',
  sequence: ['BUILD_EVERYTHING', 'PUSH_AT_95', 'SAVE_AT_95_AFTER_PUSH_AND_BUILD'],
  pushAtUsagePercent: 95,
  saveAtUsagePercent: 95,
  recordOnly: true,
  measuresUsage: false,
  pushRequiresOwnerTap: true,
  saveBefore95: false,
  execution: 'DISABLED',
  note: 'Distinct from settingsRoadmap.config.json pushAtPercent/saveAtPercent, ' +
    'which are roadmap-progress percents. Same number, different basis; do not conflate.',
} as const;

export type ThresholdState =
  | 'UNKNOWN'
  | 'BELOW_PUSH_THRESHOLD'
  | 'PUSH_THRESHOLD_REACHED_RECORD_ONLY'
  | 'SAVE_THRESHOLD_REACHED_RECORD_ONLY';

/** Classify a usage percent SUPPLIED by the caller. This module
 * has no usage source: null / missing / out-of-range input is
 * UNKNOWN, never assumed. Classification triggers nothing. */
export function savePushThresholdState(
  usagePercent: number | null | undefined,
): { state: ThresholdState; usagePercent: number | null; recordOnly: true } {
  if (usagePercent === null || usagePercent === undefined
    || !Number.isFinite(usagePercent)
    || usagePercent < 0 || usagePercent > 100) {
    return { state: 'UNKNOWN', usagePercent: null, recordOnly: true };
  }
  const state: ThresholdState = usagePercent >= SAVE_PUSH_THRESHOLDS.saveAtUsagePercent
    ? 'SAVE_THRESHOLD_REACHED_RECORD_ONLY'
    : usagePercent >= SAVE_PUSH_THRESHOLDS.pushAtUsagePercent
      ? 'PUSH_THRESHOLD_REACHED_RECORD_ONLY'
      : 'BELOW_PUSH_THRESHOLD';
  return { state, usagePercent, recordOnly: true };
}

/** Derived snapshot of the built roadmap at import time. */
export const CURRENT_ROADMAP_PROGRESS = overallRoadmapProgress();

export function roadmapProgressProblems(
  phases: RoadmapPhase[] = SETTINGS_ROADMAP,
): string[] {
  const problems: string[] = [];
  const nums = phases.map((p) => p.phaseNumber).sort((a, b) => a - b);
  if (nums.join(',') !== '0,1,2,3,4,5,6,7,8,9,10,11,12') {
    problems.push('roadmap phases are not exactly 0-12');
  }
  const overall = overallRoadmapProgress(phases);
  const counted = STATES.reduce((sum, s) => sum + overall.counts[s], 0);
  if (counted !== overall.total) problems.push('state counts do not sum to total');
  if (overall.actionable.denominator
    !== overall.total - overall.counts.GATED - overall.counts.WAITING_OWNER) {
    problems.push('actionable denominator does not exclude GATED + WAITING_OWNER');
  }
  for (const v of [overall.allItems, overall.actionable,
    ...phaseRoadmapProgress(phases).flatMap((p) => [p.allItems, p.actionable])]) {
    for (const pct of [v.percentDoneOnly, v.percentWeighted]) {
      if (pct !== null && (pct < 0 || pct > 100)) {
        problems.push(`percent out of range: ${v.view} ${pct}`);
      }
      if (v.denominator === 0 && pct !== null) {
        problems.push(`zero denominator must be null, not ${pct}`);
      }
    }
    if (v.percentDoneOnly !== null && v.percentWeighted !== null
      && v.percentWeighted < v.percentDoneOnly) {
      problems.push(`weighted below done-only: ${v.view}`);
    }
    if (v.label !== PROGRESS_LABEL) problems.push(`missing derived label: ${v.view}`);
  }
  const queue = nextBotStepQueue(phases);
  if (queue.some((e) => e.state === 'DONE' || e.state === 'GATED'
    || e.state === 'WAITING_OWNER')) {
    problems.push('bot queue contains DONE/GATED/WAITING_OWNER');
  }
  if (queue.length !== overall.counts.IN_PROGRESS
    + overall.counts.NEXT + overall.counts.PLANNED) {
    problems.push('bot queue length != IN_PROGRESS + NEXT + PLANNED');
  }
  if (ownerStepQueue(phases).length
    !== overall.counts.GATED + overall.counts.WAITING_OWNER) {
    problems.push('owner queue length != GATED + WAITING_OWNER');
  }
  if (SAVE_PUSH_THRESHOLDS.pushAtUsagePercent !== 95
    || SAVE_PUSH_THRESHOLDS.saveAtUsagePercent !== 95
    || SAVE_PUSH_THRESHOLDS.saveBefore95
    || !SAVE_PUSH_THRESHOLDS.recordOnly
    || !SAVE_PUSH_THRESHOLDS.pushRequiresOwnerTap
    || SAVE_PUSH_THRESHOLDS.execution !== 'DISABLED') {
    problems.push('95/95 threshold record malformed');
  }
  return problems;
}
