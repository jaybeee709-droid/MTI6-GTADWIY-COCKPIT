# Wave 23 — PWA/offline honesty depth (2026-12-16)

Base `a237276` (verify live). Module:
`src/wave23-pwa-version-skew-depth.ts` (pure, not app-imported —
bundle unchanged). Test: `scripts/wave23-pwa-offline-test.mjs`.
Execution DISABLED. No screens touched, no registration / fetch /
storage code added.

## Rules added (over Wave 9/13 offline + update truth)

- **Version skew.** Shell, service worker, and precache manifest
  each carry a build id. Any measured mismatch is
  `VERSION_SKEW` — the page may be running a mixed shell, and no
  offline or "updated" claim may be made until the ids are
  measured aligned. An unprobed id is `UNMEASURED`, never assumed
  to match; an empty probed id is `INVALID`. Even
  `ALIGNED_MEASURED` ids are not offline proof — that still
  needs a measured offline reload of the named surface+build.
- **Per-capability offline verdicts**, not one "works offline"
  flag: precached navigation is `OFFLINE_MEASURED` only when
  measured with the network disabled (a precache manifest alone
  is `UNMEASURED`); a cached-data read is `STALE_CACHED` or
  `NO_DATA`, never `LIVE`; a live-data fetch offline is
  `UNAVAILABLE_OFFLINE`; a write offline is
  `NOT_SAVED_NOT_QUEUED` unless persistence is measured, because
  MTI6 has no offline queue / background sync. A capability
  measured online is not an offline claim, and unprobed
  connectivity is `UNMEASURED`.
- **Storage durability.** `navigator.storage.persisted()` is a
  measured boolean or `UNMEASURED`. Not persisted means
  `EVICTABLE` — the browser may drop the cache, so offline
  readiness must not be promised as durable. Persisted storage
  is still not offline proof.

Galaxy offline-reload, update, and restart-persistence proof
remains Daniel's device check — `UNMEASURED` until measured
there.
