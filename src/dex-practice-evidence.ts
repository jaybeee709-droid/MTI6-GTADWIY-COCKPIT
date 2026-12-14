/* DEX Practice evidence depth (2026-12-13) — measured depth of
 * recorded practice evidence across ALL 58 Crypto World
 * workspaces, on top of src/dex-practice.ts (curriculum, session
 * store, per-principal ledger, per-day progress).
 *
 * What this adds: one row per workspace (58/58 always listed,
 * including gated and no-feed seats), distinct task kinds and
 * rungs actually recorded, outcome-state counts, evidence
 * freshness (last recorded outcome + qualitative recency band),
 * the unknowns that workspace keeps hitting, which principals
 * have recorded evidence there, and the next unrecorded
 * scheduled tasks for that workspace. Depth is a QUALITATIVE
 * band (NO_EVIDENCE / THIN / DEVELOPING / BROAD) derived from
 * distinct kinds + distinct outcome states recorded — never a
 * numeric score, winrate, ranking, or return figure. NO_DATA /
 * NOT_CONNECTED / GATED outcomes are evidence about sources and
 * seats, not bot grades, and workspaces are never ordered by
 * depth in this module's output (registry order is preserved).
 *
 * Ladder law stands: every row carries its recorded ladderTop,
 * allowed rungs cap at PREPARE, EXECUTE does not exist, and
 * execution is DISABLED. A recorded outcome above a workspace's
 * ladderTop (hand-built task) is surfaced as a ladder violation
 * count, never silently counted as depth.
 *
 * Pure functions over PracticeState — no fetch, no store writes,
 * no fabricated activity. Zero outcomes is a measured count of
 * records on this device, not a capability claim. */
import {
  PRACTICE_CURRICULUM,
  PRACTICE_RUNGS,
  TASK_RUNG,
  allPracticeModes,
  buildPracticeTasks,
  type PracticeOutcomeState,
  type PracticeRung,
  type PracticeState,
  type PracticeTask,
  type PracticeTaskKind,
} from './dex-practice';

export type EvidenceDepthBand = 'NO_EVIDENCE' | 'THIN' | 'DEVELOPING' | 'BROAD';
export type EvidenceRecencyBand = 'NEVER' | 'TODAY' | 'THIS_WEEK' | 'OLDER' | 'UNKNOWN_TIME';

export interface WorkspaceEvidenceDepth {
  workspaceId: string;
  title: string;
  group: string;
  status: string;
  ladderTop: PracticeRung;
  /** Rungs this workspace may practice; caps at PREPARE. */
  allowedRungs: PracticeRung[];
  feedState: 'RECORDED' | 'OWNER_GATED' | 'NO_CANONICAL_FEED';
  /** Recorded outcomes for this workspace (repeats included). */
  outcomes: number;
  byState: Record<PracticeOutcomeState, number>;
  /** Distinct task kinds with a recorded outcome, ladder order. */
  kindsRecorded: PracticeTaskKind[];
  /** Distinct rungs with a recorded outcome, ladder order. */
  rungsRecorded: PracticeRung[];
  principalsRecorded: string[];
  lastOutcomeAt: string | null;
  recency: EvidenceRecencyBand;
  /** Unknown label -> recorded count for this workspace. */
  unknownTally: { unknown: string; count: number }[];
  /** Scheduled tasks (Days 1-7) for this workspace not yet recorded. */
  remainingScheduledTasks: PracticeTask[];
  depthBand: EvidenceDepthBand;
  /** Outcomes recorded above ladderTop — surfaced, never depth. */
  ladderViolations: number;
  execution: 'DISABLED';
  nextAction: string;
}

export interface PracticeEvidenceDepth {
  workspaces: WorkspaceEvidenceDepth[];
  workspacesTotal: number;
  workspacesWithEvidence: number;
  byDepthBand: Record<EvidenceDepthBand, number>;
  byRecency: Record<EvidenceRecencyBand, number>;
  totalOutcomes: number;
  ladderViolations: number;
  /** Workspaces whose recorded evidence is only gaps (no OBSERVED). */
  gapOnlyWorkspaces: string[];
  note: string;
  execution: 'DISABLED';
}

const emptyByState = (): Record<PracticeOutcomeState, number> => ({
  OBSERVED: 0, NO_DATA: 0, NOT_CONNECTED: 0, GATED: 0, BLOCKED_BY_LADDER: 0, FAILED: 0,
});

const rungIndex = (r: string): number => (PRACTICE_RUNGS as readonly string[]).indexOf(r);
const KIND_ORDER = Object.keys(TASK_RUNG) as PracticeTaskKind[];

function depthBandFor(kinds: number, states: number, outcomes: number): EvidenceDepthBand {
  if (outcomes === 0) return 'NO_EVIDENCE';
  if (kinds >= 4 && states >= 2) return 'BROAD';
  if (kinds >= 2) return 'DEVELOPING';
  return 'THIN';
}

function recencyFor(lastOutcomeAt: string | null, now: number): EvidenceRecencyBand {
  if (!lastOutcomeAt) return 'NEVER';
  const t = Date.parse(lastOutcomeAt);
  if (!Number.isFinite(t)) return 'UNKNOWN_TIME';
  const ageMs = now - t;
  if (ageMs < 24 * 60 * 60_000) return 'TODAY';
  if (ageMs < 7 * 24 * 60 * 60_000) return 'THIS_WEEK';
  return 'OLDER';
}

export function workspaceEvidenceDepth(
  state: PracticeState,
  workspaceId: string,
  now: number = Date.now(),
): WorkspaceEvidenceDepth | null {
  const mode = allPracticeModes().find((m) => m.workspaceId === workspaceId);
  if (!mode) return null;
  const mine = state.outcomes.filter((o) => o.workspaceId === workspaceId);
  const byState = emptyByState();
  for (const o of mine) byState[o.state] += 1;
  const ladderViolations = mine.filter((o) => rungIndex(o.rung) > rungIndex(mode.ladderTop)).length;
  const kindsRecorded = KIND_ORDER.filter((k) => mine.some((o) => o.kind === k));
  const rungsRecorded = PRACTICE_RUNGS.filter((r) => mine.some((o) => o.rung === r));
  const statesRecorded = (Object.keys(byState) as PracticeOutcomeState[]).filter((s) => byState[s] > 0).length;
  const lastOutcomeAt = mine.length ? mine.map((o) => o.at).sort()[mine.length - 1] ?? null : null;
  const tally = new Map<string, number>();
  for (const o of mine) for (const u of o.unknowns) tally.set(u, (tally.get(u) ?? 0) + 1);
  const recordedTaskIds = new Set(mine.map((o) => o.taskId));
  const remainingScheduledTasks = PRACTICE_CURRICULUM
    .flatMap((d) => buildPracticeTasks(d.day))
    .filter((t) => t.workspaceId === workspaceId && !recordedTaskIds.has(t.id));
  const depthBand = depthBandFor(kindsRecorded.length, statesRecorded, mine.length);
  const nextAction = mode.gated
    ? 'Owner-gated seat: gated review only — no activity invented to deepen evidence.'
    : mode.noFeed
      ? 'No canonical feed: record NOT_CONNECTED honestly until a governed feed is registered.'
      : remainingScheduledTasks.length > 0
        ? `Next scheduled practice: ${remainingScheduledTasks[0].kind} (Day ${remainingScheduledTasks[0].day}, ${remainingScheduledTasks[0].principal}) at or below ${mode.ladderTop}.`
        : 'All scheduled tasks recorded; repeat depth/quote checks on later days to keep evidence fresh. PREPARE is the cap.';
  return {
    workspaceId: mode.workspaceId,
    title: mode.title,
    group: mode.group,
    status: mode.status,
    ladderTop: mode.ladderTop,
    allowedRungs: mode.allowedRungs,
    feedState: mode.feedState,
    outcomes: mine.length,
    byState,
    kindsRecorded,
    rungsRecorded: [...rungsRecorded],
    principalsRecorded: [...new Set(mine.map((o) => o.principal))],
    lastOutcomeAt,
    recency: recencyFor(lastOutcomeAt, now),
    unknownTally: [...tally.entries()]
      .map(([unknown, count]) => ({ unknown, count }))
      .sort((a, b) => b.count - a.count || a.unknown.localeCompare(b.unknown)),
    remainingScheduledTasks,
    depthBand,
    ladderViolations,
    execution: 'DISABLED',
    nextAction,
  };
}

/** All 58 workspaces, registry order preserved — never ranked. */
export function practiceEvidenceDepth(
  state: PracticeState,
  now: number = Date.now(),
): PracticeEvidenceDepth {
  const workspaces = allPracticeModes()
    .map((m) => workspaceEvidenceDepth(state, m.workspaceId, now))
    .filter((x): x is WorkspaceEvidenceDepth => x !== null);
  const byDepthBand: Record<EvidenceDepthBand, number> = {
    NO_EVIDENCE: 0, THIN: 0, DEVELOPING: 0, BROAD: 0,
  };
  const byRecency: Record<EvidenceRecencyBand, number> = {
    NEVER: 0, TODAY: 0, THIS_WEEK: 0, OLDER: 0, UNKNOWN_TIME: 0,
  };
  for (const w of workspaces) {
    byDepthBand[w.depthBand] += 1;
    byRecency[w.recency] += 1;
  }
  return {
    workspaces,
    workspacesTotal: workspaces.length,
    workspacesWithEvidence: workspaces.filter((w) => w.outcomes > 0).length,
    byDepthBand,
    byRecency,
    totalOutcomes: state.outcomes.length,
    ladderViolations: workspaces.reduce((a, w) => a + w.ladderViolations, 0),
    gapOnlyWorkspaces: workspaces
      .filter((w) => w.outcomes > 0 && w.byState.OBSERVED === 0)
      .map((w) => w.workspaceId),
    note: 'Qualitative depth bands from distinct recorded kinds/states only — no score, winrate, ranking or return. NO_DATA/NOT_CONNECTED/GATED is evidence about a source or seat, not a bot grade. Ladder caps at PREPARE; EXECUTE does not exist.',
    execution: 'DISABLED',
  };
}

/** Honesty self-check: returns violations, [] = clean. */
export function practiceEvidenceDepthViolations(state: PracticeState): string[] {
  const v: string[] = [];
  const depth = practiceEvidenceDepth(state);
  if (depth.workspacesTotal !== 58) v.push(`expected 58 workspaces, got ${depth.workspacesTotal}`);
  for (const w of depth.workspaces) {
    if ((w.allowedRungs as string[]).includes('EXECUTE')) v.push(`${w.workspaceId} allows EXECUTE`);
    if (w.execution !== 'DISABLED') v.push(`${w.workspaceId} execution not DISABLED`);
    if (w.outcomes === 0 && w.depthBand !== 'NO_EVIDENCE') v.push(`${w.workspaceId} depth without evidence`);
    for (const t of w.remainingScheduledTasks)
      if (rungIndex(t.rung) > rungIndex(w.ladderTop))
        v.push(`${w.workspaceId} remaining task ${t.id} above ladderTop`);
  }
  if (/guaranteed|winrate of|profit of \$/i.test(depth.note)) v.push('depth note makes a return claim');
  return v;
}
