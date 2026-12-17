# Gateway live tests — 2026-12-16 (lane GATEWAY)

Plan + pure classifier only: `src/gateway-live-tests.ts`, tested by
`scripts/gateway-live-tests-test.mjs`. **No probe was run in this lane, no
network call was made, and no key value appears anywhere — env NAMES only.**
Every gateway action below was verified against the allowlist/switch in
`netlify/functions/mti6-proxy.mjs` and the client legs in
`src/live-data-keyed-seams.ts`; where no gateway leg exists the action is
`null`, never invented. Execution is DISABLED on every entry; LI.FI/Relay
stay quote-only. DeepSeek is revoked and absent.

## State ladder

`NOT_CONNECTED → KEY_STORED → BACKEND_CONFIGURED → CONNECTION_TESTED →
PROVIDER_AVAILABLE → LIVE_VERIFIED`

KEY STORED is not connected. `classifyGatewayProbe()` refuses
`LIVE_VERIFIED` unless a probe was **measured ok**, the **ok shape
matched**, the **serving source was that provider** (a fallback answering
never proves the keyed leg), and the probe carries a **valid date**.
Undated ok = `CONNECTION_TESTED` only. `NOT_CONFIGURED`, `AUTH_REJECTED`,
`RATE_LIMITED`, and upstream errors never promote.

## Probe protocol (when Daniel authorizes a probe run)

1. `gateway.status` first — presence only (`providersConfigured`), never a value.
2. One smallest-read probe per provider (payloads below). No loops, no polling;
   several legs cache server-side (fx 1h, balances 60s, Solana network 15s,
   RPC federation 60s), so a cached ok is not fresh key proof.
3. Record date, action, `data.source`/`data.provider` seen, and shape match.
   Feed that to `classifyGatewayProbe()`; only its `LIVE_VERIFIED` verdict
   may move a recorded state, with the probe date attached.
4. On `AUTH_REJECTED`: re-copy dashboard → Netlify secret, never chat/code.
   Never reuse a revoked token (LocationIQ).
5. Quota is real money-adjacent: CMC credits, CoinGecko Demo credits,
   STAR/OpenRouter + Gemini quota, Transitland monthly quota, SerpApi's
   250/month. One probe each; a 429 is a stop, not a retry loop.

## Live, dated probe on record (2026-12-16)

| Provider | Env name(s) | Action | Safe payload | Expected ok |
|---|---|---|---|---|
| CoinGecko | `MTI6_COINGECKO_API_KEY` (fallback `COINGECKO_API_KEY`) | `crypto.simplePrice` | `{ ids: ['bitcoin'] }` | `keyed:true`, `prices.bitcoin.usd` finite |
| CoinMarketCap | `MTI6_CMC_API_KEY` | `cmc.keyInfo` | `{}` | `configured:true`, plan/usage as reported |
| NASA FIRMS | `MTI6_NASA_FIRMS_MAP_KEY` | `nasa.firmsArea` | 1° bbox, `dayRange:1`, `VIIRS_SNPP_NRT` | `detections` number (0 valid), `satellites` array |
| Solana public RPC | keyless | `solana.networkStatus` | `{}` | `source:'solana-public-rpc'`, `keyed:false`, integer `slot` |
| Frankfurter FX | keyless | `fx.rates` | `{ base:'USD', symbols:['EUR'] }` | `state:'REFERENCE'`, `rates.EUR > 0`, `date` |
| Cloudflare DNS | keyless | `dns.lookup` | `{ name:'example.com', type:'A' }` | `Status:0`, `Answer` array |
| RPC federation | keyless | `rpc.federation` | `{ tier:'TIER_1_CORE' }` | `rows` with per-endpoint state, measured `live` count |

CoinGecko is `LIVE_VERIFIED` 2026-12-16 (keyed BTC/ETH returned). CMC
verified live on free Basic (15,000 credits/month, 50/min). NASA FIRMS key
moved email → Netlify 2026-12-16; re-probe after any env-changing deploy,
since a stored key is live only once the deployed function reads it.

## Configured, value untested

| Provider | Env name(s) | Action | Probe | Proves it only if |
|---|---|---|---|---|
| Alchemy | `ALCHEMY_API_KEY` | `onchain.nativeBalance` | zero/public address, `network:'base'` | `source:'alchemy'`, `keyed:true` |
| Etherscan | `ETHERSCAN_API_KEY` | `onchain.nativeBalance` | same | `source:'etherscan'` (fallback leg; payload cannot force it) |
| Helius | `MTI6_HELIUS_API_KEY` | `solana.networkStatus` | `{}` | `source:'helius'`, `keyed:true` |
| Geoapify | `MTI6_GEOAPIFY_KEY` | `geo.geocode` | `{ q:'New York' }` | `provider:'geoapify'`, numeric lat/lon |
| Windy | `MTI6_WINDY_API_KEY` | `cameras.windy` | `{ lat:40.71, lon:-74.01, radiusKm:10, limit:1 }` | `webcams` array (empty ok still proves key) |
| Twitch | `MTI6_TWITCH_CLIENT_ID` + `MTI6_TWITCH_CLIENT_SECRET` | `streams.twitch` | `{ channels:['jinnytty'] }` | channel row, `isLive` boolean (false is measured) |
| Transitland | `TRANSITLAND_API_KEY` | `transit.stopsNear` | `{ lat:40.71, lon:-74.01, radius:500, limit:1 }` | ok data object as reported |
| Gemini (STAR) | `GEMINI_API_KEY` | `star.chat` | one tiny `Reply with OK` | `provider:'gemini'` (only reached on fallback) |
| Reown | `VITE_MTI6_REOWN_PROJECT_ID` (public ID) | none — client only | preview READY + read-only `eth_accounts`/`eth_chainId` session with Daniel approving | public address captured, then disconnect; no signing |
| OpenRouter (STAR) | `MTI6_STAR_API_KEY` | `star.chat` | one tiny prompt, no sensitive data | `provider:'openrouter'` |

Fallback masking is the main trap: Alchemy → Etherscan → public RPC,
Helius → Solana public RPC, Geoapify → LocationIQ, and
OpenRouter → Anthropic → Gemini all answer ok even when the keyed leg is
dead. The classifier therefore requires the exact `expectedSource`.
Key stored ≠ STAR routing authorized (Gemini/OpenRouter); sensitive data
via OpenRouter is ZDR-only or not sent.

## Validity unverified

- **LocationIQ** (`MTI6_LOCATIONIQ_KEY`, `geo.geocode`): stored by name, but
  earlier tokens were revoked 2026-12-11, so the value may be dead. It is
  only reached when Geoapify fails/returns nothing; only a
  `provider:'locationiq'` ok promotes it. Never reuse a revoked token;
  a fresh token goes dashboard → Netlify only.

## Not connected

- **LI.FI** (`MTI6_LIFI_API_KEY`, `lifi.quote`), **OpenAQ**
  (`MTI6_OPENAQ_API_KEY`, `openaq.locations`), **Relay**
  (`MTI6_RELAY_API_KEY`, `relay.quote`): gateway legs wired and answer
  `NOT_CONFIGURED` until verification/signup + key placement. Quote legs
  drop `transactionRequest`/`steps`; recipient/refund fields are refused.
- **Groq, OpenWeather, DexPaprika, Alpha Vantage, Finnhub, SerpApi,
  Socket**: free-signup queue only — no account, no key, **no gateway
  action exists yet**, so there is nothing honest to probe. Placing a key
  under the recorded name today unlocks nothing; a wiring lane must add
  the leg first (and reconcile the OpenWeather queue alias
  `MTI6_OPENWEATHER_KEY` vs canonical `MTI6_OPENWEATHER_API_KEY`).

## Counts

28 entries = 7 live-verified + 10 configured-untested + 1
validity-unverified + 10 not-connected; 20 with a real gateway action,
8 with none (Reown client-only + 7 queued), 4 keyless. Counts live in
`GATEWAY_LIVE_TEST_COUNTS`; this lane touched no shared pins/counts/banner.
