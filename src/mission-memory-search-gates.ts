/* Wave 22 mission record / BotMemory-Knowledge prep / Universal
 * Search phase gates / workforce-Angels-Tribes truth (2026-12-16).
 *
 * Pure verdict logic only: no storage, clock, network, dispatch,
 * or execution. It audits records and claims handed in; it can
 * never invent a measurement, activate a runtime, or open a gate.
 *
 * Truth rules pinned here:
 * - A mission record is a RECORD. History must chain through the
 *   missions.ts transition allowlist, terminal states have no
 *   exit, COMPLETE needs completion evidence, and APPROVED is an
 *   approval state — approval is not activity, not a worker, and
 *   not dispatch. Dispatch stays HOLD (WF-1A-3).
 * - BotMemory / Bot Knowledge stay PREP ONLY: census/provenance
 *   evidence can make the prep envelope cleaner, never live.
 *   VERIFIED claims and secret-shaped entries are blockers, and
 *   no input here flips runtimeActivation away from NOT_ACTIVATED.
 * - Universal Search Phase 1 is manual/link-out only. Phases 2-4
 *   stay owner-gated / blocked; a caller-supplied "owner approved"
 *   string is an UNVERIFIED claim, not Daniel's ruling on record,
 *   and never makes a phase executable from search.
 * - Angels approved (registry) and Tribe seats (roster) are not
 *   activity. Angel activity derives from recorded alerts only;
 *   workers active derives from a heartbeat census only, and is
 *   UNMEASURED (null), never zero, when no census is handed in.
 * - Manasseh/Dan and Runtime labels are FLAG ONLY here: named for
 *   Daniel's ruling, never canonicalized or flipped in this lane.
 * - Financial execution stays DISABLED; canExecute is always false.
 */

export const WAVE22_EXECUTION = 'DISABLED' as const;
export const WAVE22_DISPATCH = 'HOLD_WF_1A_3' as const;

/* Mirrors MISSION_TRANSITIONS in src/missions.ts; the Wave 22
 * harness pins this table against that source so the two cannot
 * drift silently. Same-state history entries (approve/deny notes)
 * are record notes, not transitions. */
export const MISSION_TRANSITION_ALLOWLIST: Readonly<Record<string, readonly string[]>> = {
  DRAFT: ['QUEUED', 'CANCELED'],
  QUEUED: ['ACTIVE', 'BLOCKED', 'PAUSED', 'CANCELED'],
  ACTIVE: ['BLOCKED', 'PAUSED', 'COMPLETE', 'FAILED', 'CANCELED'],
  BLOCKED: ['QUEUED', 'ACTIVE', 'CANCELED'],
  PAUSED: ['QUEUED', 'ACTIVE', 'CANCELED'],
  COMPLETE: [],
  FAILED: [],
  CANCELED: [],
};
const TERMINAL = new Set(['COMPLETE', 'FAILED', 'CANCELED']);

export interface MissionHistoryLike {
  from: string | null;
  to: string;
}
export interface MissionRecordLike22 {
  id: string;
  state: string;
  approvalStatus?: string | null;
  completionEvidence?: string | null;
  dependsOn?: readonly string[] | null;
  history?: readonly MissionHistoryLike[] | null;
}

export interface MissionHistoryAudit {
  integrity: 'INTACT' | 'VIOLATIONS_FOUND' | 'UNMEASURED';
  violations: string[];
  missionsAudited: number;
  /** Approval is not activity: always null here, never derived
   *  from APPROVED/ACTIVE records. */
  workersMeasured: null;
  dispatch: typeof WAVE22_DISPATCH;
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
}

export function auditMissionHistories(
  missions: readonly MissionRecordLike22[] | null | undefined,
): MissionHistoryAudit {
  const base = {
    workersMeasured: null,
    dispatch: WAVE22_DISPATCH,
    canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
  } as const;
  if (!missions) {
    return { ...base, integrity: 'UNMEASURED', violations: ['mission-records-not-handed-in: UNMEASURED, not intact'], missionsAudited: 0 };
  }
  const bad: string[] = [];
  const ids = new Set(missions.map((m) => m.id));
  for (const m of missions) {
    const tag = m.id && m.id.trim() ? m.id : '(blank-id)';
    if (!m.id || !m.id.trim()) bad.push('blank-mission-id');
    if (!(m.state in MISSION_TRANSITION_ALLOWLIST)) {
      bad.push(`unknown-mission-state:${tag}:${String(m.state)}`);
      continue;
    }
    if (m.state === 'COMPLETE' && !(m.completionEvidence && m.completionEvidence.trim()))
      bad.push(`complete-without-completion-evidence:${tag}`);
    if ((m.approvalStatus === 'PENDING' || m.approvalStatus === 'DENIED') && m.state === 'ACTIVE')
      bad.push(`unapproved-mission-recorded-active:${tag}:${m.approvalStatus} (approval is a gate, ACTIVE is a record — neither is a live worker)`);
    for (const dep of m.dependsOn ?? []) {
      if (dep === m.id) bad.push(`mission-depends-on-itself:${tag}`);
      else if (!ids.has(dep)) bad.push(`mission-depends-on-unknown:${tag}->${dep}`);
    }
    const history = m.history ?? null;
    if (!history || history.length === 0) {
      bad.push(`mission-history-missing:${tag} (state without a record chain is UNVERIFIED)`);
      continue;
    }
    let prev: string | null = null;
    history.forEach((h, i) => {
      if (!(h.to in MISSION_TRANSITION_ALLOWLIST)) {
        bad.push(`history-unknown-state:${tag}[${i}]:${String(h.to)}`);
        return;
      }
      if (i === 0 && h.from !== null)
        bad.push(`history-does-not-start-at-creation:${tag}`);
      if (i > 0 && h.from !== prev)
        bad.push(`history-chain-break:${tag}[${i}]:from=${String(h.from)} prev=${String(prev)}`);
      if (h.from !== null && h.from !== h.to) {
        if (TERMINAL.has(h.from))
          bad.push(`terminal-state-exit:${tag}:${h.from}->${h.to}`);
        else if (!(MISSION_TRANSITION_ALLOWLIST[h.from] ?? []).includes(h.to))
          bad.push(`transition-not-allowlisted:${tag}:${h.from}->${h.to}`);
      }
      prev = h.to;
    });
    if (prev !== null && prev !== m.state)
      bad.push(`history-end-disagrees-with-state:${tag}:history=${prev} state=${m.state}`);
  }
  /* Dependency cycles: DFS over known ids only. */
  const byId = new Map(missions.map((m) => [m.id, m]));
  const visiting = new Set<string>();
  const done = new Set<string>();
  const visit = (id: string): void => {
    if (done.has(id)) return;
    if (visiting.has(id)) { bad.push(`mission-dependency-cycle:${id}`); return; }
    visiting.add(id);
    for (const dep of byId.get(id)?.dependsOn ?? []) if (byId.has(dep)) visit(dep);
    visiting.delete(id);
    done.add(id);
  };
  for (const m of missions) visit(m.id);
  return {
    ...base,
    integrity: bad.length ? 'VIOLATIONS_FOUND' : 'INTACT',
    violations: bad,
    missionsAudited: missions.length,
  };
}

/* ---------------- BotMemory / Knowledge prep gate ---------------- */

export interface BotMemoryKnowledgePrepInput {
  /** Measured census counts handed in; null = not measured. */
  memoryAccepted?: number | null;
  memoryRefused?: number | null;
  secretShapedEntries?: number | null;
  verifiedClaims?: number | null;
  provenanceComplete?: boolean | null;
  knowledgeGateChecked?: boolean | null;
}

export interface BotMemoryKnowledgePrepVerdict {
  state: 'PREP_ONLY_NOT_ACTIVATED' | 'PREP_BLOCKED' | 'UNMEASURED';
  label: string;
  blockers: string[];
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
  canExecute: false;
}

const isCount = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0;

export function botMemoryKnowledgePrepGate(
  input: BotMemoryKnowledgePrepInput,
): BotMemoryKnowledgePrepVerdict {
  const blockers: string[] = [];
  if (isCount(input.secretShapedEntries) && input.secretShapedEntries > 0)
    blockers.push(`secret-shaped-entries-present:${input.secretShapedEntries} (refused/excluded, values never echoed)`);
  if (isCount(input.verifiedClaims) && input.verifiedClaims > 0)
    blockers.push(`verified-claims-present:${input.verifiedClaims} (no owner verification process exists; VERIFIED is refused, never promoted)`);
  if (input.provenanceComplete === false)
    blockers.push('provenance-incomplete (records without source/recordedBy/recordedAt stay UNVERIFIED)');
  if (input.knowledgeGateChecked === false)
    blockers.push('knowledge-layer-gate-not-checked (gate first, index second)');
  const measured = isCount(input.memoryAccepted) && isCount(input.memoryRefused);
  if (blockers.length) {
    return {
      state: 'PREP_BLOCKED',
      label: 'PREP BLOCKED — blockers named; runtime NOT_ACTIVATED, no live memory claim',
      blockers, runtimeActivation: 'NOT_ACTIVATED', liveMemoryClaim: false, canExecute: false,
    };
  }
  if (!measured) {
    return {
      state: 'UNMEASURED',
      label: 'UNMEASURED — no memory census handed in; an unrun census is not zero records and not ready',
      blockers, runtimeActivation: 'NOT_ACTIVATED', liveMemoryClaim: false, canExecute: false,
    };
  }
  return {
    state: 'PREP_ONLY_NOT_ACTIVATED',
    label: `PREP ONLY — census measured (${input.memoryAccepted} accepted / ${input.memoryRefused} refused); records stay local and UNVERIFIED, runtime NOT_ACTIVATED`,
    blockers, runtimeActivation: 'NOT_ACTIVATED', liveMemoryClaim: false, canExecute: false,
  };
}

/* ---------------- Universal Search phase gates ---------------- */

export type SearchPhaseGateState22 =
  | 'OPEN_MANUAL_LINK_OUT'
  | 'SHADOW_OWNER_GATED'
  | 'GOVERNED_OWNER_GATED'
  | 'BLOCKED_NOT_BUILT'
  | 'INVALID_PHASE';

export interface SearchPhaseGateVerdict {
  phase: number;
  state: SearchPhaseGateState22;
  executableFromSearch: boolean;
  label: string;
  /** A claimed approval string is never a ruling on record. */
  approvalClaim: 'NONE' | 'UNVERIFIED_CLAIM_NOT_A_RULING';
  canExecute: false;
}

export function universalSearchPhaseGate(
  phase: number,
  claimedOwnerApproval?: string | null,
): SearchPhaseGateVerdict {
  const approvalClaim = claimedOwnerApproval && claimedOwnerApproval.trim()
    ? 'UNVERIFIED_CLAIM_NOT_A_RULING' as const
    : 'NONE' as const;
  const suffix = approvalClaim === 'UNVERIFIED_CLAIM_NOT_A_RULING'
    ? ' Claimed approval is UNVERIFIED — not Daniel\'s ruling on record; gate unchanged.'
    : '';
  switch (phase) {
    case 1:
      return { phase, state: 'OPEN_MANUAL_LINK_OUT', executableFromSearch: true, approvalClaim, canExecute: false,
        label: `Phase 1 OPEN_MANUAL — owner query + cockpit record index; web leg is a labelled link-out, bot capability UNAVAILABLE.${suffix}` };
    case 2:
      return { phase, state: 'SHADOW_OWNER_GATED', executableFromSearch: false, approvalClaim, canExecute: false,
        label: `Phase 2 Bot Web Research SHADOW_OWNER_GATED — shadow/observe only, live fetch needs Daniel's separate ruling.${suffix}` };
    case 3:
      return { phase, state: 'GOVERNED_OWNER_GATED', executableFromSearch: false, approvalClaim, canExecute: false,
        label: `Phase 3 Browser/Computer Use GOVERNED_OWNER_GATED — search never drives a browser, signs in, or submits forms.${suffix}` };
    case 4:
      return { phase, state: 'BLOCKED_NOT_BUILT', executableFromSearch: false, approvalClaim, canExecute: false,
        label: `Phase 4 Tor/Onion BLOCKED_NOT_BUILT — refused, never fetched.${suffix}` };
    default:
      return { phase, state: 'INVALID_PHASE', executableFromSearch: false, approvalClaim, canExecute: false,
        label: `INVALID phase ${String(phase)} — phases are exactly 1-4; nothing executable.${suffix}` };
  }
}

/* ---------------- Approval != activity (Angels/Tribes/workers) ---------------- */

export interface ApprovalVsActivityInput {
  angelsApproved?: number | null;
  /** Recorded Angel alerts handed in; null = not measured. */
  angelsRecordedAlerts?: number | null;
  tribeSeats?: number | null;
  /** Recorded Tribe assignments handed in; null = not measured. */
  tribeAssignmentsRecorded?: number | null;
  /** Heartbeat census count; null/absent = UNMEASURED. */
  heartbeatWorkersActive?: number | null;
}

export interface ApprovalVsActivityVerdict {
  angelsLine: string;
  tribesLine: string;
  workersMeasured: number | null;
  workersLine: string;
  flags: readonly { id: string; state: 'FLAG_ONLY'; line: string; rulingNeeded: true }[];
  dispatch: typeof WAVE22_DISPATCH;
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
}

export const WAVE22_FLAGS = [
  {
    id: 'W22-MANASSEH-FLAG',
    state: 'FLAG_ONLY',
    line: 'Manasseh canonical / Dan legacy alias in code vs keep-Dan / Manasseh reserved on record — Daniel confirmation not on parent record. FLAG ONLY, no canonical change.',
    rulingNeeded: true,
  },
  {
    id: 'W22-RUNTIME-FLAG',
    state: 'FLAG_ONLY',
    line: 'Dispatch behaviour is HOLD (WF-1A-3) while some runtime labels read OPERATIONAL/OPEN — labels conflict, behaviour is HOLD. FLAG ONLY, no gate flipped.',
    rulingNeeded: true,
  },
] as const;

export function approvalVsActivity(
  input: ApprovalVsActivityInput,
): ApprovalVsActivityVerdict {
  const approved = isCount(input.angelsApproved) ? input.angelsApproved : null;
  const alerts = isCount(input.angelsRecordedAlerts) ? input.angelsRecordedAlerts : null;
  const seats = isCount(input.tribeSeats) ? input.tribeSeats : null;
  const assignments = isCount(input.tribeAssignmentsRecorded) ? input.tribeAssignmentsRecorded : null;
  const workers = isCount(input.heartbeatWorkersActive) ? input.heartbeatWorkersActive : null;
  return {
    angelsLine: `Angels ${approved === null ? '— (unmeasured)' : `${approved} APPROVED in registry`} — approval is not activity; recorded alerts ${alerts === null ? '— (unmeasured)' : alerts}, ACTIVE/STANDBY derive from recorded alerts only`,
    tribesLine: `Tribes ${seats === null ? '— (unmeasured)' : `${seats} seats on roster`} — a roster seat is not activity; recorded assignments ${assignments === null ? '— (unmeasured)' : assignments}, workerId null (D5)`,
    workersMeasured: workers,
    workersLine: workers === null
      ? 'Workers active — (unmeasured; no heartbeat census handed in, never assumed 0)'
      : `Workers active ${workers} (measured heartbeat census)`,
    flags: WAVE22_FLAGS,
    dispatch: WAVE22_DISPATCH,
    canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
  };
}
