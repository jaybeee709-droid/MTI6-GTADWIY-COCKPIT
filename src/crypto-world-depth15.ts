/* DEX and CEX World depth (Wave15 lane A, 2026-12-16).
 * Cross-axis gap-pattern census over the canonical 58: how gaps
 * co-occur (pattern + pair counts), missing-count partition, and
 * per-category completeness class. Derived only from the Wave11
 * gap census; fetches/prices/scores nothing. A gap stays
 * NOT_RECORDED — never zero cost, never "safe". Execution
 * DISABLED on every workspace; taxonomy law unchanged
 * (crypto = DEX and CEX World, non-crypto money = Earnings). */
import { cryptoGapCensus, type GapAxis } from './crypto-world-gaps';

const AXES: GapAxis[] = ['identity', 'cost', 'risk'];
export type CategoryCompleteness = 'ALL_COMPLETE' | 'MIXED' | 'ALL_GAPPED';

export interface CryptoGapPatternCensus {
  total: number;
  /** Workspaces by number of missing axes; keys 0..3, sums to total. */
  byMissingCount: Record<string, number>;
  /** Exact missing-axis pattern -> count; 'complete' = none missing. */
  byPattern: Record<string, number>;
  /** Pair co-occurrence: workspaces missing both axes of the pair. */
  pairCooccurrence: Record<string, number>;
  /** Categories partitioned by completeness class. */
  categoriesByClass: Record<CategoryCompleteness, number>;
  categoryClasses: { id: string; total: number; withGaps: number; cls: CategoryCompleteness }[];
  executionDisabled: number;
  execution: 'DISABLED';
  note: string;
}

export function cryptoGapPatternCensus(): CryptoGapPatternCensus {
  const g = cryptoGapCensus();
  const byMissingCount: Record<string, number> = { '0': g.complete.length, '1': 0, '2': 0, '3': 0 };
  const byPattern: Record<string, number> = { complete: g.complete.length };
  const pairCooccurrence: Record<string, number> = {
    'identity+cost': 0, 'identity+risk': 0, 'cost+risk': 0,
  };
  for (const row of g.withGaps) {
    byMissingCount[String(row.missing.length)] += 1;
    const key = AXES.filter((a) => row.missing.includes(a)).join('+');
    byPattern[key] = (byPattern[key] ?? 0) + 1;
    for (const pair of Object.keys(pairCooccurrence)) {
      const [a, b] = pair.split('+') as GapAxis[];
      if (row.missing.includes(a) && row.missing.includes(b)) pairCooccurrence[pair] += 1;
    }
  }
  const categoryClasses = g.byCategory.map((c) => ({
    id: c.id, total: c.total, withGaps: c.withGaps,
    cls: (c.withGaps === 0 ? 'ALL_COMPLETE'
      : c.withGaps === c.total ? 'ALL_GAPPED' : 'MIXED') as CategoryCompleteness,
  }));
  const categoriesByClass: Record<CategoryCompleteness, number> = {
    ALL_COMPLETE: 0, MIXED: 0, ALL_GAPPED: 0,
  };
  for (const c of categoryClasses) categoriesByClass[c.cls] += 1;
  return {
    total: g.total, byMissingCount, byPattern, pairCooccurrence,
    categoriesByClass, categoryClasses,
    executionDisabled: g.executionDisabled, execution: 'DISABLED',
    note: 'Patterns describe registry recording gaps only: NOT_RECORDED cost stays UNKNOWN (never zero) and unprofiled risk is never "safe"; no pattern is a score or a ranking.',
  };
}

export function cryptoGapPatternViolations(): string[] {
  const bad: string[] = [];
  const c = cryptoGapPatternCensus();
  const g = cryptoGapCensus();
  if (c.total !== 58) bad.push(`total:${c.total}!=58`);
  const sum = (r: Record<string, number>) => Object.values(r).reduce((n, x) => n + x, 0);
  if (sum(c.byMissingCount) !== 58) bad.push('missing-count-partition!=58');
  if (sum(c.byPattern) !== 58) bad.push('pattern-partition!=58');
  if (c.byMissingCount['0'] !== g.complete.length) bad.push('zero-missing!=complete');
  if (c.byPattern.complete !== g.complete.length) bad.push('complete-pattern!=complete');
  // Weighted missing-count sum must equal total missing axis slots.
  const slots = Object.entries(c.byMissingCount)
    .reduce((n, [k, v]) => n + Number(k) * v, 0);
  const axisSlots = AXES.reduce((n, a) => n + g.byAxis[a].missing, 0);
  if (slots !== axisSlots) bad.push(`missing-slots:${slots}!=${axisSlots}`);
  // Each pair count is bounded by both axes' missing counts, and
  // pattern counts containing an axis must rebuild its missing total.
  for (const [pair, n] of Object.entries(c.pairCooccurrence)) {
    const [a, b] = pair.split('+') as GapAxis[];
    if (n > Math.min(g.byAxis[a].missing, g.byAxis[b].missing))
      bad.push(`pair-${pair}-exceeds-axis-missing`);
  }
  for (const axis of AXES) {
    const rebuilt = Object.entries(c.byPattern)
      .filter(([k]) => k.split('+').includes(axis))
      .reduce((n, [, v]) => n + v, 0);
    if (rebuilt !== g.byAxis[axis].missing) bad.push(`pattern-rebuild-${axis}!=missing`);
  }
  if (sum(c.categoriesByClass) !== c.categoryClasses.length)
    bad.push('category-class-partition');
  if (c.categoryClasses.reduce((n, x) => n + x.total, 0) !== 58)
    bad.push('category-total!=58');
  if (c.categoryClasses.reduce((n, x) => n + x.withGaps, 0) !== g.withGaps.length)
    bad.push('category-gaps!=withGaps');
  for (const x of c.categoryClasses) {
    if (x.cls === 'ALL_COMPLETE' && x.withGaps !== 0) bad.push(`${x.id}:class-mismatch`);
    if (x.cls === 'ALL_GAPPED' && x.withGaps !== x.total) bad.push(`${x.id}:class-mismatch`);
    if (x.cls === 'MIXED' && (x.withGaps === 0 || x.withGaps === x.total))
      bad.push(`${x.id}:class-mismatch`);
  }
  if (c.executionDisabled !== 58 || c.execution !== 'DISABLED')
    bad.push('execution-not-disabled-58');
  if (/\d+(\.\d+)?\s*%|guaranteed|risk score|confidence score|\bbullish\b|\bbearish\b/i
    .test(JSON.stringify(c))) bad.push('forbidden-claim');
  return bad;
}
