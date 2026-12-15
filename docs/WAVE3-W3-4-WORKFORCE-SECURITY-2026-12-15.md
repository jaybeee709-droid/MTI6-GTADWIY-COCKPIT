# Wave3 lane W3-4 — workforce/Angels/Tribes truth + F2/F4 shadow (2026-12-15)

Base `93890af` (detached worktree `wave3-workforce-security`),
local commit only. No push/main/PR/production/money/secrets.
Daniel go-ahead 2026-12-15 15:45/15:46 EST. Checker:
`node scripts/wave3-workforce-security-test.mjs` — 25/25, 2 PARKED.

## Built

- `src/workforce-truth.ts` — pure, dependency-free single home for
  workforce honesty lines. Reads no storage/clock/network; callers
  pass measured counts in, so it can never invent a measurement.
  - `workersActiveLine(count|null)`: null/invalid = "workers
    active — (unmeasured; NOT_CONNECTED)", never 0. Measured 0 =
    "workers active 0 · NOT_CONNECTED — measured: no fresh
    heartbeat". >0 names fresh-heartbeat evidence only.
  - `angelApprovalLine(approved, active|null, standby|null)`:
    approval ≠ activity; unmeasured alert store says so.
  - `shadowProceedRule(verdict)`: F2/F4 shadow wording in one
    place — ALLOW proceeds recorded; WOULD-DENY proceeds only on
    Daniel explicit authorization of that specific action while
    enforcement is OFF; DENY never proceeds.
  - `workforceTruthViolations(lines)`: fabrication scan ("58
    live", "Angels are active", "bots/workers are working",
    "runtime is operational").
  - `WORKFORCE_TRUTH_FLAGS`: Manasseh PARKED, Runtime HOLD, F2
    SHADOW, F4 SHADOW.
- Wiring: `presenterLines()` (`src/bot-presenter-layer.ts`) and
  `showBotLines()` (`src/living-workspaces.ts`) no longer hardcode
  "workers active 0" — both take an optional measured count
  (default null = unmeasured —) and route through
  `workersActiveLine`. A surface that did not run the heartbeat
  census no longer claims zero. Screen callers unchanged; they
  now show the unmeasured line until they pass a measured count
  (separate screens-family slice, not done here).
- `scripts/workforce-registry-truth-test.mjs` pin updated to the
  routed wording (was pinning the hardcoded 0).

## PARKED — Daniel ruling needed (flag only, nothing changed)

- **W3-4-MANASSEH-FLAG**: code seats MANASSEH canonical / DAN
  alias (e557854 doc claims owner ruling 2026-12-14) vs
  Constitution v1.2 §22.1 item 19 keep-Dan / Manasseh reserved.
  No canonicalization, alias, or roster change in this lane.
- **W3-4-RUNTIME-HOLD-FLAG**: mission dispatch HOLD (WF-1A-3,
  `attemptDispatch` always refuses) vs `RUNTIME_STATE=OPERATIONAL`
  / `RUNTIME_GATE.state=OPEN` labels citing 2026-12-14 opening.
  No gate flipped; workers active stays heartbeat-derived (≤60s).

## F2/F4 shadow slice

Safe slice only: shared proceed-rule wording + checker source pins
(F2 SHADOW/OBSERVE + financial execution never permitted; F4
`evaluateLedgerWrite` shadow proceed-while-OFF; F1
`CONTROL_PLANE_AUTH_ENFORCED = false` untouched). No enforcement
point wired, nothing blocks, no secrets touched.
