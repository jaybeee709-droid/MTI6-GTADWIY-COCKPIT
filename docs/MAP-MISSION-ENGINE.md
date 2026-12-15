# MAP — Mission Engine

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


**Status: PLANNING DOCUMENT ONLY (MAP phase).** This document plans the Mission Engine. It writes no code, builds nothing, implements no enforcement, creates no browser automation, deploys nothing, publishes nothing, touches no secrets, signs up for nothing, and holds no API keys. It is one step in MAP → REVIEW → AUTHORIZE → BUILD. It does **not** authorize the build.

- **Date:** 2026-12-07
- **Governing source:** `~/workspace/mti6/MTI6-WORKFORCE-CONSTITUTION-V1-2.md` (Constitution v1.2, 2026-12-07 22:34 EST). Where this MAP and the Constitution disagree, the Constitution governs and the disagreement must be named, not silently resolved.
- **Companion MAPs (parallel work, same shared architecture):** `MAP-WORKFORCE-OS.md` (the Workforce OS this Engine is a component of) and `MAP-WORK-LEDGER-W4.md` (the Work Ledger this Engine reads and writes). Neither existed when this MAP was written; this MAP references them by name and keeps its interfaces consistent with the names in the task brief, so the three MAPs can be reconciled at review. This MAP does **not** duplicate their detail — it states the interface the Mission Engine needs from each and points to the companion MAP for the internals.
- **Design sources implemented by this MAP:** `missions/supporting/s19-operations-routing-model.md` (routing model), `missions/supporting/s20-operations-mission-routing-logic.md` (classification / assignment / dispatch), `missions/supporting/s21-operations-mission-lifecycle.md` (mission and worker lifecycles), `missions/supporting/s22-operations-scheduling-model.md` (scheduling and queueing). The First Mission Package index: `missions/INDEX.md` (40 documents).
- **Context sources:** `BOT-WORKFORCE-EXPANSION-REVIEW.md` (Mission System context, mission chains, multi-Tribe missions, the Five Upgrades) and `CAPABILITY-MODEL.md` (the permission model: 4 verbs READ / WRITE / EXECUTE / OWNER; 6 levels NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY).

## Hard boundaries (read first — these bind this MAP and any build that follows it)

- **Planning only.** No code, no build, no enforcement, no browser automation, no deploy, no publish, no secrets, no signups, no API keys.
- **Runtime is HOLD; WF-1A-3 is the runtime blocker** (Daniel's own statement, 2026-12-07). No worker is running, no mission is live, no queue auto-starts.
- **F2 Authority is NOT authorized. Enforcement is OFF.** `permissions.ts` enforces nothing. The Control Plane gate is OFF. Nothing in this MAP flips enforcement.
- **Financial execution is NOT enabled.** `canExecuteTransaction()` returns false unconditionally. Financial classes are TRANSACTIONAL, default UNAVAILABLE, and execution is always UNAVAILABLE; approval authorizes preparation and observation only. No wallet signing, no broadcast, no movement of funds.
- **Tanod is NOT presented as a running system.** It is unverified — reported only by another session, never confirmed from Muse's records. It appears nowhere in this MAP as a system, a source, or a dependency.
- **DeepSeek is REVOKED.** It is not an AI provider option anywhere in this MAP and must not be mapped or used.
- **The Mission Engine is a TARGET, not a built system.** The real state is 1 STAR + 12 principals + 0 workers. The Mission System today is a record layer (mission executors are read-only; `workerId` is always null in WF-2; an ACTIVE mission is a record, not a live-worker claim). Missions live in three separate localStorage stores in one browser profile. There is no canonical Work Ledger and no server-side runtime.

## 0. Shared architecture — names used exactly

These names are shared with the other three MAPs. Do not rename anything.

- **Hierarchy:** Daniel → STAR → Seven Angels (Global Oversight) → Workforce OS → Twelve Tribes of Israel → Divisions → Supervisors → Workers → Micro Workers → Citizens.
- **Constitution Principle (v1.2):** "Angels oversee. STAR coordinates. Tribes govern domains. Divisions organize specialties. Supervisors manage missions. Workers perform work. Micro Workers scale work. Daniel remains sovereign."
- **The Twelve Tribes of Israel (permanent principals) and their Divisions (canonical §4.3):**
  - Judah → Compass
  - Issachar → Logos, Pathfinder
  - Zebulun → Cipher, DEX, Trading, Yield, Arbitrage
  - Dan → Sentinel
  - Naphtali → Beacon
  - Gad → Nexus, Foundation
  - Asher → Treasury, Horizon
  - Joseph → Forge
  - Benjamin → Special Operations
  - Reuben → Atlas Discovery
  - Simeon → Atlas Relationship
  - Levi → Governance & Preservation
  - **Open — Liquidity vs DEX Division (§4.1, §22.2 item 12):** v1.1 named a Liquidity Division under Zebulun; v1.2 lists a DEX Division. Whether DEX is a rename of Liquidity, an umbrella over it, or a replacement is **unresolved**. Liquidity is **not** silently dropped. This MAP uses "DEX Division" per the v1.2 final structure and records Liquidity as its unresolved counterpart wherever a DEX mission's ownership is named (see §9, O-1). The DEX / Swap Hub section map (§16.3) still reads Zebulun (Liquidity Division) in v1.1 — the same open item.
- **Rank ladder (ratified):** Trainee → Apprentice → Certified → Trusted → Elite → Master. A rank is earned from the Experience System record and certification (§6, §7, §13), not assigned at creation; a rung can be lost.
- **Constitutional Rule (ratified):** "No worker waits for instructions when work is discoverable." Find Gap → Create Mission; Find Missing Data → Create Mission; Find Missing Screen → Create Mission; Find Missing Relationship → Create Mission; Find Missing Documentation → Create Mission.
- **First Operational Goal (ratified, §12.1):** when the workforce first becomes active — do not chase money, do not chase automation, do not chase execution. First objective: build MTI6. Phase 1 is the already-assigned First Mission Package (§17): 13 principal deliverables + 26 supporting documents, 40 documents total.

## 1. Scope — what the Mission Engine is and is not

### 1.1 What it is

The Mission Engine is the **Workforce OS component that creates, routes, and tracks missions** (Constitution §3; Five Upgrades #3, the Mission System as an OS component). Its shape is:

**Mission → Objectives → Subtasks → Workers → Results.**

- **Creates** missions: from the Workforce Intelligence Engine's Mission Creation step (§15.5), from STAR's planning, from Daniel's direct instruction, and from a worker's discovery under the Constitutional Rule (Find Gap → Create Mission).
- **Routes** missions: Tribe → Division → Supervisor → Worker, using the routing model (s19), the routing logic (s20: classify → assign → dispatch), and the scheduling model (s22).
- **Tracks** missions: the full lifecycle (§4 below), the Mission Queue (§6), checkpoints and evidence, escalation, and the audit record of every transition.

It is the machinery that turns "work exists" into "the right worker is doing it, in the right scope, with the evidence recorded."

### 1.2 What it is not

- **Not the Workforce Intelligence Engine (the "brain").** The Intelligence Engine decides **what** to do — classify, own, assign, allocate (§15.1). The Mission Engine is the **machinery** that executes that decision — it creates the mission record, routes it, dispatches it, and tracks it to completion. See §2 for the intended division and the open ruling.
- **Not the Work Ledger (the "record").** The Work Ledger (W4) is the canonical task/work record — the single record missions, assignments, and tasks join on (§3). The Mission Engine **operates on** the Ledger's records: it reads mission records, writes state transitions, evidence, and routing decisions to them, and never keeps a second, competing copy of mission truth. If the Ledger and the Engine disagree, the Ledger governs; the Engine's in-memory view is a cache, never the source of truth.
- **Not the Worker Registry.** The Registry is the single record of every bot: identity, Tribe, role, permissions, expertise, current mission, mission history, relationships, performance (§3). The Engine **consults** the Registry (who is available, what rank and skills they hold, what mission they are on) and **writes back** mission history through it; it does not own worker identity.
- **Not the Permission Engine.** The Permission Engine (F2, not authorized) is the enforcement point that decides whether an action is allowed. The Mission Engine **asks** it — before creating, assigning, dispatching, or transitioning a mission — and **obeys** a refusal. Until F2 exists, the Engine's permission checks are recorded decisions, not enforced gates (see §7).
- **Not the Audit Engine.** The Audit Engine records every action with the call envelope and chains it into the Audit Trail (F3 server half). The Mission Engine **emits** an audit entry for every transition and every routing decision; it does not own the chain.
- **Not the Browser Manager.** Browser work (F6, deferred) is a separate OS component. A mission may *require* browser work, but the Engine routes that requirement to the Browser Manager through the Permission Engine; it does not operate a browser itself.
- **Not a runner.** The Engine does not execute work. Workers execute work, in a workspace (W2 hybrid: Control Plane sandbox for general work, GitHub Actions/agent workspace for repo work). The Engine's ACTIVE state is a record that dispatch happened — it is not, by itself, a claim that a live worker is running (s21 §3; s20 §5.2).

### 1.3 The three-way distinction, in one paragraph

The Intelligence Engine **decides** what work exists and who should own it. The Mission Engine **runs** that work through its lifecycle — create, classify, assign, dispatch, track, verify, complete. The Work Ledger **remembers** it — every mission, assignment, transition, piece of evidence, and cost, durably and canonically, so that routing, scheduling, escalation, and audit all join on one record. Brain, machinery, record. Confusing any two of them is how the system drifts into a second source of truth.

## 2. The Mission Engine vs the Workforce Intelligence Engine — brain vs machinery (OPEN RULING)

Constitution §15.7 states the open question plainly (§22.2 item 4): the Workforce OS contains a Mission Engine (§3), which creates missions — and the Workforce Intelligence Engine performs Mission Creation (§15.5, step 5). How do they relate: does the Intelligence Engine **drive** the OS's Mission Engine, or is the Mission Engine **part of** the Intelligence Engine?

**Intended division (this MAP's position, for Daniel's ruling — not a silent resolution):**

- The **Workforce Intelligence Engine is the brain.** It decides WHAT to do: it classifies a new thing, detects ownership, maps dependencies, matches capabilities, and *proposes* the missions required. It is mandatory (ratified §15.5): the workforce never requires manual assignment for normal operations.
- The **Mission Engine (OS component) is the machinery.** It executes the decision: it creates the mission record on the Work Ledger, classifies it (s20 step 1), assigns it to a Tribe principal (s20 step 2), dispatches it when preconditions hold (s20 step 3), schedules it in the queue (s22), tracks its lifecycle (s21), and records every step in the Audit Trail.
- **The boundary is the mission record.** The Intelligence Engine hands the Mission Engine a *mission proposal* (classification, ownership, dependencies, capability/rank requirements, suggested worker count). The Mission Engine turns the proposal into a *mission record* on the Work Ledger — and from that point the Mission Engine owns the lifecycle. The Intelligence Engine does not re-decide routing mid-mission; it may propose a *new* mission (e.g. a follow-up gap found during execution), which enters the same pipeline.
- **Authority never flows from the Intelligence Engine.** Its automatic assignment is never a grant of authority (§15.1, §15.5). Any high-impact action it proposes stays owner-gated (§8.7). STAR commands through the OS and receives the Engine's updates; Daniel can intervene at any point.

**What this MAP does not decide:** whether the Mission Engine is *part of* the Intelligence Engine (one system with a mission subsystem) or a *separate* OS component driven by it. The Constitution's component list (§3) places the Mission Engine inside the Workforce OS, and §15.1 places the Intelligence Engine *between* the World Engine, the Workforce OS, and STAR — which reads as "driver, not part." This MAP follows that reading as its working assumption and flags it as **Open Question O-2 (§9)** for Daniel's ruling. The build must not hard-code either answer in a way that cannot be re-pointed: the interface between the two (the mission proposal, §3.5) is defined so that either ruling can be implemented without rewriting the lifecycle.

## 3. Mission structure — chains and multi-Tribe missions

### 3.1 The chain: Mission → Objectives → Subtasks → Workers → Results

(Expansion Review §12, improvements 6–7; Constitution §3, §18.)

- **Mission** — one unit of accountable work, owned by exactly one Tribe principal at a time (s20 §4.1 rule 6). It has a title, an objective (the completion criterion), the originating instruction recorded verbatim, STAR's interpretation recorded separately, scope, priority, dependencies, required capabilities, permissions, inputs and input artifacts, branch and workspace, owner-decision-required flag, and approval status (s19 §4.1).
- **Objectives** — the mission's completion criteria, broken out. The mission objective is the top-level criterion; objectives are the named sub-criteria that together satisfy it. Each objective names its own evidence requirement.
- **Subtasks** — work items under an objective. A subtask is the smallest unit the Engine schedules. Parallel work is created by splitting a mission into sub-missions/subtasks with their own Work Items, assignments, branches, and evidence (s22 §7 rule 1) — never by assigning one mission to two owners or one worker to two missions.
- **Workers** — the executors. A worker is bound to one assignment at a time, with a named role, scope (actor, tool set, access kinds, mission/task binding, time bound), and time bound. Scopes end at mission terminal and narrow tighten-only (Capability Model §4, §10.2).
- **Results** — the outputs, evidence, costs, and audit entries attached to the Work Item. A result is not a claim in chat; evidence is attached to the Work Item (s21 §7).

A mission chain is therefore a tree, not a list: one mission, several objectives, several subtasks per objective, one worker per subtask-assignment, and results that roll up — subtask results evidence their objective, objective results evidence the mission. The Engine tracks the roll-up: a mission is not COMPLETE because its subtasks are done; it is COMPLETE because the evidence passes and Daniel accepts the delivered output (s21 §3, COMPLETE).

### 3.2 Mission chains across time

A mission may spawn follow-up missions (a gap found during execution → a new mission under the Constitutional Rule; a FAILED mission → a new retry mission that cites the failed one as its parent, s21 §3). The Engine records parent/child links on the Work Ledger (`dependsOn` for ordering, parent-mission reference for lineage). A chain is not a queue jump: a child mission enters the queue like any other mission — APPROVED, classified, assigned — and its dependency on the parent is enforced by the scheduler (§6), not by fiat.

### 3.3 Multi-Tribe missions

(Expansion Review §12 improvement 6, "Teamwork"; Constitution §18 item 13, Special Forces Teams.)

- **One mission, one owning principal.** Even when several Tribes contribute, the mission has exactly one owning Tribe principal at a time (s20 §4.1 rule 6). Parallel work inside a mission is handled by splitting it into sub-missions with their own assignments (s22 §7 rule 1).
- **How a mission spans Tribes:** the owning principal's mission is decomposed into sub-missions, each assigned to the Tribe that owns that sub-mission's domain. Example shape (illustrative, from the Constitution's own examples): a new DEX mission owned by Zebulun (Cipher Division) splits into a research sub-mission (Issachar, Pathfinder Division), a knowledge sub-mission (Issachar, Logos Division), and an opportunity sub-mission (Asher, Horizon Division) — the HyperSwap shape in §15.2, used here as structure only.
- **Who owns it:** the owning principal is accountable for the whole mission; sub-mission principals are accountable for their sub-missions. The owning principal reports upward to STAR and Daniel; sub-mission principals report to the owning principal for that mission (not to their own Tribe principal for mission purposes — Tribe ownership of the worker is unchanged; mission accountability is what is delegated).
- **Special Forces Teams (§18 item 13):** a team assembled around a major objective (e.g. a Crypto Expansion Team, a World Engine Expansion Team) is a **mission label, not a new identity**. Members keep their Tribe and Role. The Engine records team membership on the mission record; it does not create a Tribe, a Division, or a registry entry for the team.
- **Cross-Tribe routing is the exception, recorded as such:** a mission is routed to the Tribe that owns its domain first; cross-Tribe routing happens only when the owning Tribe lacks the capability, and the reason is recorded (s19 §4.2 step 2). Missions whose domain is unclear go to STAR for classification (s19 §6; s20 §3.1) — never to a guessed Tribe.
- **World Engine Command as a joint owner:** the World Engine Expansion Plan (§17) is owned jointly by Reuben + Simeon (World Engine Command). Joint ownership is the one standing exception to "one owning principal": the Engine records **both** principals as joint owners of that mission, with Reuben owning discovery/mapping sub-missions and Simeon owning relationship/integration sub-missions. This is the Constitution's ruling (§4.2, §11, §22.1 item 20), not an Engine invention. No other mission may claim joint ownership without a ruling.

## 4. Mission lifecycle — states, transitions, who may transition, what evidence is required

This section implements s21 (mission lifecycle) and s20 (routing logic) as the Engine's state machine. The code already enforces the mission transitions and the completion-evidence rule (s21 §9) — the Engine's build must preserve those enforcements, not re-derive them.

### 4.1 Mission states (8, from `src/missions.ts` via s21 §2)

| State | Meaning |
|---|---|
| DRAFT | The mission exists as a proposal. No workers, no workspace, no cost. |
| QUEUED | Approved, classified, assigned, waiting for dispatch. A commitment to do the work, not work in progress. |
| ACTIVE | Dispatched; work in progress. A record that dispatch happened — **not** a live-worker claim while `workerId` is null and Runtime is HOLD. |
| BLOCKED | Work cannot proceed. Requires a named blocker and an escalation lane. |
| PAUSED | Work suspended deliberately (Daniel's hold, capacity needed elsewhere, waiting on an external event). Not the same as blocked. |
| COMPLETE | Finished, evidenced, accepted by Daniel. Terminal. |
| FAILED | Finished unsuccessfully, reason and evidence recorded, partial outputs preserved. Terminal. |
| CANCELED | Ended by decision, not by failure. Terminal. |

Terminal states (COMPLETE, FAILED, CANCELED) have **no transitions out, ever**. There is no reopen; there is only a new mission that cites the old one (s21 §4 rule 3).

### 4.2 The transition allowlist (s21 §2 — the Engine must enforce exactly this)

- DRAFT → QUEUED, CANCELED
- QUEUED → ACTIVE, BLOCKED, PAUSED, CANCELED
- ACTIVE → BLOCKED, PAUSED, COMPLETE, FAILED, CANCELED
- BLOCKED → QUEUED, ACTIVE, CANCELED
- PAUSED → QUEUED, ACTIVE, CANCELED
- COMPLETE, FAILED, CANCELED → nothing

Any other transition is **refused**, and the refusal is recorded (s21 §4 rule 1). Every transition appends a history entry: timestamp, from-state, to-state, note in words, and actor. A transition without a note is incomplete (s21 §4 rule 2). A state change never deletes history, artifacts, or evidence (s21 §4 rule 7).

### 4.3 Who may transition each state, and what evidence each transition requires

Evidence table (s21 §7), with the actor for each transition added from the Capability Model and s20:

| Transition | Who may trigger it | Evidence required (transition refused without it) |
|---|---|---|
| DRAFT → QUEUED | Daniel (approve) or STAR (record Daniel's approval). STAR-drafted missions stay PENDING until the owner confirms. | Approval (approvalStatus APPROVED — a PENDING mission cannot queue, a DENIED mission cannot queue), classification record, assignment acceptance by a Tribe principal. |
| QUEUED → ACTIVE | The Engine on dispatch (see §5.3), acting on the owning principal's accepted assignment. | Dispatch record: worker (when the runtime exists), workspace of the right class, scope, time bound, and **all 8 dispatch preconditions met** (s20 §5.1). |
| ACTIVE → BLOCKED | The assigned worker (via its supervisor), the owning Tribe principal, STAR, or Daniel. | Named `blockerReason`, evidence for it, and the escalation lane it goes to (Playbook §6). A BLOCKED mission without a named blocker is malformed and must be returned for completion. |
| ACTIVE → PAUSED | Daniel, STAR, or the owning Tribe principal. | Who paused it, why, and the condition for resuming. |
| QUEUED → BLOCKED | The Engine (dispatch precondition failed) or the owning principal. | Named blockerReason, evidence, escalation lane. |
| QUEUED → PAUSED | Daniel, STAR, or the owning principal. | Who paused, why, resume condition. |
| BLOCKED → QUEUED | The owning principal (or STAR) once the blocker is cleared. | Blocker clearance record: what cleared it, evidence, by whom. |
| BLOCKED → ACTIVE | The owning principal (or STAR) once the blocker is cleared **and** dispatch preconditions still hold. | Blocker clearance record + re-evaluated dispatch preconditions. |
| PAUSED → QUEUED / ACTIVE | Daniel, STAR, or the owning principal. | Resume decision and actor. |
| ACTIVE → COMPLETE | The Engine, on the owning principal's submission **and Daniel's acceptance**. A worker never completes its own mission. | `completionEvidence` non-null (enforced in code today, D9), all required test evidence attached, security evidence attached where required, artifacts linked, cost recorded, **and Daniel's acceptance of the delivered output** — approval of the output, not just of the mission. |
| ACTIVE → FAILED | The Engine, on the owning principal's (or STAR's) failure report. | Failure reason, evidence of what was tried, partial outputs preserved (never deleted), escalation record. |
| Any non-terminal → CANCELED | Daniel, or STAR with Daniel's approval. | Who canceled it, why, and disposition of partial work (preserved and linked, never silently discarded). Cancellation is not failure. |

**Who may NOT transition:** a worker may never mark its own mission COMPLETE, never cancel a mission, never approve its own mission, and never widen its own scope. An Angel may not transition a mission — Angels hold no capability in the Capability Model until Daniel rules on the Angel actor kind (RQ5 / §22.2 item 3); an Angel's oversight is visibility, not transition authority (§2). STAR may propose and route, never grant (§8.3).

### 4.4 Cancellation, blocking, escalation, retry

- **Cancelled:** see the table above. A mission canceled because Daniel changed direction is not a FAILED mission, and its record must not say it is (s21 §3). Partial work is preserved and linked. Cancellation of a mission cancels its QUEUED sub-missions; ACTIVE sub-missions are PAUSED with the reason recorded and then canceled or re-parented by Daniel's decision — never silently discarded.
- **Blocked:** a mission is BLOCKED only with a named blocker and an escalation lane. Escalation lanes (Playbook §6, carried from s19 §4.3 and s22 §4): a blocked mission escalates to its Tribe principal; a security block is cleared only by Dan (Sentinel Division) or Daniel; a Critical mission's blocker escalates to Lane 3 (STAR → Daniel) immediately. Only Security or Daniel clears a security block (s19 §6). Unblocked sub-missions may continue **only** if they are split into their own missions (s21 §3, BLOCKED) — work on the blocked part does not continue inside the blocked mission.
- **Escalated:** escalation is a recorded event on the Work Item (who escalated, why, to whom, when), not a chat message. An escalation that receives no response within the mission's review window (s22 §6) is re-escalated one lane up, with the silence recorded. Escalation never invents a result and never advances an owner-gated item.
- **Retried:** there is no retry transition. A FAILED mission is terminal. A retry is a **new mission** that cites the failed mission as its parent, carries forward the failure evidence, and enters the queue like any other mission (APPROVED, classified, assigned). A retry that would silently repeat the same attempt against a quota is refused — the retry mission must name what changed (s20 §7). The same rule applies to a worker-level failure: the worker is retired per s21 §5–§6, its history preserved, and the assignment returns to the Tribe principal for reassignment or escalation.

### 4.5 The worker lifecycle (inside a mission's ACTIVE window — s21 §5–§6)

The Engine tracks the worker lifecycle separately from the mission lifecycle; the two must never be confused. A mission can outlive its workers; a worker can be retired while its mission continues.

Worker states: SPAWNED → ASSIGNED → ACTIVE → PAUSED → COMPLETE / FAILED, plus IDLE; RETIRED is terminal for execution, never for history.

- **SPAWNED:** spawn preconditions must all hold — authorized task exists; required capability exists; resources available; permissions permit; assignment traceable to the authorized task. Spawn triggers (W3): Daniel command, STAR delegation, Tribe principal assignment, approved task dependencies, workload expansion, specialist capability requirement, verification/review requirements. Today spawn creates a record only — never a live-worker claim while Runtime is HOLD.
- **ASSIGNED:** bound to a mission assignment with named role, scope, time bound. One worker, one assignment at a time.
- **ACTIVE:** executing in its workspace. When the runtime exists, ACTIVE requires a real heartbeat; a worker record claiming ACTIVE without a heartbeat is a defect, not a state. Today `isLiveActive()` always returns false — the Engine must preserve that honesty.
- **PAUSED / IDLE:** paused keeps assignment and workspace; idle has no assignment and is a candidate for reassignment or retirement under the TTL policy. An IDLE worker past its TTL is retired.
- **COMPLETE / FAILED:** outputs, evidence, and costs attached to the Work Item. Worker completion does **not** complete the mission — the mission completes only when Daniel accepts the output.
- **RETIRED:** on completion, cancellation, becoming unnecessary, authorized timeout/TTL policy, or termination by Security, STAR, or Daniel. Termination by Security is immediate and needs no worker cooperation; only Security or Daniel clears a security termination. Retirement ends execution and **never deletes history**: identity, assignment, actions, outputs, costs, and evidence become historical records.

## 5. The First Automatic Rule — how it triggers mission creation

(Constitution §15.5, ratified; the Engine is the "brain" that decides WHAT to do, the OS — including this Mission Engine — is the machinery that executes it. The Intelligence Engine performs these 8 steps; the Mission Engine is what the steps land on. For each step, this section states what the **Mission Engine** does and what it **writes to the Work Ledger**.)

The trigger: something new appears — Screen, Feature, Protocol, Asset, Strategy, API, Document, Website, Account, Opportunity. The Engine performs the 8 steps in order, without STAR or Daniel having to manually direct every step. Daniel can intervene at any point.

| Step | What happens | What the Mission Engine does | What it writes to the Work Ledger |
|---|---|---|---|
| 1. Classification | What is it? Type, category, subcategory. | Receives the classification (or performs it via s20 §3 if the proposal carries only raw facts). Classifies from the objective and the originating instruction, never from the title. If objective and instruction disagree, classification stops and the mission returns to STAR with the conflict named. If required capabilities are missing, marks CAPABILITY_UNKNOWN and routes to STAR — never invents a capability. | A DRAFT mission record with the classification record attached (work kind, domain, permission class, financial touch, browser touch, risk). Classification is versioned — every re-classification appends to history with the reason; the first is never overwritten silently. |
| 2. Ownership Detection | Which Tribe (and Division) owns it? | Resolves ownership against the canonical Tribe → Division structure (§0) and the Section → Tribe Assignment Map (§16). If the domain is unclear, classifies DOMAIN_UNCLEAR and sends the mission to STAR — never assigns by guesswork to the nearest Tribe. | The mission's owning Tribe principal and Division on the record. A DOMAIN_UNCLEAR mission is recorded as such, with STAR as the routing owner until classified. |
| 3. Dependency Mapping | What does it depend on, and what depends on it? | Maps dependencies against the Work Ledger (existing missions, Work Items) and the World Engine graph. Records `dependsOn` (mission ids). A mission whose dependencies are unmet is routable but not dispatchable (DEFERRED, s19 §4.3). | `dependsOn` on the mission record; dependency edges on the Work Item; the dependency's state named wherever the mission is shown as waiting. |
| 4. Capability Matching | What capabilities and ranks are required? | Matches required capabilities and ranks against the Capability Registry (what exists, what it does, who uses it) and the Worker Registry (who holds it, at what rank). A candidate missing one required capability is eliminated, with the missing capability named (s19 §4.2). A mission that needs TRANSACTIONAL is refused at classification and returned to Daniel (s20 §3.1). | Required capabilities and minimum rank on the mission record; the capability-match result (pass/fail per candidate, missing capability named) on the routing decision record. |
| 5. Mission Creation | What missions are required? | Creates the mission record(s): the parent mission plus its sub-missions (one per objective/Division contribution). This is the step where the Engine's "create" function lives — steps 1–4 are decisions, step 5 is the record. A mission is created as DRAFT with approvalStatus PENDING if STAR-drafted; owner-created missions are APPROVED at creation (s20 §2). | The mission Work Item(s) on the Ledger: id, title, objective, originating instruction verbatim, STAR's interpretation separately, scope, priority (default Medium), dependencies, capabilities, permissions, inputs/artifacts, branch/workspace, owner-decision-required flag, approval status, refs (provenance, never invented), history, `completionEvidence` (null until completion). |
| 6. Worker Assignment | How many workers, of what capability and rank? | Assigns to a Tribe principal first, a worker second (s20 §4.1). The principal is accountable; the worker (when the runtime exists) is the executor. A mission with a worker but no principal is malformed and refused. Records missionId, principalId, role, assignedBy (owner or star), and the routing reason. `workerId` stays null until the W3 runtime exists and a real worker is spawned. Reassignment only from a non-terminal state, appended to history; the previous assignment moves to RELEASED with history intact. | The assignment record on the Ledger (id, missionId, principalId, role, workerId, state ASSIGNED/ACTIVE/PAUSED/COMPLETE/FAILED/RELEASED, assignedBy, assignedAt, updatedAt). A declined assignment returns to STAR for re-routing with the decline reason on the record. |
| 7. Knowledge Registration | Where does it sit in the World Engine graph? | Registers the new thing and its edges in the World Engine graph (via the Memory Layer / Knowledge & Memory Layer): the mission, its objectives, its dependencies, and its owning Tribe/Division become nodes and edges — Bot → Mission → Entity → Protocol → Opportunity → Risk (§11, §18 item 10). Knowledge Write carries provenance and never upgrades verification (every record stays UNVERIFIED until verified by the verification workflow, s04). | Graph edges recorded against the Work Item (registration refs); the mission's knowledge refs on the Ledger. Registration never invents a record, a link, or a verification. |
| 8. Audit Entry | The addition and every automatic step above, recorded. | Emits one audit entry per step (or one entry carrying all 8 steps, if the Audit Engine's envelope supports it — the Audit Engine MAP decides the envelope shape; this Engine must emit whatever the Audit Engine requires) with the call envelope (WHO, WHICH BOT, WHAT TASK, WHICH CAPABILITY, WHICH DATA, WHAT AUTHORITY, WHAT IT COST, WHAT RESULT) and chains it into the Audit Trail. | The audit entry on the Ledger's audit record / Audit Trail (hash-chained, F3). The decision log is append-only: the clear functions that exist today (`clearDecisionLog`, `clearGrantEvents`, `resetRegistry`) must be removed from production paths before routing decisions are entrusted to them (s20 §6). |

### 5.1 Illustrative walk-through — HyperSwap DEX (EXAMPLE ONLY, not a real item)

(Constitution §15.2. HyperSwap is an example, not a real DEX being added. Worker counts are illustrative, not measured.)

1. **Classification:** Type DEX; Category Crypto World; Subcategory Trading, Liquidity, Routing. Work kind: research + data mapping. Financial touch: observation-only. Browser touch: none (read-only fetch at most).
2. **Ownership Detection:** Zebulun (Cipher Division) owns it; Issachar (Pathfinder Division) and Issachar (Logos Division) contribute research/knowledge; Asher (Horizon Division) contributes opportunity tracking.
3. **Dependency Mapping:** depends on the Crypto World taxonomy, the DEX registry, and the market-data observation feeds; the Opportunity pipeline depends on its output.
4. **Capability Matching:** requires market-data READ, encyclopedia READ_WRITE, research capability at Certified or above (rank illustrative — thresholds are open, O-6).
5. **Mission Creation:** one parent mission (Zebulun-owned) + sub-missions for research (Issachar/Pathfinder), knowledge (Issachar/Logos), opportunity (Asher/Horizon). Each is a DRAFT on the Ledger until approved.
6. **Worker Assignment:** illustrative counts from the Constitution — Research Workers 10, Knowledge Workers 5, Mapping Workers 3, Verification Workers 2 — assigned to principals first; `workerId` stays null until the runtime exists.
7. **Knowledge Registration:** HyperSwap registered in the World Engine graph with edges to its category, its protocols, its opportunities, and its risks.
8. **Audit Entry:** all 8 steps recorded with the call envelope and chained into the Audit Trail.

Nothing in this walk-through adds HyperSwap. It is the shape of the pipeline, not a work order.

## 6. Routing — Tribe → Division → Supervisor → Worker

### 6.1 The routing pipeline (s19 + s20, implemented as one Engine flow)

Routing is three separate, recorded decisions (s20 §1) so a mistake in one can be found and corrected without redoing the others:

1. **Classification (s20 §3)** — what kind of work is it? Dimensions: work kind (research, data mapping, build, test, security review, UI validation, documentation, release/preview, operations); domain (which Tribe owns it; DOMAIN_UNCLEAR → STAR); permission class (INFORMATIONAL, READ_ONLY, NAVIGATIONAL, ASSISTED, APPROVAL_REQUIRED — TRANSACTIONAL refused at classification); financial touch (none / observation-only / owner-only — no mission is classified as bot-executed financial work); browser touch (none / read-only fetch / operated session — operated sessions are NOT_YET_POSSIBLE until the Control Plane is deployed); risk (low / medium / high — high-risk missions need an approval card and a named reviewer before dispatch, even when the Tribe is clear).
2. **Assignment (s20 §4)** — who owns it? Runs only on a classified mission whose approvalStatus is APPROVED. A PENDING mission is never assigned; a DENIED mission is never assigned. Assign to a Tribe principal first, a worker second. `principalId` must be a canonical Tribe id — Angels are never assigned; STAR is never assigned a mission as a principal. Outcomes: ASSIGNED (acceptance recorded — silence is not acceptance), DECLINED (returns to STAR for re-routing with the reason), UNASSIGNABLE (mission goes BLOCKED with a named blocker and escalates).
3. **Dispatch (s20 §5)** — when does it start? Assignment is who; dispatch is when. A mission can be assigned and not yet dispatched — that is what QUEUED exists for.

### 6.2 The six-match router (s19 §4.2)

For each candidate route, the Engine evaluates in order and records the result of each step:

1. **Capability match** — holds every required capability? A missing capability eliminates the candidate, with the capability named.
2. **Domain match** — does the candidate's Tribe own this domain? Cross-Tribe only when the owning Tribe lacks the capability, reason recorded.
3. **Permission match** — holds the permission class the work needs, and is the scope valid (actor, tool set, access kinds, mission/task binding, time bound)? Anything needing TRANSACTIONAL is refused outright.
4. **Availability match** — is the candidate free, with capacity inside its quota window? Availability is a measured state from the Resource State store, never assumed. Today there is no live availability to measure, so availability is UNKNOWN — not zero and not free.
5. **Cost match** — does the route fit the mission's cost budget under the free-first rule (no paying before needed, D2)? Cost needs measured spend, which does not exist today; until it does, cost is a recorded estimate, never a measured fact.
6. **Privacy match** — does the route respect the privacy constraint (local-first where required, no forbidden provider)? A violating route is eliminated, not ranked lower.

Router outcomes (s19 §4.3), recorded on the Work Item with the reason: **ROUTED** (a candidate passed all six); **ROUTED_WITH_FALLBACK** (first choice failed, an ordered fallback was used — first choice, why it failed, and which fallback step supplied the route are all named; fallbacks are never silent); **BLOCKED** (no candidate passed — blocker named, escalation lane named); **DEFERRED** (routable but dependencies unmet or priority window not open — dependency/window named, mission re-enters routing when the condition clears).

### 6.3 Fallback order (s19 §5 — fixed, recorded at each step)

Best capable → free capacity remaining → fastest acceptable → privacy permitted → designated fallback (named in advance, never improvised) → local (on-device / Control Plane sandbox). A fallback that skips a step records why. A mission that exhausts all six steps is BLOCKED, not routed to an unqualified candidate.

### 6.4 Routing principles the Engine must enforce (s19 §3)

1. Capability first, Tribe second. A Tribe that lacks the capability does not receive the work, however idle it is.
2. No ledger record, no routing. A Work Item must exist on the canonical Work Ledger (W4) before it is routed.
3. Every routing decision is recorded with its reason and is re-checkable — the same inputs must produce the same decision. The router is a pure decision over fresh records, logged, then (when F2 lands) binding — modeled on the Tool Router's 11-step `decide()` (s20 §2).
4. Routing is advisory until the Control Plane enforces it. Until F2, routing decisions are recommendations recorded on the Work Item, and the Engine says so plainly.
5. Tighten-only. A route may be narrowed without re-approval; widening means revoke and re-grant, never silent expansion.
6. Owner-only grant creation. Scopes are created and confirmed only by the owner (`grantedBy` owner). STAR may propose a route, never grant it. Scopes end at mission terminal.
7. Financial and media classes are never routed. Scopes naming a financial or media tool are refused at creation; `grantTool` forces financial-class availability to UNAVAILABLE even after a grant; TRANSACTIONAL is recognised only to be refused. There is no route that ends in financial execution.

### 6.5 The Supervisor's bounded group (Constitution §5.1)

A supervisor coordinates a **bounded group** of Workers; when the group grows past its bound, the Tribe **splits it**. The Engine implements this as a routing constraint, not a suggestion:

- The bound itself is a number the Engine does not set: the bound per supervisor (and whether it differs by Tribe or Division) is **open** — recorded as Open Question O-9 (§9). Until Daniel rules it, the Engine must carry the bound as a named, configurable value with no default silently assumed, and must refuse to assign beyond it rather than guess.
- **Enforcement shape:** when routing would place a worker under a supervisor whose group is at its bound, the router returns BLOCKED (or ROUTED_WITH_FALLBACK to a sibling supervisor in the same Division) with the bound named as the blocker — never silently overfills the group.
- **Split trigger:** when a supervisor's group grows past its bound, the Tribe splits it — the Engine records the split as a mission-level event (the new supervisor, the workers moved, the reason), and re-routes the affected missions' assignments through the normal assignment flow (reassignment from a non-terminal state, history appended, previous assignment RELEASED with history intact — s20 §4.1 rule 5).
- Supervisors are a **role, not a rank** (§5.1). The rank ladder applies to workers. A supervisor's authority over a mission comes from its assignment, not from its appearance band or its rank.

### 6.6 STAR's Direct Staff and the Engine

(Constitution §15.4 — ratified: Scheduler, Dispatcher, Architect, Analyst, Historian, Observer, Steward, Herald. The Merge leaves the Direct Staff unchanged.)

- **Scheduler — Mission Planning.** The Scheduler is the Engine's planning counterpart: it proposes mission plans (objectives, dependencies, sequencing, priority) to the Engine. The Engine records the plan on the mission; the Scheduler does not create missions directly — creation goes through the First Automatic Rule pipeline (§5) or Daniel/STAR instruction, so every mission has one creation path and one record.
- **Dispatcher — Worker Assignment.** The Dispatcher is the Engine's assignment counterpart: it proposes worker assignments (which worker, which capability/rank, which scope) to the Engine. The Engine validates the proposal against the six-match router (§6.2) and the dispatch preconditions (§6.7) and records the decision. The Dispatcher never assigns a worker the router refused, and never assigns outside the worker's Tribe/Division scope (§7).
- **The other six staff** interact with the Engine through the mission record: Architect (platform design — proposes missions, reads mission outcomes), Analyst (cross-system analysis — reads the routing decision log and the schedule record), Historian (memory, knowledge retention — the mission history the Engine writes is the Historian's source), Observer (platform awareness — reads queue and mission states), Steward (resource allocation — the availability and cost matches, §6.2 steps 4–5), Herald (priority alerts, escalations, announcements — the escalation events the Engine emits, §4.4).
- **Separation:** the Direct Staff are STAR's staff, not the Engine's. They propose; the Engine decides and records; Daniel grants. The Engine never treats a Direct Staff proposal as an approval.

### 6.7 Dispatch preconditions — all eight must hold (s20 §5.1)

1. Approval: approvalStatus is APPROVED.
2. Classification: complete and current (no stale classification after a scope change).
3. Assignment: a principal has accepted.
4. Dependencies: every mission in `dependsOn` is COMPLETE, or the dependency is explicitly waived by Daniel with the waiver recorded.
5. Capability: the required capability exists and is available in the current quota window.
6. Permission: the scope is valid (actor, tool set, access kinds, mission/task binding, time bound) and was granted by the owner.
7. Workspace: a workspace of the right class exists (Control Plane sandbox for general work; GitHub Actions/agent workspace for repo work). The static PWA is never the workspace.
8. No active blocker: `blockerReason` is null, or the blocker has been cleared and the clearance recorded.

If any precondition fails, dispatch is refused and the failure is recorded with the specific precondition named. Dispatch never partially starts a mission. Outcomes: **DISPATCHED** (QUEUED → ACTIVE; the record names the worker when the runtime exists, the workspace, the scope, the time bound); **HELD** (preconditions met except timing — stays QUEUED with the hold reason and the releasing condition); **REFUSED** (a precondition failed — stays QUEUED or moves BLOCKED, reason recorded, escalation lane named).

**While Runtime is HOLD (now):** dispatch to a worker is impossible by design. During the HOLD, dispatch means: the mission is classified, assigned to a principal, and QUEUED with its dispatch preconditions evaluated and recorded — and it waits. The Engine invents no dispatch path around the HOLD, and no mission may be presented as dispatched-to-a-worker while the HOLD stands (s20 §5.3).

## 7. The Mission Queue

(Constitution §10.5; s22 scheduling model. The queue is ordered, fed, and pulled — not a pile.)

### 7.1 What the queue is

The Mission Queue is the ordered set of QUEUED missions awaiting dispatch, held on the Work Ledger. QUEUED is a mission state today, but there is **no queue data structure, no ordering rule, and no scheduler that reads it** (s22 §2). The Engine builds all three. The queue is a record, not a feeling: the queue order, the reason for the order, and every reordering are recorded on the Work Items affected. A reordering without a recorded reason is not allowed (s22 §3 rule 3).

### 7.2 Queue order (s22 §5.1)

Ordered by, in this sequence:

1. **Dependency readiness** — missions whose dependencies are all COMPLETE sort before missions whose dependencies are not.
2. **Priority** — Critical, High, Medium, Low.
3. **Queue age** — older first within the same priority, so the queue is fair.
4. **Cost** — among equal missions, the cheaper route (free capacity first) sorts first.

Priority meanings (s22 §4):

- **Critical** — Daniel is waiting on it, or a security or platform-blocking issue depends on it. Scheduled first, may preempt ACTIVE work (§7.5), blockers escalate to Lane 3 (STAR → Daniel) immediately. Critical does **not** mean "skip the gates": approval, classification, and dispatch preconditions still apply in full.
- **High** — the next approved work in Daniel's build order. After Critical, before Medium. A High mission blocked on a dependency escalates to its Tribe principal the same day it blocks.
- **Medium** — the default. Most missions are Medium. Scheduled in dependency order and queue order; never silently deprioritized without a recorded reordering.
- **Low** — background, research, or preparatory work. Runs when capacity is free. A Low mission that ages past its review window is surfaced for a promote / split / cancel decision — never left to rot silently.

Priority is set by STAR's interpretation and confirmed by Daniel at approval time. A Tribe principal may propose a priority change, with the reason recorded; only Daniel approves a change to Critical.

### 7.3 Queue states (s22 §5.2 — recorded on the Work Item)

- **READY** — dispatch preconditions met (s20 §5.1); waiting only for capacity or its turn. Dispatched in queue order.
- **WAITING_DEPENDENCY** — one or more missions in `dependsOn` are not COMPLETE. The record names the blocking dependency and the state it is in.
- **HELD** — timing hold: priority window not open, quota window not open, or Daniel asked for a hold. The record names the releasing condition.
- **STARVED** — in the queue longer than its review window (§7.4) without dispatch. A flag for a decision, not a state to sit in forever: the Operations Supervisor must promote, split, or propose cancellation within one review cycle.

### 7.4 Aging and review windows (s22 §6)

Every queued mission has a review window set by its priority. If it is not dispatched inside the window, it is flagged STARVED and surfaced to the Operations Supervisor:

- Critical: immediate — a Critical mission not dispatched as soon as its preconditions hold is surfaced at once.
- High: review within one working session of becoming READY.
- Medium: review within three working sessions of becoming READY.
- Low: review within one week of becoming READY.

The review decision is one of: **promote** (raise priority, reason recorded, Daniel approves a rise to Critical), **split** (break the mission into smaller sub-missions that can be dispatched), or **cancel** (propose cancellation to Daniel with the reason). "Leave it in the queue" is not a review decision — the review must change something or record why no change is possible. No starvation without a decision (s22 §3 rule 7).

### 7.5 Parallel work and preemption (s22 §7)

Daniel's standing direction (2026-12-05) is to work on more than one thing at a time. Parallel work is the normal mode, not the exception:

1. Split, don't share. Parallel work is created by splitting a mission into sub-missions, each with its own Work Item, assignment, branch, and evidence.
2. One worker, one assignment at a time. Parallelism comes from more workers, not from overloading one.
3. One branch per task (W2). Two workers never commit to the same branch; outputs merge through reviewable PRs, never by direct overwrite.
4. Separate workspaces. Each worker gets its own scoped workspace so workers cannot overwrite each other's work or touch canonical files outside their assignment.
5. Dependency ordering across parallel missions. A shared dependency is a mission of its own, completed first; neither parallel mission starts until it is COMPLETE. Parallel missions that depend on each other are not parallel — the dependency graph says so, and the scheduler enforces it.
6. Shared resources are serialized. Two missions needing the same provider quota window, workspace class, or canonical record are ordered (queue order) and the serialization is recorded. The second mission waits; it does not race the first.
7. **Preemption.** A Critical mission may preempt an ACTIVE Medium or Low mission: the preempted mission moves to PAUSED with the reason recorded, its workspace and partial outputs preserved, and it resumes (PAUSED → ACTIVE) when the Critical mission completes or capacity frees. Preemption never cancels the preempted mission and never discards its work. Only a Critical mission preempts; High does not preempt Medium.

### 7.6 How workers pull from the queue

Workers do not browse the queue and pick work. The pull is Engine-mediated:

1. The scheduler's loop (§7.7) dispatches READY missions in queue order, within quota windows, until capacity is exhausted.
2. A worker receives exactly one assignment at a time, through its supervisor, with its scope attached. A worker that finishes returns to the pool (IDLE) and becomes a candidate for the next dispatch — it does not self-select its next mission.
3. **No worker self-assigns a mission outside its Tribe/Division scope** (§8). A worker that finds work (Constitutional Rule) does not assign it to itself — it reports the gap, and the Engine creates the mission and routes it through the normal pipeline. Discovery is proactive; assignment is governed.

### 7.7 How the queue is fed

Two feeds, one queue, one admission rule:

- **Feed 1 — the Engine's Mission Creation (§5).** The First Automatic Rule's step 5 creates missions from anything new that appears. This is the primary feed: the queue is fed by the Engine's Mission Creation, not only by STAR's planning (Constitution §15.5).
- **Feed 2 — STAR's planning.** STAR (through the Scheduler) plans missions from Daniel's instructions, the First Mission Package, the Master Build Roadmap, and the platform's open gaps. STAR-drafted missions stay PENDING until Daniel confirms them.
- **Feed 3 (same pipeline, not a separate queue) — Daniel's direct instruction and worker discovery.** Daniel creates a mission directly (APPROVED at creation); a worker that finds a gap reports it and the Engine creates the mission. Both enter through the same admission rule.
- **Admission rule (s22 §5.3):** a mission enters the queue only when it is APPROVED, classified, and assigned. A PENDING mission never enters the queue. Admission records the mission's priority, dependencies, required capabilities, and cost estimate. The queue is capped by MAX_MISSIONS (100): admission past the cap is refused, and the refusal names the cap — the schedule never silently evicts a queued mission to make room. (Caps are the current code caps from `src/missions.ts` via s20 §2 / s22 §2; if the Work Ledger MAP revises them, the Engine follows the Ledger's caps.)

The queue's seed is already mapped: the seven example queue items in §10.5 (Expand Encyclopedia, Build Missing Screens, Audit World Engine, Improve Bot Operations, Map Relationships, Test Features, Generate Documentation) align directly with the already-assigned First Mission Package (§17).

### 7.8 The scheduler's loop (s22 §8 — as designed, for when the runtime exists)

1. Read the queue: all QUEUED missions, with scheduling states, priorities, dependencies, ages.
2. Flag STARVED missions and surface them for review decisions.
3. Resolve dependencies: any WAITING_DEPENDENCY mission whose dependencies are now COMPLETE moves to READY.
4. Dispatch READY missions in queue order, within quota windows, until capacity is exhausted.
5. Check ACTIVE missions for TTL expiry, heartbeat loss (when the runtime exists), and blocker reports; retire or block as the lifecycle (§4.5) requires.
6. Record the loop: what was dispatched, what waited and why, what was flagged, what was retired. The loop's record is the schedule's audit trail.

Today this loop is a design: there is no scheduler in code, the Queues consumer is empty (the Control Plane's WORKER_JOBS queue producer is bound in `wrangler.toml` but its consumer is intentionally empty in P1), and the runtime is HOLD. The loop is specified here so that when F2/F4 land, the scheduler's behavior is already specified and reviewable.

### 7.9 What "the workforce becomes operational" means — OPEN, do not define it here

Constitution §10.5: "The moment the workforce becomes operational, the Mission Queue starts automatically." What "ready" means — the trigger conditions, and who decides the workforce is operational — is **undefined and open (§22.2 item 5)**. This MAP does **not** define the trigger. It records the constraint the trigger must satisfy when Daniel rules it:

- The queue must not auto-start while Runtime is HOLD, while the Work Ledger does not exist, while F2 is unauthorized, or while `workerId` is always null — an auto-started queue with no workers to dispatch to is a queue that fills and starves, not a workforce.
- The trigger must name **who decides** (Daniel, STAR, or a named gate) and **what is measured** (Ledger live, Registry live, Permission Engine live, runtime live, at least one supervisor per Tribe — the exact list is Daniel's, not this MAP's).
- Until the ruling, the queue's state is: **designed, not started**. Queued missions are records awaiting dispatch preconditions; nothing auto-dispatches. Auto-dispatch stays OFF by default and never persisted, as it is in code today (s22 §2).

This is Open Question O-3 (§9).

## 8. Dependencies — what the Mission Engine needs from other systems

The Engine is not self-sufficient. Each dependency below names the interface the Engine needs and the MAP that owns the internals. Where the companion MAP does not exist yet, the interface is stated here so the companion MAP can be checked against it at review.

### 8.1 The Work Ledger (W4) / F4 Durable State — HARD DEPENDENCY, the Engine cannot be durable without it

- **What the Engine needs:** the canonical task/work record (Constitution §3, W4). Every mission, assignment, subtask, transition, piece of evidence, routing decision, scheduling state, and cost lands on the Ledger. The Ledger is the single record missions, assignments, and tasks join on. The Engine reads mission records, writes transitions and evidence, and never keeps a competing copy.
- **Why it is hard:** today missions, assignments, and tasks live in three separate localStorage stores in one browser profile (`mti6_missions_v1`, `mti6_mission_assignments_v1`, `mti6_worker_tasks_v1`). A mission record that lives only in one browser tab is not durable, not cross-device, and not joinable by routing, scheduling, escalation, or audit. The Engine's lifecycle, queue, and routing log are all Ledger writes; without the Ledger they are stories, not state machines (s21 §9).
- **Interface the Engine needs from the Ledger MAP (`MAP-WORK-LEDGER-W4.md`):** the mission Work Item field set (carrying the s19 §4.1 routing inputs: work ID and parent work ID, Daniel's originating instruction verbatim, STAR's interpretation, objective and scope, priority, dependencies, required capabilities, assigned resources, permissions, inputs and input artifacts, branch and workspace, owner-decision-required flag, approval status); the assignment record shape (s20 §2); the history/audit append shape; the caps (MAX_MISSIONS, MAX_MISSION_ASSIGNMENTS) or their Ledger successors; and the rule that approval-carrying records are retention-protected and never evicted (s21 §2).
- **Sequence:** the Ledger comes first. The Engine is built after W4 (see §10).

### 8.2 The Worker Registry (Workforce Registry, Five Upgrades #2) — HARD DEPENDENCY for assignment

- **What the Engine needs:** who is available, their Tribe/Division, role, rank, skills, current mission, mission history, and performance. The Registry carries the 12-field bot profile (Name, Tribe, Role, Mission, Status, Capabilities, Permissions, Dependencies, History, Audit Log, Alerts, Performance — with Risk and Costs carried forward as recommended additions, §22.2 item 20) and the skill system.
- **Interface:** the Engine queries the Registry for candidates (capability match, rank match, availability match — s19 §4.2 steps 1 and 4) and writes back mission history through it (the Registry references Ledger work items for mission history; the Engine does not duplicate that history). A worker's rank is read from the Registry/Experience System, never asserted by the Engine.
- **Sequence:** built alongside the Engine (see §10). The Registry also needs W4/F4 — a registry cannot be durable on localStorage — so the Registry and the Engine share the Ledger as their common prerequisite.

### 8.3 The Permission Engine (F2 Authority, Five Upgrades #1) — HARD DEPENDENCY for enforcement

- **What the Engine needs:** a decision, per actor and per domain, on the six-level scale (NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY) — for mission creation, assignment, dispatch, and every state transition. The Permission Engine is the enforcement point for every other component (§3).
- **Current state:** F2 is NOT authorized; `permissions.ts` enforces nothing; the Tool Router stays advisory. Until F2 exists, the Engine records its permission checks as decisions on the Work Item and says plainly that they are advisory, not enforced. A routing decision that cannot block is advice, not control (s19 §3 rule 4).
- **Interface the Engine needs from the F2 MAP (when it is written):** the decision call the Engine makes before each transition (actor, action, domain, scope); the vocabulary mapping (the seven-word `permissions.ts` vocabulary vs the six-level scale — §22.2 item 26, for the F2 MAP to settle); and the rule that a DENIED or REQUIRES_APPROVAL-without-scope decision blocks the call, starting with the knowledge-read path (s19 §3 rule 4).
- **Sequence:** the Permission Engine is upgrade #1, before the Engine (see §10). The Engine's design must not assume enforcement exists before F2 lands.

### 8.4 The Audit Engine (F3 server half) — HARD DEPENDENCY for trust

- **What the Engine needs:** every transition audit-logged with the call envelope (WHO, WHICH BOT, WHAT TASK, WHICH CAPABILITY, WHICH DATA, WHAT AUTHORITY, WHAT IT COST, WHAT RESULT) and chained into the Audit Trail (Constitution §3). A worker that cannot be audited cannot run.
- **Current state:** the Audit Trail is an in-page SHA-256 hash chain (F3 Part 1) with only 11 `recordAuditEvent` call sites in 4 files; the server-side AuditTrail Durable Object returns 503 NOT_CONFIGURED; no successful-read logging. The mission history array is plaintext localStorage (s21 §8).
- **Interface:** the Engine emits one audit entry per transition and per routing decision (classification, assignment, dispatch — s20 §6), each carrying decision kind, inputs (record versions read), outcome, reason, actor, and timestamp. The log is append-only. The clear functions in the current code (`clearDecisionLog`, `clearGrantEvents`, `resetRegistry`) must be removed from production paths before routing decisions are entrusted to them (s20 §6).
- **Note on Q1/Q2/Q2a/Q3:** audit self-reads are deferred/unruled in code (see §9, O-8). The Engine's audit writes are unaffected; its audit *reads* (e.g. a worker reading its own mission's audit record, a supervisor reviewing a mission's history) follow whatever ruling Daniel makes — the Engine must not bake in a read rule before the ruling.

### 8.5 The Capability Registry (Universal Capability Registry) — DEPENDENCY for matching

- **What the Engine needs:** what capabilities exist, what each does, and who uses it (tools, APIs, devices, services, workflows, intelligence sources). Capability matching (First Automatic Rule step 4; s19 §4.2 step 1) is a lookup against this Registry: a mission that needs a capability the Registry does not list is marked CAPABILITY_UNKNOWN and routed to STAR (s20 §3.2 rule 3) — the Engine never invents a capability.
- **Interface:** a live, measured capability inventory (s20 §8 item 6), so classification never marks a mission CAPABILITY_UNKNOWN for a capability that exists but is unlisted. The Registry and the Worker Registry sit alongside each other as OS components and reference each other (§3) — a capability entry references the workers that hold it; a worker entry references the capabilities it holds.

### 8.6 Other OS components the Engine touches (not hard dependencies for the first build)

- **Memory Layer / Knowledge & Memory Layer (Five Upgrades #5):** holds the Experience System (§7) and the Knowledge Graph (§11). The Engine reads experience for rank and skill, and writes mission outcomes back as experience. Needs F4 plus the W6 vector layer; last of the Five Upgrades.
- **Performance Tracking:** workforce analytics (Tasks Completed, Success Rate, Errors, Cost, Time, Value Produced, per bot — §18 item 9). The Engine's results feed it; the Engine reads it for the cost and availability matches. A bot's skill level is derived from recorded performance, not asserted.
- **Training Academy / Simulator / Certification Center (§13):** the rank thresholds (O-6) and the Phase 2 → Phase 3 gate. The Engine must not dispatch a worker to a Phase 3 (real operations) mission it is not certified for — the certification check is a dispatch precondition the Engine enforces once the Center exists, and records as "not yet checkable" until then.
- **Browser Manager (F6, deferred):** a mission's browser touch is classified (s20 §3.1) and routed to the Browser Manager; the Engine does not operate a browser.
- **Resource/Quota Engine (Resource State):** measured availability and measured cost per provider, so the availability and cost matches (§6.2 steps 4–5) are measurements, not assumptions. Schema-only today; no measured provider spend exists anywhere.
- **Construction Mode (§14):** the dashboard the Engine reports into (Completion %, Open Components, Missing Components, Active Build Missions, Assigned Workforce, Blocked Dependencies). The Engine is the source of the "Active Build Missions / Assigned Workforce / Blocked Dependencies" rows; it does not own the dashboard.

### 8.7 Dependency summary table

| Dependency | Owner MAP / work | Engine needs it for | State today |
|---|---|---|---|
| Work Ledger (W4) / F4 | `MAP-WORK-LEDGER-W4.md` | Every mission record, transition, evidence, queue state | Missing; three localStorage stores |
| Worker Registry (#2) | Workforce Registry MAP | Who is available, rank, skills, current mission | Does not exist |
| Permission Engine (#1) / F2 | F2 MAP (not yet written) | Enforcing who may create/assign/transition | NOT authorized; enforcement OFF |
| Audit Engine / F3 server half | F3 server work | Hash-chained audit of every transition | In-page chain only; server 503 |
| Capability Registry | OS MAP | Capability matching | Does not exist |
| Memory Layer (#5) / W6 | Knowledge & Memory MAP | Experience, rank source, knowledge registration | Keyword only; no vector layer |
| Resource State / Quota Engine | Registry MAP design | Measured availability and cost | Schema-only; no measured spend |
| Browser Manager (#4) / F6 | Browser Manager MAP | Browser-touch missions | Deferred; not authorized |

## 9. Security and permissions — who may do what

Per the Capability Model (`CAPABILITY-MODEL.md`): 4 verbs (READ, WRITE, EXECUTE, OWNER — never combined; a grant of READ never implies WRITE; a grant of WRITE never implies EXECUTE; OWNER is Daniel's sovereign control, never a bot capability) and 6 levels (NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY).

### 9.1 Who may create a mission

- **Daniel** — may create any mission; owner-created missions are APPROVED at creation.
- **STAR** — may draft missions (which stay PENDING until Daniel confirms) and may create missions through the First Automatic Rule pipeline (§5) for normal operations — creation is not a grant, and any high-impact mission it proposes stays owner-gated.
- **A Tribe principal** — may propose a mission in its own domain (routed through STAR/Engine classification, not created unilaterally in the Ledger).
- **A worker** — may not create a mission. A worker that finds a gap reports it; the Engine creates the mission. Discovery is proactive; creation is governed.
- **An Angel** — may not create a mission. Angels hold no capability until Daniel rules on the Angel actor kind (RQ5).

### 9.2 Who may assign a worker

- **The Engine, on the Dispatcher/STAR proposal and the owning principal's acceptance** — assignment is a recorded decision (s20 §4) validated against the six-match router. The principal accepts; silence is not acceptance.
- **STAR** may propose and route, never grant. **Daniel** may assign directly. **A Tribe principal** may assign workers within its own Tribe/Division scope only.
- **No worker self-assigns a mission outside its Tribe/Division scope.** A worker operates only within its assigned scope (actor, tool set, access kinds, mission/task binding, time bound); scopes end at mission terminal and narrow tighten-only; any action outside scope is refused (Capability Model §4). A worker that takes a mission outside its scope is a defect the Engine must refuse and record, not a fait accompli.
- **A worker never assigns another worker.** Only a principal, STAR (proposing), or Daniel assigns.

### 9.3 Who may mark a mission complete

- **Nobody except Daniel accepts a mission as complete.** The owning principal submits completion with evidence; the Engine verifies the evidence requirements (§4.3); **Daniel accepts the delivered output**. A worker never completes its own mission; a principal never approves its own mission (Capability Model §4: Tribe Principals "Can Execute Approved Missions" — never approve their own missions, never execute financial actions).
- **Evidence is the gate, not the claim.** `completionEvidence` non-null (enforced in code today), test evidence, security evidence where required, artifacts linked, cost recorded. A claim in chat that a mission is complete is not completion evidence (s21 §7).

### 9.4 Which transitions are owner-gated

Owner-gated means the action does not happen unless Daniel authorizes that specific action, in his own chat turn, through the approval mechanism. It is not a standing permission, not a role, not a default (Constitution §8.7).

- Mission creation by anyone other than Daniel where the mission is high-impact (high-risk classification, cross-Tribe scope, secrets-adjacent, auth-adjacent, destructive-adjacent — s20 §3.1).
- Any mission that needs TRANSACTIONAL permission — refused at classification and returned to Daniel (s20 §3.1).
- Any financial-class action — approval authorizes preparation and observation only, never execution.
- Cancellation of a mission by anyone other than Daniel (STAR cancels only with Daniel's approval).
- Priority change to Critical (only Daniel approves).
- Dependency waiver (only Daniel waives, with the waiver recorded).
- Scope widening (revoke and re-grant, never silent expansion — s19 §3 rule 5).
- Deployment, merge, rollback (EXECUTE per the GitHub/Netlify splits — EXECUTE_APPROVAL at minimum, and PR #1 / main / production stay locked without Daniel's explicit, specific approval).
- Disabling a security control, changing security settings, granting a privilege, deleting critical data, moving money, signing a transaction — all owner-gated, auditable, and reversible wherever possible (§8.7).

### 9.5 High-impact missions stay owner-gated

High-impact is not a feeling: it is the high-risk classification (s20 §3.1) plus the owner-gated list above. A high-impact mission requires an approval card and a named reviewer before dispatch, even when the Tribe is clear. The Engine must not let a high priority, a clear Tribe, or a capable worker substitute for Daniel's authorization. Capability growth increases what the workforce can do; the rule keeps authority exactly where it is — with Daniel (§8.7, §20).

### 9.6 Scope and the five-part rule

Every assignment and dispatch carries a five-part scope: actor, tool set, access kinds, mission/task binding, time bound. Scopes end at mission terminal and narrow tighten-only. Any action outside scope is refused. The Engine records the scope on the assignment and dispatch records, and the Permission Engine (when F2 lands) enforces it. Until then, the Engine records scope violations as BLOCKED-with-evidence events, not as silent passes.

## 10. Testing and verification — how the Engine is verified

Nothing in this section runs a test. It specifies what must be tested before the Engine is trusted, in the order the tests become possible. AI "looks good" is not a PASS (W5): enforcement and verification must be deterministic tooling, not model judgement.

### 10.1 Lifecycle state-machine tests

- Every transition in the allowlist (§4.2) succeeds with its evidence present; every transition **not** in the allowlist is refused, and the refusal is recorded.
- Terminal states have no transitions out — attempt each one and confirm refusal.
- COMPLETE is refused with `completionEvidence` null, with test evidence missing, with security evidence missing (where required), with artifacts unlinked, with cost unrecorded, and without Daniel's acceptance — each refusal naming the missing item.
- DRAFT → QUEUED is refused for PENDING and DENIED missions.
- QUEUED → ACTIVE is refused when any one of the 8 dispatch preconditions fails — one test per precondition, each naming the failed precondition.
- History is append-only: every transition appends timestamp/from/to/note/actor; no transition deletes history, artifacts, or evidence.

### 10.2 Routing tests

- The six-match router (s19 §4.2): one test per match, each with a candidate that fails exactly that match and is eliminated with the reason named.
- Router outcomes: ROUTED, ROUTED_WITH_FALLBACK (first choice and failure reason named), BLOCKED (blocker and escalation lane named), DEFERRED (dependency/window named).
- Fallback order: each step in order, a skipped step recording why, exhaustion of all six steps yielding BLOCKED — never a route to an unqualified candidate.
- Classification: DOMAIN_UNCLEAR goes to STAR, never to a guessed Tribe; objective/instruction disagreement stops classification; CAPABILITY_UNKNOWN goes to STAR, never invents a capability; TRANSACTIONAL is refused at classification.
- Assignment: PENDING/DENIED never assigned; a mission with a worker but no principal is refused; reassignment appends history and RELEASES the previous assignment intact; one mission, one owning principal (except the World Engine Command joint-ownership ruling, §3.3).
- Supervisor bound: routing that would exceed a supervisor's bound is BLOCKED or falls back to a sibling supervisor, with the bound named (once the bound is ruled, O-9).

### 10.3 Queue ordering tests

- Queue order: dependency readiness first, then priority (Critical > High > Medium > Low), then queue age, then cost — with a fixture that separates each factor.
- Queue states: READY / WAITING_DEPENDENCY / HELD / STARVED transitions, each with the releasing condition or the blocking dependency named.
- Aging: a mission past its review window is flagged STARVED and surfaced; the review decision is promote, split, or cancel — "leave it" is not a valid outcome.
- Admission: PENDING never enters the queue; admission past MAX_MISSIONS is refused with the cap named; no silent eviction.
- Preemption: only Critical preempts; the preempted mission is PAUSED with reason and preserved workspace/outputs, and resumes correctly.
- Parallelism: split-don't-share (one mission, one owner; one worker, one assignment; one branch per task; separate workspaces; shared resources serialized in queue order).

### 10.4 Audit-chain verification

- Every transition and every routing decision (CLASSIFY / ASSIGN / DISPATCH) appends to the mission history and, when the Ledger exists, to the Work Item, carrying decision kind, inputs (record versions read), outcome, reason, actor, timestamp (s20 §6).
- The hash chain verifies end-to-end (F3): a tampered entry breaks the chain and is detected, not silently repaired.
- The decision log is append-only in production paths: the current clear functions (`clearDecisionLog`, `clearGrantEvents`, `resetRegistry`) are absent from production paths before routing decisions are entrusted to the log.
- Approval records are retention-protected and never evicted (s21 §2).

### 10.5 Shadow / observe mode before any live assignment

Before the Engine dispatches to any real worker, it runs in **shadow / observe mode**:

1. **Record-only shadow:** the Engine runs classification, assignment, dispatch evaluation, and queue ordering against real Ledger records, but dispatches nothing. Every decision is recorded and compared against the expected decision (from s19/s20/s22). Mismatches are investigated, not overridden.
2. **Observe mode:** the Engine dispatches to in-page executors only (the only "workers" that exist today, running only while the app page is open), with auto-dispatch OFF by default, one at a time, and every dispatch recorded as an observation — never presented as a live-worker dispatch.
3. **Live-assignment gate:** live assignment to a real (W3 runtime) worker happens only after (a) the Work Ledger exists, (b) F2 is authorized and enforcing, (c) the shadow run matches expectations with zero unexplained mismatches, (d) Daniel authorizes the step out of shadow mode in his own chat turn. Shadow mode is not a formality: it is the gate between "the state machine works" and "the state machine runs the workforce."
4. **While Runtime is HOLD:** the Engine stays in record-only shadow. There is no path from shadow to live assignment that goes around WF-1A-3.

### 10.6 What "verified" means for this MAP

The Engine is verified when: the lifecycle tests pass, the routing tests pass, the queue tests pass, the audit chain verifies, and the shadow run matches expectations — **and** the verification is in Deploy Preview, with test evidence attached to the Work Item, not asserted in chat. The Mission Engine MAP itself is verified at review when Daniel confirms the lifecycle, the routing rules, the queue order, and the open questions (§9) are correctly carried forward — the MAP's job is to be checkable, not to be built.

## 11. Rollout order — sequence and why

The Engine comes **after the Work Ledger and alongside the Worker Registry**. It is **upgrade #3** in the Five Upgrades order. The sequence, with reasons:

1. **Foundation first (F1/F3/F5 already built; F2 as the hinge; then F4 canonical Work Ledger).** F1 identity, F3 Part 1 audit integrity, and F5 governance housekeeping are landed on development and awaiting Daniel's push taps. F2 Authority is the hinge: without it, no permission decision binds. F4 (Durable State, including the Work Ledger) is the foundation the Registry and the Mission Engine are built on — a registry and a mission record cannot be durable on localStorage (§3, Dependency note).
2. **Upgrade #1 — Permission Engine (F2).** First, because no other upgrade can be enforced without it. It closes the Knowledge Layer direct-adapter bypass. The Mission Engine's permission checks are advisory until this lands (§8.3).
3. **Upgrade #2 — Workforce Registry (Worker Registry).** Prerequisite: W4/F4. The single record of every bot. The Engine needs it to answer "who is available, at what rank and skill" (§8.2).
4. **Upgrade #3 — Mission System (this Engine).** Prerequisite: W4/F4. It extends the existing Mission System ledger into a chain (Mission → Objectives → Subtasks → Workers → Results) and a team (multi-Tribe missions) (§19 item 3). **This MAP is the plan for this step.** The Engine is built after the Ledger because it reads and writes Ledger records; it is built alongside the Registry because assignment needs the Registry and the Registry needs mission history from the Engine — the two are built together against the Ledger, not one against the other's localStorage.
5. **Upgrade #4 — Browser Manager (F6, deferred).** Prerequisite: the Permission Engine and the Audit Engine (F3 server half). Built governed-read-only first. The Engine classifies browser touch (§6.1) but does not wait for the Browser Manager to route non-browser missions.
6. **Upgrade #5 — Knowledge & Memory Layer.** Prerequisite: F4 and the W6 vector layer. Last not because it is least important but because it depends on the durable state the earlier upgrades establish. The Engine's Experience-System reads and Knowledge Registration writes (§5, step 7) become fully live here; until then they are recorded as Ledger refs, not as graph writes.

**Why this order and not another:** the Ledger is the record everything joins on — routing, scheduling, escalation, and audit all need one record (missions/INDEX.md top finding). Building the Engine before the Ledger would build a state machine with nowhere durable to write its states. Building it before the Permission Engine would build a router whose refusals do not bind. Building it before the Registry would build an assigner with nobody to assign to. The order is dependency order, not preference order. Browser capability is last and governed read-only first; device coverage sits after the Five Upgrades.

**What the Engine does not wait for:** the Intelligence Engine's full build. The Engine's creation path (§5) can be fed by STAR's planning and Daniel's instruction from day one; the Intelligence Engine's automatic creation is the feed that makes the queue self-filling, and it plugs into the same mission-proposal interface (§3.5) when it lands. The Engine must not be blocked on the Intelligence Engine, and the Intelligence Engine must not be blocked on the Engine's live assignment — the interface between them is the contract, and either side can run in shadow against the other.

## 12. Open questions — carried forward, not resolved

These are for Daniel's ruling. None is resolved silently in this MAP. Constitution §22.2 numbers are given where the item comes from the Constitution; new items raised by this MAP are marked NEW.

### 12.1 From Constitution §22.2 (relevant to the Mission Engine)

- **O-1 — Liquidity Division vs DEX Division (§22.2 item 12).** Is the DEX Division a rename of the Liquidity Division, a new umbrella (with Liquidity underneath), or a replacement? Do not silently drop Liquidity. Affects: mission ownership for every DEX / Swap Hub mission (§16.3) and the Zebulun Division list in §0.
- **O-2 — Intelligence Engine vs OS Mission Engine (§22.2 item 4).** Does the Intelligence Engine drive the OS's Mission Engine, or is the Mission Engine part of the Intelligence Engine? This MAP's intended division is brain vs machinery (§2); the ruling is Daniel's.
- **O-3 — What starts the Mission Queue? (§22.2 item 5).** What "ready" means — the trigger conditions, and who decides the workforce is operational. This MAP does not define the trigger (§7.9).
- **O-4 — Automations tier (§22.2 item 7).** Do Automations remain a tier below Micro Workers, or are they subsumed into Micro Workers? Affects: whether the Engine ever routes to an Automation, and what a standing automation's mission record looks like.
- **O-5 — First missions for the six unassigned supervisors (§22.2 item 19).** World Engine (Reuben + Simeon), Crypto Intelligence (Zebulun), Opportunity (Asher/Horizon), Earnings (Asher), Communications (Naphtali), Strategy (Judah) — and the workers of Tribes whose first missions are defined only at Principal level. By Daniel's rule (no bot sits idle), their first missions must be assigned before those bots are created. Affects: the queue's seed — the Engine cannot fill the queue for these Tribes until the missions exist.
- **O-6 — Rank thresholds (§22.2 item 13).** What moves a worker from one rung to the next — the thresholds, who certifies, whether a rung can be lost? The Certification Center defines them. Affects: capability matching (First Automatic Rule step 4) — the Engine cannot match on rank until thresholds exist. Until then, rank requirements on a mission are recorded as requested, not enforced.
- **O-7 — Ladder level vs permission level (§22.2 item 15).** Is the 8-level ladder a property of a bot (capability, earned through the skill system) or a grant (assigned like a permission)? This MAP follows the Constitution's treatment (capability, earned; permission as the separate authority layer). Confirm, or rule that ladder level is assigned. Affects: whether the Engine may ever treat a high ladder level as permission to act.
- **O-8 — Q1 / Q2 / Q2a / Q3 (§22.2 item 22).** Q1 has no Daniel ruling. Q2 is deferred/unruled in code. Q2a remained untapped. Q3 worker recall has not been put to Daniel. The Audit Trail spec and the Tool Router review paper are in neither the repo nor Drive. Q4, Q5, Phase B approval, Comet, Sky, E-Mode, and the watchlist remain open. Affects the Engine as: **mission recall** — when a worker reads back its own mission's audit record, or a supervisor reads a mission's history, which Q ruling governs? The Engine's audit *writes* are unaffected; its audit *reads* must follow the ruling once made. Until then, self-reads stay denied per the current deferral (Capability Model §12 item 5).
- **O-9 (NEW) — Supervisor bound (group size).** What is the bound on a supervisor's group, and does it differ by Tribe or Division? Constitution §5.1 states the rule (bounded group; Tribe splits it when it grows past the bound) but names no number. Affects: §6.5 — the Engine cannot enforce the bound until it is ruled. Until then the bound is a named, configurable value with no silent default.
- **O-10 (NEW) — Automation standing authorization (§22.2 item 16, applied to missions).** Level 7 (Automate) turns a repeatable operation into a standing automation. Does a standing automation need a fresh approval card per run, per day, or per mission — or does the mission's authorization cover its runs? Affects: whether a mission that creates an automation stays ACTIVE across runs, and what re-authorization the Engine must demand before each run.
- **O-11 — Angel actor kind / RQ5 (§22.2 item 3).** Admit Angels as an actor kind with a ceiling, or record a ruled denial? Until Daniel rules, Angels hold no capability and their workers' intervention authority is undefined. Affects: whether an Angel may ever transition, escalate, or cancel a mission (§4.3, §9.1).
- **O-12 — DEX Command Council (§22.2 item 11).** The earlier DEX Tribe Architecture paste named a Command Council. It is not adopted. Does it stand or not? The "DEX Lead Tribe" and "Swap Tribe" names likewise appear superseded by the Division model, pending Daniel's confirmation. Affects: whether any DEX mission reports to a Council as well as to Zebulun.
- **O-13 — Earnings third Tribe (§22.2 item 10).** Research (Issachar/Pathfinder) or Strategy (Judah/Compass)? Affects: mission ownership for Earnings missions (§16.7).
- **O-14 — Risk and Costs as profile fields (§22.2 item 20).** The 12-field bot profile does not name Risk or Costs. The Constitution recommends carrying them forward. Affects: the cost match (§6.2 step 5) and the completion-evidence cost record (§4.3).
- **O-15 — Builder bots that build more bots (§22.2 item 21).** Improvement 12 lets Joseph (Forge Division) propose a new worker under Daniel's approval. Does the proposal need Daniel's tap per worker, or may a class of workers be pre-approved? Affects: whether a mission may create a worker as its result, and what approval the Engine must hold before dispatching a mission whose output is a new worker.
- **O-16 — Mission Control command team (§22.2 item 8).** Mission Control was listed as a section but has no command team in the map. Do not invent one. Affects: whether the Engine reports to a Mission Control team as well as to Bot Operations / Gad (Nexus Division).
- **O-17 — Stewardship, and Communications/Health as oversight domains (§22.2 items 1–2).** Where does Stewardship sit; are Communications and Health formal oversight domains? Affects the Engine only through the Angels' oversight of missions — if an Angel's domain covers a mission, the Engine's escalation lanes must name that Angel's oversight. Until ruled, escalation goes to the Tribe principal, STAR, and Daniel only.

### 12.2 New questions raised by this MAP

- **O-18 (NEW) — The mission-proposal interface.** Is the Intelligence Engine → Mission Engine handoff (the mission proposal, §3.5) a Ledger record, an OS-internal call, or a queue message? The interface must be defined before either side is built, so the O-2 ruling can be implemented without rewriting the lifecycle. Proposed shape (for review, not a decision): a Ledger Work Item in DRAFT with the proposal fields attached — so the proposal is itself auditable.
- **O-19 (NEW) — Queue cap vs Ledger cap.** The queue is capped by MAX_MISSIONS (100) today (s22 §5.3). If the Work Ledger MAP revises the caps, does the queue cap follow the Ledger, or does the Engine keep its own cap? Proposed (for review): the Engine follows the Ledger's caps; the Engine holds no cap of its own.
- **O-20 (NEW) — "Working session" as a time unit.** The review windows in §7.4 are measured in "working sessions" (High: one session; Medium: three sessions). What is a working session — a Daniel login, a calendar day, an Engine loop run? The scheduler cannot enforce a window it cannot measure. Proposed (for review): a working session is one Daniel login session in which the Engine's loop runs; if Daniel prefers a clock unit, the windows convert to it.
- **O-21 (NEW) — Multi-Tribe mission failure.** If one sub-mission of a multi-Tribe mission FAILS, does the parent mission BLOCK, FAIL, or continue with a retry sub-mission? s21 covers single-mission failure; the parent/child failure rule is not stated. Proposed (for review): the parent BLOCKS with the failed sub-mission named as the blocker, and the retry is a new sub-mission citing the failed one — the parent never silently continues past a failed child.
- **O-22 (NEW) — The Engine's own mission.** Who owns the mission to build the Mission Engine itself — Joseph (Forge Division) as builder, Gad (Nexus Division) as operations owner, or both, and in what order? The Engine cannot assign its own build mission to itself. Proposed (for review): Joseph (Forge Division) owns the build mission; Gad (Nexus Division) owns the operating-model mission (s19–s22 already exist as the Operations Playbook's design input); both are recorded as separate missions with the Ledger as their shared dependency.

### 12.3 What this MAP deliberately does not ask

- It does not ask Daniel to authorize the build. That is the AUTHORIZE step, after review.
- It does not ask for the A/B fork, the CoinGecko key fix, the wallet address, or the Oracle VPS question — those are foundation items, not Mission Engine items, and they are carried in the Constitution (§22.2 items 28, 30, 32, 27) and the Foundation MAP.
- It does not re-open any §22.1 resolved item. The resolved list (DEX Divisions inside Zebulun, "14 Tribes" wrong, Trusted not Veteran, the Merge, the v1.2 five resolutions) is settled and is used here as given.

## 13. What "done" looks like for this MAP (review checklist)

Daniel's review of this MAP should be able to confirm, item by item:

1. The scope (§1) — the Engine creates, routes, and tracks; the brain/machinery/record distinction is correct; the Intelligence Engine relationship is flagged open (O-2), not silently resolved.
2. The lifecycle (§4) — the 8 states, the allowlist, the actor and evidence for each transition, and the cancel/block/escalate/retry rules match s21 and the code's existing enforcements.
3. The First Automatic Rule walk-through (§5) — each of the 8 steps states what the Engine does and what it writes to the Ledger; the HyperSwap example is illustrative only.
4. The routing (§6) — classify → assign → dispatch, the six-match router, the fallback order, the supervisor bound as a constraint with its number open (O-9), and the Scheduler/Dispatcher interaction.
5. The queue (§7) — the order (dependency, priority, age, cost), the four queue states, the aging windows, the two feeds with one admission rule, the pull model, and the auto-start trigger flagged open (O-3).
6. The dependencies (§8) — the Ledger as the hard prerequisite, the Registry alongside, the Permission Engine before, the Audit Engine's envelope, the Capability Registry's inventory.
7. The permissions (§9) — who creates, who assigns, who completes, what is owner-gated, no self-assignment outside scope, high-impact missions owner-gated.
8. The verification (§10) — lifecycle, routing, queue, and audit-chain tests, plus shadow/observe mode before any live assignment.
9. The rollout (§11) — after the Ledger, alongside the Registry, upgrade #3 of the Five Upgrades, for the reasons stated.
10. The open questions (§12) — every relevant §22.2 item carried forward, plus the new ones this MAP raises, none resolved silently.

If any item above is wrong, the correction belongs in the MAP — not in the build. The build starts only after Daniel's review and authorization.

## 14. Sources

- Constitution v1.2: `~/workspace/mti6/MTI6-WORKFORCE-CONSTITUTION-V1-2.md` — §1 hierarchy; §3 Workforce OS (Mission Engine as OS component, 12 components); §4 Tribes/Divisions (§4.3 canonical structure; §4.1 Liquidity vs DEX); §5 supervisors/workers/micro workers/citizens; §6 rank ladder; §7 Experience System; §8 Capability Model summary; §9 8-level ladder; §10.5 Mission Queue; §11 World Engine as Shared Brain; §12 Three Phases of Life; §13 Training Academy / Simulator / Certification Center; §14 Construction Mode; §15 Workforce Intelligence Engine + First Automatic Rule (§15.5, 8 steps, ratified) + STAR Direct Staff (§15.4) + open Engine-vs-OS question (§15.7); §16 Section → Tribe Assignment Map; §17 First Missions (First Mission Package, six unassigned supervisors); §18 15 Improvements (mission chains, teamwork, Special Forces Teams); §19 Five Upgrades (Mission System #3, after Permission Engine and Workforce Registry); §20 End-State Goal; §21 Current State (1 STAR + 12 principals + 0 workers; no Ledger; no runtime); §22 Open Items (§22.2 items 1–34; §22.1 resolved items); §23 what is NOT authorized.
- First Mission Package index: `~/workspace/mti6/missions/INDEX.md` — 40 documents; top finding (Work Ledger is the single most urgent build); hard boundaries.
- Routing model: `~/workspace/mti6/missions/supporting/s19-operations-routing-model.md` — six-match router, fallback order, routing principles, Tribe routing table.
- Routing logic: `~/workspace/mti6/missions/supporting/s20-operations-mission-routing-logic.md` — classification, assignment, dispatch; 8 dispatch preconditions; decision log.
- Lifecycle: `~/workspace/mti6/missions/supporting/s21-operations-mission-lifecycle.md` — 8 mission states, transition allowlist, evidence table, worker lifecycle, retirement rules.
- Scheduling: `~/workspace/mti6/missions/supporting/s22-operations-scheduling-model.md` — queue order, queue states, aging windows, parallel work, preemption, scheduler's loop.
- Mission System context and Five Upgrades: `~/workspace/mti6/BOT-WORKFORCE-EXPANSION-REVIEW.md` — Mission → Objectives → Subtasks → Workers → Results; mission chains; multi-Tribe missions; §12 improvements; §13 build order.
- Permission model: `~/workspace/mti6/CAPABILITY-MODEL.md` — 4 verbs; 6 levels; actor capabilities; write categories; per-domain splits; domain defaults; Q2/Q2a/Q3 and Angel actor kind open questions.
- Companion MAPs (parallel, referenced by name): `MAP-WORKFORCE-OS.md`, `MAP-WORK-LEDGER-W4.md` — not yet written when this MAP was produced; interfaces in §8 are stated so they can be checked at review.
