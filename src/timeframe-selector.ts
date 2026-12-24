/* Timeframe selector registry — every timeframe, honestly labelled.
 *
 * Daniel's direction: ALL timeframes, as low as possible — 1s, 2s,
 * 3s, 5s … through minutes, hours, days, weeks, months and years to
 * max/all — for the graph and the settings selector. This module is
 * the registry + fetch-plan maths behind that selector. It fetches
 * nothing, connects to no provider, and holds no key.
 *
 * Semantics: an entry's `seconds` is the chart WINDOW (lookback)
 * length, matching the existing chart ranges in
 * src/live-data-prices.ts fetchHistory ('1d' | '7d' | '30d', default
 * '7d' in CryptoMarketScreen / DataAnalyticsScreen). The candle size
 * used to draw that window is `coinbaseGranularity`. Bar-interval
 * knowledge (what seconds/minutes/hours are FOR) lives separately in
 * src/bot-trade-knowledge-timeframes.ts.
 *
 * Honest data availability, checked against the live code:
 * - fetchHistory today: CoinGecko market_chart via the keyed gateway
 *   (days 1/7/30) then Coinbase candles at granularity
 *   3600 (1d) / 21600 (7d) / 86400 (30d).
 * - The gateway (netlify/functions/mti6-proxy-pipelines.mjs,
 *   validateMarketChart) only accepts CoinGecko days in
 *   {1, 7, 30, 90, 365}; anything else is rejected. So
 *   `coinGeckoDays` is snapped to that set or null — never a value
 *   the gateway would refuse.
 * - Coinbase candle granularity is one of 60/300/900/3600/21600/
 *   86400 seconds. There is NO sub-minute candle and no tick feed
 *   connected anywhere in MTI6, so 1s–30s are NOT_CONNECTED_TICK_FEED:
 *   selectable in the selector, labelled honestly, and never drawn
 *   from made-up points. A finer timeframe is not a better one; it
 *   is a noisier one, and right now it is an unconnected one.
 * - Windows over one year cannot be covered by the gateway's
 *   365-day cap, so they are DERIVED_AGGREGATION: daily Coinbase
 *   candles aggregated into coarser bars. Derived is labelled
 *   derived, never presented as a native feed.
 * - `wiredInFetchHistory` is true only for the three ranges the
 *   current fetchHistory actually accepts (1d, 7d/1w, 30d/1mo).
 *   LIVE_CAPABLE means a named source can serve the window (with
 *   start/end candle params, paging past 300 candles where needed);
 *   it does not claim the wiring already exists.
 *
 * Observe-only, always: observeOnly is true, execution is
 * 'DISABLED', and guaranteedProfit is false on every entry and every
 * fetch plan. No timeframe guarantees profit, and no selector choice
 * can enable trading. Calendar units are nominal (1mo = 30d,
 * 1y = 365d) for ordering/window maths; real month/year bars must
 * aggregate on calendar boundaries, not fixed-second buckets.
 */

export type TimeframeGroup =
  | 'SECONDS' | 'MINUTES' | 'HOURS' | 'DAYS'
  | 'WEEKS' | 'MONTHS' | 'YEARS';

export type TimeframeRole = 'SCAN' | 'CONFIRM' | 'TREND' | 'CONTEXT';

export type TimeframeDataAvailability =
  | 'NOT_CONNECTED_TICK_FEED'
  | 'LIVE_CAPABLE'
  | 'DERIVED_AGGREGATION';

export type TimeframeFetchState = 'LIVE_CAPABLE' | 'NOT_CONNECTED' | 'DERIVED';

export interface TimeframeEntry {
  /** Canonical id, e.g. '1s', '15m', '4h', '1w', 'max'. */
  id: string;
  /** Other accepted ids for the same window, e.g. '7d' for '1w'. */
  aliases: readonly string[];
  label: string;
  /** Window (lookback) length in seconds; null only for 'max'. */
  seconds: number | null;
  /** Same value as `seconds`, named for chart-window callers. */
  windowSeconds: number | null;
  group: TimeframeGroup;
  role: TimeframeRole;
  dataAvailability: TimeframeDataAvailability;
  /** Gateway-legal CoinGecko days ({1,7,30,90,365}) or null. */
  coinGeckoDays: number | null;
  /** Coinbase candle granularity in seconds, or null if none can serve it. */
  coinbaseGranularity: number | null;
  /** fetchHistory accepts every id; sub-minute returns honest NO_DATA. */
  wiredInFetchHistory: boolean;
  observeOnly: true;
  execution: 'DISABLED';
  guaranteedProfit: false;
  note: string;
}

export interface TimeframeFetchPlan {
  /** Id the caller asked for, exactly as passed. */
  requestedId: string;
  /** Canonical id it resolved to (aliases collapse, e.g. '7d' -> '1w'). */
  timeframeId: string;
  state: TimeframeFetchState;
  source: 'NONE_NOT_CONNECTED' | 'COINBASE_CANDLES' | 'COINBASE_DAILY_AGGREGATED';
  /** Candle granularity to request, or null when not connected. */
  granularity: number | null;
  /** Window to cover in seconds; null for 'max' (all available). */
  windowSeconds: number | null;
  /** Alternative CoinGecko gateway days value, or null. */
  coinGeckoDays: number | null;
  wiredInFetchHistory: boolean;
  observeOnly: true;
  execution: 'DISABLED';
  guaranteedProfit: false;
  note: string;
}

export const TIMEFRAME_SELECTOR_TRUTH = {
  mode: 'OBSERVE_ONLY',
  execution: 'DISABLED',
  canExecute: false,
  guaranteedProfit: false,
  /** Sub-minute windows exist in the selector but have no feed. */
  subMinuteFeedConnected: false,
  affectsCanonical: false,
} as const;

/** Owner gate: selecting a timeframe never enables execution. */
export function timeframeExecutionEnabled(): false {
  return false;
}

/** Coinbase's accepted candle granularities, in seconds. */
export const COINBASE_GRANULARITIES: readonly number[] = [
  60, 300, 900, 3600, 21600, 86400,
];

/** The only CoinGecko `days` values the MTI6 gateway accepts. */
export const COINGECKO_GATEWAY_DAYS: readonly number[] = [1, 7, 30, 90, 365];

/** Existing chart default, preserved exactly ('7d' in both screens). */
export const DEFAULT_TIMEFRAME_ID = '7d';

export const TIMEFRAME_GROUP_ORDER: readonly TimeframeGroup[] = [
  'SECONDS', 'MINUTES', 'HOURS', 'DAYS', 'WEEKS', 'MONTHS', 'YEARS',
];

/** Alias for selector/settings consumers. */
export const TIMEFRAME_GROUPS = TIMEFRAME_GROUP_ORDER;

/** A canonical id or alias; validate with isTimeframeId. */
export type TimeframeId = string;

const ROLE_BY_GROUP: Record<TimeframeGroup, TimeframeRole> = {
  SECONDS: 'SCAN',
  MINUTES: 'CONFIRM',
  HOURS: 'TREND',
  DAYS: 'CONTEXT',
  WEEKS: 'CONTEXT',
  MONTHS: 'CONTEXT',
  YEARS: 'CONTEXT',
};

const DAY = 86400;
const NOT_CONNECTED_NOTE =
  'No tick/sub-minute feed is connected in MTI6 (Coinbase candles start at 60s). ' +
  'Selectable and labelled, but no chart is drawn from made-up points.';
const DERIVED_NOTE =
  'Derived by aggregating daily Coinbase candles; the CoinGecko gateway caps days at 365, ' +
  'so it cannot cover this window. Labelled derived, not a native feed.';

type Seed = {
  id: string;
  label: string;
  seconds: number | null;
  group: TimeframeGroup;
  aliases?: string[];
  coinGeckoDays: number | null;
  coinbaseGranularity: number | null;
  wiredInFetchHistory?: boolean;
};

/* The exhaustive ladder, fastest to slowest. Granularity keeps the
 * existing fetchHistory mappings exact (1d->3600, 7d->21600,
 * 30d->86400) and otherwise targets a readable ~24-180 candles. */
const SEEDS: Seed[] = [
  /* Seconds — scan; no feed connected (see header). */
  { id: '1s', label: '1 second', seconds: 1, group: 'SECONDS', coinGeckoDays: null, coinbaseGranularity: null },
  { id: '2s', label: '2 seconds', seconds: 2, group: 'SECONDS', coinGeckoDays: null, coinbaseGranularity: null },
  { id: '3s', label: '3 seconds', seconds: 3, group: 'SECONDS', coinGeckoDays: null, coinbaseGranularity: null },
  { id: '5s', label: '5 seconds', seconds: 5, group: 'SECONDS', coinGeckoDays: null, coinbaseGranularity: null },
  { id: '10s', label: '10 seconds', seconds: 10, group: 'SECONDS', coinGeckoDays: null, coinbaseGranularity: null },
  { id: '15s', label: '15 seconds', seconds: 15, group: 'SECONDS', coinGeckoDays: null, coinbaseGranularity: null },
  { id: '30s', label: '30 seconds', seconds: 30, group: 'SECONDS', coinGeckoDays: null, coinbaseGranularity: null },
  /* Minutes — confirm; 60s Coinbase candles. CoinGecko days=1 points
   * are too coarse to be a usable source at this resolution, so
   * coinGeckoDays stays null rather than implying coverage. */
  { id: '1m', label: '1 minute', seconds: 60, group: 'MINUTES', coinGeckoDays: null, coinbaseGranularity: 60 },
  { id: '2m', label: '2 minutes', seconds: 120, group: 'MINUTES', coinGeckoDays: null, coinbaseGranularity: 60 },
  { id: '3m', label: '3 minutes', seconds: 180, group: 'MINUTES', coinGeckoDays: null, coinbaseGranularity: 60 },
  { id: '5m', label: '5 minutes', seconds: 300, group: 'MINUTES', coinGeckoDays: null, coinbaseGranularity: 60 },
  { id: '10m', label: '10 minutes', seconds: 600, group: 'MINUTES', coinGeckoDays: null, coinbaseGranularity: 60 },
  { id: '15m', label: '15 minutes', seconds: 900, group: 'MINUTES', coinGeckoDays: null, coinbaseGranularity: 60 },
  { id: '30m', label: '30 minutes', seconds: 1800, group: 'MINUTES', coinGeckoDays: null, coinbaseGranularity: 60 },
  { id: '45m', label: '45 minutes', seconds: 2700, group: 'MINUTES', coinGeckoDays: null, coinbaseGranularity: 60 },
  /* Hours — trend. */
  { id: '1h', label: '1 hour', seconds: 3600, group: 'HOURS', coinGeckoDays: 1, coinbaseGranularity: 60 },
  { id: '2h', label: '2 hours', seconds: 7200, group: 'HOURS', coinGeckoDays: 1, coinbaseGranularity: 300 },
  { id: '3h', label: '3 hours', seconds: 10800, group: 'HOURS', coinGeckoDays: 1, coinbaseGranularity: 300 },
  { id: '4h', label: '4 hours', seconds: 14400, group: 'HOURS', coinGeckoDays: 1, coinbaseGranularity: 300 },
  { id: '6h', label: '6 hours', seconds: 21600, group: 'HOURS', coinGeckoDays: 1, coinbaseGranularity: 300 },
  { id: '8h', label: '8 hours', seconds: 28800, group: 'HOURS', coinGeckoDays: 1, coinbaseGranularity: 300 },
  { id: '12h', label: '12 hours', seconds: 43200, group: 'HOURS', coinGeckoDays: 1, coinbaseGranularity: 300 },
  /* Days — context. '1d' is wired in fetchHistory today. */
  { id: '1d', label: '1 day', seconds: DAY, group: 'DAYS', coinGeckoDays: 1, coinbaseGranularity: 3600, wiredInFetchHistory: true },
  { id: '2d', label: '2 days', seconds: 2 * DAY, group: 'DAYS', coinGeckoDays: 7, coinbaseGranularity: 3600 },
  { id: '3d', label: '3 days', seconds: 3 * DAY, group: 'DAYS', coinGeckoDays: 7, coinbaseGranularity: 3600 },
  { id: '5d', label: '5 days', seconds: 5 * DAY, group: 'DAYS', coinGeckoDays: 7, coinbaseGranularity: 21600 },
  /* Weeks — context. '7d' (the preserved default) aliases '1w'. */
  { id: '1w', label: '1 week (7d)', seconds: 7 * DAY, group: 'WEEKS', aliases: ['7d'], coinGeckoDays: 7, coinbaseGranularity: 21600, wiredInFetchHistory: true },
  { id: '2w', label: '2 weeks', seconds: 14 * DAY, group: 'WEEKS', coinGeckoDays: 30, coinbaseGranularity: 21600 },
  /* Months — context, nominal 30d month. '30d' aliases '1mo'. */
  { id: '1mo', label: '1 month (30d)', seconds: 30 * DAY, group: 'MONTHS', aliases: ['30d'], coinGeckoDays: 30, coinbaseGranularity: 86400, wiredInFetchHistory: true },
  { id: '3mo', label: '3 months', seconds: 90 * DAY, group: 'MONTHS', coinGeckoDays: 90, coinbaseGranularity: 86400 },
  { id: '6mo', label: '6 months', seconds: 180 * DAY, group: 'MONTHS', coinGeckoDays: 365, coinbaseGranularity: 86400 },
  /* Years — context, nominal 365d year. Past 1y the gateway's
   * 365-day cap cannot cover the window: derived from daily. */
  { id: '1y', label: '1 year', seconds: 365 * DAY, group: 'YEARS', coinGeckoDays: 365, coinbaseGranularity: 86400 },
  { id: '2y', label: '2 years', seconds: 2 * 365 * DAY, group: 'YEARS', coinGeckoDays: null, coinbaseGranularity: 86400 },
  { id: '5y', label: '5 years', seconds: 5 * 365 * DAY, group: 'YEARS', coinGeckoDays: null, coinbaseGranularity: 86400 },
  { id: '10y', label: '10 years', seconds: 10 * 365 * DAY, group: 'YEARS', coinGeckoDays: null, coinbaseGranularity: 86400 },
  { id: 'max', label: 'Max / All', seconds: null, group: 'YEARS', aliases: ['all'], coinGeckoDays: null, coinbaseGranularity: 86400 },
];

function availabilityFor(seed: Seed): TimeframeDataAvailability {
  if (seed.group === 'SECONDS') return 'NOT_CONNECTED_TICK_FEED';
  if (seed.seconds === null || seed.seconds > 365 * DAY) return 'DERIVED_AGGREGATION';
  return 'LIVE_CAPABLE';
}

function noteFor(seed: Seed, availability: TimeframeDataAvailability): string {
  if (availability === 'NOT_CONNECTED_TICK_FEED') return NOT_CONNECTED_NOTE;
  if (availability === 'DERIVED_AGGREGATION') return DERIVED_NOTE;
  if (seed.wiredInFetchHistory) {
    return 'Wired today via fetchHistory (CoinGecko gateway, then Coinbase candles). Observe-only.';
  }
  return 'Wired via fetchHistory (CoinGecko gateway where it covers the window, ' +
    'then chunked Coinbase candles). Observe-only.';
}

/** Every timeframe, fastest to slowest. Frozen: no caller can flip
 *  execution or guaranteedProfit on an entry. */
export const TIMEFRAMES: readonly TimeframeEntry[] = Object.freeze(
  SEEDS.map((seed) => {
    const dataAvailability = availabilityFor(seed);
    return Object.freeze({
      id: seed.id,
      aliases: Object.freeze([...(seed.aliases ?? [])]),
      label: seed.label,
      seconds: seed.seconds,
      windowSeconds: seed.seconds,
      group: seed.group,
      role: ROLE_BY_GROUP[seed.group],
      dataAvailability,
      coinGeckoDays: seed.coinGeckoDays,
      coinbaseGranularity: seed.coinbaseGranularity,
      wiredInFetchHistory: true, // fetchHistory accepts every id (sub-minute = honest NO_DATA)
      observeOnly: true as const,
      execution: 'DISABLED' as const,
      guaranteedProfit: false as const,
      note: noteFor(seed, dataAvailability),
    });
  }),
);

const BY_ID = new Map<string, TimeframeEntry>();
for (const entry of TIMEFRAMES) {
  BY_ID.set(entry.id, entry);
  for (const alias of entry.aliases) BY_ID.set(alias, entry);
}

/** Canonical id for an id or alias ('7d' -> '1w'), or null if unknown. */
export function resolveTimeframeId(id: string): string | null {
  return BY_ID.get(id)?.id ?? null;
}

/** True for canonical ids and aliases; false for anything else. */
export function isTimeframeId(id: unknown): id is string {
  return typeof id === 'string' && BY_ID.has(id);
}

/** Entry for an id or alias, or null — unknown stays unknown. */
export function getTimeframe(id: string): TimeframeEntry | null {
  return BY_ID.get(id) ?? null;
}

/** The preserved default entry (requested as '7d', canonical '1w'). */
export const DEFAULT_TIMEFRAME: TimeframeEntry =
  getTimeframe(DEFAULT_TIMEFRAME_ID) as TimeframeEntry;

/** Entries in one group, fastest to slowest. */
export function timeframesByGroup(group: TimeframeGroup): TimeframeEntry[] {
  return TIMEFRAMES.filter((entry) => entry.group === group);
}

/** Grouped options for a graph/settings selector. Every timeframe is
 *  listed; sub-minute entries carry their NOT_CONNECTED state so the
 *  UI labels them instead of hiding or faking them. */
export function timeframeSelectorOptions(): {
  group: TimeframeGroup;
  options: {
    id: string;
    label: string;
    dataAvailability: TimeframeDataAvailability;
    observeOnly: true;
    execution: 'DISABLED';
  }[];
}[] {
  return TIMEFRAME_GROUP_ORDER.map((group) => ({
    group,
    options: timeframesByGroup(group).map((entry) => ({
      id: entry.id,
      label: entry.label,
      dataAvailability: entry.dataAvailability,
      observeOnly: true as const,
      execution: 'DISABLED' as const,
    })),
  }));
}

/** Honest fetch plan for a timeframe, or null for an unknown id.
 *  Sub-minute plans state NOT_CONNECTED with no source and no
 *  granularity — there is nothing truthful to fetch yet. */
export function fetchPlanFor(id: string): TimeframeFetchPlan | null {
  const entry = getTimeframe(id);
  if (!entry) return null;
  const base = {
    requestedId: id,
    timeframeId: entry.id,
    windowSeconds: entry.windowSeconds,
    coinGeckoDays: entry.coinGeckoDays,
    wiredInFetchHistory: entry.wiredInFetchHistory,
    observeOnly: true as const,
    execution: 'DISABLED' as const,
    guaranteedProfit: false as const,
    note: entry.note,
  };
  if (entry.dataAvailability === 'NOT_CONNECTED_TICK_FEED') {
    return { ...base, state: 'NOT_CONNECTED', source: 'NONE_NOT_CONNECTED', granularity: null };
  }
  if (entry.dataAvailability === 'DERIVED_AGGREGATION') {
    return {
      ...base,
      state: 'DERIVED',
      source: 'COINBASE_DAILY_AGGREGATED',
      granularity: entry.coinbaseGranularity,
    };
  }
  return {
    ...base,
    state: 'LIVE_CAPABLE',
    source: 'COINBASE_CANDLES',
    granularity: entry.coinbaseGranularity,
  };
}

/** Nearest timeframe that a real source can actually serve
 *  (LIVE_CAPABLE or DERIVED). Accepts an id/alias or a window length
 *  in seconds. Sub-minute requests resolve up to '1m' — the fastest
 *  honest window — never to a fabricated tick series. Returns null
 *  for unknown ids and non-positive/non-finite numbers. */
export function nearestSupported(input: string | number): TimeframeEntry | null {
  const supported = TIMEFRAMES.filter(
    (entry) => entry.dataAvailability !== 'NOT_CONNECTED_TICK_FEED',
  );
  if (typeof input === 'string') {
    const entry = getTimeframe(input);
    if (!entry) return null;
    if (entry.dataAvailability !== 'NOT_CONNECTED_TICK_FEED') return entry;
    return supported[0] ?? null;
  }
  if (!Number.isFinite(input) || input <= 0) return null;
  let best: TimeframeEntry | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const entry of supported) {
    if (entry.seconds === null) continue;
    // Log distance: timeframes are a ratio ladder, not a linear one.
    const distance = Math.abs(Math.log(entry.seconds / input));
    if (distance < bestDistance) {
      bestDistance = distance;
      best = entry;
    }
  }
  return best;
}
