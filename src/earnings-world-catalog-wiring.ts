/* Earnings World catalog wiring (Dec 31 2026, Daniel: add apps/
 * websites anything on the net we can earn from in Earnings World).
 * Aggregates the Dec31 earning sweeps (sweep1 94 + sweep2 108 =
 * 202 + apps 103 + websites 172, deduped) for the EXISTING EarningSourcesPanel inside EarningsWorld —
 * no disconnected card, no duplicate catalog. Apps/websites modules
 * were not present at e5c663d; extra rows can be merged later via
 * mergeEarningCatalogRows (dedupe by normalized name, first wins).
 * Honest: CATALOG/NOT_CONNECTED only, connected/live 0, no fake
 * earnings/balances/amounts, payout terms live in each row's trap
 * note + official site (verify there), D4 pin rule per row,
 * pipeline ceiling PREPARED, profits-only, execution DISABLED,
 * fallback NO_DATA, colour law in panel (green profits only —
 * none claimed here; amber watch/paper; red confirmed only). */
import {
  EARNING_CANONICAL_20, EARNING_SOURCE_SWEEP_20261231,
  EARNING_SWEEP_PROFITS_RULE,
  type EarningCanonicalCategory, type EarningSweepRow,
} from './earning-source-sweep-20261231.ts';
import { EARNING_SOURCE_SWEEP2_20261231 } from './earning-source-sweep2-20261231.ts';
import { EARNING_APPS_SWEEP_20261231 } from './earning-apps-sweep-20261231.ts';
import { EARNING_WEBSITES_SWEEP_20261231 } from './earning-websites-sweep-20261231.ts';

export const EARNINGS_WORLD_CATALOG_EXECUTION = 'DISABLED' as const;
export function earningsWorldCatalogCanExecute(): false { return false; }
export const EARNINGS_WORLD_CATALOG_PIPELINE_CEILING = 'PREPARED' as const;
export const EARNINGS_WORLD_CATALOG_PROFITS_RULE = EARNING_SWEEP_PROFITS_RULE;
export const EARNINGS_WORLD_CATALOG_PAYOUT_LABEL =
  'Payout: no amount promised — terms/minimums in the trap note, verify on the official site before joining.';
export const EARNINGS_WORLD_CATALOG_CATEGORIES = EARNING_CANONICAL_20;
export type EarningsWorldCatalogCategory = EarningCanonicalCategory;
export type EarningsWorldCatalogRow = EarningSweepRow & { sweep: 1 | 2 | 0 };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function mergeEarningCatalogRows(
  base: EarningsWorldCatalogRow[],
  extra: EarningSweepRow[],
): EarningsWorldCatalogRow[] {
  const seen = new Set(base.map((r) => norm(r.name)));
  const out = [...base];
  for (const r of extra) {
    if (seen.has(norm(r.name))) continue;
    seen.add(norm(r.name));
    out.push({ ...r, sweep: 0 });
  }
  return out;
}

export const EARNINGS_WORLD_CATALOG: EarningsWorldCatalogRow[] = mergeEarningCatalogRows(
  mergeEarningCatalogRows([
    ...EARNING_SOURCE_SWEEP_20261231.map((r) => ({ ...r, sweep: 1 as const })),
    ...EARNING_SOURCE_SWEEP2_20261231.map((r) => ({ ...r, sweep: 2 as const })),
  ], EARNING_APPS_SWEEP_20261231),
  EARNING_WEBSITES_SWEEP_20261231,
);

export function earningsWorldCatalogCounts(
  rows: EarningsWorldCatalogRow[] = EARNINGS_WORLD_CATALOG,
) {
  const byCategory: Record<string, number> = {};
  for (const c of EARNING_CANONICAL_20) byCategory[c] = 0;
  const byState: Record<string, number> = {};
  const byPinRule: Record<string, number> = {};
  for (const r of rows) {
    byCategory[r.category] = (byCategory[r.category] ?? 0) + 1;
    byState[r.state] = (byState[r.state] ?? 0) + 1;
    byPinRule[r.pinRule] = (byPinRule[r.pinRule] ?? 0) + 1;
  }
  return {
    total: rows.length,
    sweep1: rows.filter((r) => r.sweep === 1).length,
    sweep2: rows.filter((r) => r.sweep === 2).length,
    categories: EARNING_CANONICAL_20.length,
    byCategory, byState, byPinRule,
    connected: 0, live: 0, execution: 'DISABLED',
    pipelineCeiling: 'PREPARED',
  };
}

export function filterEarningsWorldCatalog(
  rows: EarningsWorldCatalogRow[],
  category: EarningsWorldCatalogCategory | 'ALL',
  query: string,
): EarningsWorldCatalogRow[] {
  const q = norm(query);
  return rows.filter((r) => {
    if (category !== 'ALL' && r.category !== category) return false;
    if (!q) return true;
    return norm(`${r.name} ${r.category} ${r.note} ${r.costClass} ${r.state}`)
      .includes(q);
  });
}

export function earningsWorldCatalogProblems(
  rows: EarningsWorldCatalogRow[] = EARNINGS_WORLD_CATALOG,
): string[] {
  const out: string[] = [];
  const names = new Set<string>();
  for (const r of rows) {
    const n = norm(r.name);
    if (names.has(n)) out.push(`dup-name:${r.name}`);
    names.add(n);
    if (!EARNING_CANONICAL_20.includes(r.category)) out.push(`bad-category:${r.id}`);
    if (!r.sourceUrl.startsWith('https://')) out.push(`url:${r.id}`);
    if (!r.note) out.push(`no-trap-note:${r.id}`);
    if (r.pipelineCeiling !== 'PREPARED') out.push(`ceiling:${r.id}`);
    if (r.canExecute !== false) out.push(`execute:${r.id}`);
    if (r.fallbacks[r.fallbacks.length - 1] !== 'NO_DATA') out.push(`fallback:${r.id}`);
    if (r.state !== 'CATALOG' && r.state !== 'NOT_CONNECTED') out.push(`state:${r.id}`);
  }
  for (const c of EARNING_CANONICAL_20)
    if (!rows.some((r) => r.category === c)) out.push(`unfilled:${c}`);
  return out;
}
