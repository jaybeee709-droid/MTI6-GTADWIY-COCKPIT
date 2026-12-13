/* Depth-2 observation legs — PURE parsers + vocabulary (shared
 * single home, 2026-12-13 mobile/tablet parity): mempool.space
 * mining hashrate/difficulty, Lido stETH APR, and Curve gauge
 * relative weights — keyless public read-only sources.
 * Observation only: no account, key, signing, vote, or
 * execution. APR is source-reported and variable, never a
 * promise and never a native validator rate; gauge weight is
 * not a bribe or incentive figure; hashrate/difficulty is not
 * miner revenue. UNKNOWN/NO_DATA honest, never zero-filled.
 * Fetching stays platform-side: web src/live-data-depth2.ts
 * wires these parsers to the governed live-data core; mobile
 * renders NO_DATA rows until a governed mobile fetch exists —
 * a parser alone never claims a live figure. */

export interface Depth2Row { label: string; value: string; detail?: string }
export type Depth2Kind = 'mining' | 'lido-apr' | 'curve-gauges';

export const DEPTH2_KINDS: Depth2Kind[] = ['mining', 'lido-apr', 'curve-gauges'];

/** Human labels + honest source note per kind (shared copy). */
export const DEPTH2_LABELS: Record<Depth2Kind, { label: string; source: string }> = {
  mining: { label: 'Mining hashrate / difficulty', source: 'mempool.space mining hashrate/difficulty (keyless)' },
  'lido-apr': { label: 'Lido stETH APR (source-reported)', source: 'Lido stETH APR SMA (keyless, source-reported)' },
  'curve-gauges': { label: 'Curve gauge weights', source: 'Curve gauges relative weight (keyless)' },
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const n = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v
  : typeof v === 'string' && v.trim() && Number.isFinite(Number(v)) ? Number(v) : null;

/* mempool.space: GET /api/v1/mining/hashrate/3d ->
 * { currentHashrate, currentDifficulty, hashrates[], difficulty[] }
 * GET /api/v1/difficulty-adjustment ->
 * { progressPercent, difficultyChange, remainingBlocks, ... } */
export function parseMempoolMining(hashrate: unknown, adjustment: unknown): Depth2Row[] {
  const rows: Depth2Row[] = [];
  const h = isRecord(hashrate) ? hashrate : null;
  const cur = h ? n(h.currentHashrate) : null;
  const diff = h ? n(h.currentDifficulty) : null;
  if (cur !== null && cur > 0) {
    rows.push({
      label: 'Network hashrate (current)',
      value: `${(cur / 1e18).toFixed(1)} EH/s`,
      detail: 'mempool.space estimate from block times — an observation, not miner revenue or income',
    });
  }
  if (diff !== null && diff > 0) {
    rows.push({
      label: 'Mining difficulty (current)',
      value: diff.toExponential(3),
      detail: 'protocol difficulty at fetch time; not derived from block height',
    });
  }
  const a = isRecord(adjustment) ? adjustment : null;
  if (a) {
    const change = n(a.difficultyChange);
    const remaining = n(a.remainingBlocks);
    const progress = n(a.progressPercent);
    if (change !== null || remaining !== null) {
      rows.push({
        label: 'Next difficulty adjustment (estimate)',
        value: change === null ? 'UNKNOWN' : `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`,
        detail: `epoch progress ${progress === null ? 'UNKNOWN' : progress.toFixed(1) + '%'} · blocks remaining ${remaining === null ? 'UNKNOWN' : Math.round(remaining).toLocaleString('en-US')} · source estimate, changes until the retarget block`,
      });
    }
  }
  return rows;
}

/* Lido: GET https://eth-api.lido.fi/v1/protocol/steth/apr/sma ->
 * { data: { smaApr, aprs: [{ timeUnix, apr }] } } (percent). */
export function parseLidoApr(json: unknown): Depth2Row[] {
  const data = isRecord(json) && isRecord(json.data) ? json.data : null;
  if (!data) return [];
  const rows: Depth2Row[] = [];
  const sma = n(data.smaApr);
  if (sma !== null && sma > 0) {
    rows.push({
      label: 'stETH APR (7-day SMA, Lido-reported)',
      value: `${sma.toFixed(2)}%`,
      detail: 'source-reported, variable, observed at fetch time — not a promise, not a platform figure, and not a native validator rate',
    });
  }
  const aprs = Array.isArray(data.aprs) ? data.aprs : [];
  const last = aprs.length && isRecord(aprs[aprs.length - 1]) ? n((aprs[aprs.length - 1] as any).apr) : null;
  if (last !== null && last > 0) {
    rows.push({
      label: 'stETH APR (latest daily, Lido-reported)',
      value: `${last.toFixed(2)}%`,
      detail: 'single-day source figure; the SMA above is the smoothed observation — neither is guaranteed',
    });
  }
  return rows;
}

/* Curve: GET https://api.curve.finance/api/getGauges ->
 * { data: { <gauge>: { name, gauge_data: { relative_weight } } } }
 * Parsed defensively (array or keyed object); an unusable shape
 * yields no rows -> NO_DATA, never a repaired figure. */
export function parseCurveGauges(json: unknown): Depth2Row[] {
  const data = isRecord(json) ? json.data : null;
  const list: unknown[] = Array.isArray(data) ? data
    : isRecord(data) ? Object.values(data) : [];
  const gauges: { name: string; weightPct: number }[] = [];
  for (const g of list) {
    if (!isRecord(g)) continue;
    const name = typeof g.name === 'string' && g.name ? g.name
      : typeof g.pool_name === 'string' && g.pool_name ? g.pool_name : null;
    const gd = isRecord(g.gauge_data) ? g.gauge_data : null;
    const w = n(gd?.relative_weight) ?? n(g.relative_weight)
      ?? n(g.gauge_relative_weight) ?? n(g.weight);
    if (!name || w === null || w < 0) continue;
    gauges.push({ name, weightPct: w <= 1 ? w * 100 : w });
  }
  return gauges
    .sort((a, b) => b.weightPct - a.weightPct)
    .slice(0, 8)
    .map((g) => ({
      label: g.name,
      value: `${g.weightPct.toFixed(2)}% weight`,
      detail: 'gauge relative weight (Curve-reported) — not a bribe, incentive, or emission figure; no vote is cast here',
    }));
}
