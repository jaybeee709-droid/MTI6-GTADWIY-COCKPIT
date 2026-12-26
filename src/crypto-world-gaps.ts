/* DEX and CEX World coverage-gap depth (Wave11 lane A, 2026-12-15).
 *
 * Pure, record-derived gap census over the canonical 58 Crypto
 * World workspaces: which workspaces lack recorded identity
 * anchors, cost classes, or risk dimensions, rolled up by master
 * category. A gap is NOT_RECORDED — never zero, never "no cost",
 * never "no risk". This module fetches nothing, prices nothing,
 * scores nothing; execution stays DISABLED on every workspace.
 * Taxonomy law unchanged: crypto = DEX and CEX World; non-crypto
 * money-making = Earnings and never appears here. */
import { CRYPTO_WORKSPACES } from './crypto-workspaces-data';
import {
  workspaceObservationBrief,
  workspaceDepthCensus,
  type WorkspaceObservationBrief,
} from './crypto-workspace-depth';

export type GapAxis = 'identity' | 'cost' | 'risk';

export interface WorkspaceGap {
  workspaceId: string;
  title: string;
  categoryId: string | null;
  missing: GapAxis[];
  dataState: WorkspaceObservationBrief['dataState'];
  execution: 'DISABLED';
  canExecute: false;
}

export interface CryptoGapCensus {
  total: number;
  /** Per axis: recorded + missing always sums to total. */
  byAxis: Record<GapAxis, { recorded: number; missing: number }>;
  /** Workspaces missing at least one axis, registry order. */
  withGaps: WorkspaceGap[];
  /** Workspaces with every axis recorded, registry order. */
  complete: string[];
  byCategory: { id: string; label: string; total: number; withGaps: number }[];
  executionDisabled: number;
  note: string;
}

function missingAxes(b: WorkspaceObservationBrief): GapAxis[] {
  const missing: GapAxis[] = [];
  if (b.majors.length + b.secondaryMajors.length + b.families.length + b.entityKinds.length === 0)
    missing.push('identity');
  if (b.costClasses.length === 0) missing.push('cost');
  if (b.riskDimensions.length === 0) missing.push('risk');
  return missing;
}

export function cryptoGapCensus(): CryptoGapCensus {
  const briefs = CRYPTO_WORKSPACES.map((w) => workspaceObservationBrief(w.id)!);
  const byAxis: CryptoGapCensus['byAxis'] = {
    identity: { recorded: 0, missing: 0 },
    cost: { recorded: 0, missing: 0 },
    risk: { recorded: 0, missing: 0 },
  };
  const withGaps: WorkspaceGap[] = [];
  const complete: string[] = [];
  for (const b of briefs) {
    const missing = missingAxes(b);
    for (const axis of ['identity', 'cost', 'risk'] as GapAxis[]) {
      if (missing.includes(axis)) byAxis[axis].missing += 1;
      else byAxis[axis].recorded += 1;
    }
    if (missing.length === 0) complete.push(b.workspaceId);
    else withGaps.push({
      workspaceId: b.workspaceId, title: b.title, categoryId: b.categoryId,
      missing, dataState: b.dataState, execution: 'DISABLED', canExecute: false,
    });
  }
  const census = workspaceDepthCensus();
  return {
    total: briefs.length,
    byAxis,
    withGaps,
    complete,
    byCategory: census.byCategory.map((c) => ({
      id: c.id, label: c.label, total: c.count,
      withGaps: withGaps.filter((g) => g.categoryId === c.id).length,
    })),
    executionDisabled: briefs.filter((b) => b.execution === 'DISABLED' && b.canExecute === false).length,
    note: 'Missing means NOT_RECORDED in the registry mirror — costs stay UNKNOWN (never zero), risk stays unprofiled (never "safe"), and no gap is filled by invention.',
  };
}

/** Gap detail for one workspace; null for unknown/malformed id. */
export function workspaceGaps(id: unknown): WorkspaceGap | null {
  if (typeof id !== 'string') return null;
  const b = workspaceObservationBrief(id);
  if (!b) return null;
  return {
    workspaceId: b.workspaceId, title: b.title, categoryId: b.categoryId,
    missing: missingAxes(b), dataState: b.dataState,
    execution: 'DISABLED', canExecute: false,
  };
}

export function cryptoGapViolations(): string[] {
  const bad: string[] = [];
  const g = cryptoGapCensus();
  if (g.total !== 58) bad.push(`total:${g.total}!=58`);
  for (const axis of ['identity', 'cost', 'risk'] as GapAxis[]) {
    if (g.byAxis[axis].recorded + g.byAxis[axis].missing !== g.total)
      bad.push(`${axis}-sum!=total`);
  }
  if (g.withGaps.length + g.complete.length !== g.total) bad.push('gap-partition!=total');
  if (g.byCategory.reduce((n, c) => n + c.total, 0) !== g.total) bad.push('category-total!=58');
  if (g.byCategory.reduce((n, c) => n + c.withGaps, 0) !== g.withGaps.length)
    bad.push('category-gaps!=withGaps');
  if (g.executionDisabled !== 58) bad.push(`execution-disabled:${g.executionDisabled}!=58`);
  const ids = new Set(g.withGaps.map((x) => x.workspaceId));
  if (ids.size !== g.withGaps.length) bad.push('duplicate-gap-rows');
  for (const row of g.withGaps) {
    if (row.missing.length === 0) bad.push(`${row.workspaceId}:gap-row-without-gap`);
    if (row.canExecute !== false || row.execution !== 'DISABLED')
      bad.push(`${row.workspaceId}:execution-not-disabled`);
    if (g.complete.includes(row.workspaceId)) bad.push(`${row.workspaceId}:in-both-partitions`);
  }
  if (workspaceGaps('no-such-workspace') !== null) bad.push('unknown-gap-not-null');
  if (workspaceGaps(null) !== null || workspaceGaps(42) !== null) bad.push('malformed-gap-not-null');
  const text = JSON.stringify(g);
  if (/\d+(\.\d+)?\s*%|guaranteed|risk score|confidence score|\bbullish\b|\bbearish\b/i.test(text))
    bad.push('forbidden-claim');
  return bad;
}
