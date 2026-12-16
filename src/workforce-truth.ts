/* Workforce truth depth (Wave3 lane W3-4; Wave4 census depth;
 * Wave5 Angels/Tribes depth; Wave8 lane W8-6 mission-record
 * depth, 2026-12-15).
 *
 * Single home for the honesty lines every workforce surface must
 * agree on. Pure and dependency-free: callers pass measured counts
 * in; this module reads no storage, clock, or network, so it can
 * never invent a measurement it did not receive.
 *
 * Truth rules pinned here:
 * - UNKNOWN / unmeasured is NEVER zero. A surface that did not
 *   measure the worker store says "— (unmeasured)", not 0. Zero is
 *   claimed only when the heartbeat census actually ran
 *   (runtime-core workersActive: fresh heartbeat <=60s only).
 * - Angel approval is not activity. 7 Angels are APPROVED in the
 *   registry; ACTIVE/STANDBY derive from recorded alerts only.
 * - An ACTIVE mission is a RECORD, not a live worker (W8-6):
 *   ACTIVE is the owner-recorded state in missions.ts; it
 *   derives no worker, heartbeat, or dispatch. Assignment
 *   workerId is ALWAYS null in WF-2 (D5) — a non-null workerId
 *   arriving here is an UNVERIFIED claim, never asserted as a
 *   worker on the mission. Mission counts never fill the
 *   workers-active census: unmeasured stays unmeasured.
 * - Bots 58/58 is presentation presence, never "58 live".
 * - Oversight detector designs are DESIGN / RECORD ONLY: a
 *   recorded design is not monitoring, connected stays a
 *   measured 0 until a separate owner ruling connects one, and
 *   any connected claim arriving here reads UNVERIFIED, never
 *   asserted as watching.
 * - Manasseh/Dan and Runtime gate labels are FLAG ONLY in this
 *   lane: no canonicalization change, no gate flip. Daniel rules.
 * - F2 permission engine and F4 ledger evaluation are SHADOW /
 *   OBSERVE only; enforcement OFF. A WOULD-DENY never blocks by
 *   itself and never silently proceeds either — it proceeds only
 *   under Daniel's explicit authorization of that specific action.
 * - Financial execution stays impossible; nothing here grants,
 *   dispatches, or executes anything.
 */

export interface WorkforceTruthFlag {
  id: string;
  state: 'PARKED' | 'SHADOW' | 'HOLD';
  line: string;
  rulingNeeded: boolean;
}

/** Parked/shadow flags. Flag only — resolving any of these is a
 *  separate Daniel ruling, never a silent edit in a truth lane. */
export const WORKFORCE_TRUTH_FLAGS: readonly WorkforceTruthFlag[] = [
  {
    id: 'W3-4-MANASSEH-FLAG',
    state: 'PARKED',
    line: 'Code seats MANASSEH canonical / DAN legacy alias (e557854, doc claims owner ruling 2026-12-14) vs Constitution v1.2 §22.1 item 19 keep-Dan / Manasseh reserved. Daniel confirmation not on parent record. FLAG ONLY — no canonical change.',
    rulingNeeded: true,
  },
  {
    id: 'W3-4-RUNTIME-HOLD-FLAG',
    state: 'HOLD',
    line: 'Mission dispatch is HOLD (WF-1A-3, attemptDispatch always refuses) while worker-registry RUNTIME_STATE=OPERATIONAL and runtime-core RUNTIME_GATE.state=OPEN cite a 2026-12-14 gate opening. Behaviour is HOLD; labels conflict. FLAG ONLY — no gate flipped, workers active stays heartbeat-derived.',
    rulingNeeded: true,
  },
  {
    id: 'W3-4-F2-SHADOW',
    state: 'SHADOW',
    line: 'F2 permission engine SHADOW / OBSERVE ONLY; enforcement OFF; decide() never blocks by itself.',
    rulingNeeded: false,
  },
  {
    id: 'W3-4-F4-SHADOW',
    state: 'SHADOW',
    line: 'F4 evaluateLedgerWrite is shadow evaluation; a WOULD-DENY write proceeds only under Daniel explicit authorization of that specific write while enforcement is OFF.',
    rulingNeeded: false,
  },
] as const;

/** Workers-active line from a measured census count.
 *  null = the caller did not measure => unmeasured, never 0. */
const isCount = (n: number | null): n is number =>
  n !== null && Number.isInteger(n) && n >= 0;

export function workersActiveLine(measuredCount: number | null): string {
  if (!isCount(measuredCount))
    return 'workers active — (unmeasured here; NOT_CONNECTED — no heartbeat census on this surface, never assumed 0)';
  if (measuredCount === 0)
    return 'workers active 0 · NOT_CONNECTED — measured: no worker with fresh heartbeat evidence';
  return `workers active ${measuredCount} — measured: fresh heartbeat evidence only`;
}

/** Angel line: registry approval kept distinct from derived
 *  alert activity. Counts are caller-measured; null = unmeasured. */
export function angelApprovalLine(
  approved: number,
  active: number | null,
  standby: number | null,
): string {
  if (!isCount(approved))
    return 'Angels APPROVED count unmeasured on this surface (registry NOT_CONNECTED). Approval is not activity.';
  if (!isCount(active) || !isCount(standby))
    return `${approved} Angels APPROVED in registry; live status unmeasured on this surface (alert store NOT_CONNECTED). Approval is not activity.`;
  if (active + standby > approved)
    return `${approved} Angels APPROVED in registry; derived ACTIVE/STANDBY counts are inconsistent with the approved count, so live status is UNVERIFIED here — not asserted. Approval is not activity.`;
  const remainder = approved - active - standby;
  const remainderNote = remainder > 0
    ? `; remaining ${remainder} not accounted by derived counts (NOT ACTIVATED or unmeasured — not asserted active)`
    : '';
  return `${approved} Angels APPROVED in registry; derived from recorded alerts: ${active} ACTIVE, ${standby} STANDBY${remainderNote}. Approval is not activity.`;
}

export type ShadowVerdict = 'ALLOW' | 'WOULD-DENY' | 'DENY';

/** F2/F4 shadow proceed rule, one wording everywhere. While
 *  enforcement is OFF nothing here blocks; WOULD-DENY is recorded
 *  and proceeds only on Daniel explicit authorization of that
 *  specific action. DENY (hard refusal classes, e.g. financial
 *  execution) never proceeds. */
export function shadowProceedRule(verdict: ShadowVerdict): {
  proceeds: 'YES' | 'OWNER_AUTHORIZATION_ONLY' | 'NEVER';
  line: string;
} {
  if (verdict === 'ALLOW')
    return { proceeds: 'YES', line: 'ALLOW (shadow) — proceeds; enforcement OFF, verdict recorded.' };
  if (verdict === 'WOULD-DENY')
    return {
      proceeds: 'OWNER_AUTHORIZATION_ONLY',
      line: 'WOULD-DENY (shadow) — recorded, does not block by itself; proceeds only under Daniel explicit authorization of this specific action while enforcement is OFF.',
    };
  return {
    proceeds: 'NEVER',
    line: 'DENY — hard refusal class; never proceeds, shadow mode or not.',
  };
}

/** Bots presentation line: presenter presence per workspace is
 *  presentation only, never live bots. Null = unmeasured here. */
export function botsPresentationLine(
  assigned: number | null,
  total: number | null,
): string {
  if (!isCount(assigned) || !isCount(total) || total === 0)
    return 'bots presenters — (unmeasured here; presentation presence NOT_CONNECTED, never assumed live)';
  if (assigned > total)
    return `bots presenters ${assigned}/${total} is inconsistent (assigned exceeds workspaces), so presence is UNVERIFIED here — presentation only, never live`;
  return `bots ${assigned}/${total} presenters (presentation only, never live)`;
}

/** Tribe roster line: seats are registry records, not activity.
 *  Names no canonical seat — Manasseh/Dan stays flag-only. */
export function tribeRosterLine(seats: number | null): string {
  if (!isCount(seats))
    return 'Tribe seats — (unmeasured here; roster NOT_CONNECTED). A seat record is not activity.';
  return `${seats} Tribe seats recorded in registry; a seat record is not activity, and no seat implies a running worker. Manasseh/Dan label: W3-4-MANASSEH-FLAG (flag only, Daniel rules).`;
}

/** Oversight detector line: designs are design/record only.
 *  A recorded design assigns no Angel and watches nothing;
 *  connected is a measured count (0 by construction until a
 *  separate owner ruling connects a design). Any connected
 *  claim > 0 arriving here is UNVERIFIED — this record
 *  authorizes no connection, so it never asserts monitoring. */
export function detectorDesignLine(
  designs: number | null,
  connected: number | null,
): string {
  if (!isCount(designs))
    return 'Oversight detector designs — (unmeasured here; design registry NOT_CONNECTED). A design record is not monitoring.';
  if (!isCount(connected))
    return `${designs} oversight detector designs recorded (design/record only); connected count unmeasured on this surface — never assumed monitoring. A design record is not monitoring.`;
  if (connected > 0)
    return `${designs} oversight detector designs recorded (design/record only); a claim of ${connected} connected is UNVERIFIED here${connected > designs ? ' and inconsistent (connected exceeds recorded designs)' : ''} — no connection is authorized in this record, so monitoring is not asserted.`;
  return `${designs} oversight detector designs recorded (design/record only, 0 connected, authority NONE). A design record is not monitoring, and naming an Angel in a design assigns it nothing.`;
}

/** Mission record line (W8-6): ACTIVE is an owner-recorded
 *  state, never a live worker. Counts are caller-measured from
 *  the mission/assignment stores; null = unmeasured on this
 *  surface, never 0. workerIdClaims counts assignments carrying
 *  a non-null workerId: WF-2 keeps workerId always null (D5)
 *  and dispatch is HOLD (WF-1A-3), so any such claim reads
 *  UNVERIFIED here — it is never asserted as a worker. */
export function missionRecordLine(
  missionsActive: number | null,
  missionsTotal: number | null,
  workerIdClaims: number | null,
): string {
  if (!isCount(missionsActive) || !isCount(missionsTotal))
    return 'Mission records — (unmeasured here; mission store NOT_CONNECTED). An ACTIVE mission record is not a live worker.';
  if (missionsActive > missionsTotal)
    return `Mission records ${missionsActive} ACTIVE of ${missionsTotal} is inconsistent (ACTIVE exceeds total), so mission state is UNVERIFIED here — not asserted. An ACTIVE mission record is not a live worker.`;
  if (!isCount(workerIdClaims))
    return `${missionsActive} of ${missionsTotal} mission records marked ACTIVE (owner-recorded state, record only — not a live worker); assignment workerId unmeasured on this surface, never assumed filled.`;
  if (workerIdClaims > 0)
    return `${missionsActive} of ${missionsTotal} mission records marked ACTIVE (owner-recorded state, record only — not a live worker); a claim of ${workerIdClaims} assignment(s) with workerId filled is UNVERIFIED here — WF-2 keeps workerId null and dispatch is HOLD, so no worker is asserted.`;
  return `${missionsActive} of ${missionsTotal} mission records marked ACTIVE (owner-recorded state, record only — not a live worker); workerId null on every assignment (WF-2, D5).`;
}

export interface MissionRecordLike {
  id: string;
  state: string;
}

export interface AssignmentRecordLike {
  id: string;
  missionId: string;
  state: string;
  workerId: string | null;
}

export interface MissionRecordAudit {
  missionsTotal: number;
  missionsActive: number;
  assignmentsTotal: number;
  /** Assignments with workerId === null — the WF-2 honesty state. */
  workerIdNull: number;
  /** Assignments claiming a workerId; each is a violation, not a worker. */
  workerIdClaims: number;
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
  violations: string[];
  line: string;
  /** Mission records measure no workers: always null here, so a
   *  caller can never fill the heartbeat census from missions. */
  workersMeasured: null;
  dispatch: 'HOLD_WF_1A_3';
  canExecute: false;
}

const MISSION_RECORD_STATES: readonly string[] = [
  'DRAFT', 'QUEUED', 'ACTIVE', 'BLOCKED', 'PAUSED',
  'COMPLETE', 'FAILED', 'CANCELED',
];
const ASSIGNMENT_RECORD_STATES: readonly string[] = [
  'ASSIGNED', 'ACTIVE', 'PAUSED', 'COMPLETE', 'FAILED', 'RELEASED',
];
const ASSIGNMENT_TERMINAL: readonly string[] = ['COMPLETE', 'FAILED', 'RELEASED'];

/** Record-layer audit over mission + assignment records handed
 *  in (W8-6). Pure: reads no store, clock, or network, spawns
 *  and dispatches nothing. Orphan/unknown/duplicate records and
 *  workerId claims are named violations, never silently dropped
 *  and never promoted into activity. An ACTIVE mission with no
 *  live assignment record is a violation (missions.ts requires
 *  an assigned principal before ACTIVE) — it is still only a
 *  record, never a live worker. */
export function missionRecordAudit(
  missions: readonly MissionRecordLike[],
  assignments: readonly AssignmentRecordLike[],
): MissionRecordAudit {
  const violations: string[] = [];
  const missionIds = new Set<string>();
  for (const m of missions) {
    // Wave12: blank/non-string ids and case-variant states are
    // record corruption, never normalized into validity.
    if (typeof m.id !== 'string' || !m.id.trim()) violations.push('mission-id-blank');
    if (missionIds.has(m.id)) violations.push(`duplicate-mission-id:${m.id}`);
    missionIds.add(m.id);
    if (!MISSION_RECORD_STATES.includes(m.state))
      violations.push(`mission-state-unknown:${m.id}:${m.state}`);
  }
  const assignmentIds = new Set<string>();
  let workerIdClaims = 0;
  for (const a of assignments) {
    if (typeof a.id !== 'string' || !a.id.trim()) violations.push('assignment-id-blank');
    if (typeof a.missionId !== 'string' || !a.missionId.trim()) violations.push(`assignment-mission-blank:${a.id}`);
    if (assignmentIds.has(a.id)) violations.push(`duplicate-assignment-id:${a.id}`);
    assignmentIds.add(a.id);
    if (!ASSIGNMENT_RECORD_STATES.includes(a.state))
      violations.push(`assignment-state-unknown:${a.id}:${a.state}`);
    if (!missionIds.has(a.missionId))
      violations.push(`assignment-orphan-mission:${a.id}:${a.missionId}`);
    if (a.workerId !== null) {
      workerIdClaims += 1;
      violations.push(`assignment-workerid-claim:${a.id}`);
    }
  }
  // Wave12: a terminal mission still holding a live assignment
  // record is inconsistent record state (named, not activity).
  const TERMINAL_MISSION: readonly string[] = ['COMPLETE', 'FAILED', 'CANCELED'];
  for (const m of missions) {
    if (!TERMINAL_MISSION.includes(m.state)) continue;
    if (assignments.some((a) => a.missionId === m.id && !ASSIGNMENT_TERMINAL.includes(a.state)))
      violations.push(`terminal-mission-live-assignment:${m.id}`);
  }
  const missionsActive = missions.filter((m) => m.state === 'ACTIVE').length;
  for (const m of missions) {
    if (m.state !== 'ACTIVE') continue;
    const held = assignments.some(
      (a) => a.missionId === m.id && !ASSIGNMENT_TERMINAL.includes(a.state),
    );
    if (!held) violations.push(`active-mission-without-assignment:${m.id}`);
  }
  return {
    missionsTotal: missions.length,
    missionsActive,
    assignmentsTotal: assignments.length,
    workerIdNull: assignments.length - workerIdClaims,
    workerIdClaims,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
    violations,
    line: missionRecordLine(missionsActive, missions.length, workerIdClaims),
    workersMeasured: null,
    dispatch: 'HOLD_WF_1A_3',
    canExecute: false,
  };
}

export interface WorkforceTruthCensusInput {
  /** Heartbeat-census count, or null when this surface did not measure. */
  workersActiveMeasured: number | null;
  angelsApproved: number | null;
  angelsActive: number | null;
  angelsStandby: number | null;
  botsAssigned: number | null;
  botsTotal: number | null;
  tribeSeats: number | null;
  /** Optional (Wave5): when either key is present the census
   *  carries the detector design/record line; absent keeps the
   *  Wave4 5-line census unchanged. */
  detectorDesigns?: number | null;
  detectorsConnected?: number | null;
  /** Optional (Wave8 W8-6): when any key is present the census
   *  carries the mission-record line; absent keeps the Wave4/5
   *  census shapes unchanged. Mission counts never fill
   *  workersActiveMeasured. */
  missionsActive?: number | null;
  missionsTotal?: number | null;
  assignmentWorkerIdClaims?: number | null;
}

export interface WorkforceTruthCensus {
  lines: string[];
  /** Fabrication-scan result over this census's own lines. */
  violations: string[];
  flags: readonly WorkforceTruthFlag[];
  dispatch: 'HOLD_WF_1A_3';
  canExecute: false;
}

/** Single-home workforce census (Wave4): every surface that
 *  shows Angels/Tribes/bots/workers together derives its lines
 *  here, so approval, presentation, seats, and measured worker
 *  activity can never be blurred into one another. Pure: counts
 *  are caller-measured; null stays unmeasured, never 0. */
export function workforceTruthCensus(
  input: WorkforceTruthCensusInput,
): WorkforceTruthCensus {
  const lines = [
    workersActiveLine(input.workersActiveMeasured),
    angelApprovalLine(
      input.angelsApproved as number,
      input.angelsActive,
      input.angelsStandby,
    ),
    botsPresentationLine(input.botsAssigned, input.botsTotal),
    tribeRosterLine(input.tribeSeats),
    ...('detectorDesigns' in input || 'detectorsConnected' in input
      ? [detectorDesignLine(
          input.detectorDesigns ?? null,
          input.detectorsConnected ?? null,
        )]
      : []),
    ...('missionsActive' in input || 'missionsTotal' in input ||
    'assignmentWorkerIdClaims' in input
      ? [missionRecordLine(
          input.missionsActive ?? null,
          input.missionsTotal ?? null,
          input.assignmentWorkerIdClaims ?? null,
        )]
      : []),
    'Mission dispatch HOLD (WF-1A-3); Runtime label: W3-4-RUNTIME-HOLD-FLAG (flag only, no gate flipped).',
  ];
  return {
    lines,
    /* Scan the census lines AND the flag lines it carries, so a
     * flag can never smuggle a fabricated-activity claim. */
    violations: workforceTruthViolations([
      ...lines,
      ...WORKFORCE_TRUTH_FLAGS.map((f) => f.line),
    ]),
    flags: WORKFORCE_TRUTH_FLAGS,
    dispatch: 'HOLD_WF_1A_3',
    canExecute: false,
  };
}

const FABRICATED_PATTERNS: readonly { id: string; re: RegExp }[] = [
  { id: '58-live', re: /\b58 live\b/i },
  { id: 'angels-are-active', re: /\bAngels are active\b/i },
  { id: 'bots-working-live', re: /\bbots are (working|running) (live|now)\b/i },
  { id: 'workers-working', re: /\bworkers are (working|running|executing)\b/i },
  { id: 'runtime-operational-claim', re: /\bruntime is (operational|live|running)\b/i },
  { id: 'bots-are-live', re: /\bbots are live\b/i },
  { id: 'all-angels-active', re: /\b(all|7|seven) Angels? (are )?active\b/i },
  { id: 'workers-online', re: /\bworkers (are )?online\b/i },
  { id: 'tribes-working', re: /\bTribes? (are )?(working|running|executing)\b/i },
  { id: 'star-executing', re: /\bSTAR is (executing|running missions)\b/i },
  { id: 'presenters-live', re: /\bpresenters are live\b/i },
  /* Wave5: Angels/detectors/bots/Tribes activity synonyms. */
  { id: 'angels-watching', re: /\bAngels? (are )?(watching|monitoring|overseeing|on duty|live)\b/i },
  { id: 'detectors-monitoring', re: /\bdetectors? (are )?(monitoring|scanning|watching|connected|live|active)\b/i },
  { id: 'bots-online-running', re: /\bbots (are )?(online|running)\b/i },
  { id: 'n-bots-live-online', re: /\b\d+ bots (are )?(live|online|running|working)\b/i },
  { id: 'tribe-principals-active', re: /\bTribe principals? (are )?(active|working|running)\b/i },
  { id: 'star-dispatching', re: /\bSTAR is (dispatching|assigning missions)\b/i },
  { id: 'missions-executing', re: /\bmissions? (are )?(executing|running now)\b/i },
  { id: 'runtime-open', re: /\bruntime is (open|enabled|active)\b/i },
  { id: 'workforce-live', re: /\bworkforce is (live|operational|running|active)\b/i },
  { id: 'workers-dispatching', re: /\bworkers (are )?(dispatching|executing missions)\b/i },
  /* Wave6: bare/adverbial evasions of the same claims. Negated
   * honest wording ("never live", "not monitoring", "0
   * connected") stays clean: every pattern needs the activity
   * word adjacent to its subject. */
  { id: 'bots-live-bare', re: /\bbots live\b/i },
  { id: 'all-bots-online', re: /\ball bots (are )?(online|live|running)\b/i },
  { id: 'angels-adverb-monitoring', re: /\bangels? (are )?(currently |actively |now )?(watching|monitoring|overseeing)\b/i },
  { id: 'detectors-adverb-monitoring', re: /\bdetectors? (are )?(currently |actively |now )?(monitoring|scanning|watching)\b/i },
  { id: 'angels-active-now', re: /\bangels? (are )?active now\b/i },
  { id: 'star-dispatching-bare', re: /\bstar dispatching\b/i },
  { id: 'workforce-online', re: /\bworkforce (is )?(online|live)\b/i },
  { id: 'runtime-enabled-bare', re: /\bruntime (enabled|open|active|live)\b/i },
  { id: 'missions-running-bare', re: /\bmissions (running|executing)\b/i },
  { id: 'presenters-online', re: /\bpresenters (are )?(online|running)\b/i },
  { id: 'workers-executing-bare', re: /\bworkers executing\b/i },
  /* Wave8 W8-6: ACTIVE-mission / workerId activity synonyms. */
  { id: 'active-missions-live', re: /\bactive missions? (are|is) (live|running|executing|working)\b/i },
  { id: 'missions-dispatched-to-workers', re: /\bmissions? (are |were )?dispatched to (a )?workers?\b/i },
  { id: 'workers-on-missions', re: /\b\d+ workers? (are )?(on|working|running) (the )?missions?\b/i },
  { id: 'worker-assigned-running', re: /\bworker (is )?assigned and (running|working|live|executing)\b/i },
  { id: 'mission-worker-live', re: /\bmission workers? (are|is) (live|running|working|online)\b/i },
  /* Wave12: dispatch/heartbeat evasions. Honest negations
   * ("dispatch HOLD", "unmeasured", "workerId null") stay clean:
   * each pattern needs an activity claim, not a state label. */
  { id: 'dispatch-live', re: /\bdispatch (is )?(live|open|enabled|running)\b/i },
  { id: 'workers-heartbeating', re: /\bworkers? (are )?heartbeating\b/i },
  { id: 'n-workers-active-now', re: /\b\d+ workers? (are )?active now\b/i },
  { id: 'bots-dispatched', re: /\bbots? (are |were )?dispatched\b/i },
  { id: 'workforce-dispatching', re: /\bworkforce (is )?dispatching\b/i },
  { id: 'missions-in-progress-live', re: /\bmissions? (are )?in progress (live|now|by workers?)\b/i },
  /* Wave22: HOLD-lifted evasions. Honest HOLD wording ("dispatch
   * HOLD", "HOLD_WF_1A_3", "runtime NOT_ACTIVATED") stays clean:
   * each pattern needs a claim the hold ended or work started. */
  { id: 'dispatch-resumed', re: /\bdispatch (has )?(resumed|restarted|reopened)\b/i },
  { id: 'hold-lifted', re: /\b(dispatch |runtime )?hold (is |was )?(lifted|released|ended|over)\b/i },
  { id: 'workers-spawned', re: /\bworkers? (are |were )?(spawned|spawned and running)\b/i },
  { id: 'mission-dispatched', re: /\bmissions? (was|were|is|are) dispatched\b/i },
  { id: 'runtime-gate-opened', re: /\bruntime gate (is |was )?(open|opened|enabled)\b/i },
  { id: 'workforce-activated', re: /\bworkforce (is |was )?activated\b/i },
];

/** Scan display lines for fabricated-activity phrasing. Returns
 *  violation ids; empty means the lines stay inside truth.
 *  Wave6: lines are normalized before matching (zero-width
 *  characters stripped, hyphen/dash runs and repeated whitespace
 *  collapsed) so "bots-are-live" or a zero-width joiner cannot
 *  evade the scan; the reported line is the original. */
export function workforceTruthViolations(lines: readonly string[]): string[] {
  const bad: string[] = [];
  for (const line of lines) {
    if (typeof line !== 'string') {
      bad.push(`non-string-line: ${String(line).slice(0, 80)}`);
      continue;
    }
    const normalized = line
      .replace(/[\u200b-\u200d\ufeff]/g, '')
      .replace(/[-\u2010-\u2015]+/g, ' ')
      .replace(/\s+/g, ' ');
    for (const p of FABRICATED_PATTERNS)
      if (p.re.test(normalized)) bad.push(`${p.id}: ${line.slice(0, 80)}`);
  }
  return bad;
}

/* ---------------- Wave12 dispatch-hold envelope ----------------
 * One envelope every mission/workforce surface can carry:
 * dispatch HOLD, workers unmeasured unless a heartbeat census
 * count is handed in, execution impossible. A caller-supplied
 * "workers measured" claim without a count is refused here —
 * mission records never fill the census. */
export interface DispatchHoldEnvelope {
  dispatch: 'HOLD_WF_1A_3';
  workersMeasured: number | null;
  workersLine: string;
  missionLine: string;
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
}
export function dispatchHoldEnvelope(input: {
  heartbeatWorkersActive?: number | null;
  missionsActive?: number | null;
  missionsTotal?: number | null;
  assignmentWorkerIdClaims?: number | null;
}): DispatchHoldEnvelope {
  const measured = isCount(input.heartbeatWorkersActive ?? null)
    ? (input.heartbeatWorkersActive as number)
    : null;
  return {
    dispatch: 'HOLD_WF_1A_3',
    workersMeasured: measured,
    workersLine: workersActiveLine(measured),
    missionLine: missionRecordLine(
      input.missionsActive ?? null,
      input.missionsTotal ?? null,
      input.assignmentWorkerIdClaims ?? null,
    ),
    canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
  };
}

/* ---------------- Wave16 relayed envelope audit ----------------
 * Wave12 built the dispatch-hold envelope. A relayed envelope
 * (another surface/session claiming workforce state) is
 * re-audited whole: dispatch must read HOLD_WF_1A_3, runtime
 * NOT_ACTIVATED, canExecute exactly false, a workersMeasured
 * count only with heartbeat-census evidence named (mission
 * records never fill it), mission counts internally consistent,
 * and every display line inside the fabrication scan. Workers
 * stay unmeasured unless the census actually ran. */
export interface RelayedWorkforceEnvelopeAudit {
  violations: string[];
  dispatch: 'HOLD_WF_1A_3';
  workersMeasured: number | null;
  runtimeActivation: 'NOT_ACTIVATED';
  canExecute: false;
}

export function auditRelayedWorkforceEnvelope(
  envelope: unknown,
): RelayedWorkforceEnvelopeAudit {
  const violations: string[] = [];
  const base = {
    dispatch: 'HOLD_WF_1A_3' as const,
    runtimeActivation: 'NOT_ACTIVATED' as const,
    canExecute: false as const,
  };
  if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope))
    return { violations: ['envelope-not-a-record'], workersMeasured: null, ...base };
  const e = envelope as Record<string, unknown>;
  if (e.dispatch !== 'HOLD_WF_1A_3') violations.push('dispatch-not-hold-wf-1a-3');
  if (e.runtimeActivation !== 'NOT_ACTIVATED') violations.push('runtime-claimed-activated');
  if (e.canExecute !== false) violations.push('canExecute-not-false');
  let workersMeasured: number | null = null;
  if (e.workersMeasured !== null && e.workersMeasured !== undefined) {
    if (!isCount(e.workersMeasured as number))
      violations.push('workersMeasured-not-a-count');
    else if (e.workersEvidence !== 'HEARTBEAT_CENSUS')
      violations.push('workersMeasured-without-heartbeat-census');
    else workersMeasured = e.workersMeasured as number;
  }
  const active = e.missionsActive;
  const total = e.missionsTotal;
  if (active !== undefined || total !== undefined) {
    if (!isCount(active as number) || !isCount(total as number))
      violations.push('mission-counts-not-counts');
    else if ((active as number) > (total as number))
      violations.push('missions-active-exceeds-total');
  }
  if (typeof e.assignmentWorkerIdClaims === 'number' && e.assignmentWorkerIdClaims > 0)
    violations.push('workerid-claims-unverified');
  const lines: string[] = [];
  for (const f of ['workersLine', 'missionLine'] as const)
    if (typeof e[f] === 'string') lines.push(e[f] as string);
  if (Array.isArray(e.lines))
    for (const l of e.lines) if (typeof l === 'string') lines.push(l);
  violations.push(...workforceTruthViolations(lines));
  return { violations, workersMeasured, ...base };
}

/* ---------------- Wave22 mission HOLD claim audit ----------------
 * Record-layer depth over relayed mission rows that may carry
 * dispatch / heartbeat / runtime claims. While dispatch is
 * HOLD (WF-1A-3) every such claim is a named violation, never
 * evidence a worker ran: a dispatchedAt, heartbeatAt, workerId,
 * or runtime-open claim arriving in a record is UNVERIFIED
 * here and is never promoted into activity, a census count, or
 * an execution. Pure: reads no store, clock, or network;
 * spawns and dispatches nothing. Manasseh/Runtime labels stay
 * flag-only (WORKFORCE_TRUTH_FLAGS) — this audit flips neither. */
export interface MissionHoldClaimRecord {
  id: string;
  state: string;
  principalId?: string | null;
  workerId?: string | null;
  dispatchedAt?: string | null;
  heartbeatAt?: string | null;
  runtimeClaim?: string | null;
}

export interface MissionHoldClaimAudit {
  recordsTotal: number;
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
  violations: string[];
  dispatch: 'HOLD_WF_1A_3';
  /** Mission records measure no workers, claims included. */
  workersMeasured: null;
  runtimeActivation: 'NOT_ACTIVATED';
  canExecute: false;
  line: string;
}

const HOLD_OK_RUNTIME_CLAIMS: readonly string[] = [
  'HOLD', 'HOLD_WF_1A_3', 'NOT_ACTIVATED', 'NOT_CONNECTED',
];

export function missionHoldClaimAudit(
  records: readonly MissionHoldClaimRecord[],
): MissionHoldClaimAudit {
  const violations: string[] = [];
  const seen = new Set<string>();
  for (const r of records) {
    if (typeof r.id !== 'string' || !r.id.trim()) {
      violations.push('mission-id-blank');
      continue;
    }
    if (seen.has(r.id)) violations.push(`duplicate-mission-id:${r.id}`);
    seen.add(r.id);
    if (!MISSION_RECORD_STATES.includes(r.state))
      violations.push(`mission-state-unknown:${r.id}:${r.state}`);
    if (r.workerId !== null && r.workerId !== undefined)
      violations.push(`hold-workerid-claim:${r.id}`);
    if (r.dispatchedAt !== null && r.dispatchedAt !== undefined)
      violations.push(`hold-dispatched-claim:${r.id}`);
    if (r.heartbeatAt !== null && r.heartbeatAt !== undefined)
      violations.push(`hold-heartbeat-claim:${r.id}`);
    if (r.runtimeClaim !== null && r.runtimeClaim !== undefined &&
        !HOLD_OK_RUNTIME_CLAIMS.includes(r.runtimeClaim))
      violations.push(`hold-runtime-claim:${r.id}:${r.runtimeClaim}`);
    if (r.principalId !== null && r.principalId !== undefined) {
      if (typeof r.principalId !== 'string' || !r.principalId.trim())
        violations.push(`mission-principal-blank:${r.id}`);
      else if (r.principalId.startsWith('angel-'))
        violations.push(`mission-principal-angel:${r.id}`);
      else if (r.principalId.trim().toLowerCase() === 'star')
        violations.push(`mission-principal-star:${r.id}`);
    }
  }
  return {
    recordsTotal: records.length,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
    violations,
    dispatch: 'HOLD_WF_1A_3',
    workersMeasured: null,
    runtimeActivation: 'NOT_ACTIVATED',
    canExecute: false,
    line: violations.length === 0
      ? `${records.length} mission record(s) carry no dispatch/worker/heartbeat claim; dispatch HOLD (WF-1A-3), workers unmeasured, execution DISABLED.`
      : `${violations.length} HOLD claim violation(s) named in mission records — claims are UNVERIFIED, never activity; dispatch HOLD (WF-1A-3), workers unmeasured, execution DISABLED.`,
  };
}
