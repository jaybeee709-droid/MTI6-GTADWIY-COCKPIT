/* MTI6 Function Connection Master registry (lane-fn-audit).
 * One master row per function/hook family: APIs, wireless,
 * sockets, RPC, HTTPS, GraphQL, SSE, webhook, auth, storage,
 * AI, maps, data, and wallet-readonly.
 *
 * Truth discipline (no probe ran for this registry):
 *  - RECORDED_LIVE_NOT_REMEASURED = a dated live measurement is
 *    on record (2026-12-16/18 gateway records); NOT re-measured
 *    here and never shortened to plain "live/connected".
 *  - KEY_STORED = a key is stored; that is NOT connected:
 *    KEY_STORED -> BACKEND_CONFIGURED -> CONNECTION_TESTED ->
 *    PROVIDER_AVAILABLE -> STAR_ROUTING_AUTHORIZED.
 *  - NOT_CONNECTED = seam/candidate/account may exist, but no
 *    measured connection is claimed. LOCAL_ONLY = on-device
 *    mechanism only, no remote leg claimed.
 *  - Netlify env NAMES only, never values. envNameState says
 *    whether the name is recorded in code or merely proposed.
 *  - Execution DISABLED, main FROZEN, money OWNER_ONLY on every
 *    row. Wallet rows are read-only observation; balances with
 *    no connection are NO_DATA, never zero.
 *  - DeepSeek is REVOKED and excluded: no row, no routing.
 * Erasable TS only, no imports, no network, no signup. */

export const FUNCTION_FAMILIES = [
  'API', 'WIRELESS', 'SOCKET', 'RPC', 'HTTPS', 'GRAPHQL', 'SSE',
  'WEBHOOK', 'AUTH', 'STORAGE', 'AI', 'MAPS', 'DATA',
  'WALLET_READONLY',
] as const;
export type FunctionFamily = (typeof FUNCTION_FAMILIES)[number];

export const CONNECTION_STATUSES = [
  'RECORDED_LIVE_NOT_REMEASURED',
  'KEY_STORED',
  'NOT_CONNECTED',
  'LOCAL_ONLY',
] as const;
export type ConnectionStatus = (typeof CONNECTION_STATUSES)[number];

export type SignupKind =
  | 'FREE_TIER_KEY'        // free signup yields a key
  | 'KEYLESS_FREE'         // free, no key
  | 'FREE_ACCOUNT'         // free account, no API key leg
  | 'OWNER_ACCOUNT_REQUIRED'
  | 'NO_SIGNUP_LOCAL'
  | 'UNKNOWN_NOT_VERIFIED';

export type EnvNameState = 'RECORDED_NAME' | 'PROPOSED_NAME_ONLY' | 'NONE';

export interface FunctionConnectionRow {
  id: string;
  family: FunctionFamily;
  name: string;
  fn: string;
  transport: string;
  status: ConnectionStatus;
  /** Named external provider, or null for a generic hook seam. */
  provider: string | null;
  evidence: string[];
  nextAction: string;
  signup: SignupKind;
  /** Netlify env var NAME only — never a value. */
  netlifyEnvName: string | null;
  envNameState: EnvNameState;
  gates: {
    execution: 'DISABLED';
    main: 'FROZEN_OWNER_ONLY';
    money: 'OWNER_ONLY_DISABLED';
  };
}

export const EXCLUDED_PROVIDERS = ['DeepSeek'] as const;

/** Exact owner-recorded provider states this registry must keep. */
export const RECORDED_PROVIDER_STATES: Record<string, ConnectionStatus> = {
  Groq: 'RECORDED_LIVE_NOT_REMEASURED',
  Finnhub: 'RECORDED_LIVE_NOT_REMEASURED',
  OpenWeather: 'RECORDED_LIVE_NOT_REMEASURED',
  CoinGecko: 'RECORDED_LIVE_NOT_REMEASURED',
  CoinMarketCap: 'RECORDED_LIVE_NOT_REMEASURED',
  'NASA FIRMS': 'RECORDED_LIVE_NOT_REMEASURED',
  'Alpha Vantage': 'RECORDED_LIVE_NOT_REMEASURED',
  'LI.FI': 'KEY_STORED',
  DexPaprika: 'KEY_STORED',
  SerpApi: 'NOT_CONNECTED',
  OpenAQ: 'KEY_STORED',
  Coinbase: 'NOT_CONNECTED',
  Uphold: 'NOT_CONNECTED',
  Tailscale: 'NOT_CONNECTED',
  Cesium: 'KEY_STORED',
  Guardian: 'KEY_STORED',
};

type In = Omit<FunctionConnectionRow, 'gates' | 'provider' | 'netlifyEnvName' | 'envNameState' | 'signup'>
  & Partial<Pick<FunctionConnectionRow, 'provider' | 'netlifyEnvName' | 'envNameState' | 'signup'>>;
const R = (i: In): FunctionConnectionRow => ({
  provider: null, netlifyEnvName: null, envNameState: 'NONE',
  signup: 'UNKNOWN_NOT_VERIFIED', ...i,
  gates: { execution: 'DISABLED', main: 'FROZEN_OWNER_ONLY', money: 'OWNER_ONLY_DISABLED' },
});
const REC = 'RECORDED_LIVE_NOT_REMEASURED' as const;
const KEY = 'KEY_STORED' as const;
const NC = 'NOT_CONNECTED' as const;
const LOC = 'LOCAL_ONLY' as const;
const FREE = 'FREE_TIER_KEY' as const;
const NAME = 'RECORDED_NAME' as const;
const PROP = 'PROPOSED_NAME_ONLY' as const;

export const FUNCTION_CONNECTION_MASTER: FunctionConnectionRow[] = [
  /* ---- API ---- */
  R({ id: 'api.gateway-proxy', family: 'API', name: 'Netlify gateway proxy', transport: 'HTTPS REST (server proxy)', status: NC,
    fn: 'Keyed provider REST through allowlisted server proxy; keys stay server-side',
    evidence: ['netlify/functions/mti6-proxy.mjs', 'src/gateway-live-tests.ts'],
    nextAction: 'Re-measure per provider before claiming any leg connected; enforce gateway auth first' }),
  R({ id: 'api.keyless-public-rest', family: 'API', name: 'Keyless public REST', transport: 'HTTPS REST', status: NC, signup: 'KEYLESS_FREE',
    fn: 'Keyless public reads (DEX search/trending/yields, public feeds)',
    evidence: ['src/live-connections.ts', 'src/connection-control-center.ts'],
    nextAction: 'Owner-tap probe per endpoint; CORS failure stays ERROR, never faked live' }),
  R({ id: 'api.provider-catalog', family: 'API', name: 'Provider catalog / seam inventory', transport: 'Local registry', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Catalog of providers, tiers and key state; presence is not a connection',
    evidence: ['src/api-registry.ts', 'src/provider-connection-truth.ts'],
    nextAction: 'Keep catalog labels derived from measured state, KEY_STORED never shown connected' }),
  R({ id: 'api.coingecko', family: 'API', name: 'CoinGecko', provider: 'CoinGecko', transport: 'HTTPS REST via gateway', status: REC,
    signup: FREE, netlifyEnvName: 'MTI6_COINGECKO_API_KEY', envNameState: NAME,
    fn: 'Crypto prices/markets observation only',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Re-measure gateway leg before relying on it; watch free Demo limit change; no trading' }),
  R({ id: 'api.coinmarketcap', family: 'API', name: 'CoinMarketCap', provider: 'CoinMarketCap', transport: 'HTTPS REST via gateway', status: REC,
    signup: FREE, netlifyEnvName: 'MTI6_CMC_API_KEY', envNameState: NAME,
    fn: 'Crypto market listings observation only',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Re-measure gateway leg; free Basic limits apply; no trading' }),
  R({ id: 'api.alpha-vantage', family: 'API', name: 'Alpha Vantage', provider: 'Alpha Vantage', transport: 'HTTPS REST via gateway', status: REC,
    signup: FREE, netlifyEnvName: 'MTI6_ALPHA_VANTAGE_API_KEY', envNameState: NAME,
    fn: 'Stocks/FX time series observation',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Re-verified through gateway 2026-12-26; re-measure sparingly before relying on it, 25/day quota' }),
  R({ id: 'api.dexpaprika', family: 'API', name: 'DexPaprika', provider: 'DexPaprika', transport: 'HTTPS REST via gateway', status: KEY,
    signup: FREE, netlifyEnvName: 'MTI6_DEXPAPRIKA_API_KEY', envNameState: NAME,
    fn: 'DEX pools/tokens observation only',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'KEY_STORED only: verify Netlify storage by name, configure backend, then measured test' }),

  /* ---- DATA ---- */
  R({ id: 'data.finnhub', family: 'DATA', name: 'Finnhub', provider: 'Finnhub', transport: 'HTTPS REST via gateway', status: REC,
    signup: FREE, netlifyEnvName: 'MTI6_FINNHUB_API_KEY', envNameState: NAME,
    fn: 'Market quotes/news observation',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Re-measure gateway leg before relying on it; no order placement' }),
  R({ id: 'data.openweather', family: 'DATA', name: 'OpenWeather', provider: 'OpenWeather', transport: 'HTTPS REST via gateway', status: REC,
    signup: FREE, netlifyEnvName: 'MTI6_OPENWEATHER_API_KEY', envNameState: NAME,
    fn: 'Weather observation for map/world layers',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Re-measure gateway leg; keep weather NO_DATA when unmeasured, never invented' }),
  R({ id: 'data.nasa-firms', family: 'DATA', name: 'NASA FIRMS', provider: 'NASA FIRMS', transport: 'HTTPS REST via gateway', status: REC,
    signup: FREE, netlifyEnvName: 'MTI6_NASA_FIRMS_MAP_KEY', envNameState: NAME,
    fn: 'Active fire detections observation',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Re-measure gateway leg before relying on it' }),
  R({ id: 'data.serpapi', family: 'DATA', name: 'SerpApi', provider: 'SerpApi', transport: 'HTTPS REST via gateway', status: NC,
    signup: FREE, netlifyEnvName: 'MTI6_SERPAPI_API_KEY', envNameState: NAME,
    fn: 'Search-results data observation',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Owner phone verification still open; then free key into Netlify by name only, backend, measured test' }),
  R({ id: 'data.openaq', family: 'DATA', name: 'OpenAQ', provider: 'OpenAQ', transport: 'HTTPS REST via gateway', status: KEY,
    signup: FREE, netlifyEnvName: 'MTI6_OPENAQ_API_KEY', envNameState: NAME,
    fn: 'Air-quality observation',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Key stored in Netlify 2026-12-24, not connected: dated openaq.locations test; do not paste a second app-box copy' }),
  R({ id: 'data.guardian', family: 'DATA', name: 'Guardian', provider: 'Guardian', transport: 'HTTPS REST via gateway', status: KEY,
    signup: FREE, netlifyEnvName: 'MTI6_GUARDIAN_API_KEY', envNameState: NAME,
    fn: 'News headlines observation',
    evidence: ['src/connection-control-center.ts'],
    nextAction: 'Key stored in Netlify 2026-12-24, not connected: dated guardian.search test; do not paste a second app-box copy' }),
  R({ id: 'data.market-feeds-keyless', family: 'DATA', name: 'Keyless market/world feeds', transport: 'HTTPS REST', status: NC, signup: 'KEYLESS_FREE',
    fn: 'Public feeds catalog (prices, yields, world data) observation',
    evidence: ['src/live-connections.ts', 'src/function-hooks-audit.ts'],
    nextAction: 'Measure each feed leg separately; unmeasured stays NOT_CONNECTED/NO_DATA' }),

  /* ---- AI ---- */
  R({ id: 'ai.groq', family: 'AI', name: 'Groq', provider: 'Groq', transport: 'HTTPS REST via gateway', status: REC,
    signup: FREE, netlifyEnvName: 'MTI6_GROQ_API_KEY', envNameState: NAME,
    fn: 'AI inference enhancing STAR; never replaces canonical truth layer',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Re-measure gateway leg; STAR routing still needs its own owner authorization' }),
  R({ id: 'ai.star-provider-routing', family: 'AI', name: 'STAR provider routing', transport: 'Server-side routing seam', status: NC,
    fn: 'Route STAR requests across free-first AI providers, provider-independent',
    evidence: ['src/provider-connection-truth.ts', 'src/provider-registry-chain-audit.ts'],
    nextAction: 'Owner authorizes routing per provider after CONNECTION_TESTED; a stored key never auto-routes' }),
  R({ id: 'ai.local-fallback', family: 'AI', name: 'Local STAR fallback', transport: 'On-device logic', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Deterministic local answers when no AI provider is connected',
    evidence: ['src/function-hooks-audit.ts'],
    nextAction: 'Keep fallback honest: label local vs provider-generated output' }),
  R({ id: 'ai.speech-seam', family: 'AI', name: 'Speech / voice AI seam', transport: 'HTTPS / WebSocket seam', status: NC,
    fn: 'Speech-to-text / text-to-speech provider seam',
    evidence: ['src/hooks-complete-c.ts'],
    nextAction: 'Pick free-tier provider, key to Netlify by name only, measured test; no recording upload without owner tap' }),

  /* ---- MAPS ---- */
  R({ id: 'maps.openstreetmap', family: 'MAPS', name: 'OpenStreetMap seam', transport: 'HTTPS tiles/geocode seam', status: NC, signup: 'KEYLESS_FREE',
    fn: 'Base map tiles and place lookup observation',
    evidence: ['src/openstreetmap-seam.ts'],
    nextAction: 'Measure tile/geocode legs in preview; respect usage policy, no bulk scraping' }),
  R({ id: 'maps.cesium', family: 'MAPS', name: 'Cesium', provider: 'Cesium', transport: 'HTTPS 3D tiles / ion token', status: KEY,
    signup: FREE, netlifyEnvName: 'MTI6_CESIUM_ION_TOKEN', envNameState: NAME,
    fn: '3D globe/terrain rendering',
    evidence: ['src/cesium-viewer.ts'],
    nextAction: 'Token stored in Netlify 2026-12-24 (preview-restricted), not connected: dated preview ULTRA load test' }),
  R({ id: 'maps.locationiq', family: 'MAPS', name: 'LocationIQ geocode', transport: 'HTTPS REST via gateway', status: NC,
    signup: FREE, netlifyEnvName: 'MTI6_LOCATIONIQ_KEY', envNameState: NAME,
    fn: 'Geocoding observation',
    evidence: ['src/connection-control-center.ts'],
    nextAction: 'Recorded token was revoked: create fresh token, Netlify name only, measured test; never reuse revoked token' }),
  R({ id: 'maps.world-layers', family: 'MAPS', name: 'World Map data layers', transport: 'Local layer registry', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Layer toggles/labels over World Map; layer presence is not live data',
    evidence: ['src/function-hooks-audit.ts'],
    nextAction: 'Each layer shows its own provider status; unconnected layers show NO_DATA' }),

  /* ---- WIRELESS ---- */
  R({ id: 'wireless.tailscale', family: 'WIRELESS', name: 'Tailscale', provider: 'Tailscale', transport: 'WireGuard mesh VPN', status: NC,
    signup: 'FREE_ACCOUNT', netlifyEnvName: 'MTI6_TAILSCALE_AUTH_KEY', envNameState: PROP,
    fn: 'Private reach to owner devices (phone/laptop later)',
    evidence: ['src/wireless-tailscale-adoption.ts', 'src/hooks-complete-b.ts'],
    nextAction: 'Owner joins devices on free plan; measure tailnet reach before claiming connected; no key in chat' }),
  R({ id: 'wireless.online-state', family: 'WIRELESS', name: 'Online/offline state', transport: 'navigator.onLine / NetworkInformation', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Device connectivity state for honest offline labels',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    nextAction: 'Keep LOCAL_ONLY; online flag never proves a provider is reachable' }),
  R({ id: 'wireless.geolocation', family: 'WIRELESS', name: 'Device geolocation', transport: 'Geolocation API (owner tap)', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'One-shot position read; no watch/background tracking by design',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    nextAction: 'Permission per device; position never uploaded without owner direction' }),
  R({ id: 'wireless.bluetooth-nfc-usb', family: 'WIRELESS', name: 'Bluetooth / NFC / USB / Serial', transport: 'Web Bluetooth, NDEFReader, WebUSB, WebSerial', status: NC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Nearby-device chooser seams; selected is not connected',
    evidence: ['src/hooks-lane-b-wireless.ts', 'src/hooks-complete-b.ts'],
    nextAction: 'Connect/open/write stay refused until owner ruling plus per-device measured test' }),
  R({ id: 'wireless.wifi-scan', family: 'WIRELESS', name: 'Wi-Fi scan / house internet check', transport: 'No browser API', status: NC, signup: 'OWNER_ACCOUNT_REQUIRED',
    fn: 'Wi-Fi network scan is not available to a PWA; house internet state lives in provider account',
    evidence: ['src/hooks-lane-b-wireless.ts'],
    nextAction: 'Check house internet inside owner provider account; never claim scan results from the PWA' }),

  /* ---- SOCKET ---- */
  R({ id: 'socket.public-ws', family: 'SOCKET', name: 'Public market WebSockets', transport: 'WSS (owner-tap connect)', status: NC, signup: 'KEYLESS_FREE',
    fn: 'Public trade/ticker streams observation',
    evidence: ['src/live-connections.ts', 'src/hooks-lane-a-backoff.ts'],
    nextAction: 'LIVE only after a real timestamped message; until then NOT_CONNECTED' }),
  R({ id: 'socket.ws-relay', family: 'SOCKET', name: 'Server WebSocket relay', transport: 'WSS relay seam', status: NC,
    netlifyEnvName: 'MTI6_WS_RELAY_TOKEN', envNameState: NAME,
    fn: 'Relay for keyed/authenticated streams so keys stay server-side',
    evidence: ['src/hooks-complete-a.ts'],
    nextAction: 'Deploy and measure relay leg; token name only, value server-side' }),
  R({ id: 'socket.socketio-mqtt-grpc', family: 'SOCKET', name: 'Socket.IO / MQTT / gRPC-web', transport: 'Injected-transport client seam', status: NC,
    fn: 'Alternative realtime transports',
    evidence: ['src/hooks-lane-a-socket-seams.ts', 'src/hooks-complete-a.ts'],
    nextAction: 'Configure a real broker/endpoint and measure; no library/broker is connected today' }),
  R({ id: 'socket.reconnect-backoff', family: 'SOCKET', name: 'Reconnect / backoff', transport: 'Local timer logic', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Exponential backoff and heartbeat bookkeeping for socket seams',
    evidence: ['src/hooks-lane-a-backoff.ts'],
    nextAction: 'Keep local; backoff state never presented as a live stream' }),

  /* ---- RPC ---- */
  R({ id: 'rpc.evm-read', family: 'RPC', name: 'EVM JSON-RPC read', transport: 'JSON-RPC HTTPS via gateway', status: NC,
    fn: 'Read-only chain observation (balances of public addresses, contract reads)',
    evidence: ['netlify/functions/mti6-proxy-rpc.mjs', 'src/wallet-rpc-expansion.ts'],
    nextAction: 'Measure read leg per chain; send/sign methods stay banned, execution DISABLED' }),
  R({ id: 'rpc.solana-read', family: 'RPC', name: 'Solana RPC read', transport: 'JSON-RPC HTTPS via gateway', status: NC,
    fn: 'Read-only Solana observation',
    evidence: ['src/wallet-rpc-expansion.ts', 'src/gateway-live-tests.ts'],
    nextAction: 'Measure keyed leg separately from any keyless fallback; read-only only' }),
  R({ id: 'rpc.federation-failover', family: 'RPC', name: 'RPC federation / failover', transport: 'Endpoint pool seam', status: NC, signup: 'KEYLESS_FREE',
    fn: 'Health-scored read-only endpoint failover',
    evidence: ['src/hooks-lane-c-rpc-federation.ts'],
    nextAction: 'Measure each endpoint; failover never switches to a write path' }),
  R({ id: 'rpc.sign-send', family: 'RPC', name: 'Transaction sign/send', transport: 'JSON-RPC write methods', status: NC, signup: 'OWNER_ACCOUNT_REQUIRED',
    fn: 'Signing/sending transactions — absent by design',
    evidence: ['src/master-wallet-stack.ts'],
    nextAction: 'Owner ruling required before any build; canExecute stays false, money OWNER_ONLY' }),

  /* ---- HTTPS ---- */
  R({ id: 'https.fetch-client', family: 'HTTPS', name: 'Browser fetch client', transport: 'fetch + AbortController', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Timeout/abort fetch wrapper used by seams',
    evidence: ['src/hooks-lane-c-https-fetch.ts'],
    nextAction: 'Migrate callers gradually; client presence proves no endpoint reachable' }),
  R({ id: 'https.server-proxy-fetch', family: 'HTTPS', name: 'Server proxy fetch', transport: 'Netlify function fetch', status: NC,
    fn: 'Server-side HTTPS so provider keys never reach the browser',
    evidence: ['netlify/functions/mti6-proxy.mjs'],
    nextAction: 'Per-leg measured tests; enforce gateway auth before widening allowlist' }),
  R({ id: 'https.doh-dns', family: 'HTTPS', name: 'DNS-over-HTTPS', transport: 'DoH JSON', status: NC, signup: 'KEYLESS_FREE',
    fn: 'DNS lookup observation',
    evidence: ['src/gateway-live-tests.ts'],
    nextAction: 'Re-measure before relying on it; lookup only, no record changes' }),
  R({ id: 'https.cert-pinning', family: 'HTTPS', name: 'Cert pinning / mTLS', transport: 'TLS client certificates', status: NC,
    fn: 'TLS pinning — not available to a PWA',
    evidence: ['src/hooks-complete-c.ts'],
    nextAction: 'Honest record only; revisit only with a native shell and owner ruling' }),

  /* ---- GRAPHQL ---- */
  R({ id: 'graphql.query-client', family: 'GRAPHQL', name: 'GraphQL query client', transport: 'HTTPS POST query', status: NC,
    fn: 'Read-only GraphQL queries (indexers/subgraphs observation)',
    evidence: ['src/hooks-lane-a-graphql.ts'],
    nextAction: 'Measure a named endpoint; queries only until separately ruled' }),
  R({ id: 'graphql.mutations', family: 'GRAPHQL', name: 'GraphQL mutations', transport: 'HTTPS POST mutation', status: NC,
    fn: 'GraphQL writes — refused by the client seam',
    evidence: ['src/hooks-lane-a-graphql.ts'],
    nextAction: 'Owner ruling plus auth design before any mutation path exists' }),
  R({ id: 'graphql.subscriptions', family: 'GRAPHQL', name: 'GraphQL subscriptions', transport: 'WSS subscription seam', status: NC,
    fn: 'Realtime GraphQL subscription observation',
    evidence: ['src/hooks-lane-a-graphql.ts', 'src/hooks-lane-a-socket-seams.ts'],
    nextAction: 'Measure endpoint handshake and first message before claiming a stream' }),

  /* ---- SSE ---- */
  R({ id: 'sse.client', family: 'SSE', name: 'Server-Sent Events client', transport: 'EventSource', status: NC, signup: 'KEYLESS_FREE',
    fn: 'One-way server event stream observation (owner tap)',
    evidence: ['src/hooks-lane-a-sse.ts'],
    nextAction: 'Measure a named stream end-to-end; no message, no LIVE label' }),
  R({ id: 'sse.reconnect', family: 'SSE', name: 'SSE reconnect / last-event-id', transport: 'Local resume logic', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Resume bookkeeping for SSE seams',
    evidence: ['src/hooks-lane-a-sse.ts', 'src/hooks-lane-a-backoff.ts'],
    nextAction: 'Keep local; resume state is not stream health' }),

  /* ---- WEBHOOK ---- */
  R({ id: 'webhook.inbound', family: 'WEBHOOK', name: 'Inbound webhook receiver', transport: 'HTTPS POST receiver seam', status: NC,
    fn: 'Receive provider events with signature + replay guard',
    evidence: ['src/hooks-lane-c-webhook-guard.ts', 'src/hooks-complete-a.ts'],
    nextAction: 'Mount route, place server secret by name only, measure a signed test event' }),
  R({ id: 'webhook.outbound', family: 'WEBHOOK', name: 'Outbound webhook sender', transport: 'HTTPS POST sender seam', status: NC,
    fn: 'Send owner-approved event notifications',
    evidence: ['src/hooks-complete-a.ts'],
    nextAction: 'Owner ruling on destinations/payloads first; no silent external sends' }),
  R({ id: 'webhook.signature-guard', family: 'WEBHOOK', name: 'Signature / replay guard', transport: 'Local HMAC verify logic', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Verify webhook signatures and reject replays',
    evidence: ['src/hooks-lane-c-webhook-guard.ts'],
    nextAction: 'Keep local; guard presence proves no sender is connected' }),

  /* ---- AUTH ---- */
  R({ id: 'auth.app-lock', family: 'AUTH', name: 'App lock', transport: 'Local PIN/password gate', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    netlifyEnvName: 'MTI6_APP_LOCK_HASH', envNameState: NAME,
    fn: 'Local cockpit unlock gate; hash name only, never the value',
    evidence: ['src/hooks-lane-b-auth.ts'],
    nextAction: 'Owner keep-or-stand-down ruling stays open; never log or display the secret' }),
  R({ id: 'auth.gateway-enforcement', family: 'AUTH', name: 'Gateway auth enforcement', transport: 'Server auth check seam', status: NC,
    netlifyEnvName: 'MTI6_GATEWAY_AUTH_MODE', envNameState: NAME,
    fn: 'Require owner auth before gateway proxy legs answer',
    evidence: ['netlify/functions/mti6-proxy.mjs', 'src/hooks-lane-b-auth.ts'],
    nextAction: 'Enforce and measure rejection of unauthenticated calls before widening provider legs' }),
  R({ id: 'auth.oauth-oidc', family: 'AUTH', name: 'OAuth / OIDC sign-in', transport: 'Authorization-code seam', status: NC,
    fn: 'Third-party account sign-in for provider legs',
    evidence: ['src/hooks-lane-b-auth.ts', 'src/hooks-complete-b.ts'],
    nextAction: 'Per-provider owner sign-in only; tokens server-side by name, never in chat or repo' }),
  R({ id: 'auth.passkey', family: 'AUTH', name: 'Passkey / WebAuthn', transport: 'WebAuthn seam', status: NC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Device passkey unlock/approval',
    evidence: ['src/hooks-complete-b.ts'],
    nextAction: 'Owner device enrollment plus measured ceremony; approval never moves money by itself' }),
  R({ id: 'auth.api-key-injection', family: 'AUTH', name: 'API-key header injection', transport: 'Server-side header seam', status: NC,
    fn: 'Attach provider keys server-side from Netlify env names',
    evidence: ['netlify/functions/mti6-proxy.mjs'],
    nextAction: 'Audit every leg reads its recorded env name; values never reach browser, chat, or repo' }),

  /* ---- STORAGE ---- */
  R({ id: 'storage.local-indexeddb', family: 'STORAGE', name: 'Local storage / IndexedDB', transport: 'On-device store', status: LOC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Local-first cockpit state persistence',
    evidence: ['src/hooks-lane-b-storage.ts'],
    nextAction: 'IndexedDB migration stays owner-gated; session-only fallback stays labelled' }),
  R({ id: 'storage.netlify-blobs', family: 'STORAGE', name: 'Netlify Blobs', transport: 'Server blob store seam', status: NC, signup: 'FREE_ACCOUNT',
    fn: 'Server-side blob persistence for owner data',
    evidence: ['src/hooks-lane-b-storage.ts', 'src/hooks-complete-b.ts'],
    nextAction: 'Measure write/read/delete round-trip in preview before claiming sync' }),
  R({ id: 'storage.cloud-sync', family: 'STORAGE', name: 'Cloud sync / backup legs', transport: 'Drive/OneDrive/email records', status: NC, signup: 'OWNER_ACCOUNT_REQUIRED',
    fn: 'Preservation copies: exact code to Drive/OneDrive, records by email',
    evidence: ['src/hooks-complete-b.ts'],
    nextAction: 'Name each leg done/not-done per save; never claim everywhere until every leg verified' }),
  R({ id: 'storage.secure-vault-ref', family: 'STORAGE', name: 'Secure Vault references', transport: 'Vault reference seam', status: NC,
    fn: 'Reference stored logins/keys without exposing values',
    evidence: ['src/hooks-lane-b-auth.ts'],
    nextAction: 'Values stay in vault/Netlify encrypted fields only; registry holds names, never values' }),

  /* ---- WALLET_READONLY ---- */
  R({ id: 'wallet.watch-only-address', family: 'WALLET_READONLY', name: 'Public-address watch-only', transport: 'RPC/REST balance observation', status: NC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Watch a public address read-only; no address is recorded yet, balance is NO_DATA',
    evidence: ['src/master-wallet-stack.ts', 'src/wallet-api-key-seams.ts'],
    nextAction: 'Owner supplies public address only (never seed/private key), then measured read; EXECUTE stays disabled' }),
  R({ id: 'wallet.coinbase', family: 'WALLET_READONLY', name: 'Coinbase', provider: 'Coinbase', transport: 'HTTPS REST via gateway (view-only)', status: NC,
    signup: 'OWNER_ACCOUNT_REQUIRED', netlifyEnvName: 'MTI6_COINBASE_API_KEY', envNameState: NAME,
    fn: 'Exchange account/balance observation, view-only scope',
    evidence: ['src/wallet-api-key-seams.ts'],
    nextAction: 'Account existence unverified: owner confirms, view-only key to Netlify by name only, measured read; no trading' }),
  R({ id: 'wallet.uphold', family: 'WALLET_READONLY', name: 'Uphold', provider: 'Uphold', transport: 'HTTPS REST via gateway (view-only)', status: NC,
    signup: 'OWNER_ACCOUNT_REQUIRED', netlifyEnvName: 'MTI6_UPHOLD_API_KEY', envNameState: PROP,
    fn: 'Account/balance observation, view-only scope',
    evidence: ['src/wallet-api-key-seams.ts'],
    nextAction: 'Owner account step first, view-only key to Netlify by name only, measured read; no transfers' }),
  R({ id: 'wallet.lifi', family: 'WALLET_READONLY', name: 'LI.FI', provider: 'LI.FI', transport: 'HTTPS REST via gateway (quote observation)', status: KEY,
    signup: FREE, netlifyEnvName: 'MTI6_LIFI_API_KEY', envNameState: NAME,
    fn: 'Bridge/swap route quotes observation only — never execution',
    evidence: ['src/gateway-live-tests.ts', 'src/wallet-api-key-seams.ts'],
    nextAction: 'KEY_STORED only: backend leg plus measured quote test; any DEX/execution flip needs owner ruling' }),
  R({ id: 'wallet.walletconnect-read', family: 'WALLET_READONLY', name: 'WalletConnect read session', transport: 'WalletConnect relay seam', status: NC,
    netlifyEnvName: 'MTI6_REOWN_PROJECT_ID', envNameState: NAME,
    fn: 'Read account/chain from an owner-approved wallet session',
    evidence: ['src/reown-walletconnect.ts'],
    nextAction: 'Owner-approved session plus measured read; signing requests stay refused' }),
  R({ id: 'wallet.injected-read', family: 'WALLET_READONLY', name: 'Injected wallet read', transport: 'EIP-1193 provider seam', status: NC, signup: 'NO_SIGNUP_LOCAL',
    fn: 'Detect/read injected wallet account and chain',
    evidence: ['src/injected-wallets.ts'],
    nextAction: 'Owner tap to connect for read; send/sign methods stay banned' }),
];

/** Execution is disabled at the master level, unconditionally. */
export function functionConnectionCanExecute(): false {
  return false;
}

export interface FunctionConnectionCounts {
  total: number;
  byFamily: Record<FunctionFamily, number>;
  byStatus: Record<ConnectionStatus, number>;
  recordedLiveNotRemeasured: number;
  keyStoredNotConnected: number;
  notConnected: number;
  localOnly: number;
  namedProviders: number;
  gatedExecutionDisabled: number;
  gatedMainFrozen: number;
  gatedMoneyOwnerOnly: number;
}

/** All counts derived from the rows — no literal census. */
export function functionConnectionCounts(
  rows: FunctionConnectionRow[] = FUNCTION_CONNECTION_MASTER,
): FunctionConnectionCounts {
  const byFamily = Object.fromEntries(FUNCTION_FAMILIES.map((f) => [f, 0])) as Record<FunctionFamily, number>;
  const byStatus = Object.fromEntries(CONNECTION_STATUSES.map((s) => [s, 0])) as Record<ConnectionStatus, number>;
  for (const r of rows) { byFamily[r.family] += 1; byStatus[r.status] += 1; }
  return {
    total: rows.length,
    byFamily,
    byStatus,
    recordedLiveNotRemeasured: byStatus.RECORDED_LIVE_NOT_REMEASURED,
    keyStoredNotConnected: byStatus.KEY_STORED,
    notConnected: byStatus.NOT_CONNECTED,
    localOnly: byStatus.LOCAL_ONLY,
    namedProviders: rows.filter((r) => r.provider !== null).length,
    gatedExecutionDisabled: rows.filter((r) => r.gates.execution === 'DISABLED').length,
    gatedMainFrozen: rows.filter((r) => r.gates.main === 'FROZEN_OWNER_ONLY').length,
    gatedMoneyOwnerOnly: rows.filter((r) => r.gates.money === 'OWNER_ONLY_DISABLED').length,
  };
}

/** Structural + truth validator. Returns error strings; [] = valid. */
export function validateFunctionConnectionMaster(
  rows: FunctionConnectionRow[] = FUNCTION_CONNECTION_MASTER,
): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const r of rows) {
    if (ids.has(r.id)) errors.push(`duplicate id: ${r.id}`);
    ids.add(r.id);
    if (!FUNCTION_FAMILIES.includes(r.family)) errors.push(`${r.id}: unknown family ${r.family}`);
    if (!CONNECTION_STATUSES.includes(r.status)) errors.push(`${r.id}: unknown status ${r.status}`);
    if (!r.name.trim() || !r.fn.trim() || !r.transport.trim()) errors.push(`${r.id}: empty name/fn/transport`);
    if (!r.nextAction.trim()) errors.push(`${r.id}: missing nextAction`);
    if (r.evidence.length === 0) errors.push(`${r.id}: missing evidence`);
    if (r.gates.execution !== 'DISABLED') errors.push(`${r.id}: execution not DISABLED`);
    if (r.gates.main !== 'FROZEN_OWNER_ONLY') errors.push(`${r.id}: main not FROZEN_OWNER_ONLY`);
    if (r.gates.money !== 'OWNER_ONLY_DISABLED') errors.push(`${r.id}: money not OWNER_ONLY_DISABLED`);
    if (r.netlifyEnvName !== null && !/^[A-Z][A-Z0-9_]*$/.test(r.netlifyEnvName)) {
      errors.push(`${r.id}: netlifyEnvName is not a bare env NAME`);
    }
    if ((r.netlifyEnvName === null) !== (r.envNameState === 'NONE')) {
      errors.push(`${r.id}: envNameState inconsistent with netlifyEnvName`);
    }
    const blob = JSON.stringify(r);
    for (const excluded of EXCLUDED_PROVIDERS) {
      if (new RegExp(excluded, 'i').test(blob)) errors.push(`${r.id}: excluded provider present`);
    }
    if (/(sk-[A-Za-z0-9]|ghp_[A-Za-z0-9]|AKIA[A-Z0-9]|-----BEGIN)/.test(blob)) {
      errors.push(`${r.id}: secret-shaped value present`);
    }
  }
  for (const f of FUNCTION_FAMILIES) {
    if (!rows.some((r) => r.family === f)) errors.push(`family has no rows: ${f}`);
  }
  for (const [provider, status] of Object.entries(RECORDED_PROVIDER_STATES)) {
    const matches = rows.filter((r) => r.provider === provider);
    if (matches.length !== 1) errors.push(`provider ${provider}: expected exactly 1 row, found ${matches.length}`);
    else if (matches[0].status !== status) {
      errors.push(`provider ${provider}: status ${matches[0].status} != recorded ${status}`);
    }
  }
  const counts = functionConnectionCounts(rows);
  const familySum = Object.values(counts.byFamily).reduce((a, b) => a + b, 0);
  const statusSum = Object.values(counts.byStatus).reduce((a, b) => a + b, 0);
  if (familySum !== counts.total) errors.push('byFamily does not sum to total');
  if (statusSum !== counts.total) errors.push('byStatus does not sum to total');
  return errors;
}
