# Wave 17 — PWA/offline honesty depth (2026-12-16)

Base `a237276` (live dev `2ec8ac9`, verify live). Module:
`src/wave17-pwa-offline-depth.ts` (pure, not app-imported).
Test: `scripts/wave17-pwa-offline-test.mjs`. Execution DISABLED.

## Rules added (over Wave 9/13 offline + update truth)

- "Works offline" only for a measured offline reload of the named
  surface on the named build, in a real browser/device. Service
  worker registration, precache manifest, emulator, or unit test
  is `UNMEASURED` / refused as proof; proof never transfers
  across surfaces or builds.
- Installable (manifest + icons) != installed != offline-proven.
  Each state is measured separately or `UNMEASURED`.
- Cached data is `STALE_CACHED` with measured age, or
  `UNKNOWN_AGE_CACHED` (age UNKNOWN, never 0) — never `LIVE`.
  Future/non-finite cache timestamps are `INVALID`.
- There is no offline queue / background sync in MTI6: queued or
  will-sync claims are `REFUSED_NO_QUEUE`; an offline write
  without measured persistence is `NOT_SAVED`, never "saved".

Galaxy offline-reload + restart persistence proof remains
Daniel's device check — `UNMEASURED` until measured there.
