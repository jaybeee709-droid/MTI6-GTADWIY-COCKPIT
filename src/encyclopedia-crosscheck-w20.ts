/* Encyclopedia cross-check depth (Wave20, 2026-12-15).
 * Independent second pass over rows passed IN by the caller:
 * depth histogram, leaf/internal partition, branching, sibling
 * title collisions, definition-length buckets, unreachable-from-
 * root count. Import-free on purpose: not a new direct
 * encyclopedia importer, so F2-OPEN-1 pins stay untouched
 * (flag only). Structural facts only; truth stays UNVERIFIED. */
import type { EncyclopediaRowLike } from './encyclopedia-integrity-depth';

export interface EncyclopediaCrosscheck {
  total: number;
  roots: number;
  leaves: number;
  internal: number;
  maxDepth: number;
  depthHistogram: Record<string, number>;
  unreachableFromRoot: number;
  siblingTitleCollisions: string[];
  duplicateNormalizedTitles: number;
  definitionBuckets: { missing: number; short: number; medium: number; long: number };
  maxChildren: number;
  truthState: 'UNVERIFIED';
}

const norm = (s: string): string => s.trim().toLowerCase().replace(/\s+/g, ' ');

export function crosscheckEncyclopediaRows(
  rows: readonly EncyclopediaRowLike[],
): EncyclopediaCrosscheck {
  const byId = new Map<string, EncyclopediaRowLike>();
  for (const r of rows) if (!byId.has(r.id)) byId.set(r.id, r);
  const children = new Map<string, number>();
  for (const r of rows) if (r.parent) children.set(r.parent, (children.get(r.parent) ?? 0) + 1);
  let roots = 0; let leaves = 0; let maxChildren = 0;
  const depthHistogram: Record<string, number> = {};
  let maxDepth = 0; let unreachable = 0;
  const siblingSeen = new Map<string, string>();
  const siblingTitleCollisions: string[] = [];
  const titleCounts = new Map<string, number>();
  const definitionBuckets = { missing: 0, short: 0, medium: 0, long: 0 };
  for (const r of rows) {
    if (!r.parent) roots += 1;
    const kids = children.get(r.id) ?? 0;
    if (kids === 0) leaves += 1;
    if (kids > maxChildren) maxChildren = kids;
    // Walk to root; cycle/orphan/self-parent => unreachable, never depth 0.
    let depth = 0; let cur: EncyclopediaRowLike | undefined = r;
    const seen = new Set<string>();
    let reached = false;
    while (cur) {
      if (seen.has(cur.id)) break;
      seen.add(cur.id);
      if (!cur.parent) { reached = true; break; }
      depth += 1;
      cur = byId.get(cur.parent);
    }
    if (reached) {
      depthHistogram[String(depth)] = (depthHistogram[String(depth)] ?? 0) + 1;
      if (depth > maxDepth) maxDepth = depth;
    } else unreachable += 1;
    const t = norm(r.title ?? '');
    if (t) {
      titleCounts.set(t, (titleCounts.get(t) ?? 0) + 1);
      const key = `${r.parent}\u0000${t}`;
      if (siblingSeen.has(key)) siblingTitleCollisions.push(r.id);
      else siblingSeen.set(key, r.id);
    }
    const d = (r.definition ?? '').trim().length;
    if (d === 0) definitionBuckets.missing += 1;
    else if (d < 40) definitionBuckets.short += 1;
    else if (d < 160) definitionBuckets.medium += 1;
    else definitionBuckets.long += 1;
  }
  let duplicateNormalizedTitles = 0;
  for (const n of titleCounts.values()) if (n > 1) duplicateNormalizedTitles += n - 1;
  return {
    total: rows.length, roots, leaves, internal: rows.length - leaves,
    maxDepth, depthHistogram, unreachableFromRoot: unreachable,
    siblingTitleCollisions, duplicateNormalizedTitles,
    definitionBuckets, maxChildren, truthState: 'UNVERIFIED',
  };
}

export function encyclopediaCrosscheckViolations(
  rows: readonly EncyclopediaRowLike[],
  levels: readonly string[],
): string[] {
  const c = crosscheckEncyclopediaRows(rows);
  const bad: string[] = [];
  const histSum = Object.values(c.depthHistogram).reduce((n, x) => n + x, 0);
  if (histSum + c.unreachableFromRoot !== c.total) bad.push('depth-partition');
  if (c.leaves + c.internal !== c.total) bad.push('leaf-partition');
  const bucketSum = Object.values(c.definitionBuckets).reduce((n, x) => n + x, 0);
  if (bucketSum !== c.total) bad.push('definition-partition');
  if (c.maxDepth > Math.max(0, levels.length - 1)) bad.push(`max-depth:${c.maxDepth}`);
  if (c.unreachableFromRoot > 0) bad.push(`unreachable:${c.unreachableFromRoot}`);
  if (c.siblingTitleCollisions.length) bad.push(`sibling-titles:${c.siblingTitleCollisions.length}`);
  if (c.truthState !== 'UNVERIFIED') bad.push('truth-promoted');
  return bad;
}
