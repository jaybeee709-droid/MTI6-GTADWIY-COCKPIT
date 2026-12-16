/* Split from live-data.ts (v261) — move-only refactor, no behaviour change. See the barrel src/live-data.ts. */
/* DefiLlama + category intelligence fetchers (keyless, v221):
 * stablecoins, perp funding, Pendle, bridge fee, yields,
 * protocol index, DEX volumes, protocol fees. */
import { governed, deriveObservation, fetchJson, fetchJsonPost, isRecord, num, type Observation } from './live-data-core';
import { isSaneYieldPct, saneDecimalToPctOrNull } from './lending-yield-honesty';

/* ------------- category intelligence (keyless — v221) --------------
 * The advisor's category map, filtered by the owner's own
 * discipline: maximum UNIQUE intelligence per source. Each
 * fetcher below is the strongest keyless source in its
 * category, probed live 2026-11-25 — one per dimension, not
 * one per vendor. What did NOT survive probing is recorded
 * in the keyless paper, not wired: Aave (404), Compound
 * (unreachable), Morpho (unreachable), Yearn (unreachable),
 * Flashbots relay (404/405 on both hosts), Lens (Cloudflare
 * 525), Farcaster hub (unreachable), LlamaRPC + PublicNode
 * ETH (Cloudflare 525/403), dYdX indexer (404), GitHub raw
 * API (shared-IP rate limit — the connected GitHub connector
 * is the route for repo intelligence). Aevo, GMX, Wormhole,
 * Kalshi and Beefy all ANSWER keyless and are recorded as
 * verified-live alternates in the paper; they duplicate a
 * dimension the wired source already covers, so they are not
 * a second feed for the same signal. */
export interface StablecoinObs {
  symbol: string;
  name: string;
  price: number | null;
  circulatingUsd: number | null;
  pegDeviationPct: number | null;
}

export function fetchStablecoins(): Promise<Observation<StablecoinObs[]>> {
  return governed<StablecoinObs[]>('stablecoins:defillama', 600_000, ['DefiLlama Stablecoins'], async () => {
    const data = await fetchJson('https://stablecoins.llama.fi/stablecoins?includePrices=true');
    if (!isRecord(data) || !Array.isArray(data.peggedAssets)) return null;
    const out: StablecoinObs[] = [];
    for (const raw of data.peggedAssets as Record<string, unknown>[]) {
      if (!isRecord(raw) || typeof raw.symbol !== 'string') continue;
      const price = num(typeof raw.price === 'number' ? raw.price : null);
      /* circulating is keyed by peg type ({peggedUSD: n}),
       * not a bare number — the v221 probe caught the first
       * parser reading it as a number and dropping every row. */
      const circObj = isRecord(raw.circulating) ? raw.circulating : null;
      const circ =
        circObj && typeof circObj.peggedUSD === 'number'
          ? circObj.peggedUSD
          : circObj
            ? Object.values(circObj).find((v): v is number => typeof v === 'number') ?? null
            : null;
      if (circ === null || circ <= 0) continue;
      out.push({
        symbol: raw.symbol,
        name: typeof raw.name === 'string' ? raw.name : raw.symbol,
        price,
        circulatingUsd: circ,
        pegDeviationPct: price === null ? null : (price - 1) * 100,
      });
    }
    out.sort((a, b) => (b.circulatingUsd ?? 0) - (a.circulatingUsd ?? 0));
    const top = out.slice(0, 12);
    return top.length > 0 ? { value: top, source: 'DefiLlama Stablecoins' } : null;
  });
}

export interface PerpFundingObs {
  coin: string;
  fundingPct8h: number;
  markPrice: number | null;
  openInterest: number | null;
}

export function fetchPerpFunding(): Promise<Observation<PerpFundingObs[]>> {
  return governed<PerpFundingObs[]>('perpfunding:hyperliquid', 120_000, ['Hyperliquid'], async () => {
    const data = await fetchJsonPost('https://api.hyperliquid.xyz/info', { type: 'metaAndAssetCtxs' });
    if (!Array.isArray(data) || data.length < 2) return null;
    const meta = data[0] as { universe?: unknown };
    const ctxs = data[1] as unknown;
    if (!isRecord(meta) || !Array.isArray(meta.universe) || !Array.isArray(ctxs)) return null;
    const out: PerpFundingObs[] = [];
    meta.universe.forEach((u, i) => {
      if (!isRecord(u) || typeof u.name !== 'string') return;
      const ctx = ctxs[i];
      if (!isRecord(ctx)) return;
      const funding = num(typeof ctx.funding === 'string' ? Number(ctx.funding) : ctx.funding);
      if (funding === null) return;
      out.push({
        coin: u.name,
        fundingPct8h: funding * 100,
        markPrice: num(typeof ctx.markPx === 'string' ? Number(ctx.markPx) : ctx.markPx),
        openInterest: num(typeof ctx.openInterest === 'string' ? Number(ctx.openInterest) : ctx.openInterest),
      });
    });
    out.sort((a, b) => Math.abs(b.fundingPct8h) - Math.abs(a.fundingPct8h));
    return out.length > 0 ? { value: out.slice(0, 20), source: 'Hyperliquid' } : null;
  });
}

export interface PendleMarketObs {
  chainId: number;
  address: string;
  name: string;
  impliedApy: number | null;
  expiry: string | null;
}

export function fetchPendleMarkets(chainId: 1 | 8453): Promise<Observation<PendleMarketObs[]>> {
  return governed<PendleMarketObs[]>(`pendle:${chainId}`, 600_000, ['Pendle'], async () => {
    const data = await fetchJson(`https://api-v2.pendle.finance/core/v1/${chainId}/markets/active`);
    if (!isRecord(data) || !Array.isArray(data.markets)) return null;
    const out: PendleMarketObs[] = [];
    for (const raw of data.markets as Record<string, unknown>[]) {
      if (!isRecord(raw) || typeof raw.address !== 'string') continue;
      /* Implied APY lives under details.impliedApy (decimal),
       * not a top-level field — the v221 probe caught the
       * first parser reading a field that does not exist. */
      const details = isRecord(raw.details) ? raw.details : null;
      const apy = details ? num(typeof details.impliedApy === 'number' ? details.impliedApy : null) : null;
      out.push({
        chainId,
        address: raw.address,
        /* Missing name reads exactly that — an address fragment
         * dressed as a name would misstate provenance. */
        name: typeof raw.name === 'string' && raw.name !== '' ? raw.name : 'NAME NOT REPORTED',
        /* Negative / over-cap implied APY is garbage: NO_DATA
         * (null), never clamped into a plausible figure. */
        impliedApy: saneDecimalToPctOrNull(apy),
        expiry: typeof raw.expiry === 'string' ? raw.expiry : null,
      });
    }
    /* NO_DATA (null) sorts last — absence is not zero. */
    out.sort((a, b) => (b.impliedApy ?? -1) - (a.impliedApy ?? -1));
    return out.length > 0 ? { value: out.slice(0, 20), source: 'Pendle' } : null;
  });
}

export interface BridgeFeeObs {
  fromChain: string;
  toChain: string;
  token: string;
  amountUsd: number;
  feeUsd: number | null;
  outputUsd: number | null;
  fillTimeSec: number | null;
}

const BRIDGE_USDC_ETH = '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48';
const BRIDGE_USDC_BASE = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';

/** Across bridge fee for the desk's own funding leg: $50 USDC
 * Ethereum → Base. The amount is Daniel's $50 start — the fee
 * is quoted on exactly the move he would make, not a generic
 * $1,000 example. */
export function fetchBridgeFee(): Promise<Observation<BridgeFeeObs>> {
  return governed<BridgeFeeObs>('bridge:across:usdc-eth-base-50', 120_000, ['Across'], async () => {
    const data = await fetchJson(
      `https://app.across.to/api/suggested-fees?inputToken=${BRIDGE_USDC_ETH}&outputToken=${BRIDGE_USDC_BASE}&originChainId=1&destinationChainId=8453&amount=50000000`,
    );
    if (!isRecord(data)) return null;
    /* The API's own total (totalRelayFee.total) is the fee —
     * summing the parts duplicated it in the first parser.
     * A response that parses to no fee and no output is
     * NO_DATA, not a value full of nulls. */
    const total = isRecord(data.totalRelayFee) ? data.totalRelayFee : null;
    const feeRaw = num(total && typeof total.total === 'string' ? Number(total.total) : total?.total);
    const output = num(typeof data.outputAmount === 'string' ? Number(data.outputAmount) : data.outputAmount);
    const fill = num(typeof data.estimatedFillTimeSec === 'number' ? data.estimatedFillTimeSec : null);
    if (feeRaw === null && output === null) return null;
    return {
      value: {
        fromChain: 'Ethereum',
        toChain: 'Base',
        token: 'USDC',
        amountUsd: 50,
        feeUsd: feeRaw === null ? null : feeRaw / 1e6,
        outputUsd: output === null ? null : output / 1e6,
        fillTimeSec: fill,
      },
      source: 'Across',
    };
  });
}

/* ---------------- yields (DefiLlama — owner's researched chain) ------- */

export interface PoolYield {
  project: string;
  symbol: string;
  chain: string;
  tvlUsd: number;
  /** APY in PERCENT, exactly as the source reports it. Variable, not a promise. */
  apy: number;
  /** Source-reported 24h pool volume in USD where the source
   * carries it (DEX pools do; lending/staking pools read null —
   * absence, never zero). */
  volumeUsd1d: number | null;
}

export const YIELD_CHAIN = ['DefiLlama Yields'];

/** Projects the platform watches (owner's yield research, 2026-11-16).
 *  EigenLayer and Babylon do not appear in this source at all — they
 *  stay NOT_CONNECTED and are never listed here. Exported for the
 *  Money Radar watchlist strip (Dec 4, 2026 build): the strip shows
 *  the watched set as recorded. Adding a project is an owner
 *  decision (spec D-4), not a UI default — aave-v4, morpho-blue,
 *  sky-lending and sparklend are NOT in this set. */
export const WATCHED_PROJECTS = new Set([
  'aave-v3',
  'aave-v2',
  'compound-v3',
  'lido',
  'yearn-finance',
  'curve-dex',
  'kamino',
  'uniswap-v3',
]);

export interface ParsedYieldPools {
  pools: PoolYield[];
  /** Watched rows excluded as garbage (negative/over-cap APY,
   *  negative TVL, missing symbol/chain identity). Excluded rows
   *  are counted and named in the observation note — never
   *  repaired, clamped, or shown with an invented identity. */
  excludedGarbage: number;
}

/** Pure parser: DefiLlama /pools payload → watched pools, top 10
 *  by TVL. A row needs a sane APY (0–500%), non-negative TVL, and
 *  a reported symbol + chain; anything else is excluded. */
export function parseYieldPools(data: unknown): ParsedYieldPools | null {
  if (!isRecord(data) || !Array.isArray(data.data)) return null;
  const pools: PoolYield[] = [];
  let excludedGarbage = 0;
  for (const raw of data.data) {
    if (!isRecord(raw)) continue;
    const project = typeof raw.project === 'string' ? raw.project : '';
    if (!WATCHED_PROJECTS.has(project)) continue;
    const apy = num(raw.apy);
    const tvlUsd = num(raw.tvlUsd);
    const symbol = typeof raw.symbol === 'string' && raw.symbol !== '' ? raw.symbol : null;
    const chain = typeof raw.chain === 'string' && raw.chain !== '' ? raw.chain : null;
    if (!isSaneYieldPct(apy) || tvlUsd === null || tvlUsd < 0 || symbol === null || chain === null) {
      excludedGarbage += 1;
      continue;
    }
    const volumeUsd1d = num(raw.volumeUsd1d);
    pools.push({
      project,
      symbol,
      chain,
      tvlUsd,
      apy,
      volumeUsd1d: volumeUsd1d === null || volumeUsd1d < 0 ? null : volumeUsd1d,
    });
  }
  pools.sort((a, b) => b.tvlUsd - a.tvlUsd);
  return { pools: pools.slice(0, 10), excludedGarbage };
}

export function fetchYields(): Promise<Observation<PoolYield[]>> {
  return governed<PoolYield[]>('yields:defillama', 600_000, YIELD_CHAIN, async () => {
    const data = await fetchJson('https://yields.llama.fi/pools', 30000);
    const parsed = parseYieldPools(data);
    if (parsed === null || parsed.pools.length === 0) return null;
    return {
      value: parsed.pools,
      source: 'DefiLlama Yields',
      note: `Source-reported APY in percent, variable, observed at fetch time — not a promise and not a platform figure. ${parsed.excludedGarbage} watched row(s) excluded as garbage (negative/over-cap APY, negative TVL, or missing identity). Observation only; no earnings figure is derived.`,
    };
  });
}

/* DefiLlama protocol index (v190) — the discovery feed for the
 * classification engine. Only the identity fields the classifier
 * uses are carried; no figures are stored in candidates (TVL is
 * read live on surfaces, never copied into a candidate record). */
export interface ProtocolIndexEntry {
  name: string;
  slug: string;
  symbol: string | null;
  category: string | null;
  url: string | null;
  chains: string[];
  github: string | null;
  tokenAddress: string | null;
  /* Evidence fields the source itself carries (v206) — identity
   * and audit evidence only; figures (tvl, mcap) stay out. */
  description: string | null;
  audits: number | null;
  auditLinks: string[];
  parentSlug: string | null;
}

/* Shared governor cache for the DefiLlama protocols payload
 * (Lane 29): the protocol index below and the seven category kinds
 * in live-data-ungate.ts all project out of this ONE upstream
 * index. Before this, each consumer fetched the full payload under
 * its own governor key (8 identical reads, uncoalesced). Now one
 * governed entry serves all of them; consumers DERIVE their
 * observation (deriveObservation) so status/fetchedAt pass through
 * verbatim — a CACHED/STALE payload is never relabelled LIVE.
 * The cached value is the union projection both consumer families
 * need (identity fields + tvl), not the raw payload, so memory
 * stays bounded and unneeded fields are dropped. Consumers must
 * not mutate the shared array (filter/sort copies only).
 * One TTL for the shared entry: 600_000 (the index's prior TTL;
 * ungate kinds previously refreshed at 300_000 and now read a
 * payload up to 10 min old, honestly labelled via fetchedAt).
 * Named constant so an owner ruling changes one place. */
export const LLAMA_PROTOCOLS_TTL = 600_000;
export const LLAMA_PROTOCOLS_CACHE_KEY = 'llama:protocols:payload';

export interface LlamaProtocol {
  name: string;
  slug: string | null;
  symbol: string | null;
  category: string | null;
  url: string | null;
  chains: string[];
  github: string | null;
  tokenAddress: string | null;
  description: string | null;
  audits: number | null;
  auditLinks: string[];
  parentSlug: string | null;
  /** Protocol-reported TVL as the index carries it; null = UNKNOWN,
   *  never zero. Figures are read live on surfaces, never copied
   *  into candidate records. */
  tvl: number | null;
}

export function fetchDefiLlamaProtocols(): Promise<Observation<LlamaProtocol[]>> {
  return governed<LlamaProtocol[]>(LLAMA_PROTOCOLS_CACHE_KEY, LLAMA_PROTOCOLS_TTL, ['DefiLlama Protocols'], async () => {
    const data = await fetchJson('https://api.llama.fi/protocols');
    if (!Array.isArray(data)) return null;
    const out: LlamaProtocol[] = [];
    for (const raw of data as Record<string, unknown>[]) {
      if (!raw || typeof raw.name !== 'string') continue;
      const slug = typeof raw.slug === 'string' ? raw.slug : null;
      out.push({
        name: raw.name,
        slug,
        symbol: typeof raw.symbol === 'string' && raw.symbol !== '-' ? raw.symbol : null,
        category: typeof raw.category === 'string' ? raw.category : null,
        url: typeof raw.url === 'string' ? raw.url : null,
        chains: Array.isArray(raw.chains) ? (raw.chains as unknown[]).filter((c): c is string => typeof c === 'string') : [],
        github: Array.isArray(raw.github) && typeof raw.github[0] === 'string' ? (raw.github[0] as string) : null,
        tokenAddress: typeof raw.address === 'string' && raw.address.length > 0 ? raw.address : null,
        description: typeof raw.description === 'string' && raw.description.length > 0 ? raw.description : null,
        audits: typeof raw.audits === 'number' ? raw.audits : null,
        auditLinks: Array.isArray(raw.audit_links)
          ? (raw.audit_links as unknown[]).filter((c): c is string => typeof c === 'string')
          : [],
        parentSlug:
          typeof raw.parentProtocolSlug === 'string' && raw.parentProtocolSlug !== slug
            ? raw.parentProtocolSlug
            : null,
        tvl: typeof raw.tvl === 'number' && Number.isFinite(raw.tvl) ? raw.tvl : null,
      });
    }
    return out.length > 0
      ? { value: out, source: 'DefiLlama Protocols', note: 'Shared protocols payload — one governed fetch projected by the protocol index and the ungate category kinds.' }
      : null;
  });
}

export async function fetchProtocolIndex(): Promise<Observation<ProtocolIndexEntry[]>> {
  const payload = await fetchDefiLlamaProtocols();
  const entries: ProtocolIndexEntry[] | null = payload.value === null ? null
    : payload.value
      .filter((p): p is LlamaProtocol & { slug: string } => p.slug !== null)
      .map((p) => ({
        name: p.name, slug: p.slug, symbol: p.symbol, category: p.category,
        url: p.url, chains: p.chains, github: p.github,
        tokenAddress: p.tokenAddress, description: p.description,
        audits: p.audits, auditLinks: p.auditLinks, parentSlug: p.parentSlug,
      }));
  return deriveObservation(
    payload, 'protocols:defillama',
    entries !== null && entries.length > 0 ? entries : null,
    'DefiLlama Protocols',
    'Protocol index projected from the shared DefiLlama protocols payload (identity fields only; figures stay out of candidate records).',
  );
}

/* ------------- DEX volumes (DefiLlama overview — keyless) -------------
 * The overview feed reports each DEX's 24h volume AND the prior
 * day's total, so a day-over-day move rests on the source's own
 * pair of observations. Identity + volume observations only. */
export interface DexVolumeEntry {
  name: string;
  slug: string;
  total24h: number;
  prev24h: number | null;
  changePct: number | null;
  chains: string[];
}

export function fetchDexVolumes(): Promise<Observation<DexVolumeEntry[]>> {
  return governed<DexVolumeEntry[]>('dexvolumes:defillama', 600_000, ['DefiLlama DEX Overview'], async () => {
    const data = await fetchJson(
      'https://api.llama.fi/overview/dexs?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true',
    );
    const rows = (data as { protocols?: unknown } | null)?.protocols;
    if (!Array.isArray(rows)) return null;
    const out: DexVolumeEntry[] = [];
    for (const raw of rows as Record<string, unknown>[]) {
      if (!raw || typeof raw.name !== 'string' || typeof raw.slug !== 'string') continue;
      const total24h = typeof raw.total24h === 'number' ? raw.total24h : null;
      const prev24h = typeof raw.total48hto24h === 'number' ? raw.total48hto24h : null;
      if (total24h === null) continue;
      out.push({
        name: raw.name,
        slug: raw.slug,
        total24h,
        prev24h,
        changePct: prev24h !== null && prev24h > 0 ? ((total24h - prev24h) / prev24h) * 100 : null,
        chains: Array.isArray(raw.chains)
          ? (raw.chains as unknown[]).filter((c): c is string => typeof c === 'string')
          : [],
      });
    }
    out.sort((a, b) => b.total24h - a.total24h);
    return out.length > 0 ? { value: out, source: 'DefiLlama DEX Overview' } : null;
  });
}

/* ------------- Protocol fees (DefiLlama overview — keyless) -------------
 * Same governed pattern as the DEX overview: the feed reports
 * each protocol's 24h fees AND the prior day's total. Fees are
 * the protocol's own revenue observation — never the platform's
 * or the owner's earnings, and surfaces must say so. */
export interface ProtocolFeesEntry {
  name: string;
  slug: string;
  category: string | null;
  total24h: number;
  prev24h: number | null;
  changePct: number | null;
  chains: string[];
}

export function fetchProtocolFees(): Promise<Observation<ProtocolFeesEntry[]>> {
  return governed<ProtocolFeesEntry[]>('protocolfees:defillama', 600_000, ['DefiLlama Fees Overview'], async () => {
    const data = await fetchJson(
      'https://api.llama.fi/overview/fees?excludeTotalDataChart=true&excludeTotalDataChartBreakdown=true',
    );
    const rows = (data as { protocols?: unknown } | null)?.protocols;
    if (!Array.isArray(rows)) return null;
    const out: ProtocolFeesEntry[] = [];
    for (const raw of rows as Record<string, unknown>[]) {
      if (!raw || typeof raw.name !== 'string' || typeof raw.slug !== 'string') continue;
      const total24h = typeof raw.total24h === 'number' ? raw.total24h : null;
      const prev24h = typeof raw.total48hto24h === 'number' ? raw.total48hto24h : null;
      if (total24h === null) continue;
      out.push({
        name: raw.name,
        slug: raw.slug,
        category: typeof raw.category === 'string' ? raw.category : null,
        total24h,
        prev24h,
        changePct: prev24h !== null && prev24h > 0 ? ((total24h - prev24h) / prev24h) * 100 : null,
        chains: Array.isArray(raw.chains)
          ? (raw.chains as unknown[]).filter((c): c is string => typeof c === 'string')
          : [],
      });
    }
    out.sort((a, b) => b.total24h - a.total24h);
    return out.length > 0 ? { value: out, source: 'DefiLlama Fees Overview' } : null;
  });
}
