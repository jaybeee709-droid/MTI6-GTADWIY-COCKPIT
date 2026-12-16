# Wave 13 — Mobile/Galaxy proof prep (2026-12-15)

Prep only. **Nothing here is proven**: all five device steps are
UNMEASURED until Daniel runs them on his Galaxy A14 5G against a
named build. `src/galaxy-proof-prep.ts` is the checklist state
machine; it refuses emulator/desktop/unit-test evidence as Galaxy
proof, names wrong-build evidence STALE_BUILD, old evidence
STALE_EVIDENCE, and keeps measured failure distinct from
UNMEASURED. PROVEN requires 5/5 PROVEN_MEASURED.

Steps (instructions in `GALAXY_PROOF_INSTRUCTIONS`):

1. RENDER_360PX — rendered phone-width check in preview.
2. RESTART_PERSISTENCE — value survives force-close/reopen;
   session-only fallback labelled honestly.
3. PREVIEW_UNLOCK_APPROVE — unlock + APPROVE (SHADOW) once;
   WOULD_ALLOW recorded, no live fetch.
4. OFFLINE_PRECACHE_INSPECT — airplane-mode reopen; shell from
   precache or honest NOT_CACHED/UNMEASURED.
5. WAKE_LOCK_BEHAVIOUR — Screen Lock OFF keeps display awake,
   ON allows sleep; denied/released is never ACTIVE.

Mobile parity stays 25/25 (sections); parity is not device proof.
No screens touched; execution DISABLED.
