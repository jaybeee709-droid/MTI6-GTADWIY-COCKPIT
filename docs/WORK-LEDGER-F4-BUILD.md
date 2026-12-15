# MTI6 — Work Ledger (W4 / Foundation F4) Build Record

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


**Date:** 2026-12-08
**Branch:** `development` (base: live head `03756a4`, verified by fresh fetch at build time)
**Authorization:** Daniel, 2026-12-08 02:37 EST — "Go ahead on everything" (F4 build)
**Status:** Built and verified locally. **NOT pushed** — push pending Daniel's tap.
**Spec:** `~/workspace/mti6/MAP-WORK-LEDGER-W4.md` (649 lines, read fully before writing code)

## What was built

The canonical server-side Work Item record (MAP §2) plus the Phase 1
read-only bridge, the backup export + rehearsed restore, the
shadow/observe permission interface, and the CI gate. The Work Ledger
was MISSING in landed code (sole trace: `src/quota-config.ts:118`);
this build creates it. Nothing here claims the Ledger already existed.

### Files

| File | What it is |
|---|---|
| `src/work-ledger.ts` | The record contract: full Work Item field set (65 fields, MAP §2), vocabularies, `createWorkItem`, `validateWorkItem` (unknown fields refused, secret-shaped values refused recursively), `transitionWorkItem` (allowlist + D9 evidence gate + approval gate + TAMPERED freeze), `applyWrite` (optimistic concurrency), dependency-cycle refusal + derived `dependents`, queue order (s22 §5.1), review windows + STARVED (s22 §6), hash chain (`chainHistoryRow`, `verifyLedgerChain`), shadow/observe permission evaluation (`evaluateLedgerWrite`, ALLOW / DENY / WOULD-DENY per the Permission Engine MAP), no-live-claim helpers, all 16 Mission Control views (`queryLedgerView`). Pure TypeScript — no localStorage, no network. |
| `src/work-ledger-store.ts` | The store: one implementation over a storage-backend interface. The `WorkLedger` Durable Object (SQLite-backed storage API) and the Node tests (in-memory Map) run the same code. Item rows keyed on `workId`, secondary index keys (status, tribe, division, supervisor, worker, scheduling, priority, approval, parent, mission), append-only history rows (a put to an existing history key is refused, never an overwrite), optimistic-concurrency versions, shadow-log records, `loadSnapshot` (restore path — refuses a non-empty target), `markStarved` sweep. No delete path exists in this module at all. |
| `src/work-ledger-bridge.ts` | Phase 1 read-only bridge (MAP §6.2): reads `mti6_missions_v1`, `mti6_mission_assignments_v1`, `mti6_worker_tasks_v1` through a reader interface and presents them as Ledger-shaped views labelled `BRIDGE (localStorage, this device only)` with `fetchedAt`. Gaps are flagged, never filled (verbatim instruction, parent chains, cost, MANASSEH principal, COMPLETE-without-evidence). **No write path exists in this module.** `seedInventoryForPackage` returns the First Mission Package seed list for Daniel's review — a list, not an import. IndexedDB is not touched. |
| `src/work-ledger-backup.ts` | Backup export (`exportLedger`: items + history + id-mapping table + chain head + config + counts; secret-shaped values refused) and the restore rehearsal (`rehearseRestore`: restores into an isolated store, verifies the chain, the id-mapping table, and a sample round-trip — one per status, one BLOCKED with its blocker, one COMPLETE with its evidence — including version and history counts; a restore that would strand live work is refused). |
| `workers/control-plane.ts` | `WorkLedger` Durable Object implemented (was a 503 `NOT_CONFIGURED` stub): single object addressed as `singleton`, accepts calls only from the Control Plane Worker (binding + internal header), ops `create/get/list/update/transition/view/verify-chain/mark-starved/export/shadow`. `ledger.*` routes added after the auth gate; QUEUED → ACTIVE dispatch produces a `WORKER_JOBS` message carrying only `workId`, `version`, `scopeRef`. Queue consumer stays empty (P1). Gate still OFF; enforcement still OFF. |
| `workers/cloudflare-types.d.ts` | Added `list()` to the minimal `DurableObjectStorage` declaration (a member the Worker actually calls). |
| `scripts/f4-work-ledger-test.mjs` | Deterministic test script (F3 pattern: esbuild bundles + Node checks). **146 checks, 0 failures.** See Verification below. |
| `.github/workflows/work-ledger.yml` | CI gate (MAP §9): `npm run build` + the F4 test + a secret scan over Ledger paths, on push/PR to `development` touching Ledger paths. |
| `package.json` | Added `"test:f4": "node scripts/f4-work-ledger-test.mjs"`. |
| `docs/WORK-LEDGER-F4-BUILD.md` | This file. |

### Store design — Option A, fork open

Option A (Cloudflare `WorkLedger` SQLite Durable Object, bound as
`WORK_LEDGER`) per the Foundation MAP recommendation and Daniel's
2026-12-07 delegation. The A/B fork stays open: the record contract
(`src/work-ledger.ts`) is storage-agnostic, and the Option B
equivalent is PostgreSQL tables per MAP §3.6 — a store migration, not
a redesign. One deliberate deviation, stated here rather than buried:
the Durable Object uses its SQLite-backed key/value storage API with
explicit index keys, not `storage.sql` tables. Same object, same
durability, same indexes and append-only rules; the record contract
is unchanged, and moving the indexes into SQL tables is a
storage-layer change only. (The repo's minimal Cloudflare types do
not declare the SQL API, and the KV surface is the one F1's
SessionStore already proves.)

### Audit chain — LEGACY, honestly

The Ledger computes SHA-256 hash chains over its own history rows
(same canonical-JSON shape as the in-page F3 chain). Chain status is
**LEGACY** until the F3 server-side `AuditTrail` Durable Object lands
and cross-links the Ledger's chain (MAP §7.4). `verifyLedgerChain`
returns VALID only when the caller passes `trailVerified: true` (the
AuditTrail store confirmed the linkage). The Ledger never labels its
own chain VALID on its own strength. Tamper (content, link, sequence
gap) returns TAMPERED, and a TAMPERED item is frozen — no further
transitions or writes until Daniel rules.

### Permissions — shadow / observe, enforcement OFF

F2 is NOT authorized, so no Ledger permission is enforceable today.
`evaluateLedgerWrite` implements the MAP §4.1 target table (Daniel
ALLOW everything; STAR create/update/route/schedule/assign within
scope, WOULD-DENY on approve/grant/owner-gated; Angels WOULD-DENY
unknown-actor until RQ5; workers WOULD-DENY no-runtime while HOLD)
and records every verdict in the shadow log exactly like a DENY. A
WOULD-DENY write proceeds ONLY when Daniel explicitly authorized
that specific write in his own chat turn (`ownerAuthorized: true`,
recorded in the shadow log, never taken on trust). The
`ownerAuthorized` flag is a claim the app must set only on Daniel's
explicit authorization — it grants nothing on its own.

## Build decisions recorded (MAP open questions — Daniel to rule)

- **O-W4-2 (workId / timestamp):** `work-<slug>-<base36 ms>-<random4>`;
  single timestamp format is **millisecond epoch** (the F3 canonical
  audit timestamp). Build choice, not a ruling.
- **O-W4-12 (tribe roster):** `tribe` enum is the canonical Twelve
  Tribes with **Dan**. `tribe-manasseh` is refused with the
  reconciliation named; the code roster is NOT silently changed.
- **O-W4-3 (Liquidity vs DEX):** `division` recorded as assigned;
  Liquidity carries `divisionNote: LIQUIDITY_DEX_AMBIGUOUS`.
- **O-W4-4 (vocabulary):** `permissionLevel` uses the six-level scale
  only; the seven-word mapping is F2 work.
- **O-W4-5 (R3):** `multiStepApproval` recorded as PROPOSED.
- **O-W4-1 (field list):** the 65-field set in MAP §2 is implemented
  as written; the contract test (`WORK_ITEM_FIELDS` vs the record's
  keys) blocks silent drift.
- **O-W4-6 (A/B store choice):** Option A built; fork stays open.
- **O-W4-10 (wait for F2 vs observe mode):** built in observe mode
  per the task authorization; F2 still gates enforcement. The flip
  needs its own ruling.

Still open for Daniel: O-W4-7 (Mission Control command team), O-W4-8
(cutover criteria), O-W4-9 (RTO + export locations — see below),
O-W4-11 (First Mission Package seed import).

## Migration state — Phase 1 ONLY

- **Phase 1 (read-only bridge): DONE in this build.** The bridge
  reads the three localStorage stores and presents them as labelled
  views. It cannot approve, transition, route, or assign anything.
- **Phase 2 (dual-write cutover): NOT implemented.** Needs Daniel's
  explicit approval for the scope, then the import (copies, never
  moves; original preserved in `importedRecord`; id-mapping table as
  a Ledger artifact), dual-write, and reconciliation reports.
- **Phase 3 (retirement): NOT implemented.** Needs Gate 2, then
  Gate 3 per store by name. No store is retired by silence, by a
  schedule, or by a build step.
- **IndexedDB: NOT TOUCHED.** Migration stays owner-gated. The
  existing localStorage stores (`mti6_missions_v1`,
  `mti6_mission_assignments_v1`, `mti6_worker_tasks_v1`) are
  unchanged by this build.
- **Nothing was destroyed.** No record, history entry, approval
  stamp, or telemetry window was deleted, rewritten, or migrated.

## Backup and rehearsed restore

- **Export path implemented** (`ledger.export` route + `exportLedger`):
  daily / milestone / pre-migration cadence, items + full history +
  id-mapping + chain head + config + counts, validated before it is
  stored. The id-mapping table is empty in Phase 1 (populated at
  Phase 2 import).
- **Restore rehearsed — against a fixture export, in tests.**
  `rehearseRestore` restored a 2-item / 7-history-row fixture export
  (one BLOCKED with blocker, one COMPLETE with evidence) into an
  isolated store: chain LEGACY (as designed), mapping resolved,
  sample round-trips exact including versions and history counts.
  A tampered export fails the rehearsal as TAMPERED; a restore that
  would strand live work is refused and flagged.
- **Not claimed:** no live Ledger data exists yet (the Ledger starts
  empty), so no restore of live data has been rehearsed. The first
  rehearsal against real data happens after the Ledger holds real
  items, at the MAP §8.3 cadence (once per migration phase, then
  quarterly).
- **RTO (proposed, O-W4-9):** one working session — Daniel to
  confirm. **Export locations: NOT decided** — the MAP does not invent
  a Drive folder or repo path; the preservation policy (GitHub plus
  Drive plus Gmail when directed, 2026-11-22) applies to milestones,
  and the exact locations are Daniel's ruling. **This is a blocker
  for the first real milestone export, not for the build.**

### Restore runbook (for the first real restore)

1. Declare the restore; note the reason and the export to restore from.
2. Export the live Ledger first (pre-restore snapshot) — a restore
   never runs without a rollback point.
3. Restore into an ISOLATED Durable Object namespace (never over the
   live Ledger): `loadSnapshot` refuses a non-empty target.
4. Verify: `verifyAuditChain` returns VALID (or LEGACY with the
   expected explanation while the AuditTrail store is unlanded);
   the id-mapping table resolves every imported item; a sample of
   Work Items (one per status, one BLOCKED with its blocker, one
   COMPLETE with its evidence) round-trips exactly, including
   `version` and history row counts.
5. Compare live workIds against the backup: any live id absent from
   the backup is live work at risk — the restore is REFUSED and
   escalated to Daniel.
6. Only then cut over (read path first, write path after chain
   verification). Record the rehearsal as a Ledger artifact with its
   result.

## Verification

- **F4 test script:** `node scripts/f4-work-ledger-test.mjs` —
  **146 passed, 0 failed.** Covers MAP §9.1: schema validation,
  transition allowlist, evidence table (D9), version/concurrency
  refusal, dependency-cycle refusal, queue order, review windows /
  STARVED, chain verification (VALID / LEGACY / TAMPERED + sequence
  gaps), migration dry-run against fixture copies of the three
  stores (fixtures byte-identical after the run — the bridge wrote
  nothing), shadow/observe permission evaluation, no-live-claim rule,
  view contract (all 16 views), backup export + rehearsed restore
  (including tampered-export and live-work-at-risk cases), the
  allowlist/status contract against `src/missions.ts`, and the
  WorkLedger Durable Object adapter end to end (including refusal
  without the internal header).
- **Type check + build:** `npm run build` (tsc + vite build) green.
  `workers/control-plane.ts` type-checked separately (tsconfig covers
  only `src/`) — clean.
- **Deploy Preview #1: NOT verified.** The Worker is not deployed
  (Daniel runs the deploy; no agent runs `wrangler login`) and the
  app preview was not run in this task. What was verified locally is
  above; a preview check of the `ledger.*` routes against a deployed
  Worker (after Daniel deploys) is still needed before the Ledger is
  presented as live/connected. Until then the Ledger is built and
  locally verified — not live, not connected, not deployed.
- **No secrets** in code, fixtures, or exports (CI secret scan added).
  DeepSeek not used. Tanod not presented as running.

## What this build does NOT do (boundaries held)

- No push (commit prepared; push pending Daniel's tap).
- No main / production / PR #1 touch. Development branch only.
- No F2 / Permission Engine build (interface only, per MAP §4.3).
- No Worker Registry, Mission Engine, or other workforce component.
- No dual-write, no retirement, no IndexedDB touch, no deletion.
- No enforcement flip. Gate OFF. Runtime HOLD (WF-1A-3).
- No financial execution. `canExecuteTransaction()` untouched (false).
- No deploy, no `wrangler login`, no secrets entered anywhere.

## Blockers / needs Daniel

1. **Push tap** for this commit (development branch).
2. **RTO + export locations (O-W4-9):** confirm one working session,
   and name where daily/milestone exports go (Drive folder, repo path).
   Blocks the first real milestone export, not the build.
3. **Gate 1 (Phase 1 review):** review the bridge mapping (§6.3) and
   the First Mission Package seed inventory, then approve Phase 2 —
   or leave the bridge read-only. No cutover happens without it.
4. **Deploy Preview check:** after Daniel deploys the Worker, verify
   the `ledger.*` routes live (auth.status + a ledger round-trip).
   Until then the Ledger is not live.
5. **O-W4-2 / O-W4-1 / O-W4-6 confirmations** (workId + timestamp
   formats, exact field list, Option A for the Ledger specifically)
   — the build records choices; his ruling settles them.
