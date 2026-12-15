# MTI6 — Workforce Registry Implementation MAP

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


**Date:** 2026-12-07
**Status:** MAP-phase, READ-ONLY planning document. No code was written, nothing built, nothing deployed, nothing enforced, no secrets, no signups, no API keys. This MAP proposes; Daniel disposes. MAP → REVIEW → AUTHORIZE → BUILD.
**Governing source:** `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` (Constitution v1.2, ratified 2026-12-07 22:09 EST; v1.2 organizational resolutions 2026-12-07 22:34 EST). Where this MAP and the Constitution disagree, the Constitution governs.
**Overarching MAP:** `MAP-WORKFORCE-OS.md` (the Workforce OS MAP, 2026-12-07). This MAP is a companion to it: it specifies one OS component pair — the Worker Registry and the Capability Registry — in the detail the OS MAP deliberately does not repeat. Where this MAP and the OS MAP disagree, the disagreement must be named at review, not silently resolved.
**Companion MAPs (do not duplicate their detail):** `MAP-WORK-LEDGER-W4.md` (Work Ledger, W4 / F4 Durable State) and `MAP-MISSION-ENGINE.md` (Mission Engine, Five Upgrades #3). This MAP states the interfaces the Registry needs from each and points to the companion MAP for the internals.
**Design sources:** `WORKFORCE-CAPABILITY-MODEL.md` (the 8-level capability ladder, capability categories, device coverage, Integration Framework — VISION), `CAPABILITY-MODEL.md` (the permission model: 4 verbs, 6 levels), `BOT-WORKFORCE-EXPANSION-REVIEW.md` (the Five Upgrades and the 15 improvements), `BOT-RESOURCE-REGISTRY-MAP.md` (the provider/resource inventory, 18 named LLM providers after the §1A tiered addition).
**Head assessed:** development `03756a4` (mobile-assets push, 2026-12-07 21:15 EST; code identical to `8788cbd` plus mobile branding assets).

---

## 0. Status — read this first

- **The Workforce Registry is a TARGET, not a built system.** No Worker Registry exists. No Capability Registry exists. Nothing in this MAP starts a worker, spawns a Tribe, grants a permission, flips enforcement, registers a capability, or authorizes a build.
- **Real roster state, stated plainly: 1 STAR + 12 principals + 0 workers.** STAR is a DEMO brain + key-gated proxy chat. The 12 principals are a hard-coded roster with assignable role labels and localStorage persistence; all 12 are UNASSIGNED with role null. `getWorkersActive()` always returns count 0, state NOT_CONNECTED. **The registry starts empty of workers and fills only as workers are created through missions** — by Daniel's rule no bot is created without an immediate first mission, and no bot sits idle.
- **Runtime is HOLD**, blocked by **WF-1A-3** per Daniel's own statement of 2026-12-07. No bot, Angel, Tribe, worker, Division, Workforce OS component, or Mission Queue is running or autonomous. No worker spawning, no runtime authorization, no worker execution, no Mission Queue auto-start.
- **F1 / F3 / F5 landed** (F1 Identity, F3 Part 1 in-page audit hash chain, F5 governance housekeeping) and await Daniel's push taps. **F2 Authority is NOT authorized. Enforcement is OFF.** The Control Plane is deployed with its gate OFF and its auth endpoints are scaffolding-only. `permissions.ts` enforces nothing. The Knowledge Layer gate is bypassable by direct adapter calls. The Tool Router is advisory only. `canExecuteTransaction()` returns false unconditionally.
- **Financial execution is NOT enabled.** Approval authorizes preparation and observation only, never execution.
- **DeepSeek is REVOKED.** It is not an AI Provider option anywhere in this MAP and must not be mapped or used — see §6.7.
- **Tanod is NOT presented here as a running system.** It is unverified — reported only by another session, never confirmed from Muse's records. Zero occurrences in the repo.
- **All example numbers in this MAP** (worker counts, mission counts, completion percentages, per-worker statistics) are **ILLUSTRATIVE, not measured**, unless a sentence says otherwise and cites a live measurement. The only measured roster fact is 1 STAR + 12 principals + 0 workers.

---

## 1. Scope — what the Workforce Registry is

### 1.1 One MAP, two registries, one operating system

This MAP covers **both** registries that sit inside the Workforce OS:

- **The Worker Registry** — the single record of every bot: identity, Tribe, Division, role, permissions, expertise, current mission, mission history, relationships, performance metrics. This is the **Workforce Registry (Five Upgrades #2)** as an OS component (Constitution §3). It carries the 12-field bot profile, the skill system, the rank ladder, and the Experience System.
- **The Capability Registry** — the **Universal Capability Registry** as an OS component (Constitution §3). Every tool, API, device, service, workflow, and intelligence source is registered in it: what exists, what it does, who uses it.

The registry question is **settled** (Constitution §3, §22.1 item 3): the Workforce OS **subsumes both**. The Universal Capability Registry and the Worker Registry sit **alongside each other as components of the OS** — the Capability Registry holds tools, APIs, devices, services, workflows, and intelligence sources; the Worker Registry holds bots, roles, skills, and missions; each entry in one references entries in the other. Neither is a view over the other; both are components of one operating system. This MAP does not re-open that ruling.

### 1.2 What the Registry is

- **The single record of every bot.** Any component that needs to know who a bot is, what Tribe it belongs to, what it can do, what mission it is on, or what it has done asks the Worker Registry. There is no second roster, no parallel worker list in a screen, no worker identity that lives only in a chat message.
- **The single inventory of every capability.** Any screen, Tribe, or worker that needs a tool, an API, a device, a service, a workflow, or an intelligence source draws it from the Capability Registry. Nothing hard-codes a provider — see §6.1.
- **The join point between workers and work.** The Mission Engine asks the Worker Registry for workers by capability, count, and rank; the Permission Engine asks it for an actor's permissions; the Work Ledger records the work; the Registry records who did it. A mission never names a worker the Registry does not hold, and a worker never claims a capability the Capability Registry does not hold.
- **The display source for Bot Operations.** Bot Operations is the console surface where the Registry is observed and managed. It is a view over the Registry, not a second record. If Bot Operations and the Registry disagree, the Registry governs and Bot Operations is wrong.

### 1.3 What the Registry is not

- **Not the Work Ledger.** The Ledger (W4) is the record of the **work** — missions, assignments, tasks, evidence, history. The Registry is the record of the **bots and capabilities**. The Registry references Ledger work items for mission history; the Ledger references Registry worker ids for assignment. The Registry is built on the Ledger, after it (§10).
- **Not the Mission Engine.** The Mission Engine (§3 of the OS MAP; `MAP-MISSION-ENGINE.md`) is the machinery that creates, routes, and tracks missions. It consults the Registry and writes mission history back through it; it does not own worker identity.
- **Not the Permission Engine.** The Permission Engine (Five Upgrades #1; F2 Authority work, not authorized) is the enforcement point that decides whether an action is allowed. The Registry **records** grants Daniel made; it never grants. A permission listed in a worker's profile is not a grant until F2 implements it and Daniel grants it.
- **Not the Audit Engine / Audit Trail.** The Audit Engine records every action with the call envelope and chains it into the Audit Trail (F3 server half). Every Registry change is audited (§7.5), and each worker's Audit Log field is the Audit Engine's per-bot view — but the Registry is the worker record and the Trail is the audit record. They are separate stores that reference each other.
- **Not the Memory Layer / Knowledge Layer.** The Memory Layer holds per-bot experience and platform knowledge (W6 keyword-now-plus-vector-layer). The Registry reads experience from the Memory Layer to derive skill levels and rank; the Registry never asserts a skill without the underlying record.
- **Not a Tribe, Division, or worker.** Tribes govern domains; the Registry serves all of them equally. No Tribe owns the Registry, and no Division holds its own registry entry or its own seat in the hierarchy.
- **Not a screen.** Bot Operations shows the Registry; Construction Mode shows Phase 1 progress against it. Neither is the Registry.
- **Not a build authorization.** This MAP is a plan for Daniel's review. It authorizes nothing.

### 1.4 The Registry's contract, in one sentence

A worker exists in the Registry or it does not exist; a capability exists in the Registry or it is not drawable; every change to either is recorded in the Work Ledger and chained into the Audit Trail — and if any step refuses, nothing downstream runs.

---

## 2. Current state — the honest starting point

### 2.1 What exists today

| Item | State today |
|---|---|
| Worker Registry | **Does not exist.** The 12 principals are a hard-coded roster with assignable role labels and localStorage persistence; all 12 are UNASSIGNED with role null. |
| Capability Registry | **Does not exist.** The closest thing is the Capability Router (a 24-action closed allowlist) plus the Netlify proxy — a closed list of named actions behind a stateless proxy, not a category-based registry. |
| Worker count | **0.** `getWorkersActive()` always returns count 0, state NOT_CONNECTED. `workerId` is ALWAYS null in WF-2. |
| Bot profile fields | Exist **scattered across designs**, not assembled into a profile: the 12-field profile (§3.1), the W4 field set, the skill system, the Experience System, the Performance metrics. None is a live record. |
| Provider inventory | **Exists as a document, not as a registry.** `BOT-RESOURCE-REGISTRY-MAP.md` (801 lines) is the provider/resource inventory — 18 named LLM providers after §1A, 18 crypto families, 95 UNVERIFIED flags in the original map plus 34 in §7. It is research and documentation, not a callable registry. No account was created, no key collected, no signup completed for it. |
| Tribe roster in code | Lists **MANASSEH** where the Twelve Tribes of Israel list **DAN** — see §2.2. |
| Registry split-brain | **Open governance item** (Foundation MAP §2.5 item 4): a frozen `js/` generation vs a parallel TypeScript catalog in `src/`. One live call path must be traced and the frozen generation named as reference or retired **before** the Registry is built on top of it. This MAP does not build on a split registry. |

### 2.2 PREREQUISITE — reconcile the code roster to Dan before filling any Tribe profile from it

**The code Tribe Registry still contains Manasseh rather than Dan and must be reconciled to Dan before any Tribe profile is filled from the code roster.** This is a prerequisite, not a background task, and it is ruled, not open: Constitution v1.2 §22.1 item 19 — **keep Dan**; Manasseh is **reserved** as a possible future Auxiliary House / Expansion House / Sub-Order, not dropped entirely; **"Twelve Means Twelve."**

The reconciliation steps, in order:

1. **Do not silently change the code roster in the meantime.** The roster as it stands is the record; an unannounced edit would destroy the evidence of what it said.
2. **Record the mapping explicitly:** code roster entry `MANASSEH` ↔ canonical Tribe `DAN` (Sentinel + Verification Function, Sentinel Division). Every field the code roster holds for Manasseh — role labels, assignments, history — is re-keyed to Dan in the reconciliation record, with the old key preserved as a superseded alias, never deleted.
3. **Reserve Manasseh as a registry entry of its own kind:** a `RESERVED` entry — kind `AUXILIARY_HOUSE_CANDIDATE`, status `RESERVED`, no Tribe seat, no Division, no workers, no permissions. It exists in the Registry so the reservation is visible and cannot be silently re-occupied, and so a future ruling that activates it has a named place to land. It is not a thirteenth Tribe.
4. **Verify the reconciliation** (§11.4): after reconciliation, the Registry's Tribe list is exactly the twelve in §3.4, and a query for Manasseh returns the reserved entry, not a Tribe.
5. **Only then** fill Tribe profiles from the code roster. A Tribe profile filled from an unreconciled roster would carry Manasseh's identity under Dan's name — or Dan's work under Manasseh's — and the Registry would be wrong from its first row.

Until the reconciliation is done, the Registry holds the twelve canonical Tribes as **design entries** (name, function, Divisions per §3.4) with no worker rows and no code-roster import. The design entries are not a claim that the Tribes exist as running systems; they are the canonical structure the Registry will hold.

### 2.3 What the Registry must not inherit from today

- **No localStorage durability.** A registry cannot be durable on localStorage: one browser profile holds it, caps silently destroy evidence (MAX_MISSIONS 100, MAX_MISSION_ASSIGNMENTS 200, audit 200, telemetry 50), history is rewritable (`saveAuditEvents` is a plain `localStorage.setItem`; "append-only" is a header convention, unenforced), and there is no cross-device state. The Registry's canonical store is server-side (§7).
- **No IndexedDB as the canonical store.** IndexedDB `mti6_gtadwiy_cockpit` v3 is a read-only store-count probe only; the legacy `js/db.js` read/write code is dead. IndexedDB migration is **owner-gated and NOT authorized**. The Registry does not wait for it and does not depend on it.
- **No live-worker claims.** `isLiveActive()` returns false and `getWorkersActive()` returns 0 / NOT_CONNECTED today. A Registry row in ACTIVE is a record that dispatch was recorded — it is not a live-worker claim, and no report may present it as one while `workerId` is null and the runtime is HOLD.
- **No measured number that was never measured.** Cost, availability, completion %, worker counts: UNKNOWN is not zero; UNMEASURED is not zero; an estimate is labelled an estimate.

---

## 3. Worker Registry — the single record of every bot

### 3.1 The 12-field bot profile

The 12-field bot profile (Daniel's roster request, 2026-12-07 21:07 EST; Constitution §3; Expansion Review §5; OS MAP §3.2). Every worker row carries all twelve fields. A field that has no value yet is recorded as its honest empty state (UNASSIGNED, null, UNKNOWN) — never invented, never backfilled, never defaulted to a plausible-looking value.

| # | Field | What it holds | Source inside the OS |
|---|---|---|---|
| 1 | Name | The bot's identity. Permanent; never deleted — on retirement, identity, assignment, actions, outputs, costs, and evidence become historical records (W3 rule). | Registry identity record (§3.2) |
| 2 | Tribe | The Tribe the bot belongs to — one of the Twelve Tribes of Israel (§3.4). | Registry, §3.4 |
| 3 | Role | The bot's role within its Tribe, from the closed role vocabulary. Role is an assignment that can change; identity is permanent. | Registry assignment |
| 4 | Mission | Current mission (Work Ledger / Mission Engine reference), or UNASSIGNED. A bot with no mission is dormant or archived, not destroyed — but by Daniel's rule no bot is created without an immediate first mission. | Mission Engine + Work Ledger |
| 5 | Status | **Derived, never stored:** ACTIVE > BLOCKED > PAUSED > ASSIGNED > UNASSIGNED. Never claims a live worker unless a worker is live. | Derived from Registry + Mission Engine state (§3.6) |
| 6 | Capabilities | The bot's capability level from the eight-level ladder (§6.2) plus the capabilities of its role. | Capability Registry + Capability Model |
| 7 | Permissions | The bot's permissions, on the six-level scale per domain (§8.1). A permission listed is not a grant until F2 implements it and Daniel grants it. | Permission Engine |
| 8 | Dependencies | What the bot depends on and what depends on it. | Work Ledger (W4 field set) |
| 9 | History | Every mission it ran, with its outcome. Never deleted. | Work Ledger + Audit Engine |
| 10 | Audit Log | The bot's own audit trail — every action with the call envelope, chained into the Audit Trail. | Audit Engine (§7.5) |
| 11 | Alerts | Alerts concerning the bot. **A gap today:** no Alerts field exists in the W4 field set or the task record; the closest material is the Angel Actor alert lifecycle (a record layer with no detectors behind it). Alerts as a profile field is new design work for this Registry — see §3.8. | Audit Engine alert path (to be defined) |
| 12 | Performance | Tasks Completed, Success Rate, Errors, Cost, Time, Value Produced, per bot. The Performance field made measurable. | Performance Tracking (§9.3) |

**Recommended additions — carried forward, Daniel to confirm (Constitution §22.2 item 20; Open Question OQ-R4):**

- **Risk.** No Risk field exists in the W4 field set, the Registry MAP call envelope, or the Workforce MAP task record. The closest material is the F5 Approval Matrix's risk-ordered rules (R0 no card through R4 refused outright). A bot whose risk is not visible is not observable. Proposed shape: a risk class per worker (`LOW` / `MEDIUM` / `HIGH` / `OWNER_GATED_TOUCH`), the reason for the class, and the date it was set — derived from the worker's capabilities, its mission's financial/browser touch, and its history, never asserted without the underlying record. The class is a property of the worker's current scope and mission, not of the worker's identity: it is re-derived when the mission changes.
- **Costs.** The Resource/Quota Engine design tracks per-provider usage plus per-bot usage and per-task cost attribution, and the call envelope carries WHAT IT COST. The W4 field set includes cost. No cost tracking runs today, because no provider call is routed through an engine. Proposed shape: estimated cost vs measured cost, kept apart — `costEstimate` (labelled estimate, never presented as measured) and `costActual` (null until measured; UNKNOWN is not zero), plus the provider and quota window the spend ran inside. Cost is attributed per worker, per mission, per task — so a worker's lifetime cost is a sum over its Ledger items, not a number typed into its profile.

Risk and Costs are **proposed profile fields, not ratified ones**. Until Daniel confirms them, the Registry carries them as explicitly-proposed fields with a `proposed — awaiting Daniel` flag, and no other component may treat them as settled.

### 3.2 Worker identity

- **One identity per worker, permanent.** The worker's identity is its name plus a Registry id. The id is unique, immutable, and never reused — including after retirement or cancellation. A retired worker's id is never given to a new worker.
- **Identity is not role, not form, not permission.** FORM ≠ IDENTITY ≠ ROLE ≠ PERMISSIONS. A worker's appearance band (Principals ~5'10"–6'4", Supervisors ~5'8"–6'2", STAR command presence ~6'2") is visual only and grants nothing. A worker that changes role keeps its identity; a worker that changes Tribe keeps its identity and its history; a worker that is retired keeps its identity as a historical record.
- **Identity is created once, at spawn, and only from an authorized task.** Spawn triggers (W3): Daniel command, STAR delegation, Tribe principal assignment, approved task dependencies, workload expansion, specialist capability requirement, verification/review requirements — only when the required capability exists, resources are available, permissions permit it, and the assignment is traceable to an authorized task. Spawn creates a Registry row and a Work Ledger record together; a worker with no Ledger record is malformed and refused.
- **Identity is bound to F1.** The worker's Registry row is bound to the F1 identity/session that authorized its creation (`createdBy`: actor kind, actor id, session ref, token ref — a reference, never a token value). Until F1 sessions exist, the row records the honest state of its creation (who recorded it, by what channel, with what approval), not a self-asserted session.
- **Micro Workers** are recorded like any worker, with a `microWorker` flag and a single-purpose scope (§3.7). The Automations tier (background processes, below Micro Workers in the review's hierarchy) is **not placed** — whether Automations remain a tier or are subsumed into Micro Workers is open (Constitution §22.2 item 7; OQ-R12). This MAP does not place it, and the Registry carries no Automations rows until Daniel rules.

### 3.3 Tribe membership — workers belong to Tribes, not screens

- **A worker belongs to exactly one Tribe at a time.** Tribe membership is the worker's home: the Tribe that owns it, trains it, certifies it, and is accountable for it. A worker may be *borrowed* by any section and *assigned* to any mission, but its Tribe does not change with the assignment.
- **Workers belong to Tribes, not screens.** A section borrows workers from the shared pool; it does not own them, and it does not keep them. The pool works in four steps (Constitution §5.2): **Request** (a section's command team requests workers by capability and count — for example, DEX requests 20 Analysts, 10 Researchers, 5 Builders, 2 Strategists — illustrative counts, not a live request) → **Assign** (the Tribes assign workers from the shared pool; a worker from any Tribe can be assigned to any section's work) → **Work** (the assigned workers do the work under the section's command team, reporting upward through the section's supervisors to the Tribe Principals, to STAR, and to Daniel) → **Return** (when the mission completes, the workers return to the workforce pool; they are not left sitting idle in the section, and they are not deleted — they become available for the next request).
- **Division is an attribute of the worker's Registry entry, never a separate principal.** A Division is a team inside a Tribe: it has a mission area and its workers, it reports to its Tribe Principal, and it does not hold its own permissions, its own registry entry, or its own seat in the hierarchy. The Registry records a worker's Division as a field on the worker row (`division`), with the Tribe as the owning principal. A worker's Division may change (reassignment within the Tribe); the change is recorded in the Work Ledger with the reason, and the worker's history is preserved across the change.
- **Supervisor is a role, not a rank, and not a Tribe.** The Registry records the supervisor chain in the worker row (`supervisorId`): who reports to whom. One persistent supervisor per Tribe, plus a small permanent Tribe Council resident in every section (Constitution §5.1, §16). A supervisor coordinates a bounded group of Workers; when the group grows past its bound, the Tribe splits it. The bound per supervisor (and whether it differs by Tribe or Division) is **open** (Mission Engine MAP §6.5, Open Question O-9; carried here as OQ-R9) — until Daniel rules it, the Registry carries the bound as a named, configurable value with no default silently assumed, and routing must refuse to assign beyond it rather than guess.
- **Special Forces Teams are a mission label, not a registry entry.** A team assembled around a major objective (e.g. a Crypto Expansion Team, a World Engine Expansion Team) is recorded on the mission record; it does not create a Tribe, a Division, or a Registry entry for the team. Members keep their Tribe and Role.

### 3.4 The Twelve Tribes of Israel and their Divisions (canonical, Constitution §4.3)

The permanent Tribe Principals, with their Divisions. Every Tribe has at least one named Division. A Tribe can do everything; focus differs, not basic capability. A Tribe's ladder level never grants it a permission level — the Capability Model is the authority layer (§8).

| Tribe | Function | Divisions |
|---|---|---|
| Judah | Leadership, Direction, Mission Priority, Strategic Oversight; Executive Command = authority, distinct from STAR's coordination | Compass |
| Issachar | Knowledge, Understanding, Research, Analysis, Learning | Logos, Pathfinder |
| Zebulun | Markets, Trading, DEX Activity, Exchange Intelligence | Cipher, DEX, Trading, Yield, Arbitrage |
| Dan | Investigation, Verification, Risk Review, Analysis | Sentinel |
| Naphtali | Communications, Reporting, Information Flow, Messaging | Beacon |
| Gad | Operations, Infrastructure, Execution, Deployment (Operations & Infrastructure Tribe) | Nexus, Foundation |
| Asher | Earnings, Rewards, Opportunities, Resource Discovery, Value Creation (Prosperity Tribe) | Treasury, Horizon |
| Joseph | Development, Growth, Construction, Platform Expansion, Innovation | Forge |
| Benjamin | Rapid Response, Precision Missions, Advanced Task Forces | Special Operations |
| Reuben | Discovery, Mapping, Exploration, World Surveying | Atlas Discovery |
| Simeon | Relationships, Connections, Linkages, World Engine Integration | Atlas Relationship |
| Levi | Standards, Governance, Documentation, Knowledge Integrity, Preservation | Governance & Preservation |

Two structural facts the Registry must encode, not just record:

- **World Engine Command (Reuben + Simeon together).** The World Engine split is kept by design. Reuben owns discovery and mapping; Simeon owns relationships and integration. Together they form World Engine Command, which serves the World Engine as Shared Brain. The Registry records World Engine Command as a **joint command** — a relationship between two Tribe principals — not as a thirteenth Tribe, not as a Division, and not as a worker. A mission owned jointly by World Engine Command (the World Engine Expansion Plan) records **both** principals as joint owners; no other mission may claim joint ownership without a ruling.
- **Judah vs STAR.** Judah's Executive Command is **authority** (Strategic Leadership, Vision Execution, Priority Establishment, Executive Direction); STAR's is **coordination** (Coordination, Orchestration, Workforce Intelligence, Mission Assignment, System Awareness). Judah says "Build the DEX." STAR says "Here is the workforce, timeline, dependencies, and mission plan." The Registry records Judah as a Tribe principal like any other; it does not record Judah as a second STAR, and it does not record STAR as a Tribe principal. STAR is not a Tribe and holds no Tribe seat.

**Open, carried forward, not resolved here — Liquidity vs DEX Division (Constitution §4.1, §22.2 item 12; OQ-R1).** v1.1 named a **Liquidity Division** under Zebulun; v1.2 lists a **DEX Division**. Whether the DEX Division is a rename of Liquidity, an umbrella with Liquidity underneath it, or a replacement for Liquidity is unresolved. **Do not silently drop Liquidity.** Until Daniel rules, the Registry carries **both names as registered entries with a `reconciliation-pending` flag**: a worker whose Division is recorded as Liquidity keeps that value; a worker recorded as DEX keeps that value; a capability registered under Liquidity is not lost if the ruling goes one way and not duplicated if it goes the other. The Work Ledger carries the same flag on any Work Item whose division is Liquidity/DEX-ambiguous (`divisionNote`). The DEX / Swap Hub section map (§16.3) still reads Zebulun (Liquidity Division) in v1.1 — the same open item, the same flag.

### 3.5 Worker lifecycle — spawn, assign, work, return, retire

The worker lifecycle is tracked separately from the mission lifecycle; the two must never be confused. A mission can outlive its workers; a worker can be retired while its mission continues (Mission Engine MAP §4.5, from s21 §5–§6).

| Worker state | Meaning |
|---|---|
| SPAWNED | Spawn preconditions all held (authorized task; required capability exists; resources available; permissions permit; assignment traceable to the authorized task). Today spawn creates a record only — never a live-worker claim while Runtime is HOLD. |
| ASSIGNED | Bound to a mission assignment with named role, scope, time bound. One worker, one assignment at a time. |
| ACTIVE | Executing in its workspace. When the runtime exists, ACTIVE requires a real heartbeat; a worker record claiming ACTIVE without a heartbeat is a defect, not a state. Today `isLiveActive()` always returns false — the Registry must preserve that honesty. |
| PAUSED | Assignment and workspace kept; work suspended deliberately. Not the same as blocked. |
| IDLE | No assignment; a candidate for reassignment or retirement under the TTL policy. An IDLE worker past its TTL is retired. |
| COMPLETE / FAILED | Outputs, evidence, and costs attached to the Work Item. Worker completion does **not** complete the mission — the mission completes only when Daniel accepts the output. |
| RETIRED | Terminal for execution, never for history. |

**Retirement rules (W3, Constitution §5.2):** workers retire on **completion, cancellation, timeout, security, or Daniel** — on mission completion; on mission cancellation; on becoming unnecessary; on authorized timeout / TTL policy; or on termination by Security, STAR, or Daniel. Termination by Security is immediate and needs no worker cooperation; only Security or Daniel clears a security termination. **Retirement ends execution and never deletes history:** identity, assignment, actions, outputs, costs, and evidence become historical records. A retired worker's row is marked `RETIRED` with the reason, the actor, and the timestamp — the row is never deleted, never overwritten, never re-keyed. A worker that is not currently assigned is dormant or archived, not destroyed.

**No worker waits without a first mission.** By Daniel's rule no bot is created without an immediate first mission, and no bot sits idle (Constitution §22.2 item 19 — first missions for the six unassigned supervisors and for the workers of Tribes whose first missions are defined only at Principal level must be assigned before those bots are created). The Registry enforces this as a creation rule: a spawn without a first-mission reference is refused and the refusal recorded. The First Mission Package (§17, 13 principal deliverables + 26 supporting documents, 40 documents total) is the seed: its missions are the first missions the first workers are created for.

### 3.6 Status — derived, never stored

Status is the fifth profile field and the most misread one, so the rule is stated twice: **status is derived, never stored.**

- The derivation reads the Registry row plus the Mission Engine / Work Ledger state: a worker with a live assignment in ACTIVE is ACTIVE; a worker whose mission is BLOCKED is BLOCKED; a worker whose assignment is PAUSED is PAUSED; a worker with an assignment that has not started is ASSIGNED; a worker with no assignment is UNASSIGNED.
- The precedence is ACTIVE > BLOCKED > PAUSED > ASSIGNED > UNASSIGNED, and it is a display precedence, not a permission: a BLOCKED worker is not a more privileged worker.
- The derivation **never claims a live worker unless a worker is live.** While the runtime is HOLD and `workerId` is always null, no worker row may derive ACTIVE from a mission record alone — ACTIVE requires the runtime heartbeat (§3.5). An ACTIVE mission is a record that dispatch happened; it is not, by itself, a claim that a live worker is running.
- Because status is derived, it is never written by a worker about itself, never written by a screen, and never stored in a way that can disagree with the Ledger. If a displayed status and the Ledger disagree, the Ledger governs.

### 3.7 Micro Workers

- Micro Workers are digital-only, single-purpose task agents; their count scales with workload. They are recorded in the Worker Registry like any worker, with a `microWorker: true` flag and a single-purpose scope (one task, one purpose, one time bound).
- A Micro Worker belongs to a Tribe like any worker, reports through the same supervisor chain, and its history is preserved on retirement like any worker's. Its smallness is a scope fact, not a lesser identity: it has a Registry row, a Ledger record, and an audit chain.
- A Micro Worker never holds a permission its parent worker does not hold, never widens its own scope, and never outlives its task: its scope ends at task terminal, and on completion it is retired or returned to the pool like any worker.
- The Automations tier is not placed (§3.2) and no Automations rows exist until Daniel rules.

### 3.8 Alerts — the gap this MAP names

No Alerts field exists in the W4 field set or the task record today. The closest material is the Angel Actor alert lifecycle — a record layer with no detectors behind it. Alerts as a profile field is **new design work for the Registry**, specified here as a target:

- **What an alert is:** a record concerning a worker — a security flag, a performance anomaly, a failed certification, a scope violation attempt, an Angel escalation, a cost overrun — with `{alertId, workerId, kind, severity, raisedBy, raisedAt, status (OPEN / ACKNOWLEDGED / RESOLVED / ESCALATED), resolution, resolvedBy, resolvedAt}`.
- **Where alerts come from:** the Audit Engine's alert path (a denied action, a scope violation, a tamper signal), Performance Tracking (a sustained success-rate fall, a cost overrun), the Certification Center (a failed certification), an Angel's oversight (an inspection finding), or Daniel / STAR / a Tribe principal (a manual flag). Alerts are **never self-asserted by the worker they concern** — a worker does not raise or clear its own alerts.
- **What alerts are not:** alerts are not detectors. A detector (threat monitoring, health monitoring, cost monitoring) is a system that produces alerts; the Registry holds the alert record, not the detector. No detector exists today, so the Registry's alert store starts empty and fills only as detectors are built and as manual flags are recorded.
- **Alert lifecycle:** an alert is OPEN until acknowledged by the owning Tribe's supervisor or principal, RESOLVED with a recorded resolution, or ESCALATED one lane up (worker → supervisor → Tribe principal → STAR → Daniel). An escalation that receives no response within the mission's review window is re-escalated one lane up, with the silence recorded. An alert never silently disappears: resolution is a record, not a deletion.

### 3.9 STAR Direct Staff — staff roles versus Tribe principals

STAR's Direct Staff (Constitution §15.4, ratified 2026-12-07 22:09 EST; the Merge leaves them unchanged) are eight named dedicated staff reporting directly to STAR:

| Staff member | Function |
|---|---|
| Scheduler | Mission Planning |
| Dispatcher | Worker Assignment |
| Architect | Platform Design |
| Analyst | Cross-System Analysis |
| Historian | Memory, Knowledge Retention |
| Observer | Platform Awareness |
| Steward | Resource Allocation |
| Herald | Priority Alerts, Escalations, Announcements |

How the Registry records them:

- **They are STAR's own workers, recorded in the Worker Registry like any other worker.** Each has a Registry row: identity, role, capabilities, permissions, current mission, history, performance. They do not bypass the OS.
- **Their Tribe is recorded as `STAR_DIRECT_STAFF`, not as a thirteenth Tribe.** The Tribe field holds one of the Twelve Tribes or the value `STAR_DIRECT_STAFF`. There are twelve Tribes; the Direct Staff are not a thirteenth. Their Division field is null (they belong to no Division) or carries their staff function as a role label — never as a Division.
- **Their direct reporting line to STAR is an organizational fact; it is not a permission and not a bypass.** The Scheduler plans through the Mission Engine (it proposes mission plans; it does not create missions directly — creation goes through the First Automatic Rule pipeline or Daniel/STAR instruction, so every mission has one creation path and one record). The Dispatcher assigns through the Worker Registry (it proposes worker assignments; the Mission Engine validates the proposal against the six-match router and the dispatch preconditions, and records the decision — the Dispatcher never assigns a worker the router refused). The Historian reads and writes through the Memory Layer. The Herald escalates through the Audit Engine's alert path. The Steward reads availability and cost through the Resource State store. The Architect proposes missions and reads mission outcomes; the Analyst reads the routing decision log and the schedule record; the Observer reads queue and mission states.
- **Separation:** the Direct Staff are STAR's staff, not the Mission Engine's and not the Registry's. They propose; the Engine decides and records; Daniel grants. The Registry never treats a Direct Staff proposal as an approval, and a Direct Staff member never approves its own proposal.
- **The Direct Staff are not yet created.** Like every worker, they are created only through missions, with a first mission each, under the same spawn rules (§3.5). The eight names are ratified roles awaiting their first missions — not eight running workers.

### 3.10 The Seven Angels — the Oversight Layer, and how the Registry distinguishes them

The Seven Angels — Michael, Gabriel, Raphael, Uriel, Raguel, Sariel (Saraqael), Remiel — are the Oversight Layer (Constitution §2, §15.3, ratified). Their oversight domains, per the ratified roster:

| Angel | Oversight |
|---|---|
| Michael | Protection / Defense / Security Oversight / Intervention |
| Gabriel | Communications / Notifications / Broadcasts / Information Flow |
| Raphael | Recovery / Diagnostics / Repair / Health Monitoring |
| Uriel | Wisdom / Decision Support / Guidance / Analysis |
| Raguel | Balance / Order / Coordination / Workforce Harmony |
| Sariel (Saraqael) | Observation / Auditing / Monitoring / Compliance |
| Remiel | Growth / Advancement / Development / Expansion |

The ratified roster is canonical and does **not** map one-to-one onto the earlier locked-domains list (Security, Integrity, Knowledge, Operations, Growth, Discovery, Stewardship): Gabriel (Communications) and Raphael (Health / Recovery) have no counterpart in the locked list, and Stewardship has no named Angel. The earlier list is superseded for the Angel domains; both lists are recorded and neither is silently dropped. Residual open questions: where does Stewardship sit, and are Communications and Health now formal oversight domains (Constitution §22.2 items 1–2; OQ-R11)?

How the Registry distinguishes Angels from Tribes, Divisions, and Workers:

- **Angels are not Tribes.** They hold no Tribe seat, no Division, and no workers of their own as a Tribe would. An Angel is recorded in the Registry as an **oversight principal** — kind `ANGEL`, with its oversight domain — in a separate registry collection from the Tribe principals and the workers. An Angel never appears in the Tribe field of a worker row.
- **Angels are not workers.** An Angel has no mission, no rank, no skill levels, no Experience System record, and no supervisor. An Angel does not perform work and does not appear in the shared worker pool.
- **Angels are not supervisors.** An Angel does not manage missions and does not sit in any supervisor chain. A worker's `supervisorId` never names an Angel.
- **Oversight is visibility, not authority to execute or grant.** An Angel may inspect any OS component, any Tribe, any worker, and STAR. Inspection is a READ through the Permission Engine like any other read — and it is audited like any other read. An Angel may spawn security, protection, audit, recovery, and intervention workers inside its oversight scope; those workers **are** recorded in the Worker Registry and governed by the Permission Engine like any other worker, with their Tribe recorded as the Tribe they belong to (not as the Angel that spawned them) and their origin recorded as the spawning Angel.
- **An Angel may not issue operating commands to the OS, approve a mission, grant a permission, or execute an intervention on its own authority.** Whether an Angel's workers may execute an intervention on their own or only report and recommend is part of the Angel actor-kind ruling that is still open (RQ5 / Constitution §22.2 item 3; OQ-R10). **Until Daniel rules, Angels hold no capability in the Capability Model** — the F5 Approval Matrix records that no Angel actor kind exists in the router and an Angel actor is denied as unknown-actor. This MAP does not grant it. The Registry records Angels as read-only auditors as a *target*, not as a grant.
- **The Angels are not a security force and must never become a second Operations system.** Security is a Tribe (Dan, Sentinel Division); oversight is the Angels. The Registry enforces the distinction structurally: Angel rows and Tribe rows are different kinds, in different collections, with different fields — they cannot be confused by a query.

---

## 4. The worker rank ladder — progression, never permission

### 4.1 The ladder, ratified

The rank ladder — the official progression, ratified 2026-12-07 22:09 EST, with meanings (Constitution §6). Daniel's note on the ruling: "Trusted" is much better than the earlier "Veteran" suggestion because "Trusted" aligns directly with the sovereignty model. The Veteran-vs-Trusted question is **fully resolved — Trusted**. "Veteran" does not appear in the rank ladder anywhere in this Constitution or this MAP.

1. **Trainee** — Learning.
2. **Apprentice** — Practicing.
3. **Certified** — Validated.
4. **Trusted** — Reliable.
5. **Elite** — Exceptional.
6. **Master** — Authority-Level Expertise.

**Trainee → Apprentice → Certified → Trusted → Elite → Master.**

**Rank is progression, NEVER a permission level.** A rank is a property of a worker — its demonstrated competence — and it is how STAR requests workers by quality, not just by capability and count. A mission request names capability, count, **and rank**: "20 Analysts, 10 Researchers, 5 Builders, 2 Strategists" becomes, when it matters, "10 Elite Researchers, 5 Certified Builders" (illustrative counts). A rank never grants a permission, never widens a scope, never authorizes an execution, and never substitutes for Daniel's approval. An Elite worker with a READ permission observes; it does not execute. A Master worker holds no OWNER_ONLY capability — OWNER_ONLY stands apart and is not a step a bot can climb to.

### 4.2 How rank is earned

- **A rank is earned, not assigned at creation.** It is derived from the worker's Experience System record (§5) — its missions, its success rate, its skill levels — and from certification (§4.3). A worker is created at Trainee unless its creation record carries a certified prior record (for example, a worker rebuilt from a retired worker's history — the history is the evidence, and the Certification Center validates it; the rank is not carried over by assertion).
- **The Certification Center validates rank.** Certification is what ties the progression ladder to proof: a worker advances a rung when the Certification Center validates its Experience System record against the rung's thresholds. The Registry holds the rank; the Memory Layer holds the experience it is derived from; the Certification Center validates it. The Registry never asserts a rank without the underlying record, and never advances a rank on a proposal, a request, or a Tribe principal's say-so alone.
- **The thresholds are open** (Constitution §22.2 item 13; OQ-R2): what moves a worker from one rung to the next — the thresholds, who certifies, and whether a rung can be lost — is defined by the Certification Center; the thresholds themselves are an open detail. Until Daniel rules them, the Registry carries the ladder with **no thresholds written in**: a rank change with no threshold to validate against is refused and the refusal recorded. No worker is promoted on an invented threshold.
- **The teaching–practice–validation trio gates advancement.** Training Academy teaches (§13: a new worker's first stop is the Academy, not the field) → Simulator practices (simulated years accumulate here) → Certification Center validates (the gate between Phase 2 and Phase 3). A worker that has not been taught cannot be certified on what it was never taught; a worker that has not practiced cannot be certified on practice it never did. The Registry records training state, simulated experience, and certification state against the worker row.

### 4.3 Promotion rules — who can promote, what evidence is required

| Rule | Content |
|---|---|
| Who proposes | The worker's Tribe principal, its supervisor, or STAR (through the Mission Engine's record). A worker never proposes its own promotion. |
| Who validates | The **Certification Center** alone validates a rank change, against the rung's thresholds and the worker's Experience System record. No other actor validates. |
| Who records | The Registry records the validated change, with the certification reference, the thresholds applied, the evidence cited, and the timestamp. The record is the certification; a rank change with no certification reference is malformed and refused. |
| What evidence is required | The Experience System record (§5): missions run with outcomes, success rate over a stated window, skill levels per skill with the missions behind them, specializations, knowledge contributions, and Years Simulated where the rung requires it. Evidence is cited by Ledger work-item id and audit reference — never by a summary claim in chat. |
| Master | **Daniel is the final authority on Master.** A promotion to Master requires Daniel's explicit approval in his own chat turn, through the approval mechanism, on top of the Certification Center's validation. The Center validates the record; Daniel grants the rank. No worker reaches Master without Daniel's tap, and no proposal, however strong the record, substitutes for it. |
| What promotion does not do | Promotion does not grant a permission, does not widen a scope, does not authorize an execution, and does not change the worker's Tribe. A promoted worker's scope is re-derived from its new rank and its mission — and scope changes narrow tighten-only; widening means revoke plus re-grant. |

### 4.4 Demotion and retirement rules

- **A rank can be lost.** A sustained fall in success rate or a failed certification moves a worker down. The demotion is validated by the Certification Center like a promotion, recorded with the same evidence shape (the missions, the rate, the failed certification), and the worker's history preserves both the higher rank and the demotion — the record is never rewritten to pretend the worker was never Elite.
- **Who demotes:** the Certification Center validates the demotion; the Tribe principal or STAR proposes it; Daniel is the final authority on a demotion from Master (a Master demoted without Daniel's decision is not demoted — the proposal waits for his ruling).
- **Demotion is not retirement and not punishment.** A demoted worker keeps its identity, its history, and its Tribe; it returns to practice (Simulator) or retraining (Academy) as the Certification Center directs, and it may earn the rung back. The Registry records the demotion as a rung change, not as a stain: the worker's record shows the full ladder history.
- **Retirement ends execution, never history** (§3.5): workers retire on completion, cancellation, timeout, security, or Daniel; history is never deleted. A retired worker's rank at retirement is frozen as a historical fact — it is not advanced after retirement, and it is not stripped by retirement.
- **No silent rank changes.** Every rank change — up or down — is a Registry change: recorded in the Work Ledger, chained into the Audit Trail (§7.5), and visible in the worker's History field. A rank that changed without a record did not change.

---

## 5. Experience System — what every worker owns

### 5.1 The six owned things (Constitution §7)

Every worker owns:

- **Experience** — what it has done and learned.
- **Skill Levels** — per skill, derived from recorded experience, not asserted.
- **Mission History** — every mission it ran, with its outcome.
- **Success Rate** — missions succeeded over missions run.
- **Specializations** — the areas it is best at.
- **Knowledge Contributions** — what it added to the platform's knowledge: records created, verified, corrected, linked.

Plus the seventh, open item below: **Years Simulated**.

The Experience System is the record the rank ladder (§4) reads and the Certification Center (§4.3) validates against. It is held by the Memory Layer (OS MAP §3.5) and it is the "give every bot memory" improvement made concrete: Task → Learn → Store Knowledge → Build Experience → Reuse Experience. A bot that has done a task before does it better the second time, and a bot that failed at a task does not repeat the failure silently. **No Experience System exists today** — no worker has a mission count, a success rate, or a specialty record.

### 5.2 How the Registry holds it

- **The Registry holds the pointers; the Memory Layer holds the record.** The worker row carries the Experience System summary (skill levels, success rate, specializations, mission count, Years Simulated) as **derived values with their derivation references** — each derived value names the Ledger work items and Memory Layer records it was computed from, and the computation date. The Registry never stores a derived value without its derivation. A skill level with no missions behind it is not a skill level; it is an assertion, and the Registry refuses it.
- **Skill levels are derived from recorded experience, not asserted** (Constitution §7). The skill vocabulary is per role: a Research Worker — Web Research, Source Evaluation, Report Generation, Documentation Analysis; a Builder Worker — UI Development, Routing, Testing, Refactoring. A skill level rises when missions using that skill succeed and falls when they fail; the Memory Layer records the missions, Performance Tracking measures them, and the Registry derives the level. The Registry never lets a worker, a Tribe principal, or a screen type a skill level into a profile.
- **Success Rate is missions succeeded over missions run, over a stated window.** The window matters: a lifetime rate and a recent rate are different numbers, and the Registry records both with their windows named. A success rate with no window is malformed. A worker with zero missions run has no success rate — UNKNOWN, not 0%, not 100%.
- **Mission History is a join, not a copy.** The worker's Mission History field is a list of Work Ledger work-item ids with their outcomes, joined live from the Ledger. The Registry does not keep a second copy of mission outcomes that could disagree with the Ledger. If the Registry's history and the Ledger disagree, the Ledger governs.
- **Knowledge Contributions carry provenance and never upgrade verification.** A contribution is a record created, verified, corrected, or linked — with the source, the verification state (UNVERIFIED until verified by the verification workflow), and the Ledger reference. A bot that creates or modifies a record must carry provenance, must not upgrade verification, and must not invent data (Capability Model §8.4). A contribution count is not a quality score: ten invented records are worse than one verified correction, and the Registry records the verification state alongside the count.

### 5.3 Example worker statistics — ILLUSTRATIVE, not measured

The Constitution's example, exactly as Daniel gave it (illustrative — not a real worker):

> Worker 448 — Research 98, Documentation 88, Protocol Analysis 95, Years Simulated 4.2, Success 97%.

**Every number in that example is illustrative, not measured.** There is no Worker 448. There are 0 workers. No worker has a skill score, a success rate, or a Years Simulated value today, and no report, screen, or MAP may present example statistics as if they were measured. When this MAP uses example numbers anywhere — worker counts, completion percentages, per-worker statistics — they are examples of the *shape* of the record, not measurements of any worker. The shape is: skill scores are per-skill numbers with the missions behind them; success is a rate over a stated window; Years Simulated is a number whose definition is open (§5.4).

### 5.4 "Years Simulated" — a new concept whose definition remains OPEN

**"Years Simulated" is a new concept — simulated years of experience: the amount of experience a worker has accumulated inside the Simulator (§13), expressed in years.** A worker that has run four simulated years of trading, research, or building carries that experience into its rank and its skill levels. It is recorded here as a new concept from Daniel's example; its exact definition is **open** (Constitution §7, §22.2 item 14; OQ-R3).

The open definition has (at least) two candidate readings, and this MAP does not choose between them:

- **Simulated time:** the simulated clock inside the Simulator — e.g. a worker that ran simulations covering four simulated years of market time, workflow time, or operations time carries 4.0 Years Simulated, regardless of how many simulation runs that took.
- **Simulated mission count:** the count of simulated missions, converted to years by a rule — e.g. a fixed number of simulated missions, or a fixed amount of simulated work, equals one simulated year.

The definition matters because it decides what counts toward rank: a worker with 4.2 Years Simulated under the time reading may have run few simulations; under the count reading, the same number means many. Until Daniel rules, the Registry carries Years Simulated as a **field with a `definition-pending` flag**, and no rank decision may cite it as evidence — a Certification Center validation that leans on an undefined number is not a validation. The Simulator (when built) must record both the simulated time and the simulated mission count for every simulation run, so that whichever definition Daniel rules, the record already holds the inputs.

### 5.5 The skill system and workforce analytics

- **The skill system (Improvement 4)** lives in the Registry: the skill vocabulary per role, the per-worker skill record, and the derivation rule (§5.2). Skills improve over time through missions, training, and simulation — and the improvement is recorded, not asserted.
- **Workforce analytics (Improvement 9)** reads the Registry, it does not live in it: Tasks Completed, Success Rate, Errors, Cost, Time, Value Produced, per bot — computed from the Work Ledger and Performance Tracking, displayed through Bot Operations. The Registry supplies the worker rows; the analytics compute over them. An analytics number with no Ledger items behind it is not an analytics number.
- **The feedback loop:** Performance Tracking measures the result of a mission; the Memory Layer stores the lesson; the Registry derives the new skill level; the Certification Center validates the new rank. A loop that skips any step — a skill level that rose without a mission, a rank that rose without a certification — is a defect, and the Registry's integrity checks (§11.2) must catch it.

---

## 6. Capability Registry — every tool, API, device, service, workflow, and intelligence source

### 6.1 The draw-from-registry-not-hard-code rule

**A Tribe, a screen, or a worker does not hard-code a provider — it draws the capability from the registry.** This is the rule the Capability Registry enforces, and it is the rule the Integration Framework (§6.6) is built on.

How a Tribe / screen / worker draws a capability from it rather than hard-coding a provider:

- The caller names the **category and the capability**, not the provider. The Capability Registry resolves the capability to a provider at call time, through the Resource/Quota Engine's routing rule (best capable → free capacity → fastest acceptable → privacy permitted → fallback → local — from the Registry MAP). The caller never holds a provider name, a provider key, or a provider URL.
- If the provider changes, the registry entry changes; the caller does not. If the provider dies or goes paid (seven providers died or went paid in 2026, per the Bot Resource Registry Map), the registry marks the entry and the router falls back — the caller never breaks silently.
- **No bot is built around a single model or a single provider.** The framework must accept models that do not exist yet ("Future Models" is Daniel's own entry), so no bot is built around a single model — several OpenRouter free models already expire in late 2026, and the framework must survive that churn.
- A capability a worker claims but the Registry does not hold is not a capability. A worker's Capabilities field (§3.1 field 6) references Capability Registry entries by id; a reference to a non-existent entry is malformed and refused.
- A capability with no permission class is not drawable (§8.1). The Permission Engine checks every capability draw — the actor must hold the permission for that capability in that domain, and the capability's own permission class must allow the verb (READ / WRITE / EXECUTE).

### 6.2 What a registry entry holds

| Field | What it holds |
|---|---|
| `capabilityId` | Unique, immutable, never reused. |
| Name and category | The capability's name and its Integration Framework category (§6.6), plus the OS's own categories for tools, devices, services, workflows, and intelligence sources. |
| What it does | The capability's function, in words, with its verbs (READ / WRITE / EXECUTE) and its limits. |
| Owner | Tool ownership (Improvement 11): every tool has an owner — e.g. Issachar Pathfinder Division → Browser Tools; Joseph Forge Division → GitHub Tools; Gad Foundation Division → Server Tools; Issachar Logos Division → Encyclopedia Tools. Ownership is recorded per Tribe and per worker within the Tribe's ownership. A bot outside the owning Tribe does not hold the tool. |
| Who uses it | The Tribes, Divisions, workers, and screens that draw it — recorded as references, updated as usage changes. |
| Permission class | From the Capability Model, via the Permission Engine (§8.1). A capability with no permission class is not drawable. |
| Ladder level | The capability's level on the 8-level ladder (§6.3) — the maturity required to use it, and the maturity it exercises. |
| Cost / quota shape | For the Resource/Quota Engine: the cost model, the quota window, the free-tier class (§6.7), and the fallback priority. Estimates are labelled estimates; measured cost is measured cost; UNKNOWN is not zero. |
| Health state | **Measured health wins over static listing.** A capability's health is a measured state (last check, last success, last failure, latency where measured) — cf. the NWS/BTC diagnosis (Constitution §22.2 items 30–31): a static listing that says "connected" while the live query reads FAILED is a defect, not a disagreement. A capability whose health has never been measured is UNKNOWN, not healthy. |
| Provenance | Where the capability came from, when it was registered, by whom, under what approval, and what it supersedes (if anything). |
| Status | `ACTIVE` / `DEPRECATED` / `RETIRED` / `SUSPENDED` (see §6.5). |
| Version | The entry's version (see §6.4). |

Examples (from Constitution §3, re-expressed in Israel Tribe + Division names):

- Map Intelligence → World Globe; Issachar (Pathfinder Division), Issachar (Logos Division), STAR.
- Browser Control → Issachar (Pathfinder Division), Joseph (Forge Division), Asher (Horizon Division).
- Code Generation → Joseph (Forge Division), STAR.

### 6.3 The 8-level capability ladder — capability maturity, never permission

The ladder is **capability maturity** — what a bot is capable of doing. It is not the permission model. The permission model (§8) is the **authority layer** — what a bot is permitted to do. A bot climbs the ladder by gaining capability, and it exercises each level only inside the permission level it has been granted. (Constitution §9; `WORKFORCE-CAPABILITY-MODEL.md` §2.)

| Level | Name | What it means |
|---|---|---|
| 1 | Observe | See and report what exists. No change. |
| 2 | Research | Gather, compare, and verify information from sources. |
| 3 | Analyze | Turn gathered information into findings, assessments, and recommendations. |
| 4 | Create | Produce new artifacts: documents, reports, plans, code drafts, designs. |
| 5 | Operate | Run systems, manage workflows, carry out approved operations. |
| 6 | Coordinate | Direct other bots, sequence work across Tribes, manage a mission end to end. |
| 7 | Automate | Turn a repeatable operation into a standing automation that runs without a fresh instruction each time. |
| 8 | Owner-Gated Execution | Perform actions with consequences that only Daniel may authorize. |

**Ladder level is capability maturity, never a permission level.** Levels 1–7 map onto the permission verbs as follows: Observe and Research are READ; Analyze is READ (it changes no data); Create is WRITE; Operate is WRITE and, where the operation has consequences, EXECUTE; Coordinate is the DELEGATE / COORDINATE actor capability; Automate is EXECUTE under a standing authorization, never a standing grant — an automation still executes only inside its granted scope, and its scope ends at mission terminal and narrows tighten-only. **A bot's ladder level never overrides its permission level:** a Level 7 bot with a READ permission observes, it does not automate. And a bot's permission level never grants it a ladder level: a READ_WRITE grant does not give a bot the skill to write good code; the skill system (§5.5) is what builds capability.

**Level 8 maps to OWNER / OWNER_ONLY.** In the Capability Model, OWNER is Daniel's sovereign control and OWNER_ONLY means Daniel only — no bot, Tribe principal, worker, screen, or session holds it. A bot that reaches Level 8 in capability does not thereby hold Level 8 authority; it may only perform an Owner-Gated Execution when Daniel authorizes that specific execution. The ladder says the bot *can* do it; the permission model says *whether* it may, and Daniel decides. Level 8 is not a capability a bot holds on its own — it is the point where capability meets Daniel's authority.

**Open (Constitution §22.2 item 15; OQ-R5):** is the 8-level ladder a property of a bot (its capability, earned through the skill system) or a grant (assigned like a permission)? This MAP treats it as capability, earned and improved over time, with the permission model as the separate authority layer — and records the question as open for Daniel to confirm or rule otherwise. The same open question applies to whether ladder level is recorded on a Work Item as a property or a grant (Ledger MAP O-W4-4's sibling). Until Daniel rules, the Registry records ladder level as a **derived capability property** with a `property-vs-grant open` flag, and no permission decision may cite a ladder level as if it were a grant.

**Automation standing authorization is likewise open** (Constitution §22.2 item 16; OQ-R6): Level 7 turns a repeatable operation into a standing automation. Does a standing automation need a fresh approval card per run, per day, or per mission — or does the mission's authorization cover its runs? The Capability Model's EXECUTE_APPROVAL assumes an approval card for the execution; this MAP does not say how often that card is required for an automation. Until Daniel rules, the Registry records every automation with its authorizing mission and its approval reference, and an automation whose authorization has expired (mission terminal reached) does not run.

### 6.4 How capabilities are registered, versioned, discovered, and retired

**Registered.** A capability is registered by an explicit registration record: who registered it (actor, session, approval), what it is (the entry fields in §6.2), which Tribe owns it, which permission class it carries, and which category it sits in. Registration requires a permission class — a capability registered with no permission class is not drawable, and the registration is incomplete until the class is set. Registration of a capability that touches money, signing, broadcasting, or fund movement is refused at registration: the Registry never holds an execution capability for financial movement, because no bot holds one. Registration is recorded in the Work Ledger and chained into the Audit Trail like any Registry change (§7.5).

**Versioned.** A capability entry is versioned: every change to an entry (owner, permission class, provider resolution, cost shape, health state, status) creates a new version of the entry and preserves the old one. The current version is the drawable one; past versions are history, never deleted. A provider change is a new version of the entry, not an edit to the caller's code — the caller names the capability, the Registry resolves the current version. A version that changes the permission class or the owner requires the same approval as a new registration; a version that changes only the health state does not.

**Discovered.** Discovery is how a worker, a Tribe, or a screen finds a capability it needs: by category, by name, by ladder level, by permission class, by owner, by health state. Discovery is a Registry query, permissioned like any read (§8.1): a worker discovers only the capabilities it is permitted to see, and discovery never reveals a provider key, a credential, or a provider URL. Discovery answers "what exists, what it does, who uses it" — the Registry's purpose in one sentence. Discovery also serves the Mission Engine's capability matching (s19 §4.2): a mission's required capabilities are matched against the Registry, and a candidate missing one required capability is eliminated, with the missing capability named.

**Retired.** A capability is retired by an explicit retirement record: who retired it, why, what supersedes it (if anything), and what happens to its current users. Retirement is not deletion: the entry, its versions, its usage history, and its retirement record are preserved. A retired capability is not drawable — a draw attempt against a retired entry is refused and the refusal recorded, with the superseding capability named where one exists. A capability whose provider died or went paid is marked `SUSPENDED` first (health state, §6.2) and retired only by decision, so that the gap between "provider died" and "capability retired" is visible and the fallback can be recorded.

### 6.5 Capability lifecycle

| Status | Meaning |
|---|---|
| `ACTIVE` | Registered, drawable, healthy or health-UNKNOWN (never claimed healthy without measurement). |
| `DEPRECATED` | Still drawable, but superseded — new registrations and new missions should use the superseding capability. The deprecation names the superseding capability and the date after which new use stops. |
| `SUSPENDED` | Not drawable. The provider is dead, paid, unreachable, or under a security hold. The suspension names the reason and the fallback. |
| `RETIRED` | Not drawable, terminal. The entry and its history are preserved; the retirement record names the superseding capability where one exists. |

A capability never moves from RETIRED back to ACTIVE. A retired capability that is needed again is re-registered as a new version with a new registration record — the history shows the retirement and the re-registration as separate events.

### 6.6 The Integration Framework lives here

The Future Integration Framework (Constitution §10.3) builds **categories**, not hard-coded providers: the category is the stable interface, the provider is interchangeable. The Capability Registry is where that framework lives inside the OS: a category is a registry category, a provider is a registry entry under it, and a Tribe/screen/worker draws the capability from the registry rather than hard-coding a provider.

The framework's categories, as Daniel specified them (`WORKFORCE-CAPABILITY-MODEL.md` §5):

- **AI APIs** — OpenAI, Microsoft AI, Anthropic, Google AI, Meta AI, Mistral, Future Models. (DeepSeek REVOKED — absent, §6.7.)
- **Development APIs** — GitHub, GitLab, Bitbucket, Netlify, Cloudflare, Vercel.
- **Productivity APIs** — Microsoft 365, Google Workspace, Notion, Slack, Discord, Trello, Asana, Jira.
- **Communication APIs** — Email, SMS, Voice, Video, Teams, Discord, Telegram, Signal.
- **Finance APIs** — owner-gated: Banking connectors, Accounting systems, Portfolio systems, Market data.
- **Crypto APIs** — owner-gated for execution: Blockchain data, Wallet intelligence, Protocol intelligence, Price feeds, Analytics.

Plus the OS's own categories for tools, devices, services, workflows, and intelligence sources (§6.2), and the capability categories (all VISION, none live): Knowledge Work, Development Work, Browser Work, Business Operations, Intelligence Operations, Media Operations.

The Framework itself is a **VISION** — the closest existing thing is the Capability Router (a 24-action closed allowlist) plus the Netlify proxy, which is a closed list of named actions, not a category-based framework. This MAP does not build the Framework; it reserves the Capability Registry as its home and states the rule the Framework must follow: **no bot is built around a single model or a single provider.** Whether the Framework starts with one category or is specified whole and built category by category is open (Constitution §22.2 item 33; OQ-R13).

**No API in any category is presented as connected or integrated.** A named API is a category member for the framework to support, not a live connection. Several named providers do have keys stored, and KEY STORED is not connected: KEY STORED → BACKEND CONFIGURED → CONNECTION TESTED → PROVIDER AVAILABLE → STAR ROUTING AUTHORIZED. No provider is past KEY STORED for STAR routing.

### 6.7 How the Registry relates to the Bot Resource Registry Map

The Bot Resource Registry Map (`BOT-RESOURCE-REGISTRY-MAP.md`, 801 lines, dated 2026-11-18 research) is the **provider/resource inventory** this Registry is broader than — the Registry holds the inventory's entries as capabilities with owners and permissions, not as a flat provider list. The relationship, stated precisely:

- **The Map is the inventory; the Registry is the operating record.** The Map inventories providers, classifies their free tiers, and records their terms as a snapshot dated 2026-11-18. The Registry takes an inventory entry and turns it into a capability: it adds an owner, a permission class, a ladder level, a cost/quota shape, a health state, a version, and a status — the things an inventory does not hold and a draw-time resolution needs.
- **The Map's figures are snapshots, not Registry facts.** Every figure in the Map is dated 2026-11-18. Free tiers die, shrink, retire, or go paid without notice. **Re-check the provider's own pricing/docs page at signup time, and re-verify the class before building on it. No provider is permanently "free".** When a Registry entry is created from a Map row, the entry records the Map row as its provenance (source, date, status OFFICIAL / UNVERIFIED) — and the entry's health and cost fields are UNKNOWN until measured, even if the Map row quotes a figure. A Map figure is not a measured Registry fact.
- **The tiered AI provider list (§1A, added 2026-12-07).** Daniel's tiers organize the LLM/provider pool: **Tier 1 — Core Frontier Models** (OpenAI, Anthropic, Gemini, xAI Grok); **Tier 2 — Strategic Additions** (Mistral, Cohere, Meta — DeepSeek excluded, REVOKED); **Tier 3 — Infrastructure Providers** (Azure OpenAI, AWS Bedrock, Google Vertex AI); **Tier 4 — Aggregators** (OpenRouter, Together AI, Fireworks AI, Groq, Cerebras Inference). Pool count after the addition: **18 named LLM providers** (12 in §1 + 6 new in §1A: OpenAI, xAI Grok, Meta, Azure OpenAI, AWS Bedrock, Google Vertex AI). The honest count of solid recurring-free does **not** change — still **Gemini, OpenRouter, Groq, Cloudflare**. Tier 1 "first to connect" is aspirational, not connected: OpenAI and Anthropic both require paid credits to actually connect, and that paid step is not authorized. Only Gemini (and, via Tier 4, OpenRouter/Groq) is usable without a paid step today. The Registry records the tiers as a **routing preference** on the provider entries (fallback priority), not as a connection claim: a Tier 1 entry with no paid credits is recorded as `NOT_PROVISIONED` / `PAID_GATED`, never as available.
- **The 18 crypto families** (§7 of the Map) are the read-side gap map for the Crypto Resource Registry: 12 families with 2+ sources; 6 thin (networks/rollups, wallet/portfolio, yield/staking, NFTs, governance, oracles/RWA/DePIN), with NO standing free source for restaking, RWA, DePIN, or GameFi/SocialFi. The Capability Registry holds the crypto capabilities that exist as entries (DexScreener, GeckoTerminal, DefiLlama, CoinGecko, Alchemy, Etherscan — read-side, observation-only) and records the thin families as **gaps** (a capability category with no ACTIVE entry), not as entries. A gap is visible in the Registry so it can be filled; a gap presented as an entry would be a lie.
- **The Resource/Quota Engine is not an OS component** — it is a Foundation/Registry-MAP system the Registry routes through. The Registry holds the cost/quota shape; the Engine does the routing. This MAP does not design the Engine; it states the interface: the Registry supplies the entries and the routing rule (best capable → free capacity → fastest acceptable → privacy permitted → fallback → local), the Engine supplies the decision. The router must track per provider: requests/min, requests/day, tokens/min, tokens/day, monthly/free credits, supported capabilities, current availability, cooldown/reset, estimated/actual cost, privacy/data terms, fallback priority (Map §1).
- **DeepSeek is REVOKED and must not be mapped or used.** DeepSeek (official API) is `REVOKED` — excluded from Tier 2 (§1A), from the Dream Stack Budget/Fallback role (§1A, role now OPEN — a replacement must be named by Daniel; do not assign one silently), and from the Provider Router v1 supported list (§1A). Do not present DeepSeek as an available provider. (Cloudflare Workers AI hosting DeepSeek weights as an open model, listed in Map §1 #5, is a separate fact about Cloudflare's model catalogue, not a DeepSeek API connection — it is not removed, and it does not make DeepSeek available.)
- **The Map's UNVERIFIED flags carry forward.** 95 UNVERIFIED flags in the original map plus 34 in §7 — verify each against official docs before any build. The Registry records the verification state of every entry it takes from the Map, and an entry whose source is UNVERIFIED is flagged as such until its provider's own docs page is read.

### 6.8 Capability categories in full (VISION — none live)

The six capability categories (`WORKFORCE-CAPABILITY-MODEL.md` §3), all VISION, none a live capability today; each is a target the workforce is built toward. The Registry holds them as categories, not as claims.

- **Knowledge Work** — write documentation, create reports, build plans, create databases, maintain encyclopedia, build instructions, generate workflows, create SOPs, organize information, design systems. The broadest category and the first the platform can reach, because the record layer already exists — but Knowledge Write does not exist in code today.
- **Development Work** — review code, write code, refactor code, create screens, build APIs, generate tests, find bugs, create documentation, map dependencies, design architecture. The Builder Tribe's capability; today it exists only as in-page executors and as Muse doing the work under Daniel's direction, not as bots inside the platform.
- **Browser Work** — open websites, search websites, monitor websites, compare websites, fill forms, upload files, download files, manage accounts, run workflows, generate screenshots, perform testing. VISION; F6, deferred, built governed-read-only first.
- **Business Operations** — manage projects, track objectives, manage roadmaps, create tasks, assign work, track milestones, generate status reports. The Operations Tribe's capability and the Mission System's subject.
- **Intelligence Operations** — research protocols, research products, research companies, monitor trends, track opportunities, track risks, build intelligence maps, maintain watchlists. Today observation-only surfaces (Money Radar, Opportunity scanner ending at PREPARED, DexScreener pair intel, DefiLlama yields reads); the vision adds continuity, which requires the Knowledge & Memory Layer and durable state.
- **Media Operations** — create documents, create presentations, create graphics, create video concepts, create marketing material, create tutorials, create infographics. VISION; a Create-level (Level 4) capability, exercised as Knowledge Write.

Device coverage (VISION, sequenced after the foundation and the Five Upgrades, in Daniel's device order — phone first, then laptop, then PC, then tablet; no purchase or build authorized) and wireless/device connectivity (Wi-Fi, Bluetooth, BLE, USB, NFC, LAN; phones, tablets, PCs, sensors, displays, speakers, IoT — permission-controlled throughout, never open access) are the farthest-out part of the vision. The Registry holds them as categories with no entries, so the gap is visible — not as entries pretending to exist.

---

## 7. Registry data model — what is stored, where, and how it is proven

### 7.1 Storage choice: server-side, Option A (Cloudflare), with the A/B fork carried openly

**The Registry's canonical store must be server-side, not IndexedDB. IndexedDB migration is owner-gated and NOT authorized.**

**Recommended: Option A — Cloudflare Workers + SQLite Durable Objects** — per the Foundation MAP §6 recommendation, which Daniel's 2026-12-07 delegation took for the foundation build (Option A per the MAP and the earlier D2/U24 rulings). The A/B fork as a standing decision remains open (Constitution §22.2 item 28; OQ-R14), and this MAP does not settle it silently: the Registry's design below is written for Option A, with the Option B equivalent named in §7.6 so the fork can be re-decided without redesigning the record.

Why Option A for the Registry, in the Foundation MAP's terms:

- **It is the shape the foundation already uses.** Repo-root `wrangler.toml` declares the `WORK_LEDGER`, `RESOURCE_STATE`, and `AUDIT_TRAIL` bindings (SQLite Durable Objects), alongside the `WORKER_JOBS` queue producer. The Registry sits beside them as a Workforce OS component, not as a new platform.
- **It costs $0 at this scale** (Workers Free: 100,000 requests/day; Durable Objects free 100k requests / 13,000 GB-s / day; D1 free 5M rows read / 100k rows written / day, 5 GB) under the free-first rule (D2: no paying before needed), with over-limit requests failing safe (refused, not billed).
- **It is server-side, durable, and cross-device by construction** — the whole point of F4: the browser is a cockpit, not the workforce's memory server. A record written on one device is readable on another — Daniel's phone first, then laptop, then PC, then tablet (his Dec 5 device order) all read the same Registry through the same Control Plane gate.
- **It is the shape U24 option (a) was written for** — one Durable Object per worker/session with SQLite state — and the D2 ruling names Cloudflare-first.

Constraints that shape the design (Foundation MAP §3): 10 ms CPU per invocation on the Free plan — long orchestration loops must be split across Durable Objects, Queues, and Workflows, not run in one request; no native child processes; browser automation cannot run inside a Worker (F6, deferred, needs an external browser service). Vendor lock-in is real (Durable Object storage API, Queues, D1 are Cloudflare-specific; leaving means rewriting the state layer).

### 7.2 Which Durable Object holds the Registry

**Two Durable Object classes, one binding each, beside the Ledger** — because the Worker Registry and the Capability Registry are separate components that reference each other (Constitution §3), not one store with two views:

| Binding (proposed) | Class (proposed) | Holds | Relation |
|---|---|---|---|
| `WORKER_REGISTRY` | `WorkerRegistry` | Worker rows (§3.1–§3.5), rank records (§4), Experience System summaries with derivation references (§5.2), supervisor chain, STAR Direct Staff rows (§3.9), Angel oversight-principal rows (§3.10), reserved Manasseh entry (§2.2) | References Work Ledger work items for mission history; references Capability Registry entries for a worker's Capabilities field |
| `CAPABILITY_REGISTRY` | `CapabilityRegistry` | Capability entries (§6.2), versions (§6.4), categories (§6.6), owner records, health states, retirement records | Referenced by worker rows (Capabilities field) and by mission records (capabilitiesRequired); resolved at call time by the Resource/Quota Engine |

Their neighbours, already declared in `wrangler.toml`:

| Binding | Class | Holds | Relation to the Registry |
|---|---|---|---|
| `WORK_LEDGER` | `WorkLedger` | Canonical Work Items (W4) | The Registry's mission history is a join against the Ledger; every Registry change is recorded as a Ledger item (§7.5) |
| `RESOURCE_STATE` | `ResourceState` | Measured availability, measured cost, quota windows per provider | The Capability Registry's cost/quota shape and health state read from here; the Registry never measures provider state itself |
| `AUDIT_TRAIL` | `AuditTrail` | Server-side append-only, hash-chained audit store (F3 server half) | Every Registry change is audit-logged here; each worker row and capability entry links into the chain (§7.5) |
| `WORKER_JOBS` (queue producer) | — | Job dispatch queue | Not a Registry store; the Mission Engine's dispatch produces jobs here, carrying only the `workId`, the `version`, and the scope reference — never a Registry row body, never a credential |

**D1 and KV only where a Durable Object is the wrong shape** (Foundation MAP §3): D1 for shared relational state that needs cross-object queries (e.g. a read replica / reporting snapshot of the Registry for Bot Operations views, if the Durable Object's per-object query cost proves too high — a build-time measurement decision, not assumed here); KV for configuration (e.g. the rank-ladder thresholds once Daniel rules them, the fallback-order table), never for worker rows or capability entries. No Registry row lives in KV: KV has no transactional guarantees the Registry's append-only history needs.

**The browser is a cockpit.** localStorage keeps at most a **read cache** of Registry rows the device has recently viewed, clearly labelled as a cache (with `fetchedAt` and freshness), never as the record. A cached copy that disagrees with the server is stale, not authoritative; the server wins, always. The cache is invalidated on write — a write through the Control Plane bumps the version, and a stale cached version is refused for further writes.

**Offline is out of scope for this MAP — stated, not assumed.** Option A is cloud-only: a closed laptop or dead connection means no Control Plane at all (Foundation MAP §5). Daniel's Dec 5 direction includes bots working "off" and "on all devices", but no on-device Registry exists today and running servers on his Galaxy A14 5G is UNVERIFIED as practical. The Registry as designed here is the cloud durable record; an offline/on-device replica is a later MAP (and a point in favour of Option B if Daniel ever re-decides the fork — see §7.6). This MAP does not promise offline behaviour it cannot deliver.

### 7.3 Keying and indexing

**Worker Registry (`WorkerRegistry` object):**

- **Primary key: `workerId`.** One worker row per `workerId`, immutable, never reused — including after retirement/cancellation. The Durable Object's SQLite storage holds one row per worker (plus its history as append-only rows — see §7.4), so a `workerId` lookup is a single-row read.
- **Secondary indexes (SQLite indexes inside the object):** `tribe`; `division`; `supervisorId`; `role`; `rank`; `status` (derived — indexed on the underlying mission/assignment state, not on a stored status value); `currentMissionId` (Work Ledger `workId`); `microWorker`; `staffKind` (`TRIBE_WORKER` / `STAR_DIRECT_STAFF` / `ANGEL_SPAWNED`); `createdAt`; `updatedAt`; `retiredAt`. Every Bot Operations view is one of these indexes plus a filter — no view needs a full scan.
- **Angel oversight principals** are held in a separate table inside the same object (`oversight_principals`, keyed by `angelId`), so a query for workers can never return an Angel and a query for Angels can never return a worker. The reserved Manasseh entry lives in a `reserved_entries` table, keyed by `reservedId`, with kind `AUXILIARY_HOUSE_CANDIDATE` and status `RESERVED`.
- **History as append-only rows, not an overwritten field.** The worker's `history` is stored as one row per event in a `worker_history` table keyed by (`workerId`, `chainPosition`), append-only by SQLite constraint (no UPDATE/DELETE on that table — enforced at the storage layer, not by application convention). The worker row carries the current state; the history table carries the proof. Rank changes, Tribe/Division changes, supervisor changes, mission assignments, retirements — every one is a history row.
- **Version / optimistic concurrency.** Every write names the `version` it read; a stale-version write is refused. This is what lets parallel sub-missions update different workers without racing, and what stops two writers overwriting the same worker row.

**Capability Registry (`CapabilityRegistry` object):**

- **Primary key: `capabilityId`.** One capability entry per `capabilityId`, immutable, never reused. Versions are rows in a `capability_versions` table keyed by (`capabilityId`, `version`); the entry row points at the current version.
- **Secondary indexes:** `category`; `ownerTribe`; `ownerDivision`; `permissionClass`; `ladderLevel`; `status` (`ACTIVE` / `DEPRECATED` / `SUSPENDED` / `RETIRED`); `providerRef` (the resolved provider for the current version — a reference, never a key or URL); `healthState`; `reconciliationPending` (the Liquidity/DEX flag, §3.4); `createdAt`; `updatedAt`.
- **History as append-only rows** in a `capability_history` table, same constraint as the worker history table: registration, versioning, deprecation, suspension, retirement — every one a history row, never an overwrite.

### 7.4 How reads and writes go through the Control Plane Worker

The intended chain, once F1/F2 land (Foundation MAP §2.1 item 3, §2.2): **STAR / app → Control Plane Worker → `WORKER_REGISTRY` / `CAPABILITY_REGISTRY` Durable Objects**. Today STAR bypasses the Control Plane entirely (`src/star-client.ts` posts directly to `/api/mti6`); the Registry build is a point at which that bypass ends for registry records — all Registry traffic passes the authenticated gate.

- **Gate first, then route.** The Control Plane entry point runs the JWT gate (U25: Google JWKS, RS256 signature, issuer/audience/expiry, short-lived tokens, revocation by expiry plus a Durable Object blocklist) before any Registry call. `CONTROL_PLANE_AUTH_ENFORCED = false` today; the Registry must not be writable while the gate is OFF — see §8.3 and the shadow/observe rule. Flipping enforcement on only after the client is proven able to pass the gate (Foundation MAP §7, F1) — flipping early bricks STAR and Transitland, per `workers/README.md`.
- **Write path (one request, one transaction):** authenticate → authorize (Permission Engine, F2 — until then, governed path only, §8.3) → validate the row/entry against the schema (§11.1) → check the version → append the history row → write the row → record the change in the Work Ledger (§7.5) → append the audit entry to `AUDIT_TRAIL` with the call envelope (§7.5) → return the new version and the new chain hash. If any step fails, the whole write fails and the failure is recorded — a half-written Registry row (state changed, history missing) must be impossible.
- **Read path:** authenticate → authorize (read scope) → read from the Registry object by key or index → return the row/entry with its provenance. Reads are logged to the Audit Trail once the F3 server half lands (today successful reads are deliberately unlogged because the 200-cap would flood — the cap must go before coverage can grow, Foundation MAP §2.3 item 3; the Registry's server store has no such cap, so read logging is a design decision for the F3 build, gated by the Q2/Q2a/Q3 rulings, §8.2).
- **No direct Durable Object access from the browser.** The browser never holds a Durable Object binding and never calls the Registry objects directly. Every Registry call goes through the Control Plane Worker, which is the command/policy/task/identity/audit authority (W1). The Netlify proxy stays for Transitland per U26, each with its own allowlist — the proxy is not a Registry path.
- **No direct-adapter bypass.** The Knowledge Layer's direct-adapter seam (workforce code calling adapters directly, bypassing the gate) is a defect F2 must close with a module boundary, not a grep (Foundation MAP §2.2 item 2). The Registry's write path has the same rule: no module writes a Registry row except through the Control Plane Worker. A direct write is refused at the storage layer (the Durable Objects accept writes only from the Control Plane Worker), not merely discouraged in a comment.

### 7.5 What is auditable — every Registry change is an F3 audit-chained entry

- **Every Registry change is an audit-chained entry.** Worker creation, merge, split, retirement, reassignment, Tribe/Division change, supervisor change, rank change, skill derivation, capability registration, versioning, deprecation, suspension, retirement, owner change, permission-class change — every one emits an audit entry with the call envelope (WHO, WHICH BOT, WHAT TASK, WHICH CAPABILITY, WHICH DATA, WHAT AUTHORITY, WHAT IT COST, WHAT RESULT) and is chained into the Audit Trail (F3). The Audit Engine is the F3 server-side half; the Registry emits what the Audit Engine requires. A Registry change with no audit entry is malformed and refused.
- **Every Registry change is recorded in the Work Ledger.** The Registry is a Workforce OS component, and its canonical store sits beside the Ledger (§7.2). A Registry change creates or updates a Work Ledger item for the change itself (the change is work, with an originating instruction, an actor, and evidence) — so routing, scheduling, escalation, and audit can all join on the Ledger for Registry changes too. The Registry never changes silently: a change with no Ledger record is not a change.
- **The worker's Audit Log field (profile field 10) is the Audit Engine's per-bot view.** It is a query over the Audit Trail filtered by the worker's id — not a second audit store. If the per-bot view and the Trail disagree, the Trail governs.
- **History is never deleted.** Retirement, cancellation, failure, demotion, and capability retirement preserve the record. The history tables (§7.3) are append-only by storage constraint; the `clearDecisionLog()` / `clearGrantEvents()` / `resetRegistry()` functions that exist today must be removed from production paths before Registry changes are entrusted to them (Mission Engine MAP §5, step 8). Approval-carrying records are retention-protected and never evicted; operational records rotate only into an archive (§7.7), never into deletion.
- **A corrected Registry row supersedes the old one; the old one is preserved, never rewritten.** The `supersedes` / `supersededBy` pattern from the Ledger applies here too: a correction is a new version with a supersedes pointer, not an edit to the old row.

### 7.6 Option B equivalent (if the fork is re-decided)

If Daniel ever rules for Option B (Node.js, Fastify, PostgreSQL, VPS), the Registry's records (§3, §6), views (§9), audit linkage (§7.5), and permissions (§8) are unchanged — only the store changes:

- **Store:** PostgreSQL, one `workers` table (primary key `workerId`, indexes as §7.3) plus an append-only `worker_history` table, and one `capabilities` table (primary key `capabilityId`) plus `capability_versions` and an append-only `capability_history` table — append-only constraints enforced at the database layer (not by application convention), plus archive partitions replacing silent rotation.
- **Gate:** the same enforced JWT gate as Fastify middleware, failing closed on every route.
- **Backups:** PostgreSQL-native backups with a rehearsed restore (§7.7).
- **Cost of the switch:** the host is a real box ($4–6/month minimum from day one; Oracle Always Free is UNVERIFIED for this project) with OS patching, firewall/SSH hardening, TLS, PostgreSQL administration, and process supervision — all with no CI and no ops runbook in the repo today. The payoff is portability and no per-request CPU caps. **The client contract stays host-agnostic** so the plane can move hosts without redesign (Foundation MAP §4).

The A/B fork is open (OQ-R14). This MAP recommends building the Registry on Option A and keeping the record host-agnostic, so a later fork decision is a store migration, not a redesign.

### 7.7 Backup and recovery expectations

- **No silent-eviction cap.** The localStorage caps (MAX_MISSIONS 100, MAX_MISSION_ASSIGNMENTS 200, audit 200, telemetry 50) do not carry over. The Registry has **no silent-eviction cap**: growth is handled by the archive tier below, and admission past any future cap is refused with the cap named — never silent eviction.
- **Archive tier, not deletion.** Operational records rotate only into an archive: retired workers, retired capabilities, and old versions move to an archive store with the same append-only constraint and the same audit linkage. An archived record is still queryable (by id, by history) — it is not gone. Approval-carrying records are retention-protected and never evicted, never archived out of reach.
- **Backup is a rehearsed restore, not a copy.** The Registry's backup expectation is: a backup that has been restored, in a test, and verified against the audit chain (§11.3). A backup that has never been restored is not a backup; it is a file. The restore test is part of verification (§11), not an afterthought: restore the Registry objects from backup, verify the chain, verify the Ledger joins, and record the test.
- **What recovery must preserve:** worker identities (never re-keyed, never reused), rank histories (never rewritten), capability versions (never collapsed), the audit chain (never re-chained from scratch — a re-chain destroys the proof), and the Ledger references (a restored Registry row that points at a Ledger work item that no longer exists is a broken join, and the restore fails verification).
- **Recovery time and point objectives are Daniel's to set.** This MAP does not invent an RTO/RPO number. Until Daniel rules them, the Registry's recovery expectation is stated as a property, not a number: recovery must restore the Registry to a verified state (chain valid, joins intact, no row lost) — and the time that takes is measured and recorded at the first restore test, then ruled on.

### 7.8 Fields the Registry must NOT carry

- **No credential, key, token value, or signing-key material.** Bots never directly own credentials; credential delegation is short-lived, scope-bound, single-purpose tokens issued server-side, revocable, never stored in the browser, never visible to the worker (Foundation MAP §2.2 item 6). The Registry may carry a token *reference* (`tokenRef`) for audit binding — never a token value.
- **No wallet address** unless Daniel provides one (Constitution §22.2 item 32: no wallet address is on record; never invent one).
- **No live-worker claim.** A worker row in ACTIVE is a record that dispatch was recorded — it is not a live-worker claim while `workerId` is null and the runtime is HOLD.
- **No measured number that was never measured.** Cost, availability, completion %, worker counts: UNKNOWN is not zero; UNMEASURED is not zero; an estimate is labelled an estimate.
- **No provider key or provider URL on a capability entry.** The caller never holds a provider name, a provider key, or a provider URL (§6.1). The Registry resolves the capability to a provider at call time through the Resource/Quota Engine; the resolution is a reference, not a credential.

---

## 8. Permissions — who can read and write the Registry

Governed by the Capability Model (4 verbs READ/WRITE/EXECUTE/OWNER; 6 levels NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY). **A permission listed here is not a grant.** No actor holds any Registry capability until F2 implements it and Daniel grants it.

### 8.1 The permission table (target — F2)

| Actor | Worker Registry READ | Worker Registry WRITE | Capability Registry READ | Capability Registry WRITE | Notes |
|---|---|---|---|---|---|
| **Daniel (owner)** | Yes — everything | Yes — everything | Yes — everything | Yes — everything | OWNER / OWNER_ONLY. The only grantor and only approver. The only actor who can approve a rank change to Master, approve a Registry migration cutover, or authorize a capability retirement that removes a live capability. |
| **STAR** | Yes — everything | Yes — create, update, route, assign (within scope) | Yes — everything | Yes — register, version (within scope) | Can Read, Write, Delegate, Propose, Route (§8.3). **STAR may propose, never grant.** STAR drafts worker records, proposes rank changes, proposes capability registrations — it never approves its own proposals, never grants a scope, never approves an owner-gated decision. STAR's bounded EXECUTE is approved, non-financial actions within scope only. |
| **Seven Angels** | Yes — read-only audit | **No** | Yes — read-only audit | **No** | Oversight is visibility, not authority to execute or grant (§3.10). Angels inspect any Tribe, worker, STAR, the OS, and the Registry; they spawn audit/investigation workers inside their oversight scope. **Angel actor kind is open (RQ5 / Constitution §22.2 item 3; OQ-R10):** no Angel actor kind exists in the router today and an Angel actor is denied as unknown-actor. Until Daniel rules, Angels hold no capability in the Capability Model — this MAP records them as read-only auditors as a *target*, not as a grant. Their workers' intervention authority is undefined until the ruling. |
| **Tribe Principals** | Yes — their Tribe's workers; read others' workers at READ where the mission requires it | Yes — their Tribe's workers, within their granted level | Yes — capabilities their Tribe owns or uses | Yes — capabilities their Tribe owns, within their granted level | Can Read, Write, Manage Workers, Execute Approved Missions (§8.3). A principal manages its own Tribe's workers — never approves its own missions, never executes financial actions, never writes another Tribe's workers except through STAR's routing decision naming them. |
| **Supervisors** | Yes — their Tribe's / section's workers | Yes — their supervised workers (status, assignment, evidence, escalation) | Yes — capabilities their supervised workers use | No (propose only) | Supervisors manage missions (§5.1). They do not approve missions, do not grant scopes, do not change rank, and do not write outside their supervised set. |
| **Workers** | Yes — their own row only; their Tribe's workers at READ where the mission requires it | Yes — their own row only, within scope (experience, mission evidence) | Yes — capabilities they are permitted to draw | **No** | Can Read, Write, Perform Assigned Tasks, Operate Within Scope (§8.3). **No worker writes the Registry outside its own row.** A worker never changes its own rank, never changes its own Tribe, never writes another worker's row, never touches `approvals` or `ownerGatedDecisions`. A worker's scope is five-part (actor, tool set, access kinds, mission/task binding, time bound), ends at mission terminal, narrows tighten-only. Any action outside scope is refused. |
| **Micro Workers** | Yes — their own row only | Yes — their own row only, within scope | Yes — the single capability of their task | **No** | Same rule as workers, narrower: single-purpose, single-task. |
| **Citizens** | No | No | No | No | Citizens (§5.4 of the Constitution) are what the workforce serves — Knowledge Records, Strategies, Assets, Protocols, Entities, Documents, Opportunities. They hold no permissions, spawn no workers, and do not appear in the Registry as actors. A Registry row may *concern* a Citizen (e.g. a worker assigned to expand a Knowledge Record); the Citizen never reads or writes the Registry. |

### 8.2 Audit reads — Q1 / Q2 / Q2a / Q3 stay open

Whether an actor may read an audit record — including whether a worker may read its own Audit Log field — is subject to the Q1/Q2/Q2a/Q3 rulings once Daniel makes them. **Q1 has no Daniel ruling. Q2 is deferred/unruled in code. Q2a remained untapped. Q3 worker recall has not been put to Daniel.** The Audit Trail spec and the Tool Router review paper are in neither the repo nor Drive (Constitution §22.2 item 22). **Until Daniel rules, self-reads stay denied per the current deferral.** This MAP does not rule them, does not grant a self-read, and does not present the Audit Log field as readable by the worker it concerns. The Registry records the Audit Log field as a field whose *read permission is pending ruling* — the field exists, the read does not.

### 8.3 Until F2 is authorized: governed path only, enforcement OFF, shadow/observe mode

F2 is NOT authorized, so the Permission Engine does not exist and no Registry permission above is enforceable today. The Registry's permission posture until F2 lands:

1. **Read/write only through the governed path.** Every Registry write goes through the Control Plane Worker (§7.4). There is no direct Durable Object write, no localStorage write that claims to be the Registry, and no chat-message write.
2. **Enforcement OFF.** The gate reports what it *would* decide (`requireControlPlaneAuth` returns `allowed: true` while unenforced, reporting only the would-be decision — the same pattern as today). A write that the target model would deny is **recorded as a would-deny** (shadow log) and still performed only if Daniel explicitly authorized that specific write in his own chat turn — it is never silently allowed on the strength of the shadow log.
3. **Shadow / observe mode.** While enforcement is OFF, the Registry (once built, after authorization) runs in observe mode: it records every write, every would-be decision, and every scope check, so that when F2 lands, the enforcement rules can be validated against real observed traffic before the flip. The flip itself needs its own Daniel ruling and the client-proven-able-to-pass-the-gate precondition (Foundation MAP §7, F1).
4. **No worker writes before the runtime.** There are no workers today (1 STAR + 12 principals + 0 workers). Worker writes to the Registry are a runtime behaviour, gated by Runtime HOLD / WF-1A-3, not by this MAP.
5. **Scope rules the Registry must be ready to enforce (from the Capability Model and W3):** a worker operates only within its assigned scope — actor, tool set, access kinds, mission/task binding, time bound. Scopes end at mission terminal and narrow tighten-only (widening means revoke plus re-grant). Any action outside scope is refused. Scopes naming a financial or media tool are refused at creation. `grantTool` forces financial-class availability to UNAVAILABLE even after a grant. Scopes and grants must be **durable** (F2 work): in-memory-only scopes evaporate on reload, and a persisted decision naming a scope id must remain enforceable after reload.

---

## 9. Interfaces — how the Registry talks to the other OS components

The Registry is not a standalone database. It is an OS component, and every interface below is a contract the build must honour. The Permission Engine (§8) and the Audit Engine (§7.5) are cross-cutting: every other interface passes through them.

| Component | What the Registry gives it | What it gives the Registry |
|---|---|---|
| **Mission Engine** (Five Upgrades #3; `MAP-MISSION-ENGINE.md`) | Workers by capability, count, and rank; the shared-pool availability answer (which workers are available, by capability, count, and rank); the supervisor chain for routing. A mission never names a worker the Registry does not hold. | Mission state back: assignments, lifecycle transitions, results, evidence. The Engine writes mission history through the Registry; it does not own worker identity. |
| **Work Ledger** (W4; `MAP-WORK-LEDGER-W4.md`) | Worker ids for assignment (`workerId`, `supervisorId`, `tribe`, `division` on the Work Item); capability ids for `capabilitiesRequired`. | The canonical work record the Registry's mission history joins against; the Ledger record for every Registry change (§7.5). If the Registry and the Ledger disagree, the Ledger governs. |
| **Permission Engine** (Five Upgrades #1; F2) | The actor record: who this actor is, what Tribe/Division/role/rank it holds, what permissions it holds. The Registry is the Permission Engine's source for "who is this actor." | The grant decision. The Registry never grants; it records grants this Engine made. A permission listed without an Engine grant is not a grant. |
| **Capability Registry ↔ Worker Registry** (this MAP, §1.1) | Worker rows reference capability entries (Capabilities field); capability entries reference the workers and Tribes that use them (Who uses it). | Each entry in one references entries in the other. Neither is a view over the other. A worker capability with no Registry entry is not a capability; a capability with no permitted user is not drawable. |
| **Audit Engine** (F3 server half) | Every Registry change, with the call envelope, for chaining (§7.5). | The per-bot Audit Log view (profile field 10) and the chain verification (§11.3). The Audit Engine's write path is not permissioned per actor: every action writes its envelope, including denials. |
| **Memory Layer** (Five Upgrades #5; W6) | Skill-level derivations, rank inputs, precedent queries ("has a worker like this done this before?"). | The Experience System record (§5): per-bot experience, skill observations, mission lessons, Years Simulated inputs. The Registry reads experience from here; it never asserts a skill without this record. |
| **Performance Tracking** | The worker rows performance is computed over; the per-bot Performance field (profile field 12). | Tasks Completed, Success Rate, Errors, Cost, Time, Value Produced, per bot — measured, never self-asserted by the worker being measured. |
| **Training Academy / Simulator / Certification Center** | Enrolment, training state, simulated experience, certification state — recorded against the worker row. | Training records, simulation results, Years Simulated (§5.4), certification validations, rank changes (§4.3). The Academy hands a trained worker to the Simulator; the Simulator never receives an untrained worker; the Center validates before Real Operations (Phase 3). |
| **Browser Manager** (Five Upgrades #4; F6, deferred) | Browser capabilities registered in the Capability Registry (Browser Control, session management, extraction) with their owners and permission classes. | Browser capability usage history, fed into the Experience System. The Browser Manager is the component that operates browser capabilities, not the Registry. |
| **Bot Operations (screen)** | The workforce display profile: identity, Tribe, Division, role, scope, permissions, skills, current mission, history, performance — read from the Registry. | Nothing but reads and owner-authorized management actions through the governed path (§8.3). Bot Operations is a view, not a second record. |
| **Resource/Quota Engine** (Foundation/Registry-MAP system, not an OS component) | Capability entries with their cost/quota shape and fallback priority (§6.7). | Routing decisions (best capable → free capacity → fastest acceptable → privacy permitted → fallback → local) and measured availability/cost, which the Registry records as health and cost state. |
| **Workforce Intelligence Engine** (§15 of the Constitution) | The worker and capability inventory its Mission Creation step (First Automatic Rule step 5) assigns from — capability matching (step 4) runs against the Capability Registry and the Worker Registry. | Mission proposals (classification, ownership, dependencies, capability/rank requirements, suggested worker count) that become Registry assignments. Authority never flows from the Intelligence Engine; its automatic assignment is never a grant. See OQ-R7. |

---

## 10. Dependencies and rollout — in order

### 10.1 Dependencies, in order

| # | Dependency | State | What the Registry needs from it |
|---|---|---|---|
| 1 | **F1 Identity** | **Built, gate OFF.** F1 identity landed (10d73f4); 40 identity tests passing; enforcement stays OFF. | Worker identity bound to F1 sessions (§3.2); the Control Plane JWT gate (U25) before any Registry call (§7.4); the client proven able to pass the gate before enforcement flips. |
| 2 | **F3 Audit Integrity Part 1** | **Built.** F3 in-page audit hash chain landed (0cfb38c); 47 chain tests passing. | The hash-chain shape the Registry's audit linkage extends server-side (§7.5); the `verifyAuditChain` statuses (VALID / LEGACY / TAMPERED) the Registry's chain verification reuses (§11.3). The server-side AuditTrail store is still NOT_CONFIGURED — the Registry's audit linkage needs the F3 server half, not just Part 1. |
| 3 | **F2 Authority** | **NOT authorized.** | **What the Registry needs from F2:** the Permission Engine as the enforcement point (§8); the six-level scale made executable (the seven-word `permissions.ts` vocabulary vs the six-level scale mapping — open, Constitution §22.2 item 26; OQ-R15); durable scopes and grants (in-memory-only scopes evaporate on reload); the Knowledge Layer direct-adapter bypass closed with a module boundary, not a grep; the Tool Router's advisory-only live path made blocking (a DENIED or REQUIRES_APPROVAL-without-scope decision must block the live call); K6 steps 3–4 brought under the full 7-step gate or ruled sufficient as they are (Constitution §22.2 item 23; OQ-R16). **Until F2 lands, the Registry records permissions; it does not enforce them** (§8.3). No Registry permission in §8.1 is a grant until F2 implements it and Daniel grants it. |
| 4 | **F4 Work Ledger (W4)** | **The hinge. Open — this MAP's prerequisite.** No canonical Work Ledger exists today. | The canonical work record the Registry's mission history joins against (§7.2, §9); the Ledger record for every Registry change (§7.5); the durable state without which a registry cannot be durable on localStorage (Constitution §3, §19 upgrade 2). **The Registry is Five Upgrades #2, after Permission Engine #1 — and both depend on the Ledger.** The Ledger comes before the Registry; the Registry does not come before the Ledger. |
| 5 | **F5 Governance housekeeping** | **Built** (e7d9eb6). | The Approval Matrix (DRAFT) risk-ordered rules (R0–R4) that the proposed Risk field (§3.1) draws its closest material from; the governance vocabulary the Registry's permission and audit records use. The matrix is a DRAFT and enforces nothing — it needs re-verification at the current head before it is relied on (Constitution §22.2 item 29). |
| 6 | **Workforce OS frame** | **MAP-phase** (`MAP-WORKFORCE-OS.md`). | The twelve-component frame this Registry plugs into; the interfaces in §9; the rule that a component unreachable through the Permission Engine and unrecordable by the Audit Engine is not part of the OS — it is a bypass. |
| 7 | **Runtime (W3) + WF-1A-3** | **HOLD, blocked by WF-1A-3.** | Worker spawning, worker execution, and worker writes to the Registry are runtime behaviours. The Registry's rows are records until the runtime exists; the Registry does not start the runtime and does not work around the HOLD. |

### 10.2 Rollout — after Work Ledger plus Permission Engine, alongside Mission Engine

The build sequence is: foundation first (F1/F3/F5 landed; **F2 as the hinge**; then **F4 canonical Work Ledger**), then the Five Upgrades in order (Constitution §19):

1. **Permission Engine (#1)** — the authority layer. F2 work, not authorized.
2. **Workforce Registry (#2) — this MAP.** The identity layer.
3. **Mission System (#3)** — the work layer, alongside this Registry (`MAP-MISSION-ENGINE.md`). The Registry and the Mission Engine are built in parallel once the Ledger exists: the Engine needs the Registry's workers to assign, and the Registry needs the Engine's missions to fill worker rows. Neither is built first in isolation — they are built together, against the Ledger, with the Ledger governing where they disagree.
4. **Browser Manager (#4)** — the reach layer. F6, deferred, built governed-read-only first.
5. **Knowledge & Memory Layer (#5)** — the memory layer. Last because it needs the other four: the Registry for bot nodes, the Mission System for mission nodes, the Browser Manager for the research feed, and the Permission Engine for who may read and write the graph.

**The Registry does not start before the Ledger.** A registry built before the canonical work record exists would have mission history with nothing to join against — the same three-stores problem the Ledger exists to end. The Registry's build order is therefore: Ledger (F4) → Permission Engine (F2, as the hinge — the Registry's permissions are recorded, not enforced, until F2 lands) → Registry + Mission Engine together → Browser Manager → Memory Layer.

**Prerequisites inside the Registry build itself, in order:** (a) reconcile the code roster to Dan (§2.2) — before any Tribe profile is filled from it; (b) trace the live call path and name the frozen `js/` generation as reference or retire it — before the Registry is built on top of a split registry (§2.1); (c) fix the Registry's schema and field list (§3.1, §6.2) with Daniel's confirmation of the proposed Risk and Costs fields (OQ-R4); (d) land the server-side store (§7.2) behind the Control Plane gate with enforcement OFF and shadow/observe mode (§8.3); (e) seed the twelve canonical Tribe design entries (§3.4) with no worker rows; (f) fill worker rows only as workers are created through missions (§3.5).

---

## 11. Verification — how the Registry is proven, not asserted

Verification is deterministic. AI "looks good" is never a PASS. Every check below is a check that can be run, with a result that can be recorded on a Work Ledger item — not a judgement call.

### 11.1 Deterministic tests

- **Schema tests.** Every worker row validates against the 12-field profile (§3.1) plus the proposed Risk/Costs fields where confirmed; every capability entry validates against §6.2. A row that fails schema validation is refused at write time, not fixed after the fact. Tests cover: required fields present; enums within their closed vocabularies (Tribe from the twelve, Division from the canonical structure, rank from the six rungs, ladder level 1–8, permission level from the six-level scale); no field holding a value its source does not support (a skill level with no missions behind it; a success rate with no window; a Years Simulated value cited as rank evidence while its definition is pending — all refused).
- **State-machine tests.** Worker lifecycle transitions (§3.5) and capability lifecycle transitions (§6.5) follow their allowlists exactly; any other transition is refused and the refusal recorded. Terminal states (RETIRED worker; RETIRED capability) have no transitions out, ever. A retired capability never returns to ACTIVE; a retired worker never returns to ACTIVE — a new worker is a new row, a re-registered capability is a new version.
- **Derivation tests.** Status is derived, never stored (§3.6): the test writes a mission state change to the Ledger and asserts the derived status changes with it, and asserts that no stored status value exists to disagree. Skill levels are derived from recorded experience (§5.2): the test feeds a mission outcome and asserts the derived level moves, and asserts that a typed-in skill level is refused. Success Rate is missions succeeded over missions run over a stated window: the test asserts the rate for a worker with zero missions is UNKNOWN, not 0% and not 100%.
- **Scope tests.** A worker write outside its assigned mission is refused; a worker write to another worker's row is refused; a worker rank change without a Certification Center reference is refused; a promotion to Master without Daniel's approval is refused; a capability draw with no permission class is refused; a capability draw against a RETIRED or SUSPENDED entry is refused with the superseding capability named; a scope naming a financial or media tool is refused at creation.
- **Routing tests.** The Capability Registry resolves a named capability to a provider at call time through the routing rule; the test asserts the caller holds no provider name, key, or URL after the draw, and asserts that changing the provider changes the entry, not the caller. The test asserts the fallback order (best capable → free capacity → fastest acceptable → privacy permitted → fallback → local) and that a skipped step records why.
- **No-measured-number tests.** Cost, availability, completion %, and worker counts are asserted UNKNOWN/UNMEASURED where nothing was measured; the test asserts that no code path presents an estimate as measured, a cache as the record, or an ACTIVE mission as a live worker.

### 11.2 Registry integrity checks

- **Identity integrity:** every `workerId` unique, immutable, never reused — including after retirement. Every worker belongs to exactly one Tribe (or `STAR_DIRECT_STAFF`); every Tribe value is one of the twelve; no worker row names Manasseh as a Tribe; the reserved Manasseh entry is the only row that names Manasseh, and it is kind `AUXILIARY_HOUSE_CANDIDATE`, status `RESERVED`.
- **Join integrity:** every worker's Mission History joins to Work Ledger work items that exist; every `capabilitiesRequired` on a mission joins to Capability Registry entries that exist; every worker Capabilities reference joins to an entry that exists and is ACTIVE or DEPRECATED (never RETIRED or SUSPENDED without a recorded fallback). A dangling reference is a defect, not a warning.
- **Rank integrity:** every rank value has a Certification Center reference behind it (except Trainee at creation, which has the creation record); every Master row has Daniel's approval reference; every rank change has a history row; no rank changed without a record.
- **Ladder/permission separation:** no worker row uses a ladder level as a permission (a Level 7 worker with READ permission is recorded as observing, not automating); no permission is recorded as a ladder level. The check asserts the two fields are stored separately and never derived from each other.
- **Liquidity/DEX integrity:** every worker, capability, and Work Item whose Division is Liquidity or DEX carries the `reconciliation-pending` flag (§3.4) until Daniel rules; the check asserts that no Liquidity entry was silently dropped and no DEX entry was silently duplicated.
- **Health integrity:** every capability entry's health state is either a measured state (with last-check timestamp) or UNKNOWN — never "healthy" by assertion. The check asserts that a static listing and a measured health reading cannot disagree silently: where they disagree, the measured reading governs and the disagreement is flagged.
- **History integrity:** the history tables are append-only by storage constraint (§7.3); the check attempts an UPDATE and a DELETE against them and asserts both are refused at the storage layer.

### 11.3 Audit-chain verification

- **Every Registry change is chained.** The check replays the Audit Trail for a Registry object and verifies the hash chain end to end (`verifyAuditChain` statuses VALID / LEGACY / TAMPERED, from F3 Part 1): every Registry change has an audit entry, every audit entry names the Work Ledger item for the change, and the chain verifies VALID. A TAMPERED result fails the build.
- **The Ledger–Registry cross-check:** every Registry change has a Work Ledger record (§7.5), and every Ledger record for a Registry change names a Registry row that exists. The check asserts the two sets match exactly — a Registry change with no Ledger record, or a Ledger record for a Registry change with no Registry row, fails verification.
- **The restore test (§7.7):** restore the Registry objects from backup, verify the chain, verify the Ledger joins, and record the test on a Work Ledger item. A backup that has never been restored is not a backup.

### 11.4 Reconciliation check — the code roster matches the Constitution (Dan, not Manasseh)

- **The check:** after the reconciliation in §2.2, the Registry's Tribe list is exactly the twelve in §3.4 (Judah, Issachar, Zebulun, Dan, Naphtali, Gad, Asher, Joseph, Benjamin, Reuben, Simeon, Levi) — no more, no fewer. A query for Manasseh returns the reserved entry, not a Tribe. Every field the code roster held for Manasseh is re-keyed to Dan in the reconciliation record, with the old key preserved as a superseded alias. No Tribe profile was filled from the code roster before the reconciliation completed — the check asserts the reconciliation record's timestamp precedes the first Tribe profile fill.
- **The check runs at build time and at every roster import.** Any future code-roster import that reintroduces Manasseh as a Tribe fails the check and is refused, with the refusal recorded — the roster cannot silently drift back to thirteen.
- **"Twelve Means Twelve."** The check asserts the count, not just the names: twelve Tribe principals, twelve seats, no thirteenth. The STAR Direct Staff are not a thirteenth Tribe (§3.9); World Engine Command is not a thirteenth Tribe (§3.4); the reserved Manasseh entry is not a thirteenth Tribe (§2.2).

### 11.5 What verification does NOT do

- Verification does not grant a permission, flip enforcement, start the runtime, or authorize a build. A green test suite is evidence for Daniel's review; it is not Daniel's approval.
- Verification does not measure what was never measured. A test that asserts a cost, a health state, or a success rate is asserting the *recording* of the measurement, not inventing the measurement.
- Verification does not run against localStorage. The Registry's canonical store is server-side (§7.1); a test that passes against a localStorage copy proves nothing about the Registry.

---

## 12. What this MAP does NOT authorize

- No Registry build. No code, no deploy, no Durable Object creation, no schema migration, no roster import. This MAP is planning only.
- No F2 Authority build. No enforcement flip. No Permission Engine. No change to `permissions.ts`.
- No Runtime start. No worker spawning. No Mission Queue auto-start. Runtime stays HOLD, blocked by WF-1A-3.
- No grant of any capability or permission to any actor. No approval card. No execution. No rank change, no promotion to Master, no capability registration.
- No main merge, no production change, no PR #1 change, no repo visibility change, no force-push, no history rewrite.
- No IndexedDB migration. IndexedDB migration is owner-gated and NOT authorized.
- No secret, credential, or key change. No new provider account. No provider signup. No API key.
- No financial execution, wallet signing, transaction submission, or movement of funds. `canExecuteTransaction()` stays false.
- No change to the code roster. The Manasseh→Dan reconciliation (§2.2) is a specified prerequisite for the build; it is not authorized by this MAP — the reconciliation itself needs Daniel's review of this MAP and his authorization before it is performed. Do not silently change the code roster in the meantime.
- No ruling on any open item in §13. Those stay open until Daniel rules on exact wording.
- No spending. No paid plan, no paid credits, no $5 OpenAI prepaid step (PAUSED, not cancelled), no Anthropic credits (the "MTI6" key holds $0.00 and expires Dec 18, 2026 — unusable until credits are added, a separate paid step, not authorized).
- No device purchase or build. Daniel's device order (phone first, then laptop, then PC, then tablet) is a sequencing direction; nothing is bought or built without his explicit say-so.
- No browser automation build (F6, deferred). No Browser Manager. No Browserbase session. No account action.

---

## 13. Open Questions

These are not settled by this MAP. They are for Daniel's ruling, on exact wording put in front of him. None is resolved silently. Items marked *(carried)* restate an open item from the Constitution or a companion MAP so the Registry's dependency on it is visible; the ruling still belongs to the source document's question.

1. **OQ-R1 — Liquidity Division vs DEX Division (carried; Constitution §4.1, §22.2 item 12).** The v1.2 final structure lists a DEX Division under Zebulun; v1.1 named a Liquidity Division. Is the DEX Division a **rename** of the Liquidity Division, or a new **umbrella** division (with Liquidity underneath it), or does the DEX Division **replace** Liquidity? Both are recorded; neither is silently dropped. Until Daniel rules, the Registry carries both names with a `reconciliation-pending` flag (§3.4).
2. **OQ-R2 — Rank thresholds (carried; Constitution §22.2 item 13).** What moves a worker from one rung to the next — the thresholds, who certifies, and whether a rung can be lost? The Certification Center defines them; the thresholds themselves are open. Until Daniel rules them, the Registry carries the ladder with no thresholds written in, and a rank change with no threshold to validate against is refused.
3. **OQ-R3 — "Years Simulated" definition (carried; Constitution §7, §22.2 item 14).** Simulated time or simulated mission count? (§5.4.) Until Daniel rules, the Registry carries Years Simulated with a `definition-pending` flag, and no rank decision may cite it as evidence.
4. **OQ-R4 — Risk and Costs as profile fields (carried; Constitution §22.2 item 20).** The 12-field bot profile does not name Risk or Costs. This MAP recommends carrying them forward (§3.1). Daniel to confirm — as profile fields, with the shapes proposed here, or not at all?
5. **OQ-R5 — Ladder level vs permission level (carried; Constitution §22.2 item 15).** Is the 8-level ladder a property of a bot (its capability, earned through the skill system) or a grant (assigned like a permission)? This MAP treats it as capability, earned and improved over time, with the permission model as the separate authority layer. Confirm, or rule that ladder level is assigned.
6. **OQ-R6 — Automation standing authorization (carried; Constitution §22.2 item 16).** Level 7 (Automate) turns a repeatable operation into a standing automation. Does a standing automation need a fresh approval card per run, per day, or per mission — or does the mission's authorization cover its runs?
7. **OQ-R7 — Workforce Intelligence Engine vs OS Mission Engine (carried; Constitution §22.2 item 4; Mission Engine MAP O-2).** Does the Intelligence Engine **drive** the OS's Mission Engine, or is the Mission Engine **part of** the Intelligence Engine? The intended division is brain vs machinery; the ruling is Daniel's. The Registry's interface to both (§9) is defined so that either ruling can be implemented without rewriting the Registry — the mission proposal is the boundary — but the build must not hard-code either answer.
8. **OQ-R8 — What starts the Mission Queue? (carried; Constitution §22.2 item 5).** The queue starts "the moment the workforce becomes operational," but what "ready" means — the trigger conditions, and who decides the workforce is operational — is undefined. The Registry fills only as workers are created through missions; until the queue's start is ruled, the Registry's first worker rows wait on the same ruling.
9. **OQ-R9 — Supervisor bound (carried; Mission Engine MAP §6.5, O-9).** A supervisor coordinates a bounded group of Workers; when the group grows past its bound, the Tribe splits it. What is the bound per supervisor — and does it differ by Tribe or Division? Until Daniel rules it, the Registry carries the bound as a named, configurable value with no default silently assumed.
10. **OQ-R10 — Angel actor kind, RQ5 (carried; Constitution §22.2 item 3).** Admit Angels as an actor kind with a ceiling, or record a ruled denial? Until Daniel rules, Angels hold no capability in the Capability Model, and their workers' intervention authority is undefined. The Registry records Angels as read-only auditors as a target, not as a grant (§3.10).
11. **OQ-R11 — Stewardship, Communications, and Health as oversight domains (carried; Constitution §22.2 items 1–2).** Where does Stewardship sit — is it Remiel's Growth / Advancement, or a separate oversight area? Are Communications (Gabriel) and Health (Raphael) now formal oversight domains? The Registry's Angel rows carry the ratified roster (§3.10); a ruling that adds or moves a domain changes those rows, and the change is recorded, not silently edited.
12. **OQ-R12 — The Automations tier (carried; Constitution §22.2 item 7).** The review's hierarchy ended with Automations (background processes) below Micro Workers. Do Automations remain a tier, or are they subsumed into Micro Workers? The Registry carries no Automations rows until Daniel rules (§3.2).
13. **OQ-R13 — Integration Framework scope; AI API roster; Finance/Crypto read access; device coverage sequencing (carried; Constitution §22.2 item 33).** Should the Framework start with one category or be specified whole and built category by category? Does Daniel want any AI provider added or removed, and free-first as a routing rule or a preference only? Should Finance and Crypto read access also be owner-gated, or is read available to bots at READ under the Permission Engine? Does he want the Mobile device leg built as part of the mobile shell work, or held until after the Five Upgrades? Is any device connectivity scoped now, or held entirely until after the Five Upgrades?
14. **OQ-R14 — A/B fork (carried; Constitution §22.2 item 28).** The Foundation Architecture MAP recommended Option A (Cloudflare Workers/Durable Objects/D1/Queues/KV) over Option B (Node/Fastify/Postgres/VPS), and Daniel's 2026-12-07 delegation took Option A for the foundation build — but the fork as a standing decision (whether Option B is ever adopted) remains open. This MAP is written for Option A with the Option B equivalent in §7.6.
15. **OQ-R15 — Vocabulary mapping (carried; Constitution §22.2 item 26).** Does the F2 build replace the seven-word permission vocabulary in `permissions.ts` with the six-level scale, or map between them? The F2 MAP must settle this; the Registry's permission fields use the six-level scale and cannot be enforced until it is settled.
16. **OQ-R16 — K6 steps 3–4 (carried; Constitution §22.2 item 23).** Steps 3–4 (mission/task store reads) use a narrower held-set ownership check, not the full 7-step gate. Is the narrower check sufficient, or must steps 3–4 be full-gate-gated? The Registry's read path (§7.4) needs the answer before its reads are enforceable.
17. **OQ-R17 — Q1 / Q2 / Q2a / Q3 (carried; Constitution §22.2 item 22).** Q1 has no Daniel ruling. Q2 is deferred/unruled in code. Q2a remained untapped. Q3 worker recall has not been put to Daniel. Until Daniel rules, self-reads of audit records stay denied (§8.2). The Audit Trail spec and the Tool Router review paper are in neither the repo nor Drive.
18. **OQ-R18 — Builder bots that build more bots (carried; Constitution §22.2 item 21).** Improvement 12 lets Joseph (Forge Division) propose a new worker (Identify Missing Capability → Design New Worker → Propose Worker → Generate Worker Profile → Add To Workforce) under Daniel's approval. Does the proposal need Daniel's tap per worker, or may a class of workers be pre-approved? The Registry records it as per-worker approval until Daniel rules.
19. **OQ-R19 — Alerts as a profile field (new in this MAP).** No Alerts field exists in the W4 field set or the task record. This MAP specifies Alerts as new design work (§3.8) — the alert shape, the sources, and the lifecycle. Daniel to confirm the field, its shape, and whether detectors (threat, health, cost monitoring) are in scope for the Registry build or a later MAP.
20. **OQ-R20 — Registry store bindings and the split-brain registry (new in this MAP).** This MAP proposes `WORKER_REGISTRY` / `WorkerRegistry` and `CAPABILITY_REGISTRY` / `CapabilityRegistry` as new Durable Object bindings beside the declared `WORK_LEDGER`, `RESOURCE_STATE`, and `AUDIT_TRAIL` (§7.2). Daniel to confirm the bindings — and, before the Registry is built on top of it, the split-brain registry (frozen `js/` generation vs parallel TypeScript catalog in `src/`) must be resolved: one live call path traced, the frozen generation named as reference or retired (§2.1).
21. **OQ-R21 — Backup RTO/RPO (new in this MAP).** This MAP states backup as a rehearsed restore with chain and join verification (§7.7) but sets no recovery-time or recovery-point number. Daniel to rule the numbers, or rule that the measured restore time from the first restore test is the number.
22. **OQ-R22 — First missions for the six unassigned supervisors (carried; Constitution §22.2 item 19).** First missions for the six unassigned supervisors (World Engine, Crypto Intelligence, Opportunity, Earnings, Communications, Strategy) and for the workers of Tribes whose first missions are defined only at Principal level. By Daniel's rule (no bot sits idle), their first missions must be assigned before those bots are created — which decides the Registry's first worker rows.
23. **OQ-R23 — Multi-step approval, R3 (carried; Constitution §22.2 item 24).** Approve the card-plus-second-confirmation rule for financial classes, github-code, device WRITE, and cloud-compute WRITE — or strike it and keep single-card approval? The Registry records approvals in the shape the F5 matrix proposes; the rule itself is Daniel's to approve or strike.
24. **OQ-R24 — DEX Command Council (carried; Constitution §22.2 item 11).** The earlier DEX Tribe Architecture paste named a Command Council. It is not adopted here. Does it stand or not? The "DEX Lead Tribe" and "Swap Tribe" names likewise appear superseded by the Division model, pending Daniel's confirmation. A Council, if it stands, is a governance body — not a Registry entry — and the Registry must not invent it a seat.

---

## 14. Sources

- `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` — the governing architecture. Ratified 2026-12-07 22:09 EST; v1.2 organizational resolutions 2026-12-07 22:34 EST. Sections cited: §1 hierarchy; §2 Angels; §3 Workforce OS (12 components; the registry question resolved; Work Ledger and Browser Manager inside the OS); §4 Tribes/Divisions (§4.1 DEX Divisions, §4.2 the Merge, §4.3 canonical structure); §5 Supervisors/Workers/Micro Workers/Citizens; §6 rank ladder; §7 Experience System; §8 Capability Model; §9 8-level ladder; §10 Intelligence Fabric; §11 World Engine; §12 Three Phases; §13 Academy/Simulator/Certification; §14 Construction Mode; §15 Workforce Intelligence Engine + First Automatic Rule + STAR Direct Staff; §16 Section → Tribe Assignment Map; §17 First Missions; §18 15 improvements; §19 Five Upgrades; §20 End-State Goal; §21 Current State; §22 Open Items; §23 what is NOT authorized.
- `MAP-WORKFORCE-OS.md` — the overarching Workforce OS MAP (2026-12-07). The frame this MAP plugs into: §2 architecture and command path; §2.4 Tribes/Divisions/Supervisors/Workers; §3.2 Worker Registry; §3.3 Capability Registry; §3.4 Permission Engine; §3.5 Memory Layer; §6 dependencies; §10 open questions.
- `MAP-WORK-LEDGER-W4.md` — the Work Ledger MAP (2026-12-07). The hinge: §2 the canonical Work Item record; §3 the server-side store (Option A, `WORK_LEDGER` Durable Object); §4 permissions; §5 Mission Control as a view; §7 audit linkage.
- `MAP-MISSION-ENGINE.md` — the Mission Engine MAP (2026-12-07). §2 brain vs machinery; §4 lifecycle; §5 First Automatic Rule; §6 routing (six-match router, fallback order, supervisor bound, Direct Staff); §9 open questions.
- `WORKFORCE-CAPABILITY-MODEL.md` — the 8-level ladder, the six capability categories, device coverage, the Integration Framework categories, the equipment lists, the Critical Rule (Daniel's vision, 2026-12-07 21:21 EST).
- `CAPABILITY-MODEL.md` — the permission model: 4 verbs READ / WRITE / EXECUTE / OWNER; 6 levels NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY; 4 write categories; domain defaults.
- `BOT-WORKFORCE-EXPANSION-REVIEW.md` — the Five Upgrades build-first order and the 15 improvements (664 lines, review/plan only, completed 2026-12-07 21:17 EST).
- `BOT-RESOURCE-REGISTRY-MAP.md` — the provider/resource inventory (801 lines, research dated 2026-11-18; §1A tiered AI provider list added 2026-12-07): 18 named LLM providers, 18 crypto families, the Resource/Quota Engine design (§15), the Dream Stack roles (§1A, Budget/Fallback role OPEN after the DeepSeek revocation).
- `FOUNDATION-ARCHITECTURE-MAP.md` — F1–F5: the Option A recommendation, the U24/U25/U26 rulings, the D2 free-first rule, the split-brain registry item (§2.5 item 4), the durable-state requirements.
- Current state: development head `03756a4` (mobile-assets push, 2026-12-07 21:15 EST); F1/F3/F5 landed; Control Plane deployed with gate OFF; F2 not authorized; Runtime HOLD, WF-1A-3 the blocker; enforcement OFF; `permissions.ts` enforces nothing; Knowledge Layer gate bypassable by direct adapter calls; Tool Router advisory only; `canExecuteTransaction()` returns false; DeepSeek REVOKED; Tanod unverified.
