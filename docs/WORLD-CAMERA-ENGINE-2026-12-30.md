# World Camera Engine — Lane B (2026-12-30, base eda2248)

Depth-2 lane: no workers spawned; slices (audit / category registry /
info window / status+broken-link / test / doc) run by the lane lead
itself. Repo-first: build ONLY what was missing. No shared App/nav/
pins/package edits, no new CSS, no fetch, no signup. Execution DISABLED.

## Already in (audited, not rebuilt)

- `src/world-camera-registry.ts:12-24` media/state/source model;
  `:35-64` wired map-leg meta; `:70-126` world candidates;
  `:133-159` US/world coverage + `CAMERA_SCOPES` (geographic scopes,
  not subject categories); `:202-208` rules (still is still, blocked
  is a gate, source+licence+attribution+timestamp).
- `src/research2928-worldcams.ts:20-30` per-country traffic classes;
  `:159-185` 177-country spine + Hong Kong/Singapore rows;
  `:208-223` map pin model (no category/state/city/status/actions);
  `:224-253` validator.
- `src/town-cameras.ts:15-22` town/stream model (streams UNMEASURED);
  `:114-130` `streamsForTown`/`nearbyCameras`; `:155-165` wildlife/fish.
- `src/fifty-b-cameras.ts:19-33` freshness FRESH/STALE/UNKNOWN_AGE/
  LINK_OUT at 3x cadence — no LIVE/NEAR_LIVE/OFFLINE derivation.
- `src/camera-safety.ts:57-68` owner-camera status + stream-label law
  (JPEG still = NEAR-LIVE, never live video) — owner cams, not world.
- `src/LiveFeedsPanel.tsx:10-80` keyless feed panel (not cameras);
  `src/worlds/TownCamerasPanel.tsx` and
  `src/components/settings/WorldCameraRegistryPanel.tsx` render the
  registries above.
- DriveBC already tested, not duplicated:
  `src/research30-cameras.ts:12-38` (CONNECTION_TESTED 2026-12-27,
  1,072 cams dated, live API pin, OGL-BC).

## Coverage truth carried, not inflated

Whole-world traffic cameras are **NOT done**: 179 country rows =
12 wired + 28 catalog + 10 faded + **129 gap**
(`src/gateway-action-census.ts:120`). Delta for integrator: the base
rows in `research2928-worldcams.ts` alone still derive 10/14/10/145
(`docs/RESEARCH2928-WORLDCAMS-2026-12-29.md:52`); the 12/28/10/129
split includes `worldcams2-*` overrides not merged into those rows,
so the registry panel's derived by-class counts and the census
record disagree until someone merges the overrides into one home.
This lane records both facts; it does not silently pick one.

## Built (missing only): `src/world-camera-engine.ts`

### 12 subject categories, honest coverage

| Category | Coverage | Evidence anchor |
|---|---|---|
| highway/traffic | WIRED | census:120; registry:73 DriveBC; research30:12-38 |
| city | WIRED | registry:63 Toronto, :49 Austin, :40 TfL, :96 Seattle LOCATION_ONLY |
| transit | UNKNOWN_GAP | no transit leg; TfL JamCams are road cams |
| airport | UNKNOWN_GAP | doc mention only (GPS matrix:1079), no leg/catalog row |
| harbor/marina | CATALOG_LINK_OUT | registry:122 Panomax port blocked, :124 Webcamtaxi ports |
| beach | CATALOG_LINK_OUT | registry:123 Surfline, :124 beaches, :89 explore.org |
| mountain | WIRED_PARTIAL | registry:98 Ashcam tested; :121-122 ski partner-blocked |
| national park | FADED_BLOCKED | registry:71 NPS key stored untested; park streams UNMEASURED |
| weather | WIRED_PARTIAL | registry:74 Finland road weather tested; GEO stills TownCamerasPanel:102 |
| wildlife | CATALOG_LINK_OUT | registry:89 explore.org, :119 Cornell; town-cameras:155 |
| construction | UNKNOWN_GAP | nothing catalogued; rights check before any row |
| tourist | CATALOG_LINK_OUT | registry:87 EarthCam, :88 Skyline, :121-122 partner-blocked |

No category claims whole-world completeness (`wholeWorldDone: false`
enforced). UNKNOWN is never zero and never invented coverage.

### Info window model + validator

`buildCameraInfoWindow` / `validateCameraInfoWindow`: location
(lat/lon/label), country, state/province (null = UNKNOWN), city
(null = UNKNOWN), name, feed (kind/url/sourceUrl), source
(provider/attribution/licence), last update, derived status + honest
label, actions expand/zoom/fullscreen/nearby/return-to-globe
(return always available; expand/fullscreen only for inline still/
stream feeds that are not OFFLINE; link-out/location-only never
offer inline expand), nearby ids, broken-link verdict. Validator
rejects still-labelled-LIVE, status that does not match feed-kind+age
derivation, UNKNOWN provider behind LIVE/NEAR_LIVE, future stamps,
non-http(s) feed URLs, empty-string state/city, self/duplicate nearby.

### Status derivation (feed kind + age)

`deriveCameraStatus`: LIVE only for a stream measured playing with a
non-contradictory timestamp; still photo fresh within 3x cadence
(aligns fifty-b) = NEAR_LIVE, beyond = STALE, beyond 24h = OFFLINE,
no timestamp = UNKNOWN; **a still photo is NEVER live video**;
link-out/location-only = UNKNOWN (unmeasured at source); unreachable
or no feed = OFFLINE; future timestamp = UNKNOWN.

### Broken-link handling

`classifyBrokenLink`: 404/410/redirect-loop = BROKEN_PERMANENT →
OFFLINE, keep record + official source link, weekly recheck, never
fabricate a replacement URL; 5xx/429/timeout/DNS/TLS = transient →
keep last-good labelled STALE, backoff retry; 401/403 = BLOCKED gate
(never route around), except signed-URL expiry (Windy ~10 min
registry:37, Singapore ~15 min registry:78) → re-query source first;
200-but-HTML = CHANGED (error page/login wall, never render as a
frame); no probe = UNKNOWN.

## Test

`node scripts/world-camera-engine-test.mjs` — plain node, no install,
no full build: **53 pass, 0 fail**. Includes cited-line evidence
checks against the already-in files above.

## Wiring (integrator, not done here)

1. Lazy-load `src/world-camera-engine.ts` beside
   `WorldCameraRegistryPanel` / town camera pins; render category
   chips from `CAMERA_CATEGORIES` (faded for UNKNOWN_GAP/FADED_BLOCKED,
   tap explains what turns it on).
2. Map pin tap → `buildCameraInfoWindow(...)` from pin + registry row
   (category assigned at source/catalog level, never guessed per
   camera); nearby via existing `town-cameras.ts:126 nearbyCameras`;
   return-to-globe closes the window to the globe view.
3. Feed probe results → `classifyBrokenLink` before changing any
   camera's displayed status; expired signed stills re-query first.
4. Reconcile the 179 split into one derived home (merge worldcams2-*
   overrides into `WORLD_CAM_ROWS` or derive counts from census) —
   until then quote 12/28/10/129 with its census source.
5. Category gaps owed research (no build claim): transit, airport,
   construction official free sources; NPS dated test turns national
   park bright; feratel/Panomax partner approval is an owner decision.
