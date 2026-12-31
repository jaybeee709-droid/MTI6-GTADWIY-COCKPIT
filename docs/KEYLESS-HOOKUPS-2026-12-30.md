# Keyless hookups — Lane K (2026-12-30, base `5c00fee`)

Owner: every hookup except API keys/wallets. This lane audits the
repo queues for **missed lawful keyless legs** (public no-key /
downloadable / RSS / GeoJSON / repo / manual / local) and defines
the missing gateway legs. Nothing signed up, no key fetched, no
wallet, no execution. `CAN_EXECUTE=false`, UNKNOWN never zero.

Files (new, disjoint; no shared edits/CSS/install/full build):

- `src/keyless-hookups-20261230.ts` — leg definitions + already /
  tap / avoid / gap rows + integrator rows + validator
- `scripts/keyless-hookups-20261230-test.mjs` — fixture-only test
- this doc

## Audit denominators (base `5c00fee`, re-derive live at integration)

| Surface | Count | Evidence |
|---|---|---|
| Provider seed | 999 / 2,100 (shortfall 1,101) | `src/provider-registry-2100.ts`; seed test pins |
| Hookup matrix | 179 rows (KEY_STORED 25, CONFIGURED_UNTESTED 14, WIRED_KEYLESS_UNTESTED 40, CONNECTION_TESTED 30, RATE_LIMITED 1, UPSTREAM_ERROR 2, RECORDED_LIVE 19, LOCAL_ONLY 10, NOT_CONNECTED 38) | `src/api-full-hookup-matrix.ts` `apiHookupCounts()` |
| Gateway census | 207 actions / 140 families (88 keyless families) | `src/gateway-action-census.ts` |
| Global database categories | 22 categories / 86 sources (WIRED 28, CATALOG 13, FADED 18, DISCOVERED 25, DO_NOT_GET 2) | `src/global-database-categories.ts` |
| Universal connector | 14 profiles (auth A public-no-key 6, bright 4, faded 10) | `src/universal-connector-registry.ts` |
| Research queues | research30: 6 legs + 5 catalog; research30 cameras tap queue; research2928 catalog | `src/research30-*.ts`, `src/research2928-*.ts` |

Method: every non-WIRED global-db source, every universal profile,
and the research queues were checked against gateway census
families/actions and the matrix. A source with a client-side seam
but **no gateway family/action** counts as a missed gateway leg
(the seam is named, never rebuilt or re-claimed). Licence/URL
evidence was read from official docs 2026-12-30; **UNKNOWN licence
= catalog/gap, never wired**; keyed/OAuth/paid/approval = faded
tap-queue only.

## Counts (derived in code, parts sum to total)

| Bucket | Count |
|---|---|
| Wired-new leg definitions (CONFIGURED_UNTESTED, dated probe owed) | 15 |
| Already in (checked, cited, not rebuilt) | 12 |
| Tap queue (keyed/OAuth/paid/approval, faded inert) | 20 |
| Avoid (DO_NOT_GET / terms-barred display) | 3 |
| Gap (licence UNKNOWN / personal-only / undocumented, faded inert) | 12 |
| **Total rows** | **62 = 15+12+20+3+12** |

## Wired-new legs (15) — CONFIGURED_UNTESTED, never LIVE

| Action | Upstream template | Licence (official, 2026-12-30) | Freshness |
|---|---|---|---|
| `worldbank.indicator` | `api.worldbank.org/v2/country/{ISO3}/indicator/{INDICATOR}?format=json` | CC BY 4.0 unless indicator metadata differs | Annual lagged |
| `unesco-uis.indicator` | `api.uis.unesco.org/api/public/{path-from-OpenAPI}?indicator=&geoUnit=` | CC BY-SA 4.0 | Release snapshot |
| `who-gho.indicator` | `ghoapi.azureedge.net/api/{INDICATOR}?$top=&$filter=` | CC BY 4.0 unless indicated otherwise | Annual lagged |
| `cdc-socrata.dataset` | `data.cdc.gov/resource/{ALLOWLISTED_ID}.json?$limit=` | Per-dataset, generally public domain + credit/no-endorsement | Per-dataset |
| `gdelt.doc` | `api.gdeltproject.org/api/v2/doc/doc?query=&mode=ArtList&format=json` | Unlimited use incl. commercial, citation+link; articles are publishers' | Near-realtime index |
| `panoramax.search` | `api.panoramax.xyz/api/search?ids={ID}` | Per-picture, mostly CC BY-SA 4.0 / Licence Ouverte | Dated still |
| `overture.stac` | `stac.overturemaps.org/catalog.json` | Per-theme: CDLA/Apache/CC0 places, ODbL others, addresses mixed | Monthly release |
| `copernicus.csv-catalogue` | `api.csv.dataspace.copernicus.eu/odata/v1/Csvs?$top=` | Copernicus free/full/open + attribution; metadata only, download = tap | Daily catalogue |
| `digitraffic.rail` | `rata.digitraffic.fi/api/v1/live-trains/station/{STATION}` | CC BY 4.0 Fintraffic | Near-realtime, Finland |
| `digitraffic.road` | `tie.digitraffic.fi/api/traffic-message/v2/{type}` | CC BY 4.0 Fintraffic; v2 only (v1 deprecated) | Near-realtime, Finland |
| `wikivoyage.search` | `en.wikivoyage.org/w/api.php?action=query&list=search` | CC BY-SA 3.0 text; images per-file | Community guide |
| `celestrak.gp` | `celestrak.org/NORAD/elements/gp.php?CATNR=&FORMAT=CSV` | US-gov data via CelesTrak usage policy; cache ≥2h cycle | Epoch elements, predicted |
| `dexscreener.pairs` | `api.dexscreener.com/latest/dex/search?q=` | API terms: commercial allowed, revocable, no competing product | Near-realtime index |
| `geckoterminal.pools` | `api.geckoterminal.com/api/v2/networks/{NET}/trending_pools` | CoinGecko terms, attribution, keyless ~5/min not for production polling | Near-realtime index |
| `official-rss.feed` | `https://{allowlisted official feed}` | Publisher terms per feed; headline/link-out only | Feed publish time |

Guards (in code per leg): one upstream call per action, allowlisted
params/hosts/datasets, bounded rows, tap-to-fetch + cache where
quota is shared (GDELT 1/5s, GeckoTerminal ~5/min, CelesTrak 2h
cycle), 429/non-200 hard stop with no retry hop, absent = null
never 0, attribution rendered wherever data shows, observation
only — no trade/route/signing from any leg.

Honesty notes: UNESCO exact indicator-data path and Panoramax bbox
search shape are **probe-confirmed from official OpenAPI/docs**,
not asserted here. CDC leg stays NO_DATA until the integrator
names one allowlisted dataset with its licence/methodology (repo
deferral condition). Overture leg is catalogue-only; bulk
GeoParquet extract is a separate owner-ruled file-dataset step.
Copernicus leg is catalogue metadata only; product download is
tap-queue (free account). DexScreener/GeckoTerminal/GDELT/
Panoramax/Digitraffic have client seams already — the gateway
leg definition is the missing piece.

## Already in (12) — cited, not rebuilt

Wikimedia Commons, SEC EDGAR (global-db DISCOVERED is stale vs
census), Internet Archive, OpenF1+Jolpica, Launch Library 2,
OpenSky (502 recorded, adsb.lol carries), NYC Socrata, Kraken
public WS, research30 six legs, manual CSV import, GitHub API +
Open-Meteo, Semantic Scholar (429 hard stop recorded).

## Tap queue (20) — faded inert, owner tap only

GeoNames, Flickr, Windy, Cesium ion, MarineTraffic, AISHub,
Guardian, OpenCorporates, CourtListener, key-stored probe batch
(OpenAQ/EIA/NREL/NPS/Congress/Census/NASA APOD — stored ≠
connected), OpenChargeMap, ENTSO-E, RIDB (phone), OpenTripMap,
**ReliefWeb** (pre-approved appname since 2025-11-01),
**data.gov** (GSA docs require api.data.gov key; CKAN keyless
evidence conflicts with 2026 migration — never wire on conflict),
TheSportsDB (test key ≠ production), EarthCam (paid licence),
Noozra (key + saved card), Copernicus download. Each: official
screen prepared, secure paste, dated TEST LIVE; skip on hard
captcha/charge/ID beyond owner ruling.

## Avoid (3)

NewsAPI.org (dev-only DO_NOT_GET), AISStream (ends 2026-12-31),
Coinbase Exchange market-data **display** (terms bar
redistribution/display outside own organisation without written
consent — link-out only).

## Gap (12) — licence UNKNOWN / personal-only / undocumented

Skyline, ADS-B Exchange, mixed 511/DOT, **RainViewer**
(personal/educational/small-community free API — commercial terms
case-by-case), NHL/MLB (undocumented, personal/non-commercial),
Kraken REST (no reuse licence stated), CAMS, OAIO, zachlagden,
env-streams 19 unlicensed, Bot Ops internal registries, external
bot APIs. Licence audit from primary source first; only then
propose wiring or tap-queue.

## Integrator rows (shared files — not edited in this lane)

Exported as `KEYLESS_HOOKUP_INTEGRATOR_ROWS` (15 rows). Per leg:
add census family = action prefix, action = leg id, handler
`netlify/functions/mti6-proxy-keyless-20261230.mjs` (integrator
creates; allowlisted params, bounded rows, 429 hard stop),
`keyEnvNames: []`, matrix row status `WIRED_KEYLESS_UNTESTED`
(leg state `CONFIGURED_UNTESTED`), guard tier = read-only keyless
with per-leg cooldowns (GDELT ≥5s, GeckoTerminal ≥60s cache,
CelesTrak ≥2h cache, Digitraffic gzip + Digitraffic-User header),
panel renders CONFIGURED_UNTESTED + attribution + freshness,
faded/inert until the dated probe passes. Census/matrix counts
move 207/140 → 222 actions / up to 155 families and matrix
179 → 194 rows **only when the integrator lands handler + rows
together**; until then counts stay as audited above. Seed stays
999/2,100 — these legs add no provider-seed rows (providers
already named in seed/catalogs; integrator dedupes by name if a
seed row is missing).

## Verification

`node scripts/keyless-hookups-20261230-test.mjs` — fixture-only,
no network: validator clean, counts sum, audit denominators
pinned, wired-new ids absent from gateway census at base,
UNKNOWN-licence never wired, tap/avoid/gap faded-inert,
integrator rows complete. No full build (lane rule); TypeScript
shape follows `src/research30-legs.ts` pattern.
