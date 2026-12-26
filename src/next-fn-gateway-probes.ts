/* MTI6 next-fn gateway provider probe registry (lane A).
 *
 * Read-only probe DEFINITIONS only: provider, recorded state,
 * and the gateway action NAME a future authorized probe would
 * use (null where no gateway action is verified to exist —
 * never invented). No keys, no key values, no env values, and
 * NO network calls anywhere in this module. Nothing here runs
 * a probe, connects a provider, or routes STAR.
 *
 * Recorded states are exactly as briefed for this lane and are
 * NOT remeasured here:
 *  - LI.FI, DexPaprika and OpenAQ: KEY_STORED, not connected.
 *    Alpha Vantage was re-verified through the gateway
 *    2026-12-26. KEY STORED is not
 *    CONNECTED (KEY_STORED -> BACKEND_CONFIGURED ->
 *    CONNECTION_TESTED -> PROVIDER_AVAILABLE -> routing
 *    authorized; no step may be skipped or inferred).
 *  - Groq, Finnhub, OpenWeather (measured LIVE via gateway
 *    2026-12-18 and re-verified 2026-12-26), CoinGecko,
 *    CoinMarketCap and NASA FIRMS: recorded live
 *    in prior records, NOT remeasured by this registry, so
 *    this module claims no current LIVE state for them.
 *  - SerpApi, Coinbase, Uphold and Tailscale:
 *    NOT_CONNECTED / open.
 *
 * The classifier is pure: it only labels a probe result that
 * some separately authorized runner measured elsewhere. An ok
 * result promotes to CONNECTION_TESTED only with dated
 * measured evidence and a matched ok shape from this provider
 * (a fallback answering proves nothing). It never returns
 * LIVE. Execution is DISABLED for every entry; quote legs are
 * observation only, never a transaction instruction. */

export type GatewayProbeRecordedState =
  | 'KEY_STORED_NOT_CONNECTED'
  | 'RECORDED_LIVE_NOT_REMEASURED'
  | 'NOT_CONNECTED_OPEN';

export interface GatewayProbeDefinition {
  id: string;
  provider: string;
  recordedState: GatewayProbeRecordedState;
  /** Verified gateway action name, or null when none exists. */
  probeAction: string | null;
  /** Probe intent is observation/read only for every entry. */
  access: 'READ_ONLY' | 'QUOTE_ONLY';
  /** This registry remeasures nothing. */
  remeasured: false;
  /** No entry may claim a current live state from this file. */
  liveClaim: false;
  execution: 'DISABLED';
  note: string;
}

type Input = Omit<
  GatewayProbeDefinition,
  'remeasured' | 'liveClaim' | 'execution'
>;

const P = (i: Input): GatewayProbeDefinition => ({
  ...i, remeasured: false, liveClaim: false, execution: 'DISABLED',
});

const KEY_STORED_NOTE =
  'Key stored per record; not connected, not connection-tested by this registry.';
const RECORDED_LIVE_NOTE =
  'Recorded live in prior records; not remeasured here, so no current LIVE claim.';
const OPEN_NOTE = 'Not connected; open item, no probe result on record here.';

export const GATEWAY_PROBE_REGISTRY: GatewayProbeDefinition[] = [
  /* ---- KEY_STORED, not connected ---- */
  P({ id: 'groq', provider: 'Groq',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    probeAction: 'groq.chat', access: 'READ_ONLY', note: RECORDED_LIVE_NOTE }),
  P({ id: 'finnhub', provider: 'Finnhub',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    probeAction: 'finnhub.quote', access: 'QUOTE_ONLY', note: RECORDED_LIVE_NOTE }),
  P({ id: 'openweather', provider: 'OpenWeather',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    probeAction: 'openweather.current', access: 'READ_ONLY', note: RECORDED_LIVE_NOTE }),
  P({ id: 'alpha-vantage', provider: 'Alpha Vantage',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    probeAction: 'alphavantage.quote', access: 'QUOTE_ONLY',
    note: 'Re-verified through gateway 2026-12-26; not remeasured here, no current LIVE claim.' }),
  P({ id: 'lifi', provider: 'LI.FI',
    recordedState: 'KEY_STORED_NOT_CONNECTED',
    probeAction: 'lifi.quote', access: 'QUOTE_ONLY',
    note: `${KEY_STORED_NOTE} Quote observation only; never execute or bridge.` }),
  P({ id: 'dexpaprika', provider: 'DexPaprika',
    recordedState: 'KEY_STORED_NOT_CONNECTED',
    probeAction: 'dexpaprika.token', access: 'QUOTE_ONLY', note: KEY_STORED_NOTE }),

  /* ---- recorded live previously, not remeasured ---- */
  P({ id: 'coingecko', provider: 'CoinGecko',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    probeAction: 'crypto.simplePrice', access: 'QUOTE_ONLY', note: RECORDED_LIVE_NOTE }),
  P({ id: 'coinmarketcap', provider: 'CoinMarketCap',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    probeAction: 'cmc.keyInfo', access: 'READ_ONLY', note: RECORDED_LIVE_NOTE }),
  P({ id: 'nasa-firms', provider: 'NASA FIRMS',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    probeAction: 'nasa.firmsArea', access: 'READ_ONLY', note: RECORDED_LIVE_NOTE }),

  /* ---- not connected / open ---- */
  P({ id: 'serpapi', provider: 'SerpApi',
    recordedState: 'NOT_CONNECTED_OPEN',
    probeAction: 'serpapi.search', access: 'READ_ONLY', note: OPEN_NOTE }),
  P({ id: 'openaq', provider: 'OpenAQ',
    recordedState: 'KEY_STORED_NOT_CONNECTED',
    probeAction: 'openaq.locations', access: 'READ_ONLY',
    note: 'Key stored in Netlify 2026-12-24, not connected; dated probe after redeploy.' }),
  P({ id: 'coinbase', provider: 'Coinbase',
    recordedState: 'NOT_CONNECTED_OPEN',
    probeAction: 'coinbase.viewOnly', access: 'READ_ONLY',
    note: `${OPEN_NOTE} View-only leg only; no trading or money movement.` }),
  P({ id: 'uphold', provider: 'Uphold',
    recordedState: 'NOT_CONNECTED_OPEN',
    probeAction: null, access: 'READ_ONLY',
    note: `${OPEN_NOTE} No verified gateway action; none invented.` }),
  P({ id: 'tailscale', provider: 'Tailscale',
    recordedState: 'NOT_CONNECTED_OPEN',
    probeAction: null, access: 'READ_ONLY',
    note: `${OPEN_NOTE} No verified gateway action; none invented.` }),
];

export const GATEWAY_PROBE_COUNTS = {
  total: GATEWAY_PROBE_REGISTRY.length,
  keyStoredNotConnected: GATEWAY_PROBE_REGISTRY
    .filter((p) => p.recordedState === 'KEY_STORED_NOT_CONNECTED').length,
  recordedLiveNotRemeasured: GATEWAY_PROBE_REGISTRY
    .filter((p) => p.recordedState === 'RECORDED_LIVE_NOT_REMEASURED').length,
  notConnectedOpen: GATEWAY_PROBE_REGISTRY
    .filter((p) => p.recordedState === 'NOT_CONNECTED_OPEN').length,
} as const;

export function gatewayProbeById(
  id: string,
  registry: GatewayProbeDefinition[] = GATEWAY_PROBE_REGISTRY,
): GatewayProbeDefinition | null {
  return registry.find((p) => p.id === id) ?? null;
}

/** Structural honesty checks; empty array means clean. */
export function gatewayProbeRegistryProblems(
  registry: GatewayProbeDefinition[] = GATEWAY_PROBE_REGISTRY,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const p of registry) {
    if (seen.has(p.id)) problems.push(`duplicate id: ${p.id}`);
    seen.add(p.id);
    if (p.execution !== 'DISABLED') problems.push(`execution not DISABLED: ${p.id}`);
    if (p.liveClaim !== false) problems.push(`live claim not allowed: ${p.id}`);
    if (p.remeasured !== false) problems.push(`remeasured claim not allowed: ${p.id}`);
    if (p.probeAction !== null && !/^[a-z][a-zA-Z]*\.[a-z][a-zA-Z]*$/.test(p.probeAction)) {
      problems.push(`probe action is not a bare action name: ${p.id}`);
    }
  }
  return problems;
}

/* ---------------- pure result classifier ---------------- */

export interface GatewayProbeResult {
  /** Gateway envelope ok flag, as measured by an authorized runner. */
  ok?: boolean;
  /** HTTP status of the gateway response, when known. */
  status?: number;
  /** Gateway error code, e.g. NOT_CONFIGURED, when present. */
  code?: string;
  /** Date the probe was actually measured (YYYY-MM-DD). */
  measuredAt?: string | null;
  /** Non-secret description of the measured evidence. */
  evidence?: string | null;
  /** True only when the ok payload matched the expected shape. */
  shapeMatched?: boolean;
  /** True only when the serving source was this provider,
   *  not a fallback. Undefined = single-source action. */
  sourceMatches?: boolean;
}

export type GatewayProbeClassificationState =
  | 'CONNECTION_TESTED'
  | 'NOT_CONFIGURED'
  | 'RATE_LIMITED_HARD_STOP'
  | 'NOT_CONNECTED';

export interface GatewayProbeClassification {
  state: GatewayProbeClassificationState;
  /** The classifier can never establish LIVE. */
  live: false;
  execution: 'DISABLED';
  /** True only on 429/rate-limit: batch stops, never auto-retry
   *  or rotate to another provider (Lane A 2026-12-26). */
  hardStop: boolean;
  retry: 'NEVER_AUTO' | 'MANUAL_ONLY';
  reason: string;
}

const RATE_LIMIT_CODES = new Set([
  'RATE_LIMITED', 'QUOTA_EXHAUSTED', 'QUOTA', 'TOO_MANY_REQUESTS',
]);

function isValidMeasuredDate(value: string | null | undefined): boolean {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/**
 * Label one measured probe result. Rules, in order:
 *  1. 429 / rate-limit code -> RATE_LIMITED_HARD_STOP, even on a
 *     contradictory ok (a limited answer verifies nothing; the
 *     batch stops, no auto-retry, no rotation to evade).
 *  2. 503 / NOT_CONFIGURED -> NOT_CONFIGURED.
 *  3. ok + valid measured date + non-empty evidence + matched
 *     shape + this provider as source -> CONNECTION_TESTED
 *     (never LIVE; availability/routing need separate steps).
 *  4. Everything else — errors, undated or evidence-free ok,
 *     shape mismatch, fallback source — stays NOT_CONNECTED.
 */
export function classifyGatewayProbeResult(
  result: GatewayProbeResult,
): GatewayProbeClassification {
  const base = { live: false as const, execution: 'DISABLED' as const,
    hardStop: false, retry: 'MANUAL_ONLY' as const };
  if (result.status === 429
    || (typeof result.code === 'string' && RATE_LIMIT_CODES.has(result.code))) {
    return { ...base, state: 'RATE_LIMITED_HARD_STOP', hardStop: true,
      retry: 'NEVER_AUTO' as const,
      reason: '429/rate limit measured. HARD STOP: no auto-retry, no rotation to evade; the batch stops here. State does not move toward CONNECTION_TESTED.' };
  }
  if (result.status === 503 || result.code === 'NOT_CONFIGURED') {
    return { ...base, state: 'NOT_CONFIGURED',
      reason: 'Gateway reported NOT_CONFIGURED (503); no key/config reached the provider.' };
  }
  if (result.ok !== true) {
    return { ...base, state: 'NOT_CONNECTED',
      reason: 'Probe did not measure ok; state stays NOT_CONNECTED.' };
  }
  if (!isValidMeasuredDate(result.measuredAt)) {
    return { ...base, state: 'NOT_CONNECTED',
      reason: 'Ok without a valid measured date is not evidence; stays NOT_CONNECTED.' };
  }
  if (!result.evidence || result.evidence.trim() === '') {
    return { ...base, state: 'NOT_CONNECTED',
      reason: 'Ok without recorded measured evidence; stays NOT_CONNECTED.' };
  }
  if (result.shapeMatched !== true) {
    return { ...base, state: 'NOT_CONNECTED',
      reason: 'Ok shape not confirmed matched; stays NOT_CONNECTED.' };
  }
  if (result.sourceMatches === false) {
    return { ...base, state: 'NOT_CONNECTED',
      reason: 'A fallback source answered; that never proves this provider.' };
  }
  return { ...base, state: 'CONNECTION_TESTED',
    reason: `Dated measured ok (${result.measuredAt}) with matched shape; CONNECTION_TESTED only, not LIVE.` };
}

/** Execution is disabled by design for every probe definition. */
export function canExecuteGatewayProbe(
  probe: GatewayProbeDefinition,
): false {
  void probe;
  return false;
}
