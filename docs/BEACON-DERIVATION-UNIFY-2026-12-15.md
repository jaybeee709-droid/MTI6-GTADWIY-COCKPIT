# Beacon Derivation Unify — 2026-12-15 (Lane 35)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

One beacon derivation home: `packages/knowledge-data/src/beacons.ts`
(package export `./beacons`, web shim `src/beacons.ts`, mobile imports
package source via earnings-map-modes re-export).

- `classifyBeacon(record)` — the single recorded-evidence rule.
  Every record is UNVERIFIED today, so every beacon is blue
  RESEARCHING. Verified-active / high-potential / STAR-recommended /
  verified-risk require recorded evidence WITH provenance
  (source + recordedAt) on the record; absent that, NONE_RECORDED.
- `deriveBeacons` — Opportunity Mode counts (legacy API preserved;
  `EARNINGS_BEACON_CLASSES` re-exported from the one home).
- `deriveCityBeacons` — City Mode clusters only where recorded pins
  cluster at a recorded place label (or recorded coordinates);
  unpinned records named, no city invented.
- `deriveConstellationBeacons` — category clusters, same rule.
- Web EarningsMapModesPanel City Mode section + mobile parity line
  consume the unified derivation. Counts unchanged: DEX58 56/58+2,
  API panel 72+7, screens 25, smoke 89.
