# Ops Mission Control — 2026-12-16

Lane OPS, branch `lane-next-ops`, base `3a48f3a`. Record only.
Execution **DISABLED**, runtime **NOT_ACTIVATED**, dispatch **HOLD**,
queue auto-start **false**. Nothing here spawns, dispatches, pauses,
allocates, or executes.

Files (this lane only, no shared files touched):

- `src/ops-mission-control.ts` — pure functions, imports nothing.
- `scripts/ops-mission-control-test.mjs` — own test.
- `docs/OPS-MISSION-CONTROL-2026-12-16.md` — this record.

## Alignment with existing modules

- Mission statuses are the canonical ten from `mission-control`
  (`LOCKED … ARCHIVED`); assignment roles never rename an assignee.
- A missing verdict is `UNMEASURED`, never green (wave90 workforce
  truth rollup); queue auto-start stays false (workforce
  mission-engine); audit results reuse `audit-trail` vocabulary
  (`SUCCESS / DENIED / FAILED / REFUSED / PENDING`).
- `UNKNOWN ≠ 0`, `UNMEASURED ≠ healthy`, `NO_INPUT_SUPPLIED` is
  distinct from a measured empty board.

## What the board shows (from supplied records only)

- **Mission overview / assignment** — `opsMissionOverview`: exact
  status partition, assigned vs unassigned, `ACTIVE` with no
  recorded assignee defected.
- **Running tasks** — a task counts as running only with fresh
  supplied evidence (heartbeat / owner record / lane report within
  15 minutes of the supplied `nowMs`). A bare `RUNNING` claim is an
  unverified claim, never activity. No fabricated running.
- **Dependency tracking** — `opsDependencyTracking`: edges,
  `blockedBy`, missing dependencies, cycles, dependency-ready set.
- **System health** — `opsSystemHealth`: `HEALTHY_MEASURED` only
  when every signal is a sourced `MEASURED_OK`; unsourced measured
  claims downgrade to `UNKNOWN`; any unmeasured leg keeps the board
  `PARTIAL_UNMEASURED`; no signals is `UNMEASURED`.
- **Resource allocation** — `opsResourceAllocation`: recorded
  allocation vs requested; unknown capacity means `UNKNOWN`
  remaining and overcommit, never zero. A record, never a grant.
- **Knowledge** — `opsKnowledgeIndex`: `VERIFIED` without provenance
  downgrades to `RECORDED_UNVERIFIED`; `STALE` stays stale.
- **Audit logs** — `opsAuditSummary`: result partition, sequence
  gaps in the supplied log, duplicate/malformed entries defected,
  append-only. The hash chain itself stays in `audit-trail`.
- **Emergency pause** — `opsEmergencyPause`: **LOCKED_GATE, owner
  only**. Non-owner requests are `DENIED_NOT_OWNER`; even a recorded
  owner ruling is `OWNER_RULING_RECORDED_NOT_PERFORMED_HERE` — this
  record layer never performs the pause.
- **Lane queue roll-forward** — `nextLane` names the first queued
  lane whose dependencies are committed/integrated and which carries
  no owner/locked/unknown gate; gated or dependency-blocked heads
  are skipped with a recorded reason, never dropped, never started.
  `laneQueueRollForward` retires only `COMMITTED`/`INTEGRATED`
  lanes and does not mutate its input.
- **Parallel lane registry (this wave, 8 lanes)** —
  `parallelLaneRegistry`: the OPS lane is seeded from this lane's
  own record (branch, base, its three files); the other seven slots
  stay `UNREGISTERED` until the integrator supplies them. Lane
  names are never invented here. Overflow past 8 is defected.
- **Lane status rollup** — `laneStatusRollup`: exact partition,
  unaccounted `BLOCKED`/`GATED`/`PARKED` lanes, unmeasured lanes,
  strictest gate carried, committed-without-commit/test defects.

## Integration checklist

`integrationChecklist(lanes, input)` evaluates, in order:

1. **Union conflicts** — files claimed by more than one lane are
   conflicts; they must be resolved by union (both sides kept),
   never by dropping a lane's side.
2. **Strictest gates** — gate rank `NONE < RECORD_ONLY <
   OWNER_GATE < LOCKED_GATE < UNKNOWN`; integration keeps the
   strictest gate any lane carried. Loosening refuses READY.
3. **Regenerate pins once** — after all lanes land, exactly once.
   Zero is pending; more than once blocks.
4. **Verify integrated** — the union tree itself verified
   (`PASSED` required; `FAILED` blocks, `NOT_RUN`/`UNKNOWN` pend).

`state: 'READY'` is refused while any gated/blocked/parked lane is
**unaccounted** (no named reason + disposition), any lane is
`UNREGISTERED`/`UNKNOWN`, any lane is still queued/running, the
lane count differs from the expected 8, no lane is committed, or
any checklist step is not `DONE`. An accounted parked lane
(reason recorded, excluded from this integration) does not block
READY for the rest. `readyToStartIntegration` is the earlier,
weaker signal: lanes accounted, conflicts resolved, gates not
loosened — pins and integrated verification may still be pending.

## Snapshot

`opsMissionControlSnapshot(input)` aggregates every board above;
with no input it is honestly `UNMEASURED` / `NOT_READY` /
`LOCKED_GATE`. `opsMissionControlViolations` catches tampering
(execution enabled, runtime/dispatch moved, pause unlocked,
auto-start, READY with unaccounted lanes, healthy without
measurement, inexact lane partition).

## Verify

```
TMPDIR=~/workspace/mti6/tmp-next-ops node scripts/ops-mission-control-test.mjs
```
