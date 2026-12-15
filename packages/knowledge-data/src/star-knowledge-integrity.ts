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
    `All records UNVERIFIED — integrity is structure, not verification.`
  );
}
