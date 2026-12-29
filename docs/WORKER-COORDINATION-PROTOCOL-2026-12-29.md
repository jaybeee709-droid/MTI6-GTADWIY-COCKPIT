# MTI6 worker coordination protocol — STAR → Tribe → workers (prep, 2026-12-29)

Lane C, backups only. Nothing applied, nothing pushed, no live activity claimed.
Base read: development `b7c6b15` in `~/workspace/promote8-20261229`
(tree was dirty at check time from other lanes: 7 modified files in
`netlify/functions/mti6-*` + `src/live-data-*` — untouched by this lane;
re-verify head/tree before any apply).

## Honest current state (verified in tree, not assumed)

| Layer | Reality at b7c6b15 |
|---|---|
| STAR PC Console | Seed shell: `src/star-pc-console.ts` (362) + `src/worlds/BotOperations-starpc.tsx`; lanes PREPARED/SHADOW_ONLY/NOT_CONNECTED, runtime OFF/shadow, execution DISABLED |
| Unlimited Workers | Simulation only: `src/unlimited-workers.ts` (173) `planSpawn()` pure planner, state `QUEUED_DESIGN_RUNTIME_OFF`, runtime OFF, execution DISABLED, Galaxy window UNMEASURED (planning defaults 4/8/20/50 are NOT measurements) |
| Worker engine | Record system: `src/worker-engine*.ts`; `getWorkersActive()` = `{count:0, NOT_CONNECTED}`, `isLiveActive()` false; lifecycle SPAWNED→ASSIGNED→ACTIVE⇄PAUSED/IDLE→COMPLETE/FAILED, heartbeat stale >60s |
| Task queue | Record system: `src/worker-tasks.ts` (199), localStorage `mti6_worker_tasks_v1`, UNASSIGNED→QUEUED→WAITING⇄ACTIVE→COMPLETE/FAILED/CANCELED (+BLOCKED/PAUSED); ACTIVE = owner-marked record, NOT a live worker; COMPLETE requires `completionEvidence`; approval PENDING by default |
| STAR Command workers | `src/star-command-workers.ts` (407): gate OPEN (Dec 14 ruling) but ACTIVE requires fresh ≤60s heartbeat in `mti6_workers_v1`, else NOT_CONNECTED / ASSIGNED_NO_HEARTBEAT; spawn/assign/archive PREPARED-terminal; `canExecuteFinancial:false` |
| In-page runs | `runningIds` in BotOperations-state-a = real in-flight ids while page open only; header ACTIVE NOW = `runningIds.length` (measured in-page, 0 when idle) |
| Server tick | Parent context: tick 1646+ (STAR + rotating Tribe, 15-min DEX practice/research). NOT re-verified by this lane (no live call made); code seam `netlify/functions/mti6-bot-runtime-core.mjs` has tick-lock + cooldown + per-tick budget. Treat 1646+ as reported, not measured here |
| Bot Chat | Patch-ready in backups only, 13/13 (see 02-); NOT in tree |

Contradictions to resolve before runtime-on (do not silently pick):
1. `MAX_WORKERS = 200` (worker-engine-vocab.ts:110) vs Unlimited design cap NONE.
2. `MAX_TASKS = 100` slice (worker-tasks.ts:23,110) vs "queue never drop" — slice silently drops oldest beyond 100.
3. Angels 7 in tree (Dec 14 ruling recorded) vs older memory 4 approved — Daniel's call (see Bot Chat spec).
4. STAR Command gate OPEN vs Unlimited runtime OFF — different gates; name them separately in UI copy so "OPEN" never reads as workers running.

## Protocol (design prep — build only on Daniel's ruling per phase)

### Roles / authority (identity permanent, role = assignment)
- **Daniel**: sole approver/signer. Money, main/PR #1, production, credentials, destructive, visibility = his specific yes, always.
- **STAR** (he/him, above principals): intake, decomposition, routing to Tribe, conflict arbitration, final summary to Daniel. Never executes financial actions.
- **12 Tribe principals** (canonical registry only, DAN never seated): domain leads. Each owns a queue slice, spawns/supervises workers under itself, verifies worker output before it reaches STAR.
- **Angels** (separate registry, never Tribe): oversight only — observe/record/alert/prepare. No execution authority, no task ownership.
- **Workers / sub-workers** (dynamic pool, no fixed roster, no invented names): execute one scoped assignment each; may spawn sub-workers recursively (design-unlimited); never principals, never sign, never hold keys.

### Message / assignment envelope (one shape, every hop)
```
{ id, parentId, missionId, from, to, kind: ASSIGN|REPORT|VERIFY|ESCALATE|ALERT,
  title, scope, inputs[], outputs[], dependencies[], approvalRequired,
  approvalStatus: PENDING|APPROVED|DENIED, state, provenance:
  RECORDED_STATE|ON_DEVICE|SIMULATED|NOT_CONNECTED, createdAt, updatedAt,
  history[] }   // extends WorkerTask; do not fork a second task shape
```
Reuse `WorkerTask` (worker-tasks.ts) + missionId; add fields additively,
loader treats missing as null (existing pattern). No new store key without
ruling; IndexedDB stays v3.

### Queues
- One queue per Tribe lead + STAR intake queue + Angels alert queue (read/prepare only).
- Admission: never refused for roster-full, never dropped (fix MAX_TASKS slice first — paginate/archive terminal tasks instead).
- Scheduling: windowed waves per `planSpawn()`; window = min(device, provider quota, $0 ceiling, approvals). 429 = hard stop + cooldown for that provider; quota UNKNOWN = do not spend blind.
- Priority: Daniel-direct > confirmed urgent alert > mission dependency-unblocking > FIFO. No priority score 0–100; qualitative bands only.
- Dependencies: task stays WAITING until every `dependencies[]` id is COMPLETE with evidence; BLOCKED carries `blockerReason`, never silent.

### Assignment flow
1. Daniel/STAR creates mission → STAR decomposes → assigns slices to Tribe leads (role labels = assignments, e.g. Research/Risk — never rename identity).
2. Tribe lead spawns workers (PREPARED package → approval if gated → spawn record). Worker lifecycle per worker-engine TRANSITIONS; no transition out of COMPLETE/FAILED.
3. Worker claims exactly one task (claim = state QUEUED→ACTIVE + workerId + claimedAt). **Missing today:** no claim/lease/idempotency field — two tabs/workers can double-claim. Add `claimedBy/claimToken/leaseExpiresAt` + idempotency key `missionId+taskId+attempt` before any multi-worker run. Server tick-lock pattern (atomic claim, expiry, best-effort release) is the model to copy.
4. Heartbeat ≤60s while ACTIVE or state decays to STALE_HEARTBEAT / NOT_CONNECTED — never assumed active. In-page `runningIds` and server heartbeat census stay separate labelled counts; never summed into one "active" number.
5. Worker REPORTs with outputs + evidence → Tribe VERIFYs (below) → STAR summarizes → Daniel approves anything gated. Terminal disposition for owner-facing actions stays PREPARED until Daniel acts; no EXECUTED state for financial actions, ever, in this protocol.

### Conflict handling
- **Double-claim / stale write:** claimToken + lease; stale token write rejected, task returns to QUEUED, history entry recorded. (Not built — gap #1.)
- **Alias conflicts:** existing engine rule stands — duplicate names for one field (parent/task/model/tools/permissions) must agree or spawn is rejected. DAN resolves to MANASSEH, never seated.
- **Duplicate work:** dedupe on idempotency key + title/scope hash within mission; duplicate → merge into original, history notes it, no second alert (runtime-core dedupe pattern).
- **Contradictory findings:** both records kept with provenance; Tribe lead marks LIKELY/UNCONFIRMED, STAR escalates to Daniel if gated/money/security. Never average into a score, never silently overwrite (frozen datasets: new owner freeze required).
- **Quota/429:** provider leg stops, queue holds, fallback chain reorders only as a recommendation for Daniel (per Resource Engine rule).
- **Kill switch:** Daniel (or STAR on Daniel's standing rule) pauses any chain: workers → PAUSED, queue held, ledger/history preserved. Safety stops runaways, not the roster.

### Verification (before anything is called done/true)
- COMPLETE requires `completionEvidence` (already enforced in worker-tasks) — what was produced, in words, plus artifact path/head/count where applicable.
- Verifier ≠ producer: Tribe lead (or a second worker under a different lead for cross-checks) verifies; Angels may flag, never approve.
- Identity anchors: ≥2 independent network-qualified anchors + provenance; uncertain = OMIT/MARK UNKNOWN → verify → add with provenance. Identity confirmation ≠ truthState VERIFIED.
- Measured-only numbers: unmeasured = UNKNOWN (never 0, never green). Absence states never render green; green = profits/verified/executed/optimal only.
- Code claims verified on current branch head; test output read as text ("N checks passed"), never tail-masked exit codes.
- Opportunity/financial pipeline unchanged: ends at PREPARED, return/APY fields forbidden, bots prepare / Daniel signs.

### Phasing (each phase = own Daniel ruling; prep ≠ authorization)
- P0 (now): records + simulation + Bot Chat apply (02-). Runtime OFF.
- P1: claim/lease/idempotency + MAX_TASKS/MAX_WORKERS reconciliation + queue UI honesty pass. Still no live workers.
- P2: in-page supervised workers (page-open only, labelled) under one Tribe lead, heartbeat census wired.
- P3: server-runtime workers (tick seam) — needs runtime ruling, quota/budget caps, kill-switch proof.
- Never in any phase: bot signing, seed/private-key handling, CAPTCHA/auth bypass, fake activity/earnings/telemetry.
