# Wave 25 — Galaxy Proof Session Prep (2026-12-16)

Base `a237276`. Prep only: `src/galaxy-proof-session-prep.ts`
audits a proof-session record for Daniel's **Galaxy A14 5G**,
on top of Wave 13's per-step classifier. Nothing is proven
by prep: with no evidence every step is **UNMEASURED**
(0/5), and UNMEASURED is not failed and not passed.

- Session must name build id + device class `GALAXY_A14_5G`
  up front, else `INVALID_SESSION` with all steps UNMEASURED.
- Emulator / desktop browser / unit-test / other-device
  evidence is refused as Galaxy proof however green it is;
  wrong-build evidence is stale, not proof for this build.
- Pass+fail records for one step are `CONFLICTED_EVIDENCE`:
  the latest Galaxy record on the build decides, `PROVEN`
  is blocked, re-run is recommended. Records are named,
  never silently dropped or averaged.
- Out-of-order timestamps inside one session are flagged
  `OUT_OF_ORDER` (clock/session mix-up) before counting.
- Abort is honest: completed steps stand as measured,
  remaining steps stay UNMEASURED — abort never converts
  them to passed or failed.
- Capture checklist per step: source, exact build id,
  timestamp, pass/fail, and the observed on-screen label
  verbatim (UNMEASURED / NOT_CACHED / session-only labels
  are honest results, not failures to hide).

Pure functions, no device access, no fetch. Execution
DISABLED. Rendered 360px, restart persistence, preview
unlock-and-approve, offline precache, and wake-lock proof
remain Daniel's on-device steps.
