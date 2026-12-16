/* Intelligence Fabric evidence/coverage audit (Lane 06b
 * depth-2, extended wave2-F depth-3, Wave3 W3-3 depth-4,
 * Wave4 DEX-INTEL5 depth-5, Wave5 DEX-INTEL6 depth-6,
 * Wave6 DEX-INTEL DEPTH7 depth-7,
 * 2026-12-15). Pure, deterministic, read-only census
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
  CAPITAL_LADDER,
  INTEL_CAN_EXECUTE,
  INTEL_CHECKED_AT,
  RISK_LOCKS,
  STRATEGY_PLAYS,
  diffIntelSnapshots,
  intelOpportunities,
  intelSnapshot,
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

export interface CategoryCensus {
  lane: IntelLane; category: string; opportunities: number;
  unknownProfitability: number; blockedProfitability: number;
}
export interface TribeProposalCensus {
  tribe: string;
  /** Measured proposal count for this canonical seat. A measured
   *  0 means no proposal names the seat — not activity, not a
   *  worker, and never upgraded to an assignment. */
  proposals: number;
}
export interface IntelStrategyAudit {
  ladderStages: number; ladderSequential: boolean;
  ladderEvidenceNamed: number; ladderGuardrailNamed: number;
  riskLocks: number; riskLockDownsideNamed: number;
  plays: number; playsLocked: number;
  playsDownsideNamed: number; playsScaleGateNamed: number;
  /** Plays/ladder text claiming a guaranteed/never-losing/
   *  risk-free outcome. Must be 0; negation ("never guaranteed")
   *  is the lock speaking, not a claim. */
  guaranteeClaims: number;
  /** diffIntelSnapshots(snapshot, snapshot) — identical recorded
   *  state must raise no alert; severity stays NOTICE only. */
  selfDiffAlerts: number; alertSeverity: 'NOTICE';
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
  /* ---- depth-3 extensions (wave2-F) ---- */
  categories: CategoryCensus[];
  /** All 12 canonical seats, in canonical order, measured. */
  tribes: TribeProposalCensus[];
  gapProfile: {
    /** Index = number of UNKNOWN components (0..5) on the record. */
    unknownComponentHistogram: number[];
    fullyMeasured: number; anyUnknown: number; anyBlocked: number;
    allUnknown: number;
  };
  ownerSteps: { doNotJoin: number; ownerReviews: number; other: number };
  strategy: IntelStrategyAudit;
  rankHead: { id: string; profitability: ComponentState }[];
  /* ---- depth-4 extensions (Wave3 W3-3) ---- */
  /** Joint UNKNOWN census: for each component pair, records where
   *  BOTH read UNKNOWN. Co-UNKNOWN is a gap shape, not a score. */
  coUnknown: { pair: string; bothUnknown: number }[];
  /** Evidence-text census per component: distinct recorded texts
   *  vs records. Shared/template evidence is counted, never
   *  dressed as independent corroboration. */
  evidenceTexts: Record<IntelComponentKey, {
    records: number; distinct: number; sharedRecords: number;
  }>;
  /** BLOCKED census per component (depth-3 counted profitability
   *  BLOCKED via owner steps; this names every component). */
  blockedByComponent: Record<IntelComponentKey, number>;
  /** Distinct nextOwnerStep texts with measured counts, sorted. */
  ownerStepTexts: { step: string; records: number }[];
  /** Ranking determinism measured, not assumed: same input twice
   *  and reversed input must yield the identical ranked id order
   *  (ties break by title in rankIntel). */
  rankDeterminism: { repeatIdentical: boolean; reversedIdentical: boolean };
  /** Truth-state census across both lanes combined. */
  truthTotals: Record<string, number>;
  /* ---- depth-5 extensions (Wave4 DEX-INTEL5) ---- */
  /** Joint UNKNOWN census for every component triple (10).
   *  Bounded above by each pair/marginal it contains; a triple
   *  count is a gap shape, never a quality score. */
  tripleUnknown: { triple: string; allUnknown: number }[];
  /** Five-component state-tuple census: how many distinct
   *  recorded shapes exist and how many records share a shape.
   *  Shared shape is recorded-state sameness, not corroboration
   *  and not equal merit. */
  stateTuples: {
    records: number; distinct: number;
    sharedRecords: number; largestGroup: number;
  };
  /** Adjacent pairs in ranked order: identical-tuple pairs and
   *  the first component (in ruled order) that separates each
   *  non-identical adjacent pair. Counts of separations, not
   *  margins — components are states, never distances. */
  rankAdjacency: {
    adjacentPairs: number; identicalTuplePairs: number;
    firstDiffering: Record<IntelComponentKey, number>;
  };
  /** Recorded evidence-text length census per component
   *  (characters). Length is presence/shape only — longer text
   *  is not stronger evidence. Empty counted, never hidden. */
  evidenceLengths: Record<IntelComponentKey, {
    records: number; empty: number; minChars: number; maxChars: number;
  }>;
  /** Assignment-proposal denied-set census: distinct recorded
   *  denied sets and records carrying the full required set.
   *  A denied action named is a lock recorded, not a worker. */
  deniedSets: { records: number; distinct: number; fullRequired: number };
  /* ---- depth-6 extensions (Wave5 DEX-INTEL6) ---- */
  /** Joint UNKNOWN census for every component quadruple (5),
   *  plus the all-five count cross-checked against gapProfile.
   *  Gap shape only, bounded by every triple it contains. */
  quadUnknown: { quad: string; allUnknown: number }[];
  allFiveUnknown: number;
  /** State-tuple shape census split by lane (depth-5 was
   *  combined). Shared shape within a lane is recorded-state
   *  sameness, not corroboration and not equal merit. */
  stateTuplesByLane: Record<IntelLane, {
    records: number; distinct: number;
    sharedRecords: number; largestGroup: number;
  }>;
  /** Runs of identical state-tuples in ranked order. A run is
   *  adjacency sameness under the ruled order, not a margin. */
  rankRuns: {
    runs: number; longestRun: number; singletonRuns: number;
    recordsInMultiRuns: number; totalRecords: number;
  };
  /** Per-required-action denied census: records naming each
   *  lock. A lock named is a lock recorded, not a worker. */
  deniedActions: { action: string; records: number }[];
  /** Evidence-text reuse ACROSS components (depth-4 counted
   *  within one component): distinct non-empty texts, texts
   *  appearing under >1 component, and cells using such a
   *  text. Cross-component reuse is template shape, never
   *  independent corroboration. */
  evidenceReuseAcrossComponents: {
    evidenceCells: number; distinctTexts: number;
    textsInMultipleComponents: number;
    cellsUsingCrossComponentText: number;
  };
  /** Truth x profitability-state cross-tab, sorted. Registry
   *  truth carried unchanged; UNKNOWN profitability stays
   *  UNKNOWN in every truth row, never $0. */
  truthProfitability: {
    truth: string; profitability: ComponentState; records: number;
  }[];
  /* ---- depth-7 extensions (Wave6 DEX-INTEL DEPTH7) ---- */
  /** Index = number of BLOCKED components (0..5) on the record,
   *  plus joint BLOCKED census for every component pair.
   *  BLOCKED is a lock recorded, never a score. */
  blockedHistogram: number[];
  coBlocked: { pair: string; bothBlocked: number }[];
  /** Index = UNKNOWN+BLOCKED components (0..5): records that are
   *  not measured in the STRONG/MODERATE/WEAK sense. UNKNOWN and
   *  BLOCKED stay distinct states; this only counts how many
   *  components are neither, it never merges their meaning. */
  nonMeasuredHistogram: number[];
  /** Truth x lane cross-tab, sorted. Truth carried unchanged. */
  truthByLane: { lane: IntelLane; truth: string; records: number }[];
  /** Every canonical seat x lane proposal census (12 x 2, zeros
   *  measured): a proposal names a seat, it assigns nobody. */
  tribeByLane: { tribe: string; lane: IntelLane; proposals: number }[];
  /** State-tuple group-size shape: distinct tuples by how many
   *  records share them. Sameness of recorded shape only. */
  tupleGroupSizes: {
    groupSize: number; distinctTuples: number; records: number;
  }[];
  /** Evidence-length median/total per component (depth-5 gave
   *  min/max/empty). Length is presence/shape, not strength. */
  evidenceLengthShape: Record<IntelComponentKey, {
    records: number; medianChars: number; totalChars: number;
  }>;
  /** Denied actions beyond the required five, counted as
   *  recorded. An empty list is a measured zero, not missing. */
  deniedExtraActions: { action: string; records: number }[];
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
  const categoryMap = new Map<string, CategoryCensus>();
  const tribeMap = new Map<string, number>(
    (CANONICAL_TRIBE as readonly string[]).map((tribe) => [tribe, 0]));
  const unknownComponentHistogram = [0, 0, 0, 0, 0, 0];
  const gapProfile = { unknownComponentHistogram, fullyMeasured: 0, anyUnknown: 0, anyBlocked: 0, allUnknown: 0 };
  const ownerSteps = { doNotJoin: 0, ownerReviews: 0, other: 0 };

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

    const catKey = `${o.lane}:${o.category}`;
    const cat = categoryMap.get(catKey) ?? {
      lane: o.lane, category: o.category, opportunities: 0,
      unknownProfitability: 0, blockedProfitability: 0,
    };
    cat.opportunities += 1;
    if (o.components?.profitability?.state === 'UNKNOWN') cat.unknownProfitability += 1;
    if (o.components?.profitability?.state === 'BLOCKED') cat.blockedProfitability += 1;
    categoryMap.set(catKey, cat);
    const states = INTEL_COMPONENT_KEYS.map((k) => o.components?.[k]?.state);
    const unknownCount = states.filter((s) => s === 'UNKNOWN').length;
    unknownComponentHistogram[unknownCount] += 1;
    if (unknownCount > 0) gapProfile.anyUnknown += 1;
    if (unknownCount === INTEL_COMPONENT_KEYS.length) gapProfile.allUnknown += 1;
    if (states.some((s) => s === 'BLOCKED')) gapProfile.anyBlocked += 1;
    if (states.every((s) => s === 'STRONG' || s === 'MODERATE' || s === 'WEAK')) gapProfile.fullyMeasured += 1;
    if (o.nextOwnerStep === 'Do not join.') ownerSteps.doNotJoin += 1;
    else if (/^Owner reviews/.test(o.nextOwnerStep ?? '')) ownerSteps.ownerReviews += 1;
    else ownerSteps.other += 1;
    if (o.assignmentProposal && tribeMap.has(o.assignmentProposal.tribe)) {
      tribeMap.set(o.assignmentProposal.tribe, (tribeMap.get(o.assignmentProposal.tribe) ?? 0) + 1);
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


  // Depth-4 joint/evidence census (Wave3 W3-3): measured counts
  // of recorded states/texts only. Co-UNKNOWN names where gaps
  // cluster; shared evidence text is template reuse counted as
  // such, never independent corroboration; no score, no percent.
  const coUnknown: { pair: string; bothUnknown: number }[] = [];
  for (let i = 0; i < INTEL_COMPONENT_KEYS.length; i += 1) {
    for (let j = i + 1; j < INTEL_COMPONENT_KEYS.length; j += 1) {
      const a = INTEL_COMPONENT_KEYS[i];
      const b = INTEL_COMPONENT_KEYS[j];
      coUnknown.push({
        pair: `${a}+${b}`,
        bothUnknown: opps.filter((o) =>
          o.components?.[a]?.state === 'UNKNOWN'
          && o.components?.[b]?.state === 'UNKNOWN').length,
      });
    }
  }
  const evidenceTexts = Object.fromEntries(INTEL_COMPONENT_KEYS.map((key) => {
    const texts = opps.map((o) => o.components?.[key]?.evidence ?? '');
    const counts = new Map<string, number>();
    for (const t of texts) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [key, {
      records: texts.length,
      distinct: counts.size,
      sharedRecords: texts.filter((t) => (counts.get(t) ?? 0) > 1).length,
    }];
  })) as IntelEvidenceAudit['evidenceTexts'];
  const blockedByComponent = Object.fromEntries(INTEL_COMPONENT_KEYS.map(
    (key) => [key, components[key].blocked],
  )) as Record<IntelComponentKey, number>;
  const stepCounts = new Map<string, number>();
  for (const o of opps) {
    const step = o.nextOwnerStep ?? '';
    stepCounts.set(step, (stepCounts.get(step) ?? 0) + 1);
  }
  const ownerStepTexts = [...stepCounts.entries()]
    .map(([step, records]) => ({ step, records }))
    .sort((a, b) => b.records - a.records || a.step.localeCompare(b.step));
  const truthTotals: Record<string, number> = {};
  for (const lane of lanes) {
    for (const [truth, count] of Object.entries(lane.truth)) {
      truthTotals[truth] = (truthTotals[truth] ?? 0) + count;
    }
  }
  for (const { pair, bothUnknown } of coUnknown) {
    const [a, b] = pair.split('+') as [IntelComponentKey, IntelComponentKey];
    if (bothUnknown > Math.min(components[a].unknown, components[b].unknown)) {
      violations.push(`co-unknown-exceeds-marginal:${pair}`);
    }
  }
  for (const key of INTEL_COMPONENT_KEYS) {
    const e = evidenceTexts[key];
    if (e.distinct > e.records || e.sharedRecords > e.records) {
      violations.push(`evidence-text-census-impossible:${key}`);
    }
    if (blockedByComponent[key] !== components[key].blocked) {
      violations.push(`blocked-census-drift:${key}`);
    }
  }
  if (ownerStepTexts.reduce((acc, r) => acc + r.records, 0) !== opps.length) {
    violations.push('owner-step-text-census-sum');
  }
  if (Object.values(truthTotals).reduce((acc, c) => acc + c, 0) !== opps.length) {
    violations.push('truth-totals-sum');
  }

  // Depth-5 joint/shape census (Wave4 DEX-INTEL5): measured
  // counts of recorded states/texts only, same discipline as
  // depth-4. No score, no percent, no return figure anywhere.
  const tripleUnknown: { triple: string; allUnknown: number }[] = [];
  for (let i = 0; i < INTEL_COMPONENT_KEYS.length; i += 1)
    for (let j = i + 1; j < INTEL_COMPONENT_KEYS.length; j += 1)
      for (let k = j + 1; k < INTEL_COMPONENT_KEYS.length; k += 1) {
        const keys = [INTEL_COMPONENT_KEYS[i], INTEL_COMPONENT_KEYS[j],
          INTEL_COMPONENT_KEYS[k]];
        tripleUnknown.push({
          triple: keys.join('+'),
          allUnknown: opps.filter((o) => keys.every(
            (key) => o.components?.[key]?.state === 'UNKNOWN')).length,
        });
      }
  const tupleOf = (o: IntelOpportunity) =>
    INTEL_COMPONENT_KEYS.map((key) => o.components?.[key]?.state ?? 'MISSING').join('|');
  const tupleCounts = new Map<string, number>();
  for (const o of opps) tupleCounts.set(tupleOf(o), (tupleCounts.get(tupleOf(o)) ?? 0) + 1);
  const stateTuples = {
    records: opps.length,
    distinct: tupleCounts.size,
    sharedRecords: opps.filter((o) => (tupleCounts.get(tupleOf(o)) ?? 0) > 1).length,
    largestGroup: tupleCounts.size ? Math.max(...tupleCounts.values()) : 0,
  };
  const evidenceLengths = Object.fromEntries(INTEL_COMPONENT_KEYS.map((key) => {
    const lens = opps.map((o) => (o.components?.[key]?.evidence ?? '').trim().length);
    return [key, {
      records: lens.length,
      empty: lens.filter((x) => x === 0).length,
      minChars: lens.length ? Math.min(...lens) : 0,
      maxChars: lens.length ? Math.max(...lens) : 0,
    }];
  })) as IntelEvidenceAudit['evidenceLengths'];
  const deniedKeyOf = (o: IntelOpportunity) =>
    [...(o.assignmentProposal?.denied ?? [])].sort().join('|');
  const deniedSets = {
    records: opps.length,
    distinct: new Set(opps.map(deniedKeyOf)).size,
    fullRequired: proposals.deniedComplete,
  };
  for (const { triple, allUnknown } of tripleUnknown) {
    const keys = triple.split('+') as IntelComponentKey[];
    if (allUnknown > Math.min(...keys.map((key) => components[key].unknown)))
      violations.push(`triple-unknown-exceeds-marginal:${triple}`);
  }
  if (stateTuples.distinct > stateTuples.records ||
      stateTuples.largestGroup > stateTuples.records ||
      stateTuples.sharedRecords > stateTuples.records)
    violations.push('state-tuple-census-impossible');
  for (const key of INTEL_COMPONENT_KEYS) {
    const e = evidenceLengths[key];
    if (e.empty !== components[key].evidenceMissing || e.minChars > e.maxChars)
      violations.push(`evidence-length-census-drift:${key}`);
  }
  if (deniedSets.distinct > deniedSets.records ||
      deniedSets.fullRequired !== proposals.deniedComplete)
    violations.push('denied-set-census-drift');

  // Depth-6 joint/shape census (Wave5 DEX-INTEL6): measured
  // counts of recorded states/texts only, same discipline.
  const quadUnknown: { quad: string; allUnknown: number }[] = [];
  for (let i = 0; i < INTEL_COMPONENT_KEYS.length; i += 1) {
    const keys = INTEL_COMPONENT_KEYS.filter((_, j) => j !== i);
    quadUnknown.push({
      quad: keys.join('+'),
      allUnknown: opps.filter((o) => keys.every(
        (key) => o.components?.[key]?.state === 'UNKNOWN')).length,
    });
  }
  const allFiveUnknown = opps.filter((o) => INTEL_COMPONENT_KEYS.every(
    (key) => o.components?.[key]?.state === 'UNKNOWN')).length;
  for (const { quad, allUnknown } of quadUnknown) {
    const keys = quad.split('+') as IntelComponentKey[];
    if (allUnknown > Math.min(...keys.map((key) => components[key].unknown)))
      violations.push(`quad-unknown-exceeds-marginal:${quad}`);
    if (allUnknown < allFiveUnknown)
      violations.push(`quad-unknown-below-all-five:${quad}`);
  }
  if (allFiveUnknown !== gapProfile.allUnknown)
    violations.push('all-five-unknown-gap-profile-drift');
  const tupleCensus = (rows: IntelOpportunity[]) => {
    const counts = new Map<string, number>();
    for (const o of rows) counts.set(tupleOf(o), (counts.get(tupleOf(o)) ?? 0) + 1);
    return {
      records: rows.length,
      distinct: counts.size,
      sharedRecords: rows.filter((o) => (counts.get(tupleOf(o)) ?? 0) > 1).length,
      largestGroup: counts.size ? Math.max(...counts.values()) : 0,
    };
  };
  const stateTuplesByLane = Object.fromEntries(INTEL_LANES.map((lane) => [
    lane, tupleCensus(opps.filter((o) => o.lane === lane)),
  ])) as IntelEvidenceAudit['stateTuplesByLane'];
  if (INTEL_LANES.reduce(
        (acc, lane) => acc + stateTuplesByLane[lane].records, 0)
      !== opps.length)
    violations.push('state-tuples-by-lane-sum');
  const deniedActions = DENIED_REQUIRED.map((action) => ({
    action,
    records: opps.filter((o) =>
      (o.assignmentProposal?.denied ?? []).includes(action)).length,
  }));
  for (const { action, records } of deniedActions) {
    if (records < proposals.deniedComplete || records > opps.length)
      violations.push(`denied-action-census-impossible:${action}`);
  }
  const textComponents = new Map<string, Set<IntelComponentKey>>();
  let evidenceCells = 0;
  for (const o of opps) {
    for (const key of INTEL_COMPONENT_KEYS) {
      const text = (o.components?.[key]?.evidence ?? '').trim();
      if (!text) continue;
      evidenceCells += 1;
      const set = textComponents.get(text) ?? new Set<IntelComponentKey>();
      set.add(key);
      textComponents.set(text, set);
    }
  }
  const crossTexts = new Set([...textComponents.entries()]
    .filter(([, set]) => set.size > 1).map(([text]) => text));
  const evidenceReuseAcrossComponents = {
    evidenceCells,
    distinctTexts: textComponents.size,
    textsInMultipleComponents: crossTexts.size,
    cellsUsingCrossComponentText: opps.reduce((acc, o) => acc
      + INTEL_COMPONENT_KEYS.filter((key) => crossTexts.has(
        (o.components?.[key]?.evidence ?? '').trim())).length, 0),
  };
  if (evidenceReuseAcrossComponents.distinctTexts > evidenceCells ||
      evidenceReuseAcrossComponents.cellsUsingCrossComponentText > evidenceCells)
    violations.push('evidence-reuse-census-impossible');
  const truthProfMap = new Map<string, number>();
  for (const o of opps) {
    const k = `${o.truth}|${o.components?.profitability?.state ?? 'MISSING'}`;
    truthProfMap.set(k, (truthProfMap.get(k) ?? 0) + 1);
  }
  const truthProfitability = [...truthProfMap.entries()]
    .map(([k, records]) => {
      const [truth, profitability] = k.split('|');
      return {
        truth,
        profitability: profitability as ComponentState,
        records,
      };
    })
    .sort((a, b) => a.truth.localeCompare(b.truth)
      || (EXPECTED_ORDER[a.profitability] ?? 99)
        - (EXPECTED_ORDER[b.profitability] ?? 99));
  if (truthProfitability.reduce((acc, r) => acc + r.records, 0)
      !== opps.length)
    violations.push('truth-profitability-sum');

  // Depth-7 joint/shape census (Wave6 DEX-INTEL DEPTH7):
  // measured counts of recorded states/texts only, same
  // discipline. BLOCKED and UNKNOWN are counted, never merged
  // in meaning, never scored, never $0.
  const blockedHistogram = [0, 0, 0, 0, 0, 0];
  const nonMeasuredHistogram = [0, 0, 0, 0, 0, 0];
  for (const o of opps) {
    const states = INTEL_COMPONENT_KEYS.map((k) => o.components?.[k]?.state);
    blockedHistogram[states.filter((s) => s === 'BLOCKED').length] += 1;
    nonMeasuredHistogram[states.filter(
      (s) => s === 'UNKNOWN' || s === 'BLOCKED').length] += 1;
  }
  if (blockedHistogram.reduce((a, c) => a + c, 0) !== opps.length ||
      blockedHistogram[0] !== opps.length - gapProfile.anyBlocked)
    violations.push('blocked-histogram-sum');
  if (nonMeasuredHistogram.reduce((a, c) => a + c, 0) !== opps.length ||
      nonMeasuredHistogram[0] !== gapProfile.fullyMeasured)
    violations.push('non-measured-histogram-sum');
  const coBlocked: { pair: string; bothBlocked: number }[] = [];
  for (let i = 0; i < INTEL_COMPONENT_KEYS.length; i += 1) {
    for (let j = i + 1; j < INTEL_COMPONENT_KEYS.length; j += 1) {
      const a = INTEL_COMPONENT_KEYS[i];
      const b = INTEL_COMPONENT_KEYS[j];
      const bothBlocked = opps.filter((o) =>
        o.components?.[a]?.state === 'BLOCKED'
        && o.components?.[b]?.state === 'BLOCKED').length;
      coBlocked.push({ pair: `${a}+${b}`, bothBlocked });
      if (bothBlocked > Math.min(
        components[a].blocked, components[b].blocked))
        violations.push(`co-blocked-exceeds-marginal:${a}+${b}`);
    }
  }
  const truthLaneMap = new Map<string, number>();
  for (const o of opps) {
    const k = `${o.lane}|${o.truth}`;
    truthLaneMap.set(k, (truthLaneMap.get(k) ?? 0) + 1);
  }
  const truthByLane = [...truthLaneMap.entries()]
    .map(([k, records]) => {
      const [lane, truth] = k.split('|');
      return { lane: lane as IntelLane, truth, records };
    })
    .sort((a, b) => a.lane.localeCompare(b.lane)
      || a.truth.localeCompare(b.truth));
  if (truthByLane.reduce((acc, r) => acc + r.records, 0) !== opps.length ||
      INTEL_LANES.some((lane) => truthByLane
        .filter((r) => r.lane === lane)
        .reduce((acc, r) => acc + r.records, 0)
        !== (byLane.get(lane)?.opportunities ?? 0)))
    violations.push('truth-by-lane-sum');
  const tribeByLane = (CANONICAL_TRIBE as readonly string[]).flatMap(
    (tribe) => INTEL_LANES.map((lane) => ({
      tribe, lane,
      proposals: opps.filter((o) => o.lane === lane
        && o.assignmentProposal?.tribe === tribe).length,
    })));
  if (tribeByLane.reduce((acc, r) => acc + r.proposals, 0) !== opps.length ||
      tribeByLane.length !== CANONICAL_TRIBE.length * INTEL_LANES.length)
    violations.push('tribe-by-lane-sum');
  const groupSizeMap = new Map<number, number>();
  for (const size of tupleCounts.values())
    groupSizeMap.set(size, (groupSizeMap.get(size) ?? 0) + 1);
  const tupleGroupSizes = [...groupSizeMap.entries()]
    .map(([groupSize, distinctTuples]) => ({
      groupSize, distinctTuples, records: groupSize * distinctTuples,
    }))
    .sort((a, b) => a.groupSize - b.groupSize);
  if (tupleGroupSizes.reduce((acc, r) => acc + r.distinctTuples, 0)
        !== stateTuples.distinct ||
      tupleGroupSizes.reduce((acc, r) => acc + r.records, 0) !== opps.length)
    violations.push('tuple-group-size-sum');
  const medianCharsOf = (xs: number[]): number => {
    if (!xs.length) return 0;
    const s = [...xs].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  };
  const evidenceLengthShape = Object.fromEntries(
    INTEL_COMPONENT_KEYS.map((key) => {
      const lens = opps.map(
        (o) => (o.components?.[key]?.evidence ?? '').trim().length);
      return [key, {
        records: lens.length,
        medianChars: medianCharsOf(lens),
        totalChars: lens.reduce((a, c) => a + c, 0),
      }];
    })) as IntelEvidenceAudit['evidenceLengthShape'];
  for (const key of INTEL_COMPONENT_KEYS) {
    const shape = evidenceLengthShape[key];
    const bounds = evidenceLengths[key];
    if (shape.records !== opps.length ||
        shape.medianChars < bounds.minChars ||
        shape.medianChars > bounds.maxChars ||
        shape.totalChars < bounds.minChars * shape.records ||
        shape.totalChars > bounds.maxChars * shape.records)
      violations.push(`evidence-length-shape-impossible:${key}`);
  }
  const extraDeniedMap = new Map<string, number>();
  for (const o of opps) {
    for (const action of new Set(o.assignmentProposal?.denied ?? [])) {
      if ((DENIED_REQUIRED as readonly string[]).includes(action)) continue;
      extraDeniedMap.set(action, (extraDeniedMap.get(action) ?? 0) + 1);
    }
  }
  const deniedExtraActions = [...extraDeniedMap.entries()]
    .map(([action, records]) => ({ action, records }))
    .sort((a, b) => b.records - a.records
      || a.action.localeCompare(b.action));
  if (deniedExtraActions.some((r) => r.records > opps.length))
    violations.push('denied-extra-action-census-impossible');

  // Ranking integrity, measured on rankIntel's own output.
  const ranked = rankIntel(opps);
  const rankedIds = ranked.map((o) => o.id).join('\n');
  const rankAdjacency: IntelEvidenceAudit['rankAdjacency'] = {
    adjacentPairs: Math.max(0, ranked.length - 1),
    identicalTuplePairs: 0,
    firstDiffering: {
      profitability: 0, reliability: 0, risk: 0, effort: 0, hardware: 0,
    },
  };
  for (let i = 1; i < ranked.length; i += 1) {
    const first = INTEL_COMPONENT_KEYS.find((key) =>
      ranked[i - 1].components[key].state !== ranked[i].components[key].state);
    if (!first) rankAdjacency.identicalTuplePairs += 1;
    else rankAdjacency.firstDiffering[first] += 1;
  }
  if (rankAdjacency.identicalTuplePairs
      + Object.values(rankAdjacency.firstDiffering).reduce((a, c) => a + c, 0)
      !== rankAdjacency.adjacentPairs)
    violations.push('rank-adjacency-sum');
  // Depth-6 rank runs: maximal identical-tuple runs in ranked
  // order. Run count must equal adjacent pairs that differ + 1.
  const runLengths: number[] = [];
  let prevTuple: string | null = null;
  for (const o of ranked) {
    const t = tupleOf(o);
    if (t === prevTuple) runLengths[runLengths.length - 1] += 1;
    else { runLengths.push(1); prevTuple = t; }
  }
  const rankRuns = {
    runs: runLengths.length,
    longestRun: runLengths.length ? Math.max(...runLengths) : 0,
    singletonRuns: runLengths.filter((x) => x === 1).length,
    recordsInMultiRuns: runLengths.filter((x) => x > 1)
      .reduce((a, c) => a + c, 0),
    totalRecords: runLengths.reduce((a, c) => a + c, 0),
  };
  if (rankRuns.totalRecords !== ranked.length ||
      (ranked.length > 0 && rankRuns.runs
        !== rankAdjacency.adjacentPairs - rankAdjacency.identicalTuplePairs + 1))
    violations.push('rank-runs-sum');
  const rankDeterminism = {
    repeatIdentical: rankIntel(opps).map((o) => o.id).join('\n') === rankedIds,
    reversedIdentical:
      rankIntel([...opps].reverse()).map((o) => o.id).join('\n') === rankedIds,
  };
  if (!rankDeterminism.repeatIdentical) violations.push('ranking-not-repeat-deterministic');
  if (!rankDeterminism.reversedIdentical) violations.push('ranking-input-order-dependent');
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

  // Strategy/ladder integrity (depth-3): the locks are audited,
  // not assumed. A guarantee claim is a violation, never copy.
  const guaranteeRe = /guaranteed (return|profit|income)|never lose|risk[- ]free/i;
  const strategy: IntelStrategyAudit = {
    ladderStages: CAPITAL_LADDER.length,
    ladderSequential: CAPITAL_LADDER.every((s, i) => s.stage === i + 1),
    ladderEvidenceNamed: CAPITAL_LADDER.filter((s) => s.entryEvidence?.trim()).length,
    ladderGuardrailNamed: CAPITAL_LADDER.filter((s) => s.guardrail?.trim()).length,
    riskLocks: RISK_LOCKS.length,
    riskLockDownsideNamed: RISK_LOCKS.filter((r) => r.downside?.trim().length > 20).length,
    plays: STRATEGY_PLAYS.length,
    playsLocked: STRATEGY_PLAYS.filter((pl) =>
      pl.riskLocks.length >= 2
      && pl.riskLocks.every((id) => RISK_LOCKS.some((r) => r.id === id))).length,
    playsDownsideNamed: STRATEGY_PLAYS.filter((pl) => pl.downside?.trim().length > 20).length,
    playsScaleGateNamed: STRATEGY_PLAYS.filter((pl) => pl.scaleGate?.trim().length > 20).length,
    guaranteeClaims:
      STRATEGY_PLAYS.filter((pl) => guaranteeRe.test(pl.play)).length
      + CAPITAL_LADDER.filter((s) => guaranteeRe.test(s.honestRange)).length,
    selfDiffAlerts: diffIntelSnapshots(intelSnapshot(opps), intelSnapshot(opps)).length,
    alertSeverity: 'NOTICE',
  };
  if (!strategy.ladderSequential) violations.push('ladder-not-sequential');
  if (strategy.ladderEvidenceNamed !== strategy.ladderStages) violations.push('ladder-entry-evidence-missing');
  if (strategy.ladderGuardrailNamed !== strategy.ladderStages) violations.push('ladder-guardrail-missing');
  if (strategy.riskLockDownsideNamed !== strategy.riskLocks) violations.push('risk-lock-downside-missing');
  if (strategy.playsLocked !== strategy.plays) violations.push('strategy-play-unlocked-or-unknown-lock');
  if (strategy.playsDownsideNamed !== strategy.plays) violations.push('strategy-play-downside-missing');
  if (strategy.playsScaleGateNamed !== strategy.plays) violations.push('strategy-play-scale-gate-missing');
  if (strategy.guaranteeClaims > 0) violations.push('guarantee-claim-present');
  if (strategy.selfDiffAlerts !== 0) violations.push('snapshot-self-diff-alerts');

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
    categories: [...categoryMap.values()].sort((a, b) =>
      a.lane.localeCompare(b.lane) || a.category.localeCompare(b.category)),
    tribes: (CANONICAL_TRIBE as readonly string[]).map((tribe) => ({
      tribe, proposals: tribeMap.get(tribe) ?? 0,
    })),
    gapProfile,
    ownerSteps,
    strategy,
    rankHead: ranked.slice(0, 8).map((o) => ({
      id: o.id, profitability: o.components.profitability.state,
    })),
    coUnknown,
    evidenceTexts,
    blockedByComponent,
    ownerStepTexts,
    rankDeterminism,
    truthTotals,
    tripleUnknown,
    stateTuples,
    rankAdjacency,
    evidenceLengths,
    deniedSets,
    quadUnknown,
    allFiveUnknown,
    stateTuplesByLane,
    rankRuns,
    deniedActions,
    evidenceReuseAcrossComponents,
    truthProfitability,
    blockedHistogram,
    coBlocked,
    nonMeasuredHistogram,
    truthByLane,
    tribeByLane,
    tupleGroupSizes,
    evidenceLengthShape,
    deniedExtraActions,
    violations,
    integrity: violations.length === 0 ? 'INTACT' : 'VIOLATIONS_FOUND',
    note: 'Measured census of recorded states only. UNKNOWN counted as UNKNOWN, never $0; '
      + 'no single score, no coverage percentage, no live claim (live seam NOT_CONNECTED); '
      + 'proposals PROPOSED_NOT_ASSIGNED, workers 0, canExecute false. '
      + 'Depth-3: category/Tribe-proposal censuses, UNKNOWN-gap profile, owner-step census, '
      + 'ladder/risk-lock/strategy audit and rank head are measured the same way. '
      + 'Depth-4: co-UNKNOWN joint census, evidence-text distinct/shared census '
      + '(shared text is template reuse, never independent corroboration), '
      + 'per-component BLOCKED census, owner-step text census, truth totals, and '
      + 'measured rank determinism (repeat + reversed input). '
      + 'Depth-5: triple-UNKNOWN joint census, state-tuple shape census, '
      + 'rank-adjacency separation census, evidence-length census (length is '
      + 'not strength), and denied-set census — counts only, no score, no return. '
      + 'Depth-6: quadruple/all-five UNKNOWN census, state tuples by lane, '
      + 'ranked identical-tuple runs, per-action denied census, evidence reuse '
      + 'across components (template shape, never corroboration), and the '
      + 'truth x profitability cross-tab — counts only, UNKNOWN never $0. '
      + 'Depth-7: BLOCKED and UNKNOWN+BLOCKED histograms, co-BLOCKED '
      + 'pairs, truth x lane and Tribe x lane proposal censuses, '
      + 'state-tuple group-size shape, evidence-length median/total, '
      + 'and denied actions beyond the required five — counts only, '
      + 'a proposal assigns nobody, BLOCKED is a lock not a score.',
  };
}
