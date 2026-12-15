/* Options live leg (2026-12-15, Lane 32) — governed Deribit
 * DVOL + option book-summary observation for the DEX58 options
 * seat, whose CW-6 legs were both NOT_CONNECTED while the seat
 * counted in the 56/58 mount arithmetic (render-derived truth
 * was 52 rendered-live + 2 structured + 3 unreachable mounts +
 * 1 options-with-no-live-leg; this leg moves options to
 * subject-observing, render truth 53+2+3+0, quoted counts
 * unchanged).
 *
 * Both endpoints LIVE-PROBED keyless 2026-12-15 with an Origin
 * header: HTTP 200, CORS reflected the request Origin, no
 * rate-limit headers returned (exact limit UNKNOWN, cost class
 * FREE_WITH_LIMITS by policy — never "unlimited").
 * - get_volatility_index_data (DVOL, hourly, 24h window):
 *   result.data rows are unlabeled 5-tuples; [ts, open, high,
 *   low, close] mapping is the documented Deribit shape but
 *   UNVERIFIED from payload alone (worker probe 2026-12-15) —
 *   only index 4 is read as latest close. Per-instrument
 *   public/ticker (greeks + bid/ask IV) also probed 200/CORS;
 *   not wired this lane, named as next evidence.
 * - get_book_summary_by_currency?kind=option: ~564 KB for BTC —
 *   the full listed chain summary. Client filter keeps the
 *   nearest expiry only (cap 80 rows by strike); the panel
 *   filters call/put client-side. Fetch timeout raised to 30s
 *   (yields precedent for large payloads).
 *
 * Observation only: mark IV / open interest / volume / bid / ask
 * / mark price are Deribit's reported figures at fetch time.
 * Prices are denominated in the base currency (BTC/ETH), never
 * relabelled USD. Book summary carries NO greeks — none are
 * derived or invented. Missing field = null = UNKNOWN, never 0.
 * No account, key, position, signing, or execution anywhere.
 */
import { governed, fetchJson, isRecord, num, type Observation } from './live-data-core';

export type OptionsCurrency = 'BTC' | 'ETH';

export interface DvolObs {
  currency: OptionsCurrency;
  /** Latest hourly DVOL close as reported; null = UNKNOWN. */
  latest: number | null;
  /** First hourly close in the 24h window; null = UNKNOWN. */
  windowStart: number | null;
  /** latest − windowStart in DVOL points; null if either missing. */
  changePoints: number | null;
  points: number;
  lastTs: number | null;
}

export interface OptionRow {
  instrument: string;
  /** Expiry label as listed, e.g. 18DEC26. */
  expiry: string;
  strike: number | null;
  type: 'C' | 'P' | null;
  markIv: number | null;
  openInterest: number | null;
  volume: number | null;
  /** Bid/ask/mark denominated in base currency, as reported. */
  bid: number | null;
  ask: number | null;
  markPrice: number | null;
  underlyingPrice: number | null;
}

export interface OptionsObs {
  currency: OptionsCurrency;
  dvol: DvolObs | null;
  /** Nearest-expiry rows only, strike-sorted, capped. */
  rows: OptionRow[];
  nearestExpiry: string | null;
  /** Full listed option instruments in the summary response. */
  totalInstruments: number;
  expiryCount: number;
}

const MONTHS: Record<string, number> = {
  JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5,
  JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11,
};

/** Expiry label (18DEC26) → UTC ms, or null when unparseable. */
export function optionExpiryMs(label: string): number | null {
  const m = /^(\d{1,2})([A-Z]{3})(\d{2})$/.exec(label);
  if (!m || MONTHS[m[2]] === undefined) return null;
  return Date.UTC(2000 + Number(m[3]), MONTHS[m[2]], Number(m[1]));
}

/** Pure DVOL parser. Malformed → null; missing close → null. */
export function parseDeribitDvol(currency: OptionsCurrency, raw: unknown): DvolObs | null {
  if (!isRecord(raw) || !isRecord(raw.result) || !Array.isArray(raw.result.data)) return null;
  const closes: { ts: number; close: number }[] = [];
  for (const row of raw.result.data as unknown[]) {
    if (!Array.isArray(row) || row.length < 5) continue;
    const ts = num(row[0]);
    const close = num(row[4]);
    if (ts !== null && close !== null) closes.push({ ts, close });
  }
  closes.sort((a, b) => a.ts - b.ts);
  const first = closes[0] ?? null;
  const last = closes[closes.length - 1] ?? null;
  return {
    currency,
    latest: last?.close ?? null,
    windowStart: first?.close ?? null,
    changePoints: first && last ? last.close - first.close : null,
    points: closes.length,
    lastTs: last?.ts ?? null,
  };
}

/** Pure instrument-name parse: BTC-18DEC26-50000-C. */
export function parseOptionInstrument(name: string): { expiry: string; strike: number | null; type: 'C' | 'P' | null } | null {
  const parts = name.split('-');
  if (parts.length !== 4) return null;
  const strike = num(Number(parts[2]));
  return {
    expiry: parts[1],
    strike: strike !== null && strike > 0 ? strike : null,
    type: parts[3] === 'C' || parts[3] === 'P' ? parts[3] : null,
  };
}

/** Pure book-summary parser: every listed row, fields null-safe. */
export function parseDeribitOptionBook(raw: unknown): OptionRow[] | null {
  if (!isRecord(raw) || !Array.isArray(raw.result)) return null;
  const rows: OptionRow[] = [];
  for (const item of raw.result as unknown[]) {
    if (!isRecord(item) || typeof item.instrument_name !== 'string') continue;
    const parsed = parseOptionInstrument(item.instrument_name);
    if (!parsed) continue;
    rows.push({
      instrument: item.instrument_name,
      expiry: parsed.expiry,
      strike: parsed.strike,
      type: parsed.type,
      markIv: num(item.mark_iv),
      openInterest: num(item.open_interest),
      volume: num(item.volume),
      bid: num(item.bid_price),
      ask: num(item.ask_price),
      markPrice: num(item.mark_price),
      underlyingPrice: num(item.underlying_price),
    });
  }
  return rows;
}

/**
 * Client filter: nearest listed expiry (by parsed date), optional
 * call/put, strike-sorted, capped. Rows with unparseable expiry
 * never enter the nearest-expiry set.
 */
export function filterOptionRows(
  rows: readonly OptionRow[],
  opts: { type?: 'ALL' | 'C' | 'P'; cap?: number } = {},
): { rows: OptionRow[]; nearestExpiry: string | null; expiryCount: number } {
  const expiries = new Map<string, number>();
  for (const r of rows) {
    const ms = optionExpiryMs(r.expiry);
    if (ms !== null && !expiries.has(r.expiry)) expiries.set(r.expiry, ms);
  }
  const sorted = [...expiries.entries()].sort((a, b) => a[1] - b[1]);
  const nearestExpiry = sorted[0]?.[0] ?? null;
  const type = opts.type ?? 'ALL';
  const cap = opts.cap ?? 80;
  const kept = rows
    .filter((r) => r.expiry === nearestExpiry && (type === 'ALL' || r.type === type))
    .sort((a, b) => (a.strike ?? Number.POSITIVE_INFINITY) - (b.strike ?? Number.POSITIVE_INFINITY))
    .slice(0, cap);
  return { rows: kept, nearestExpiry, expiryCount: expiries.size };
}

export function fetchDeribitOptions(currency: OptionsCurrency = 'BTC'): Promise<Observation<OptionsObs>> {
  return governed<OptionsObs>(
    `derivatives:deribit-options:${currency}`,
    120_000,
    ['Deribit public API', 'NO_DATA'],
    async () => {
      const now = Date.now();
      const [dvolRaw, bookRaw] = await Promise.allSettled([
        fetchJson(
          `https://www.deribit.com/api/v2/public/get_volatility_index_data?currency=${currency}&start_timestamp=${now - 86_400_000}&end_timestamp=${now}&resolution=3600`,
        ),
        fetchJson(
          `https://www.deribit.com/api/v2/public/get_book_summary_by_currency?currency=${currency}&kind=option`,
          30_000,
        ),
      ]);
      const dvol = dvolRaw.status === 'fulfilled' ? parseDeribitDvol(currency, dvolRaw.value) : null;
      const book = bookRaw.status === 'fulfilled' ? parseDeribitOptionBook(bookRaw.value) : null;
      if (!dvol && !book) return null;
      const filtered = filterOptionRows(book ?? []);
      return {
        value: {
          currency,
          dvol,
          rows: filtered.rows,
          nearestExpiry: filtered.nearestExpiry,
          totalInstruments: book?.length ?? 0,
          expiryCount: filtered.expiryCount,
        },
        source: 'Deribit public API',
        note: `${currency} DVOL + nearest-expiry option book summary as Deribit reports them at fetch time — observation only, prices in ${currency}, no greeks in this source, no position exists here. Missing fields are UNKNOWN.`,
      };
    },
  );
}
