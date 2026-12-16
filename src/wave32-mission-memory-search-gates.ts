/* Wave 32 mission / BotMemory / Universal Search phase gates /
 * workforce-Angels-Tribes truth flags (2026-12-16).
 *
 * Pure verdict logic only: no storage, clock, network, dispatch,
 * or execution. Callers hand in records, claims, and measured
 * counts; absent evidence classifies UNMEASURED / UNKNOWN /
 * UNVERIFIED, never as success, activity, or zero.
 *
 * Depth beyond Wave 22 (which pinned history chains, the prep
 * gate, phase states, and approval != activity):
 * - Mission claims are reconciled against the record set:
 *   duplicate ids, an ACTIVE record whose dependency is not
 *   COMPLETE, a QUEUED record behind a FAILED/CANCELED
 *   dependency, and an APPROVED claim with no approver/time on
 *   the record are named violations, not live work. Evidence
 *   freshness is FRESH_MEASURED / STALE / UNKNOWN / INVALID —
 *   UNKNOWN (no attestation or no window) is never STALE and
 *   never fresh, and a future attestation is INVALID.
 * - BotMemory recall is classified by scope: own-bot recall of
 *   UNVERIFIED records is PREP_ONLY at best; cross-bot and
 *   owner-scope recall, VERIFIED claims, secret-shaped entries,
 *   and expired-retention entries are REFUSED. No input flips
 *   runtimeActivation away from NOT_ACTIVATED, and recall scope
 *   (Q3 worker recall) stays Daniel's ruling.
 * - Search results carry provenance: a result claimed as
 *   bot-fetched while only Phase 1 (manual/link-out) is open is
 *   an UNVERIFIED claim, an onion target is refused outright,
 *   a credential-bearing target is refused without echoing it,
 *   and no result — however labelled — authorizes an action.
 * - Workforce census reconciliation: approved Angels cannot
 *   exceed the registry, Tribe seats are exactly the roster
 *   handed in (duplicate seat ids and a DAN seat counted beside
 *   MANASSEH are double-counts), STAR is never a worker, and a
 *   heartbeat count without a fresh attestation window is
 *   UNKNOWN freshness, not a current active count.
 * - Manasseh/Dan and Runtime stay FLAG ONLY: named for Daniel's
 *   ruling, never canonicalized or flipped in this lane.
 * - Financial execution stays DISABLED; canExecute always false.
 *   Dispatch stays HOLD (WF-1A-3).
 */

export const WAVE32_EXECUTION = 'DISABLED' as const;
export const WAVE32_DISPATCH = 'HOLD_WF_1A_3' as const;

const isCount = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= 0;
const isFiniteMs = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);

/* ---------------- Evidence freshness (shared truth shape) ---------------- */

export type Freshness32 = 'FRESH_MEASURED' | 'STALE' | 'UNKNOWN' | 'INVALID';

export function classifyFreshness32(
  attestedAtMs?: number | null,
  nowMs?: number | null,
  windowMs?: number | null,
): Freshness32 {
  if (!isFiniteMs(attestedAtMs) || !isFiniteMs(nowMs)
      || !isFiniteMs(windowMs) || windowMs <= 0) {
    return 'UNKNOWN';
  }
  if (attestedAtMs > nowMs) return 'INVALID';
  return nowMs - attestedAtMs <= windowMs ? 'FRESH_MEASURED' : 'STALE';
}

/* ---------------- Mission claim reconciliation ---------------- */

export interface MissionRecordLike32 {
  id: string;
  state: string;
  approvalStatus?: string | null;
  /** Approver identity on the record; absent = approval claim
   *  is UNVERIFIED, however the status field reads. */
  approvedBy?: string | null;
  approvedAtMs?: number | null;
  completionEvidence?: string | null;
  evidenceAttestedAtMs?: number | null;
  dependsOn?: readonly string[] | null;
}

export interface MissionClaimAudit32 {
  integrity: 'INTACT' | 'VIOLATIONS_FOUND' | 'UNMEASURED';
  violations: string[];
  missionsAudited: number;
  /** Per-mission evidence freshness; UNKNOWN is not STALE. */
  evidenceFreshness: Readonly<Record<string, Freshness32>>;
  /** Approval/ACTIVE records never derive a worker count. */
  workersMeasured: null;
  dispatch: typeof WAVE32_DISPATCH;
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
}

export function auditMissionClaims32(
  missions: readonly MissionRecordLike32[] | null | undefined,
  nowMs?: number | null,
  evidenceWindowMs?: number | null,
): MissionClaimAudit32 {
  const base = {
    workersMeasured: null,
    dispatch: WAVE32_DISPATCH,
    canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
  } as const;
  if (!missions) {
    return {
      ...base, integrity: 'UNMEASURED', missionsAudited: 0,
      violations: ['mission-records-not-handed-in: UNMEASURED, not intact'],
      evidenceFreshness: {},
    };
  }
  const bad: string[] = [];
  const freshness: Record<string, Freshness32> = {};
  const seen = new Set<string>();
  const byId = new Map<string, MissionRecordLike32>();
  for (const m of missions) {
    if (m.id && seen.has(m.id)) {
      bad.push(`duplicate-mission-id:${m.id} (one id, two records — neither is trusted)`);
    }
    seen.add(m.id);
    if (!byId.has(m.id)) byId.set(m.id, m);
  }
  for (const m of missions) {
    const tag = m.id && m.id.trim() ? m.id : '(blank-id)';
    if (!m.id || !m.id.trim()) bad.push('blank-mission-id');
    if (m.approvalStatus === 'APPROVED'
        && !(m.approvedBy && m.approvedBy.trim() && isFiniteMs(m.approvedAtMs))) {
      bad.push(`approved-without-approver-on-record:${tag} (APPROVED field alone is an UNVERIFIED approval claim, not activity)`);
    }
    if (isFiniteMs(m.approvedAtMs) && isFiniteMs(nowMs) && m.approvedAtMs > nowMs) {
      bad.push(`approval-attested-in-future:${tag} (INVALID attestation)`);
    }
    for (const depId of m.dependsOn ?? []) {
      const dep = byId.get(depId);
      if (!dep) continue; // unknown deps are Wave 22's violation
      if (m.state === 'ACTIVE' && dep.state !== 'COMPLETE') {
        bad.push(`active-behind-incomplete-dependency:${tag}->${depId}:${dep.state} (ACTIVE is a record, not a running worker)`);
      }
      if (m.state === 'QUEUED' && (dep.state === 'FAILED' || dep.state === 'CANCELED')) {
        bad.push(`queued-behind-terminal-dependency:${tag}->${depId}:${dep.state} (can never unblock; record needs owner review, not dispatch)`);
      }
      if (m.state === 'COMPLETE' && dep.state !== 'COMPLETE') {
        bad.push(`complete-behind-incomplete-dependency:${tag}->${depId}:${dep.state}`);
      }
    }
    freshness[tag] = classifyFreshness32(m.evidenceAttestedAtMs, nowMs, evidenceWindowMs);
    if (freshness[tag] === 'INVALID') {
      bad.push(`evidence-attested-in-future:${tag} (INVALID, not fresh)`);
    }
  }
  return {
    ...base,
    integrity: bad.length ? 'VIOLATIONS_FOUND' : 'INTACT',
    violations: bad,
    missionsAudited: missions.length,
    evidenceFreshness: freshness,
  };
}

/* ---------------- BotMemory recall scope gate ---------------- */

export type RecallScope32 = 'OWN_BOT' | 'CROSS_BOT' | 'OWNER' | 'UNKNOWN_SCOPE';

export interface RecallRequest32 {
  scope?: string | null;
  truthState?: string | null;
  secretShaped?: boolean | null;
  provenanceComplete?: boolean | null;
  recordedAtMs?: number | null;
  retentionWindowMs?: number | null;
  nowMs?: number | null;
  /** Caller-claimed owner approval; never a ruling on record. */
  claimedOwnerApproval?: string | null;
}

export interface RecallVerdict32 {
  state: 'PREP_ONLY_NOT_ACTIVATED' | 'REFUSED' | 'UNMEASURED';
  label: string;
  reasons: string[];
  freshness: Freshness32;
  approvalClaim: 'NONE' | 'UNVERIFIED_CLAIM_NOT_A_RULING';
  runtimeActivation: 'NOT_ACTIVATED';
  liveMemoryClaim: false;
  canExecute: false;
}

export function classifyBotMemoryRecall32(req: RecallRequest32): RecallVerdict32 {
  const reasons: string[] = [];
  const freshness = classifyFreshness32(req.recordedAtMs, req.nowMs, req.retentionWindowMs);
  const approvalClaim = req.claimedOwnerApproval && req.claimedOwnerApproval.trim()
    ? 'UNVERIFIED_CLAIM_NOT_A_RULING' as const
    : 'NONE' as const;
  const scope: RecallScope32 =
    req.scope === 'OWN_BOT' || req.scope === 'CROSS_BOT' || req.scope === 'OWNER'
      ? req.scope
      : 'UNKNOWN_SCOPE';
  if (scope === 'UNKNOWN_SCOPE') {
    reasons.push('recall-scope-unknown (an unscoped recall is refused, not defaulted to own-bot)');
  }
  if (scope === 'CROSS_BOT' || scope === 'OWNER') {
    reasons.push(`recall-scope-${scope.toLowerCase()}-owner-gated (worker recall Q3 is Daniel's ruling; a claimed approval is UNVERIFIED)`);
  }
  if (req.truthState === 'VERIFIED') {
    reasons.push('verified-claim-refused (no owner verification process exists; VERIFIED is never promoted)');
  }
  if (req.secretShaped === true) {
    reasons.push('secret-shaped-entry-refused (excluded; value never echoed)');
  }
  if (req.provenanceComplete === false) {
    reasons.push('provenance-incomplete (record without source/recordedBy/recordedAt stays UNVERIFIED and unrecallable)');
  }
  if (freshness === 'STALE') {
    reasons.push('retention-window-expired (STALE record is not recalled as current)');
  }
  if (freshness === 'INVALID') {
    reasons.push('recorded-at-in-future (INVALID attestation)');
  }
  const base = {
    reasons, freshness, approvalClaim,
    runtimeActivation: 'NOT_ACTIVATED', liveMemoryClaim: false, canExecute: false,
  } as const;
  if (reasons.length) {
    return {
      ...base, state: 'REFUSED',
      label: 'REFUSED — recall reasons named; runtime NOT_ACTIVATED, no live memory claim',
    };
  }
  if (freshness === 'UNKNOWN' || req.provenanceComplete !== true) {
    return {
      ...base, state: 'UNMEASURED',
      label: 'UNMEASURED — provenance/freshness not measured; unknown is not fresh and not ready',
    };
  }
  return {
    ...base, state: 'PREP_ONLY_NOT_ACTIVATED',
    label: 'PREP ONLY — own-bot UNVERIFIED record, provenance complete, retention fresh; runtime NOT_ACTIVATED',
  };
}

/* ---------------- Search result provenance gate ---------------- */

export interface SearchResultClaim32 {
  /** Phase the caller claims produced this result. */
  claimedPhase?: number | null;
  /** COCKPIT_RECORD | LINK_OUT | BOT_FETCHED | BROWSER_DRIVEN */
  provenance?: string | null;
  /** Target host/path shape only; values are never echoed back. */
  target?: string | null;
  /** Caller claims this result authorizes an action. */
  claimsActionAuthorized?: boolean | null;
}

export interface SearchResultVerdict32 {
  state: 'LABELLED_RECORD' | 'LABELLED_LINK_OUT' | 'UNVERIFIED_CLAIM' | 'REFUSED';
  label: string;
  reasons: string[];
  /** Search never authorizes execution, at any phase. */
  actionAuthorized: false;
  canExecute: false;
}

const ONION_TARGET = /\.onion(\b|\/|$)/i;
const CREDENTIAL_TARGET = /([?&](api[-_]?key|token|secret|password|auth)=|\/\/[^/\s:@]+:[^/\s:@]+@)/i;

export function classifySearchResult32(r: SearchResultClaim32): SearchResultVerdict32 {
  const reasons: string[] = [];
  const base = { reasons, actionAuthorized: false, canExecute: false } as const;
  if (typeof r.target === 'string' && ONION_TARGET.test(r.target)) {
    reasons.push('onion-target-refused (Phase 4 Tor/Onion is BLOCKED_NOT_BUILT; refused, never fetched)');
    return { ...base, state: 'REFUSED', label: 'REFUSED — onion target; Phase 4 stays BLOCKED_NOT_BUILT' };
  }
  if (typeof r.target === 'string' && CREDENTIAL_TARGET.test(r.target)) {
    reasons.push('credential-bearing-target-refused (target not echoed; credentials never ride a search link)');
    return { ...base, state: 'REFUSED', label: 'REFUSED — credential-bearing target (not echoed)' };
  }
  if (r.claimsActionAuthorized === true) {
    reasons.push('search-result-authorizes-nothing (a result is data, never an approval or an execution gate)');
  }
  if (r.provenance === 'BOT_FETCHED' || r.provenance === 'BROWSER_DRIVEN') {
    reasons.push(`provenance-${r.provenance.toLowerCase()}-unverified (Phases 2-3 are owner-gated shadow/governed; bots do not fetch or drive a browser from search)`);
    return {
      ...base, state: 'UNVERIFIED_CLAIM',
      label: 'UNVERIFIED_CLAIM — bot/browser provenance claimed while only Phase 1 manual/link-out is open',
    };
  }
  if (isCount(r.claimedPhase) && r.claimedPhase !== 1) {
    reasons.push(`claimed-phase-${r.claimedPhase}-not-open (only Phase 1 manual/link-out produces results today)`);
    return {
      ...base, state: 'UNVERIFIED_CLAIM',
      label: 'UNVERIFIED_CLAIM — result claimed from a phase that is not open',
    };
  }
  if (r.provenance === 'COCKPIT_RECORD') {
    return {
      ...base, state: 'LABELLED_RECORD',
      label: 'LABELLED_RECORD — cockpit record index hit; a record, not live web data',
    };
  }
  if (r.provenance === 'LINK_OUT') {
    return {
      ...base, state: 'LABELLED_LINK_OUT',
      label: 'LABELLED_LINK_OUT — manual link-out; nothing was fetched by a bot',
    };
  }
  reasons.push('provenance-unknown (unlabelled result is UNVERIFIED, never presented as fetched or live)');
  return { ...base, state: 'UNVERIFIED_CLAIM', label: 'UNVERIFIED_CLAIM — provenance unknown' };
}

/* ---------------- Workforce census reconciliation ---------------- */

export interface WorkforceCensus32 {
  angelsApproved?: number | null;
  angelsRegistrySize?: number | null;
  /** Tribe seat ids handed in; null = roster not measured. */
  tribeSeatIds?: readonly string[] | null;
  /** Heartbeat census count + its attestation. */
  heartbeatWorkersActive?: number | null;
  heartbeatAttestedAtMs?: number | null;
  heartbeatWindowMs?: number | null;
  nowMs?: number | null;
  /** Caller counted STAR inside the worker count. */
  starCountedAsWorker?: boolean | null;
}

export interface WorkforceCensusVerdict32 {
  integrity: 'CONSISTENT' | 'VIOLATIONS_FOUND' | 'UNMEASURED';
  violations: string[];
  /** Measured only with a fresh heartbeat attestation. */
  workersMeasured: number | null;
  workersFreshness: Freshness32;
  flags: readonly { id: string; state: 'FLAG_ONLY'; line: string; rulingNeeded: true }[];
  dispatch: typeof WAVE32_DISPATCH;
  canExecute: false;
  runtimeActivation: 'NOT_ACTIVATED';
}

export const WAVE32_FLAGS = [
  {
    id: 'W32-MANASSEH-FLAG',
    state: 'FLAG_ONLY',
    line: 'Manasseh canonical / Dan legacy alias in code vs keep-Dan / Manasseh reserved on record — Daniel confirmation not on parent record. FLAG ONLY, no canonical change; a DAN seat beside MANASSEH is a double-count, not a 13th Tribe.',
    rulingNeeded: true,
  },
  {
    id: 'W32-RUNTIME-FLAG',
    state: 'FLAG_ONLY',
    line: 'Dispatch behaviour is HOLD (WF-1A-3) while some runtime labels read OPERATIONAL/OPEN — labels conflict, behaviour is HOLD. FLAG ONLY, no gate flipped.',
    rulingNeeded: true,
  },
  {
    id: 'W32-RECALL-FLAG',
    state: 'FLAG_ONLY',
    line: 'Worker recall scope (Q3) is not ruled in Daniel\'s own words — cross-bot/owner recall stays refused. FLAG ONLY.',
    rulingNeeded: true,
  },
] as const;

export function reconcileWorkforceCensus32(c: WorkforceCensus32): WorkforceCensusVerdict32 {
  const violations: string[] = [];
  let measuredAnything = false;
  if (isCount(c.angelsApproved) && isCount(c.angelsRegistrySize)) {
    measuredAnything = true;
    if (c.angelsApproved > c.angelsRegistrySize) {
      violations.push(`angels-approved-exceeds-registry:${c.angelsApproved}>${c.angelsRegistrySize} (approval count cannot exceed the registry it approves from)`);
    }
  } else if (c.angelsApproved != null || c.angelsRegistrySize != null) {
    violations.push('angels-census-malformed (counts must be whole numbers; approval is not activity)');
  }
  if (c.tribeSeatIds) {
    measuredAnything = true;
    const ids = c.tribeSeatIds.map((s) => String(s).trim().toUpperCase());
    if (new Set(ids).size !== ids.length) {
      violations.push('duplicate-tribe-seat-id (one seat counted twice is not two Tribes)');
    }
    if (ids.includes('DAN') && ids.includes('MANASSEH')) {
      violations.push('dan-and-manasseh-both-seated (alias + canonical counted as two seats is a double-count; FLAG ONLY, Daniel rules)');
    }
    if (ids.some((s) => s === '')) violations.push('blank-tribe-seat-id');
  }
  const workersFreshness = classifyFreshness32(
    c.heartbeatAttestedAtMs, c.nowMs, c.heartbeatWindowMs);
  let workersMeasured: number | null = null;
  if (isCount(c.heartbeatWorkersActive)) {
    measuredAnything = true;
    if (workersFreshness === 'FRESH_MEASURED') {
      workersMeasured = c.heartbeatWorkersActive;
    } else {
      violations.push(`heartbeat-count-without-fresh-attestation:${workersFreshness} (a stale/unknown-freshness count is not a current active count, and never zero by default)`);
    }
  } else if (c.heartbeatWorkersActive != null) {
    violations.push('heartbeat-count-malformed (whole numbers only; garbage is UNMEASURED, not zero)');
  }
  if (c.starCountedAsWorker === true) {
    violations.push('star-counted-as-worker (STAR coordinates; it is never a heartbeat worker)');
    workersMeasured = null;
  }
  return {
    integrity: violations.length
      ? 'VIOLATIONS_FOUND'
      : measuredAnything ? 'CONSISTENT' : 'UNMEASURED',
    violations,
    workersMeasured,
    workersFreshness,
    flags: WAVE32_FLAGS,
    dispatch: WAVE32_DISPATCH,
    canExecute: false,
    runtimeActivation: 'NOT_ACTIVATED',
  };
}
