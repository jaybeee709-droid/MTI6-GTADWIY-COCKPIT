# API live-prep seams — 2026-12-16

Lane `api-live2`, base `3206abf` (integration-live-prep). Prep
only: **no keys, accounts, network calls, money, push, or main
touched.** Code: `src/api-live-prep-seams.ts` (pure registry, no
fetch/env), tests: `scripts/api-live-prep-seams-test.mjs`
(sweep 442 → 443; gap-audit pin + count banners updated in the
same commit).

Every outside source in the OUTSIDE-SOURCES inventory now has
one seam row: exact Netlify env NAME, whether code already
reads that name, and Daniel's unlock step. **All 58 seams are (56 + Alpha Vantage/Finnhub added at 260713d integration; gateway queue aliases recorded on canonical seams)
`NOT_CONNECTED`, execution `DISABLED`.** KEY STORED ≠ CONNECTED;
promotion runs only through the ordered go-live gate
(keys → proxy test → preview verify → Daniel's live call,
`live-data-honesty.ts`). DeepSeek REVOKED/excluded.

## Daniel's five first (wired legs, `NOT_CONFIGURED` until placed)

| Provider | Exact Netlify name | Owner step |
|---|---|---|
| CoinGecko | `MTI6_COINGECKO_API_KEY` | Add NEW secret copying existing Demo key dashboard→Netlify; do NOT touch legacy `COINGECKO_API_KEY`; redeploy |
| CoinMarketCap | `MTI6_CMC_API_KEY` | Copy key dashboard→Netlify (code name; not the older doc name) |
| NASA FIRMS | `MTI6_NASA_FIRMS_MAP_KEY` | Move MAP_KEY from secret-bearing email to Netlify secret, never chat |
| Reown | `VITE_MTI6_REOWN_PROJECT_ID` | Finish project setup; public ID into Netlify |
| LocationIQ | `MTI6_LOCATIONIQ_KEY` | Fresh token only — revoked tokens never reused |

Also wired pending: LI.FI `MTI6_LIFI_API_KEY` + Relay
`MTI6_RELAY_API_KEY` (quote-only), OpenAQ `MTI6_OPENAQ_API_KEY`,
Helius `MTI6_HELIUS_API_KEY` — verify/signup is Daniel's pick.

## Rest of the registry (all `NOT_CONNECTED`)

- **Stored-recorded (11):** OpenRouter `MTI6_STAR_API_KEY`,
  Gemini `GEMINI_API_KEY`, Anthropic `ANTHROPIC_API_KEY`
  (lapse 2026-12-18, no replacement), Alchemy, Etherscan,
  Geoapify, Transitland, Windy, Twitch ID/secret, Google
  `VITE_MTI6_GOOGLE_CLIENT_ID`. Stored is a ceiling, not a
  connection; Windy/Twitch/STAR names await Daniel's
  name-only confirmation.
- **Keyless-recorded (4):** CoinPaprika, DexScreener,
  DefiLlama, GeckoTerminal — no key, no owner key step;
  preview freshness/provenance verify before any LIVE label.
- **Registry candidates, exact recorded name (12):** Census,
  EIA, USAJobs, FRED, HUD, Ticketmaster, AbuseIPDB,
  VirusTotal, OpenSea, Brave, YouTube, Jupiter (optional key;
  keyless quote-only leg wired). No signup evidence; wiring
  lane + Daniel's free-first pick before any placement.
- **Proposed candidates (15):** 0x, Ankr, Birdeye,
  CryptoCompare, Etsy, Guardian, Jooble, OpenSky, Reed,
  ReliefWeb, TfL, The Graph, The Muse, X, 511NY — env names
  are `PROPOSED_NOT_READ` convention names; placing a key
  under one today unlocks nothing.
- **No-seam-yet, paper seam created here (5):** OpenWeather,
  NewsAPI, SerpApi, DexPaprika, Groq — verify free/keyless
  tier first; Groq STAR routing needs its own authorization.

Validator cross-checks every env name the proxy/client already
reads (`api-key-seam-inventory.ts`) has a seam here, refuses
value-shaped fields, `VITE_` secrets, duplicates, DeepSeek,
and any softening of `NOT_CONNECTED`/`DISABLED`.
