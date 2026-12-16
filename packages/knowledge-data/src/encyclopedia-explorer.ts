/* Encyclopedia explorer (2026-12-13) — drill / search / filter /
 * provenance over the frozen canonical index (2,784 records:
 * 28 families / 60 majors / 334 types / 404 strategies /
 * 1,014 Batch C actions / 944 Sub-Action Option B).
 *
 * Read-only derivation: this module invents no record, edits no
 * frozen artifact, and promotes nothing. Every record stays
 * UNVERIFIED — TAXONOMY_IMPORTED is an import status, not external
 * verification, and owner approval is approval for inclusion only.
 * Identity anchors: taxonomy records carry no network-qualified
 * anchor, so the anchor state is UNKNOWN (omit / verify / add with
 * provenance — never filled from recollection). A parent reference
 * that does not resolve is reported as unresolved, never guessed. */

import {
  ENCYCLOPEDIA_COUNTS,
  ENCYCLOPEDIA_INDEX,
  type EncyclopediaIndexEntry,
} from './encyclopedia-data';
import { BATCH_C_SHA256 } from './batch-c-data';
import { SUBACTION_B_SHA256 } from './subaction-b-data';

export const ENCYCLOPEDIA_LEVELS = [
  'FAMILY',
  'MAJOR_ACTIVITY',
  'TYPE',
  'STRATEGY',
  'ACTION',
  'SUB_ACTION',
] as const;
export type EncyclopediaLevel = (typeof ENCYCLOPEDIA_LEVELS)[number];

export interface LevelProvenance {
  level: EncyclopediaLevel;
  /** Frozen source the generated index was built from. */
  sourceFile: string;
  batch: string;
  importNote: string;
  /** Frozen-artifact SHA-256 where one is on record, else null. */
  artifactSha256: string | null;
  truthState: 'UNVERIFIED';
  importStatus: 'TAXONOMY_IMPORTED';
  /** No taxonomy record carries a network-qualified identity anchor. */
  identityAnchor: 'UNKNOWN';
}

export const LEVEL_PROVENANCE: Record<EncyclopediaLevel, LevelProvenance> = {
  FAMILY: {
    level: 'FAMILY',
    sourceFile: 'js/data/encyclopedia-batch-a.js',
    batch: 'BATCH A',
    importNote: 'Imported canonical taxonomy; import is not verification.',
    artifactSha256: null,
    truthState: 'UNVERIFIED',
    importStatus: 'TAXONOMY_IMPORTED',
    identityAnchor: 'UNKNOWN',
  },
  MAJOR_ACTIVITY: {
    level: 'MAJOR_ACTIVITY',
    sourceFile: 'js/data/encyclopedia-canonical-60.js',
    batch: 'CANONICAL 60 BACKBONE',
    importNote: 'The preserved 60-major-activity backbone; import is not verification.',
    artifactSha256: null,
    truthState: 'UNVERIFIED',
    importStatus: 'TAXONOMY_IMPORTED',
    identityAnchor: 'UNKNOWN',
  },
  TYPE: {
    level: 'TYPE',
    sourceFile: 'js/data/encyclopedia-batch-b.js',
    batch: 'BATCH B',
    importNote: 'Imported canonical taxonomy; import is not verification.',
    artifactSha256: null,
    truthState: 'UNVERIFIED',
    importStatus: 'TAXONOMY_IMPORTED',
    identityAnchor: 'UNKNOWN',
  },
  STRATEGY: {
    level: 'STRATEGY',
    sourceFile: 'js/data/encyclopedia-batch-b.js',
    batch: 'BATCH B',
    importNote: 'Imported canonical taxonomy; import is not verification.',
    artifactSha256: null,
    truthState: 'UNVERIFIED',
    importStatus: 'TAXONOMY_IMPORTED',
    identityAnchor: 'UNKNOWN',
  },
  ACTION: {
    level: 'ACTION',
    sourceFile: 'js/data/encyclopedia-batch-c.js',
    batch: 'BATCH C · OWNER FREEZE OPTION A',
    importNote: 'Frozen and imported 2026-11-24; freeze is approval for inclusion, not verification.',
    artifactSha256: BATCH_C_SHA256,
    truthState: 'UNVERIFIED',
    importStatus: 'TAXONOMY_IMPORTED',
    identityAnchor: 'UNKNOWN',
  },
  SUB_ACTION: {
    level: 'SUB_ACTION',
    sourceFile: 'js/data/encyclopedia-subaction-b.js',
    batch: 'SUB-ACTION OPTION B EARNING-CORE',
    importNote: 'Owner authorized/imported 2026-12-12, scaffold-grade; import is not verification.',
    artifactSha256: SUBACTION_B_SHA256,
    truthState: 'UNVERIFIED',
    importStatus: 'TAXONOMY_IMPORTED',
    identityAnchor: 'UNKNOWN',
  },
};

export function provenanceOf(entry: EncyclopediaIndexEntry): LevelProvenance | null {
  return (LEVEL_PROVENANCE as Record<string, LevelProvenance>)[entry.level] ?? null;
}

/* --- Index maps (built once, lazily, from the frozen index) --- */

let byIdCache: Map<string, EncyclopediaIndexEntry> | null = null;
let childrenCache: Map<string, EncyclopediaIndexEntry[]> | null = null;

export function encyclopediaById(): Map<string, EncyclopediaIndexEntry> {
  if (!byIdCache) {
    byIdCache = new Map();
    for (const e of ENCYCLOPEDIA_INDEX) if (!byIdCache.has(e.id)) byIdCache.set(e.id, e);
  }
  return byIdCache;
}

export function encyclopediaChildrenOf(id: string): EncyclopediaIndexEntry[] {
  if (!childrenCache) {
    childrenCache = new Map();
    for (const e of ENCYCLOPEDIA_INDEX) {
      if (!e.parent) continue;
      const list = childrenCache.get(e.parent) ?? [];
      list.push(e);
      childrenCache.set(e.parent, list);
    }
    for (const list of childrenCache.values()) {
      list.sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
    }
  }
  return childrenCache.get(id) ?? [];
}

export interface Ancestry {
  /** Root-first chain ending at the record itself; empty if unknown id. */
  chain: EncyclopediaIndexEntry[];
  /** Recorded parent id that is not in the index, else null. Never guessed. */
  unresolvedParent: string | null;
  cycle: boolean;
}

export function ancestryOf(id: string): Ancestry {
  const byId = encyclopediaById();
  const start = byId.get(id);
  if (!start) return { chain: [], unresolvedParent: null, cycle: false };
  const chain: EncyclopediaIndexEntry[] = [];
  const seen = new Set<string>();
  let unresolvedParent: string | null = null;
  let cycle = false;
  let cur: EncyclopediaIndexEntry | undefined = start;
  while (cur) {
    if (seen.has(cur.id)) {
      cycle = true;
      break;
    }
    seen.add(cur.id);
    chain.unshift(cur);
    if (!cur.parent) break;
    const parent: EncyclopediaIndexEntry | undefined = byId.get(cur.parent);
    if (!parent) {
      unresolvedParent = cur.parent;
      break;
    }
    cur = parent;
  }
  return { chain, unresolvedParent, cycle };
}

export interface DescendantCensus {
  total: number;
  byLevel: Record<string, number>;
}

export function descendantCensus(id: string): DescendantCensus {
  const byLevel: Record<string, number> = {};
  let total = 0;
  const seen = new Set<string>([id]);
  const queue = [...encyclopediaChildrenOf(id)];
  while (queue.length > 0) {
    const e = queue.shift() as EncyclopediaIndexEntry;
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    total += 1;
    byLevel[e.level] = (byLevel[e.level] ?? 0) + 1;
    queue.push(...encyclopediaChildrenOf(e.id));
  }
  return { total, byLevel };
}

/* --- Search / filter --- */

export interface EncyclopediaSearchResult {
  entry: EncyclopediaIndexEntry;
  /** Root-first ancestor titles, excluding the record itself. */
  ancestorTitles: string[];
  childCount: number;
  descendantTotal: number;
  /** Which recorded fields matched: TITLE / DEFINITION / ID / ANCESTOR. */
  matchedIn: string[];
  provenance: LevelProvenance | null;
}

export interface EncyclopediaSearch {
  total: number;
  shown: number;
  results: EncyclopediaSearchResult[];
}

/**
 * Multi-token AND search over recorded fields only (title, definition,
 * id, ancestor titles), optionally filtered to one level. An empty
 * query with a level filter browses that level; an empty query with
 * no filter matches the whole census. Ranking: exact title, title
 * prefix, all tokens in title, then title — deterministic, no score
 * is exposed or stored.
 */
export function searchEncyclopedia(
  query: string,
  opts: { level?: EncyclopediaLevel | 'ALL'; limit?: number } = {},
): EncyclopediaSearch {
  const level = opts.level ?? 'ALL';
  const limit = Math.max(1, Math.min(opts.limit ?? 50, 500));
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const phrase = query.trim().toLowerCase();

  interface Scored {
    entry: EncyclopediaIndexEntry;
    rank: number;
    matchedIn: string[];
    ancestorTitles: string[];
  }
  const scored: Scored[] = [];
  for (const entry of ENCYCLOPEDIA_INDEX) {
    if (level !== 'ALL' && entry.level !== level) continue;
    const ancestorTitles = ancestryOf(entry.id).chain.slice(0, -1).map((a) => a.title);
    if (tokens.length === 0) {
      scored.push({ entry, rank: 4, matchedIn: [], ancestorTitles });
      continue;
    }
    const title = entry.title.toLowerCase();
    const definition = entry.definition.toLowerCase();
    const id = entry.id.toLowerCase();
    const ancestors = ancestorTitles.join(' ').toLowerCase();
    const haystack = `${title} ${definition} ${id} ${ancestors}`;
    if (!tokens.every((t) => haystack.includes(t))) continue;
    const matchedIn: string[] = [];
    if (tokens.some((t) => title.includes(t))) matchedIn.push('TITLE');
    if (tokens.some((t) => definition.includes(t))) matchedIn.push('DEFINITION');
    if (tokens.some((t) => id.includes(t))) matchedIn.push('ID');
    if (tokens.some((t) => ancestors.includes(t))) matchedIn.push('ANCESTOR');
    const rank =
      title === phrase ? 0
      : title.startsWith(phrase) ? 1
      : tokens.every((t) => title.includes(t)) ? 2
      : 3;
    scored.push({ entry, rank, matchedIn, ancestorTitles });
  }
  scored.sort(
    (a, b) =>
      a.rank - b.rank ||
      a.entry.title.localeCompare(b.entry.title) ||
      a.entry.id.localeCompare(b.entry.id),
  );
  const page = scored.slice(0, limit);
  return {
    total: scored.length,
    shown: page.length,
    results: page.map(({ entry, matchedIn, ancestorTitles }) => ({
      entry,
      ancestorTitles,
      childCount: encyclopediaChildrenOf(entry.id).length,
      descendantTotal: descendantCensus(entry.id).total,
      matchedIn,
      provenance: provenanceOf(entry),
    })),
  };
}

/* --- Census audit: computed from the index, gaps shown as gaps --- */

export interface EncyclopediaCensusAudit {
  total: number;
  declaredTotal: number;
  byLevel: Record<string, number>;
  declaredByLevel: Record<EncyclopediaLevel, number>;
  duplicateIds: string[];
  /** Records whose recorded parent is not in the index. */
  orphanIds: string[];
  unknownLevels: string[];
  roots: number;
  emptyDefinitionByLevel: Record<string, number>;
  majorsWithNoDescendants: number;
  strategiesWithNoActions: number;
  actionsWithNoSubActions: number;
  familiesWithNoMajors: number;
  /** Wave7 lane D content-shape evidence (see below). Carried here
   *  so existing census consumers need no new import surface. */
  content: EncyclopediaContentIntegrity;
}

export function encyclopediaCensusAudit(): EncyclopediaCensusAudit {
  const byId = encyclopediaById();
  const byLevel: Record<string, number> = {};
  const emptyDefinitionByLevel: Record<string, number> = {};
  const seen = new Set<string>();
  const duplicateIds: string[] = [];
  const orphanIds: string[] = [];
  const unknownLevels = new Set<string>();
  let roots = 0;
  for (const e of ENCYCLOPEDIA_INDEX) {
    byLevel[e.level] = (byLevel[e.level] ?? 0) + 1;
    if (!(ENCYCLOPEDIA_LEVELS as readonly string[]).includes(e.level)) unknownLevels.add(e.level);
    if (seen.has(e.id)) duplicateIds.push(e.id);
    seen.add(e.id);
    if (!e.parent) roots += 1;
    else if (!byId.has(e.parent)) orphanIds.push(e.id);
    if (!e.definition.trim()) {
      emptyDefinitionByLevel[e.level] = (emptyDefinitionByLevel[e.level] ?? 0) + 1;
    }
  }
  const count = (level: string, pred: (e: EncyclopediaIndexEntry) => boolean) =>
    ENCYCLOPEDIA_INDEX.filter((e) => e.level === level && pred(e)).length;
  return {
    total: ENCYCLOPEDIA_INDEX.length,
    declaredTotal: ENCYCLOPEDIA_COUNTS.total,
    byLevel,
    declaredByLevel: {
      FAMILY: ENCYCLOPEDIA_COUNTS.families,
      MAJOR_ACTIVITY: ENCYCLOPEDIA_COUNTS.majors,
      TYPE: ENCYCLOPEDIA_COUNTS.types,
      STRATEGY: ENCYCLOPEDIA_COUNTS.strategies,
      ACTION: ENCYCLOPEDIA_COUNTS.actions,
      SUB_ACTION: ENCYCLOPEDIA_COUNTS.subActions,
    },
    duplicateIds,
    orphanIds,
    unknownLevels: [...unknownLevels].sort(),
    roots,
    emptyDefinitionByLevel,
    majorsWithNoDescendants: count('MAJOR_ACTIVITY', (e) => descendantCensus(e.id).total === 0),
    strategiesWithNoActions: count(
      'STRATEGY',
      (e) => !encyclopediaChildrenOf(e.id).some((c) => c.level === 'ACTION'),
    ),
    actionsWithNoSubActions: count(
      'ACTION',
      (e) => !encyclopediaChildrenOf(e.id).some((c) => c.level === 'SUB_ACTION'),
    ),
    familiesWithNoMajors: count(
      'FAMILY',
      (e) => !encyclopediaChildrenOf(e.id).some((c) => c.level === 'MAJOR_ACTIVITY'),
    ),
    content: encyclopediaContentIntegrity(),
  };
}

/** Honesty guard: non-empty means the explorer would misstate the census. */
export function encyclopediaHonestyViolations(): string[] {
  const violations: string[] = [];
  const audit = encyclopediaCensusAudit();
  if (audit.total !== audit.declaredTotal) {
    violations.push(`census total ${audit.total} != declared ${audit.declaredTotal}`);
  }
  for (const level of ENCYCLOPEDIA_LEVELS) {
    if ((audit.byLevel[level] ?? 0) !== audit.declaredByLevel[level]) {
      violations.push(
        `${level} count ${audit.byLevel[level] ?? 0} != declared ${audit.declaredByLevel[level]}`,
      );
    }
    const p = LEVEL_PROVENANCE[level];
    if (p.truthState !== 'UNVERIFIED') violations.push(`${level} provenance is not UNVERIFIED`);
    if (p.identityAnchor !== 'UNKNOWN') violations.push(`${level} identity anchor is not UNKNOWN`);
  }
  if (audit.duplicateIds.length > 0) violations.push(`duplicate ids: ${audit.duplicateIds.length}`);
  if (audit.orphanIds.length > 0) violations.push(`orphan records: ${audit.orphanIds.length}`);
  if (audit.unknownLevels.length > 0) {
    violations.push(`unknown levels: ${audit.unknownLevels.join(',')}`);
  }
  return violations;
}

/* --- Depth wave (2026-12-13): siblings / related, verification
 * checklist + queue, search facets, provenance citation.
 * Still read-only derivation over the frozen index: a checklist
 * item marked RECORDED means the frozen record carries that
 * field — it never verifies the record, and the queue is a
 * work list for a future owner-gated verification process, not
 * an authorization to edit a frozen artifact or add records. --- */

export function siblingsOf(id: string, limit = 24): EncyclopediaIndexEntry[] {
  const self = encyclopediaById().get(id);
  if (!self || !self.parent) return [];
  return encyclopediaChildrenOf(self.parent)
    .filter((e) => e.id !== id)
    .slice(0, Math.max(1, Math.min(limit, 200)));
}

export interface RelatedRecords {
  siblings: EncyclopediaIndexEntry[];
  siblingTotal: number;
  /** Same level, shared grandparent, different parent. */
  cousins: EncyclopediaIndexEntry[];
  cousinTotal: number;
}

export function relatedOf(id: string, limit = 12): RelatedRecords {
  const byId = encyclopediaById();
  const self = byId.get(id);
  if (!self) return { siblings: [], siblingTotal: 0, cousins: [], cousinTotal: 0 };
  const cap = Math.max(1, Math.min(limit, 100));
  const siblingsAll = self.parent
    ? encyclopediaChildrenOf(self.parent).filter((e) => e.id !== id)
    : [];
  const parent = self.parent ? byId.get(self.parent) : undefined;
  const cousinsAll: EncyclopediaIndexEntry[] = [];
  if (parent?.parent) {
    for (const aunt of encyclopediaChildrenOf(parent.parent)) {
      if (aunt.id === parent.id) continue;
      for (const c of encyclopediaChildrenOf(aunt.id)) {
        if (c.level === self.level) cousinsAll.push(c);
      }
    }
    cousinsAll.sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
  }
  return {
    siblings: siblingsAll.slice(0, cap),
    siblingTotal: siblingsAll.length,
    cousins: cousinsAll.slice(0, cap),
    cousinTotal: cousinsAll.length,
  };
}

export type ChecklistState = 'RECORDED' | 'MISSING' | 'UNKNOWN';
export interface VerificationChecklistItem {
  key: string;
  label: string;
  state: ChecklistState;
  note: string;
}

const NEXT_LEVEL: Partial<Record<EncyclopediaLevel, EncyclopediaLevel>> = {
  FAMILY: 'MAJOR_ACTIVITY',
  MAJOR_ACTIVITY: 'TYPE',
  TYPE: 'STRATEGY',
  STRATEGY: 'ACTION',
  ACTION: 'SUB_ACTION',
};

export function verificationChecklist(id: string): VerificationChecklistItem[] {
  const entry = encyclopediaById().get(id);
  if (!entry) return [];
  const prov = provenanceOf(entry);
  const ancestry = ancestryOf(id);
  const next = NEXT_LEVEL[entry.level as EncyclopediaLevel];
  const nextCount = next
    ? encyclopediaChildrenOf(id).filter((c) => c.level === next).length +
      (entry.level === 'MAJOR_ACTIVITY'
        ? encyclopediaChildrenOf(id).filter((c) => c.level === 'STRATEGY').length
        : 0)
    : 0;
  return [
    {
      key: 'definition',
      label: 'Definition recorded',
      state: entry.definition.trim() ? 'RECORDED' : 'MISSING',
      note: entry.definition.trim()
        ? 'Carried by the frozen record; presence is not verification.'
        : 'No definition in the frozen record — gap shown, never filled from recollection.',
    },
    {
      key: 'ancestry',
      label: 'Ancestry resolves in the index',
      state: ancestry.unresolvedParent || ancestry.cycle ? 'MISSING' : 'RECORDED',
      note: ancestry.unresolvedParent
        ? `Recorded parent ${ancestry.unresolvedParent} is not in the index — unresolved, not guessed.`
        : ancestry.cycle
          ? 'Parent chain cycles in the frozen index.'
          : `${ancestry.chain.length} record(s) root-first, every parent resolved.`,
    },
    {
      key: 'coverage',
      label: next ? `Next level recorded (${next})` : 'Leaf level (no next level)',
      state: !next ? 'RECORDED' : nextCount > 0 ? 'RECORDED' : 'MISSING',
      note: !next
        ? 'Sub-Action is the deepest imported level.'
        : nextCount > 0
          ? `${nextCount} recorded child record(s) at/below the next level.`
          : 'Nothing recorded beneath this record at the next level — a coverage gap, not proof nothing exists.',
    },
    {
      key: 'provenance',
      label: 'Import provenance recorded',
      state: prov ? 'RECORDED' : 'UNKNOWN',
      note: prov
        ? `${prov.batch} · ${prov.sourceFile}${prov.artifactSha256 ? ` · SHA-256 ${prov.artifactSha256.slice(0, 16)}…` : ' · no frozen-artifact SHA on record (none invented)'}.`
        : 'Level not in the provenance table — not guessed.',
    },
    {
      key: 'identity-anchor',
      label: 'Network-qualified identity anchor',
      state: 'UNKNOWN',
      note: 'No taxonomy record carries one. Omit / verify against an authoritative source / add with provenance; identity alone would not promote truthState.',
    },
    {
      key: 'external-verification',
      label: 'External verification',
      state: 'MISSING',
      note: 'None recorded. TAXONOMY_IMPORTED is an import status; truthState stays UNVERIFIED until a separate owner-gated process.',
    },
  ];
}

export interface VerificationQueueItem {
  entry: EncyclopediaIndexEntry;
  reasons: string[];
  descendantTotal: number;
}

export interface VerificationQueue {
  totalWithGaps: number;
  byReason: Record<string, number>;
  items: VerificationQueueItem[];
}

/** Records with a concrete recorded gap, ordered by how much of
 *  the taxonomy sits beneath them (descendant count, a measured
 *  count — not a score), then drill order, then title. */
export function verificationQueue(limit = 25): VerificationQueue {
  const byReason: Record<string, number> = {};
  const items: VerificationQueueItem[] = [];
  for (const entry of ENCYCLOPEDIA_INDEX) {
    const reasons: string[] = [];
    if (!entry.definition.trim()) reasons.push('NO_DEFINITION_RECORDED');
    const next = NEXT_LEVEL[entry.level as EncyclopediaLevel];
    if (next) {
      const kids = encyclopediaChildrenOf(entry.id);
      const covered =
        kids.some((c) => c.level === next) ||
        (entry.level === 'MAJOR_ACTIVITY' && kids.some((c) => c.level === 'STRATEGY'));
      if (!covered) reasons.push(`NO_${next}_RECORDED_BENEATH`);
    }
    if (reasons.length === 0) continue;
    for (const r of reasons) byReason[r] = (byReason[r] ?? 0) + 1;
    items.push({ entry, reasons, descendantTotal: descendantCensus(entry.id).total });
  }
  const levelRank = (l: string) => {
    const i = (ENCYCLOPEDIA_LEVELS as readonly string[]).indexOf(l);
    return i === -1 ? ENCYCLOPEDIA_LEVELS.length : i;
  };
  items.sort(
    (a, b) =>
      b.descendantTotal - a.descendantTotal ||
      levelRank(a.entry.level) - levelRank(b.entry.level) ||
      a.entry.title.localeCompare(b.entry.title) ||
      a.entry.id.localeCompare(b.entry.id),
  );
  return {
    totalWithGaps: items.length,
    byReason,
    items: items.slice(0, Math.max(1, Math.min(limit, 200))),
  };
}

/** Per-level match counts for a query — measured totals from the
 *  same search, so facets can never disagree with results. */
export function searchFacets(query: string): Record<EncyclopediaLevel, number> {
  const out = {} as Record<EncyclopediaLevel, number>;
  for (const level of ENCYCLOPEDIA_LEVELS) {
    out[level] = searchEncyclopedia(query, { level, limit: 1 }).total;
  }
  return out;
}

/** Copyable provenance citation. States UNVERIFIED in the text
 *  itself so a pasted citation can never read as verification. */
export function citationOf(id: string): string | null {
  const entry = encyclopediaById().get(id);
  if (!entry) return null;
  const prov = provenanceOf(entry);
  const chain = ancestryOf(id).chain.map((a) => a.title).join(' › ');
  return [
    `MTI6 Encyclopedia: ${entry.title} (${entry.level}, id ${entry.id})`,
    chain ? `Ancestry: ${chain}` : '',
    prov
      ? `Source: ${prov.batch} · ${prov.sourceFile}${prov.artifactSha256 ? ` · artifact SHA-256 ${prov.artifactSha256}` : ''}`
      : 'Source: provenance UNKNOWN for this level',
    'Truth state: UNVERIFIED · import status TAXONOMY_IMPORTED (not external verification) · identity anchor UNKNOWN',
  ]
    .filter(Boolean)
    .join('\n');
}

export function encyclopediaDepthHonestyViolations(): string[] {
  const bad: string[] = [];
  const queue = verificationQueue(10);
  if (queue.totalWithGaps <= 0) bad.push('verification-queue-empty-despite-known-gaps');
  // Wave7 lane D: family definitions are carried from frozen Batch A,
  // so no record lacks a definition; a nonzero count is drift.
  if ((queue.byReason.NO_DEFINITION_RECORDED ?? 0) !== 0) {
    bad.push('queue-definition-gap-count-not-zero');
  }
  const family = ENCYCLOPEDIA_INDEX.find((e) => e.level === 'FAMILY');
  if (family) {
    const list = verificationChecklist(family.id);
    const anchor = list.find((i) => i.key === 'identity-anchor');
    const external = list.find((i) => i.key === 'external-verification');
    if (anchor?.state !== 'UNKNOWN') bad.push('checklist-anchor-not-unknown');
    if (external?.state !== 'MISSING') bad.push('checklist-external-verification-claimed');
    const cite = citationOf(family.id) ?? '';
    if (!/UNVERIFIED/.test(cite) || !/not external verification/.test(cite)) {
      bad.push('citation-does-not-state-unverified');
    }
    if (siblingsOf(family.id).length !== 0) bad.push('root-family-has-siblings');
  }
  const facets = searchFacets('');
  const facetTotal = ENCYCLOPEDIA_LEVELS.reduce((n, l) => n + facets[l], 0);
  if (facetTotal !== ENCYCLOPEDIA_COUNTS.total) bad.push('empty-query-facets-do-not-sum-to-census');
  return bad;
}

/* --- K1 dead-end evidence (2026-12-15) ---
 * A dead end is a non-leaf record with no recorded children: the
 * drill stops before the taxonomy's terminal level. SUB_ACTION is
 * terminal by design, so its childlessness is NOT a dead end.
 * Read-only evidence over the frozen index: dead ends are gaps to
 * report (NO_DATA below that record), never records to invent,
 * and this audit promotes nothing past UNVERIFIED. */
export interface DeadEndLevel {
  level: EncyclopediaLevel;
  /** Next drill level, or null for the terminal level. */
  childLevel: EncyclopediaLevel | null;
  total: number;
  withChildren: number;
  /** Non-leaf records with zero recorded children. 0 at terminal. */
  deadEnds: number;
  /** First dead-end ids (capped sample; count above is exact). */
  sampleDeadEndIds: string[];
}

export interface EncyclopediaDeadEnds {
  levels: DeadEndLevel[];
  totalDeadEnds: number;
  /** Terminal-level records: childless by design, not dead ends. */
  terminalRecords: number;
  truthState: 'UNVERIFIED';
}

export function encyclopediaDeadEnds(sampleCap = 5): EncyclopediaDeadEnds {
  const cap = Math.max(0, Math.min(sampleCap, 50));
  const childCount = new Map<string, number>();
  for (const e of ENCYCLOPEDIA_INDEX) {
    if (e.parent) childCount.set(e.parent, (childCount.get(e.parent) ?? 0) + 1);
  }
  const levels: DeadEndLevel[] = ENCYCLOPEDIA_LEVELS.map((level, i) => {
    const childLevel = i + 1 < ENCYCLOPEDIA_LEVELS.length ? ENCYCLOPEDIA_LEVELS[i + 1] : null;
    const rows = ENCYCLOPEDIA_INDEX.filter((e) => e.level === level);
    const dead = childLevel === null
      ? []
      : rows.filter((e) => (childCount.get(e.id) ?? 0) === 0);
    return {
      level,
      childLevel,
      total: rows.length,
      withChildren: rows.length - dead.length,
      deadEnds: dead.length,
      sampleDeadEndIds: dead.slice(0, cap).map((e) => e.id),
    };
  });
  return {
    levels,
    totalDeadEnds: levels.reduce((n, l) => n + l.deadEnds, 0),
    terminalRecords: levels[levels.length - 1].total,
    truthState: 'UNVERIFIED',
  };
}

/* --- Wave7 lane D content integrity (2026-12-15) ---
 * Content-shape evidence the census audit does not carry: duplicate
 * titles and how they are handled, shell families by id, strategies
 * with no Exit & Settle action, and definition coverage. Duplicate
 * titles are cross-branch (same title under different parents, ids
 * always distinct) — they are disambiguated by id + ancestry, never
 * merged or renamed here. A same-parent duplicate title would be a
 * structural defect. Read-only; nothing promotes past UNVERIFIED. */
export interface DuplicateTitleGroup {
  level: string;
  title: string;
  ids: string[];
  parents: string[];
  /** True when every record sits under a different parent. */
  crossBranch: boolean;
}

export interface EncyclopediaContentIntegrity {
  total: number;
  definitionsPresent: number;
  definitionsMissing: number;
  duplicateTitleGroups: DuplicateTitleGroup[];
  duplicateTitleRecords: number;
  sameParentDuplicateTitles: number;
  /** Families with no recorded major beneath them (shells). */
  shellFamilyIds: string[];
  typesWithNoStrategies: number;
  strategiesWithNoExitSettle: number;
  actionsWithSubActions: number;
  truthState: 'UNVERIFIED';
}

export function encyclopediaContentIntegrity(): EncyclopediaContentIntegrity {
  const byLevelTitle = new Map<string, EncyclopediaIndexEntry[]>();
  for (const e of ENCYCLOPEDIA_INDEX) {
    const key = `${e.level}|${e.title.trim().toLowerCase()}`;
    byLevelTitle.set(key, [...(byLevelTitle.get(key) ?? []), e]);
  }
  const duplicateTitleGroups: DuplicateTitleGroup[] = [];
  let sameParentDuplicateTitles = 0;
  for (const rows of byLevelTitle.values()) {
    if (rows.length < 2) continue;
    const parents = rows.map((r) => r.parent);
    const crossBranch = new Set(parents).size === rows.length;
    if (!crossBranch) sameParentDuplicateTitles += 1;
    duplicateTitleGroups.push({
      level: rows[0].level,
      title: rows[0].title,
      ids: rows.map((r) => r.id),
      parents,
      crossBranch,
    });
  }
  duplicateTitleGroups.sort(
    (a, b) => a.level.localeCompare(b.level) || a.title.localeCompare(b.title),
  );
  const childLevels = new Map<string, Set<string>>();
  const actionTitlesByStrategy = new Map<string, string[]>();
  for (const e of ENCYCLOPEDIA_INDEX) {
    if (!e.parent) continue;
    const set = childLevels.get(e.parent) ?? new Set<string>();
    set.add(e.level);
    childLevels.set(e.parent, set);
    if (e.level === 'ACTION') {
      actionTitlesByStrategy.set(
        e.parent,
        [...(actionTitlesByStrategy.get(e.parent) ?? []), e.title],
      );
    }
  }
  const hasChild = (id: string, level: string) =>
    childLevels.get(id)?.has(level) ?? false;
  const definitionsPresent = ENCYCLOPEDIA_INDEX.filter(
    (e) => e.definition.trim(),
  ).length;
  return {
    total: ENCYCLOPEDIA_INDEX.length,
    definitionsPresent,
    definitionsMissing: ENCYCLOPEDIA_INDEX.length - definitionsPresent,
    duplicateTitleGroups,
    duplicateTitleRecords: duplicateTitleGroups.reduce(
      (n, g) => n + g.ids.length,
      0,
    ),
    sameParentDuplicateTitles,
    shellFamilyIds: ENCYCLOPEDIA_INDEX
      .filter((e) => e.level === 'FAMILY' && !hasChild(e.id, 'MAJOR_ACTIVITY'))
      .map((e) => e.id),
    typesWithNoStrategies: ENCYCLOPEDIA_INDEX.filter(
      (e) => e.level === 'TYPE' && !hasChild(e.id, 'STRATEGY'),
    ).length,
    // Exit & Settle is the recorded third action suffix; match the
    // suffix, not any 'settle' inside a strategy name.
    strategiesWithNoExitSettle: ENCYCLOPEDIA_INDEX.filter(
      (e) =>
        e.level === 'STRATEGY' &&
        !(actionTitlesByStrategy.get(e.id) ?? []).some((title) =>
          title.endsWith(' — Exit & Settle'),
        ),
    ).length,
    actionsWithSubActions: ENCYCLOPEDIA_INDEX.filter(
      (e) => e.level === 'ACTION' && hasChild(e.id, 'SUB_ACTION'),
    ).length,
    truthState: 'UNVERIFIED',
  };
}
