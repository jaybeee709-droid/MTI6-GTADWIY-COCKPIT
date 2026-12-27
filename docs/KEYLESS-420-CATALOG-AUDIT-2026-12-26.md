# Keyless 420 catalog audit — 2026-12-26

Owner asked: "Do we have all this?" Plain answer: **no — not all of it, and
the catalog itself is not 420 live APIs.** It is 420 entries (409 unique
names, 11 duplicates such as PostGIS, Redis, Godot, CesiumJS, Three.js,
OpenStreetMap, NASA GIBS listed twice) across 24 areas: public APIs,
downloadable datasets, standards, libraries, and self-hosted software.

Audited against development `dae02be`. Registry:
`src/keyless-420-registry.ts`; panel: Settings → Function Hooks →
"Free without API keys — the 420 catalog, checked".

## Counts (sum to 420 both ways)

By keyless class:

- **KEYLESS_VERIFIED 25** — wired keyless consumer in code (e.g. NWS,
  Open-Meteo, USGS earthquakes, MTA GTFS-Realtime, NASA GIBS plan consumer,
  NOAA tides + space weather, OpenSky anonymous, OSRM route leg, state DOT
  cameras, NASA EONET, GBIF, DefiLlama, CoinPaprika, DexScreener,
  GeckoTerminal, Binance US, Coinbase, Kraken, Mempool.space, Blockstream
  Esplora, Blockscout, public Ethereum RPC). Dated preview probes still
  owed per leg; wired is not a dated live claim.
- **KEYLESS_CANDIDATE 180** — public resource exists; exact anonymous
  endpoint, licence, attribution, and rate limits still to verify, then
  wire keyless with fallback (Wikipedia, Wikidata, World Bank, Overpass,
  Nominatim with contact, USGS Water, NOAA buoy, FRED CSV, SEC EDGAR,
  USAspending, Grants.gov, OpenAlex, Crossref, arXiv, iNaturalist, OBIS,
  SoilGrids, OurAirports, NYC Open Data, DWD, Environment Canada, …).
- **SELF_HOSTED_FREE 189** — free licence, but install + compute/host
  required. Not installed by listing (Ollama, PostgreSQL, n8n, Keycloak,
  Godot, Blender, Home Assistant, Kafka, …). Browser/library seams already
  in use are counted in platform state below, not as installed servers.
- **NEEDS_KEY_OR_ACCOUNT 26** — excluded from keyless until proven
  otherwise. Includes NPS webcams API and NASA FIRMS (keys are stored in
  Netlify — key-stored is not keyless), Etherscan/OpenCorporates website
  data (viewable is not an API), SAM.gov, eBird, Smithsonian, Europeana,
  Transitland, OpenAQ, AirNow, FAA NOTAM, ICAO, Mixamo, ARKit standards,
  EarthExplorer/Earthdata/Copernicus/CLASS/OpenTopography/Global Forest
  Watch/Protected Planet downloads, Semantic Scholar, CoinCap, Blockchair.
  Free key/account route only, email-only-or-skip.

By platform state today:

- **WIRED_KEYLESS_CONSUMER 25**
- **LIBRARY_OR_BROWSER_SEAM 12** (CesiumJS, Three.js, WebGL, IndexedDB,
  Web Speech/Audio/WebRTC, Web Bluetooth/Serial/USB seams)
- **NAMED_IN_REGISTRY_ONLY 224** — named in a catalog/registry; **named is
  not connected**
- **NOT_PRESENT 159**

## Rules kept

No paid subscriptions, no fabricated live feeds, licensing/attribution/
rate limits respected, publicly viewable ≠ reusable, simulated traffic
(SUMO) never live, animal observations never live tracking, crypto public
data never trading/signing/wallet access. Execution DISABLED. DeepSeek
absent. Main/PR #1/production untouched.

## Next

1. Dated preview probes for the 25 wired keyless legs.
2. Wire candidates in priority order: Wikipedia/Wikidata, World Bank,
   Overpass, USGS Water, NOAA buoy, FRED CSV, SEC EDGAR, USAspending,
   OpenAlex/Crossref/arXiv, iNaturalist/OBIS, NYC Open Data — verify
   anonymous endpoint + licence first, fallback behind each.
3. Self-hosted picks only with a host/compute decision from Daniel
   (no VPS purchase authorized).
4. Save leg by leg; not "all saved" until every leg verifies.
