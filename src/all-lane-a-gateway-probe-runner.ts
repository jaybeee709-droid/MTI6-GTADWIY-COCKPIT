/* MTI6 all-lane-a gateway live probe runner (2026-12-23).
 *
 * The missing runner between the two existing registries:
 *  - src/next-fn-gateway-probes.ts: read-only probe DEFINITIONS
 *    (recorded state + verified gateway action name, or null)
 *    and the pure classifier whose ceiling is CONNECTION_TESTED.
 *  - src/gateway-live-tests.ts: per-provider test plans
 *    (safe payload / expected ok shape / quota caution).
 *
 * This module runs ONE smallest-useful read-only probe per call
 * through an INJECTED fetch only — it never references a global
 * fetch, holds no key/env value, and sends only {action, payload}
 * to the same-origin gateway path the caller supplies (default
 * '/api/mti6', as in src/live-data-keyed-seams.ts). Keys stay
 * server-side in Netlify; nothing secret is accepted in a payload.
 *
 * Honesty rules, enforced here and in tests:
 *  - Only registry ids with a verified non-null action may probe.
 *    Unknown ids and null-action entries (Uphold, Tailscale) are
 *    refused WITHOUT calling fetch; no action is ever invented.
 *  - Quote legs stay observation only: payloads carrying
 *    recipient/refund/referrer or secret/signing fields are
 *    refused without calling fetch, and an ok body carrying
 *    executable material (transactionRequest/steps) never matches.
 *  - LI.FI / DexPaprika have NO default payload: they need a
 *    public pricing address / token address, which is never
 *    invented here. Without a caller-supplied payload they are
 *    refused without calling fetch.
 *  - Shape is matched structurally against the real gateway
 *    handler data shapes (netlify/functions/mti6-proxy*.mjs),
 *    and the envelope source must be THIS provider — a fallback
 *    answering proves nothing about the keyed leg.
 *  - A dated, source-matched, shape-matched ok promotes to
 *    CONNECTION_TESTED only (via classifyGatewayProbeResult).
 *    This runner NEVER claims LIVE / LIVE_VERIFIED, even when a
 *    handler's own data.state says so (coinbase.viewOnly):
 *    availability and any LIVE record are separate, later,
 *    integrator decisions. KEY STORED is not connected, and a
 *    recorded-live entry is not re-claimed live by probing it.
 *  - Evidence is dated and non-secret: action, HTTP status,
 *    envelope source and shape verdict only. Payload values and
 *    response data values (prices, balances, replies) are never
 *    copied into evidence or the result.
 *  - The registry is never mutated; recordedState is reported
 *    unchanged alongside the measured classification.
 * Execution is DISABLED everywhere. */

import {
  GATEWAY_PROBE_REGISTRY,
  classifyGatewayProbeResult,
  gatewayProbeById,
} from './next-fn-gateway-probes.ts';
import type {
  GatewayProbeClassificationState,
  GatewayProbeDefinition,
} from './next-fn-gateway-probes.ts';
import { GATEWAY_LIVE_TESTS } from './gateway-live-tests.ts';

/** Fetch-like transport the caller injects. No global is used. */
export type GatewayProbeFetch = (
  url: string,
  init: {
    method: 'POST';
    headers: Record<string, string>;
    body: string;
  },
) => Promise<{ status: number; json: () => Promise<unknown> }>;

export interface GatewayProbeRunnerDeps {
  fetchImpl: GatewayProbeFetch;
  /** Same-origin gateway path; defaults to '/api/mti6'. */
  gatewayPath?: string;
  /** Injected clock for dated evidence; defaults to real time. */
  now?: () => Date;
}

export type GatewayProbeShapeVerdict =
  | 'MATCHED'      // ok body matched the expected handler shape
  | 'NO_DATA'      // provider answered well-formed NO_DATA (no usable data)
  | 'MISMATCH'     // answered, but shape/source/status disagreed
  | 'NOT_MEASURED'; // refused before any fetch; nothing measured

export interface GatewayProbeRunResult {
  id: string;
  provider: string | null;
  /** Registry action actually probed; null when refused pre-fetch. */
  action: string | null;
  access: 'READ_ONLY' | 'QUOTE_ONLY' | null;
  /** Registry recorded state, reported unchanged (never mutated). */
  recordedState: GatewayProbeDefinition['recordedState'] | null;
  /** Measured classification; ceiling is CONNECTION_TESTED. */
  state: GatewayProbeClassificationState;
  /** This runner can never establish LIVE. */
  live: false;
  execution: 'DISABLED';
  /** True only when fetch was actually called and answered/threw. */
  measured: boolean;
  /** YYYY-MM-DD the probe was measured; null when not measured. */
  measuredAt: string | null;
  httpStatus: number | null;
  /** Envelope source actually seen; null when none was reported. */
  sourceSeen: string | null;
  shape: GatewayProbeShapeVerdict;
  /** True only on a measured 429: batch hard-stops after this. */
  hardStop: boolean;
  /** Dated, non-secret evidence line (no payload/data values). */
  evidence: string;
  reason: string;
}

/** Envelope `source` each handler stamps (mti6-proxy*.mjs).
 *  An ok from any other source is a fallback answer and never
 *  promotes this provider. */
const EXPECTED_ENVELOPE_SOURCE: Record<string, string> = {
  groq: 'groq',
  finnhub: 'finnhub',
  openweather: 'openweather',
  'alpha-vantage': 'alphavantage',
  lifi: 'lifi',
  dexpaprika: 'dexpaprika',
  coingecko: 'coingecko',
  coinmarketcap: 'coinmarketcap',
  'nasa-firms': 'nasa-firms',
  serpapi: 'serpapi',
  openaq: 'openaq',
  coinbase: 'coinbase',
};

/** gateway-live-tests.ts id for a registry id (alias where the
 *  two registries spell it differently; absent = no plan entry). */
const LIVE_TEST_ID: Record<string, string> = {
  'alpha-vantage': 'alphavantage',
};

export function gatewayLiveTestPlanFor(id: string) {
  const planId = LIVE_TEST_ID[id] ?? id;
  return GATEWAY_LIVE_TESTS.find((t) => t.id === planId) ?? null;
}

/** Smallest useful read-only payload per registry id, matching
 *  handler validation. null = no safe default exists (a public
 *  address/token must be caller-supplied, never invented). */
const SAFE_DEFAULT_PAYLOAD: Record<string, Record<string, unknown> | null> = {
  groq: { messages: [{ role: 'user', content: 'Reply with OK' }], maxTokens: 8 },
  finnhub: { symbol: 'AAPL' },
  openweather: { lat: 40.71, lon: -74.01, units: 'metric' },
  'alpha-vantage': { symbol: 'IBM' },
  lifi: null,        // needs caller public pricing address
  dexpaprika: null,  // needs caller token address
  coingecko: { ids: ['bitcoin'] },
  coinmarketcap: {},
  'nasa-firms': { west: -75, south: 40, east: -74, north: 41, dayRange: 1, source: 'VIIRS_SNPP_NRT' },
  serpapi: { q: 'MTI6', num: 1 },
  openaq: { lat: 40.71, lon: -74.01, radiusM: 1000, limit: 1 },
  coinbase: {},
};

/** Payload keys that would turn a probe into execution, a
 *  transfer instruction, or a secret submission. Refused
 *  pre-fetch, at any nesting depth (quote-only precedent:
 *  recipient/refundTo/referrer are refused by the gateway). */
const BANNED_PAYLOAD_KEYS = new Set([
  'recipient', 'refundto', 'referrer', 'transactionrequest',
  'steps', 'privatekey', 'seedphrase', 'mnemonic', 'apikey',
  'secret', 'password', 'authorization', 'sign', 'signature',
  'execute', 'broadcast',
]);

function bannedKeyIn(value: unknown, depth = 0): string | null {
  if (depth > 6 || value === null || typeof value !== 'object') return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const hit = bannedKeyIn(item, depth + 1);
      if (hit) return hit;
    }
    return null;
  }
  for (const [key, inner] of Object.entries(value)) {
    if (BANNED_PAYLOAD_KEYS.has(key.toLowerCase())) return key;
    const hit = bannedKeyIn(inner, depth + 1);
    if (hit) return hit;
  }
  return null;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);
const isFiniteNumber = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v);
const isNonEmptyString = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0;
const isDigitString = (v: unknown): v is string =>
  typeof v === 'string' && /^\d+$/.test(v) && BigInt(v) > 0n;

/**
 * Structural shape match against the real handler `data` shape
 * for this registry id. NO_DATA is a well-formed provider answer
 * with no usable data — it proves the leg answered, never that
 * a quote/balance/reply exists. Executable material in the body
 * is always a MISMATCH.
 */
export function matchGatewayProbeShape(
  id: string,
  data: unknown,
): GatewayProbeShapeVerdict {
  if (!isRecord(data)) return 'MISMATCH';
  if ('transactionRequest' in data || 'steps' in data) return 'MISMATCH';
  const noData = data.state === 'NO_DATA';
  switch (id) {
    case 'groq':
      if (noData) return 'NO_DATA';
      return data.state === 'REPLY' && isNonEmptyString(data.reply)
        && isNonEmptyString(data.model) ? 'MATCHED' : 'MISMATCH';
    case 'finnhub':
    case 'alpha-vantage':
      if (noData) return 'NO_DATA';
      return data.state === 'QUOTE' && isNonEmptyString(data.symbol)
        && isFiniteNumber(data.price) && data.price > 0
        ? 'MATCHED' : 'MISMATCH';
    case 'openweather':
      return isFiniteNumber(data.temp) && isNonEmptyString(data.units)
        ? 'MATCHED' : 'MISMATCH';
    case 'lifi':
      if (noData) return 'NO_DATA';
      return data.state === 'QUOTE' && isDigitString(data.toAmount)
        ? 'MATCHED' : 'MISMATCH';
    case 'dexpaprika':
      if (noData) return 'NO_DATA';
      return data.state === 'QUOTE' && isFiniteNumber(data.priceUsd)
        && data.priceUsd > 0 ? 'MATCHED' : 'MISMATCH';
    case 'coingecko': {
      if (data.keyed !== true || !isRecord(data.prices)) return 'MISMATCH';
      const rows = Object.values(data.prices);
      return rows.some((r) => isRecord(r) && isFiniteNumber(r.usd) && r.usd > 0)
        ? 'MATCHED' : 'MISMATCH';
    }
    case 'coinmarketcap':
      return data.configured === true && isRecord(data.plan)
        && isRecord(data.usage) ? 'MATCHED' : 'MISMATCH';
    case 'nasa-firms':
      // Measured 0 detections is a valid answer, never invented.
      return Number.isInteger(data.detections)
        && (data.detections as number) >= 0
        && Array.isArray(data.satellites) ? 'MATCHED' : 'MISMATCH';
    case 'serpapi':
      if (noData) return Array.isArray(data.results) ? 'NO_DATA' : 'MISMATCH';
      return data.state === 'RESULTS' && Array.isArray(data.results)
        ? 'MATCHED' : 'MISMATCH';
    case 'openaq':
      if (!Array.isArray(data.locations)) return 'MISMATCH';
      if (!(data.reportedFound === null || isFiniteNumber(data.reportedFound))) {
        return 'MISMATCH';
      }
      return data.locations.length > 0 ? 'MATCHED' : 'NO_DATA';
    case 'coinbase':
      // data.state may read LIVE/NO_DATA; that is the handler's
      // label for its rows, never this runner's claim.
      if (data.viewOnly !== true || data.execution !== 'DISABLED'
        || !Number.isInteger(data.accountCount)
        || (data.accountCount as number) < 0
        || !Array.isArray(data.accounts)) return 'MISMATCH';
      return (data.accountCount as number) > 0 ? 'MATCHED' : 'NO_DATA';
    default:
      return 'MISMATCH';
  }
}

function refused(
  id: string,
  def: GatewayProbeDefinition | null,
  reason: string,
): GatewayProbeRunResult {
  return {
    id,
    provider: def?.provider ?? null,
    action: null,
    access: def?.access ?? null,
    recordedState: def?.recordedState ?? null,
    state: 'NOT_CONNECTED',
    live: false,
    execution: 'DISABLED',
    measured: false,
    measuredAt: null,
    httpStatus: null,
    sourceSeen: null,
    shape: 'NOT_MEASURED',
    hardStop: false,
    evidence: 'Not measured: probe refused before any fetch; no evidence claimed.',
    reason,
  };
}

/**
 * Run one read-only probe for a registry id through the injected
 * fetch. `payload` overrides the safe default (required for
 * LI.FI/DexPaprika). Never throws for gateway/transport failure:
 * every outcome is a labelled result, ceiling CONNECTION_TESTED.
 */
export async function runGatewayProbe(
  id: string,
  deps: GatewayProbeRunnerDeps,
  payload?: Record<string, unknown>,
): Promise<GatewayProbeRunResult> {
  const def = gatewayProbeById(id);
  if (!def) {
    return refused(id, null,
      `Unknown probe id "${id}": not in the registry; no action invented, nothing fetched.`);
  }
  if (def.probeAction === null) {
    return refused(id, def,
      `${def.provider} has no verified gateway action; none invented, nothing fetched. State stays NOT_CONNECTED.`);
  }
  if (payload !== undefined && !isRecord(payload)) {
    return refused(id, def, 'Probe payload must be a plain object; nothing fetched.');
  }
  const effectivePayload = payload ?? SAFE_DEFAULT_PAYLOAD[id];
  if (effectivePayload === null || effectivePayload === undefined) {
    return refused(id, def,
      `${def.provider} probe needs a caller-supplied public pricing/token address; none is invented here, nothing fetched.`);
  }
  const banned = bannedKeyIn(effectivePayload);
  if (banned) {
    return refused(id, def,
      `Probe payload carries banned key "${banned}" (execution/secret material); refused, nothing fetched.`);
  }

  const measuredAt = (deps.now ? deps.now() : new Date())
    .toISOString().slice(0, 10);
  const base = {
    id,
    provider: def.provider,
    action: def.probeAction,
    access: def.access,
    recordedState: def.recordedState,
    live: false as const,
    execution: 'DISABLED' as const,
    measured: true,
    measuredAt,
  };

  let status: number;
  let body: unknown;
  try {
    const res = await deps.fetchImpl(deps.gatewayPath ?? '/api/mti6', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: def.probeAction, payload: effectivePayload }),
    });
    status = res.status;
    body = await res.json().catch(() => null);
  } catch {
    const c = classifyGatewayProbeResult({
      ok: false, measuredAt, evidence: null, shapeMatched: false,
    });
    return {
      ...base, state: c.state, httpStatus: null, sourceSeen: null,
      shape: 'MISMATCH', hardStop: c.hardStop,
      evidence: `${measuredAt} ${def.probeAction}: transport failed before a gateway answer; no data claimed.`,
      reason: 'Injected fetch threw; UNKNOWN, never zero. State stays NOT_CONNECTED.',
    };
  }

  const envelope = isRecord(body) ? body : {};
  const sourceSeen = isNonEmptyString(envelope.source) ? envelope.source : null;
  const errorCode = isRecord(envelope.error) && isNonEmptyString(envelope.error.code)
    ? envelope.error.code : null;
  const ok = envelope.ok === true && status >= 200 && status < 300;
  const shape: GatewayProbeShapeVerdict = ok
    ? matchGatewayProbeShape(id, envelope.data)
    : 'MISMATCH';
  const expectedSource = EXPECTED_ENVELOPE_SOURCE[id] ?? null;
  const sourceMatches = expectedSource === null
    ? undefined
    : sourceSeen === expectedSource;
  const evidence = ok
    ? `${measuredAt} ${def.probeAction} answered HTTP ${status} from source `
      + `${sourceSeen ?? 'unnamed'}; shape ${shape}`
      + `${shape === 'NO_DATA' ? ' (provider answered, no usable data; not a quote or LIVE claim)' : ''}.`
    : `${measuredAt} ${def.probeAction} answered HTTP ${status}`
      + `${errorCode ? ` code ${errorCode}` : ''} from source ${sourceSeen ?? 'unnamed'}; no ok data claimed.`;

  const c = classifyGatewayProbeResult({
    ok,
    status,
    code: errorCode ?? undefined,
    measuredAt,
    evidence,
    // NO_DATA is a matched well-formed answer from this provider;
    // promotion ceiling stays CONNECTION_TESTED either way.
    shapeMatched: shape === 'MATCHED' || shape === 'NO_DATA',
    sourceMatches,
  });
  return {
    ...base, state: c.state, httpStatus: status, sourceSeen,
    shape, hardStop: c.hardStop, evidence, reason: c.reason,
  };
}

export interface GatewayProbeBatchSummary {
  results: GatewayProbeRunResult[];
  total: number;
  /** Unique ids requested; total < requestedTotal only after a
   *  429 hard stop left the rest NOT_RUN (never fetched). */
  requestedTotal: number;
  connectionTested: number;
  notConfigured: number;
  notConnected: number;
  rateLimitedHardStop: number;
  hardStopped: boolean;
  hardStopId: string | null;
  notRun: number;
  notMeasured: number;
  /** Always 0: this runner never claims LIVE for any entry. */
  liveClaims: 0;
  execution: 'DISABLED';
}

/**
 * Probe several ids SEQUENTIALLY (quota caution: free tiers are
 * finite; never a parallel loop). Duplicate ids probe once.
 * Payloads, where needed, come from `payloadsById`.
 */
export async function runGatewayProbeBatch(
  ids: string[],
  deps: GatewayProbeRunnerDeps,
  payloadsById: Record<string, Record<string, unknown>> = {},
): Promise<GatewayProbeBatchSummary> {
  const unique = [...new Set(ids)];
  const results: GatewayProbeRunResult[] = [];
  let hardStopId: string | null = null;
  for (const id of unique) {
    // 429 HARD STOP (Lane A 2026-12-26): after a rate-limited
    // probe, later ids are NOT_RUN — never fetched, never
    // rotated to another provider in the same batch.
    if (hardStopId !== null) break;
    const r = await runGatewayProbe(id, deps, payloadsById[id]);
    results.push(r);
    if (r.hardStop) hardStopId = id;
  }
  const count = (s: GatewayProbeClassificationState) =>
    results.filter((r) => r.state === s).length;
  return {
    results,
    total: results.length,
    requestedTotal: unique.length,
    connectionTested: count('CONNECTION_TESTED'),
    notConfigured: count('NOT_CONFIGURED'),
    notConnected: count('NOT_CONNECTED'),
    rateLimitedHardStop: count('RATE_LIMITED_HARD_STOP'),
    hardStopped: hardStopId !== null,
    hardStopId,
    notRun: unique.length - results.length,
    notMeasured: results.filter((r) => !r.measured).length,
    liveClaims: 0,
    execution: 'DISABLED',
  };
}

/** Registry ids this runner can probe with a safe default payload
 *  (no caller address needed), in registry order. */
export function defaultProbeableIds(
  registry: GatewayProbeDefinition[] = GATEWAY_PROBE_REGISTRY,
): string[] {
  return registry
    .filter((p) => p.probeAction !== null
      && SAFE_DEFAULT_PAYLOAD[p.id] !== null
      && SAFE_DEFAULT_PAYLOAD[p.id] !== undefined)
    .map((p) => p.id);
}

/** Execution is disabled by design for every probe run. */
export function canExecuteGatewayProbeRun(): false {
  return false;
}
