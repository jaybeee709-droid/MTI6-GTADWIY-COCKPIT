# API fallback — 20 lanes (2026-12-26)

Owner direction: as an API is added, the next provider goes
behind it; 20 bots on 20 lanes, 20 APIs at once, workers in
each lane. Fallback also when a provider goes bad or its rate
limit is almost hit.

## Rule in every lane

- Chain: primary -> next provider(s) -> labelled cache where
  honest -> NO_DATA (never zero, never invented).
- Near-limit: at 80% of quota, switch to the next leg before
  the limit is hit. Unknown quota stays UNKNOWN, not 0%.
- 429: hard stop for that provider — never retry it this run,
  no key rotation; move once to a distinct provider or NO_DATA.
- A fallback answering never proves the primary key.
  KEY_STORED is not connected. RECORDED_LIVE is dated.
  Candidate legs are NOT_CONNECTED until wired + measured.
- Execution DISABLED. DeepSeek excluded. No keys in code.

## The 20 lanes

1. CoinGecko -> CoinMarketCap -> DefiLlama -> CoinPaprika -> stale cache -> NO_DATA
2. CoinMarketCap -> CoinGecko -> sovereign -> stale cache -> NO_DATA
3. Finnhub -> Alpha Vantage (25/day, sparing) -> NO_DATA
4. Alpha Vantage -> Finnhub -> NO_DATA
5. OpenWeather (never One Call) -> Open-Meteo candidate -> cache -> NO_DATA
6. Guardian -> GNews -> NYT -> NO_DATA
7. GNews -> Guardian -> NYT -> NO_DATA
8. NYT -> Guardian -> GNews -> stale cache -> NO_DATA
9. Geoapify -> Mapbox temporary -> OSM Nominatim -> NO_DATA (LocationIQ revoked, never a leg)
10. Mapbox temporary/no-store -> Geoapify -> OSM -> NO_DATA
11. Cesium/Google photoreal (preview, ULTRA tap) -> terrain+OSM+Esri -> free layers -> 2D NO_DATA
12. DexPaprika -> GeckoTerminal candidate -> sovereign candidate -> NO_DATA
13. LI.FI quote -> Relay -> Socket candidate -> NO_DATA quote (observation only)
14. Relay quote -> LI.FI -> Socket candidate -> NO_DATA quote
15. Groq -> local STAR deterministic NO_DATA (catalog legs never inference fallback)
16. Eden AI catalog -> Ollama catalog -> Groq record-only -> NO_DATA
17. Ollama catalog -> Eden AI catalog -> NO_DATA
18. NREL -> OpenChargeMap -> NO_DATA
19. OpenChargeMap -> NREL -> NO_DATA
20. FRED -> World Bank candidate -> labelled stale cache -> NO_DATA

Code: `src/api-fallback-lanes/lane-01..20-*.ts`, registry
`src/api-fallback-lanes/index.ts`, one test per lane plus
`scripts/api-fallback-lanes-test.mjs`.

## Honest state

Decision records + pure pickNextLeg per lane. Nothing newly
connected, fetched, or signed up. Gateway handlers consuming
each lane's picker is the next integration slice; legs marked
EXISTING_LEG_NOT_CHAINED / CANDIDATE_NOT_CONNECTED say so.

## Next queue (finished lanes roll here)

EIA, RIDB, Congress, CourtListener, USDA, Census, NPS, NASA
FIRMS, OpenAQ, Solana RPC, onchain RPC, Transit, flights,
cameras, GDACS, Twitch, FX, DNS, GitHub, AssemblyAI.
