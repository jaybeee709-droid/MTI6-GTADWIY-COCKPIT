/* DEX58 gated / no-feed seat live legs (Lane F, 2026-12-15).
 *
 * Fresh keyless probes with an Origin header, 2026-12-15:
 * - ai-compute: OpenRouter public models list — HTTP 200,
 *   CORS *, 936,208 B, 470 models, pricing per token on 454,
 *   13 ":free" ids, no rate-limit headers (exact limit UNKNOWN,
 *   cost class FREE_WITH_LIMITS — never "unlimited"). This
 *   observes INFERENCE list pricing, not GPU lease price.
 *   Akash console GPU (200, 2,196 B) and Vast.ai bundles
 *   (200, X-RateLimit-Limit 30) remain CORS-absent: real GPU
 *   data, browser-blocked, never wired direct.
 * - modular: Celenium (Celestia indexer) /v1/head — 200,
 *   CORS *, 487 B; /v1/blob — 200, CORS *, 4,181 B. Celestia
 *   RPC via PublicNode /status — 200, CORS *, 1,102 B (the
 *   earlier CORS-absent note was a different endpoint).
 *   Avail Turing RPC timed out; L2Beat API shut down
 *   2026-12-15 — never wire it. DA layer only: no sequencing
 *   or settlement figure is blended in.
 * - cex-intelligence: Coinbase / Kraken / Binance / OKX /
 *   Gemini public BTC tickers — all 200, CORS-clean (reflected
 *   Origin or *), 45–365 B, no rate-limit headers
 *   (FREE_WITH_LIMITS). CoinGecko /exchanges also 200/CORS *
 *   but its trust_score is their score — not carried.
 *
 * Rendered evidence, classification unchanged: these legs
 * render inside their gated/no-feed shells labelled
 * observation-only. Seat class stays GATED / NO_FEED and the
 * partition stays 53+2+3+0 until the owner rules the flip —
 * a probe, or even a wired leg, never flips a count alone.
 * Observation only: no account, key, order, signing, or
 * execution (CAN_EXECUTE=false). Missing field = null =
 * UNKNOWN, never 0. Answered-empty is a value.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

const strNum = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && v.trim() && Number.isFinite(Number(v))) return Number(v);
  return null;
};

/* ---------------- ai-compute: OpenRouter inference pricing ------- */

export interface AiModelRow {
  id: string;
  name: string;
  /** USD per 1M prompt tokens, arithmetic from per-token list price. */
  promptUsdPer1M: number | null;
  completionUsdPer1M: number | null;
  contextLength: number | null;
  free: boolean;
}

export interface AiComputeObs {
  totalModels: number;
  pricedModels: number;
  freeModels: number;
  /** Cheapest prompt-priced rows, capped. Cheapest ≠ recommended. */
  rows: AiModelRow[];
}

export function parseOpenRouterModels(raw: unknown, cap = 12): AiComputeObs | null {
  if (!isRecord(raw) || !Array.isArray(raw.data)) return null;
  const rows: AiModelRow[] = [];
  let priced = 0;
  let free = 0;
  for (const item of raw.data as unknown[]) {
    if (!isRecord(item) || typeof item.id !== 'string') continue;
    const pricing = isRecord(item.pricing) ? item.pricing : {};
    const prompt = strNum(pricing.prompt);
    const completion = strNum(pricing.completion);
    const isFree = item.id.endsWith(':free');
    if (prompt !== null && prompt > 0) priced += 1;
    if (isFree) free += 1;
    rows.push({
      id: item.id,
      name: typeof item.name === 'string' ? item.name : item.id,
      promptUsdPer1M: prompt === null ? null : prompt * 1_000_000,
      completionUsdPer1M: completion === null ? null : completion * 1_000_000,
      contextLength: num(item.context_length),
      free: isFree,
    });
  }
  const cheapest = rows
    .filter((r) => r.promptUsdPer1M !== null && r.promptUsdPer1M > 0)
    .sort((a, b) => (a.promptUsdPer1M ?? 0) - (b.promptUsdPer1M ?? 0))
    .slice(0, cap);
  return { totalModels: rows.length, pricedModels: priced, freeModels: free, rows: cheapest };
}

export function fetchAiComputeInference(): Promise<Observation<AiComputeObs>> {
  return governed<AiComputeObs>(
    'gated:ai-compute:openrouter-models',
    600_000,
    ['OpenRouter public models API', 'NO_DATA'],
    async () => {
      // ~936 KB payload (probed 2026-12-15): 30s timeout, Deribit precedent.
      const raw = await fetchJson('https://openrouter.ai/api/v1/models', 30_000);
      const value = parseOpenRouterModels(raw);
      if (!value) return null;
      return {
        value,
        source: 'OpenRouter public models API',
        note: 'Inference list pricing as OpenRouter reports it at fetch time (USD per 1M tokens, arithmetic from per-token prices) — not GPU lease price, not quality, cheapest is not a recommendation. FREE_WITH_LIMITS, exact limit UNKNOWN. No account or key.',
      };
    },
  );
}

/* ---------------- modular: Celestia DA (Celenium) ---------------- */

export interface ModularDaObs {
  chainId: string | null;
  lastHeight: number | null;
  lastTime: string | null;
  totalBlobsSize: number | null;
  totalNamespaces: number | null;
  totalValidators: number | null;
  synced: boolean | null;
  /** Latest blob rows (size/height/time as reported), capped. */
  blobs: { height: number | null; size: number | null; time: string | null }[];
}

export function parseCeleniumHead(raw: unknown): Omit<ModularDaObs, 'blobs'> | null {
  if (!isRecord(raw)) return null;
  return {
    chainId: typeof raw.chain_id === 'string' ? raw.chain_id : null,
    lastHeight: num(raw.last_height),
    lastTime: typeof raw.last_time === 'string' ? raw.last_time : null,
    totalBlobsSize: num(raw.total_blobs_size),
    totalNamespaces: num(raw.total_namespaces),
    totalValidators: num(raw.total_validators),
    synced: typeof raw.synced === 'boolean' ? raw.synced : null,
  };
}

export function parseCeleniumBlobs(raw: unknown, cap = 5): ModularDaObs['blobs'] | null {
  if (!Array.isArray(raw)) return null;
  return (raw as unknown[]).filter(isRecord).slice(0, cap).map((b) => ({
    height: num(b.height),
    size: num(b.size),
    time: typeof b.time === 'string' ? b.time : null,
  }));
}

export function fetchModularDa(): Promise<Observation<ModularDaObs>> {
  return governed<ModularDaObs>(
    'gated:modular:celestia-da',
    120_000,
    ['Celenium Celestia indexer API', 'NO_DATA'],
    async () => {
      const [headRaw, blobRaw] = await Promise.allSettled([
        fetchJson('https://api.celenium.io/v1/head'),
        fetchJson('https://api.celenium.io/v1/blob'),
      ]);
      const head = headRaw.status === 'fulfilled' ? parseCeleniumHead(headRaw.value) : null;
      if (!head) return null;
      const blobs = blobRaw.status === 'fulfilled' ? parseCeleniumBlobs(blobRaw.value) ?? [] : [];
      return {
        value: { ...head, blobs },
        source: 'Celenium Celestia indexer API',
        note: 'Celestia data-availability layer as the Celenium indexer reports it at fetch time — DA head/blobs/namespaces only, no sequencing or settlement figure blended in. FREE_WITH_LIMITS, exact limit UNKNOWN. Indexer-reported, not a DA proof.',
      };
    },
  );
}

/* ---------------- cex-intelligence: public tickers --------------- */

export interface CexTickerRow {
  venue: string;
  pair: string;
  last: number | null;
  bid: number | null;
  ask: number | null;
}

export function parseCoinbaseTicker(raw: unknown): CexTickerRow | null {
  if (!isRecord(raw)) return null;
  return { venue: 'Coinbase', pair: 'BTC-USD', last: strNum(raw.price), bid: strNum(raw.bid), ask: strNum(raw.ask) };
}

export function parseKrakenTicker(raw: unknown): CexTickerRow | null {
  if (!isRecord(raw) || !isRecord(raw.result)) return null;
  const v = Object.values(raw.result)[0];
  if (!isRecord(v)) return null;
  const first = (x: unknown) => (Array.isArray(x) ? strNum(x[0]) : null);
  return { venue: 'Kraken', pair: 'XBT/USD', last: first(v.c), bid: first(v.b), ask: first(v.a) };
}

export function parseBinanceTicker(raw: unknown): CexTickerRow | null {
  if (!isRecord(raw)) return null;
  return { venue: 'Binance', pair: 'BTCUSDT', last: strNum(raw.price), bid: null, ask: null };
}

export function parseOkxTicker(raw: unknown): CexTickerRow | null {
  if (!isRecord(raw) || !Array.isArray(raw.data) || !isRecord(raw.data[0])) return null;
  const v = raw.data[0];
  return { venue: 'OKX', pair: 'BTC-USDT', last: strNum(v.last), bid: strNum(v.bidPx), ask: strNum(v.askPx) };
}

export function parseGeminiTicker(raw: unknown): CexTickerRow | null {
  if (!isRecord(raw)) return null;
  return { venue: 'Gemini', pair: 'BTC/USD', last: strNum(raw.last), bid: strNum(raw.bid), ask: strNum(raw.ask) };
}

export function fetchCexObservation(): Promise<Observation<CexTickerRow[]>> {
  return governed<CexTickerRow[]>(
    'gated:cex-intelligence:tickers',
    120_000,
    ['Coinbase/Kraken/Binance/OKX/Gemini public tickers', 'NO_DATA'],
    async () => {
      const settled = await Promise.allSettled([
        fetchJson('https://api.exchange.coinbase.com/products/BTC-USD/ticker'),
        fetchJson('https://api.kraken.com/0/public/Ticker?pair=XBTUSD'),
        fetchJson('https://data-api.binance.vision/api/v3/ticker/price?symbol=BTCUSDT'),
        fetchJson('https://www.okx.com/api/v5/market/ticker?instId=BTC-USDT'),
        fetchJson('https://api.gemini.com/v1/pubticker/btcusd'),
      ]);
      const parsers = [parseCoinbaseTicker, parseKrakenTicker, parseBinanceTicker, parseOkxTicker, parseGeminiTicker];
      const rows: CexTickerRow[] = [];
      settled.forEach((s, i) => {
        if (s.status !== 'fulfilled') return;
        const row = parsers[i](s.value);
        if (row) rows.push(row);
      });
      if (rows.length === 0) return null;
      return {
        value: rows,
        source: 'Coinbase/Kraken/Binance/OKX/Gemini public tickers',
        note: 'Public BTC tickers as each venue reports them at fetch time — observation only, USDT pairs are not USD, no account/key/order, no reserve/flow/market-structure claim. FREE_WITH_LIMITS, exact limits UNKNOWN.',
      };
    },
  );
}
