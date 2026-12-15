# Wave4 lane WORKFORCE-TRUTH (2026-12-15)

Base `37fc125` (`integration-wave2`), worktree `wave4-workforce`,
branch `wave4/workforce`, local commit only. No push/main/PR/
production/money/secrets/screens. Checker:
`node scripts/wave4-workforce-truth-test.mjs` — 29/29, 3 PARKED.

Builds on W3-4 single home (`src/workforce-truth.ts`); this lane
adds census depth and removes remaining unmeasured-as-0 claims
from non-screen modules.

## Built

- `src/workforce-truth.ts`:
  - Count validation hardened: non-integer/negative/NaN/Infinity
    counts are unmeasured, never a claim, in every line builder.
  - `angelApprovalLine`: unmeasured approved count invents no 7;
    ACTIVE+STANDBY > APPROVED reads UNVERIFIED, not asserted.
    Approval is not activity throughout.
  - `botsPresentationLine(assigned,total)`: "bots 58/58
    presenters (presentation only, never live)"; null = —;
    assigned > total = UNVERIFIED presence.
  - `tribeRosterLine(seats)`: seats are registry records, not
    activity; names no canonical seat, points at the flag.
  - `workforceTruthCensus(input)`: single-home 5-line census
    (workers/Angels/bots/Tribes/dispatch) from caller-measured
    counts (null = unmeasured, never 0), self-scanned for
    fabrication, carries flags, `dispatch: HOLD_WF_1A_3`,
    `canExecute: false`.
  - Fabrication scan extended: bots are live, all/7 Angels
    active, workers online, Tribes working, STAR executing,
    presenters are live.
- Wiring (additive, screens untouched):
  - `workforce-assignments-audit`: `workersMeasured: null` +
    `workersLine` (unmeasured) on both audits, `botsLine` on
    bot registry audit. Legacy `workers/workersActive: 0`
    retained only as a documented not-a-census sentinel for
    screen compat (see PARKED).
  - `star-command-workers.rosterSummary`: measured board count
    now routes through `workersActiveLine` (one wording).
  - `angel-oversight-detectors`: `workersMeasured: null`; note
    no longer claims "Workers 0" — unmeasured in that audit.
  - `missions.ts` / `worker-tasks.ts` header comments: "0
    workers active" → unmeasured in module, census in
    runtime-core.
- Test pins updated to routed wording
  (`star-command-workers`, `workforce-registry-truth`).

## PARKED — flag only, nothing changed

- **W3-4-MANASSEH-FLAG**: code seats MANASSEH canonical / DAN
  legacy alias vs Constitution v1.2 §22.1 item 19 keep-Dan.
  No canonicalization, alias, or roster change in this lane.
  Daniel rules.
- **W3-4-RUNTIME-HOLD-FLAG**: dispatch HOLD (WF-1A-3,
  `attemptDispatch` always refuses) vs `RUNTIME_STATE=
  OPERATIONAL` / `RUNTIME_GATE.state=OPEN` labels. No gate
  flipped; workers active stays heartbeat-derived (≤60s).
- **W4-CITYMODE-HARDCODED-0**: `src/worlds/CityModePanel.tsx`
  passes `workersActive: 0` unmeasured, and OperationsScreen
  still renders the legacy workers sentinel. Screens-family
  slice: pass the heartbeat census or null, render
  `workersLine`. Not touched here (background screens rule).
