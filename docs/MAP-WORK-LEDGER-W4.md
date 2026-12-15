# MTI6 — Work Ledger (W4) Implementation MAP

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


**Date:** 2026-12-07
**Status:** MAP-phase, READ-ONLY planning document. No code was written, nothing built, deployed, enforced, or migrated by this document. This MAP proposes; Daniel disposes. MAP → REVIEW → AUTHORIZE → BUILD.
**Governing source:** `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` (v1.2, 2026-12-07 22:34 EST). Where this MAP and the Constitution disagree, the Constitution governs.
**Foundation source:** `FOUNDATION-ARCHITECTURE-MAP.md` (2026-12-07) — the Work Ledger is Stage F4 Durable State.
**Lifecycle sources:** First Mission Package, `missions/INDEX.md` and supporting `s19-operations-routing-model.md`, `s21-operations-mission-lifecycle.md`, `s22-operations-scheduling-model.md`.
**Permission source:** `CAPABILITY-MODEL.md` (Daniel, 2026-12-07 20:57/20:58 EST) — 4 verbs, 6 levels.
**Head assessed:** development `03756a4` (mobile-assets push, 2026-12-07 21:15 EST; code identical to `8788cbd` plus mobile branding assets).

## 0. Status — read this first

- **The Work Ledger is a TARGET, not a built system.** No canonical Work Ledger (W4) exists today. The sole trace in code is `src/quota-config.ts:118` ("P2 follow-on, deferred, not done"). No `WorkLedger` / `work-ledger` module exists anywhere in `src/`, `js/`, or `docs/`.
- **Runtime is HOLD**, blocked by **WF-1A-3** per Daniel's own statement of 2026-12-07. No bot, Angel, Tribe, worker, Division, Workforce OS component, or Mission Queue is running or autonomous. No worker spawning, no runtime authorization, no worker execution, no Mission Queue auto-start.
- **F2 Authority is NOT authorized. Enforcement is OFF.** The Control Plane is deployed with its gate OFF and its auth endpoints are scaffolding-only. `permissions.ts` enforces nothing. The Knowledge Layer gate is bypassable by direct adapter calls. The Tool Router is advisory only — it decides, never blocks.
- **Financial execution is NOT enabled.** `canExecuteTransaction()` returns false unconditionally. Financial classes are TRANSACTIONAL, default UNAVAILABLE, and execution is always UNAVAILABLE; approval authorizes preparation and observation only.
- **F1/F3/F5 landed** on development (identity, in-page audit hash chain, governance housekeeping) and await Daniel's push taps; **F2 is not authorized**; **F4 (this MAP's stage) is open**.
- **Tanod is NOT presented here as a running system** — unverified, reported only by another session, never confirmed from Muse's records.
- **DeepSeek is REVOKED.** It is not an AI provider option anywhere in this MAP and must not be mapped or used.
- **This MAP does not authorize the build.** It is a plan for Daniel's review. Building needs Daniel's review of this MAP plus his authorization, under the 2026-11-29 blanket authorization (P1–P15 + P-T1) with MAP-first still applying. The reserved gates are unchanged: main and PR #1, production, money, secrets, repo visibility, destructive ops, Batch C freeze-scope, IndexedDB migration.
- **No existing task data is destroyed or migrated by this MAP.** Migration needs Daniel's explicit approval (§6). Nothing in this document moves, rewrites, or deletes a record.

## 1. Scope — what the Work Ledger is, and what it is not

### 1.1 What it is

The Work Ledger (W4) is **the canonical task/work record** — the single record that missions, assignments, and tasks join on. It is a **component of the Workforce OS** (Constitution §3, ratified 2026-12-07 22:09 EST), not a separate system outside the OS. One Work Item is one unit of work, from Daniel's originating instruction down to the worker's evidence and Daniel's acceptance of the result.

The Ledger is the record for:

- **Missions** — the work itself, with its lifecycle (s21), its routing (s19), and its scheduling (s22).
- **Assignments** — who owns and who executes each mission (Tribe, Division, Supervisor, Worker).
- **Tasks / sub-missions** — the split of a mission into parallel, independently owned pieces (s22 §7: split, don't share).
- **Evidence** — artifacts, test evidence, security evidence, cost, and Daniel's acceptance — attached to the Work Item, not carried in chat.
- **History** — every state transition, routing decision, scheduling decision, and approval, in words and in the audit hash chain.

The Workforce Intelligence Engine's First Automatic Rule (§15.5, ratified, mandatory) ends in the Ledger: its step 5 (Mission Creation) creates Work Items, step 6 (Worker Assignment) assigns them, step 8 (Audit Entry) records them. **Missions the Engine creates land in the Work Ledger.** There is no other landing place.

### 1.2 Why it is the most urgent missing foundation

The First Mission Package's top finding (missions/INDEX.md, synthesized across all 13 workstreams) states it directly: **the single most urgent build is the canonical Work Ledger (W4)**. The reasons, in dependency order:

1. **Nothing can join.** Routing, scheduling, escalation, and audit all need one record to join on. Today each reads a different store, so none of them can answer "what is the state of this work?" from one place.
2. **The Worker Registry cannot be durable without it** (Constitution §3, §19 upgrade 2). A registry of bots, roles, skills, and mission history cannot be durable on localStorage — and a worker's mission history is a join against the Ledger.
3. **The Mission Engine cannot be durable without it** (§19 upgrade 3). Mission → Objectives → Subtasks → Workers → Results is a chain over Ledger records; without the Ledger there is nothing to chain.
4. **The Audit Engine cannot prove anything without it** (§3). Audit entries name WHAT TASK; without a canonical task record, the call envelope points at a localStorage key in one browser profile.
5. **The Mission Queue cannot start without it** (§10.5). The queue is fed by the Engine's Mission Creation — which lands in the Ledger — and the queue's seed is the already-assigned First Mission Package (§17).

The build sequence is therefore: foundation first (F1/F3/F5 landed; F2 as the hinge; then **F4 canonical Work Ledger**), then the Five Upgrades in order (§19). The Ledger comes **before** the Worker Registry and the Mission Engine. They depend on it; it does not depend on them.

### 1.3 The three-localStorage-stores problem it solves

Today, missions, assignments, and tasks live in **three separate localStorage stores in one browser profile**:

| Store (today) | Contents | Cap | Problem |
|---|---|---|---|
| `mti6_missions_v1` (`src/missions.ts`) | Missions: states, transitions, history array, `completionEvidence`, `dependsOn`, priority, `principalId` | MAX_MISSIONS 100 | Plaintext, one browser profile, no cross-device state, no expiry |
| `mti6_mission_assignments_v1` | Assignments (6 states: ASSIGNED, ACTIVE, PAUSED, COMPLETE, FAILED, RELEASED) | MAX_MISSION_ASSIGNMENTS 200 | Separate store from missions; joins are by convention, not by a canonical key |
| `mti6_worker_tasks_v1` | Worker tasks | (see `src/worker-tasks.ts`) | Separate store again; `workerId` is ALWAYS null in WF-2, so task→worker joins are empty |

Around them: the audit trail rotates at 200 operational records (approval-carrying records retention-protected, never evicted); telemetry caps at 50 runs with no archive; grant/decision logs cap at 200 and have `clearDecisionLog()` / `clearGrantEvents()` / `resetRegistry()` — erasable by function call. Seventy files under `src/` touch `localStorage` directly. IndexedDB `mti6_gtadwiy_cockpit` v3 is a read-only store-count probe only; the legacy `js/db.js` read/write code is dead.

Consequences the Ledger ends:

- **One browser profile holds the workforce's memory.** Close the tab, lose the session; open another device, see nothing. There is no cross-device state and no reconciliation between in-memory authority (evaporates on reload) and localStorage authority (persists with no expiry).
- **Caps silently destroy evidence.** A schedule or an audit that ignores the caps evicts the evidence it needs. Approval evidence survives only by the retention-protection exception, not by design.
- **History is rewritable.** `saveAuditEvents` is a plain `localStorage.setItem`; "append-only" is a header convention, unenforced. No hash chain, signature, MAC, sequence number, or previous-record linkage exists in the audit modules (F3 in-page hash chain landed after this assessment; the server half has not).
- **Routing, scheduling, and lifecycle each re-derive state** from whichever store they happen to read, and disagree by construction: the mission lifecycle's history array, the routing model's inputs, and the scheduling model's queue are three views of three stores.

The Ledger replaces the three stores with **one server-side canonical record**, keyed once, joined everywhere. Mission Control becomes a view over it (§5), not a fourth store.

### 1.4 What the Work Ledger is not

- **Not the Worker Registry.** The Registry (§3) is the single record of every bot — identity, Tribe, role, permissions, expertise, current mission, mission history, relationships, performance. The Ledger is the record of the **work**; the Registry references Ledger work items for mission history. The Registry is built on the Ledger, after it.
- **Not the Mission Engine.** The Mission Engine (§3) is missions, objectives, subtasks, chains, routing, scheduling, lifecycle — the machinery that operates on Ledger records. The Ledger is the record the Engine reads and writes. The Engine has its own MAP (`MAP-MISSION-ENGINE.md`); this MAP does not duplicate its detail.
- **Not the Workforce OS.** The Ledger is one of the OS's twelve components (§3). The OS has its own MAP (`MAP-WORKFORCE-OS.md`); this MAP defines the Ledger component and its interfaces to the other eleven, and no more.
- **Not the Audit Engine / Audit Trail.** The Audit Engine (§3) records every action with the call envelope and chains it into the Audit Trail. The Ledger's writes are audit-logged (§7), and each Work Item links into the F3 hash chain — but the Ledger is the work record and the Trail is the audit record. They are separate stores that reference each other (§7.4).
- **Not the Memory Layer / Knowledge Layer.** The Memory Layer holds per-bot experience and platform knowledge (W6 keyword-now-plus-vector-layer). The Ledger's Work Items are what the Memory Layer learns *from*; the Ledger is not the memory.
- **Not a runtime, a scheduler, or a queue consumer.** The Ledger holds the queue's record; the `WORKER_JOBS` queue consumer and the scheduler's daily loop (s22 §8) operate on it. They are builds on top of the Ledger, not inside it.
- **Not a permission grant.** A Work Item naming a permission level does not grant it. Grants come from Daniel only, through the Permission Engine (F2, not authorized). The Ledger records the permission a mission *requires* and the scope it was *granted*; it never grants one.
- **Not a financial system.** The Ledger records cost (see §2) and financial *preparation* (trade plan, bridge plan, staking plan, transaction package — prepare only). It never executes, signs, broadcasts, or moves funds. `canExecuteTransaction()` stays false.

## 2. The canonical Work Item record

One Work Item is one unit of work. The field set below is the **full ruled field set** — it merges the W4 ruling (Foundation MAP §2.2 item 5), the routing inputs (s19 §4.1), the lifecycle evidence table (s21 §7), the scheduling fields (s22), and the audit call envelope (Constitution §3). Every field is named so that routing, scheduling, escalation, audit, Mission Control, the Worker Registry, and the Mission Engine can all join on the same record without re-deriving it. **The exact field list is for Daniel to confirm** (open question O-W4-1, §10) — this MAP proposes the list; it does not ratify it.

### 2.1 Identity and lineage

| Field | Type / values | Notes |
|---|---|---|
| `workId` | string, unique, immutable | The canonical key. Everything joins on this. Format is a build detail (see O-W4-2); it must be stable across devices and never reused, including after retirement/cancellation. |
| `parentWorkId` | string \| null | The mission this item was split from (s22 §7: split, don't share) or retried from (s21: a retry is a new mission citing the failed one). Null for a root mission. |
| `missionId` | string \| null | The mission this item belongs to, when the item is a subtask/objective inside a mission chain (Mission → Objectives → Subtasks → Workers → Results, §19 upgrade 3). For a root mission, equals `workId`. |
| `kind` | enum: `MISSION` \| `OBJECTIVE` \| `SUBTASK` \| `TASK` | Position in the mission chain. A mission chain is Work Items linked by `parentWorkId`, not a separate chain store. |
| `title` | string | Short name, in words. |
| `objective` | string | The completion criterion — what "done" means. Required before a mission leaves DRAFT (s21 §3). |
| `scope` | string | What is in scope and, explicitly, what is out of scope. Silent scope change is forbidden (s21 §3); a scope change goes through Daniel or a recorded re-scope decision, which appends a history entry. |

### 2.2 Origin — the instruction and its interpretation

| Field | Type / values | Notes |
|---|---|---|
| `originatingInstruction` | string, verbatim | **Daniel's originating instruction, recorded verbatim.** Required. This is the W4 ruling's first field and the anchor of provenance: every Work Item traces to a Daniel instruction, a First Automatic Rule step, or a named parent mission. |
| `instructionSource` | enum: `DANIEL_DIRECT` \| `FIRST_AUTOMATIC_RULE` \| `STAR_PROPOSAL` \| `TRIBE_PROPOSAL` \| `PARENT_MISSION` \| `FIRST_MISSION_PACKAGE` | How the instruction arrived. First Mission Package items (§17) carry `FIRST_MISSION_PACKAGE` with the package document cited. |
| `instructionRef` | string \| null | Pointer to the source: chat turn / message timestamp, mission-package document path, or Engine classification record. Never a bare claim. |
| `starInterpretation` | string | STAR's interpretation of the instruction, recorded **separately** from the verbatim instruction (s21 §3). The gap between instruction and interpretation is reviewable. |
| `classification` | object | The Engine's step-1 output (s15.5): `type`, `category`, `subcategory`. Required before QUEUED. Missions whose domain is unclear go to STAR for classification before routing (s19 §6) — they are not assigned by guesswork. |

### 2.3 Ownership — Tribe, Division, Supervisor, Worker

| Field | Type / values | Notes |
|---|---|---|
| `tribe` | enum: the Twelve Tribes of Israel (canonical §4.3) \| null | Judah, Issachar, Zebulun, Dan, Naphtali, Gad, Asher, Joseph, Benjamin, Reuben, Simeon, Levi. Null while unassigned. **Never an Angel id, never STAR** as owner (s19 §2: `principalId` is a canonical Tribe id or null). The code roster's MANASSEH is not a Tribe — reconcile the code roster to Dan before any Tribe profile is filled from it (Constitution §22.1 item 19); do not silently change the code roster in the meantime. |
| `division` | string \| null | Division inside the Tribe, per canonical §4.3: Judah→Compass; Issachar→Logos, Pathfinder; Zebulun→Cipher, DEX, Trading, Yield, Arbitrage; Dan→Sentinel; Naphtali→Beacon; Gad→Nexus, Foundation; Asher→Treasury, Horizon; Joseph→Forge; Benjamin→Special Operations; Reuben→Atlas Discovery; Simeon→Atlas Relationship; Levi→Governance & Preservation. A Division has a mission area and its workers; it holds no permissions, registry entry, or seat of its own. **Open:** Liquidity vs DEX Division (§4.1, §22.2 item 12) — v1.1 named a Liquidity Division under Zebulun; v1.2 lists a DEX Division. Until Daniel rules, the Ledger records the division **as assigned** and carries a `divisionNote` flag when the assignment is Liquidity/DEX-ambiguous; it does not silently drop Liquidity. See O-W4-3. |
| `supervisorId` | string \| null | The persistent Supervisor / Section Command Team member managing the mission (§5.1). One supervisor per Tribe, plus the resident Tribe Council per section. |
| `workerId` | string \| null | The assigned worker. **Null until the W3 runtime exists** — today `workerId` is ALWAYS null in WF-2, and the Ledger must record that honestly: a null `workerId` means "no worker assigned / no runtime", never "a worker is running". When the runtime exists, one worker, one assignment at a time (s21 §6, s22 §7). |
| `microWorkerIds` | string[] | Micro Workers assigned under the worker (task scale, §5.3). Empty until the runtime exists. |
| `assignmentState` | enum: `UNASSIGNED` \| `ASSIGNED` \| `ACTIVE` \| `PAUSED` \| `COMPLETE` \| `FAILED` \| `RELEASED` | The assignment lifecycle (s21 §2: 6 states; terminal COMPLETE, FAILED, RELEASED). Distinct from the mission state (§2.4) — a mission can outlive its workers, and a worker can be retired while its mission continues. |
| `assignedAt` / `assignmentUpdatedAt` | timestamps | Assignment history; every assignment change appends a history entry. |

### 2.4 Status, priority, rank, capability

| Field | Type / values | Notes |
|---|---|---|
| `status` | enum: `DRAFT` \| `QUEUED` \| `ACTIVE` \| `BLOCKED` \| `PAUSED` \| `COMPLETE` \| `FAILED` \| `CANCELED` | The mission lifecycle (s21 §3), exactly the 8 states in `src/missions.ts`. Terminal: COMPLETE, FAILED, CANCELED — no transition out, ever. Transitions follow the `MISSION_TRANSITIONS` allowlist (s21 §4); any other transition is refused and the refusal recorded. |
| `schedulingState` | enum: `READY` \| `WAITING_DEPENDENCY` \| `HELD` \| `STARVED` | The queue state (s22 §5.2), recorded on the Work Item alongside `status`. A QUEUED mission is in one of these four. |
| `priority` | enum: `LOW` \| `MEDIUM` \| `HIGH` \| `CRITICAL` (default MEDIUM) | s22 §4. Set by STAR's interpretation, confirmed by Daniel at approval. Only Daniel approves a change to CRITICAL. Priority is a scheduling input, not a permission — Critical does not skip approval, classification, or dispatch preconditions. |
| `rankRequired` | enum: `TRAINEE` \| `APPRENTICE` \| `CERTIFIED` \| `TRUSTED` \| `ELITE` \| `MASTER` \| null | Ratified rank ladder (§6). Null means "no rank requirement stated" — which is itself a routing blocker until the Engine or STAR supplies one (s19 §4.1: a missing required capability is a routing blocker, not a guess). Rank is earned from the Experience System record and validated by the Certification Center; it is never assigned at creation. |
| `capabilitiesRequired` | string[] | Capabilities from the Capability Registry (§3) that the work needs — the s19 §4.2 capability match runs against this list. A candidate missing one required capability is eliminated, with the missing capability named. |
| `capabilityLadderLevel` | enum 1–8 \| null | The 8-level ladder (§9: Observe → Research → Analyze → Create → Operate → Coordinate → Automate → Owner-Gated Execution). Capability, not authority: a ladder level never overrides a permission level, and a permission never grants a ladder level. Recorded so the router can match capability maturity as well as named capabilities. Open: whether ladder level is a property or a grant (Constitution §22.2 item 15). |
| `permissionLevel` | enum: `NONE` \| `READ` \| `READ_WRITE` \| `READ_WRITE_APPROVAL` \| `EXECUTE_APPROVAL` \| `OWNER_ONLY` | The six-level scale (Capability Model §3). This is the permission the mission **requires** and, once granted, the level it was **granted at**. It is not itself a grant — see §1.4. Vocabulary mapping to the seven-word `permissions.ts` vocabulary is F2 work (open question O-W4-4 / Constitution §22.2 item 26). |
| `permissionDomain` | string \| null | The domain the permission applies to (e.g. GitHub, Netlify, Encyclopedia, Browser Automation, Money Movement). Domain defaults (§8.6): default READ; Knowledge Systems READ_WRITE; Infrastructure READ_WRITE_APPROVAL; Money Movement OWNER_ONLY. |

### 2.5 Dependencies, routing, scheduling

| Field | Type / values | Notes |
|---|---|---|
| `dependsOn` | string[] (`workId`s) | Dependencies (s22 §3: dependencies beat priority). Dispatch is blocked on unmet dependencies — this is a design the Ledger must enforce when the Engine exists; today nothing in code blocks dispatch on unmet dependencies. A mission whose dependency is not COMPLETE waits, and the record names the blocking dependency and its state. |
| `dependents` | string[] (`workId`s, derived) | What depends on this item (Engine step 3, Dependency Mapping). Derived from other items' `dependsOn`; stored as a cached index for queries, rebuilt from `dependsOn`, never hand-edited. |
| `routingDecision` | object \| null | The s19 §4.3 outcome, recorded with its reason: `outcome` (`ROUTED` \| `ROUTED_WITH_FALLBACK` \| `BLOCKED` \| `DEFERRED`), `candidate`, `tribe`, `workerId`, `scope`, `timeBound`, `reason`, `fallbackStepsTaken[]`, `firstChoiceFailure` (when fallback used). Every routing decision is recorded with its reason and is re-checkable — the same inputs must produce the same decision. |
| `routingOrder` | object | The s19 §5 fallback order actually applied: best capable → free capacity → fastest acceptable → privacy permitted → fallback → local. A skipped step records why. |
| `queueOrder` | object | s22 §5.1: (1) dependency readiness, (2) priority, (3) queue age (older first within priority), (4) cost (free capacity first). Queue order and every reordering are recorded, with the reason — a reordering without a recorded reason is not allowed. |
| `reviewWindow` | object | s22 §6, by priority: Critical immediate; High within one working session of READY; Medium within three; Low within one week. When the window passes undispatch, `schedulingState` becomes STARVED and the item is surfaced for a promote / split / cancel decision. "Leave it in the queue" is not a review decision. |
| `timeBound` | object \| null | Scope time bound (five-part scope match, §8): `notBefore`, `notAfter`. Scopes end at mission terminal. |
| `costEstimate` | object \| null | Estimated cost, recorded as an **estimate** until measured spend exists (s19 §4.2, s22 §9: no measured provider spend exists anywhere today). Fields: `estimatedAmount`, `currency`, `basis` ("estimate — no measured spend"), `budgetCap`. Never presented as measured. Free-first (D2: no paying before needed); a paid route is scheduled only when Daniel authorized the spend and the authorization is recorded here. |
| `costActual` | object \| null | Measured cost once the Resource State store measures it: `amount`, `currency`, `provider`, `measuredAt`. Null until measured. UNKNOWN is not zero. |
| `quotaWindow` | string \| null | The provider quota window the work runs inside (Resource State). A schedule that would exceed a quota window is refused, never silently retried, never auto-upgraded (s22 §3). |

### 2.6 Workspace, branch, artifacts, evidence

| Field | Type / values | Notes |
|---|---|---|
| `workspace` | object \| null | The W2 hybrid workspace: `kind` (`CONTROL_PLANE_SANDBOX` \| `GITHUB_ACTIONS` \| null), `ref` (sandbox id / workspace path), `scope` note. Each worker gets its own scoped workspace; two workers never share a branch or a temp dir (s22 §7). Null until the runtime exists. |
| `branch` | string \| null | The controlled branch per task (W2). One branch per task; outputs merge through reviewable PRs, never by direct overwrite. Never `main`; never PR #1 without Daniel's explicit, specific approval. |
| `artifacts` | object[] | What the work produced: `{kind, ref, uri, createdBy, createdAt, hash?}`. Artifacts are linked, not pasted — evidence is attached to the Work Item, not carried in chat (s21 §7). |
| `completionEvidence` | object \| null | **Required to COMPLETE** (D9, enforced in code today; s21 §4 rule 4). Null means the ACTIVE → COMPLETE transition is refused, whatever else is true. Contains: summary, artifact refs, test evidence refs, security evidence refs, cost record, Daniel's acceptance (see `approvalStatus`). |
| `testEvidence` | object \| null | Deterministic tooling results (W5): lint, unit tests, security scan, accessibility, browser/responsive, UI-regression, performance. AI "looks good" is never a PASS. Each entry: `{check, result (PASS/FAIL), evidenceRef, runAt, runBy}`. Required for COMPLETE where the mission required it. |
| `securityEvidence` | object \| null | Security review evidence where the mission required it (dependency/secret/permission inspection; Security clears security blocks — only Security or Daniel clears one, s19 §6). |
| `failureRecord` | object \| null | On FAILED: `{reason, evidenceOfWhatWasTried, partialOutputsPreserved[], escalationRef}`. A FAILED mission is not deleted: history, artifacts, and costs stay, because the next attempt needs to know what failed. |
| `blocker` | object \| null | On BLOCKED: `{blockerReason, evidence, escalationLane}` (s21 §3). A BLOCKED mission without a named blocker is malformed and must be returned for completion. |
| `pauseRecord` | object \| null | On PAUSED: `{pausedBy, reason, resumeCondition}`. Pausing is a deliberate, recorded decision, not the same as blocking. |
| `cancelRecord` | object \| null | On CANCELED: `{canceledBy, reason, partialWorkDisposition}`. Cancellation is not failure; partial work is preserved and linked, never silently discarded. |

### 2.7 Approvals and owner-gated decisions

| Field | Type / values | Notes |
|---|---|---|
| `approvalStatus` | enum: `PENDING` \| `APPROVED` \| `DENIED` | Gates DRAFT → QUEUED: a PENDING mission cannot queue; a DENIED mission cannot queue (s21 §4 rule 5). STAR-drafted missions start PENDING. |
| `approvals` | object[] | Every approval on the item, in the `AuditApproval` shape (`src/audit-trail.ts:162-172`): `{approvedBy: 'owner', scope, reason, channel, ref}`. Approvals come from Daniel only, in his own chat turn, through the approval mechanism; approval cards expire after roughly 30 minutes. `approvedBy` is `'owner'` only — STAR may propose, never grant. |
| `ownerGatedDecisions` | object[] | Each owner-gated decision on the item: `{decision, decidedBy, decidedAt, channel, ref, outcome}`. High-impact actions (moving money, signing, deleting critical data, changing security controls, granting privileges) remain owner-gated, auditable, and reversible wherever possible (§8.7). Financial approval authorizes preparation and observation only, never execution. |
| `approvalRequired` | boolean + string | Whether the mission needs an owner decision before dispatch, and what decision (`ownerDecisionRequired`, s19 §4.1). |
| `multiStepApproval` | object \| null | R3 (F5 matrix, PROPOSED): card-plus-second-confirmation for financial classes, github-code, device WRITE, cloud-compute WRITE. Open — Daniel to rule (Constitution §22.2 item 24; O-W4-5). Recorded as proposed, not as settled. |

### 2.8 Provenance, cost, audit linkage, timestamps

| Field | Type / values | Notes |
|---|---|---|
| `provenance` | object | Where every input came from: `{source, sourceRef, fetchedAt, freshness, truth, note}` — the Knowledge Layer's provenance shape (Foundation MAP §1.5). Secret-shaped records are refused recursively, never returned. Knowledge contributions must carry provenance, must not upgrade verification, and must not invent data (§8.4). |
| `history` | object[] (append-only) | Every transition: `{timestamp, from, to, note (in words), actor}` (s21 §2). A transition without a note is incomplete. History is never deleted — retirement, cancellation, and failure preserve the record. Append-only by enforcement (server-side), not by module convention. |
| `auditChain` | object | F3 linkage (§7): `{prevHash, hash, chainPosition, chainStatus}` — `chainStatus` is `VALID` \| `LEGACY` \| `TAMPERED` per `verifyAuditChain`. See §7. |
| `auditRefs` | string[] | Audit Trail record ids for this Work Item's entries (the call envelope per entry, §7.2). |
| `createdAt` / `updatedAt` | timestamps, single format | **One timestamp format across all stores** (Foundation MAP §2.3 item 5) — millisecond epoch vs ISO differs across stores today; the Ledger fixes one format (build detail, O-W4-2) so records from different stores join on time. |
| `createdBy` | object | `{actorKind, actorId, sessionRef, tokenRef}` — bound to the F1 token/session that authorized the write (§7.2), not a self-asserted string. Until F1 sessions exist, this records the honest state (see §7.2). |
| `version` | integer | Optimistic-concurrency version, incremented on every write. A write naming a stale version is refused and the refusal recorded — two writers never silently overwrite each other (matters for parallel work, s22 §7). |
| `retention` | enum: `OPERATIONAL` \| `APPROVAL_PROTECTED` \| `ARCHIVED` | Approval-carrying records are retention-protected and never evicted (`retentionFor`, `src/audit-trail.ts:226-233`). Operational records rotate only into an archive (§8), never into deletion. |
| `supersedes` / `supersededBy` | string \| null | The `supersedes` field from `AuditRecord` (§1.3): a corrected Work Item supersedes the old one; the old one is preserved, never rewritten. |

### 2.9 Fields the Ledger must NOT carry

- **No credential, key, token value, or signing-key material.** Bots never directly own credentials; credential delegation is short-lived, scope-bound, single-purpose tokens issued server-side, revocable, never stored in the browser, never visible to the worker (Foundation MAP §2.2 item 6). The Ledger may carry a token *reference* (`tokenRef`) for audit binding — never a token value.
- **No wallet address** unless Daniel provides one (Constitution §22.2 item 32: no wallet address is on record; never invent one).
- **No live-worker claim.** `isLiveActive()` returns false and `getWorkersActive()` returns 0 / NOT_CONNECTED today. A Work Item in ACTIVE is a record that dispatch was recorded — it is not a live-worker claim, and no report may present it as one while `workerId` is null and the runtime is HOLD.
- **No measured number that was never measured.** Cost, availability, completion %, worker counts: UNKNOWN is not zero; UNMEASURED is not zero; an estimate is labelled an estimate.

## 3. The server-side store

### 3.1 Storage choice: WorkLedger Durable Object (Option A), with the A/B fork carried openly

**Recommended: Option A — Cloudflare Workers + SQLite Durable Objects** — per the Foundation MAP §6 recommendation, which Daniel's 2026-12-07 delegation took for the foundation build (Option A per the MAP and the earlier D2/U24 rulings). The A/B fork as a standing decision remains open (Constitution §22.2 item 28; O-W4-6), and this MAP does not settle it silently: the Ledger's design below is written for Option A, with the Option B equivalent named in §3.6 so the fork can be re-decided without redesigning the record.

Why Option A for the Ledger, in the Foundation MAP's terms:

- **It already exists as scaffolding.** Repo-root `wrangler.toml` declares the `WORK_LEDGER` binding (SQLite Durable Object), alongside `RESOURCE_STATE` and `AUDIT_TRAIL`, the `WORKER_JOBS` queue producer, and a `[[migrations]] v1` block declaring the three classes. `workers/control-plane.ts:146-180` holds the `WorkLedger` class as a schema-only 503 `NOT_CONFIGURED` stub with the intended schema in comments. The gap is deployment plus implementation, not a missing file.
- **It costs $0 at this scale** (Workers Free: 100,000 requests/day; Durable Objects free 100k requests / 13,000 GB-s / day; D1 free 5M rows read / 100k rows written / day, 5 GB) under the free-first rule (D2: no paying before needed), with over-limit requests failing safe (refused, not billed).
- **It is the shape U24 option (a) was written for** — one Durable Object per worker/session with SQLite state — and the D2 ruling names Cloudflare-first.
- **It is server-side, durable, and cross-device by construction** (§3.4), which is the whole point of F4: the browser is a cockpit, not the workforce's memory server.

Constraints that shape the design (Foundation MAP §3): 10 ms CPU per invocation on the Free plan — long orchestration loops must be split across Durable Objects, Queues, and Workflows, not run in one request; no native child processes; browser automation cannot run inside a Worker (F6, deferred, needs an external browser service). Vendor lock-in is real (Durable Object storage API, Queues, D1 are Cloudflare-specific; leaving means rewriting the state layer).

### 3.2 Which Durable Object holds the Ledger

**The `WorkLedger` Durable Object class, bound as `WORK_LEDGER`** (already declared in `wrangler.toml`). One class, one binding — the Ledger is a single canonical store, not one object per mission. (Per-mission objects would fragment the joins the Ledger exists to provide; the U24 "one Durable Object per worker or session" shape applies to worker/session state, not to the canonical work record.)

Its neighbours, already declared in the same descriptor:

| Binding | Class | Holds | Relation to the Ledger |
|---|---|---|---|
| `WORK_LEDGER` | `WorkLedger` | Canonical Work Items (§2) | This MAP |
| `RESOURCE_STATE` | `ResourceState` | Measured availability, measured cost, quota windows per provider (quota-routing state) | The Ledger's `costActual`, `quotaWindow`, and routing/scheduling availability matches read from here; the Ledger never measures provider state itself |
| `AUDIT_TRAIL` | `AuditTrail` | Server-side append-only, hash-chained audit store (F3 server half) | The Ledger's writes are audit-logged here; each Work Item links into the chain (§7.4) |
| `WORKER_JOBS` (queue producer) | — | Job dispatch queue | The scheduler's dispatch (s22 §8 step 4) produces jobs here; the Queues consumer (empty in P1) is a build on top of the Ledger, not inside it |

**D1 and KV only where a Durable Object is the wrong shape** (Foundation MAP §3): D1 for shared relational state that needs cross-object queries (e.g. a read replica / reporting snapshot of the Ledger for Mission Control views, if the Durable Object's per-object query cost proves too high — a build-time measurement decision, not assumed here); KV for configuration (e.g. the review-window table, the fallback-order table), never for Work Items. No Work Item lives in KV: KV has no transactional guarantees the Ledger's append-only history needs.

### 3.3 Keying and indexing

- **Primary key: `workId`.** One Work Item per `workId`, immutable, never reused. The Durable Object's SQLite storage holds one row per Work Item (plus its history as append-only rows — see §3.4), so a `workId` lookup is a single-row read.
- **Secondary indexes (SQLite indexes inside the `WorkLedger` object):** `parentWorkId` (mission chains, subtasks of a mission); `missionId`; `tribe`; `division`; `supervisorId`; `workerId`; `status`; `schedulingState`; `priority`; `approvalStatus`; `createdAt`; `updatedAt`; `auditChain.hash` (chain verification lookups). Every Mission Control view in §5 is one of these indexes plus a filter — no view needs a full scan.
- **History as append-only rows, not an overwritten field.** The `history` array (§2.8) is stored as one row per transition in a `work_item_history` table keyed by (`workId`, `chainPosition`), append-only by SQLite constraint (no UPDATE/DELETE on that table — enforced at the storage layer, not by application convention). The Work Item row carries the current state; the history table carries the proof.
- **Dependency graph as derived edges.** `dependsOn` is stored on the Work Item; `dependents` is a derived index rebuilt from `dependsOn`. A dependency cycle (A depends on B depends on A) is refused at write time and the refusal recorded — a cycle can never dispatch, so it must never be storable.
- **Version / optimistic concurrency.** Every write names the `version` it read; a stale-version write is refused. This is what lets parallel sub-missions (s22 §7) update different Work Items without racing, and what stops two writers overwriting the same item.
- **Caps, replaced by design.** The localStorage caps (MAX_MISSIONS 100, MAX_MISSION_ASSIGNMENTS 200, audit 200, telemetry 50) do not carry over. The Ledger has **no silent-eviction cap**: growth is handled by the archive tier (§8), and admission past any future cap is refused with the cap named — never silent eviction (s22 §5.3).

### 3.4 How reads and writes go through the Control Plane Worker

The intended chain, once F1/F2 land (Foundation MAP §2.1 item 3, §2.2): **STAR / app → Control Plane Worker → `WORK_LEDGER` Durable Object**. Today STAR bypasses the Control Plane entirely (`src/star-client.ts` posts directly to `/api/mti6`); the Ledger build is the point at which that bypass ends for work records — all Ledger traffic passes the authenticated gate.

- **Gate first, then route.** The Control Plane entry point runs the JWT gate (U25: Google JWKS, RS256 signature, issuer/audience/expiry, short-lived tokens, revocation by expiry plus a Durable Object blocklist) before any Ledger call. `CONTROL_PLANE_AUTH_ENFORCED = false` today; the Ledger must not be writable while the gate is OFF — see §7.2 and the shadow/observe rule (§4.3). Flipping enforcement on only after the client is proven able to pass the gate (Foundation MAP §7, F1) — flipping early bricks STAR and Transitland, per `workers/README.md`.
- **Write path (one request, one transaction):** authenticate → authorize (Permission Engine, F2 — until then, governed path only, §4.3) → validate the Work Item against the schema (§9) → check the state-transition allowlist and the evidence table (s21 §7) → check the version → append the history row → write the Work Item row → append the audit entry to `AUDIT_TRAIL` with the call envelope (§7.2) → return the new version and the new chain hash. If any step fails, the whole write fails and the failure is recorded — a half-written Work Item (state changed, history missing) must be impossible.
- **Read path:** authenticate → authorize (read scope) → read from `WORK_LEDGER` by key or index → return the Work Item with its provenance. Reads are logged to the Audit Trail once the F3 server half lands (today successful reads are deliberately unlogged because the 200-cap would flood — the cap must go before coverage can grow, Foundation MAP §2.3 item 3; the Ledger's server store has no such cap, so read logging is a design decision for the F3 build, gated by the Q2/Q2a/Q3 rulings, §7.3).
- **No direct Durable Object access from the browser.** The browser never holds a Durable Object binding and never calls `WORK_LEDGER` directly. Every Ledger call goes through the Control Plane Worker, which is the command/policy/task/identity/audit authority (W1). The Netlify proxy stays for Transitland per U26, each with its own allowlist — the proxy is not a Ledger path.
- **No direct-adapter bypass.** The Knowledge Layer's direct-adapter seam (workforce code calling adapters directly, bypassing the gate) is a defect F2 must close with a module boundary, not a grep (Foundation MAP §2.2 item 2). The Ledger's write path has the same rule: no module writes a Work Item except through the Control Plane Worker. A direct write is refused at the storage layer (the Durable Object accepts writes only from the Control Plane Worker), not merely discouraged in a comment.
- **Queue integration.** Dispatch (QUEUED → ACTIVE) produces a `WORKER_JOBS` queue message carrying only the `workId`, the `version`, and the scope reference — never the Work Item body, never a credential. The Queues consumer (empty in P1) reads the Ledger by `workId` when it processes the job. No double-replay: the consumer is idempotent on (`workId`, `version`).

### 3.5 How the Ledger survives across devices

This is the F4 requirement the Ledger exists to satisfy (Foundation MAP §2.4 items 1–2):

- **Server-side, full stop.** Work Items live in the `WorkLedger` Durable Object, not in any browser profile. A record written on one device is readable on another — Daniel's phone first, then laptop, then PC, then tablet (his Dec 5 device order) all read the same Ledger through the same Control Plane gate.
- **The browser is a cockpit.** localStorage keeps at most a **read cache** of Work Items the device has recently viewed, clearly labelled as a cache (with `fetchedAt` and freshness), never as the record. A cached copy that disagrees with the server is stale, not authoritative; the server wins, always. The cache is invalidated on write — a write through the Control Plane bumps the version, and a stale cached version is refused for further writes.
- **No in-memory authority.** Scopes and grants move to durable storage with the Ledger (Foundation MAP §7, F2): a persisted decision naming a scope id remains enforceable after reload. In-memory-only scopes (today: a reload loses them) end with F4.
- **Offline is out of scope for this MAP — stated, not assumed.** Option A is cloud-only: a closed laptop or dead connection means no Control Plane at all (Foundation MAP §5). Daniel's Dec 5 direction includes bots working "off" and "on all devices", but no on-device Ledger exists today and running servers on his Galaxy A14 5G is UNVERIFIED as practical. The Ledger as designed here is the cloud durable record; an offline/on-device replica is a later MAP (and a point in favour of Option B if Daniel ever re-decides the fork — see §3.6). This MAP does not promise offline behaviour it cannot deliver.

### 3.6 Option B equivalent (if the fork is re-decided)

If Daniel ever rules for Option B (Node.js, Fastify, PostgreSQL, VPS), the Ledger's record (§2), views (§5), migration (§6), audit linkage (§7), and permissions (§4) are unchanged — only the store changes:

- **Store:** PostgreSQL, one `work_items` table (primary key `workId`, indexes as §3.3) plus an append-only `work_item_history` table with append-only constraints enforced at the database layer (not by application convention), plus archive partitions replacing silent rotation.
- **Gate:** the same enforced JWT gate as Fastify middleware, failing closed on every route.
- **Queue:** a persistent job queue with a real consumer, durable across restarts without double-replay (BullMQ needs Redis — an extra service and cost; the queue choice is a build-time decision).
- **Backups:** PostgreSQL-native backups with a rehearsed restore (§8).
- **Cost of the switch:** the host is a real box ($4–6/month minimum from day one; Oracle Always Free is UNVERIFIED for this project) with OS patching, firewall/SSH hardening, TLS, PostgreSQL administration, and process supervision — all with no CI and no ops runbook in the repo today. The payoff is portability and no per-request CPU caps. **The client contract stays host-agnostic** so the plane can move hosts without redesign (Foundation MAP §4).

The A/B fork is open (O-W4-6). This MAP recommends building the Ledger on Option A and keeping the record host-agnostic, so a later fork decision is a store migration, not a redesign.

## 4. Permissions — who can read and write the Ledger

Governed by the Capability Model (4 verbs READ/WRITE/EXECUTE/OWNER; 6 levels NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY). **A permission listed here is not a grant.** No actor holds any Ledger capability until F2 implements it and Daniel grants it.

### 4.1 The permission table (target — F2)

| Actor | Ledger READ | Ledger WRITE | Notes |
|---|---|---|---|
| **Daniel (owner)** | Yes — everything | Yes — everything | OWNER / OWNER_ONLY. The only grantor and only approver. The only actor who can approve a mission, cancel a mission, change a priority to CRITICAL, approve an owner-gated decision, or authorize a migration cutover. |
| **STAR** | Yes — everything | Yes — create, update, route, schedule, assign (within scope) | Can Read, Write, Delegate, Propose, Route (§8.3). **STAR may propose, never grant.** STAR drafts missions (DRAFT, PENDING), classifies, routes, schedules, and records — it never approves its own missions, never grants a scope, never approves an owner-gated decision. STAR's bounded EXECUTE is approved, non-financial actions within scope only. |
| **Seven Angels** | Yes — read-only audit | **No** | Oversight is visibility, not authority to execute or grant (§2). Angels inspect any Tribe, worker, STAR, the OS, and the Ledger; they spawn audit/investigation workers inside their oversight scope. **Angel actor kind is open (RQ5 / Constitution §22.2 item 3):** no Angel actor kind exists in the router today and an Angel actor is denied as unknown-actor. Until Daniel rules, Angels hold no capability in the Capability Model — this MAP records them as read-only auditors as a *target*, not as a grant. Their workers' intervention authority is undefined until the ruling. |
| **Tribe Principals** | Yes — their Tribe's items; read others' items at READ where the mission requires it | Yes — their Tribe's items, within their granted level | Can Read, Write, Manage Workers, Execute Approved Missions (§8.3). A principal executes a mission only once it is approved — never approves its own missions, never executes financial actions. Cross-Tribe writes need the owning Tribe's scope or STAR's routing decision naming them. |
| **Supervisors** | Yes — their Tribe's / section's items | Yes — their supervised missions (status, assignment, evidence, escalation) | Supervisors manage missions (§5.1). They do not approve missions, do not grant scopes, and do not write outside their supervised set. |
| **Workers** | Yes — their assigned mission(s) only | Yes — their assigned mission(s) only, within scope | Can Read, Write, Perform Assigned Tasks, Operate Within Scope (§8.3). **No worker writes the Ledger outside its assigned mission.** A worker's scope is five-part (actor, tool set, access kinds, mission/task binding, time bound), ends at mission terminal, narrows tighten-only. Any action outside scope is refused. A worker never writes another worker's item, never changes `status` except through the transitions its assignment permits, and never touches `approvals` or `ownerGatedDecisions`. |
| **Micro Workers** | Yes — their assigned task only | Yes — their assigned task only, within scope | Same rule as workers, narrower: single-purpose, single-task. |
| **Citizens** | No | No | Citizens (§5.4) are what the workforce serves — Knowledge Records, Strategies, Assets, Protocols, Entities, Documents, Opportunities. They hold no permissions, spawn no workers, and do not appear in the Ledger as actors. A Work Item may *concern* a Citizen (e.g. "expand this Knowledge Record"); the Citizen never writes the Ledger. |

### 4.2 Write categories on the Ledger

Per Capability Model §5, applied to Ledger writes:

- **Knowledge Write (broad):** creating/updating mission records, reports, research notes, code drafts attached as artifacts. The broadest category — and the one with the most to prove: every record is UNVERIFIED with canonical-import provenance, so a bot that creates or modifies a record must carry provenance, must not upgrade verification, and must not invent data.
- **Infrastructure Write (with controls):** creating GitHub issues, updating project boards, creating documentation, updating deployment metadata — recorded as Ledger artifacts/evidence, with the approval card and multi-step rule where they apply (R3, open).
- **Account Write (through permissions only):** drafts, posts, support tickets, approved workflows — the actor must hold the permission for that account, inside the permission's scope.
- **Financial Write (RESTRICTED, prepare only):** prepare trade/bridge/staking plan, prepare transaction package. Execute trade, move funds, sign transaction, withdraw assets are never permitted to any bot, Tribe principal, or worker. The Ledger records the *preparation*; execution stays OWNER_ONLY and `canExecuteTransaction()` stays false.

### 4.3 Until F2 is authorized: governed path only, enforcement OFF, shadow/observe mode

F2 is NOT authorized, so the Permission Engine does not exist and no Ledger permission above is enforceable today. The Ledger's permission posture until F2 lands:

1. **Read/write only through the governed path.** Every Ledger write goes through the Control Plane Worker (§3.4). There is no direct Durable Object write, no localStorage write that claims to be the Ledger, and no chat-message write.
2. **Enforcement OFF.** The gate reports what it *would* decide (`requireControlPlaneAuth` returns `allowed: true` while unenforced, reporting only the would-be decision — the same pattern as today). A write that the target model would deny is **recorded as a would-deny** (shadow log) and still performed only if Daniel explicitly authorized that specific write in his own chat turn — it is never silently allowed on the strength of the shadow log.
3. **Shadow / observe mode.** While enforcement is OFF, the Ledger (once built, after authorization) runs in observe mode: it records every write, every would-be decision, and every scope check, so that when F2 lands, the enforcement rules can be validated against real observed traffic before the flip. The flip itself needs its own Daniel ruling and the client-proven-able-to-pass-the-gate precondition (Foundation MAP §7, F1).
4. **No worker writes before the runtime.** There are no workers today (1 STAR + 12 principals + 0 workers). Worker writes to the Ledger are a runtime behaviour, gated by Runtime HOLD / WF-1A-3, not by this MAP.

## 5. Mission Control as a view

**Mission Control is a VIEW over the Work Ledger, not a separate store.** (Constitution §3 / Foundation MAP §2.2 item 5; s19–s22.) There is no Mission Control table, no Mission Control localStorage key, and no Mission Control record that can disagree with the Ledger. If Mission Control and the Ledger disagree, the Ledger governs and Mission Control is wrong.

### 5.1 How Mission Control reads the Ledger

- Mission Control issues **read-only queries** against the `WorkLedger` Durable Object through the Control Plane Worker (§3.4 read path), filtered by the indexes in §3.3. It never writes a mission state directly; a state change is a Ledger write (§3.4) that Mission Control then displays.
- **Construction Mode (§14)** is the dashboard built on these views: Completion %, Open Components, Missing Components, Active Build Missions, Assigned Workforce, Blocked Dependencies. It reads the Ledger; it does not hold its own counts. No completion percentage is measured today — the "72%" example was illustrative — and Construction Mode must not present one until the Ledger can compute it from real Work Items (COMPLETE / total, by the same definitions for every viewer).
- **The Bot Operations screen** is a record surface today; as a Ledger view it shows the same queries, not a second record layer. The existing Mission System UI (`src/missions.ts` consumers) is a candidate first view during migration (§6) — it reads the bridge, then the Ledger, never both as authorities.
- **Mission Control command team: open.** Mission Control was listed as a section in the vNext Final Structure but has no command team in the map (Constitution §16.16, §22.2 item 8). This MAP does not invent one. The view exists; who staffs it is Daniel's ruling (O-W4-7).

### 5.2 Views the Ledger supports

Every view is a query over the §2 fields, using the §3.3 indexes. The list is the contract Mission Control (and the Mission Engine, and the Worker Registry) can rely on:

| View | Query | Who uses it |
|---|---|---|
| **Per-Tribe** | `tribe = X` | Tribe Principal, STAR — "all of Judah's work" |
| **Per-Division** | `tribe = X AND division = Y` | Division work (e.g. Zebulun's DEX Division vs Trading Division) |
| **Per-Supervisor** | `supervisorId = X` | Supervisor — "the missions I manage" |
| **Per-worker** | `workerId = X` | Worker Registry mission history (§3); Performance Tracking (Tasks Completed, Success Rate, Errors, Cost, Time, Value Produced, per bot) |
| **Per-status** | `status = X` | Lifecycle boards: DRAFT / QUEUED / ACTIVE / BLOCKED / PAUSED / COMPLETE / FAILED / CANCELED |
| **Per-priority** | `priority = X`, ordered by queue order (§2.5) | Scheduling — Critical first, then High, Medium, Low |
| **Overdue** | `schedulingState = STARVED` OR (`status = ACTIVE` AND `timeBound.notAfter` passed) OR (`status = QUEUED` AND past `reviewWindow`) | Operations Supervisor — the aging review (s22 §6): promote, split, or cancel |
| **Blocked** | `status = BLOCKED`, with `blocker.blockerReason` and `blocker.escalationLane` | Escalation lanes (Playbook §6): Security lane, Tribe-principal lane, STAR→Daniel lane |
| **Waiting on dependency** | `schedulingState = WAITING_DEPENDENCY`, with the blocking `dependsOn` item and its state named | Scheduler — dependency resolution (s22 §8 step 3) |
| **Ready to dispatch** | `status = QUEUED AND schedulingState = READY`, in queue order | Scheduler — dispatch loop (s22 §8 step 4) |
| **Needs approval** | `approvalStatus = PENDING` | Daniel — the approval queue; approval cards come from his own chat turn |
| **Needs owner decision** | `approvalRequired = true` AND no matching `ownerGatedDecisions` entry | Daniel — owner-gated decisions waiting on him |
| **By parent / chain** | `parentWorkId = X` or `missionId = X` | Mission chains (Mission → Objectives → Subtasks) and retry lineage (a retry cites the failed mission) |
| **By cost / quota** | `quotaWindow = X`, or `costActual` over budget | Resource/Quota Engine — quota is a hard boundary (s22 §3) |
| **Recently changed** | `updatedAt` descending, with `version` | Audit, STAR awareness, Daniel's login report ("what changed since I was last here") |
| **Failed / canceled (preserved)** | `status IN (FAILED, CANCELED)` | Learning — a FAILED mission's history, artifacts, and costs stay, because the next attempt needs to know what failed |

### 5.3 What a view must never do

- Never present a localStorage value as the Ledger's value. A view that reads the bridge (§6) labels it as bridged/local, with `fetchedAt` and freshness.
- Never present an estimate as a measurement (cost, availability, completion %).
- Never present an ACTIVE mission as live work while `workerId` is null and the runtime is HOLD.
- Never hide a BLOCKED mission's blocker or a STARVED mission's age. The view surfaces the reason work waits; it does not smooth it over.

## 6. Migration / bridging — without destroying anything

**Rule: no existing task data is destroyed without Daniel's explicit approval.** Existing task systems are migrated or bridged, not destroyed (W4 ruling; Foundation MAP §2.4 item 6). This section is the migration path. It is a plan; the cutover itself needs Daniel's explicit approval at each gate (O-W4-8).

### 6.1 What exists to migrate

| Existing system | Location | Records | Owner of the data |
|---|---|---|---|
| Mission store | `mti6_missions_v1` (localStorage), `src/missions.ts` | Missions (max 100), states, transitions, history arrays, `completionEvidence`, `dependsOn`, priority, `principalId` | Daniel (his browser profile) |
| Assignment store | `mti6_mission_assignments_v1` (localStorage) | Assignments (max 200), 6 states, `assignedAt`, `updatedAt` | Daniel |
| Worker-task store | `mti6_worker_tasks_v1` (localStorage), `src/worker-tasks.ts` | Worker tasks | Daniel |
| Mission System ledger (the record layer) | `src/missions.ts` + Bot Operations UI | The mission record layer the Ledger extends into a chain (§19 upgrade 3) | Daniel |
| Audit trail (in-page) | `src/audit-trail.ts`, localStorage, 200-cap | Audit records, approval stamps, history | Daniel |
| Telemetry | `src/mission-telemetry.ts`, 50-run cap | Last-50-runs windows | Daniel |
| Grant / decision logs | `src/tool-router-scope.ts`, `src/tool-router-decide.ts`, 200-cap | Scopes, grants, decisions | Daniel |
| IndexedDB probe | `mti6_gtadwiy_cockpit` v3, `src/hooks/useCockpitDb.ts` | Store counts only (contents UNVERIFIED — a live database cannot be inventoried from the repo) | Daniel — **IndexedDB migration stays owner-gated; this MAP does not authorize touching it** |

Also in scope for the bridge (read-only): the First Mission Package's 40 documents (§17) — they are MAPs, not records, but their missions are the Ledger's seed data once Daniel approves the import (see §6.2 step 4).

### 6.2 The migration path — three phases, each gated

**Phase 1 — Read-only bridge (first, and the only phase this MAP details fully).**

1. The Ledger is built empty (after authorization) alongside the existing stores. Nothing is moved.
2. A **bridge reader** runs in the app: it reads the three localStorage stores and presents them as Ledger-shaped Work Items (mapping in §6.3) in Mission Control views, labelled `source: BRIDGE (localStorage, this device only)` with `fetchedAt` and freshness. The bridge never writes to the Ledger and never writes back to localStorage.
3. The bridge is **read-only by construction**: it has no write path to the Ledger. A bridged item cannot be approved, transitioned, routed, or assigned through the bridge — those actions require a Ledger Work Item.
4. The First Mission Package (§17) is inventoried as candidate seed Work Items (one per principal deliverable and supporting document mission, with `instructionSource: FIRST_MISSION_PACKAGE` and the document path in `instructionRef`). The inventory is a list for Daniel's review, not an import.
5. **Gate 1 (Daniel):** Daniel reviews the bridge mapping (§6.3) and the seed inventory, and approves Phase 2. Until then, the bridge stays read-only and the localStorage stores remain the only record.

**Phase 2 — Canonical cutover (dual-write, then single authority).**

1. Daniel approves the cutover for a named scope (e.g. "all new missions" first, then "existing missions in DRAFT/QUEUED", then the rest — the scope is his ruling, not assumed here).
2. Existing records in the approved scope are **copied** (not moved) into the Ledger as Work Items, with `provenance.source = "localStorage:<store>:<key>"`, the original record preserved verbatim in an `importedRecord` artifact, and a `supersedes` link from the Ledger item to the local record. The local record is untouched.
3. Dual-write begins for the approved scope: every new mission/assignment/task write goes to the Ledger first, and the localStorage store is updated as a **cache** (labelled as such, §3.5) from the Ledger's response. The Ledger is the authority; localStorage is the cache.
4. A **reconciliation check** runs on a schedule (daily while dual-writing): every Ledger item in scope is compared with its local counterpart; any divergence is reported to Daniel and STAR, with the Ledger governing. The reconciliation report is itself a Ledger artifact.
5. **Gate 2 (Daniel):** Daniel reviews the reconciliation reports over a watch period (length his ruling — proposed: at least one full review cycle with zero unexplained divergences; see O-W4-8) and approves single authority.

**Phase 3 — Retirement (only after Gate 2).**

1. The Ledger becomes the single authority for the approved scope. localStorage writes stop; the local stores become a read-only archive on the device.
2. The local stores are **archived, not deleted**: exported per the preservation policy (GitHub plus Drive plus Gmail when directed, 2026-11-22) and retained in the archive tier (§8). Deletion of the local stores — if ever — needs Daniel's explicit approval as a separate decision, after the archive is verified restorable (§8.3).
3. The bridge reader is removed only after the archive is verified. Until then it stays, read-only.
4. **Gate 3 (Daniel):** Daniel approves retirement of each store by name. No store is retired by silence, by a schedule, or by a build step.

### 6.3 Bridge mapping (localStorage → Work Item)

The mapping the bridge (Phase 1) and the import (Phase 2) use. Gaps are flagged, not papered over:

| Work Item field | Mission store | Assignment store | Worker-task store | Gap / note |
|---|---|---|---|---|
| `workId` | mission id | assignment id (linked to mission id) | task id | Three different id spaces. The import mints a new canonical `workId` per item and records the original id in `provenance.sourceRef` and in `importedRecord`. The mapping table (old id → new `workId`) is itself a Ledger artifact, preserved forever. |
| `parentWorkId` | — (no parent field in `src/missions.ts` today) | — | — | **Gap:** mission chains do not exist in the local stores. Imported items land as root missions (`parentWorkId: null`); chains are built as new Work Items after cutover, not inferred. |
| `originatingInstruction` | — (not recorded verbatim today) | — | — | **Gap:** the verbatim instruction is not in the local stores. Imported items carry `originatingInstruction: null` with `instructionSource: PARENT_MISSION` or `FIRST_MISSION_PACKAGE` where known, and a `provenance.note` stating "verbatim instruction not recorded in the source store". The gap is visible; it is not filled by invention. |
| `starInterpretation` | — | — | — | **Gap:** same as above. Recorded as null with the same note. |
| `tribe` / `division` | `principalId` (canonical Tribe id or null) | — | — | `principalId` maps to `tribe`; `division` is null on import (divisions do not exist in the code roster — the code roster is all-UNASSIGNED with role null). Division assignment is a post-cutover classification step. |
| `workerId` | ALWAYS null in WF-2 | — | — | Honest null. No worker is invented. |
| `status` | 8 mission states | 6 assignment states → `assignmentState` | task state → `status` or `assignmentState` per the task's meaning | The state vocabularies differ per store; the mapping table names each source state and its Ledger target, and any source state with no Ledger target is flagged for Daniel rather than forced. |
| `priority` | Low/Medium/High/Critical (default Medium) | — | — | Direct map. |
| `dependsOn` | mission `dependsOn` (mission ids) | — | — | Mapped through the id-mapping table. A dependency naming an id with no imported item is flagged, not dropped. |
| `history` | history array (timestamp, from, to, note) | `assignedAt`, `updatedAt` | task timestamps | History arrays become `history` rows; `assignedAt`/`updatedAt` become assignment history entries. The in-page audit stamps become `auditRefs` where they can be matched, and are otherwise preserved in `importedRecord`. |
| `completionEvidence` | `completionEvidence` (required for COMPLETE, D9) | — | — | Direct map. An item in COMPLETE with null `completionEvidence` is flagged as malformed on import — the Ledger's COMPLETE rule (§2.6) is not relaxed for imports. |
| `approvalStatus` / `approvals` | `approveMission` audit stamp (non-null approval only when `by === 'owner'`, channel `UNKNOWN`) | — | — | Approval stamps map to `approvals[]` with `channel: UNKNOWN` preserved honestly — the channel is unknown because approval happened in the Bot Operations UI, not a card. Not rewritten as a card approval. |
| `createdAt` / `updatedAt` | millisecond epoch (missions) vs ISO (other stores) | — | — | **Unified on import** to the Ledger's single timestamp format (§2.8, O-W4-2). The original value and format are preserved in `importedRecord`. |
| `costActual` | — | — | — | **Gap:** no measured spend exists anywhere. Null on import. |

### 6.4 What migration never does

- Never deletes a local record, a history entry, an approval stamp, or a telemetry window. Ever. Deletion needs Daniel's explicit approval as a separate decision (§6.2 Phase 3).
- Never rewrites history to fit the Ledger's schema. A gap stays a gap, labelled, with the original preserved in `importedRecord`.
- Never invents a verbatim instruction, a worker, a division, a cost, or a completion percentage to fill a gap.
- Never touches IndexedDB. IndexedDB migration stays owner-gated (Foundation MAP §2.4 item 6); the probe contents are UNVERIFIED and are not inventoried by this MAP.
- Never merges PR #1, touches main/production, or changes repo visibility as part of migration. Those are reserved gates.

## 7. Audit hash-chain integration (F3)

### 7.1 The F3 state the Ledger builds on

- **In-page hash chain: landed (F3 Part 1).** A SHA-256 primitive existed unused (`src/security/crypto-layer.ts:250-253`); F3 Part 1 chained audit records in-page. `verifyAuditChain` returns VALID / LEGACY / TAMPERED.
- **Server-side AuditTrail store: NOT landed.** The `AuditTrail` Durable Object in `workers/control-plane.ts` is schema-only and returns 503 `NOT_CONFIGURED`. No successful-read logging exists. The Audit Trail spec doc cited at `src/audit-trail.ts:3` is not in the repo.
- **The Ledger needs the server half.** The Ledger's audit linkage (§7.2–§7.4) is designed against the F3 server-side store. Until that store lands, the Ledger's chain fields are populated from the in-page chain and labelled `LEGACY` where the server half is missing — never labelled VALID on the strength of the in-page chain alone (see §7.3).

### 7.2 How each Work Item links into the F3 hash chain

- Every Ledger write appends a history row (§3.3) **and** an audit entry. The audit entry carries `prevHash` (the hash of the previous audit entry in the chain) and `hash` (SHA-256 over the entry contents plus `prevHash`). The Work Item's `auditChain` field (§2.8) records `{prevHash, hash, chainPosition, chainStatus}` for its latest entry.
- `chainStatus` values, per `verifyAuditChain`:
  - `VALID` — the chain verifies end-to-end against the server-side AuditTrail store.
  - `LEGACY` — the entry exists only in the in-page chain (server half not yet landed, or the entry predates the server store). LEGACY is not a failure; it is a statement about where the proof lives. An item whose latest entry is LEGACY is honest, not broken.
  - `TAMPERED` — verification failed: a hash does not match its contents, a `prevHash` does not match the previous entry, or an entry is missing from the sequence. TAMPERED is a defect that escalates to Dan (Sentinel Division) and to Daniel immediately; a TAMPERED item is frozen (no further transitions) until Daniel rules.
- **A Work Item's history is never rewritten.** A correction is a new history row (and a new audit entry) that supersedes the old one via `supersedes` / `supersededBy` (§2.8). Rewriting a history row would break the chain and produce TAMPERED — by design.
- **Sequence numbers.** Each audit entry carries a monotonically increasing sequence number per chain, so a missing entry is detectable (a gap in the sequence is TAMPERED, not a silent skip). Timestamp formats are unified (§2.8) so chain entries from different stores join on time.

### 7.3 How the Ledger's writes are audit-logged — the call envelope

Every Ledger write is audit-logged with the call envelope (Constitution §3, Audit Engine): **WHO, WHICH BOT, WHAT TASK, WHICH CAPABILITY, WHICH DATA, WHAT AUTHORITY, WHAT IT COST, WHAT RESULT.** The envelope maps to fields as follows:

| Envelope slot | Ledger / audit field | Notes |
|---|---|---|
| WHO | `createdBy.actorKind` + `actorId` + `sessionRef` + `tokenRef` | Bound to the F1 token/session that authorized the write — not a self-asserted string. Until F1 sessions exist, the envelope records the honest state: `actorKind: 'owner'` with `sessionRef: 'UNVERIFIED — no F1 session'` and a note. It never claims a session it cannot prove. |
| WHICH BOT | `workerId` / `tribe` / `division` / `supervisorId` | Null `workerId` means no bot — recorded as such. |
| WHAT TASK | `workId` (+ `missionId`, `title`) | The canonical join: the audit entry names the Work Item. |
| WHICH CAPABILITY | `capabilitiesRequired` entry used + `permissionLevel` + `permissionDomain` | The capability the write exercised, and the permission level it ran under. |
| WHICH DATA | `artifacts[]` refs, field names changed, `version` (before → after) | What data the write touched. Never a credential value, never a secret-shaped record (refused recursively, §2.8). |
| WHAT AUTHORITY | `approvals[]` ref / `ownerGatedDecisions[]` ref / scope id | The approval or scope that authorized the write, with its scope, reason, channel, and ref. A write with no authority recorded is a defect, not a normal case. |
| WHAT IT COST | `costActual` (measured) or `costEstimate` (labelled estimate) | UNKNOWN is not zero. No measured spend exists today; the envelope says so until Resource State measures it. |
| WHAT RESULT | `status` (before → after), `history` note, success/failure + reason | The outcome, in words, with the reason. A refused transition records the refusal and its reason as its own audit entry. |

**Coverage rule (F3):** denials *and* successful reads/writes are logged, once the server store lands (the 200-cap is the reason reads are unlogged today — the cap must go before coverage can grow). **Self-reads stay denied** per the current deferral until Daniel rules Q2/Q2a/Q3 (§10) — the Ledger's read logging does not override the deferral, and an audit self-read through the Ledger is refused and the refusal recorded.

### 7.4 How the server-side AuditTrail store relates to the Ledger

| | Work Ledger (`WORK_LEDGER`) | Audit Trail (`AUDIT_TRAIL`) |
|---|---|---|
| Holds | Work Items + their append-only history rows | Audit entries (call envelopes), hash-chained, append-only |
| Key | `workId` | Sequence number + hash; entries reference `workId` |
| Writes | Through the Control Plane Worker, gated + authorized (§3.4) | Appended by the Control Plane Worker as part of the same transaction as the Ledger write — one transaction, both stores, or neither |
| Reads | Mission Control views, Mission Engine, Worker Registry, routing, scheduling | Audit verification (`verifyAuditChain`), Angel oversight, Daniel's review |
| Deletion | Never (archive tier only, §8) | Never (approval evidence never evicted; operational records rotate only into archive) |
| If it disagrees | The Ledger governs work state | The Trail governs what happened — a Ledger state with no Trail entry is a defect; a Trail entry with no Ledger item is an orphan to investigate, not to delete |

**Dependency:** the Ledger's `VALID` chain status depends on the F3 server-side AuditTrail store landing. The Ledger build order is therefore: F1 identity (who is writing) → F3 server-side AuditTrail store → F4 Ledger with full chain linkage. If the AuditTrail store is not yet landed when the Ledger build is authorized, the Ledger lands with `LEGACY` chain status and a named follow-on to flip entries to `VALID` once the store exists — it does not claim VALID it cannot prove, and it does not block on the store (the in-page chain is the interim proof, labelled as such).

### 7.5 What the Ledger does not do for audit

- It does not replace the Audit Trail. A Work Item's `history` is the work's history; the Trail is the platform's audit record. Both exist; they reference each other.
- It does not log successful Knowledge Layer reads by itself — that is F3 coverage work (§7.3), gated by Q2/Q2a/Q3.
- It does not merge the bot-browser log by itself — merging that 100-cap silo into the Trail is F3 work (Foundation MAP §7, F3), and the Ledger's audit entries reference it only once merged.

## 8. Backup and rehearsed recovery

The Constitution requires backup and rehearsed recovery for F4 (Foundation MAP §2.4 item 3). This section is the requirement; the runbook is a build deliverable, not this MAP.

### 8.1 What is backed up

- **All Work Items** (current state + full append-only history rows) from the `WorkLedger` Durable Object.
- **The id-mapping table** (old localStorage id → new `workId`, §6.3) and every `importedRecord` artifact — without the mapping, an imported item's provenance is unreadable.
- **The AuditTrail chain** (or, until the server half lands, the in-page chain export) — a Ledger backup without its audit chain is a record without proof.
- **Resource State snapshots** the Ledger's `costActual` / `quotaWindow` fields join against (or at least the snapshot the backup's items reference), so a restore does not strand cost fields.
- **Configuration:** the review-window table, fallback-order table, state-transition allowlist version, and schema version — the rules the data was written under.
- **What is NOT backed up:** credentials, token values, signing-key material (none exists in the Ledger — §2.9), and any secret-shaped record (refused, never stored).

### 8.2 Backup cadence

| Backup | Cadence | Notes |
|---|---|---|
| Continuous / per-write | Every Ledger write | The Durable Object's own durability (SQLite storage, replicated by Cloudflare) is the first line — a write is durable when the Durable Object acknowledges it. This is platform durability, not a backup; it does not replace the exports below. |
| Daily export | Daily | Full export of Work Items + history + mapping table + chain head, to the preservation locations (below). |
| Milestone export | On every Gate (§6.2) and every Daniel authorization touching the Ledger | A named, dated snapshot tied to the decision that produced it. |
| Pre-migration snapshot | Immediately before each migration phase (§6.2) | The rollback point for that phase. No phase starts without its snapshot verified (§8.3). |

**Where exports go:** the preservation policy (GitHub plus Drive plus Gmail when directed, 2026-11-22) continues to apply to milestones. The exact export location (which Drive folder, which repo path) is Daniel's ruling at build authorization — this MAP does not invent a folder. Exports are encrypted at rest where the destination supports it, and never contain secrets (§2.9).

### 8.3 Rehearsed recovery

- **Rehearsal cadence:** a restore rehearsal at least once per migration phase (§6.2) and at least quarterly thereafter. A backup that has never been restored is a hope, not a backup.
- **Rehearsal procedure (to be written as a runbook at build time):** restore the latest daily export into an isolated Durable Object namespace (never over the live Ledger); verify `verifyAuditChain` returns VALID (or LEGACY with the expected explanation) on the restored chain; verify the id-mapping table resolves every imported item; verify a sample of Work Items (including one per status, one BLOCKED with its blocker, one COMPLETE with its evidence) round-trips exactly, including `version` and `history` row counts; record the rehearsal as a Ledger artifact with its result.
- **Recovery-time objective (RTO):** proposed — **one working session** from declaration to a restored, verified Ledger available through the Control Plane (read path first, write path after chain verification). This is a proposal for Daniel to confirm (O-W4-9): the RTO is bounded by the export size (small today — the local stores cap at 100 missions / 200 assignments — and growing only as real missions accumulate) and by the chain-verification pass, which is the long pole. The RTO does not cover the F1/F2 gate being down — if the Control Plane itself is unavailable, the Ledger is unreachable regardless of backup state, and that is a Control Plane recovery question, not a Ledger one.
- **Recovery-point objective (RPO):** one day (the daily export) for the export tier; zero for the Durable Object's own durability (a write acknowledged by the object is not lost by a device failure). A restore from the daily export loses at most one day of writes — and the writes are recoverable from the localStorage bridge/cache (§6) and the in-page audit chain for that window, which the rehearsal procedure checks.
- **What a restore never does:** it never rewrites history, never drops a history row, never re-mints a `workId`, and never deletes a Work Item that the live Ledger has and the backup lacks — a restore that would delete live work is refused and escalated to Daniel.

## 9. CI gate — the deterministic checks that gate the Ledger

Per W5 (deterministic tooling): linting, source/dependency/secret/vulnerability/security scanning, automated accessibility, browser, responsive, UI-regression, and performance checks run on every change; **AI "looks good" is never a PASS.** There is no CI in the repo today (`.github/workflows` holds only `copilot-instructions.md`); the CI gate is part of durable-state work (Foundation MAP §2.4 item 5), not a separate project. The Ledger's gate:

### 9.1 Checks that must pass (all of them, every change)

| Check | What it proves | Blocks on |
|---|---|---|
| **Unit tests** | Work Item schema validation, state-transition allowlist, evidence table (s21 §7), version/concurrency refusal, dependency-cycle refusal, queue-order computation | Any failure |
| **Schema validation** | Every Work Item field in §2 validates (types, enums, required fields); unknown fields are refused, not ignored; `originatingInstruction` verbatim-ness is preserved through the bridge mapping | Any failure; any silent field drop |
| **Audit-chain verification** | `verifyAuditChain` returns VALID on the test chain; a tampered fixture returns TAMPERED; a legacy fixture returns LEGACY; a missing sequence number is detected | Any failure; any fixture that verifies VALID when it should not |
| **Migration dry-run** | The §6.3 bridge mapping runs against a fixture copy of the three localStorage stores; the id-mapping table is complete (every old id maps); every gap is flagged, none silently filled; no fixture record is deleted or rewritten; an item in COMPLETE with null `completionEvidence` is flagged | Any failure; any unflagged gap; any fixture deletion |
| **Linting** (ESLint, per W5) | Code style and the module boundary (§3.4: no direct Durable Object write outside the Control Plane Worker) | Any failure |
| **Security scanning** (source / dependency / secret / vulnerability) | No secret, key, token value, or credential in code, fixtures, or exports; no new dependency with a known vulnerability; no `clearDecisionLog`-style erasable-log function on a Ledger path | Any finding; any secret-shaped value in a fixture |
| **No-live-claim test** | No test or fixture presents an ACTIVE mission with null `workerId` as live work; no report string claims a live worker count above 0 while the runtime is HOLD | Any failure |
| **View-contract test** | Every §5.2 view returns the same items as a direct Ledger query for the same filter (Mission Control never disagrees with the Ledger) | Any divergence |

### 9.2 What blocks a merge

- Any check in §9.1 failing.
- A Work Item field added, removed, or renamed without updating §2 of this MAP (or its successor build doc) and the schema validation — the record is the contract; the contract does not drift in code.
- A migration change that deletes, rewrites, or silently fills a gap in existing task data.
- A change that writes to the Ledger outside the Control Plane Worker (direct Durable Object access, direct localStorage write claiming Ledger authority).
- A change that presents an estimate as measured, a LEGACY chain as VALID, or a null-`workerId` ACTIVE mission as live work.
- A change touching main, PR #1, production, money, secrets, repo visibility, or IndexedDB — reserved gates, each needing Daniel's specific yes.

### 9.3 What the CI gate does not do

- It does not approve the build. Daniel does, after reviewing this MAP and the build's verification in preview (MAP → REVIEW → AUTHORIZE → BUILD → VERIFY IN PREVIEW).
- It does not grant a permission or flip enforcement. F2 and the enforcement flip need their own rulings.
- It does not authorize the migration cutover. Gates 1–3 (§6.2) are Daniel's taps.

## 10. Dependencies and rollout

### 10.1 Dependency order

```
F1 Identity (landed — who is writing; token/session binding)
  └─ F3 server-side AuditTrail store (server half — chain VALID needs it)
       └─ F4 Work Ledger (THIS MAP) — canonical Work Item record
            ├─ Worker Registry (Five Upgrades #2 — references Ledger work items for mission history)
            ├─ Mission Engine (Five Upgrades #3 — reads/writes missions in the Ledger)
            │    └─ MAP-MISSION-ENGINE.md (separate MAP — do not duplicate its detail here)
            ├─ Workforce OS (MAP-WORKFORCE-OS.md — the Ledger is one of its 12 components)
            ├─ Performance Tracking (reads Ledger per-worker views, §5.2)
            ├─ Memory Layer / Knowledge & Memory (Five Upgrades #5 — learns from Ledger items)
            └─ Mission Queue (fed by the Engine's Mission Creation landing in the Ledger)
```

- **F1 identity** is landed: the Ledger's `createdBy` binding (§2.8, §7.2) depends on F1's token/session model. If F1's session model changes (Trusted Owner Identity, §10.1 — a design change needing its own MAP and Daniel's review), the Ledger's binding follows it; the Ledger does not invent its own session model.
- **F3 server-side AuditTrail store** is the Ledger's chain dependency (§7.4). The Ledger can land with LEGACY chain status before it; it reaches VALID only after it.
- **F2 Authority is the hinge before the Ledger, not inside it.** F2 is NOT authorized. The Ledger is designed to be governed by the Permission Engine once F2 lands (§4.3 shadow/observe mode), but the Ledger build itself does not implement enforcement and does not need F2 to exist as a record store — it needs F2 to be *enforceable*. The rollout decision (whether the Ledger build waits for F2, or lands in observe mode first) is Daniel's at authorization (O-W4-10).
- **The Ledger comes BEFORE the Worker Registry and the Mission Engine.** They depend on it (§1.2). Building either first would put a durable registry or a mission chain on top of localStorage — the exact failure the Ledger exists to end.
- **W5 deterministic tooling** (CI gate, §9) lands as part of the Ledger build, not after it — a Ledger without its gate is a record without proof.
- **W6 vector layer** is a Memory Layer dependency, not a Ledger dependency. The Ledger's keyword fields (`classification`, `capabilitiesRequired`, `title`, `objective`) are searchable by keyword from day one; vector search over Work Items is a later Memory Layer build.
- **WORKER_JOBS queue consumer** (empty in P1) is a build on top of the Ledger's dispatch, not a Ledger prerequisite. The Ledger records dispatch; the consumer performs it.

### 10.2 Interfaces to the sibling MAPs (kept consistent, not duplicated)

- **`MAP-WORKFORCE-OS.md` (Workforce OS):** the Ledger is the OS's Work Ledger component (§3). The OS MAP owns the twelve-component frame, the OS-level interfaces, and the Browser Manager placement. This MAP owns the Ledger component's record, store, views, migration, audit linkage, and gate. The OS MAP must not redefine the Work Item fields — it references §2 here. (Sibling MAP not yet written at the time of this MAP; the interface defined here is the one it consumes.)
- **`MAP-MISSION-ENGINE.md` (Mission Engine):** the Engine reads/writes missions in the Ledger (§2), drives the lifecycle transitions (s21), the routing decisions (s19), and the scheduling queue (s22) — all recorded on Work Items. The Engine MAP owns the routing/scheduling/lifecycle *logic*; this MAP owns the *record* that logic writes. The Engine must not invent a mission record outside the Ledger, and must not redefine a Work Item field. (Sibling MAP not yet written; the interface defined here is the one it consumes.)
- **Worker Registry (Five Upgrades #2, own MAP when scoped):** references Ledger work items for mission history (`workerId` → Work Items, §5.2 per-worker view). The Registry owns the 12-field bot profile (Name, Tribe, Role, Mission, Status, Capabilities, Permissions, Dependencies, History, Audit Log, Alerts, Performance — with Risk and Costs carried forward as recommended additions, Constitution §22.2 item 20); the Ledger owns the work those fields point at. Neither redefines the other's record.
- **Workforce Intelligence Engine (§15):** drives mission creation via the First Automatic Rule; its step-5 output is a Ledger Work Item (§1.1). The Engine/Intelligence MAP owns classification, ownership detection, dependency mapping, and capability matching; this MAP owns the record those steps land in. Open: whether the Intelligence Engine drives the OS Mission Engine or the Mission Engine is part of the Intelligence Engine (Constitution §22.2 item 4) — the Ledger is neutral to that ruling: either way, missions land as Work Items here.
- **Foundation MAP (F1–F5):** this MAP is the F4 implementation plan for the Ledger. F1 (identity), F3 (audit), and F5 (governance) are inputs; F2 is the hinge. The A/B fork (§3.6) is carried from the Foundation MAP, not re-decided here.

### 10.3 Rollout sequence (proposed)

1. **Daniel reviews this MAP.** (This step.) Open questions in §11 are his to rule.
2. **Daniel authorizes the Ledger build** (MAP → REVIEW → AUTHORIZE), naming: the A/B store choice confirmation (O-W4-6), the field-list confirmation (O-W4-1), and whether the build waits for F2 or lands in observe mode (O-W4-10).
3. **Build:** Control Plane Worker + `WorkLedger` Durable Object (schema, indexes, history table, transition allowlist, evidence table, version/concurrency, dependency-cycle refusal), bridge reader (read-only), Mission Control views (§5.2), CI gate (§9), backup export + restore rehearsal runbook (§8).
4. **Verify in preview:** schema validation, audit-chain fixtures, migration dry-run against fixture stores, view-contract tests — all green, enforcement OFF, shadow/observe mode on.
5. **Gate 1 (Daniel):** approve Phase 1 bridge + seed inventory (§6.2).
6. **Phase 2 cutover** for the scope Daniel names, dual-write + reconciliation, watch period.
7. **Gate 2 (Daniel):** approve single authority.
8. **Phase 3 retirement** per store, Gate 3 each.
9. **Then** Worker Registry and Mission Engine builds (their own MAPs, their own authorizations).

## 11. Open questions

Carried forward from Constitution §22.2 (only the items that touch the Ledger) plus new questions this MAP raises. **None is resolved silently.** Each needs Daniel's ruling on exact wording.

### 11.1 Carried forward from Constitution §22.2

| # | Question | Constitution ref | Ledger impact |
|---|---|---|---|
| Q1/Q2/Q2a/Q3 | **Audit self-reads and worker recall.** Q1 has no Daniel ruling. Q2 is deferred/unruled in code. Q2a remained untapped. Q3 worker recall has not been put to Daniel. The Audit Trail spec and the Tool Router review paper are in neither the repo nor Drive. Q4, Q5, Phase B approval, Comet, Sky, E-Mode, and the watchlist remain open. | §22.2 item 22 | The Ledger's read logging (§7.3) and any audit self-read through the Ledger stay denied per the current deferral until Daniel rules. The Ledger does not implement a self-read path in the meantime. |
| K6-3/4 | **K6 steps 3–4 (mission/task store reads).** Steps 3–4 use a narrower held-set ownership check, not the full 7-step Knowledge Layer gate. Is the narrower check sufficient, or must steps 3–4 be full-gate-gated? | §22.2 item 23 | The Ledger's read path (§3.4) is the place the full gate would run on mission/task reads. Until ruled, the Ledger records which check ran on each read in `provenance`. |
| R3 | **Multi-step approval (R3, F5 matrix).** Approve the card-plus-second-confirmation rule for financial classes, github-code, device WRITE, and cloud-compute WRITE — or strike it and keep single-card approval? | §22.2 item 24; Capability Model Q1 | The Ledger's `multiStepApproval` field (§2.7) is recorded as PROPOSED until ruled. |
| ASSISTED-WRITE | **WRITE inside ASSISTED classes (files, local-compute).** Card-per-WRITE-use, or is the one-time grant card enough? | §22.2 item 25; Capability Model Q2 | Which Ledger writes (artifact writes, file writes) need a card per use. Affects the write path's approval check. |
| VOCAB | **Vocabulary mapping.** Does the F2 build replace the seven-word `permissions.ts` vocabulary with the six-level scale, or map between them? | §22.2 item 26; Capability Model Q6 | The Ledger's `permissionLevel` (§2.4) uses the six-level scale; the mapping to the seven words is F2 work. |
| A/B | **A/B fork.** Foundation MAP recommended Option A; Daniel's 2026-12-07 delegation took Option A for the foundation build — but the fork as a standing decision (whether Option B is ever adopted) remains open. | §22.2 item 28 | The Ledger's store choice (§3.1, §3.6). |
| F5-STALE | **F5 Approval Matrix staleness.** The matrix cites head `ab9f3bb`, not `8788cbd`. It is a DRAFT and enforces nothing. It needs re-verification at the current head before it is relied on. | §22.2 item 29 | The Ledger's approval rules (R3, ASSISTED-WRITE) cite the matrix; they are PROPOSED until the matrix is re-verified and Daniel rules. |
| RQ5 | **Angel actor kind (RQ5).** Admit Angels as an actor kind with a ceiling, or record a ruled denial? Until Daniel rules, Angels hold no capability. | §22.2 item 3; Capability Model Q4 | The Ledger's Angel row (§4.1: read-only auditors) is a target, not a grant. |
| ENGINE-v-OS | **Workforce Intelligence Engine vs OS Mission Engine.** Does the Intelligence Engine drive the OS's Mission Engine, or is the Mission Engine part of the Intelligence Engine? | §22.2 item 4 | The Ledger is neutral (§10.2) — either way missions land as Work Items — but the write path's caller (Engine vs Mission Engine) depends on the ruling. |
| QUEUE-START | **What starts the Mission Queue?** "The moment the workforce becomes operational" — but what "ready" means, the trigger conditions, and who decides, are undefined. | §22.2 item 5 | The Ledger holds the queue's record; the start trigger is not a Ledger decision. The Ledger must not auto-start a queue. |
| MISSION-CONTROL-TEAM | **Mission Control command team.** Listed as a section with no command team in the map. Do not invent one. | §22.2 item 8 | Who staffs the §5 views. |
| LIQUIDITY-v-DEX | **Liquidity Division vs DEX Division.** Rename, umbrella (Liquidity underneath DEX), or replacement? Do not silently drop Liquidity. | §22.2 item 12 | The Ledger's `division` field (§2.3) and the `divisionNote` flag. |
| RANK-THRESHOLDS | **Rank thresholds.** What moves a worker rung to rung — thresholds, who certifies, can a rung be lost? | §22.2 item 13 | The Ledger's `rankRequired` (§2.4) is set by STAR/Engine; the thresholds that let a worker *meet* it are the Certification Center's, not the Ledger's. |
| LADDER-v-PERMISSION | **Ladder level vs permission level.** Property of a bot (capability, earned) or a grant (assigned)? | §22.2 item 15 | The Ledger's `capabilityLadderLevel` (§2.4) is recorded as capability; if Daniel rules it a grant, the field's meaning changes. |
| AUTO-STANDING | **Automation standing authorization (Level 7).** Fresh approval card per run, per day, per mission — or does the mission's authorization cover its runs? | §22.2 item 16 | Whether a standing automation's Ledger writes each need a fresh approval ref in `WHAT AUTHORITY` (§7.2). |
| RISK-COSTS | **Risk and Costs as profile fields.** The 12-field bot profile does not name Risk or Costs; recommended to carry forward. Daniel to confirm. | §22.2 item 20 | The Ledger's `costActual` / `costEstimate` (§2.5) are the cost side; whether Risk is a Ledger field or a Registry-only field depends on this ruling. |

### 11.2 New questions raised by this MAP

| # | Question | Why Daniel must rule it |
|---|---|---|
| **O-W4-1** | **Confirm the exact Work Item field list (§2).** Is the field set in §2 complete and correct — every field, every enum, every required/optional marking? In particular: is `capabilityLadderLevel` a Ledger field, and is `multiStepApproval` shaped as proposed? | The field list is the contract everything joins on. A field added later is a migration; a field wrong now is a wrong join everywhere. |
| **O-W4-2** | **`workId` format and the single timestamp format.** What format for `workId` (UUID, prefixed human-readable, other)? Millisecond epoch or ISO for the Ledger's single timestamp format? | Both are build details with permanent consequences: ids are never reused and timestamps must join across stores. |
| **O-W4-3** | **Liquidity vs DEX on existing work.** For Work Items already assigned to Zebulun's Liquidity Division (in the First Mission Package / §16.3 DEX-Swap Hub map), what `division` value does the Ledger record on import — Liquidity (v1.1), DEX (v1.2), or both with a note — until the Liquidity-vs-DEX ruling lands? | The import mapping (§6.3) cannot be written until this is answered; guessing would silently drop Liquidity. |
| **O-W4-4** | **Vocabulary mapping — Ledger scope.** (Same question as VOCAB above, Ledger-scoped.) Does the Ledger's `permissionLevel` use the six-level scale only, or carry the seven-word `permissions.ts` value alongside it during the F2 transition? | Affects the write path and every view that filters by permission. |
| **O-W4-5** | **R3 multi-step approval — Ledger scope.** (Same question as R3 above.) Until ruled, does the Ledger refuse, allow, or flag-as-proposed a write that would need R3? | The Ledger's write path needs a behaviour for R3-class writes before F2 lands. |
| **O-W4-6** | **Confirm the A/B store choice for the Ledger build.** Option A (Cloudflare `WorkLedger` Durable Object, recommended here) or Option B (PostgreSQL)? Daniel's 2026-12-07 delegation took Option A for the foundation build; this asks him to confirm it for the Ledger specifically, since the Ledger is the largest durable store. | The store choice fixes the build. It is not settled by silence. |
| **O-W4-7** | **Mission Control command team.** Who staffs Mission Control (the §5 views) — Gad (Nexus Division, Operations), STAR's Direct Staff (Dispatcher/Scheduler), or a team Daniel names? | The views exist; the team that watches them does not. |
| **O-W4-8** | **Migration cutover criteria.** What scope cuts over first (§6.2 Phase 2), how long is the dual-write watch period, and what counts as "zero unexplained divergences" for Gate 2? | The cutover cannot start without these. Each gate is Daniel's tap; the criteria are his wording. |
| **O-W4-9** | **Confirm the RTO (one working session) and the export locations.** Is one working session the right recovery-time objective, and where do daily/milestone exports go (which Drive folder, which repo path)? | The RTO bounds the restore rehearsal; the locations are his to name (never invented). |
| **O-W4-10** | **Does the Ledger build wait for F2, or land in observe mode first?** F2 is the hinge and is NOT authorized. Options: (a) wait for F2 authorization, then build the Ledger governed from day one; (b) build the Ledger now in shadow/observe mode (§4.3) with enforcement OFF, and let F2 govern it when F2 lands. | This decides the build's start date. It is not decided by this MAP. |
| **O-W4-11** | **First Mission Package seed import.** Does Daniel approve importing the 40 First Mission Package documents (§17) as seed Work Items (`instructionSource: FIRST_MISSION_PACKAGE`) at Gate 1, or does the Ledger start empty and the package is imported mission by mission? | The seed is the queue's starting content; importing 40 missions at once is a scope decision, not a default. |
| **O-W4-12** | **Code-roster reconciliation timing.** The code roster lists MANASSEH; the Tribes list DAN (§22.1 item 19). Does the Ledger's `tribe` enum accept DAN from day one (with the code roster reconciled separately), or does the Ledger wait for the code-roster reconciliation before accepting Tribe values? | The Ledger cannot join on Tribe values the code roster contradicts. |

## 12. What this MAP does NOT authorize

- No implementation code, no build, no deploy, no `wrangler login`, no secrets entered anywhere, no paid service, no host decision beyond the §3 recommendation (which Daniel rules on — O-W4-6), no key provisioning.
- No F2 Authority build. No enforcement flip. No Runtime start. No worker spawning. No Mission Queue auto-start.
- No Workforce OS, Workforce Intelligence Engine, Mission Engine, Worker Registry, Capability Registry, Permission Engine, Memory Layer, Training Academy, Simulator, Certification Center, Performance Tracking, Audit Engine, or Browser Manager build. Each needs its own MAP, Daniel's review, and authorization.
- No migration, cutover, or retirement of any existing task data. Gates 1–3 (§6.2) are Daniel's taps; no store is retired by silence, by a schedule, or by a build step. No IndexedDB migration.
- No grant of any permission or capability to any actor, Angel, Tribe, principal, worker, division, or staff member. No approval card. No execution. No activation of the named roster.
- No creation of a Liquidity, Trading, Yield, or Arbitrage Tribe (they are Divisions), no creation of a DEX Command Council, no creation of a Mission Control team, no adoption of "14 Tribes" or of "Veteran" as a rank. No change to the code roster (MANASSEH → Dan reconciliation is a separate, ruled step).
- No main merge, no production change, no PR #1 change, no repo visibility change.
- No browser automation build (F6, deferred). No Browserbase session. No account action.
- No device agent, no device connectivity, no smart-device integration, no cross-device state beyond the Ledger's server-side record (§3.5).
- No API integration, no provider signup, no API key, no credential.
- No financial execution, wallet signing, transaction submission, or movement of funds. No secret, credential, or key change. No new provider account.
- No change to any default availability in the F5 Approval Matrix. The matrix stays DRAFT pending Daniel's review.
- No ruling on Q1/Q2/Q2a/Q3, K6 steps 3–4, R3, ASSISTED-WRITE, vocabulary mapping, the A/B fork, the Angel actor kind, or any item in §11. Those stay open until Daniel rules on exact wording.

## 13. Sources

- `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` (v1.2, 2026-12-07 22:34 EST) — §§1–5, 6, 8, 9, 11, 13–17, 19, 21, 22, 23. The governing architecture; hierarchy, Workforce OS twelve components, Tribe→Division structure (§4.3), rank ladder, Capability Model summary, World Engine, Intelligence Engine + First Automatic Rule (§15.5), First Missions (§17), Five Upgrades (§19), current state (§21), open items (§22.2), what is NOT authorized (§23).
- `FOUNDATION-ARCHITECTURE-MAP.md` (2026-12-07) — F1–F5 stages; F4 Durable State; Option A vs B comparison and recommendation (§§3–6); `wrangler.toml` bindings (`WORK_LEDGER`, `RESOURCE_STATE`, `AUDIT_TRAIL`, `WORKER_JOBS`); `workers/control-plane.ts` schema-only Durable Objects (503 `NOT_CONFIGURED`); W4 ruled field set (§2.2 item 5); backup/recovery and CI-gate requirements (§2.4).
- `missions/INDEX.md` (First Mission Package, 40 documents, 2026-12-07) — top finding: the canonical Work Ledger (W4) is the single most urgent build; three separate localStorage stores.
- `missions/supporting/s19-operations-routing-model.md` — routing inputs, six-step match, four outcomes, fallback order, Tribe routing table.
- `missions/supporting/s21-operations-mission-lifecycle.md` — 8 mission states, `MISSION_TRANSITIONS` allowlist, assignment states, worker lifecycle, evidence table, completion-evidence rule (D9).
- `missions/supporting/s22-operations-scheduling-model.md` — priority meanings, queue order, queue states (READY / WAITING_DEPENDENCY / HELD / STARVED), review windows, split-don't-share parallelism, preemption only by Critical, scheduler daily loop.
- `CAPABILITY-MODEL.md` (Daniel, 2026-12-07 20:57/20:58 EST) — 4 verbs, 6 levels, actor capabilities, 4 write categories, per-domain splits, domain defaults, example profiles, open questions 1–8.
- `W1-W7-OWNER-RULINGS.md` (Daniel, 2026-11-18) — W4 server-side canonical Work Ledger; W1 Control Plane authority; W2 hybrid workspaces; W3 dynamic worker runtime; W5 deterministic tooling; W6 keyword-now-plus-vector-layer.
- `FOUNDATION-MAP-SLICE-2-AUDIT-DURABLE-STATE.md` — Control Plane scaffolding state; Work Ledger missing; `src/quota-config.ts:118` trace.
- Current state as recorded in Constitution §21 and the Foundation MAP §1: 1 STAR + 12 principals + 0 workers; F1/F3/F5 landed; Control Plane deployed with gate OFF; F2 not authorized; enforcement OFF; no server-side Audit Engine (AuditTrail Durable Object 503 `NOT_CONFIGURED`); `permissions.ts` enforces nothing; Knowledge Layer gate bypassable; Tool Router advisory only; `canExecuteTransaction()` always false; DeepSeek REVOKED; Tanod unverified.

*End of MAP. This document proposes; Daniel disposes.*
