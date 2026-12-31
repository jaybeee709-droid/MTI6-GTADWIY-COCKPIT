# World Camera Network + World Photography/Media Library — 2026-12-30 (Lane G)

Base `e97ab0f` (includes Lane B world-camera-engine + Lane C geo entity).
New: `src/world-camera-network.ts`, `scripts/world-camera-network-test.mjs`
(60 pass / 0 fail). No shared edits, no CSS, no install, no full build.
Execution DISABLED. This module catalogues **zero** new camera/photo rows —
it is the record schema + validator + hunt lists the rows must pass.

## Already in (repo-first audit, not rebuilt)

| Piece | Where | What it already does |
|---|---|---|
| Camera source registry | `src/world-camera-registry.ts:12-24,133-208` | SOURCE-level rows (region/country/media/state/access/licence/attribution/refresh), US/world coverage strings, CAMERA_SCOPES, prose rules: public/authorized only, no private cameras |
| Camera engine (Lane B) | `src/world-camera-engine.ts` | 12 subject categories, LIVE/NEAR_LIVE/STALE/OFFLINE/UNKNOWN derivation, broken-link handling, info window (country/state/city) + validator |
| Geo entity (Lane C) | `src/world-geo-entity.ts:34-48` | Shared entity/freshness contract; `camera` is a point kind, no feed/access semantics |
| Country coverage | `src/research2928-worldcams.ts:20-30`, `src/gateway-action-census.ts:120` | Per-country traffic classes; **179 = 12 wired + 28 catalog + 10 faded + 129 gap, whole-world NOT done** |
| Town / owner cameras | `src/town-cameras.ts`, `src/camera-safety.ts` | Town stream catalog (UNMEASURED); owner's own cameras — separate, never in the public network |
| Photos | `src/real-photo-pack.ts:27-44` | 25 verified Commons photos (attribution/license/sourceUrl/lat/lng; no kind, no capture-date field, no hierarchy) |
| Media sources | `src/town-media.ts:28-42`, `src/landmark-windows.ts:24-50` | Source templates (Commons/Openverse/Panoramax/NASA…), landmark photo/video rows |

Missing before this lane: a **per-camera record** with full place hierarchy,
a validator that **refuses** private CCTV / credential URLs in code (rules
were prose), per-continent **region-discovery hunt lists**, and a **dated
media-library record** separate from live.

## World Camera Network record

`WorldCameraRecord`: `id, name, category` (Lane B 12), `location`
(continent NA/SA/EU/AF/AS/OC/AN, country, state, city, neighborhood, street,
building, coords — null = UNKNOWN, never `''`, never 0,0), `provider`,
`feed {type, url, sourceUrl}`, `access`, `scope`,
`authorization {basis, evidenceUrl}`, `licence`, `attribution`,
`refresh.cadenceMin`, `freshness.lastUpdateMs`, `status` (must equal the
Lane B engine derivation), `observedPlaying`, `reachable`.

`validateWorldCameraRecord(record, nowMs)` → verdict + refusals/problems/fades:

- **REFUSED** (never catalogued, not faded-in): access ≠ `PUBLIC_AUTHORIZED`
  (`PRIVATE_CCTV`, `PRIVATE_RESIDENTIAL`, `ENFORCEMENT`, `CREDENTIAL_GATED`,
  `UNKNOWN_ACCESS`); scope ≠ `PUBLIC_SPACE`; authorization basis
  `NONE`/`UNKNOWN_BASIS`; any credential URL — userinfo (`user:pass@`),
  secret query params (`api_key`/`token`/`password`/…), non-http(s) schemes
  (rtsp/player protocols). Keys live in Netlify only, never in a record.
- **INVALID**: broken hierarchy (neighborhood/street without city, building
  without city/street), coords 0,0 or out of range, UNKNOWN provider, blank
  attribution/licence, future freshness stamp, hand-claimed status that
  disagrees with derivation (a still claimed LIVE fails here).
- **ACCEPTED_FADED**: licence UNKNOWN, coords UNKNOWN, link-out/location-only,
  status UNKNOWN/STALE/OFFLINE, authorization evidence uncited.
- **ACCEPTED_BRIGHT** only when none of the above: known licence, recorded
  coords, cited evidence, status LIVE (measured playing) or NEAR_LIVE still.

## Region discovery (hunt lists vs the 179)

`REGION_DISCOVERY`: one list per continent (7) of authority **types** to
hunt — highway/transport authority 511-style stills, city open-data traffic
layers, weather-service road cameras, park/port/airport-landside/transit-plaza
public webcams, observatory/volcano monitoring, tourism/ski/beach link-outs —
plus continent specifics (state/provincial 511 in NA, national open-data APIs
in EU, expressway authorities in AS, met/disaster offices for Pacific
islands in OC, research-station webcams only in AN; AF is the largest gap
share). Every list carries the same exclusions: never private CCTV,
residential, enforcement, credential-gated, or undocumented backends; a
public map alone is not a licence. These are hunt targets, **not coverage**:
coverage stays 179 = 12+28+10+129, whole-world NOT done, until per-camera
records pass the validator above.

## World Photography / Media Library (separate from live)

`MediaLibraryRecord`: `id, title, kind, location` (same hierarchy),
`capturedAt` (ISO date or null = UNKNOWN), `source {provider, sourceUrl,
mediaUrl}`, `attribution`, `licence`, `licenceUrl`, `userAuthorization`,
`isLive: false` (typed). Kinds (8): `SATELLITE, STREET_LEVEL, HISTORICAL,
LANDMARK, WEBCAM_STILL, TERRAIN, USER_AUTHORIZED, PANORAMA_360`.

`validateMediaRecord(record)`:

- Dated, **never LIVE**: `claimedLive` or `isLive !== false` is INVALID;
  `mediaDateLabel` always renders "Dated YYYY-MM-DD — photograph, not live"
  or "Date UNKNOWN — photograph, not live". An archived webcam still is a
  photograph with a capture time.
- Licence required or **UNKNOWN = faded/inert** (view at source only);
  blank licence is INVALID. Attribution UNKNOWN and capture-date UNKNOWN
  also fade; undated SATELLITE/WEBCAM_STILL/HISTORICAL fade (kind is
  meaningless undated).
- `USER_AUTHORIZED` without recorded authorization (who + scope) is
  **REFUSED**; credential URLs refused exactly as for cameras.

## Wiring owed (not in this lane — no shared edits)

1. Normalize existing registry/town rows into `WorldCameraRecord` at ingest
   and gate cataloguing on `validateWorldCameraRecord`; render bright/faded
   from the verdict, refused rows never stored.
2. Adapt the 25-photo pack + town-media results into `MediaLibraryRecord`
   (capture dates from Commons extmetadata) behind `validateMediaRecord`.
3. UI: camera pin/info window and media library panel consume verdicts +
   `mediaDateLabel`; discovery lists drive the gap-country hunt queue.
