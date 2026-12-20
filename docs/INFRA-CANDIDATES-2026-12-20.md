# Infrastructure Candidates — Cesium / Temporal / Earth View / Mappls / InterServer (Dec 20, 2026)

Catalog + prototype seam only. Nothing installed, deployed, purchased
or connected. `CAN_EXECUTE=false`, NO_DATA never zero, screens stay 25.

## Placement (smart, in existing architecture)

| Candidate | Role | Priority | Status |
|---|---|---|---|
| CesiumJS | Proposed primary 3D Ultra-HD globe renderer, all map screens | HIGHEST | PROTOTYPE_SEAM |
| Temporal | STAR mission scheduling, checkpoints, recovery | HIGH | EVALUATE_LOCAL |
| Earth View (NASA GIBS) | Satellite imagery + environmental reference | HIGH | REFERENCE_KEYLESS |
| Mappls EarthView | Optional embeddable geographic viewer | LOW | OPTIONAL_LOW |
| InterServer VPS | Future persistent STAR/bot compute | MEDIUM | OWNER_GATED_PAID |

Rendered in Live Connections (`src/infra-candidates.ts` +
`LiveConnectionsPanel` section), beside the connection/wireless/
universal encyclopedias and API rotation governor.

## Honesty rules

- Cesium library (Apache-2.0) ≠ Cesium ion imagery: ion community is
  noncommercial only; imagery stays NOT_CONNECTED until the owner
  connects a licensed provider. The seam (`loadCesiumPrototype`)
  loads nothing unless the owner enables it AND a build bundles the
  library; every failure is honest NOT_CONNECTED. No static
  `cesium` dependency — adding it is its own owner decision
  (multi-MB + workers/assets, bundle budget).
- NASA GIBS is keyless with attribution; Blue Marble is a static
  composite, never live footage. Dated layers must show their date.
- Temporal: local dev evaluation first, one workflow engine only;
  it needs durable storage + worker compute before any workflow is
  claimed running. 10 workflow families catalogued, none running.
- Mappls EarthView: invite-only beta, key after approval, pricing
  unpublished, logo attribution mandatory — reference only.
- InterServer: published $3/$6/$12/$24 per month for 1/2/4/8 slices
  (checkout total unverified), no free trial or VPS refund, Cash App
  card acceptance unverified. Sizing ladder: 1 slice probe, 2 worker
  tier, 4 Temporal core. Purchase is owner tap after measuring need.
- Documented fallback ≠ wired fallback; usage UNKNOWN until metered;
  another account on one provider is not disaster recovery.
- Quota budgets per component (Temporal operations/storage, Cesium
  imagery tiles/licensing, VPS fixed hosting, Railway/Render
  allowances) sit under the existing Quota Governor.

## Roadmap

1. CesiumJS prototype seam (existing Globe untouched) — done here.
2. Geographic provider + quota registry (NASA/Overture/OSM/licensed).
3. STAR mission persistence (Temporal local vs lightweight queue).
4. Provider failover + recovery.
5. Independent VPS evaluation (InterServer after measuring).
6. GTADWIY Free Roam on the geographic foundation.

## Verification

- `scripts/infra-candidates-test.mjs` 13/13 (fetch tripwire).
- Sweep pin 560→561 (this suite), gap-audit 14/14.
- tsc/build/smoke/bundle recorded in the lane report; 360px rendered
  check still owed on preview after push.
