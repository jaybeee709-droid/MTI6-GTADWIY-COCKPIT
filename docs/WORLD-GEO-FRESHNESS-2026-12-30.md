# World Geo Entity + Freshness Controls — Lane C, 2026-12-30

Base `eda2248` (detached worktree). Repo-first: audited first, built
only the missing contract. No shared files, nav, pins, package.json,
or CSS touched; nothing wired into a surface yet (wiring below).
Execution DISABLED; this module has no execution surface.

## Already in (audited, not duplicated)

- **One map / pins**: `src/one-map.ts:26-27` `OneMapPin`/`OneMapState`
  (shared centre/zoom/filter/pin), `src/one-map.ts:100`
  `ExchangePlace` (city-level, `truth:'DISCOVERED'`). Ad-hoc pin
  shapes — no entity id scheme, source, or freshness.
- **Bundled geography**: `src/world-data.ts:33` `WorldGeoFeature`,
  `:42` `WorldGeoCity`, `:47` `WorldGeoData` (countries/states/cities,
  label points + rings). No ids, source, verification, or timestamps.
- **Camera sources**: `src/world-camera-registry.ts:13` `CameraState`,
  `:18` `WorldCameraSource` — source-level rows (region/country/media/
  licence/refresh), not per-camera geo entities with coords.
- **Business pins**: `packages/knowledge-data/src/world-engine-map.ts:62`
  `FREE_ROAM_LEVELS` (World→Country→State→City→Neighborhood→District→
  Business), `:83` `BusinessRecord`, `:98` `businessPinRefusal`
  (provenance + recorded coords or no pin). Business-only.
- **Canonical entities**: `packages/knowledge-data/src/entity-data.ts:10`
  `CanonicalEntity` — chains/assets, no geography/coords/source time.
- **Globe honesty labels**: `src/globe-data-honesty.ts:153`
  `GLOBE_DATA_LEGEND`, `:211` `globeSnapshotAge` (one 5m/60m bucket
  pair for every kind), `:239` `globeCoordinateState`
  (UNKNOWN/OUT_OF_RANGE/SWAP_SUSPECT, never 0,0, never swapped),
  `:321` `aerospaceTruthLabel` (60s/5m, aerospace only).
- **Observation provenance**: `src/live-data-core.ts:39` `ObsStatus`
  (LIVE/CACHED/STALE/NO_DATA), `:41` `Observation`;
  `src/ProvenanceChip.tsx:19` renders source/status/fetch-time/chain.
  Per-figure TTL freshness, not per-geo-kind.
- **Encyclopedia provenance**: `packages/knowledge-data/src/encyclopedia-provenance.ts:20`
  `ImportProvenance`, `:31` `EvidenceObservation`, truthState literal
  `UNVERIFIED` — record provenance, no geo/freshness derivation.
- **PocketWorld leg already in**: `src/research30-legs.ts:37`
  `pocketworld.earth` (CONFIGURED_UNTESTED aggregator; per-payload
  source_kind/status/simulated/stale, never blanket LIVE; primary
  legs preferred), `:109` Windy webcam leg catalog-faded/not wired.
- **AllRatesToday reference already in**: `src/research30-legs.ts:29`
  `allratestoday.ecb` (REFERENCE_DAILY_NOT_LIVE, attribution link
  required). Reference-rate surface, not a geo source; untouched.

**Missing** (the gap built here): one geographic entity shape
(country/state/city/place/camera/…) with canonical ids, coords,
source and verification; per-kind freshness thresholds; a
Source→Verification→Timestamp→Normalization→WorldEngine→Globe
pipeline validator; PocketWorld supplementary policy as constants
consumers cannot re-derive weaker.

## Built

`src/world-geo-entity.ts` (pure, dependency-free, fetches/renders
nothing):

- **Kinds**: region, country, state, city, neighborhood, place,
  landmark, business, exchange, camera, sensor, hazard.
  Point kinds require recorded coords for globe eligibility; area
  kinds may carry polygon/label geography elsewhere with null point.
- **Canonical ids**: `<kind>:<slug>` (`country:us`, `state:us-ny`,
  `city:us-ny-new-york-city`, `camera:caltrans-i5-north`) via
  `makeGeoEntityId`/`parseGeoEntityId`; bad slugs refused, never
  repaired. `parentId` chains city→state→country→region.
- **Entity**: name, parentId, countryCode (as recorded, never derived
  from name), coords `{lat,lon,precision}` or null (never 0,0),
  `source {sourceId, provider, sourceKind, attribution, licence}`,
  verification DISCOVERED/RECORDED/VERIFIED/UNVERIFIED/REJECTED,
  observedAtMs/fetchedAtMs (null = not stated), upstreamStatus,
  simulated/staleFlag verbatim (null = not stated),
  corroboratedByPrimarySource.
- **Source controls**: `geoSourceCanVerify` — only PRIMARY_OFFICIAL /
  PRIMARY / OWNER_RECORDED can carry VERIFIED; aggregator/static/
  unknown sources cap at DISCOVERED/RECORDED (`geoEntityViolations`
  flags `verified-by-non-primary-source`).
- **Freshness**: `GEO_FRESHNESS_THRESHOLDS` per kind (MTI6 display
  policy, not a provider promise; provider cadence on its leg still
  governs fetching). Camera FRESH ≤10m / STALE >60m; sensor/hazard
  ≤15m / >2h; business ≤30d / >90d; place ≤30d / >180d; city/
  neighborhood/landmark/exchange ≤90d / >365d; region/country/state
  ≤180d / >730d — bundled geography still ages, never eternally FRESH.
  `deriveGeoFreshness` precedence: SIMULATED > OFFLINE > UNAVAILABLE
  > source stale flag > UNKNOWN (no/future timestamp, ageMs null,
  never 0/now) > FRESH/AGING/STALE by age. Observed time preferred,
  fetched fallback labelled. FRESH is never labelled LIVE.
- **Pipeline validator**: `GEO_PIPELINE_STAGES` =
  SOURCE→VERIFICATION→TIMESTAMP→NORMALIZATION→WORLD_ENGINE→GLOBE.
  `validateGeoPipeline(entity, stages, now)` checks stage claims
  against the entity (SOURCE pass needs a known source; VERIFICATION
  pass needs VERIFIED/RECORDED; TIMESTAMP pass needs a usable
  timestamp; NORMALIZATION pass needs a well-formed record), flags
  missing/duplicate/out-of-order/backwards-or-future stage times and
  pass-over-gap, and derives presentation:
  `GLOBE_CURRENT` (all pass, plottable, FRESH/AGING),
  `GLOBE_STALE_LABELLED` (all pass, STALE — shown labelled, never as
  current), `CATALOG_ONLY` (unverified, aggregator-only,
  OFFLINE/UNAVAILABLE/SIMULATED/UNKNOWN freshness, or no coords —
  faded/inert as a current pin), `REFUSED` (malformed/REJECTED).
  STALE/OFFLINE/UNAVAILABLE are surfaced, never substituted/invented.
- **PocketWorld policy**: `POCKETWORLD_POLICY` —
  SUPPLEMENTARY_NOT_FOUNDATION, canBeSoleSource=false,
  canVerifyEntity=false, primarySourcePreferred=true,
  simulatedNeverLive, staleSurfacedVerbatim, freshnessFallback
  UNKNOWN_FRESHNESS, Windy webcam leg NOT_WIRED_CATALOG_ONLY,
  commercial terms UNSTATED_VERIFY_BEFORE_COMMERCIAL_DISPLAY.
  Aggregator-only records stay CATALOG_ONLY until
  `corroboratedByPrimarySource` is true.
- `worldGeoHonestyViolations()` self-check; `WORLD_GEO_CAN_EXECUTE=false`.

## Test

`node scripts/world-geo-entity-test.mjs` — plain node (type-stripping
imports the pure .ts; no bundler, no network, fixtures only):
**29 passed, 0 failed**. Covers id round-trip/refusal, coord states,
threshold ordering + fast-vs-geography ages, freshness precedence and
boundaries, source-can-verify, PocketWorld constants, pipeline
presentations and stage-integrity flags. Fixtures prove the contract,
not any live source; no probe was run and none is claimed.

## Wiring owed (integrator, not done here — no shared edits)

1. Normalize producers into `GeoEntity` at ingest: world-data
   countries/states/cities (STATIC_BUNDLED, DISCOVERED until a primary
   source verifies), one-map exchanges, camera registry rows +
   per-camera feeds, BusinessRecord pins, PocketWorld payloads
   (AGGREGATOR_SUPPLEMENTARY, simulated/stale verbatim).
2. Globe/map pin rendering: gate on `validateGeoPipeline`
   presentation — GLOBE_CURRENT normal, GLOBE_STALE_LABELLED with
   STALE label, CATALOG_ONLY faded/inert with tap explanation,
   REFUSED never plotted. Reuse `globe-data-honesty` labels for
   rendering; this module is the derivation, not a second label set.
3. Provenance chip: surface entity source + freshness label beside
   the existing Observation chip; do not merge the two vocabularies.
4. Any future fetch cadence stays on each provider leg (quota
   governor); thresholds here govern labels only.
