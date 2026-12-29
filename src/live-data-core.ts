
/* Live data + provenance (owner direction 2026-11-23: "Light up live
 * data, build the provenance explorer").
 *
 * Every live figure in the app is an OBSERVATION: a value plus its
 * provenance — which source served it, when it was fetched, whether
 * it is LIVE (just fetched), CACHED (inside its TTL), STALE (last
 * known, refetch failed — never relabelled current) or NO_DATA
 * (nothing has ever been fetched). The provenance explorer is not a
 * separate database: any figure can be tapped to reveal the
 * observation that produced it.
 *
 * Most sources are keyless and public, reached directly from the
 * client — no secrets exist in this layer for those legs. CoinGecko
 * is the exception: it is reached ONLY through the keyed proxy
 * (/api/mti6 crypto.* actions, MTI6_COINGECKO_API_KEY / COINGECKO_API_KEY server-side);
 * the browser never calls CoinGecko directly and there is no keyless
 * fallback. Chains follow the platform's fallback discipline (the
 * vanilla PriceScout order for prices): first success wins, every
 * failure falls through, and the governor below dedupes in-flight
 * requests and enforces TTLs so no screen can storm a provider.
 * CoinGecko figures carry the "Powered by CoinGecko" attribution.
 */

/* Split from live-data.ts (v261) — move-only refactor, no behaviour change. See the barrel src/live-data.ts. */
import { useEffect, useState } from 'react';
import { recordRawArchive } from './raw-archive';
import { COINGECKO_QUOTA } from './quota-config';

/* CoinGecko TTLs (P9, U10 PROPOSED — unruled by the owner at
 * v255): prices 5 min, charts 2 h, search 24 h. Single named
 * constants so the ruling, when it lands, changes one place. */
export const COINGECKO_TTL = {
  prices: 5 * 60 * 1000,
  charts: 2 * 60 * 60 * 1000,
  search: 24 * 60 * 60 * 1000,
} as const;

export type ObsStatus = 'LIVE' | 'CACHED' | 'STALE' | 'NO_DATA';

export interface Observation<T> {
  value: T | null;
  status: ObsStatus;
  /** Provider that served the value, e.g. 'CoinGecko'. Null when NO_DATA. */
  source: string | null;
  /** Epoch ms of the successful fetch. Null when NO_DATA. */
  fetchedAt: number | null;
  /** The fallback chain for this capability, in order. */
  chain: string[];
  note: string;
}

export function noData<T>(chain: string[], note: string): Observation<T> {
  return { value: null, status: 'NO_DATA', source: null, fetchedAt: null, chain, note };
}

/* ---------------- session provenance registry ----------------
 * Every observation the governor serves is recorded here, so the
 * provenance explorer can show the whole session in one place: what
 * was fetched, from where, when, and with what status — failures
 * included. Session-only, newest first, one entry per key. */

export interface ProvenanceRecord {
  key: string;
  label: string;
  source: string | null;
  status: ObsStatus;
  fetchedAt: number | null;
  chain: string[];
  recordedAt: number;
}

const provenanceLog: ProvenanceRecord[] = [];
const provenanceListeners = new Set<() => void>();

function labelForKey(key: string): string {
  const [kind, a, b] = key.split(':');
  if (kind === 'price') return `Price · ${a}`;
  if (kind === 'history') return `History · ${a} · ${b}`;
  if (kind === 'yields') return 'Yields · watched pools';
  return key;
}

function recordProvenance<T>(key: string, obs: Observation<T>): void {
  const rec: ProvenanceRecord = {
    key,
    label: labelForKey(key),
    source: obs.source,
    status: obs.status,
    fetchedAt: obs.fetchedAt,
    chain: obs.chain,
    recordedAt: Date.now(),
  };
  const existing = provenanceLog.findIndex((r) => r.key === key);
  if (existing >= 0) provenanceLog.splice(existing, 1);
  provenanceLog.unshift(rec);
  if (provenanceLog.length > 100) provenanceLog.length = 100;
  provenanceListeners.forEach((fn) => fn());
}

export function getProvenanceLog(): ProvenanceRecord[] {
  return [...provenanceLog];
}

export function useProvenanceLog(): ProvenanceRecord[] {
  const [log, setLog] = useState<ProvenanceRecord[]>(() => getProvenanceLog());
  useEffect(() => {
    const fn = () => setLog(getProvenanceLog());
    provenanceListeners.add(fn);
    return () => {
      provenanceListeners.delete(fn);
    };
  }, []);
  return log;
}

/* ---------------- governor ---------------- */

interface CacheEntry {
  value: unknown;
  source: string;
  fetchedAt: number;
  /** Fetcher-supplied observation note, e.g. the CoinGecko
   * AUTH_REQUIRED honesty note or the "Powered by CoinGecko"
   * attribution — carried so CACHED observations keep it too. */
  note?: string;
}

const cache = new Map<string, CacheEntry>();

/* Negative cache (2026-12-29): a measured NO_DATA / NOT_CONFIGURED
 * answer is remembered briefly so remounts/polls do not re-storm a
 * dead or unconfigured leg. Short TTLs only — NO_DATA may heal in
 * seconds, NOT_CONFIGURED only when a key is placed, so it may sit
 * a little longer; neither is ever served as a value. A fetcher
 * names its code by returning { negative: 'NO_DATA' | 'NOT_CONFIGURED' }
 * (optionally negativeTtlMs, e.g. from Retry-After, capped 15 min);
 * a plain null/throw is a measured failure and negative-caches as
 * NO_DATA. Success clears the entry at once. */
export const NEGATIVE_CACHE_TTL_MS = { NO_DATA: 15_000, NOT_CONFIGURED: 60_000 } as const;
export type NegativeCode = keyof typeof NEGATIVE_CACHE_TTL_MS;
export type GovernedResult<T> =
  | { value: T; source: string; note?: string }
  | { negative: NegativeCode; note?: string; negativeTtlMs?: number }
  | null;

interface NegativeEntry { code: NegativeCode; note?: string; at: number; ttlMs: number }
const negativeCache = new Map<string, NegativeEntry>();
const MAX_NEGATIVE_ENTRIES = 256;

function rememberNegative(key: string, code: NegativeCode, note?: string, ttlMs?: number): NegativeEntry {
  const ttl = Math.min(
    typeof ttlMs === 'number' && Number.isFinite(ttlMs) && ttlMs > 0 ? ttlMs : NEGATIVE_CACHE_TTL_MS[code],
    15 * 60 * 1000);
  const entry: NegativeEntry = { code, note, at: Date.now(), ttlMs: ttl };
  if (negativeCache.has(key)) negativeCache.delete(key);
  negativeCache.set(key, entry);
  while (negativeCache.size > MAX_NEGATIVE_ENTRIES) {
    negativeCache.delete(negativeCache.keys().next().value as string);
  }
  return entry;
}

interface FlightOutcome { entry: CacheEntry | null; negative: NegativeEntry | null }
const inflight = new Map<string, Promise<FlightOutcome>>();

export async function governed<T>(
  key: string,
  ttlMs: number,
  chain: string[],
  fetcher: () => Promise<GovernedResult<T>>,
): Promise<Observation<T>> {
  const hit = cache.get(key) as CacheEntry | undefined;
  if (hit && Date.now() - hit.fetchedAt < ttlMs) {
    const obs: Observation<T> = {
      value: hit.value as T,
      status: 'CACHED',
      source: hit.source,
      fetchedAt: hit.fetchedAt,
      chain,
      note: hit.note ?? 'Served from the governor cache inside its TTL.',
    };
    recordProvenance(key, obs);
    return obs;
  }
  const neg = negativeCache.get(key);
  if (neg && Date.now() - neg.at < neg.ttlMs) {
    const retryInSec = Math.max(1, Math.ceil((neg.at + neg.ttlMs - Date.now()) / 1000));
    const negNote = `${neg.code} negative-cached — no new call until ~${retryInSec}s; `
      + (neg.note ?? 'last measured answer had no usable data.');
    const obs: Observation<T> = hit
      ? { value: hit.value as T, status: 'STALE', source: hit.source, fetchedAt: hit.fetchedAt, chain,
          note: `Refetch held by negative cache. ${negNote} Showing the last known value, labelled STALE.` }
      : noData<T>(chain, negNote);
    recordProvenance(key, obs);
    return obs;
  }
  if (neg) negativeCache.delete(key);
  let flight = inflight.get(key);
  if (!flight) {
    flight = (async (): Promise<FlightOutcome> => {
      try {
        const result = await fetcher();
        if (result && 'value' in result) {
          const entry: CacheEntry = {
            value: result.value,
            source: result.source,
            fetchedAt: Date.now(),
            note: result.note,
          };
          cache.set(key, entry);
          negativeCache.delete(key);
          return { entry, negative: null };
        }
        if (result && 'negative' in result) {
          return { entry: null, negative: rememberNegative(key, result.negative, result.note, result.negativeTtlMs) };
        }
      } catch {
        /* fall through to last-known / NO_DATA */
      }
      return { entry: null, negative: rememberNegative(key, 'NO_DATA') };
    })();
    inflight.set(key, flight);
    flight.finally(() => inflight.delete(key));
  }
  const { entry, negative } = await flight;
  if (entry) {
    const obs: Observation<T> = {
      value: entry.value as T,
      status: 'LIVE',
      source: entry.source,
      fetchedAt: entry.fetchedAt,
      chain,
      note: entry.note ?? 'Fetched just now from the named source.',
    };
    recordProvenance(key, obs);
    return obs;
  }
  if (hit) {
    const obs: Observation<T> = {
      value: hit.value as T,
      status: 'STALE',
      source: hit.source,
      fetchedAt: hit.fetchedAt,
      chain,
      note: 'Refetch failed — showing the last known value, labelled STALE, never as current.',
    };
    recordProvenance(key, obs);
    return obs;
  }
  const obs = noData<T>(chain, negative && negative.code === 'NOT_CONFIGURED'
    ? `NOT_CONFIGURED — ${negative.note ?? 'a required key/config is not placed server-side; nothing was called upstream.'}`
    : 'Every source in the chain failed or is unreachable (NO_DATA, negative-cached briefly). Nothing is invented.');
  recordProvenance(key, obs);
  return obs;
}

/* Derived observation: project a value out of a shared governed
 * payload WITHOUT re-stamping freshness. Status and fetchedAt pass
 * through verbatim (a CACHED/STALE payload stays CACHED/STALE —
 * nesting a shared fetch inside a per-consumer governed() would
 * relabel it LIVE at projection time, which is exactly the
 * dishonesty this helper exists to prevent). Provenance is still
 * recorded under the consumer's own key so the explorer shows one
 * honest entry per consumer. NO_DATA stays NO_DATA: value/source/
 * fetchedAt null, the consumer's source string never survives. */
export function deriveObservation<T, U>(
  from: Observation<T>,
  key: string,
  value: U | null,
  source: string,
  note: string,
  chain: string[] = from.chain,
): Observation<U> {
  if (from.status === 'NO_DATA' || from.value === null || value === null) {
    const obs = noData<U>(chain, note);
    recordProvenance(key, obs);
    return obs;
  }
  const staleNote = from.status === 'STALE'
    ? ' Refetch failed — showing the last known payload, labelled STALE, never as current.'
    : '';
  const obs: Observation<U> = {
    value,
    status: from.status,
    source,
    fetchedAt: from.fetchedAt,
    chain,
    note: note + staleNote,
  };
  recordProvenance(key, obs);
  return obs;
}

/* ---------------- CoinGecko governor (P3, U3(a)) ----------------
 * governedCoinGecko() wraps governed() with the ruled CoinGecko
 * governor: min-interval 1200 ms between calls, sliding-window
 * 50/min, monthly-budget check (8,000 credits, 2,000 reserve never
 * spent). Counts are this device only, backed by a localStorage
 * usage ledger (key mti6_coingecko_usage_v1, shape { month,
 * monthCalls, recent: [timestamps] }) — the CoinGecko dashboard is
 * authoritative. On monthly-budget exhaustion it serves the cached /
 * STALE observation or NO_DATA with note QUOTA_EXHAUSTED — never a
 * network attempt, never a zero. Only successful (LIVE) fetches are
 * recorded in the ledger; failed attempts never reached CoinGecko
 * and are not counted against the budget.
 * Thresholds come from src/quota-config.ts (COINGECKO_QUOTA).
 * P9 wired fetchPrice/fetchHistory to this wrapper — the ruled
 * governor now applies to the live React price path.
 */

const COINGECKO_USAGE_KEY = 'mti6_coingecko_usage_v1';

interface CoinGeckoUsageLedger {
  month: string;
  monthCalls: number;
  recent: number[];
}

function coinGeckoMonthKey(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function readCoinGeckoLedger(): CoinGeckoUsageLedger {
  try {
    const raw = localStorage.getItem(COINGECKO_USAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CoinGeckoUsageLedger>;
      if (
        parsed &&
        typeof parsed.month === 'string' &&
        typeof parsed.monthCalls === 'number' &&
        Array.isArray(parsed.recent)
      ) {
        return {
          month: parsed.month,
          monthCalls: parsed.monthCalls,
          recent: parsed.recent.filter((t) => typeof t === 'number'),
        };
      }
    }
  } catch {
    /* A corrupted ledger reads as empty — never blocks a lookup. */
  }
  return { month: coinGeckoMonthKey(new Date()), monthCalls: 0, recent: [] };
}

function writeCoinGeckoLedger(ledger: CoinGeckoUsageLedger): void {
  try {
    localStorage.setItem(COINGECKO_USAGE_KEY, JSON.stringify(ledger));
  } catch {
    /* Cache failure must not break a lookup. */
  }
}

let lastCoinGeckoCallAt = 0;

function sleep(ms: number): Promise<void> {
  return new Promise((res) => setTimeout(res, ms));
}

export async function governedCoinGecko<T>(
  key: string,
  ttlMs: number,
  chain: string[],
  fetcher: () => Promise<GovernedResult<T>>,
  /* Dec 26: when CoinGecko quota/window is full, the keyless fallback
   * chain still runs (it never touches CoinGecko) instead of the
   * governor blocking every provider. Only CoinGecko-sourced LIVE
   * answers count against the CoinGecko ledger. */
  fallbackFetcher?: () => Promise<GovernedResult<T>>,
): Promise<Observation<T>> {
  const now = Date.now();
  const month = coinGeckoMonthKey(new Date(now));
  let ledger = readCoinGeckoLedger();
  if (ledger.month !== month) ledger = { month, monthCalls: 0, recent: [] };
  ledger.recent = ledger.recent.filter((t) => now - t < 60_000);

  // Monthly budget exhausted: serve cache / STALE / NO_DATA, never fetch.
  // (A null monthlyBudget would mean no monthly cap — CoinGecko's is
  // 8,000, so the check applies; the null branch keeps the type honest.)
  const monthlyBudget = COINGECKO_QUOTA.monthlyBudget;
  if (monthlyBudget !== null && ledger.monthCalls >= monthlyBudget) {
    if (fallbackFetcher) { const fb = await governed<T>(key, ttlMs, chain, fallbackFetcher); if (fb.status === 'LIVE' || fb.status === 'CACHED') return fb; }
    const hit = cache.get(key) as CacheEntry | undefined;
    if (hit) {
      const obs: Observation<T> = {
        value: hit.value as T,
        status: Date.now() - hit.fetchedAt < ttlMs ? 'CACHED' : 'STALE',
        source: hit.source,
        fetchedAt: hit.fetchedAt,
        chain,
        note: 'CoinGecko monthly budget exhausted (QUOTA_EXHAUSTED) — serving the last known value.',
      };
      recordProvenance(key, obs);
      return obs;
    }
    const obs = noData<T>(
      chain,
      'CoinGecko monthly budget exhausted (QUOTA_EXHAUSTED) — no MTI6 CoinGecko call was made. This device only; the CoinGecko dashboard is authoritative.',
    );
    recordProvenance(key, obs);
    return obs;
  }

  // Per-minute window full: same serve-from-cache discipline, no fetch.
  if (ledger.recent.length >= (COINGECKO_QUOTA.perMinute ?? 50)) {
    if (fallbackFetcher) { const fb = await governed<T>(key, ttlMs, chain, fallbackFetcher); if (fb.status === 'LIVE' || fb.status === 'CACHED') return fb; }
    const hit = cache.get(key) as CacheEntry | undefined;
    if (hit) {
      const obs: Observation<T> = {
        value: hit.value as T,
        status: Date.now() - hit.fetchedAt < ttlMs ? 'CACHED' : 'STALE',
        source: hit.source,
        fetchedAt: hit.fetchedAt,
        chain,
        note: 'CoinGecko 50/min governor window is full — serving the last known value instead of calling the provider.',
      };
      recordProvenance(key, obs);
      return obs;
    }
    const obs = noData<T>(
      chain,
      'CoinGecko 50/min governor window is full — no MTI6 CoinGecko call was made.',
    );
    recordProvenance(key, obs);
    return obs;
  }

  // Min-interval 1200 ms between CoinGecko calls.
  const wait = Math.max(0, lastCoinGeckoCallAt + 1200 - Date.now());
  if (wait > 0) await sleep(wait);

  const obs = await governed<T>(key, ttlMs, chain, fetcher);
  if (obs.status === 'LIVE' && obs.source === 'CoinGecko') {
    lastCoinGeckoCallAt = Date.now();
    const fresh = readCoinGeckoLedger();
    const current: CoinGeckoUsageLedger =
      fresh.month === month ? fresh : { month, monthCalls: 0, recent: [] };
    current.recent = current.recent.filter((t) => Date.now() - t < 60_000);
    current.recent.push(Date.now());
    current.monthCalls += 1;
    writeCoinGeckoLedger(current);
  }
  return obs;
}

/* ---------------- fetch helper ---------------- */

/* 429 discipline (Dec 26): a throttled host cools down (Retry-After
 * honoured, default 60s) and is skipped, never hammered; callers fall
 * to the next provider. Near-limit headroom lives in api-rotation. */
const hostCooldownUntil = new Map<string, number>();
export function hostCoolingDown(url: string): boolean {
  try { return (hostCooldownUntil.get(new URL(url).hostname) ?? 0) > Date.now(); } catch { return false; }
}
/* Retry-After is delta-seconds OR an HTTP-date (RFC 9110); both
 * parse here. Absent/unparseable/past -> null (caller defaults). */
export function parseRetryAfterMs(value: string | null | undefined, nowMs = Date.now()): number | null {
  if (!value) return null;
  const raw = value.trim();
  if (/^\d+$/.test(raw)) return Number(raw) * 1000;
  const at = Date.parse(raw);
  return Number.isFinite(at) ? Math.max(at - nowMs, 0) : null;
}
function note429(url: string, res: Response): void {
  try { const ms = parseRetryAfterMs(res.headers.get('retry-after'));
    const secs = ms !== null && ms > 0 ? Math.min(ms / 1000, 900) : 60;
    hostCooldownUntil.set(new URL(url).hostname, Date.now() + secs * 1000); } catch { /* ignore */ }
}
export async function fetchJson(url: string, timeoutMs = 12000): Promise<unknown> {
  if (hostCoolingDown(url)) throw new Error('HTTP 429 cooldown');
  if (typeof fetch !== 'function') throw new Error('fetch unavailable');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) { if (res.status === 429) note429(url, res); throw new Error(`HTTP ${res.status}`); }
    const data = await res.json();
    /* Raw Archive Layer (Fabric Layer 2): every governed fetch
     * is archived as received — source, endpoint, timestamp,
     * bounded payload excerpt — in its own store, never in
     * CockpitDB. recordRawArchive never throws. */
    try {
      recordRawArchive(new URL(url).hostname, url, JSON.stringify(data) ?? '');
    } catch {
      /* archiving yields; the fetch never does */
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

/* Plain-text twin of fetchJson, for endpoints that answer a bare
 * value instead of JSON (Blockstream Esplora's tip height). Same
 * timeout discipline, same archive rule, no JSON assumption. */
export async function fetchText(url: string, timeoutMs = 12000): Promise<string> {
  if (hostCoolingDown(url)) throw new Error('HTTP 429 cooldown');
  if (typeof fetch !== 'function') throw new Error('fetch unavailable');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'text/plain' } });
    if (!res.ok) { if (res.status === 429) note429(url, res); throw new Error(`HTTP ${res.status}`); }
    const text = await res.text();
    try {
      recordRawArchive(new URL(url).hostname, url, text.slice(0, 200));
    } catch {
      /* archiving yields; the fetch never does */
    }
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

export function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** POST sibling of fetchJson — same timeout discipline and the
 * same Raw Archive record, for GraphQL endpoints. */
export async function fetchJsonPost(url: string, body: unknown, timeoutMs = 15000): Promise<unknown> {
  if (hostCoolingDown(url)) throw new Error('HTTP 429 cooldown');
  if (typeof fetch !== 'function') throw new Error('fetch unavailable');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) { if (res.status === 429) note429(url, res); throw new Error(`HTTP ${res.status}`); }
    const data = await res.json();
    try {
      recordRawArchive(new URL(url).hostname, url, JSON.stringify(data) ?? '');
    } catch {
      /* archiving yields; the fetch never does */
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}
