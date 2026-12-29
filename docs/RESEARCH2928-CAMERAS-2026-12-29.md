# Research Dec 28-29 lane B — cameras (2026-12-29)

Owner Dec 29 "Build all that stuf up". Base b7c6b15.
NEAR-LIVE stills only, never LIVE VIDEO, no ID/plate/tracking,
no image bytes fetched/proxied (metadata + pinned image URL).
Execution DISABLED, CAN_EXECUTE=false, no signup/key.

## Census first — already present, not duplicated

- **Hong Kong TD traffic snapshots** (1,015 JPEGs/2min, reuse
  with acknowledgement): already gateway-wired as
  `cameras.hongkong` in `netlify/functions/mti6-proxy-cameras-keyless.mjs`
  (`parseHongKong`, static.data.gov.hk XML), in the census
  cameras family (`src/gateway-action-census.ts`),
  CONNECTION_TESTED 2026-12-27, registry `hongkong-td` in
  `src/world-camera-registry.ts`. Proposed `hktd.snapshots`
  NOT built.
- **Caltrans CWWP2 CCTV** (district catalog, public domain,
  don't bulk-open streams): already gateway-wired as
  `cameras.california` in `netlify/functions/mti6-proxy-cameras.mjs`
  (Caltrans ArcGIS CCTV, bbox-bounded, max 200), census cameras
  family, registry `caltrans` WIRED_GATEWAY (bulk streaming
  10+ needs written agreement). Proposed `caltrans.cameras`
  NOT built. Catalog mentions in `src/api-acquisition-registry.ts`
  (`dot-catalogs`), `src/gps-providers.ts`, `src/provider-hookups.ts`
  are consistent with the wired leg.
- **Austin traffic cameras**: map-only before this lane —
  `fetchAtd` ArcGIS in `src/worlds/WorldGlobe-camera-sources-2.ts`,
  registry `atd` WIRED_MAP, Socrata URL in `src/ultra-hd-earth.ts`,
  catalog row in `src/provider-hookups.ts`. No gateway action
  existed, so the gateway leg below is new; map fetcher untouched.

## New gateway legs (CONFIGURED_UNTESTED, probe owed)

Handler `netlify/functions/mti6-proxy-research2928-cameras.mjs`
exports `handleResearch2928CamerasLeg(action, payload, fetchImpl)`
(null for unknown) + `RESEARCH2928_CAMERAS_ACTIONS`.
One upstream call per action, fixed HTTPS hosts, allowlisted
params, 429/402 hard stop, absent=null.

### `austin.cameras` — City of Austin (Socrata)
- Upstream `https://data.austintexas.gov/resource/b4k4-adkb.json`,
  fixed `$where camera_status='TURNED_ON'`, explicit `$select`,
  `$limit` 1-100 (default 25). Payload: `{limit?}` only.
- Verified 2026-12-29 via dataset metadata
  `https://data.austintexas.gov/api/views/b4k4-adkb.json`:
  `licenseId: PUBLIC_DOMAIN`, attribution "City of Austin,
  Texas - data.austintexas.gov", 1,011 rows (826 TURNED_ON),
  fields `camera_id/location_name/camera_status/
  screenshot_address/location` (GeoJSON point [lon,lat]),
  screenshots published every 5 minutes, image host
  `cctv.austinmobility.io` (pinned; also `austintexas.gov`).
- Rows: id/title/status/lat/lon/imageUrl/modifiedDate,
  `capturedAt: null` (modified_date is catalog time, not
  image time). NEAR-LIVE_STILL, `liveVideo: false`.

### `iceland.webcams` — Vegagerðin
- Upstream `https://gagnaveita.vegagerdin.is/api/vefmyndavelar2014_1`
  (keyless JSON, ~499 views). Payload: `{limit? 1-100, road?}`.
  Whole catalog is one upstream call; answer bounded/filtered
  client-side, never bulk image fetch.
- Fields `Maelist_nr/Myndavel/Vegheiti/NrVegur/Skyring/Slod/
  Breidd/Lengd` from secondary field listing (2026-12-28/29);
  defensive parsing (array or wrapped array, absent=null,
  image URL pinned to `vegagerdin.is`).
- **Licence: CC BY secondary-reported only — CONFIRM official
  Vegagerðin terms before redistribution.** Every answer
  carries `licenceConfirmRequired: true` and Icelandic credit
  "Vegagerðin / Icelandic Road and Coastal Administration
  (vefmyndavelar)". Metadata only until confirmed.

## Warning catalog (no action)

- **Port of Rotterdam public webcams end 2026-12-31**
  (espionage advice; +26 Dutch traffic cameras offline —
  research queue 2026-12-28). DO_NOT_BUILD: no leg, no
  catalog action. Existing Rotterdam YouTube entries in
  `src/worlds/WorldGlobe-streams-data.ts` are a separate
  surface for integrator/owner review, untouched here.

## Registry / test

- `src/research2928-cameras.ts`: 2 legs, already-present
  evidence, Rotterdam warning, `research2928CamerasProblems()`,
  `RESEARCH2928_CAMERAS_CAN_EXECUTE = false`.
- `scripts/research2928-cameras-test.mjs`: node-only mock-fetch
  — both actions, NEAR-LIVE labels, pinned-host drops,
  absent=null, invalid params, unknown/duplicate actions → null,
  429/402 hard stops, 500/unreachable → 502.

## Shared lines needed (integrator only)

- `netlify/functions/mti6-proxy.mjs`: import
  `handleResearch2928CamerasLeg` + `RESEARCH2928_CAMERAS_ACTIONS`
  from `./mti6-proxy-research2928-cameras.mjs`; dispatch
  `austin.cameras` / `iceland.webcams` to it (null falls
  through); add both to the actions list + keyless providers
  list; guard entries in `mti6-proxy-guard.mjs` (keyless,
  low caps — Iceland whole-catalog call, keep per-minute low).
- `src/gateway-action-census.ts`: add `austin.cameras`,
  `iceland.webcams` to cameras family actions + provider line
  (Austin Socrata public domain; Iceland Vegagerðin
  licence-confirm), extraStep: CONFIGURED_UNTESTED, dated
  Deploy Preview probe owed, NEAR-LIVE stills never live video.
- Panel: mount registry rows (lazy panel) with NEAR-LIVE label,
  Austin attribution, Iceland licence-confirm flag; count pins
  +2 actions. Docs index entry for this file.

## Owed

- Dated Deploy Preview probes: `austin.cameras {limit:1}`,
  `iceland.webcams {limit:1}` (promote only on dated evidence).
- Official Vegagerðin licence confirmation before any
  redistribution/display beyond metadata.
- Integrator: dispatch/census/guard/panel/count wiring above;
  heavy verification (tsc/build/smoke/sweep) integrator-only.
