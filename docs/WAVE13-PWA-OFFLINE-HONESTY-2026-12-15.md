# Wave 13 — PWA/offline honesty depth (2026-12-15)

Extends Wave 9 (`src/pwa-offline-truth.ts`: registration is not
offline-readiness; generated dist worker vs legacy root shell;
per-store persistence) with `src/pwa-update-truth.ts`:

- **Update state.** A waiting/installing worker means the old
  shell is still running — "update available" is not "updated".
  Only controller-change + reload + re-measured build id may be
  called UPDATED_MEASURED. Unprobed is UNMEASURED, never
  "up to date".
- **Cache freshness.** Needs attestation time + window. No
  attestation = UNKNOWN freshness with age null (not zero, not
  fresh). Past window = STALE, named. Future attestation =
  INVALID.
- **Storage quota.** `navigator.storage.estimate()` figures are
  ESTIMATED only; headroom is arithmetic on estimates, storage
  stays evictable. Missing estimate = UNMEASURED, usage is not 0.
- **No offline queue.** MTI6 has no offline write queue; any
  "will sync when back online" claim is refused as NOT_QUEUED.

Still UNMEASURED on Daniel's Galaxy: precache presence, update
behaviour, and offline open — those need on-device inspection
(see Wave 13 mobile/Galaxy proof prep). No screens touched, no
registration/fetch/storage code added; execution DISABLED.
