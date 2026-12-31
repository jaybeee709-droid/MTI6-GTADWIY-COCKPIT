# Global Database Categories — 2026-12-30 (Lane F, base e97ab0f)

Repo-first audit: the 22 owner-spec categories existed only scattered (earth-provider-registry, country-sources-data, world-camera-engine/registry, api-full-hookup-matrix, api-acquisition-registry). Missing catalog built only: `src/global-database-categories.ts` + test. No signup, no key fetch, no shared edits/CSS/install. Execution DISABLED. DISCOVERED != VERIFIED != WIRED; UNKNOWN licence stays UNKNOWN; faded = keyed/licence-blocked and inert; no category is whole-world done.

Counts: 22 categories, 86 candidate sources (WIRED 28, CATALOG 13, FADED 18, DISCOVERED 25, DO_NOT_GET 2), 15 priorities, 5 permanent capabilities.

## Traps (hard)
- NewsAPI.org: DO-NOT-GET, dev-only terms, no production (api-acquisition-registry SKIP).
- AISStream: ends Dec 31 2026, new keys disabled — DO NOT GET, never foundation; pre-2027 AIS counts stale.
- Windy Webcams: keyed = FADED; free-tier terms link-back/credit/no cache-archive, stills never live video.
- Skyline Webcams / EarthCam: licence UNKNOWN/unverified — catalog/faded only, never embed-as-ours (EarthCam repo note: no API, embed needs paid licence).
- Flickr: licence per-photo, check every photo (0 repo files before this catalog).
- ADS-B Exchange: terms UNKNOWN in repo — DISCOVERED only until terms reviewed.
- MarineTraffic: keyed = FADED, no key fetch without owner ruling.

## Categories

### Geographic (`geographic`)
Evidence: src/country-sources-data.ts (OSM/Nominatim/Overpass leg); src/world-geo-entity.ts (entity model); src/earth-provider-registry.ts (OSM/Natural Earth). Gap: No single geo hierarchy join across categories yet (capability 2).

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| OpenStreetMap + Nominatim + Overpass | WIRED | ODbL, © OpenStreetMap contributors | keyless, tile/usage policy | global, thin where unmapped |
| Natural Earth (vendored) | WIRED | public domain | none, in-repo | global country polygons |
| GeoNames | FADED | UNKNOWN in repo (verify before use) | free account/username | global place names |
| Overture Maps places | DISCOVERED | UNKNOWN in repo | keyless bulk | global places |

### Camera (`camera`)
Evidence: src/world-camera-engine.ts (12 subject categories, 179-country traffic split); src/world-camera-registry.ts; src/research30-cameras.ts (DriveBC tested). Gap: 129/179 traffic gap countries; whole-world NOT done.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| Gov DOT / 511 still feeds (DriveBC, NYCDOT, Caltrans, UDOT…) | WIRED | per-agency terms; UNKNOWN where unrecorded | keyless mostly | US/CA + scattered world; 129 gap countries |
| Windy Webcams | FADED | Windy Webcams free-tier terms: link-back, visible credit, no cache/archive, stills never live video | free key (keyed) | worldwide listed webcams only |
| Skyline Webcams | CATALOG | UNKNOWN — licence unverified | UNKNOWN | tourist cams, UNKNOWN coverage |
| EarthCam | FADED | UNKNOWN — licence unverified; repo: no API, embed needs paid licence | paid licence | landmark cams |

### Photography (`photography`)
Evidence: src/api-get-b-keyless.ts (commons.search, openverse.images); src/api-full-hookup-matrix.ts:350-353. Gap: No media library with per-item licence ledger yet (capability 4).

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| Wikimedia Commons | DISCOVERED | per-file licence + author; null = UNKNOWN | keyless MediaWiki | global |
| Openverse | WIRED | per-work CC as reported; Openverse does not verify licence | anonymous/keyless | global CC media |
| Flickr | DISCOVERED | per-photo licence — check every photo, never blanket | API key | global |
| Panoramax | DISCOVERED | UNKNOWN in repo | keyless | street-level photos, partial |

### Satellite (`satellite`)
Evidence: src/earth-provider-registry.ts (Esri/GIBS/Cesium rows); src/country-sources-data.ts satellite leg; src/discovery-stac-registry.ts. Gap: No free live satellite; still = NEAR-LIVE/dated, never LIVE VIDEO.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| NASA GIBS / GOES GeoColor | WIRED | NASA public | keyless | Americas near-live; global dated layers |
| Esri World Imagery | WIRED | Esri/Maxar/Earthstar attribution, display only | keyless tiles | global dated |
| Cesium ion | FADED | Cesium ion terms, Community quota step-down never charge | owner token | global 3D |
| Copernicus / Sentinel STAC | DISCOVERED | UNKNOWN in repo | UNKNOWN | global |

### Weather (`weather`)
Evidence: src/country-sources-data.ts weather leg; src/universal-network-expansion.ts data.weather; src/weather-sky-paint.ts. Gap: Official alerts strongest US/EU; gaps elsewhere named, not filled.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| Open-Meteo | WIRED | noncommercial licence label (repo) | keyless | global forecast |
| NWS api.weather.gov | WIRED | public domain | keyless, User-Agent | USA alerts/forecast |
| RainViewer radar | CATALOG | UNKNOWN in repo | keyless | global radar mosaic |
| Windy weather | FADED | UNKNOWN in repo for weather API (webcam terms separate) | keyed | global |

### Aviation (`aviation`)
Evidence: src/earth-provider-registry.ts (adsb.lol/OpenSky); src/dated-probes-2026-12-27.ts adsb-lol CONNECTION_TESTED. Gap: Receiver coverage holes = NO_DATA, never invented aircraft.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| adsb.lol | WIRED | personal use (repo) | keyless, ~500/day/IP | global receiver coverage, holes exist |
| OpenSky Network | DISCOVERED | research/personal terms (repo) | anonymous limited / account | global |
| ADS-B Exchange | DISCOVERED | UNKNOWN in repo — terms must be checked before any use | UNKNOWN | global receiver network |

### Maritime (`maritime`)
Evidence: src/earth-provider-registry.ts (Digitraffic/AISStream); src/research30-warnings.ts AIS shrink warning; src/fifty-b-lane15-digitraffic-marine.ts. Gap: Global keyless AIS does not exist in repo evidence; Baltic wired, rest NO_DATA.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| Digitraffic AIS (Fintraffic) | WIRED | CC BY 4.0 Fintraffic | keyless | Finland/Baltic only |
| AISStream | DO_NOT_GET | provider terms | API key | was global |
| MarineTraffic | FADED | UNKNOWN in repo | keyed/paid tiers | global AIS |
| AISHub / Open Waters | DISCOVERED | UNKNOWN in repo | keyed | global, shrinking Jan 1 2027 |

### Transport (`transport`)
Evidence: src/country-sources-data.ts transport leg; src/transit-geo-seams.ts; src/api-full-hookup-matrix.ts GTFS legs. Gap: No global transit truth; per-city feeds or NO_DATA.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| Mobility Database GTFS / agency GTFS-RT (MTA, TfL, SNCF…) | WIRED | per-agency terms | keyless mostly, some keys | cities with published feeds |
| Digitraffic trains/roads (Finland) | CATALOG | CC BY 4.0 Fintraffic (AIS row evidence; rail licence UNKNOWN in repo) | keyless | Finland |
| 511 / DOT incident feeds | FADED | per-state terms; 511NY approval-required | mixed | US states |

### News (`news`)
Evidence: src/local-news.ts (NewsAPI note); src/country-sources-data.ts news leg; src/api-acquisition-registry.ts newsapi SKIP. Gap: Local chains incomplete per country; GDELT/world fallback named as fallback.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| GDELT | WIRED | UNKNOWN licence detail in repo; keyless leg in use | keyless | global |
| Official RSS (papers/TV/gov) | CATALOG | publisher terms; headline/link-out | keyless | per-country chains, gaps named |
| Guardian API | FADED | UNKNOWN in repo until key leg tested | free key, owner tap | global |
| NewsAPI.org | DO_NOT_GET | dev-only terms, no production (repo) | free key | global headlines |

### Business (`business`)
Evidence: src/api-full-hookup-matrix.ts (FRED/BLS/BOE legs); 137 repo files mention business (scattered). Gap: Company-level global registry is a gap; macro legs wired only.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| FRED (fred.csv keyless / fred.series keyed) | WIRED | UNKNOWN licence detail in repo | csv keyless; series key stored | US macro series |
| BLS series | WIRED | UNKNOWN in repo | keyless leg | US labour stats |
| SEC EDGAR / company filings | DISCOVERED | UNKNOWN in repo | keyless, UA rules | US filers |
| OpenCorporates | DISCOVERED | UNKNOWN in repo | keyed | global registries |

### Government (`government`)
Evidence: src/api-full-hookup-matrix.ts (congress/census legs); 41 repo files mention government. Gap: Non-US government data mostly catalog/gap, not wired.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| Congress.gov | FADED | UNKNOWN in repo | key stored, untested | US federal bills |
| Census ACS | FADED | UNKNOWN in repo | key stored, untested | US demographics |
| data.gov / Socrata city portals (NYC Open Data) | CATALOG | NYC open data terms (repo); others per-portal UNKNOWN | keyless / optional token | US federal + cities |
| CourtListener | DISCOVERED | UNKNOWN in repo | free account | US courts |

### Environment (`environment`)
Evidence: src/api-full-hookup-matrix.ts (openaq leg); src/discovery-stac-registry.ts; 115 repo files mention environment. Gap: Air-quality leg faded until dated probe; station gaps = NO_DATA.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| OpenAQ | FADED | UNKNOWN in repo | key stored, untested | global air quality stations |
| USGS water / volcano HANS | WIRED | UNKNOWN licence detail in repo; US gov source | keyless | US + volcanoes |
| NASA FIRMS fires | WIRED | UNKNOWN licence detail in repo | keyed leg recorded-live | global fire detections |
| Copernicus Atmosphere / CAMS | DISCOVERED | UNKNOWN in repo | UNKNOWN | global |

### Disaster (`disaster`)
Evidence: src/api-full-hookup-matrix.ts disasters GDACS + usgs legs; src/country-sources-data.ts emergency leg. Gap: Local emergency feeds vary; official only, gaps named.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| GDACS | WIRED | UNKNOWN licence detail in repo | keyless | global disasters |
| USGS earthquakes | WIRED | UNKNOWN licence detail in repo; US gov source | keyless | global quakes |
| NASA EONET | WIRED | UNKNOWN in repo | keyless | global natural events |
| ReliefWeb | DISCOVERED | UNKNOWN in repo | keyless/appname | global humanitarian |

### Energy (`energy`)
Evidence: src/api-full-hookup-matrix.ts (eia/nrel legs); 31 repo files mention energy. Gap: No live grid truth wired; keyed legs faded until probes.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| EIA | FADED | UNKNOWN in repo | key stored, untested | US energy prices/stats |
| NREL | FADED | UNKNOWN in repo | key stored, untested | US renewables/EV |
| OpenChargeMap | DISCOVERED | UNKNOWN in repo | free key queue | global EV chargers |
| ENTSO-E / grid operators | DISCOVERED | UNKNOWN in repo | keyed/token | Europe grids |

### Health (`health`)
Evidence: src/api-full-hookup-matrix.ts openfda/pubmed legs; 264 repo files mention health (mostly UI, not data). Gap: No personal health data ever; public stats only, mostly gap.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| openFDA enforcement | WIRED | UNKNOWN in repo | keyless | US recalls/enforcement |
| PubMed E-utilities | WIRED | UNKNOWN in repo | keyless | global biomedical literature |
| WHO data / GHO | DISCOVERED | UNKNOWN in repo | keyless claimed, unverified | global health stats |
| CDC WONDER / data.cdc.gov | DISCOVERED | UNKNOWN in repo | keyless Socrata claimed, unverified | US |

### Education (`education`)
Evidence: src/api-full-hookup-matrix.ts openlibrary leg; 28 repo files mention education. Gap: Education stats are a discovered gap, not wired.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| Open Library | WIRED | catalogue metadata; licence UNKNOWN in repo | keyless | global books |
| UNESCO UIS | DISCOVERED | UNKNOWN in repo | UNKNOWN | global education stats |
| World Bank EdStats / WDI | DISCOVERED | UNKNOWN in repo | keyless claimed, unverified | global indicators |
| Internet Archive | CATALOG | per-item licence UNKNOWN | keyless search leg named | global |

### Tourism (`tourism`)
Evidence: src/api-full-hookup-matrix.ts nps/ridb legs; src/landmark-windows.ts; 10 repo files mention tourism. Gap: Tourism cams link-out only; no global POI truth wired.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| NPS parks API | FADED | UNKNOWN in repo | key stored, untested | US national parks |
| RIDB recreation.gov | FADED | UNKNOWN in repo | phone-required signup, blocked | US facilities/campsites |
| Wikivoyage | DISCOVERED | CC licence claimed generally; UNKNOWN in repo | keyless | global guides |
| OpenTripMap | DISCOVERED | UNKNOWN in repo | keyed | global POI |

### Sports (`sports`)
Evidence: src/api-full-hookup-matrix.ts openf1/jolpica legs; src/api-rotation.ts sports rows. Gap: No dated sports probe yet; scores never invented.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| OpenF1 | DISCOVERED | UNKNOWN in repo | keyless leg configured | F1 sessions |
| Jolpica F1 | DISCOVERED | UNKNOWN in repo | keyless leg configured | F1 results |
| TheSportsDB | CATALOG | UNKNOWN in repo | keyless/free key | multi-sport |
| NHL / MLB official stats APIs | CATALOG | UNKNOWN in repo | keyless claimed, unverified | US leagues |

### Science (`science`)
Evidence: src/api-full-hookup-matrix.ts crossref/arxiv/openalex/semanticscholar legs. Gap: 429 = hard stop; no fallback hop invented.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| Crossref | WIRED | metadata; licence UNKNOWN in repo | keyless | global scholarly |
| OpenAlex | WIRED | UNKNOWN in repo | keyless | global scholarly graph |
| arXiv | WIRED | per-paper licence; metadata leg only | keyless Atom | preprints |
| Semantic Scholar | FADED | UNKNOWN in repo | unauthenticated shared pool | papers |

### Space (`space`)
Evidence: src/earth-provider-registry.ts WhereTheISS row; src/api-full-hookup-matrix.ts launchlibrary leg. Gap: Propagated TLE position labelled predicted, never live-measured.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| WhereTheISS | WIRED | free API (repo) | keyless | ISS position |
| CelesTrak TLE | CATALOG | UNKNOWN in repo | keyless | satellite elements |
| Launch Library 2 | DISCOVERED | UNKNOWN in repo | keyless leg configured | global launches |
| NASA APOD / api.nasa.gov | FADED | UNKNOWN in repo | key stored, no leg wired | imagery |

### Crypto / DEX-CEX (`crypto-dex-cex`)
Evidence: src/dex-registry.ts; src/api-full-hookup-matrix.ts market/crypto/defillama legs; 588 repo files mention crypto. Gap: Prepare-only, CAN_EXECUTE=false; no signing/trades ever from catalog.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| CoinGecko | WIRED | UNKNOWN licence detail in repo | keyed leg recorded | global prices |
| DefiLlama | WIRED | UNKNOWN in repo | keyless | chains/TVL/DEX |
| DexScreener / GeckoTerminal | CATALOG | UNKNOWN in repo | keyless rows | DEX pairs |
| Exchange public APIs (Coinbase/Kraken/Binance US) | CATALOG | per-exchange terms UNKNOWN in repo | keyless public | CEX spot |

### Bot Ops (`bot-ops`)
Evidence: src/worker-engine.ts / worker-runtime.ts; src/tool-router-registry.ts; src/worlds/BotOpsDepthPanel.tsx; 25 repo files mention bot ops. Gap: No fabricated worker counts; spawn needs owner approval + real mission.

| Source | Status | Licence | Auth | Coverage |
|---|---|---|---|---|
| Internal worker heartbeat registry | CATALOG | internal; WORKERS ACTIVE = fresh heartbeats only (60s) | internal | MTI6 workforce |
| Tool Router registry | FADED | internal; grants disabled/grant-null until owner confirms | internal | bot tools |
| Bot DNA / principal registry | CATALOG | internal; unknown ids denied | internal | STAR + 12 Tribes + 7 Angels = 20 |
| External bot/agent APIs | DISCOVERED | UNKNOWN per provider | keyed mostly | varies |

## 15 priorities (ordered)
1. [energy/government/tourism/environment] Dated probes for KEY_STORED legs: EIA, Congress, Census, NPS, OpenAQ — Keys already stored; probe lifts faded honestly, no new signup.
2. [geographic] Geo hierarchy join (country>state>city>place) over world-geo-entity — Every other category hangs off place identity.
3. [all] Global source registry consolidation (this catalog as index, not copy) — One truth for licence/auth/status; duplicates hunted.
4. [camera] Camera gap audit next tranche of 129 gap countries — Whole-world claim owed; official feeds first.
5. [maritime] Maritime post-AISStream plan: Digitraffic + per-region official AIS — AISStream ends Dec 31 2026; never foundation.
6. [photography] Photography media library with per-item licence ledger (Openverse/Commons) — Per-photo licence or UNKNOWN; Flickr only per-photo checked.
7. [news] News local-chain gaps per country (RSS/GDELT), NewsAPI stays DO_NOT_GET — Free lawful chain; dev-only trap excluded.
8. [sports] Sports dated probes: OpenF1, Jolpica, TheSportsDB — Configured untested; one probe each, 429 hard stop.
9. [space] Space: Launch Library probe + CelesTrak TLE labelled predicted — Cheap keyless wins, honest labels.
10. [aviation] Aviation: OpenSky single-bbox recheck; ADS-B Exchange terms review only — adsb.lol carries; terms before any new leg.
11. [satellite] Satellite STAC discovery (Copernicus) licence/auth verification — DISCOVERED until terms proven.
12. [business] Business: SEC EDGAR keyless leg design — Company data gap; official source.
13. [health/education] Health/education stats: WHO + World Bank licence/auth check — DISCOVERED gaps; verify before catalog promotion.
14. [tourism] Tourism: NPS probe; RIDB stays owner phone-tap blocked — No bypass of phone gate.
15. [bot-ops] Bot Ops: heartbeat truth surface (0/NOT_CONNECTED until fresh) — Never fabricated worker counts.

## Five permanent capabilities
- **Global Source Registry** (CATALOG): One registry row per source: category, licence, auth, coverage, status, evidence, trap, fallback. This file is the category index; earth-provider-registry + api-full-hookup-matrix remain leg truth — consolidate, never duplicate rows. Evidence: src/earth-provider-registry.ts; src/api-full-hookup-matrix.ts; this catalog (22 categories).
- **Geo Hierarchy** (DISCOVERED): country > state/region > city > neighborhood > place, stable ids, parent links, coords never invented/swapped, aggregator never verifies. Normalize world-data/town-cameras/camera rows INTO world-geo-entity kinds. Evidence: src/world-geo-entity.ts kinds + source law; join itself not built.
- **Camera Network** (CATALOG): Per-camera rows (not just sources): category (12 subject), geo parent, media still/stream/link-out, status LIVE/NEAR_LIVE/STALE/OFFLINE/UNKNOWN, licence+attribution, broken-link handling. Still never live video. Evidence: src/world-camera-engine.ts; src/world-camera-registry.ts; 179=12+28+10+129 gap honest.
- **Media Library** (DISCOVERED): Per-item ledger: source, creator, licence (per-photo for Flickr/Commons), attribution string, captured/published date, geo parent, cache rights (Windy: no cache). UNKNOWN licence = not displayable as ours. Evidence: openverse/commons legs in src/api-get-b-keyless.ts; no ledger built yet.
- **Discovery Pipeline** (CATALOG): DISCOVERED > licence/auth/coverage check > CATALOG or FADED or DO_NOT_GET > owner-tap key if needed > dated probe > WIRED. Candidates never auto-activate accounts, paid services, or permissions; 429 hard stop. Evidence: src/complete-stack-architecture.ts discovery note; api-acquisition-registry SKIP/DEAD rows.

Verify: `node scripts/global-database-categories-test.mjs` (26 checks).
