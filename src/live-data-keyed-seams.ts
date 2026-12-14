/* Keyed-provider pipeline seams — client legs (2026-12-14).
 *
 * Pattern for every keyed provider, no exceptions:
 *   CLIENT -> MTI6 PROXY (/api/mti6 action) -> protected Netlify
 *   env secret -> PROVIDER.
 * The client never sees, sends, or stores a key. Keys are placed
 * by the owner in Netlify env only; until then each gateway leg
 * answers NOT_CONFIGURED (503) and calls nothing upstream, and
 * the client seam surfaces that as an answered NOT_CONFIGURED
 * state naming the env var to place — never NO_DATA confusion,
 * never a zero, never an invented value.
 *
 * Gateway legs already wired server-side (verified in repo):
 * LI.FI / Relay / OpenAQ / NASA FIRMS (mti6-proxy-freequeue.mjs),
 * CoinMarketCap (mti6-proxy-cmc.mjs), Helius
 * (mti6-proxy-helius.mjs), LocationIQ via geo.geocode
 * (readPipelineKeys). Client legs already wired: CMC
 * (live-data-cmc.ts), Helius (helius-solana.ts), LocationIQ
 * (useGlobePlace geo.geocode caller). This module adds the four
 * missing client legs (LI.FI, Relay, OpenAQ, NASA FIRMS) and the
 * single registry the panel renders so the owner can see exactly
 * which env var unlocks which seam.
 *
 * QUOTE-ONLY WALL (LI.FI + Relay): a public from/user address is
 * accepted for pricing only. The gateway drops every executable
 * field (LI.FI transactionRequest, Relay steps) by construction;
 * these client seams additionally refuse recipient/refund fields
 * before any fetch. Nothing received here can be signed or
 * executed. Observation only.
 *
 * Cost classes are EXACT: every seam below is FREE_KEY_REQUIRED
 * (a free tier exists once the owner places a key; exact limits
 * are UNKNOWN until the key's plan is known — never blanket
 * "free", never assumed unlimited). No signup, key fetching, or
 * key placement is performed by this code.
 *
 * Fallback discipline: governor STALE-labelled last-known, else
 * the answered NOT_CONFIGURED state, else NO_DATA with the source
 * label in the chain. UNKNOWN is never zero.
 */
import { governed, isRecord, type Observation } from './live-data-core';

export type KeyedCostClass = 'FREE_KEY_REQUIRED';

export interface KeyedSeam {
  id: string;
  name: string;
  provider: string;
  /** Gateway action(s) on POST /api/mti6. */
  gatewayActions: string[];
  /** Netlify env var the owner places. Name only — never a value. */
  envVar: string;
  costClass: KeyedCostClass;
  limitsNote: string;
  quoteOnly: boolean;
  /** Where the client leg lives. */
  clientLeg: string;
}

export const KEYED_SEAMS: KeyedSeam[] = [
  {
    id: 'lifi',
    name: 'LI.FI — route quote (quote-only)',
    provider: 'LI.FI',
    gatewayActions: ['lifi.quote'],
    envVar: 'MTI6_LIFI_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Keyless quote tier answered 429 at probe (2026-12-13) — not used.',
    quoteOnly: true,
    clientLeg: 'live-data-keyed-seams.ts fetchLifiQuoteSeam',
  },
  {
    id: 'relay',
    name: 'Relay — route quote (quote-only)',
    provider: 'Relay',
    gatewayActions: ['relay.quote'],
    envVar: 'MTI6_RELAY_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Keyless quote timed out at probe (2026-12-13) — not used.',
    quoteOnly: true,
    clientLeg: 'live-data-keyed-seams.ts fetchRelayQuoteSeam',
  },
  {
    id: 'openaq',
    name: 'OpenAQ — monitoring stations near a point',
    provider: 'OpenAQ v3',
    gatewayActions: ['openaq.locations'],
    envVar: 'MTI6_OPENAQ_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Without X-API-Key the upstream answered 401 at probe (2026-12-13).',
    quoteOnly: false,
    clientLeg: 'live-data-keyed-seams.ts fetchOpenAqLocationsSeam',
  },
  {
    id: 'nasa-firms',
    name: 'NASA FIRMS — active-fire detections in a box',
    provider: 'NASA FIRMS (MODAPS)',
    gatewayActions: ['nasa.firmsArea'],
    envVar: 'MTI6_NASA_FIRMS_MAP_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free MAP_KEY; exact limits UNKNOWN until the placed key plan is known. The MAP_KEY rides the upstream URL path server-side and is never logged or returned.',
    quoteOnly: false,
    clientLeg: 'live-data-keyed-seams.ts fetchNasaFirmsAreaSeam',
  },
  {
    id: 'coinmarketcap',
    name: 'CoinMarketCap — Basic market observation',
    provider: 'CoinMarketCap Basic',
    gatewayActions: ['cmc.keyInfo', 'cmc.quotesLatest', 'cmc.listingsLatest', 'cmc.globalMetrics'],
    envVar: 'MTI6_CMC_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Basic free tier; exact limits UNKNOWN until the placed key plan is known.',
    quoteOnly: false,
    clientLeg: 'live-data-cmc.ts fetchCmcQuotes (existing)',
  },
  {
    id: 'helius',
    name: 'Helius — Solana read-only observation',
    provider: 'Helius (Solana RPC)',
    gatewayActions: ['solana.balance', 'solana.tokenAccounts', 'solana.networkStatus'],
    envVar: 'MTI6_HELIUS_API_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Public addresses only; no signing or broadcasting exists.',
    quoteOnly: false,
    clientLeg: 'helius-solana.ts (existing)',
  },
  {
    id: 'locationiq',
    name: 'LocationIQ — geocoding via geo.geocode',
    provider: 'LocationIQ',
    gatewayActions: ['geo.geocode'],
    envVar: 'MTI6_LOCATIONIQ_KEY',
    costClass: 'FREE_KEY_REQUIRED',
    limitsNote: 'Free key tier; exact limits UNKNOWN until the placed key plan is known. Note: two LocationIQ tokens were revoked 2026-12-11; a fresh token must be placed for this seam to answer.',
    quoteOnly: false,
    clientLeg: 'useGlobePlace.ts geo.geocode caller (existing)',
  },
];

const seam = (id: string): KeyedSeam => {
  const s = KEYED_SEAMS.find((x) => x.id === id);
  if (!s) throw new Error(`unknown keyed seam ${id}`);
  return s;
};

/** Answered seam state. NOT_CONFIGURED is a value (the gateway
 * answered: no key placed yet), never conflated with NO_DATA. */
export type SeamState = 'NOT_CONFIGURED' | 'OK';

export interface SeamResult<T> {
  state: SeamState;
  /** Env var to place when NOT_CONFIGURED; null when OK. */
  envVar: string | null;
  data: T | null;
}

interface GatewayReply {
  ok: boolean;
  code: string | null;
  data: Record<string, unknown> | null;
}

async function callGateway(action: string, payload: Record<string, unknown>): Promise<GatewayReply> {
  try {
    const res = await fetch('/api/mti6', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
    });
    const body: unknown = await res.json().catch(() => null);
    if (!isRecord(body)) return { ok: false, code: null, data: null };
    if (body.ok === true && isRecord(body.data)) return { ok: true, code: null, data: body.data };
    const err = isRecord(body.error) ? body.error : {};
    return { ok: false, code: typeof err.code === 'string' ? err.code : null, data: null };
  } catch {
    return { ok: false, code: null, data: null };
  }
}

function seamObservation<T>(
  seamId: string,
  cacheKey: string,
  ttlMs: number,
  action: string,
  payload: Record<string, unknown> | null,
  parse: (data: Record<string, unknown>) => T | null,
  okNote: string,
): Promise<Observation<SeamResult<T>>> {
  const s = seam(seamId);
  return governed<SeamResult<T>>(
    cacheKey,
    ttlMs,
    [`MTI6 gateway ${action} (${s.provider})`, 'NOT_CONFIGURED until key placed', 'NO_DATA'],
    async () => {
      if (!payload) return null; // invalid input refused before any fetch
      const reply = await callGateway(action, payload);
      if (!reply.ok && reply.code === 'NOT_CONFIGURED') {
        return {
          value: { state: 'NOT_CONFIGURED', envVar: s.envVar, data: null },
          source: `MTI6 gateway ${action}`,
          note: `${s.provider} seam is wired end to end; no key is placed yet. Place ${s.envVar} in Netlify env to activate — the key never reaches the client. Nothing was called upstream.`,
        };
      }
      if (!reply.ok || !reply.data) return null;
      const data = parse(reply.data);
      if (!data) return null;
      return {
        value: { state: 'OK', envVar: null, data },
        source: `MTI6 gateway ${action}`,
        note: okNote,
      };
    },
  );
}

const EVM_ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;
const TOKEN_RE = /^(0x[0-9a-fA-F]{40}|[A-Za-z0-9][A-Za-z0-9._-]{0,31})$/;
const digits = (v: unknown): string | null =>
  typeof v === 'string' && /^[0-9]{1,40}$/.test(v) && BigInt(v) > 0n ? v : null;
const str = (v: unknown): string | null => (typeof v === 'string' && v !== '' ? v : null);
const numOrNull = (v: unknown): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;

/* ---------------- LI.FI quote seam (quote-only) ---------------- */

export interface LifiQuoteParams {
  fromChain: number;
  toChain: number;
  fromToken: string;
  toToken: string;
  /** Positive integer string, smallest unit. */
  fromAmount: string;
  /** Public EVM address, pricing only. */
  fromAddress: string;
  slippage?: number;
}

export interface LifiQuoteData {
  state: string | null;
  tool: string | null;
  fromChain: number | null;
  toChain: number | null;
  fromAmount: string | null;
  toAmount: string | null;
  toAmountMin: string | null;
  fromAmountUsd: string | null;
  toAmountUsd: string | null;
  executionDurationSeconds: number | null;
}

export function parseLifiQuoteData(d: Record<string, unknown>): LifiQuoteData {
  return {
    state: str(d.state),
    tool: str(d.tool),
    fromChain: numOrNull(d.fromChain),
    toChain: numOrNull(d.toChain),
    fromAmount: digits(d.fromAmount),
    toAmount: digits(d.toAmount),
    toAmountMin: digits(d.toAmountMin),
    fromAmountUsd: str(d.fromAmountUsd),
    toAmountUsd: str(d.toAmountUsd),
    executionDurationSeconds: numOrNull(d.executionDurationSeconds),
  };
}

export function fetchLifiQuoteSeam(params: LifiQuoteParams): Promise<Observation<SeamResult<LifiQuoteData>>> {
  const valid =
    Number.isInteger(params.fromChain) && params.fromChain > 0 &&
    Number.isInteger(params.toChain) && params.toChain > 0 &&
    TOKEN_RE.test(params.fromToken) && TOKEN_RE.test(params.toToken) &&
    digits(params.fromAmount) !== null &&
    EVM_ADDRESS_RE.test(params.fromAddress) &&
    (params.slippage === undefined || (params.slippage >= 0 && params.slippage <= 0.5));
  return seamObservation<LifiQuoteData>(
    'lifi',
    `seam:lifi:${params.fromChain}:${params.toChain}:${params.fromToken}:${params.toToken}:${params.fromAmount}`,
    60_000,
    'lifi.quote',
    valid ? { ...params } : null,
    parseLifiQuoteData,
    'LI.FI quote only — the gateway drops the upstream transactionRequest; nothing here can be signed or executed. A quote is an observation, never a trade. Missing fields are UNKNOWN.',
  );
}

/* ---------------- Relay quote seam (quote-only) ---------------- */

export interface RelayQuoteParams {
  /** Public EVM address, pricing only. */
  user: string;
  originChainId: number;
  destinationChainId: number;
  originCurrency: string;
  destinationCurrency: string;
  /** Positive integer string, smallest unit. */
  amount: string;
  tradeType?: 'EXACT_INPUT' | 'EXACT_OUTPUT';
}

export interface RelayQuoteData {
  state: string | null;
  originChainId: number | null;
  destinationChainId: number | null;
  tradeType: string | null;
  amountIn: string | null;
  amountInUsd: string | null;
  amountOut: string | null;
  amountOutUsd: string | null;
  minimumAmountOut: string | null;
  rate: string | null;
  timeEstimateSeconds: number | null;
}

export function parseRelayQuoteData(d: Record<string, unknown>): RelayQuoteData {
  return {
    state: str(d.state),
    originChainId: numOrNull(d.originChainId),
    destinationChainId: numOrNull(d.destinationChainId),
    tradeType: str(d.tradeType),
    amountIn: digits(d.amountIn),
    amountInUsd: str(d.amountInUsd),
    amountOut: digits(d.amountOut),
    amountOutUsd: str(d.amountOutUsd),
    minimumAmountOut: digits(d.minimumAmountOut),
    rate: str(d.rate),
    timeEstimateSeconds: numOrNull(d.timeEstimateSeconds),
  };
}

export function fetchRelayQuoteSeam(params: RelayQuoteParams): Promise<Observation<SeamResult<RelayQuoteData>>> {
  const valid =
    EVM_ADDRESS_RE.test(params.user) &&
    Number.isInteger(params.originChainId) && params.originChainId > 0 &&
    Number.isInteger(params.destinationChainId) && params.destinationChainId > 0 &&
    EVM_ADDRESS_RE.test(params.originCurrency) &&
    EVM_ADDRESS_RE.test(params.destinationCurrency) &&
    digits(params.amount) !== null;
  return seamObservation<RelayQuoteData>(
    'relay',
    `seam:relay:${params.originChainId}:${params.destinationChainId}:${params.originCurrency}:${params.destinationCurrency}:${params.amount}`,
    60_000,
    'relay.quote',
    valid ? { ...params } : null,
    parseRelayQuoteData,
    'Relay quote only — the gateway drops the upstream steps; nothing here can be signed or executed. A quote is an observation, never a trade. Missing fields are UNKNOWN.',
  );
}

/* ---------------- OpenAQ locations seam ---------------- */

export interface OpenAqLocationRow {
  id: number | null;
  name: string | null;
  locality: string | null;
  countryCode: string | null;
  isMonitor: boolean | null;
  sensorCount: number | null;
  datetimeLastUtc: string | null;
}

export interface OpenAqLocationsData {
  reportedFound: number | null;
  locations: OpenAqLocationRow[];
}

export function parseOpenAqLocationsData(d: Record<string, unknown>): OpenAqLocationsData {
  const rows: OpenAqLocationRow[] = [];
  if (Array.isArray(d.locations)) {
    for (const r of d.locations as unknown[]) {
      if (!isRecord(r) || rows.length >= 50) continue;
      rows.push({
        id: numOrNull(r.id),
        name: str(r.name),
        locality: str(r.locality),
        countryCode: str(r.countryCode),
        isMonitor: typeof r.isMonitor === 'boolean' ? r.isMonitor : null,
        sensorCount: numOrNull(r.sensorCount),
        datetimeLastUtc: str(r.datetimeLastUtc),
      });
    }
  }
  return { reportedFound: numOrNull(d.reportedFound), locations: rows };
}

export function fetchOpenAqLocationsSeam(
  lat: number,
  lon: number,
  radiusM = 25000,
  limit = 10,
): Promise<Observation<SeamResult<OpenAqLocationsData>>> {
  const valid =
    Number.isFinite(lat) && lat >= -90 && lat <= 90 &&
    Number.isFinite(lon) && lon >= -180 && lon <= 180 &&
    Number.isInteger(radiusM) && radiusM >= 100 && radiusM <= 25000 &&
    Number.isInteger(limit) && limit >= 1 && limit <= 50;
  return seamObservation<OpenAqLocationsData>(
    'openaq',
    `seam:openaq:${lat.toFixed(3)}:${lon.toFixed(3)}:${radiusM}:${limit}`,
    6 * 60 * 60_000,
    'openaq.locations',
    valid ? { lat, lon, radiusM, limit } : null,
    parseOpenAqLocationsData,
    'OpenAQ monitoring stations near the point as reported — station metadata only, no air-quality measurement is claimed here. Answered-but-empty means no station in radius. Missing fields are UNKNOWN.',
  );
}

/* ---------------- NASA FIRMS area seam ---------------- */

export const FIRMS_SOURCES = ['VIIRS_SNPP_NRT', 'VIIRS_NOAA20_NRT', 'VIIRS_NOAA21_NRT', 'MODIS_NRT'] as const;
export type FirmsSource = (typeof FIRMS_SOURCES)[number];

export interface NasaFirmsAreaData {
  source: string | null;
  dayRange: number | null;
  detections: number | null;
  latestAcquisition: string | null;
  satellites: string[];
}

export function parseNasaFirmsAreaData(d: Record<string, unknown>): NasaFirmsAreaData {
  return {
    source: str(d.source),
    dayRange: numOrNull(d.dayRange),
    detections: numOrNull(d.detections),
    latestAcquisition: str(d.latestAcquisition),
    satellites: Array.isArray(d.satellites)
      ? (d.satellites as unknown[]).filter((x): x is string => typeof x === 'string' && x !== '').slice(0, 5)
      : [],
  };
}

export function fetchNasaFirmsAreaSeam(
  west: number,
  south: number,
  east: number,
  north: number,
  dayRange = 1,
  source: FirmsSource = 'VIIRS_SNPP_NRT',
): Promise<Observation<SeamResult<NasaFirmsAreaData>>> {
  const valid =
    [west, south, east, north].every(Number.isFinite) &&
    west >= -180 && east <= 180 && west < east && east - west <= 20 &&
    south >= -90 && north <= 90 && south < north && north - south <= 20 &&
    Number.isInteger(dayRange) && dayRange >= 1 && dayRange <= 5 &&
    (FIRMS_SOURCES as readonly string[]).includes(source);
  return seamObservation<NasaFirmsAreaData>(
    'nasa-firms',
    `seam:firms:${west}:${south}:${east}:${north}:${dayRange}:${source}`,
    60 * 60_000,
    'nasa.firmsArea',
    valid ? { west, south, east, north, dayRange, source } : null,
    parseNasaFirmsAreaData,
    'NASA FIRMS active-fire detections in the box over the day range, as reported — satellite thermal detections, not confirmed fires. Zero detections means none reported in the box. The MAP_KEY never leaves the server.',
  );
}

/* ---------------- Seam configured-state (gateway.status) ---------------- */

/** providersConfigured key in gateway.status per seam id. */
const STATUS_KEY: Record<string, string> = {
  lifi: 'lifi',
  relay: 'relay',
  openaq: 'openaq',
  'nasa-firms': 'nasaFirms',
  coinmarketcap: 'coinmarketcap',
  helius: 'helius',
  locationiq: 'locationiq',
};

export interface KeyedSeamStatus {
  /** seam id -> key placed server-side (presence only, never a value);
   * null = gateway did not report that seam. */
  configured: Record<string, boolean | null>;
}

/** Pure parser for the gateway.status providersConfigured map. */
export function parseKeyedSeamStatus(d: Record<string, unknown>): KeyedSeamStatus {
  const map = isRecord(d.providersConfigured) ? d.providersConfigured : {};
  const configured: Record<string, boolean | null> = {};
  for (const s of KEYED_SEAMS) {
    const v = map[STATUS_KEY[s.id]];
    configured[s.id] = typeof v === 'boolean' ? v : null;
  }
  return { configured };
}

export function fetchKeyedSeamStatus(): Promise<Observation<KeyedSeamStatus>> {
  return governed<KeyedSeamStatus>(
    'seam:gateway-status',
    60_000,
    ['MTI6 gateway gateway.status', 'NO_DATA'],
    async () => {
      const reply = await callGateway('gateway.status', {});
      if (!reply.ok || !reply.data) return null;
      return {
        value: parseKeyedSeamStatus(reply.data),
        source: 'MTI6 gateway gateway.status',
        note: 'Configured means the server Netlify variable exists (presence only, never a value). A seam reading NOT_CONFIGURED is wired end to end and activates when the owner places its env var.',
      };
    },
  );
}
