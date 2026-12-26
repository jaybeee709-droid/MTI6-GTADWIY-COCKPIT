/* MTI6 Connection Control Center — Universal Connectivity
 * Engine slice (2026-12-18, coordinated directive Phases 3-5).
 * Transparent status for REST/GraphQL/RPC/WebSocket/Webhook/
 * SSE/gRPC/MCP/market/geographic legs across seven areas.
 * Truth statuses EXACTLY: LIVE | DELAYED | STALE |
 * DISCONNECTED | NOT_CONNECTED | NO_DATA | ERROR. Detail like
 * UNMEASURED/BLOCKED lives in reason text, never as a status.
 * LIVE/DELAYED refused without measured timestamp + source;
 * stale LIVE auto-downgrades. No fabricated activity, no
 * network call here, NO frontend credentials (server/gateway
 * only, env names never values), execution DISABLED. Seed =
 * wave-2/3 measured labels only, cross-checked vs
 * gateway-live-tests.ts in tests. Erasable TS only. */

export const CONNECTION_AREAS = [
  'WORLD', 'STAR_TRIBES', 'EARNINGS_YIELD', 'TRADING_INTEL',
  'WALLETS_ASSETS', 'SECURITY_RISK', 'OPERATIONS',
] as const;
export type ConnectionArea = (typeof CONNECTION_AREAS)[number];
export const AREA_LABELS: Record<ConnectionArea, string> = {
  WORLD: 'World Globe / DEX and CEX World', STAR_TRIBES: 'STAR + 12 Tribes',
  EARNINGS_YIELD: 'Earnings / Yield', TRADING_INTEL: 'Trading / Market Intel',
  WALLETS_ASSETS: 'Wallets / Assets', SECURITY_RISK: 'Security / Risk',
  OPERATIONS: 'Operations',
};

export type ConnectionStatus =
  | 'LIVE' | 'DELAYED' | 'STALE' | 'DISCONNECTED'
  | 'NOT_CONNECTED' | 'NO_DATA' | 'ERROR';
export const CONNECTION_STATUSES: ConnectionStatus[] = [
  'LIVE', 'DELAYED', 'STALE', 'DISCONNECTED', 'NOT_CONNECTED', 'NO_DATA', 'ERROR',
];

export type ConnectionCategory =
  | 'REST' | 'GRAPHQL' | 'RPC' | 'WEBSOCKET' | 'WEBHOOK' | 'SSE'
  | 'GRPC' | 'MCP' | 'MARKET_FEED' | 'GEOGRAPHIC_FEED' | 'GATEWAY';

export type RecoveryState =
  | 'NONE_NEEDED' | 'AUTO_RECONNECT' | 'BACKOFF'
  | 'FALLBACK_ENDPOINT' | 'NEEDS_YOUR_TAP' | 'NOT_SUPPORTED';

export interface RecoveryConfig {
  maxAttempts: number; baseDelayMs: number; maxDelayMs: number;
  /** Failover leg LABELS only, never URLs or credentials. */
  fallbackLegs: string[];
}

export interface ConnectionRow {
  id: string; name: string; area: ConnectionArea;
  category: ConnectionCategory; status: ConnectionStatus;
  /** Reason detail (UNMEASURED / BLOCKED_AGREEMENT / ...). */
  reason: string;
  lastVerifiedAt: string | null; // measured probe date, null = never
  source: string | null;         // who actually answered
  latencyMs: number | null;      // null = UNMEASURED, never invented
  freshness: string;             // plain freshness label
  limits: string;                // rate limit + provider cost, plain
  recovery: RecoveryState; recoveryConfig: RecoveryConfig;
  needsTap: string | null;
  enabled: boolean;              // board toggle default (display only)
  execution: 'DISABLED';
}

const STD: RecoveryConfig = { maxAttempts: 3, baseDelayMs: 1000, maxDelayMs: 30000, fallbackLegs: [] };
const cfg = (p: Partial<RecoveryConfig>): RecoveryConfig => ({ ...STD, ...p });
type In = Omit<ConnectionRow, 'execution' | 'recoveryConfig' | 'needsTap' | 'source'
  | 'lastVerifiedAt' | 'latencyMs' | 'freshness' | 'limits' | 'enabled'>
  & Partial<Pick<ConnectionRow, 'recoveryConfig' | 'needsTap' | 'source' | 'lastVerifiedAt'
  | 'latencyMs' | 'freshness' | 'limits' | 'enabled'>>;
const R = (i: In): ConnectionRow => ({
  lastVerifiedAt: null, source: null, needsTap: null, latencyMs: null,
  freshness: i.lastVerifiedAt ? `measured ${i.lastVerifiedAt}` : 'never measured',
  limits: 'free tier; exact quota UNKNOWN', enabled: true,
  recoveryConfig: STD, ...i, execution: 'DISABLED',
});
const D = '2026-12-18'; const GW = 'MTI6 gateway measured probe';

/* ArrowRPC: NOT_CONNECTED, measured unreachable, free/no-key
 * promo noted, Robinhood Chain 4663, send/sign banned.
 * ArrowSpace: search/analysis MCP/SSE, not a live provider.
 * Gateway auth: ERROR alarm, authEnforced:false, quota-burn
 * risk, never claimed protected. Frankfurter ECB daily
 * reference is honestly DELAYED, not LIVE. */
export const CONNECTION_SEED: ConnectionRow[] = [
  R({ id: 'openweather', name: 'OpenWeather', area: 'WORLD', category: 'REST',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'AUTO_RECONNECT',
    limits: 'free 60 calls/min', reason: 'Current weather measured LIVE via' }),
  R({ id: 'geoapify', name: 'Geoapify', area: 'WORLD', category: 'GEOGRAPHIC_FEED',
    status: 'LIVE', lastVerifiedAt: D, source: 'geoapify', recovery: 'AUTO_RECONNECT',
    recoveryConfig: cfg({ fallbackLegs: ['LocationIQ (unproven)', 'OpenStreetMap (preview-measured)'] }),
    reason: 'Geocode chain first leg, measured LIVE.' }),
  R({ id: 'windy', name: 'Windy webcams', area: 'WORLD', category: 'GEOGRAPHIC_FEED',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'AUTO_RECONNECT',
    reason: 'Webcam metadata LIVE; image URLs' }),
  R({ id: 'transitland', name: 'Transitland', area: 'WORLD', category: 'GEOGRAPHIC_FEED',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'BACKOFF',
    limits: 'monthly quota; 429 waits for reset', reason: 'Stops near measured LIVE.' }),
  R({ id: 'nasa-firms', name: 'NASA FIRMS fires', area: 'WORLD', category: 'GEOGRAPHIC_FEED',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'AUTO_RECONNECT',
    reason: 'Fire detections LIVE (measured 0 is' }),
  R({ id: 'twitch', name: 'Twitch IRL streams', area: 'WORLD', category: 'REST',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'AUTO_RECONNECT',
    reason: 'Read-only live status LIVE; offline' }),
  R({ id: 'openstreetmap', name: 'OpenStreetMap', area: 'WORLD', category: 'GEOGRAPHIC_FEED',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'AUTO_RECONNECT',
    limits: 'Nominatim max 1 req/s, cached, ODbL attribution',
    reason: 'Measured LIVE on Deploy Preview (Yankee Stadium); contact Deploy Previews only, production NOT_CONFIGURED.' }),
  R({ id: 'adsb-lol', name: 'adsb.lol aircraft', area: 'WORLD', category: 'GEOGRAPHIC_FEED',
    status: 'LIVE', lastVerifiedAt: '2026-12-19', source: GW, recovery: 'AUTO_RECONNECT',
    limits: 'keyless, 40 aircraft cap, ODbL attribution',
    reason: 'flights.nearby measured LIVE, re-proven 2026-12-19; route never invented.' }),
  R({ id: 'nycdot-cameras', name: 'NYC DOT cameras', area: 'WORLD', category: 'GEOGRAPHIC_FEED',
    status: 'DISCONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'NYC DOT data agreement before any',
    reason: 'BLOCKED_AGREEMENT: gateway' }),
  R({ id: 'openaq', name: 'OpenAQ air quality', area: 'WORLD', category: 'GEOGRAPHIC_FEED',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'OpenAQ secure password tap, then key',
    limits: 'free 60/min, 2000/hour once verified',
    reason: 'Gateway leg wired; verification pending.' }),
  R({ id: 'locationiq', name: 'LocationIQ', area: 'WORLD', category: 'GEOGRAPHIC_FEED',
    status: 'NO_DATA', recovery: 'FALLBACK_ENDPOINT',
    reason: 'UNMEASURED keyed leg (fallback' }),

  R({ id: 'groq', name: 'Groq', area: 'STAR_TRIBES', category: 'REST',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'AUTO_RECONNECT',
    limits: 'free 30 req/min, 1000/day',
    reason: 'Measured LIVE. LIVE here is not STAR' }),
  R({ id: 'star-openrouter', name: 'OpenRouter (STAR)', area: 'STAR_TRIBES', category: 'REST',
    status: 'NO_DATA', recovery: 'FALLBACK_ENDPOINT',
    recoveryConfig: cfg({ fallbackLegs: ['Google Gemini (STAR)'] }),
    reason: 'UNMEASURED: presence only, no' }),
  R({ id: 'gemini', name: 'Google Gemini (STAR)', area: 'STAR_TRIBES', category: 'REST',
    status: 'NO_DATA', recovery: 'FALLBACK_ENDPOINT',
    reason: 'UNMEASURED: configured, untested;' }),

  R({ id: 'frankfurter-fx', name: 'Frankfurter currency', area: 'EARNINGS_YIELD', category: 'MARKET_FEED',
    status: 'DELAYED', lastVerifiedAt: D, source: GW, recovery: 'AUTO_RECONNECT',
    freshness: 'ECB daily reference', limits: 'keyless, cached 1h',
    reason: 'Daily reference measured; DELAYED by' }),

  R({ id: 'coingecko', name: 'CoinGecko', area: 'TRADING_INTEL', category: 'MARKET_FEED',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'BACKOFF',
    limits: 'demo 10,000 credits/month', reason: 'Keyed prices measured LIVE; never loop.' }),
  R({ id: 'coinmarketcap', name: 'CoinMarketCap', area: 'TRADING_INTEL', category: 'MARKET_FEED',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'BACKOFF',
    limits: 'free Basic 15,000 credits/month', reason: 'Measured LIVE; credits are not calls.' }),
  R({ id: 'finnhub', name: 'Finnhub', area: 'TRADING_INTEL', category: 'MARKET_FEED',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'AUTO_RECONNECT',
    limits: 'free 60 calls/min, personal use', reason: 'US quote measured LIVE.' }),
  R({ id: 'finnhub-websocket-relay', name: 'Finnhub WS relay', area: 'TRADING_INTEL', category: 'WEBSOCKET',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'Railway GitHub-connect tap, then secure env placement',
    limits: 'free 50 symbols, 1 conn/key; gateway poll 5s',
    reason: 'Relay + gateway consumer wired; NOT_CONNECTED until deployed + measured snapshot. Fallback finnhub.quote DELAYED.' }),
  R({ id: 'assemblyai', name: 'AssemblyAI', area: 'OPERATIONS', category: 'REST',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'AssemblyAI magic-link tap, then secure key placement',
    reason: 'Gateway seam wired; NOT_CONNECTED until key placed + one dated call.' }),
  R({ id: 'mapbox', name: 'Mapbox', area: 'WORLD', category: 'REST',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'Mapbox secure sign-in tap (stop on card/phone)',
    reason: 'Temporary geocode seam wired; NOT_CONNECTED until pk token placed + one dated call.' }),
  R({ id: 'nvidia', name: 'NVIDIA', area: 'OPERATIONS', category: 'REST',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'NVIDIA tap (stop on phone/card)',
    reason: 'Prototype chat seam wired; NOT_CONNECTED until key placed + one dated call. Groq stays STAR primary.' }),
  R({ id: 'alphavantage', name: 'Alpha Vantage', area: 'TRADING_INTEL', category: 'MARKET_FEED',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'BACKOFF',
    limits: 'free 25 requests/day, 5/min; DELAYED/EOD-leaning',
    reason: 'IBM quote measured LIVE (latestTradingDay 2026-12-17); ration, never poll.' }),
  R({ id: 'dexpaprika', name: 'DexPaprika', area: 'TRADING_INTEL', category: 'MARKET_FEED',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'Paste DexPaprika key in Netlify Deploy Previews (parked)',
    reason: 'Gateway leg wired; free key generated/active, not yet in Netlify; NOT_CONNECTED until paste + one dated call.' }),
  R({ id: 'serpapi', name: 'SerpApi', area: 'TRADING_INTEL', category: 'REST',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'SerpApi signup/key placement tap',
    limits: 'free 250 searches/month, hard stop', reason: 'Never auto-upgrade.' }),
  R({ id: 'lifi', name: 'LI.FI quotes', area: 'TRADING_INTEL', category: 'REST',
    status: 'NO_DATA', recovery: 'AUTO_RECONNECT',
    reason: 'UNMEASURED: key present, quote' }),
  R({ id: 'relay', name: 'Relay quotes', area: 'TRADING_INTEL', category: 'REST',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'Relay signup/key placement tap', reason: 'Quote observation only if connected.' }),
  R({ id: 'socket', name: 'Socket (Bungee)', area: 'TRADING_INTEL', category: 'REST',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'Socket affiliate approval (request',
    reason: 'No approval, no key, no gateway leg yet.' }),

  R({ id: 'solana-public-rpc', name: 'Solana public RPC', area: 'WALLETS_ASSETS', category: 'RPC',
    status: 'LIVE', lastVerifiedAt: D, source: 'solana-public-rpc', recovery: 'AUTO_RECONNECT',
    limits: 'keyless, rate-limited, cached 15s',
    reason: 'Keyless fallback LIVE; proves' }),
  R({ id: 'rpc-federation', name: 'RPC federation', area: 'WALLETS_ASSETS', category: 'RPC',
    status: 'LIVE', lastVerifiedAt: '2026-12-16', source: GW, recovery: 'FALLBACK_ENDPOINT',
    limits: 'keyless probes, cached 60s',
    reason: 'Endpoint probes LIVE 2026-12-16;' }),
  R({ id: 'helius', name: 'Helius', area: 'WALLETS_ASSETS', category: 'RPC',
    status: 'NO_DATA', recovery: 'FALLBACK_ENDPOINT',
    recoveryConfig: cfg({ fallbackLegs: ['Solana public RPC'] }),
    limits: 'free 1M credits/month, 10 req/s',
    reason: 'UNMEASURED keyed leg; fallback' }),
  R({ id: 'alchemy', name: 'Alchemy', area: 'WALLETS_ASSETS', category: 'RPC',
    status: 'NO_DATA', recovery: 'FALLBACK_ENDPOINT',
    recoveryConfig: cfg({ fallbackLegs: ['Etherscan', 'public RPC'] }),
    reason: 'UNMEASURED read-only balance leg;' }),
  R({ id: 'etherscan', name: 'Etherscan', area: 'WALLETS_ASSETS', category: 'REST',
    status: 'NO_DATA', recovery: 'FALLBACK_ENDPOINT',
    reason: 'UNMEASURED fallback leg; no' }),
  R({ id: 'reown', name: 'Reown / WalletConnect', area: 'WALLETS_ASSETS', category: 'WEBSOCKET',
    status: 'NO_DATA', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'Preview wallet check with you present',
    reason: 'UNMEASURED: project ID present proves no' }),
  R({ id: 'coinbase', name: 'Coinbase', area: 'WALLETS_ASSETS', category: 'REST',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'Coinbase connect tap',
    reason: 'Measured NOT_CONNECTED 2026-12-18;' }),
  R({ id: 'arrowrpc', name: 'ArrowRPC (candidate)', area: 'WALLETS_ASSETS', category: 'WEBSOCKET',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'No tap now — Muse re-measures free/keyless; enable watch-only only after a LIVE probe',
    limits: 'free/no-key promo noted; no payment, no signup needed',
    reason: 'Candidate Robinhood Chain 4663 DOWN unreachable: HTTP 530/1033 re-measured 2026-12-19T07:18Z, NOT_CONNECTED, not in federation. No tap until eth_chainId 0x1237 + blockNumber measure LIVE. Send/sign methods banned' }),

  R({ id: 'cloudflare-dns', name: 'Cloudflare DNS-over-HTTPS', area: 'SECURITY_RISK', category: 'REST',
    status: 'LIVE', lastVerifiedAt: D, source: GW, recovery: 'AUTO_RECONNECT',
    limits: 'keyless', reason: 'Identity evidence LIVE; never' }),
  R({ id: 'gateway-auth', name: 'Gateway auth + rate cap', area: 'SECURITY_RISK', category: 'GATEWAY',
    status: 'ERROR', lastVerifiedAt: D, source: 'security lane report 2026-12-18',
    recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'Observe-only per Daniel ruling; decide later',
    limits: 'no rate cap measured — quota-burn risk',
    reason: 'ALARM authEnforced:false NOT claimed protected until auth+cap' }),

  R({ id: 'github', name: 'GitHub repo intel', area: 'OPERATIONS', category: 'REST',
    status: 'LIVE', lastVerifiedAt: D, source: 'gateway repoIntel measured probe',
    recovery: 'AUTO_RECONNECT', reason: 'Measured LIVE; development only,' }),
  // Flash loan legs: PAPER/FORK only, none LIVE, kill HALTED $10 cap.
  ...(['Aave V3','Balancer V2/V3','Uniswap V3','Solana marginfi/Kamino'] as const).map((name,i)=>R({
    id:`flash-${i}`, name:`Flash ${name}`, area:'TRADING_INTEL', category:'RPC',
    status:'NOT_CONNECTED', recovery:'NEEDS_YOUR_TAP',
    needsTap:'Fork+audit+signer+tap',
    reason:'PAPER only; UNMEASURED on-chain.' })),
  R({ id:'flash-gate', name:'Flash $10 gate', area:'SECURITY_RISK', category:'GATEWAY',
    status:'NO_DATA', recovery:'NEEDS_YOUR_TAP',
    needsTap:'Durable store verify + gateway auth enforce',
    reason:'UNMEASURED durable leg; HALTED default, cap/audit/tap server-side, PAPER only.' }),
  R({ id:'flash-fork-mev', name:'Flash fork + MEV/private', area:'SECURITY_RISK', category:'GATEWAY',
    status:'NOT_CONNECTED', recovery:'NEEDS_YOUR_TAP',
    needsTap:'Fork tool + private route choice (Base sequencer-ordered, not private)',
    reason:'Fork sim not run; Flashbots/Jito reachability is not MTI6 connection.' }),
  R({ id:'oracle-price', name:'Price Oracle Chainlink/Pyth', area:'TRADING_INTEL', category:'RPC',
    status:'STALE', lastVerifiedAt:'2026-12-18T22:20:44Z', source:'Chainlink ETH/USD public RPC eth_call',
    recovery:'AUTO_RECONNECT', reason:'Chainlink ETH/USD $1523.79 age 598s STALE shields; Pyth 401 NOT_CONNECTED.' }),
  R({ id:'oracle-cloud-vps', name:'Oracle Cloud VPS', area:'OPERATIONS', category:'GATEWAY',
    status:'NOT_CONNECTED', recovery:'NEEDS_YOUR_TAP', needsTap:'Verify Oracle Cloud account, no card/paid',
    reason:'VPS slot relay/fork/workers only; NOT_CONNECTED until account verified.' }),
  R({ id: 'arrowspace', name: 'ArrowSpace search/analysis', area: 'OPERATIONS', category: 'MCP',
    status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
    needsTap: 'Build the ArrowSpace index (operator',
    reason: 'NOT a live data provider' }),
];

/* ---------------- validator: refuses fabricated LIVE ---------------- */
const DATE_RE = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/;
export function isValidVerifiedAt(v: string | null, nowIso?: string): boolean {
  if (!v || !DATE_RE.test(v)) return false;
  const t = Date.parse(v.length === 10 ? `${v}T00:00:00Z` : v);
  if (!Number.isFinite(t)) return false;
  if (v.length === 10 && new Date(t).toISOString().slice(0, 10) !== v) return false;
  if (nowIso && v.slice(0, 10) > nowIso.slice(0, 10)) return false;
  return true;
}

export function connectionBoardProblems(
  rows: ConnectionRow[] = CONNECTION_SEED, nowIso?: string,
): string[] {
  const p: string[] = []; const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) p.push(`dup id ${r.id}`); ids.add(r.id);
    if (!CONNECTION_AREAS.includes(r.area)) p.push(`area ${r.id}`);
    if (!CONNECTION_STATUSES.includes(r.status)) p.push(`status not in truth set ${r.id}`);
    if (r.execution !== 'DISABLED') p.push(`execution ${r.id}`);
    if (/deepseek/i.test(r.id + r.name)) p.push('deepseek excluded');
    if (/https?:\/\//.test(r.reason + (r.source ?? ''))) p.push(`endpoint url in row ${r.id}`);
    if (r.latencyMs !== null && !(r.latencyMs >= 0)) p.push(`latency ${r.id}`);
    const dated = isValidVerifiedAt(r.lastVerifiedAt, nowIso);
    if (r.lastVerifiedAt !== null && !dated) p.push(`bad verified date ${r.id}`);
    if ((r.status === 'LIVE' || r.status === 'DELAYED') && (!dated || !r.source)) {
      p.push(`fabricated ${r.status} refused ${r.id}: needs measured timestamp + source`);
    }
    if ((r.status === 'STALE' || r.status === 'ERROR') && (!dated || !r.source)) {
      p.push(`${r.status} without measured evidence ${r.id}`);
    }
    if ((r.status === 'NOT_CONNECTED' || r.status === 'DISCONNECTED') && !r.needsTap) {
      p.push(`${r.status} without needs-your-tap ${r.id}`);
    }
    const c = r.recoveryConfig;
    if (c.maxAttempts < 0 || c.baseDelayMs <= 0 || c.maxDelayMs < c.baseDelayMs) {
      p.push(`recovery config ${r.id}`);
    }
  }
  for (const area of CONNECTION_AREAS) {
    if (!rows.some((r) => r.area === area)) p.push(`empty area ${area}`);
  }
  return p;
}

/* ---------------- honest effective status ---------------- */
export const STALE_AFTER_DAYS = 7;
export function effectiveStatus(
  row: ConnectionRow, nowIso: string, staleAfterDays: number = STALE_AFTER_DAYS,
): ConnectionStatus {
  if (row.status !== 'LIVE' && row.status !== 'DELAYED') return row.status;
  if (!isValidVerifiedAt(row.lastVerifiedAt, nowIso) || !row.source) return 'NO_DATA';
  const ageMs = Date.parse(nowIso) - Date.parse(
    row.lastVerifiedAt!.length === 10 ? `${row.lastVerifiedAt}T00:00:00Z` : row.lastVerifiedAt!);
  return ageMs > staleAfterDays * 86400000 ? 'STALE' : row.status;
}

/* ---------------- automatic recovery (pure, fake-tested) ---------------- */
export type ProbeOutcome =
  | { kind: 'OK'; sourceSeen: string | null; shapeMatched: boolean }
  | { kind: 'RATE_LIMITED' } | { kind: 'NOT_CONFIGURED' }
  | { kind: 'AUTH_REJECTED' } | { kind: 'UPSTREAM_ERROR'; code?: string };
export type RecoveryAction =
  | { action: 'RETRY_PRIMARY'; delayMs: number; attempt: number }
  | { action: 'TRY_FALLBACK'; leg: string; delayMs: number; attempt: number }
  | { action: 'WAIT_BACKOFF'; delayMs: number }
  | { action: 'GIVE_UP_ERROR'; reason: string }
  | { action: 'NEEDS_YOUR_TAP'; reason: string }
  | { action: 'NONE'; reason: string };

export function backoffDelayMs(config: RecoveryConfig, attempt: number): number {
  return Math.min(config.maxDelayMs, config.baseDelayMs * 2 ** Math.max(0, attempt));
}

export function nextRecoveryStep(
  row: ConnectionRow, outcome: ProbeOutcome, attempt: number,
): RecoveryAction {
  const c = row.recoveryConfig;
  if (outcome.kind === 'OK') {
    return outcome.shapeMatched && outcome.sourceSeen
      ? { action: 'NONE', reason: 'Measured ok from named source.' }
      : { action: 'GIVE_UP_ERROR', reason: 'Ok without matched shape/source' };
  }
  if (outcome.kind === 'RATE_LIMITED') {
    return { action: 'WAIT_BACKOFF', delayMs: backoffDelayMs(c, attempt + 2) };
  }
  if (outcome.kind === 'NOT_CONFIGURED') {
    return { action: 'NEEDS_YOUR_TAP', reason: 'No key placed server-side; nothing' };
  }
  if (outcome.kind === 'AUTH_REJECTED') {
    return { action: 'NEEDS_YOUR_TAP', reason: 'Stored key rejected; re-copy' };
  }
  if (attempt < c.maxAttempts) {
    return { action: 'RETRY_PRIMARY', delayMs: backoffDelayMs(c, attempt), attempt: attempt + 1 };
  }
  const leg = c.fallbackLegs[attempt - c.maxAttempts];
  if (leg) return { action: 'TRY_FALLBACK', leg, delayMs: backoffDelayMs(c, attempt), attempt: attempt + 1 };
  return { action: 'GIVE_UP_ERROR', reason: 'Retries and failover exhausted;' };
}

/** LIVE only on dated, shape-matched, source-named ok. Failure
 *  on a LIVE row errors it but keeps last verified visible. */
export function applyProbeOutcome(
  row: ConnectionRow, outcome: ProbeOutcome, nowIso: string,
): ConnectionRow {
  if (outcome.kind === 'OK' && outcome.shapeMatched && outcome.sourceSeen
    && isValidVerifiedAt(nowIso)) {
    return { ...row, status: 'LIVE', lastVerifiedAt: nowIso, source: outcome.sourceSeen,
      freshness: `measured ${nowIso.slice(0, 10)}`, recovery: 'NONE_NEEDED', needsTap: null };
  }
  if (outcome.kind === 'NOT_CONFIGURED') {
    return { ...row, status: 'NOT_CONNECTED', recovery: 'NEEDS_YOUR_TAP',
      needsTap: row.needsTap ?? `Connect ${row.name} (key placement tap)` };
  }
  if (outcome.kind === 'RATE_LIMITED') {
    return { ...row, status: row.status === 'LIVE' ? 'ERROR' : row.status, recovery: 'BACKOFF' };
  }
  if (outcome.kind === 'AUTH_REJECTED') {
    return { ...row, status: 'DISCONNECTED', recovery: 'NEEDS_YOUR_TAP',
      reason: `BLOCKED auth rejected. ${row.reason}`,
      needsTap: `Re-copy ${row.name} key dashboard-to-Netlify` };
  }
  return { ...row,
    status: row.status === 'LIVE' || row.status === 'ERROR' ? 'ERROR' : 'NO_DATA',
    recovery: row.recoveryConfig.fallbackLegs.length ? 'FALLBACK_ENDPOINT' : 'AUTO_RECONNECT' };
}

/* ---------------- summary + read-to-me + search ---------------- */
export function boardCounts(rows: ConnectionRow[], nowIso: string) {
  const counts = Object.fromEntries(
    CONNECTION_STATUSES.map((s) => [s, 0])) as Record<ConnectionStatus, number>;
  for (const r of rows) counts[effectiveStatus(r, nowIso)] += 1;
  return { total: rows.length, ...counts, needsTap: rows.filter((r) => r.needsTap).length };
}

export function searchRows(rows: ConnectionRow[], query: string): ConnectionRow[] {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((r) => [r.name, r.id, r.category, r.status, AREA_LABELS[r.area], r.reason]
    .join(' ').toLowerCase().includes(q));
}

export function readToMeSummary(
  rows: ConnectionRow[] = CONNECTION_SEED, nowIso: string,
): string {
  const c = boardCounts(rows, nowIso);
  const taps = rows.filter((r) => r.needsTap);
  const lines = [
    `Connection Control Center. ${c.total} connections.`,
    `${c.LIVE} live, ${c.DELAYED} delayed, ${c.NO_DATA} no data, `
      + `${c.NOT_CONNECTED} not connected, ${c.DISCONNECTED} disconnected, `
      + `${c.STALE} stale, ${c.ERROR} error.`,
    'Live means measured, with a date and a source. Nothing here is made up.',
  ];
  for (const r of rows.filter((x) => effectiveStatus(x, nowIso) === 'ERROR')) {
    lines.push(`Alarm: ${r.name}. ${r.reason}`);
  }
  if (taps.length) {
    lines.push(`${taps.length} need your tap:`);
    for (const r of taps) lines.push(`${r.name}: ${r.needsTap}.`);
  } else lines.push('Nothing needs your tap right now.');
  lines.push('Paper only here; real execution is HALTED and gated elsewhere ($10 cap).');
  return lines.join(' ');
}

/* ---- future-proof adapter slots + manager sections ----
 * New provider = registry entry + backend adapter + env-name
 * slot + truth record + health test + failover slot + auto UI
 * panel (this board renders any row). Central backend gateway
 * only; browser never holds credentials. Slots below are
 * honestly NOT_CONNECTED/NO_DATA until a provider is hooked
 * up and measured — a slot is not a connection. */
export interface AdapterSlot {
  protocol: string; purpose: string; status: ConnectionStatus;
  hookup: string; // exact next hookup step / tap
}
export const ADAPTER_SLOTS: AdapterSlot[] = [
  { protocol: 'REST', purpose: 'slot', status: 'LIVE',
    hookup: 'Gateway measured; new=row+action+env' },
  { protocol: 'RPC / JSON-RPC', purpose: 'slot', status: 'LIVE',
    hookup: 'Solana RPC measured; keyed NO_DATA' },
  { protocol: 'WebSocket WSS', purpose: 'slot', status: 'NOT_CONNECTED',
    hookup: 'Finnhub relay built, not deployed; Railway tap' },
  { protocol: 'GraphQL', purpose: 'slot', status: 'NOT_CONNECTED',
    hookup: 'Needs provider+tap' },
  { protocol: 'SSE', purpose: 'slot', status: 'NO_DATA',
    hookup: 'ArrowSpace seam NC' },
  { protocol: 'MCP', purpose: 'slot', status: 'NO_DATA',
    hookup: 'Search slot; benchmark first' },
  { protocol: 'Webhooks', purpose: 'slot', status: 'NOT_CONNECTED',
    hookup: 'Backend receiver+sig; auth first' },
  { protocol: 'gRPC', purpose: 'slot', status: 'NOT_CONNECTED',
    hookup: 'Backend only; choice+tap' },
  { protocol: 'WebRTC', purpose: 'slot', status: 'NOT_CONNECTED',
    hookup: 'Future slot only; no provider, no tap owed today.' },
];

export const MANAGER_SECTIONS = [
  'API Registry', 'RPC Manager', 'WebSocket Manager', 'Provider Health',
  'Rate Limit Monitor', 'Cost Monitor', 'Credential Vault',
  'Data Freshness', 'Connection Routing', 'Failover Manager',
  'Security Monitor',
] as const;

/** Credential Vault status: names/presence only, NEVER values.
 *  Presence is inferred from measured status, not key reads. */
export function credentialVaultStatus(rows: ConnectionRow[], nowIso: string) {
  return rows.map((r) => ({
    name: r.name,
    presence: effectiveStatus(r, nowIso) === 'LIVE' || effectiveStatus(r, nowIso) === 'DELAYED'
      ? (/keyless/i.test(r.limits||'') ? 'KEYLESS PROVEN' : 'KEY PROVEN')
      : r.status === 'NO_DATA' ? 'KEY UNPROVEN'
      : r.status === 'ERROR' ? 'ALARM'
      : 'NO KEY',
  }));
}

export function adapterSlotProblems(slots: AdapterSlot[] = ADAPTER_SLOTS): string[] {
  const p: string[] = [];
  for (const s of slots) {
    if (!CONNECTION_STATUSES.includes(s.status)) p.push(`slot status ${s.protocol}`);
    if (!s.purpose || !s.hookup) p.push(`slot incomplete ${s.protocol}`);
  }
  for (const proto of ['REST', 'RPC / JSON-RPC', 'WebSocket WSS', 'GraphQL', 'SSE', 'MCP', 'Webhooks', 'gRPC', 'WebRTC']) {
    if (!slots.some((s) => s.protocol === proto)) p.push(`missing slot ${proto}`);
  }
  return p;
}
