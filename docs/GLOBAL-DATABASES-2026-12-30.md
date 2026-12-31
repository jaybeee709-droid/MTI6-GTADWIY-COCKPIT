# Global Databases — Lane M (2026-12-30, base 5c00fee)

Database-level registry for the owner's 22 database categories, built
on Lane F (`src/global-database-categories.ts`, category/source truth)
without duplicating it: `src/global-databases.ts` adds one row per
candidate **database**, referencing its Lane F category (`laneF`), or
`null` where the owner list is finer/new — buildings-3d, currencies,
security, property-cadastral are new; cameras vs webcam-directories
and quakes/fires/oceans/population/infrastructure are splits of F
camera/disaster/environment/government/energy. Nothing fetched,
wired, downloaded, or signed up for. Execution DISABLED.

## Laws

- **WIRED** only with repo evidence (dated probe / recorded leg cited
  per row). **CATALOG** = listed candidate, not wired. **FADED** =
  keyed/paid/licence-blocked, inert; either in the owner-tap queue
  (25 rows) or `blocked` DO_NOT_GET (AISStream ends Dec 31 2026,
  NewsAPI dev-only, private CCTV/enforcement) — never both.
  **GAP** = named missing slot, not a source, never coverage.
- **Metadata ≠ observations.** STAC catalogs, Mobility Database,
  data.gov/Socrata portals, Copernicus Marine index, CISA KEV,
  DexScreener indexes, cadastre portals are `metadata-catalog` rows:
  a listing proves a dataset exists, never that MTI6 holds its rows,
  scenes, parcels, or exposure. Kind is explicit per row
  (`metadata-catalog` / `observations` / `both` / `gap-slot`).
- **No bulk download violating licence/rate.** Every row carries a
  `bulkPolicy`: per-query/per-tile/per-item by default; OSM planet,
  Overture themes, building footprints, WorldPop rasters, CVE/breach
  corpora, parcel scrapes are explicitly not taken until licence is
  verified. Windy Webcams: no cache/archive. Flickr/Commons:
  per-photo licence, never blanket.
- **UNKNOWN licence stays UNKNOWN** (Skyline, EarthCam, ADS-B
  Exchange, MarineTraffic, most new candidates) — never invented.
- Whole-world done = false in all 22 categories. Camera gap stays
  129/179 countries; global keyless AIS, free live satellite,
  ownership truth, live grid truth do not exist in repo evidence.

## Counts (wired / catalog / faded / gap = total; tap-queue ⊂ faded)

| Category | Lane F | W | C | F | G | Total | Tap |
|---|---|---|---|---|---|---|---|
| geography | geographic | 2 | 1 | 1 | 1 | 5 | 1 |
| satellite-catalogs | satellite | 2 | 1 | 2 | 1 | 6 | 2 |
| buildings-3d | — new | 0 | 2 | 2 | 1 | 5 | 2 |
| cameras | camera | 1 | 0 | 2 | 1 | 4 | 1 |
| webcam-directories | camera | 0 | 1 | 2 | 1 | 4 | 2 |
| photos | photography | 1 | 2 | 1 | 1 | 5 | 1 |
| news | news | 1 | 1 | 2 | 1 | 5 | 1 |
| aircraft | aviation | 1 | 3 | 0 | 1 | 5 | 0 |
| ships | maritime | 1 | 1 | 2 | 1 | 5 | 1 |
| weather | weather | 2 | 1 | 1 | 1 | 5 | 1 |
| quakes | disaster | 2 | 1 | 0 | 1 | 4 | 0 |
| fires | environment | 2 | 1 | 0 | 1 | 4 | 0 |
| oceans | environment | 0 | 3 | 0 | 1 | 4 | 0 |
| businesses | business | 1 | 2 | 1 | 1 | 5 | 1 |
| population | government | 0 | 3 | 1 | 1 | 5 | 1 |
| currencies | — new | 1 | 1 | 1 | 1 | 4 | 1 |
| crypto | crypto-dex-cex | 2 | 2 | 0 | 1 | 5 | 0 |
| security | — new | 0 | 2 | 2 | 1 | 5 | 2 |
| government-open-data | government | 0 | 2 | 2 | 1 | 5 | 2 |
| property-cadastral | — new | 0 | 2 | 2 | 1 | 5 | 2 |
| transport-gtfs | transport | 1 | 2 | 1 | 1 | 5 | 1 |
| infrastructure | energy | 0 | 1 | 3 | 1 | 5 | 3 |
| **Total** | | **20** | **35** | **28** | **22** | **105** | **25** |

20 + 35 + 28 + 22 = 105 rows; every category names exactly one gap.
Zero-wired categories (honest): buildings-3d, webcam-directories,
oceans, population, security, government-open-data,
property-cadastral, infrastructure.

Key evidence anchors: Cesium OSM Buildings ULTRA_TAP
(`src/cesium-readiness.ts:47`, preview UNMEASURED); Frankfurter/ECB
fx leg + "a rate is never invented"
(`src/api-full-hookup-matrix.ts:138`); CISA KEV v2026.12.29
DISCOVERED_NOT_VERIFIED, only-if-runs-affected
(`src/research30-warnings.ts:201`); Copernicus Marine product index
(`src/discovery-stac-registry.ts:360`); NVD row
(`src/api-rotation.ts:60`). Full per-row citations live in the source.

## Local database seams (7)

| Seam | State |
|---|---|
| IndexedDB (CockpitDB) | **EXISTING v3, no bump** (`src/raw-archive.ts:5` stays v3; new store = separate v4 proposal, owner gate) |
| SQLite (WASM/OPFS) | NOT_CONNECTED seam |
| PostGIS | NOT_CONNECTED seam (needs a server MTI6 does not run) |
| SpatiaLite | NOT_CONNECTED seam (follows SQLite decision) |
| Parquet | NOT_CONNECTED seam (only for licence-allowed bulk extracts) |
| Apache Arrow | NOT_CONNECTED seam (columnar format, not a database) |
| S3 / object catalog | NOT_CONNECTED seam (listing metadata ≠ contents; keys owner hands) |

## Verify

`node scripts/global-databases-test.mjs` — 39 pass, 0 fail (repo
evidence strings, 22-category order, Lane F refs resolve, counts sum
per category and total, faded = tap-queue XOR blocked, metadata
kinds, zero-wired categories, 7 seams). No shared edits, no CSS, no
install, no full build (per lane rules).
