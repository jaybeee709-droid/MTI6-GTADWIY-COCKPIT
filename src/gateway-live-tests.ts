/* MTI6 Gateway live-test wiring (2026-12-16, lane GATEWAY).
 *
 * ONE test plan per provider behind (or queued for) the MTI6
 * gateway: the REAL gateway action verified in
 * netlify/functions/mti6-proxy.mjs (allowlist + switch) and
 * src/live-data-keyed-seams.ts, a safe read-only probe payload,
 * the expected ok shape, and the quota caution. Env NAMES only —
 * never a value, never a partial value. This module makes NO
 * network call and runs NO probe; it is the plan plus the pure
 * classifier a probe result must pass before any state moves.
 *
 * State ladder (no skipping, no silent promotion):
 *   NOT_CONNECTED -> KEY_STORED -> BACKEND_CONFIGURED ->
 *   CONNECTION_TESTED -> PROVIDER_AVAILABLE -> LIVE_VERIFIED
 * KEY STORED is not connected. LIVE_VERIFIED is refused unless a
 * probe was actually measured ok, the ok shape matched, the
 * serving source was THIS provider (fallbacks never prove the
 * keyed leg), and the probe carries a valid date.
 *
 * Recorded states 2026-12-16: CoinGecko LIVE_VERIFIED; CMC,
 * NASA FIRMS, Solana public RPC, currency (Frankfurter), DNS
 * (Cloudflare DoH) and RPC federation live; Alchemy, Etherscan,
 * Helius, Geoapify, Windy, Twitch, Transitland, Gemini, Reown
 * and STAR/OpenRouter configured but untested; LocationIQ token
 * validity UNVERIFIED (earlier tokens revoked 2026-12-11, never
 * reuse a revoked token); LI.FI, OpenAQ, Relay, Groq and the
 * rest of the free-signup queue NOT_CONNECTED.
 *
 * Wave-2 measured truth 2026-12-18 (truth refresh, wave 3):
 * Groq, Finnhub and OpenWeather LIVE via gateway; CoinGecko,
 * CoinMarketCap, NASA FIRMS, Geoapify, Frankfurter, Cloudflare
 * DoH, Twitch, Transitland, Windy and the Solana RPC fallback
 * LIVE (re-measured where already live). LI.FI UNMEASURED:
 * key presence true, quote answered 502 twice — configured,
 * not live, not NOT_CONNECTED. Helius, LocationIQ, Alchemy and
 * Etherscan UNMEASURED keyed (a keyless fallback answered; the
 * keyed leg is still unproven). Alpha Vantage, DexPaprika,
 * OpenAQ, SerpApi and Relay NOT_CONNECTED (Alpha env fix is
 * happening separately; NOT_CONNECTED until measured, not
 * claimed fixed). GitHub repoIntel, GDACS, adsb.lol, NYCDOT
 * and Utah cameras also measured LIVE 2026-12-18 and Coinbase
 * NOT_CONNECTED, but they have no entry in this registry yet —
 * adding entries is an integrator decision (counts below are
 * derived and change with the promotions: 14 live / 7
 * configured-untested / 1 validity-unverified / 6 not-connected
 * of 28). Gemini, Reown, STAR/OpenRouter, RPC federation and
 * Socket were not in the 2026-12-18 measured list; their
 * labels are unchanged, not re-verified.
 * Execution DISABLED everywhere; quote legs stay quote-only.
 * DeepSeek is revoked and absent from every entry. */

export type GatewayRecordedState =
  | 'LIVE_VERIFIED'        // dated measured ok probe on record
  | 'CONFIGURED_UNTESTED'  // key/ID stored, value never probed
  | 'VALIDITY_UNVERIFIED'  // stored, but may be dead (revocations)
  | 'NOT_CONNECTED';       // no key/account/wiring yet

export const GATEWAY_STATE_LADDER = [
  'NOT_CONNECTED', 'KEY_STORED', 'BACKEND_CONFIGURED',
  'CONNECTION_TESTED', 'PROVIDER_AVAILABLE', 'LIVE_VERIFIED',
] as const;
export type GatewayLadderStage = (typeof GATEWAY_STATE_LADDER)[number];

export interface GatewayLiveTest {
  id: string;
  provider: string;
  /** Exact Netlify env NAME(s); empty = keyless. Never a value. */
  envNames: string[];
  recordedState: GatewayRecordedState;
  ladderStage: GatewayLadderStage;
  /** Real allowlisted gateway action, or null when no gateway
   *  leg exists yet (client-only or not wired) — never invented. */
  gatewayAction: string | null;
  /** Safe read-only probe payload shape (smallest useful read). */
  safePayload: string;
  /** What a measured ok must look like before LIVE is allowed. */
  expectedOkShape: string;
  /** Serving source/provider value that proves THIS leg; null
   *  when the action has only one possible server. A fallback
   *  source answering never promotes the keyed provider. */
  expectedSource: string | null;
  quotaCaution: string;
  /** Date of the recorded live probe; null unless LIVE_VERIFIED. */
  lastProbeDate: string | null;
  note: string;
  execution: 'DISABLED';
}

type Input = Omit<GatewayLiveTest, 'execution' | 'lastProbeDate' | 'expectedSource'>
  & Partial<Pick<GatewayLiveTest, 'lastProbeDate' | 'expectedSource'>>;

const T = (i: Input): GatewayLiveTest => ({
  lastProbeDate: null, expectedSource: null, ...i, execution: 'DISABLED',
});

const LIVE = '2026-12-16';
const LIVE2 = '2026-12-18'; // wave-2 measured truth

export const GATEWAY_LIVE_TESTS: GatewayLiveTest[] = [
  /* ---- live, dated probe on record ---- */
  T({ id: 'coingecko', provider: 'CoinGecko',
    envNames: ['MTI6_COINGECKO_API_KEY', 'COINGECKO_API_KEY'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'crypto.simplePrice',
    safePayload: "{ ids: ['bitcoin'] }",
    expectedOkShape: 'ok:true, data.keyed true, data.prices.bitcoin.usd a finite number',
    quotaCaution: 'Demo plan credits (10,000/month recorded); one id per probe, never loop. No keyless fallback exists.',
    lastProbeDate: LIVE2,
    note: 'Proxy reads MTI6_COINGECKO_API_KEY first, falls back to COINGECKO_API_KEY server-side. Keyed BTC/ETH prices returned 2026-12-16; re-measured LIVE 2026-12-18.' }),
  T({ id: 'coinmarketcap', provider: 'CoinMarketCap',
    envNames: ['MTI6_CMC_API_KEY'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'cmc.keyInfo',
    safePayload: '{} (verify leg: plan + usage counters)',
    expectedOkShape: 'ok:true, data.configured true, data.plan.name/usage counters as reported (null = UNKNOWN)',
    quotaCaution: 'Free Basic: 15,000 credits/month, 50/min recorded; credits are not calls — probe once, read creditCount.',
    lastProbeDate: LIVE2,
    note: 'Verified live 2026-12-16 on free Basic; re-measured LIVE 2026-12-18. cmc.quotesLatest { symbols: [\'BTC\'] } is the data-shape probe.' }),
  T({ id: 'nasa-firms', provider: 'NASA FIRMS',
    envNames: ['MTI6_NASA_FIRMS_MAP_KEY'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'nasa.firmsArea',
    safePayload: "{ west: -75, south: 40, east: -74, north: 41, dayRange: 1, source: 'VIIRS_SNPP_NRT' }",
    expectedOkShape: 'ok:true, data.detections a number (measured 0 is valid), data.satellites an array',
    quotaCaution: 'Small bbox + dayRange 1 only; MAP_KEY rides the upstream URL path server-side, never logged or echoed.',
    lastProbeDate: LIVE2,
    note: 'Key moved email-to-Netlify 2026-12-16 (secret-bearing email, never quote it); re-measured LIVE 2026-12-18. Re-probe after any deploy that changes env, since a stored key is live only once the deployed function reads it.' }),
  T({ id: 'solana-public-rpc', provider: 'Solana public RPC (keyless)',
    envNames: [],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'solana.networkStatus',
    safePayload: '{} (no params)',
    expectedOkShape: "ok:true, data.source 'solana-public-rpc', data.keyed false, data.slot an integer >= 0",
    expectedSource: 'solana-public-rpc',
    quotaCaution: 'Keyless public RPC is rate-limited; network status is cached 15s server-side. Do not loop.',
    lastProbeDate: LIVE2,
    note: 'Solana RPC fallback re-measured LIVE 2026-12-18. This proves the keyless Solana leg only; it proves nothing about the Helius key (separate entry).' }),
  T({ id: 'frankfurter-fx', provider: 'Frankfurter currency (keyless)',
    envNames: [],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'fx.rates',
    safePayload: "{ base: 'USD', symbols: ['EUR'] }",
    expectedOkShape: "ok:true, data.state 'REFERENCE', data.rates.EUR a number > 0, data.date present",
    quotaCaution: 'ECB daily reference, cached 1h server-side; one symbol per probe. Not a tradable quote.',
    lastProbeDate: LIVE2,
    note: 'Currency leg live 2026-12-16; re-measured LIVE 2026-12-18. Unsupported currency answers NO_DATA, never an approximated rate.' }),
  T({ id: 'cloudflare-dns', provider: 'Cloudflare DNS-over-HTTPS (keyless)',
    envNames: [],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'dns.lookup',
    safePayload: "{ name: 'example.com', type: 'A' }",
    expectedOkShape: 'ok:true, data.Status 0, data.Answer an array (empty is answered, not invented)',
    quotaCaution: 'Fixed upstream, hostname/type allowlisted; one lookup per probe. Identity evidence, never verification.',
    lastProbeDate: LIVE2,
    note: 'DNS leg live 2026-12-16; re-measured LIVE 2026-12-18.' }),
  T({ id: 'rpc-federation', provider: 'RPC federation (keyless probes)',
    envNames: [],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'rpc.federation',
    safePayload: "{ tier: 'TIER_1_CORE' } (narrowest tier; {} probes every endpoint)",
    expectedOkShape: 'ok:true, data.rows array with per-endpoint state, data.live a measured count, data.cached boolean',
    quotaCaution: 'One call fans out to many public endpoints (cached 60s); probe one tier, never loop, respect UNREACHABLE = UNKNOWN.',
    lastProbeDate: LIVE,
    note: 'Federation live 2026-12-16. Keyed/private endpoints are NOT_CONNECTED rows, never probed from the client.' }),

  /* ---- configured 2026-12-16; Geoapify/Windy/Twitch/Transitland
   * measured LIVE 2026-12-18, the rest still untested ---- */
  T({ id: 'alchemy', provider: 'Alchemy',
    envNames: ['ALCHEMY_API_KEY'],
    recordedState: 'CONFIGURED_UNTESTED', ladderStage: 'BACKEND_CONFIGURED',
    gatewayAction: 'onchain.nativeBalance',
    safePayload: "{ address: '0x0000000000000000000000000000000000000000', network: 'base' } (public address only)",
    expectedOkShape: "ok:true, data.source 'alchemy', data.keyed true, data.wei a digit string, data.readOnly true",
    expectedSource: 'alchemy',
    quotaCaution: 'Read-only eth_getBalance; result cached 60s per address/network, so a cached ok is not a fresh key proof.',
    note: 'UNMEASURED keyed 2026-12-18: a keyless fallback answered, the Alchemy leg is unproven. An ok served by Etherscan or a public RPC fallback does not prove this key.' }),
  T({ id: 'etherscan', provider: 'Etherscan',
    envNames: ['ETHERSCAN_API_KEY'],
    recordedState: 'CONFIGURED_UNTESTED', ladderStage: 'BACKEND_CONFIGURED',
    gatewayAction: 'onchain.nativeBalance',
    safePayload: "{ address: '0x0000000000000000000000000000000000000000', network: 'base' } (public address only)",
    expectedOkShape: "ok:true, data.source 'etherscan', data.keyed true, data.wei a digit string",
    expectedSource: 'etherscan',
    quotaCaution: 'Fallback leg: only reached when Alchemy is absent or fails — the payload cannot force it. Never disable Alchemy just to probe.',
    note: 'UNMEASURED keyed 2026-12-18 (keyless fallback answered). Stays CONFIGURED_UNTESTED until an etherscan-sourced ok is actually observed.' }),
  T({ id: 'helius', provider: 'Helius',
    envNames: ['MTI6_HELIUS_API_KEY'],
    recordedState: 'CONFIGURED_UNTESTED', ladderStage: 'BACKEND_CONFIGURED',
    gatewayAction: 'solana.networkStatus',
    safePayload: '{} (no params)',
    expectedOkShape: "ok:true, data.source 'helius', data.keyed true, data.slot an integer >= 0",
    expectedSource: 'helius',
    quotaCaution: 'Free plan recorded 1M credits/month, 10 req/s; networkStatus is three reads on one endpoint, cached 15s.',
    note: 'UNMEASURED keyed 2026-12-18: the Solana RPC fallback answered, the Helius leg is unproven. A solana-public-rpc-sourced ok proves the keyless leg, not this key.' }),
  T({ id: 'geoapify', provider: 'Geoapify',
    envNames: ['MTI6_GEOAPIFY_KEY'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'geo.geocode',
    safePayload: "{ q: 'New York' }",
    expectedOkShape: "ok:true, data.provider 'geoapify', data.results[0] with numeric lat/lon",
    expectedSource: 'geoapify',
    quotaCaution: 'One short query per probe; free-tier credits are finite and exact remaining quota is UNKNOWN until probed.',
    lastProbeDate: LIVE2,
    note: 'Measured LIVE via gateway 2026-12-18. Geoapify is tried first in the geocode chain; provider field names who actually answered.' }),
  T({ id: 'windy', provider: 'Windy',
    envNames: ['MTI6_WINDY_API_KEY'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'cameras.windy',
    safePayload: '{ lat: 40.71, lon: -74.01, radiusKm: 10, limit: 1 }',
    expectedOkShape: 'ok:true, data.webcams an array, data.imageValidityMinutes 10',
    quotaCaution: 'limit 1, small radius; free-tier image URLs expire in ~10 minutes — never cache or republish them.',
    lastProbeDate: LIVE2,
    note: 'Measured LIVE via gateway 2026-12-18. Empty webcams array with ok:true still proves the key was accepted; shape match is the runner\u2019s call.' }),
  T({ id: 'twitch', provider: 'Twitch',
    envNames: ['MTI6_TWITCH_CLIENT_ID', 'MTI6_TWITCH_CLIENT_SECRET'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'streams.twitch',
    safePayload: "{ channels: ['jinnytty'] } (recorded IRL channels only)",
    expectedOkShape: "ok:true, data.channels[0].channel 'jinnytty', isLive a boolean (false is a valid measured answer)",
    quotaCaution: 'App token is minted server-side and cached; one channel per probe. Read-only live status, no chat/broadcast.',
    lastProbeDate: LIVE2,
    note: 'Measured LIVE via gateway 2026-12-18 (probe, not presence: gateway.status twitch:true alone would only be presence). Both env names must be present.' }),
  T({ id: 'transitland', provider: 'Transitland',
    envNames: ['TRANSITLAND_API_KEY'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'transit.stopsNear',
    safePayload: '{ lat: 40.71, lon: -74.01, radius: 500, limit: 1 }',
    expectedOkShape: 'ok:true, data an object from Transitland (stops list as reported; empty is answered)',
    quotaCaution: 'Monthly quota with next-month reset on 429; limit 1, never poll departures to test the key.',
    lastProbeDate: LIVE2,
    note: 'Measured LIVE via gateway 2026-12-18. transit.departures needs a real stop_key from a stopsNear answer; stopsNear is the key probe.' }),
  T({ id: 'gemini', provider: 'Google Gemini (STAR)',
    envNames: ['GEMINI_API_KEY'],
    recordedState: 'CONFIGURED_UNTESTED', ladderStage: 'BACKEND_CONFIGURED',
    gatewayAction: 'star.chat',
    safePayload: "{ messages: [{ role: 'user', content: 'Reply with OK' }] }",
    expectedOkShape: "ok:true, data.provider 'gemini', data.reply non-empty, data.model named",
    expectedSource: 'gemini',
    quotaCaution: 'Consumes free-tier quota and is only reached if OpenRouter (and Anthropic) fail or are absent — the payload cannot force it.',
    note: 'Key stored is not STAR routing authorized. Stays untested until a gemini-sourced reply is observed.' }),
  T({ id: 'reown', provider: 'Reown / WalletConnect',
    envNames: ['VITE_MTI6_REOWN_PROJECT_ID'],
    recordedState: 'CONFIGURED_UNTESTED', ladderStage: 'BACKEND_CONFIGURED',
    gatewayAction: null,
    safePayload: 'No gateway action: client public project ID. Preview check only — read-only session requesting eth_accounts + eth_chainId with Daniel approving in his wallet.',
    expectedOkShape: "reownStatus READY in preview; session captures a public address only, then disconnects. No signing method ever requested.",
    quotaCaution: 'Public ID, domain-allowlisted; never probe with a real wallet without Daniel present. Wallet stays UNAVAILABLE/NO_DATA until then.',
    note: 'EXECUTE disabled; no address recorded. Presence of the ID proves nothing about a session.' }),
  T({ id: 'star-openrouter', provider: 'OpenRouter (STAR)',
    envNames: ['MTI6_STAR_API_KEY'],
    recordedState: 'CONFIGURED_UNTESTED', ladderStage: 'BACKEND_CONFIGURED',
    gatewayAction: 'star.chat',
    safePayload: "{ messages: [{ role: 'user', content: 'Reply with OK' }] } (no sensitive data, ever)",
    expectedOkShape: "ok:true, data.provider 'openrouter', data.reply non-empty, data.model named",
    expectedSource: 'openrouter',
    quotaCaution: 'Consumes credits/quota per probe — one tiny prompt. Sensitive data: ZDR-only routing or not sent (from 2027-01-10 rule).',
    note: 'star.providers openrouter:true is presence only. A gemini/anthropic-sourced reply does not prove this key.' }),

  /* ---- stored, validity unverified ---- */
  T({ id: 'locationiq', provider: 'LocationIQ',
    envNames: ['MTI6_LOCATIONIQ_KEY'],
    recordedState: 'VALIDITY_UNVERIFIED', ladderStage: 'KEY_STORED',
    gatewayAction: 'geo.geocode',
    safePayload: "{ q: 'New York' }",
    expectedOkShape: "ok:true, data.provider 'locationiq', data.results[0] with numeric lat/lon",
    expectedSource: 'locationiq',
    quotaCaution: 'Only reached when Geoapify fails or returns nothing — a geoapify-sourced ok says nothing about this token.',
    note: 'UNMEASURED keyed 2026-12-18 (keyless fallback answered; this token unproven). Earlier tokens were revoked 2026-12-11; the stored value may be dead. Never reuse a revoked token; fresh token dashboard-to-Netlify only if a probe proves it dead.' }),

  /* ---- not connected 2026-12-16; Groq/OpenWeather/Finnhub measured
   * LIVE 2026-12-18, LI.FI configured-but-unmeasured, rest still
   * NOT_CONNECTED ---- */
  T({ id: 'lifi', provider: 'LI.FI',
    envNames: ['MTI6_LIFI_API_KEY'],
    recordedState: 'CONFIGURED_UNTESTED', ladderStage: 'BACKEND_CONFIGURED',
    gatewayAction: 'lifi.quote',
    safePayload: '{ fromChain: 8453, toChain: 8453, fromToken, toToken, fromAmount (smallest unit), fromAddress (public, pricing only) } — no recipient/refund fields, ever',
    expectedOkShape: "ok:true data.state 'QUOTE' with toAmount, or measured 'NO_DATA'; execution DISABLED, transactionRequest dropped. A 502 is UPSTREAM_ERROR, never a quote.",
    quotaCaution: 'Quote observation only. Never execute a route.',
    note: 'UNMEASURED 2026-12-18: key presence true, but lifi.quote answered 502 twice. Configured, not live; presence is not a probe.' }),
  T({ id: 'openaq', provider: 'OpenAQ',
    envNames: ['MTI6_OPENAQ_API_KEY'],
    recordedState: 'NOT_CONNECTED', ladderStage: 'NOT_CONNECTED',
    gatewayAction: 'openaq.locations',
    safePayload: '{ lat: 40.71, lon: -74.01, radiusM: 1000, limit: 1 }',
    expectedOkShape: 'Until key placed: NOT_CONFIGURED. After: ok:true, data.locations array, data.reportedFound number-or-null.',
    quotaCaution: 'Free key recorded 60/min, 2000/hour once verified; station metadata only, no measurement claimed.',
    note: 'Measured NOT_CONNECTED 2026-12-18. Gateway leg wired; verification pending since 2026-12-13.' }),
  T({ id: 'relay', provider: 'Relay',
    envNames: ['MTI6_RELAY_API_KEY'],
    recordedState: 'NOT_CONNECTED', ladderStage: 'NOT_CONNECTED',
    gatewayAction: 'relay.quote',
    safePayload: '{ user (public, pricing only), originChainId: 8453, destinationChainId: 8453, originCurrency, destinationCurrency, amount } — no recipient/refundTo/referrer, ever',
    expectedOkShape: "Until key placed: NOT_CONFIGURED. After: ok:true data.state 'QUOTE' with amountOut, or measured 'NO_DATA'; steps dropped, execution DISABLED.",
    quotaCaution: 'Quote observation only; signup not done. Fees exist only if executed, which is disabled.',
    note: 'Measured NOT_CONNECTED 2026-12-18. Gateway leg wired; signup/key placement is the blocker.' }),
  T({ id: 'groq', provider: 'Groq',
    envNames: ['MTI6_GROQ_API_KEY'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'groq.chat',
    safePayload: 'One tiny chat completion via groq.chat (smallest useful read, no sensitive data, ever)',
    expectedOkShape: 'ok:true with a non-empty reply and the model named, as reported by the gateway',
    quotaCaution: 'Free plan recorded 30 req/min, 1000/day; STAR routing still needs its own authorization — LIVE here is not routing authorized.',
    lastProbeDate: LIVE2,
    note: 'Measured LIVE via gateway 2026-12-18.' }),
  T({ id: 'openweather', provider: 'OpenWeather',
    envNames: ['MTI6_OPENWEATHER_API_KEY'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'openweather.current',
    safePayload: 'One current-weather read for a fixed city via openweather.current (smallest useful read)',
    expectedOkShape: 'ok:true with current-weather fields as reported by the gateway',
    quotaCaution: 'Free plan recorded 60 calls/min; never enable One Call (card + pay-per-call). Queue alias MTI6_OPENWEATHER_KEY is accepted as fallback; canonical name is the placement target.',
    lastProbeDate: LIVE2,
    note: 'Measured LIVE via gateway 2026-12-18.' }),
  T({ id: 'dexpaprika', provider: 'DexPaprika',
    envNames: ['MTI6_DEXPAPRIKA_API_KEY'],
    recordedState: 'NOT_CONNECTED', ladderStage: 'NOT_CONNECTED',
    gatewayAction: 'dexpaprika.token',
    safePayload: 'One token read via dexpaprika.token (smallest useful read, after key placed)',
    expectedOkShape: 'Until key placed: NOT_CONFIGURED. After: ok:true with token/pool fields as reported.',
    quotaCaution: 'Free tiers recorded non-commercial; observation/personal only.',
    note: 'Measured NOT_CONNECTED 2026-12-18. Gateway leg wired; signup/key placement is the blocker.' }),
  T({ id: 'alphavantage', provider: 'Alpha Vantage',
    envNames: ['MTI6_ALPHAVANTAGE_API_KEY'],
    recordedState: 'NOT_CONNECTED', ladderStage: 'NOT_CONNECTED',
    gatewayAction: 'alphavantage.quote',
    safePayload: 'One quote read via alphavantage.quote (smallest useful read, after env fixed + measured)',
    expectedOkShape: 'Until measured: NOT_CONNECTED. After: ok:true with quote fields as reported.',
    quotaCaution: 'Free key recorded 25 requests/day — a probe budget is precious; personal non-commercial.',
    note: 'Measured NOT_CONNECTED 2026-12-18. An env fix is happening separately in the browser; label stays NOT_CONNECTED until a dated measured ok — not claimed fixed.' }),
  T({ id: 'finnhub', provider: 'Finnhub',
    envNames: ['MTI6_FINNHUB_API_KEY'],
    recordedState: 'LIVE_VERIFIED', ladderStage: 'LIVE_VERIFIED',
    gatewayAction: 'finnhub.quote',
    safePayload: 'One US quote read via finnhub.quote (smallest useful read)',
    expectedOkShape: 'ok:true with quote fields as reported by the gateway',
    quotaCaution: 'Free recorded 60 calls/min, personal use only.',
    lastProbeDate: LIVE2,
    note: 'Measured LIVE via gateway 2026-12-18.' }),
  T({ id: 'serpapi', provider: 'SerpApi',
    envNames: ['MTI6_SERPAPI_API_KEY'],
    recordedState: 'NOT_CONNECTED', ladderStage: 'NOT_CONNECTED',
    gatewayAction: 'serpapi.search',
    safePayload: 'One search via serpapi.search (smallest useful read, after key placed)',
    expectedOkShape: 'Until key placed: NOT_CONFIGURED. After: ok:true with results as reported.',
    quotaCaution: 'Free recorded 250 searches/month; hard stop, never auto-upgrade.',
    note: 'Measured NOT_CONNECTED 2026-12-18. Gateway leg wired; signup/key placement is the blocker.' }),
  T({ id: 'socket', provider: 'Socket (Bungee)',
    envNames: ['MTI6_SOCKET_API_KEY'],
    recordedState: 'NOT_CONNECTED', ladderStage: 'NOT_CONNECTED',
    gatewayAction: null,
    safePayload: 'No gateway action exists yet; production needs affiliate approval. Quote observation only if ever wired.',
    expectedOkShape: 'Nothing to probe today: no approval, no key, no read site.',
    quotaCaution: 'Request-access, not free signup; key server-side only if approved.',
    note: 'Free-signup queue item (REQUEST_ACCESS).' }),
];

export const GATEWAY_LIVE_TEST_COUNTS = {
  total: GATEWAY_LIVE_TESTS.length,
  liveVerified: GATEWAY_LIVE_TESTS.filter((t) => t.recordedState === 'LIVE_VERIFIED').length,
  configuredUntested: GATEWAY_LIVE_TESTS.filter((t) => t.recordedState === 'CONFIGURED_UNTESTED').length,
  validityUnverified: GATEWAY_LIVE_TESTS.filter((t) => t.recordedState === 'VALIDITY_UNVERIFIED').length,
  notConnected: GATEWAY_LIVE_TESTS.filter((t) => t.recordedState === 'NOT_CONNECTED').length,
  withGatewayAction: GATEWAY_LIVE_TESTS.filter((t) => t.gatewayAction !== null).length,
  keyless: GATEWAY_LIVE_TESTS.filter((t) => t.envNames.length === 0).length,
};

/* ---------------- pure probe classifier ---------------- */

export interface GatewayProbeResult {
  /** Gateway envelope ok, as measured. */
  ok: boolean;
  /** Probe date (YYYY-MM-DD or ISO); null = undated, never LIVE. */
  measuredAt: string | null;
  /** Runner checked the reply against expectedOkShape. */
  okShapeMatched: boolean;
  /** data.source / data.provider actually seen, if the action names one. */
  sourceSeen?: string | null;
  /** Gateway error code when ok is false (NOT_CONFIGURED, AUTH_REJECTED, ...). */
  errorCode?: string | null;
}

export type GatewayClassifiedState =
  | 'LIVE_VERIFIED' | 'CONNECTION_TESTED' | 'CONFIGURED_UNTESTED'
  | 'VALIDITY_UNVERIFIED' | 'NOT_CONNECTED' | 'NOT_CONFIGURED'
  | 'AUTH_REJECTED' | 'RATE_LIMITED' | 'UPSTREAM_ERROR';

export interface GatewayClassification {
  state: GatewayClassifiedState;
  /** True only for a dated, shape-matched, source-matched ok. */
  live: boolean;
  reason: string;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/;

export function isValidProbeDate(measuredAt: string | null, today?: string): boolean {
  if (!measuredAt || !DATE_RE.test(measuredAt)) return false;
  const t = Date.parse(measuredAt.length === 10 ? `${measuredAt}T00:00:00Z` : measuredAt);
  if (!Number.isFinite(t)) return false;
  // Reject impossible calendar dates Date.parse would roll over.
  if (measuredAt.length === 10
    && new Date(t).toISOString().slice(0, 10) !== measuredAt) return false;
  if (today && measuredAt.slice(0, 10) > today) return false;
  return true;
}

/** Classify one measured probe. Refuses LIVE_VERIFIED without a
 *  measured ok + matched ok shape + matching serving source +
 *  valid probe date. Errors never promote; a fallback answering
 *  never promotes the keyed leg. Pure: no I/O, no clock unless
 *  `today` (YYYY-MM-DD) is supplied for the future-date guard. */
export function classifyGatewayProbe(
  entry: GatewayLiveTest,
  result: GatewayProbeResult,
  today?: string,
): GatewayClassification {
  const stay: GatewayClassifiedState = entry.recordedState === 'LIVE_VERIFIED'
    ? 'CONNECTION_TESTED' : entry.recordedState;
  if (!result.ok) {
    const code = result.errorCode ?? null;
    if (code === 'NOT_CONFIGURED' || code === 'AUTH_REQUIRED') {
      return { state: 'NOT_CONFIGURED', live: false,
        reason: 'Gateway answered not-configured: no key is placed server-side, nothing was called upstream.' };
    }
    if (code === 'AUTH_REJECTED' || code === 'ACCESS_DENIED') {
      return { state: 'AUTH_REJECTED', live: false,
        reason: 'Provider rejected the stored key. Re-copy dashboard-to-Netlify (names only in records); never reuse a revoked token.' };
    }
    if (code === 'RATE_LIMITED' || code === 'QUOTA_EXHAUSTED') {
      return { state: 'RATE_LIMITED', live: false,
        reason: 'Quota/rate limit hit. The key may be valid, but a limited answer is not a live verification; wait, do not retry-loop.' };
    }
    return { state: 'UPSTREAM_ERROR', live: false,
      reason: `Probe failed (${code ?? 'no error code'}). UNKNOWN, never zero; recorded state does not move.` };
  }
  if (!result.okShapeMatched) {
    return { state: 'UPSTREAM_ERROR', live: false,
      reason: 'Gateway answered ok but the shape did not match the expected ok shape; not a verification.' };
  }
  if (entry.expectedSource !== null && result.sourceSeen !== entry.expectedSource) {
    return { state: stay, live: false,
      reason: `Ok was served by ${result.sourceSeen ?? 'an unnamed source'}, not ${entry.expectedSource}; a fallback answer never proves this leg.` };
  }
  if (!isValidProbeDate(result.measuredAt, today)) {
    return { state: 'CONNECTION_TESTED', live: false,
      reason: 'Measured ok with matched shape, but no valid probe date; LIVE_VERIFIED requires a dated probe.' };
  }
  return { state: 'LIVE_VERIFIED', live: true,
    reason: `Dated (${result.measuredAt!.slice(0, 10)}) measured ok, shape matched${entry.expectedSource ? `, served by ${entry.expectedSource}` : ''}.` };
}

/* ---------------- registry validator ---------------- */

export function gatewayLiveTestProblems(
  entries: GatewayLiveTest[] = GATEWAY_LIVE_TESTS,
): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  for (const t of entries) {
    if (ids.has(t.id)) p.push(`dup id ${t.id}`); ids.add(t.id);
    if (t.execution !== 'DISABLED') p.push(`execution ${t.id}`);
    if (/deepseek/i.test(t.id + t.provider)) p.push('deepseek excluded');
    for (const name of t.envNames) {
      if (!/^(VITE_)?[A-Z][A-Z0-9_]+$/.test(name)) p.push(`env shape ${t.id}:${name}`);
      if (name.startsWith('VITE_') && /SECRET|PRIVATE/.test(name)) {
        p.push(`secret in client env name ${t.id}`);
      }
    }
    if (t.gatewayAction !== null && !/^[a-z][a-zA-Z0-9]*\.[a-zA-Z][a-zA-Z0-9]*$/.test(t.gatewayAction)) {
      p.push(`action shape ${t.id}`);
    }
    if (t.recordedState === 'LIVE_VERIFIED') {
      if (!isValidProbeDate(t.lastProbeDate)) p.push(`live without dated probe ${t.id}`);
      if (t.ladderStage !== 'LIVE_VERIFIED') p.push(`live ladder ${t.id}`);
    } else if (t.lastProbeDate !== null) {
      p.push(`undated-state claims probe date ${t.id}`);
    }
    if (t.recordedState === 'NOT_CONNECTED' && t.ladderStage !== 'NOT_CONNECTED') {
      p.push(`not-connected ladder ${t.id}`);
    }
    if (!t.safePayload || !t.expectedOkShape || !t.quotaCaution || !t.note) {
      p.push(`incomplete plan ${t.id}`);
    }
  }
  return p;
}
