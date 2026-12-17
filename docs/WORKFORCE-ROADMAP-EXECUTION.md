# Workforce Roadmap Execution — Phases 0–12

Record-only execution plan, 2026-12-16. Source:
`src/workforce-roadmap-execution.ts`; test:
`scripts/workforce-roadmap-execution-test.mjs`.

This roadmap proposes who would lead each phase and how work
queues. It assigns nobody, spawns nothing, and dispatches
nothing. **Runtime is not claimed operational**: every phase is
`PLANNED_NOT_EVIDENCED` with runtime claim
`NOT_OPERATIONAL_RECORD_ONLY`, dispatch stays HOLD (WF-1A-3),
active workers are unmeasured (UNKNOWN, never assumed zero),
and `canExecute` is false throughout. An assignment row is a
proposal, never activity.

## Lifecycle

Every unit of work passes, in order, through
DISCOVER → MAP → PLAN → ASSIGN → BUILD → VERIFY → INTEGRATE →
MONITOR. Each phase names the stages it covers; all eight
stages are covered by at least one phase (test-pinned).

## Phases and proposed leads

STAR coordinates every phase and leads Phase 0. Phases 1–12
are proposed, in roster order, to the 12 Tribe seats (derived
from `TRIBE_PRINCIPALS`, never re-typed). A Tribe lead never
approves its own owner gate; STAR never approves one either.

| Phase | Title | Proposed lead | Lane | Stages |
|---|---|---|---|---|
| 0 | Governance and truth baseline | STAR | governance | DISCOVER, MAP, PLAN |
| 1 | Mission intake and prioritisation | Tribe seat 1 | governance | DISCOVER, PLAN, ASSIGN |
| 2 | Discovery census | Tribe seat 2 | discovery | DISCOVER, MAP |
| 3 | Knowledge mapping | Tribe seat 3 | discovery | MAP, PLAN |
| 4 | Research and source evaluation | Tribe seat 4 | discovery | DISCOVER, VERIFY |
| 5 | Planning and lane design | Tribe seat 5 | governance | PLAN, ASSIGN |
| 6 | Verification and sentinel review | MANASSEH/DAN — UNRESOLVED (held) | verify | VERIFY, MONITOR |
| 7 | Build execution (proposed) | Tribe seat 7 | build | BUILD |
| 8 | Integration and conflict resolution | Tribe seat 8 | build | INTEGRATE, VERIFY |
| 9 | Testing and preview verification | Tribe seat 9 | verify | VERIFY |
| 10 | Documentation and preservation | Tribe seat 10 | preserve | INTEGRATE, MONITOR |
| 11 | Monitoring and health reporting | Tribe seat 11 | preserve | MONITOR |
| 12 | Review, lessons, and roll-forward | Tribe seat 12 | governance | MONITOR, PLAN, ASSIGN |

Seat names for Phases 1–5 and 7–12 come from the roster import
at read time; the table says "Tribe seat N" so this doc cannot
drift from the roster. Phase titles describe the work, not a
claimed tribal function.

## Manasseh/Dan — unresolved

The code roster seats a name at order 6, but Daniel has not
ruled Manasseh vs Dan on the owner record. This roadmap does
not treat the code record as his ruling: the Phase 6 lead is
labelled MANASSEH/DAN — UNRESOLVED, its assignment state is
`HELD_PENDING_OWNER_RULING`, no second seat is created, and
neither name is asserted canonical here. The queue holds
Phase 6 (`HELD_UNRESOLVED_SEAT`) until the owner clears the
`MANASSEH_DAN_RULING` owner gate with a specific ruling.

## Owner gates

Every phase carries at least the `AUTHORIZE_PHASE` owner gate.
Reserved gates named across the roadmap, each clearable only
by Daniel's specific yes (a blanket build instruction never
clears one): `PUSH`, `MAIN_PR1_PRODUCTION`,
`MONEY_OR_FINANCIAL_EXECUTION`, `SECRETS_OR_CREDENTIALS`,
`ACCOUNT_CREATION`, `DESTRUCTIVE_OPERATION`, `RUNTIME_OPEN`,
`DEX_FLIP`, and `MANASSEH_DAN_RULING`.

## Parallel lanes and queue roll-forward

Phases queue in five parallel lanes — governance, discovery,
verify, build, preserve. Within a lane, each phase depends on
the previous phase in that lane, so lanes roll forward
independently and at the same time once authorised.

`rollForwardQueue(items, doneIds, clearedGates)` is pure and
deterministic. Per item, in precedence order: recorded done
stays `DONE_RECORDED`; the unresolved-seat phase stays held
until its ruling gate is cleared; unmet dependencies stay
`QUEUED`; dependencies met but owner gate not cleared stops
at `BLOCKED_OWNER_GATE` (roll-forward never clears a gate);
otherwise the item becomes `READY_PROPOSED` — a proposal to
start, not a start. Roll-forward spawns 0 workers and never
dispatches or executes.

## Entry, exit, evidence

Each phase records entry criteria, exit evidence, and a
deliverable in the source module. Completion enters only as
recorded evidence handed to the queue by the caller; a phase
with no recorded evidence is planned-not-evidenced, never
"done" and never measured zero-work. Preview and device
checks remain the owner's; unproven checks are named unproven.
