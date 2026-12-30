/* Encyclopedia depth wave 2 (2026-12-13) — one-call record detail,
 * level browse, and search-with-facets for web + Expo phone/tablet
 * parity, derived read-only from the frozen canonical index
 * (2,784 records: 28 families / 60 majors / 334 types / 404
 * strategies / 1,014 Batch C actions / 944 Sub-Action Option B).
 *
 * This module invents no record, edits no frozen artifact, and
 * promotes nothing: every record stays UNVERIFIED,
 * TAXONOMY_IMPORTED is an import status (not external
 * verification), and the identity anchor stays UNKNOWN until an
 * authoritative source is verified and added with provenance.
 * Gaps (missing definition, no recorded children, unresolved
 * parent) are returned as gaps — never filled from recollection.
 * No score, percentage, return/APY, or execution field exists
 * here; counts are measured from the index. */

import {
  ENCYCLOPEDIA_COUNTS,
  type EncyclopediaIndexEntry,
} from './encyclopedia-data';
import {
  ENCYCLOPEDIA_LEVELS,
  ancestryOf,
  citationOf,
  descendantCensus,
  encyclopediaById,
  encyclopediaChildrenOf,
  encyclopediaHonestyViolations,
  provenanceOf,
  relatedOf,
  searchEncyclopedia,
  searchFacets,
  verificationChecklist,
  type Ancestry,
  type DescendantCensus,
  type EncyclopediaLevel,
  type EncyclopediaSearch,
  type LevelProvenance,
  type RelatedRecords,
  type VerificationChecklistItem,
} from './encyclopedia-explorer';

export interface EncyclopediaRecordDetail {
  entry: EncyclopediaIndexEntry;
  /** Always UNVERIFIED — no derivation here can promote a record. */
  truthState: 'UNVERIFIED';
  importStatus: 'TAXONOMY_IMPORTED';
  identityAnchor: 'UNKNOWN';
  ancestry: Ancestry;
  /** Recorded children, title-sorted; empty is a coverage gap. */
  children: EncyclopediaIndexEntry[];
  childCountByLevel: Record<string, number>;
  descendants: DescendantCensus;
  related: RelatedRecords;
  provenance: LevelProvenance | null;
  checklist: VerificationChecklistItem[];
  /** Citation text states UNVERIFIED in the text itself. */
  citation: string | null;
  /** Concrete recorded gaps, e.g. NO_DEFINITION_RECORDED. */
  gaps: string[];
}

/** Full drill detail for one record, or null for an unknown id
 *  (unknown is reported, never guessed into a nearest match). */
export function encyclopediaRecordDetail(
  id: string,
  relatedLimit = 12,
): EncyclopediaRecordDetail | null {
  const entry = encyclopediaById().get(id);
  if (!entry) return null;
  const children = encyclopediaChildrenOf(id);
  const childCountByLevel: Record<string, number> = {};
  for (const c of children) {
    childCountByLevel[c.level] = (childCountByLevel[c.level] ?? 0) + 1;
  }
  const ancestry = ancestryOf(id);
  const gaps: string[] = [];
  if (!entry.definition.trim()) gaps.push('NO_DEFINITION_RECORDED');
  if (entry.level !== 'SUB_ACTION' && children.length === 0) {
    gaps.push('NO_CHILDREN_RECORDED');
  }
  if (ancestry.unresolvedParent) gaps.push('UNRESOLVED_PARENT');
  if (ancestry.cycle) gaps.push('ANCESTRY_CYCLE');
  if (!provenanceOf(entry)) gaps.push('PROVENANCE_UNKNOWN_FOR_LEVEL');
  return {
    entry,
    truthState: 'UNVERIFIED',
    importStatus: 'TAXONOMY_IMPORTED',
    identityAnchor: 'UNKNOWN',
    ancestry,
    children,
    childCountByLevel,
    descendants: descendantCensus(id),
    related: relatedOf(id, relatedLimit),
    provenance: provenanceOf(entry),
    checklist: verificationChecklist(id),
    citation: citationOf(id),
    gaps,
  };
}

export interface EncyclopediaBrowseRow {
  entry: EncyclopediaIndexEntry;
  childCount: number;
  descendantTotal: number;
  truthState: 'UNVERIFIED';
}

/** Browse one level (optionally only the recorded children of a
 *  parent) in deterministic title order, with measured counts. */
export function browseEncyclopediaLevel(
  level: EncyclopediaLevel,
  opts: { parentId?: string; limit?: number } = {},
): { total: number; shown: number; rows: EncyclopediaBrowseRow[] } {
  const cap = Math.max(1, Math.min(opts.limit ?? 100, 500));
  const pool = opts.parentId
    ? encyclopediaChildrenOf(opts.parentId).filter((e) => e.level === level)
    : [...encyclopediaById().values()]
        .filter((e) => e.level === level)
        .sort((a, b) => a.title.localeCompare(b.title) || a.id.localeCompare(b.id));
  return {
    total: pool.length,
    shown: Math.min(pool.length, cap),
    rows: pool.slice(0, cap).map((entry) => ({
      entry,
      childCount: encyclopediaChildrenOf(entry.id).length,
      descendantTotal: descendantCensus(entry.id).total,
      truthState: 'UNVERIFIED' as const,
    })),
  };
}

export interface EncyclopediaSearchWithFacets {
  search: EncyclopediaSearch;
  /** Per-level match totals from the same search — facets can
   *  never disagree with the result list. */
  facets: Record<EncyclopediaLevel, number>;
  facetTotal: number;
}

export function searchEncyclopediaWithFacets(
  query: string,
  opts: { level?: EncyclopediaLevel | 'ALL'; limit?: number } = {},
): EncyclopediaSearchWithFacets {
  const facets = searchFacets(query);
  return {
    search: searchEncyclopedia(query, opts),
    facets,
    facetTotal: ENCYCLOPEDIA_LEVELS.reduce((n, l) => n + facets[l], 0),
  };
}

/** Census line every surface (web, phone, tablet) renders from
 *  the same measured counts — sub-actions included, so the parts
 *  always sum to the 2,784 total. */
export function encyclopediaCensusLine(): string {
  const c = ENCYCLOPEDIA_COUNTS;
  return (
    `${c.total} records (${c.families} families, ${c.majors} majors, ` +
    `${c.types} types, ${c.strategies} strategies, ${c.actions} actions, ` +
    `${c.subActions} sub-actions). All UNVERIFIED.`
  );
}

/** Honesty guard: non-empty means this depth layer would
 *  misstate the census or promote a record. */
export function encyclopediaDepth2HonestyViolations(): string[] {
  const bad: string[] = [...encyclopediaHonestyViolations()];
  const c = ENCYCLOPEDIA_COUNTS;
  const parts =
    c.families + c.majors + c.types + c.strategies + c.actions + c.subActions;
  if (parts !== c.total) bad.push(`census parts ${parts} != total ${c.total}`);
  if (!encyclopediaCensusLine().includes(`${c.subActions} sub-actions`)) {
    bad.push('census line omits sub-actions');
  }
  const family = browseEncyclopediaLevel('FAMILY', { limit: 1 }).rows[0];
  if (!family) {
    bad.push('no family row to audit');
  } else {
    const detail = encyclopediaRecordDetail(family.entry.id);
    if (!detail) bad.push('family detail missing');
    else {
      if (detail.truthState !== 'UNVERIFIED') bad.push('detail promoted past UNVERIFIED');
      if (detail.identityAnchor !== 'UNKNOWN') bad.push('detail anchor not UNKNOWN');
      // Reconciled Dec 29: current families carry recorded
      // definitions, so the gap must appear exactly when the
      // definition is empty — never invented, never hidden.
      const gapShown = detail.gaps.includes('NO_DEFINITION_RECORDED');
      if (gapShown === Boolean(detail.entry.definition.trim())) {
        bad.push('family definition gap does not match recorded definition');
      }
      if (!(detail.citation ?? '').includes('UNVERIFIED')) {
        bad.push('detail citation does not state UNVERIFIED');
      }
    }
  }
  if (encyclopediaRecordDetail('no-such-record-id') !== null) {
    bad.push('unknown id resolved instead of reported');
  }
  const empty = searchEncyclopediaWithFacets('', { limit: 1 });
  if (empty.facetTotal !== c.total) bad.push('empty-query facets do not sum to census');
  if (empty.search.total !== c.total) bad.push('empty-query search total is not census');
  return bad;
}
