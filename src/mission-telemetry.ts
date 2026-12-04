/* Mission telemetry (Phase 1) — observable runs for the mission
 * executors, and for every other runtime executor too.
 *
 * WHY THIS FILE: the four mission executors in
 * src/mission-executors.ts are pure read-only functions over the
 * canonical records. Before this module, a run left evidence only
 * on its queue task (and a Bot Memory record) — there was no
 * per-executor run history: no last-run time, no duration, no
 * parsed result counts, and no honest NEVER RUN state.
 *
 * DESIGN:
 *  - One record per run: executor id, start/finish timestamps,
 *    duration in ms, success/error, the counts parsed out of the
 *    run's own evidence string, and the error message when a run
 *    fails. Nothing is invented: a count appears only when the
 *    evidence string itself reports it; an executor with no
 *    recorded run reads as NEVER RUN, never as zero.
 *  - Storage is localStorage under `mti6_mission_telemetry_v1`,
 *    the same `mti6_*_v1` pattern as the runtime-kind registry
 *    (worker-runtime-core.ts) and the worker-task store. Capped
 *    at the last 50 runs so the key stays small. No IndexedDB
 *    store is added and the IndexedDB version is untouched —
 *    telemetry is deliberately localStorage-only; if cross-device
 *    or long-term run history is ever wanted, that needs a
 *    separate, owner-approved store proposal.
 *  - The hook lives in runRuntimeTask (worker-runtime-core.ts):
 *    every run path — RUN, RUN ALL, auto-dispatch, STAR ad-hoc
 *    runs, continuous discovery — funnels through it, so a run
 *    cannot happen without being recorded. Runs that never reach
 *    an executor (unknown executor id, task record that could not
 *    be created) record nothing, because nothing ran.
 *  - No executor behaviour changes: run() logic and evidence
 *    strings are untouched; this module only reads the evidence
 *    a run already produced.
 */

export const MISSION_TELEMETRY_KEY = 'mti6_mission_telemetry_v1';

/** Maximum runs kept in the store (oldest dropped first). */
export const MISSION_TELEMETRY_MAX_RUNS = 50;

export interface MissionTelemetryCount {
  /** The number the evidence string reported. */
  value: number;
  /** The words the evidence string attached to that number. */
  label: string;
}

export interface MissionTelemetryRun {
  executorId: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  status: 'success' | 'error' | 'denied';
  /** Counts parsed out of the run's evidence string, in order. */
  summary: MissionTelemetryCount[];
  /** Present when status is 'error' (the failure cause) or
   *  'denied' (the denial reason, named). */
  error?: string;
  /** WF-3 (Runtime §9.3, additive, optional): which worker ran it.
   *  Absent when the run has no worker — never a placeholder id. */
  workerId?: string;
  /** WF-3 (Runtime §9.3, additive, optional): which mission it served. */
  missionId?: string;
}

/** The four mission executors this telemetry exists for. The
 *  hook records every executor, but the panel reports on these. */
export const MISSION_EXECUTOR_IDS = [
  'taxonomy-gaps',
  'encyclopedia-audit',
  'graph-health',
  'ui-inventory',
] as const;

/* Evidence strings are ' · '-separated segments, each reporting
 * a count first, e.g. "1,840 records · 60 majors · 3 unresolved
 * parent link(s)". Parse each leading "N words" segment into a
 * count. Segments with no leading number (notes, warnings, the
 * VERIFICATION line) carry no count and are skipped — they are
 * already preserved verbatim on the run's task record. */
const COUNT_SEGMENT = /^([\d,]+)\s+(.+)$/;

// A lesson-consulted run carries a prose note before the first
// count — "Lessons consulted (N): <titles>. <first count>" —
// glued with ". ", not " · ", on runs stored before the builder
// was fixed (worker-runtime-core.ts). The note itself carries no
// count; match the count after the note's closing sentence
// boundary. Greedy, so a period inside a lesson title cannot
// steal the match: the count must follow the LAST ". " that
// precedes a number-led count.
const LESSON_NOTE_COUNT = /^Lessons consulted \(\d+\): .*\. ([\d,]+)\s+(.+)$/;

export function parseEvidenceSummary(evidence: string, maxCounts = 8): MissionTelemetryCount[] {
  // Runs carry a leading "[ROTATION — …]" / "[PARALLEL — …]" mode
  // line (worker-runtime-core.ts) before the executor's own
  // evidence. Strip it first, or the first count segment — which
  // starts with that bracket, not a number — would be lost.
  const cleaned = evidence.replace(/^\[[^\]]*\]\s*/, '');
  const out: MissionTelemetryCount[] = [];
  for (const segment of cleaned.split(' · ')) {
    if (out.length >= maxCounts) break;
    let text = segment.trim();
    // A lesson note hides the first count mid-segment (see
    // LESSON_NOTE_COUNT). Extract the count; the note itself is
    // skipped — it is preserved verbatim on the task record.
    if (text.startsWith('Lessons consulted (')) {
      const mNote = LESSON_NOTE_COUNT.exec(text);
      if (!mNote) continue;
      text = `${mNote[1]} ${mNote[2]}`;
    }
    const m = COUNT_SEGMENT.exec(text);
    if (!m) continue;
    const value = Number(m[1].replace(/,/g, ''));
    if (!Number.isFinite(value)) continue;
    // Drop a trailing "(id, id…)" tail so a count label stays
    // readable; the full evidence stays on the task record.
    const label = m[2].replace(/\s*\([^)]*\)\s*$/, '').trim().slice(0, 80);
    if (label) out.push({ value, label });
  }
  return out;
}

export function loadTelemetryRuns(): MissionTelemetryRun[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(MISSION_TELEMETRY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r): r is MissionTelemetryRun =>
        !!r &&
        typeof r === 'object' &&
        typeof (r as MissionTelemetryRun).executorId === 'string' &&
        typeof (r as MissionTelemetryRun).startedAt === 'string' &&
        typeof (r as MissionTelemetryRun).finishedAt === 'string' &&
        typeof (r as MissionTelemetryRun).durationMs === 'number' &&
        ((r as MissionTelemetryRun).status === 'success' ||
          (r as MissionTelemetryRun).status === 'error' ||
          (r as MissionTelemetryRun).status === 'denied') &&
        Array.isArray((r as MissionTelemetryRun).summary),
    );
  } catch {
    return [];
  }
}

function saveTelemetryRuns(runs: MissionTelemetryRun[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(MISSION_TELEMETRY_KEY, JSON.stringify(runs));
  } catch {
    /* storage unavailable — telemetry simply does not persist */
  }
}

/** Append one run record, dropping the oldest past the cap.
 *  Best-effort: a storage failure never fails the run. */
export function recordTelemetryRun(run: MissionTelemetryRun): void {
  const runs = loadTelemetryRuns();
  runs.push(run);
  saveTelemetryRuns(runs.slice(-MISSION_TELEMETRY_MAX_RUNS));
}

/** The most recent recorded run for one executor, or null when
 *  it has never run — the panel renders that as NEVER RUN. */
export function lastRunFor(executorId: string): MissionTelemetryRun | null {
  const runs = loadTelemetryRuns();
  for (let i = runs.length - 1; i >= 0; i -= 1) {
    if (runs[i].executorId === executorId) return runs[i];
  }
  return null;
}
