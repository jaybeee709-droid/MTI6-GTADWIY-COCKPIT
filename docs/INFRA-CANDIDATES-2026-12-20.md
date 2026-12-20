# Infrastructure Candidates — CesiumJS + Satellite Intelligence / InterServer (Dec 20, 2026)

Owner ruling Dec 20: **do not add Temporal or the Earth View app.**
Just add CesiumJS to what we have, plus the satellite-intelligence
features from that catalog and other satellite apps, placed in-app
where they sit perfectly. Mappls viewer candidate also dropped.
Catalog + prototype seam only. Nothing installed, deployed,
purchased or connected. `CAN_EXECUTE=false`, NO_DATA never zero,
screens stay 25.

## Placement (smart, in existing architecture)

| Candidate | Role | Priority | Status |
|---|---|---|---|
| CesiumJS | Proposed primary 3D Ultra-HD globe renderer, all map screens | HIGHEST | PROTOTYPE_SEAM |
| InterServer VPS | Future persistent STAR/bot compute | MEDIUM | OWNER_GATED_PAID |

Rendered in Live Connections (`src/infra-candidates.ts` +
`LiveConnectionsPanel` section), beside the connection/wireless/
universal encyclopedias and API rotation governor. Satellite
intelligence features render in the Ultra-HD Earth panel
(`src/worlds/UltraHdEarthPanel.tsx`, 🛰️ SATELLITE INTELLIGENCE
card under the layers strip) — the same shared Earth used by
World / Earnings / Crypto / Free Roam.

## Satellite intelligence features (12, in-app)

NASA GIBS imagery, MODIS daily imagery, VIIRS day/night lights,
Blue Marble static base, image timelines + date picker, historical
before/after compare, environmental overlays, earthquake overlays,
regional satellite analysis, source timestamps + freshness, layer
opacity + attribution, Sentinel/Landsat/NOAA GOES provider list.
Each carries its placement and honest truth label
(KEYLESS_REFERENCE / STATIC_COMPOSITE / EXISTING_FEEDS /
LOCAL_RULE / NOT_CONNECTED) — imagery is dated, never live
footage; Blue Marble is a static composite.

## Honesty rules

- Cesium library (Apache-2.0) ≠ Cesium ion imagery: ion community is
  noncommercial only; imagery stays NOT_CONNECTED until the owner
  connects a licensed provider. The seam (`loadCesiumPrototype`)
  loads nothing unless the owner enables it AND a build bundles the
  library; every failure is honest NOT_CONNECTED. No static
  `cesium` dependency — adding it is its own owner decision
  (multi-MB + workers/assets, bundle budget).
- NASA GIBS is keyless with attribution; dated layers show their date.
- STAR mission persistence stays on the existing lightweight queue +
  failover simulation; no new workflow engine.
- InterServer: published $3/$6/$12/$24 per month for 1/2/4/8 slices
  (checkout total unverified), no free trial or VPS refund, Cash App
  card acceptance unverified. Sizing ladder: 1 slice probe, 2 worker
  tier, 4 mission core. Purchase is owner tap after measuring need.
- Documented fallback ≠ wired fallback; usage UNKNOWN until metered;
  another account on one provider is not disaster recovery.
- Quota budgets per component (Cesium imagery tiles/licensing, VPS
  fixed hosting, Railway/Render allowances) sit under the existing
  Quota Governor.

## Roadmap

1. CesiumJS prototype seam (existing Globe untouched) — done here.
2. Geographic provider + quota registry (NASA/Overture/OSM/licensed).
3. STAR mission persistence (existing lightweight queue + failover).
4. Provider failover + recovery.
5. Independent VPS evaluation (InterServer after measuring).
6. GTADWIY Free Roam on the geographic foundation.

## Verification

- `scripts/infra-candidates-test.mjs` (fetch tripwire) — asserts
  Temporal/Earth View candidates are absent and satellite features
  are placed in Ultra-HD Earth.
- Sweep pin stays 561 (same suite), gap-audit 14/14.
- tsc/build/smoke/bundle recorded in the lane report; 360px rendered
  check still owed on preview after push.
