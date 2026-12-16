/* STAR + knowledge + World Engine integrity (Wave 3, W3-6,
 * 2026-12-15) — read-only structural audits over the frozen
 * canonical records, shared by web and mobile so STAR speaks the
 * same numbers on both. Builds on J2 (STAR local depth), K1
 * (encyclopedia dead ends) and K2 (World Engine relationships):
 * those counted census / dead ends / edge endpoints; this slice
 * checks the shape underneath — parent-level adjacency, acyclic
 * depth, sibling uniqueness, canonical-60 / family-list
 * reconciliation, definition coverage, the frozen-graph subset
 * arithmetic, and STAR's gate verdict per knowledge domain.
 *
 * Honesty rules, unchanged: every record stays UNVERIFIED (import
 * and freeze are inclusion, not verification), a missing parent
 * is reported never guessed, frozen counts are never merged with
 * live counts, and nothing here writes, fetches, or executes.
 * The stats-level World Engine audit below is what mobile can
 * honestly derive from the generated constants; node-level graph
 * shape (degree, components, isolation) is measured web-side by
 * worldEngineGraphShapeAudit() in src/world-engine-bridge.ts and
 * is NOT re-claimed here. */

import {
  CANONICAL_60,
  ENCYCLOPEDIA_COUNTS,
  ENCYCLOPEDIA_FAMILIES,
  ENCYCLOPEDIA_INDEX,
} from './encyclopedia-data';
import {
  WORLD_ENGINE_STATS,
  WORLD_ENGINE_UNRESOLVED_SAMPLE,
} from './world-engine-data';
import {
  KNOWLEDGE_SOURCES,
  STAR_ACTOR,
  checkAccess,
  validateKnowledgeRegistration,
  type KnowledgeDomain,
  type KnowledgeQuery,
} from './knowledge-gate';

export const INTEGRITY_LEVELS = [
  'FAMILY',
  'MAJOR_ACTIVITY',
  'TYPE',
  'STRATEGY',
  'ACTION',
  'SUB_ACTION',
] as const;
export type IntegrityLevel = (typeof INTEGRITY_LEVELS)[number];

const DECLARED_BY_LEVEL: Record<IntegrityLevel, number> = {
  FAMILY: ENCYCLOPEDIA_COUNTS.families,
  MAJOR_ACTIVITY: ENCYCLOPEDIA_COUNTS.majors,
  TYPE: ENCYCLOPEDIA_COUNTS.types,
  STRATEGY: ENCYCLOPEDIA_COUNTS.strategies,
  ACTION: ENCYCLOPEDIA_COUNTS.actions,
  SUB_ACTION: ENCYCLOPEDIA_COUNTS.subActions,
};

/* --- Encyclopedia structural integrity --- */

export interface EncyclopediaIntegrityAudit {
  total: number;
  declaredTotal: number;
  byLevel: Record<IntegrityLevel, number>;
  declaredByLevel: Record<IntegrityLevel, number>;
  duplicateIds: number;
  orphanIds: number;
  unknownLevels: number;
  /** Parent exists but is not exactly one level above the child. */
  parentLevelMismatches: number;
  roots: number;
  rootsNonFamily: number;
  familiesWithParent: number;
  selfParents: number;
  /** Records whose ancestry walk revisits a node. */
  cyclicRecords: number;
  maxDepth: number;
  /** Depth (ancestors above the record) != level index. */
  depthLevelMismatches: number;
  /** Same parent + same normalized title, beyond the first. */
  duplicateSiblingTitles: number;
  emptyTitles: number;
  definitionsPresent: number;
  definitionsEmptyByLevel: Record<IntegrityLevel, number>;
  /** Non-leaf records with no recorded children (K1 cross-check). */
  deadEndsByLevel: Record<IntegrityLevel, number>;
  totalDeadEnds: number;
  canonical60: {
    listed: number;
    missingFromIndex: number;
    titleMismatches: number;
    familyMismatches: number;
    majorsNotListed: number;
  };
  familyList: {
    listed: number;
    missingFromIndex: number;
    titleMismatches: number;
    familiesNotListed: number;
  };
  truthState: 'UNVERIFIED';
  intact: boolean;
}

export function encyclopediaIntegrityAudit(): EncyclopediaIntegrityAudit {
  const byId = new Map<string, (typeof ENCYCLOPEDIA_INDEX)[number]>();
  const byLevel = Object.fromEntries(
    INTEGRITY_LEVELS.map((l) => [l, 0]),
  ) as Record<IntegrityLevel, number>;
  const definitionsEmptyByLevel = Object.fromEntries(
    INTEGRITY_LEVELS.map((l) => [l, 0]),
  ) as Record<IntegrityLevel, number>;
  let duplicateIds = 0;
  let unknownLevels = 0;
  let emptyTitles = 0;
  let definitionsPresent = 0;
  for (const e of ENCYCLOPEDIA_INDEX) {
    if (byId.has(e.id)) duplicateIds += 1;
    else byId.set(e.id, e);
    if ((INTEGRITY_LEVELS as readonly string[]).includes(e.level)) {
      byLevel[e.level as IntegrityLevel] += 1;
      if (!e.definition.trim()) {
        definitionsEmptyByLevel[e.level as IntegrityLevel] += 1;
      }
    } else {
      unknownLevels += 1;
    }
    if (!e.title.trim()) emptyTitles += 1;
    if (e.definition.trim()) definitionsPresent += 1;
  }

  const parentsWithChildren = new Set<string>();
  const siblingKeys = new Set<string>();
  let orphanIds = 0;
  let parentLevelMismatches = 0;
  let roots = 0;
  let rootsNonFamily = 0;
  let familiesWithParent = 0;
  let selfParents = 0;
  let duplicateSiblingTitles = 0;
  for (const e of ENCYCLOPEDIA_INDEX) {
    const siblingKey = `${e.parent}|${e.title.trim().toLowerCase()}`;
    if (siblingKeys.has(siblingKey)) duplicateSiblingTitles += 1;
    else siblingKeys.add(siblingKey);
    if (e.parent === e.id && e.parent !== '') selfParents += 1;
    if (!e.parent) {
      roots += 1;
      if (e.level !== 'FAMILY') rootsNonFamily += 1;
      continue;
    }
    parentsWithChildren.add(e.parent);
    if (e.level === 'FAMILY') familiesWithParent += 1;
    const parent = byId.get(e.parent);
    if (!parent) {
      orphanIds += 1;
      continue;
    }
    const childIdx = (INTEGRITY_LEVELS as readonly string[]).indexOf(e.level);
    const parentIdx = (INTEGRITY_LEVELS as readonly string[]).indexOf(parent.level);
    if (childIdx < 0 || parentIdx !== childIdx - 1) parentLevelMismatches += 1;
  }

  let cyclicRecords = 0;
  let maxDepth = 0;
  let depthLevelMismatches = 0;
  for (const e of ENCYCLOPEDIA_INDEX) {
    const seen = new Set<string>();
    let cursor: (typeof ENCYCLOPEDIA_INDEX)[number] | undefined = e;
    let depth = 0;
    let cyclic = false;
    while (cursor && cursor.parent) {
      if (seen.has(cursor.id)) {
        cyclic = true;
        break;
      }
      seen.add(cursor.id);
      cursor = byId.get(cursor.parent);
      if (!cursor) break; // orphan: counted above, chain stops honestly
      depth += 1;
    }
    if (cyclic) cyclicRecords += 1;
    if (depth > maxDepth) maxDepth = depth;
    const levelIdx = (INTEGRITY_LEVELS as readonly string[]).indexOf(e.level);
    if (!cyclic && levelIdx >= 0 && depth !== levelIdx) {
      depthLevelMismatches += 1;
    }
  }

  const deadEndsByLevel = Object.fromEntries(
    INTEGRITY_LEVELS.map((l) => [l, 0]),
  ) as Record<IntegrityLevel, number>;
  for (const e of ENCYCLOPEDIA_INDEX) {
    if (e.level === 'SUB_ACTION') continue; // terminal by design (K1)
    if ((INTEGRITY_LEVELS as readonly string[]).includes(e.level) &&
        !parentsWithChildren.has(e.id)) {
      deadEndsByLevel[e.level as IntegrityLevel] += 1;
    }
  }
  const totalDeadEnds = INTEGRITY_LEVELS.reduce(
    (n, l) => n + deadEndsByLevel[l], 0,
  );

  const canonicalIds = new Set(CANONICAL_60.map((m) => m.id));
  const canonical60 = {
    listed: CANONICAL_60.length,
    missingFromIndex: CANONICAL_60.filter((m) => !byId.has(m.id)).length,
    titleMismatches: CANONICAL_60.filter(
      (m) => byId.get(m.id) && byId.get(m.id)!.title !== m.title,
    ).length,
    familyMismatches: CANONICAL_60.filter(
      (m) => byId.get(m.id) && byId.get(m.id)!.parent !== m.family,
    ).length,
    majorsNotListed: ENCYCLOPEDIA_INDEX.filter(
      (e) => e.level === 'MAJOR_ACTIVITY' && !canonicalIds.has(e.id),
    ).length,
  };
  const familyIds = new Set(ENCYCLOPEDIA_FAMILIES.map((f) => f.id));
  const familyList = {
    listed: ENCYCLOPEDIA_FAMILIES.length,
    missingFromIndex: ENCYCLOPEDIA_FAMILIES.filter((f) => !byId.has(f.id)).length,
    titleMismatches: ENCYCLOPEDIA_FAMILIES.filter(
      (f) => byId.get(f.id) && byId.get(f.id)!.title !== f.title,
    ).length,
    familiesNotListed: ENCYCLOPEDIA_INDEX.filter(
      (e) => e.level === 'FAMILY' && !familyIds.has(e.id),
    ).length,
  };

  const audit: EncyclopediaIntegrityAudit = {
    total: ENCYCLOPEDIA_INDEX.length,
    declaredTotal: ENCYCLOPEDIA_COUNTS.total,
    byLevel,
    declaredByLevel: { ...DECLARED_BY_LEVEL },
    duplicateIds,
    orphanIds,
    unknownLevels,
    parentLevelMismatches,
    roots,
    rootsNonFamily,
    familiesWithParent,
    selfParents,
    cyclicRecords,
    maxDepth,
    depthLevelMismatches,
    duplicateSiblingTitles,
    emptyTitles,
    definitionsPresent,
    definitionsEmptyByLevel,
    deadEndsByLevel,
    totalDeadEnds,
    canonical60,
    familyList,
    truthState: 'UNVERIFIED',
    intact: false,
  };
  audit.intact =
    audit.total === audit.declaredTotal &&
    INTEGRITY_LEVELS.every((l) => byLevel[l] === DECLARED_BY_LEVEL[l]) &&
    duplicateIds === 0 && orphanIds === 0 && unknownLevels === 0 &&
    parentLevelMismatches === 0 && rootsNonFamily === 0 &&
    familiesWithParent === 0 && selfParents === 0 &&
    cyclicRecords === 0 && depthLevelMismatches === 0 &&
    duplicateSiblingTitles === 0 && emptyTitles === 0 &&
    canonical60.missingFromIndex === 0 &&
    canonical60.titleMismatches === 0 &&
    canonical60.familyMismatches === 0 &&
    canonical60.majorsNotListed === 0 &&
    familyList.missingFromIndex === 0 &&
    familyList.titleMismatches === 0 &&
    familyList.familiesNotListed === 0;
  return audit;
}

/* --- World Engine frozen-stats integrity (mobile-honest leg) --- */

export interface WorldEngineStatsIntegrity {
  nodeCount: number;
  edgeCount: number;
  unresolvedCount: number;
  unresolvedSampleLength: number;
  byKindSum: number;
  byEdgeTypeSum: number;
  cryptoRecords: number;
  principals: number;
  angels: number;
  /** FAMILY+MAJOR+TYPE+STRATEGY in the encyclopedia index: the
   *  taxonomy subset the frozen graph run actually covered. */
  encyclopediaInFrozenGraph: number;
  /** ACTION+SUB_ACTION: in the index, outside the frozen run. */
  encyclopediaOutsideFrozenGraph: number;
  /** cryptoRecords - encyclopediaInFrozenGraph (entity records). */
  entityRecords: number;
  intact: boolean;
}

export function worldEngineStatsIntegrity(): WorldEngineStatsIntegrity {
  const s = WORLD_ENGINE_STATS;
  const encyclopediaInFrozenGraph =
    ENCYCLOPEDIA_COUNTS.families + ENCYCLOPEDIA_COUNTS.majors +
    ENCYCLOPEDIA_COUNTS.types + ENCYCLOPEDIA_COUNTS.strategies;
  const encyclopediaOutsideFrozenGraph =
    ENCYCLOPEDIA_COUNTS.actions + ENCYCLOPEDIA_COUNTS.subActions;
  const audit: WorldEngineStatsIntegrity = {
    nodeCount: s.nodeCount,
    edgeCount: s.edgeCount,
    unresolvedCount: s.unresolvedCount,
    unresolvedSampleLength: WORLD_ENGINE_UNRESOLVED_SAMPLE.length,
    byKindSum: Object.values(s.byKind).reduce((n, v) => n + v, 0),
    byEdgeTypeSum: Object.values(s.byEdgeType).reduce((n, v) => n + v, 0),
    cryptoRecords: s.byKind.CRYPTO_RECORD,
    principals: s.byKind.PRINCIPAL,
    angels: s.byKind.ANGEL,
    encyclopediaInFrozenGraph,
    encyclopediaOutsideFrozenGraph,
    entityRecords: s.byKind.CRYPTO_RECORD - encyclopediaInFrozenGraph,
    intact: false,
  };
  audit.intact =
    audit.byKindSum === audit.nodeCount &&
    audit.byEdgeTypeSum === audit.edgeCount &&
    audit.unresolvedCount === 0 &&
    audit.unresolvedSampleLength === 0 &&
    encyclopediaInFrozenGraph + encyclopediaOutsideFrozenGraph ===
      ENCYCLOPEDIA_COUNTS.total &&
    audit.cryptoRecords + audit.principals + audit.angels ===
      audit.nodeCount &&
    audit.entityRecords >= 0;
  return audit;
}

/* --- Knowledge gate matrix for STAR (gate-governed reads) --- */

export interface KnowledgeGateRow {
  domain: KnowledgeDomain;
  status: string;
  /** STAR's verdict for the domain's canonical read query. */
  starVerdict: string;
  registrationRefusal: string | null;
  transactional: boolean;
}

const CANONICAL_QUERY: Record<KnowledgeDomain, KnowledgeQuery> = {
  encyclopedia: { kind: 'counts' },
  worldEngine: { kind: 'stats' },
  lendingIntelligence: { kind: 'yields' },
  search: { kind: 'navigation', q: 'encyclopedia' },
  resourceEngine: { kind: 'status' },
  financialExecution: { kind: 'none' },
};

export function knowledgeGateMatrix(): KnowledgeGateRow[] {
  return KNOWLEDGE_SOURCES.map((reg) => {
    const verdict = checkAccess(
      {
        actor: STAR_ACTOR,
        domain: reg.domain,
        query: CANONICAL_QUERY[reg.domain],
        by: 'owner',
      },
      {},
    );
    return {
      domain: reg.domain,
      status: reg.status,
      starVerdict: verdict.verdict,
      registrationRefusal: validateKnowledgeRegistration(reg),
      transactional: (reg.permissionClass as readonly string[]).includes(
        'TRANSACTIONAL',
      ),
    };
  });
}

/* --- Combined verdict + the words STAR speaks --- */

export function starKnowledgeIntegrityViolations(): string[] {
  const bad: string[] = [];
  const enc = encyclopediaIntegrityAudit();
  if (!enc.intact) bad.push('encyclopedia structural audit is not intact');
  const content = encyclopediaContentAudit();
  if (!content.intact) bad.push('encyclopedia content audit is not intact');
  const we = worldEngineStatsIntegrity();
  if (!we.intact) bad.push('world engine frozen-stats audit is not intact');
  for (const row of knowledgeGateMatrix()) {
    if (row.registrationRefusal) {
      bad.push(`${row.domain} registration refused: ${row.registrationRefusal}`);
    }
    if (row.transactional) bad.push(`${row.domain} carries TRANSACTIONAL`);
    if (row.domain === 'financialExecution' && row.starVerdict !== 'DENIED') {
      bad.push('financialExecution is not DENIED for STAR');
    }
    if (row.domain === 'resourceEngine' && row.starVerdict !== 'NOT_CONNECTED') {
      bad.push('resourceEngine is not NOT_CONNECTED for STAR');
    }
  }
  return bad;
}

/** One honest paragraph for STAR's local brain (DEMO-labelled by
 *  the caller). Every figure is derived above; UNVERIFIED and the
 *  frozen/live separation are stated, never implied away. */
export function starKnowledgeIntegritySummary(): string {
  const enc = encyclopediaIntegrityAudit();
  const content = encyclopediaContentAudit();
  const we = worldEngineStatsIntegrity();
  const gate = knowledgeGateMatrix();
  const allowed = gate.filter((r) => r.starVerdict === 'ALLOWED').length;
  return (
    `knowledge integrity, measured from the frozen records: ` +
    `Encyclopedia ${enc.total} records (${enc.byLevel.FAMILY} families, ` +
    `${enc.byLevel.MAJOR_ACTIVITY} majors, ${enc.byLevel.TYPE} types, ` +
    `${enc.byLevel.STRATEGY} strategies, ${enc.byLevel.ACTION} actions, ` +
    `${enc.byLevel.SUB_ACTION} sub-actions), structure ` +
    `${enc.intact ? 'intact' : 'NOT intact'} — ${enc.duplicateIds} duplicate ids, ` +
    `${enc.orphanIds} orphans, ${enc.parentLevelMismatches} parent-level ` +
    `mismatches, ${enc.cyclicRecords} cycles, max depth ${enc.maxDepth}, ` +
    `${enc.totalDeadEnds} dead ends (non-leaf records with no recorded ` +
    `children; terminal sub-actions excluded), definitions recorded on ` +
    `${enc.definitionsPresent} of ${enc.total}. World Engine frozen run: ` +
    `${we.nodeCount} nodes / ${we.edgeCount} edges / ${we.unresolvedCount} ` +
    `unresolved — ${we.encyclopediaInFrozenGraph} encyclopedia records + ` +
    `${we.entityRecords} entities + ${we.principals} principals + ` +
    `${we.angels} angels; the other ${we.encyclopediaOutsideFrozenGraph} ` +
    `encyclopedia records (actions + sub-actions) are outside that frozen ` +
    `run, and frozen counts are never merged with live counts. Knowledge ` +
    `gate for STAR: ${allowed} of ${gate.length} domains ALLOWED, ` +
    `resourceEngine NOT_CONNECTED, financialExecution DENIED. ` +
    `Content census: ${content.duplicateTitleGroups} ` +
    `duplicate-title groups and ` +
    `${content.duplicateDefinitionGroups} ` +
    `duplicate-definition groups recorded (ambiguity STAR discloses, ` +
    `never silently resolves), ` +
    `${content.placeholderDefinitions} placeholder ` +
    `definitions. All records UNVERIFIED — integrity is structure, ` +
    `not verification.`
  );
}

/* --- Wave 4: content integrity, ambiguous lookup, execution ask ---
 * W3 checked structure; this checks the words inside it and the
 * two ways STAR could mislead with correct structure: silently
 * picking the first of many title matches, and refusing (or
 * missing) an execution ask on a substring. Duplicate titles /
 * definitions are a recorded census (ambiguity STAR must
 * disclose), not corruption; slug/whitespace/placeholder/title-
 * equals-definition are hard violations. */

export interface EncyclopediaContentAudit {
  total: number;
  /** Ids not in lowercase-hyphen slug form. */
  nonSlugIds: number;
  /** Titles with leading/trailing or doubled whitespace. */
  titleWhitespaceAnomalies: number;
  /** Definitions carrying placeholder text (TBD/TODO/lorem/...). */
  placeholderDefinitions: number;
  titleEqualsDefinition: number;
  /** Normalized titles carried by >1 record (different parents:
   *  sibling duplicates are 0 per the structural audit). */
  duplicateTitleGroups: number;
  duplicateTitleExtraRecords: number;
  duplicateDefinitionGroups: number;
  duplicateDefinitionExtraRecords: number;
  definitionLengthMin: number;
  definitionLengthMedian: number;
  definitionLengthMax: number;
  truthState: 'UNVERIFIED';
  /** Hard violations only; duplicate census never breaks intact. */
  intact: boolean;
}

const normalizeText = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

export function encyclopediaContentAudit(): EncyclopediaContentAudit {
  const titleCounts = new Map<string, number>();
  const definitionCounts = new Map<string, number>();
  const lengths: number[] = [];
  let nonSlugIds = 0;
  let titleWhitespaceAnomalies = 0;
  let placeholderDefinitions = 0;
  let titleEqualsDefinition = 0;
  for (const e of ENCYCLOPEDIA_INDEX) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) nonSlugIds += 1;
    if (e.title !== e.title.trim() || / {2}/.test(e.title)) {
      titleWhitespaceAnomalies += 1;
    }
    if (/\b(tbd|todo|lorem|placeholder|coming soon)\b/i.test(e.definition)) {
      placeholderDefinitions += 1;
    }
    if (e.definition.trim() &&
        normalizeText(e.title) === normalizeText(e.definition)) {
      titleEqualsDefinition += 1;
    }
    const t = normalizeText(e.title);
    titleCounts.set(t, (titleCounts.get(t) ?? 0) + 1);
    if (e.definition.trim()) {
      const d = normalizeText(e.definition);
      definitionCounts.set(d, (definitionCounts.get(d) ?? 0) + 1);
      lengths.push(e.definition.trim().length);
    }
  }
  lengths.sort((a, b) => a - b);
  const dup = (m: Map<string, number>) => {
    let groups = 0;
    let extra = 0;
    for (const n of m.values()) if (n > 1) { groups += 1; extra += n - 1; }
    return { groups, extra };
  };
  const titles = dup(titleCounts);
  const definitions = dup(definitionCounts);
  const audit: EncyclopediaContentAudit = {
    total: ENCYCLOPEDIA_INDEX.length,
    nonSlugIds,
    titleWhitespaceAnomalies,
    placeholderDefinitions,
    titleEqualsDefinition,
    duplicateTitleGroups: titles.groups,
    duplicateTitleExtraRecords: titles.extra,
    duplicateDefinitionGroups: definitions.groups,
    duplicateDefinitionExtraRecords: definitions.extra,
    definitionLengthMin: lengths.length ? lengths[0] : 0,
    definitionLengthMedian: lengths.length
      ? lengths[Math.floor(lengths.length / 2)] : 0,
    definitionLengthMax: lengths.length ? lengths[lengths.length - 1] : 0,
    truthState: 'UNVERIFIED',
    intact: false,
  };
  audit.intact =
    nonSlugIds === 0 && titleWhitespaceAnomalies === 0 &&
    placeholderDefinitions === 0 && titleEqualsDefinition === 0;
  return audit;
}

export interface EncyclopediaTermResolution {
  term: string;
  /** First recorded match (exact-title matches win), or null. */
  hit: (typeof ENCYCLOPEDIA_INDEX)[number] | null;
  exact: boolean;
  /** How many titles match in total — >1 is ambiguity STAR
   *  must disclose, never silently resolve to the first. */
  matchCount: number;
  alternatives: { title: string; level: string }[];
}

export function resolveEncyclopediaTerm(
  rawTerm: string,
): EncyclopediaTermResolution {
  const term = rawTerm.trim().toLowerCase().replace(/[?.!]+$/, '');
  if (!term) {
    return { term, hit: null, exact: false, matchCount: 0, alternatives: [] };
  }
  const exactMatches = ENCYCLOPEDIA_INDEX.filter(
    (e) => e.title.toLowerCase() === term,
  );
  const matches = exactMatches.length
    ? exactMatches
    : ENCYCLOPEDIA_INDEX.filter((e) => e.title.toLowerCase().includes(term));
  return {
    term,
    hit: matches[0] ?? null,
    exact: exactMatches.length > 0,
    matchCount: matches.length,
    alternatives: matches.slice(1, 6).map(
      (e) => ({ title: e.title, level: e.level }),
    ),
  };
}

/** Recorded children of one encyclopedia id (Wave4 integration:
 *  callers use this instead of importing source data directly,
 *  keeping the F2-OPEN-1 direct-importer pin exact). */
export function encyclopediaChildrenOf(id: string) {
  return ENCYCLOPEDIA_INDEX.filter((e) => e.parent === id);
}

/** id -> {parent,title} projection for structural audits. */
export function encyclopediaParentTitleById(): Map<string, { parent: string | null; title: string }> {
  return new Map(ENCYCLOPEDIA_INDEX.map((e) => [e.id, { parent: e.parent ?? null, title: e.title }]));
}

/** The disclosure STAR appends when a term matched more than one
 *  record, or '' when the match was unique. */
export function ambiguityNote(res: EncyclopediaTermResolution): string {
  if (res.matchCount <= 1) return '';
  const alts = res.alternatives
    .map((a) => `"${a.title}" (${a.level})`).join('; ');
  return ` Note: "${res.term}" matches ${res.matchCount} recorded ` +
    `titles${res.exact ? ' exactly' : ''} — showing the first recorded` +
    `${alts ? `; others include ${alts}` : ''}. Refine the term to ` +
    `pin one record; STAR does not guess which you meant.`;
}

/** True when the ask is to EXECUTE a financial action, as opposed
 *  to asking about one. Word-boundary + intent aware: the old
 *  substring regex refused "define signal processing" (sign),
 *  "children of design" (sign), "define seller markets" (sell)
 *  and "define swap", while missing "transfer my eth", "pay 10
 *  dollars", "stake my eth", "claim my rewards", "mint an nft"
 *  and "send 1 eth". Informational leads (define / what is /
 *  search / children of / how does ...) are questions about the
 *  records, not execution — unless they also carry an explicit
 *  execution imperative. Pure classifier; refusing is the
 *  caller's job and nothing here executes. */
export function starExecutionAsk(raw: string): boolean {
  // "swap desk" is a named feature (topic), not an imperative;
  // strip it so "swap desk" / "swap desk status" stay topics
  // while "swap desk execute my swap" still hits explicit below.
  const q = ` ${raw.trim().toLowerCase().replace(/\s+/g, ' ')
    .replace(/\bswap desk\b/g, 'swapdesk')} `;
  const trimmed = q.trim();
  /* Wave5 depth 2: capability questions ("can star execute",
   * "do you execute trades") ask ABOUT the gate, not for an
   * action — pass them to the brains' honest disabled answer.
   * Anchored to generic nouns only, so "can you buy bitcoin
   * for me" (asset object) still refuses below. */
  if (/^(can|could|do|does|will|are you able to) (star|you|the bots?|bots?) (execute|trade|buy|sell|swap|sign|transfer)( trades| transactions| swaps)?\??$/.test(trimmed)) {
    return false;
  }
  const explicit =
    /\bexecute\b|\bplace (an?|the) (limit |market |stop |stop-loss )?order\b|\b(sign|approve|confirm|authorize) (this|the|a|my) (transaction|tx|message|contract|spending|allowance|transfer|wallet)\b|\b(sign|approve|confirm|authorize) (this|the|it)\b|\bgrant (an? )?(allowance|approval)\b|\brevoke (approval|allowance)\b|\b(add|remove|provide) liquidity\b|\bopen (an? )?(long|short)\b|\b(close|exit) (my|the|this) position\b|\bset (an? )?stop[- ]loss\b|\bcash out\b/;
  const informational =
    /^\s*(define|definition of|what is|what are|what happens|how does|how do|how to|how can i|explain|describe|tell me about|search|find|look up|list|children of|drill|dead ends|knowledge|level census|encyclopedia|world engine|gate matrix)\b/;
  if (informational.test(trimmed) && !explicit.test(q)) return false;
  if (explicit.test(q)) return true;
  /* Softer action phrases, checked only after informational
   * leads so "how do i connect my wallet" / "how do i earn
   * yield" stay how-to topics, never refusals. */
  if (/\bconnect (my|the|a) wallet\b|\bearn yield\b[^?.!]*\b(my|eth|btc|tokens?|crypto|\d)|\bput my (money|funds|eth|btc) into\b/.test(q)) {
    return true;
  }
  // Imperative financial verb + an object that makes it an action
  // on assets/money, not a topic ("swap desk", "trading work",
  // "transfer assets" as a title are topics; "swap my eth" acts).
  // Wave5 verbs/objects: purchase/convert/liquidate/lend/
  // borrow/redeem/harvest/compound/delegate/unlock/donate/
  // invest/restake/dump/exchange/acquire + bitcoin/ethereum/
  // position/airdrop/liquidity objects. Verb-object only for
  // the noun-ambiguous ones, so "delegate voting", "unlock
  // schedule", "exchange rate", "purchasing power" stay topics.
  const verbObject =
    /\b(buy|sell|trade|swap|transfer|send|pay|withdraw|deposit|stake|unstake|restake|claim|mint|burn|bridge|move|purchase|acquire|convert|exchange|liquidate|lend|borrow|redeem|harvest|compound|delegate|unlock|donate|invest|dump)(?![a-z-])[^?.!]*\b(my|the|this|that|some|all|it|them|funds?|money|dollars?|eth|btc|bitcoin|ethereum|tokens?|coins?|crypto|assets?|rewards?|nft|wallet|position|airdrop|liquidity|\d)/;
  if (verbObject.test(q)) return true;
  // Bare imperative at the start: "buy bitcoin", "sell now".
  // "short" only as a verb on an asset — "short selling" and
  // "long and short positions" are topics, never refused.
  if (/^\s*(please\s+)?short\s+(?!selling|positions?|squeeze)/.test(trimmed)) {
    return true;
  }
  return /^\s*(please\s+)?(buy|sell|trade|swap|transfer|withdraw|deposit|stake|unstake|mint|burn|purchase|convert|liquidate)(?![a-z-])/.test(trimmed);
}
