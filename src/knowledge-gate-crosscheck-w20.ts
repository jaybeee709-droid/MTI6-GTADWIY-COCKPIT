/* Knowledge gate cross-check depth (Wave20, 2026-12-15).
 * Second, independent pass over gate-matrix cells + census
 * flags passed IN: duplicate/missing actor x domain combos,
 * per-actor verdict histograms, any ALLOWED financialExecution
 * or settings cell, flag honesty. F2-OPEN-1 and Manasseh/Dan
 * are flags only — reported as-is, never ruled or closed here.
 * Execution stays DISABLED. Pure; no gate call, no storage. */

export interface GateCellLike { actor: string; domain: string; verdict: string; axis?: string | null }
export interface GateFlagsLike {
  f2Open1: { id: string; status: string };
  manassehFlag: { aliasResolvesTo: string; status: string; note: string };
  execution: string;
}
export interface GateCrosscheck {
  cells: number; actors: number; domains: number;
  duplicateCells: string[]; missingCells: string[];
  allowedFinancial: string[]; allowedSettings: string[];
  perActor: Record<string, Record<string, number>>;
  verdicts: Record<string, number>;
  execution: 'DISABLED';
}

export function crosscheckGateCells(
  cells: readonly GateCellLike[],
  actors: readonly string[],
  domains: readonly string[],
): GateCrosscheck {
  const seen = new Set<string>(); const duplicateCells: string[] = [];
  const perActor: Record<string, Record<string, number>> = {};
  const verdicts: Record<string, number> = {};
  const allowedFinancial: string[] = []; const allowedSettings: string[] = [];
  for (const c of cells) {
    const key = `${c.actor}\u0000${c.domain}`;
    if (seen.has(key)) duplicateCells.push(`${c.actor}/${c.domain}`);
    seen.add(key);
    perActor[c.actor] = perActor[c.actor] ?? {};
    perActor[c.actor][c.verdict] = (perActor[c.actor][c.verdict] ?? 0) + 1;
    verdicts[c.verdict] = (verdicts[c.verdict] ?? 0) + 1;
    if (c.domain === 'financialExecution' && c.verdict === 'ALLOWED') allowedFinancial.push(c.actor);
    if (c.domain === 'settings' && c.verdict === 'ALLOWED') allowedSettings.push(c.actor);
  }
  const missingCells: string[] = [];
  for (const a of actors) for (const d of domains)
    if (!seen.has(`${a}\u0000${d}`)) missingCells.push(`${a}/${d}`);
  return {
    cells: cells.length, actors: actors.length, domains: domains.length,
    duplicateCells, missingCells, allowedFinancial, allowedSettings,
    perActor, verdicts, execution: 'DISABLED',
  };
}

export function gateCrosscheckViolations(
  cells: readonly GateCellLike[],
  actors: readonly string[],
  domains: readonly string[],
  flags: GateFlagsLike,
): string[] {
  const c = crosscheckGateCells(cells, actors, domains);
  const bad: string[] = [];
  if (c.duplicateCells.length) bad.push(`duplicate-cells:${c.duplicateCells.length}`);
  if (c.missingCells.length) bad.push(`missing-cells:${c.missingCells.length}`);
  if (c.cells !== actors.length * domains.length) bad.push('cells!=actors*domains');
  if (c.allowedFinancial.length) bad.push(`financial-allowed:${c.allowedFinancial.join(',')}`);
  if (c.allowedSettings.length) bad.push(`settings-allowed:${c.allowedSettings.join(',')}`);
  for (const a of actors) {
    const sum = Object.values(c.perActor[a] ?? {}).reduce((n, x) => n + x, 0);
    if (sum !== domains.length) bad.push(`actor-partition:${a}`);
  }
  if (flags.f2Open1.id !== 'F2-OPEN-1' || flags.f2Open1.status !== 'OPEN')
    bad.push('F2-OPEN-1-not-OPEN-flag');
  if (!/Flag only/.test(flags.manassehFlag.note)) bad.push('manasseh-not-flag-only');
  if (flags.execution !== 'DISABLED') bad.push('execution-not-DISABLED');
  return bad;
}
