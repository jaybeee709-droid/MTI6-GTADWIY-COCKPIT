# STAR / Tribe Missions — 2026-12-16

Record-only mission queue. Source: `src/star-tribe-missions.ts`;
test: `scripts/star-tribe-missions-test.mjs`.

This module aligns the workforce roadmap (Phases 0–12, imported
from `src/workforce-roadmap-execution.ts` so titles, lanes,
dependencies, and owner gates cannot drift), the seven Angel
oversight seats (`src/angel-registry.ts`), and the ratified
worker rank ladder (`src/workforce/experience.ts`), and queues
six next lanes on top. It assigns nobody, spawns nothing, and
dispatches nothing. **Runtime is not claimed operational**:
runtime claim `NOT_OPERATIONAL_RECORD_ONLY`, dispatch
`HOLD_WF_1A_3`, execution `DISABLED`, money `OWNER_ONLY`,
`canExecute` false on every record, and active workers
unmeasured (`null` = UNKNOWN, never zero). A mission row is a
proposal/record, never bot activity or telemetry.

## Coordinator, Tribe slots, Angels, ranks

- **STAR** coordinates and proposes only. STAR cannot approve
  an owner gate, assign workers, spawn workers, or execute.
- **12 Tribe principal slots** carry generic labels only
  (`Tribe Principal Slot 01` … `12`); roster names are not
  re-typed here. No slot can approve its own gate or execute.
- **Manasseh/Dan** is `FLAG_ONLY_UNRESOLVED` on slot 6 only:
  neither name is asserted canonical, no second seat is
  created, and no canonical record is changed. The slot-6
  mission (Phase 6) stays `GATED` until Daniel rules with a
  specific yes (`MANASSEH_DAN_RULING` gate); other slots are
  unaffected.
- **7 Angels** hold oversight seats only —
  `OVERSIGHT_ONLY_NO_AUTHORITY`: no authority to approve
  gates, assign work, spawn workers, or execute. Oversight
  seats rotate deterministically across the queue for
  observation/reporting to STAR and the owner.
- **Worker ranks** Trainee → Apprentice → Certified → Trusted
  → Elite → Master are record-only progression: rank grants no
  permission and no execution right, and Master additionally
  requires the owner's explicit approval.

## Mission queue

19 missions in queue order: the 13 roadmap-phase missions
(Phase 0 STAR-led; Phases 1–12 led by Tribe slots 1–12 in
order, queuing in the roadmap's parallel lanes with lane-local
dependencies), then six next lanes, each aligned to — and
depending on — the roadmap phase it rolls out of:

| Next lane | Aligned phase | Reserved gates beyond `AUTHORIZE_PHASE` |
|---|---|---|
| gateway | 7 (build) | `RUNTIME_OPEN`, `SECRETS_OR_CREDENTIALS` |
| appearance | 5 (planning) | — |
| encyclopedia | 3 (knowledge) | — |
| security | 0 (governance, STAR-led) | `SECRETS_OR_CREDENTIALS` |
| accounts | 2 (discovery) | `ACCOUNT_CREATION`, `SECRETS_OR_CREDENTIALS` |
| ops | 11 (monitoring) | `PUSH` |

Every mission carries at least the `AUTHORIZE_PHASE` owner
gate. Reserved gates (push, main/PR #1/production, money,
secrets, account creation, destructive operations, runtime
opening, DEX flip, Manasseh/Dan ruling) are clearable only by
Daniel's specific yes; a blanket build instruction never
clears one, and neither STAR nor an Angel nor a Tribe slot can
clear one.

## States and the next-mission selector

States: `PROPOSED` (recorded, dependencies unmet, not yet
owner-authorised), `QUEUED` (owner-authorised and in line),
`WAITING_OWNER` (dependencies met, waiting on the owner's
`AUTHORIZE_PHASE` yes), `GATED` (stopped by a reserved owner
gate), `DONE_RECORD` (completion recorded by the caller as
evidence — never inferred here).

`deriveMissionQueue(doneIds, clearedGates)` and
`selectNextMission(doneIds, clearedGates, lane?)` are pure and
deterministic. Precedence per mission: recorded done →
`DONE_RECORD`; any uncleared reserved gate → `GATED`;
`AUTHORIZE_PHASE` uncleared → `WAITING_OWNER` if dependencies
are met, else `PROPOSED`; otherwise `QUEUED`. A mission is
eligible as next only when it is `QUEUED`, its dependencies
are `DONE_RECORD`, and every one of its owner gates has been
specifically cleared. Selecting the next mission is a proposal
to the owner — it starts nothing.

`rollForwardAfterFinish(finishedIds, doneIds, clearedGates)`
records finished lane missions as `DONE_RECORD` and reports
what rolled forward: `newlyEligible` (ready to propose next)
and `newlyWaitingOwner` (dependencies now met, still needing
the owner's yes). Roll-forward never clears a gate, spawns a
worker, or executes anything.

## Audit

`starTribeMissionsAudit(claim)` self-audits the queue (19
missions, phases 0–12, six next lanes, 12 slots with slot 6
flagged only, 7 Angel oversight seats, record-only ranks) and
flags relayed claims of an operational runtime, Manasseh or
Dan as canonical, Angels holding authority, STAR approving gates,
workers are active, or money is executable here.
