# Runtime Core Contract — Lane U (2026-12-14)

Owner ruling 2026-12-14 17:36 EST: **"Open the runtime gate"** — workforce hold lifted.
Implementation: `src/runtime-core.ts`. Tests: `scripts/runtime-core-test.mjs`.
`src/workforce/worker-registry.ts` `RUNTIME_STATE` flipped `HOLD → OPERATIONAL`.

## C1 — Canonical registry key

**`mti6_workers_v1`**, ONE key, zero aliases.

- Evidence: `docs/FUTURE-WORK.md` WF-1A-3 note names `mti6_workers_v1` as the
  worker persistence key. `mti6_runtime_workers_v1` appears nowhere in code/docs.
- Neighbouring keys are different records, not aliases:
  `mti6_runtime_kinds_v1` (taskId → executor id), `mti6_runtime_events_v1`
  (spec-only audit kinds).
- Record fields carry zero alias pairs (unlike the frozen worker-engine shape).
- Storage: localStorage, following `mti6_missions_v1` pattern. **IndexedDB stays v3.**
  Lineage fields ship with the key from v1 (WF-1A-3/WF-1D single migration path).
  Server-side WORKER_REGISTRY Durable Object remains a future fork, unruled.

## C5 — Mission linkage

`worker.missionId` → Mission id in `mti6_missions_v1`. Spawn requires a first
mission and refuses an unknown mission when the store is readable.
`MissionAssignment.workerId` (always null in WF-2) is the return link.

## Heartbeat evidence

`lastHeartbeatAt` (ms). Fresh ≤ `HEARTBEAT_FRESH_MS` (60s, aligned with existing `HEARTBEAT_STALE_MS`) = `CONNECTED`;
stale/missing/archived = `NOT_CONNECTED`. **WORKERS ACTIVE counts fresh
heartbeats only** (`workersActive()`), never assumed alive.

## Lifecycle

`SPAWNED → ARCHIVED` (terminal). Spawn/archive/heartbeat all fail-closed with
named refusal reasons. Archived workers hold no grants and do not heartbeat.

## Permission law (one vocabulary)

Existing 7-level Permission vocabulary only. Ceiling = parent at spawn, grant,
and execution. `TRANSACTIONAL`/`UNAVAILABLE` never grantable. Authority classes
0 Observer → 4 Commander (STAR) → 5 Owner map **onto** that vocabulary as
ceilings (`AUTHORITY_CLASSES`), never beside it.

## Tool-grant seam (Lane W contract)

- `grantTool(workerId, { toolId, permissionClass, grantedBy, parentToolIds, capabilityState })`
  — recorded per worker; tool must be within `parentToolIds` ceiling;
  class must be within worker permissions. Default capability `NOT_CONFIGURED`.
- `revokeTool(workerId, toolId)` — revocation recorded, never deleted.
- `checkToolGrant(worker, toolId)` — **fail-closed**: no live grant = deny.
- Capability states (truthful, per worker/tool): `CONNECTED / NOT_CONNECTED /
  AVAILABLE / UNAVAILABLE / CONFIGURED / NOT_CONFIGURED`. Only
  `CONNECTED`/`AVAILABLE` are executable.
- **Lane W Tool Router** supplies `routerDecision: { allowed, reason }` to
  `authorizeExecution()`. Router is single source of truth for execution
  rights; absent verdict = DENY. Disjoint files: Lane W owns router internals,
  Lane U owns registry/grants/enforcement chain.

## Execution-time enforcement

`Request → Runtime Core → Permission Law → Tool Router → Execute or Deny`
(`authorizeExecution`), checked at execution time, fail-closed every stage.
EXECUTE is an authorization verdict for a governed tool call only — financial
execution remains impossible (`CAN_EXECUTE=false` unchanged).

## Parent-controlled expansion

`maxWorkers` per worker, **default 0** — no spawning cascade unless a parent
explicitly raises it. Child spawn checks live-children count < ceiling and
child permissions ⊆ parent worker permissions.

## Sovereign workforce fold (owner-endorsed 2026-12-14)

- **Bot DNA** (`botDNA()`): id/name/type/parent/tribe/department/mission/
  authority/tool+knowledge grants/memory levels/worker+budget ceilings/
  economy/reputation/risk/creation/retirement. No worker without DNA.
- **Departments** sit under Tribes (`department` attribute, never a principal).
- **Economy**: spawn/run/tool/mission cost, `null` + `UNKNOWN` until recorded —
  never zero.
- **Reputation**: recorded outcomes only (`recordOutcome`); accuracy `null`
  until outcomes exist; skills only with measured evidence. No invented scores.
- **Memory levels**: personal/tribe/world, all via Knowledge Layer single path
  (`workerKnowledgeActor()` mints `{kind:'worker', workerId, parentPrincipalId}`;
  ceiling = parent).
- **5-layer security** (`fiveLayerCheck`): permission/tool/data/cost/audit,
  fail-closed, first failure names its layer. Cost UNKNOWN against a set
  budget = deny. No audit record = deny.
- **Names**: Tribe principals stay JUDAH..BENJAMIN (locked). ATHENA/TITAN-style
  names from pasted material are **not adopted** — name ruling pending; roles
  are assignments only.

## First worker spec

`FIRST_WORKER_SPEC`: parent JUDAH (`tribe-judah`), name Solomon, MANUAL,
deterministic, archive-only, permissions INFORMATIONAL+READ_ONLY,
`maxWorkers: 0`, no tool grants until recorded. The spec creates no record;
spawn happens only via `spawnWorker` with a real first mission.
