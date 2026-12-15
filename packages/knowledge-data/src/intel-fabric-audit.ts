/* Intelligence Fabric evidence/coverage audit (Lane 06b
 * depth-2, 2026-12-15). Pure, deterministic, read-only census
 * over intelOpportunities() — shared web + Expo mobile home.
 *
 * MEASURED ONLY: every number here is a count of recorded
 * states actually present in the opportunities handed in.
 * UNKNOWN is counted as UNKNOWN — never as zero, never as
 * $0, never averaged away. There is deliberately NO single
 * score, NO coverage percentage, and NO ranking change: the
 * audit reports the five shown components per lane exactly
 * as recorded, so a gap reads as a gap.
 *
 * HARD LINES (unchanged from intel-fabric): prepare / rank /
 * recommend ONLY. canExecute is INTEL_CAN_EXECUTE (false);
 * workers is 0 — no worker is spawned, assigned, or claimed
 * running by this audit; assignment proposals must stay
 * PROPOSED_NOT_ASSIGNED; the live seam must stay
 * NOT_CONNECTED (a claimed live connection is a violation,
 * never a finding of fact). Manasseh/Dan identity is not
 * touched here: proposals are only checked against the
 * canonical Tribe list from principal-registry.
 *
 * This module does not read knowledge and does not close
 * F2-OPEN-1 (the direct-adapter bypass named in
 * src/knowledge-gate-boundary.ts). The governed-path gate
 * verdicts live in src/intel-fabric-audit.ts, which reaches
 * the Knowledge Layer only through checkAccess /
 * knowledgeReadSync. */

import {
  INTEL_CAN_EXECUTE,
  INTEL_CHECKED_AT,
  intelOpportunities,
  rankIntel,
  type ComponentState,
  type IntelLane,
  type IntelOpportunity,
} from './intel-fabric';
import { CANONICAL_TRIBE } from './principal-registry';

export const INTEL_COMPONENT_KEYS = [
  'profitability', 'reliability', 'risk', 'effort', 'hardware',
] as const;
export type IntelComponentKey = (typeof INTEL_COMPONENT_KEYS)[number];

export const INTEL_LANES: readonly IntelLane[] = ['EARNING', 'DEX'];

/** The audit's expectation of the lexicographic component
 *  order. Kept here (not imported) on purpose: if the fabric
 *  ever reorders UNKNOWN ahead of a measured state, this
 *  audit must flag it, not silently follow it. */
const EXPECTED_ORDER: Record<ComponentState, number> = {
  STRONG: 0, MODERATE: 1, WEAK: 2, UNKNOWN: 3, BLOCKED: 4,
};

const DENIED_REQUIRED = [
  'execute', 'sign', 'sign-up', 'wallet-connect', 'credential-handling',
] as const;

export interface ComponentCensus {
  /** Opportunities measured for this component (the census
   *  denominator — a count of records, not a value). */
  measured: number;
  strong: number;
  moderate: number;
  weak: number;
  /** Counted as UNKNOWN. Never zero-filled, never $0. */
  unknown: number;
  blocked: number;
  /** Components whose recorded evidence text is present. */
  evidenceNamed: number;
  evidenceMissing: number;
}

export interface LaneCensus {
  lane: IntelLane;
  opportunities: number;
  components: Record<IntelComponentKey, ComponentCensus>;
  /** Registry truth carried unchanged — counted, never
   *  upgraded or downgraded by this audit. */
  truth: Record<string, number>;
}

export interface IntelEvidenceAudit {
  checkedAt: string;
  canExecute: false;
  /** No worker runs for this audit; proposals assign nobody. */
  workers: 0;
  total: number;
  lanes: LaneCensus[];
  /** All-lane component census (sum of the lane censuses). */
  components: Record<IntelComponentKey, ComponentCensus>;
  evidenceCoverage: { measured: number; named: number; missing: number };
  proposals: {
    total: number;
    proposedNotAssigned: number;
    canonicalTribe: number;
    missionNamed: number;
    roleNamed: number;
    deniedComplete: number;
  };
  seams: {
    recorded: number;
    liveNotConnected: number;
    /** Opportunities claiming a live seam. Must be 0; any
     *  claim is a violation, not evidence of connection. */
    liveClaimedConnected: number;
  };
  ranking: {
    /** rankIntel output is lexicographically non-decreasing
     *  in the ruled component order. */
    lexicographic: boolean;
    /** UNKNOWN profitability never ranks ahead of a measured
     *  (STRONG/MODERATE/WEAK) profitability. */
    unknownNeverAheadOfMeasured: boolean;
    /** BLOCKED profitability ranks after UNKNOWN. */
    blockedLast: boolean;
    scoreFieldPresent: boolean;
  };
  duplicateIds: string[];
  violations: string[];
  integrity: 'INTACT' | 'VIOLATIONS_FOUND';
  note: string;
}

const emptyCensus = (): ComponentCensus => ({
  measured: 0, strong: 0, moderate: 0, weak: 0,
  unknown: 0, blocked: 0, evidenceNamed: 0, evidenceMissing: 0,
});

const emptyComponents = (): Record<IntelComponentKey, ComponentCensus> => ({
  profitability: emptyCensus(),
  reliability: emptyCensus(),
  risk: emptyCensus(),
  effort: emptyCensus(),
  hardware: emptyCensus(),
});

function countComponent(c: ComponentCensus, state: ComponentState, evidence: string): void {
  c.measured += 1;
  if (state === 'STRONG') c.strong += 1;
  else if (state === 'MODERATE') c.moderate += 1;
  else if (state === 'WEAK') c.weak += 1;
  else if (state === 'UNKNOWN') c.unknown += 1;
  else if (state === 'BLOCKED') c.blocked += 1;
  if (typeof evidence === 'string' && evidence.trim().length > 0) c.evidenceNamed += 1;
  else c.evidenceMissing += 1;
}

/** Pure evidence/coverage audit. Defaults to the recorded
 *  fabric; tests may hand in tampered opportunities to prove
 *  each violation is actually detected. Input is never
 *  mutated (rankIntel copies before sorting). */
export function intelEvidenceAudit(
  opps: IntelOpportunity[] = intelOpportunities(),
): IntelEvidenceAudit {
  const violations: string[] = [];
  const lanes: LaneCensus[] = INTEL_LANES.map((lane) => ({
    lane, opportunities: 0, components: emptyComponents(), truth: {},
  }));
  const byLane = new Map(lanes.map((l) => [l.lane, l]));
  const components = emptyComponents();
  const proposals = {
    total: 0, proposedNotAssigned: 0, canonicalTribe: 0,
    missionNamed: 0, roleNamed: 0, deniedComplete: 0,
  };
  const seams = { recorded: 0, liveNotConnected: 0, liveClaimedConnected: 0 };
  const seen = new Set<string>();
  const duplicateIds: string[] = [];

  for (const o of opps) {
    if (seen.has(o.id)) duplicateIds.push(o.id);
    seen.add(o.id);
    if ('score' in o) violations.push(`single-score-field:${o.id}`);

    const lane = byLane.get(o.lane);
    if (!lane) {
      violations.push(`unknown-lane:${o.id}:${String(o.lane)}`);
    } else {
      lane.opportunities += 1;
      lane.truth[o.truth] = (lane.truth[o.truth] ?? 0) + 1;
    }

    for (const key of INTEL_COMPONENT_KEYS) {
      const comp = o.components?.[key];
      if (!comp || !(comp.state in EXPECTED_ORDER)) {
        violations.push(`component-missing-or-invalid:${o.id}:${key}`);
        continue;
      }
      countComponent(components[key], comp.state, comp.evidence);
      if (lane) countComponent(lane.components[key], comp.state, comp.evidence);
      if (!comp.evidence || comp.evidence.trim().length === 0) {
        violations.push(`evidence-missing:${o.id}:${key}`);
      }
      // UNKNOWN profitability must say so in its evidence and
      // must never be stated as a $0 amount.
      if (key === 'profitability' && comp.state === 'UNKNOWN'
        && !/UNKNOWN/.test(comp.evidence ?? '')) {
        violations.push(`unknown-profitability-unlabelled:${o.id}`);
      }
    }

    proposals.total += 1;
    const p = o.assignmentProposal;
    if (p?.state === 'PROPOSED_NOT_ASSIGNED') proposals.proposedNotAssigned += 1;
    else violations.push(`proposal-not-proposed-not-assigned:${o.id}:${String(p?.state)}`);
    if (p && (CANONICAL_TRIBE as readonly string[]).includes(p.tribe)) {
      proposals.canonicalTribe += 1;
    } else {
      violations.push(`proposal-non-canonical-tribe:${o.id}:${String(p?.tribe)}`);
    }
    if (p?.mission && p.mission.trim().length > 0) proposals.missionNamed += 1;
    else violations.push(`proposal-mission-missing:${o.id}`);
    if (p?.role && p.role.trim().length > 0) proposals.roleNamed += 1;
    else violations.push(`proposal-role-missing:${o.id}`);
    const denied = new Set(p?.denied ?? []);
    if (DENIED_REQUIRED.every((d) => denied.has(d))) proposals.deniedComplete += 1;
    else violations.push(`proposal-denied-incomplete:${o.id}`);

    if (o.seams?.recorded === 'RECORDED') seams.recorded += 1;
    else violations.push(`seam-recorded-not-recorded:${o.id}:${String(o.seams?.recorded)}`);
    if (o.seams?.live === 'NOT_CONNECTED') seams.liveNotConnected += 1;
    else {
      seams.liveClaimedConnected += 1;
      violations.push(`seam-live-claimed:${o.id}:${String(o.seams?.live)}`);
    }
    if (!o.nextOwnerStep || o.nextOwnerStep.trim().length === 0) {
      violations.push(`next-owner-step-missing:${o.id}`);
    }
    if (!o.rankReason || !o.rankReason.includes('no single score')) {
      violations.push(`rank-reason-missing-or-scored:${o.id}`);
    }
  }
  for (const id of duplicateIds) violations.push(`duplicate-id:${id}`);

  // Ranking integrity, measured on rankIntel's own output.
  const ranked = rankIntel(opps);
  let lexicographic = true;
  for (let i = 1; i < ranked.length; i += 1) {
    const a = ranked[i - 1];
    const b = ranked[i];
    for (const key of INTEL_COMPONENT_KEYS) {
      const d = EXPECTED_ORDER[a.components[key].state]
        - EXPECTED_ORDER[b.components[key].state];
      if (d > 0) { lexicographic = false; break; }
      if (d < 0) break;
    }
    if (!lexicographic) break;
  }
  const profStates = ranked.map((o) => o.components.profitability.state);
  const firstUnknown = profStates.indexOf('UNKNOWN');
  const lastMeasured = profStates.reduce(
    (acc, s, i) => (s === 'STRONG' || s === 'MODERATE' || s === 'WEAK' ? i : acc), -1);
  const unknownNeverAheadOfMeasured =
    firstUnknown === -1 || lastMeasured === -1 || firstUnknown > lastMeasured;
  const firstBlocked = profStates.indexOf('BLOCKED');
  const lastUnknown = profStates.reduce(
    (acc, s, i) => (s === 'UNKNOWN' ? i : acc), -1);
  const blockedLast = firstBlocked === -1 || lastUnknown === -1 || firstBlocked > lastUnknown;
  if (!lexicographic) violations.push('ranking-not-lexicographic');
  if (!unknownNeverAheadOfMeasured) violations.push('unknown-profitability-ahead-of-measured');
  if (!blockedLast) violations.push('blocked-profitability-not-last');

  const evidenceCoverage = INTEL_COMPONENT_KEYS.reduce(
    (acc, key) => ({
      measured: acc.measured + components[key].measured,
      named: acc.named + components[key].evidenceNamed,
      missing: acc.missing + components[key].evidenceMissing,
    }),
    { measured: 0, named: 0, missing: 0 },
  );

  violations.sort();
  duplicateIds.sort();
  return {
    checkedAt: INTEL_CHECKED_AT,
    canExecute: INTEL_CAN_EXECUTE,
    workers: 0,
    total: opps.length,
    lanes,
    components,
    evidenceCoverage,
    proposals,
    seams,
    ranking: {
      lexicographic,
      unknownNeverAheadOfMeasured,
      blockedLast,
      scoreFieldPresent: opps.some((o) => 'score' in o),
    },
    duplicateIds,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
    note: 'Measured census of recorded states only. UNKNOWN counted as UNKNOWN, never $0; '
      + 'no single score, no coverage percentage, no live claim (live seam NOT_CONNECTED); '
      + 'proposals PROPOSED_NOT_ASSIGNED, workers 0, canExecute false.',
  };
}
