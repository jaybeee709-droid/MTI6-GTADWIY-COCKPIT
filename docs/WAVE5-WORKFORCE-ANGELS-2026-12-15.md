# Wave5 lane WORKFORCE-ANGELS (2026-12-15)

Base `9693a2b` (`integration-wave4`), worktree
`wave5/workforce`, branch `wave5/workforce`, local commit
only. No push/main/PR/production/money/secrets/screens, no
runtime activation. Checker:
`node scripts/wave5-workforce-angels-test.mjs` — 24/24,
3 PARKED.

Builds on Wave4 census single-home; this lane assembles that
census from the real registries and deepens Angels detector
design/record truth.

## Built

- `src/workforce-census.ts` (new): the one assembly point
  Wave4 lacked — `workforceCensus(alerts,
  workersActiveMeasured)` derives Angels from the Angel
  registry + recorded alerts, Tribe seats from
  `TRIBE_PRINCIPALS`, bots from the bot registry audit,
  detector designs from the oversight audit, workers only
  from a caller-measured heartbeat count (null = unmeasured,
  never 0). Pure: no storage/clock/network/spawn.
  `dispatch: HOLD_WF_1A_3`, `canExecute: false`.
- `src/workforce-truth.ts`:
  - `detectorDesignLine(designs, connected)`: design/record
    only; unmeasured invents nothing; any connected claim
    > 0 reads UNVERIFIED (no connection authorized in this
    record, monitoring not asserted); 0 connected + authority
    NONE stated plainly.
  - Census carries the detector line when detector inputs are
    present (6 lines); absent keeps the Wave4 5-line shape.
  - Census violation scan now covers the flag lines it
    carries, so a flag cannot smuggle a fabricated claim.
  - `angelApprovalLine`: ACTIVE+STANDBY short of APPROVED
    now discloses the remainder (NOT ACTIVATED or
    unmeasured, not asserted active) instead of leaving it
    silently unaccounted.
  - Fabrication scan: Angels watching/monitoring/on duty,
    detectors monitoring/scanning/connected, bots
    online/running, N bots live, Tribe principals active,
    STAR dispatching, missions executing, runtime open,
    workforce operational.
- `packages/knowledge-data/src/angel-oversight-detectors.ts`
  (design/record only, unchanged authority):
  - Audit counts `alertsRecorded`, `alertsUnassignedOpen`
    (legitimate intake, counted, makes no Angel ACTIVE),
    `alertsOrphaned`; duplicate alert ids, unknown alert
    states, and assignments to unknown/unapproved Angels are
    violations — derivation never silently drops a record.
  - Audit note derives the approved count instead of
    hardcoding 7.
  - `detectorProposalRecord` refuses an evidence kind that
    does not match the recorded design kind, and control
    characters in observation/source. Still
    PROPOSED_NOT_RECORDED, writes no alert, authority NONE.

## Verified

- Wave5 checker 24/24; regressions: Wave4 29/29, Wave3
  25/25, angel-oversight-detectors 12/12,
  workforce-assignments-audit 13/13, angels-depth-parity
  25/25, workforce-tribes 31/31.

## PARKED — flag only, nothing changed

- **W3-4-MANASSEH-FLAG**: code seats MANASSEH canonical /
  DAN legacy alias vs Constitution v1.2 §22.1 item 19
  keep-Dan. No canonicalization, alias, or roster change.
  Daniel rules.
- **W3-4-RUNTIME-HOLD-FLAG**: dispatch HOLD (WF-1A-3,
  `attemptDispatch` always refuses) vs
  `RUNTIME_STATE=OPERATIONAL` / `RUNTIME_GATE.state=OPEN`
  labels. No gate flipped, no runtime activation.
- **W4-CITYMODE-HARDCODED-0**: `src/worlds/CityModePanel.tsx`
  passes `workersActive: 0` unmeasured. Screens-family
  slice: feed it the heartbeat census or null — the
  `workforceCensus` adapter now exists for that wiring.
  Not touched here (background screens rule).
