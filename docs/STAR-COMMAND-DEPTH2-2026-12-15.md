# STAR Command Depth 2 — 2026-12-15 (Overnight Lane 16)

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Stack: development `e557854`. Local commit only; owner pushes.

## Built
- Single-home `packages/knowledge-data/src/star-command-depth2.ts`
  (+ package export, web shim `src/star-command-depth2.ts`, mobile
  imports package source): hierarchy depth (Owner → STAR → 12 Tribes
  → 7 Angels oversight → Departments → Workers → Micro Workers),
  Tribe assignment boards, heartbeat summary, Bot DNA depth cards,
  mission dispatch prepare-only.
- Roles as assignments: ATHENA/TITAN/VULCAN/MERCURY/ORACLE/SENTINEL/
  LEDGER/ARGUS/VOYAGER/HARBOR/FORGE/ARCHIVIST catalogue is
  `PROPOSED_NOT_ASSIGNED` — a seat reads assigned only from a recorded
  assignment (`mti6_principal_assignments_v1`), otherwise UNASSIGNED
  with the proposed role named as proposed.
- Alias-safe census: legacy `tribe-dan` assignments/missions/workers
  resolve to MANASSEH (owner ruling Dec 14) — one seat, no split.
- Heartbeat: fresh ≤60s only counts ACTIVE; stale/never-beat/archived
  named; empty board `WORKERS ACTIVE 0 · NOT_CONNECTED`. Web panel
  refreshes freshness every 15s and now loads recorded assignments
  into the roster (previously always UNASSIGNED there).
- DNA depth: parent/mission/ceiling/maxWorkers/heartbeat from runtime
  records; cost UNKNOWN, reputation UNMEASURED until recorded.
- Mission dispatch: `prepareMissionDispatch` PREPARED-terminal,
  OWNER_APPROVAL_REQUIRED, runtime core executes; refuses Angel
  parents, unknown Tribes, TRANSACTIONAL, missing mission.

## Solomon gap closed
`spawnWorker` previously trusted caller-supplied `parentPermissions`
with no canonical seat check. `canonicalPrincipalPermissions()` in
`src/runtime-core.ts` looks the ceiling up from the canonical roster
(STAR + 12 Tribes, DAN→MANASSEH), caller claims are intersected with
it, unknown seats fail closed. `firstWorkerPermissionLookup()` names
Solomon under JUDAH and verifies spec permissions sit inside the
JUDAH ceiling. TRANSACTIONAL is in no ceiling.

## Honesty / gates
CAN_EXECUTE=false, execution DISABLED, IndexedDB v3 untouched, no new
store/section/tab/count (56/58+2, panel 72, screens 25 unchanged).
Mobile parity card in existing STAR Command panel; mobile has no
worker-store mirror so heartbeat reads NOT_CONNECTED honestly.
360px rendered check owed at preview gate (local = Owner lock only).

## Verify
`node scripts/star-command-depth2-test.mjs` 15/15; star-command,
star-command-workers, runtime-core suites; tsc; build; smoke 89/89.
