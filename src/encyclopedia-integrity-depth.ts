/* Encyclopedia structural integrity depth (Wave11 lane C).
 * Independent recount/audit over rows passed IN by the caller:
 * census vs declared, duplicate ids, orphans, self-parents,
 * ancestry cycles, parent-level order, roots, empty
 * titles/definitions. Deliberately import-free: NOT a new direct
 * encyclopedia importer, so F2-OPEN-1 importer pins stay
 * untouched (flag only). Truth stays UNVERIFIED. */

export interface EncyclopediaRowLike {
  id: string; title: string; level: string; parent: string; definition: string;
}

export interface EncyclopediaStructuralAudit {
  total: number; declaredTotal: number; byLevel: Record<string, number>;
  roots: number; duplicateIds: string[]; orphanIds: string[];
  selfParentIds: string[]; cycleIds: string[];
  parentLevelViolations: string[]; unknownLevels: string[];
  emptyTitles: string[]; definitionsPresent: number;
  definitionsMissing: number; truthState: 'UNVERIFIED';
}

export function auditEncyclopediaRows(
  rows: readonly EncyclopediaRowLike[],
  declaredTotal: number,
  levels: readonly string[],
): EncyclopediaStructuralAudit {
  /* Wave30: non-record relayed rows become empty rows so every
   * partition still sums to total and nothing crashes. */
  const safeRows: EncyclopediaRowLike[] = rows.map((r) =>
    r && typeof r === 'object'
      ? r
      : { id: '', title: '', level: '', parent: '', definition: '' });
  const byId = new Map<string, EncyclopediaRowLike>();
  const duplicateIds: string[] = [];
  for (const r of safeRows) {
    if (byId.has(r.id)) duplicateIds.push(r.id);
    else byId.set(r.id, r);
  }
  const byLevel: Record<string, number> = {};
  const orphanIds: string[] = [];
  const selfParentIds: string[] = [];
  const parentLevelViolations: string[] = [];
  const unknownLevels: string[] = [];
  const emptyTitles: string[] = [];
  let roots = 0;
  let definitionsPresent = 0;
  for (const r of safeRows) {
    /* Wave30: relayed rows may be malformed at runtime despite
     * the type — count them, never crash the audit on .trim(). */
    const level = typeof r?.level === 'string' ? r.level : '';
    byLevel[level] = (byLevel[level] ?? 0) + 1;
    if (!levels.includes(level)) unknownLevels.push(r.id);
    if (typeof r?.title !== 'string' || !r.title.trim()) emptyTitles.push(r.id);
    if (typeof r?.definition === 'string' && r.definition.trim()) definitionsPresent += 1;
    if (!r.parent) {
      roots += 1;
      if (r.level !== levels[0]) parentLevelViolations.push(r.id);
      continue;
    }
    if (r.parent === r.id) { selfParentIds.push(r.id); continue; }
    const parent = byId.get(r.parent);
    if (!parent) { orphanIds.push(r.id); continue; }
    const li = levels.indexOf(level);
    const pi = levels.indexOf(parent.level);
    if (li >= 0 && pi >= 0 && pi !== li - 1) parentLevelViolations.push(r.id);
  }
  const cycleIds: string[] = [];
  for (const r of safeRows) {
    const seen = new Set<string>();
    let cur: EncyclopediaRowLike | undefined = r;
    let cyclic = false;
    while (cur && cur.parent) {
      if (seen.has(cur.id)) { cyclic = true; break; }
      seen.add(cur.id);
      if (seen.size > safeRows.length) { cyclic = true; break; }
      cur = byId.get(cur.parent);
    }
    if (cyclic) cycleIds.push(r.id);
  }
  return {
    total: rows.length, declaredTotal, byLevel, roots, duplicateIds,
    orphanIds, selfParentIds, cycleIds, parentLevelViolations,
    unknownLevels, emptyTitles, definitionsPresent,
    definitionsMissing: rows.length - definitionsPresent,
    truthState: 'UNVERIFIED',
  };
}

export function encyclopediaStructuralViolations(
  rows: readonly EncyclopediaRowLike[],
  declaredTotal: number,
  levels: readonly string[],
): string[] {
  const a = auditEncyclopediaRows(rows, declaredTotal, levels);
  const bad: string[] = [];
  if (a.total !== 2784) bad.push(`total:${a.total}!=2784`);
  if (a.total !== a.declaredTotal) bad.push(`total:${a.total}!=declared:${a.declaredTotal}`);
  if (Object.values(a.byLevel).reduce((n, c) => n + c, 0) !== a.total) bad.push('level-sum!=total');
  if (a.roots !== 28) bad.push(`roots:${a.roots}!=28`);
  if (a.duplicateIds.length) bad.push(`duplicate-ids:${a.duplicateIds.length}`);
  if (a.orphanIds.length) bad.push(`orphans:${a.orphanIds.length}`);
  if (a.selfParentIds.length) bad.push(`self-parents:${a.selfParentIds.length}`);
  if (a.cycleIds.length) bad.push(`cycles:${a.cycleIds.length}`);
  if (a.parentLevelViolations.length) bad.push(`parent-level:${a.parentLevelViolations.length}`);
  if (a.unknownLevels.length) bad.push(`unknown-levels:${a.unknownLevels.length}`);
  if (a.emptyTitles.length) bad.push(`empty-titles:${a.emptyTitles.length}`);
  if (a.definitionsPresent + a.definitionsMissing !== a.total) bad.push('definitions-partition');
  if (a.truthState !== 'UNVERIFIED') bad.push('truth-promoted');
  return bad;
}
