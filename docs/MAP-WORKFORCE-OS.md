# MTI6 Workforce OS — Implementation MAP

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


**Date:** 2026-12-07
**Status:** MAP-phase, READ-ONLY. Planning document only. No code was written, nothing built, nothing deployed, nothing enforced, no secrets, no signups, no API keys.
**Governing source:** `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` (ratified 2026-12-07 22:09 EST; v1.2 organizational resolutions 2026-12-07 22:34 EST). Where this MAP and the Constitution disagree, the Constitution governs.
**Supporting sources:** `FOUNDATION-ARCHITECTURE-MAP.md` (F1–F5), `BOT-WORKFORCE-EXPANSION-REVIEW.md` (Five Upgrades, 15 improvements), `CAPABILITY-MODEL.md` (permission model).
**Companion MAPs (do not duplicate their detail):** `MAP-WORK-LEDGER-W4.md` (Work Ledger), `MAP-MISSION-ENGINE.md` (Mission Engine). This MAP defines the OS frame and the interfaces those two MAPs plug into; it does not re-specify their internals.
**Instruction:** MAP → REVIEW → AUTHORIZE → BUILD. This MAP proposes; Daniel disposes. No build is authorized by it.

---

## 0. Status — read this first

- **The Workforce OS and all 12 of its components are TARGETS, not built systems.** Nothing in this MAP starts a worker, spawns a Tribe, grants a permission, flips enforcement, starts the Mission Queue, or authorizes an execution or a build.
- **Current state (honest): 1 STAR + 12 principals + 0 workers.** STAR is a DEMO brain + key-gated proxy chat. No server-side runtime. The Runtime is on **HOLD**, blocked by **WF-1A-3** per Daniel's own statement of 2026-12-07.
- **F1 / F3 / F5 landed** (F1 Identity, F3 Part 1 in-page audit hash chain, F5 governance housekeeping). **F2 Authority is NOT authorized. Enforcement is OFF.** The Control Plane is deployed with its gate OFF and its auth endpoints are scaffolding-only. `permissions.ts` enforces nothing. The Knowledge Layer gate is bypassable by direct adapter calls. The Tool Router is advisory only. `canExecuteTransaction()` returns false unconditionally.
- **F2 not authorized; F4 Durable State open.** The Work Ledger (W4) does not exist — missions, assignments, and tasks live in three separate localStorage stores in one browser profile.
- **Financial execution is NOT enabled.** Approval authorizes preparation and observation only, never execution.
- **DeepSeek is REVOKED.** It is not an AI Provider option anywhere in this MAP and must not be mapped or used.
- **Tanod is NOT presented here as a running system.** It is unverified — reported only by another session, never confirmed from Muse's records. Zero occurrences in the repo.
- **All example numbers in this MAP** (worker counts, mission counts, completion percentages) are **ILLUSTRATIVE, not measured**, unless a sentence says otherwise and cites a live measurement.

---

## 1. Scope — what the Workforce OS is and is not

### 1.1 What it is

The Workforce OS is the **required architectural layer between STAR and the Tribes** (Constitution §3, ratified 2026-12-07 22:09 EST):

> Daniel → STAR → Seven Angels (Global Oversight) → **Workforce OS** → Twelve Tribes of Israel → Divisions → Supervisors → Workers → Micro Workers → Citizens.

It is the **operating system of the workforce** — the machinery that turns STAR's coordination into missions, workers, permissions, memory, training, measurement, and audit. It is the frame the **Five Upgrades** live inside (Constitution §19): each upgrade is one of its components, and the OS does not authorize any of them. Each upgrade still needs its own MAP and Daniel's review and authorization before it is built.

The Constitution Principle (§4.3) is the one-paragraph summary of the whole hierarchy, and the OS's place in it:

> "Angels oversee. STAR coordinates. Tribes govern domains. Divisions organize specialties. Supervisors manage missions. Workers perform work. Micro Workers scale work. Daniel remains sovereign."

### 1.2 Why STAR needs it

Without the OS, the chain is STAR → Tribes → Workers, and STAR is overloaded: STAR would have to run missions, track workers, enforce permissions, keep the audit, hold the memory, train workers, and measure performance, all by himself. The OS takes that load. STAR commands **through** the OS; the OS does the operating. That is the whole point of the layer: STAR coordinates, the OS operates, the Tribes govern their domains, the Divisions organize specialties, Supervisors manage missions, Workers perform work.

### 1.3 What it is not

- **Not a second STAR.** The OS does not decide strategy, set priorities, or grant authority. It executes what STAR coordinates and what Daniel authorizes. STAR may propose, never grant; the OS may enforce, never grant.
- **Not a second Operations system.** The Angels oversee the OS; the OS does not oversee the Angels. The OS never becomes a second command plane.
- **Not the World Engine.** The World Engine (§11 of the Constitution) is the Shared Brain — Platform Memory, Platform Graph, Platform Relationships, Platform Intelligence. The OS reads from and writes to the World Engine through the Memory Layer and the Workforce Intelligence Engine; it does not replace the graph.
- **Not the Control Plane.** The Control Plane (W1) is the command / policy / task / identity / audit authority. The OS is the operating machinery that runs under that authority. The Permission Engine is the OS component that makes the Control Plane's policy executable; the Audit Engine is the OS component that feeds the Control Plane's audit authority. The two are distinct layers: authority above, machinery below.
- **Not a screen.** Bot Operations is the console surface where the OS is observed and managed; Construction Mode is the dashboard where Phase 1 progress is seen. Neither is the OS. A screen that shows the OS is not the OS.
- **Not a Tribe, Division, or worker.** Tribes govern domains; the OS serves all of them equally. No Tribe owns the OS, and no Division holds its own permissions, its own registry entry, or its own seat in the hierarchy.
- **Not a build authorization.** This MAP is a plan for Daniel's review. It authorizes nothing.

### 1.4 The layer's contract, in one sentence

STAR issues a command; the OS checks it against the Permission Engine, records it in the Audit Engine, routes it through the Mission Engine and Work Ledger, assigns it through the Worker Registry, equips it from the Capability Registry, measures it in Performance Tracking, and remembers it in the Memory Layer — and if any step refuses, nothing downstream runs.

---

## 2. Architecture

### 2.1 The frame

The OS is a single operating layer with twelve components (§3 of this MAP). The components are not twelve separate systems and not twelve separate builds that happen to share a name. They are one OS: they share one identity model (F1), one permission model (the Capability Model, enforced by the Permission Engine), one audit chain (F3), one canonical work record (the Work Ledger, W4 / F4), and one memory model (W6). A component that cannot be reached through the Permission Engine and cannot be recorded by the Audit Engine is not part of the OS — it is a bypass, and bypasses are defects, not features.

### 2.2 How STAR commands through the OS

STAR is Supreme Coordinator, Chief Intelligence Officer, Chief Workforce Commander, and Chief Systems Integrator. STAR commands the OS; STAR does not command the Angels, and the Angels oversee STAR's operations as well as the OS's.

The command path is:

1. **STAR issues a command** — a mission assignment, a worker request, a routing decision, a report request. STAR's actor capabilities (Constitution §8.3): Can Read, Can Write, Can Delegate, Can Propose Actions, Can Route Actions, plus MONITOR and COORDINATE from the roster directive, and bounded EXECUTE (approved, non-financial actions within scope — never financial execution, never grants, never approves its own actions).
2. **The OS receives the command at the Mission Engine**, which decomposes it into objectives and subtasks and binds it to a Work Ledger record.
3. **The Permission Engine decides** whether the actor (STAR, a Tribe Principal, a worker, a screen, a session) may perform each step, per domain, on the six-level scale (NONE / READ / READ_WRITE / READ_WRITE_APPROVAL / EXECUTE_APPROVAL / OWNER_ONLY). A refusal stops the chain; it is recorded, not silently skipped.
4. **The Worker Registry supplies the workers** — by Tribe, capability, and rank (Trainee → Apprentice → Certified → Trusted → Elite → Master).
5. **The Capability Registry supplies the tools** — the worker draws a capability from the registry; it never hard-codes a provider.
6. **The Audit Engine records the call envelope** for every action and chains it into the Audit Trail (F3).
7. **Performance Tracking measures the result; the Memory Layer learns from it.**

STAR's Direct Staff (Scheduler, Dispatcher, Architect, Analyst, Historian, Observer, Steward, Herald — Constitution §15.4) are the named dedicated staff reporting directly to STAR. In OS terms they are STAR's own workers, recorded in the Worker Registry like any other worker, with their Tribe recorded as STAR Direct Staff, not as a thirteenth Tribe. They do not bypass the OS: the Scheduler plans through the Mission Engine, the Dispatcher assigns through the Worker Registry, the Historian reads and writes through the Memory Layer, the Herald escalates through the Audit Engine's alert path. Their direct reporting line to STAR is an organizational fact; it is not a permission and not a bypass.

### 2.3 How the Angels oversee the OS

The Seven Angels — Michael, Gabriel, Raphael, Uriel, Raguel, Sariel (Saraqael), Remiel — are the Oversight Layer (Constitution §2). They sit above the OS in the chain because they oversee it too: the OS, the Tribes, the workers, and STAR's operations are all inside their oversight.

Oversight is **visibility, not authority to execute or grant**:

- An Angel may inspect any OS component, any Tribe, any worker, and STAR. Inspection is a READ through the Permission Engine like any other read — and it is audited like any other read.
- An Angel may spawn security, protection, audit, recovery, and intervention workers inside its oversight scope. Those workers are recorded in the Worker Registry and governed by the Permission Engine like any other worker.
- An Angel may **not** issue operating commands to the OS, approve a mission, grant a permission, or execute an intervention on its own authority. Whether an Angel's workers may execute an intervention on their own or only report and recommend is part of the Angel actor-kind ruling that is still open (RQ5 — see §10, item OQ-1). **Until Daniel rules, Angels hold no capability in the Capability Model** — the F5 Approval Matrix records that no Angel actor kind exists in the router and an Angel actor is denied as unknown-actor. This MAP does not grant it.
- The Angels are not a security force and must never become a second Operations system. Security is a Tribe (Dan, Sentinel Division); oversight is the Angels.

The OS serves Angel oversight by making everything observable: every component exposes its state through the Worker Registry profile, the Work Ledger, the Audit Engine, and Performance Tracking. There is no hidden activity. An OS component that cannot be inspected is a defect, not a design choice.

### 2.4 How the OS serves the Tribes, Divisions, Supervisors, and Workers

- **Tribes govern domains.** Each of the Twelve Tribes of Israel (§4.3, canonical) governs its domain and draws workers, capabilities, missions, and memory from the OS. A Tribe can do everything; focus differs, not basic capability. A Tribe's ladder level never grants it a permission level — the Capability Model is the authority layer (§8).
- **Divisions organize specialties.** A Division is a team inside a Tribe: it has a mission area and its workers, it reports to its Tribe Principal, and it does not hold its own permissions, its own registry entry, or its own seat in the hierarchy. The OS records a worker's Division as an attribute of the worker's Registry entry, never as a separate principal. The canonical Tribe → Division structure (Constitution §4.3):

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

  **Open, carried forward, not resolved here:** the Liquidity-vs-DEX Division question. v1.1 named a Liquidity Division under Zebulun; v1.2 lists a DEX Division. Whether the DEX Division is a rename of Liquidity, an umbrella with Liquidity underneath it, or a replacement for Liquidity is unresolved (Constitution §4.1, §22.2 item 12). **Do not silently drop Liquidity.** Until Daniel rules, this MAP records Zebulun's trading Divisions as DEX, Trading, Yield, and Arbitrage per the v1.2 final structure, and notes that v1.1's Liquidity Division is the unresolved counterpart of the DEX Division. The Capability Registry (§3.3) must therefore carry both names as registered entries with a "reconciliation pending" flag, so that a capability registered under Liquidity is not lost if the ruling goes one way and not duplicated if it goes the other. See §10, item OQ-9.
- **Supervisors manage missions.** One persistent supervisor per Tribe, plus a small permanent Tribe Council resident in every section (Constitution §5.1, §16). The supervisor layer is a scaling decision: STAR → Tribe Principal → Division → Supervisor → Workers, not STAR → 100 Workers. A supervisor is a role, not a rank — the rank ladder applies to workers. A supervisor coordinates a bounded group of Workers; when the group grows past its bound, the Tribe splits it. The OS records the supervisor chain in the Worker Registry (who reports to whom) and routes mission work through the Mission Engine to the supervisor, who assigns it to workers.
- **Workers perform work.** Workers are owned by Tribes, borrowed by sections, returned to the pool (§5.2 of the Constitution): Request → Assign → Work → Return. A worker operates only within its assigned scope: actor, tool set, access kinds, mission/task binding, and time bound. Scopes end at mission terminal and narrow tighten-only. Any action outside scope is refused — by the Permission Engine, not by convention.
- **Micro Workers scale work.** Digital-only, single-purpose task agents; their count scales with workload. They are recorded in the Worker Registry like any worker, with a micro-worker flag and a single-purpose scope. The Automations tier (background processes, below Micro Workers in the review's hierarchy) is **not placed** in the Constitution — whether Automations remain a tier or are subsumed into Micro Workers is open (Constitution §22.2 item 7; see §10, item OQ-4). This MAP does not place it.
- **Citizens are what the workforce serves.** Knowledge Records, Strategies, Assets, Protocols, Entities, Documents, Opportunities (Constitution §5.4). Citizens are not bots and not actors — they do not hold permissions, do not spawn workers, and do not appear in the bot profile. The OS serves them by making the work done for them measurable: the Work Ledger records what was done, Performance Tracking measures it, the Memory Layer remembers it.

### 2.5 The OS and the shared layers

Underneath the hierarchy, two shared layers serve every screen, every Tribe, every worker (Constitution §10.4):

- **Shared Intelligence Layer:** Search, Knowledge, World Engine, Research, Builder, Opportunity, Risk, Security, Learning.
- **Shared Capability Layer:** Browser, Maps, AI Models, Development, Documents, Media, Communications, Devices, Integrations.

The Workforce OS is the operating layer that **runs** these shared layers; the World Engine is the Shared Brain they draw from and feed into. The Capability Registry (§3.3) is the OS component that holds the Shared Capability Layer's inventory; the Memory Layer (§3.5) is the OS component the Shared Intelligence Layer is queryable through. The OS does not own the World Engine — World Engine Command (Reuben + Simeon together) owns the Brain — but the OS is the machinery that lets workers read from it and write edges into it, always through the Permission Engine and always recorded by the Audit Engine.

### 2.6 The OS and the Integration Framework

The Future Integration Framework (Constitution §10.3) builds **categories**, not hard-coded providers: the category is the stable interface, the provider is interchangeable (Mapping & World; Knowledge & Search; AI Providers; Browser Automation; Development Platforms). The Capability Registry is where that framework lives inside the OS: a category is a registry category, a provider is a registry entry under it, and a Tribe/screen/worker draws the capability from the registry rather than hard-coding a provider. The Framework itself is a VISION — the closest existing thing is the Capability Router (a 24-action closed allowlist) plus the Netlify proxy, which is a closed list of named actions, not a category-based framework. This MAP does not build the Framework; it reserves the Capability Registry as its home and states the rule the Framework must follow: **no bot is built around a single model or a single provider.** DeepSeek is REVOKED and is not an option.

---

## 3. Components — the twelve, each in full

The twelve components, ratified 2026-12-07 22:09 EST (Constitution §3). Each entry states its responsibility, its inputs and outputs, and its interfaces to the other components. The Permission Engine (§3.4) and the Audit Engine (§3.10) are cross-cutting: every other component passes through them, and the interfaces below say so explicitly for each component rather than leaving it implied.

### 3.1 Mission Engine — missions, objectives, subtasks, chains, routing, scheduling, lifecycle

**Responsibility.** The Mission System (Five Upgrades #3) as an OS component. It turns a command or a discovered gap into a mission, decomposes the mission into objectives and subtasks, routes subtasks to workers, schedules the work, tracks the mission lifecycle, and rolls results back up to the mission. Mission → Objectives → Subtasks → Workers → Results. It is the component that makes teamwork and mission chains real (Improvements 6 and 7): a single task cannot be split across five workers, but a mission with subtasks can — Research → Knowledge → Builder → Testing → Security workers on the same mission together.

**Inputs.** Commands from STAR (through the OS); missions created by the Workforce Intelligence Engine (see §4); findings from Continuous Discovery; the First Mission Package (Phase 1, already assigned — the audits, maps, frameworks, and roadmaps the workforce builds first); mission requests from a section's command team (capability + count + rank, e.g. "10 Elite Researchers, 5 Certified Builders").

**Outputs.** Mission records with objectives, subtasks, assignments, state, and results; routing decisions; schedule; lifecycle transitions (on the existing `MISSION_TRANSITIONS` allowlist, extended by the Mission Engine MAP — this MAP does not redefine the allowlist); roll-up results and evidence to STAR and Daniel.

**Interfaces.**
- **Work Ledger (§3.11):** every mission, objective, and subtask joins on the canonical Work Ledger record. The Mission Engine is the writer of mission state; the Work Ledger is the record it writes to. Mission Control is a view over the Work Ledger, not a second record. **Detail lives in MAP-MISSION-ENGINE.md; this MAP does not duplicate it.**
- **Worker Registry (§3.2):** the Mission Engine asks the Registry for workers by capability, count, and rank; the Registry answers with workers whose scope and permissions allow the assignment. A mission never names a worker the Registry does not hold.
- **Permission Engine (§3.4):** every mission creation, assignment, and state transition is checked. A mission that requires a capability the requesting actor does not hold is refused at creation, not discovered at execution.
- **Audit Engine (§3.10):** every mission lifecycle event is recorded with the call envelope.
- **Memory Layer (§3.5):** completed missions write their lessons into per-bot experience and into the platform's knowledge; new missions read past missions for precedent.
- **Performance Tracking (§3.9):** mission events (task completed, task failed, time taken, cost incurred) are the raw events Performance Tracking measures.
- **Workforce Intelligence Engine (§4):** the Engine's Mission Creation step (First Automatic Rule step 5) is the Engine's output into this component — see §4 for the open Engine-vs-Mission-Engine question.
- **Browser Manager (§3.12):** a mission that needs browser work is routed to the Browser Manager; the Mission Engine never drives a browser directly.

**Current state.** The Mission System today is a ledger, not a runner: missions have state transitions on an allowlist, progress derived never stored, STAR-drafted missions PENDING until the owner confirms, owner-created missions APPROVED at creation, completion requiring evidence — and `workerId` is ALWAYS null. There is no Mission Engine. The Mission Queue (Constitution §10.5) does not start now: it starts "the moment the workforce becomes operational," and what "ready" means — the trigger conditions, and who decides — is undefined and open (§10, item OQ-2). **This MAP does not start the queue.**

### 3.2 Worker Registry — the single record of every bot

**Responsibility.** The Workforce Registry (Five Upgrades #2) as an OS component. The single record of every bot: identity, Tribe, Division, role, permissions, expertise, current mission, mission history, relationships, performance metrics. It carries the 12-field bot profile, the skill system, and the workforce analytics metrics. It is the Registry the Mission Engine asks for workers, the Permission Engine asks for an actor's permissions, and Bot Operations displays as the workforce.

**The 12-field bot profile** (Daniel's roster request, 2026-12-07 21:07 EST; Constitution §3, Expansion Review §5):

| # | Field | What it holds | Source inside the OS |
|---|---|---|---|
| 1 | Name | The bot's identity. Permanent; never deleted — on retirement, identity, assignment, actions, outputs, costs, and evidence become historical records (W3 rule). | Registry identity record |
| 2 | Tribe | The Tribe the bot belongs to — one of the Twelve Tribes of Israel. | Registry, §2.4 |
| 3 | Role | The bot's role within its Tribe, from the closed role vocabulary. Role is an assignment that can change; identity is permanent. | Registry assignment |
| 4 | Mission | Current mission (Work Ledger / Mission Engine reference), or UNASSIGNED. A bot with no mission is dormant or archived, not destroyed — but by Daniel's rule no bot is created without an immediate first mission. | Mission Engine + Work Ledger |
| 5 | Status | Derived, never stored: ACTIVE > BLOCKED > PAUSED > ASSIGNED > UNASSIGNED. Never claims a live worker unless a worker is live. | Derived from Registry + Mission Engine state |
| 6 | Capabilities | The bot's capability level from the six-level scale plus the capabilities of its role. | Capability Registry + Capability Model |
| 7 | Permissions | The bot's permissions, on the six-level scale per domain. A permission listed is not a grant until F2 implements it and Daniel grants it. | Permission Engine |
| 8 | Dependencies | What the bot depends on and what depends on it. | Work Ledger (W4 field set) |
| 9 | History | Every mission it ran, with its outcome. Never deleted. | Work Ledger + Audit Engine |
| 10 | Audit Log | The bot's own audit trail — every action with the call envelope, chained into the Audit Trail. | Audit Engine (§3.10) |
| 11 | Alerts | Alerts concerning the bot. **A gap today:** no Alerts field exists in the W4 field set or the task record; the closest material is the Angel Actor alert lifecycle (a record layer with no detectors behind it). Alerts as a profile field is new design work for the Registry MAP. | Audit Engine alert path (to be defined) |
| 12 | Performance | Tasks Completed, Success Rate, Errors, Cost, Time, Value Produced, per bot. The Performance field made measurable. | Performance Tracking (§3.9) |

**Recommended additions (carried forward, Daniel to confirm — Constitution §22.2 item 20):**
- **Risk.** No Risk field exists in the W4 field set, the Registry MAP call envelope, or the Workforce MAP task record. The closest material is the F5 Approval Matrix's risk-ordered rules (R0 no card through R4 refused outright). A bot whose risk is not visible is not observable.
- **Costs.** The Resource/Quota Engine design tracks per-provider usage plus per-bot usage and per-task cost attribution, and the call envelope carries WHAT IT COST. The W4 field set includes cost. No cost tracking runs today, because no provider call is routed through an engine.

**The skill system.** Every bot has skills, recorded per bot in the Registry, improved over time (Improvement 4). Examples from the Constitution: a Research Worker — Web Research, Source Evaluation, Report Generation, Documentation Analysis; a Builder Worker — UI Development, Routing, Testing, Refactoring. **Skill levels are derived from recorded experience, not asserted** (Constitution §7): a bot's skill level is derived from its Experience System record — its missions, its success rate, its skill levels — and from certification (§3.7). The Registry holds the skill record; the Memory Layer holds the experience it is derived from; the Certification Center validates it. The Registry never asserts a skill level without the underlying record.

**Inputs.** Worker creation / merge / split / retirement / reassignment events (all traceable to an authorized task, W3); mission assignments from the Mission Engine; permission grants from Daniel (via the Permission Engine); skill and performance records from the Memory Layer and Performance Tracking; rank changes from the Certification Center.

**Outputs.** The worker record any other component asks for: identity, Tribe, Division, role, scope, permissions, skills, current mission, history, performance. The Bot Operations display profile. The supervisor chain (who reports to whom). The shared-pool availability answer: which workers are available, by capability, count, and rank.

**Interfaces.**
- **Permission Engine:** the Registry is the Permission Engine's source for "who is this actor, what permissions does it hold." The Registry never grants; it records grants Daniel made.
- **Mission Engine:** supplies workers for assignment; receives mission state back.
- **Work Ledger:** every worker lifecycle operation (creation, merge, split, retirement, reassignment) is recorded in the Work Ledger and the Audit Trail. No lifecycle operation is silent.
- **Capability Registry:** a worker's Capabilities field references Capability Registry entries; a capability a worker claims but the Registry does not hold is not a capability.
- **Memory Layer:** the worker's Experience System record lives here; the Registry reads it to derive skill levels and rank.
- **Performance Tracking:** the worker's Performance field is fed by Performance Tracking.
- **Audit Engine:** every Registry change is audited; the worker's Audit Log field is the Audit Engine's per-bot view.
- **Training Academy / Simulator / Certification Center (§3.6–3.8):** the Registry is where a worker's training state, simulated experience, and certification state are recorded.

**Current state.** No Worker Registry exists. The 12 principals are a hard-coded roster with assignable role labels and localStorage persistence; all 12 are UNASSIGNED with role null. `getWorkersActive()` always returns count 0, state NOT_CONNECTED. The profile fields exist scattered across designs, not assembled into a profile. **Prerequisite: the Work Ledger (W4) / F4 Durable State — a registry cannot be durable on localStorage.**

**Code-roster note (Constitution §22.1 item 19, v1.2 ruling — keep Dan).** The code roster lists MANASSEH where the Twelve Tribes of Israel list DAN. Manasseh is reserved as a possible future Auxiliary House / Expansion House / Sub-Order, not dropped entirely. The code roster must be reconciled to Dan **before any Tribe profile is filled from the code roster**. Do not silently change the code roster in the meantime. The Worker Registry MAP must state how it reconciles the roster before it fills a single Tribe profile from it.

### 3.3 Capability Registry — every tool, API, device, service, workflow, and intelligence source

**Responsibility.** The Universal Capability Registry as an OS component. Every tool, API, bot, device, service, workflow, and intelligence source is registered in it: what exists, what it does, who uses it. It is the inventory the Integration Framework's categories live in, and the rule it enforces is: **a Tribe, a screen, or a worker does not hard-code a provider — it draws the capability from the registry.**

**What a registry entry holds.** The capability's name and category (the Integration Framework category: Mapping & World, Knowledge & Search, AI Providers, Browser Automation, Development Platforms — plus the OS's own categories for tools, devices, services, workflows, intelligence sources); what it does; who owns it (tool ownership, Improvement 11: every tool has an owner — e.g. Issachar Pathfinder Division → Browser Tools; Joseph Forge Division → GitHub Tools; Gad Foundation Division → Server Tools; Issachar Logos Division → Encyclopedia Tools); who uses it; its permission class (from the Capability Model); its cost/quota shape (for the Resource/Quota Engine); its health state (measured health wins over static listing — cf. the NWS/BTC diagnosis, Constitution §22.2 items 30–31); and its provenance.

**How a Tribe / screen / worker draws a capability from it rather than hard-coding a provider.** The caller names the **category and the capability**, not the provider. The Capability Registry resolves the capability to a provider at call time, through the Resource/Quota Engine's routing rule (best capable → free capacity → fastest acceptable → privacy permitted → fallback → local — from the Registry MAP). The caller never holds a provider name, a provider key, or a provider URL. If the provider changes, the registry entry changes; the caller does not. If the provider dies or goes paid (seven providers died or went paid in 2026, per the Registry MAP), the registry marks the entry and the router falls back — the caller never breaks silently. **No bot is built around a single model or a single provider.** The Bot Resource Registry Map (`BOT-RESOURCE-REGISTRY-MAP.md`, 705 lines, 18 crypto families, 12 LLM providers) is the provider/resource inventory this Registry is broader than — the Registry holds the inventory's entries as capabilities with owners and permissions, not as a flat provider list.

**Examples (from Constitution §3, re-expressed in Israel Tribe + Division names):**
- Map Intelligence → World Globe; Issachar (Pathfinder Division), Issachar (Logos Division), STAR.
- Browser Control → Issachar (Pathfinder Division), Joseph (Forge Division), Asher (Horizon Division).
- Code Generation → Joseph (Forge Division), STAR.

**Inputs.** Capability registrations (new tool, API, device, service, workflow, intelligence source); provider health measurements; ownership assignments (from the Tribe that owns the tool); permission classes (from the Capability Model via the Permission Engine).

**Outputs.** Capability resolution: "this capability, for this actor, resolves to this provider, under this permission, at this cost." The owner list for every tool. The inventory the Integration Framework categories are built from.

**Interfaces.**
- **Permission Engine:** every capability draw is checked — the actor must hold the permission for that capability in that domain, and the capability's own permission class must allow the verb (READ / WRITE / EXECUTE). A capability with no permission class is not drawable.
- **Worker Registry:** a worker's Capabilities field references entries here; tool ownership is recorded per Tribe and per worker within the Tribe's ownership.
- **Mission Engine:** a mission's subtasks name capabilities, not providers; the Mission Engine resolves them through this Registry at assignment time.
- **Audit Engine:** every capability draw is recorded with the call envelope (WHICH CAPABILITY is one of the eight fields).
- **Browser Manager:** browser capabilities (Browser Control, session management, extraction) are registered here; the Browser Manager is the component that operates them, not the registry.
- **Memory Layer:** capability usage history feeds the Experience System (which capabilities a worker has used, and how well).
- **Resource/Quota Engine (not an OS component — a Foundation/Registry-MAP system the Registry routes through):** the Registry holds the cost/quota shape; the Engine does the routing. This MAP does not design the Engine; it states the interface: the Registry supplies the entries and the routing rule, the Engine supplies the decision.

**Current state.** No Capability Registry exists. The closest thing is the Capability Router (a 24-action closed allowlist) plus the Netlify proxy — a closed list of named actions behind a stateless proxy, not a category-based registry. The split-brain registry (frozen `js/` generation vs parallel TypeScript catalog in `src/`) is an open governance item (Foundation MAP §2.5 item 4): one live call path must be traced and the frozen generation named as reference or retired before the Registry is built on top of it. **The Liquidity-vs-DEX question (§2.4) touches this Registry directly:** both names must be carried as registered entries with a reconciliation-pending flag until Daniel rules.

### 3.4 Permission Engine — the enforcement point for every other component

**Responsibility.** The Capability Model made executable (Five Upgrades #1; F2 Authority work). It decides, per actor and per domain, whether an action is NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, or OWNER_ONLY, and it refuses anything outside the actor's scope. **It is the enforcement point for every other component.** No other component enforces permissions on its own behalf; every other component asks this one, and a refusal from this Engine stops the action.

**The authority layer it enforces — the Capability Model (Constitution §8, `CAPABILITY-MODEL.md`):**

- **Four verbs, never combined:** READ (view information), WRITE (create or modify information), EXECUTE (perform actions with consequences), OWNER (Daniel's sovereign control). A grant of READ never implies WRITE. A grant of WRITE never implies EXECUTE. OWNER is not a capability a bot holds.
- **Six-level scale:** NONE → READ → READ_WRITE (without a per-use approval card) → READ_WRITE_APPROVAL (with an approval card for the write) → EXECUTE_APPROVAL (with an approval card for the execution) → OWNER_ONLY (Daniel only; no bot, Tribe principal, worker, screen, or session holds this). OWNER_ONLY stands apart — it is not a step a bot can climb to.
- **Actor capabilities:** STAR (Can Read, Can Write, Can Delegate, Can Propose Actions, Can Route Actions; MONITOR and COORDINATE; bounded EXECUTE — approved, non-financial, within scope; may propose, never grant). Tribe Principals (Can Read, Can Write, Can Manage Workers, Can Execute Approved Missions — only once approved, never approve their own missions, never execute financial actions). Workers (Can Read, Can Write, Can Perform Assigned Tasks, Operate Within Scope).
- **Write categories:** Knowledge Write (allowed broadly — create encyclopedia entries, update world models, create reports, create research notes, tag opportunities, update mission records, generate code drafts); Infrastructure Write (allowed with controls — create GitHub issues, update project boards, create documentation, update deployment metadata; launching or rolling back a deployment is EXECUTE, not WRITE); Account Write (allowed through permissions — create drafts, post updates, open support tickets, manage approved workflows; the actor must hold the permission for that account); Financial Write (RESTRICTED, prepare only — prepare trade plan, prepare bridge plan, prepare staking plan, prepare transaction package; Execute trade, Move funds, Sign transaction, Withdraw assets are never permitted to a bot, Tribe principal, or worker).
- **Per-domain splits (Daniel's, recorded exactly):** GitHub (READ: view repositories, read issues, read code; WRITE: create issue, update issue, commit documentation; EXECUTE: merge PR, trigger deployment). Netlify (READ: view deploys, read logs; WRITE: update settings, create environment entries; EXECUTE: launch deployment, rollback deployment). Encyclopedia (READ: view records; WRITE: create records, modify records; EXECUTE: publish canonical changes). Browser Automation (READ: open pages, extract content; WRITE: fill forms, enter data; EXECUTE: submit forms, trigger workflows, complete transactions) — a **target shape for F6**, not a grant.
- **Domain defaults:** Default (any domain not listed) READ; Knowledge Systems READ_WRITE; Infrastructure READ_WRITE_APPROVAL; Money Movement OWNER_ONLY. The defaults are the starting permission for a domain, not a grant.
- **Example profiles (examples, not grants):** Research Tribe (Web READ, Encyclopedia READ_WRITE, GitHub READ, Wallet NONE); Builder Tribe (GitHub READ_WRITE, Netlify READ_WRITE_APPROVAL, Deployments EXECUTE_APPROVAL); Yield Tribe — read as Zebulun's Yield Division (Market Data READ, Opportunities READ_WRITE, Wallet OWNER_ONLY). The Yield Tribe wallet entry means the Yield Division holds no wallet capability at all.

**The critical rule (Constitution §8.7):** "Bots can Read. Bots can Write. Bots can Operate. Daniel owns Authority." High-impact actions — moving money, signing transactions, deleting critical data, changing security controls, granting privileges — remain owner-gated, auditable, and reversible wherever possible. Owner-gated means the action does not happen unless Daniel authorizes that specific action, in his own chat turn, through the approval mechanism. It is not a standing permission, not a role, and not a default.

**How it governs every component (the enforcement contract):**

| Component | What the Permission Engine decides for it |
|---|---|
| Mission Engine | Whether the requesting actor may create, assign, or transition this mission in this domain. |
| Worker Registry | Whether the requesting actor may read a worker's profile, and whether a grant may be recorded for this actor at all. The Registry never grants; it records grants this Engine made. |
| Capability Registry | Whether the actor may draw this capability, for this verb, in this domain. A capability with no permission class is not drawable. |
| Memory Layer | Whether the actor may read or write this memory — per-bot experience is readable by the owning bot and by its Tribe/Supervisor chain, not by any worker; Knowledge Write carries provenance and never upgrades verification. |
| Training Academy | Whether the actor may enrol, teach, or change a curriculum. |
| Simulator | Whether the actor may run a simulation, and with what fake capital / fake accounts. Simulation is the only place a worker touches anything money-shaped, and it is fake by construction. |
| Certification Center | Whether the actor may certify, and whether a certification may move a rank. |
| Performance Tracking | Whether the actor may read another bot's performance, and whether it may write a metric. Metrics are written by the OS, never self-asserted by the worker being measured. |
| Audit Engine | Whether the actor may read an audit record — subject to the Q2/Q2a/Q3 rulings once Daniel makes them (until then self-reads stay denied per the current deferral). The Audit Engine's write path is not permissioned per actor: every action writes its envelope, including denials. |
| Work Ledger | Whether the actor may read or write this work record. The Ledger's permissions field takes its values from this Engine's six-level scale. |
| Browser Manager | Whether the session may perform this browser action on this target. A browser session receives its permissions from this model, the same as a worker or a screen — it does not arrive with its own authority. |

**Scope rules the Engine enforces (from the Capability Model and W3):** a worker operates only within its assigned scope — actor, tool set, access kinds, mission/task binding, time bound. Scopes end at mission terminal and narrow tighten-only (widening means revoke plus re-grant). Any action outside scope is refused. Scopes naming a financial or media tool are refused at creation. `grantTool` forces financial-class availability to UNAVAILABLE even after a grant. Scopes and grants must be **durable** (F2 work): in-memory-only scopes evaporate on reload, and a persisted decision naming a scope id must remain enforceable after reload.

**What the Engine must close (known gaps it inherits):** the Knowledge Layer direct-adapter bypass (workforce code calling a per-domain adapter directly bypasses the 7-step gate — enforcement by convention and grep today; F2 must close it with a module boundary, not a grep); the Tool Router's advisory-only live path (it computes and logs the decision, then the caller reads regardless — a DENIED or REQUIRES_APPROVAL-without-scope decision must block the live call, first on the knowledge-read path, then generally); K6 steps 3–4 (mission/task store reads run a narrower held-set ownership check, not the full 7-step gate — open item, §10 OQ-7); the seven-word `permissions.ts` vocabulary vs the six-level scale (mapping them is F2 work — open item, §10 OQ-8).

**Owner-gated classes (never granted by the Engine; Daniel only, per specific action, in his own chat turn):** production deploy, main merge, secrets, auth, spending, paid plans, wallet, tx signing, financial execution, destructive migrations, disabling security. The Engine's job for these classes is to **refuse and record the refusal**, not to find a path around them. Approval cards come from Daniel's own chat turn and expire after roughly 30 minutes.

**Current state.** The Permission Engine does not exist. F2 Authority is **NOT authorized**. `permissions.ts` enforces nothing (a 66-line vocabulary mirror with no decide/enforce/gate function). The Knowledge Layer 7-step gate is the only enforcer for knowledge reads, and it is bypassable. The Tool Router stays advisory. K1–K6 are registered DISABLED / UNAVAILABLE with grant null. **The Permission Engine is F2 work, and F2 is the hinge of the whole foundation (§6). Nothing in this MAP authorizes F2.**

### 3.5 Memory Layer — durable, worker-queryable memory; the Experience System; W6

**Responsibility.** The Knowledge & Memory Layer (Five Upgrades #5) as an OS component. Durable, worker-queryable memory: per-bot experience (Lessons Learned, Past Missions, Successes, Failures, Preferences, Dependencies) and the platform's knowledge. It holds the Experience System (Constitution §7) and is the layer the Knowledge Graph (§11 of the Constitution) is queryable through. It is the component that makes Improvement 1 real: Task → Learn → Store Knowledge → Build Experience → Reuse Experience. A bot that has done a task before does it better the second time, and a bot that failed at a task does not repeat the failure silently.

**The Experience System (what every worker owns):** Experience (what it has done and learned); Skill Levels (per skill, derived from recorded experience, not asserted); Mission History (every mission it ran, with its outcome); Success Rate (missions succeeded over missions run); Specializations (the areas it is best at); Knowledge Contributions (what it added to the platform's knowledge: records created, verified, corrected, linked); and Years Simulated (simulated years of experience accumulated inside the Simulator — the exact definition, simulated time vs simulated mission count, is open, §10 OQ-12).

**The W6 model — keyword now, plus vector layer.** W6 rules keyword search now and a vector layer later: exact/keyword + structured/entity + vector/semantic → fusion; the vector is retrieval, not canonical truth. The Memory Layer is built on that model: keyword retrieval is the present capability; the vector layer is the later addition that makes semantic retrieval possible; neither replaces the canonical record. The World Engine graph is the canonical truth layer; the vector layer is how a worker finds things in it. A vector hit is never presented as a verified fact, and a memory retrieved by vector search carries the same provenance and UNVERIFIED-until-verified discipline as a memory retrieved by keyword.

**Inputs.** Mission outcomes and lessons from the Mission Engine and Work Ledger; skill observations from Performance Tracking; knowledge contributions from workers (Knowledge Write, through the Permission Engine, with provenance, never upgrading verification, never inventing data); graph edges from World Engine Command's work (Bot → Mission → Entity → Protocol → Opportunity → Risk); training and simulation records from the Academy and Simulator.

**Outputs.** Worker-queryable memory: a worker asks "what do I know about this?" and gets its own experience plus the platform knowledge it is permitted to read. Skill-level derivations for the Worker Registry. Precedent for new missions ("has a mission like this been run before, and what happened?"). The knowledge the Shared Intelligence Layer draws from.

**Interfaces.**
- **Worker Registry:** the Registry reads experience from here to derive skill levels and rank; the Registry never asserts a skill without this record.
- **Mission Engine:** new missions read past missions for precedent; completed missions write lessons here.
- **Capability Registry:** capability usage history is recorded here per worker.
- **Permission Engine:** every memory read and write is checked — per-bot experience is readable by the owning bot and its chain, not by any worker; Knowledge Write is permissioned per the write categories (§3.4).
- **Audit Engine:** memory writes are audited; a memory write that changes a canonical record carries provenance and is chained.
- **Training Academy / Simulator / Certification Center:** training curricula and simulation results are stored here; certification reads the Experience System record here.
- **World Engine (outside the OS):** the Memory Layer is the queryable layer over the World Engine graph; the graph is the canonical record, the Memory Layer is how workers reach it. The graph gains the workforce as first-class nodes (Bot → Mission → Entity → Protocol → Opportunity → Risk) through World Engine Command's work — that graph work is not this component's build, but this component is its query surface.

**Current state.** No worker-queryable memory exists. Keyword search only; no vector layer; no worker-queryable memory. The only "memory" a bot has is the in-page Bot Memory record (one per completed executor run, ASSIGNMENT_OUTCOME, UNVERIFIED) and the principal-assignments history (capped at 100). A worker that completes a task forgets it. **Prerequisites: F4 Durable State and the W6 vector layer.** The Memory Layer is last of the Five Upgrades not because it is least important but because it depends on the durable state the earlier upgrades establish — a memory layer without durable state is a localStorage entry.

### 3.6 Training Academy — teaches

**Responsibility.** Teaches workers before they practice (Constitution §13). The Academy teaches the skills, the procedures, the standards, the platform's rules. A new worker's first stop is the Academy, not the field. It is one leg of the teaching–practice–validation trio (§3.6–3.8) that gates Phase 3.

**Inputs.** Curricula (per role and per skill — the skill vocabulary from the Worker Registry); platform rules (the Capability Model, the Constitutional Rule, the truth rules: UNKNOWN ≠ 0, NO_DATA ≠ 0, no synthesis, no guessing, no backfilling); new-worker enrolments from the Worker Registry.

**Outputs.** A trained worker, recorded in the Registry as having completed a curriculum; training records written to the Memory Layer; a worker that is ready for the Simulator, not yet ready for real operations.

**Interfaces.**
- **Worker Registry:** enrolment and training-state recording.
- **Simulator (§3.7):** the Academy hands a trained worker to the Simulator; the Simulator never receives an untrained worker.
- **Certification Center (§3.8):** the Academy's training record is part of what certification validates against.
- **Permission Engine:** who may enrol, teach, or change a curriculum.
- **Memory Layer:** curricula and training records are stored here.
- **Audit Engine:** enrolment and completion are audited.

**Current state.** No Training Academy exists. None is authorized to build.

### 3.7 Simulator — practices

**Responsibility.** The Simulator World / Simulator Command (Constitution §13). Workers practice Building, Testing, Research, Analysis, Opportunity Evaluation, and Workflow Execution using synthetic data and sandbox environments — Fake Money, Fake Wallets, Fake Accounts, Fake Markets, Sandbox Systems. No risk. The Simulator is where Phase 2 happens (§12.2 of the Constitution) and where Years Simulated (§3.5) is accumulated. **Simulation before real-world execution** is a kept design rule (Constitution Preamble).

**Inputs.** Trained workers from the Academy; simulation scenarios (simulated trading with fake-capital tiers $100 / $1,000 / $10,000 / $100,000 / $1,000,000, simulation only; simulated workflows — create, update, refactor, test features, deploy to sandbox — without affecting production; simulated research — source evaluation, verification, scoring, risk detection, relationship building).

**Outputs.** Simulated results, with simulated years of experience recorded in the Memory Layer; a practice record the Certification Center reads.

**Interfaces.**
- **Training Academy:** receives trained workers only.
- **Certification Center:** the Simulator's practice record is the evidence certification validates.
- **Worker Registry:** simulated experience is recorded against the worker.
- **Memory Layer:** simulation results and Years Simulated are stored here.
- **Permission Engine:** who may run a simulation, and with what fake capital. Simulation is the only place a worker touches anything money-shaped, and it is fake by construction — the Simulator never touches a real wallet, a real account, or real funds.
- **Audit Engine:** simulation runs are audited (they are actions with a cost in simulated terms, and the audit distinguishes simulated from real — demo/simulated data must stay distinguishable from live data).
- **Browser Manager:** simulated browser work, if any, runs through the Browser Manager's sandbox, never a live session.

**Current state.** No Simulator exists. The 30 in-page executors are not a simulator — they run only while the app page is open, one at a time by default, with auto-dispatch OFF and never persisted, and they are read-only evidence-based scans, not practice environments.

**Open:** section placement — is Simulator Command the Simulator (with the Academy and the Certification Center as functions inside it), or does the trio need its own section? (Constitution §22.2 item 9; §10 OQ-5.) This MAP does not settle it; it records the trio as three OS components regardless of which section they are displayed under.

### 3.8 Certification Center — validates

**Responsibility.** Validates workers before they move to Real Operations (Phase 3) and ties the rank ladder (§6 of the Constitution) to proof (Constitution §13). Certification is what ties progression to proof: a worker advances a rung when the Certification Center validates its Experience System record against the rung's thresholds. A worker can also lose a rung on a failed certification. The Center is the gate between Phase 2 and Phase 3.

**The rank ladder it validates (ratified, Constitution §6):** Trainee (Learning) → Apprentice (Practicing) → Certified (Validated) → Trusted (Reliable) → Elite (Exceptional) → Master (Authority-Level Expertise). "Trusted" is the 4th rank — "Veteran" does not appear in the ladder anywhere. A rank is earned, not assigned at creation: it is derived from the worker's Experience System record and from certification. A rank can be lost: a sustained fall in success rate or a failed certification moves it down.

**Inputs.** A worker's Experience System record (from the Memory Layer); its Simulator practice record; its training record (from the Academy); the rung thresholds (see open item below).

**Outputs.** A certification verdict (pass / fail / rung movement); the rank recorded in the Worker Registry; the gate decision for Phase 3 (may this worker touch real operations, and at what rung).

**Interfaces.**
- **Worker Registry:** writes the rank; reads the worker's identity, Tribe, role, and mission history.
- **Memory Layer:** reads the Experience System record it validates against.
- **Training Academy / Simulator:** reads their records as evidence.
- **Permission Engine:** who may certify; a certification is never self-issued — a worker never certifies itself, and a Tribe never certifies its own workers without the Center's independent validation.
- **Audit Engine:** every certification verdict is audited, with the evidence it was based on.
- **Mission Engine:** a worker that has not been certified for a rung is not assigned missions requiring that rung.

**Open:** the thresholds themselves — what moves a worker from one rung to the next, who certifies, and whether a rung can be lost (Constitution §22.2 item 13; §10 OQ-11). The Certification Center defines them; the thresholds are an open detail this MAP does not invent. **Also open:** whether the 8-level ladder (§9 of the Constitution) is a property of a bot (capability, earned through the skill system) or a grant (assigned like a permission). This MAP follows the Constitution's treatment — ladder level is capability, earned and improved over time, with the permission model as the separate authority layer — and records the confirmation as Daniel's (§10 OQ-10). **A bot's ladder level never grants it a permission level, and a permission level never grants it a ladder level.**

**Current state.** No Certification Center exists. No rank exists on any worker — there are no workers.

### 3.9 Performance Tracking — workforce analytics

**Responsibility.** Workforce analytics (Improvement 9; formerly "Performance System," renamed in the ratification). Tasks Completed, Success Rate, Errors, Cost, Time, Value Produced, per bot. This is the Performance field of the bot profile made measurable, and the feedback loop for the skill system — a bot's skill level is derived from its recorded performance, not asserted.

**Inputs.** Mission events from the Mission Engine (task completed, task failed, time taken, cost incurred); capability-draw records from the Capability Registry; audit records from the Audit Engine (as the event source, not as the metric store).

**Outputs.** Per-bot metrics (the six measures above); per-Tribe and per-Division roll-ups; per-mission roll-ups; the Performance field of the 12-field profile; the evidence the Certification Center reads for rank movement; the signal for supervisor splitting (a group growing past its bound) and for Continuous Discovery (a pattern of failures is a finding, not just a metric).

**Interfaces.**
- **Mission Engine / Work Ledger:** the event source. A metric without a Work Ledger event behind it is not a metric — it is an assertion.
- **Worker Registry:** writes the Performance field; reads the worker's identity and mission history.
- **Memory Layer:** performance feeds skill-level derivation and the Experience System.
- **Capability Registry:** cost attribution per capability draw; per-bot cost attribution for the Resource/Quota Engine.
- **Permission Engine:** who may read another bot's performance; metrics are written by the OS, never self-asserted by the worker being measured.
- **Audit Engine:** metric disputes are resolved against the audit chain, not against the metric store.
- **Construction Mode (outside the OS):** the dashboard reads Performance Tracking for "what is being built right now, who is building it" — it does not write metrics.

**Truth discipline.** UNKNOWN is not zero. A bot with no completed tasks has NO DATA for success rate, not 0%. A cost that is UNKNOWN is never silently zero. Telemetry windows are labelled honestly ("last 50 runs" where the cap is 50) and archived rather than dropped when the cap is replaced by the F3 archive tier.

**Current state.** Nothing. The Bot Operations Performance tab exists as a surface but has no live data — because no bot has completed a task.

### 3.10 Audit Engine — every action recorded with the call envelope, chained into the Audit Trail

**Responsibility.** Every action recorded with the call envelope and chained into the Audit Trail (F3 server-side half). **A worker that cannot be audited cannot run.** The Audit Engine is the OS component that makes the Constitutional Rule and the owner-gated classes enforceable after the fact: if it happened, it is recorded; if it is not recorded, it did not happen through the OS.

**The call envelope (Constitution §3, Expansion Review §4) — all eight fields, every action, no exceptions:**

1. **WHO** — the actor (Daniel, STAR, Angel, Tribe Principal, worker, screen, session — with the actor kind and identity bound to the F1 session/token, not a self-asserted string).
2. **WHICH BOT** — the bot that acted (Registry identity; null only where no bot acted, and the null must be explicit, not omitted).
3. **WHAT TASK** — the task / mission / Work Ledger record the action belongs to.
4. **WHICH CAPABILITY** — the capability drawn (Capability Registry entry).
5. **WHICH DATA** — the data touched (domain, record, and — for knowledge reads — the record's provenance; secret-shaped fields are refused recursively, never returned).
6. **WHAT AUTHORITY** — the permission level and scope that authorized the action (six-level scale + five-part scope id + approval ref where an approval card authorized it).
7. **WHAT IT COST** — the cost incurred (provider cost, quota consumed, time; UNKNOWN where the cost is not measurable, never silently zero).
8. **WHAT RESULT** — the outcome (success, failure, denial, with reason; a denial is recorded with the same completeness as a success — denials are existence-neutral: actor + domain + axis, never the record).

**Chaining into the Audit Trail (F3).** Records are linked to their predecessors with a hash chain (F3 Part 1, in-page SHA-256 chain, already landed), so rewriting history is detectable; the store is append-only by enforcement, not by module convention. The server-side AuditTrail store is the F3 server half: the Durable Object in `workers/control-plane.ts` today returns 503 NOT_CONFIGURED. The Audit Engine is the OS component that writes to that store once it exists; until then it writes to the in-page chain and says so. **The Audit Engine needs the F3 server-side AuditTrail store** — an in-page hash chain cannot record work that runs while the page is closed.

**Coverage the Engine must close (gaps it inherits, stated as requirements, not as present facts):**
- Successful reads are deliberately never logged today (a read log would flood the 200-cap). The cap must go before coverage can grow: the F3 archive tier replaces silent rotation, approval evidence is never evicted, and the bot-browser log (a separate 100-cap silo that never calls `recordAuditEvent`) is merged into the trail.
- The erasable-log functions (`clearDecisionLog()`, `clearGrantEvents()`, `resetRegistry()`) are removed from production paths.
- Session/device attribution is added to every record (today there is none).
- Timestamp formats are unified across stores (millisecond epoch vs ISO today).
- A URL/page target kind and a browser-action vocabulary are added when browser work is designed (not in this MAP — F6).
- Self-reads stay denied per the current deferral until Q2/Q2a/Q3 are ruled (§10 OQ-6). The Audit Engine's READ path for audit records does not override the Q2 deferral.
- The existing record shape is kept: structured actor (6 kinds), target (10 kinds), closed action vocabulary (30 actions, corrected from 36 on 2026-12-07), result, reason, `AuditApproval` (approvedBy 'owner' only, scope/reason/channel/ref), gate type, retention, `supersedes`. Financial kinds are reserved and unused.

**Inputs.** Action events from every other OS component (including denials — a refused action is an audited action); approval records (with scope, reason, channel, ref); grant and decision history (append-only).

**Outputs.** The chained Audit Trail; the per-bot Audit Log field of the 12-field profile; the evidence base for Performance Tracking disputes, Certification Center verdicts, Angel oversight, and Daniel's review; alert lifecycle records (DETECTED → VERIFYING → CONFIRMED → ACTIVE → MITIGATING → RESOLVED → POST_INCIDENT_REVIEW) where an alert exists — noting that today no detectors exist behind the alert surface, so an alert exists only because the owner recorded it.

**Interfaces.**
- **Permission Engine:** the Audit Engine's READ path is permissioned (subject to Q2/Q2a/Q3); its WRITE path is not permissioned per actor — every action writes its envelope, including denials. The two engines are peers: the Permission Engine decides before the action, the Audit Engine records after it (and records the refusal when the Permission Engine says no).
- **Work Ledger:** audit records join to Work Ledger records on the work ID; the Ledger is the record, the Trail is the proof.
- **Worker Registry:** supplies the per-bot Audit Log view.
- **Browser Manager:** every browser action is recorded with the call envelope; session recording covers what pages were visited, what was submitted, and what was returned. A browser worker that cannot be audited cannot run.
- **Control Plane (outside the OS):** the Audit Engine feeds the Control Plane's audit authority (W1). The Control Plane does not write audit records on the Engine's behalf.

**Current state.** The Audit Trail is an in-page hash chain with only 11 `recordAuditEvent` call sites in 4 files, no server-side store, no successful-read logging. The Audit Engine as an OS component does not exist.

### 3.11 Work Ledger — the canonical task/work record (W4)

**Responsibility.** The canonical task/work record (W4). The single record missions, assignments, and tasks join on. The OS component the Registry and the Mission Engine are built on — **the Registry and the Mission Engine cannot be durable until the Work Ledger exists** (Constitution §3). Mission Control is a view over it; existing task systems are migrated or bridged, not destroyed.

**What it holds (W4 ruled field set, 2026-11-18):** work ID, parent work ID, Daniel's originating instruction, STAR interpretation, Tribe, worker(s), status, dependencies, artifacts, evidence, branch, test/security results, provenance, cost, approval status — plus the permissions field, whose values come from the Capability Model's six-level scale.

**Interfaces (summary — detail in MAP-WORK-LEDGER-W4.md).** The Mission Engine writes mission state to it; the Worker Registry joins worker lifecycle operations to it; the Permission Engine reads its permissions field; the Audit Engine joins audit records to it on the work ID; Performance Tracking reads its events; the Memory Layer reads its completed missions for lessons. **This MAP does not re-specify the Ledger's schema, lifecycle, or migration plan — that is MAP-WORK-LEDGER-W4.md's job, and the two MAPs must stay consistent on the field set, the permissions field's values, and the join keys.**

**Current state.** Missing. The sole trace is `src/quota-config.ts:118` ("P2 follow-on, deferred, not done"). No `WorkLedger` / `work-ledger` module exists anywhere in `src/`, `js/`, or `docs/`. **Prerequisite: F4 Durable State.** The top finding synthesized across the First Mission Package is that the Work Ledger is the single most urgent build — it is missing, so routing, scheduling, escalation, and audit all need one record to join on, and there is none.

### 3.12 Browser Manager — website control and automation (inside the OS, F6, deferred)

**Responsibility.** Website control and automation (Five Upgrades #4; F6 work, deferred, built governed-read-only first). The Browser Manager sits **INSIDE the Workforce OS** (ratified 2026-12-07 22:09 EST — the placement question is resolved). It is the component through which — and only through which — any browser work happens. No browser worker operates outside it, and no browser worker exists until it is built.

**What it governs.** The session lifecycle (how a browser session is created, bounded, and terminated); scope enforcement (what a session is allowed to touch — the scope shape names a target site, which no scope shape does today); the permission vocabulary (the Capability Model's Browser Automation split, made executable: READ open pages / extract content; WRITE fill forms / enter data; EXECUTE submit forms / trigger workflows / complete transactions); and audit recording (every browser action with the call envelope, §3.10).

**The five browser worker types it governs** (Expansion Review §4; the Monitoring Browser Worker from the 21:01 directive is replaced by the Infrastructure Browser Worker in the 21:07 roster request): Research Browser Workers (READ — open pages, extract content; gather, do not change, do not submit); Builder Browser Workers (WRITE — fill forms, enter data; build and test through the browser; change state only inside an approved scope and only through the Permission Engine); Security Browser Workers (observe and flag; do not disable, repair, or change security controls on their own — disabling a security control is owner-gated); Opportunity Browser Workers (observe and record; feed the Opportunity pipeline, which ends at PREPARED and never EXECUTED; do not trade, move funds, or sign anything); Infrastructure Browser Workers (read status, update configuration inside an approved scope, report; do not deploy, roll back, or change a credential on their own — deployment is EXECUTE and stays approval-gated).

**Provider choice (not decided here).** Browserbase vs Playwright vs self-hosted remote browser — decided after the Browser Manager MAP, on verified pricing and verified fit, not before (Constitution §22.2 item 27; §10 OQ-13). Playwright needs a Node runtime with a browser binary and cannot run inside a Cloudflare Worker or the static PWA; Browserbase fits the Cloudflare model (the Worker calls its HTTP API) but is a hosted paid service whose free-tier limits must be verified at signup time, and session data passes through a provider; a self-hosted remote browser keeps the session on infrastructure Daniel controls but is a new attack surface to operate. The Oracle VPS question (a self-hosted remote browser on an existing Oracle VPS) is open and needs Daniel's ruling before any host is chosen. **Do not create a new Oracle account.** A browser session receives its permissions from the Capability Model, the same as a worker or a screen — it does not arrive with its own authority.

**Interfaces.**
- **Permission Engine:** every browser action is checked; EXECUTE is EXECUTE_APPROVAL (a per-use approval card). The F5 Approval Matrix's current refusal of browser operation outright must be revised by an F2 ruling before any browser worker runs — the refusal is the safe default, and lifting it is a decision, not a side effect of building the manager.
- **Audit Engine:** every browser action with the call envelope; session recording covers pages visited, what was submitted, what was returned. The Audit Trail's current gap — no successful-read logging — must be closed for browser work, because a browser worker's reads are its primary action and an unlogged read is an unauditable read. The server-side AuditTrail store must exist before a browser worker runs.
- **Mission Engine:** browser work arrives as mission subtasks; the Mission Engine never drives a browser directly.
- **Capability Registry:** browser capabilities are registered here; the Manager operates them.
- **Worker Registry:** browser workers are recorded here like any worker, with their browser scope.
- **Memory Layer:** browser findings are written here as knowledge, with provenance.

**Account Operations limits (Daniel's sign-in permission, 2026-12-07 21:04 EST, inherited by every browser worker):** Muse may use his account identity (Google/GitHub email and saved logins/sessions) to sign in to services and do authorized work. The limits, not overridden: no sensitive personal identifiers (date of birth, SSN, government ID numbers, ID images) to bypass identity verification or impersonate him; no passwords/keys/tokens in chat (Secure Vault only); no money movement, transaction signing, or financial execution; no changes to account security settings (2SV, passwords) and no new accounts/credentials without specific authorization; a push still requires Daniel's tap on the approval card. Browser workers that perform Account Operations operate through saved sessions and explicit authorization, never by collecting credentials or bypassing identity checks.

**Current state.** Nothing. Zero Playwright / Browserbase / Puppeteer / Selenium hits in the repo. No NAVIGATE / CLICK / TYPE vocabulary, no scope shape naming a target site. The "bot browser" (`src/bot-browser.ts`) opens a GitHub page in a new tab FOR THE OWNER to perform and verify — it never acts inside a browser itself. **Browser Manager is last in the rollout order (§7) and governed-read-only first.**

---

## 4. How the Workforce Intelligence Engine drives the OS (brain vs machinery)

### 4.1 The Engine

The Workforce Intelligence Engine (Constitution §15) is a **new core layer** that sits **between the World Engine, the Workforce OS, and STAR**. It is **MANDATORY** (ratified 2026-12-07 22:09 EST): the workforce never requires manual assignment for normal operations. Its job, for anything that appears in the platform — Screen, Feature, Protocol, Asset, Strategy, API, Document, Website, Account, Opportunity — is to answer: What is this? Who owns it? Who should work it? How many workers? What missions are required? What dependencies exist?

The Engine is the **"brain" that decides WHAT to do** — classify, own, assign, allocate. The Workforce OS is the **"machinery" that executes it** — Mission Engine, Worker Registry, Capability Registry, Permission Engine, Audit Engine, Memory Layer, Training Academy, Simulator, Certification Center, Performance Tracking, Work Ledger, Browser Manager. The World Engine is the Shared Brain the Engine reads from and writes to: the Engine classifies a new thing against the graph, and the graph gains the new thing and its edges. STAR commands through the OS and receives the Engine's updates; Daniel can intervene at any point — the Engine's automatic assignment is never a grant of authority, and any high-impact action it proposes stays owner-gated (§8.7 of the Constitution).

### 4.2 The First Automatic Rule — the Engine's eight steps (ratified)

When something new appears, the Engine automatically performs, in order:

1. **Classification** — what is it? (type, category, subcategory.)
2. **Ownership Detection** — which Tribe (and Division, where one applies) owns it?
3. **Dependency Mapping** — what does it depend on, and what depends on it?
4. **Capability Matching** — what capabilities and ranks are required?
5. **Mission Creation** — what missions are required?
6. **Worker Assignment** — how many workers, of what capability and rank?
7. **Knowledge Registration** — where does it sit in the World Engine graph?
8. **Audit Entry** — the addition and every automatic step above, recorded with the call envelope and chained into the Audit Trail.

— without STAR or Daniel having to manually direct every step. Then work begins immediately. This is the ratified list (it supersedes the earlier seven-step wording: it adds Capability Matching and Knowledge Registration, and renames Ownership Assignment → Ownership Detection, Worker Allocation → Worker Assignment, Dependency Analysis → Dependency Mapping, Knowledge Mapping → Knowledge Registration). The Constitutional Rule it implements: **"No worker waits for instructions when work is discoverable."** Find Gap → Create Mission; Find Missing Data → Create Mission; Find Missing Screen → Create Mission; Find Missing Relationship → Create Mission; Find Missing Documentation → Create Mission.

The Engine's steps map onto OS components as follows — this mapping is the intended division of labour, and the open question in §4.3 is about who owns step 5's machinery, not about the mapping itself:

| First Automatic Rule step | Engine decides | OS component executes |
|---|---|---|
| 1. Classification | Type, category, subcategory | Capability Registry (category) + Memory Layer / World Engine (graph position) |
| 2. Ownership Detection | Which Tribe (and Division) owns it | Worker Registry (Tribe/Division record) |
| 3. Dependency Mapping | What it depends on, what depends on it | Work Ledger (dependencies field) + World Engine graph |
| 4. Capability Matching | What capabilities and ranks are required | Capability Registry (capabilities) + Worker Registry (ranks) |
| 5. Mission Creation | What missions are required | **Mission Engine — see §4.3 (OPEN)** |
| 6. Worker Assignment | How many workers, of what capability and rank | Worker Registry (supply) + Mission Engine (assign) + Permission Engine (scope check) |
| 7. Knowledge Registration | Where it sits in the World Engine graph | Memory Layer (queryable layer) + World Engine Command's graph work |
| 8. Audit Entry | — (the Engine does not decide this; it is automatic) | Audit Engine (call envelope, hash-chained) |

Every step is gated by the Permission Engine and recorded by the Audit Engine. The Engine's automatic assignment is never a grant: a step that requires a permission the actor does not hold is refused at that step, recorded, and escalated — not worked around.

### 4.3 OPEN — Engine vs OS Mission Engine (Constitution §22.2 item 4; §15.7)

**The question, stated exactly:** The Workforce OS contains a Mission Engine (§3.1), which creates missions — and the Workforce Intelligence Engine performs Mission Creation (First Automatic Rule step 5). How do they relate: does the Intelligence Engine **drive** the OS's Mission Engine, or is the Mission Engine **part of** the Intelligence Engine?

**The intended division (this MAP's position, for Daniel's ruling — not a silent resolution):** the Intelligence Engine is the brain and the OS's Mission Engine is the machinery. The Intelligence Engine decides *what missions are required* (step 5's decision: the mission's purpose, scope, owning Tribe, required capabilities and ranks); the OS's Mission Engine *creates and runs* the mission (decomposition into objectives and subtasks, routing, scheduling, lifecycle, roll-up). On that reading the Engine **drives** the Mission Engine: the Engine emits a mission-creation instruction, the Mission Engine executes it, and the Mission Engine is a component of the OS, not of the Engine.

**Why this MAP does not settle it silently:** the alternative reading is live and has a real consequence. If the Mission Engine were *part of* the Intelligence Engine, then mission creation, routing, and lifecycle would live in the brain layer, and the OS would be a thinner execution layer that receives fully-formed missions — which changes where the Permission Engine's mission-creation check sits, where the Work Ledger join happens, and which MAP owns the mission lifecycle (this MAP vs the Mission Engine MAP vs a future Intelligence Engine MAP). The two readings also differ on failure handling: under "drives," a refused mission creation is a Mission Engine refusal recorded by the Audit Engine; under "part of," it is an Engine decision that never reaches the OS. **The ruling is Daniel's.** Until he rules, the MAPs must stay consistent on the interface, not on the ownership: whichever layer owns the Mission Engine, the interface is the same — the Engine emits a mission-creation instruction carrying purpose, scope, owning Tribe/Division, required capabilities and ranks, and dependencies; the Mission Engine (wherever it sits) executes it through the Permission Engine, records it in the Work Ledger, and audits it through the Audit Engine. The companion MAP-MISSION-ENGINE.md must carry the same interface and the same open flag.

**Related open items that touch this interface:** what starts the Mission Queue (§10 OQ-2); automation standing authorization (§10 OQ-14); the bottom layer vs Citizens (§10 OQ-3).

### 4.4 What the Engine is not

- Not a worker. It has no Registry entry as a worker, no rank, no scope. It is a layer.
- Not STAR. STAR commands through the OS and receives the Engine's updates; the Engine does not command STAR, and STAR does not need the Engine's permission to intervene — Daniel and STAR can intervene at any point.
- Not the World Engine. The World Engine is the graph; the Engine reads from and writes to the graph.
- Not authorized to build by this MAP. The Engine is MANDATORY as architecture and unbuilt as a system. It needs its own MAP (or a section of the Mission Engine MAP, if Daniel rules the Mission Engine is part of it — see §4.3) and Daniel's review and authorization before code.

---

## 5. Data flow — worked example end-to-end (illustrative)

**This example is ILLUSTRATIVE, not a real item.** HyperSwap is an example from Constitution §15.2, not a real DEX being added, and the worker counts (10 / 5 / 3 / 2) are illustrative, not measured. The example is included to show the data flow through the OS, not to assert that HyperSwap exists or that any worker ran.

### The trigger: a new thing appears

A new DEX, **HyperSwap** (example only), appears in the platform — say, a new protocol record is added to Crypto World, or a new DEX surface is proposed. Nothing is assigned manually. The flow is:

### Step 1 — The Engine classifies (First Automatic Rule steps 1–4)

The Workforce Intelligence Engine reads the new thing against the World Engine graph and decides:
- **Classification:** Type DEX; Category Crypto World; Subcategory Trading, Liquidity, Routing.
- **Ownership Detection:** Zebulun (Cipher Division) owns the market-intelligence side; Issachar (Pathfinder Division) owns the research side; Issachar (Logos Division) owns the knowledge side; Asher (Horizon Division) owns the opportunity side.
- **Dependency Mapping:** HyperSwap depends on its chain(s), its routing contracts, and its liquidity sources; the Opportunity pipeline and the DEX / Swap Hub depend on HyperSwap's pair data once it is mapped. Dependencies are written to the Work Ledger's dependencies field and as edges in the World Engine graph (via World Engine Command's graph work).
- **Capability Matching:** Research (Web Research, Source Evaluation), Knowledge (Taxonomy, Documentation Analysis), Mapping (Relationship Mapping), Verification (Protocol Analysis) — and the ranks required for each.

Every one of these decisions is checked by the Permission Engine (may the Engine read this graph data? may it write this dependency?) and recorded by the Audit Engine with the call envelope (WHO: the Engine as actor; WHICH BOT: none — the Engine is not a bot, and the null is explicit; WHAT TASK: the HyperSwap classification task; WHICH CAPABILITY: classification; WHICH DATA: the HyperSwap record; WHAT AUTHORITY: the Engine's standing authority to classify; WHAT IT COST: the classification cost; WHAT RESULT: the classification).

### Step 2 — The OS creates the mission (step 5)

The Engine emits a mission-creation instruction (see §4.3 for the open ownership question). The **Mission Engine** executes it: it creates the mission in the Work Ledger (work ID, parent work ID, Daniel's originating instruction — here, the standing instruction that new things are classified and worked, not a new Daniel message — STAR interpretation, Tribe Zebulun, status, dependencies, artifacts, evidence, provenance, cost, approval status), decomposes it into objectives and subtasks (research HyperSwap's contracts; map its pairs; verify its routing; document it in the Encyclopedia; tag opportunities it creates — opportunities stop at PREPARED, never EXECUTED), and routes the subtasks.

The Permission Engine checks the mission creation itself: the Engine may propose missions; it may not grant the permissions the mission needs. Any subtask requiring a permission no actor holds is refused at creation and recorded.

### Step 3 — Tribe / Division / Supervisor / Worker executes (step 6)

The **Worker Registry** supplies workers by capability, count, and rank, per the Engine's assignment (illustrative counts from the Constitution: Research Workers 10, Knowledge Workers 5, Mapping Workers 3, Verification Workers 2 — **illustrative, not measured**). The chain is: Zebulun (Cipher Division) Principal → Cipher Division Supervisor → the assigned workers; Issachar's Pathfinder and Logos Divisions likewise through their supervisors. Each worker receives a bounded scope (actor, tool set, access kinds, mission/task binding, time bound) from the Permission Engine. Each worker draws its capabilities from the **Capability Registry** — it names "DEX pair data" and "protocol documentation," not a provider; the Registry resolves them. A worker that needs browser research does it through the **Browser Manager** (governed-read-only first, once F6 exists — today there is no browser work, and this step would stop at the Manager's absence and record that).

Workers work under the section's command team (the DEX / Swap Hub's Tribe Council: Zebulun, Issachar, Asher — Constitution §16.3), reporting upward through supervisors to the Tribe Principals, to STAR, and to Daniel. When a subtask completes, its result and evidence roll up to the mission; when the mission completes, workers return to the shared pool. Retirement is not deletion: a retired worker's identity, assignment, actions, outputs, costs, and evidence become historical records.

### Step 4 — The Audit Engine records (step 8, and every step before it)

Every action in steps 1–3 was recorded with the call envelope as it happened — not batched at the end. The Audit Engine chains each record to its predecessor (F3 hash chain, server-side store once it exists). The per-bot Audit Log field in each worker's Registry profile is the Audit Engine's per-bot view of these records. A worker that cannot be audited cannot run — so a step with no audit record is a step that did not happen through the OS, and its result is not trusted.

### Step 5 — Performance Tracking measures

Performance Tracking reads the mission events from the Work Ledger: tasks completed, success rate, errors, cost, time, value produced — per bot, per Tribe, per mission. A worker's Success Rate and skill levels are derived from these measured events, not asserted. The measurements feed the worker's Performance field in the Registry and the evidence the Certification Center reads for rank movement. A pattern — say, Verification Workers failing on HyperSwap's routing contracts — is a finding, not just a metric: it goes to Continuous Discovery as a gap (missing knowledge, broken system) and the Engine turns it into a new mission.

### Step 6 — The Memory Layer learns

Completed work writes lessons into the Memory Layer: per-bot experience (Lessons Learned, Past Missions, Successes, Failures, Preferences, Dependencies) and platform knowledge (the HyperSwap record in the Encyclopedia, now with provenance; the World Engine graph, now with HyperSwap's edges — Bot → Mission → Entity → Protocol → Opportunity → Risk). The next time a DEX appears, the Engine classifies it against a graph that already knows HyperSwap, and the workers assigned to it start from that experience instead of from zero. Knowledge Registration (step 7) is what makes the loop close: the new thing is now in the graph, and the graph is what the next classification reads.

### What the example proves about the OS

The OS is the only path from "a new thing appears" to "the platform knows it and the workforce did the work." Remove any component and the flow breaks in a specific way: without the Permission Engine, the flow is ungoverned; without the Work Ledger, there is no record to join on; without the Worker Registry, there is no one to assign; without the Capability Registry, every worker hard-codes a provider; without the Audit Engine, nothing is provable; without Performance Tracking, nothing is measured; without the Memory Layer, nothing is learned. That is why the OS is one layer with twelve components, not twelve separate systems.

---

## 6. Dependencies and dependency order

### 6.1 Foundation dependencies (F1–F5)

| OS component | Foundation dependency | State |
|---|---|---|
| Permission Engine | **F2 Authority** — the Control Plane gate enforced, router decisions binding, direct-adapter seam closed with a module boundary, durable scopes/grants | **F2 NOT authorized. The hinge.** |
| Audit Engine | **F3 server-side AuditTrail store** — append-only, hash-chained, server-side; in-page chain (Part 1) already landed | F3 Part 1 landed; server half not built |
| Worker Registry | **F4 Durable State / Work Ledger (W4)** — a registry cannot be durable on localStorage | F4 open; W4 missing |
| Mission Engine | **F4 Durable State / Work Ledger (W4)** — a mission record cannot be durable on localStorage | F4 open; W4 missing |
| Work Ledger | **F4 Durable State** — the Ledger IS the F4 canonical record | F4 open; W4 missing |
| Capability Registry | F4 Durable State (registry entries must survive reload and be readable cross-device); F2 (every capability draw is permissioned) | Blocked on F4 + F2 |
| Memory Layer | **F4 Durable State + W6 vector layer** — durable, worker-queryable memory; keyword now, vector layer later | Blocked on F4 + W6 |
| Training Academy / Simulator / Certification Center | F4 (training, simulation, and certification records must be durable) + Memory Layer (experience records) | Blocked on F4 + Memory Layer |
| Performance Tracking | F4 (metrics must be durable and joinable to Work Ledger events) | Blocked on F4 |
| Browser Manager | **F6, deferred** — prerequisites: Permission Engine (upgrade 1) + Audit Engine (F3 server half); governed-read-only first | F6 NOT authorized |
| All components | **F1 Identity** — actor identity bound to a verified session/token, not a self-asserted string; STAR routed through the Control Plane | F1 landed; STAR routing through the Control Plane not yet in fact |

### 6.2 The dependency order, stated clearly

**Foundation first, in Daniel's priority order (Identity, Authority, Audit Integrity, Durable State, Governance, then Browser Capability):**

1. **F1 Identity — built.** Provision Google identity; server-side JWT verification; short-lived, scope-bound tokens; STAR routed through the gate. (Landed; STAR routing through the Control Plane is the remaining F1 gap.)
2. **F3 Audit Integrity (Part 1) — built.** In-page hash chain landed. (Server half is the Audit Engine's dependency, above.)
3. **F5 Governance — built.** Approval Matrix (DRAFT), housekeeping, D6 re-wording, K6 header correction. (Landed.)
4. **F2 Authority — the hinge. NOT authorized.** Deploy the Control Plane from the existing descriptor; enforce the gate; make router decisions binding on live paths, starting with the knowledge-read path; close the direct-adapter seam; give K6 steps 3–4 full Knowledge Layer gate coverage; move scopes and grants to durable storage. **No other OS component can be enforced without F2.** F2 needs its own MAP and Daniel's review and authorization.
5. **F4 Durable State — open.** Land the canonical Work Ledger (W4) with the full ruled field set; move Resource State, Assignments, and Audit Trail server-side; add backup and recovery with a rehearsed restore; add the CI gate (W5 deterministic tooling) as part of durable-state work; bridge existing task systems rather than destroying them. **The Worker Registry and Mission Engine cannot be durable until W4 exists.**

**Then the Five Upgrades, in Daniel's order (Constitution §19), each with its own MAP and Daniel's review and authorization:**

1. **Permission Engine** (F2 Authority work) — first, because no other upgrade can be enforced without it.
2. **Workforce Registry** (Worker Registry) — prerequisite: the Work Ledger (W4) / F4 Durable State.
3. **Mission System** (Mission Engine) — prerequisite: the Work Ledger (W4) / F4 Durable State.
4. **Browser Manager** (F6 work, deferred) — prerequisite: the Permission Engine and the Audit Engine (F3 server half). Provider choice after the Browser Manager MAP, on verified pricing and verified fit.
5. **Knowledge & Memory Layer** (Memory Layer) — prerequisite: F4 Durable State and the W6 vector layer. Last not because it is least important but because it depends on the durable state the earlier upgrades establish.

**Inside the Five Upgrades, the W1–W7 build order is honored:** resolve W1–W7; canonical task/work record (W4); server-side/GitHub execution workspace; authenticated, tightly permissioned repo tooling; deterministic tooling (W5); 12-provider free-first LLM pool; search, memory/RAG, dev-tool resources; expanded Crypto Resource Registry; build workers; STAR/Tribes orchestrate. **Do not start randomly adding APIs.**

**Outside the sequence (not in it, not forgotten):** the CoinGecko key-name fix (proxy reads `MTI6_COINGECKO_API_KEY`, Netlify holds `COINGECKO_API_KEY`) is the single highest-value one-step fix and sits outside the sequence. Browser capability is last and governed-read-only first. Device coverage (phone first, then laptop, then PC, then tablet — Daniel's device order, Dec 5) and device connectivity sit after the Five Upgrades. No purchase or build of a device is authorized.

### 6.3 Cross-MAP dependencies

- **MAP-WORK-LEDGER-W4.md** owns the Work Ledger's schema, lifecycle, migration/bridging plan, and the permissions field's values. This MAP owns the OS frame the Ledger plugs into and the interfaces the Ledger exposes to the other eleven components. The two MAPs must agree on the field set, the permissions field's six-level values, and the join keys (work ID as the join key for missions, assignments, tasks, audit records, and performance events).
- **MAP-MISSION-ENGINE.md** owns the Mission Engine's decomposition, routing, scheduling, lifecycle, and the Mission Queue's trigger conditions (once ruled). This MAP owns the OS frame, the Engine-vs-Intelligence-Engine interface (§4.3), and the Mission Engine's interfaces to the Registry, Ledger, Permission Engine, Audit Engine, and Browser Manager. The two MAPs must agree on the mission-creation instruction interface and carry the same open flag on Engine-vs-Mission-Engine ownership.
- **The Builder MAP** (separate MAP, not this one) owns the Builder Tribe's build workforce. The OS is what the Builder's workers are recorded in, permissioned by, and audited through — the Builder MAP must not invent a second registry, a second permission model, or a second audit trail.

### 6.4 What the OS does not depend on (and must not be blocked by)

- The OS does not depend on the Browser Manager. Eleven components are buildable (once their foundation prerequisites land) without any browser work. The Browser Manager is last.
- The OS does not depend on the Mission Queue auto-starting. The queue starts when the workforce becomes operational, once Daniel rules what "ready" means (§10 OQ-2). The OS's components are built and verified with the queue OFF.
- The OS does not depend on the A/B fork being re-decided. The Foundation MAP recommended Option A (Cloudflare Workers / Durable Objects / D1 / Queues / KV); Daniel's 2026-12-07 delegation took Option A for the foundation build. The fork as a standing decision (whether Option B is ever adopted) remains open (Constitution §22.2 item 28), but it does not block OS planning: the OS's component boundaries, interfaces, and permission model are host-agnostic, and the host decision is Daniel's.
- The OS does not depend on any single AI provider, any single model, or any paid service. Free-first (Daniel, 2026-11-18): a free source is preferred over paying; paid APIs are allowed in principle but free first.

---

## 7. Rollout order — which components come first and why

The rollout order is the dependency order (§6.2) made concrete as a component sequence. Each step needs its own MAP (where one does not already exist) and Daniel's review and authorization before it is built. **No step starts before the previous step's MAP is reviewed and Daniel authorizes the next step.**

### Stage 0 — Foundation (already in progress; not this MAP's build)

F1 (built), F3 Part 1 (built), F5 (built). Then F2 (the hinge — needs its MAP and Daniel's authorization), then F4 / W4 (needs its MAP, MAP-WORK-LEDGER-W4.md, and Daniel's authorization). **Nothing in Stage 1 starts until F2 is authorized and F4's Work Ledger exists** — because the Permission Engine is F2 and the Registry and Mission Engine cannot be durable without the Ledger.

### Stage 1 — The foundation pair: Work Ledger + Permission Engine

**First: the Work Ledger (W4) and the Permission Engine, together.** They are the foundation pair because everything else joins on one and is enforced by the other.

- The **Work Ledger** is first among equals: it is the single record every other component joins on, and the top finding across the First Mission Package is that it is the single most urgent build. Its MAP is MAP-WORK-LEDGER-W4.md.
- The **Permission Engine** is first among equals: it is the enforcement point for every other component, and no other upgrade can be enforced without it. Its build is F2 Authority work.

Why together rather than one then the other: the Ledger without the Engine is a record anyone can write; the Engine without the Ledger is a gate with nothing durable to protect. They are built in parallel (Daniel's direction: work on more than one thing at a time) and verified together: a mission written to the Ledger without a permission check is a failure, and a permission decision with no Ledger record to join on is unprovable.

### Stage 2 — Worker Registry + Mission Engine

**Second: the Worker Registry and the Mission Engine, together.** They are the pair that makes the workforce exist as an organization: the Registry is who the workers are, the Mission Engine is what they do. The Registry carries the 12-field profile, the skill system, and the analytics metrics; the Mission Engine carries the chains, the teams, and the lifecycle. Their MAPs are the Registry's own MAP (part of the Five Upgrades MAP set) and MAP-MISSION-ENGINE.md. Both depend on Stage 1 (the Ledger for durability, the Engine for enforcement) and on nothing else in the OS.

Why together: a Registry with no Mission Engine is a roster with no work; a Mission Engine with no Registry is missions with no one to assign them to. They are verified together: assign a mission to a worker the Registry holds, through a scope the Permission Engine allows, recorded in the Ledger and the Audit Trail — and refuse the same assignment when the worker, the scope, or the permission is missing.

### Stage 3 — The remaining machinery: Capability Registry, Audit Engine (server half), Performance Tracking

**Third: the Capability Registry, the Audit Engine's server half, and Performance Tracking.**

- The **Capability Registry** turns the provider inventory into a drawable capability with owners and permissions. It depends on Stage 1 (F2 for permissioning, F4 for durability) and on the split-brain registry being traced and settled (§3.3).
- The **Audit Engine's server half** (F3 server-side AuditTrail store) makes audit durable and closes the coverage gaps (§3.10): successful-read logging, the archive tier replacing silent rotation, the bot-browser log merged into the trail, session/device attribution, unified timestamps. The in-page chain (F3 Part 1) already exists; this stage makes it server-side and complete.
- **Performance Tracking** makes the workforce measurable. It depends on the Mission Engine and Work Ledger for events and on the Registry for the per-bot record. It is third, not second, because there is nothing to measure until workers and missions exist.

### Stage 4 — The teaching–practice–validation trio: Training Academy, Simulator, Certification Center

**Fourth: the Academy, the Simulator, and the Certification Center, together.** They are the trio that gates Phase 3 (Real Operations): teach, practice, validate. They depend on the Memory Layer's experience records (Stage 5's component — but the trio's *records* are stored durably from the start, in F4 state, even before the full Memory Layer lands; the trio does not wait for the vector layer). They are fourth because a worker cannot be trained, practised, or certified until there is a worker to train (Stage 2) and a permission model to train it under (Stage 1). The rank thresholds they validate against are Daniel's ruling (§10 OQ-11) — the trio is built with the thresholds as a ruled input, not invented in the build.

### Stage 5 — Memory Layer (Knowledge & Memory Layer)

**Fifth: the Memory Layer.** Last of the Five Upgrades not because it is least important but because it depends on the durable state the earlier upgrades establish — a memory layer without durable state is a localStorage entry — and on the W6 vector layer. It holds the Experience System, the skill derivations, and the queryable layer over the World Engine graph. It is the component that makes the workforce learn instead of forget, and it is deliberately last so that what it stores (missions, skills, lessons, costs) already exists in durable, audited form when it starts storing it.

### Stage 6 — Browser Manager, last, governed-read-only first

**Last: the Browser Manager (F6, deferred).** Prerequisites: the Permission Engine (Stage 1) and the Audit Engine's server half (Stage 3) — a browser session must be permissioned and audited from its first action. It is built **governed-read-only first**: Research Browser Workers (READ — open pages, extract content) before any WRITE or EXECUTE browser work; the F5 Approval Matrix's refusal of browser operation outright is revised by an F2 ruling before any browser worker runs; the provider choice (Browserbase vs Playwright vs self-hosted) is decided after the Browser Manager MAP, on verified pricing and verified fit. No browser worker exists until the Manager is built and verified, and no browser EXECUTE happens without a per-use approval card.

### What does not move in the order

- The **Mission Queue does not auto-start** at any stage. It starts when the workforce becomes operational, once Daniel rules what "ready" means (§10 OQ-2). Building the OS does not start the queue.
- **Phase 3 (Real Operations) does not begin** at any stage in this MAP. Phase 3 is earned through the Certification Center, not granted by completing a rollout stage. The First Operational Goal governs throughout: **build MTI6 first — do not chase money, do not chase automation, do not chase execution.**
- **Construction Mode** (the dashboard showing completion %, open components, missing components, active build missions, assigned workforce, blocked dependencies) is a screen that reads the OS (Work Ledger, Mission Engine, Worker Registry, Performance Tracking). It is not an OS component and its build is a separate decision; the OS does not wait for it, and it does not wait for the OS to be complete — it reads whatever the OS holds, honestly, including NO_DATA where the OS holds nothing.

---

## 8. Security and permissions

### 8.1 The Permission Engine governs every component (§3.4)

The enforcement contract in §3.4 is the security model of the OS: every component asks the Permission Engine, and a refusal stops the action. There is no component-level permission logic, no screen-level permission logic, and no worker-level self-authorization. A component that enforces permissions on its own behalf is a second Permission Engine, and a second Permission Engine is a bypass.

### 8.2 The Capability Model as the authority layer; the ladder as the capability layer

- **The Capability Model (§8 of the Constitution, `CAPABILITY-MODEL.md`) is the authority layer** — what a bot MAY do. Four verbs, six levels, four write categories, per-domain splits, domain defaults. It is the vocabulary the Permission Engine enforces.
- **The 8-level ladder (§9 of the Constitution) is the capability layer** — what a bot CAN do. Observe → Research → Analyze → Create → Operate → Coordinate → Automate → Owner-Gated Execution. Levels 1–7 map onto the permission verbs (Observe and Research are READ; Analyze is READ; Create is WRITE; Operate is WRITE and, where the operation has consequences, EXECUTE; Coordinate is DELEGATE / COORDINATE; Automate is EXECUTE under a standing authorization, never a standing grant). Level 8 maps to OWNER / OWNER_ONLY.
- **A ladder level never grants a permission level.** A Level 7 bot with a READ permission observes; it does not automate. A bot that reaches Level 8 in capability does not thereby hold Level 8 authority; it may only perform an Owner-Gated Execution when Daniel authorizes that specific execution.
- **A permission level never grants a ladder level.** A READ_WRITE grant does not give a bot the skill to write good code; the skill system is what builds capability.
- Whether the ladder is a property of a bot (capability, earned) or a grant (assigned like a permission) is open for Daniel's confirmation (§10 OQ-10). This MAP follows the Constitution's treatment (capability, earned) and does not assign ladder levels.

### 8.3 Owner-gated classes

The following are **Daniel only, per specific action, in his own chat turn, through the approval mechanism.** They are not standing permissions, not roles, and not defaults. The Permission Engine refuses them and records the refusal; no OS component routes around them:

- Production deploy; main merge (including PR #1); secrets; auth; spending; paid plans; wallet; tx signing; financial execution; destructive migrations; disabling security.

Approval cards come from Daniel's own chat turn and expire after roughly 30 minutes. Financial Write is prepare-only (see §3.4); approval of a financial-class action authorizes preparation and observation only, never execution. `canExecuteTransaction()` stays false until a separate Daniel ruling. TRANSACTIONAL is recognised to refuse and never granted. No signing capability exists in the cockpit; bots never hold signing-key material; no broad permanent GitHub token goes into individual workers (W1).

### 8.4 Angels hold no capability until Daniel rules (RQ5)

Until Daniel rules on the Angel actor kind (Constitution §22.2 item 3; §10 OQ-1), **Angels hold no capability in the Capability Model**. The F5 Approval Matrix records that no Angel actor kind exists in the router and an Angel actor is denied as unknown-actor. This MAP does not grant it, and no OS component admits an Angel actor kind on its own authority. The Knowledge Layer does have an Angel actor kind — the two layers disagree by omission, and the disagreement ends with Daniel's ruling, not with a component quietly picking a side.

### 8.5 The known gaps the OS build must close (not work around)

- **Knowledge Layer direct-adapter bypass.** Enforcement by convention and grep today. F2 must close it with a module boundary.
- **Tool Router advisory-only live path.** A DENIED or REQUIRES_APPROVAL-without-scope decision must block the live call, first on the knowledge-read path, then generally.
- **K6 steps 3–4.** Mission/task store reads run a narrower held-set ownership check, not the full 7-step gate (§10 OQ-7).
- **No credential vault, no temporary permissions, no token delegation.** There is no scoped credential a worker can draw, no temporary-permission grant, and no delegation token. Any worker that needs a credential today would need a human to hand it one. The F2 MAP must design credential delegation (short-lived, scope-bound, single-purpose tokens issued server-side, revocable, never stored in the browser, never visible to the worker) **before** any session holds an account — not after.
- **No detectors.** Security is a record layer with no detectors behind it. An alert exists only because the owner recorded it. The OS does not claim a live security feed it does not have, and a Security Browser Worker cannot monitor until detectors exist.
- **No successful-read logging, erasable logs, capped silos** — see §3.10. The Audit Engine's server half closes them.
- **Actor identity is a caller-supplied string today.** F1's token-bound sessions (bind every grant, scope, and audit write to the token and session that authorised it) are what make the call envelope's WHO field true. Until that binding exists, the envelope records the actor kind and the session as claimed, and says so.

### 8.6 Truth discipline (applies to every component)

Never fabricate live bot activity, earnings, balances, trades, security events, API connectivity, deployment status, or telemetry. Demo/simulated data must be distinguishable from live data. UNKNOWN is not zero. The locked truth model: NULL ≠ UNVERIFIED, UNKNOWN ≠ UNVERIFIED, NOT_APPLICABLE ≠ UNVERIFIED, UNMEASURED ≠ 0, NO_DATA ≠ 0. Three states that must never be conflated: 0 stale (a MEASURED census) ≠ UNMEASURED stale (the stale check did not run) ≠ UNKNOWN freshness (a PER-RECORD state). An unconnected asset amount is NO DATA, never $0.00. A worker that has run zero missions has NO DATA for success rate, not 0%.

---

## 9. Testing and verification

### 9.1 How the OS is verified

The OS is verified the way the foundation is verified (W5 deterministic tooling): **tests, deterministic checks, audit-chain verification, and shadow/observe mode before enforcement.** AI "looks good" is never a PASS. An AI worker saying "this is allowed" is not a grant. Enforcement, when built in F2, must be deterministic tooling, not model judgement.

**Per-component verification (each component's MAP states its own tests; this section states the OS-level rules):**

- **Unit and integration tests.** Every component has tests for its own decisions: the Permission Engine's decide function is tested against the Capability Model's matrix (every actor × every domain × every verb — including the refusal cases, which are the load-bearing ones); the Mission Engine's lifecycle is tested against the `MISSION_TRANSITIONS` allowlist; the Worker Registry's lifecycle operations are tested for history preservation (retirement is not deletion); the Audit Engine's hash chain is tested for tamper-evidence (rewrite a record, the chain must fail verification).
- **Deterministic checks.** Linting, source/dependency/secret/vulnerability/security scanning, automated accessibility, browser, responsive, UI-regression, and performance checks run on every change (W5). A CI gate is part of durable-state work (F4), not a separate project. No CI exists today — there is no `.github/workflows` directory — and the CI gate must exist before the OS build lands, not after.
- **Audit-chain verification.** The hash chain is verified independently of the component that wrote it: recompute the chain from the stored records and confirm every link. A chain that does not verify is a failed build, not a warning. The verification covers the in-page chain (F3 Part 1, landed) and the server-side store (F3 server half, Stage 3) separately, and the handover between them.
- **Cross-component contract tests.** The interfaces in §3 are tested as contracts: the Mission Engine never writes mission state anywhere but the Work Ledger; the Worker Registry never grants a permission; the Capability Registry never resolves a capability to a provider the actor is not permissioned for; the Memory Layer never returns a record the actor may not read; the Browser Manager never acts outside its session scope. A contract test that fails is a build failure.
- **Live-branch verification.** When a MAP is relayed or a build is claimed done, the claim is checked against the live development head, not against a pasted report. If paste and live head conflict, the live head governs. The head this MAP was written against is recorded in §11.

### 9.2 Shadow / observe mode before enforcement

**Enforcement is OFF until it is proven, and it is proven in shadow first.** The Control Plane's own rule applies to the OS: the gate is flipped on only after the client is proven able to pass the gate — flipping early bricks STAR and the live paths (per `workers/README.md`).

The sequence for the Permission Engine (and, by extension, for every component that refuses an action):

1. **Observe mode.** The Engine computes the verdict (ALLOW / DENY / REQUIRES_APPROVAL) and logs it, but the caller proceeds as today. The verdicts are collected and compared against what the live paths actually do.
2. **Would-deny review.** Every would-deny verdict is reviewed: is it a true refusal (the action should not have happened) or a false refusal (the verdict is wrong, the scope is wrong, or the permission is missing)? False refusals are fixed in the model, the scope, or the grant — not by weakening the Engine.
3. **Exit criteria (all must hold before enforcement flips on):**
   - **Zero unexplained would-deny verdicts over several days** — including a fresh login, a tab reload, and the token-expiry boundary. "Several days" means the observation window covers the real usage patterns, not a single session. A would-deny that appears only at token expiry is still a would-deny, and it blocks the flip until it is explained.
   - The fresh-login path, the tab-reload path, and the token-expiry boundary are each exercised and each produce zero unexplained would-deny verdicts. These three are named explicitly because they are the three places the current session model is weakest (the unlocked state is one sessionStorage flag; scopes are in-memory only and a reload loses them; there is no expiry, no server session, no refresh, no revocation).
   - Every would-deny verdict in the window is either explained (a true refusal, with the reason recorded) or fixed (the model, scope, or grant corrected and the fix verified by a repeat run).
   - The audit chain verifies end-to-end over the observation window, including the denial records.
   - The Knowledge Layer direct-adapter seam is closed by a module boundary (not a grep) and verified by a test that attempts a direct adapter call and is refused.
4. **Enforcement on, in stages.** The gate flips on first for the knowledge-read path, then generally — the same staging as the Foundation MAP (§7, Stage F2). Each stage repeats the observe-then-flip sequence for its own path. **A flip is Daniel's authorization, not a build step.** No flip happens without his tap, in his own chat turn.

### 9.3 What verification does not do

- Verification does not start the Mission Queue, start the Runtime, spawn a worker, or grant a permission. A green test suite is not an authorization.
- Verification does not upgrade a record's verification state. Every record is UNVERIFIED with canonical-import provenance until a Verification Worker verifies it through the ruled process; a test passing does not verify a record.
- Verification does not measure a completion percentage. The "72%" example in the Constitution is illustrative; no completion percentage is measured today, and Construction Mode must not display one until it is measured from the Work Ledger.

---

## 10. Open questions

Carried forward from Constitution §22.2 (non-organizational items only — the organizational items are resolved in §22.1) and from the Capability Model §12, plus new ones this MAP raises. **None is resolved silently. The ruling on each is Daniel's.**

### From Constitution §22.2, as they affect the OS

| # | Question | Constitution ref | OS impact |
|---|---|---|---|
| OQ-1 | **Angel actor kind (RQ5).** Admit Angels as an actor kind with a ceiling, or record a ruled denial? Until Daniel rules, Angels hold no capability, and their workers' intervention authority is undefined. | §22.2 item 3; Capability Model Q4 | Permission Engine, Audit Engine, Worker Registry (Angel workers' scope). See §2.3, §8.4. |
| OQ-2 | **What starts the Mission Queue?** The queue starts "the moment the workforce becomes operational," but what "ready" means — the trigger conditions, and who decides the workforce is operational — is undefined. | §22.2 item 5 | Mission Engine. The queue does not start at any stage in §7 until this is ruled. |
| OQ-3 | **Bottom layer vs Citizens.** Is the Final Model's bottom layer (Assets, Screens, APIs, Knowledge, Opportunities, Devices, World Engine) the platform's contents and the Citizens (§5.4) the knowledge-world entities within it, or are they the same layer? | §22.2 item 6; §15.7 | Memory Layer, Work Ledger (what the workforce serves and what it records). |
| OQ-4 | **The Automations tier.** The review's hierarchy ended with Automations (background processes) below Micro Workers. Do Automations remain a tier, or are they subsumed into Micro Workers? | §22.2 item 7 | Worker Registry (whether an Automation is a Registry entry), Mission Engine. |
| OQ-5 | **Training Academy / Certification Center section placement.** Is Simulator Command the Simulator (with the Academy and the Certification Center as functions inside it), or does the trio need its own section? | §22.2 item 9; §13 | Training Academy, Simulator, Certification Center (§3.6–3.8). The trio are three OS components regardless of display section. |
| OQ-6 | **Q1 / Q2 / Q2a / Q3.** Q1 has no Daniel ruling. Q2 is deferred/unruled in code. Q2a remained untapped. Q3 worker recall has not been put to Daniel. The Audit Trail spec and the Tool Router review paper are in neither the repo nor Drive. Q4, Q5, Phase B approval, Comet, Sky, E-Mode, and the watchlist remain open. | §22.2 item 22 | Audit Engine (self-reads stay denied until ruled), Memory Layer (worker recall). |
| OQ-7 | **K6 steps 3–4.** Mission/task store reads use a narrower held-set ownership check, not the full 7-step gate. Is the narrower check sufficient, or must steps 3–4 be full-gate-gated? | §22.2 item 23 | Permission Engine, Mission Engine, Work Ledger. |
| OQ-8 | **Vocabulary mapping.** Does the F2 build replace the seven-word permission vocabulary in `permissions.ts` with the six-level scale, or map between them? The F2 MAP must settle this. | §22.2 item 26; Capability Model Q6 | Permission Engine. |
| OQ-9 | **Liquidity Division vs DEX Division — open.** Is the DEX Division a rename of the Liquidity Division, a new umbrella division (with Liquidity underneath it), or a replacement for Liquidity? Do not silently drop Liquidity. | §22.2 item 12; §4.1 | Capability Registry (both names carried with reconciliation-pending flag), Worker Registry (Division attribute), §16.3 section map. |
| OQ-10 | **Ladder level vs permission level.** Is the 8-level ladder a property of a bot (capability, earned through the skill system) or a grant (assigned like a permission)? The Constitution treats it as capability, earned, with the permission model as the separate authority layer. Confirm, or rule that ladder level is assigned. | §22.2 item 15 | Certification Center, Worker Registry, Permission Engine. |
| OQ-11 | **Rank thresholds.** What moves a worker from one rung to the next — the thresholds, who certifies, and whether a rung can be lost? The Certification Center defines them; the thresholds themselves are open. | §22.2 item 13 | Certification Center (§3.8). |
| OQ-12 | **"Years Simulated" definition.** Simulated time or simulated mission count? | §22.2 item 14 | Memory Layer (Experience System), Simulator. |
| OQ-13 | **Browser Manager provider choice.** Browserbase vs Playwright vs self-hosted remote browser. Decided after the Browser Manager MAP, on verified pricing and verified fit — not before. The Oracle VPS question is open; do not create a new Oracle account. | §22.2 item 27 | Browser Manager (§3.12). |
| OQ-14 | **Automation standing authorization.** Level 7 (Automate) turns a repeatable operation into a standing automation. Does a standing automation need a fresh approval card per run, per day, or per mission — or does the mission's authorization cover its runs? | §22.2 item 16 | Permission Engine, Mission Engine. A standing automation is never a standing grant. |
| OQ-15 | **Multi-step approval (R3).** Approve the card-plus-second-confirmation rule for financial classes, github-code, device WRITE, and cloud-compute WRITE — or strike it and keep single-card approval? | §22.2 item 24; Capability Model Q1 | Permission Engine. |
| OQ-16 | **WRITE inside ASSISTED classes (files, local-compute).** The F5 matrix proposes card-per-WRITE-use. Approve that, or is the one-time grant card enough? | §22.2 item 25; Capability Model Q2 | Permission Engine. |
| OQ-17 | **Mission Control command team.** Mission Control was listed as a section but has no command team in the map. Do not invent one. | §22.2 item 8; §16.16 | Mission Engine (Mission Control is a view over the Work Ledger, not a team — unless Daniel rules otherwise). |
| OQ-18 | **DEX Command Council.** The earlier DEX Tribe Architecture paste named a Command Council. It is not adopted. Does it stand or not? The "DEX Lead Tribe" and "Swap Tribe" names likewise appear superseded by the Division model, pending Daniel's confirmation. | §22.2 item 11; §4.1 | Worker Registry, Capability Registry (Zebulun's Divisions). |
| OQ-19 | **Earnings third Tribe — Research or Strategy?** The vNext message named Research; the map named Strategy. | §22.2 item 10; §16.7 | Mission Engine (section command team for Earnings). |
| OQ-20 | **Stewardship; Communications and Health as formal oversight domains.** Where does Stewardship sit — Remiel's Growth / Advancement, or a separate oversight area? Are Communications and Health now formal oversight domains? | §22.2 items 1–2; §15.7 | Angel oversight of the OS (§2.3) — which Angel oversees which OS domain. |
| OQ-21 | **First missions for the six unassigned supervisors** (World Engine, Crypto Intelligence, Opportunity, Earnings, Communications, Strategy — now Reuben + Simeon, Zebulun, Asher Horizon, Asher Earnings, Naphtali, Judah) and for the workers of Tribes whose first missions are defined only at Principal level. By Daniel's rule (no bot sits idle), their first missions must be assigned before those bots are created. | §22.2 item 19 | Mission Engine, Worker Registry. |
| OQ-22 | **Risk and Costs as profile fields.** The 12-field bot profile does not name Risk or Costs. This MAP (following the Expansion Review and the Constitution) recommends carrying them forward. Daniel to confirm. | §22.2 item 20 | Worker Registry (§3.2). |
| OQ-23 | **Builder bots that build more bots.** Improvement 12 lets Joseph (Forge Division) propose a new worker under Daniel's approval. Does the proposal need Daniel's tap per worker, or may a class of workers be pre-approved? | §22.2 item 21 | Worker Registry, Permission Engine. A proposed worker is a package; the package needs its MAP and Daniel's review, like any other. |
| OQ-24 | **A/B fork (standing decision).** The Foundation MAP recommended Option A; Daniel's 2026-12-07 delegation took Option A for the foundation build — but the fork as a standing decision (whether Option B is ever adopted) remains open. | §22.2 item 28 | All components (host-agnostic interfaces; the host decision is Daniel's). |
| OQ-25 | **F5 Approval Matrix staleness.** The matrix cites head `ab9f3bb`, not `8788cbd`. It is a DRAFT and enforces nothing. It needs re-verification at the current head before it is relied on. | §22.2 item 29 | Permission Engine (the matrix is a decision surface the Engine's build must re-verify). |
| OQ-26 | **CoinGecko key mismatch.** The proxy expects `MTI6_COINGECKO_API_KEY`; Netlify was recorded as holding `COINGECKO_API_KEY`. Daniel's pending step is to create `MTI6_COINGECKO_API_KEY` in Netlify (scope Builds + Functions), then redeploy. Do not create a no-underscore variant; do not touch the existing `COINGECKO_API_KEY`; value dashboard-to-Netlify, never through chat. | §22.2 item 30 | Capability Registry (CoinGecko capability's health state) — outside the OS sequence (§6.2). |
| OQ-27 | **Device coverage sequencing, Integration Framework scope, AI API roster, Finance/Crypto read access, device connectivity priority.** Device rollout follows Daniel's device order (phone first, then laptop, then PC, then tablet). Mobile device leg as part of the mobile shell work, or held until after the Five Upgrades? Integration Framework: one category first, or specified whole? Any AI provider added or removed, and free-first as a routing rule or a preference only? Finance and Crypto read access also owner-gated, or READ available to bots under the Permission Engine? Any device connectivity scoped now, or held entirely until after the Five Upgrades? | §22.2 item 33 | Capability Registry, Browser Manager, Memory Layer. |

### New questions this MAP raises

| # | Question | OS impact |
|---|---|---|
| NQ-1 | **Engine vs OS Mission Engine (the §4.3 question).** Does the Intelligence Engine drive the OS's Mission Engine, or is the Mission Engine part of the Intelligence Engine? This MAP's intended division is brain vs machinery (Engine drives), but the ruling is Daniel's. Until he rules, the interface (mission-creation instruction) is fixed and the ownership is flagged in both this MAP and MAP-MISSION-ENGINE.md. | Mission Engine, Workforce Intelligence Engine. |
| NQ-2 | **Who owns the Mission Queue's seed?** The queue's seed is the First Mission Package (§17 of the Constitution) — but the queue is fed by the Engine's Mission Creation, not only by STAR's planning. If the Engine is not yet built, does STAR seed the queue from the First Mission Package, or does the queue stay empty until the Engine exists? | Mission Engine, Workforce Intelligence Engine. |
| NQ-3 | **STAR Direct Staff's Tribe in the Registry.** The Direct Staff report to STAR directly. In the Worker Registry, is their Tribe recorded as "STAR Direct Staff" (a staff, not a Tribe), or are they recorded under a Tribe with a staff flag? The distinction matters for permission scoping (a staff member's ceiling is STAR's, not a Tribe's) and for the shared-pool model (are Direct Staff borrowable by sections?). | Worker Registry, Permission Engine. |
| NQ-4 | **Capability Registry vs Bot Resource Registry Map.** The Registry MAP (`BOT-RESOURCE-REGISTRY-MAP.md`) is the provider/resource inventory; the Capability Registry is the OS component that holds capabilities with owners and permissions. Is the Registry MAP's inventory imported into the Capability Registry as its seed data, or is the Capability Registry seeded separately and the Registry MAP kept as the reference inventory? The 95/111/121/34 UNVERIFIED counts in the Registry MAP must be reconciled before either is used as a seed. | Capability Registry. |
| NQ-5 | **Simulator fake-capital tiers vs real-money surfaces.** The Simulator uses fake-capital tiers ($100–$1,000,000). The Money Radar, Opportunity pipeline, and Swap Desk are observation/preparation-only surfaces. Does the Simulator read live market data (READ) to price its simulations, or does it run on synthetic markets only? A simulator that reads live prices is still simulation — but the read must be permissioned and the data labelled simulated. | Simulator, Capability Registry, Permission Engine. |
| NQ-6 | **Performance Tracking's "Value Produced" measure.** Tasks Completed, Success Rate, Errors, Cost, and Time are measurable from Work Ledger events. "Value Produced" is not defined anywhere in the sources. Is it a Daniel-defined measure, a STAR-assessed measure, or is it dropped from the metric set until it is defined? A metric that cannot be defined cannot be measured, and an unmeasured metric must read NO_DATA, not 0. | Performance Tracking, Worker Registry. |
| NQ-7 | **The OS's own audit of itself.** The Audit Engine audits every component — including the Permission Engine's own decisions and the Audit Engine's own writes. Who audits the auditor? Is there a separate verification pass (Angel oversight via Sariel, Observation / Auditing / Monitoring / Compliance) that independently recomputes the chain, or is chain verification (recomputing the hashes) sufficient? | Audit Engine, Angel oversight (§2.3). |
| NQ-8 | **Cross-device state for the OS.** F4 promises cross-device state (records written on one device readable on another). The OS's components are server-side by design — but Daniel's Dec 5 direction includes bots working offline and on all devices, phone first. Does the OS need an offline-capable mode (a local OS on the device, syncing when online), or is the OS cloud-only with the device as a command surface? The Foundation MAP notes Option A is cloud-only and Option B on his own hardware is the only offline route. This MAP does not decide it; it records that the OS's component boundaries must not assume a single device or a single host. | All components, F4. |

---

## 11. What this MAP does NOT authorize

- No implementation code, no build, no deploy, no `wrangler login`, no secrets entered anywhere, no paid service, no host decision, no key provisioning.
- No F2 Authority build. No enforcement flip. No Runtime start. No worker spawning. No Mission Queue auto-start.
- No Workforce OS build. No Workforce Intelligence Engine build. No Mission Engine, Worker Registry, Capability Registry, Permission Engine, Memory Layer, Training Academy, Simulator, Certification Center, Performance Tracking, Audit Engine, Work Ledger, or Browser Manager build.
- No grant of any permission or capability to any actor, Angel, Tribe, principal, worker, division, or staff member. No approval card. No execution. No activation of the named roster — the named Angels, Tribe Principals, and STAR Direct Staff are proposed/ratified identities, not running entities.
- No creation of a Liquidity, Trading, Yield, or Arbitrage Tribe (they are Divisions), no creation of a DEX Command Council, no creation of a Mission Control team, and no adoption of "14 Tribes" or of "Veteran" as a rank.
- No creation of a Tribe under a functional name. Atlas, Logos, Forge, Cipher, Pathfinder, Horizon, Treasury, Sentinel, Nexus, Foundation, Beacon, and Compass are **Divisions**, not Tribes. No Division holds its own permissions, registry entry, or seat in the hierarchy.
- No change to the code roster. The code's Tribe Registry lists MANASSEH; the Twelve Tribes of Israel list DAN. **Keep Dan** (v1.2 ruling) — Manasseh is reserved as a possible future Auxiliary House / Expansion House / Sub-Order. The code roster must be reconciled to Dan before any Tribe profile is filled from the code roster. Do not silently change the code roster in the meantime.
- No browser automation build (F6, deferred). No Browser Manager. No Browserbase session. No account action.
- No device agent, no device connectivity, no smart-device integration, no cross-device state (beyond what F4 rules).
- No API integration, no provider signup, no API key, no credential. No financial execution, wallet signing, transaction submission, or movement of funds.
- No secret, credential, or key change. No new provider account.
- No change to any default availability in the F5 Approval Matrix. The matrix stays DRAFT pending Daniel's review.
- No main merge, no production change, no PR #1 change, no repo visibility change.
- No ruling on any open item in §10. Those stay open until Daniel rules on exact wording.
- No change to the Nov 29 blanket authorization: it covers P1–P15 plus P-T1 as AUTHORIZE with MAP-first and Daniel's review; the Living Universe package and the API/DEX one-shot are explicitly NOT covered and still need their own go-ahead.

---

## 12. Sources

- `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` — the governing architecture. Ratified 2026-12-07 22:09 EST; v1.2 organizational resolutions 2026-12-07 22:34 EST. Sections cited: §1 hierarchy; §2 Angels; §3 Workforce OS (12 components); §4 Tribes/Divisions (§4.1 DEX Divisions, §4.2 the Merge, §4.3 canonical structure); §5 Supervisors/Workers/Micro Workers/Citizens; §6 rank ladder; §7 Experience System; §8 Capability Model; §9 8-level ladder; §10 Intelligence Fabric; §11 World Engine; §12 Three Phases; §13 Academy/Simulator/Certification; §14 Construction Mode; §15 Workforce Intelligence Engine + First Automatic Rule; §16 Section → Tribe Assignment Map; §17 First Missions; §18 15 improvements; §19 Five Upgrades; §20 End-State Goal; §21 Current State; §22 Open Items; §23 what is NOT authorized.
- `FOUNDATION-ARCHITECTURE-MAP.md` — Foundation stages F1–F5 (F1/F3/F5 landed, F2 not authorized, F4 open), the A/B fork (Option A recommended; Daniel's 2026-12-07 delegation took Option A for the foundation build), and the implementation order within the foundation.
- `BOT-WORKFORCE-EXPANSION-REVIEW.md` — the Five Upgrades and the 15 improvements; current-state assessment at head `8788cbd`; the 12-field bot profile; the five browser worker types; the Browser Manager readiness evaluation.
- `CAPABILITY-MODEL.md` — the permission model: four verbs (READ/WRITE/EXECUTE/OWNER); six levels (NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY); four write categories (Knowledge, Infrastructure, Account, Financial prepare-only); per-domain splits; domain defaults; example profiles; open questions (including RQ5 Angel actor kind).
- W1–W7 owner rulings (Daniel, 2026-11-18 ~02:26 EST) — cited via the Constitution and the Capability Model.
- `BOT-RESOURCE-REGISTRY-MAP.md` — the provider/resource inventory the Capability Registry is broader than (see NQ-4 on the UNVERIFIED-count reconciliation).
- Heads referenced: Constitution head `03756a4` (mobile-assets push, 2026-12-07 21:15 EST); Expansion Review verified at development `8788cbd`; Foundation MAP assessed at `ab9f3bb`. No code claim in this MAP was verified against a fresh live head in this pass — this MAP is a planning document built from the four source documents above, and any build that follows from it must re-verify its code claims against the live head at build time.

*End of MAP. This document proposes; Daniel disposes.*
