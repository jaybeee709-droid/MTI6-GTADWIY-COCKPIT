/* MTI6 WALLET DEPTH 2 — watch-only history / valuation / aggregation /
 * prepare-only drafts (Lane I, 2026-12-14).
 *
 * Builds ON the wallet pipeline (src/wallet-pipeline.ts): that module
 * reads balances/allowances/metadata/NFT ownership; this one adds the
 * next watch-only layer — transaction history, sourced prices and
 * valuation, multi-chain aggregation, and send/swap DRAFTS the owner
 * reviews and signs in their own wallet. Nothing here connects a
 * wallet, holds a key, or can broadcast: CAN_EXECUTE stays false and
 * every draft is born PREPARED with an expiry, never EXECUTED.
 *
 * Ships NOT_CONNECTED: until the owner registers a PUBLIC address in
 * Wallet Strategy, every read returns NOT_CONNECTED with zero network
 * traffic. UNKNOWN is never zero — a missing price makes value
 * UNKNOWN (null), an unmeasured chain is counted and named, never
 * summed as 0. Costs are UNKNOWN unless every input was measured, and
 * then they are labeled ESTIMATE with the inputs named. No 0-100
 * score. IndexedDB stays v3 — this module persists nothing; drafts
 * live in-session only. No wagmi/viem/wallet kits.
 *
 * Probe evidence (2026-12-14, keyless, from this workspace):
 * - DefiLlama coins prices: HTTP 200, CORS *, price + source
 *   timestamp + confidence per coin; no rate-limit headers seen, so
 *   limits are UNKNOWN.
 * - Blockscout v2 address transactions: Ethereum + Optimism HTTP 200,
 *   CORS *, x-ratelimit-limit 180. Base + Polygon instances answered
 *   403, Avalanche + BNB 404, Arbitrum unreachable — those chains get
 *   NO explorer seam (nonce-only via public RPC) until a probed
 *   instance answers. A closed door is recorded, never routed around.
 * - Solana getSignaturesForAddress via public RPC: HTTP 200, real
 *   signature/slot/blockTime shape.
 */

import { checkPublicAddress } from './wallet-strategy';
import {
  CAN_EXECUTE, EVM_CHAIN_SEAMS, SOLANA_SEAM, freshnessFor, rawToDecimal,
  type EvmChainSeam, type FetchFn, type Freshness, type NativeBalanceRead,
  type ReadState,
} from './wallet-pipeline';

export const WALLET_DEPTH2_DATE = '2026-12-14';
export { CAN_EXECUTE };

const defaultFetch: FetchFn = (url, init) => fetch(url, init) as ReturnType<FetchFn>;

/* ---------------- probe record ---------------- */

export interface ProbeRecord {
  source: string;
  probedAt: string;
  http: number | null;
  cors: string;
  rateLimit: string;
  verdict: 'WIRED' | 'NOT_WIRED';
  note: string;
}

export const WALLET_DEPTH2_PROBES: ProbeRecord[] = [
  { source: 'DefiLlama coins (coins.llama.fi/prices/current)', probedAt: '2026-12-14',
    http: 200, cors: '*', rateLimit: 'UNKNOWN (no headers observed)', verdict: 'WIRED',
    note: 'Price + source timestamp + confidence per coin; freshness judged from the source timestamp, never assumed.' },
  { source: 'Blockscout v2 (eth.blockscout.com)', probedAt: '2026-12-14',
    http: 200, cors: '*', rateLimit: 'x-ratelimit-limit 180', verdict: 'WIRED',
    note: 'Ethereum address transaction history, keyless.' },
  { source: 'Blockscout v2 (explorer.optimism.io)', probedAt: '2026-12-14',
    http: 200, cors: '*', rateLimit: 'x-ratelimit-limit 180', verdict: 'WIRED',
    note: 'Optimism address transaction history, keyless.' },
  { source: 'Blockscout v2 (base / polygon instances)', probedAt: '2026-12-14',
    http: 403, cors: 'UNKNOWN', rateLimit: 'UNKNOWN', verdict: 'NOT_WIRED',
    note: 'Closed door from this egress — recorded, not routed around. History on these chains is nonce-only until a probed instance answers.' },
  { source: 'Blockscout v2 (avalanche / bnb instances)', probedAt: '2026-12-14',
    http: 404, cors: 'UNKNOWN', rateLimit: 'UNKNOWN', verdict: 'NOT_WIRED',
    note: 'No such instance at the probed host. Nonce-only history.' },
  { source: 'Blockscout v2 (arbitrum instance)', probedAt: '2026-12-14',
    http: null, cors: 'UNKNOWN', rateLimit: 'UNKNOWN', verdict: 'NOT_WIRED',
    note: 'Unreachable during probe. Nonce-only history.' },
  { source: 'Solana getSignaturesForAddress (public RPC)', probedAt: '2026-12-14',
    http: 200, cors: 'n/a (RPC)', rateLimit: 'UNKNOWN', verdict: 'WIRED',
    note: 'Signature/slot/blockTime/err shape confirmed; modeled in Solana shapes, never EVM-shaped.' },
];

/* ---------------- transaction history seam ---------------- */

/** Explorer history base per network — only probed-200 instances.
 * null = no wired explorer; the read falls back to nonce-only and
 * says so. Never guess an explorer host into existence. */
export const EXPLORER_HISTORY_BASE: Record<string, string | null> = {
  Ethereum: 'https://eth.blockscout.com',
  Optimism: 'https://explorer.optimism.io',
  Base: null,
  Arbitrum: null,
  Polygon: null,
  Avalanche: null,
  'BNB Chain': null,
};

export interface TxHistoryEntry {
  hash: string;
  /** ISO timestamp from the explorer, or null when it did not say. */
  timestamp: string | null;
  direction: 'IN' | 'OUT' | 'SELF' | 'UNKNOWN';
  counterparty: string | null;
  /** Native amount decimal string; null when unparseable (UNKNOWN). */
  amount: string | null;
  symbol: string;
  method: string | null;
  status: 'OK' | 'ERROR' | 'UNKNOWN';
}

export interface TxHistoryRead {
  state: ReadState;
  network: string;
  entries: TxHistoryEntry[];
  /** Outgoing count from eth_getTransactionCount when measured. */
  nonce: number | null;
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  note: string;
}

function historyShell(
  state: ReadState, network: string, source: string, note: string,
): TxHistoryRead {
  return {
    state, network, entries: [], nonce: null,
    fetchedAt: null, freshness: 'UNKNOWN', source, note,
  };
}

async function jsonRpcRead(
  endpoints: string[], method: string, params: unknown[], fetchFn: FetchFn,
): Promise<{ result: unknown; endpoint: string } | { error: string }> {
  let lastWhy = 'no endpoint answered';
  for (const endpoint of endpoints) {
    try {
      const res = await fetchFn(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
      });
      if (!res.ok) { lastWhy = `HTTP ${res.status}`; continue; }
      const body = (await res.json()) as { result?: unknown; error?: { message?: string } };
      if (body && 'result' in body) return { result: body.result, endpoint };
      lastWhy = body?.error?.message ?? 'malformed JSON-RPC reply';
    } catch (e) {
      lastWhy = e instanceof Error ? e.message : 'network error';
    }
  }
  return { error: lastWhy };
}

/** Outgoing transaction count (nonce) — the one history fact every
 * EVM chain answers keylessly. A count, never a fabricated list. */
export async function readEvmNonce(
  seam: EvmChainSeam,
  publicAddress: string | null,
  fetchFn: FetchFn = defaultFetch,
): Promise<{ state: ReadState; nonce: number | null; source: string; note: string }> {
  if (!publicAddress) {
    return { state: 'NOT_CONNECTED', nonce: null, source: 'none',
      note: 'No public address registered yet — nothing read, nothing guessed.' };
  }
  const check = checkPublicAddress(publicAddress);
  if (!check.ok || check.kind !== 'EVM') {
    return { state: 'NO_DATA', nonce: null, source: 'refused locally',
      note: 'Not a valid EVM public address — refused before any network call.' };
  }
  const r = await jsonRpcRead(seam.rpcEndpoints, 'eth_getTransactionCount', [publicAddress, 'latest'], fetchFn);
  if ('error' in r || typeof r.result !== 'string') {
    return { state: 'NO_DATA', nonce: null, source: 'public RPC',
      note: `Nonce read failed (${'error' in r ? r.error : 'unexpected shape'}). Count UNKNOWN — never shown as 0.` };
  }
  try {
    const n = Number(BigInt(r.result));
    if (!Number.isSafeInteger(n) || n < 0) throw new Error('range');
    return { state: 'MEASURED', nonce: n, source: r.endpoint,
      note: 'Outgoing transaction count measured via public keyless RPC (eth_getTransactionCount).' };
  } catch {
    return { state: 'NO_DATA', nonce: null, source: r.endpoint,
      note: 'Unparseable nonce value. Count UNKNOWN — never shown as 0.' };
  }
}

interface BlockscoutItem {
  hash?: unknown; timestamp?: unknown; value?: unknown; method?: unknown;
  status?: unknown; result?: unknown;
  from?: { hash?: unknown } | null; to?: { hash?: unknown } | null;
}

function parseBlockscoutItem(item: BlockscoutItem, owner: string, symbol: string): TxHistoryEntry | null {
  if (typeof item.hash !== 'string' || !item.hash) return null;
  const from = typeof item.from?.hash === 'string' ? item.from.hash : null;
  const to = typeof item.to?.hash === 'string' ? item.to.hash : null;
  const me = owner.toLowerCase();
  const direction: TxHistoryEntry['direction'] =
    from?.toLowerCase() === me && to?.toLowerCase() === me ? 'SELF'
    : from?.toLowerCase() === me ? 'OUT'
    : to?.toLowerCase() === me ? 'IN' : 'UNKNOWN';
  let amount: string | null = null;
  if (typeof item.value === 'string' && /^\d+$/.test(item.value)) {
    amount = rawToDecimal(BigInt(item.value), 18);
  }
  const rawStatus = typeof item.status === 'string' ? item.status
    : typeof item.result === 'string' ? item.result : null;
  return {
    hash: item.hash,
    timestamp: typeof item.timestamp === 'string' ? item.timestamp : null,
    direction,
    counterparty: direction === 'OUT' ? to : direction === 'IN' ? from : null,
    amount,
    symbol,
    method: typeof item.method === 'string' && item.method ? item.method : null,
    status: rawStatus === 'ok' || rawStatus === 'success' ? 'OK'
      : rawStatus === 'error' || rawStatus === 'failed' ? 'ERROR' : 'UNKNOWN',
  };
}

/** Watch-only EVM history: explorer list where a probed instance is
 * wired, nonce-only (named as such) where it is not. */
export async function readEvmTxHistory(
  seam: EvmChainSeam,
  publicAddress: string | null,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
  limit = 20,
): Promise<TxHistoryRead> {
  if (!publicAddress) {
    return historyShell('NOT_CONNECTED', seam.network, 'none',
      'No public address registered yet — add one in Wallet Strategy A and history goes live. Nothing is guessed.');
  }
  const check = checkPublicAddress(publicAddress);
  if (!check.ok || check.kind !== 'EVM') {
    return historyShell('NO_DATA', seam.network, 'refused locally',
      'Not a valid EVM public address — refused before any network call.');
  }
  const nonceRead = await readEvmNonce(seam, publicAddress, fetchFn);
  const base = EXPLORER_HISTORY_BASE[seam.network] ?? null;
  if (!base) {
    return {
      state: nonceRead.state === 'MEASURED' ? 'MEASURED' : 'NO_DATA',
      network: seam.network, entries: [], nonce: nonceRead.nonce,
      fetchedAt: nonceRead.state === 'MEASURED' ? now : null,
      freshness: nonceRead.state === 'MEASURED' ? freshnessFor(now, now) : 'UNKNOWN',
      source: nonceRead.source,
      note: `Nonce-only history on ${seam.network}: no probed keyless explorer instance is wired for this chain (see probe record), so no transaction list is claimed. ${nonceRead.note}`,
    };
  }
  try {
    const res = await fetchFn(
      `${base}/api/v2/addresses/${publicAddress}/transactions`,
      { method: 'GET', headers: { accept: 'application/json' } },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as { items?: unknown };
    if (!Array.isArray(body.items)) throw new Error('unexpected explorer shape');
    const parsed = body.items
      .slice(0, Math.max(1, Math.min(limit, 50)))
      .map((it) => parseBlockscoutItem(it as BlockscoutItem, publicAddress, seam.nativeSymbol));
    const entries = parsed.filter((e): e is TxHistoryEntry => e !== null);
    const dropped = parsed.length - entries.length;
    if (entries.length === 0 && dropped > 0) {
      return {
        state: 'NO_DATA', network: seam.network, entries: [], nonce: nonceRead.nonce,
        fetchedAt: null, freshness: 'UNKNOWN', source: base,
        note: `Explorer answered with ${dropped} unparseable item(s) and none readable. History UNKNOWN — never shown as empty.`,
      };
    }
    return {
      state: 'MEASURED', network: seam.network, entries, nonce: nonceRead.nonce,
      fetchedAt: now, freshness: freshnessFor(now, now), source: base,
      note: `Latest ${entries.length} transactions from the keyless Blockscout explorer (probed 2026-12-14, limit 180)${dropped ? `; ${dropped} unparseable item(s) dropped and counted` : ''}. Watch-only: hashes and amounts observed, nothing signed.`,
    };
  } catch (e) {
    const why = e instanceof Error ? e.message : 'network error';
    return {
      state: 'NO_DATA', network: seam.network, entries: [], nonce: nonceRead.nonce,
      fetchedAt: null, freshness: 'UNKNOWN', source: base,
      note: `Explorer history read failed (${why}). List UNKNOWN — never shown as empty history.${nonceRead.nonce !== null ? ` Nonce still measured: ${nonceRead.nonce} outgoing.` : ''}`,
    };
  }
}

export interface SolanaSignatureEntry {
  signature: string;
  slot: number | null;
  blockTime: number | null;
  status: 'OK' | 'ERROR' | 'UNKNOWN';
}

export interface SolanaHistoryRead {
  state: ReadState;
  network: 'Solana';
  entries: SolanaSignatureEntry[];
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  note: string;
}

/** Watch-only Solana history via getSignaturesForAddress — Solana
 * shapes (signatures, slots), never squeezed into EVM entries. */
export async function readSolanaSignatures(
  publicAddress: string | null,
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
  limit = 20,
): Promise<SolanaHistoryRead> {
  const shell = (state: ReadState, source: string, note: string): SolanaHistoryRead => ({
    state, network: 'Solana', entries: [], fetchedAt: null,
    freshness: 'UNKNOWN', source, note,
  });
  if (!publicAddress) {
    return shell('NOT_CONNECTED', 'none',
      'No public address registered yet — nothing read, nothing guessed.');
  }
  const check = checkPublicAddress(publicAddress);
  if (!check.ok || check.kind !== 'SOLANA') {
    return shell('NO_DATA', 'refused locally',
      'Not a valid Solana public address — refused before any network call.');
  }
  const r = await jsonRpcRead(SOLANA_SEAM.rpcEndpoints, 'getSignaturesForAddress',
    [publicAddress, { limit: Math.max(1, Math.min(limit, 50)) }], fetchFn);
  if ('error' in r || !Array.isArray(r.result)) {
    return shell('NO_DATA', 'public RPC',
      `Signature history read failed (${'error' in r ? r.error : 'unexpected shape'}). History UNKNOWN — never shown as empty.`);
  }
  const entries: SolanaSignatureEntry[] = [];
  for (const raw of r.result as Record<string, unknown>[]) {
    if (typeof raw?.signature !== 'string' || !raw.signature) continue;
    entries.push({
      signature: raw.signature,
      slot: typeof raw.slot === 'number' ? raw.slot : null,
      blockTime: typeof raw.blockTime === 'number' ? raw.blockTime : null,
      status: !('err' in raw) ? 'UNKNOWN' : raw.err == null ? 'OK' : 'ERROR',
    });
  }
  return {
    state: 'MEASURED', network: 'Solana', entries,
    fetchedAt: now, freshness: freshnessFor(now, now), source: r.endpoint,
    note: `Latest ${entries.length} signatures via public keyless RPC (getSignaturesForAddress). Watch-only.`,
  };
}

/* ---------------- price + valuation seam ---------------- */

/** DefiLlama coins id for each native symbol (coingecko namespace). */
export const NATIVE_PRICE_IDS: Record<string, string> = {
  ETH: 'coingecko:ethereum',
  POL: 'coingecko:polygon-ecosystem-token',
  AVAX: 'coingecko:avalanche-2',
  BNB: 'coingecko:binancecoin',
  SOL: 'coingecko:solana',
};

/** DefiLlama chain slug per network, for chain:contract token prices. */
export const PRICE_CHAIN_SLUGS: Record<string, string> = {
  Ethereum: 'ethereum', Base: 'base', Arbitrum: 'arbitrum',
  Optimism: 'optimism', Polygon: 'polygon', Avalanche: 'avax',
  'BNB Chain': 'bsc',
};

export function tokenPriceId(network: string, tokenContract: string): string | null {
  const slug = PRICE_CHAIN_SLUGS[network];
  const check = checkPublicAddress(tokenContract);
  if (!slug || !check.ok || check.kind !== 'EVM') return null;
  return `${slug}:${tokenContract.toLowerCase()}`;
}

export interface PriceRead {
  id: string;
  state: ReadState;
  symbol: string | null;
  /** USD price when MEASURED; null otherwise. UNKNOWN never 0. */
  priceUsd: number | null;
  /** Source-side timestamp (ms) the price claims; null if unstated. */
  sourceTimestamp: number | null;
  confidence: number | null;
  fetchedAt: number | null;
  freshness: Freshness;
  source: string;
  note: string;
}

const PRICE_BASE = 'https://coins.llama.fi/prices/current/';

/** Keyless price reads. An id the source does not answer for comes
 * back NO_DATA with a null price — never a substituted zero, never a
 * price borrowed from another token. */
export async function readPrices(
  ids: string[],
  fetchFn: FetchFn = defaultFetch,
  now = Date.now(),
): Promise<PriceRead[]> {
  const unique = [...new Set(ids.filter((i) =>
    typeof i === 'string' && /^[a-z0-9-]+:(0x[0-9a-fA-F]{40}|[a-z0-9-]+)$/.test(i)))];
  const shell = (id: string, state: ReadState, note: string): PriceRead => ({
    id, state, symbol: null, priceUsd: null, sourceTimestamp: null,
    confidence: null, fetchedAt: null, freshness: 'UNKNOWN',
    source: 'coins.llama.fi', note,
  });
  if (unique.length === 0) return [];
  let coins: Record<string, { price?: unknown; symbol?: unknown; timestamp?: unknown; confidence?: unknown }> = {};
  try {
    const res = await fetchFn(PRICE_BASE + unique.join(','), {
      method: 'GET', headers: { accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = (await res.json()) as { coins?: unknown };
    if (!body || typeof body.coins !== 'object' || body.coins === null) {
      throw new Error('unexpected price shape');
    }
    coins = body.coins as typeof coins;
  } catch (e) {
    const why = e instanceof Error ? e.message : 'network error';
    return unique.map((id) => shell(id, 'NO_DATA',
      `Price read failed (${why}). Price UNKNOWN — value stays UNKNOWN, never $0.`));
  }
  return unique.map((id) => {
    const c = coins[id];
    if (!c || typeof c.price !== 'number' || !Number.isFinite(c.price) || c.price <= 0) {
      return shell(id, 'NO_DATA',
        'Source returned no usable price for this id (a zero price is a no-data signal, not a measurement). Price UNKNOWN — never substituted.');
    }
    const sourceTimestamp = typeof c.timestamp === 'number' && c.timestamp > 0
      ? c.timestamp * 1000 : null;
    return {
      id, state: 'MEASURED',
      symbol: typeof c.symbol === 'string' ? c.symbol : null,
      priceUsd: c.price,
      sourceTimestamp,
      confidence: typeof c.confidence === 'number' ? c.confidence : null,
      fetchedAt: now,
      freshness: freshnessFor(sourceTimestamp, now),
      source: 'coins.llama.fi',
      note: 'Sourced price (DefiLlama coins, keyless, probed 2026-12-14). Freshness judged from the source timestamp.',
    };
  });
}

export interface Valuation {
  network: string;
  symbol: string;
  state: 'MEASURED' | 'UNKNOWN';
  /** USD value when both amount and price were measured; else null. */
  usd: number | null;
  note: string;
}

/** Value one balance read. Both legs must be MEASURED; anything else
 * is UNKNOWN with the missing leg named. A measured zero balance at a
 * measured price is a measured $0 — a different fact from UNKNOWN. */
export function valueBalance(read: NativeBalanceRead, price: PriceRead | null): Valuation {
  const base = { network: read.network, symbol: read.symbol };
  if (read.state !== 'MEASURED' || read.amount === null) {
    return { ...base, state: 'UNKNOWN', usd: null,
      note: `Balance ${read.state} on ${read.network} — value UNKNOWN, never $0.` };
  }
  if (!price || price.state !== 'MEASURED' || price.priceUsd === null) {
    return { ...base, state: 'UNKNOWN', usd: null,
      note: `No measured ${read.symbol} price — ${read.amount} ${read.symbol} held, USD value UNKNOWN, never $0.` };
  }
  if (price.symbol !== null && price.symbol !== read.symbol) {
    return { ...base, state: 'UNKNOWN', usd: null,
      note: `Price source answered for ${price.symbol}, not ${read.symbol} — mismatched price refused, value UNKNOWN.` };
  }
  const amount = Number(read.amount);
  if (!Number.isFinite(amount)) {
    return { ...base, state: 'UNKNOWN', usd: null,
      note: 'Amount not numerically renderable — value UNKNOWN.' };
  }
  return { ...base, state: 'MEASURED', usd: amount * price.priceUsd,
    note: `${read.amount} ${read.symbol} × sourced $${price.priceUsd} (${price.source}, freshness ${price.freshness}).` };
}

export interface PortfolioValuation {
  /** Sum of MEASURED valuations only; null when none measured. */
  measuredUsd: number | null;
  valuedReads: number;
  unknownReads: number;
  perRead: Valuation[];
  coverage: string;
}

/** Portfolio value with coverage stated. UNKNOWN reads are counted
 * and named in the coverage line, never summed as zero; when nothing
 * is valued the total is null (UNKNOWN), not $0.00. */
export function valuePortfolio(
  reads: NativeBalanceRead[],
  pricesBySymbol: ReadonlyMap<string, PriceRead>,
): PortfolioValuation {
  const perRead = reads.map((r) => valueBalance(r, pricesBySymbol.get(r.symbol) ?? null));
  const valued = perRead.filter((v) => v.state === 'MEASURED' && v.usd !== null);
  const unknown = perRead.length - valued.length;
  return {
    measuredUsd: valued.length === 0 ? null
      : valued.reduce((sum, v) => sum + (v.usd as number), 0),
    valuedReads: valued.length,
    unknownReads: unknown,
    perRead,
    coverage: perRead.length === 0
      ? 'no balance reads yet — portfolio value UNKNOWN (NOT_CONNECTED until an address is registered and read)'
      : `${valued.length}/${perRead.length} reads valued from measured balance × measured price; ${unknown} UNKNOWN (counted, never summed as zero)`,
  };
}

/* ---------------- multi-chain aggregation ---------------- */

export interface ChainAggregate {
  symbol: string;
  /** Exact decimal total of MEASURED reads only; null when none. */
  total: string | null;
  measuredNetworks: string[];
  unknownNetworks: string[];
  coverage: string;
}

/** Aggregate native balances across chains per symbol. Raw units are
 * summed as integers (exact, no float drift); same-symbol balances on
 * different networks are named as such — ETH on Base and ETH on
 * Ethereum are one asset on two networks, and the coverage line says
 * which networks actually measured. */
export function aggregateAcrossChains(reads: NativeBalanceRead[]): ChainAggregate[] {
  const bySymbol = new Map<string, NativeBalanceRead[]>();
  for (const r of reads) {
    const list = bySymbol.get(r.symbol) ?? [];
    list.push(r);
    bySymbol.set(r.symbol, list);
  }
  const out: ChainAggregate[] = [];
  for (const [symbol, list] of bySymbol) {
    const measured = list.filter((r) => r.state === 'MEASURED' && r.rawUnits !== null);
    const unknown = list.filter((r) => !(r.state === 'MEASURED' && r.rawUnits !== null));
    const decimals = symbol === 'SOL' ? 9 : 18;
    let total: string | null = null;
    if (measured.length > 0) {
      let raw = 0n;
      for (const r of measured) raw += BigInt(r.rawUnits as string);
      total = rawToDecimal(raw, decimals);
    }
    out.push({
      symbol,
      total,
      measuredNetworks: measured.map((r) => r.network),
      unknownNetworks: unknown.map((r) => `${r.network} (${r.state})`),
      coverage: measured.length === 0
        ? `no measured ${symbol} read on any chain — total UNKNOWN, never 0`
        : `${total} ${symbol} across ${measured.map((r) => r.network).join(', ')}` +
          (unknown.length ? `; not counted (UNKNOWN): ${unknown.map((r) => r.network).join(', ')}` : '; every chain read measured'),
    });
  }
  return out.sort((a, b) => a.symbol.localeCompare(b.symbol));
}

/* ---------------- prepare-only drafts ---------------- */

export const DRAFT_TTL_MS = 15 * 60_000;
export const DRAFT_BROADCAST_NOTE =
  'PREPARE-ONLY: this draft cannot be signed or broadcast by MTI6 (CAN_EXECUTE = false). ' +
  'The owner reviews it and, if they choose, executes in their own wallet. Bots never sign, approve, or move money.';

export interface SendDraft {
  kind: 'SEND_DRAFT';
  state: 'PREPARED';
  network: string;
  symbol: string;
  fromAddress: string;
  toAddress: string;
  amount: string;
  /** Estimated network cost in USD only when gas + price both measured. */
  estimatedCostUsd: number | null;
  costNote: string;
  preparedAt: number;
  expiresAt: number;
  ownerSigns: true;
  canExecute: false;
  broadcast: string;
}

export type DraftResult<T> =
  | { ok: true; draft: T }
  | { ok: false; reason: string };

const DECIMAL_AMOUNT = /^\d+(\.\d+)?$/;

function validAmount(amount: string): boolean {
  return DECIMAL_AMOUNT.test(amount.trim()) && Number(amount) > 0;
}

/** Prepare a send draft for owner review. Validates public addresses
 * and amount locally; refuses secret-shaped input via the registry
 * checker. Cost is UNKNOWN unless a measured gas read AND a measured
 * price are both supplied — then it is an ESTIMATE with inputs named,
 * never a silent zero. */
export function prepareSendDraft(input: {
  network: string;
  fromAddress: string;
  toAddress: string;
  amount: string;
  /** Measured gas price in wei (from readEvmGasPrice), if available. */
  gasPriceWei?: string | null;
  price?: PriceRead | null;
  now?: number;
}): DraftResult<SendDraft> {
  const seam = EVM_CHAIN_SEAMS.find((s) => s.network === input.network);
  if (!seam) return { ok: false, reason: `Unknown network "${input.network}" — drafts only for modeled chains.` };
  const from = checkPublicAddress(input.fromAddress);
  if (!from.ok || from.kind !== 'EVM') return { ok: false, reason: 'From-address is not a valid EVM public address.' };
  const to = checkPublicAddress(input.toAddress);
  if (!to.ok || to.kind !== 'EVM') return { ok: false, reason: 'To-address is not a valid EVM public address. Bots never create a new external destination — the owner supplies and verifies it.' };
  if (!validAmount(input.amount)) return { ok: false, reason: 'Amount must be a positive decimal string.' };
  const now = input.now ?? Date.now();

  let estimatedCostUsd: number | null = null;
  let costNote = 'Network cost UNKNOWN — no measured gas + price pair attached; never shown as $0.';
  if (input.gasPriceWei && /^\d+$/.test(input.gasPriceWei) && BigInt(input.gasPriceWei) > 0n
      && input.price?.state === 'MEASURED' && input.price.priceUsd !== null && input.price.priceUsd > 0) {
    // Plain native transfer = 21,000 gas units (protocol constant).
    const costNative = Number(rawToDecimal(BigInt(input.gasPriceWei) * 21_000n, 18));
    if (Number.isFinite(costNative)) {
      estimatedCostUsd = costNative * input.price.priceUsd;
      costNote = `ESTIMATE from measured inputs: 21,000 gas × measured gas price × sourced ${seam.nativeSymbol} $${input.price.priceUsd}. Actual cost is set by the network at signing time.`;
    }
  }
  return {
    ok: true,
    draft: {
      kind: 'SEND_DRAFT', state: 'PREPARED',
      network: seam.network, symbol: seam.nativeSymbol,
      fromAddress: input.fromAddress, toAddress: input.toAddress,
      amount: input.amount.trim(),
      estimatedCostUsd, costNote,
      preparedAt: now, expiresAt: now + DRAFT_TTL_MS,
      ownerSigns: true, canExecute: false, broadcast: DRAFT_BROADCAST_NOTE,
    },
  };
}

export interface RecordedQuote {
  source: string;
  quotedAt: number;
  amountOut: string;
  /** Price impact in bps when the quote itself states it; else null. */
  priceImpactBps: number | null;
}

export interface SwapDraft {
  kind: 'SWAP_DRAFT';
  state: 'PREPARED';
  network: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  quote: RecordedQuote;
  slippageBps: number;
  /** Minimum out after slippage, exact decimal math on the quote. */
  minAmountOut: string;
  costNote: string;
  preparedAt: number;
  expiresAt: number;
  ownerSigns: true;
  canExecute: false;
  broadcast: string;
}

/** Prepare a swap draft ONLY against a recorded quote with provenance.
 * No quote, no draft — bots never invent an exchange rate. Price
 * impact stays UNKNOWN unless the quote states it. */
export function prepareSwapDraft(input: {
  network: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  quote: RecordedQuote | null;
  slippageBps: number;
  now?: number;
}): DraftResult<SwapDraft> {
  const seam = EVM_CHAIN_SEAMS.find((s) => s.network === input.network);
  if (!seam) return { ok: false, reason: `Unknown network "${input.network}" — drafts only for modeled chains.` };
  if (!input.tokenIn.trim() || !input.tokenOut.trim() || input.tokenIn.trim() === input.tokenOut.trim()) {
    return { ok: false, reason: 'Token in/out must be two different named tokens.' };
  }
  if (!validAmount(input.amountIn)) return { ok: false, reason: 'Amount in must be a positive decimal string.' };
  if (!input.quote) {
    return { ok: false, reason: 'No recorded quote — bots never invent an exchange rate. Attach a sourced quote first.' };
  }
  if (!input.quote.source.trim() || !validAmount(input.quote.amountOut)) {
    return { ok: false, reason: 'Recorded quote needs a named source and a positive amount out.' };
  }
  if (!Number.isInteger(input.slippageBps) || input.slippageBps < 0 || input.slippageBps > 5000) {
    return { ok: false, reason: 'Slippage must be whole basis points between 0 and 5000.' };
  }
  const now = input.now ?? Date.now();
  if (!Number.isFinite(input.quote.quotedAt) || input.quote.quotedAt > now
      || now - input.quote.quotedAt > DRAFT_TTL_MS) {
    return { ok: false, reason: 'Recorded quote is stale or future-dated — re-quote before preparing; a draft never freshens an old rate.' };
  }
  if (input.quote.priceImpactBps !== null
      && (!Number.isFinite(input.quote.priceImpactBps) || input.quote.priceImpactBps < 0)) {
    return { ok: false, reason: 'Recorded quote price impact is malformed — fix the quote record first.' };
  }
  // Exact min-out: scale the quote's decimal string by (10000-bps)/10000.
  const [whole, frac = ''] = input.quote.amountOut.trim().split('.');
  const scale = 10n ** BigInt(frac.length);
  const quotedRaw = BigInt(whole) * scale + BigInt(frac || '0');
  const minRaw = (quotedRaw * BigInt(10_000 - input.slippageBps)) / 10_000n;
  const minAmountOut = rawToDecimal(minRaw, frac.length);
  return {
    ok: true,
    draft: {
      kind: 'SWAP_DRAFT', state: 'PREPARED',
      network: seam.network,
      tokenIn: input.tokenIn.trim(), tokenOut: input.tokenOut.trim(),
      amountIn: input.amountIn.trim(),
      quote: input.quote,
      slippageBps: input.slippageBps,
      minAmountOut,
      costNote: input.quote.priceImpactBps === null
        ? 'Price impact UNKNOWN — the recorded quote did not state it; network cost UNKNOWN until measured at signing. Never shown as $0.'
        : `Price impact ${input.quote.priceImpactBps} bps as stated by the recorded quote (${input.quote.source}); network cost UNKNOWN until measured at signing.`,
      preparedAt: now, expiresAt: now + DRAFT_TTL_MS,
      ownerSigns: true, canExecute: false, broadcast: DRAFT_BROADCAST_NOTE,
    },
  };
}

export function draftExpired(draft: { expiresAt: number }, now = Date.now()): boolean {
  return now > draft.expiresAt;
}

/* ---------------- self-check ---------------- */

export function walletDepth2Violations(): string[] {
  const bad: string[] = [];
  if (CAN_EXECUTE !== false) bad.push('can-execute');
  if (Object.values(EXPLORER_HISTORY_BASE).filter(Boolean).length !== 2) bad.push('explorer-wired-count');
  if (WALLET_DEPTH2_PROBES.some((p) => p.verdict === 'WIRED' && p.http !== 200)) bad.push('probe-wired-not-200');
  const empty = valuePortfolio([], new Map());
  if (empty.measuredUsd !== null) bad.push('empty-portfolio-not-unknown');
  if (aggregateAcrossChains([]).length !== 0) bad.push('empty-aggregate');
  const noQuote = prepareSwapDraft({
    network: 'Base', tokenIn: 'ETH', tokenOut: 'USDC', amountIn: '1',
    quote: null, slippageBps: 50,
  });
  if (noQuote.ok) bad.push('swap-without-quote');
  const secretDraft = prepareSendDraft({
    network: 'Base', fromAddress: '0x' + 'a'.repeat(64),
    toAddress: '0x' + 'b'.repeat(40), amount: '1',
  });
  if (secretDraft.ok) bad.push('secret-shaped-from');
  if (tokenPriceId('Base', 'not-an-address') !== null) bad.push('token-price-id-guard');
  return bad;
}
