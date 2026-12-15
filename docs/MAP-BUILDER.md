# MAP — Builder (Joseph / Forge Division)

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


**Status: MAP / PLANNING DOCUMENT ONLY.** No code was written, nothing was built, nothing was implemented, no enforcement was created, no browser automation was created, no deployment or publication was done, no secret was handled, no signup was made, no API key was collected. This document proposes; Daniel disposes. No build is authorized by it.

**Date:** 2026-12-07. **Historical snapshot** — counts herein
(24 screens, 11 mobile sections) are as of that date; current counts:
web screens 25, mobile 14 sections, DEX58 52 live-leg + 2 structured + 3 gated/no-feed shell + 1 no-live-leg (options) = 58,
API panel 78 keyless after Tier 13 + 7 keyed seams. See
`docs/COUNTS-REFRESH-2026-12-15.md`. Body left as record.
**Governing source:** `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` (the Constitution, v1.2). This MAP follows it exactly. Where this MAP and the Constitution disagree, the Constitution governs.
**Direct sources:** `BOT-DEVELOPMENT-WORKFORCE-MAP.md` (the Bot Development Workforce Map, 2026-11-18 — the six required systems); `missions/04-master-build-roadmap.md` (the Builder Tribe Principal's first mission — Master Build Roadmap, head `8788cbd`); `missions/supporting/s08-builder-feature-inventory.md`, `s09-builder-screen-audit.md`, `s10-builder-responsive-layouts.md`, `s11-builder-missing-screens.md` (the Builder supporting docs); `FOUNDATION-ARCHITECTURE-MAP.md` (Foundation stages F1–F5); `CAPABILITY-MODEL.md` (the permission model).
**Companion MAPs (do not duplicate their detail — reference them):** `MAP-WORK-LEDGER-W4.md` (Work Ledger), `MAP-MISSION-ENGINE.md` (Mission Engine), `MAP-WORKFORCE-OS.md` (Workforce OS). This MAP defines the Builder capability and the interfaces it needs from those three systems; the detail of each system lives in its own MAP.
**Head note:** development head `03756a4` (mobile-assets push, 2026-12-07 21:15 EST). The code at that head is the same as at `8788cbd` plus the mobile branding assets; no claim in this MAP depends on the difference.

---

## 0. How to read this MAP

- **Builder** is a capability, not a running system. It is the capability of Joseph (Forge + Expansion Function) — the Forge Division — to build MTI6: to take a mission from the Work Ledger, do the work in a server-side execution workspace, and return it as a reviewable pull request that Daniel approves before anything lands.
- **This MAP is a plan for Daniel's review.** MAP → REVIEW → AUTHORIZE → BUILD → VERIFY IN PREVIEW → CONTINUE. Nothing in it starts a worker, spawns a Tribe, grants a permission, flips enforcement, starts the Mission Queue, or authorizes a build.
- **Names are used exactly as the Constitution uses them.** The shared architecture names are shared with the other three MAPs (Work Ledger, Mission Engine, Workforce OS). Do not rename anything in this MAP; if a name looks wrong, that is an open item (§11), not a correction to make silently.
- **Honest state is stated once, in §1, and carried through.** Every later section that touches current state refers back to §1 rather than re-claiming it.

---

## 1. Current state — honest

- **The roster is 1 STAR + 12 principals + 0 workers.** STAR is a deterministic DEMO brain plus a key-gated proxy chat that answers NOT_CONFIGURED without a server key. No "STAR ROUTING AUTHORIZED" state exists in code. The 12 principals are a hard-coded roster with all 12 UNASSIGNED and role null; the code roster lists MANASSEH where the Twelve Tribes of Israel list DAN (v1.2 rules: keep Dan; Manasseh is reserved as a possible future Auxiliary House / Expansion House / Sub-Order; the code roster must be reconciled to Dan before any Tribe profile is filled from it — do not silently change the code roster in the meantime).
- **The live app is a React + Vite + TypeScript + Tailwind application** (24 screens/worlds; `src/` is 288 files). The `js/` tree (241 files) is legacy/reference. The app runs green by the Dec 7 assessment's verification at the prior head (tsc 0 errors, build green, route smoke 83/83); that verification was at `ab9f3bb`, not re-run at `8788cbd` or `03756a4` in this task, so build-green at this exact head is carried from the record, not re-claimed here.
- **There is no `.github/workflows` directory.** `.github/` holds only `copilot-instructions.md`. There is no CI, no test runner, no lint/security/accessibility gate in-repo.
- **There is no server-side worker runtime.** The Runtime is on **HOLD**, blocked by **WF-1A-3** per Daniel's own statement of 2026-12-07. No bot, Angel, Tribe, worker, division, Workforce OS component, Training Academy, Simulator, Certification Center, Construction Mode screen, or Citizen in the Constitution is running, existing, or autonomous. There is no worker spawning, no runtime authorization, no worker execution, and no Mission Queue auto-start. The only "workers" are 30 in-page executors that run only while the app page is open, one at a time by default, with auto-dispatch OFF and never persisted. `workerId` is ALWAYS null in WF-2 missions.
- **Foundation:** F1 Identity, F3 Part 1 Audit Integrity (in-page hash chain), and F5 Governance housekeeping landed on development (head `03756a4`). The Control Plane is deployed with its gate OFF and its auth endpoints scaffolding-only. **F2 Authority is NOT authorized. Enforcement is OFF.** `permissions.ts` enforces nothing. The Knowledge Layer gate is the only enforcer for knowledge reads, and it is bypassable by direct adapter calls. The Tool Router stays advisory on its only live path.
- **PR #1 stays on hold** — never resolve its conflicts, merge it, or modify main. Production branch main is frozen.
- **Financial execution is NOT enabled.** `canExecuteTransaction()` returns false unconditionally. Financial classes are TRANSACTIONAL, default UNAVAILABLE, and execution is always UNAVAILABLE; approval authorizes preparation and observation only.
- **DeepSeek is REVOKED.** It is not an AI Provider option anywhere and must not be mapped or used.
- **Tanod is unverified** — reported only by another session, never confirmed from Muse's records. It is NOT presented here as a running system or an established track.
- **What the Builder capability has to work with today (from the Bot Development Workforce Map, head v118, carried forward):** the approval system is the finished part (9 of 11 EXISTS) and the jsdom test suite is the strongest tool (2,241 PASS / 4 FAIL / 13 no-summary at v118; the 4 FAILs are pre-existing stale sw-cache pins). What is missing: no repo write path (no branch creation, no commits, no PR creation), no bot-facing workspace or sandbox, no unified task record, no worker-queryable memory, no linting, no security scans, no accessibility checks. The shape of the work is governance-first, wiring-second.
- **What the Builder's first mission found (Master Build Roadmap, head `8788cbd`):** the platform is a working single-user command cockpit with a real record layer and a real read-governance layer — and no server-side runtime, no durable cross-device state, no workforce, and no browser operation. Everything that makes it feel finished lives in one browser profile. Everything that would make it operational lives in documents, not code. The top finding across all 13 First Mission workstreams: the single most urgent build is the canonical Work Ledger (W4) — it is missing, so missions, assignments, and tasks live in three separate localStorage stores in one browser profile, and routing, scheduling, escalation, and audit all need one record to join on.

---

## 2. Scope — what the Builder capability is, and what it is not

### 2.1 What it is

The Builder capability is Joseph's Forge Division building MTI6. Joseph's function (Constitution §4): **Development, Growth, Construction, Platform Expansion, Innovation.** The Forge Division's workers (Constitution §4.2): **Builders, Developers, Testing Workers, Architecture Workers.** The Section → Tribe Assignment Map (§16.12, Builder / Development) adds the spawn list the Division fields in that section: **Frontend, Backend, Testing, Architecture Workers** — see open item §11.1 (Frontend vs UI Workers) before treating that list as settled.

In the hierarchy (Constitution §1, §4.3):

> Daniel → STAR → Seven Angels (Global Oversight) → Workforce OS → Twelve Tribes of Israel → Divisions → Supervisors → Workers → Micro Workers → Citizens.

And the Constitution Principle (v1.2):

> "Angels oversee. STAR coordinates. Tribes govern domains. Divisions organize specialties. Supervisors manage missions. Workers perform work. Micro Workers scale work. Daniel remains sovereign."

The Builder sits at the Divisions layer and below: Joseph (Tribe) → Forge Division → Forge Supervisor(s) → Builder workers → Micro Workers. A Division is a team inside a Tribe, not a Tribe: it has a mission area and its workers, it reports to its Tribe Principal (Joseph), and it does not hold its own permissions, its own registry entry, or its own seat in the hierarchy.

The Builder capability, in one sentence: **a Builder worker takes a mission from the Work Ledger, does the work in a server-side execution workspace under a tightly-permissioned repo tool, proves it with deterministic tools, and returns it as a reviewable pull request that Daniel approves before anything lands.**

The Builder capability covers:

1. **Building MTI6** — the First Operational Goal (§3). Code, screens, data, documentation, maps, tests, and tooling for the platform itself.
2. **Improving MTI6** — fixing defects found by audit, verification, and continuous discovery (broken systems, stale records, split-brain registries, responsive gaps).
3. **Expanding MTI6** — new screens, new surfaces, new sections, new capabilities, within an authorized mission and its stated scope.
4. **Mapping and documenting MTI6** — the architecture, the Encyclopedia, the World Engine, the taxonomy, the build history, the decisions, and the prohibitions, kept current as the platform changes.
5. **Testing MTI6** — deterministic verification of its own work and of the platform (§7), never by assertion.

### 2.2 What it is not

- **Not a money capability.** The Builder does not chase money, automation, or execution (First Operational Goal, §3). Financial execution is NOT enabled and is not part of this MAP. A Builder worker never signs, broadcasts, moves funds, connects a wallet, or executes a transaction.
- **Not a browser capability.** Browser operation is Stage F6, deferred, and the Browser MAP is parked and not authorized. A Builder worker does not operate a browser session, fill or submit a form, or act inside a website. Browser *testing* of its own work (§7.5) is a deterministic check run in a workspace, not browser operation on Daniel's behalf — and the two must not be conflated.
- **Not a deployment capability.** A Builder worker never deploys, never launches or rolls back a deployment, never merges a protected branch, and never touches main/production (§5, §8).
- **Not a standing authority.** A Builder worker holds no permission by virtue of existing, being a Builder, or holding a rank (§9). Every permission is granted, scoped, and expirable, and every owner-gated action needs Daniel's tap on that specific action.
- **Not a self-replicating capability — yet.** Builder bots that build more bots (Constitution §18 improvement 12) stay owner-gated under Daniel's approval; whether a proposal needs his tap per worker or a class may be pre-approved is open (§11.6). This MAP does not authorize a Builder worker to create another worker.
- **Not a running system.** No Builder worker is running, no code is being written by a worker, and no Builder mission is executing. This MAP is the plan; the build of the capability itself still needs Daniel's review and authorization (MAP → REVIEW → AUTHORIZE → BUILD).

### 2.3 The first mission — Build MTI6

The First Operational Goal (ratified 2026-12-07 22:09 EST, Constitution §12.1):

> **DO NOT CHASE MONEY, DO NOT CHASE AUTOMATION, DO NOT CHASE EXECUTION. First objective: Build MTI6.**

Phase 1 is **Build the Builders** (§12.1): when the workforce first comes online, its first full-time job is to build MTI6 itself — Build, Improve, Expand, Map, Document, Test MTI6. Bots do not sit waiting for instructions. The Constitutional Rule (ratified): **"No worker waits for instructions when work is discoverable."** Find Gap → Create Mission; Find Missing Data → Create Mission; Find Missing Screen → Create Mission; Find Missing Relationship → Create Mission; Find Missing Documentation → Create Mission.

The Builder Tribe Principal's first mission is the **Master Build Roadmap** (`missions/04-master-build-roadmap.md`, Daniel 2026-12-07 21:09 EST): audit platform build status and produce the roadmap. Its supporting missions feed it:

- **S08 — Builder Supervisor, feature inventory** (`s08-builder-feature-inventory.md`): every feature/surface and its state (LIVE / PARTIAL / RECORD-ONLY / DEMO / DISABLED / MISSING / UNVERIFIED).
- **S09 — UI Worker 001, screen audit** (`s09-builder-screen-audit.md`): all 24 web screens + the 11 mobile sections.
- **S10 — UI Worker 002, responsive layouts** (`s10-builder-responsive-layouts.md`): where layouts break or are untested (code-level risk, UNVERIFIED-live — no live browser check was part of that task).
- **S11 — Builder Worker 003, missing screens** (`s11-builder-missing-screens.md`): screens the vision requires that do not exist.

The roadmap's build order (dependency order, §4 of the roadmap) is the work queue the Builder capability exists to execute, once authorized:

1. **Finish the foundation trust layer (F1–F5)** — identity, authority, audit integrity, durable state, governance — because every later capability stands on it or bypasses it.
2. **Build Daniel's Five Upgrades in his refined order** — Permission Engine, Workforce Registry, Mission System, Browser Manager, Knowledge & Memory — because those turn individual assistants into a coordinated workforce. (Note the deliberate inversion: the Browser Manager is Upgrade #4 but builds last, because it depends on the Permission Engine, the Work Ledger, the vault design, and a deployed Control Plane.)
3. **Wire the shared packages and the mobile app** — because the phone is Daniel's first device and it currently has no working surface.
4. **Complete the Crypto World and opportunity surfaces** (DEX-1..DEX-8, lending legs, Flash Loans and Liquidations as observation-only screens) — because the money surfaces are the thinnest live data in the platform.
5. **Build browser capability last, governed read-only first** — because there is no server-side caller, no Work Ledger, and no vault for it to stand on today.

Nothing in phases 2–5 can start safely until phase 1 lands. That is the roadmap in one sentence, and it is the Builder's standing work queue — subject always to a MAP first and Daniel's review and authorization per package.

### 2.4 Construction Mode — the dashboard the Builder feeds

Construction Mode (Constitution §14, Correction #8) is the platform's master build screen — the dashboard for Phase 1 and the "see the city being built" view. It shows:

- **Completion %**
- **Open Components**
- **Missing Components**
- **Active Build Missions**
- **Assigned Workforce**
- **Blocked Dependencies**

Construction Mode is a **NEW proposed dashboard / screen — it does not exist.** There is no live workforce view, no build-progress surface, and no mission board showing workers at work; the Bot Operations screen exists as a record surface and the Mission System as a record layer, but neither shows live work because there is no live work. **Do not present the Completion % as a measured number:** the "72%" example in the Constitution was illustrative, and no completion percentage is measured today.

Construction Mode is built from the First Mission deliverables — the Master Build Roadmap, the feature inventory (S08), and the missing-screens map (S11) are its seed data — and it is the screen the Mission System and the Workforce OS report into. The Builder capability feeds Construction Mode in this way:

- Every Builder mission lives in the Work Ledger (§6) and carries a status; Construction Mode reads **Active Build Missions** and **Assigned Workforce** from the Ledger, not from a worker's self-report.
- **Open Components** and **Missing Components** come from the Builder's own audit outputs: the feature inventory (S08), the screen audit (S09), the responsive audit (S10), and the missing-screens map (S11), kept current as Builder missions close.
- **Blocked Dependencies** come from the mission records' dependency fields and from the roadmap's blockers (F2 authorization, the A/B fork ruling, the API/DEX one-shot go-ahead, the Lane B storage ruling, the Runtime HOLD / WF-1A-3).
- **Completion %** is a derived number, computed from the Ledger and the inventory — never asserted, never pasted from a report, never read from a DEMO surface. Until the derivation rule is defined and the underlying records are durable, Completion % reads UNMEASURED, not zero and not a guess. (The truth discipline: 0 stale ≠ UNMEASURED stale ≠ UNKNOWN freshness; UNMEASURED ≠ 0; NO_DATA ≠ 0.)

Construction Mode itself is not built by this MAP — it needs its own MAP and Daniel's review. This MAP defines only what the Builder capability must record so that Construction Mode can later be a true view over it, rather than a second, competing record.

---

## 3. How Builder workers build MTI6 — the build flow

### 3.1 The flow, end to end

One mission, one branch, one reviewable PR. The flow is:

```
Mission (Work Ledger)
  → Objectives (mission broken into objectives)
    → Subtasks (objectives broken into subtasks)
      → Worker (a Builder worker assigned to a subtask, within scope)
        → Branch (one controlled working branch per task, in the workspace)
          → Code (changes on that branch only)
            → Tests (deterministic gates, §7 — AI "looks good" is NOT a pass)
              → Reviewable PR (the only delivery channel)
                → Preview (Deploy Preview #1 verification)
                  → Daniel approval (his tap on the approval card)
                    → Merge (by Daniel's authorization, never by the worker)
```

Each step is a record before it is an action: the mission, its objectives, its subtasks, the assigned worker, the branch, the test evidence, the PR, the preview result, and the approval decision all live on the Work Ledger record (W4) for that work item. If a step cannot be traced to a task ID, a Daniel instruction, and test evidence, it did not happen — the same truth discipline as the rest of MTI6 (measured-or-UNKNOWN, never claimed).

The orchestration shape is Daniel's example from the Bot Development Workforce Map (§3), restated for the Builder leg of a mission:

1. **Architecture worker** inspects the existing system — reads the current HEAD, the relevant maps, the registry, and the taxonomy; reports what exists before anything is proposed. (Uses knowledge retrieval + repo read access.)
2. **Research workers** gather current, sourced information — provider docs, free-tier terms, chain/protocol facts — each claim with its official source and verification date.
3. **Data workers** map the entities and relationships — new records against the canonical taxonomy; conflicts and stale states measured, never assumed; provenance recorded at record level.
4. **Builder workers** implement on a controlled branch — one branch per task, commits on that branch only, no touching main, no touching the screens family unless the assignment says so. (Background-work boundary, Daniel 2026-11-17 ~22:28 EST: when working in the background, do NOT touch the screens family — the app's screens/routes stay untouched. Non-screen work may continue.)
5. **Test workers** run deterministic harnesses — the package harness plus the full suite; baselines must not move; failures are reported as failures, never smoothed over.
6. **Security workers** inspect dependencies, secrets, and permissions — secret scan, dependency scan, permission check against the grant model; any secret-shaped value fails the build.
7. **UI workers** validate phone, tablet, and desktop behaviour — Deploy Preview checks at each tier; version chip, Globe counts, and health panel verified live.
8. **Documentation workers** update architecture and checkpoint records — the map, the per-version report, MEMORY.md entries, and the handoff record.
9. **Release worker** generates a preview — Deploy Preview build; version verified serving before any "shipped" claim.
10. **STAR reports** results, evidence, failures, costs, and owner decisions to Daniel — what passed, what failed, what it cost in quota/credits, and which decisions are his.
11. **Nothing owner-gated advances without his approval** — a push needs his tap; a merge, a production change, a paid activation, or a wallet action needs his explicit authorization; the task record stays open on the owner-gated decision until he rules.

**Failure handling (applies at every step):** a step that fails stops its own chain and reports the failure with evidence; it never silently retries against a quota, never invents a passing result, and never advances an owner-gated item to compensate. A failed step's task status is FAILED with the reason recorded — the same honesty rule as `getWorkersActive()` returning 0 / NOT_CONNECTED rather than a guessed number.

### 3.2 The rules that bind every step

- **A worker NEVER merges a protected branch unauthorised.** Merging is not a bot capability at all. There is no merge path in any code today (Bot Development Workforce Map A6, EXISTS by construction + by rule), and the Builder build must not create one. A Builder worker produces a reviewable PR; a human — Daniel, by his explicit tap — merges it.
- **A worker NEVER touches main/production without Daniel's explicit, specific approval.** Main is frozen. Production is main. PR #1 stays on hold. No force-push, no reset of development, no repo recreation, no visibility change, no Netlify settings change — all need Daniel's explicit, specific approval (§8).
- **A worker operates only within its assigned scope:** actor, tool set, access kinds, mission/task binding, and time bound. Scopes end at mission terminal and narrow tighten-only. Any action outside its scope is refused.
- **One branch per task; commits on that branch only.** A worker does not commit to development directly, does not commit to another worker's branch, and does not touch files outside its assignment. The screens-family boundary (§3.1 step 4) applies to background work.
- **Verification is against the live branch, not a pasted report.** When Daniel asks "Is this done", the answer comes from a fresh live-head check, not from a pasted report. When paste and live head conflict, the paste is stale and the live head governs. (See §10.)
- **No worker waits for instructions when work is discoverable.** When a Builder worker (or the Workforce Intelligence Engine, once it exists) finds a gap, missing data, missing screen, missing relationship, or missing documentation, it creates a mission — it does not sit idle. Creating a mission is not the same as executing it: mission creation proposes work; execution still runs through the flow above and the gates in §8.

### 3.3 Teamwork — multi-Tribe missions

Builder work is rarely a single worker. Constitution §18 improvement 6 (Add Teamwork) and improvement 7 (Add Mission Chains) define the shape: **Research → Knowledge → Builder → Testing → Security workers on the same mission together**, as a chain — Mission → Objectives → Subtasks → Workers → Results — not as single tasks. The Mission Engine (companion MAP) owns the chain; this MAP owns only the Builder leg's obligations inside it:

- The Builder leg receives its subtask with its inputs attached (the architecture report, the research, the data mapping) and returns its outputs attached (branch, commits, test evidence, PR).
- The Testing leg and the Security leg run after the Builder leg and can send the work back: a failed deterministic gate returns the subtask to the Builder worker with the failure evidence attached — it does not advance to review.
- A mission that spans Tribes keeps each worker's Tribe and role: a team is a mission label, not a new identity (Special Forces Teams, §18 improvement 13). Members keep their Tribe and Role.
- Tool ownership (improvement 11): **Joseph (Forge Division) → GitHub Tools.** Every tool has an owner; every use is traceable. The Builder's tools are the GitHub tools, the workspace tools, and the deterministic tools — owned by the Forge Division, used only inside a granted scope, and recorded with the call envelope (§6.4).

---

## 4. The server-side / GitHub execution workspace

### 4.1 The structural rule

**The static PWA can never be the workspace.** A browser app has no shell, no Git, no filesystem write access, and no code sandbox. The development workspace must live server-side — in the Control Plane or in GitHub Actions — never in the cockpit itself. (Bot Development Workforce Map §2B — the most important structural point in that map.)

What exists today is Muse-the-assistant's workspace (this VM: shell, Git, Node, jsdom harnesses, Deploy Preview checks, `/tmp` and `~/workspace/mti6/`). That is the *pattern* the workforce workspace must follow, but it is not a bot-facing system: no MTI6 bot can invoke any of it, there is no per-worker isolation, and no sandbox boundary.

### 4.2 The three workspace classes (W2, as ruled)

W2 (2026-11-18) rules a **HYBRID**:

- **(a) Control Plane sandboxes for general work.** The Control Plane (W1: command/policy/task/identity/audit authority) hosts sandboxes for work that is not repo work.
- **(b) GitHub Actions / agent workspaces for repo work.** Repo work — branches, commits, tests, PRs — runs in GitHub-side workspaces. This is the Builder's primary workspace class.
- **(c) The assistant VM is not the permanent foundation.** The pattern is instructive; the VM itself is not the workforce's home.
- **The static PWA never hosts the workspace.**

The external model for the GitHub side is GitHub Agentic Workflows + the Copilot coding agent (Bot Development Workforce Map §4, VERIFIED from GitHub's own docs 2026-11-18): read-only by default; writes only through declared safe outputs applied by a separate job; human review in the loop; pull requests never merged automatically; agents in firewalled containers with network isolation and tool allowlisting; deterministic operations (builds, tests, linting, deployments) stay deterministic and AI adds investigation, triage, review, and generation. Two limits recorded from that model: the Copilot cloud agent requires a paid Copilot plan (Pro / Pro+ / Business / Enterprise) and each cloud-agent session has a maximum execution time of 59 minutes; whether Agentic Workflows is generally available, and whether a `merge-pull-request` safe output exists, were UNVERIFIED at map time and must be re-checked against current docs before relying on either. **The safe statement, verified from GitHub's own docs, is: human approval and merge control is the design, and agent outputs are reviewable before they land.** This MAP adopts that as the Builder's delivery rule regardless of which GitHub mechanism is ultimately chosen.

W1's ruling constrains the choice: **(c) BOTH** — GitHub agent/workflow + MTI6 Control Plane as command/policy/task/identity/audit authority; no broad permanent GitHub token in workers. The Control Plane is the authority; GitHub is the workshop. A Builder worker's git operations are therefore always *mediated*: the Control Plane authorizes the task, the scope, and the tools; the GitHub-side workspace performs the git operations inside that authorization.

### 4.3 Workspace requirements

Each Builder worker needs its own scoped workspace. The requirements (Bot Development Workforce Map §2B, B1–B8):

| # | Requirement | What it means for the Builder |
|---|---|---|
| B1 | Filesystem | A bot-facing filesystem with per-worker directory scoping. A worker reads and writes only inside its own workspace directory and its assigned branch checkout. It cannot touch canonical files outside its assignment. |
| B2 | Git | Bot-facing Git: clone/fetch, checkout, branch, commit, push to its own branch, open a PR. No direct push to development or main; no merge operation exposed to the worker at all. |
| B3 | Terminal / shell | A bot-facing shell with a command allowlist. The worker runs only listed commands (git, package tools, test runners, linters, scanners). Arbitrary shell is not a worker capability. |
| B4 | Package / runtime tools | Node + the repo's tooling (test harnesses, suite runner) available bot-facing, so the worker can run the same deterministic checks a human would run. |
| B5 | Browser testing | Bot-driven browser testing (Deploy Preview checks at each tier; version chip, Globe counts, health panel verified live). No automated UI regression suite exists today; the responsive/viewport harness is a W5 deliverable (§7.5). |
| B6 | Code sandbox | A sandbox that runs server-side with network controls. The external model is GitHub's firewalled container per agent job. The sandbox must run server-side (Control Plane or Actions), never in the PWA. |
| B7 | Temporary working directories | Per-worker temp dirs with a cleanup/retirement sweep. A worker's workspace is created on assignment and retired on mission terminal (completion, cancellation, timeout, security, or Daniel's order) — retired, not deleted without record: identity, assignment, actions, outputs, costs, and evidence become historical records (W3 rule). |
| B8 | Controlled network access | A per-worker network policy: an egress allowlist, not open internet. The pattern exists (the Netlify proxy's closed allowlist; server-side key custody). No bot network policy exists today — no per-worker allowlist, no egress control — and the Builder build must create one before any worker runs. |

### 4.4 Isolation

- **One worker, one workspace, one branch.** Workers cannot overwrite each other's work. A worker's filesystem, branch, and temp dir are its own; sharing happens through the Work Ledger record (artifacts, evidence, PR), not through shared directories.
- **Workspace lifetime = mission lifetime.** The workspace is created on assignment and retired on mission terminal. Retirement is not deletion (W3): the record survives; the working copy does not linger as a live surface.
- **No canonical file is writable from a workspace except through the assigned branch.** The workspace holds a checkout of the assigned branch; the canonical stores (Encyclopedia, World Engine, taxonomy, registry) are read through the Knowledge Layer gate, and any change to them is a change on the branch, reviewed as a PR — never a direct edit to a live store.
- **Network isolation.** The sandbox's egress is the allowlist (§4.3 B8). A worker that needs a source outside the allowlist does not fetch it anyway — it records the need as a mission finding and waits for the allowlist (or Daniel) to rule.
- **No credential ever enters the workspace.** See §5.3. The workspace contains code and test tooling, never keys, tokens, or signing material.

### 4.5 What is NOT decided here (W1/W2 open detail)

W1 and W2 are ruled as BOTH / HYBRID, but the implementation choice underneath them — how much git code MTI6 writes itself in the Control Plane vs how much it delegates to GitHub-side agents — is a build decision for the Builder build MAP, not settled by this MAP. The decision must be recorded with its evidence (current GitHub docs, verified pricing, verified fit) before the build starts, and it must preserve the ruled constraints: Control Plane as authority, GitHub as workshop, no broad permanent token in workers, PRs as the only delivery channel, human merge control.

---

## 5. Authenticated, tightly-permissioned repo tooling

### 5.1 The principle

The repo is private and single-user; the workforce's repo access is **Daniel's access, delegated under his approval — not a separate GitHub identity with standing write rights.** (Bot Development Workforce Map §2A.) Read access must be authenticated server-side (private-repo reads need a token that never enters the client — the same custody rule as API keys). Write access must be *mediated*: branches and commits are created in a controlled workspace, PRs are the only delivery channel, and merging is not a bot capability at all.

### 5.2 What the tooling may do

| Capability | Level | Notes |
|---|---|---|
| Read repository / search code | READ | Authenticated server-side. Today: public GitHub API only, unauthenticated (`js/github-dev.js`, 186 lines — `getRepo`, `getPullRequest`, `getBranches`). No authenticated read, no code-search API, no private-repo access. The Builder build must add authenticated server-side read; the client never holds the token. |
| Read branches and commit history | READ | Branches: yes today (branch SHA via `b.commit.sha`). Commit history: no — no commit-list reader exists in the repo. The Builder build must add it. |
| Create controlled working branches | READ_WRITE_APPROVAL | One branch per task, in the controlled workspace, under the mission's scope. Gated on the worker runtime (W3) and on W2 (where bot git operations run). No branch-creation path exists anywhere today. |
| Create commits | READ_WRITE_APPROVAL | Commits on the assigned branch only. No commit path exists today. |
| Produce reviewable pull requests | READ_WRITE_APPROVAL | The only delivery channel. No PR-creation path exists today. The external model is GitHub Agentic Workflows' `create-pull-request` safe output. |
| Merge a protected branch | OWNER_ONLY (Daniel only) | **Never a bot capability.** Holds by construction + by rule today: no merge path exists in any code; main is frozen; PR #1 is on HOLD by standing owner order; push discipline requires a Daniel-tapped approval card (no silent auto-push). The Builder build must not create a merge path. |

### 5.3 What the tooling may NOT do

- Never merge a protected branch without Daniel's authorization — in fact, never merge at all (§3.2).
- Never push to main or development directly. A worker pushes only to its own assigned branch.
- Never force-push, reset development, recreate the repo, change visibility, or change Netlify settings (§8).
- Never hold a broad permanent GitHub token. Whatever the host, worker-side GitHub access stays scoped and short-lived (Foundation MAP §2.1 requirement 5; W1 constraint).
- Never expose a credential to the worker, the workspace, the browser, or a log. See §5.4.
- Never use an unauthenticated read as the basis for a private-repo claim. If authenticated read is unavailable, the read result is NO_DATA / UNVERIFIED, not a guessed state.

### 5.4 Credential handling — the secret-handling law

Keys live **only** in provider dashboards, Daniel's vault, and Netlify environment variables behind the proxy. **Never** in frontend JS, git, IndexedDB, localStorage, logs, screenshots, docs, or World Engine records. The standing rules, restated for the Builder:

- **No broad permanent GitHub token in workers** (W1). Worker-side GitHub access is scoped and short-lived; the Control Plane is the command/policy/task/identity/audit authority and GitHub Actions remain the coding workshop.
- **Keys are pasted only into Netlify encrypted secret fields** (or the equivalent provider dashboard), by Daniel himself; never into chat, GitHub, source code, screenshots, or messages.
- **Secret-shaped values fail the build.** The secret ban is enforced by validation in four places today (ModelRouter `SECRET_KEY_PARTS`, Resource Engine `secretKeyErrors`, BotOpsModel task validation, ToolRouter) — and the Security leg's secret scan (§3.1 step 6, §7.4) is the deterministic check that enforces it on Builder output. Any secret-shaped value in a Builder worker's branch fails the gate.
- **KEY STORED ≠ connected.** State chain: KEY STORED → BACKEND CONFIGURED → CONNECTION TESTED → PROVIDER AVAILABLE → STAR ROUTING AUTHORIZED. Do not silently connect STAR to Claude or consume API credits merely because the key exists. Claude must eventually enhance STAR, NOT replace the canonical World Engine truth layer; deterministic World Engine/STAR answers stay intact.
- **Duplicate-key cleanup is pending and is NOT this MAP's work:** review the older "MTI6" and "STAR fallback" keys in the Claude console and retire ones certain to be unneeded — do not delete keys without Daniel's say-so.
- **Bots never directly own credentials.** Credential delegation, when it is designed (F1 + F2), is short-lived, scope-bound, single-purpose tokens issued server-side, revocable, never stored in the browser, never visible to the worker. Until that design exists and is approved, no Builder worker holds any credential at all — it holds a task, a scope, and a workspace.

### 5.5 Tool ownership

Constitution §18 improvement 11: **Joseph (Forge Division) → GitHub Tools.** The Forge Division owns the GitHub tooling. Ownership means: the Division defines which GitHub tools exist in the Capability Registry, which scopes they may be used in, and what their safe outputs are — and every use is traceable through the Audit Engine with the call envelope (§6.4). Ownership does not mean the Division can grant itself a permission: a grant comes from Daniel only, and the Permission Engine (F2, not authorized) is the enforcement point.

---

## 6. Dependencies — what the Builder needs from other systems

The Builder capability does not stand alone. It needs missions to work from, a Ledger to record them in, a router to deliver them, an authority to enforce its permissions, an audit trail to record its actions, and a registry to say which tools it may use. Each of those systems has its own MAP; this section states the interface the Builder needs from each, and nothing more.

### 6.1 Work Ledger (W4) — the canonical task/work record

- **Owner MAP:** `MAP-WORK-LEDGER-W4.md`. **Constitution:** §3 (Work Ledger is a component of the Workforce OS, ratified), §12.1/W4 ruling (2026-11-18).
- **What the Builder needs from it:** the canonical Work Item record — work ID, parent work ID, Daniel's originating instruction, STAR interpretation, Tribe, worker(s), status, dependencies, artifacts, evidence, branch, test/security results, provenance, cost, approval status. Builder missions live in the Work Ledger. Mission Control is a view over it; existing task systems are migrated or bridged, not destroyed.
- **Interface:** a Builder worker reads its mission from the Ledger, writes its progress to the Ledger (checkpoints as records: branch state, harness results, open decisions at that moment), attaches its evidence to the Ledger (test results, PR link, preview result), and leaves the Ledger record open on any owner-gated decision until Daniel rules. The Ledger is the report's source when STAR reports to Daniel (§3.1 step 10).
- **Current state:** the Work Ledger is MISSING. Missions, assignments, and tasks live in three separate localStorage stores in one browser profile (worker tasks in `mti6_worker_tasks_v1`, assignments in `crypto-bot-assignments.js`, Mission Control user tasks in IndexedDB). The Builder cannot run until the Ledger exists — see §10 (rollout order).
- **What this MAP does not do:** it does not design the Ledger's store, schema, or migration. That is the Work Ledger MAP's work.

### 6.2 Mission Engine — routing

- **Owner MAP:** `MAP-MISSION-ENGINE.md`. **Constitution:** §3 (Mission Engine is a component of the Workforce OS), §15 (Workforce Intelligence Engine), §18 improvements 6–7 (teamwork, mission chains).
- **What the Builder needs from it:** mission routing — Mission → Objectives → Subtasks → Workers → Results — and the mission lifecycle (mission chains, teamwork chains, scheduling, escalation). The Mission Engine routes Builder missions to Joseph / Forge Division. The Builder does not route itself a mission; it receives a subtask with its scope, its allowed tools, its branch, and its time bound attached.
- **Interface:** the Mission Engine delivers a subtask to a Forge worker; the worker returns results, evidence, and status to the Mission Engine, which records them on the Work Ledger. The Engine's Mission Creation step (First Automatic Rule, §15.5) is what turns a discovered gap into a Builder mission — but mission *creation* is not mission *execution*: the created mission still waits for routing, scoping, and (where owner-gated) Daniel's approval before a worker acts.
- **Open interface question (carried, not resolved):** Workforce Intelligence Engine vs OS Mission Engine — does the Intelligence Engine *drive* the OS's Mission Engine, or is the Mission Engine *part of* the Intelligence Engine? (Constitution §22.2 item 4.) The Builder MAP needs the answer before it can state which engine hands it a subtask; until Daniel rules, this MAP records both engines as distinct and does not assume either relationship.
- **What this MAP does not do:** it does not design routing, scheduling, chains, or lifecycle. That is the Mission Engine MAP's work.

### 6.3 Permission Engine (F2) — enforcement

- **Owner:** Foundation F2 Authority work. **Constitution:** §3 (Permission Engine is a component of the Workforce OS), §8 (Capability Model), §19 Upgrade #1.
- **What the Builder needs from it:** the Capability Model made executable — the per-actor, per-domain decision (NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY) that refuses anything outside the actor's scope. It is the enforcement point for every other component, including the Builder's repo tooling (§5) and workspace (§4).
- **Current state:** **F2 is NOT authorized. Enforcement is OFF.** `permissions.ts` enforces nothing. The Builder capability as designed here assumes the Permission Engine exists; the Builder capability as *built* cannot exist until F2 is authorized and built. Until then, the Builder's permissions in this MAP are a design vocabulary, not grants.
- **What this MAP does not do:** it does not design the Permission Engine, the vocabulary mapping (seven-word `permissions.ts` vocabulary vs the six-level scale — Constitution §22.2 item 26, for the F2 MAP), or the enforcement flip. The flip itself has its own rule: enforcement flips on only after the client is proven able to pass the gate — flipping early bricks STAR and Transitland.

### 6.4 Audit Engine — every Builder action audit-logged

- **Owner:** Foundation F3 Audit Integrity (server-side half) + Constitution §3 (Audit Engine is a component of the Workforce OS). **Owner MAP for the record shape:** the Audit Trail as specified in `src/audit-trail.ts` and the Foundation MAP §2.3.
- **What the Builder needs from it:** every Builder action recorded with the **call envelope** — WHO, WHICH BOT, WHAT TASK, WHICH CAPABILITY, WHICH DATA, WHAT AUTHORITY, WHAT IT COST, WHAT RESULT — and chained into the Audit Trail. **A worker that cannot be audited cannot run.**
- **Interface:** the Builder worker's every repo action (read, branch, commit, PR, test run, preview check) writes an audit record carrying the mission/task ID, the actor (worker identity + Tribe + Division), the capability used, the data touched, the authority (scope/grant reference), the cost (quota/credits), and the result. The approval field (`approvedBy: 'owner'` only, scope/reason/channel/ref) is carried on every record that required Daniel's approval. Approval evidence is never evicted; operational records rotate only into an archive, never silently destroyed.
- **Current state:** the record shape is good (36-action vocabulary, approval field, in-page hash chain since F3 Part 1); integrity is zero server-side (the AuditTrail Durable Object returns 503 NOT_CONFIGURED; logs are capped at 200 and deletable; successful Knowledge Layer reads are deliberately never logged; self-reads are deferred/unruled — Q2/Q2a/Q3). No `BROWSER_*` audit action exists. The Builder build must not assume the server-side Audit Engine exists — it needs F2/F3 first.
- **What this MAP does not do:** it does not design the Audit Engine, the hash chain, or the Q2/Q2a/Q3 rulings. Those are F3 work and Daniel's rulings (§11.4).

### 6.5 Capability Registry — what build tools a Builder worker may use

- **Owner MAP:** `MAP-WORKFORCE-OS.md` (Capability Registry is a component of the Workforce OS, Constitution §3). **Related:** `BOT-RESOURCE-REGISTRY-MAP.md` (the provider/resource inventory).
- **What the Builder needs from it:** the registry entry for every build tool — what exists, what it does, who uses it. A Tribe, a screen, or a worker does not hard-code a provider — it draws the capability from the registry. For the Builder: GitHub tools (owned by Joseph / Forge Division, §5.5), workspace tools, deterministic tools (§7), and the model pool (the 12-provider shared LLM pool, free-first — no provider permanently assigned to one bot; do not build around any single free model, several expire soon).
- **Interface:** a Builder worker's subtask names the capabilities it may use by registry entry, not by vendor name; the worker's scope names the tool set; any tool not in the registry, or not in the scope, is refused. The Capability Registry and the Worker Registry sit alongside each other as components of the OS, each entry in one referencing entries in the other (Constitution §3, resolved).
- **What this MAP does not do:** it does not build the Capability Registry or the provider inventory. That is the Workforce OS MAP's work and the registry map's work.

### 6.6 The other dependencies, named once

- **Foundation F1 Identity:** Builder workers act under token-bound sessions, not self-asserted strings. Until F1's server-side JWT verification and token-bound sessions exist, a Builder worker's "identity" is a record, not a proof. The Builder build depends on F1.
- **Foundation F4 Durable State:** the Work Ledger, the Worker Registry, and the Mission Engine cannot be durable on localStorage. The Builder's missions, evidence, and history depend on F4.
- **Foundation F5 Governance:** the per-action approval matrix must exist before any Write-class capability is built. The Builder is a Write-class capability. The matrix content is Daniel's — he is the only grantor/approver — and the matrix is currently a DRAFT citing head `ab9f3bb`, needing re-verification at the current head before it is relied on (§11.5).
- **Knowledge & Memory Layer (Upgrade #5) and W6:** Builder workers need worker-queryable retrieval over MTI6 architecture, the Encyclopedia, the Crypto World taxonomy, the World Engine, design rules, past decisions, the current checkpoint, build history, owner prohibitions, and open decisions — with provenance (which record, which version, when retrieved). Today retrieval is keyword search over local records only; no vector retrieval. W6 rules keyword now + vector layer. The Builder build needs the keyword layer first and the vector layer as retrieval infrastructure, never canonical truth.
- **Resource / Quota Engine:** hundreds of workers share provider capacity centrally (best capable → free capacity remaining → fastest acceptable → privacy permitted → fallback → local). The Builder's model use is costed and recorded per mission (§6.4); there is no measured provider spend anywhere today, and the Builder build must not assume quota routing exists until it is built.
- **Training Academy / Simulator / Certification Center (§13):** a Builder worker does not graduate to real work because it was built; it graduates because it proved competency in simulation (Phase 2). The rank ladder (§9) is read from the Experience System record and validated by the Certification Center. None of the three exists today; the Builder build must not assume a certified workforce exists until the Academy, Simulator, and Certification Center are built and Daniel has reviewed them.

---

## 7. Deterministic build tools — the gates

### 7.1 The rule

**AI "looks good" is NOT a pass.** A Builder worker's output is *unproven* until a deterministic tool says otherwise. This is the system's immune system, and it is the same rule GitHub draws for Agentic Workflows: deterministic operations (builds, tests, linting, deployments) stay deterministic; AI does investigation, triage, review, and generation. An AI worker saying "this is allowed" is not a grant; an AI worker saying "this passes" is not a PASS.

### 7.2 The deterministic gates — what must pass before a PR is reviewable

A Builder worker's PR is not reviewable until every applicable gate below passes with recorded evidence attached to the Work Ledger record. A gate that did not run is UNMEASURED, not passed. A gate that failed blocks the PR; the failure is reported with evidence and the subtask returns to the Builder worker.

| # | Gate | What it checks | State today (head `8788cbd` / v118) | Builder requirement |
|---|---|---|---|---|
| 1 | **Tests** | The package harness plus the full suite; baselines must not move. | EXISTS — the jsdom suite is the strong part: 2,241 PASS / 4 FAIL / 13 no-summary at v118 (4 FAILs are pre-existing stale sw-cache pins); per-package harnesses in `~/workspace/mti6/papers/tests/`; runner `~/workspace/mti6/run-full-suite.sh`. | Every Builder PR runs the package harness + the full suite; the suite totals are attached as evidence; a baseline move is a failure, not a note. |
| 2 | **Linting** | Code style and static errors, without a bundler. | MISSING — no ESLint/Prettier config, no `package.json`, no lint step in the suite runner. | W5 decision: pick the tools (vanilla-JS-compatible, zero-build — and now TypeScript-aware, since the live app is React + Vite + TypeScript, not vanilla JS). The lint surface must be chosen before the first Builder PR, not after. |
| 3 | **Validation harnesses** | Per-package validation with pass/fail counts. | EXISTS — per-package harnesses are the validation mechanism (e.g. transitland-globe-test.js 58/0, transitland-router-test.js 90/0, transitland-proxy-test.js 75/0). New packages ship with their harness. | Every new package a Builder worker creates ships with its harness. A package without a harness is not reviewable. |
| 4 | **Schema checks** | Canonical-record schemas; validation inside modules. | PARTIAL — validation exists inside modules; no repo-wide schema check; no canonical-record schema test. | A repo-wide schema check for canonical records (Work Ledger, mission, audit, registry) is a Builder-build deliverable; until it exists, schema conformance is checked per-module and recorded as such. |
| 5 | **Security scans** | Secret scan, dependency scan, vulnerability scan, permission scan. | MISSING — no automated scan: no secret scan in any harness or runner (secret-scanning before backup uploads is manual), no dependency scan, no permission scan. | W5 decision: pick the scanners. Any secret-shaped value fails the build (§5.4). A Builder PR with no security-scan evidence is not reviewable. |
| 6 | **UI regression checks** | Automated UI regression; preview verification at each tier. | PARTIAL — preview verification is manual (agent loads Deploy Preview #1, checks Globe, health, version). No automated UI regression suite; responsive-phases extractor was fixed by hand (166/0). | The manual preview check (§10) remains until an automated UI regression suite exists; the suite itself is a Builder-build deliverable, not assumed. |
| 7 | **Accessibility checks** | Automated accessibility checks. | MISSING — no accessibility check exists anywhere in the repo or suite. | W5 decision: pick the checks. No Builder PR touching a screen is reviewable without an accessibility check once the tooling exists; until it exists, the gap is recorded on the PR, not hidden. |
| 8 | **Performance checks** | Load-time budget and regression harness. | PARTIAL — cold-load test exists (`papers/tests/cold-load-test.js`); no performance budget, no load-time regression harness. | A performance budget is set as part of the W5 tooling selection; the cold-load test is the seed. |
| 9 | **Service-worker / cache checks** | sw-cache behaviour; the preview stale-build defect. | PARTIAL — sw-cache behaviour is pinned in 4 failing harnesses (stale pins, pre-existing); the preview stale-build defect is tracked but has no dedicated check harness. | A dedicated check harness for the stale-build defect is a Builder-build deliverable; the 4 stale pins are fixed or re-pinned with evidence, not carried silently. |

### 7.3 The CI gate

W5 rules **BOTH local/harness + GitHub checks** (ESLint; source/dependency/secret/vulnerability/security scanning; automated accessibility/browser/responsive/UI-regression/performance; AI "looks good" ≠ PASS). The CI gate is part of F4 durable-state work, not a separate project — and it does not exist today: no `.github/workflows`, no test runner, no gate in-repo.

The CI gate for Builder work, as designed:

- **Local half:** the harness suite + lint + scans run in the worker's workspace before the PR is opened. The results are evidence on the Ledger record.
- **GitHub half:** the same gates run as GitHub checks on the PR. A PR whose checks are red is not reviewable — not "reviewable with notes", not reviewable.
- **The gate is deterministic.** The gate's verdict is a tool's verdict. A worker's opinion about the gate's verdict is not evidence; the tool output is.
- **Baselines must not move.** The measured-zero rule and the suite baselines (878 / 976-1026-0 / MATCHES 48 / PROTOCOL 19) are the tripwires: a Builder PR that moves a baseline without a recorded, Daniel-reviewed reason fails the gate.

### 7.4 The Security leg's deterministic tools

The Security leg (§3.1 step 6) runs the security scans (gate 5) plus a permission check against the grant model: does the PR's change stay inside the mission's scope, does it touch a permission it was not granted, does it introduce a new capability, a new provider, or a new secret-shaped value? The Security Tribe never depends on an ordinary LLM deciding whether something "looks safe" — the scan decides, and the scan's output is the evidence. (No external threat-intel provider is wired today; the Builder build must not assume one.)

### 7.5 Browser testing and the responsive harness

Browser testing (B5) is a deterministic check, not browser operation: the worker's workspace runs a browser against the Deploy Preview and asserts what renders. The responsive/viewport harness is a W5 deliverable, defined by S10:

- **Viewport smoke pass:** 375px / 768px / 1024px / 1440px over all 24 routes, plus overflow and touch-target checks, before any layout change — otherwise the next pass is another reading, not a verification. It cannot run in jsdom (jsdom has no layout engine, no viewport widths, no media queries, no overflow measurement).
- **Priority order (S10 §4):** (1) the measurement harness first; (2) Globe narrow-width rules; (3) pinned/floating windows narrow-width behaviour (dock, stack, or hide — a ruled behaviour, not an accident); (4) Crypto Workspaces compare grid (replace the fixed `110px_1fr_1fr` grid with a stacking rule below md); (5) Money Radar stat grid (single column below sm); (6) zero-breakpoint screens (Bot Profile, Operations, Accounts & Finance, Web — Bot Work, Opportunity Dashboard, Mission Control Projects); (7) market chart touch behaviour (revisit `touch-none`); (8) top bar / strips / popouts collapse — or an explicit decision that narrow widths use the mobile app and the web app is desktop-only (Daniel's decision, not this MAP's); (9) re-verify the mobile app against real content once Layer 1 wiring lands.
- **No layout has been observed breaking at any width** (S10 §5): there was no live browser check in that task. "Risk" in S10 means the code contains no rule that would prevent the break, not that the break was seen. The Builder's responsive work is therefore a *measured* pass, not a second reading.

---

## 8. The reviewable-PR flow

### 8.1 How a Builder worker's work becomes a PR

1. **The work happens on the assigned branch, in the workspace** (§3, §4). Commits are on that branch only.
2. **The deterministic gates run** (§7) and their evidence is attached to the Work Ledger record. A PR is not opened until the applicable gates pass.
3. **The PR is opened as the only delivery channel.** The PR carries: the mission/task ID and the Daniel instruction it traces to; the branch; the commits; the test evidence (harness outputs, suite totals, scan outputs); the preview link (once built); the scope statement (what the mission authorized, what files it touched, what it deliberately did not touch); and the open decisions (anything the worker could not decide, stated as a question for Daniel, not silently resolved).
4. **The PR is reviewable, not mergeable, by construction.** The worker cannot merge it; no merge path is exposed to the worker; the PR waits for review.

### 8.2 Who reviews it

- **Deterministic review first:** the CI gate (§7.3). Red checks = not reviewable.
- **Security review:** the Security leg (§7.4) — secret scan, dependency scan, permission check.
- **Testing / UI review:** the Testing leg and the UI leg (§3.1 steps 5, 7) — harness evidence, preview verification at phone/tablet/desktop.
- **Human review:** Daniel reviews the diff. The PR is the reviewable output; the human controls approvals and merges (the GitHub Agentic Workflows design, §4.2). STAR may propose, never grant; a Tribe principal may execute a mission only once it is approved — never approve its own missions.
- **Documentation review:** the Documentation leg (§3.1 step 8) — the map, the per-version report, and the handoff record are updated as part of the PR, not after it.

### 8.3 How Daniel approves it

- **Daniel approves by his tap on the approval card, in his own chat turn.** Approval cards come from Daniel's own chat turn and expire after roughly 30 minutes. An approval is a specific action, with scope, reason, channel, and ref recorded on the audit record (`approvedBy: 'owner'` only).
- **A push yes does not cover a rebase; a rebase needs its own named yes for that base.** This is a standing rule, restated here because Builder work constantly needs rebases (the v275/v276 queue is the live example: v275 prepped and verified but needing rebase onto the current head; v276 prepped as a verified draft behind it, with a barrel that has no fail-loud guard). A Builder worker never rebases on its own authority; it proposes the rebase, Daniel taps yes naming the base, and only then does the rebase happen.
- **A merge needs Daniel's explicit, specific approval.** The PR does not merge because the checks are green, because STAR proposed it, or because a previous approval covered a similar change. Each merge is its own approval.
- **The task record stays open on the owner-gated decision until he rules.** An unapproved PR is an open Work Ledger item, not a closed one.

### 8.4 The approval gates (owner-gated) — each gate and what it blocks

These are the owner-gated classes (Bot Development Workforce Map §2F; Constitution §8.7). **Owner-gated means the action does not happen unless Daniel authorizes that specific action, in his own chat turn, through the approval mechanism. It is not a standing permission, not a role, and not a default.**

| # | Gate | What it blocks |
|---|---|---|
| F1 | **Production deployment** | Any deployment to production. Main is frozen; production is main; development is verified only via Deploy Preview #1. No production change without Daniel's explicit, specific approval. |
| F2 | **Main merge** | Any merge to main. PR #1 is on HOLD by explicit owner order; no merge path exists in code. A Builder worker never merges; Daniel merges (or authorizes the merge) by his tap. |
| F3 | **Changing secrets** | Any change to a secret, key, or credential. Keys live only in Netlify env vars / provider dashboards, pasted by Daniel himself. The secret ban is enforced by validation in four places. A Builder worker never creates, rotates, or deletes a key. |
| F4 | **Changing authentication** | Any change to the auth layer. No MTI6 auth layer exists to change today, so the gate is the owner rule + absence, not an enforced control. It becomes a real control once the Control Plane (F2) lands. |
| F5 | **Spending money** | Any spend. Paid steps need explicit authorization; nothing auto-upgrades (Transitland blocks at 100% with zero network attempts). Free-first: a free source is preferred over paying. |
| F6 | **Paid-plan activation** | Any paid-plan activation. No paid plan has ever been activated by any agent action; all plans are free tiers chosen by Daniel. |
| F7 | **Wallet connection** | Any wallet connection. Wallet EXECUTE is disabled by design; `canExecuteTransaction()` always false; Alchemy read-only only. No bot can connect a wallet. |
| F8 | **Transaction signing** | Any transaction signing. Financial kinds are ALWAYS DENIED whatever policy exists; ToolRouter financial classes can never return ALLOWED for execution. |
| F9 | **Financial execution** | Any financial execution. Same enforcement as F8; the opportunity pipeline ends at PREPARED; numeric returns are forbidden. |
| F10 | **Destructive data migrations** | Any destructive migration. IndexedDB migration is owner-gated by standing rule; DB_VERSION 3, no migration without explicit authorization. Existing task systems are bridged, not destroyed. |
| F11 | **Disabling security controls** | Any disabling of a security control. No security-controls toggle exists for a bot to disable today; the gate is the owner rule + absence. It becomes a real control surface once a security-tools layer exists. |

**Also owner-gated — the standing prohibitions, restated because Builder work touches them constantly:**

- **No force-push.** Ever. By any worker, for any reason, without Daniel's explicit, specific approval.
- **No reset of development.** No history rewrite, no reset, no recreation of the repo.
- **No repo recreation.** No new repo (including MTI6-NEXT) without Daniel's ruling; "starting fresh" was never Daniel's words.
- **No visibility change.** The repo stays private unless Daniel rules otherwise.
- **No Netlify settings change.** No settings, no environment-variable change, no deploy-configuration change without Daniel's explicit, specific approval.
- **No IndexedDB migration.** Owner-gated (F10 above); no migration without his specific yes.

**The boundary rule:** a bot's autonomy is bounded by ToolRouter grants + Autonomy levels (MANUAL → AUTO_INTERNAL, financial/external always DENIED). Anything outside the boundary is not "ask the bot to be careful" — it is *impossible in code* or *requires Daniel's explicit tap*. The one structural gap today: there is no per-task approval record — approvals live in chat, memory, and approval cards, not attached to the task they authorized. The Work Ledger (W4) build closes that gap by carrying the approval status on the Work Item itself (§6.1).

---

## 9. Security and permissions — the Capability Model applied to the Builder

### 9.1 The model

The Capability Model (`CAPABILITY-MODEL.md`; Constitution §8) is the authority layer. Four verbs, kept separate: **READ** (view information), **WRITE** (create or modify information), **EXECUTE** (perform actions with consequences), **OWNER** (Daniel's sovereign control). A grant of READ never implies WRITE. A grant of WRITE never implies EXECUTE. OWNER is not a capability a bot holds.

Six levels, ordered by risk: **NONE** (no access at all) → **READ** (view only) → **READ_WRITE** (view, create, modify — without a per-use approval card) → **READ_WRITE_APPROVAL** (view, create, modify — with an approval card for the write) → **EXECUTE_APPROVAL** (perform actions with consequences — only with an approval card for the execution) → **OWNER_ONLY** (Daniel only; no bot, Tribe principal, worker, screen, or session holds this). OWNER_ONLY stands apart — it is not a step a bot can climb to.

Domain defaults: Default (any domain not listed) READ; Knowledge Systems READ_WRITE; Infrastructure READ_WRITE_APPROVAL; Money Movement OWNER_ONLY.

### 9.2 Builder workers' permission levels

The Capability Model's example Builder Tribe profile (recorded exactly, as an example — not a grant; no Tribe holds these permissions today):

- **GitHub: READ_WRITE**
- **Netlify: READ_WRITE_APPROVAL**
- **Deployments: EXECUTE_APPROVAL**

Applied to the Builder capability, with the per-domain READ / WRITE / EXECUTE split from the model:

| Domain | READ | WRITE | EXECUTE | Builder level (design target) |
|---|---|---|---|---|
| GitHub | View repositories, read issues, read code | Create issue, update issue, commit documentation | Merge PR, trigger deployment | **READ_WRITE** for the work itself (branch, commit, PR, issue); **EXECUTE is OWNER_ONLY in practice** — merge and deploy-trigger are never a worker's, whatever the example profile's EXECUTE_APPROVAL says about deployments in general. The Builder's deployment EXECUTE is Daniel's tap, not the worker's approval card. |
| Netlify | View deploys, read logs | Update settings, create environment entries | Launch deployment, rollback deployment | **READ_WRITE_APPROVAL** for the write side — and in the Builder's case the write side is nearly always Daniel-performed (settings and environment entries are F3/F4-gated). READ for viewing deploys and logs. EXECUTE (launch/rollback) is owner-gated (§8.4 F1). |
| Encyclopedia | View records | Create records, modify records | Publish canonical changes | **READ_WRITE** as the design target for Knowledge Write — but with the Constitution's warning: every record is UNVERIFIED with canonical-import provenance, so a bot that creates or modifies a record must carry provenance, must not upgrade verification, and must not invent data. EXECUTE (publish canonical changes) is owner-gated. |
| Browser Automation | Open pages, extract content | Fill forms, enter data | Submit forms, trigger workflows, complete transactions | **NONE in practice today** — a target shape for F6, not a grant; no browser vocabulary exists in code and the F5 Approval Matrix refuses browser operation outright. The Builder's browser *testing* (§7.5) is not Browser Automation under this domain; it is a deterministic check. |
| Wallet / Money Movement | — | Prepare only (trade plan, bridge plan, staking plan, transaction package) | Execute trade, move funds, sign transaction, withdraw assets | **OWNER_ONLY.** The Builder holds no wallet capability at all. Financial Write is preparation, not execution, and the Builder does not even prepare financial execution — that is not its mission. |

**Write categories applied to the Builder:**

- **Knowledge Write — allowed broadly (design target):** create encyclopedia entries, update world models, create reports, create research notes, tag opportunities, update mission records, generate code drafts. The broadest write category — and the one with the most to prove (provenance, no verification upgrade, no invented data).
- **Infrastructure Write — allowed with controls:** create GitHub issues, update project boards, create documentation, update deployment metadata. Covers repository and project-surface writes, not deployments. Launching or rolling back a deployment is EXECUTE, not WRITE.
- **Account Write — allowed through permissions only:** create drafts, post updates, open support tickets, manage approved workflows. The actor must hold the permission for that account, and the write runs inside the permission's scope. It does not grant account access by itself.
- **Financial Write — RESTRICTED, prepare only:** prepare trade plan, prepare bridge plan, prepare staking plan, prepare transaction package. Execute trade, move funds, sign transaction, withdraw assets remain gated behind the owner-authorized workflow and are **never** permitted to a bot, Tribe principal, or worker. The Builder does not do Financial Write at all in Phase 1.

### 9.3 The two rules that must never be confused

1. **A Builder worker's ladder level never grants it a permission level.** The 8-level capability ladder (§9 of the Constitution: Observe, Research, Analyze, Create, Operate, Coordinate, Automate, Owner-Gated Execution) is capability maturity — what a bot *can* do. The Capability Model is authority — what a bot *may* do. A Level 7 bot with a READ permission observes; it does not automate. A READ_WRITE grant does not give a bot the skill to write good code; the skill system is what builds capability. (Constitution §22.2 item 15 asks Daniel to confirm the ladder is a property of a bot, earned through the skill system, rather than a grant assigned like a permission — this MAP treats it as capability, per the Constitution, and does not settle the question.)
2. **A Builder worker's rank never grants it a permission level.** The rank ladder (Trainee → Apprentice → Certified → Trusted → Elite → Master, ratified) is demonstrated competence, derived from the Experience System record and validated by the Certification Center. A Master Builder is a more capable Builder; it is not a more authorized Builder. Rank is how STAR requests workers by quality ("10 Elite Researchers, 5 Certified Builders"); it is not how a worker acquires the right to merge, deploy, spend, or sign. Rank thresholds, who certifies, and whether a rung can be lost are open (§11.7) and are defined by the Certification Center, not by this MAP.

### 9.4 The secret-handling law (restated here because it is a permission rule, not just a hygiene rule)

Keys live only in provider dashboards, Daniel's vault, and Netlify environment variables behind the proxy — never in frontend JS, git, IndexedDB, localStorage, logs, screenshots, docs, or World Engine records. No broad permanent GitHub token in workers. Bots never directly own credentials. See §5.4 for the full statement.

### 9.5 The critical rule (Constitution §8.7)

**Bots can Read. Bots can Write. Bots can Operate. Daniel owns Authority.** High-impact actions — moving money, signing transactions, deleting critical data, changing security controls, granting privileges — remain owner-gated, auditable, and reversible wherever possible. This rule does not change as the workforce grows more capable.

---

## 10. Testing and verification — how Builder work is verified

1. **Deterministic tools are the verdict** (§7). Tests, linting, validation, security scans, UI regression, accessibility, performance — with recorded evidence. AI "looks good" is NOT a pass.
2. **Preview verification in Deploy Preview #1.** The Release leg generates a preview; the version is verified serving before any "shipped" claim. The UI leg checks the preview at phone, tablet, and desktop tiers (version chip, Globe counts, health panel verified live). A claim that something is "live" or "shipped" without a preview verification is not a claim — it is an assertion, and it is refused.
3. **Smoke tests.** The route smoke test (24 nav buttons, 24 distinct renders) and the full jsdom suite run on every Builder PR; baselines must not move (§7.2 gate 1). The stale smoke-test header ("22 screens" → 24) is a Phase 0 housekeeping fix, docs-only, carried in the roadmap.
4. **Verification is against the live branch, not a pasted report.** When Daniel asks "Is this done", the answer comes from a fresh live-head check — the remote head, the branch, the PR, the preview — not from a pasted report. When paste and live head conflict, the paste is stale and the live head governs. Pasted architecture proposals and pasted reports are proposals to verify against the live branch, never Daniel's decision and never authorization to push, build, or write into `src/`. (This is the standing discipline from the `verify_relayed_claims` skill and the alignment record.)
5. **Live state is UNVERIFIED until checked live.** Deployment/preview state, live Netlify key presence (including the CoinGecko name mismatch), and IndexedDB contents are UNVERIFIED from the repo. A Builder PR that depends on a live state must verify it live (or record it as UNVERIFIED with the check named) — never claim it from the repo.
6. **Truth discipline on every Builder output.** LIVE / CACHED / STALE / NO_DATA, never zero for unknown. UNKNOWN is not zero. 0 stale ≠ UNMEASURED stale ≠ UNKNOWN freshness. NULL ≠ UNVERIFIED; UNKNOWN ≠ UNVERIFIED; NOT_APPLICABLE ≠ UNVERIFIED; UNMEASURED ≠ 0; NO_DATA ≠ 0. Demo/simulated data must be distinguishable from live data. An unconnected asset amount is NO DATA, never $0.00.
7. **The Builder's own work is verified the same way it verifies the platform.** The Builder capability build itself needs its MAP (this document), Daniel's review, authorization, and verification in preview — like every other package. There is no self-exemption.

---

## 11. Rollout order

### 11.1 The sequence — and why

The Builder capability comes **after** the Work Ledger and the Mission Engine. It is the first mission (Phase 1) but it is built after the foundation and the Work Ledger. The sequence, with the dependency that forces each position:

1. **F1 Identity** — nothing else can be trusted until identity is server-verified. (Landed on development; Control Plane deployed with gate OFF.)
2. **F2 Authority** — the gate everything else passes through; the Work Ledger lands here. **NOT authorized; not started.** Blocked on Daniel's authorization of F2 + the A/B fork ruling + Google identity provisioning. The Builder cannot be enforced without F2.
3. **F3 Audit Integrity** — the trail must be tamper-evident before anything worth auditing happens. (In-page half landed; server-side AuditTrail store is a 503.)
4. **F4 Durable State** — the workforce's memory must outlive a browser tab. The canonical Work Ledger (W4) lands here. The Builder's missions, evidence, and history cannot be durable without F4.
5. **F5 Governance** — the approval matrix must exist before any Write-class capability is built. The Builder is a Write-class capability.
6. **Work Ledger (W4) + Mission Engine** — the Builder needs missions to work from and a Ledger to record them in. A Builder with no Ledger has no mission to take and no record to return; a Builder with no Mission Engine has no routing, no chains, and no lifecycle. These two are the Builder's immediate prerequisites, and each has its own MAP (companion MAPs) that must be reviewed first.
7. **Builder capability** — the workspace (§4), the repo tooling (§5), the deterministic tools (§7), and the reviewable-PR flow (§8), built in that dependency order: workspace first (a worker needs a room), then repo tooling (a worker needs hands), then deterministic tools (a worker needs proof), then the PR flow (a worker needs a delivery channel that Daniel controls).
8. **The Five Upgrades in Daniel's refined order** — Permission Engine (#1, F2 work), Workforce Registry (#2), Mission System (#3), Browser Manager (#4, F6, deferred, builds last), Knowledge & Memory Layer (#5) — each with its own MAP and Daniel's review and authorization. The Builder is the capability that *builds* these upgrades; it does not wait for all of them to exist before it starts, but it cannot operate without the Ledger, the Mission Engine, and the Permission Engine's enforcement design.

**Why the Builder is last among its own prerequisites but first among the missions:** Phase 1 (Build the Builders) is the first *mission* — the workforce's first job is to build MTI6. But a mission is not a capability: the workforce cannot execute the Build-MTI6 mission until the systems that let it work exist. The mission is first; the capability that executes it is built after the foundation and the Ledger that the mission runs on. That is not a contradiction — it is the dependency order, and the roadmap (§2.3) states it plainly: nothing in phases 2–5 can start safely until phase 1 (the foundation) lands.

### 11.2 The workforce build order (W1–W7)

From the Bot Development Workforce Map §6 and the W1–W7 owner rulings (Daniel, 2026-11-18 ~02:26 EST), the order for the workforce build — which this MAP's rollout sits inside — is:

1. **Resolve W1–W7.** W1 = C BOTH (GitHub agent/workflow + MTI6 Control Plane as command/policy/task/identity/audit authority; no broad permanent GitHub token in workers). W2 = A+B HYBRID (Control Plane sandboxes for general work; GitHub Actions/agent workspaces for repo work; assistant VM not permanent foundation; static PWA never hosts workspace). W3 = AUTHORIZED server-side dynamic worker runtime (spawn only on authorized task, retire on completion/cancellation/timeout/security/Daniel; history never deleted). W4 = SERVER-SIDE CANONICAL MTI6 WORK LEDGER (full Work Item fields; Mission Control is a view over it; existing task systems migrated/bridged, not destroyed). W5 = BOTH local/harness + GitHub checks (ESLint; source/dependency/secret/vulnerability/security scanning; automated accessibility/browser/responsive/UI-regression/performance; AI "looks good" ≠ PASS). W6 = C keyword now + vector layer (exact/keyword + structured/entity + vector/semantic → fusion; vector is retrieval, not canonical truth). W7 = first assignment is a small non-financial Crypto World intelligence enhancement from the registry gap map — a bounded, approved scope, not an open-ended one.
2. **Canonical task/work record** (W4 / the Work Ledger).
3. **Server-side/GitHub execution workspace** (§4).
4. **Authenticated, tightly permissioned repo tooling** (§5).
5. **Missing deterministic tooling** (linting, security scanning, accessibility) (§7).
6. **12-provider free-first LLM pool** (the Models term of the formula; free-first is a hard requirement).
7. **Search, memory/RAG, dev-tool resources.**
8. **Expanded Crypto Resource Registry.**
9. **Build workers.**
10. **STAR/Tribes orchestrate the many dynamic workers.**

Do NOT start randomly adding APIs. GitHub Agentic Workflows defaults (read-oriented permissions, controlled safe outputs, reviewable PRs) are close to MTI6's sovereignty model — no weakening of existing gates needed.

**The formula the whole build serves** (Bot Development Workforce Map §1): Models + many dynamic workers + developer tools + repository access + durable memory + testing + permissions + task orchestration + security + quota routing + Daniel approval gates = continuing platform-building capability. LLM keys alone do not make capable builders — a bot with a Gemini key and no workspace, no repo write path, no tests, no memory, and no task record cannot build MTI6; it can only talk about building MTI6. Every term in the formula is a system that must exist before the workforce is real.

### 11.3 What is ready now vs what is blocked

**Ready to MAP now (no new ruling needed on the concept):** the Builder workspace design (§4), the repo-tooling design (§5), the deterministic-tooling selection MAP (W5 — the most buildable item in the roadmap once its MAP is reviewed), the responsive viewport harness (§7.5), the missing-screens MAPs for the Work Ledger viewer, Audit Trail viewer, and approval-matrix screen, the shared-package extraction MAP, the DEX-1..DEX-8 MAPs (build authorized 2026-12-07 22:40 EST but the build subagent is BLOCKED by an execution-risk flag — see §11.3), and Phase 0 housekeeping (stale smoke-test header, D6 Decision Board re-wording, verification reads of the two UNVERIFIED live-state items).

**Blocked on Daniel's rulings or authorization:** F2 Authority authorization + the A/B fork; lifting Runtime HOLD / WF-1A-3 (Daniel's alone — nothing in this MAP lifts it, works around it, or assumes it lifted); the Living Universe package go-ahead (NOT covered by the Nov 29 blanket); the Lane B storage ruling; the Browser MAP authorization (parked); the Write-capability scope ruling; Q1/Q2/Q2a/Q3; Q4/Q5/Comet/Sky/E-Mode/watchlist; the Copilot-above-STAR chain; the no-hardcode-Tribe-roles question; the Oracle VPS decision; the OneDrive route; the CoinGecko key status (his step); the wallet address (his answer); the Angel actor kind (RQ5); the K6 gate-coverage scope. **Not blocked on authorization (update 2026-12-07 22:40 EST): the API/DEX one-shot — Daniel authorized it ("Go ahead on the api list") — but its build subagent is BLOCKED by an execution-risk flag and needs his explicit go-ahead in plain words to proceed despite the flag (see §11.3).**

**The Nov 29 blanket authorization** covers P1–P15 plus P-T1 as AUTHORIZE with MAP-first and Daniel's review; it does NOT cover the Living Universe package or the API/DEX one-shot. **Update (2026-12-07 22:40 EST): Daniel has since authorized the API/DEX one-shot separately — "Go ahead on the api list" — from the API Wiring Map (CoinMarketCap, DexPaprika DEX-1, OpenWeather, News API, SerpApi, DEX-2 pair search, DEX-3 Liquidity, DEX-4 quote comparison, DEX-5 arbitrage observation-only, DEX-6 cross-chain, DEX-8 volumes/leaderboard; already wired: OpenRouter, CoinPaprika; do NOT build DeepSeek (REVOKED), DEX-7 Solana, DEX-9 1inch+0x unless Daniel names them). However, the one-shot build subagent is BLOCKED as of 22:42 EST by an execution-risk flag on its fresh clone at `~/workspace/mti6/api-dex-oneshot` and needs Daniel's explicit go-ahead in plain words to proceed with the repo work despite the flag. No files were edited, no commits made, nothing pushed. The Builder's phase-4 work (Crypto World / opportunity completion) therefore remains gated on that unblock, not on the authorization — the authorization is given, the execution is blocked.**

---

## 12. Open questions

Carried forward from Constitution §22.2 (relevant items) and raised by this MAP. **None is resolved silently.** Each needs Daniel's ruling on exact wording, or its named MAP, before the Builder build proceeds on that point.

### 12.1 From Constitution §22.2 — Builder-relevant

1. **Joseph (Forge Division): Frontend vs UI Workers (§22.2 item 17).** The Forge Division spawns both Frontend Workers and UI Workers (Constitution §16.12 lists Frontend, Backend, Testing, Architecture Workers; §4.2 lists Builders, Developers, Testing Workers, Architecture Workers). Are Frontend Workers and UI Workers distinct roles or one role? **This MAP does not resolve it.** Until Daniel rules, this MAP records both names as they appear in the Constitution and treats the Builder's screen work as one assignment class (the S09 screen audit + S10 responsive work) with the role split left open. A Builder build that hard-codes either answer would pre-empt his ruling.
2. **Builder bots that build more bots (§22.2 item 21; Constitution §18 improvement 12).** Improvement 12 lets Joseph (Forge Division) propose a new worker under Daniel's approval (Identify Missing Capability → Design New Worker → Propose Worker → Generate Worker Profile → Add To Workforce). Does the proposal need Daniel's tap per worker, or may a class of workers be pre-approved? The highest-risk improvement; it stays owner-gated either way. This MAP does not authorize a Builder worker to create another worker under either reading.
3. **Q1 / Q2 / Q2a / Q3 (§22.2 item 22).** Q1 has no Daniel ruling. Q2 is deferred/unruled in code. Q2a remained untapped (the Q2a widget rules Q2a only as a conditional, and Q2a cannot ride on Q2 until Q2 is ruled). Q3 worker recall has not been put to Daniel. The Audit Trail spec doc and the Tool Router review paper are in neither the repo nor Drive. Q4, Q5, Phase B approval, Comet, Sky, E-Mode, and the watchlist remain open. The Builder's audit logging (§6.4) and Audit Trail viewer work cannot show self-reads until these are ruled; until then self-reads stay denied per the current deferral.
4. **The F5 Approval Matrix staleness (§22.2 item 29).** The matrix cites head `ab9f3bb` as its verification point, not `8788cbd` (and not `03756a4`). It is a DRAFT and enforces nothing. It needs re-verification at the current head before it is relied on — including before the Builder build relies on it for its approval rules.
5. **The A/B fork (§22.2 item 28).** The Foundation Architecture MAP recommended Option A (Cloudflare Workers / Durable Objects / D1 / Queues / KV) over Option B (Node / Fastify / Postgres / VPS), and Daniel's 2026-12-07 delegation took Option A for the foundation build — but the fork as a standing decision (whether Option B is ever adopted) remains open. The Builder's workspace host (§4.2) and the Control Plane shape depend on the fork's standing answer; if Daniel rules B, the Builder's server-side workspace changes host, not order.
6. **Multi-step approval, R3 (§22.2 item 24; Capability Model open question 1).** Approve the card-plus-second-confirmation rule for financial classes, github-code, device WRITE, and cloud-compute WRITE — or strike it and keep single-card approval? The Builder's `github-code` writes sit directly under this question: until Daniel rules, this MAP does not assume either form, and the Builder's PR flow (§8) is written for single-card approval with the multi-step question flagged.
7. **WRITE inside ASSISTED classes — files, local-compute (§22.2 item 25; Capability Model open question 2).** The F5 matrix proposes card-per-WRITE-use. Approve that, or is the one-time grant card enough? The model's READ_WRITE_APPROVAL level is the natural home for the card-per-use rule, but the assignment is not settled. Builder workspace file writes sit under this question.
8. **Vocabulary mapping (§22.2 item 26; Capability Model open question 6).** Does the F2 build replace the seven-word permission vocabulary in `permissions.ts` with the six-level scale, or map between them? The F2 MAP must settle this. The Builder MAP uses the six-level scale as its design vocabulary (§9) and does not replace `permissions.ts` by writing this MAP.
9. **K6 steps 3–4 (§22.2 item 23; Capability Model open question 3).** Steps 3–4 (mission/task store reads) use a narrower held-set ownership check, not the full 7-step Knowledge Layer gate. Is the narrower check sufficient, or must steps 3–4 be full-gate-gated? The Builder's mission reads run through K6; the answer determines whether a Builder worker's mission read is fully gated.
10. **Angel actor kind, RQ5 (§22.2 item 3; Capability Model open question 4).** Admit Angels as an actor kind with a ceiling, or record a ruled denial? Until Daniel rules, Angels hold no capability in the Capability Model, and their workers' intervention authority is undefined. The Builder MAP does not grant an Angel actor kind by writing this MAP.
11. **Rank thresholds (§22.2 item 13).** What moves a worker from one rung to the next — the thresholds, who certifies, and whether a rung can be lost? The Certification Center (§13) defines them; the thresholds themselves are open. The Builder build must not assume a rank means a certified Builder until the thresholds exist.
12. **"Years Simulated" definition (§22.2 item 14).** Simulated time or simulated mission count? A Builder worker's Experience System record cannot carry Years Simulated until this is defined.
13. **Ladder level vs permission level (§22.2 item 15).** Is the 8-level ladder a property of a bot (capability, earned through the skill system) or a grant (assigned like a permission)? This MAP treats it as capability (§9.3) per the Constitution; Daniel to confirm.
14. **Automation standing authorization (§22.2 item 16).** Level 7 (Automate) turns a repeatable operation into a standing automation. Does a standing automation need a fresh approval card per run, per day, or per mission — or does the mission's authorization cover its runs? A Builder worker's repeatable build automation (e.g. a standing harness run) sits under this question.
15. **Liquidity Division vs DEX Division (§22.2 item 12; §4.1).** The v1.2 final structure lists a DEX Division under Zebulun where v1.1 had a Liquidity Division. Rename, umbrella, or replacement? Both are recorded; neither is silently dropped. Not directly a Builder question — but the Builder's Crypto World work (§2.3 phase 4) touches Zebulun's Divisions, so the Builder MAP records it rather than assuming an answer.
16. **Zebulun's Strategy Workers vs Judah (Compass) (§22.2 item 18).** Recorded in the Constitution as distinct (crypto-specific vs platform-level), but Daniel should confirm. The Builder's strategy-adjacent work (roadmap priorities) should not assume the split is settled.
17. **First missions for the six unassigned supervisors (§22.2 item 19).** World Engine, Crypto Intelligence, Opportunity, Earnings, Communications, Strategy — and the workers of Tribes whose first missions are defined only at Principal level. By Daniel's rule (no bot sits idle), their first missions must be assigned before those bots are created. The Builder's mission queue (§2.3) is complete only when those missions exist.
18. **Risk and Costs as profile fields (§22.2 item 20).** The 12-field bot profile does not name Risk or Costs. The Constitution recommends carrying them forward. Daniel to confirm. A Builder worker's profile — and the cost recorded on its Ledger record (§6.4) — depends on this.
19. **Workforce Intelligence Engine vs OS Mission Engine (§22.2 item 4).** Does the Intelligence Engine drive the OS's Mission Engine, or is the Mission Engine part of the Intelligence Engine? (§6.2.) The Builder MAP needs the answer before it can state which engine hands it a subtask.
20. **What starts the Mission Queue? (§22.2 item 5).** The queue starts "the moment the workforce becomes operational," but what "ready" means — the trigger conditions, and who decides the workforce is operational — is undefined. The Builder's work queue (§2.3) is a MAP-phase queue until this is defined; the Mission Queue auto-start is a future behavior, not a Builder-build trigger.
21. **The Automations tier (§22.2 item 7).** The review's hierarchy ended with Automations (background processes) below Micro Workers. The Constitution does not place them. Do Automations remain a tier, or are they subsumed into Micro Workers? A Builder worker's standing build automation (§12.1 item 14) sits under this question too.
22. **Bottom layer vs Citizens (§22.2 item 6); Mission Control command team (§22.2 item 8); Training Academy / Certification Center section placement (§22.2 item 9); Earnings third Tribe (§22.2 item 10); DEX Command Council (§22.2 item 11).** Carried forward as Constitution open items. None blocks the Builder MAP, but none is resolved by it either.

### 12.2 New questions raised by this MAP

23. **The rebase rule in Builder practice.** §8.3 states a rebase needs its own named yes for that base. When a Builder worker's long-lived branch needs repeated rebases onto a moving development head, does each rebase need a separate tap, or may Daniel pre-authorize rebases onto a named head for a named mission? This MAP does not assume an answer — it states the standing rule (each rebase, its own named yes) and flags the question, because the answer determines whether Builder work stalls on every head move.
24. **The Builder's first assignment (W7).** W7 rules the first workforce assignment is a small non-financial Crypto World intelligence enhancement from the registry gap map. Which one, exactly — and does the Builder's first *build* assignment follow W7, or is W7 a workforce assignment that the Builder capability executes once built? The assignment needs a name and a bounded scope before the first Builder mission is routed. (The orchestration example in §3.1 assumes "the next approved Crypto World section" — the section is not named here.)
25. **The screens-family boundary in Builder practice.** The background-work boundary (do NOT touch the screens family when working in the background) and the Builder's screen work (S09/S10/S11 are screen work) need a reconciled rule: which screen work is foreground work (Daniel present, explicit assignment) and which screen work, if any, may proceed in the background? This MAP records both rules and does not reconcile them.
26. **The responsive-harness host.** The viewport harness (§7.5) cannot run in jsdom and there is no CI. Does the harness run in the GitHub-side workspace (Actions), in the Control Plane sandbox, or in a dedicated browser-testing service — and who pays for it if it is a service? Free-first applies; no paid service before the free capability is exhausted.
27. **The lint surface for a TypeScript app.** The Bot Development Workforce Map's linting gap (C2) was framed for vanilla JS, zero-build. The live app is React + Vite + TypeScript. The W5 tooling selection must choose a lint surface that covers TypeScript + React, not just vanilla JS — and must say whether the `js/` legacy tree is linted, excluded, or retired first.
28. **The `js/` vs `src/` split brain in Builder work.** The World Engine, STAR, and the API registry exist in both generations; the live call path was never traced. Before a Builder worker changes either tree, the single-path decision (which generation is canonical for the file it touches) must be recorded on the mission — otherwise a Builder PR can "fix" the wrong generation. The Foundation MAP's governance requirement (trace the live Capability Router call path, consolidate the split-brain registry) is the prerequisite.
29. **Builder worker identity before F1 is complete.** Until token-bound sessions exist, a Builder worker's identity on the Ledger is a record, not a proof (§6.6). Does Builder work wait for F1's token-bound sessions, or may the first Builder missions run on record-identity with the audit trail as the backstop? This MAP does not decide — it states the dependency and flags the question for the Builder build MAP.
30. **The CoinGecko key-name fix as Builder work.** The single highest-value one-step fix (proxy reads `MTI6_COINGECKO_API_KEY`, Netlify holds `COINGECKO_API_KEY`; Daniel's step is to create `MTI6_COINGECKO_API_KEY` in Netlify, scope Builds + Functions, then redeploy; do not create a no-underscore variant; do not touch the existing key; value dashboard-to-Netlify, never through chat) sits outside the build sequence. Is it Builder work, or is it Daniel's step alone? This MAP records it as Daniel's step, not a Builder mission, until he says otherwise.

---

## 13. What this MAP does NOT authorize

- No implementation code, no build, no deploy, no publish, no `wrangler login`, no secrets entered anywhere, no paid service, no host decision, no key provisioning.
- No worker runtime, no worker spawning, no repo write path, no sandbox, no task-store migration, no provider credentials added, no secrets exposed, no financial execution, no wallet authority for any bot, no IndexedDB migration, no production change, no merge to main, no change to PR #1, no paid service connected automatically.
- No F2 Authority build. No enforcement flip. No Runtime start. No Mission Queue auto-start. Runtime is HOLD and WF-1A-3 is the runtime blocker; nothing in this MAP lifts it, works around it, or assumes it lifted.
- No Workforce OS build. No Workforce Intelligence Engine build. No Mission Engine, Worker Registry, Capability Registry, Permission Engine, Memory Layer, Training Academy, Simulator, Certification Center, Performance Tracking, Audit Engine, Work Ledger, or Browser Manager build. (Those are their own MAPs' work.)
- No Construction Mode build. No live workforce view. No mission board.
- No grant of any permission or capability to any actor, Angel, Tribe, principal, worker, division, or staff member. No approval card. No execution. No activation of the named roster — the named Angels, Tribe Principals, and STAR Direct Staff are proposed/ratified identities, not running entities.
- No creation of a Liquidity, Trading, Yield, or Arbitrage Tribe (they are Divisions), no creation of a DEX Command Council, no creation of a Mission Control team, and no adoption of "14 Tribes" or of "Veteran" as a rank.
- No creation of a Tribe under a functional name. Atlas, Logos, Forge, Cipher, Pathfinder, Horizon, Treasury, Sentinel, Nexus, Foundation, Beacon, and Compass are **Divisions**, not Tribes. No Division holds its own permissions, registry entry, or seat in the hierarchy.
- No change to the code roster. The code's Tribe Registry lists MANASSEH; the Twelve Tribes of Israel list DAN. Keep Dan; Manasseh is reserved. The code roster must be reconciled to Dan before any Tribe profile is filled from the code roster. Do not silently change the code roster in the meantime.
- No main merge, no production change, no PR #1 change, no repo visibility change, no force-push, no reset of development, no repo recreation, no Netlify settings change.
- No browser automation build (F6, deferred). No Browser Manager. No Browserbase session. No account action.
- No device agent, no device connectivity, no smart-device integration, no cross-device state.
- No API integration, no provider signup, no API key, no credential.
- No financial execution, wallet signing, transaction submission, or movement of funds.
- No secret, credential, or key change. No new provider account.
- No change to any default availability in the F5 Approval Matrix. The matrix stays DRAFT pending Daniel's review.
- No resolution of any open item in §12. Each stays open until Daniel rules on exact wording.
- **The Builder capability is a TARGET, not a built system.** This MAP is a plan for Daniel's review (MAP → REVIEW → AUTHORIZE → BUILD); it does not authorize the build. No Builder worker is running, no code is being written by a worker.

---

## 14. Sources

- `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` — the governing architecture (v1.2, 2026-12-07 22:34 EST). §§1, 3, 4, 5, 6, 7, 8, 9, 11, 12.1, 13, 14, 15, 16.12, 17, 18, 19, 21, 22, 23.
- `BOT-DEVELOPMENT-WORKFORCE-MAP.md` — the Bot Development Workforce Map (2026-11-18; repo inspected at development HEAD 349fbbe, v118). The six required systems (§2A–F), the orchestration flow (§3), the GitHub Agentic Workflows / Copilot model (§4), the gap assessment (§5), decisions W1–W7 (§6).
- `missions/04-master-build-roadmap.md` — the Builder Tribe Principal's first mission, Master Build Roadmap (Daniel, 2026-12-07 21:09 EST; head `8788cbd`).
- `missions/supporting/s08-builder-feature-inventory.md` — Builder Supervisor, feature inventory (head `8788cbd`).
- `missions/supporting/s09-builder-screen-audit.md` — UI Worker 001, screen audit (head `8788cbd`).
- `missions/supporting/s10-builder-responsive-layouts.md` — UI Worker 002, responsive layouts (head `8788cbd`).
- `missions/supporting/s11-builder-missing-screens.md` — Builder Worker 003, missing screens (head `8788cbd`).
- `FOUNDATION-ARCHITECTURE-MAP.md` — Foundation Architecture MAP (2026-12-07; head `ab9f3bb`). Stages F1–F5; Option A vs Option B; the A/B fork.
- `CAPABILITY-MODEL.md` — the Capability Model (2026-12-07 21:02 EST; Daniel's design 20:57/20:58 EST). Four verbs, six levels, write categories, per-domain splits, example profiles.
- `W1-W7-OWNER-RULINGS.md` — W1–W7 owner rulings (Daniel, 2026-11-18 ~02:26 EST).
- Companion MAPs (referenced, not duplicated): `MAP-WORK-LEDGER-W4.md`, `MAP-MISSION-ENGINE.md`, `MAP-WORKFORCE-OS.md`.

*End of MAP. Every claim above is sourced to the documents named in §14 or marked UNVERIFIED where it depends on live state no one checked in this pass. This document proposes; Daniel disposes. No build is authorized by it.*
