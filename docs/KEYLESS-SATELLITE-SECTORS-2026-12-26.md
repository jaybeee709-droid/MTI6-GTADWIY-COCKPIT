# Keyless satellite sector legs — 2026-12-26 (lane C)

Next legs from `src/satellite-live-feed-census.ts`, built as pure
request planners in `src/keyless-satellite-sectors.ts`:
**build-never-send**. No account, no key, no credits, no
requester-pays. Sending stays with the existing tile/viewer seam
plus owner tap, so new legs are `PLANNER_READY_NOT_CONNECTED`
until a viewer leg serves them and is measured. Imagery is dated
stills, never live video. Execution DISABLED.

## Legs (12: 9 planner-ready, 1 already wired, 2 verify slots)

| Leg | Route | Layer id (verified 2026-12-26) | Cadence |
|---|---|---|---|
| GOES-East GeoColor | GIBS WMTS | `GOES-East_ABI_GeoColor` | 10 min (already WIRED_FREE) |
| GOES-West GeoColor | GIBS WMTS | `GOES-West_ABI_GeoColor` | 10 min, ~40 min latency |
| Himawari Band 13 IR | GIBS WMTS | `Himawari_AHI_Band13_Clean_Infrared` | 10 min, ~40 min latency |
| Himawari GeoColor | GIBS WMTS | — VERIFY_ID_SLOT, no request | — |
| Meteosat MTG GeoColour | EUMETView WMS | `mtg_fd:rgb_geocolour` | 10 min |
| Meteosat MTG Cloud Type | EUMETView WMS | `mtg_fd:rgb_cloudtype` | 10 min |
| Meteosat MSG IR10.8 (0°) | EUMETView WMS | `msg_fes:ir108` | 15 min |
| Meteosat IODC Airmass/Ash/Fog RGB | EUMETView WMS | `msg_iodc:rgb_airmass` / `rgb_ash` / `rgb_fog` | 15 min |
| Meteosat IODC IR10.8 | EUMETView WMS | — VERIFY_ID_SLOT, no request | — |
| GEO Ring IR10.8 mosaic | EUMETView WMS | `mumi:worldcloudmap_ir108` | 3-hourly aggregate, 60N–60S |

Unverified ids are null slots, never invented: read the exact id
from GIBS WMTS / EUMETView WMS GetCapabilities before building a
request for them.

## Planner rules

- `gibsSectorTilePlan`: EPSG:3857 Level7 tiles (zoom 0–7), frame
  time `YYYY-MM-DDTHH:MM:SSZ` or `default`. A missing frame can
  return HTTP 200 with an empty PNG — viewer must treat an
  empty/transparent tile as NO_DATA, never clear sky.
- `eumetViewGetMapPlan`: WMS 1.3.0 GetMap on EPSG:4326; 1.3.0
  axis order is lat,lon, so the planner swaps the caller's
  lon/lat bbox. Size capped 64–2048 px.
- `planSectorForPlace(lat, lon)`: sector by census longitude
  split; |lat| > ~60 is a named NO_DATA GEO gap (polar orbiters
  only), verify slots named, "no live satellite video" always.
- `sectorFreshnessLabel`: DATED / STALE (>3× cadence) / UNKNOWN
  age. Unknown is not zero; nothing is ever labelled LIVE.
- Bad input, unknown leg, wrong transport, or verify slot all
  return `ok:false` with a NO_DATA reason and no URL.

## Attribution / licence

- GIBS: acknowledge NASA ESDIS/GIBS; upstream NOAA (GOES) and
  JMA (Himawari) credit. Keyless.
- EUMETView: credit EUMETSAT (GeoColour also credits NASA Black
  Marble night background); EUMETSAT data policy, <1h level-1
  licence limits apply. Keyless view; Data Store files (free
  account) are a separate census leg, not used here.

## Wiring

Minimal, non-conflicting: one honest paragraph in the existing
satellite-census block of `src/worlds/TownCamerasPanel.tsx`
(counts + planner-ready leg labels). No gateway, matrix, census
count, map-quality, reality-bubble, logo, or package files
touched. Coordinator integration (viewer tile seam consuming
these planners + measured connection test) is a later step;
until then nothing here claims connected.

Test: `node scripts/keyless-satellite-sectors-test.mjs`.
