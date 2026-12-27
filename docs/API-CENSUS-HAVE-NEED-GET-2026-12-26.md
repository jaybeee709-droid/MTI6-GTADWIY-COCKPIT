# API census — have / need / get (Dec 26, 2026)

Derived from code, not hand-counted: `src/api-full-hookup-matrix.ts`
(98 hookup rows), `src/gateway-action-census.ts` (99 gateway actions /
59 families), `src/api-acquisition-registry.ts` + `src/api-keys.ts`
(33 paste boxes, signup order 33). No key values anywhere. Execution
DISABLED. KEY_STORED is not connected.

## HAVE — measured or stored

- RECORDED_LIVE 19 rows: dated gateway measurements, not remeasured
  here — transit, market/crypto (CoinGecko), geo, flights, cameras,
  disasters, streams, fx, github, solana, rpc, cmc, nasa FIRMS, groq,
  openweather, finnhub, dns, alpha vantage. CoinGecko/Groq/
  OpenWeather/Finnhub/NASA FIRMS/Alpha Vantage re-verified through
  the gateway Dec 26. Re-probe before relying.
- KEY_STORED 18 rows (key in Netlify, NOT connection-tested):
  LI.FI, DexPaprika, Cesium, Guardian, Mapbox, OpenAQ,
  Eden AI, Ollama, plus Dec 26 evening GNews, CourtListener,
  OpenChargeMap, FRED (newly stored) and EIA, Congress.gov,
  Census ACS, NREL, NPS, USDA QuickStats (already present).
  Voice/avatar Simli/Tavus/Anam/ElevenLabs/Deepgram/Cartesia and
  NASA api.nasa.gov are also KEY_STORED (own registries, no
  gateway row). NYT blocked (registrations closed, no account),
  RIDB blocked (phone-required): both NOT_CONNECTED. Eden AI + Ollama had no gateway leg until Dec 26:
  `edenai.models` (catalog, may answer keyless, never proves key) and
  `ollama.models` (Bearer-required, measured rows = key proof) are now
  wired read-only, no inference, no credits, STAR routing not
  authorized, excluded-provider models filtered. Cesium finish
  Dec 26: token (stored Dec 24, URL-restricted to Deploy Preview
  origin) now reaches the viewer via `cesium.token` — owner
  session + deploy-preview context only, memory-only on device,
  explicit ULTRA tap, no re-paste; other contexts refuse honestly
  and production needs its own token/restriction. Still
  KEY_STORED, not connected, until a dated preview ULTRA load.
- CONFIGURED_UNTESTED 14 rows: handler/config wired, no dated
  measured result (incl. star, onchain, osm, sovereign, memory).

## WIRED Dec 26 next batch — leg ready, no key yet (NOT_CONNECTED)

NYT `nyt.topStories` (MTI6_NYT_API_KEY), OpenChargeMap
`openchargemap.poi` (MTI6_OPENCHARGEMAP_API_KEY), NREL
`nrel.stations` (MTI6_NREL_API_KEY), NPS `nps.parks`
(MTI6_NPS_API_KEY), GNews `gnews.topHeadlines`
(MTI6_GNEWS_API_KEY), FRED `fred.series` (MTI6_FRED_API_KEY):
read-only gateway legs + paste boxes + probes wired; endpoints
verified from src/api-keys.ts TEST LIVE definitions. Placement:
app box default (NREL app first), Netlify env NAME only if Daniel
chooses Netlify — one home per key. NOT_CONNECTED until email-only
signup + key placement + dated measured probe; 429 hard stop.
Counts (integrated with Cesium finish): actions 86->93, families 47->53, matrix rows 86->92,
NOT_CONNECTED 47 + LOCAL_ONLY 10 (local rows no longer flattened), paste boxes still 33. See docs/PROPER-CONNECTION-CENSUS-2026-12-26.md.

## NEED — wired, waiting on a tap or a test

- Connection tests after redeploy for all 18 KEY_STORED matrix
  legs (plus voice/avatar/NASA legs only with Daniel authorization;
  no inference/credits/sessions)
  (safe read-only probes in `src/api-hookup-probes.ts`, 429 hard stop).
- AssemblyAI: key created, Netlify variable empty — owner paste/save.
- Relay: human checkbox, then app key. NVIDIA + SerpApi: phone
  verification. Tailscale: site unreachable, device join owner tap.
- LocationIQ token validity unverified (Dec 11 revocations).

## GET — to sign up, email-only or stop

33 paste boxes ready in Settings (Guardian/OpenAQ/CoinGecko/YouTube/Helius/Alchemy are Netlify-home: status + next step, no paste box; signup order in
`docs/APIS-TO-GET-2026-12-26.md`): Guardian first (key already
created Dec 24), then NASA, NYT, YouTube, Mapricot, Sparcero,
OpenChargeMap, NREL, GeoNames, Geoapify, TwelveData, CoinGecko
verify-first, Transitland, AirLabs, Windy, EIA, NPS, RIDB,
OpenGeocoding, API-SPORTS, OpenAQ verify-existing, Helius, Alchemy,
N2YO, GNews, MediaStack, plus Dec 26 additions FRED, USDA
QuickStats, Census ACS, USAJobs, CourtListener, Congress.gov,
VA Lighthouse. AISStream removed: shutting down Dec 31, 2026,
DO NOT GET — Digitraffic AIS (keyless) is the ship leg.
NOT_CONNECTED 47 matrix rows include these queued signups plus
gated/orphan seams (browser live-fetch, socket, uphold, tailscale,
newsapi/dune deliberately not wired). Card/ID/phone ask = stop, skip.

## WIRED Dec 26 get-next batch — leg ready, no key yet (NOT_CONNECTED)

EIA `eia.prices` (MTI6_EIA_API_KEY), RIDB `ridb.facilities`
(MTI6_RIDB_API_KEY), Congress.gov `congress.bills`
(MTI6_CONGRESS_API_KEY), CourtListener `courtlistener.search`
(MTI6_COURTLISTENER_API_KEY), USDA QuickStats `usda.counts`
(MTI6_USDA_QUICKSTATS_API_KEY), Census ACS `census.population`
(MTI6_CENSUS_API_KEY): read-only gateway legs + guard tiers +
probes wired; paste boxes already in Settings; endpoints from
src/api-keys.ts TEST LIVE definitions. App box default, Netlify
env NAME only if Daniel chooses Netlify — one home per key.
NOT_CONNECTED until email-only signup + key placement + dated
measured probe; 429 hard stop. Counts: actions 93->99, families
53->59, matrix rows 92->98, NOT_CONNECTED 41->47, paste boxes 33.
Skipped hard to next: YouTube (Google project/restrict), AirLabs
(waitlist), GeoNames (username), TwelveData, N2YO, MediaStack,
API-SPORTS, Mapricot, Sparcero, OpenGeocoding, USAJobs, VA
Lighthouse, NASA APOD (family split). Browser signups are the
parent browser's job: email-only-or-skip, abort card/phone/human,
key to app paste box or Netlify secret NAME, never chat.

## Dec 26 evening census update (Netlify secrets, presence only)

Verified in Netlify secrets 2026-12-26 evening (values never
reported): newly KEY_STORED GNews, Simli, Anam, ElevenLabs,
Deepgram, Cartesia, Tavus, CourtListener, OpenChargeMap, FRED;
already present EIA, Congress.gov, Census ACS, NASA
(api.nasa.gov), NREL, NPS, USDA QuickStats. KEY_STORED is NOT
connected and NOT connection-tested; no inference, credits,
sessions or STAR routing authorized for any of them.

- Matrix/census rows (98): RECORDED_LIVE 19 · KEY_STORED 18
  (was 8; +GNews, CourtListener, OpenChargeMap, FRED, EIA,
  Congress, Census, NREL, NPS, USDA) · CONFIGURED_UNTESTED 14 ·
  LOCAL_ONLY 10 · NOT_CONNECTED 37 (was 47). Sum = 98.
- Voice/avatar Simli/Tavus/Anam/ElevenLabs/Deepgram/Cartesia and
  NASA api.nasa.gov have no gateway census row; they read
  KEY_STORED in `src/avatar-realistic-apis.ts`,
  `src/universal-bot-expression.ts` and the master registry
  chains. NASA FIRMS row stays RECORDED_LIVE (separate leg).
- BLOCKED, honestly NOT_CONNECTED: NYT (developer registrations
  closed, no account) and RIDB (phone number required at signup;
  Daniel tap only, never bypassed).
- Categories reflected in the master registry: voice/avatar
  (above), free AI (Groq RECORDED_LIVE, Eden AI/Ollama
  KEY_STORED catalog-only), blockchain RPC (public RPC
  RECORDED_LIVE, Alchemy/Helius configured-untested legs), 3D
  imagery (Cesium/Mapbox/NASA api.nasa.gov KEY_STORED).
- DeepSeek excluded everywhere; Claude keys lapsed by ruling
  (no replacement); Ready Player Me dead, do not sign up.
- Next step for every KEY_STORED leg: dated measured read-only
  probe after redeploy (429 hard stop); voice/avatar also need
  Daniel authorization before any session/inference/credit use.
