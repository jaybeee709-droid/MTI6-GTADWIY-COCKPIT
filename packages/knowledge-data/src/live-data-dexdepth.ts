/* DEX depth observation — PURE parsers + vocabulary (shared
 * single home, 2026-12-13 Slice A, mirroring the depth2 split):
 * DexScreener token-pairs + GeckoTerminal pools (Base +
 * Ethereum, Slice C probe-gated 2026-12-13),
 * Paraswap/KyberSwap/CoW/Velora/OpenOcean quote lanes (all five,
 * compared), Jupiter quote + Raydium pools, Curve main pools,
 * dYdX indexer perpetual markets, public RPC gas, Honeypot.is.
 * Keyless public read-only sources probed live 2026-12-12.
 * Observation only: no account, key, signing, order, or
 * execution. A quote is not a trade; liquidity/reserve is
 * source-reported and is not a slippage guarantee for any size;
 * funding is not a return; UNKNOWN/NO_DATA honest, never
 * zero-filled — a missing figure must never render as 0.
 * Fetching stays platform-side: web src/live-data-dexdepth.ts
 * wires these parsers to the governed live-data core; a parser
 * alone never claims a live figure. */

export interface DexDepthRow { label: string; value: string; detail?: string }

/** Execution wall for every DEX depth surface (Wave2 D2): quote/
 *  observation only. A quote is not a trade; nothing here signs,
 *  broadcasts, or settles. Pinned by
 *  scripts/dex-execution-disabled-test.mjs. */
export const DEXDEPTH_EXECUTION = {
  execution: 'DISABLED',
  canExecute: false,
  observationOnly: true,
  signing: 'DISABLED',
  broadcast: 'DISABLED',
} as const;
export type DexDepthKind =
  | 'pairs' | 'pools' | 'quotes' | 'solana' | 'curve'
  | 'dydx' | 'gas' | 'safety';

export const DEXDEPTH_KINDS: DexDepthKind[] = [
  'pairs', 'pools', 'quotes', 'solana', 'curve', 'dydx', 'gas', 'safety',
];

/** CW-6 screens (live elsewhere) that also mount DEX depth. */
export const DEXDEPTH_CW6: Record<string, DexDepthKind> = {
  perpetuals: 'dydx',
  futures: 'dydx',
  'margin-leverage': 'dydx',
};

const rec = (v: unknown): Record<string, unknown> | null =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
    ? (v as Record<string, unknown>) : null;
const n = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v
  : typeof v === 'string' && v.trim() && Number.isFinite(Number(v)) ? Number(v) : null;
const str = (v: unknown): string | null =>
  typeof v === 'string' && v ? v : null;
const usd = (v: number | null) =>
  v === null ? 'UNKNOWN' : '$' + v.toLocaleString('en-US', { maximumFractionDigits: 2 });
const pct = (v: number | null) => (v === null ? 'UNKNOWN' : `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`);

/** 24h transaction count, UNKNOWN-never-zero (Slice A): both
 * sides missing/unreadable -> UNKNOWN, never 0; exactly one
 * side measured -> that side's count, labelled partial so it
 * is never read as the full total; a measured 0 on a side is
 * a real observation and counts. Negative counts are not
 * observations and read as missing. */
export function formatTxns24h(buys: unknown, sells: unknown): string {
  const b = n(buys);
  const s = n(sells);
  const bm = b !== null && b >= 0 ? b : null;
  const sm = s !== null && s >= 0 ? s : null;
  if (bm === null && sm === null) return 'UNKNOWN';
  if (bm === null) return `${sm} (partial: sells only, buys UNKNOWN)`;
  if (sm === null) return `${bm} (partial: buys only, sells UNKNOWN)`;
  return `${bm + sm}`;
}

/* Pair/pool chain sources (DEX Slice C, 2026-12-13).
 * Ethereum legs were probe-gated before wiring: live probe
 * 2026-12-13T09:06Z, DexScreener token-pairs/v1/ethereum/
 * <WETH> answered HTTP 200 with 30 pairs (baseToken verified
 * in-payload: 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2,
 * "Wrapped Ether") and GeckoTerminal networks/eth/pools
 * answered HTTP 200 with 20 pools. Observation only. */
export const DEXDEPTH_PAIR_SOURCES = [
  { chain: 'Base', url: 'https://api.dexscreener.com/token-pairs/v1/base/0x4200000000000000000000000000000000000006' },
  { chain: 'Ethereum', url: 'https://api.dexscreener.com/token-pairs/v1/ethereum/0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2' },
] as const;

export const DEXDEPTH_POOL_SOURCES = [
  { chain: 'Base', url: 'https://api.geckoterminal.com/api/v2/networks/base/pools?page=1' },
  { chain: 'Ethereum', url: 'https://api.geckoterminal.com/api/v2/networks/eth/pools?page=1' },
] as const;

/** Merge per-chain pair/pool legs. A chain that did not
 * answer keeps an explicit NO_DATA row beside the chain that
 * did — never silently dropped, never zero-filled. Every leg
 * empty -> [] so the caller reports a NO_DATA observation. */
export function mergeDexChainRows(
  noun: string,
  legs: readonly { chain: string; rows: DexDepthRow[] }[],
): DexDepthRow[] {
  if (legs.every((l) => l.rows.length === 0)) return [];
  return legs.flatMap((l) => (l.rows.length ? l.rows : [{
    label: `${l.chain} · ${noun}`,
    value: 'NO_DATA',
    detail: 'source did not answer for this chain — UNKNOWN, never zero',
  }]));
}

/* DexScreener: GET /token-pairs/v1/<chain>/<WETH> -> pair[].
 * `chain` labels every row with its chain of origin; `limit`
 * is per chain so one chain cannot crowd out the other. */
export function parseDexPairs(json: unknown, chain?: string, limit = 8): DexDepthRow[] {
  if (!Array.isArray(json)) return [];
  return json
    .map((p) => rec(p))
    .filter((p): p is Record<string, unknown> =>
      p !== null && n(rec(p.liquidity)?.usd) !== null)
    .sort((a, b) => (n(rec(b.liquidity)?.usd) ?? 0) - (n(rec(a.liquidity)?.usd) ?? 0))
    .slice(0, limit)
    .map((p) => {
      const txns = rec(rec(p.txns)?.h24);
      return {
        label: `${chain ? `${chain} · ` : ''}${str(rec(p.baseToken)?.symbol) ?? '?'}/${str(rec(p.quoteToken)?.symbol) ?? '?'} · ${str(p.dexId) ?? 'dex UNKNOWN'}`,
        value: `liq ${usd(n(rec(p.liquidity)?.usd))}`,
        detail: `price ${usd(n(p.priceUsd))} · 24h vol ${usd(n(rec(p.volume)?.h24))} · 24h txns ${formatTxns24h(txns?.buys, txns?.sells)} · 24h ${pct(n(rec(p.priceChange)?.h24))} · source-reported liquidity, not a slippage guarantee`,
      };
    });
}

/* GeckoTerminal: GET /networks/<net>/pools?page=1 -> { data[] }.
 * `chain` labels every row; `limit` is per chain. */
export function parseGeckoPools(json: unknown, chain?: string, limit = 8): DexDepthRow[] {
  const list = rec(json)?.data;
  if (!Array.isArray(list)) return [];
  return list
    .map((p) => rec(rec(p)?.attributes))
    .filter((a): a is Record<string, unknown> =>
      a !== null && n(a.reserve_in_usd) !== null)
    .sort((a, b) => (n(b.reserve_in_usd) ?? 0) - (n(a.reserve_in_usd) ?? 0))
    .slice(0, limit)
    .map((a) => {
      const txns = rec(rec(a.transactions)?.h24);
      return {
        label: `${chain ? `${chain} · ` : ''}${str(a.name) ?? 'pool'}`,
        value: `reserve ${usd(n(a.reserve_in_usd))}`,
        detail: `24h vol ${usd(n(rec(a.volume_usd)?.h24))} · 24h txns ${formatTxns24h(txns?.buys, txns?.sells)} · 24h ${pct(n(rec(a.price_change_percentage)?.h24))} · reserve is not executable depth for a given size`,
      };
    });
}

/** Arithmetic range across simultaneous quote outputs, in bps
 * of the highest output. Fewer than two measured outputs ->
 * null (UNKNOWN, never a zero range). Arithmetic only — not
 * an executable spread, not arbitrage profit, no lane is
 * recommended. */
export function quoteRangeBps(outs: readonly (number | null)[]): number | null {
  const measured = outs.filter(
    (x): x is number => x !== null && Number.isFinite(x) && x > 0);
  if (measured.length < 2) return null;
  const hi = Math.max(...measured);
  const lo = Math.min(...measured);
  return ((hi - lo) / hi) * 10000;
}

export const DEXDEPTH_QUOTE_LANES = [
  'Paraswap', 'KyberSwap', 'CoW Swap', 'Velora', 'OpenOcean',
] as const;

/* Daniel's recorded sizes; quote-only observation ladder,
 * probed live 2026-12-13 ($25/$100 answered on 4 lanes,
 * OpenOcean NO_DATA at every size). No lane recommended. */
export const DEXDEPTH_QUOTE_SIZES_USD = [10, 25, 100] as const;

/* Public RPC gas endpoints probed live 2026-12-13. The
 * polygon-rpc.com endpoint is deliberately absent (401,
 * tenant disabled); Polygon uses PublicNode Bor. */
export const DEXDEPTH_GAS_ENDPOINTS = [
  { label: 'Ethereum', url: 'https://ethereum-rpc.publicnode.com' },
  { label: 'Base', url: 'https://mainnet.base.org' },
  { label: 'Base PublicNode', url: 'https://base-rpc.publicnode.com' },
  { label: 'Arbitrum', url: 'https://arb1.arbitrum.io/rpc' },
  { label: 'Optimism', url: 'https://mainnet.optimism.io' },
  { label: 'Polygon', url: 'https://polygon-bor-rpc.publicnode.com' },
] as const;

/** Adaptive gwei formatting: a measured positive gas price
 * never renders as 0.000 gwei. */
export function formatGwei(gasWei: bigint): string {
  const gwei = Number(gasWei) / 1e9;
  if (!Number.isFinite(gwei) || gwei <= 0) return 'UNREACHABLE';
  const text = gwei >= 0.01 ? gwei.toFixed(3)
    : gwei >= 0.0001 ? gwei.toFixed(6)
    : gwei.toFixed(9);
  return `${text} gwei`;
}

/** Structured quote-lane outputs (WETH), aligned with
 *  DEXDEPTH_QUOTE_LANES. Missing/unreadable/non-positive output
 *  is null = NO_DATA, never a zero quote. Pure: payloads in,
 *  numbers out; no fetch, no execution surface. */
export function parseQuoteLaneOutputs(
  payloads: readonly unknown[],
): (number | null)[] {
  return DEXDEPTH_QUOTE_LANES.map((_, i) => {
    const v = rec(payloads[i]);
    if (!v) return null;
    const raw = rec(v.priceRoute)?.destAmount
      ?? rec(rec(v.data)?.routeSummary)?.amountOut
      ?? rec(v.quote)?.buyAmount
      ?? rec(v.data)?.outAmount;
    if (typeof raw !== 'string' || !/^\d+$/.test(raw.trim())) return null;
    const parsed = Number(BigInt(raw.trim())) / 1e18;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  });
}

/* Quote lanes, Base 10 USDC->WETH, payloads aligned with
 * DEXDEPTH_QUOTE_LANES; null = the lane did not answer. A
 * missing/unreadable/non-positive output is NO_DATA, never a
 * zero quote. */
export function parseQuoteLanes(payloads: readonly unknown[], sizeUsd = 10): DexDepthRow[] {
  const outs = parseQuoteLaneOutputs(payloads);
  const lanes = DEXDEPTH_QUOTE_LANES.map((name, i) => {
    const v = rec(payloads[i]);
    const out = outs[i];
    let detail = 'lane did not answer — UNKNOWN, never zero';
    if (v) {
      const gas = n(rec(v.priceRoute)?.gasCostUSD)
        ?? n(rec(rec(v.data)?.routeSummary)?.gasUsd);
      if (out !== null) {
        detail = `quote-only, not a trade · gas ${gas === null ? 'UNKNOWN' : usd(gas)}${name === 'CoW Swap' ? ' · CoW sell amount is after its fee' : ''}`;
      }
    }
    return { name, out, detail };
  });
  const rows: DexDepthRow[] = lanes.map((l) => ({
    label: `${l.name} · ${sizeUsd} USDC`,
    value: l.out === null ? 'NO_DATA' : `${l.out.toFixed(6)} WETH`,
    detail: l.detail,
  }));
  const range = quoteRangeBps(lanes.map((l) => l.out));
  if (range !== null) {
    rows.push({
      label: `Observed quote range · ${sizeUsd} USDC (all lanes)`,
      value: `${range.toFixed(1)} bps`,
      detail: 'arithmetic range across simultaneous quotes only — not an executable spread, not arbitrage profit, no lane is recommended',
    });
  }
  return rows;
}

/* ---- Quote-ladder observation depth (Wave2 D2) ----------------
 * Structured depth over the recorded size ladder: per size, which
 * lanes measured vs NO_DATA, the arithmetic range across lanes,
 * and per-lane output-per-USD degradation vs the smallest size.
 * Arithmetic on simultaneous quote observations only — not an
 * executable spread, not slippage for a real order, not
 * arbitrage profit, no lane recommended. Missing stays null =
 * UNKNOWN/NO_DATA, never zero; a range needs >=2 measured lanes. */
export interface DexQuoteLadderLane {
  lane: string;
  state: 'MEASURED' | 'NO_DATA';
  outWeth: number | null;
  outPerUsd: number | null;
  /** bps vs this lane at the smallest ladder size; null for the
   *  baseline size itself or when either side is unmeasured. */
  degradationBpsVsSmallest: number | null;
}
export interface DexQuoteLadderSize {
  sizeUsd: number;
  lanes: DexQuoteLadderLane[];
  measuredLanes: number;
  noDataLanes: number;
  rangeBps: number | null;
  highestObservedOutWeth: number | null;
  lowestObservedOutWeth: number | null;
}
export interface DexQuoteLadderObservation {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  sizes: DexQuoteLadderSize[];
  note: string;
}

export function quoteLadderObservation(
  entries: readonly { sizeUsd: number; payloads: readonly unknown[] }[],
): DexQuoteLadderObservation {
  const sorted = [...entries].sort((a, b) => a.sizeUsd - b.sizeUsd);
  const outsBySize = sorted.map((e) => parseQuoteLaneOutputs(e.payloads));
  const base = sorted[0];
  const sizes: DexQuoteLadderSize[] = sorted.map((entry, si) => {
    const outs = outsBySize[si];
    const lanes: DexQuoteLadderLane[] = DEXDEPTH_QUOTE_LANES.map((lane, li) => {
      const out = outs[li];
      const perUsd = out !== null && entry.sizeUsd > 0 ? out / entry.sizeUsd : null;
      const baseOut = outsBySize[0]?.[li] ?? null;
      const basePerUsd = baseOut !== null && base && base.sizeUsd > 0
        ? baseOut / base.sizeUsd : null;
      return {
        lane,
        state: out === null ? 'NO_DATA' : 'MEASURED',
        outWeth: out,
        outPerUsd: perUsd,
        degradationBpsVsSmallest:
          si === 0 || perUsd === null || basePerUsd === null || basePerUsd <= 0
            ? null
            : ((basePerUsd - perUsd) / basePerUsd) * 10000,
      };
    });
    const measured = outs.filter((x): x is number => x !== null);
    return {
      sizeUsd: entry.sizeUsd,
      lanes,
      measuredLanes: measured.length,
      noDataLanes: lanes.length - measured.length,
      rangeBps: quoteRangeBps(outs),
      highestObservedOutWeth: measured.length ? Math.max(...measured) : null,
      lowestObservedOutWeth: measured.length ? Math.min(...measured) : null,
    };
  });
  return {
    ...DEXDEPTH_EXECUTION,
    sizes,
    note: 'Quote-only observation ladder: arithmetic across simultaneous quotes only — not an executable spread, not slippage for a real order, no lane is recommended, execution DISABLED.',
  };
}

export function dexQuoteLadderViolations(
  obs: DexQuoteLadderObservation,
): string[] {
  const bad: string[] = [];
  if (obs.execution !== 'DISABLED' || obs.canExecute !== false ||
      !obs.observationOnly || obs.signing !== 'DISABLED' ||
      obs.broadcast !== 'DISABLED')
    bad.push('execution-surface');
  const seen = new Set<number>();
  for (const s of obs.sizes) {
    if (!Number.isFinite(s.sizeUsd) || s.sizeUsd <= 0)
      bad.push(`size-invalid:${s.sizeUsd}`);
    if (seen.has(s.sizeUsd)) bad.push(`size-duplicate:${s.sizeUsd}`);
    seen.add(s.sizeUsd);
    if (s.lanes.length !== DEXDEPTH_QUOTE_LANES.length)
      bad.push(`${s.sizeUsd}:lanes:${s.lanes.length}`);
    if (s.measuredLanes + s.noDataLanes !== s.lanes.length)
      bad.push(`${s.sizeUsd}:lane-count-sum`);
    if (s.measuredLanes < 2 && s.rangeBps !== null)
      bad.push(`${s.sizeUsd}:range-without-two-measured`);
    if (s.measuredLanes === 0 &&
        (s.highestObservedOutWeth !== null || s.lowestObservedOutWeth !== null))
      bad.push(`${s.sizeUsd}:extreme-without-measured`);
    for (const l of s.lanes) {
      if (l.state === 'NO_DATA' && (l.outWeth !== null || l.outPerUsd !== null))
        bad.push(`${s.sizeUsd}:${l.lane}:no-data-with-value`);
      if (l.state === 'MEASURED' &&
          (l.outWeth === null || !(l.outWeth > 0) || l.outPerUsd === null))
        bad.push(`${s.sizeUsd}:${l.lane}:measured-without-positive-value`);
    }
  }
  const text = JSON.stringify(obs);
  if (/guaranteed|win ?rate|expected return|recommended lane/i.test(text))
    bad.push('claim-text');
  return bad;
}

/* Jupiter quote 10 USDC->SOL + Raydium top pools. Either
 * payload null = that leg did not answer; no row is invented
 * for it. APR fields are not carried as a return claim. */
export function parseSolanaDepth(jup: unknown, ray: unknown): DexDepthRow[] {
  const rows: DexDepthRow[] = [];
  const j = rec(jup);
  if (j && typeof j.outAmount === 'string' && /^\d+$/.test(j.outAmount.trim())) {
    const out = Number(BigInt(j.outAmount.trim())) / 1e9;
    if (Number.isFinite(out) && out > 0) {
      const route = Array.isArray(j.routePlan)
        ? j.routePlan
          .map((r) => str(rec(rec(r)?.swapInfo)?.label))
          .filter((x): x is string => x !== null)
          .join(' → ')
        : '';
      rows.push({
        label: 'Jupiter 10 USDC→SOL',
        value: `${out.toFixed(6)} SOL`,
        detail: `quote-only, no transaction built · price impact ${str(j.priceImpactPct) ?? n(j.priceImpactPct) ?? 'UNKNOWN'}% (source-reported)${route ? ` · route ${route}` : ''}`,
      });
    }
  }
  const list = rec(rec(ray)?.data)?.data;
  if (Array.isArray(list)) {
    for (const item of list.slice(0, 5)) {
      const p = rec(item);
      if (!p) continue;
      rows.push({
        label: `Raydium ${str(rec(p.mintA)?.symbol) ?? '?'}/${str(rec(p.mintB)?.symbol) ?? '?'}`,
        value: `TVL ${usd(n(p.tvl))}`,
        detail: `24h vol ${usd(n(rec(p.day)?.volume))} · pool context only, APR fields not carried as a return claim`,
      });
    }
  }
  return rows;
}

/* Curve: GET /api/getPools/ethereum/main -> { data: { poolData[] } } */
export function parseCurvePools(json: unknown): DexDepthRow[] {
  const list = rec(rec(json)?.data)?.poolData;
  if (!Array.isArray(list)) return [];
  return list
    .map((p) => rec(p))
    .filter((p): p is Record<string, unknown> => p !== null && n(p.usdTotal) !== null)
    .sort((a, b) => (n(b.usdTotal) ?? 0) - (n(a.usdTotal) ?? 0))
    .slice(0, 8)
    .map((p) => ({
      label: str(p.name) ?? 'Curve pool',
      value: usd(n(p.usdTotal)),
      detail: `coins ${Array.isArray(p.coins) ? p.coins.map((c) => `${str(rec(c)?.symbol) ?? '?'} ${usd(n(rec(c)?.usdPrice))}`).join(' · ') : 'UNKNOWN'} · pool total is source-reported, not a redemption guarantee`,
    }));
}

/* dYdX indexer: GET /v4/perpetualMarkets -> { markets: {...} }.
 * Funding is a cost/transfer, not a return; no position held. */
export function parseDydxMarkets(json: unknown): DexDepthRow[] {
  const markets = rec(rec(json)?.markets);
  if (!markets) return [];
  return Object.values(markets)
    .map((m) => rec(m))
    .filter((m): m is Record<string, unknown> =>
      m !== null && m.status === 'ACTIVE' && n(m.volume24H) !== null)
    .sort((a, b) => (n(b.volume24H) ?? 0) - (n(a.volume24H) ?? 0))
    .slice(0, 8)
    .map((m) => ({
      label: str(m.ticker) ?? 'market',
      value: `oracle ${usd(n(m.oraclePrice))}`,
      detail: `24h vol ${usd(n(m.volume24H))} · open interest ${str(m.openInterest) ?? n(m.openInterest) ?? 'UNKNOWN'} (base units) · next funding ${str(m.nextFundingRate) ?? n(m.nextFundingRate) ?? 'UNKNOWN'} · funding is a cost/transfer, not a return · no position held`,
    }));
}

export interface DexDepthGasEntry {
  label: string;
  gasHex: string | null;
  blockHex: string | null;
}

const hexBigInt = (v: string | null): bigint | null => {
  if (v === null || !/^0x[0-9a-fA-F]+$/.test(v.trim())) return null;
  try { return BigInt(v.trim()); } catch { return null; }
};

/* Public RPC eth_gasPrice + eth_blockNumber observations. An
 * unreadable or non-positive gas price is UNREACHABLE/UNKNOWN,
 * never 0 gwei. */
export function parseGasRows(entries: readonly DexDepthGasEntry[]): DexDepthRow[] {
  return entries.map(({ label, gasHex, blockHex }) => {
    const gas = hexBigInt(gasHex);
    const block = hexBigInt(blockHex);
    return {
      label,
      value: gas !== null && gas > 0n ? formatGwei(gas) : 'UNREACHABLE',
      detail: block !== null
        ? `block ${Number(block).toLocaleString('en-US')} · gas price is a network observation, not a transaction cost quote`
        : 'probe failed — UNKNOWN, never zero',
    };
  });
}

export interface DexDepthSafetyEntry {
  symbol: string;
  /** false = Honeypot.is did not answer at all (NO_DATA);
   * true with an unreadable payload = UNKNOWN. */
  answered: boolean;
  payload: unknown;
}

/* Honeypot.is simulation observation, never a SAFE verdict. */
export function parseSafetyRows(
  entries: readonly DexDepthSafetyEntry[],
): DexDepthRow[] {
  return entries.map(({ symbol, answered, payload }) => {
    if (!answered) {
      return {
        label: `${symbol} (Base)`,
        value: 'NO_DATA',
        detail: 'Honeypot.is did not answer — UNKNOWN, never zero',
      };
    }
    const d = rec(payload);
    const hp = rec(d?.honeypotResult)?.isHoneypot;
    const sim = rec(d?.simulationResult);
    return {
      label: `${symbol} (Base)`,
      value: typeof hp === 'boolean'
        ? (hp ? 'HONEYPOT FLAGGED' : 'no honeypot flag') : 'UNKNOWN',
      detail: `risk ${str(rec(d?.summary)?.risk) ?? 'UNKNOWN'} · buy tax ${n(sim?.buyTax) ?? 'UNKNOWN'} · sell tax ${n(sim?.sellTax) ?? 'UNKNOWN'} · simulation observation, never a SAFE verdict`,
    };
  });
}

/* ---- DEX observation depth-4 audit (Wave3 W3-3) ---------------
 * Cross-size audit of a quote-ladder observation + a census of
 * the recorded observation surface. Pure arithmetic over the
 * observation handed in: nothing is fetched, no lane is
 * recommended, no figure is a trade, spread, or return.
 * A consecutive-size pair with either side NO_DATA is counted
 * UNMEASURED — never as consistent, never as an inversion.
 * An inversion (larger size quoting MORE out-per-USD than the
 * smaller) is named as an observation anomaly to re-check,
 * not as profit: quotes are simultaneous observations, not
 * executable prices. Execution DISABLED on every field. */
export interface DexQuoteLadderLaneAudit {
  lane: string;
  /** Sizes at which this lane measured / read NO_DATA. */
  measuredSizes: number[];
  noDataSizes: number[];
  coverage: 'FULL' | 'PARTIAL' | 'NONE';
  /** Consecutive measured pairs checked for monotonicity. */
  pairsChecked: number;
  /** Consecutive pairs that could not be checked (NO_DATA side). */
  pairsUnmeasured: number;
  /** Larger size quoting more out-per-USD than the smaller. */
  inversions: { fromSizeUsd: number; toSizeUsd: number; inversionBps: number }[];
}
export interface DexQuoteLadderAudit {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  sizes: number[];
  lanes: DexQuoteLadderLaneAudit[];
  /** Measured cells / total cells — counts of records, never a
   *  coverage percentage dressed as quality. */
  measuredCells: number;
  totalCells: number;
  /** Sizes with >=2 measured lanes (range measurable) vs fewer. */
  rangeMeasurableSizes: number[];
  rangeUnmeasurableSizes: number[];
  pairsChecked: number;
  pairsUnmeasured: number;
  inversionCount: number;
  note: string;
}

export function dexQuoteLadderAudit(
  obs: DexQuoteLadderObservation,
): DexQuoteLadderAudit {
  const sizes = [...obs.sizes].sort((a, b) => a.sizeUsd - b.sizeUsd);
  const lanes: DexQuoteLadderLaneAudit[] = DEXDEPTH_QUOTE_LANES.map((lane) => {
    const cells = sizes.map((s) => ({
      sizeUsd: s.sizeUsd,
      cell: s.lanes.find((l) => l.lane === lane) ?? null,
    }));
    const measuredSizes = cells
      .filter((c) => c.cell?.state === 'MEASURED').map((c) => c.sizeUsd);
    const noDataSizes = cells
      .filter((c) => c.cell?.state !== 'MEASURED').map((c) => c.sizeUsd);
    let pairsChecked = 0;
    let pairsUnmeasured = 0;
    const inversions: DexQuoteLadderLaneAudit['inversions'] = [];
    for (let i = 1; i < cells.length; i += 1) {
      const a = cells[i - 1].cell;
      const b = cells[i].cell;
      if (a?.outPerUsd == null || b?.outPerUsd == null || a.outPerUsd <= 0) {
        pairsUnmeasured += 1;
        continue;
      }
      pairsChecked += 1;
      if (b.outPerUsd > a.outPerUsd) {
        inversions.push({
          fromSizeUsd: cells[i - 1].sizeUsd,
          toSizeUsd: cells[i].sizeUsd,
          inversionBps: ((b.outPerUsd - a.outPerUsd) / a.outPerUsd) * 10000,
        });
      }
    }
    return {
      lane, measuredSizes, noDataSizes,
      coverage: measuredSizes.length === 0 ? 'NONE'
        : noDataSizes.length === 0 ? 'FULL' : 'PARTIAL',
      pairsChecked, pairsUnmeasured, inversions,
    };
  });
  return {
    ...DEXDEPTH_EXECUTION,
    sizes: sizes.map((s) => s.sizeUsd),
    lanes,
    measuredCells: sizes.reduce((acc, s) => acc + s.measuredLanes, 0),
    totalCells: sizes.reduce((acc, s) => acc + s.lanes.length, 0),
    rangeMeasurableSizes: sizes.filter((s) => s.measuredLanes >= 2)
      .map((s) => s.sizeUsd),
    rangeUnmeasurableSizes: sizes.filter((s) => s.measuredLanes < 2)
      .map((s) => s.sizeUsd),
    pairsChecked: lanes.reduce((acc, l) => acc + l.pairsChecked, 0),
    pairsUnmeasured: lanes.reduce((acc, l) => acc + l.pairsUnmeasured, 0),
    inversionCount: lanes.reduce((acc, l) => acc + l.inversions.length, 0),
    note: 'Depth-4 cross-size audit of quote observations only: NO_DATA pairs are UNMEASURED, never consistent; an inversion is an anomaly to re-check, not profit; no lane recommended, execution DISABLED.',
  };
}

/** Tamper/drift check: recomputes the audit from the observation
 *  and names every field that disagrees, plus the ladder's own
 *  violations. An audit that cannot be recomputed is not evidence. */
export function dexQuoteLadderAuditViolations(
  obs: DexQuoteLadderObservation,
  audit: DexQuoteLadderAudit = dexQuoteLadderAudit(obs),
): string[] {
  const bad: string[] = [...dexQuoteLadderViolations(obs)];
  if (audit.execution !== 'DISABLED' || audit.canExecute !== false ||
      !audit.observationOnly || audit.signing !== 'DISABLED' ||
      audit.broadcast !== 'DISABLED')
    bad.push('audit-execution-surface');
  const fresh = dexQuoteLadderAudit(obs);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(audit.sizes, fresh.sizes)) bad.push('audit-sizes-drift');
  if (audit.measuredCells !== fresh.measuredCells ||
      audit.totalCells !== fresh.totalCells)
    bad.push('audit-cell-count-drift');
  if (!eq(audit.rangeMeasurableSizes, fresh.rangeMeasurableSizes) ||
      !eq(audit.rangeUnmeasurableSizes, fresh.rangeUnmeasurableSizes))
    bad.push('audit-range-sizes-drift');
  if (audit.pairsChecked !== fresh.pairsChecked ||
      audit.pairsUnmeasured !== fresh.pairsUnmeasured ||
      audit.inversionCount !== fresh.inversionCount)
    bad.push('audit-pair-count-drift');
  for (const [i, lane] of DEXDEPTH_QUOTE_LANES.entries()) {
    if (!eq(audit.lanes[i], fresh.lanes[i]))
      bad.push(`audit-lane-drift:${lane}`);
  }
  if (audit.lanes.length !== DEXDEPTH_QUOTE_LANES.length)
    bad.push(`audit-lanes:${audit.lanes.length}`);
  const text = JSON.stringify(audit);
  if (/guaranteed|win ?rate|expected return|recommended lane|arbitrage profit/i.test(text))
    bad.push('audit-claim-text');
  return bad;
}

/** Census of the recorded DEX observation surface, derived from
 *  the constants above at call time — counts of recorded legs,
 *  never a claim that any leg answered. Live answering is the
 *  governed fetch layer's Observation state, not this census. */
export interface DexObservationSurfaceCensus {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  kinds: DexDepthKind[];
  quoteLanes: string[];
  quoteSizesUsd: number[];
  pairSourceChains: string[];
  poolSourceChains: string[];
  gasEndpointLabels: string[];
  cw6Screens: string[];
  keyRequired: 'NONE_RECORDED_KEYLESS';
  note: string;
}
export function dexObservationSurfaceCensus(): DexObservationSurfaceCensus {
  return {
    execution: 'DISABLED', canExecute: false, observationOnly: true,
    kinds: [...DEXDEPTH_KINDS],
    quoteLanes: [...DEXDEPTH_QUOTE_LANES],
    quoteSizesUsd: [...DEXDEPTH_QUOTE_SIZES_USD],
    pairSourceChains: DEXDEPTH_PAIR_SOURCES.map((s) => s.chain),
    poolSourceChains: DEXDEPTH_POOL_SOURCES.map((s) => s.chain),
    gasEndpointLabels: DEXDEPTH_GAS_ENDPOINTS.map((s) => s.label),
    cw6Screens: Object.keys(DEXDEPTH_CW6).sort(),
    keyRequired: 'NONE_RECORDED_KEYLESS',
    note: 'Recorded observation legs only (keyless public read-only sources); this census does not claim any leg answered — answering is measured per fetch as LIVE/CACHED/NO_DATA. Execution DISABLED.',
  };
}
export function dexObservationSurfaceViolations(
  census: DexObservationSurfaceCensus = dexObservationSurfaceCensus(),
): string[] {
  const bad: string[] = [];
  if (census.execution !== 'DISABLED' || census.canExecute !== false ||
      !census.observationOnly)
    bad.push('surface-execution-surface');
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const fresh = dexObservationSurfaceCensus();
  if (!eq(census.kinds, fresh.kinds)) bad.push('surface-kinds-drift');
  if (!eq(census.quoteLanes, fresh.quoteLanes)) bad.push('surface-lanes-drift');
  if (!eq(census.quoteSizesUsd, fresh.quoteSizesUsd)) bad.push('surface-sizes-drift');
  if (new Set(census.kinds).size !== census.kinds.length)
    bad.push('surface-kinds-duplicate');
  if (census.quoteSizesUsd.some((s, i) =>
    i > 0 && s <= census.quoteSizesUsd[i - 1]))
    bad.push('surface-sizes-not-ascending');
  return bad;
}

/* ---- DEX quote evidence depth-5 (Wave4 DEX-INTEL5) ----------
 * Cross-lane agreement shape of one quote-ladder observation:
 * per size, the median measured out-per-USD and each measured
 * lane's signed deviation from that median in bps; per lane,
 * consecutive-size step classification. Arithmetic on recorded
 * quote observations only. A lane above the median is NOT
 * "best", a lane below is NOT "worst", and a divergent lane is
 * an observation to re-check — never a recommendation, never
 * an executable spread, never a return. NO_DATA lanes carry
 * null deviation (UNKNOWN, never 0 bps = fake agreement).
 * A median needs >=1 measured lane; dispersion/agreement
 * language needs >=2; with <2 the size is UNMEASURABLE for
 * agreement and says so instead of reporting 0. */
export const DEX_QUOTE_DIVERGENCE_BPS = 100;
export const DEX_QUOTE_FLAT_TOLERANCE_BPS = 0.5;

export interface DexQuoteSizeAgreement {
  sizeUsd: number;
  measuredLanes: number;
  noDataLanes: number;
  /** Median measured out-per-USD; null when nothing measured. */
  medianOutPerUsd: number | null;
  agreement: 'MEASURABLE' | 'UNMEASURABLE_LT2_MEASURED';
  lanes: {
    lane: string;
    state: 'MEASURED' | 'NO_DATA';
    /** Signed bps vs median; null for NO_DATA / no median. */
    deviationBpsVsMedian: number | null;
    divergent: boolean;
  }[];
  divergentLanes: string[];
  /** Max |deviation| among measured lanes; null if <2 measured
   *  (a single lane agreeing with itself is not agreement). */
  maxAbsDeviationBps: number | null;
}
export interface DexQuoteLaneSteps {
  lane: string;
  steps: {
    fromSizeUsd: number; toSizeUsd: number;
    kind: 'DEGRADED' | 'FLAT_WITHIN_TOLERANCE' | 'INVERTED_ANOMALY' | 'UNMEASURED';
    /** Signed change in out-per-USD, bps; null when UNMEASURED. */
    changeBps: number | null;
  }[];
  degraded: number; flat: number; inverted: number; unmeasured: number;
}
export interface DexQuoteEvidenceDepth5 {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  divergenceThresholdBps: number;
  flatToleranceBps: number;
  sizes: DexQuoteSizeAgreement[];
  lanes: DexQuoteLaneSteps[];
  measurableSizes: number[];
  unmeasurableSizes: number[];
  divergentObservations: number;
  stepTotals: { degraded: number; flat: number; inverted: number; unmeasured: number };
  note: string;
}

const medianOf = (xs: number[]): number | null => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

export function dexQuoteEvidenceDepth5(
  obs: DexQuoteLadderObservation,
): DexQuoteEvidenceDepth5 {
  const sorted = [...obs.sizes].sort((a, b) => a.sizeUsd - b.sizeUsd);
  const sizes: DexQuoteSizeAgreement[] = sorted.map((s) => {
    const measured = s.lanes.filter(
      (l) => l.state === 'MEASURED' && l.outPerUsd !== null && l.outPerUsd > 0);
    const median = medianOf(measured.map((l) => l.outPerUsd as number));
    const lanes = DEXDEPTH_QUOTE_LANES.map((lane) => {
      const cell = s.lanes.find((l) => l.lane === lane);
      const dev = cell?.state === 'MEASURED' && cell.outPerUsd !== null
        && median !== null && median > 0
        ? ((cell.outPerUsd - median) / median) * 10000 : null;
      return {
        lane,
        state: (cell?.state === 'MEASURED' ? 'MEASURED' : 'NO_DATA') as
          'MEASURED' | 'NO_DATA',
        deviationBpsVsMedian: dev,
        divergent: dev !== null && Math.abs(dev) > DEX_QUOTE_DIVERGENCE_BPS,
      };
    });
    const devs = lanes.map((l) => l.deviationBpsVsMedian)
      .filter((d): d is number => d !== null);
    return {
      sizeUsd: s.sizeUsd,
      measuredLanes: measured.length,
      noDataLanes: lanes.length - measured.length,
      medianOutPerUsd: median,
      agreement: measured.length >= 2
        ? 'MEASURABLE' as const : 'UNMEASURABLE_LT2_MEASURED' as const,
      lanes,
      divergentLanes: lanes.filter((l) => l.divergent).map((l) => l.lane),
      maxAbsDeviationBps: measured.length >= 2 && devs.length
        ? Math.max(...devs.map((d) => Math.abs(d))) : null,
    };
  });
  const lanes: DexQuoteLaneSteps[] = DEXDEPTH_QUOTE_LANES.map((lane) => {
    const steps: DexQuoteLaneSteps['steps'] = [];
    for (let i = 1; i < sorted.length; i += 1) {
      const a = sorted[i - 1].lanes.find((l) => l.lane === lane);
      const b = sorted[i].lanes.find((l) => l.lane === lane);
      if (a?.outPerUsd == null || b?.outPerUsd == null || a.outPerUsd <= 0) {
        steps.push({
          fromSizeUsd: sorted[i - 1].sizeUsd, toSizeUsd: sorted[i].sizeUsd,
          kind: 'UNMEASURED', changeBps: null,
        });
        continue;
      }
      const changeBps = ((b.outPerUsd - a.outPerUsd) / a.outPerUsd) * 10000;
      steps.push({
        fromSizeUsd: sorted[i - 1].sizeUsd, toSizeUsd: sorted[i].sizeUsd,
        kind: Math.abs(changeBps) <= DEX_QUOTE_FLAT_TOLERANCE_BPS
          ? 'FLAT_WITHIN_TOLERANCE'
          : changeBps > 0 ? 'INVERTED_ANOMALY' : 'DEGRADED',
        changeBps,
      });
    }
    return {
      lane, steps,
      degraded: steps.filter((x) => x.kind === 'DEGRADED').length,
      flat: steps.filter((x) => x.kind === 'FLAT_WITHIN_TOLERANCE').length,
      inverted: steps.filter((x) => x.kind === 'INVERTED_ANOMALY').length,
      unmeasured: steps.filter((x) => x.kind === 'UNMEASURED').length,
    };
  });
  return {
    ...DEXDEPTH_EXECUTION,
    divergenceThresholdBps: DEX_QUOTE_DIVERGENCE_BPS,
    flatToleranceBps: DEX_QUOTE_FLAT_TOLERANCE_BPS,
    sizes, lanes,
    measurableSizes: sizes.filter((s) => s.agreement === 'MEASURABLE')
      .map((s) => s.sizeUsd),
    unmeasurableSizes: sizes.filter((s) => s.agreement !== 'MEASURABLE')
      .map((s) => s.sizeUsd),
    divergentObservations: sizes.reduce(
      (acc, s) => acc + s.divergentLanes.length, 0),
    stepTotals: {
      degraded: lanes.reduce((acc, l) => acc + l.degraded, 0),
      flat: lanes.reduce((acc, l) => acc + l.flat, 0),
      inverted: lanes.reduce((acc, l) => acc + l.inverted, 0),
      unmeasured: lanes.reduce((acc, l) => acc + l.unmeasured, 0),
    },
    note: 'Depth-5 quote evidence: deviation from the measured median is an agreement shape only — above-median is not best, divergent is re-check not profit, NO_DATA deviation is null never 0, agreement under 2 measured lanes is UNMEASURABLE. Execution DISABLED.',
  };
}

/** Recompute-and-compare tamper check, same discipline as the
 *  depth-4 audit: a depth-5 packet that cannot be recomputed
 *  from the observation is not evidence. */
export function dexQuoteEvidenceDepth5Violations(
  obs: DexQuoteLadderObservation,
  packet: DexQuoteEvidenceDepth5 = dexQuoteEvidenceDepth5(obs),
): string[] {
  const bad: string[] = [...dexQuoteLadderViolations(obs)];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.signing !== 'DISABLED' ||
      packet.broadcast !== 'DISABLED')
    bad.push('depth5-execution-surface');
  const fresh = dexQuoteEvidenceDepth5(obs);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.sizes, fresh.sizes)) bad.push('depth5-sizes-drift');
  if (!eq(packet.lanes, fresh.lanes)) bad.push('depth5-lanes-drift');
  if (!eq(packet.measurableSizes, fresh.measurableSizes) ||
      !eq(packet.unmeasurableSizes, fresh.unmeasurableSizes))
    bad.push('depth5-measurable-drift');
  if (packet.divergentObservations !== fresh.divergentObservations ||
      !eq(packet.stepTotals, fresh.stepTotals))
    bad.push('depth5-totals-drift');
  if (packet.divergenceThresholdBps !== DEX_QUOTE_DIVERGENCE_BPS ||
      packet.flatToleranceBps !== DEX_QUOTE_FLAT_TOLERANCE_BPS)
    bad.push('depth5-threshold-drift');
  for (const s of packet.sizes) {
    if (s.measuredLanes < 2 && s.maxAbsDeviationBps !== null)
      bad.push(`${s.sizeUsd}:depth5-agreement-without-two-measured`);
    for (const l of s.lanes)
      if (l.state === 'NO_DATA' && l.deviationBpsVsMedian !== null)
        bad.push(`${s.sizeUsd}:${l.lane}:depth5-no-data-with-deviation`);
  }
  const text = JSON.stringify(packet);
  if (/guaranteed|win ?rate|expected return|recommended lane|best lane|apy/i.test(text))
    bad.push('depth5-claim-text');
  return bad;
}

/* ---- DEX quote/liquidity/risk evidence depth-6 (Wave5
 * DEX-INTEL6) -------------------------------------------------
 * Quote: robust dispersion (median absolute deviation), sign
 * shape around the median, leave-one-out median sensitivity
 * (how far the median itself moves if one measured lane is
 * dropped — a fragility observation for few-lane medians, not
 * a lane ranking), divergent-lane persistence across sizes,
 * and the median's own cross-size steps.
 * Liquidity/risk: structured census over caller-supplied
 * pair/pool/curve payloads and safety entries. The row
 * parsers above drop records with unreadable liquidity; this
 * census COUNTS them (missing/invalid, reported-zero, and
 * positive-measured are three different states, never merged).
 * Source-reported liquidity/reserve/total is not executable
 * depth for any size, turnover (24h volume / liquidity) is an
 * activity shape not a return, concentration (top record's
 * share of the measured sum) is not a quality score, and a
 * safety simulation is never a verdict. Absent input is
 * NOT_SUPPLIED, never zero records. Pure: fetches nothing. */
export interface DexQuoteSizeDepth6 {
  sizeUsd: number;
  measuredLanes: number;
  medianOutPerUsd: number | null;
  /** Median |deviation from median| in bps; null under 2
   *  measured lanes (one lane has no dispersion to report). */
  madBps: number | null;
  /** Sign shape vs median, flat tolerance = at-median. Counts
   *  of measured lanes only; NO_DATA lanes are in neither. */
  aboveMedian: number;
  belowMedian: number;
  atMedian: number;
  leaveOneOut: {
    state: 'MEASURABLE' | 'UNMEASURABLE_LT3_MEASURED';
    /** Largest |median shift| in bps when one measured lane is
     *  dropped; null when UNMEASURABLE, never 0-as-stable. */
    maxMedianShiftBps: number | null;
    /** Lane whose removal moves the median most (first in lane
     *  order on a tie). Sensitivity, not blame or merit. */
    mostSensitiveLane: string | null;
  };
}
export interface DexQuoteLanePersistence {
  lane: string;
  measuredSizes: number[];
  divergentSizes: number[];
  aboveMedianSizes: number[];
  belowMedianSizes: number[];
  persistence:
    | 'DIVERGENT_EVERY_MEASURED' | 'DIVERGENT_SOME_MEASURED'
    | 'NEVER_DIVERGENT_MEASURED' | 'UNMEASURED_NO_SIZES';
}
export interface DexQuoteEvidenceDepth6 {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  divergenceThresholdBps: number;
  flatToleranceBps: number;
  sizes: DexQuoteSizeDepth6[];
  lanes: DexQuoteLanePersistence[];
  /** The per-size median's own consecutive-size steps. */
  medianSteps: {
    fromSizeUsd: number; toSizeUsd: number;
    kind: 'DEGRADED' | 'FLAT_WITHIN_TOLERANCE' | 'INVERTED_ANOMALY' | 'UNMEASURED';
    changeBps: number | null;
  }[];
  persistentDivergentLanes: string[];
  fragileMedianSizes: number[];
  note: string;
}
/** A median whose leave-one-out shift exceeds the divergence
 *  threshold is flagged fragile: it rests on too few lanes to
 *  read as agreement. Flag = re-check, not a trade signal. */
export const DEX_QUOTE_FRAGILE_MEDIAN_BPS = DEX_QUOTE_DIVERGENCE_BPS;

export function dexQuoteEvidenceDepth6(
  obs: DexQuoteLadderObservation,
): DexQuoteEvidenceDepth6 {
  const d5 = dexQuoteEvidenceDepth5(obs);
  const sizes: DexQuoteSizeDepth6[] = d5.sizes.map((s) => {
    const measured = s.lanes.filter(
      (l) => l.state === 'MEASURED' && l.deviationBpsVsMedian !== null);
    const devs = measured.map((l) => l.deviationBpsVsMedian as number);
    let loo: DexQuoteSizeDepth6['leaveOneOut'] = {
      state: 'UNMEASURABLE_LT3_MEASURED',
      maxMedianShiftBps: null, mostSensitiveLane: null,
    };
    if (measured.length >= 3 && s.medianOutPerUsd !== null && s.medianOutPerUsd > 0) {
      const raw = [...obs.sizes].sort((a, b) => a.sizeUsd - b.sizeUsd)
        .find((x) => x.sizeUsd === s.sizeUsd);
      let bestShift = -1;
      let bestLane: string | null = null;
      for (const drop of measured) {
        const rest = (raw?.lanes ?? [])
          .filter((l) => l.lane !== drop.lane && l.state === 'MEASURED'
            && l.outPerUsd !== null && l.outPerUsd > 0)
          .map((l) => l.outPerUsd as number);
        const m = medianOf(rest);
        if (m === null) continue;
        const shift = Math.abs((m - s.medianOutPerUsd) / s.medianOutPerUsd) * 10000;
        if (shift > bestShift) { bestShift = shift; bestLane = drop.lane; }
      }
      loo = {
        state: 'MEASURABLE',
        maxMedianShiftBps: bestLane === null ? null : bestShift,
        mostSensitiveLane: bestLane,
      };
    }
    return {
      sizeUsd: s.sizeUsd,
      measuredLanes: s.measuredLanes,
      medianOutPerUsd: s.medianOutPerUsd,
      madBps: measured.length >= 2
        ? medianOf(devs.map((d) => Math.abs(d))) : null,
      aboveMedian: devs.filter((d) => d > DEX_QUOTE_FLAT_TOLERANCE_BPS).length,
      belowMedian: devs.filter((d) => d < -DEX_QUOTE_FLAT_TOLERANCE_BPS).length,
      atMedian: devs.filter(
        (d) => Math.abs(d) <= DEX_QUOTE_FLAT_TOLERANCE_BPS).length,
      leaveOneOut: loo,
    };
  });
  const lanes: DexQuoteLanePersistence[] = DEXDEPTH_QUOTE_LANES.map((lane) => {
    const cells = d5.sizes.map((s) => ({
      sizeUsd: s.sizeUsd,
      cell: s.lanes.find((l) => l.lane === lane),
    })).filter((c) => c.cell?.state === 'MEASURED');
    const divergentSizes = cells.filter((c) => c.cell?.divergent)
      .map((c) => c.sizeUsd);
    return {
      lane,
      measuredSizes: cells.map((c) => c.sizeUsd),
      divergentSizes,
      aboveMedianSizes: cells.filter((c) =>
        (c.cell?.deviationBpsVsMedian ?? 0) > DEX_QUOTE_FLAT_TOLERANCE_BPS)
        .map((c) => c.sizeUsd),
      belowMedianSizes: cells.filter((c) =>
        (c.cell?.deviationBpsVsMedian ?? 0) < -DEX_QUOTE_FLAT_TOLERANCE_BPS)
        .map((c) => c.sizeUsd),
      persistence: cells.length === 0 ? 'UNMEASURED_NO_SIZES'
        : divergentSizes.length === 0 ? 'NEVER_DIVERGENT_MEASURED'
        : divergentSizes.length === cells.length
          ? 'DIVERGENT_EVERY_MEASURED' : 'DIVERGENT_SOME_MEASURED',
    };
  });
  const medianSteps: DexQuoteEvidenceDepth6['medianSteps'] = [];
  for (let i = 1; i < sizes.length; i += 1) {
    const a = sizes[i - 1].medianOutPerUsd;
    const b = sizes[i].medianOutPerUsd;
    if (a === null || b === null || a <= 0) {
      medianSteps.push({
        fromSizeUsd: sizes[i - 1].sizeUsd, toSizeUsd: sizes[i].sizeUsd,
        kind: 'UNMEASURED', changeBps: null,
      });
      continue;
    }
    const changeBps = ((b - a) / a) * 10000;
    medianSteps.push({
      fromSizeUsd: sizes[i - 1].sizeUsd, toSizeUsd: sizes[i].sizeUsd,
      kind: Math.abs(changeBps) <= DEX_QUOTE_FLAT_TOLERANCE_BPS
        ? 'FLAT_WITHIN_TOLERANCE'
        : changeBps > 0 ? 'INVERTED_ANOMALY' : 'DEGRADED',
      changeBps,
    });
  }
  return {
    ...DEXDEPTH_EXECUTION,
    divergenceThresholdBps: DEX_QUOTE_DIVERGENCE_BPS,
    flatToleranceBps: DEX_QUOTE_FLAT_TOLERANCE_BPS,
    sizes, lanes, medianSteps,
    persistentDivergentLanes: lanes
      .filter((l) => l.persistence === 'DIVERGENT_EVERY_MEASURED')
      .map((l) => l.lane),
    fragileMedianSizes: sizes.filter((s) =>
      s.leaveOneOut.maxMedianShiftBps !== null
      && s.leaveOneOut.maxMedianShiftBps > DEX_QUOTE_FRAGILE_MEDIAN_BPS)
      .map((s) => s.sizeUsd),
    note: 'Depth-6 quote evidence: MAD and sign shape describe agreement among simultaneous quote observations; leave-one-out shift measures median fragility, not lane merit; persistent divergence and a fragile median are re-check flags, never a recommendation or an executable spread. Execution DISABLED.',
  };
}

export function dexQuoteEvidenceDepth6Violations(
  obs: DexQuoteLadderObservation,
  packet: DexQuoteEvidenceDepth6 = dexQuoteEvidenceDepth6(obs),
): string[] {
  const bad: string[] = [...dexQuoteEvidenceDepth5Violations(obs)];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.signing !== 'DISABLED' ||
      packet.broadcast !== 'DISABLED')
    bad.push('depth6-execution-surface');
  const fresh = dexQuoteEvidenceDepth6(obs);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.sizes, fresh.sizes)) bad.push('depth6-sizes-drift');
  if (!eq(packet.lanes, fresh.lanes)) bad.push('depth6-lanes-drift');
  if (!eq(packet.medianSteps, fresh.medianSteps))
    bad.push('depth6-median-steps-drift');
  if (!eq(packet.persistentDivergentLanes, fresh.persistentDivergentLanes) ||
      !eq(packet.fragileMedianSizes, fresh.fragileMedianSizes))
    bad.push('depth6-flags-drift');
  if (packet.divergenceThresholdBps !== DEX_QUOTE_DIVERGENCE_BPS ||
      packet.flatToleranceBps !== DEX_QUOTE_FLAT_TOLERANCE_BPS)
    bad.push('depth6-threshold-drift');
  for (const s of packet.sizes) {
    if (s.measuredLanes < 2 && s.madBps !== null)
      bad.push(`${s.sizeUsd}:depth6-mad-without-two-measured`);
    if (s.measuredLanes < 3 &&
        (s.leaveOneOut.state !== 'UNMEASURABLE_LT3_MEASURED' ||
         s.leaveOneOut.maxMedianShiftBps !== null))
      bad.push(`${s.sizeUsd}:depth6-loo-without-three-measured`);
    if (s.aboveMedian + s.belowMedian + s.atMedian !== s.measuredLanes)
      bad.push(`${s.sizeUsd}:depth6-sign-shape-sum`);
  }
  const text = JSON.stringify(packet);
  if (/guaranteed|win ?rate|expected return|recommended lane|best lane|apy/i.test(text))
    bad.push('depth6-claim-text');
  return bad;
}

/** Caller-supplied payloads only. A key absent = NOT_SUPPLIED;
 *  a key present with an unreadable/empty payload = supplied
 *  but no measured records — the two never collapse. */
export interface DexLiquidityRiskInput {
  pairs?: unknown;
  pools?: unknown;
  curve?: unknown;
  safety?: readonly DexDepthSafetyEntry[];
}
export interface DexLiquiditySourceCensus {
  source: 'pairs' | 'pools' | 'curve';
  state: 'NOT_SUPPLIED' | 'MEASURED' | 'NO_MEASURED_RECORDS';
  /** Records in the supplied payload; null when NOT_SUPPLIED
   *  or the payload shape is unreadable (never 0-as-empty). */
  recordsSeen: number | null;
  positiveMeasured: number;
  reportedZero: number;
  missingOrInvalid: number;
  medianUsd: number | null;
  minUsd: number | null;
  maxUsd: number | null;
  /** Top record / sum of positive measured, in [0,1]; null
   *  when nothing positive measured. Concentration shape of
   *  source-reported figures, not executable depth. */
  topShareOfMeasured: number | null;
  turnoverState: 'MEASURED_FIELD' | 'NOT_IN_SOURCE_SHAPE' | 'NOT_SUPPLIED';
  /** Records with positive liquidity and measured 24h volume. */
  turnoverMeasured: number | null;
  /** Of those, 24h volume above reported liquidity. Activity
   *  shape to re-check, not a return and not a risk verdict. */
  turnoverAboveOne: number | null;
  medianTurnover: number | null;
}
export interface DexSafetyCensus {
  state: 'NOT_SUPPLIED' | 'MEASURED' | 'NO_MEASURED_RECORDS';
  entries: number | null;
  answered: number;
  noData: number;
  flagged: number;
  noFlag: number;
  unknownVerdict: number;
  buyTaxMeasured: number;
  sellTaxMeasured: number;
  bothTaxMeasured: number;
  /** Source-reported tax figures, units as reported — counted
   *  and bounded, never converted into a cost quote. */
  maxBuyTaxSourceUnits: number | null;
  maxSellTaxSourceUnits: number | null;
  maxAbsTaxDifferenceSourceUnits: number | null;
}
export interface DexLiquidityRiskEvidenceDepth6 {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  sources: DexLiquiditySourceCensus[];
  safety: DexSafetyCensus;
  sourcesSupplied: number;
  sourcesMeasured: number;
  note: string;
}

function liquidityCensus(
  source: DexLiquiditySourceCensus['source'],
  supplied: boolean,
  records: { usd: number | null; vol: number | null }[] | null,
  hasVolume: boolean,
): DexLiquiditySourceCensus {
  const base: DexLiquiditySourceCensus = {
    source, state: 'NOT_SUPPLIED', recordsSeen: null,
    positiveMeasured: 0, reportedZero: 0, missingOrInvalid: 0,
    medianUsd: null, minUsd: null, maxUsd: null,
    topShareOfMeasured: null,
    turnoverState: 'NOT_SUPPLIED',
    turnoverMeasured: null, turnoverAboveOne: null, medianTurnover: null,
  };
  if (!supplied) return base;
  const rows = records ?? [];
  const positive = rows.map((r) => r.usd)
    .filter((x): x is number => x !== null && x > 0);
  const turnovers = hasVolume
    ? rows.filter((r) => r.usd !== null && r.usd > 0
        && r.vol !== null && r.vol >= 0)
        .map((r) => (r.vol as number) / (r.usd as number))
    : [];
  return {
    ...base,
    state: positive.length ? 'MEASURED' : 'NO_MEASURED_RECORDS',
    recordsSeen: records === null ? null : rows.length,
    positiveMeasured: positive.length,
    reportedZero: rows.filter((r) => r.usd === 0).length,
    missingOrInvalid: rows.filter((r) => r.usd === null || r.usd < 0).length,
    medianUsd: medianOf(positive),
    minUsd: positive.length ? Math.min(...positive) : null,
    maxUsd: positive.length ? Math.max(...positive) : null,
    topShareOfMeasured: positive.length
      ? Math.max(...positive) / positive.reduce((a, x) => a + x, 0) : null,
    turnoverState: hasVolume ? 'MEASURED_FIELD' : 'NOT_IN_SOURCE_SHAPE',
    turnoverMeasured: hasVolume ? turnovers.length : null,
    turnoverAboveOne: hasVolume
      ? turnovers.filter((t) => t > 1).length : null,
    medianTurnover: hasVolume ? medianOf(turnovers) : null,
  };
}

export function dexLiquidityRiskEvidenceDepth6(
  input: DexLiquidityRiskInput = {},
): DexLiquidityRiskEvidenceDepth6 {
  const pairRows = Array.isArray(input.pairs)
    ? input.pairs.map((p) => {
        const r = rec(p);
        return {
          usd: n(rec(r?.liquidity)?.usd),
          vol: n(rec(r?.volume)?.h24),
        };
      }) : null;
  const poolList = rec(input.pools)?.data;
  const poolRows = Array.isArray(poolList)
    ? poolList.map((p) => {
        const a = rec(rec(p)?.attributes);
        return { usd: n(a?.reserve_in_usd), vol: n(rec(a?.volume_usd)?.h24) };
      }) : null;
  const curveList = rec(rec(input.curve)?.data)?.poolData;
  const curveRows = Array.isArray(curveList)
    ? curveList.map((p) => ({ usd: n(rec(p)?.usdTotal), vol: null }))
    : null;
  const sources = [
    liquidityCensus('pairs', 'pairs' in input, pairRows, true),
    liquidityCensus('pools', 'pools' in input, poolRows, true),
    liquidityCensus('curve', 'curve' in input, curveRows, false),
  ];

  const safetySupplied = 'safety' in input && input.safety !== undefined;
  const entries = safetySupplied ? [...(input.safety ?? [])] : [];
  const answeredEntries = entries.filter((e) => e.answered);
  const verdictOf = (e: DexDepthSafetyEntry) =>
    rec(rec(e.payload)?.honeypotResult)?.isHoneypot;
  const buyTaxes = answeredEntries
    .map((e) => n(rec(rec(e.payload)?.simulationResult)?.buyTax))
    .filter((x): x is number => x !== null && x >= 0);
  const sellTaxes = answeredEntries
    .map((e) => n(rec(rec(e.payload)?.simulationResult)?.sellTax))
    .filter((x): x is number => x !== null && x >= 0);
  const taxDiffs = answeredEntries.map((e) => {
    const sim = rec(rec(e.payload)?.simulationResult);
    const b = n(sim?.buyTax);
    const s = n(sim?.sellTax);
    return b !== null && b >= 0 && s !== null && s >= 0
      ? Math.abs(b - s) : null;
  }).filter((x): x is number => x !== null);
  const safety: DexSafetyCensus = {
    state: !safetySupplied ? 'NOT_SUPPLIED'
      : answeredEntries.length ? 'MEASURED' : 'NO_MEASURED_RECORDS',
    entries: safetySupplied ? entries.length : null,
    answered: answeredEntries.length,
    noData: entries.length - answeredEntries.length,
    flagged: answeredEntries.filter((e) => verdictOf(e) === true).length,
    noFlag: answeredEntries.filter((e) => verdictOf(e) === false).length,
    unknownVerdict: answeredEntries.filter(
      (e) => typeof verdictOf(e) !== 'boolean').length,
    buyTaxMeasured: buyTaxes.length,
    sellTaxMeasured: sellTaxes.length,
    bothTaxMeasured: taxDiffs.length,
    maxBuyTaxSourceUnits: buyTaxes.length ? Math.max(...buyTaxes) : null,
    maxSellTaxSourceUnits: sellTaxes.length ? Math.max(...sellTaxes) : null,
    maxAbsTaxDifferenceSourceUnits:
      taxDiffs.length ? Math.max(...taxDiffs) : null,
  };
  return {
    ...DEXDEPTH_EXECUTION,
    sources, safety,
    sourcesSupplied: sources.filter((s) => s.state !== 'NOT_SUPPLIED').length
      + (safetySupplied ? 1 : 0),
    sourcesMeasured: sources.filter((s) => s.state === 'MEASURED').length
      + (safety.state === 'MEASURED' ? 1 : 0),
    note: 'Depth-6 liquidity/risk census of supplied payloads only: missing/invalid, reported-zero, and positive-measured records are counted separately; source-reported liquidity is not executable depth, turnover and concentration are shapes to re-check, and a safety simulation is never a verdict. Absent input is NOT_SUPPLIED, never zero. Execution DISABLED.',
  };
}

export function dexLiquidityRiskEvidenceDepth6Violations(
  input: DexLiquidityRiskInput = {},
  packet: DexLiquidityRiskEvidenceDepth6 =
    dexLiquidityRiskEvidenceDepth6(input),
): string[] {
  const bad: string[] = [];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.signing !== 'DISABLED' ||
      packet.broadcast !== 'DISABLED')
    bad.push('liquidity-risk-execution-surface');
  const fresh = dexLiquidityRiskEvidenceDepth6(input);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.sources, fresh.sources)) bad.push('liquidity-sources-drift');
  if (!eq(packet.safety, fresh.safety)) bad.push('safety-census-drift');
  if (packet.sourcesSupplied !== fresh.sourcesSupplied ||
      packet.sourcesMeasured !== fresh.sourcesMeasured)
    bad.push('liquidity-source-count-drift');
  for (const s of packet.sources) {
    if (s.recordsSeen !== null &&
        s.positiveMeasured + s.reportedZero + s.missingOrInvalid
          !== s.recordsSeen)
      bad.push(`${s.source}:liquidity-record-sum`);
    if (s.topShareOfMeasured !== null &&
        (s.topShareOfMeasured < 0 || s.topShareOfMeasured > 1))
      bad.push(`${s.source}:top-share-out-of-range`);
    if (s.state === 'NOT_SUPPLIED' && s.recordsSeen !== null)
      bad.push(`${s.source}:not-supplied-with-records`);
    if (s.turnoverState === 'NOT_IN_SOURCE_SHAPE' &&
        s.medianTurnover !== null)
      bad.push(`${s.source}:turnover-invented-for-source-shape`);
  }
  const sf = packet.safety;
  if (sf.entries !== null && sf.answered + sf.noData !== sf.entries)
    bad.push('safety-entry-sum');
  if (sf.flagged + sf.noFlag + sf.unknownVerdict !== sf.answered)
    bad.push('safety-verdict-sum');
  const text = JSON.stringify(packet);
  if (/guaranteed|win ?rate|expected return|recommended|best pool|apy|"SAFE"/i.test(text))
    bad.push('liquidity-risk-claim-text');
  return bad;
}

/* ---- DEX quote/liquidity/risk evidence depth-7 (Wave6
 * DEX-INTEL DEPTH7) --------------------------------------------
 * Quote: pairwise lane agreement (every measured pair's
 * symmetric gap, pairs lost to NO_DATA counted, never read as
 * agreement), deviation bands around the median, mean-vs-
 * median gap (outlier pull on the mean, not a price), a
 * trimmed median dropping one min + one max (needs >=4
 * measured, else UNMEASURABLE with nulls), and per-lane
 * coverage/rank transitions across sizes (dropout to NO_DATA
 * and return counted separately; observed rank is order among
 * simultaneous quotes, never merit or a recommendation).
 * Liquidity/risk: concentration depth (top-two share, sum of
 * squared shares, records to reach half the measured sum,
 * above/at-or-below median split), source-reported liquidity
 * bands, a volume census counted on its own (positive / zero
 * / missing, never merged into liquidity), and safety risk-
 * text + tax-asymmetry shapes. Concentration/bands/volume are
 * source-reported shapes, not executable depth, not a return,
 * not a quality score; a safety simulation is never a verdict.
 * Absent input stays NOT_SUPPLIED, never zero. Pure. */
export interface DexQuoteSizeDepth7 {
  sizeUsd: number;
  measuredLanes: number;
  noDataLanes: number;
  medianOutPerUsd: number | null;
  meanOutPerUsd: number | null;
  /** Signed (mean-median)/median bps; null under 2 measured
   *  (one lane's mean agreeing with itself proves nothing). */
  meanMedianGapBps: number | null;
  pairwise: {
    totalPairs: number;
    measuredPairs: number;
    /** Pairs with a NO_DATA side: unmeasured, not agreement. */
    unmeasuredPairs: number;
    withinThresholdPairs: number;
    beyondThresholdPairs: number;
    /** Largest symmetric pair gap bps; null under 2 measured. */
    maxPairwiseGapBps: number | null;
  };
  /** |deviation vs median| bands; sums to measuredLanes. */
  bands: {
    withinFlat: number;
    withinThreshold: number;
    beyondThreshold: number;
  };
  trimmedMedian: {
    state: 'MEASURABLE' | 'UNMEASURABLE_LT4_MEASURED';
    trimmedMedianOutPerUsd: number | null;
    shiftBpsVsMedian: number | null;
  };
}
export interface DexQuoteLaneTransitions {
  lane: string;
  transitions: {
    fromSizeUsd: number; toSizeUsd: number;
    kind: 'STAYED_MEASURED' | 'DROPPED_TO_NO_DATA'
      | 'RETURNED_FROM_NO_DATA' | 'STAYED_NO_DATA';
    /** Observed rank by out-per-USD among measured lanes at
     *  that size (1 = highest observed, ties share a rank);
     *  null when NO_DATA. Order only, never merit. */
    rankFrom: number | null;
    rankTo: number | null;
    rankChange: number | null;
  }[];
  stayedMeasured: number;
  droppedToNoData: number;
  returnedFromNoData: number;
  stayedNoData: number;
  rankChanged: number;
  rankUnchanged: number;
  maxAbsRankChange: number | null;
}
export interface DexQuoteEvidenceDepth7 {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  divergenceThresholdBps: number;
  flatToleranceBps: number;
  sizes: DexQuoteSizeDepth7[];
  lanes: DexQuoteLaneTransitions[];
  dropoutTransitions: number;
  returnTransitions: number;
  beyondThresholdPairs: number;
  sizesWithBeyondThresholdPair: number[];
  note: string;
}

export function dexQuoteEvidenceDepth7(
  obs: DexQuoteLadderObservation,
): DexQuoteEvidenceDepth7 {
  const sorted = [...obs.sizes].sort((a, b) => a.sizeUsd - b.sizeUsd);
  const d5 = dexQuoteEvidenceDepth5(obs);
  const totalPairs = (DEXDEPTH_QUOTE_LANES.length
    * (DEXDEPTH_QUOTE_LANES.length - 1)) / 2;
  const sizes: DexQuoteSizeDepth7[] = sorted.map((s, si) => {
    const measured = s.lanes.filter(
      (l) => l.state === 'MEASURED' && l.outPerUsd !== null && l.outPerUsd > 0);
    const vals = measured.map((l) => l.outPerUsd as number);
    const median = d5.sizes[si]?.medianOutPerUsd ?? null;
    const mean = vals.length
      ? vals.reduce((a, x) => a + x, 0) / vals.length : null;
    let within = 0;
    let beyond = 0;
    let maxGap: number | null = null;
    for (let i = 0; i < vals.length; i += 1) {
      for (let j = i + 1; j < vals.length; j += 1) {
        const gap = (Math.abs(vals[i] - vals[j])
          / ((vals[i] + vals[j]) / 2)) * 10000;
        if (gap > DEX_QUOTE_DIVERGENCE_BPS) beyond += 1;
        else within += 1;
        if (maxGap === null || gap > maxGap) maxGap = gap;
      }
    }
    const devs = (d5.sizes[si]?.lanes ?? [])
      .map((l) => l.deviationBpsVsMedian)
      .filter((d): d is number => d !== null);
    const trimmedVals = vals.length >= 4
      ? [...vals].sort((a, b) => a - b).slice(1, -1) : [];
    const trimmedMedian = trimmedVals.length ? medianOf(trimmedVals) : null;
    return {
      sizeUsd: s.sizeUsd,
      measuredLanes: measured.length,
      noDataLanes: s.lanes.length - measured.length,
      medianOutPerUsd: median,
      meanOutPerUsd: mean,
      meanMedianGapBps: vals.length >= 2 && mean !== null
        && median !== null && median > 0
        ? ((mean - median) / median) * 10000 : null,
      pairwise: {
        totalPairs,
        measuredPairs: within + beyond,
        unmeasuredPairs: totalPairs - within - beyond,
        withinThresholdPairs: within,
        beyondThresholdPairs: beyond,
        maxPairwiseGapBps: vals.length >= 2 ? maxGap : null,
      },
      bands: {
        withinFlat: devs.filter(
          (d) => Math.abs(d) <= DEX_QUOTE_FLAT_TOLERANCE_BPS).length,
        withinThreshold: devs.filter((d) =>
          Math.abs(d) > DEX_QUOTE_FLAT_TOLERANCE_BPS
          && Math.abs(d) <= DEX_QUOTE_DIVERGENCE_BPS).length,
        beyondThreshold: devs.filter(
          (d) => Math.abs(d) > DEX_QUOTE_DIVERGENCE_BPS).length,
      },
      trimmedMedian: {
        state: vals.length >= 4
          ? 'MEASURABLE' as const : 'UNMEASURABLE_LT4_MEASURED' as const,
        trimmedMedianOutPerUsd: trimmedMedian,
        shiftBpsVsMedian: trimmedMedian !== null && median !== null
          && median > 0
          ? ((trimmedMedian - median) / median) * 10000 : null,
      },
    };
  });
  const rankAt = (si: number, lane: string): number | null => {
    const cell = sorted[si]?.lanes.find((l) => l.lane === lane);
    if (!cell || cell.state !== 'MEASURED' || cell.outPerUsd === null)
      return null;
    return 1 + sorted[si].lanes.filter((l) =>
      l.state === 'MEASURED' && l.outPerUsd !== null
      && l.outPerUsd > (cell.outPerUsd as number)).length;
  };
  const lanes: DexQuoteLaneTransitions[] = DEXDEPTH_QUOTE_LANES.map((lane) => {
    const transitions: DexQuoteLaneTransitions['transitions'] = [];
    for (let i = 1; i < sorted.length; i += 1) {
      const rankFrom = rankAt(i - 1, lane);
      const rankTo = rankAt(i, lane);
      transitions.push({
        fromSizeUsd: sorted[i - 1].sizeUsd,
        toSizeUsd: sorted[i].sizeUsd,
        kind: rankFrom !== null && rankTo !== null ? 'STAYED_MEASURED'
          : rankFrom !== null ? 'DROPPED_TO_NO_DATA'
          : rankTo !== null ? 'RETURNED_FROM_NO_DATA' : 'STAYED_NO_DATA',
        rankFrom, rankTo,
        rankChange: rankFrom !== null && rankTo !== null
          ? rankTo - rankFrom : null,
      });
    }
    const changes = transitions.map((t) => t.rankChange)
      .filter((c): c is number => c !== null);
    return {
      lane, transitions,
      stayedMeasured: transitions.filter(
        (t) => t.kind === 'STAYED_MEASURED').length,
      droppedToNoData: transitions.filter(
        (t) => t.kind === 'DROPPED_TO_NO_DATA').length,
      returnedFromNoData: transitions.filter(
        (t) => t.kind === 'RETURNED_FROM_NO_DATA').length,
      stayedNoData: transitions.filter(
        (t) => t.kind === 'STAYED_NO_DATA').length,
      rankChanged: changes.filter((c) => c !== 0).length,
      rankUnchanged: changes.filter((c) => c === 0).length,
      maxAbsRankChange: changes.length
        ? Math.max(...changes.map((c) => Math.abs(c))) : null,
    };
  });
  return {
    ...DEXDEPTH_EXECUTION,
    divergenceThresholdBps: DEX_QUOTE_DIVERGENCE_BPS,
    flatToleranceBps: DEX_QUOTE_FLAT_TOLERANCE_BPS,
    sizes, lanes,
    dropoutTransitions: lanes.reduce(
      (acc, l) => acc + l.droppedToNoData, 0),
    returnTransitions: lanes.reduce(
      (acc, l) => acc + l.returnedFromNoData, 0),
    beyondThresholdPairs: sizes.reduce(
      (acc, s) => acc + s.pairwise.beyondThresholdPairs, 0),
    sizesWithBeyondThresholdPair: sizes
      .filter((s) => s.pairwise.beyondThresholdPairs > 0)
      .map((s) => s.sizeUsd),
    note: 'Depth-7 quote evidence: pairwise gaps, deviation bands, mean-median gap and trimmed median describe agreement among simultaneous quote observations; NO_DATA pairs are unmeasured never agreement, a dropout is a coverage fact, and observed rank is order only — never merit, a recommendation, or an executable spread. Execution DISABLED.',
  };
}

export function dexQuoteEvidenceDepth7Violations(
  obs: DexQuoteLadderObservation,
  packet: DexQuoteEvidenceDepth7 = dexQuoteEvidenceDepth7(obs),
): string[] {
  const bad: string[] = [...dexQuoteEvidenceDepth6Violations(obs)];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.signing !== 'DISABLED' ||
      packet.broadcast !== 'DISABLED')
    bad.push('depth7-execution-surface');
  const fresh = dexQuoteEvidenceDepth7(obs);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.sizes, fresh.sizes)) bad.push('depth7-sizes-drift');
  if (!eq(packet.lanes, fresh.lanes)) bad.push('depth7-lanes-drift');
  if (packet.dropoutTransitions !== fresh.dropoutTransitions ||
      packet.returnTransitions !== fresh.returnTransitions ||
      packet.beyondThresholdPairs !== fresh.beyondThresholdPairs ||
      !eq(packet.sizesWithBeyondThresholdPair,
        fresh.sizesWithBeyondThresholdPair))
    bad.push('depth7-totals-drift');
  if (packet.divergenceThresholdBps !== DEX_QUOTE_DIVERGENCE_BPS ||
      packet.flatToleranceBps !== DEX_QUOTE_FLAT_TOLERANCE_BPS)
    bad.push('depth7-threshold-drift');
  for (const s of packet.sizes) {
    if (s.pairwise.measuredPairs + s.pairwise.unmeasuredPairs
        !== s.pairwise.totalPairs ||
        s.pairwise.withinThresholdPairs + s.pairwise.beyondThresholdPairs
          !== s.pairwise.measuredPairs)
      bad.push(`${s.sizeUsd}:depth7-pair-sum`);
    if (s.bands.withinFlat + s.bands.withinThreshold
        + s.bands.beyondThreshold !== s.measuredLanes)
      bad.push(`${s.sizeUsd}:depth7-band-sum`);
    if (s.measuredLanes < 2 && (s.meanMedianGapBps !== null ||
        s.pairwise.maxPairwiseGapBps !== null))
      bad.push(`${s.sizeUsd}:depth7-gap-without-two-measured`);
    if (s.measuredLanes < 4 &&
        (s.trimmedMedian.state !== 'UNMEASURABLE_LT4_MEASURED' ||
         s.trimmedMedian.trimmedMedianOutPerUsd !== null ||
         s.trimmedMedian.shiftBpsVsMedian !== null))
      bad.push(`${s.sizeUsd}:depth7-trimmed-without-four-measured`);
  }
  for (const l of packet.lanes) {
    if (l.stayedMeasured + l.droppedToNoData + l.returnedFromNoData
        + l.stayedNoData !== l.transitions.length)
      bad.push(`${l.lane}:depth7-transition-sum`);
    if (l.rankChanged + l.rankUnchanged !== l.stayedMeasured)
      bad.push(`${l.lane}:depth7-rank-change-sum`);
  }
  const text = JSON.stringify(packet);
  if (/guaranteed|win ?rate|expected return|recommended lane|best lane|apy/i.test(text))
    bad.push('depth7-claim-text');
  return bad;
}

export interface DexLiquiditySourceDepth7 {
  source: 'pairs' | 'pools' | 'curve';
  state: 'NOT_SUPPLIED' | 'MEASURED' | 'NO_MEASURED_RECORDS';
  recordsSeen: number | null;
  positiveMeasured: number;
  reportedZero: number;
  missingOrInvalid: number;
  concentration: {
    /** Top two records / measured sum; null when none positive. */
    topTwoShareOfMeasured: number | null;
    /** Sum of squared shares in [0,1]; concentration shape of
     *  source-reported figures, not a quality score. */
    sumSquaresShare: number | null;
    /** Fewest largest records reaching half the measured sum. */
    recordsToHalfMeasured: number | null;
    aboveMedian: number;
    atOrBelowMedian: number;
  };
  /** Source-reported liquidity bands; sums to positiveMeasured. */
  bands: {
    under1k: number; from1kTo10k: number; from10kTo100k: number;
    from100kTo1m: number; atLeast1m: number;
  };
  volume: {
    state: 'MEASURED_FIELD' | 'NOT_IN_SOURCE_SHAPE' | 'NOT_SUPPLIED';
    positiveMeasured: number | null;
    reportedZero: number | null;
    missingOrInvalid: number | null;
    medianUsd: number | null;
    topShareOfMeasured: number | null;
  };
}
export interface DexSafetyDepth7 {
  state: 'NOT_SUPPLIED' | 'MEASURED' | 'NO_MEASURED_RECORDS';
  entries: number | null;
  answered: number;
  /** Source-reported risk texts among answered entries, counted
   *  as recorded; missing text counted, never invented. */
  riskTexts: { risk: string; records: number }[];
  riskMissing: number;
  taxAsymmetry: {
    bothMeasured: number;
    buyAboveSell: number;
    sellAboveBuy: number;
    equal: number;
  };
  buyTaxZero: number;
  sellTaxZero: number;
}
export interface DexLiquidityRiskEvidenceDepth7 {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  sources: DexLiquiditySourceDepth7[];
  safety: DexSafetyDepth7;
  sourcesSupplied: number;
  sourcesMeasured: number;
  note: string;
}

function liquidityDepth7Census(
  source: DexLiquiditySourceDepth7['source'],
  supplied: boolean,
  records: { usd: number | null; vol: number | null }[] | null,
  hasVolume: boolean,
): DexLiquiditySourceDepth7 {
  const emptyBands = {
    under1k: 0, from1kTo10k: 0, from10kTo100k: 0,
    from100kTo1m: 0, atLeast1m: 0,
  };
  if (!supplied) {
    return {
      source, state: 'NOT_SUPPLIED', recordsSeen: null,
      positiveMeasured: 0, reportedZero: 0, missingOrInvalid: 0,
      concentration: {
        topTwoShareOfMeasured: null, sumSquaresShare: null,
        recordsToHalfMeasured: null, aboveMedian: 0, atOrBelowMedian: 0,
      },
      bands: emptyBands,
      volume: {
        state: 'NOT_SUPPLIED', positiveMeasured: null,
        reportedZero: null, missingOrInvalid: null,
        medianUsd: null, topShareOfMeasured: null,
      },
    };
  }
  const rows = records ?? [];
  const positive = rows.map((r) => r.usd)
    .filter((x): x is number => x !== null && x > 0);
  const sum = positive.reduce((a, x) => a + x, 0);
  const desc = [...positive].sort((a, b) => b - a);
  let cumulative = 0;
  let toHalf: number | null = null;
  for (let i = 0; i < desc.length; i += 1) {
    cumulative += desc[i];
    if (cumulative >= sum / 2) { toHalf = i + 1; break; }
  }
  const median = medianOf(positive);
  const vols = rows.map((r) => r.vol);
  const volPositive = vols.filter(
    (x): x is number => x !== null && x > 0);
  return {
    source,
    state: positive.length ? 'MEASURED' : 'NO_MEASURED_RECORDS',
    recordsSeen: records === null ? null : rows.length,
    positiveMeasured: positive.length,
    reportedZero: rows.filter((r) => r.usd === 0).length,
    missingOrInvalid: rows.filter((r) => r.usd === null || r.usd < 0).length,
    concentration: {
      topTwoShareOfMeasured: positive.length
        ? desc.slice(0, 2).reduce((a, x) => a + x, 0) / sum : null,
      sumSquaresShare: positive.length
        ? positive.reduce((a, x) => a + (x / sum) * (x / sum), 0) : null,
      recordsToHalfMeasured: toHalf,
      aboveMedian: median === null ? 0
        : positive.filter((x) => x > median).length,
      atOrBelowMedian: median === null ? 0
        : positive.filter((x) => x <= median).length,
    },
    bands: {
      under1k: positive.filter((x) => x < 1000).length,
      from1kTo10k: positive.filter((x) => x >= 1000 && x < 10000).length,
      from10kTo100k: positive.filter(
        (x) => x >= 10000 && x < 100000).length,
      from100kTo1m: positive.filter(
        (x) => x >= 100000 && x < 1000000).length,
      atLeast1m: positive.filter((x) => x >= 1000000).length,
    },
    volume: hasVolume ? {
      state: 'MEASURED_FIELD' as const,
      positiveMeasured: volPositive.length,
      reportedZero: vols.filter((x) => x === 0).length,
      missingOrInvalid: vols.filter((x) => x === null || x < 0).length,
      medianUsd: medianOf(volPositive),
      topShareOfMeasured: volPositive.length
        ? Math.max(...volPositive)
          / volPositive.reduce((a, x) => a + x, 0) : null,
    } : {
      state: 'NOT_IN_SOURCE_SHAPE' as const,
      positiveMeasured: null, reportedZero: null,
      missingOrInvalid: null, medianUsd: null,
      topShareOfMeasured: null,
    },
  };
}

export function dexLiquidityRiskEvidenceDepth7(
  input: DexLiquidityRiskInput = {},
): DexLiquidityRiskEvidenceDepth7 {
  const pairRows = Array.isArray(input.pairs)
    ? input.pairs.map((p) => {
        const r = rec(p);
        return {
          usd: n(rec(r?.liquidity)?.usd),
          vol: n(rec(r?.volume)?.h24),
        };
      }) : null;
  const poolList = rec(input.pools)?.data;
  const poolRows = Array.isArray(poolList)
    ? poolList.map((p) => {
        const a = rec(rec(p)?.attributes);
        return { usd: n(a?.reserve_in_usd), vol: n(rec(a?.volume_usd)?.h24) };
      }) : null;
  const curveList = rec(rec(input.curve)?.data)?.poolData;
  const curveRows = Array.isArray(curveList)
    ? curveList.map((p) => ({ usd: n(rec(p)?.usdTotal), vol: null }))
    : null;
  const sources = [
    liquidityDepth7Census('pairs', 'pairs' in input, pairRows, true),
    liquidityDepth7Census('pools', 'pools' in input, poolRows, true),
    liquidityDepth7Census('curve', 'curve' in input, curveRows, false),
  ];
  const safetySupplied = 'safety' in input && input.safety !== undefined;
  const entries = safetySupplied ? [...(input.safety ?? [])] : [];
  const answeredEntries = entries.filter((e) => e.answered);
  const riskCounts = new Map<string, number>();
  let riskMissing = 0;
  for (const e of answeredEntries) {
    const risk = str(rec(rec(e.payload)?.summary)?.risk);
    if (risk === null) riskMissing += 1;
    else riskCounts.set(risk, (riskCounts.get(risk) ?? 0) + 1);
  }
  const taxPairs = answeredEntries.map((e) => {
    const sim = rec(rec(e.payload)?.simulationResult);
    const b = n(sim?.buyTax);
    const s = n(sim?.sellTax);
    return {
      buy: b !== null && b >= 0 ? b : null,
      sell: s !== null && s >= 0 ? s : null,
    };
  });
  const both = taxPairs.filter((t) => t.buy !== null && t.sell !== null);
  const safety: DexSafetyDepth7 = {
    state: !safetySupplied ? 'NOT_SUPPLIED'
      : answeredEntries.length ? 'MEASURED' : 'NO_MEASURED_RECORDS',
    entries: safetySupplied ? entries.length : null,
    answered: answeredEntries.length,
    riskTexts: [...riskCounts.entries()]
      .map(([risk, records]) => ({ risk, records }))
      .sort((a, b) => b.records - a.records
        || a.risk.localeCompare(b.risk)),
    riskMissing,
    taxAsymmetry: {
      bothMeasured: both.length,
      buyAboveSell: both.filter(
        (t) => (t.buy as number) > (t.sell as number)).length,
      sellAboveBuy: both.filter(
        (t) => (t.sell as number) > (t.buy as number)).length,
      equal: both.filter((t) => t.buy === t.sell).length,
    },
    buyTaxZero: taxPairs.filter((t) => t.buy === 0).length,
    sellTaxZero: taxPairs.filter((t) => t.sell === 0).length,
  };
  return {
    ...DEXDEPTH_EXECUTION,
    sources, safety,
    sourcesSupplied: sources.filter((s) => s.state !== 'NOT_SUPPLIED').length
      + (safetySupplied ? 1 : 0),
    sourcesMeasured: sources.filter((s) => s.state === 'MEASURED').length
      + (safety.state === 'MEASURED' ? 1 : 0),
    note: 'Depth-7 liquidity/risk census of supplied payloads only: concentration, bands and volume are source-reported shapes, not executable depth or a return; risk texts and tax asymmetry are simulation observations, never a verdict. Absent input is NOT_SUPPLIED, never zero. Execution DISABLED.',
  };
}

export function dexLiquidityRiskEvidenceDepth7Violations(
  input: DexLiquidityRiskInput = {},
  packet: DexLiquidityRiskEvidenceDepth7 =
    dexLiquidityRiskEvidenceDepth7(input),
): string[] {
  const bad: string[] = [
    ...dexLiquidityRiskEvidenceDepth6Violations(input),
  ];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.signing !== 'DISABLED' ||
      packet.broadcast !== 'DISABLED')
    bad.push('liquidity-risk-depth7-execution-surface');
  const fresh = dexLiquidityRiskEvidenceDepth7(input);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.sources, fresh.sources))
    bad.push('liquidity-depth7-sources-drift');
  if (!eq(packet.safety, fresh.safety))
    bad.push('safety-depth7-census-drift');
  if (packet.sourcesSupplied !== fresh.sourcesSupplied ||
      packet.sourcesMeasured !== fresh.sourcesMeasured)
    bad.push('liquidity-depth7-source-count-drift');
  for (const s of packet.sources) {
    const bandSum = s.bands.under1k + s.bands.from1kTo10k
      + s.bands.from10kTo100k + s.bands.from100kTo1m + s.bands.atLeast1m;
    if (bandSum !== s.positiveMeasured)
      bad.push(`${s.source}:depth7-band-sum`);
    if (s.concentration.aboveMedian + s.concentration.atOrBelowMedian
        !== s.positiveMeasured)
      bad.push(`${s.source}:depth7-median-split-sum`);
    if (s.positiveMeasured === 0 &&
        (s.concentration.topTwoShareOfMeasured !== null ||
         s.concentration.sumSquaresShare !== null ||
         s.concentration.recordsToHalfMeasured !== null))
      bad.push(`${s.source}:depth7-concentration-without-measured`);
    if (s.concentration.sumSquaresShare !== null &&
        (s.concentration.sumSquaresShare <= 0 ||
         s.concentration.sumSquaresShare > 1))
      bad.push(`${s.source}:depth7-sum-squares-out-of-range`);
    if (s.volume.state !== 'MEASURED_FIELD' &&
        (s.volume.positiveMeasured !== null ||
         s.volume.medianUsd !== null))
      bad.push(`${s.source}:depth7-volume-invented`);
    if (s.volume.state === 'MEASURED_FIELD' && s.recordsSeen !== null &&
        (s.volume.positiveMeasured ?? 0) + (s.volume.reportedZero ?? 0)
          + (s.volume.missingOrInvalid ?? 0) !== s.recordsSeen)
      bad.push(`${s.source}:depth7-volume-record-sum`);
  }
  const sf = packet.safety;
  if (sf.riskTexts.reduce((acc, r) => acc + r.records, 0) + sf.riskMissing
      !== sf.answered)
    bad.push('safety-depth7-risk-text-sum');
  if (sf.taxAsymmetry.buyAboveSell + sf.taxAsymmetry.sellAboveBuy
      + sf.taxAsymmetry.equal !== sf.taxAsymmetry.bothMeasured)
    bad.push('safety-depth7-tax-asymmetry-sum');
  const text = JSON.stringify(packet);
  if (/guaranteed|win ?rate|expected return|recommended|best pool|apy|"SAFE"/i.test(text))
    bad.push('liquidity-risk-depth7-claim-text');
  return bad;
}

/* ---- DEX quote/liquidity evidence depth-8 (Wave10) ---------
 * Robust-dispersion shape of the same caller-supplied
 * observations depth-5/6/7 already census: per quote size the
 * interquartile range and median absolute deviation (MAD) of
 * measured out-per-USD, expressed in bps of the median so
 * sizes stay comparable; per lane, deviation-sign persistence
 * across sizes (above/below/at median — order only, never
 * merit); per liquidity source, median record, top-1/top-3
 * share and records-to-three-quarters concentration. Absent
 * input reads NOT_SUPPLIED / NO_LADDER_SUPPLIED upstream,
 * never zero; dispersion needs >=2 measured (IQR/MAD of one
 * lane agreeing with itself proves nothing) and says
 * UNMEASURABLE instead. Observation only: execution DISABLED,
 * no numeric returns, no lane/pool recommendation. */
export interface DexQuoteSizeDepth8 {
  sizeUsd: number;
  measuredLanes: number;
  noDataLanes: number;
  medianOutPerUsd: number | null;
  dispersion: {
    state: 'MEASURABLE' | 'UNMEASURABLE_LT2_MEASURED';
    /** First/third quartile of measured out-per-USD (median
     *  of lower/upper halves); null when UNMEASURABLE. */
    q1OutPerUsd: number | null;
    q3OutPerUsd: number | null;
    /** (q3-q1)/median in bps; null when UNMEASURABLE. */
    iqrBpsOfMedian: number | null;
    /** Median |value-median|/median in bps; null when
     *  UNMEASURABLE. Robust spread, not an executable range. */
    madBpsOfMedian: number | null;
    /** Measured lanes inside [q1,q3] inclusive. */
    insideIqr: number;
    outsideIqr: number;
  };
}
export interface DexQuoteLaneSignPersistence {
  lane: string;
  /** Per size: sign of deviation vs that size's median.
   *  NO_DATA when the lane did not answer; AT_MEDIAN within
   *  flat tolerance. Sign is order only, never merit. */
  signs: { sizeUsd: number; sign: 'ABOVE_MEDIAN' | 'BELOW_MEDIAN' | 'AT_MEDIAN' | 'NO_DATA' }[];
  above: number;
  below: number;
  atMedian: number;
  noData: number;
  /** Consecutive measured sizes keeping the same non-flat
   *  sign; a NO_DATA or AT_MEDIAN size breaks the run. */
  longestSameSignRun: number;
}
export interface DexQuoteEvidenceDepth8 {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  flatToleranceBps: number;
  sizes: DexQuoteSizeDepth8[];
  lanes: DexQuoteLaneSignPersistence[];
  measurableSizes: number[];
  unmeasurableSizes: number[];
  note: string;
}

export function dexQuoteEvidenceDepth8(
  obs: DexQuoteLadderObservation,
): DexQuoteEvidenceDepth8 {
  const sorted = [...obs.sizes].sort((a, b) => a.sizeUsd - b.sizeUsd);
  const d5 = dexQuoteEvidenceDepth5(obs);
  const sizes: DexQuoteSizeDepth8[] = sorted.map((s, si) => {
    const vals = s.lanes
      .filter((l) => l.state === 'MEASURED' && l.outPerUsd !== null && l.outPerUsd > 0)
      .map((l) => l.outPerUsd as number)
      .sort((a, b) => a - b);
    const median = d5.sizes[si]?.medianOutPerUsd ?? null;
    if (vals.length < 2 || median === null || median <= 0) {
      return {
        sizeUsd: s.sizeUsd, measuredLanes: vals.length,
        noDataLanes: s.lanes.length - vals.length,
        medianOutPerUsd: median,
        dispersion: {
          state: 'UNMEASURABLE_LT2_MEASURED' as const,
          q1OutPerUsd: null, q3OutPerUsd: null,
          iqrBpsOfMedian: null, madBpsOfMedian: null,
          insideIqr: 0, outsideIqr: 0,
        },
      };
    }
    const half = Math.floor(vals.length / 2);
    const lower = vals.slice(0, half);
    const upper = vals.length % 2 ? vals.slice(half + 1) : vals.slice(half);
    const q1 = medianOf(lower.length ? lower : vals);
    const q3 = medianOf(upper.length ? upper : vals);
    const mad = medianOf(vals.map((v) => Math.abs(v - median)));
    return {
      sizeUsd: s.sizeUsd, measuredLanes: vals.length,
      noDataLanes: s.lanes.length - vals.length,
      medianOutPerUsd: median,
      dispersion: {
        state: 'MEASURABLE' as const,
        q1OutPerUsd: q1, q3OutPerUsd: q3,
        iqrBpsOfMedian: q1 !== null && q3 !== null
          ? ((q3 - q1) / median) * 10000 : null,
        madBpsOfMedian: mad !== null ? (mad / median) * 10000 : null,
        insideIqr: q1 !== null && q3 !== null
          ? vals.filter((v) => v >= q1 && v <= q3).length : 0,
        outsideIqr: q1 !== null && q3 !== null
          ? vals.filter((v) => v < q1 || v > q3).length : 0,
      },
    };
  });
  const lanes: DexQuoteLaneSignPersistence[] = DEXDEPTH_QUOTE_LANES.map((lane) => {
    const signs = sorted.map((s, si) => {
      const cell = d5.sizes[si]?.lanes.find((l) => l.lane === lane);
      const dev = cell?.deviationBpsVsMedian ?? null;
      return {
        sizeUsd: s.sizeUsd,
        sign: dev === null ? 'NO_DATA' as const
          : Math.abs(dev) <= DEX_QUOTE_FLAT_TOLERANCE_BPS ? 'AT_MEDIAN' as const
          : dev > 0 ? 'ABOVE_MEDIAN' as const : 'BELOW_MEDIAN' as const,
      };
    });
    let longest = 0;
    let run = 0;
    let runSign: string | null = null;
    for (const { sign } of signs) {
      if ((sign === 'ABOVE_MEDIAN' || sign === 'BELOW_MEDIAN') && sign === runSign) run += 1;
      else if (sign === 'ABOVE_MEDIAN' || sign === 'BELOW_MEDIAN') { run = 1; runSign = sign; }
      else { run = 0; runSign = null; }
      if (run > longest) longest = run;
    }
    return {
      lane, signs,
      above: signs.filter((x) => x.sign === 'ABOVE_MEDIAN').length,
      below: signs.filter((x) => x.sign === 'BELOW_MEDIAN').length,
      atMedian: signs.filter((x) => x.sign === 'AT_MEDIAN').length,
      noData: signs.filter((x) => x.sign === 'NO_DATA').length,
      longestSameSignRun: longest,
    };
  });
  return {
    ...DEXDEPTH_EXECUTION,
    flatToleranceBps: DEX_QUOTE_FLAT_TOLERANCE_BPS,
    sizes, lanes,
    measurableSizes: sizes.filter((s) => s.dispersion.state === 'MEASURABLE').map((s) => s.sizeUsd),
    unmeasurableSizes: sizes.filter((s) => s.dispersion.state !== 'MEASURABLE').map((s) => s.sizeUsd),
    note: 'Depth-8 quote evidence: IQR/MAD robust dispersion and deviation-sign persistence describe agreement shape among simultaneous quote observations; NO_DATA is unmeasured never agreement, sign is order only — never merit, a recommendation, or an executable spread. Execution DISABLED.',
  };
}

export function dexQuoteEvidenceDepth8Violations(
  obs: DexQuoteLadderObservation,
  packet: DexQuoteEvidenceDepth8 = dexQuoteEvidenceDepth8(obs),
): string[] {
  const bad: string[] = [...dexQuoteEvidenceDepth7Violations(obs)];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.signing !== 'DISABLED' ||
      packet.broadcast !== 'DISABLED')
    bad.push('depth8-execution-surface');
  const fresh = dexQuoteEvidenceDepth8(obs);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.sizes, fresh.sizes)) bad.push('depth8-sizes-drift');
  if (!eq(packet.lanes, fresh.lanes)) bad.push('depth8-lanes-drift');
  if (!eq(packet.measurableSizes, fresh.measurableSizes) ||
      !eq(packet.unmeasurableSizes, fresh.unmeasurableSizes))
    bad.push('depth8-measurable-drift');
  if (packet.flatToleranceBps !== DEX_QUOTE_FLAT_TOLERANCE_BPS)
    bad.push('depth8-threshold-drift');
  for (const s of packet.sizes) {
    if (s.measuredLanes < 2 &&
        (s.dispersion.state !== 'UNMEASURABLE_LT2_MEASURED' ||
         s.dispersion.iqrBpsOfMedian !== null ||
         s.dispersion.madBpsOfMedian !== null ||
         s.dispersion.q1OutPerUsd !== null))
      bad.push(`${s.sizeUsd}:depth8-dispersion-without-two-measured`);
    if (s.dispersion.state === 'MEASURABLE' &&
        s.dispersion.insideIqr + s.dispersion.outsideIqr !== s.measuredLanes)
      bad.push(`${s.sizeUsd}:depth8-iqr-split-sum`);
    if (s.dispersion.iqrBpsOfMedian !== null && s.dispersion.iqrBpsOfMedian < 0)
      bad.push(`${s.sizeUsd}:depth8-iqr-negative`);
    if (s.dispersion.madBpsOfMedian !== null && s.dispersion.madBpsOfMedian < 0)
      bad.push(`${s.sizeUsd}:depth8-mad-negative`);
  }
  for (const l of packet.lanes) {
    if (l.above + l.below + l.atMedian + l.noData !== l.signs.length)
      bad.push(`${l.lane}:depth8-sign-sum`);
    if (l.longestSameSignRun > l.above + l.below)
      bad.push(`${l.lane}:depth8-run-exceeds-measured-signs`);
  }
  const text = JSON.stringify(packet);
  if (/guaranteed|win ?rate|expected return|recommended lane|best lane|apy/i.test(text))
    bad.push('depth8-claim-text');
  return bad;
}

export interface DexLiquiditySourceDepth8 {
  source: 'pairs' | 'pools' | 'curve';
  state: 'NOT_SUPPLIED' | 'MEASURED' | 'NO_MEASURED_RECORDS';
  recordsSeen: number | null;
  positiveMeasured: number;
  /** Median positive source-reported record; null when none. */
  medianUsd: number | null;
  /** Top-1 / top-3 share of measured sum in [0,1]; null
   *  when nothing positive measured. Concentration shape of
   *  source-reported figures, not executable depth. */
  topOneShareOfMeasured: number | null;
  topThreeShareOfMeasured: number | null;
  /** Fewest largest records reaching three quarters of the
   *  measured sum; null when nothing positive measured. */
  recordsToThreeQuartersMeasured: number | null;
  /** Positive records at or above 10x the median record —
   *  shape to re-check, not a quality verdict. */
  atLeastTenTimesMedian: number;
}
export interface DexLiquidityRiskEvidenceDepth8 {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  sources: DexLiquiditySourceDepth8[];
  sourcesSupplied: number;
  sourcesMeasured: number;
  note: string;
}

function liquidityDepth8Census(
  source: DexLiquiditySourceDepth8['source'],
  supplied: boolean,
  records: { usd: number | null }[] | null,
): DexLiquiditySourceDepth8 {
  if (!supplied) {
    return {
      source, state: 'NOT_SUPPLIED', recordsSeen: null,
      positiveMeasured: 0, medianUsd: null,
      topOneShareOfMeasured: null, topThreeShareOfMeasured: null,
      recordsToThreeQuartersMeasured: null, atLeastTenTimesMedian: 0,
    };
  }
  const rows = records ?? [];
  const positive = rows.map((r) => r.usd)
    .filter((x): x is number => x !== null && x > 0);
  const sum = positive.reduce((a, x) => a + x, 0);
  const desc = [...positive].sort((a, b) => b - a);
  let cumulative = 0;
  let toThreeQuarters: number | null = null;
  for (let i = 0; i < desc.length; i += 1) {
    cumulative += desc[i];
    if (cumulative >= (sum * 3) / 4) { toThreeQuarters = i + 1; break; }
  }
  const median = medianOf(positive);
  return {
    source,
    state: positive.length ? 'MEASURED' : 'NO_MEASURED_RECORDS',
    recordsSeen: records === null ? null : rows.length,
    positiveMeasured: positive.length,
    medianUsd: median,
    topOneShareOfMeasured: positive.length ? desc[0] / sum : null,
    topThreeShareOfMeasured: positive.length
      ? desc.slice(0, 3).reduce((a, x) => a + x, 0) / sum : null,
    recordsToThreeQuartersMeasured: toThreeQuarters,
    atLeastTenTimesMedian: median === null || median <= 0 ? 0
      : positive.filter((x) => x >= median * 10).length,
  };
}

export function dexLiquidityRiskEvidenceDepth8(
  input: DexLiquidityRiskInput = {},
): DexLiquidityRiskEvidenceDepth8 {
  const pairRows = Array.isArray(input.pairs)
    ? input.pairs.map((p) => ({ usd: n(rec(rec(p)?.liquidity)?.usd) })) : null;
  const poolList = rec(input.pools)?.data;
  const poolRows = Array.isArray(poolList)
    ? poolList.map((p) => ({ usd: n(rec(rec(p)?.attributes)?.reserve_in_usd) })) : null;
  const curveList = rec(rec(input.curve)?.data)?.poolData;
  const curveRows = Array.isArray(curveList)
    ? curveList.map((p) => ({ usd: n(rec(p)?.usdTotal) })) : null;
  const sources = [
    liquidityDepth8Census('pairs', 'pairs' in input, pairRows),
    liquidityDepth8Census('pools', 'pools' in input, poolRows),
    liquidityDepth8Census('curve', 'curve' in input, curveRows),
  ];
  return {
    ...DEXDEPTH_EXECUTION,
    sources,
    sourcesSupplied: sources.filter((s) => s.state !== 'NOT_SUPPLIED').length,
    sourcesMeasured: sources.filter((s) => s.state === 'MEASURED').length,
    note: 'Depth-8 liquidity census of supplied payloads only: median record and top-share concentration are source-reported shapes, not executable depth or a return. Absent input is NOT_SUPPLIED, never zero. Execution DISABLED.',
  };
}

export function dexLiquidityRiskEvidenceDepth8Violations(
  input: DexLiquidityRiskInput = {},
  packet: DexLiquidityRiskEvidenceDepth8 =
    dexLiquidityRiskEvidenceDepth8(input),
): string[] {
  const bad: string[] = [
    ...dexLiquidityRiskEvidenceDepth7Violations(input),
  ];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.signing !== 'DISABLED' ||
      packet.broadcast !== 'DISABLED')
    bad.push('liquidity-risk-depth8-execution-surface');
  const fresh = dexLiquidityRiskEvidenceDepth8(input);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.sources, fresh.sources))
    bad.push('liquidity-depth8-sources-drift');
  if (packet.sourcesSupplied !== fresh.sourcesSupplied ||
      packet.sourcesMeasured !== fresh.sourcesMeasured)
    bad.push('liquidity-depth8-source-count-drift');
  for (const s of packet.sources) {
    if (s.state === 'NOT_SUPPLIED' &&
        (s.recordsSeen !== null || s.medianUsd !== null ||
         s.topOneShareOfMeasured !== null))
      bad.push(`${s.source}:depth8-not-supplied-invented`);
    if (s.positiveMeasured === 0 && s.state !== 'NOT_SUPPLIED' &&
        (s.medianUsd !== null || s.topThreeShareOfMeasured !== null ||
         s.recordsToThreeQuartersMeasured !== null))
      bad.push(`${s.source}:depth8-concentration-without-measured`);
    for (const share of [s.topOneShareOfMeasured, s.topThreeShareOfMeasured]) {
      if (share !== null && (share <= 0 || share > 1))
        bad.push(`${s.source}:depth8-share-out-of-range`);
    }
    if (s.topOneShareOfMeasured !== null &&
        s.topThreeShareOfMeasured !== null &&
        s.topThreeShareOfMeasured < s.topOneShareOfMeasured)
      bad.push(`${s.source}:depth8-top-three-below-top-one`);
    if (s.atLeastTenTimesMedian > s.positiveMeasured)
      bad.push(`${s.source}:depth8-ten-times-exceeds-measured`);
  }
  const text = JSON.stringify(packet);
  if (/guaranteed|win ?rate|expected return|recommended|best pool|apy|"SAFE"/i.test(text))
    bad.push('liquidity-risk-depth8-claim-text');
  return bad;
}

/* ---- DEX quote/liquidity evidence depth-9 (Wave14) --------
 * Tail + centre-contrast shape of the same caller-supplied
 * observations depth-5/6/7/8 already census: per quote size
 * the p10/p90 nearest-rank tails, full range and trimmed mean
 * (min+max dropped at >=4 measured) against the median, all
 * in bps of the median so sizes stay comparable; per lane,
 * deviation-series centre/spread (mean, population stdev,
 * max |deviation|) and non-flat sign flips across consecutive
 * measured sizes — order only, never merit; per liquidity
 * source, mean vs median contrast, bottom-half share,
 * records-to-half and Gini concentration of source-reported
 * records. Absent input reads NOT_SUPPLIED /
 * NO_LADDER_SUPPLIED upstream, never zero; tail/trim language
 * needs >=2 measured (>=4 for trimmed mean) and says
 * UNMEASURABLE instead. Observation only: execution DISABLED,
 * no numeric returns, no lane/pool recommendation. */
export interface DexQuoteSizeDepth9 {
  sizeUsd: number;
  measuredLanes: number;
  noDataLanes: number;
  medianOutPerUsd: number | null;
  tails: {
    state: 'MEASURABLE' | 'UNMEASURABLE_LT2_MEASURED';
    /** Nearest-rank p10/p90 of measured out-per-USD. */
    p10OutPerUsd: number | null;
    p90OutPerUsd: number | null;
    /** (p90-p10)/median in bps; null when UNMEASURABLE. */
    tailSpreadBpsOfMedian: number | null;
    /** (max-min)/median in bps; null when UNMEASURABLE. */
    rangeBpsOfMedian: number | null;
    /** Mean dropping one min + one max; null below 4 measured
     *  (trimming a pair/triple would invent a centre). */
    trimmedMeanOutPerUsd: number | null;
    /** (trimmedMean-median)/median in bps; null with it. */
    trimmedMeanVsMedianBps: number | null;
    /** (mean-median)/median in bps; skew shape, not merit. */
    meanVsMedianBps: number | null;
  };
}
export interface DexQuoteLaneDeviationDepth9 {
  lane: string;
  measuredSizes: number;
  noDataSizes: number;
  /** Mean signed deviation bps vs per-size median; null when
   *  the lane never measured (UNKNOWN, never 0 = agreement). */
  meanDeviationBps: number | null;
  /** Population stdev of deviation bps; null below 2 measured. */
  stdevDeviationBps: number | null;
  maxAbsDeviationBps: number | null;
  /** Consecutive measured sizes whose non-flat sign changes;
   *  NO_DATA / AT_MEDIAN breaks the sequence, never a flip. */
  signFlips: number;
}
export interface DexQuoteEvidenceDepth9 {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  flatToleranceBps: number;
  sizes: DexQuoteSizeDepth9[];
  lanes: DexQuoteLaneDeviationDepth9[];
  measurableSizes: number[];
  unmeasurableSizes: number[];
  note: string;
}

const nearestRank = (sortedAsc: number[], p: number): number =>
  sortedAsc[Math.min(sortedAsc.length - 1,
    Math.max(0, Math.ceil(p * sortedAsc.length) - 1))];

export function dexQuoteEvidenceDepth9(
  obs: DexQuoteLadderObservation,
): DexQuoteEvidenceDepth9 {
  const sorted = [...obs.sizes].sort((a, b) => a.sizeUsd - b.sizeUsd);
  const d5 = dexQuoteEvidenceDepth5(obs);
  const sizes: DexQuoteSizeDepth9[] = sorted.map((s, si) => {
    const vals = s.lanes
      .filter((l) => l.state === 'MEASURED' && l.outPerUsd !== null && l.outPerUsd > 0)
      .map((l) => l.outPerUsd as number)
      .sort((a, b) => a - b);
    const median = d5.sizes[si]?.medianOutPerUsd ?? null;
    if (vals.length < 2 || median === null || median <= 0) {
      return {
        sizeUsd: s.sizeUsd, measuredLanes: vals.length,
        noDataLanes: s.lanes.length - vals.length,
        medianOutPerUsd: median,
        tails: {
          state: 'UNMEASURABLE_LT2_MEASURED' as const,
          p10OutPerUsd: null, p90OutPerUsd: null,
          tailSpreadBpsOfMedian: null, rangeBpsOfMedian: null,
          trimmedMeanOutPerUsd: null, trimmedMeanVsMedianBps: null,
          meanVsMedianBps: null,
        },
      };
    }
    const p10 = nearestRank(vals, 0.1);
    const p90 = nearestRank(vals, 0.9);
    const mean = vals.reduce((a, x) => a + x, 0) / vals.length;
    const trimmed = vals.length >= 4
      ? vals.slice(1, -1).reduce((a, x) => a + x, 0) / (vals.length - 2)
      : null;
    return {
      sizeUsd: s.sizeUsd, measuredLanes: vals.length,
      noDataLanes: s.lanes.length - vals.length,
      medianOutPerUsd: median,
      tails: {
        state: 'MEASURABLE' as const,
        p10OutPerUsd: p10, p90OutPerUsd: p90,
        tailSpreadBpsOfMedian: ((p90 - p10) / median) * 10000,
        rangeBpsOfMedian: ((vals[vals.length - 1] - vals[0]) / median) * 10000,
        trimmedMeanOutPerUsd: trimmed,
        trimmedMeanVsMedianBps: trimmed === null ? null
          : ((trimmed - median) / median) * 10000,
        meanVsMedianBps: ((mean - median) / median) * 10000,
      },
    };
  });
  const lanes: DexQuoteLaneDeviationDepth9[] = DEXDEPTH_QUOTE_LANES.map((lane) => {
    const devs: (number | null)[] = sorted.map((s, si) =>
      d5.sizes[si]?.lanes.find((l) => l.lane === lane)
        ?.deviationBpsVsMedian ?? null);
    const measured = devs.filter((d): d is number => d !== null);
    const mean = measured.length
      ? measured.reduce((a, x) => a + x, 0) / measured.length : null;
    let flips = 0;
    let prevSign: number | null = null;
    for (const d of devs) {
      const sign = d === null || Math.abs(d) <= DEX_QUOTE_FLAT_TOLERANCE_BPS
        ? null : Math.sign(d);
      if (sign !== null && prevSign !== null && sign !== prevSign) flips += 1;
      prevSign = sign;
    }
    return {
      lane,
      measuredSizes: measured.length,
      noDataSizes: devs.length - measured.length,
      meanDeviationBps: mean,
      stdevDeviationBps: measured.length >= 2 && mean !== null
        ? Math.sqrt(measured.reduce((a, x) => a + (x - mean) ** 2, 0)
            / measured.length)
        : null,
      maxAbsDeviationBps: measured.length
        ? Math.max(...measured.map((d) => Math.abs(d))) : null,
      signFlips: flips,
    };
  });
  return {
    ...DEXDEPTH_EXECUTION,
    flatToleranceBps: DEX_QUOTE_FLAT_TOLERANCE_BPS,
    sizes, lanes,
    measurableSizes: sizes.filter((s) => s.tails.state === 'MEASURABLE').map((s) => s.sizeUsd),
    unmeasurableSizes: sizes.filter((s) => s.tails.state !== 'MEASURABLE').map((s) => s.sizeUsd),
    note: 'Depth-9 quote evidence: p10/p90 tails, range, trimmed-mean and mean-vs-median contrasts plus per-lane deviation spread/sign flips describe agreement shape among simultaneous quote observations; NO_DATA is unmeasured never agreement, sign is order only — never merit, a recommendation, or an executable spread. Execution DISABLED.',
  };
}

export function dexQuoteEvidenceDepth9Violations(
  obs: DexQuoteLadderObservation,
  packet: DexQuoteEvidenceDepth9 = dexQuoteEvidenceDepth9(obs),
): string[] {
  const bad: string[] = [...dexQuoteEvidenceDepth8Violations(obs)];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.signing !== 'DISABLED' ||
      packet.broadcast !== 'DISABLED')
    bad.push('depth9-execution-surface');
  const fresh = dexQuoteEvidenceDepth9(obs);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.sizes, fresh.sizes)) bad.push('depth9-sizes-drift');
  if (!eq(packet.lanes, fresh.lanes)) bad.push('depth9-lanes-drift');
  if (!eq(packet.measurableSizes, fresh.measurableSizes) ||
      !eq(packet.unmeasurableSizes, fresh.unmeasurableSizes))
    bad.push('depth9-measurable-drift');
  if (packet.flatToleranceBps !== DEX_QUOTE_FLAT_TOLERANCE_BPS)
    bad.push('depth9-threshold-drift');
  for (const s of packet.sizes) {
    if (s.measuredLanes < 2 &&
        (s.tails.state !== 'UNMEASURABLE_LT2_MEASURED' ||
         s.tails.tailSpreadBpsOfMedian !== null ||
         s.tails.rangeBpsOfMedian !== null ||
         s.tails.p10OutPerUsd !== null))
      bad.push(`${s.sizeUsd}:depth9-tails-without-two-measured`);
    if (s.measuredLanes < 4 && s.tails.trimmedMeanOutPerUsd !== null)
      bad.push(`${s.sizeUsd}:depth9-trimmed-mean-without-four-measured`);
    if (s.tails.tailSpreadBpsOfMedian !== null &&
        s.tails.rangeBpsOfMedian !== null &&
        s.tails.tailSpreadBpsOfMedian > s.tails.rangeBpsOfMedian)
      bad.push(`${s.sizeUsd}:depth9-tail-spread-exceeds-range`);
    if (s.tails.p10OutPerUsd !== null && s.tails.p90OutPerUsd !== null &&
        s.tails.p10OutPerUsd > s.tails.p90OutPerUsd)
      bad.push(`${s.sizeUsd}:depth9-p10-above-p90`);
  }
  for (const l of packet.lanes) {
    if (l.measuredSizes === 0 &&
        (l.meanDeviationBps !== null || l.maxAbsDeviationBps !== null))
      bad.push(`${l.lane}:depth9-deviation-without-measured`);
    if (l.measuredSizes < 2 && l.stdevDeviationBps !== null)
      bad.push(`${l.lane}:depth9-stdev-without-two-measured`);
    if (l.signFlips > Math.max(0, l.measuredSizes - 1))
      bad.push(`${l.lane}:depth9-flips-exceed-measured`);
    if (l.stdevDeviationBps !== null && l.stdevDeviationBps < 0)
      bad.push(`${l.lane}:depth9-stdev-negative`);
  }
  const text = JSON.stringify(packet);
  if (/guaranteed|win ?rate|expected return|recommended lane|best lane|apy/i.test(text))
    bad.push('depth9-claim-text');
  return bad;
}

export interface DexLiquiditySourceDepth9 {
  source: 'pairs' | 'pools' | 'curve';
  state: 'NOT_SUPPLIED' | 'MEASURED' | 'NO_MEASURED_RECORDS';
  recordsSeen: number | null;
  positiveMeasured: number;
  medianUsd: number | null;
  /** Mean positive source-reported record; null when none. */
  meanUsd: number | null;
  /** median/mean in (0, ...]; below 1 = right-skew shape of
   *  source-reported figures, not executable depth. */
  medianToMeanRatio: number | null;
  /** Share of measured sum held by the smallest half of
   *  positive records (floor(n/2) records); null below 2. */
  bottomHalfShareOfMeasured: number | null;
  /** Fewest largest records reaching half the measured sum. */
  recordsToHalfMeasured: number | null;
  /** Gini coefficient of positive records in [0,1); null
   *  below 2 measured (one record has no concentration). */
  giniCoefficient: number | null;
  /** Largest record as a multiple of the median record. */
  largestToMedianMultiple: number | null;
}
export interface DexLiquidityRiskEvidenceDepth9 {
  execution: 'DISABLED';
  canExecute: false;
  observationOnly: true;
  signing: 'DISABLED';
  broadcast: 'DISABLED';
  sources: DexLiquiditySourceDepth9[];
  sourcesSupplied: number;
  sourcesMeasured: number;
  note: string;
}

function liquidityDepth9Census(
  source: DexLiquiditySourceDepth9['source'],
  supplied: boolean,
  records: { usd: number | null }[] | null,
): DexLiquiditySourceDepth9 {
  if (!supplied) {
    return {
      source, state: 'NOT_SUPPLIED', recordsSeen: null,
      positiveMeasured: 0, medianUsd: null, meanUsd: null,
      medianToMeanRatio: null, bottomHalfShareOfMeasured: null,
      recordsToHalfMeasured: null, giniCoefficient: null,
      largestToMedianMultiple: null,
    };
  }
  const rows = records ?? [];
  const positive = rows.map((r) => r.usd)
    .filter((x): x is number => x !== null && x > 0)
    .sort((a, b) => a - b);
  const sum = positive.reduce((a, x) => a + x, 0);
  const desc = [...positive].reverse();
  let cumulative = 0;
  let toHalf: number | null = null;
  for (let i = 0; i < desc.length; i += 1) {
    cumulative += desc[i];
    if (cumulative >= sum / 2) { toHalf = i + 1; break; }
  }
  const median = medianOf(positive);
  const mean = positive.length ? sum / positive.length : null;
  const bottomCount = Math.floor(positive.length / 2);
  const gini = positive.length >= 2 && sum > 0
    ? (2 * positive.reduce((a, x, i) => a + (i + 1) * x, 0))
        / (positive.length * sum) - (positive.length + 1) / positive.length
    : null;
  return {
    source,
    state: positive.length ? 'MEASURED' : 'NO_MEASURED_RECORDS',
    recordsSeen: records === null ? null : rows.length,
    positiveMeasured: positive.length,
    medianUsd: median,
    meanUsd: mean,
    medianToMeanRatio: median !== null && mean !== null && mean > 0
      ? median / mean : null,
    bottomHalfShareOfMeasured: bottomCount >= 1 && sum > 0
      ? positive.slice(0, bottomCount).reduce((a, x) => a + x, 0) / sum
      : null,
    recordsToHalfMeasured: toHalf,
    giniCoefficient: gini,
    largestToMedianMultiple: positive.length && median !== null && median > 0
      ? desc[0] / median : null,
  };
}

export function dexLiquidityRiskEvidenceDepth9(
  input: DexLiquidityRiskInput = {},
): DexLiquidityRiskEvidenceDepth9 {
  const pairRows = Array.isArray(input.pairs)
    ? input.pairs.map((p) => ({ usd: n(rec(rec(p)?.liquidity)?.usd) })) : null;
  const poolList = rec(input.pools)?.data;
  const poolRows = Array.isArray(poolList)
    ? poolList.map((p) => ({ usd: n(rec(rec(p)?.attributes)?.reserve_in_usd) })) : null;
  const curveList = rec(rec(input.curve)?.data)?.poolData;
  const curveRows = Array.isArray(curveList)
    ? curveList.map((p) => ({ usd: n(rec(p)?.usdTotal) })) : null;
  const sources = [
    liquidityDepth9Census('pairs', 'pairs' in input, pairRows),
    liquidityDepth9Census('pools', 'pools' in input, poolRows),
    liquidityDepth9Census('curve', 'curve' in input, curveRows),
  ];
  return {
    ...DEXDEPTH_EXECUTION,
    sources,
    sourcesSupplied: sources.filter((s) => s.state !== 'NOT_SUPPLIED').length,
    sourcesMeasured: sources.filter((s) => s.state === 'MEASURED').length,
    note: 'Depth-9 liquidity census of supplied payloads only: mean/median contrast, bottom-half share, records-to-half and Gini are source-reported concentration shapes, not executable depth or a return. Absent input is NOT_SUPPLIED, never zero. Execution DISABLED.',
  };
}

export function dexLiquidityRiskEvidenceDepth9Violations(
  input: DexLiquidityRiskInput = {},
  packet: DexLiquidityRiskEvidenceDepth9 =
    dexLiquidityRiskEvidenceDepth9(input),
): string[] {
  const bad: string[] = [
    ...dexLiquidityRiskEvidenceDepth8Violations(input),
  ];
  if (packet.execution !== 'DISABLED' || packet.canExecute !== false ||
      !packet.observationOnly || packet.signing !== 'DISABLED' ||
      packet.broadcast !== 'DISABLED')
    bad.push('liquidity-risk-depth9-execution-surface');
  const fresh = dexLiquidityRiskEvidenceDepth9(input);
  const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  if (!eq(packet.sources, fresh.sources))
    bad.push('liquidity-depth9-sources-drift');
  if (packet.sourcesSupplied !== fresh.sourcesSupplied ||
      packet.sourcesMeasured !== fresh.sourcesMeasured)
    bad.push('liquidity-depth9-source-count-drift');
  for (const s of packet.sources) {
    if (s.state === 'NOT_SUPPLIED' &&
        (s.recordsSeen !== null || s.medianUsd !== null ||
         s.meanUsd !== null || s.giniCoefficient !== null))
      bad.push(`${s.source}:depth9-not-supplied-invented`);
    if (s.positiveMeasured === 0 && s.state !== 'NOT_SUPPLIED' &&
        (s.medianUsd !== null || s.meanUsd !== null ||
         s.recordsToHalfMeasured !== null))
      bad.push(`${s.source}:depth9-concentration-without-measured`);
    if (s.positiveMeasured < 2 &&
        (s.giniCoefficient !== null ||
         s.bottomHalfShareOfMeasured !== null))
      bad.push(`${s.source}:depth9-gini-without-two-measured`);
    if (s.giniCoefficient !== null &&
        (s.giniCoefficient < 0 || s.giniCoefficient >= 1))
      bad.push(`${s.source}:depth9-gini-out-of-range`);
    if (s.bottomHalfShareOfMeasured !== null &&
        (s.bottomHalfShareOfMeasured < 0 ||
         s.bottomHalfShareOfMeasured > 0.5))
      bad.push(`${s.source}:depth9-bottom-half-out-of-range`);
    if (s.recordsToHalfMeasured !== null &&
        s.recordsToHalfMeasured > s.positiveMeasured)
      bad.push(`${s.source}:depth9-records-to-half-exceeds-measured`);
    if (s.largestToMedianMultiple !== null &&
        s.largestToMedianMultiple < 1)
      bad.push(`${s.source}:depth9-largest-below-median`);
  }
  const text = JSON.stringify(packet);
  if (/guaranteed|win ?rate|expected return|recommended|best pool|apy|"SAFE"/i.test(text))
    bad.push('liquidity-risk-depth9-claim-text');
  return bad;
}
