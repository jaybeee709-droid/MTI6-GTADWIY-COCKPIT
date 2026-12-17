# Free API Gateway Seams — Groq / OpenWeather / DexPaprika / Alpha Vantage / Finnhub / SerpApi / LI.FI / OpenAQ

Lane API (base `3bcdd02`) catalog/contract:
`src/free-api-gateway-seams.ts` + `scripts/free-api-gateway-seams-test.mjs`.
**Update 2026-12-16 (Lane 2 GATEWAY-ACTIONS-NEW-APIS, base `6e1688a`):**
gateway actions are now wired server-side for all 8 seams —
`groq.chat`, `openweather.current`, `dexpaprika.token`,
`alphavantage.quote`, `finnhub.quote`, `serpapi.search` in
`netlify/functions/mti6-proxy-newapis.mjs`; `lifi.quote` +
`openaq.locations` already in `mti6-proxy-freequeue.mjs`. Each answers
**NOT_CONFIGURED** (503, nothing called upstream) until its key is
placed; `gateway.status` reports configured booleans only, never
values. Wired is **not** connected: seams stay NOT_CONNECTED /
UNMEASURED / UNVERIFIED until a key is placed AND a gateway read test
passes. Nothing is wired into screens. Suite:
`scripts/gateway-new-apis-test.mjs`.

## State — honest, keys NOT yet

All 8 seams are **NOT_CONNECTED**, health **UNMEASURED**, verification
**UNVERIFIED**, execution **DISABLED**. No key has been obtained or
placed for this lane; no fetch happens; an unconnected read is
**NO_DATA**, never 0 and never a fabricated quote/price/measurement.
KEY STORED ≠ CONNECTED ≠ ROUTING AUTHORIZED (Groq STAR routing needs
its own ruling even after a key exists).

| Provider | Gateway method | Access | Env name (Netlify secret) | Key state | Free limit (re-verify at signup) | Licence |
|---|---|---|---|---|---|---|
| Groq | `groq.chat` | READ_ONLY | `MTI6_GROQ_API_KEY` | KEY_NOT_YET | Free, no card; main models 30 req/min, 1000/day, 200k tokens/day; Whisper included | Stay in free limits; Developer is paid, never auto-upgrade |
| OpenWeather | `openweather.current` | READ_ONLY | `MTI6_OPENWEATHER_API_KEY` | KEY_NOT_YET | 60 calls/min, 1M/month; do NOT enable One Call (card + pay-per-call past 1000/day) | ODbL, attribution |
| DexPaprika | `dexpaprika.token` | QUOTE_ONLY | `MTI6_DEXPAPRIKA_API_KEY` | KEY_NOT_YET | Keyless 10k credits/30d 15/min; free key 100k/30d 30/min, data up to 60s old | Free = non-commercial, observation/personal only |
| Alpha Vantage | `alphavantage.quote` | QUOTE_ONLY | `MTI6_ALPHAVANTAGE_API_KEY` | KEY_NOT_YET | 25 requests/day, no card — cache, never poll | Personal non-commercial by default |
| Finnhub | `finnhub.quote` | QUOTE_ONLY | `MTI6_FINNHUB_API_KEY` | KEY_NOT_YET | 60 calls/min, US subset, websocket 50 symbols | Personal use only |
| SerpApi | `serpapi.search` | READ_ONLY | `MTI6_SERPAPI_API_KEY` | KEY_NOT_YET | 250 searches/month, 50/hour — cache, hard stop | No Legal Shield on free; never auto-upgrade |
| LI.FI | `lifi.quote` | QUOTE_ONLY | `MTI6_LIFI_API_KEY` | VERIFICATION_PENDING | Keyless quote 75/2h; free Partner key 100/min | Quote only; gateway drops `transactionRequest`; never execute/bridge |
| OpenAQ | `openaq.locations` | READ_ONLY | `MTI6_OPENAQ_API_KEY` | VERIFICATION_PENDING | 60/min, 2000/hour | Attribution + upstream source licences |

Free limits/licences are as evaluated in `src/free-signup-queue.ts`
(2026-12-16); re-verify on each provider's own terms at signup/connect
time. Free is not commercial rights.

## Env-name reconciliation (integrator, read this)

Canonical names here use `MTI6_<PROVIDER>_API_KEY`. The free-signup
queue recorded shorter aliases for six providers
(`MTI6_OPENWEATHER_KEY`, `MTI6_DEXPAPRIKA_KEY`,
`MTI6_ALPHAVANTAGE_KEY`, `MTI6_FINNHUB_KEY`, `MTI6_SERPAPI_KEY`,
`MTI6_OPENAQ_KEY`); each seam keeps that alias in
`queueAliasEnvName`. **Reconciled 2026-12-16:** the canonical ONE
name per provider is `MTI6_<PROVIDER>_API_KEY`; the gateway reads it
first and accepts the `_KEY` alias as a fallback (CoinGecko
precedent), so a key placed under either recorded name works. New
placements use the canonical name, dashboard-to-Netlify only — keys
never go in chat, code, or docs. Groq and LI.FI have no alias.

## Capability + fallback

Each seam records its capability and an ordered fallback chain that
always ends in **NO_DATA** (e.g. Groq → Gemini/OpenRouter existing
STAR legs → NO_DATA; DexPaprika → DexScreener/GeckoTerminal →
NO_DATA; LI.FI → Relay/Jupiter/Across observed quotes → NO_DATA).
Fallback names are candidates, not claims they are connected.

## Boundaries

- Quote/read only. `canExecuteGatewaySeam()` always returns `false`;
  no signing, swapping, bridging, trading, or money movement.
- Server-proxy only when wired: the browser must never hold a key.
- Duplicate accounts stay separate (Daniel ruling 2026-12-16): same
  provider under a different email = separate seam id and
  account-suffixed env name (e.g. `gateway.groq.rich169` /
  `MTI6_GROQ_API_KEY_RICH169` via `duplicateAccountSeam()`); quotas
  and keys never merge. Primary scope here is jaybeee709@gmail.com.
- The revoked/excluded provider from project rulings is absent.
- Owner step per seam is recorded in code: free signup/verification
  by Daniel, key dashboard-to-Netlify, gateway read test, preview
  verify — in that order, each step separately evidenced.
