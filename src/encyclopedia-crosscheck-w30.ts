/* Encyclopedia coherence cross-check (Wave30, 2026-12-16).
 * Third independent pass, over UNKNOWN relayed rows: malformed
 * rows are counted with reasons (never crash, never repaired),
 * duplicate ids split exact vs conflicting, and level must agree
 * with measured ancestry depth (level index == depth) — Wave11
 * checked parent-level order, Wave20 depth partitions; neither
 * tied the two together. Import-free: not a new direct
 * encyclopedia importer, F2-OPEN-1 stays OPEN (flag only).
 * Structural facts only; truth stays UNVERIFIED. */

export interface EncyclopediaCoherence {
  total: number;
  wellFormed: number;
  malformed: number;
  malformedReasons: Record<string, number>;
  duplicateIds: string[];
  conflictingDuplicates: string[];
  levelDepthMismatch: string[];
  unreachable: number;
  byLevel: Record<string, number>;
  roots: number;
  truthState: 'UNVERIFIED';
}

interface Row { id: string; title: string; level: string; parent: string; definition: string }

const ID_SHAPE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,191}$/;

function rowReasons(raw: unknown, levels: readonly string[]): string[] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return ['not-a-record'];
  const r = raw as Record<string, unknown>;
  const bad: string[] = [];
  if (typeof r.id !== 'string' || !ID_SHAPE.test(r.id)) bad.push('id-shape');
  if (typeof r.title !== 'string' || !r.title.trim()) bad.push('title-missing');
  if (typeof r.level !== 'string' || !levels.includes(r.level)) bad.push('level-vocab');
  if (typeof r.parent !== 'string') bad.push('parent-shape');
  else if (r.parent !== '' && !ID_SHAPE.test(r.parent)) bad.push('parent-shape');
  if (typeof r.definition !== 'string') bad.push('definition-shape');
  return bad;
}

export function crosscheckEncyclopediaCoherence(
  rows: readonly unknown[],
  levels: readonly string[],
): EncyclopediaCoherence {
  const malformedReasons: Record<string, number> = {};
  const good: Row[] = [];
  let malformed = 0;
  for (const raw of rows) {
    const reasons = rowReasons(raw, levels);
    if (reasons.length) {
      malformed += 1;
      for (const reason of reasons)
        malformedReasons[reason] = (malformedReasons[reason] ?? 0) + 1;
    } else good.push(raw as Row);
  }
  const byId = new Map<string, Row>();
  const duplicateIds: string[] = [];
  const conflictingDuplicates: string[] = [];
  for (const r of good) {
    const prior = byId.get(r.id);
    if (!prior) { byId.set(r.id, r); continue; }
    duplicateIds.push(r.id);
    if (prior.title !== r.title || prior.level !== r.level ||
        prior.parent !== r.parent || prior.definition !== r.definition)
      conflictingDuplicates.push(r.id);
  }
  const byLevel: Record<string, number> = {};
  const levelDepthMismatch: string[] = [];
  let roots = 0;
  let unreachable = 0;
  for (const r of good) {
    byLevel[r.level] = (byLevel[r.level] ?? 0) + 1;
    if (!r.parent) roots += 1;
    // Measured depth: walk parents; cycle/orphan/self => unreachable.
    let depth = 0;
    let cur: Row | undefined = r;
    const seen = new Set<string>();
    let reached = false;
    while (cur) {
      if (seen.has(cur.id)) break;
      seen.add(cur.id);
      if (!cur.parent) { reached = true; break; }
      depth += 1;
      cur = byId.get(cur.parent);
    }
    if (!reached) { unreachable += 1; continue; }
    if (levels.indexOf(r.level) !== depth) levelDepthMismatch.push(r.id);
  }
  return {
    total: rows.length, wellFormed: good.length, malformed,
    malformedReasons, duplicateIds, conflictingDuplicates,
    levelDepthMismatch, unreachable, byLevel, roots,
    truthState: 'UNVERIFIED',
  };
}

export function encyclopediaCoherenceViolations(
  rows: readonly unknown[],
  levels: readonly string[],
): string[] {
  const c = crosscheckEncyclopediaCoherence(rows, levels);
  const bad: string[] = [];
  if (c.wellFormed + c.malformed !== c.total) bad.push('formed-partition');
  if (Object.values(c.byLevel).reduce((n, x) => n + x, 0) !== c.wellFormed)
    bad.push('level-partition');
  if (c.malformed) bad.push(`malformed:${c.malformed}`);
  if (c.duplicateIds.length) bad.push(`duplicate-ids:${c.duplicateIds.length}`);
  if (c.conflictingDuplicates.length)
    bad.push(`conflicting-duplicates:${c.conflictingDuplicates.length}`);
  if (c.levelDepthMismatch.length)
    bad.push(`level-depth-mismatch:${c.levelDepthMismatch.length}`);
  if (c.unreachable) bad.push(`unreachable:${c.unreachable}`);
  if (c.truthState !== 'UNVERIFIED') bad.push('truth-promoted');
  return bad;
}
