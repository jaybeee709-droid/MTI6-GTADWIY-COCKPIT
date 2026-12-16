/* Encyclopedia integrity depth (Wave15 lane C, 2026-12-16).
 * Tree-shape census over rows passed IN by the caller: children,
 * leaves, root subtree sizes, sibling-title collisions, and
 * definition-length buckets. Import-free of encyclopedia data
 * (only the Wave11 audit types/helper), so F2-OPEN-1 importer
 * pins stay untouched — flag only. Census stays 2,784 and truth
 * stays UNVERIFIED; structure proves nothing about content. */
import {
  auditEncyclopediaRows, type EncyclopediaRowLike,
} from './encyclopedia-integrity-depth';

export interface EncyclopediaTreeCensus {
  total: number;
  roots: number;
  /** Root id -> subtree size (root included); sums to total. */
  rootSubtreeSizes: Record<string, number>;
  leaves: number;
  internal: number;
  leavesByLevel: Record<string, number>;
  maxChildren: number;
  childlessNonLeafLevel: number;
  /** Same normalized title under the same parent (collision rows). */
  siblingTitleCollisions: string[];
  definitionBuckets: { missing: number; short: number; standard: number };
  truthState: 'UNVERIFIED';
  note: string;
}

export function encyclopediaTreeCensus(
  rows: readonly EncyclopediaRowLike[], levels: readonly string[],
): EncyclopediaTreeCensus {
  const children = new Map<string, string[]>();
  const byId = new Map(rows.map((r) => [r.id, r]));
  for (const r of rows) {
    if (r.parent && byId.has(r.parent)) {
      const list = children.get(r.parent) ?? [];
      list.push(r.id);
      children.set(r.parent, list);
    }
  }
  const rootOf = (r: EncyclopediaRowLike): string => {
    let cur = r;
    const seen = new Set<string>();
    while (cur.parent && byId.has(cur.parent) && !seen.has(cur.id)) {
      seen.add(cur.id);
      cur = byId.get(cur.parent)!;
    }
    return cur.id;
  };
  const rootSubtreeSizes: Record<string, number> = {};
  for (const r of rows) {
    const root = rootOf(r);
    rootSubtreeSizes[root] = (rootSubtreeSizes[root] ?? 0) + 1;
  }
  const leavesByLevel: Record<string, number> = {};
  let leaves = 0;
  let maxChildren = 0;
  let childlessNonLeafLevel = 0;
  const lastLevel = levels[levels.length - 1];
  for (const r of rows) {
    const kids = children.get(r.id)?.length ?? 0;
    maxChildren = Math.max(maxChildren, kids);
    if (kids === 0) {
      leaves += 1;
      leavesByLevel[r.level] = (leavesByLevel[r.level] ?? 0) + 1;
      if (r.level !== lastLevel) childlessNonLeafLevel += 1;
    }
  }
  const siblingSeen = new Map<string, string>();
  const siblingTitleCollisions: string[] = [];
  for (const r of rows) {
    const key = `${r.parent}|${r.title.trim().toLowerCase()}`;
    if (siblingSeen.has(key)) siblingTitleCollisions.push(r.id);
    else siblingSeen.set(key, r.id);
  }
  const definitionBuckets = { missing: 0, short: 0, standard: 0 };
  for (const r of rows) {
    const len = r.definition ? r.definition.trim().length : 0;
    if (len === 0) definitionBuckets.missing += 1;
    else if (len < 40) definitionBuckets.short += 1;
    else definitionBuckets.standard += 1;
  }
  return {
    total: rows.length,
    roots: rows.filter((r) => !r.parent).length,
    rootSubtreeSizes, leaves, internal: rows.length - leaves,
    leavesByLevel, maxChildren, childlessNonLeafLevel,
    siblingTitleCollisions, definitionBuckets,
    truthState: 'UNVERIFIED',
    note: 'Tree shape only: a well-formed 2,784-row tree is still UNVERIFIED content — no definition is promoted, verified, or filled by this census.',
  };
}

export function encyclopediaTreeViolations(
  rows: readonly EncyclopediaRowLike[],
  declaredTotal: number,
  levels: readonly string[],
): string[] {
  const bad: string[] = [];
  const a = auditEncyclopediaRows(rows, declaredTotal, levels);
  const t = encyclopediaTreeCensus(rows, levels);
  if (t.total !== 2784) bad.push(`total:${t.total}!=2784`);
  if (t.total !== a.total || t.total !== declaredTotal) bad.push('total!=declared/audit');
  if (t.roots !== 28 || t.roots !== a.roots) bad.push(`roots:${t.roots}!=28`);
  if (Object.keys(t.rootSubtreeSizes).length !== t.roots)
    bad.push('subtree-roots!=roots');
  if (Object.values(t.rootSubtreeSizes).reduce((n, x) => n + x, 0) !== 2784)
    bad.push('subtree-sum!=2784');
  if (t.leaves + t.internal !== 2784) bad.push('leaf-partition!=2784');
  if (Object.values(t.leavesByLevel).reduce((n, x) => n + x, 0) !== t.leaves)
    bad.push('leaves-by-level!=leaves');
  const b = t.definitionBuckets;
  if (b.missing + b.short + b.standard !== 2784) bad.push('definition-buckets!=2784');
  if (b.missing !== a.definitionsMissing) bad.push('definition-missing!=audit');
  if (t.siblingTitleCollisions.length) bad.push(`sibling-title-collisions:${t.siblingTitleCollisions.length}`);
  if (t.truthState !== 'UNVERIFIED' || a.truthState !== 'UNVERIFIED')
    bad.push('truth-promoted');
  return bad;
}
