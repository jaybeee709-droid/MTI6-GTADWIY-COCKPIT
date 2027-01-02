/* DEX and CEX World workspace depth (Wave7 lane B, 2026-12-15).
 *
 * Pure, record-derived depth over the canonical 58 DEX and CEX World
 * workspaces: an observation brief + checklist per workspace,
 * related-workspace joins, a two-workspace depth comparison, a
 * measured census, and deterministic index search.
 *
 * Sources are ONLY the recorded registry mirror
 * (crypto-workspaces-data), the 8 master categories
 * (crypto-categories), and the recorded CW-1 coverage mapping
 * (workspace-coverage-data). This module fetches nothing, prices
 * nothing, and derives no live figure: a workspace's live state
 * stays whatever its governed panel records (or its honest
 * NOT_CONNECTED / NO_DATA / OWNER_GATED state). Observation and
 * quote-reading only — execution is DISABLED on every workspace,
 * canExecute is false, and no ladder top is EXECUTE.
 *
 * Taxonomy law: crypto = DEX and CEX World. Anything that makes money
 * and is not crypto is Earnings and is never relabeled as a
 * DEX and CEX World workspace here.
 */
import { CRYPTO_WORKSPACES, CRYPTO_WORKSPACE_GROUPS } from './crypto-workspaces-data';
import { CRYPTO_CATEGORIES, categoryForWorkspace } from './crypto-categories';
import { WORKSPACE_COVERAGE } from './workspace-coverage-data';

export const CRYPTO_TAXONOMY = {
  crypto: 'DEX and CEX World',
  nonCryptoMoney: 'Earnings',
  law: 'Crypto = DEX and CEX World; non-crypto money-making = Earnings. Nothing is relabeled across that line.',
} as const;

/** Which world a money surface belongs to, by taxonomy only. */
export function taxonomyWorldFor(kind: 'crypto' | 'non-crypto-money' | 'other'): string {
  if (kind === 'crypto') return CRYPTO_TAXONOMY.crypto;
  if (kind === 'non-crypto-money') return CRYPTO_TAXONOMY.nonCryptoMoney;
  return 'NOT_APPLICABLE';
}

export type ObservationDataState =
  | 'OWNER_GATED' | 'NOT_CONNECTED' | 'RECORDED_ONLY' | 'PANEL_OWNED';

export type CheckState = 'RECORDED' | 'NOT_RECORDED' | 'NOT_DERIVED_HERE' | ObservationDataState;

export interface ObservationCheck {
  id: 'identity' | 'cost' | 'risk' | 'freshness-source' | 'ladder' | 'taxonomy';
  label: string;
  state: CheckState;
  detail: string;
}

export interface WorkspaceObservationBrief {
  workspaceId: string;
  title: string;
  group: string;
  groupLabel: string;
  categoryId: string | null;
  categoryLabel: string | null;
  status: string;
  ladderTop: string;
  gated: boolean;
  frame: string;
  /** Observation only. Never true, on any workspace, ever. */
  canExecute: false;
  execution: 'DISABLED';
  taxonomyWorld: 'DEX and CEX World';
  dataState: ObservationDataState;
  dataStateNote: string;
  majors: string[];
  secondaryMajors: string[];
  families: string[];
  entityKinds: string[];
  costClasses: string[];
  riskDimensions: string[];
  checks: ObservationCheck[];
}

const registryIndex = new Map(CRYPTO_WORKSPACES.map((w, i) => [w.id, i]));
const byId = new Map(CRYPTO_WORKSPACES.map((w) => [w.id, w]));

function dataStateFor(id: string): { state: ObservationDataState; note: string } {
  const w = byId.get(id)!;
  if (w.gated)
    return { state: 'OWNER_GATED', note: 'Owner-gated seat: no canonical activity is recorded and none is invented to fill it.' };
  if (/NO CANONICAL FEED/.test(w.status))
    return { state: 'NOT_CONNECTED', note: 'No canonical feed exists for this workspace; it stays NOT_CONNECTED, never dressed up with unrelated data.' };
  if (id === 'globe' || id === 'encyclopedia')
    return { state: 'RECORDED_ONLY', note: 'Recorded knowledge/structure only; no live figure is claimed from records.' };
  return {
    state: 'PANEL_OWNED',
    note:'Live state is owned by this workspace\u2019s governed panel (real governed data or its honest NOT_CONNECTED / NO_DATA state).',
  };
}

export function workspaceObservationBrief(id: string): WorkspaceObservationBrief | null {
  const w = byId.get(id);
  if (!w) return null;
  const cov = WORKSPACE_COVERAGE[id];
  const cat = categoryForWorkspace(id);
  const { state, note } = dataStateFor(id);
  const majors = cov?.majors ?? [];
  const secondaryMajors = cov?.secondaryMajors ?? [];
  const families = cov?.families ?? [];
  const entityKinds = cov?.entityKinds ?? [];
  const costClasses = cov?.costClasses ?? [];
  const riskDimensions = cov?.riskDimensions ?? [];
  const identityRecorded = majors.length + secondaryMajors.length + families.length + entityKinds.length > 0;

  const checks: ObservationCheck[] = [
    {
      id: 'identity',
      label: 'Identity anchors (recorded backbone)',
      state: identityRecorded ? 'RECORDED' : 'NOT_RECORDED',
      detail: identityRecorded
        ? `${majors.length} primary + ${secondaryMajors.length} secondary majors, ${families.length} families, ${entityKinds.length} entity kinds recorded. Records are UNVERIFIED until externally checked.`
        : 'No backbone major, family, or entity kind is recorded for this workspace; nothing is invented to fill the gap.',
    },
    {
      id: 'cost',
      label: 'Cost classes (recorded codes)',
      state: costClasses.length ? 'RECORDED' : 'NOT_RECORDED',
      detail: costClasses.length
        ? `Codes as recorded: ${costClasses.join(' \u00b7 ')}. Amounts are UNKNOWN until a governed source prices them \u2014 UNKNOWN is never zero.`
        : 'No cost class is recorded; costs are UNKNOWN, never zero.',
    },
    {
      id: 'risk',
      label: 'Risk dimensions (recorded codes)',
      state: riskDimensions.length ? 'RECORDED' : 'NOT_RECORDED',
      detail: riskDimensions.length
        ? `Codes as recorded: ${riskDimensions.join(' \u00b7 ')}. Profiled by dimension, never collapsed into one number.`
        : 'No risk dimension is recorded for this workspace.',
    },
    {
      id: 'freshness-source',
      label: 'Freshness + source of any live figure',
      state: state === 'PANEL_OWNED' ? 'NOT_DERIVED_HERE' : state,
      detail: note,
    },
    {
      id: 'ladder',
      label: 'Action ladder cap',
      state: 'RECORDED',
      detail: `Ladder tops out at ${w.ladderTop}; execution DISABLED. Observation/quote-reading only \u2014 Daniel approves and signs in his own wallet outside this app; nothing here executes.`,
    },
    {
      id: 'taxonomy',
      label: 'Taxonomy placement',
      state: 'RECORDED',
      detail: `DEX and CEX World workspace (${cat?.label ?? 'uncategorized'} category). ${CRYPTO_TAXONOMY.law}`,
    },
  ];

  return {
    workspaceId: w.id,
    title: w.title,
    group: w.group,
    groupLabel: CRYPTO_WORKSPACE_GROUPS.find((g) => g.id === w.group)?.label ?? w.group,
    categoryId: cat?.id ?? null,
    categoryLabel: cat?.label ?? null,
    status: w.status,
    ladderTop: w.ladderTop,
    gated: w.gated,
    frame: w.frame,
    canExecute: false,
    execution: 'DISABLED',
    taxonomyWorld: 'DEX and CEX World',
    dataState: state,
    dataStateNote: note,
    majors, secondaryMajors, families, entityKinds, costClasses, riskDimensions,
    checks,
  };
}

export interface RelatedWorkspace {
  workspaceId: string;
  title: string;
  sameCategory: boolean;
  sharedMajors: string[];
  sharedFamilies: string[];
  sharedEntityKinds: string[];
  reasons: string[];
}

/** Related workspaces by recorded joins only: shared backbone
 *  majors first, then same master category, shared families
 *  (the ALL rollup never counts as a shared family), and shared
 *  entity kinds. Deterministic; registry order breaks ties.
 *  This is a record join, not a live link and not a ranking of
 *  quality. */
export function relatedWorkspaces(id: string, limit = 6): RelatedWorkspace[] {
  const self = byId.get(id);
  if (!self) return [];
  const cov = WORKSPACE_COVERAGE[id];
  const myMajors = new Set([...(cov?.majors ?? []), ...(cov?.secondaryMajors ?? [])]);
  const myFamilies = new Set((cov?.families ?? []).filter((f) => f !== 'ALL'));
  const myKinds = new Set(cov?.entityKinds ?? []);
  const myCategory = categoryForWorkspace(id)?.id ?? null;
  const cap = Math.max(1, Math.min(12, Math.floor(limit) || 6));

  return CRYPTO_WORKSPACES
    .filter((w) => w.id !== id)
    .map((w) => {
      const oc = WORKSPACE_COVERAGE[w.id];
      const sharedMajors = [...(oc?.majors ?? []), ...(oc?.secondaryMajors ?? [])]
        .filter((m) => myMajors.has(m));
      const sharedFamilies = (oc?.families ?? []).filter((f) => f !== 'ALL' && myFamilies.has(f));
      const sharedEntityKinds = (oc?.entityKinds ?? []).filter((k) => myKinds.has(k));
      const sameCategory = myCategory !== null && categoryForWorkspace(w.id)?.id === myCategory;
      const reasons: string[] = [];
      if (sharedMajors.length) reasons.push(`shares ${sharedMajors.length} recorded major(s)`);
      if (sameCategory) reasons.push('same master category');
      if (sharedFamilies.length) reasons.push(`shares ${sharedFamilies.length} recorded famil${sharedFamilies.length === 1 ? 'y' : 'ies'}`);
      if (sharedEntityKinds.length) reasons.push(`shares entity kind(s): ${sharedEntityKinds.join(', ')}`);
      return { workspaceId: w.id, title: w.title, sameCategory, sharedMajors, sharedFamilies, sharedEntityKinds, reasons };
    })
    .filter((r) => r.reasons.length > 0)
    .sort((a, b) =>
      b.sharedMajors.length - a.sharedMajors.length
      || Number(b.sameCategory) - Number(a.sameCategory)
      || b.sharedFamilies.length - a.sharedFamilies.length
      || b.sharedEntityKinds.length - a.sharedEntityKinds.length
      || (registryIndex.get(a.workspaceId) ?? 0) - (registryIndex.get(b.workspaceId) ?? 0))
    .slice(0, cap);
}

export interface WorkspaceDepthComparison {
  aId: string; bId: string;
  sameWorkspace: boolean;
  sameGroup: boolean;
  sameCategory: boolean;
  categoryA: string | null; categoryB: string | null;
  ladderTopA: string; ladderTopB: string;
  dataStateA: ObservationDataState; dataStateB: ObservationDataState;
  execution: 'DISABLED';
  canExecute: false;
  sharedMajors: string[]; onlyAMajors: string[]; onlyBMajors: string[];
  sharedFamilies: string[]; sharedEntityKinds: string[];
  sharedCostClasses: string[]; sharedRiskDimensions: string[];
  note: string;
}

const intersect = (a: string[], b: string[]) => a.filter((x) => b.includes(x));

/** Record-derived depth comparison. Ranks nothing, scores
 *  nothing; both sides stay observation-only. */
export function compareWorkspaceDepth(aId: string, bId: string): WorkspaceDepthComparison | null {
  const a = workspaceObservationBrief(aId);
  const b = workspaceObservationBrief(bId);
  if (!a || !b) return null;
  const aMajors = [...a.majors, ...a.secondaryMajors];
  const bMajors = [...b.majors, ...b.secondaryMajors];
  return {
    aId, bId,
    sameWorkspace: aId === bId,
    sameGroup: a.group === b.group,
    sameCategory: a.categoryId !== null && a.categoryId === b.categoryId,
    categoryA: a.categoryLabel, categoryB: b.categoryLabel,
    ladderTopA: a.ladderTop, ladderTopB: b.ladderTop,
    dataStateA: a.dataState, dataStateB: b.dataState,
    execution: 'DISABLED',
    canExecute: false,
    sharedMajors: intersect(aMajors, bMajors),
    onlyAMajors: aMajors.filter((m) => !bMajors.includes(m)),
    onlyBMajors: bMajors.filter((m) => !aMajors.includes(m)),
    sharedFamilies: intersect(a.families.filter((f) => f !== 'ALL'), b.families.filter((f) => f !== 'ALL')),
    sharedEntityKinds: intersect(a.entityKinds, b.entityKinds),
    sharedCostClasses: intersect(a.costClasses, b.costClasses),
    sharedRiskDimensions: intersect(a.riskDimensions, b.riskDimensions),
    note: 'Comparison reads recorded registry coverage only \u2014 it ranks nothing, scores nothing, and neither side can execute.',
  };
}

export interface WorkspaceDepthCensus {
  total: number;
  byGroup: { id: string; label: string; count: number }[];
  byCategory: { id: string; label: string; count: number }[];
  byStatus: Record<string, number>;
  byLadderTop: Record<string, number>;
  byDataState: Record<ObservationDataState, number>;
  gated: number;
  noCanonicalFeed: number;
  withRecordedMajors: number;
  withoutRecordedMajors: string[];
  withCostClasses: number;
  withRiskDimensions: number;
  executionDisabled: number;
}

/** Measured census over the 58 \u2014 every number derived from the
 *  records above, kept distinct, never collapsed into one
 *  "live" claim. */
export function workspaceDepthCensus(): WorkspaceDepthCensus {
  const briefs = CRYPTO_WORKSPACES.map((w) => workspaceObservationBrief(w.id)!);
  const tally = (keys: string[]) => keys.reduce<Record<string, number>>((acc, k) => {
    acc[k] = (acc[k] ?? 0) + 1;
    return acc;
  }, {});
  const byDataState: Record<ObservationDataState, number> = {
    OWNER_GATED: 0, NOT_CONNECTED: 0, RECORDED_ONLY: 0, PANEL_OWNED: 0,
  };
  for (const b of briefs) byDataState[b.dataState] += 1;
  return {
    total: briefs.length,
    byGroup: CRYPTO_WORKSPACE_GROUPS.map((g) => ({
      id: g.id, label: g.label,
      count: briefs.filter((b) => b.group === g.id).length,
    })),
    byCategory: CRYPTO_CATEGORIES.map((c) => ({
      id: c.id, label: c.label, count: c.workspaceIds.length,
    })),
    byStatus: tally(briefs.map((b) => b.status)),
    byLadderTop: tally(briefs.map((b) => b.ladderTop)),
    byDataState,
    gated: briefs.filter((b) => b.gated).length,
    noCanonicalFeed: briefs.filter((b) => /NO CANONICAL FEED/.test(b.status)).length,
    withRecordedMajors: briefs.filter((b) => b.majors.length + b.secondaryMajors.length > 0).length,
    withoutRecordedMajors: briefs
      .filter((b) => b.majors.length + b.secondaryMajors.length === 0)
      .map((b) => b.workspaceId),
    withCostClasses: briefs.filter((b) => b.costClasses.length > 0).length,
    withRiskDimensions: briefs.filter((b) => b.riskDimensions.length > 0).length,
    executionDisabled: briefs.filter((b) => b.execution === 'DISABLED' && b.canExecute === false).length,
  };
}

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Deterministic index search over recorded fields only (id,
 *  title, group, category, majors, families, entity kinds).
 *  Every query token must match; title hits rank first, registry
 *  order breaks ties. Empty query = all 58 in registry order;
 *  no match = empty, never padded. */
export function searchCryptoWorkspaces(query: string): string[] {
  // Malformed (non-string) query is not an empty query: empty means
  // "show all 58", malformed means no search ran — return [], never
  // pad a broken caller with the full registry (Wave11 lane A).
  if (typeof query !== 'string') return [];
  const tokens = normalize(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return CRYPTO_WORKSPACES.map((w) => w.id);
  const scored: { id: string; rank: number; idx: number }[] = [];
  for (const w of CRYPTO_WORKSPACES) {
    const brief = workspaceObservationBrief(w.id)!;
    const haystack = normalize([
      w.id, w.title, brief.groupLabel, brief.categoryLabel ?? '', w.status, w.ladderTop,
      ...brief.majors, ...brief.secondaryMajors, ...brief.families, ...brief.entityKinds,
    ].join(' '));
    if (!tokens.every((t) => haystack.includes(t))) continue;
    const title = normalize(w.title);
    const rank = title.startsWith(tokens.join(' ')) ? 0
      : tokens.every((t) => title.includes(t)) ? 1
      : tokens.every((t) => normalize(w.id).includes(t)) ? 2 : 3;
    scored.push({ id: w.id, rank, idx: registryIndex.get(w.id) ?? 0 });
  }
  return scored.sort((a, b) => a.rank - b.rank || a.idx - b.idx).map((s) => s.id);
}

export function cryptoWorkspaceDepthViolations(): string[] {
  const bad: string[] = [];
  const census = workspaceDepthCensus();
  if (census.total !== 58) bad.push(`total:${census.total}!=58`);
  if (census.byGroup.reduce((n, g) => n + g.count, 0) !== 58) bad.push('group-sum!=58');
  if (census.byCategory.reduce((n, c) => n + c.count, 0) !== 58) bad.push('category-sum!=58');
  if (census.executionDisabled !== 58) bad.push(`execution-disabled:${census.executionDisabled}!=58`);
  if (taxonomyWorldFor('crypto') !== 'DEX and CEX World') bad.push('taxonomy-crypto');
  if (taxonomyWorldFor('non-crypto-money') !== 'Earnings') bad.push('taxonomy-earnings');
  for (const w of CRYPTO_WORKSPACES) {
    const brief = workspaceObservationBrief(w.id);
    if (!brief) { bad.push(`${w.id}:no-brief`); continue; }
    if (brief.canExecute !== false || brief.execution !== 'DISABLED') bad.push(`${w.id}:execution-not-disabled`);
    if (brief.ladderTop === 'EXECUTE') bad.push(`${w.id}:ladder-execute`);
    if (brief.taxonomyWorld !== 'DEX and CEX World') bad.push(`${w.id}:taxonomy`);
    if (!brief.categoryId) bad.push(`${w.id}:uncategorized`);
    if (brief.checks.length !== 6) bad.push(`${w.id}:checks-${brief.checks.length}`);
    if (w.gated && brief.dataState !== 'OWNER_GATED') bad.push(`${w.id}:gated-state`);
    if (/NO CANONICAL FEED/.test(w.status) && brief.dataState !== 'NOT_CONNECTED')
      bad.push(`${w.id}:no-feed-state`);
    const text = JSON.stringify(brief);
    if (/\d+(\.\d+)?\s*%|guaranteed|win ?rate|confidence score|risk score|risk grade|\bbullish\b|\bbearish\b/i.test(text))
      bad.push(`${w.id}:forbidden-claim`);
    const related = relatedWorkspaces(w.id);
    if (related.length === 0) bad.push(`${w.id}:no-related`);
    if (related.some((r) => r.workspaceId === w.id)) bad.push(`${w.id}:related-self`);
    if (new Set(related.map((r) => r.workspaceId)).size !== related.length)
      bad.push(`${w.id}:related-duplicate`);
    if (related.some((r) => !byId.has(r.workspaceId) || r.reasons.length === 0))
      bad.push(`${w.id}:related-invalid`);
  }
  if (workspaceObservationBrief('no-such-workspace') !== null) bad.push('unknown-brief-not-null');
  if (compareWorkspaceDepth('staking', 'no-such-workspace') !== null) bad.push('unknown-compare-not-null');
  if (searchCryptoWorkspaces('').length !== 58) bad.push('empty-search!=58');
  if (searchCryptoWorkspaces('zzzz-no-match').length !== 0) bad.push('no-match-search-padded');
  return bad;
}
