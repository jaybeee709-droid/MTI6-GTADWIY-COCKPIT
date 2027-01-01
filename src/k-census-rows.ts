/* REPLAY 2027-01-01 onto c27e294: Derived from k-gateway-handlers; not yet in census 207/140 or matrix 179 — integrator recount owed at wiring. */
/* K census rows (Bot17/30, 2026-12-30): one census row per
 * keyless K leg, DERIVED 1:1 from K_GATEWAY_HANDLERS
 * (Bot16, src/k-gateway-handlers.ts) — the leg list is never
 * re-typed here, so census and handlers cannot drift apart.
 *
 * 15 legs across 14 providers: RSS is two legs (rss.feed
 * allowlisted fetch-spec + rss.parse pure local parser) under
 * one provider group, which is how 14 providers make 15 legs.
 *
 * Census only: this module performs NO fetch, reads no env or
 * key, wires no route, and probes nothing. Every row repeats
 * the handler's honest state — CONFIGURED_UNTESTED, keyless,
 * execution DISABLED, no LIVE / CONNECTION_TESTED / STAR
 * claim — and carries the dated probe still owed. Absent data
 * stays NO_DATA (every fallback ends there), never zero.
 * DEX legs are QUOTE_ONLY observation; nothing here can swap,
 * sign, route an order, or move money. */

import {
  K_GATEWAY_HANDLERS,
  type KAccessMode,
  type KHandlerSpec,
  type KLegState,
} from './k-gateway-handlers.ts';

export type KCensusKind = 'NETWORK_GET' | 'NETWORK_POST'
  | 'LOCAL_PURE';

export interface KCensusRow {
  /** Stable census id, e.g. 'k:worldbank.indicator'. */
  id: string;
  action: string;
  provider: string;
  /** Provider with any parenthetical qualifier stripped, so
   * 'RSS (allowlisted)' and 'RSS (parser)' group as 'RSS'. */
  providerGroup: string;
  family: string;
  kind: KCensusKind;
  method: 'GET' | 'POST' | 'NONE';
  upstreamHost: string;
  auth: 'KEYLESS';
  accessMode: KAccessMode;
  state: KLegState;
  execution: 'DISABLED';
  liveClaim: false;
  connectionTested: false;
  starRoutingAuthorized: false;
  /** True when the leg refuses to run without a caller
   * allowlist (CDC dataset / RSS feed) — fail-closed. */
  allowlistGated: boolean;
  params: string[];
  paramCount: number;
  maxRows: number;
  cacheTtlSec: number;
  timeoutMs: number;
  rateGuardPerMin: number;
  attribution: string;
  licence: string;
  fallbackEndsNoData: boolean;
  probeOwed: string;
  truth: string;
}

const providerGroupOf = (provider: string): string =>
  provider.replace(/ \(.*\)$/, '');

const kindOf = (h: KHandlerSpec): KCensusKind =>
  h.method === 'NONE' ? 'LOCAL_PURE'
    : h.method === 'POST' ? 'NETWORK_POST' : 'NETWORK_GET';

/** Build census rows from handler specs (pure; input order kept). */
export function buildKCensusRows(
  handlers: KHandlerSpec[] = K_GATEWAY_HANDLERS,
): KCensusRow[] {
  return handlers.map((h) => ({
    id: `k:${h.action}`,
    action: h.action,
    provider: h.provider,
    providerGroup: providerGroupOf(h.provider),
    family: h.family,
    kind: kindOf(h),
    method: h.method,
    upstreamHost: h.upstreamHost,
    auth: h.auth,
    accessMode: h.accessMode,
    state: h.state,
    execution: h.execution,
    liveClaim: false,
    connectionTested: false,
    starRoutingAuthorized: false,
    allowlistGated: h.params.includes('allowlist'),
    params: [...h.params],
    paramCount: h.params.length,
    maxRows: h.maxRows,
    cacheTtlSec: h.cacheTtlSec,
    timeoutMs: h.timeoutMs,
    rateGuardPerMin: h.rateGuardPerMin,
    attribution: h.attribution,
    licence: h.licence,
    fallbackEndsNoData:
      /NO_DATA/.test(h.fallback[h.fallback.length - 1] ?? ''),
    probeOwed: h.probeOwed,
    truth: h.truth,
  }));
}

export const K_CENSUS_ROWS: KCensusRow[] = buildKCensusRows();
export const K_CENSUS_ROW_COUNT = K_CENSUS_ROWS.length;
export const K_CENSUS_CAN_EXECUTE = false as const;

export const kCensusRowByAction = (action: string) =>
  K_CENSUS_ROWS.find((r) => r.action === action);

const tally = (rows: KCensusRow[], key: (r: KCensusRow) => string) => {
  const out: Record<string, number> = {};
  for (const r of rows) out[key(r)] = (out[key(r)] ?? 0) + 1;
  return out;
};

export interface KCensusCounts {
  total: number;
  /** Distinct provider groups (RSS feed+parse count once). */
  providers: number;
  providerLabels: number;
  families: number;
  byFamily: Record<string, number>;
  byMethod: Record<string, number>;
  byKind: Record<string, number>;
  byAccessMode: Record<string, number>;
  byState: Record<string, number>;
  readOnly: number;
  quoteOnly: number;
  keyless: number;
  configuredUntested: number;
  network: number;
  localPure: number;
  allowlistGated: number;
  fallbackEndsNoData: number;
  probeOwed: number;
  totalParams: number;
  totalMaxRows: number;
  liveClaims: 0;
  connectionTested: 0;
  starRoutingAuthorized: 0;
  executionDisabled: number;
  execution: 'DISABLED';
}

/** Counts are always derived from the rows handed in, never
 * typed as constants, so a changed leg set recounts itself. */
export function kCensusCounts(
  rows: KCensusRow[] = K_CENSUS_ROWS,
): KCensusCounts {
  const n = (pred: (r: KCensusRow) => boolean) =>
    rows.filter(pred).length;
  return {
    total: rows.length,
    providers: new Set(rows.map((r) => r.providerGroup)).size,
    providerLabels: new Set(rows.map((r) => r.provider)).size,
    families: new Set(rows.map((r) => r.family)).size,
    byFamily: tally(rows, (r) => r.family),
    byMethod: tally(rows, (r) => r.method),
    byKind: tally(rows, (r) => r.kind),
    byAccessMode: tally(rows, (r) => r.accessMode),
    byState: tally(rows, (r) => r.state),
    readOnly: n((r) => r.accessMode === 'READ_ONLY'),
    quoteOnly: n((r) => r.accessMode === 'QUOTE_ONLY'),
    keyless: n((r) => r.auth === 'KEYLESS'),
    configuredUntested: n((r) => r.state === 'CONFIGURED_UNTESTED'),
    network: n((r) => r.kind !== 'LOCAL_PURE'),
    localPure: n((r) => r.kind === 'LOCAL_PURE'),
    allowlistGated: n((r) => r.allowlistGated),
    fallbackEndsNoData: n((r) => r.fallbackEndsNoData),
    probeOwed: n((r) => /probe owed/i.test(r.probeOwed)),
    totalParams: rows.reduce((s, r) => s + r.paramCount, 0),
    totalMaxRows: rows.reduce((s, r) => s + r.maxRows, 0),
    liveClaims: 0,
    connectionTested: 0,
    starRoutingAuthorized: 0,
    executionDisabled: n((r) => r.execution === 'DISABLED'),
    execution: 'DISABLED',
  };
}

export const K_CENSUS_COUNTS: KCensusCounts = kCensusCounts();

/** Honest one-line summary; claims nothing beyond the census. */
export function kCensusSummary(
  counts: KCensusCounts = K_CENSUS_COUNTS,
): string {
  return `${counts.total} K legs / ${counts.providers} providers / `
    + `${counts.families} families — all keyless `
    + `CONFIGURED_UNTESTED (${counts.readOnly} READ_ONLY, `
    + `${counts.quoteOnly} QUOTE_ONLY), 0 live, 0 `
    + `CONNECTION_TESTED, execution DISABLED, dated probe owed `
    + `on ${counts.probeOwed}/${counts.total}`;
}

/** Validator: clean census returns []. Checks the 15-leg
 * shape, honesty fields, and 1:1 agreement with the handler
 * catalog so a census row can never outrun its leg. */
export function kCensusProblems(
  rows: KCensusRow[] = K_CENSUS_ROWS,
  handlers: KHandlerSpec[] = K_GATEWAY_HANDLERS,
): string[] {
  const problems: string[] = [];
  if (rows.length !== 15)
    problems.push(`expected 15 census rows, got ${rows.length}`);
  if (rows.length !== handlers.length)
    problems.push(`rows ${rows.length} != handlers ${handlers.length}`);

  const seen = new Set<string>();
  for (const r of rows) {
    if (seen.has(r.action)) problems.push(`duplicate ${r.action}`);
    seen.add(r.action);
    if (r.id !== `k:${r.action}`)
      problems.push(`${r.action} census id drifted`);
    if (r.auth !== 'KEYLESS') problems.push(`${r.action} not keyless`);
    if (r.state !== 'CONFIGURED_UNTESTED')
      problems.push(`${r.action} promoted without dated probe`);
    if (r.execution !== 'DISABLED' || r.liveClaim !== false
      || r.connectionTested !== false
      || r.starRoutingAuthorized !== false)
      problems.push(`${r.action} claims live/tested/STAR/execution`);
    if (!r.fallbackEndsNoData)
      problems.push(`${r.action} fallback must end in NO_DATA`);
    if (!/probe owed/i.test(r.probeOwed))
      problems.push(`${r.action} missing probe-owed note`);
    if (!r.provider || !r.family || !r.attribution || !r.licence
      || !r.truth)
      problems.push(`${r.action} missing census fields`);
    if ((r.family === 'dex-observation')
      !== (r.accessMode === 'QUOTE_ONLY'))
      problems.push(`${r.action} DEX legs must be QUOTE_ONLY`);
    if ((r.kind === 'LOCAL_PURE') !== (r.method === 'NONE'))
      problems.push(`${r.action} kind/method mismatch`);
    if (r.paramCount !== r.params.length)
      problems.push(`${r.action} paramCount drifted`);
    if (/deepseek/i.test(r.action + r.provider))
      problems.push('deepseek excluded');
  }

  for (const h of handlers) {
    const r = rows.find((x) => x.action === h.action);
    if (!r) {
      problems.push(`missing census row for ${h.action}`);
      continue;
    }
    if (r.provider !== h.provider || r.family !== h.family
      || r.method !== h.method || r.accessMode !== h.accessMode
      || r.state !== h.state || r.maxRows !== h.maxRows)
      problems.push(`${h.action} census row drifted from handler`);
  }
  for (const r of rows)
    if (!handlers.some((h) => h.action === r.action))
      problems.push(`orphan census row ${r.action}`);

  const counts = kCensusCounts(rows);
  const familySum = Object.values(counts.byFamily)
    .reduce((s, v) => s + v, 0);
  if (familySum !== rows.length)
    problems.push('byFamily counts do not sum to total');
  if (counts.readOnly + counts.quoteOnly !== rows.length)
    problems.push('access-mode counts do not sum to total');
  return problems;
}
