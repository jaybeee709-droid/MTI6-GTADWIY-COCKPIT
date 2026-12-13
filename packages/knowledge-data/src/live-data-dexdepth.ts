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

/* Quote lanes, Base 10 USDC->WETH, payloads aligned with
 * DEXDEPTH_QUOTE_LANES; null = the lane did not answer. A
 * missing/unreadable/non-positive output is NO_DATA, never a
 * zero quote. */
export function parseQuoteLanes(payloads: readonly unknown[], sizeUsd = 10): DexDepthRow[] {
  const lanes = DEXDEPTH_QUOTE_LANES.map((name, i) => {
    const v = rec(payloads[i]);
    let out: number | null = null;
    let detail = 'lane did not answer — UNKNOWN, never zero';
    if (v) {
      const raw = rec(v.priceRoute)?.destAmount
        ?? rec(rec(v.data)?.routeSummary)?.amountOut
        ?? rec(v.quote)?.buyAmount
        ?? rec(v.data)?.outAmount;
      if (typeof raw === 'string' && /^\d+$/.test(raw.trim())) {
        const parsed = Number(BigInt(raw.trim())) / 1e18;
        if (Number.isFinite(parsed) && parsed > 0) out = parsed;
      }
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
