# Workforce Assignments + Bot Registry Audit — wave2 lane F2 (2026-12-15)

Base `036c1a6` + F1 `5eef2da`, branch `wave2/f`. Scope: assignments
honesty / bot registry depth. No canonicalization change, no
Runtime gate flip, no push/main/PR #1/production/secrets/money.
Dispatch stays HOLD (WF-1A-3); workers 0 / NOT_CONNECTED.

## Built

New pure module `src/workforce-assignments-audit.ts` (inputs
handed in; reads no storage, spawns/assigns/executes nothing):

- **`inspectAssignmentSnapshot(raw)`** — mirrors
  `loadAssignments()` keep/drop rules but REPORTS instead of
  silently discarding: state EMPTY/PARSED/UNPARSEABLE/NOT_ARRAY,
  rows, kept, and every dropped row with a named reason
  (NON_CANONICAL_ID — including a legacy `tribe-dan` row and any
  `angel-*` row — MALFORMED_ROW, DUPLICATE_ID), plus kept rows
  whose role reads nulled (not loadable) or legacy (`Analysis`,
  loadable-not-assignable). Behaviour of the loader is unchanged;
  the vanishing row is now visible. Manasseh/Dan stays parked
  (P1 in `docs/WORKFORCE-REGISTRY-TRUTH-2026-12-15.md`) — this
  lane resolves it in neither direction.
- **`assignmentsAudit(map, raw?)`** — measured census: 12 seats,
  rows recorded, with role / legacy role / task / history,
  history entries + actors as recorded (owner/star/system/angel/
  other), non-canonical rows and invalid roles as violations.
  `activityClaim: NONE_RECORDS_ONLY` — an assignment record is
  never activity; `workers: 0`, `runtimeState: NOT_CONNECTED`,
  `dispatch: HOLD_WF_1A_3`, `canExecute: false`.
- **`botRegistryAudit()`** — bots 58/58 as presentation presence,
  measured: 58 workspaces, 58 presenters (STAR 2, TRIBE 56,
  ANGEL-kind 0), all 12 Tribe seats presenting, 4 Angel support
  seats, presentationOnly 58/58, supervisor STAR 58/58,
  presenter-layer violations none, workersActive 0. Finding
  named, behaviour unchanged: an unknown workspace id falls back
  to a STAR presenter in `presenterFor()` while
  `presenterLines()` correctly says NO_DATA — fixing that
  contract (null presenter) needs its own UI pass, parked below.
- **`registryRecordsAudit(records)`** — tribe-registry join
  census: statuses sum to 12, stored rows vs defaults shown
  separately, legacy roles visible, any claimed live worker or
  non-NOT_CONNECTED runtime is a violation, missing status
  derivation is a violation.

Operations screen renders one measured line under the Tribe
Registry summary (rows recorded/seats, roles + legacy, snapshot
rows dropped on load, records-only, workers 0 NOT_CONNECTED,
dispatch HOLD, bots 58/58 presenters presentation-only). No new
screen, section, or count. Mobile unchanged: assignments remain
NOT_CONNECTED / — there (unmirrored, Lane 10).

## Tests

`node scripts/workforce-assignments-audit-test.mjs` — **13/13**:
fresh-device measured zeros, recorded-map census exact, snapshot
drop naming (tribe-dan/angel/duplicate/malformed, role-nulled,
legacy), snapshot states, tamper violations (non-canonical row,
invalid role, claimed live worker), bot registry census,
unknown-workspace fallback named, registry join fresh/assigned,
dispatch-HOLD label pinned against mission-engine source, no
storage/fetch/clock/random or spawn/execute methods in the audit
module, Operations line present.

## Parked / not done

- P1 Manasseh/Dan ruling; P2 Runtime gate label ruling (both
  unchanged, Daniel's).
- `presenterFor()` unknown-id STAR fallback — named above;
  contract fix parked for a UI pass.
- Loader still drops non-canonical rows (now reported, not
  restored) — restoring/migrating them is part of the P1 ruling.
- Push tap; Runtime/enforcement remain off.
