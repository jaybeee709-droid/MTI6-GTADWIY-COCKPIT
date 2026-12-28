/* MTI6 API hookup probe plan + measured-shape classifier
 * (lane C, 2026-12-24).
 *
 * One safe, smallest-useful READ-ONLY probe definition per
 * provider leg behind the MTI6 gateway
 * (netlify/functions/mti6-proxy.mjs dispatch), plus the two
 * status-only legs with NO verified gateway action — Guardian
 * and Cesium — where no action is invented: their step is a
 * presence/status check only and can never classify as tested.
 *
 * This module makes NO network call, reads NO env value, holds
 * NO key, and runs nothing. It is the plan a separately
 * authorized runner would execute sequentially, and the pure
 * classifier its measured envelopes must pass.
 *
 * Honesty rules:
 *  - Recorded states are copied from prior records
 *    (src/gateway-live-tests.ts, src/next-fn-gateway-probes.ts,
 *    src/function-connection-master.ts) and are NOT remeasured
 *    here. Where those records conflict (Alpha Vantage,
 *    DexPaprika, LI.FI) the entry says CONFLICTING_RECORDS
 *    instead of picking the flattering one.
 *  - The classifier's ceiling is CONNECTION_TESTED, and only
 *    for a dated, source-matched envelope whose data matches
 *    the measured shape spec below. It NEVER returns LIVE.
 *    A well-formed NO_DATA answer is MEASURED_NO_DATA, a
 *    distinct state — it proves the leg answered, not that
 *    usable data exists.
 *  - 429 / RATE_LIMITED / QUOTA_EXHAUSTED is a HARD STOP:
 *    checked first, retry is NEVER_AUTO, and in a batch every
 *    later step is NOT_RUN_HARD_STOP. No retry loop, no
 *    provider rotation to evade the limit.
 *  - Quote legs (LI.FI, Relay, Jupiter, Finnhub, Alpha,
 *    DexPaprika, CoinGecko, CMC) are observation only.
 *    Payloads carry no recipient/refund/referrer/signing or
 *    secret fields (validator-enforced), an ok body carrying
 *    transactionRequest/steps is a shape mismatch, and
 *    execution is DISABLED everywhere.
 *  - LI.FI/Relay have no default payload: they need a public
 *    pricing address, which is never invented here.
 *  - DeepSeek is revoked and absent. */

export type ApiHookupAccess = 'READ_ONLY' | 'QUOTE_ONLY' | 'STATUS_ONLY';

export type ApiHookupRecordedState =
  | 'RECORDED_LIVE_NOT_REMEASURED'
  | 'CONFIGURED_UNTESTED'
  | 'VALIDITY_UNVERIFIED'
  | 'NOT_CONNECTED'
  | 'CONFLICTING_RECORDS_NOT_REMEASURED'
  | 'KEY_STORED_NOT_CONNECTED'
  | 'UNKNOWN_NOT_REMEASURED';

export type ShapeKind =
  | 'positiveNumber' | 'finiteNumber' | 'nonNegInt' | 'nonEmptyString'
  | 'boolean' | 'trueBoolean' | 'array' | 'object' | 'digitString'
  | 'digitStringAllowZero';

export interface ShapeCheck { path: string; kind: ShapeKind }

export interface ApiHookupProbe {
  id: string;
  provider: string;
  /** Verified gateway action, or null = status-only, none invented. */
  action: string | null;
  access: ApiHookupAccess;
  recordedState: ApiHookupRecordedState;
  /** Concrete safe payload, or null when caller input is required
   *  (public pricing address) or no action exists. */
  payload: Record<string, unknown> | null;
  /** What the caller must supply when payload is null but action exists. */
  callerInput: string | null;
  /** Source value that proves THIS leg; null = single-source. */
  expectedSource: string | null;
  /** Where that source is stamped: envelope, or data.source/provider
   *  (onchain/geo handlers stamp the leg inside data). */
  sourceField: 'envelope' | 'data.source' | 'data.provider';
  /** Measured data shape an ok must match; empty = status-only. */
  shape: ShapeCheck[];
  /** data.state value required when the handler stamps one. */
  stateEquals: string | null;
  quotaCaution: string;
  note: string;
  execution: 'DISABLED';
  liveClaim: false;
  remeasured: false;
}

type Input = Omit<ApiHookupProbe,
  'execution' | 'liveClaim' | 'remeasured' | 'callerInput' | 'expectedSource' | 'stateEquals' | 'sourceField'>
  & Partial<Pick<ApiHookupProbe, 'callerInput' | 'expectedSource' | 'stateEquals' | 'sourceField'>>;

const P = (i: Input): ApiHookupProbe => ({
  callerInput: null, expectedSource: null, stateEquals: null, sourceField: 'envelope',
  ...i, execution: 'DISABLED', liveClaim: false, remeasured: false,
});
const S = (path: string, kind: ShapeKind): ShapeCheck => ({ path, kind });
const NYC = { lat: 40.71, lon: -74.01 };
const ZERO_ADDR = '0x0000000000000000000000000000000000000000';

export const API_HOOKUP_PROBES: ApiHookupProbe[] = [
  /* ---- gateway itself ---- */
  P({ id: 'gateway', provider: 'MTI6 gateway', action: 'gateway.ping',
    access: 'READ_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: {}, expectedSource: 'gateway',
    shape: [S('pong', 'trueBoolean')],
    quotaCaution: 'No upstream call; proves only the function answers.',
    note: 'A pong proves nothing about any provider leg.' }),

  /* ---- recorded live in prior records, not remeasured ---- */
  P({ id: 'coingecko', provider: 'CoinGecko', action: 'crypto.simplePrice',
    access: 'QUOTE_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { ids: ['bitcoin'] }, expectedSource: 'coingecko',
    shape: [S('keyed', 'trueBoolean'), S('prices', 'object'),
      S('prices.bitcoin.usd', 'positiveNumber')],
    quotaCaution: 'Demo credits finite; one id, never loop. No keyless fallback.',
    note: 'keyed must be true; a keyless answer would not prove the key.' }),
  P({ id: 'coinmarketcap', provider: 'CoinMarketCap', action: 'cmc.keyInfo',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: {}, expectedSource: 'coinmarketcap',
    shape: [S('configured', 'trueBoolean'), S('plan', 'object'), S('usage', 'object')],
    quotaCaution: 'Free Basic credits are not calls; probe once, read usage.',
    note: 'Verify leg only; no quote claimed from keyInfo.' }),
  P({ id: 'nasa-firms', provider: 'NASA FIRMS', action: 'nasa.firmsArea',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { west: -75, south: 40, east: -74, north: 41, dayRange: 1, source: 'VIIRS_SNPP_NRT' },
    expectedSource: 'nasa-firms',
    shape: [S('detections', 'nonNegInt'), S('satellites', 'array')],
    quotaCaution: 'Small bbox + dayRange 1 only.',
    note: 'Measured 0 detections is a valid answer, never invented.' }),
  P({ id: 'groq', provider: 'Groq', action: 'groq.chat',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { messages: [{ role: 'user', content: 'Reply with OK' }], maxTokens: 8 },
    expectedSource: 'groq', stateEquals: 'REPLY',
    shape: [S('reply', 'nonEmptyString'), S('model', 'nonEmptyString')],
    quotaCaution: 'Free-tier quota; one tiny prompt, no sensitive data ever.',
    note: 'Connection tested is not STAR routing authorized.' }),
  P({ id: 'openweather', provider: 'OpenWeather', action: 'openweather.current',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { ...NYC, units: 'metric' }, expectedSource: 'openweather',
    shape: [S('temp', 'finiteNumber'), S('units', 'nonEmptyString')],
    quotaCaution: 'Free plan 60/min recorded; never enable One Call.',
    note: 'One fixed-point current read.' }),
  P({ id: 'finnhub', provider: 'Finnhub', action: 'finnhub.quote',
    access: 'QUOTE_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { symbol: 'AAPL' }, expectedSource: 'finnhub', stateEquals: 'QUOTE',
    shape: [S('symbol', 'nonEmptyString'), S('price', 'positiveNumber')],
    quotaCaution: 'Free 60/min recorded, personal use only.',
    note: 'Quote observation only; no order placement exists.' }),
  P({ id: 'geoapify', provider: 'Geoapify', action: 'geo.geocode',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { q: 'New York' }, expectedSource: 'geoapify', sourceField: 'data.provider',
    shape: [S('results', 'array'), S('results.0.lat', 'finiteNumber'),
      S('results.0.lon', 'finiteNumber')],
    quotaCaution: 'One short query; free credits finite.',
    note: 'Source must be geoapify; the LocationIQ fallback proves nothing here.' }),
  P({ id: 'windy', provider: 'Windy', action: 'cameras.windy',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { ...NYC, radiusKm: 10, limit: 1 }, expectedSource: 'windy',
    shape: [S('webcams', 'array')],
    quotaCaution: 'limit 1; free image URLs expire ~10 min, never cache/republish.',
    note: 'Empty webcams with ok still proves key accepted; shape is the verdict.' }),
  P({ id: 'twitch', provider: 'Twitch', action: 'streams.twitch',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { channels: ['jinnytty'] }, expectedSource: 'twitch',
    shape: [S('channels', 'array'), S('channels.0.isLive', 'boolean')],
    quotaCaution: 'One recorded channel; app token minted server-side.',
    note: 'isLive false is a valid measured answer.' }),
  P({ id: 'transitland', provider: 'Transitland', action: 'transit.stopsNear',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { ...NYC, radius: 500, limit: 1 }, expectedSource: 'transitland',
    shape: [S('stops', 'array')],
    quotaCaution: 'Monthly quota, next-month reset on 429; limit 1.',
    note: 'Stops only; upstream body passed through, so a missing stops array is SHAPE_MISMATCH, never assumed. No journey routing probed.' }),
  P({ id: 'frankfurter-fx', provider: 'Frankfurter FX (keyless)', action: 'fx.rates',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { base: 'USD', symbols: ['EUR'] }, stateEquals: 'REFERENCE',
    shape: [S('rates.EUR', 'positiveNumber'), S('date', 'nonEmptyString')],
    quotaCaution: 'ECB daily reference, cached 1h; not a tradable quote.',
    note: 'Keyless leg.' }),
  P({ id: 'cloudflare-dns', provider: 'Cloudflare DoH (keyless)', action: 'dns.lookup',
    access: 'READ_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { name: 'example.com', type: 'A' },
    shape: [S('Status', 'nonNegInt'), S('Answer', 'array')],
    quotaCaution: 'One lookup; hostname/type allowlisted server-side.',
    note: 'Identity evidence, never verification.' }),
  P({ id: 'solana-public-rpc', provider: 'Solana public RPC (keyless)',
    action: 'solana.networkStatus', access: 'READ_ONLY',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: {}, expectedSource: 'solana-public-rpc',
    shape: [S('slot', 'nonNegInt')],
    quotaCaution: 'Keyless RPC rate-limited, cached 15s; do not loop.',
    note: 'Fallback leg; its ok never proves Helius.' }),
  P({ id: 'rpc-federation', provider: 'RPC federation (keyless)',
    action: 'rpc.federation', access: 'READ_ONLY',
    recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { tier: 'TIER_1_CORE' },
    shape: [S('rows', 'array'), S('live', 'nonNegInt'), S('cached', 'boolean')],
    quotaCaution: 'One call fans out; narrowest tier only, cached 60s.',
    note: 'UNREACHABLE rows are UNKNOWN, never zero.' }),

  /* ---- reconciled Dec 26 records ---- */
  P({ id: 'alpha-vantage', provider: 'Alpha Vantage', action: 'alphavantage.quote',
    access: 'QUOTE_ONLY', recordedState: 'RECORDED_LIVE_NOT_REMEASURED',
    payload: { symbol: 'IBM' }, expectedSource: 'alphavantage', stateEquals: 'QUOTE',
    shape: [S('symbol', 'nonEmptyString'), S('price', 'positiveNumber')],
    quotaCaution: 'Free key 25 requests/day recorded — probe budget is precious; one symbol.',
    note: 'Re-verified through gateway 2026-12-26 with stored key; not remeasured here. DELAYED/EOD-leaning, never tick-LIVE.' }),
  P({ id: 'dexpaprika', provider: 'DexPaprika', action: 'dexpaprika.token',
    access: 'QUOTE_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    payload: { network: 'solana', tokenAddress: 'So11111111111111111111111111111111111111112' },
    expectedSource: 'dexpaprika', stateEquals: 'QUOTE',
    shape: [S('priceUsd', 'positiveNumber')],
    quotaCaution: 'Free tiers recorded non-commercial; observation only.',
    note: 'Key stored 2026-12-24, not connected. NOT_CONFIGURED would settle placement; a shape-matched ok settles it as tested. Public SOL mint only.' }),
  P({ id: 'lifi', provider: 'LI.FI', action: 'lifi.quote',
    access: 'QUOTE_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    payload: null,
    callerInput: 'public pricing address + from/to chain/token/amount (smallest unit); no recipient/refund fields, ever',
    expectedSource: 'lifi', stateEquals: 'QUOTE',
    shape: [S('toAmount', 'digitString')],
    quotaCaution: 'Quote observation only; a 502 is UPSTREAM_ERROR, never a quote.',
    note: 'Key stored, not connected; quote returned 502 twice on 2026-12-18. Never execute or bridge a route.' }),

  /* ---- configured / validity-unverified, keyed leg unproven ---- */
  P({ id: 'helius', provider: 'Helius', action: 'solana.networkStatus',
    access: 'READ_ONLY', recordedState: 'CONFIGURED_UNTESTED',
    payload: {}, expectedSource: 'helius',
    shape: [S('slot', 'nonNegInt'), S('keyed', 'trueBoolean')],
    quotaCaution: 'Free 1M credits/month recorded; cached 15s.',
    note: 'Only source=helius with keyed true proves this leg; public RPC fallback does not.' }),
  P({ id: 'alchemy', provider: 'Alchemy', action: 'onchain.nativeBalance',
    access: 'READ_ONLY', recordedState: 'CONFIGURED_UNTESTED',
    payload: { address: ZERO_ADDR, network: 'base' }, expectedSource: 'alchemy',
    sourceField: 'data.source', stateEquals: 'KNOWN',
    shape: [S('wei', 'digitStringAllowZero'), S('keyed', 'trueBoolean'), S('readOnly', 'trueBoolean')],
    quotaCaution: 'eth_getBalance read-only, cached 60s; cached ok is not fresh key proof.',
    note: 'Public zero address only; balance of a public address is observation.' }),
  P({ id: 'etherscan', provider: 'Etherscan', action: 'onchain.nativeBalance',
    access: 'READ_ONLY', recordedState: 'CONFIGURED_UNTESTED',
    payload: { address: ZERO_ADDR, network: 'base' }, expectedSource: 'etherscan',
    sourceField: 'data.source', stateEquals: 'KNOWN',
    shape: [S('wei', 'digitStringAllowZero'), S('keyed', 'trueBoolean'), S('readOnly', 'trueBoolean')],
    quotaCaution: 'Fallback leg; payload cannot force it. Never disable Alchemy to probe.',
    note: 'An alchemy/keyless-sourced ok classifies SOURCE_MISMATCH here.' }),
  P({ id: 'locationiq', provider: 'LocationIQ', action: 'geo.geocode',
    access: 'READ_ONLY', recordedState: 'VALIDITY_UNVERIFIED',
    payload: { q: 'New York' }, expectedSource: 'locationiq', sourceField: 'data.provider',
    shape: [S('results', 'array'), S('results.0.lat', 'finiteNumber'),
      S('results.0.lon', 'finiteNumber')],
    quotaCaution: 'Only reached when Geoapify fails/empty; geoapify ok proves nothing here.',
    note: 'Earlier tokens revoked 2026-12-11; never reuse a revoked token.' }),
  P({ id: 'star-openrouter', provider: 'OpenRouter (STAR)', action: 'star.chat',
    access: 'READ_ONLY', recordedState: 'CONFIGURED_UNTESTED',
    payload: { messages: [{ role: 'user', content: 'Reply with OK' }] },
    expectedSource: 'openrouter', sourceField: 'data.provider',
    shape: [S('reply', 'nonEmptyString'), S('model', 'nonEmptyString')],
    quotaCaution: 'One tiny prompt, no sensitive data ever (ZDR rule from 2027-01-10).',
    note: 'star.providers presence is not a probe; tested is not routing authorized.' }),
  P({ id: 'gemini', provider: 'Google Gemini (STAR)', action: 'star.chat',
    access: 'READ_ONLY', recordedState: 'CONFIGURED_UNTESTED',
    payload: { messages: [{ role: 'user', content: 'Reply with OK' }] },
    expectedSource: 'gemini', sourceField: 'data.provider',
    shape: [S('reply', 'nonEmptyString'), S('model', 'nonEmptyString')],
    quotaCaution: 'Only reached if earlier STAR legs fail/absent; payload cannot force it.',
    note: 'An openrouter-sourced ok classifies SOURCE_MISMATCH here.' }),

  /* ---- not connected / open, gateway leg wired ---- */
  P({ id: 'openaq', provider: 'OpenAQ', action: 'openaq.locations',
    access: 'READ_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    payload: { ...NYC, radiusM: 1000, limit: 1 }, expectedSource: 'openaq',
    shape: [S('locations', 'array')],
    quotaCaution: 'Free key 60/min, 2000/hour recorded once verified.',
    note: 'Key stored in Netlify 2026-12-24, not connected; dated locations probe after redeploy. Do not paste a second app-box copy.' }),
  P({ id: 'serpapi', provider: 'SerpApi', action: 'serpapi.search',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { q: 'MTI6', num: 1 }, expectedSource: 'serpapi', stateEquals: 'RESULTS',
    shape: [S('results', 'array')],
    quotaCaution: 'Free 250 searches/month recorded; hard stop, never auto-upgrade.',
    note: 'Phone verification was the recorded blocker.' }),
  P({ id: 'relay', provider: 'Relay', action: 'relay.quote',
    access: 'QUOTE_ONLY', recordedState: 'NOT_CONNECTED',
    payload: null,
    callerInput: 'public pricing address + origin/destination chain/currency/amount; no recipient/refundTo/referrer, ever',
    expectedSource: 'relay', stateEquals: 'QUOTE',
    shape: [S('amountOut', 'digitString')],
    quotaCaution: 'Quote observation only; steps dropped server-side, execution DISABLED.',
    note: 'Signup/key placement is the recorded blocker.' }),
  P({ id: 'coinbase', provider: 'Coinbase (view-only)', action: 'coinbase.viewOnly',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: {}, expectedSource: 'coinbase',
    shape: [S('viewOnly', 'trueBoolean'), S('accountCount', 'nonNegInt'),
      S('accounts', 'array')],
    quotaCaution: 'View-only leg; no trading, no money movement, ever.',
    note: 'Handler data.state labels are never this classifier\u2019s claim.' }),

  /* ---- other dispatched provider legs, state not remeasured ---- */
  P({ id: 'jupiter', provider: 'Jupiter', action: 'solana.jupiterQuote',
    access: 'QUOTE_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: { inputMint: 'So11111111111111111111111111111111111111112',
      outputMint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
      amount: '1000000', slippageBps: 50 },
    shape: [S('outAmount', 'digitString')],
    quotaCaution: 'Public mints, pricing only; no wallet, no swap instruction.',
    note: 'Quote observation only; prepare-only by design.' }),
  P({ id: 'github', provider: 'GitHub repo intel', action: 'github.repoIntel',
    access: 'READ_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: {}, expectedSource: 'github', stateEquals: 'SNAPSHOT',
    shape: [S('repo', 'nonEmptyString'), S('readOnly', 'trueBoolean'), S('commits', 'array')],
    quotaCaution: 'One repo read; respect GitHub rate limits (429 = hard stop).',
    note: 'Fixed repo/branch server-side; payload takes no owner/repo. Recorded LIVE 2026-12-18 in notes; UNKNOWN here until measured.' }),
  P({ id: 'adsb-lol', provider: 'adsb.lol flights (keyless)', action: 'flights.nearby',
    access: 'READ_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: { ...NYC, dist: 25 }, expectedSource: 'adsb.lol',
    shape: [S('aircraft', 'array')],
    quotaCaution: 'Keyless community feed; small radius, never poll.',
    note: 'Empty aircraft array is answered, not invented traffic.' }),
  P({ id: 'gdacs', provider: 'GDACS disasters (keyless)', action: 'disasters.gdacs',
    access: 'READ_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: {}, expectedSource: 'gdacs', shape: [S('events', 'array')],
    quotaCaution: 'Keyless list read; cache-respecting single probe.',
    note: 'Recorded LIVE 2026-12-18 in notes; UNKNOWN here until measured.' }),
  P({ id: 'osm', provider: 'OpenStreetMap geocode (keyless)', action: 'osm.geocode',
    access: 'READ_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: { q: 'New York' }, shape: [S('results', 'array')],
    quotaCaution: 'OSM usage policy: single small query, no bulk.',
    note: 'Keyless fallback geocoder.' }),
  P({ id: 'mapbox', provider: 'Mapbox geocode', action: 'mapbox.geocodeTemporary',
    access: 'READ_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    payload: { query: 'New York', limit: 1 }, expectedSource: 'mapbox', stateEquals: 'TEMPORARY_RESULT',
    shape: [S('features', 'array')],
    quotaCaution: 'Temporary geocoding only; results must not be stored.',
    note: 'Public token stored in Netlify 2026-12-24, not connected; dated temporary-geocode probe after redeploy.' }),
  P({ id: 'nvidia', provider: 'NVIDIA chat', action: 'nvidia.chat',
    access: 'READ_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: { messages: [{ role: 'user', content: 'Reply with OK' }] },
    expectedSource: 'nvidia', stateEquals: 'REPLY',
    shape: [S('reply', 'nonEmptyString'), S('model', 'nonEmptyString')],
    quotaCaution: 'One tiny prompt, no sensitive data.',
    note: 'Handler labels itself PROTOTYPE_NOT_LIVE_VERIFIED; tested is not STAR routing authorized.' }),
  P({ id: 'arrowspace', provider: 'ArrowSpace search', action: null,
    access: 'STATUS_ONLY', recordedState: 'NOT_CONNECTED',
    payload: null, shape: [],
    quotaCaution: 'No upstream probe exists to spend quota on.',
    note: 'arrowspace.search answers from an offline local artifact with state NOT_CONNECTED; an ok there proves no provider connection, so it is deliberately not a probe.' }),
  P({ id: 'cameras-keyless', provider: 'Keyless traffic cameras', action: 'cameras.nyc',
    access: 'READ_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: {}, expectedSource: 'nycdot', shape: [S('cameras', 'array')],
    quotaCaution: 'List read only; stills are NEAR-LIVE + timestamp, never LIVE VIDEO.',
    note: 'One representative keyless camera leg (NYC); CA/MD/LA/UT legs share the shape discipline.' }),
  P({ id: 'lifi-earn', provider: 'LI.FI Earn vaults', action: 'lifi.earnVaults',
    access: 'READ_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: {}, expectedSource: 'lifi-earn',
    shape: [S('vaults', 'array'), S('readOnly', 'trueBoolean')],
    quotaCaution: 'Vault list observation only; no deposit, no APY claim derived.',
    note: 'Earning rates stay NOT_CONNECTED until measured; numeric returns forbidden.' }),

  /* ---- status-only: no verified gateway action, none invented ---- */
  P({ id: 'guardian', provider: 'Guardian news', action: 'guardian.search',
    access: 'READ_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    payload: { pageSize: 1 }, expectedSource: 'guardian',
    shape: [S('results', 'array')],
    quotaCaution: 'Free developer tier; one smallest headlines read.',
    note: 'Key stored 2026-12-24 and gateway leg wired; not connection-tested until dated measured probe after redeploy.' }),
  P({ id: 'edenai', provider: 'Eden AI', action: 'edenai.models',
    access: 'READ_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    payload: { limit: 3 }, expectedSource: 'edenai',
    shape: [S('models', 'array')],
    quotaCaution: 'Catalog read only; no inference, no credits spent.',
    note: 'Key stored 2026-12-24. Catalog may answer keyless, so a measured catalog is NOT key proof and never CONNECTION_TESTED for the key.' }),
  P({ id: 'ollama', provider: 'Ollama Cloud', action: 'ollama.models',
    access: 'READ_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    payload: { limit: 3 }, expectedSource: 'ollama',
    shape: [S('models', 'array')],
    quotaCaution: 'Model-list read only; no inference, no credits spent.',
    note: 'Key stored 2026-12-24. ollama.com/api/tags requires the Bearer key, so dated measured model rows are connection evidence.' }),
  P({ id: 'huggingface', provider: 'Hugging Face Inference', action: 'huggingface.models',
    access: 'READ_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    payload: { limit: 3 }, expectedSource: 'huggingface',
    shape: [S('models', 'array')],
    quotaCaution: 'Catalog read only; no inference, no credits spent; 429/402 hard stop.',
    note: 'Token stored in Netlify 2026-12-28 from existing Danieljrich169@gmail.com account. Router catalog may answer keyless, so a measured catalog is NOT token proof and never CONNECTION_TESTED for the token.' }),
  P({ id: 'nyt', provider: 'NYT Top Stories', action: 'nyt.topStories',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { section: 'home', limit: 3 }, expectedSource: 'nyt',
    shape: [S('results', 'array')],
    quotaCaution: 'Free developer tier; one smallest headlines read; 429 hard stop.',
    note: 'Dec 26 leg wired, paste box ready, no key yet. NOT_CONNECTED until signup + placement + dated measured probe.' }),
  P({ id: 'openchargemap', provider: 'OpenChargeMap', action: 'openchargemap.poi',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { limit: 3 }, expectedSource: 'openchargemap',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one smallest POI read; 429 hard stop.',
    note: 'Dec 26 leg wired, paste box ready, no key yet. NOT_CONNECTED until dated measured probe.' }),
  P({ id: 'nrel', provider: 'NREL/NLR', action: 'nrel.stations',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { limit: 3 }, expectedSource: 'nrel',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one smallest stations read; 429 hard stop.',
    note: 'Dec 26 leg wired, paste box ready, no key yet. NOT_CONNECTED until dated measured probe.' }),
  P({ id: 'nps', provider: 'NPS', action: 'nps.parks',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { limit: 3 }, expectedSource: 'nps',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one smallest parks read; 429 hard stop.',
    note: 'Dec 26 leg wired, paste box ready, no key yet. NOT_CONNECTED until dated measured probe.' }),
  P({ id: 'gnews', provider: 'GNews', action: 'gnews.topHeadlines',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { category: 'general', lang: 'en', limit: 3 }, expectedSource: 'gnews',
    shape: [S('results', 'array')],
    quotaCaution: 'Free ~100/day; one smallest headlines read; 429 hard stop.',
    note: 'Dec 26 leg wired, paste box ready, no key yet. NOT_CONNECTED until dated measured probe.' }),
  P({ id: 'fred', provider: 'FRED', action: 'fred.series',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { seriesId: 'GDP' }, expectedSource: 'fred',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one series metadata read; 429 hard stop.',
    note: 'Dec 26 leg wired, paste box ready, no key yet. NOT_CONNECTED until dated measured probe.' }),
  P({ id: 'eia', provider: 'EIA', action: 'eia.prices',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { limit: 3 }, expectedSource: 'eia',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one smallest read; 429 hard stop.',
    note: 'Dec 26 get-next leg wired, paste box ready, no key yet. NOT_CONNECTED until signup + placement + dated measured probe.' }),
  P({ id: 'ridb', provider: 'RIDB', action: 'ridb.facilities',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { limit: 3 }, expectedSource: 'ridb',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one smallest read; 429 hard stop.',
    note: 'Dec 26 get-next leg wired, paste box ready, no key yet. NOT_CONNECTED until signup + placement + dated measured probe.' }),
  P({ id: 'congress', provider: 'Congress.gov', action: 'congress.bills',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { limit: 3 }, expectedSource: 'congress',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one smallest read; 429 hard stop.',
    note: 'Dec 26 get-next leg wired, paste box ready, no key yet. NOT_CONNECTED until signup + placement + dated measured probe.' }),
  P({ id: 'courtlistener', provider: 'CourtListener', action: 'courtlistener.search',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { q: 'contract', limit: 3 }, expectedSource: 'courtlistener',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one smallest read; 429 hard stop.',
    note: 'Dec 26 get-next leg wired, paste box ready, no key yet. NOT_CONNECTED until signup + placement + dated measured probe.' }),
  P({ id: 'usda', provider: 'USDA QuickStats', action: 'usda.counts',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { commodity: 'CORN', year: 2024 }, expectedSource: 'usda',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one smallest read; 429 hard stop.',
    note: 'Dec 26 get-next leg wired, paste box ready, no key yet. NOT_CONNECTED until signup + placement + dated measured probe.' }),
  P({ id: 'census', provider: 'Census ACS', action: 'census.population',
    access: 'READ_ONLY', recordedState: 'NOT_CONNECTED',
    payload: { state: '36' }, expectedSource: 'census',
    shape: [S('results', 'array')],
    quotaCaution: 'Free key; one smallest read; 429 hard stop.',
    note: 'Dec 26 get-next leg wired, paste box ready, no key yet. NOT_CONNECTED until signup + placement + dated measured probe.' }),
  P({ id: 'cesium', provider: 'Cesium ion', action: null,
    access: 'STATUS_ONLY', recordedState: 'KEY_STORED_NOT_CONNECTED',
    payload: null, shape: [],
    quotaCaution: 'No probe exists; tile quota untouched.',
    note: 'Token stored 2026-12-24 (preview-URL-restricted); cesium.status presence-only, cesium.token owner+preview hand-off wired 2026-12-26 — neither is a probe or CONNECTION_TESTED; dated preview ULTRA tiles load required.' }),
  P({ id: 'assemblyai', provider: 'AssemblyAI', action: null,
    access: 'STATUS_ONLY', recordedState: 'UNKNOWN_NOT_REMEASURED',
    payload: null, shape: [],
    quotaCaution: 'Transcription uploads audio and spends quota — not a safe read probe.',
    note: 'assemblyai.transcribe exists but is an upload/write leg, so it is deliberately NOT a probe here. Status-only until a read-only leg exists.' }),
  P({ id: 'reown', provider: 'Reown / WalletConnect', action: null,
    access: 'STATUS_ONLY', recordedState: 'CONFIGURED_UNTESTED',
    payload: null, shape: [],
    quotaCaution: 'Never probe with a real wallet without Daniel present.',
    note: 'Client public project ID; preview session check only, public address + chainId, then disconnect. No signing method ever.' }),
  P({ id: 'socket', provider: 'Socket (Bungee)', action: null,
    access: 'STATUS_ONLY', recordedState: 'NOT_CONNECTED',
    payload: null, shape: [],
    quotaCaution: 'Request-access, not free signup.',
    note: 'No approval, no key, no gateway action; quote observation only if ever wired.' }),
  P({ id: 'uphold', provider: 'Uphold', action: null,
    access: 'STATUS_ONLY', recordedState: 'NOT_CONNECTED',
    payload: null, shape: [],
    quotaCaution: 'No probe exists to spend quota on.',
    note: 'No verified gateway action; none invented.' }),
  P({ id: 'tailscale', provider: 'Tailscale', action: null,
    access: 'STATUS_ONLY', recordedState: 'NOT_CONNECTED',
    payload: null, shape: [],
    quotaCaution: 'Device join is an owner action, not a probe.',
    note: 'No verified gateway action; none invented.' }),
];

export const API_HOOKUP_COUNTS = {
  total: API_HOOKUP_PROBES.length,
  withAction: API_HOOKUP_PROBES.filter((p) => p.action !== null).length,
  statusOnly: API_HOOKUP_PROBES.filter((p) => p.access === 'STATUS_ONLY').length,
  quoteOnly: API_HOOKUP_PROBES.filter((p) => p.access === 'QUOTE_ONLY').length,
  needsCallerInput: API_HOOKUP_PROBES
    .filter((p) => p.action !== null && p.payload === null).length,
  conflictingRecords: API_HOOKUP_PROBES
    .filter((p) => p.recordedState === 'CONFLICTING_RECORDS_NOT_REMEASURED').length,
  keyStoredNotConnected: API_HOOKUP_PROBES
    .filter((p) => p.recordedState === 'KEY_STORED_NOT_CONNECTED').length,
} as const;

export function apiHookupProbeById(id: string): ApiHookupProbe | null {
  return API_HOOKUP_PROBES.find((p) => p.id === id) ?? null;
}

/* ---------------- payload safety + registry validator ---------------- */

const BANNED_KEYS = new Set([
  'recipient', 'refundto', 'referrer', 'transactionrequest', 'steps',
  'privatekey', 'seedphrase', 'mnemonic', 'apikey', 'api_key', 'secret',
  'password', 'authorization', 'sign', 'signature', 'execute', 'broadcast',
  'token', 'accesstoken',
]);

export function bannedPayloadKey(value: unknown, depth = 0): string | null {
  if (depth > 6 || value === null || typeof value !== 'object') return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const hit = bannedPayloadKey(item, depth + 1);
      if (hit) return hit;
    }
    return null;
  }
  for (const [key, inner] of Object.entries(value)) {
    if (BANNED_KEYS.has(key.toLowerCase())) return key;
    const hit = bannedPayloadKey(inner, depth + 1);
    if (hit) return hit;
  }
  return null;
}

export function apiHookupProbeProblems(
  probes: ApiHookupProbe[] = API_HOOKUP_PROBES,
): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  for (const p of probes) {
    if (ids.has(p.id)) problems.push(`dup id ${p.id}`);
    ids.add(p.id);
    if (p.execution !== 'DISABLED') problems.push(`execution ${p.id}`);
    if (p.liveClaim !== false || p.remeasured !== false) {
      problems.push(`live/remeasured claim ${p.id}`);
    }
    if (/deepseek/i.test(p.id + p.provider)) problems.push('deepseek excluded');
    if (p.action !== null
      && !/^[a-z][a-zA-Z0-9]*\.[a-zA-Z][a-zA-Z0-9]*$/.test(p.action)) {
      problems.push(`action shape ${p.id}`);
    }
    if (p.access === 'STATUS_ONLY') {
      if (p.action !== null || p.payload !== null || p.shape.length !== 0) {
        problems.push(`status-only must have no action/payload/shape ${p.id}`);
      }
    } else {
      if (p.action === null) problems.push(`probe without action ${p.id}`);
      if (p.shape.length === 0) problems.push(`probe without shape ${p.id}`);
      if (p.payload === null && !p.callerInput) {
        problems.push(`null payload without callerInput ${p.id}`);
      }
    }
    if (p.payload !== null) {
      const banned = bannedPayloadKey(p.payload);
      if (banned) problems.push(`banned payload key ${p.id}:${banned}`);
      if (/api[-_]?key=|bearer\s|sk-[a-z0-9]/i.test(JSON.stringify(p.payload))) {
        problems.push(`secret-looking payload value ${p.id}`);
      }
    }
    if (!p.quotaCaution || !p.note) problems.push(`incomplete plan ${p.id}`);
  }
  return problems;
}

/* ---------------- measured-shape classifier ---------------- */

export interface MeasuredEnvelope {
  ok?: unknown;
  source?: unknown;
  data?: unknown;
  error?: { code?: unknown } | null;
}

export interface MeasuredProbeResult {
  httpStatus?: number | null;
  envelope?: MeasuredEnvelope | null;
  /** YYYY-MM-DD the runner actually measured this. */
  measuredAt?: string | null;
}

export type ApiHookupClassifiedState =
  | 'CONNECTION_TESTED' | 'MEASURED_NO_DATA' | 'NOT_CONFIGURED'
  | 'AUTH_REJECTED' | 'RATE_LIMITED_HARD_STOP' | 'UPSTREAM_ERROR'
  | 'SHAPE_MISMATCH' | 'SOURCE_MISMATCH' | 'UNDATED_OK'
  | 'NOT_MEASURED_NO_ACTION' | 'NOT_RUN_HARD_STOP' | 'UNKNOWN_ID';

export interface ApiHookupClassification {
  id: string;
  state: ApiHookupClassifiedState;
  /** Classifier can never establish LIVE. */
  live: false;
  execution: 'DISABLED';
  measured: boolean;
  /** True only on 429/rate-limit: batch stops, never auto-retry. */
  hardStop: boolean;
  retry: 'NEVER_AUTO' | 'MANUAL_ONLY';
  reason: string;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v);

function atPath(data: unknown, path: string): unknown {
  let cur: unknown = data;
  for (const part of path.split('.')) {
    if (Array.isArray(cur)) cur = cur[Number(part)];
    else if (isRecord(cur)) cur = cur[part];
    else return undefined;
  }
  return cur;
}

function kindMatches(kind: ShapeKind, v: unknown): boolean {
  switch (kind) {
    case 'positiveNumber': return typeof v === 'number' && Number.isFinite(v) && v > 0;
    case 'finiteNumber': return typeof v === 'number' && Number.isFinite(v);
    case 'nonNegInt': return Number.isInteger(v) && (v as number) >= 0;
    case 'nonEmptyString': return typeof v === 'string' && v.length > 0;
    case 'boolean': return typeof v === 'boolean';
    case 'trueBoolean': return v === true;
    case 'array': return Array.isArray(v);
    case 'object': return isRecord(v);
    case 'digitString':
      return typeof v === 'string' && /^\d+$/.test(v) && BigInt(v) > 0n;
    case 'digitStringAllowZero':
      return typeof v === 'string' && /^\d+$/.test(v);
  }
}

/** Structural match of measured data against the probe's shape
 *  spec. Executable material always mismatches. */
export function matchApiHookupShape(probe: ApiHookupProbe, data: unknown): boolean {
  if (!isRecord(data)) return false;
  if ('transactionRequest' in data || 'steps' in data) return false;
  if (probe.stateEquals !== null && data.state !== probe.stateEquals) return false;
  return probe.shape.every((c) => kindMatches(c.kind, atPath(data, c.path)));
}

function isValidMeasuredDate(value: string | null | undefined): boolean {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

const RATE_CODES = new Set(['RATE_LIMITED', 'QUOTA_EXHAUSTED', 'TOO_MANY_REQUESTS']);

/**
 * Classify ONE measured envelope for a probe id. Order matters:
 * unknown/status-only first (nothing was measurable), then the
 * 429 hard stop (even on a contradictory ok), then config/auth
 * errors, then source, shape, and date gates. Ceiling is
 * CONNECTION_TESTED; LIVE is never returned.
 */
export function classifyApiHookupProbe(
  id: string,
  result: MeasuredProbeResult,
): ApiHookupClassification {
  const base = { id, live: false as const, execution: 'DISABLED' as const,
    retry: 'MANUAL_ONLY' as const };
  const probe = apiHookupProbeById(id);
  if (!probe) {
    return { ...base, state: 'UNKNOWN_ID', measured: false, hardStop: false,
      reason: `Unknown probe id "${id}"; no action invented, nothing measured.` };
  }
  if (probe.action === null) {
    return { ...base, state: 'NOT_MEASURED_NO_ACTION', measured: false,
      hardStop: false,
      reason: `${probe.provider} is status-only (no verified gateway action); presence is never CONNECTION_TESTED.` };
  }
  const env = isRecord(result.envelope) ? result.envelope : {};
  const code = isRecord(env.error) && typeof env.error.code === 'string'
    ? env.error.code : null;
  if (result.httpStatus === 429 || (code !== null && RATE_CODES.has(code))) {
    return { ...base, state: 'RATE_LIMITED_HARD_STOP', measured: true,
      hardStop: true, retry: 'NEVER_AUTO',
      reason: '429/rate limit measured. HARD STOP: no auto-retry, no rotation to evade; the batch stops here. A limited answer is not a verification.' };
  }
  if (env.ok !== true) {
    if (code === 'NOT_CONFIGURED' || code === 'AUTH_REQUIRED' || result.httpStatus === 503) {
      return { ...base, state: 'NOT_CONFIGURED', measured: true, hardStop: false,
        reason: 'Gateway answered NOT_CONFIGURED: no key placed server-side, nothing called upstream.' };
    }
    if (code === 'AUTH_REJECTED' || code === 'ACCESS_DENIED'
      || result.httpStatus === 401 || result.httpStatus === 403) {
      return { ...base, state: 'AUTH_REJECTED', measured: true, hardStop: false,
        reason: 'Stored key rejected. Re-copy dashboard-to-Netlify by name only; never reuse a revoked token.' };
    }
    return { ...base, state: 'UPSTREAM_ERROR', measured: true, hardStop: false,
      reason: `Probe failed (${code ?? `HTTP ${result.httpStatus ?? 'unknown'}`}). UNKNOWN, never zero; recorded state does not move.` };
  }
  const rawSource = probe.sourceField === 'envelope'
    ? env.source
    : isRecord(env.data)
      ? (probe.sourceField === 'data.source' ? env.data.source : env.data.provider)
      : null;
  const sourceSeen = typeof rawSource === 'string' ? rawSource : null;
  if (probe.expectedSource !== null && sourceSeen !== probe.expectedSource) {
    return { ...base, state: 'SOURCE_MISMATCH', measured: true, hardStop: false,
      reason: `Ok served by ${sourceSeen ?? 'an unnamed source'}, not ${probe.expectedSource}; a fallback answer never proves this leg.` };
  }
  const data = env.data;
  if (isRecord(data) && data.state === 'NO_DATA'
    && !('transactionRequest' in data) && !('steps' in data)) {
    if (!isValidMeasuredDate(result.measuredAt)) {
      return { ...base, state: 'UNDATED_OK', measured: true, hardStop: false,
        reason: 'NO_DATA answer without a valid measured date is not evidence.' };
    }
    return { ...base, state: 'MEASURED_NO_DATA', measured: true, hardStop: false,
      reason: `Dated (${result.measuredAt}) well-formed NO_DATA: the leg answered, no usable data exists. Not a quote, not LIVE.` };
  }
  if (!matchApiHookupShape(probe, data)) {
    return { ...base, state: 'SHAPE_MISMATCH', measured: true, hardStop: false,
      reason: 'Ok envelope did not match the measured shape spec (or carried executable material); not a verification.' };
  }
  if (!isValidMeasuredDate(result.measuredAt)) {
    return { ...base, state: 'UNDATED_OK', measured: true, hardStop: false,
      reason: 'Shape-matched ok without a valid measured date; CONNECTION_TESTED requires dated evidence.' };
  }
  return { ...base, state: 'CONNECTION_TESTED', measured: true, hardStop: false,
    reason: `Dated (${result.measuredAt}) measured ok, source and shape matched. CONNECTION_TESTED only — not LIVE, not routing authorized.` };
}

/* ---------------- sequential plan + batch hard stop ---------------- */

export interface ApiHookupPlanStep {
  id: string;
  action: string | null;
  /** RUNNABLE = concrete payload; NEEDS_CALLER_INPUT / STATUS_ONLY /
   *  UNKNOWN_ID steps must not be fetched by a runner. */
  step: 'RUNNABLE' | 'NEEDS_CALLER_INPUT' | 'STATUS_ONLY' | 'UNKNOWN_ID';
  payload: Record<string, unknown> | null;
}

/** Sequential (never parallel) probe plan; duplicates probe once. */
export function planApiHookupProbes(ids: string[]): ApiHookupPlanStep[] {
  return [...new Set(ids)].map((id) => {
    const probe = apiHookupProbeById(id);
    if (!probe) return { id, action: null, step: 'UNKNOWN_ID', payload: null };
    if (probe.action === null) {
      return { id, action: null, step: 'STATUS_ONLY', payload: null };
    }
    if (probe.payload === null) {
      return { id, action: probe.action, step: 'NEEDS_CALLER_INPUT', payload: null };
    }
    return { id, action: probe.action, step: 'RUNNABLE', payload: probe.payload };
  });
}

export interface ApiHookupBatchResult {
  classifications: ApiHookupClassification[];
  hardStopped: boolean;
  /** Id where the 429 hard stop landed, or null. */
  hardStopId: string | null;
  connectionTested: number;
  /** Always 0: this classifier never claims LIVE. */
  liveClaims: 0;
  execution: 'DISABLED';
}

/**
 * Classify a runner's measured results IN PLAN ORDER. The first
 * 429 hard-stops the batch: every later result — even a claimed
 * ok — is NOT_RUN_HARD_STOP and unmeasured, because a correct
 * runner would never have sent it.
 */
export function classifyApiHookupBatch(
  results: { id: string; result: MeasuredProbeResult }[],
): ApiHookupBatchResult {
  const classifications: ApiHookupClassification[] = [];
  let hardStopId: string | null = null;
  for (const { id, result } of results) {
    if (hardStopId !== null) {
      classifications.push({ id, state: 'NOT_RUN_HARD_STOP', live: false,
        execution: 'DISABLED', measured: false, hardStop: true,
        retry: 'NEVER_AUTO',
        reason: `Not run: batch hard-stopped at ${hardStopId} (429). Any claimed result after a hard stop is disregarded.` });
      continue;
    }
    const c = classifyApiHookupProbe(id, result);
    classifications.push(c);
    if (c.hardStop) hardStopId = id;
  }
  return {
    classifications,
    hardStopped: hardStopId !== null,
    hardStopId,
    connectionTested: classifications
      .filter((c) => c.state === 'CONNECTION_TESTED').length,
    liveClaims: 0,
    execution: 'DISABLED',
  };
}

/** Execution is disabled by design for every hookup probe. */
export function canExecuteApiHookupProbe(): false {
  return false;
}
