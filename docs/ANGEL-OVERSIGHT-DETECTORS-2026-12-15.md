# Angels Oversight Detectors — wave2 lane G1 (2026-12-15)

Base `036c1a6` + F1 `5eef2da` + F2 `9c9e012`, branch `wave2/f`.
Scope: detector **design/record only, no authority**. No
push/main/PR #1/production/secrets/money; Runtime HOLD.

## Truth first

**7 APPROVED ≠ activity.** Approval is registry state (owner
ruling Dec 14, 2026). An Angel reads ACTIVE only while it holds
open recorded alert work, STANDBY otherwise — with no recorded
alerts that is 0 ACTIVE / 7 STANDBY, measured by
`angelOversightAudit([])`. RAGUEL/SARIEL/REMIEL source book
remains UNKNOWN; SARIEL/SARAQAEL is one Angel, one design seat.

There were **no detectors** behind the Angel surface before this
lane, and there still are none connected. This lane records the
design so a future connection is governed before it exists.

## Built

`packages/knowledge-data/src/angel-oversight-detectors.ts`
(+ package export `./angel-oversight-detectors`, web shim
`src/angel-oversight-detectors.ts`):

- **14 designs, 2 per approved Angel**, covering all 4 security
  domains (Cyber Identity, Blockchain Contract, Financial
  Wallet watch-only, System & Provider Infrastructure). Each
  names the recorded source it would read, the signal, the
  evidence kind required, the owner gate, and its false-positive
  shape. Register-internal designs (evidence gap, mitigation
  stall, hold age, review queue, posture drift) need no external
  feed even in design; wallet/allowance designs are watch-only
  over owner-named addresses — none are named, nothing is read.
- Every design: `state: DESIGN_ONLY_NOT_CONNECTED`,
  `authority: NONE`, ceiling
  `PROPOSE_DETECTED_FOR_OWNER_CONFIRMATION`, denied list
  complete (confirm/activate/mitigate/resolve/hold/remediate/
  execute/sign/spend/credential-handling/assign-angel/
  paint-globe-red). A design naming an Angel assigns it nothing.
- **`detectorProposalRecord()`** — the pure record shape a
  future proposal would take: `PROPOSED_NOT_RECORDED`, DETECTED
  ceiling, owner confirmation required, `writesAlert: false`.
  Refuses unknown designs, missing provenance, unrecorded
  evidence kinds, and secret-shaped text. Writes nothing.
- **`angelOversightAudit(alerts)`** — measured census: approved
  7, ACTIVE/STANDBY derived from recorded alerts handed in,
  designs per Angel, domains covered, `detectorsConnected: 0`,
  authority NONE, workers 0, canExecute false; violations for
  any design claiming connection/authority, naming an
  unapproved Angel or unknown domain, or carrying an incomplete
  denied list.

Surfaces: web AngelsPanel title corrected from "ANGELS — ACTIVE
ON SECURITY & ALERT WORK" (claimed activity at 0 ACTIVE) to
"ANGELS — APPROVED FOR SECURITY & ALERT WORK (APPROVAL ≠
ACTIVITY)", plus one design/record line (14 designs, 0
connected, authority NONE, approved/active/standby counts).
Mobile SecurityScreen renders the same design/record line; live
status there stays NOT_CONNECTED (alert store unmirrored). No
new screen, section, or count. Evidence gate, lifecycle, and
Globe-red rule unchanged.

## Tests

`node scripts/angel-oversight-detectors-test.mjs` — **12/12**:
approval≠activity census, 14/2-per-Angel/4-domain coverage,
design-only + denied completeness, SARIEL one seat, activity
derives only from open recorded alerts, proposal shape and all
refusals (unknown/missing provenance/bad kind/secret-shaped),
no fetch/storage/clock/polling or execute/confirm methods in
the module, package export, web/mobile lines, title fix.

## Parked / not done

Connecting any design — a feed, poller, mailbox watch, or
address watcher — needs its own owner ruling + MAP (source,
cadence, cost, privacy, false-positive budget). Wallet/allowance
designs additionally wait on owner-named addresses (unanswered,
never invented). RQ5 Angel-actor decision remains Daniel's.
Push tap pending; Runtime/enforcement off.
