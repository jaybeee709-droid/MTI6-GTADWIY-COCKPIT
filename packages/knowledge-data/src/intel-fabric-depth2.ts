/* Intelligence Fabric depth 2 (lane intel2, base 3377120):
 * scoring / risk-lock / strategy DEPTH over intel-fabric.ts.
 * Derived only — this layer records nothing new, upgrades no
 * truth, and invents no number: every output is a count or a
 * named state taken from the five shown components.
 *
 * HARD LINES (inherited, restated): prepare/rank/recommend
 * ONLY, CAN_EXECUTE=false, no single score anywhere (counts
 * per component state are shown side by side, never summed
 * into a rank number), UNKNOWN never zero and never treated
 * as safe/ready, no guaranteed returns, never-never-losing
 * is a scam flag. Owner acts himself; bots prepare. */

import {
  INTEL_CAN_EXECUTE, RISK_LOCKS, STRATEGY_PLAYS, intelOpportunities, rankIntel,
  type ComponentState, type IntelLane, type IntelOpportunity,
} from './intel-fabric';

export const INTEL_DEPTH2_CAN_EXECUTE = INTEL_CAN_EXECUTE;
export const COMPONENT_KEYS = ['profitability', 'reliability', 'risk', 'effort', 'hardware'] as const;
export type ComponentKey = (typeof COMPONENT_KEYS)[number];
const STATES: ComponentState[] = ['STRONG', 'MODERATE', 'WEAK', 'UNKNOWN', 'BLOCKED'];
const ORDER: Record<ComponentState, number> = { STRONG: 0, MODERATE: 1, WEAK: 2, UNKNOWN: 3, BLOCKED: 4 };

/* ---- Scoring depth 1: component distributions ----
 * How the whole field reads, component by component. The
 * five distributions sit side by side; they are deliberately
 * NOT combined — there is no field total to rank by. */
export interface ComponentDistribution {
  component: ComponentKey;
  counts: Record<ComponentState, number>;
  total: number;
  /** UNKNOWN share is an evidence gap, never a zero score. */
  unknownIsGap: true;
}

export function componentDistributions(
  opps: IntelOpportunity[] = intelOpportunities(),
): ComponentDistribution[] {
  return COMPONENT_KEYS.map((component) => {
    const counts = Object.fromEntries(STATES.map((s) => [s, 0])) as Record<ComponentState, number>;
    for (const o of opps) counts[o.components[component].state] += 1;
    return { component, counts, total: opps.length, unknownIsGap: true as const };
  });
}

/* ---- Scoring depth 2: evidence-gap queue ----
 * Which UNKNOWN components block honest ranking, grouped so
 * research can be assigned gap-first. A gap names the exact
 * evidence that would close it; until recorded it stays
 * UNKNOWN — the queue never fills it with an estimate. */
const GAP_EVIDENCE: Record<ComponentKey, string> = {
  profitability: 'a recorded payout landed (amount + date), never a vendor claim or in-app balance',
  reliability: 'a recorded payout/withdrawal completed on stated terms',
  risk: 'recorded risk flags checked against current terms (absence of flags is not safety)',
  effort: 'recorded time-to-first-payout or playbook effort for this source',
  hardware: 'recorded device/eligibility requirement for the owner phone/browser',
};

export interface EvidenceGap {
  component: ComponentKey;
  unknownCount: number;
  blockedCount: number;
  closesWith: string;
  /** First titles carrying the gap, ranked order, for assignment. */
  sampleTitles: string[];
}

export function evidenceGapQueue(
  opps: IntelOpportunity[] = intelOpportunities(),
): EvidenceGap[] {
  const ranked = rankIntel(opps);
  return COMPONENT_KEYS
    .map((component) => ({
      component,
      unknownCount: opps.filter((o) => o.components[component].state === 'UNKNOWN').length,
      blockedCount: opps.filter((o) => o.components[component].state === 'BLOCKED').length,
      closesWith: GAP_EVIDENCE[component],
      sampleTitles: ranked
        .filter((o) => o.components[component].state === 'UNKNOWN')
        .slice(0, 3).map((o) => o.title),
    }))
    .sort((a, b) => b.unknownCount - a.unknownCount);
}

/* ---- Scoring depth 3: pairwise rank explanation ----
 * Why A sits above B, in the ruled lexicographic order: the
 * first component that differs decides, and it is named.
 * Equal components fall to the title tie-break rankIntel uses. */
export interface RankExplanation {
  aboveId: string;
  belowId: string;
  decidedBy: ComponentKey | 'TITLE_TIE_BREAK' | 'IDENTICAL';
  detail: string;
}

export function explainRank(a: IntelOpportunity, b: IntelOpportunity): RankExplanation {
  for (const k of COMPONENT_KEYS) {
    const d = ORDER[a.components[k].state] - ORDER[b.components[k].state];
    if (d !== 0) {
      const [above, below] = d < 0 ? [a, b] : [b, a];
      return {
        aboveId: above.id, belowId: below.id, decidedBy: k,
        detail: `${above.title} ranks above ${below.title} on ${k} (${above.components[k].state} vs ${below.components[k].state}) — first differing component in profitability→reliability→risk→effort→hardware order; no single score compared.`,
      };
    }
  }
  if (a.title === b.title) {
    return { aboveId: a.id, belowId: b.id, decidedBy: 'IDENTICAL', detail: 'All five components equal and titles equal — no rank difference exists to explain.' };
  }
  const [above, below] = a.title.localeCompare(b.title) < 0 ? [a, b] : [b, a];
  return {
    aboveId: above.id, belowId: below.id, decidedBy: 'TITLE_TIE_BREAK',
    detail: `All five components equal (${COMPONENT_KEYS.map((k) => `${k} ${a.components[k].state}`).join(' · ')}); title tie-break puts ${above.title} first.`,
  };
}

/* ---- Scoring depth 4: category concentration ----
 * Counts per category with their UNKNOWN-profitability count
 * beside them — concentration is visible before any cap is
 * set, and unknown profitability is never read as earnings. */
export interface CategoryConcentration {
  lane: IntelLane;
  category: string;
  count: number;
  unknownProfitability: number;
  blocked: number;
}

export function categoryConcentration(
  opps: IntelOpportunity[] = intelOpportunities(),
): CategoryConcentration[] {
  const by = new Map<string, CategoryConcentration>();
  for (const o of opps) {
    const key = `${o.lane}:${o.category}`;
    const row = by.get(key) ?? { lane: o.lane, category: o.category, count: 0, unknownProfitability: 0, blocked: 0 };
    row.count += 1;
    if (o.components.profitability.state === 'UNKNOWN') row.unknownProfitability += 1;
    if (o.components.profitability.state === 'BLOCKED') row.blocked += 1;
    by.set(key, row);
  }
  return [...by.values()].sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}

/* ---- Risk-lock depth: which locks bite, per opportunity ----
 * Derived from recorded component states only. Every
 * opportunity carries downside-named + never-never-losing;
 * the rest bite on named conditions. A lock biting means
 * "prepare with this guardrail", never "execute safely". */
export interface LockApplicability {
  id: string;
  title: string;
  bitingLocks: string[];
  reasons: Record<string, string>;
}

export function locksForOpportunity(o: IntelOpportunity): LockApplicability {
  const reasons: Record<string, string> = {
    'downside-named': 'Every presented play names its loss path.',
    'never-never-losing': 'No play is loss-proof; any never-losing claim is a scam flag.',
  };
  if (o.components.profitability.state === 'BLOCKED') {
    reasons['stop-rules'] = 'BLOCKED/CLOSED — stop rule already fired: do not join.';
  } else if (o.components.risk.state === 'WEAK') {
    reasons['stop-rules'] = `Risk WEAK on recorded flags: ${o.components.risk.evidence}`;
  }
  if (o.components.profitability.state === 'UNKNOWN') {
    reasons['verified-only-scaling'] = 'Profitability UNKNOWN — nothing scales until a recorded payout lands.';
  }
  if (o.components.risk.state === 'WEAK' || o.components.reliability.state === 'WEAK') {
    reasons['cap-per-source'] = 'Weak risk/reliability — single-source dependence is a caution flag until owner sets a cap.';
  }
  if (o.lane === 'DEX') {
    reasons['diversification'] = 'DEX briefs diversify across workspaces, never one pool/protocol.';
    reasons['cap-per-source'] ??= 'DEX exposure capped per workspace; owner signs alone, D6 caps.';
  }
  return { id: o.id, title: o.title, bitingLocks: Object.keys(reasons), reasons };
}

export function lockCoverage(opps: IntelOpportunity[] = intelOpportunities()) {
  const per = opps.map(locksForOpportunity);
  return {
    total: opps.length,
    canExecute: INTEL_DEPTH2_CAN_EXECUTE,
    locks: RISK_LOCKS.map((l) => ({
      id: l.id, title: l.title,
      biting: per.filter((p) => p.bitingLocks.includes(l.id)).length,
    })),
    everyOpportunityLocked: per.every((p) => p.bitingLocks.length >= 2),
    note: 'Lock coverage is a guardrail map, not a safety guarantee; UNKNOWN stays UNKNOWN.',
  };
}

/* ---- Strategy depth: play readiness from recorded states ----
 * Each STRATEGY_PLAY is matched to its lane's opportunities
 * and read honestly: BLOCKED rows excluded, UNKNOWN
 * profitability = evidence gap (prepare research, scale
 * nothing), recorded-component rows = ready to PREPARE a
 * brief/card. Readiness never means execute or join. */
export type PlayReadinessState = 'READY_TO_PREPARE' | 'EVIDENCE_GAP' | 'BLOCKED_ONLY' | 'NO_RECORDED_ROWS';

export interface PlayReadiness {
  playId: string;
  title: string;
  lane: IntelLane | 'BOTH';
  state: PlayReadinessState;
  rows: number;
  blockedRows: number;
  unknownProfitabilityRows: number;
  prepareRows: number;
  nextEvidence: string;
  downside: string;
  scaleGate: string;
}

export function playReadiness(opps: IntelOpportunity[] = intelOpportunities()): PlayReadiness[] {
  return STRATEGY_PLAYS.map((play) => {
    const rows = opps.filter((o) => play.lane === 'BOTH' || o.lane === play.lane);
    const blockedRows = rows.filter((o) => o.components.profitability.state === 'BLOCKED').length;
    const unknownProfitabilityRows = rows.filter((o) => o.components.profitability.state === 'UNKNOWN').length;
    const prepareRows = rows.length - blockedRows - unknownProfitabilityRows;
    const state: PlayReadinessState =
      rows.length === 0 ? 'NO_RECORDED_ROWS'
      : prepareRows > 0 ? 'READY_TO_PREPARE'
      : unknownProfitabilityRows > 0 ? 'EVIDENCE_GAP'
      : 'BLOCKED_ONLY';
    return {
      playId: play.id, title: play.title, lane: play.lane, state,
      rows: rows.length, blockedRows, unknownProfitabilityRows, prepareRows,
      nextEvidence: state === 'READY_TO_PREPARE'
        ? 'Prepare owner cards/briefs for recorded-component rows; record first payout before any scaling.'
        : state === 'EVIDENCE_GAP'
          ? `Close the profitability gap first: ${GAP_EVIDENCE.profitability}.`
          : 'No live row to prepare; keep flagged, alert only on recorded change.',
      downside: play.downside, scaleGate: play.scaleGate,
    };
  });
}

export function intelDepth2Summary(opps: IntelOpportunity[] = intelOpportunities()) {
  const gaps = evidenceGapQueue(opps);
  const plays = playReadiness(opps);
  return {
    canExecute: INTEL_DEPTH2_CAN_EXECUTE,
    total: opps.length,
    earning: opps.filter((o) => o.lane === 'EARNING').length,
    dex: opps.filter((o) => o.lane === 'DEX').length,
    distributions: componentDistributions(opps),
    topGap: gaps[0] ?? null,
    categories: categoryConcentration(opps).length,
    lockCoverage: lockCoverage(opps),
    plays: plays.map((p) => ({ playId: p.playId, state: p.state, prepareRows: p.prepareRows, unknownProfitabilityRows: p.unknownProfitabilityRows })),
    note: 'Depth-2 derived view: five components side by side, no single score, UNKNOWN never zero, prepare-only.',
  };
}
