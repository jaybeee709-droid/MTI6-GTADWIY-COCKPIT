/* Workforce truth depth (Wave3 lane W3-4; Wave4 census depth,
 * 2026-12-15).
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
 * - Bots 58/58 is presentation presence, never "58 live".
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
  return `${approved} Angels APPROVED in registry; derived from recorded alerts: ${active} ACTIVE, ${standby} STANDBY. Approval is not activity.`;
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

export interface WorkforceTruthCensusInput {
  /** Heartbeat-census count, or null when this surface did not measure. */
  workersActiveMeasured: number | null;
  angelsApproved: number | null;
  angelsActive: number | null;
  angelsStandby: number | null;
  botsAssigned: number | null;
  botsTotal: number | null;
  tribeSeats: number | null;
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
    'Mission dispatch HOLD (WF-1A-3); Runtime label: W3-4-RUNTIME-HOLD-FLAG (flag only, no gate flipped).',
  ];
  return {
    lines,
    violations: workforceTruthViolations(lines),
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
];

/** Scan display lines for fabricated-activity phrasing. Returns
 *  violation ids; empty means the lines stay inside truth. */
export function workforceTruthViolations(lines: readonly string[]): string[] {
  const bad: string[] = [];
  for (const line of lines)
    for (const p of FABRICATED_PATTERNS)
      if (p.re.test(line)) bad.push(`${p.id}: ${line.slice(0, 80)}`);
  return bad;
}
