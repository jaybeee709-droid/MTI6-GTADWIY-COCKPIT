# Method Fetchers — Lane L, 2026-12-30

Base `5c00fee` (Lane J methods registry, 29 methods). Repo-first
audit; built ONLY the missing pure parsers/validators in
`src/method-fetchers.ts`. Fetch is injected; no network in the
module or tests. Execution DISABLED. No shared edits/CSS/install.

## Already in (cited, not rebuilt)

| Method | Existing evidence |
|---|---|
| SSE | `src/hooks-lane-a-sse.ts` — SseClient, parseSseChunk, sseUrlProblems |
| GTFS-RT protobuf | `src/guardian-keyless-world.ts` inspectGtfsRt (entity count + header ts) |
| HLS/still/live taxonomy | `src/live-video.ts` classifyLive (LIVE = playing or check ≤60s) |
| GitHub repo search | `src/live-data-tier11.ts` parseGithubRepoSearch |
| RSS catalog | `src/local-news.ts` LOCAL_RSS_CATALOG (catalog, no parser) |
| GeoJSON reads | `src/live-feeds-keyless.ts` USGS feed (ad-hoc, no validator) |
| STAC rows | `src/discovery-stac-registry.ts` (registry, no parser) |
| IndexedDB | `src/hooks/useCockpitDb.ts` v3 read-only probe |
| Manual import (narrow) | appearance preset `.json` + `image/*` inputs |

## Built here (pure, keyless, guarded)

- **Guards:** `SourceDeclaration` (licence/attribution/source/
  max-age) — UNKNOWN licence blocks display, attribution
  required; `freshnessLabel` gives age labels, never LIVE.
- **Injected fetch:** `fetchKeylessText` — HTTPS only, credentials
  in URL and key-shaped query params refused, size cap, 429 =
  hard stop, no retry.
- **RSS/Atom:** `parseRssAtom` (CDATA-safe, XXE entity/doctype
  refused, dated items).
- **GeoJSON:** `parseGeoJson` validator (types, coordinate range,
  feature count, computed bbox, null geometry legal).
- **OGC:** `parseOgcCapabilities` (WMS/WMTS/WFS, nested WMS
  layers, feature types, tile matrix sets, formats, exception
  reports refused as capabilities) + `ogcRequestUrl` builder.
- **GTFS static:** `validateGtfsStatic` over an unzipped bundle
  (required files, referential checks, stop coordinates);
  labelled SCHEDULED, never live.
- **GTFS-RT JSON:** `parseGtfsRtJson` (header version/timestamp,
  trip-update/vehicle/alert counts); labelled PREDICTED.
- **STAC:** `parseStac` (Catalog/Collection/Item/ItemCollection,
  licence required for display, assets, link rels, datetime).
- **HLS:** `parseHlsPlaylist` (master/media, variants, ENDLIST =
  VOD); playlist alone never claims LIVE.
- **MJPEG:** `mjpegBoundary` + `sniffJpegFrame`; one frame = STILL.
- **CSV/JSON dataset:** `parseCsv` (RFC 4180 quoting, ragged-row
  and duplicate-header flags), `parseJsonDataset`.
- **GitHub repo metadata:** `parseGithubRepoMetadata`; labelled
  metadata-as-of-fetch, never a live-data substitute.
- **Manual file import:** `classifyManualImport` (kind by name +
  head, size cap, extension/content mismatch); owner file pick
  only, nothing uploaded.
- **Local IndexedDB/file:** `LOCAL_STORE_SEAM` + record envelope;
  store stays v3, no bump, no new store.
- **RTSP/device/LAN:** `OWNER_DEVICE_SEAM` NOT_CONNECTED,
  authorized-owner only; no connect/scan function exists,
  third-party devices refused by design.

## Counts per method (19)

**1 WIRED_EVIDENCED / 14 SEAM_PARSER_BUILT / 2
SEAM_PARTIAL_EXISTING / 1 RECOGNIZED_ONLY / 1 NOT_CONNECTED.**

- WIRED_EVIDENCED (1): geojson (USGS leg already-in + validator).
- SEAM_PARSER_BUILT (14): rss, atom, ogc-wms, ogc-wmts, ogc-wfs,
  gtfs-static, gtfs-rt, stac, hls, mjpeg, csv-dataset,
  json-dataset, github-repo-metadata, manual-file-import.
  Parser built ≠ leg measured; each gate names the measured
  keyless leg + licence check still owed.
- SEAM_PARTIAL_EXISTING (2): sse, local-indexeddb-file.
- RECOGNIZED_ONLY (1): gtfs-zip (recognized; safe unzip seam owed).
- NOT_CONNECTED (1): rtsp-device-lan (owner ruling + gateway
  transcode first; never LAN scanning/third-party cameras).

## Wiring status

Model + parsers only — no shared-file edits, nothing in the app
imports it yet. Next slice: gateway/panel consumers call the
parsers behind Lane J fallback selection, with a
`SourceDeclaration` per leg and freshness labels surfaced.

Tests: `scripts/method-fetchers-test.mjs` — 47/47 passed
(fetch tripwire; Lane J suite re-run 30/30). No install, no CSS,
no shared edits, no full build.
