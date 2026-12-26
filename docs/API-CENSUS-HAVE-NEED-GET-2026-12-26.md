# API census — have / need / get (Dec 26, 2026)

Derived from code, not hand-counted: `src/api-full-hookup-matrix.ts`
(86 hookup rows), `src/gateway-action-census.ts` (86 gateway actions /
47 families), `src/api-acquisition-registry.ts` + `src/api-keys.ts`
(33 paste boxes, signup order 33). No key values anywhere. Execution
DISABLED. KEY_STORED is not connected.

## HAVE — measured or stored

- RECORDED_LIVE 18 rows: dated 2026-12-16/18 gateway measurements,
  not remeasured — transit, market/crypto (CoinGecko), geo, flights,
  cameras, disasters, streams, fx, github, solana, rpc, cmc, nasa
  FIRMS, groq, openweather, finnhub, dns. Re-probe before relying.
- KEY_STORED 9 rows (key in Netlify, NOT connection-tested):
  Alpha Vantage, LI.FI, DexPaprika, Cesium, Guardian, Mapbox, OpenAQ,
  Eden AI, Ollama. Eden AI + Ollama had no gateway leg until Dec 26:
  `edenai.models` (catalog, may answer keyless, never proves key) and
  `ollama.models` (Bearer-required, measured rows = key proof) are now
  wired read-only, no inference, no credits, STAR routing not
  authorized, excluded-provider models filtered.
- CONFIGURED_UNTESTED 14 rows: handler/config wired, no dated
  measured result (incl. star, onchain, osm, sovereign, memory).

## NEED — wired, waiting on a tap or a test

- Connection tests after redeploy for all 9 KEY_STORED legs
  (safe read-only probes in `src/api-hookup-probes.ts`, 429 hard stop).
- AssemblyAI: key created, Netlify variable empty — owner paste/save.
- Relay: human checkbox, then app key. NVIDIA + SerpApi: phone
  verification. Tailscale: site unreachable, device join owner tap.
- LocationIQ token validity unverified (Dec 11 revocations).

## GET — to sign up, email-only or stop

33 paste boxes ready in Settings (signup order in
`docs/APIS-TO-GET-2026-12-26.md`): Guardian first (key already
created Dec 24), then NASA, NYT, YouTube, Mapricot, Sparcero,
OpenChargeMap, NREL, GeoNames, Geoapify, TwelveData, CoinGecko
verify-first, Transitland, AirLabs, Windy, EIA, NPS, RIDB,
OpenGeocoding, API-SPORTS, OpenAQ verify-existing, Helius, Alchemy,
N2YO, GNews, MediaStack, plus Dec 26 additions FRED, USDA
QuickStats, Census ACS, USAJobs, CourtListener, Congress.gov,
VA Lighthouse. AISStream removed: shutting down Dec 31, 2026,
DO NOT GET — Digitraffic AIS (keyless) is the ship leg.
NOT_CONNECTED 45 matrix rows include these queued signups plus
gated/orphan seams (browser live-fetch, socket, uphold, tailscale,
newsapi/dune deliberately not wired). Card/ID/phone ask = stop, skip.
