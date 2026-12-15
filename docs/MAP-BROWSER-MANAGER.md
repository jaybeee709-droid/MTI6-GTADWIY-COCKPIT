# MTI6 — Browser Manager Implementation MAP

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


**Date:** 2026-12-07
**Status:** MAP-phase, READ-ONLY planning document. No code was written, nothing built, nothing deployed, nothing enforced, no secrets, no signups, no API keys, no money spent.
**Governing source:** `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` (Constitution v1.2, 2026-12-07 22:34 EST). Where this MAP and the Constitution disagree, the Constitution governs.
**Overarching MAP:** `MAP-WORKFORCE-OS.md` (the Workforce OS MAP). This MAP is a component MAP inside that frame. It cross-references the OS MAP and does not duplicate or contradict it: the OS MAP owns the OS frame, the twelve-component list, the rollout order, and the enforcement contract; this MAP owns the Browser Manager component (§3.12 of the OS MAP) and nothing else.
**Companion MAPs (do not duplicate their detail):** `MAP-WORK-LEDGER-W4.md` (Work Ledger — the canonical record every browser action joins on), `MAP-MISSION-ENGINE.md` (Mission Engine — the component that dispatches browser missions). This MAP states the interfaces it needs from each and points to the companion MAP for the internals.
**Current-state source:** `PLATFORM-ASSESSMENT-BROWSER-AUTOMATION.md` (assessment at head `ab9f3bb`, 2026-12-07; tsc 0 errors, build green, route smoke 83/83).
**Foundation source:** `FOUNDATION-ARCHITECTURE-MAP.md` (F1–F5; Stage F6 Browser Capability deferred behind F1–F5).
**Permission source:** `CAPABILITY-MODEL.md` (4 verbs READ / WRITE / EXECUTE / OWNER; 6 levels NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY).
**Instruction:** MAP → REVIEW → AUTHORIZE → BUILD. This MAP proposes; Daniel disposes. No build is authorized by it, at any stage.

---

## 0. Status — read this first

- **The Browser Manager is a TARGET, not a built system.** It does not exist. Zero hits in the repository at `ab9f3bb` for `BrowserManager`, `browser-manager`, `browser.manager`, `playwright`, `browserbase`, `puppeteer`, `selenium`, or `browserless` across `src/`, `js/`, `workers/`, `netlify/`, and `docs/`. There is no NAVIGATE / CLICK / TYPE vocabulary, no scope shape naming a target site, no per-worker browser session, no iframe or WebView for bot browsing (`src/extension-search.ts:6-10` states the app "has NO WebView").
- **Browser automation is MISSING, not live, not connected, not verified.** Nothing in this MAP claims otherwise. Any sentence in this MAP that describes browser work in the present tense describes the *target design*, not current state, unless it says "today" and cites the assessment.
- **Browser automation build is NOT authorized.** This is a MAP only. Stage 0 (§5) is the first and only stage that is even close to buildable, and it still needs Daniel's review of this MAP and his authorization before anything is built. Stages 1 and 2 (§6, §7) each need their own separate authorization and must NOT be assumed from Stage 0's authorization.
- **The Browser Manager is LAST in the rollout.** It is Five Upgrades #4 and Foundation Stage F6, deferred behind F1–F5 (Constitution §3; OS MAP §7, Stage 6). It is the most sensitive OS component and the most gated. The OS does not depend on it: eleven components are buildable without any browser work.
- **Runtime is HOLD**, blocked by **WF-1A-3** per Daniel's own statement of 2026-12-07. No bot, Angel, Tribe, worker, Division, Workforce OS component, or Mission Queue is running or autonomous. No worker spawning, no runtime authorization, no worker execution, no Mission Queue auto-start.
- **F2 Authority is NOT authorized. Enforcement is OFF.** The Control Plane is deployed with its gate OFF and its auth endpoints are scaffolding-only. `permissions.ts` enforces nothing (a 66-line vocabulary mirror with no decide/enforce/gate function). The Knowledge Layer gate is bypassable by direct adapter calls. The Tool Router is advisory only. `canExecuteTransaction()` returns false unconditionally.
- **F1 / F3 / F5 landed** (F1 Identity, F3 Part 1 in-page audit hash chain, F5 governance housekeeping) and await Daniel's push taps; **F2 is not authorized**; **F4 (Work Ledger) is open**.
- **Financial execution is NOT enabled.** Approval authorizes preparation and observation only, never execution. `canExecuteTransaction()` stays false until a separate Daniel ruling — which this MAP does not ask for.
- **DeepSeek is REVOKED.** It is not an AI Provider option anywhere in this MAP and must not be mapped or used.
- **Tanod is NOT presented here as a running system** — unverified, reported only by another session, never confirmed from Muse's records. It appears nowhere in this MAP as a system, a source, or a dependency.
- **All example numbers in this MAP** (fetch counts, rate limits, response caps, worker counts, percentages) are **ILLUSTRATIVE, not measured**, unless a sentence says otherwise and cites a live measurement. Where a number is an example, it is labelled EXAMPLE.

---

## 1. Scope — what the Browser Manager is, and what it is not

### 1.1 What it is

The Browser Manager is the **Workforce OS component for website control and automation** (Constitution §3; Five Upgrades #4; F6 work, deferred, built governed-read-only first). It sits **INSIDE the Workforce OS** — that placement question is resolved (ratified 2026-12-07 22:09 EST). It is the component through which — and only through which — any browser work happens. No browser worker operates outside it, and no browser worker exists until it is built.

It governs four things, and only these four:

1. **The session lifecycle** — how a browser session is created, bounded, and terminated (§11).
2. **Scope enforcement** — what a session is allowed to touch. The scope shape names a target site, which no scope shape does today (§11.2).
3. **The permission vocabulary** — the Capability Model's Browser Automation split, made executable: READ (open pages, extract content); WRITE (fill forms, enter data); EXECUTE (submit forms, trigger workflows, complete transactions). This is a **target shape for F6, not a grant** (Constitution §8; OS MAP §3.4).
4. **Audit recording** — every browser action with the call envelope (WHO, WHICH BOT, WHAT TASK, WHICH CAPABILITY, WHICH DATA, WHAT AUTHORITY, WHAT IT COST, WHAT RESULT), chained into the Audit Trail (§5.7, §8).

The Manager is the **machinery**, not the decider. Missions decide browser work is needed; the Mission Engine routes it; the Permission Engine decides whether it is allowed; the Manager executes it within its granted scope and records it. The Manager never decides its own authority, never grants a permission, and never widens its own scope.

### 1.2 What it is not

- **Not a second Mission Engine.** Browser work arrives as mission subtasks; the Mission Engine dispatches them and the Manager executes them. The Manager never creates a mission, never routes a mission, never assigns a worker.
- **Not a second Permission Engine.** Every browser action is checked by the Permission Engine (F2 work, not authorized). The Manager asks; a refusal stops the action and is recorded. The Manager never enforces permissions on its own behalf — a component that does so is a second Permission Engine, and a second Permission Engine is a bypass.
- **Not a second Audit Engine.** The Manager *emits* audit entries for every browser action; the Audit Engine owns the chain. The Manager never holds its own audit log: the bot-browser log silo (`mti6_bot_browser_log_v1`, max 100, never calling `recordAuditEvent`) is a defect this MAP ends, not a pattern it extends (§5.7).
- **Not the Capability Registry.** Browser capabilities (Browser Control, session management, extraction) are *registered* in the Capability Registry; the Manager *operates* them. A capability with no permission class is not drawable, and the Manager never draws one.
- **Not the Work Ledger.** Every browser action is a Ledger entry (§5.7, §8); the Ledger is the record, the Manager is the actor that writes to it through the Mission Engine. If the Manager and the Ledger disagree, the Ledger governs.
- **Not a credential vault.** The vault is a prerequisite for Stage 2 (§7.4), not a part of the Manager. The Manager never holds, stores, or sees a credential value.
- **Not a build authorization.** This MAP is a plan for Daniel's review. It authorizes nothing, at any stage.

### 1.3 The one-sentence contract

A mission needs browser work → the Mission Engine routes a browser subtask to the Manager → the Permission Engine checks the actor, the verb, the domain, and the scope → the Manager executes only what was granted, only inside the named scope, only for the named mission, only inside the named time bound → every action is written to the Work Ledger and chained into the Audit Trail → the result returns to the mission as evidence, with provenance, labelled raw/UNVERIFIED. If any step refuses, nothing downstream runs, and the refusal is recorded, not silently skipped.

---

## 2. Current state — what exists today (assessment at `ab9f3bb`)

This section is the honest baseline. Nothing here is a design proposal; every claim is sourced to the assessment or the code it cites.

### 2.1 What exists

| Piece | State | Evidence |
|---|---|---|
| The "bot browser" | Exists, human-in-the-loop only | `src/bot-browser.ts` opens a GitHub page in a new tab **for the owner** to perform and verify (`window.open(url, '_blank')`, `src/worlds/BotOperations-state-b.tsx:282`). It never acts inside a browser itself. |
| Bot-browser session | Exists, owner-attested, single, GitHub-only | `NOT_SIGNED_IN \| SIGNED_IN` in localStorage `mti6_bot_browser_v1` (`src/bot-browser.ts:42-55, 98-113`); sign-in is owner-confirmed by tap and unverifiable cross-origin (`:142-152`); scope is a URL allowlist (github.com, this repo, `development` only; main refused — `:206-246`). |
| Bot-browser log | Exists, siloed | `mti6_bot_browser_log_v1`, max 100 (`src/bot-browser.ts:46-47`); never calls `recordAuditEvent`. |
| Knowledge Layer governed read | Exists, strongest enforcement point in the app — and in-page only | 7-step gate in frozen order (`src/knowledge-layer.ts:557-678`); rows re-read fresh at decision time, never caches a verdict (`:545-556`); provenance `{source, sourceRef, fetchedAt, freshness, truth, note}` on every return; secret-shaped records refused recursively (`:700-790`). |
| Tool Router decide | Exists, decision-only | 11-step actor-aware `decide()` (`src/tool-router-decide.ts:1-30`); K1–K6 all registered DISABLED / UNAVAILABLE, grant null (`src/tool-router-registrations.ts:162-179`). Its only live path is advisory: the caller reads regardless (`:100-130`). |
| Netlify proxy gateway | Exists, closed allowlist | 24-action closed allowlist (`netlify/functions/mti6-proxy.mjs:375`); anything else → `UNSUPPORTED_ACTION` (`:502`); POST-only (`:336`); keys read server-side only via literal `process.env.*`. |
| `web-harvest` model | Exists, in-page direct fetch | Direct browser fetch of owner-added URLs, CORS-bound, page-open only, 200 records / 1,500 chars each, raw/unverified, never canonical. The honesty model Stage 0 copies. |
| Audit Trail record shape | Exists, convention-grade | `AuditRecord` already fits Mission / Worker / Target / Action / Result / Timestamp (`src/audit-trail.ts:189-206`); approval field on every record (`:222`); append-only by module convention, cap 200 operational records, no hash/signature/tamper-evidence (F3 in-page hash chain landed after the assessment; the server half has not). |
| Permission vocabulary | Exists, vocabulary only | `src/permissions.ts:21-30` (seven words); no `enforce`/`check`/`can`; TRANSACTIONAL listed only to be recognised and refused. |
| Mission System (WF-2) | Exists, record layer only | `src/missions.ts` (1,211 lines), `MAX_MISSIONS = 100`, `workerId` ALWAYS null; an ACTIVE mission is a record, not a live-worker claim. Mission executors are read-only: "None writes, fetches, or executes anything" (`src/mission-executors.ts:5-7`). |
| Control Plane (P1) | Exists as inert scaffolding | `workers/control-plane.ts:1-27` — "inert Cloudflare scaffolding — in the repo, NOT deployed"; `CONTROL_PLANE_AUTH_ENFORCED = false` (`:117`); `verifyGoogleJwt()` returns `NOT_CONFIGURED` on every path (`:86-113`); nothing in `src/` calls it. |
| Five browser worker types | Designed, not built | Research, Builder, Security, Opportunity, Infrastructure (Expansion Review §4; OS MAP §3.12). No worker of any of these types exists. |

### 2.2 What is missing

- **No Browser Manager.** Zero hits for `BrowserManager` across `src/`, `workers/`, `docs/`, `netlify/`, `js/`.
- **No browser-automation dependency or provider.** No Playwright, Browserbase, Puppeteer, Selenium, or Browserless anywhere; no remote/cloud browser; no headless browser; no persistent/headless session.
- **No browser-action vocabulary.** No NAVIGATE / CLICK / TYPE; no `BROWSER_*` action in `AUDIT_ACTIONS` (`src/audit-trail.ts:105-131`); no URL/page target kind; no approval linkage from a browser action back to its `AuditApproval`; no record of which browser session/device performed an action.
- **No per-worker sessions.** `BotBrowserAction` carries `principalId` (`src/bot-browser.ts:62-71`), but nothing creates or isolates a session per worker. There is one owner-attested session, not a session per mission.
- **No credential vault, no temporary permissions, no token delegation.** Secrets live only as Netlify env names plus pattern-based refusal. Any worker that needs a credential today would need a human to hand it one.
- **No server-side caller.** The app is a static PWA plus stateless serverless proxy functions. There is no server framework, no test runner, no Node runtime, no CI (`.github/` holds only `copilot-instructions.md`), no VPS in the repo's record. This rules out any persistent/headless browser, any closed-page or background automation, any cross-origin DOM driving, and any server-side credential holding — there is no server side to hold them.

### 2.3 Readiness verdict (from the assessment, carried forward unchanged)

**NOT READY for operated browser automation. Ready for one governed read-only step.** The minimal first capability — governed read-only page fetch through the Netlify gateway — costs $0 extra, uses the existing allowlisted gateway, needs no new host, no key in the browser, no VPS. Everything after it depends on a deployed, authenticated Control Plane (P2) that does not exist yet. That verdict is the spine of this MAP's staging (§5–§7).

---

## 3. Architecture — where the Manager sits and how work flows through it

### 3.1 Placement (settled — do not reopen)

The Browser Manager sits **inside the Workforce OS** (Constitution §3, ratified 2026-12-07 22:09 EST). The placement question is resolved: it is not alongside the OS as a shared capability, and it is not a screen. The OS MAP (§3.12) is the authoritative statement of its placement; this MAP implements that statement and does not re-argue it.

The hierarchy, with the Manager's place in it (Constitution §1, §4.3):

> Daniel → STAR → Seven Angels (Global Oversight) → **Workforce OS → [ … , Browser Manager ]** → Twelve Tribes of Israel → Divisions → Supervisors → Workers → Micro Workers → Citizens.

The Constitution Principle governs the Manager like every other component: "Angels oversee. STAR coordinates. Tribes govern domains. Divisions organize specialties. Supervisors manage missions. Workers perform work. Micro Workers scale work. Daniel remains sovereign."

### 3.2 The command path (target — nothing here runs today)

```text
Daniel (authorizes, per action, in his own chat turn)
  ↓
STAR (coordinates; proposes, never grants)
  ↓  command through the OS
Mission Engine (decomposes the mission; a browser subtask is created)
  ↓  subtask names a capability, not a provider
Capability Registry (resolves "Browser Control" to a registered capability)
  ↓  every step checked
Permission Engine (F2 — decides: actor × verb × domain × scope; refusal stops the chain)
  ↓  granted scope only
Browser Manager (executes inside the scope; session lifecycle; scope enforcement)
  ↓  every action recorded
Work Ledger (W4 — the canonical record: the browser subtask IS a Work Item)
  ↓  every record chained
Audit Engine / Audit Trail (F3 — call envelope per action, hash-chained)
  ↓  findings returned with provenance
Memory Layer (findings stored as knowledge, UNVERIFIED until verified)
  ↓  results roll up
Mission Engine (subtask result evidences its objective; the mission completes only on evidence + Daniel's acceptance)
```

Rules of the path, each binding on any build that follows this MAP:

1. **The Mission Engine never drives a browser directly.** A mission that needs browser work is routed to the Browser Manager. A mission subtask that names a browser action and bypasses the Manager is a defect, not a shortcut.
2. **The Manager never drives itself.** It executes only a subtask the Mission Engine routed to it, inside a scope the Permission Engine granted, for a mission Daniel approved. There is no self-initiated browsing, no background crawl, no "while idle, fetch" behaviour. The Constitutional Rule ("No worker waits for instructions when work is discoverable") creates *missions*; it does not create *browser sessions*. A discovered gap becomes a mission first; the mission is what authorises the browsing.
3. **The Manager never holds authority.** A browser session receives its permissions from the Capability Model, the same as a worker or a screen — it does not arrive with its own authority (Constitution §8; OS MAP §3.12). A session's permissions are the permissions of the mission's scope, bounded by the actor that holds them.
4. **The Manager never keeps a second record.** Every browser action is a Work Ledger entry and an Audit Trail entry. There is no Manager-local log that can disagree with either. The bot-browser log silo is merged into the Trail (§5.7); it is not carried forward as a second store.
5. **The Manager never runs in the static PWA as an operator.** Stage 0 (§5) runs as a governed fetch through the existing server-side gateway — the same shape as the proxy's 24-action allowlist. Stages 1–2 (§6–§7) run server-side / in the Control Plane sandbox, NEVER in the static PWA. The PWA is a cockpit: it displays browser work, it never performs it. Playwright as a runtime dependency in the app bundle is overengineering and impossible (it needs a Node host process; the app is a static browser bundle with no server runtime to run it in).
6. **The Manager never hard-codes a provider.** It draws the Browser Automation capability from the Capability Registry (category: Browser Automation; Integration Framework §10.3). The caller names the category and the capability; the Registry resolves it to a provider at call time (§10). If the provider changes, the registry entry changes; the Manager does not.

### 3.3 The five browser worker types the Manager governs

(Expansion Review §4; OS MAP §3.12. The Monitoring Browser Worker from the 21:01 directive is replaced by the Infrastructure Browser Worker in the 21:07 roster request. These are designed types, not existing workers.)

| Worker type | Verbs | What it does | What it never does on its own |
|---|---|---|---|
| **Research Browser Worker** | READ | Open pages, extract content; gather, do not change, do not submit. The Stage 0 worker. | Change state, submit anything, sign in. |
| **Builder Browser Worker** | WRITE (Stage 2 only) | Fill forms, enter data; build and test through the browser. | Change state outside an approved scope; deploy; change a credential. |
| **Security Browser Worker** | READ (observe and flag) | Observe and flag; feed Dan (Sentinel Division) and Daniel. | Disable, repair, or change security controls on its own — disabling a security control is owner-gated. It cannot monitor until detectors exist (§2.2). |
| **Opportunity Browser Worker** | READ (observe and record) | Observe and record; feed the Opportunity pipeline. | Trade, move funds, sign anything. The Opportunity pipeline ends at PREPARED and never EXECUTED. |
| **Infrastructure Browser Worker** | READ; WRITE inside an approved scope (Stage 2 only) | Read status, update configuration inside an approved scope, report. | Deploy, roll back, or change a credential on its own — deployment is EXECUTE and stays approval-gated. |

Each type is recorded in the Worker Registry like any worker, with its browser scope (§11.2). A worker's type is its *capability*; its *permission* still comes from the Permission Engine. A Research Browser Worker with a READ permission reads; the same worker with no permission reads nothing. Type never grants permission.



### 3.4 What "governed" means, in one paragraph

Governed browser work is work that (a) names its mission, (b) names its target, (c) names its verb, (d) passes the Permission Engine before it runs, (e) passes the closed allowlist before it runs, (f) is recorded in the Work Ledger and chained into the Audit Trail whether it succeeds, fails, or is refused, and (g) returns its result labelled with provenance and truth state (raw/UNVERIFIED, never canonical, never a price or a fact). Any browser work missing any one of (a)–(g) is ungoverned, and ungoverned browser work does not run.

---

## 4. The Capability Model for browser work — the authority layer

The Capability Model (Constitution §8; `CAPABILITY-MODEL.md`) is the authority layer. The ladder (§9) is the capability layer — what a bot CAN do. **A ladder level never grants a permission level, and a permission never grants a ladder level.** This section states the browser split as a *target shape for F6, not a grant* — exactly as the Constitution states it. Nothing here grants any browser permission to any actor.

### 4.1 The four verbs, never combined

READ (view information), WRITE (create or modify information), EXECUTE (perform actions with consequences), OWNER (Daniel's sovereign control). A grant of READ never implies WRITE. A grant of WRITE never implies EXECUTE. OWNER is not a capability a bot holds.

### 4.2 The Browser Automation per-domain split (target shape)

| Verb | Browser actions it covers | Stage |
|---|---|---|
| READ | Open pages, extract content | Stage 0 (§5); Stage 1 (§6) |
| WRITE | Fill forms, enter data | Stage 2 (§7) only |
| EXECUTE | Submit forms, trigger workflows, complete transactions | Stage 2 (§7) only, per-action approval; "complete transactions" is never a bot action — financial execution stays OWNER_ONLY and `canExecuteTransaction()` stays false (§9.2) |

### 4.3 The six-level scale, applied to browser actions

| Level | What it means for a browser action |
|---|---|
| NONE | No browser action at all. The actor may not fetch, open, fill, or submit. This is the default for any actor not named in a grant. |
| READ | The actor may perform Stage 0 / Stage 1 reads inside its granted scope. |
| READ_WRITE | The actor may perform reads and Stage 2 writes inside its granted scope, without a per-use approval card for the write. **This level is a target, not a grant** — no browser worker holds it today, and whether any browser worker ever holds it without per-use approval is a Daniel ruling (§7.3). |
| READ_WRITE_APPROVAL | Reads and writes inside scope, with an approval card for the write. The expected level for Stage 2 writes. |
| EXECUTE_APPROVAL | Execution inside scope, with a per-use approval card for the execution. The required level for any Stage 2 EXECUTE browser action. |
| OWNER_ONLY | Daniel only. No bot, Tribe principal, worker, screen, or session holds this. Money movement, tx signing, password/2SV changes, account creation, and credential creation are OWNER_ONLY (§9). |

Domain defaults (Constitution §8.6) apply: default (any domain not listed) READ; Knowledge Systems READ_WRITE; Infrastructure READ_WRITE_APPROVAL; Money Movement OWNER_ONLY. **Browser Automation has no domain default of its own in the Constitution** — until Daniel rules one, a browser action's level is the level named in its granted scope, and an action with no named level is refused.

### 4.4 Example profiles (examples, not grants)

- **Research Tribe** (Web READ, Encyclopedia READ_WRITE, GitHub READ, Wallet NONE) — the shape a Research Browser Worker draws from: it may read the web inside its scope, write knowledge records, read GitHub, and touch no wallet at all.
- **Builder Tribe** (GitHub READ_WRITE, Netlify READ_WRITE_APPROVAL, Deployments EXECUTE_APPROVAL) — the shape a Builder Browser Worker draws from: it may write code and configuration inside scope, and deploy only with a per-use approval card.
- **Zebulun's Yield Division** (Market Data READ, Opportunities READ_WRITE, Wallet OWNER_ONLY) — the shape an Opportunity Browser Worker draws from: it may read market data and record opportunities, and the Wallet entry means it holds no wallet capability at all.

These are the Constitution's examples, restated. They grant nothing.

### 4.5 The F5 Approval Matrix refusal — the safe default that must be lifted by ruling, not by building

The F5 Approval Matrix currently **refuses browser operation outright**. That refusal is the safe default, and lifting it is a decision, not a side effect of building the Manager (OS MAP §3.12). The build order is therefore fixed: the F2 ruling that revises the Matrix's browser refusal must land **before** any browser worker runs — including Stage 0. Building Stage 0 does not itself lift the refusal; Daniel's ruling on the Matrix does. A Stage 0 build that runs while the Matrix still refuses browser operation is a build running against its own approval record, and the per-stage exit review (§13.5) must check the Matrix state explicitly before declaring the stage complete.

### 4.6 Scope rules the Manager enforces (from the Capability Model and W3)

A worker operates only within its assigned scope: actor, tool set, access kinds, mission/task binding, and time bound. Scopes end at mission terminal and narrow tighten-only (widening means revoke plus re-grant). Any action outside scope is refused — by the Permission Engine, not by convention. Scopes naming a financial or media tool are refused at creation. `grantTool` forces financial-class availability to UNAVAILABLE even after a grant. Scopes and grants must be **durable** (F2 work): in-memory-only scopes evaporate on reload, and a persisted decision naming a scope id must remain enforceable after reload. Today scopes are in-memory only ("a reload loses them", `src/tool-router-scope.ts:7-8`) — the Manager's scope shape (§11.2) is therefore a *design* until F2 makes scopes durable, and no Stage 0 fetch may rely on an in-memory scope surviving a reload.

---

## 5. Stage 0 — governed read-only `browser.fetch` (the first and only near-buildable stage)

Stage 0 is the **only** stage that can be built on the current static PWA, at $0 extra, with no new host, no key in the browser, and no paid service (assessment §2, §4). It is one new allowlisted gateway action — `browser.fetch` — that server-side fetches a single owner-approved URL and returns a capped excerpt, exactly on the `web-harvest` honesty model: raw, unverified, never canonical, never a price or a fact. It fetches and returns data. It never clicks, never fills forms, never signs in, never posts, never purchases, never changes state anywhere.

**Stage 0 is read-only in the strongest sense:** the fetched page is data returned to a mission, not a page the worker acts inside. There is no session, no cookie jar, no login, no DOM driving, no JavaScript execution in the fetched page, no following of a link the mission did not name. If a fetch would require any of those, it is not a Stage 0 fetch — it is a Stage 1 or Stage 2 action, and it is refused at Stage 0.

### 5.1 What Stage 0 does, exactly

1. A mission subtask names a URL (from the closed allowlist, §5.2) and the question the fetch must answer.
2. The request passes the 7-step governed read gate (§5.3) before any fetch runs.
3. The gateway (Netlify proxy, extended with one new action) performs a server-side fetch of that single URL.
4. The response is capped (web-harvest's 1,500 chars per record is the existing cap; the Stage 0 cap is the same shape — the exact cap value is a build detail Daniel confirms at review, §13.5).
5. The excerpt returns to the mission with provenance (§5.4), labelled raw/UNVERIFIED, never canonical.
6. The fetch — success, failure, or refusal — is written to the Work Ledger and chained into the Audit Trail (§5.7).

### 5.2 The closed allowlist — what may be fetched, and the rule for adding to it

The allowlist is **closed**: anything not on it is refused. There is no "fetch any public URL" mode, no pattern that silently admits a new host, no owner-added URL that bypasses the list. The allowlist is data, not code: an enumerated list of hosts and paths, versioned, recorded in the Work Ledger when it changes, and readable by Daniel at any time.

**Seed allowlist (the only hosts Stage 0 may fetch at first build):**

| Entry | Host / path | Why it is on the seed list |
|---|---|---|
| 1 | `github.com` — the MTI6 repository only (`github.com` + the repo path, `development` branch context only) | The existing bot-browser allowlist already permits exactly this (`src/bot-browser.ts:206-246`); main is refused there and is refused here. This is the repo the workforce builds. |
| 2 | `raw.githubusercontent.com` — the same repository, same branch rule | The fetchable form of entry 1. Same restriction: this repo, `development` only. |

**That is the whole seed list.** Two entries. Everything else is refused at Stage 0 until Daniel approves an addition.

**Adding to the allowlist (the rule, binding on any build):**

- An addition is a **governance decision**, not a code change slipped into a build. Each addition names: the host, the paths allowed, the mission or mission class it serves, who requested it, who approved it, and when.
- Additions are approved by **Daniel only**, in his own chat turn, and recorded as an approval on the allowlist's Work Ledger record (scope + reason + channel + ref, the `AuditApproval` shape).
- A proposed addition that is a documentation host for a named dependency (for example, the official docs of a library the build uses) is the expected shape of a Stage 0 addition. A proposed addition that is a social feed, a marketplace, a login-gated service, or a host whose content is primarily personal data is refused by default and needs its own ruling.
- The allowlist carries a **version and a change history**. A fetch records the allowlist version it was checked against, so a later audit can re-check the decision exactly.
- **Never on the allowlist, at any stage, without a separate Daniel ruling:** internal/private URLs, `localhost` / loopback, link-local and RFC-1918 addresses, cloud metadata endpoints, any URL carrying credentials in the URL itself, any URL that is a webhook or a callback endpoint, and any host whose terms forbid automated fetching where the fetch would breach them (see §9.3 on the CAPTCHA/bot-check line).

**SSRF guard (binding):** the gateway validates the requested URL against the allowlist *before* resolving it, refuses anything that resolves to a private/internal address (including a public hostname that resolves privately — DNS rebinding), refuses redirects that leave the allowlist (a redirect to an off-list host ends the fetch with a refusal, not a follow), and refuses non-HTTP(S) schemes. The guard is server-side, in the gateway, not in the caller. A caller-side check is not a guard.

### 5.3 The 7-step governed read gate (Stage 0's gate)

Stage 0's fetch passes a **7-step governed read gate, in frozen order**, modelled on the Knowledge Layer's 7-step gate (`src/knowledge-layer.ts:557-678`) and on the Tool Router's 11-step `decide()`. The Knowledge Layer gate's *properties* are the binding part — frozen order, rows re-read fresh at decision time, never caching a verdict, denials existence-neutral, provenance on every return, secret-shaped records refused recursively. The seven steps below are this MAP's proposed adaptation of those properties to a browser fetch; they are a **design proposal for Daniel's review**, not a claim about the exact step list inside `knowledge-layer.ts`. If the build finds the Knowledge Layer's step list differs in wording, the build follows the Knowledge Layer's list and records the reconciliation — it does not silently keep this MAP's wording.

| Step | Check | What it decides | On failure |
|---|---|---|---|
| 1. **Actor** | Who is asking? The actor kind and id, bound to the F1 token/session that authorised the request — not a self-asserted string. | Is there a real, authenticated actor? | Refuse. Record as `REFUSED_NO_ACTOR`. Until F1 sessions exist, the gate records the honest state (self-asserted actor, flagged as such) and the Stage 0 build may not treat it as verified identity (§5.6). |
| 2. **Permission** | Does the actor hold READ (the Capability Model's READ) for the Browser Automation domain, at the level the mission's scope names? | Is this read permitted for this actor in this domain? | Refuse. Record as `REFUSED_NO_PERMISSION`. A DENIED here blocks the fetch; the caller may not read regardless (the Tool Router's advisory-only live path is closed for browser work — §5.6). |
| 3. **Mission binding** | Is the fetch attached to a mission (or build-queue item) Daniel approved, with a Work Ledger `workId`? Does the mission's scope name this fetch? | Is there an approved mission this fetch belongs to? | Refuse. Record as `REFUSED_NO_MISSION`. A fetch with no mission is not a fetch; it is an ungoverned read. |
| 4. **Allowlist** | Is the requested URL on the closed allowlist (§5.2), at the allowlist version in force, and does it pass the SSRF guard? | Is this target fetchable? | Refuse. Record as `REFUSED_OFF_ALLOWLIST` (or `REFUSED_SSRF_GUARD`). The denial is existence-neutral: it does not reveal whether the URL exists, what it contains, or whether a different URL would pass. |
| 5. **Scope** | Is the fetch inside the five-part scope (actor, tool set, access kinds, mission/task binding, time bound)? Is the scope still live — not expired, not ended at mission terminal, not revoked? | Is this fetch inside the granted scope, right now? | Refuse. Record as `REFUSED_OUT_OF_SCOPE`. A scope that expired mid-mission ends the fetch; it does not extend itself. |
| 6. **Rate and quota** | Is the fetch inside the mission's rate limit and the provider/gateway quota window (§5.5)? Would it exceed a quota, or silently retry past one? | Is there capacity for this fetch? | Refuse (or defer, with the reason recorded). Record as `REFUSED_QUOTA` / `DEFERRED_QUOTA`. A schedule that would exceed a quota window is refused, never silently retried, never auto-upgraded. |
| 7. **Provenance and return** | The fetch runs; the return is capped, labelled raw/UNVERIFIED, and carries provenance (§5.4). Secret-shaped content in the return is refused recursively, never returned. | What may be returned, and with what truth label? | Return nothing, or return the safe excerpt with the refusal recorded. A return that cannot carry provenance is not returned. |

**Gate properties (binding, inherited from the Knowledge Layer gate):**

- **Frozen order.** The seven steps run in the order above, every time. A step is never skipped because an earlier step "obviously" passes.
- **Fresh reads.** The gate re-reads the Registry rows, the scope, the allowlist, and the mission state fresh at decision time. It never caches a verdict. A verdict made five minutes ago is not a verdict now.
- **Existence-neutral denials.** A refusal does not reveal whether the target exists, what it contains, or which step would have passed. The caller learns "refused, and why in general terms" — never "refused because the page exists but you may not see it."
- **Binding, not advisory.** A DENIED or REQUIRES_APPROVAL-without-scope decision blocks the fetch. The caller does not fetch regardless. This is the deliberate closure of the Tool Router's advisory-only live path for browser work: the router computes and logs, and then the fetch does not run unless the decision is ALLOW.
- **Every decision recorded.** Allow, deny, and defer are all recorded with the step that decided, the inputs that decided it, and the allowlist version — in the Work Ledger and the Audit Trail (§5.7). A gate decision with no record is a gate that did not run.

**Tool Router registration (disabled-first):** Stage 0 registers a browser tool class in the Tool Router — `browser-fetch`, class READ_ONLY / NAVIGATIONAL — **registered DISABLED / UNAVAILABLE with grant null**, mirroring K1–K6, until Daniel enables the class. The class is never registered as covering a financial or media class (refused at scope creation). Later stages register their own classes the same way (`browser-navigate`, `browser-form`, `browser-account-action` — §6.4, §7.5), each disabled-first, each enabled only by Daniel's ruling for that stage.

### 5.4 Provenance — what every fetch returns, and what it never claims

Every Stage 0 return carries provenance in the Knowledge Layer's shape — `{source, sourceRef, fetchedAt, freshness, truth, note}` — and the following labels, without exception:

- **Source:** the exact URL fetched (after allowlist check and redirect handling — the final URL actually fetched, not just the requested one).
- **Source ref:** the mission `workId` and subtask that requested it.
- **Fetched at:** the fetch timestamp, in the Ledger's single timestamp format.
- **Freshness:** LIVE (fetched now) or STALE (a cached copy — and a cached copy is labelled as a cache with its own `fetchedAt`, never as the record; the server wins on disagreement).
- **Truth:** UNVERIFIED, always, at Stage 0. A fetched page is raw data. It is never canonical, never a verified fact, never a price, never a balance, never a quote. Knowledge contributions from a fetch carry provenance, never upgrade verification, and never invent data.
- **Note:** what the fetch was asked to answer, and whether the excerpt answers it — in words, so a later reader can judge the fetch without re-running it.

**What a Stage 0 return never contains:** a credential, a key, a token value, a signing-key value, a password, a session cookie, a date of birth, an SSN, a government ID number, an ID image, or any secret-shaped field (§5.6). If the fetched page contains such a field, the return refuses it recursively — the field is dropped and the refusal recorded — it is never returned "because the page is public."

### 5.5 Rate limits — proposed, illustrative, for Daniel to rule

No measured provider spend or measured fetch volume exists anywhere today, so every number here is an **EXAMPLE** (illustrative, not measured, not a ruling). The build must carry rate limits as ruled, configurable values — not as constants invented in code — and Daniel rules the values at the Stage 0 exit review (§13.5). The shape is fixed; the numbers are his:

- **Per mission:** an EXAMPLE cap of a small fixed number of fetches per mission per hour (illustrative: 20), with the cap named on the mission record. A mission that exhausts its cap waits; it does not borrow another mission's cap.
- **Per actor:** an EXAMPLE cap per actor per day (illustrative: 100 fetches), so one actor cannot consume the gateway for every mission.
- **Per host:** an EXAMPLE cap per allowlisted host per hour (illustrative: 60 fetches), so one host is never hammered.
- **Response cap:** the web-harvest shape — an EXAMPLE cap of 1,500 characters per record, with a per-fetch record cap (illustrative: 200 records) carried from `web-harvest`. The exact values are build details Daniel confirms.
- **Retry:** no silent retry. A failed fetch is recorded as failed with its reason. A retry is a new fetch request through the gate, with its own gate decision and its own Ledger entry — never an automatic loop. A retry that would silently repeat the same attempt against a quota is refused; the retry must name what changed.
- **Quota windows:** the Resource State store (once it exists) holds the measured quota window; until it does, quota is a recorded estimate, never a measured fact. A schedule that would exceed a quota window is refused, never silently retried, never auto-upgraded (free-first, D2: no paying before needed).

### 5.6 Refusal rules — what Stage 0 refuses, and how refusals are recorded

| Refusal | Trigger | Recorded as |
|---|---|---|
| No actor / unverified identity | Step 1 fails, or the actor is a self-asserted string with no F1 session behind it | `REFUSED_NO_ACTOR` |
| No permission | Step 2 fails; actor lacks READ for Browser Automation | `REFUSED_NO_PERMISSION` |
| No mission | Step 3 fails; no approved mission, or the mission does not name this fetch | `REFUSED_NO_MISSION` |
| Off allowlist | Step 4 fails; URL not on the closed allowlist, or the SSRF guard refuses it | `REFUSED_OFF_ALLOWLIST` / `REFUSED_SSRF_GUARD` |
| Out of scope | Step 5 fails; scope expired, ended, revoked, or never covered this target | `REFUSED_OUT_OF_SCOPE` |
| Quota / rate | Step 6 fails; cap or quota window would be exceeded | `REFUSED_QUOTA` / `DEFERRED_QUOTA` |
| Secret-shaped content | The return contains a credential, key, token, password, session cookie, DOB, SSN, government ID, or ID image — refused recursively, never returned | `REFUSED_SECRET_SHAPED` (the field is dropped; the refusal is recorded; the safe remainder may still return, labelled) |
| State-changing target | The URL or the fetch would require a sign-in, a form, a click, or any state change to return content | `REFUSED_NOT_STAGE_0` — the request is a Stage 1/2 action, not a Stage 0 fetch |

**Refusal discipline:** a refusal is a first-class outcome, recorded in the Work Ledger and the Audit Trail with the step, the reason, and the actor — never a silent skip, never an empty return presented as "no data." A refusal is also never presented as a measurement: a refused fetch is not evidence the page does not exist, and a refused host is not evidence the host is down. UNKNOWN is not zero; REFUSED is not NO_DATA.

**Known gaps Stage 0 inherits, and what closes them:** the Knowledge Layer direct-adapter bypass (workforce code calling a per-domain adapter directly bypasses the 7-step gate — enforcement by convention and grep today; F2 must close it with a module boundary, not a grep); the Tool Router's advisory-only live path (closed for browser work by §5.3's binding rule, first on the fetch path, then generally); K6 steps 3–4 (mission/task store reads run a narrower held-set ownership check, not the full 7-step gate — open item, §14 OQ-7); actor identity as a caller-supplied string (F1's token-bound sessions are what make the call envelope's WHO field true; until that binding exists, the envelope records the actor kind and the session as claimed, and says so).

### 5.7 Ledger and Audit Trail — how every fetch is recorded

Every fetch — allowed, denied, deferred, or failed — produces **two** records, joined on the same `workId`:

1. **A Work Ledger entry** (Work Item, per `MAP-WORK-LEDGER-W4.md` §2): the browser subtask IS a Work Item (kind SUBTASK under its mission), carrying: `workId`, `parentWorkId` (the mission), `originatingInstruction` (Daniel's instruction, verbatim), `starInterpretation` (separately), `tribe` / `division` (the owning Tribe/Division — browser work for a mission is owned by the mission's Tribe, not by a browser Tribe), `workerId` (null until the runtime exists — a null `workerId` means "no worker assigned / no runtime", never "a worker is running"), `status` (the mission lifecycle states), `capabilitiesRequired` (including `browser-fetch`), `permissionLevel` and `permissionDomain` (`Browser Automation`), `provenance` (§5.4), `history` (append-only; every gate decision appends a history entry), `auditChain` (F3 linkage), `auditRefs` (the Audit Trail record ids for this fetch), `costActual` (null until measured — UNKNOWN is not zero), and `approvals` (the approval that authorised the mission and the fetch).
2. **An Audit Trail entry** (call envelope, per Constitution §3 and OS MAP §3.10): WHO (actor, token/session-bound once F1 sessions exist), WHICH BOT (the worker type and Registry id, or null while no worker exists), WHAT TASK (the `workId`), WHICH CAPABILITY (`browser-fetch`), WHICH DATA (the URL fetched and the excerpt's provenance — never the excerpt's secret-shaped content, never a credential), WHAT AUTHORITY (the scope id and the approval ref that authorised it), WHAT IT COST (measured cost once measured; null until then), WHAT RESULT (ALLOWED / DENIED / DEFERRED / FAILED, with the deciding gate step and the reason in words). The entry is chained into the F3 hash chain: `{prevHash, hash, chainPosition, chainStatus}` with `chainStatus` VALID / LEGACY / TAMPERED per `verifyAuditChain`.

**Audit kinds and target kinds Stage 0 adds (build detail, for the F3 build to confirm):** a `BROWSER_FETCH` audit action in `AUDIT_ACTIONS`; a URL/page target kind (the fetched URL, the allowlist version, the final URL after redirects); an approval linkage from the fetch back to its `AuditApproval`. **The bot-browser log is merged into the Trail** as part of Stage 0: `mti6_bot_browser_log_v1` stops being a silo, its records are carried into the Trail (or preserved as a read-only archive with a Trail pointer — the F3 build decides, and records the decision), and no new browser log is created outside the Trail.

**The successful-read logging gap must close for Stage 0.** Successful reads are deliberately unlogged today because the 200-cap would flood. A browser worker's reads are its primary action; an unlogged read is an unauditable read. Stage 0 therefore requires the F3 archive tier (replacing silent rotation) to land first, or at minimum to land in the same build — the Stage 0 exit review (§13.5) checks that successful fetches are logged and retrievable. Until then, Stage 0 may run only in shadow/observe mode (§13.4), where every would-fetch is logged before any live fetch.

**Session/device attribution:** every Audit Trail entry for a fetch carries the session and device attribution (which session, which device, which gateway action) once the F3 server half provides it. Until then, the entry records the attribution as claimed and says so — it never invents a session or a device.

### 5.8 Stage 0 exit criteria (what "Stage 0 is done" means)

Stage 0 is complete only when ALL of the following hold, verified per §13 and reviewed by Daniel (§13.5):

1. The `browser.fetch` gateway action exists, allowlist-checked server-side, SSRF-guarded, response-capped.
2. The `browser-fetch` Tool Router class is registered (disabled-first, then enabled by Daniel's ruling for Stage 0) and the F5 Matrix's browser refusal has been revised by an F2 ruling for Stage 0 reads (§4.5).
3. The 7-step gate runs in frozen order, binding, with fresh reads, and every decision is recorded.
4. The closed allowlist exists as versioned data with a change history; the seed list is the two GitHub entries (§5.2) and nothing else.
5. Every fetch — allowed, denied, deferred, failed — is a Work Ledger entry and a hash-chained Audit Trail entry; the bot-browser log is merged into the Trail; successful reads are logged.
6. No fetch has changed state anywhere (verified by the test suite, §13.1, and by the shadow/observe run, §13.4).
7. Daniel has reviewed this MAP, ruled the Stage 0 rate limits (§5.5), and authorised Stage 0 — and Stage 0 only.

---

## 6. Stage 1 — supervised navigation (read-only, interaction to reveal content)

Stage 1 is the second stage, and it is **not** authorised by Stage 0. It needs its own MAP update (or its own MAP), Daniel's review, and his separate authorization. Stage 1 exists because some pages do not reveal their content to a plain fetch: the content sits behind a tab, a pagination control, an expanding section, or a "load more" control. Stage 1 lets a browser *navigate* — open the page, activate the control that reveals the content, and read what is revealed. It is still read-only. It still changes nothing, submits nothing, signs in to nothing.

### 6.1 What Stage 1 adds over Stage 0

| Capability | Stage 0 | Stage 1 |
|---|---|---|
| Fetch a named URL and return a capped excerpt | Yes | Yes |
| Open the page in a real browser session (server-side) | No | Yes — a remote browser session, created server-side by the Control Plane (§10) |
| Activate a control to reveal content (tab, pagination, expand, load-more) | No | Yes — only controls the mission names in advance |
| Follow a link the mission named in advance | No | Yes — only links named in the mission's scope; each link is itself allowlist-checked |
| Fill a form, enter data | No | No |
| Submit a form, trigger a workflow | No | No |
| Sign in, hold a session, use a saved login | No | No |
| Change state anywhere | No | No |

**The boundary is the verb, not the tool.** Stage 1's browser is a more capable *reader*, not a writer. The moment an action would change state — including changing state inside the page itself in a way that persists (a saved preference, a dismissed banner that is recorded server-side, a vote, a like) — it is not a Stage 1 action. If the build cannot tell whether an interaction persists state, it treats the interaction as state-changing and refuses it at Stage 1.

### 6.2 What "supervised" means (binding definition)

"Supervised" is not a feeling and not a label. For Stage 1, supervised means **all** of the following, every run:

1. **Daniel approves the target and the scope, in advance.** The mission names: the target URL(s), the controls that may be activated (by name — "the Documentation tab", "page 2 of the results", "the 'Show more' section"), the links that may be followed, and the question the navigation must answer. Anything not named is not navigated. Daniel's approval is per mission, in his own chat turn, through the approval mechanism (scope + reason + channel + ref).
2. **The run is recorded, completely.** Every navigation step — page opened, control activated, link followed, content extracted — is a Work Ledger entry and an Audit Trail entry with the call envelope (§5.7, applied per step, not per run). The session recording covers what pages were visited, what was activated, and what was returned. A navigation step with no record is a navigation step that did not happen, and a run whose record is incomplete is a failed run.
3. **Nothing is submitted.** No form is submitted, no button that submits is activated, no workflow is triggered, no transaction is completed. The Manager refuses any control whose activation would submit, and the refusal is recorded.
4. **A human can watch and stop it.** The run's progress is visible to Daniel (through Mission Control as a view over the Work Ledger — §12.3) while it runs, and Daniel can stop it. A run that cannot be observed while it runs is not supervised.
5. **The session is bounded and terminated.** The session is created for this mission, inside this scope, inside this time bound — and it is terminated at mission terminal, at scope expiry, or on Daniel's stop, whichever comes first. A session that outlives its mission is a defect, and the Manager must terminate it and record the termination (§11).

Supervision by a mission with explicit scope is the alternative to supervision by Daniel directly: a mission Daniel approved, whose scope names the target and the controls, supervises the run through its recorded scope and its recorded audit — but only where Daniel's approval of that mission explicitly included Stage 1 navigation. A mission approved for Stage 0 reads does **not** supervise a Stage 1 run. The scope must name the stage.

### 6.3 Stage 1 prerequisites (all must hold before Stage 1 is authorised)

1. **Stage 0 complete and exit-reviewed** (§5.8), with its shadow/observe evidence on record.
2. **Control Plane P2 deployed** (Foundation MAP Stage F2/F4 work): the deployed Cloudflare Worker, the enforced JWT gate (U25), the Work Ledger (W4), and the quota engine. Stage 1 needs a server-side caller for remote browser sessions; the static PWA cannot be that caller (§2.2).
3. **Permission Engine (F2) authorised and landed**, with the Browser Automation READ vocabulary executable and the F5 Matrix's browser refusal revised for Stage 1 reads (§4.5).
4. **Audit Engine server half (F3) landed**, with successful-read logging, the `BROWSER_*` vocabulary, the URL/page target kind, and session/device attribution (§5.7).
5. **Provider decided** (§10) — the remote-browser provider for Stage 1 sessions, decided by Daniel after this MAP, on verified pricing and verified fit.
6. **Tool Router class registered disabled-first:** `browser-navigate` (READ_ONLY / NAVIGATIONAL), grant null until Daniel enables it for Stage 1.

### 6.4 Stage 1 exit criteria

Stage 1 is complete only when: the prerequisites above hold; navigation runs only inside a named, approved scope; every navigation step is a Ledger entry and a chained audit entry; no navigation step has changed state anywhere (verified by the test suite and by a shadow/observe run, §13); the session lifecycle (§11) is demonstrated end-to-end (create → bound → terminate, with the termination recorded); and Daniel has reviewed the Stage 1 evidence and authorised Stage 1 — and Stage 1 only.

---

## 7. Stage 2 — supervised automation (form filling, sign-in, submissions)

Stage 2 is the third and most sensitive stage. It is **not** authorised by Stage 0 or by Stage 1. It needs its own MAP update (or its own MAP), Daniel's review, and his separate authorization — and within Stage 2, each *action class* needs its own per-action approval (see §7.3). Stage 2 is where the Manager stops being only a reader and becomes, in narrowly approved cases, an actor. The gating therefore tightens rather than loosens: more capability means more approval, not less.

### 7.1 What Stage 2 adds over Stage 1

| Capability | Stage 1 | Stage 2 |
|---|---|---|
| Read, navigate to reveal content | Yes | Yes |
| Fill forms, enter data (WRITE) | No | Yes — only with per-action approval (§7.3) |
| Sign in, hold an authenticated session | No | Yes — only through the credential vault (§7.4), only with per-action approval |
| Submit forms, trigger workflows (EXECUTE) | No | Yes — only with per-action approval; "complete transactions" is never a bot action (§9.2) |
| Change state on a site | No | Yes — only the state the approved action names, only inside the approved scope |
| Move money, sign transactions | No | **Never** (§9.2) |
| Change passwords / 2SV, create accounts / credentials | No | **Never without specific authorization** (§9.4) |

### 7.2 What Stage 2 is for (and what it is not for)

Stage 2 exists for a narrow class of work: the authorised, repetitive, low-judgement form-filling and submission work that a mission needs done the same way every time — for example, submitting a form Daniel has already reviewed, entering data Daniel has already approved into a named field, or completing a workflow whose every step Daniel has approved in advance. The pattern is: **Daniel decides what is submitted; the Manager performs the keystrokes.** The Manager never decides what to submit, never composes a submission from its own judgement, and never submits anything Daniel has not seen.

Stage 2 is not for: anything financial (§9.2); anything that changes account security (§9.4); anything that creates an account or a credential (§9.4); anything the Manager was not explicitly told to do, in words, for that action, for that target, in that mission. A Stage 2 action without a named target, a named action, and a named approval is refused.

### 7.3 Approval gates inside Stage 2 — per-action approval

Stage 2's approval model is **per-action**, not per-stage and not per-mission:

1. **Stage authorization (Daniel, once):** Daniel authorises Stage 2 as a stage — the Manager may perform supervised automation at all. This is necessary and not sufficient.
2. **Action-class authorization (Daniel, per class):** each action class (form-fill, sign-in flow, submission, workflow trigger) needs Daniel's authorization for that class, with its scope and its limits named. A Stage 2 authorization does not authorise every class; a form-fill authorization does not authorise a submission.
3. **Per-action approval (Daniel, per action):** every individual Stage 2 action needs Daniel's explicit per-action approval, in his own chat turn, through the approval mechanism — an approval card carrying scope + reason + channel + ref. The card names the target, the action, the data to be entered (or a reference to the approved data — never a credential value), and the time bound. Approval cards expire after roughly 30 minutes. An approval for one action does not cover the next action, even an identical one. A standing approval for Stage 2 actions does not exist and must never be created.
4. **Multi-step approval where it applies:** R3 (F5 matrix, PROPOSED) — card-plus-second-confirmation for financial classes, github-code, device WRITE, cloud-compute WRITE — is recorded as proposed, not settled (Constitution §22.2 item 24). Stage 2's build must carry the multi-step shape as a configurable rule so that, if Daniel rules it in, it applies to the relevant browser action classes without a redesign. Until he rules, the per-action card (§7.3 item 3) is the gate, and no Stage 2 action runs without one.

**The approval chain is the audit chain.** Every Stage 2 action's Ledger entry and Audit Trail entry links back to its per-action approval (`AuditApproval`: approvedBy `'owner'` only — STAR may propose, never grant). An action whose approval cannot be produced from the record is an unauthorised action, and the exit review (§13.5) must treat it as a build failure, not a paperwork gap.

### 7.4 The credential vault — a prerequisite, never an afterthought

**There is no credential vault in landed code.** No vault, no temporary permissions, no token delegation exists (§2.2). Stage 2 cannot be authorised until the vault is designed, built, and verified — and the vault is a separate design, not a paragraph inside the Manager. This MAP specifies the vault only as a prerequisite, with the following binding requirements for whatever design follows:

1. **Credentials are handled only through the vault.** The Manager never receives, holds, stores, or sees a credential value. It receives a short-lived, scope-bound, single-purpose token issued server-side, and the token is the only thing the worker ever holds.
2. **Tokens are short-lived, scope-bound, single-purpose, revocable, issued server-side.** They expire (short-lived, not long-lived); they name one scope (one account, one action class, one mission, one time bound); they serve one purpose; they can be revoked; they are issued by the Control Plane, never by the browser, never by the worker. Bots never directly own credentials.
3. **Never stored in the browser, never visible to the worker.** No credential or token value lives in localStorage, IndexedDB, sessionStorage, or any browser store. No credential or token value is visible to the worker that uses it, to the screen that displays the run, or to any log. The Ledger and the Audit Trail carry a token *reference* (`tokenRef`) for audit binding — never a token value.
4. **Never pasted in chat or code.** No passwords, keys, or tokens in chat (Secure Vault only — Daniel's sign-in permission, 2026-12-07 21:04 EST, OS MAP §3.12). No credential value in source code, in a screenshot, in a message, or in a MAP. A build that needs a credential to test against uses a test credential issued for that test, through the vault, and the test credential is revoked when the test ends.
6. **Account Operations limits (Daniel's sign-in permission, 2026-12-07 21:04 EST, inherited by every Stage 2 worker):** Muse may use his account identity (Google/GitHub email and saved logins/sessions) to sign in to services and do authorized work. The limits, not overridden: no sensitive personal identifiers (date of birth, SSN, government ID numbers, ID images) to bypass identity verification or impersonate him; no passwords/keys/tokens in chat (Secure Vault only); no money movement, transaction signing, or financial execution; no changes to account security settings (2SV, passwords) and no new accounts/credentials without specific authorization; a push still requires Daniel's tap on the approval card.

**Until the vault exists, Stage 2 does not exist.** A Stage 2 MAP that proposes to "handle credentials later" is not a Stage 2 MAP. The vault's design must be reviewed and authorised before Stage 2's build begins — not after, not in parallel as an afterthought.

### 7.5 Stage 2 prerequisites (all must hold before Stage 2 is authorised)

1. Stages 0 and 1 complete and exit-reviewed (§5.8, §6.4).
2. Permission Engine (F2) landed, with the Browser Automation WRITE and EXECUTE vocabulary executable, and the F5 Matrix revised for Stage 2 action classes.
3. Credential vault designed, built, verified, and authorised (§7.4).
4. Audit Engine server half (F3) landed, with per-action approval linkage (§7.3) and session recording covering what was submitted and what was returned.
5. Provider decided (§10) and the remote-browser session model proven at Stage 1.
6. Tool Router classes registered disabled-first: `browser-form` (WRITE) and `browser-account-action` (EXECUTE), each grant null until Daniel enables that class.
7. The per-action approval mechanism proven end-to-end in shadow/observe mode (§13.4) — cards issued, actions recorded against them, expiries honoured — before any live Stage 2 action.

### 7.6 Stage 2 exit criteria

Stage 2 is complete only when: the prerequisites above hold; every Stage 2 action in the verification run carried a per-action approval that the record can produce; no Stage 2 action changed state outside its approved scope; no credential value appeared in any log, Ledger entry, Audit Trail entry, or screen; the vault's revocation was demonstrated (a revoked token is refused, and the refusal is recorded); and Daniel has reviewed the Stage 2 evidence and authorised Stage 2 — and Stage 2 only.

---

## 8. Approval gates at each stage — the authorization chain

No stage's authorization is inherited from another stage. The chain is:

| Stage | What Daniel reviews | What Daniel authorises | What it does NOT authorise |
|---|---|---|---|
| **Stage 0** | This MAP; the closed allowlist seed (§5.2); the 7-step gate (§5.3); the rate-limit values (§5.5) | Governed read-only `browser.fetch`, on the seed allowlist only, through the 7-step gate, with every fetch a Ledger entry and a chained audit entry | Stage 1 navigation, Stage 2 automation, any allowlist addition, any fetch off the allowlist |
| **Stage 1** | The Stage 0 exit evidence; a Stage 1 MAP update; the provider decision (§10); the Control Plane P2 evidence | Supervised navigation, read-only, inside named scopes, with per-run recording | Stage 2 automation, any sign-in, any form fill, any submission, any state change |
| **Stage 2** | The Stage 1 exit evidence; a Stage 2 MAP update; the vault design (§7.4); the per-action approval mechanism | Supervised automation for the authorised action classes, per-action approval only | Any action class not authorised; any action without a per-action card; any financial execution; any password/2SV change; any account/credential creation |

**General rules of the chain:**

- An approval is per action, per target, per mission, in Daniel's own chat turn, through the approval mechanism. Approval cards expire after roughly 30 minutes. `approvedBy` is `'owner'` only. STAR may propose, never grant.
- A stage authorization never widens silently. Widening means a new approval: a new allowlist entry, a new action class, a new target, a new stage. Tightening needs no re-approval (a scope may be narrowed without one).
- The Mission Queue does not auto-start at any stage. It starts when the workforce becomes operational, once Daniel rules what "ready" means (OS MAP §10 OQ-2). Building the Manager does not start the queue.

---

## 9. What the Browser Manager must NEVER do

This section is a hard boundary. It binds any build that follows this MAP. A build that does any of these things is not a Browser Manager build — it is a defect, and the per-stage exit review (§13.5) must fail it.

### 9.1 Never operate Daniel's personal accounts without his explicit per-action approval

- No browser action on any of Daniel's personal accounts — Google, GitHub, or any other — without his explicit per-action approval for that action, on that account, in his own chat turn (§7.3). A standing permission to "use my accounts" does not exist and must never be created. The sign-in permission of 2026-12-07 21:04 EST (§7.4 item 6) authorises work *under* per-action approval; it does not replace it.
- No collection, storage, or transmission of a password, key, token, or session credential outside the vault (§7.4). No credential value in chat, code, logs, the Ledger, the Audit Trail, or a screenshot.
- No use of sensitive personal identifiers — date of birth, SSN, government ID numbers, ID images — to bypass identity verification or to impersonate Daniel. No identity-verification bypass of any kind.
- No access to personal data outside the mission's scope. A fetch that returns personal data the mission has no scope to collect is refused (§5.6, `REFUSED_PRIVATE_DATA`). The Manager does not collect a person's data because the page happened to contain it.

### 9.2 Never move money, sign transactions, or perform financial execution

- No moving money, no signing transactions, no executing trades, no withdrawing assets, no broadcasting a transaction. Financial execution is NOT enabled; `canExecuteTransaction()` stays false until a separate Daniel ruling — which this MAP does not ask for.
- Financial Write is prepare-only: prepare a trade plan, a bridge plan, a staking plan, a transaction package. The Opportunity pipeline ends at PREPARED and never EXECUTED. An Opportunity Browser Worker observes and records; it does not trade.
- No wallet capability for any browser worker. The Yield Division's Wallet entry is OWNER_ONLY — it holds no wallet capability at all (§4.4). A browser scope naming a financial or media tool is refused at creation.
- No purchase. No checkout, no payment submission, no card entry, no "complete transaction" browser action by a bot — at any stage. "Complete transactions" in the Capability Model's EXECUTE split is a *vocabulary* entry, not an authorised bot action, and this MAP does not authorise it.

### 9.3 Never bypass bot checks or CAPTCHAs as a way to reach a site — and the line this MAP draws

This is the line the task requires this MAP to draw, stated exactly:

- **Forbidden: automating past a site's defenses to reach it.** The Manager must never solve, bypass, evade, or work around a bot check, a CAPTCHA, a rate-limit challenge, an anti-automation control, or an access control *as a way to reach a site* — that is, where the check is the thing standing between the Manager and content it has not been granted access to. If a site presents a bot check that blocks the fetch or the navigation, the correct outcome is a **refusal, recorded**: the fetch or navigation ends, the refusal names the block (`REFUSED_BOT_CHECK`), and the mission records that the target is not reachable by governed means. The mission may then be re-scoped by Daniel (a different source, a different target, a human-performed step) — it may not be re-attempted past the check.
- **Different: solving a CAPTCHA that blocks an already-authorized browser task.** Where Daniel has authorised a specific browser task, on a specific target, through the per-action approval for that action — and a CAPTCHA appears *in the course of that already-authorized task*, blocking its completion — resolving that challenge as part of completing the authorised task is a different case from automating past a site's defenses to reach it. The distinction is the authorization: the task was already authorised, the target was already granted, and the challenge is an obstacle inside the authorised task, not the gate that decides whether the Manager may be there at all.
- **The line, operationally:** (a) a check encountered *before* the Manager has any granted access to the target is a refusal — never solved, never bypassed; (b) a check encountered *inside* an already-authorized, per-action-approved task, on an already-granted target, may be resolved only as part of completing that task, only where Daniel's approval for the task covers it, and only with the resolution recorded in the Ledger and the Audit Trail (what was presented, what was resolved, under which approval); (c) no standing capability to solve CAPTCHAs is built into the Manager, no CAPTCHA-solving service is adopted, and no CAPTCHA-solving provider is chosen in this MAP — if a Stage 2 task ever needs one, the provider, the cost, and the authorization are a separate Daniel ruling, recorded as an open question (§14, OQ-BM-11); (d) a site whose terms forbid automated access is not fetched by automation at all — the allowlist rule (§5.2) refuses it, and the human-in-the-loop pattern (§12.2) is the route for it, if Daniel wants the content.

### 9.4 Never change passwords / 2SV, or create accounts / credentials, without specific authorization

- No changing a password, no changing 2SV settings, no changing any account security setting — at any stage, by any browser worker. Account security changes are OWNER_ONLY and owner-performed.
- No creating an account, no creating a credential, no creating a signing key, no provisioning an API key — without Daniel's specific authorization for that account or credential, naming it. A Stage 2 authorization does not authorise account creation. A form-fill authorization does not authorise creating the account the form belongs to.
- No new Oracle account, no new paid account, no new signup of any kind for a browser provider (§10) — signups need Daniel's decision at the provider ruling, not a build's convenience.

### 9.5 Never do the rest of the never-list

- Never grant a permission, never widen its own scope, never approve its own mission, never complete its own mission (a worker never marks its own mission COMPLETE; completion needs evidence plus Daniel's acceptance of the delivered output).
- Never delete, rewrite, or truncate history, audit records, grant records, or decision records. History is append-only by enforcement, not by module convention. The erasable-log functions (`clearDecisionLog`, `clearGrantEvents`, `resetRegistry`) must be removed from production paths before browser decisions are entrusted to them.
- Never present a fetched page as a verified fact, a canonical record, a price, a balance, or a quote. Never invent data when all sources fail. Never backfill, never guess, never synthesise a result.
- Never claim a live worker, a live session, or a live connection that does not exist. A null `workerId` means no worker; a session that was never created is not a session; an unconnected asset amount is NO DATA, never $0.00. The locked truth model governs every browser return: NULL ≠ UNVERIFIED, UNKNOWN ≠ UNVERIFIED, NOT_APPLICABLE ≠ UNVERIFIED, UNMEASURED ≠ 0, NO_DATA ≠ 0.

---

## 10. The provider question — which browser-automation provider (if any)

**No provider is picked in this MAP.** The provider is decided by Daniel **after** this MAP, on verified pricing and verified fit — not before (Constitution §22.2 item 27; OS MAP §10 OQ-13). Any build that picks a provider before Daniel rules is building against this MAP. The options below are presented with their decision criteria; the decision is his.

### 10.1 The options

| Option | What it is | Fits which stage | Cost shape (to be verified at decision time) | Server-side? | Needs a key? | Auditability |
|---|---|---|---|---|---|---|
| **Playwright** (library) | Open-source browser-automation library; drives a real browser (Chromium/Firefox/WebKit) from a Node process | Stage 1–2, as the driver the server-side caller uses — never in the app bundle | Free as a library; the *host* is the cost (a Node runtime with a browser binary must exist somewhere) | Yes — needs a Node host process; cannot run inside a Cloudflare Worker or the static PWA | No provider key; the host is the credential surface | High — the caller controls the session, the log, and the record; nothing passes through a third party |
| **Browserbase** (cloud browser sessions via API) | Hosted cloud-browser service; sessions created and driven through its HTTP API | Stage 1–2 (remote sessions) | Paid service; free-tier limits **must be verified live at decision time** — unverified today, and no paid adoption before the free capability is exhausted | Yes — fits the Cloudflare model (the Worker calls its HTTP API); no host to operate | Yes — an API key, held server-side only, never in the browser | Medium — session data passes through the provider; audit depends on the provider's session records plus the Manager's own Ledger/Audit entries |
| **Browserless** (cloud browser sessions via API) | Hosted cloud-browser service, same shape as Browserbase | Stage 1–2 (remote sessions) | Paid service; free-tier limits **must be verified live at decision time** — unverified today | Yes — same Cloudflare-model fit as Browserbase | Yes — API key, server-side only | Medium — same third-party session-data consideration as Browserbase |
| **Puppeteer** (library) | Open-source browser-automation library (Chromium-focused); same shape as Playwright | Stage 1–2, as a server-side driver | Free as a library; the host is the cost | Yes — needs a Node host process; cannot run in a Worker or the PWA | No provider key | High — same as Playwright |
| **Selenium** (library / grid) | Open-source browser-automation framework; drives browsers through a driver/grid | Stage 1–2, as a server-side driver | Free as software; the host/grid is the cost and the operational surface | Yes — needs a host/grid; cannot run in a Worker or the PWA | No provider key | High — caller-controlled, but the grid is a larger surface to operate |
| **Self-hosted remote browser** (on infrastructure Daniel controls) | A browser running on a host Daniel controls, driven remotely by the Control Plane | Stage 1–2 | Host cost only (no per-session provider fee); the operational cost is the real cost — patching, hardening, supervision | Yes — it *is* the server side | No provider key; the host's own access control is the surface | High — the session stays on infrastructure Daniel controls; but the host is a new attack surface to operate |
| **Governed fetch via the Netlify gateway** (`browser.fetch`, §5) | Not a browser-automation provider at all — a server-side fetch through the existing allowlisted gateway | Stage 0 only | $0 extra (the gateway is already deployed) | Yes — the gateway is the server side | No new key | High — the gateway, the Ledger, and the Audit Trail are all under Daniel's control |


### 10.2 Decision criteria (Daniel's ruling uses these, in this order)

1. **Free-first.** Daniel's direction (2026-11-18): a free source is preferred over paying; paid APIs are allowed in principle but free first. No paid browser service is adopted before the free capability (Stage 0's governed fetch, then a free library on a host Daniel already has) is exhausted. Free-first is a *preference with teeth*: the MAP must show the free option was tried and where it fell short before a paid option is proposed.
2. **Server-side fit.** The provider must be drivable from the Control Plane (Cloudflare Worker) or from a host Daniel approves — never from the browser, never from the static PWA. A provider that needs a key in the browser or a browser-side session is refused outright.
3. **Key discipline.** Whether it needs a key, where the key lives (server-side only, Netlify/Control Plane secret — never chat, never code, never the browser), and what the key can do if leaked. A provider whose key would grant broad access is a worse fit than one whose key is scoped to sessions.
4. **Auditability.** Whether every session action can be recorded with the call envelope and chained into the Audit Trail, and whether the session data passes through a third party. A provider that holds the only record of what happened is a worse fit than one where the Manager holds the record.
5. **Cost, verified live.** Not list price from memory: the price and the free-tier limits as verified live at decision time, against the mission volume the Manager will actually run. No measured volume exists today, so the first decision must be made on the Stage 0/Stage 1 evidence, not on a forecast.
6. **Operational surface.** A self-hosted browser keeps the session on infrastructure Daniel controls but is a new attack surface to operate (patching, firewall/SSH hardening, TLS, process supervision — with no CI and no ops runbook in the repo today). A hosted service removes that surface and adds a third party. The tradeoff is Daniel's, not the build's.

### 10.3 The Oracle VPS question (open — needs Daniel's ruling)

Whether a self-hosted remote browser runs on an existing Oracle VPS is **open** (Constitution §22.2 item 27; OS MAP §10 OQ-13). It needs Daniel's ruling before any host is chosen. **Do not create a new Oracle account.** The question is not only "Oracle or not" — it is whether Daniel wants to operate a host at all, against the hosted-service alternative, under the free-first rule and the operational-surface criterion above. This MAP records the question as open (§14, OQ-BM-10) and does not answer it.

### 10.4 The Foundation Architecture MAP's F6

The Foundation Architecture MAP's Stage F6 — Browser Capability — is **deferred** behind F1–F5, under its own MAP (this MAP) and Daniel's ruling (Foundation MAP §6; §9: "No browser operations, no automation, no execution agents, no write-capable browser actions, no financial execution, no wallet signatures by bots"). Nothing in the Foundation MAP designs F6, and nothing in this MAP authorises it. The F6 deferral is the reason this MAP is a plan for a *later* build, not a plan for the next build: the foundation first (F1/F3/F5 landed; F2 as the hinge; then F4 canonical Work Ledger), then the Five Upgrades in order, with the Browser Manager last.

---

## 11. Session lifecycle and scope shape

### 11.1 The session lifecycle (target — no session exists today)

A browser session is a bounded, recorded, terminable thing. Its lifecycle is:

| Phase | What happens | Recorded as |
|---|---|---|
| **Create** | The Manager creates a session for one mission, inside one granted scope, with one named target set. Creation requires: an approved mission, a granted scope, a passed gate (§5.3), and (Stage 1+) a decided provider (§10). A session is never created without a mission. | Work Ledger entry (session creation, with `workId`, scope id, target set, time bound) + Audit Trail entry |
| **Bound** | The session operates only inside its scope: the named targets, the named verbs, the named time bound. Every action inside the session is gate-checked (§5.3) and recorded (§5.7). | Per-action Ledger + Audit entries |
| **Terminate** | The session ends at mission terminal, at scope expiry, on Daniel's stop, on revocation, or on a security termination — whichever comes first. Termination is immediate and needs no session cooperation. A terminated session's state (cookies, storage, credentials) is destroyed or revoked, never carried into the next session. | Ledger entry + Audit Trail entry (who terminated, why, what was destroyed/revoked) |
| **Never** | A session never outlives its mission. A session never carries over to another mission. A session never persists a credential outside the vault. A session is never shared between two workers. | A session that outlives its mission is a defect; the Manager must terminate it and record the termination |

**Per-worker sessions:** each worker's session is created for that worker's assignment and isolated from every other worker's session (no shared cookie jar, no shared storage, no shared login). The current single owner-attested session (`mti6_bot_browser_v1`) is not a per-worker session and is not the model — Stage 1 replaces it with per-mission, per-worker sessions created server-side. The owner-attested session's *pattern* (owner-confirmed sign-in, recorded state) is what carries forward; its *implementation* (localStorage, single session, GitHub-only) does not.

### 11.2 The scope shape (what a browser scope names)

The scope shape is the five-part scope from the Capability Model (actor, tool set, access kinds, mission/task binding, time bound), extended with the two dimensions browser work needs and no scope shape names today:

| Field | What it names |
|---|---|
| `actor` | The actor (worker type + Registry id, or STAR, or Daniel) the scope belongs to |
| `toolSet` | The browser tool classes granted (`browser-fetch`, and at later stages `browser-navigate`, `browser-form`, `browser-account-action`) |
| `accessKinds` | The verbs granted (READ; at Stage 2, WRITE / EXECUTE for the named action classes) and the domains they apply to |
| `missionTaskBinding` | The mission `workId` and subtask the scope belongs to — a scope with no mission binding is not a scope |
| `timeBound` | `notBefore` / `notAfter` — the scope ends at mission terminal at the latest |
| `target` **(new)** | The target site(s): host + paths, from the closed allowlist (§5.2) — the scope names a target site, which no scope shape does today |
| `stage` **(new)** | The stage the scope covers (0, 1, or 2) and, at Stage 2, the action class(es) covered — a Stage 0 scope never covers a Stage 1 action |

Scope rules (§4.6) apply unchanged: scopes end at mission terminal, narrow tighten-only, widening means revoke plus re-grant, scopes naming a financial or media tool are refused at creation, and scopes must be durable (F2 work). A scope is granted by Daniel only (`grantedBy: 'owner'`), confirmed by Daniel only, and recorded append-only with its scope id so a persisted decision naming it remains enforceable after reload.

---

## 12. Dependencies, in order — and the relationship to the existing "bot browser"

### 12.1 Dependencies, in order

The Browser Manager is #4 in the Five Upgrades and comes LAST. Its dependencies, in order, are:

| # | Dependency | State | What the Manager needs from it |
|---|---|---|---|
| 1 | **F1 Identity** | Built (gate OFF), awaiting Daniel's push tap | Token/session-bound identity, so the call envelope's WHO field is true and the gate's Step 1 (§5.3) is a verification, not a self-assertion. Until F1 sessions exist, the gate records the actor as claimed and says so. |
| 2 | **F3 Audit Integrity Part 1** | Built (in-page hash chain) | The hash-chained record the Manager's audit entries join. The server half (AuditTrail Durable Object, currently schema-only / 503) is still needed before any browser worker runs (§12.4). |
| 3 | **F2 Authority (Permission Engine, #1)** | **NOT authorized** — the hinge | The Manager's enforcement depends on it. What is needed: the Permission Engine as an executable decision point (not a vocabulary mirror); the Browser Automation READ/WRITE/EXECUTE vocabulary made executable; the F5 Matrix's browser refusal revised by ruling (§4.5); durable scopes; the direct-adapter bypass closed with a module boundary; the Tool Router's decision made binding on the live path. **Without F2, no browser action is enforceable — and Stage 0 may run only in shadow/observe mode (§13.4) until F2 lands, or under Daniel's explicit per-fetch authorization in his own chat turn.** |
| 4 | **F4 Work Ledger (the hinge)** | **Open** — the most urgent missing foundation | Every browser action is a Ledger entry (§5.7). The Ledger is the record the Manager writes to; without it there is no canonical work record for a browser subtask to join on, and routing, scheduling, escalation, and audit have nothing to join on. The Ledger comes before the Manager, not with it. |
| 5 | **Permission Engine (#1 of the Five Upgrades)** | Same as F2 above (Five Upgrades #1 *is* F2 work) | See row 3. Listed separately because the OS MAP numbers it as upgrade #1 and this MAP must keep the numbering consistent. |
| 6 | **Workforce Registry (#2)** | Not built | Browser workers are recorded here like any worker, with their browser scope (§3.3). A browser worker with no Registry entry is not a worker. The Registry needs the Ledger (F4) first — a registry cannot be durable on localStorage. |
| 7 | **Mission Engine (#3)** | Not built (MAP exists) | Browser work arrives as mission subtasks; the Mission Engine dispatches them and the Manager executes them. The Engine needs the Ledger (F4) first. The Manager never drives a browser without a mission subtask to execute. |
| 8 | **Control Plane P2 (deployed, enforced JWT, quota engine)** | Not deployed (inert scaffolding) | The server-side caller for Stage 1–2 remote sessions, the enforced JWT gate (U25), and the quota engine. Stage 0 needs only the gateway; Stages 1–2 need P2. Host decision is Daniel's (Cloudflare-first per D2; VPS is expansion capacity, not now). |
| 9 | **Audit Engine server half (F3 server-side AuditTrail store)** | Schema-only / 503 | Durable, append-only, hash-chained audit; successful-read logging; the `BROWSER_*` vocabulary; URL/page target kind; session/device attribution; the bot-browser log merged into the Trail. No browser worker runs before it exists. |
| 10 | **Credential vault** | **Missing** — design first | Stage 2 only (§7.4). Short-lived, scope-bound, single-purpose tokens issued server-side, revocable, never stored in the browser, never visible to the worker. Designed before any session holds an account — not after. |
| 11 | **Provider decision** | Open (§10) | Stage 1–2 only. Decided by Daniel after this MAP, on verified pricing and verified fit. |

**The order is the point.** The Manager is last because its enforcement (F2), its record (F4), its dispatch (Mission Engine), its workers (Registry), its audit (F3 server half), and its server-side caller (Control Plane P2) must all exist before it can be governed. A Manager built before its dependencies is an ungoverned browser — which is the one thing this MAP exists to prevent.

### 12.2 Relationship to the existing "bot browser"

The existing "bot browser" (`src/bot-browser.ts`) opens GitHub pages in a new tab **for Daniel to perform and verify**. It never operates a browser itself. The Manager **replaces / supersedes that pattern for automated work**: once the Manager exists, automated browser work goes through the Manager — through the Mission Engine, the Permission Engine, the Work Ledger, and the Audit Trail — and never through a `window.open` in a screen.

But the **human-in-the-loop pattern remains valid** — and remains necessary — for actions the Manager is not authorized to perform:

- Where the Manager is refused (a bot check it must not bypass, §9.3; a target off the allowlist, §5.2; a Stage 2 action without a per-action card, §7.3), the human-in-the-loop pattern is the route: open the page for Daniel, let Daniel perform and verify, record that Daniel performed it.
- Where the action is owner-only by design (a push, a financial execution, a password change, an account creation), the human-in-the-loop pattern is not a fallback — it is the *only* route, and the Manager must never be offered as an alternative to it.
- The pattern's *record* improves under the Manager: a human-performed step is recorded on the mission's Work Item (who performed it, what was done, with what result) and in the Audit Trail, so the mission's evidence is complete even where the step was human. The current bot-browser log silo is merged into the Trail (§5.7); the human pattern keeps its record, it loses its silo.

In short: **the Manager supersedes the bot browser as the automation path; it does not supersede Daniel as the actor.** The human-in-the-loop pattern is the permanent boundary of the Manager's authority, not a temporary workaround until the Manager gets better.

### 12.3 Mission Control as a view (not a second record)

Mission Control is a **view over the Work Ledger, not a separate store** (OS MAP §3.11; Ledger MAP §5). Browser work is visible there because browser subtasks are Work Items; if Mission Control and the Ledger disagree, the Ledger governs. No completion percentage for browser work is measured today — any percentage shown before the Ledger can compute it from real Work Items is illustrative, and must be labelled as such.

---

## 13. Verification — how each stage is proven before Daniel is asked to authorise the next

Verification is deterministic, per-stage, and owned by the MAP, not by the build's judgement. "Looks good" is never a PASS (W5). No stage is declared complete on a demo, a screenshot, or an assertion in chat.

### 13.1 Deterministic tests (every stage)

- **Linting, source/dependency/secret/vulnerability/security scanning, automated accessibility, browser, responsive, UI-regression, and performance checks** run on every change (W5). A CI gate is part of durable-state work (F4), not a separate project. No CI exists today — there is no `.github/workflows` directory — and the CI gate must exist before the OS build lands, not after (OS MAP §8).
- **Unit tests** for the gate (each of the 7 steps, in frozen order, with fresh reads), the allowlist matcher (including redirect and DNS-rebinding cases), the SSRF guard, the response cap, the provenance labelling, and the secret-shaped refusal (recursive).
- **Contract tests** for the cross-component interfaces (§3.2): the Mission Engine never drives a browser directly; the Manager never writes mission state anywhere but the Work Ledger; the Worker Registry never grants a permission; the Capability Registry never resolves a capability to a provider the actor is not permissioned for; the Manager never acts outside its session scope; the Memory Layer never returns a record the actor may not read. A contract test that fails is a build failure.
- **No-state-change tests:** a test suite that proves, for Stage 0 and Stage 1, that no fetch and no navigation changed state anywhere — on the target, in the session, in the Ledger beyond the recorded entries, or in any credential store. The suite's evidence is attached to the stage's Work Item as test evidence (`testEvidence`, Ledger MAP §2.6), with `{check, result (PASS/FAIL), evidenceRef, runAt, runBy}` per check.

### 13.2 Closed-allowlist tests (every stage)

- **Forbidden hosts are refused.** A test matrix of off-list hosts — including internal/private URLs, `localhost`, link-local and RFC-1918 addresses, cloud metadata endpoints, URLs carrying credentials, webhook/callback endpoints, and a public hostname that resolves to a private address — must all be refused, with the refusal recorded and existence-neutral. A single admitted forbidden host is a build failure.
- **Redirect tests.** A fetch whose redirect leaves the allowlist ends with a refusal, not a follow. A redirect that stays inside the allowlist is followed only to an allowlisted path, and the final URL is the one recorded.
- **Allowlist-version tests.** A fetch records the allowlist version it was checked against; a fetch checked against a stale version is refused and re-decided against the current version.

### 13.3 Audit-chain verification (every stage)

- **Hash-chain verification** (`verifyAuditChain`) runs over the stage's Audit Trail entries: every entry links to its predecessor, `chainStatus` is VALID for every entry, and a tampered entry is detected (TAMPERED) rather than silently accepted. A stage whose chain does not verify is not complete.
- **Join verification:** every browser action's Work Ledger entry joins to its Audit Trail entry on the `workId` (via `auditRefs`), and every Audit Trail entry for a browser action joins back to a Work Item and to its approval. An action with no Ledger entry, no audit entry, or no approval link is an unaudited action, and the stage fails.
- **Coverage verification:** successful reads are logged (the §5.7 gap, closed). A count of fetches performed against a count of fetches logged must match exactly — an unlogged read is an unauditable read, and the stage fails on any mismatch.

### 13.4 Shadow / observe runs (before any live fetch, every stage)

Before any live fetch or live navigation at a stage, the Manager runs in **shadow / observe mode**: it records every would-fetch / would-navigate verdict — the gate decision it *would* make, the allowlist check it *would* run, the scope it *would* enforce — and logs it, without performing the fetch or the navigation. The shadow run's log is reviewed against the live run's log: the decisions must match, and any divergence is investigated before the live run is authorised. The same pattern the Control Plane uses today (`requireControlPlaneAuth` returns `allowed: true` while unenforced, reporting only the would-be decision) is the model — with the difference that a shadow-mode would-deny is never silently allowed on the strength of the shadow log; a would-deny that Daniel has not explicitly authorised for that specific action stays a denial.

Shadow/observe is also the mode Stage 0 runs in until F2 lands (§12.1 row 3): the gate reports what it would decide, and a write the target model would deny is recorded as a would-deny and performed only if Daniel explicitly authorised that specific write in his own chat turn.

### 13.5 Per-stage exit review by Daniel

Each stage ends in an **exit review by Daniel**, in his own chat turn, before the next stage is authorised. The exit review checks, from the record (not from a claim):

1. The stage's exit criteria (§5.8 / §6.4 / §7.6) — each item evidenced by a Ledger entry, an audit entry, or a test-evidence attachment.
2. The F5 Matrix state (§4.5) — the browser refusal revised by ruling for exactly the stage being exited, and no further.
3. The allowlist state (§5.2) — the version, the entries, and the approval for every addition.
4. The audit chain (§13.3) — verified, complete, joined to the Ledger and to approvals.
5. The rate-limit values (§5.5) — ruled by Daniel for the stage, carried as configured values.
6. The shadow/observe evidence (§13.4) — decisions matched, divergences investigated.
7. The never-list (§9) — no item on it was done, and the test suite proves it for the stage's scope.

Daniel's exit-review approval authorises the *stage that was reviewed* — and nothing else. It does not authorise the next stage, any allowlist addition, or any action class not reviewed.

---

## 14. Open questions

Open questions are recorded as open. None is settled by this MAP. Each names the decision Daniel must make and the MAP section that needs the ruling.

| # | Question | Status | Decided by | Touches |
|---|---|---|---|---|
| OQ-BM-1 | **Provider choice.** Which browser-automation provider, if any — Playwright, Browserbase, Puppeteer, Selenium, Browserless, or a self-hosted remote browser — and on what verified pricing and fit? | Open | Daniel, after this MAP (§10) | §10, §6.3, §7.5 |
| OQ-BM-2 | **Oracle VPS host.** Does a self-hosted remote browser run on an existing Oracle VPS, or is the host a different machine, or is there no self-hosted browser at all? Do not create a new Oracle account. | Open | Daniel (§10.3) | §10 |
| OQ-BM-3 | **Stage 0 rate limits.** The per-mission, per-actor, per-host, and response caps (§5.5) — what values? The MAP proposes the shape and EXAMPLE numbers; the values are Daniel's. | Open | Daniel, at the Stage 0 exit review | §5.5, §13.5 |
| OQ-BM-4 | **Allowlist additions.** Which hosts join the allowlist after the two-entry GitHub seed, in what order, and for which mission classes? Each addition is its own approval (§5.2). | Open (per addition) | Daniel, per addition | §5.2 |
| OQ-BM-5 | **F5 Matrix revision.** What exact ruling revises the Matrix's refusal of browser operation outright, for which stage, and with what limits? Lifting it is a decision, not a side effect of building (§4.5). | Open | Daniel, via an F2 ruling, before any browser worker runs | §4.5 |
| OQ-BM-6 | **READ_WRITE without per-use approval for browser writes.** Does any browser worker ever hold READ_WRITE (writes without a per-use card), or are all Stage 2 writes READ_WRITE_APPROVAL / EXECUTE_APPROVAL? (§4.3) | Open | Daniel | §4.3, §7.3 |
| OQ-BM-7 | **K6 steps 3–4.** Mission/task store reads run a narrower held-set ownership check, not the full 7-step gate. Is the narrower check sufficient, or must steps 3–4 be full-gate-gated? (Constitution §22.2 item 23; OS MAP §10 OQ-7; Foundation MAP §2.2 item 2.) | Open | Daniel / F2 MAP | §5.6 |
| OQ-BM-8 | **Multi-step approval (R3).** Card-plus-second-confirmation for financial classes, github-code, device WRITE, cloud-compute WRITE — ruled in or out, and for which browser action classes? Recorded as PROPOSED, not settled. (Constitution §22.2 item 24.) | Open | Daniel | §7.3 |
| OQ-BM-9 | **Q2 / Q2a / Q3 (audit self-reads, worker recall).** Q2 is not settled; Q2a cannot ride on Q2 until Q2 is ruled; the Q2a widget is still untapped and rules Q2a only as a conditional; Q3 has not been put to Daniel. Until ruled, self-reads stay denied per the current deferral. Browser reads are the sharpest case of the self-read question, because a browser worker's reads are its primary action. | Open | Daniel, on exact wording | §5.7, §13.3 |
| OQ-BM-10 | **Angel actor kind (RQ5).** Until Daniel rules, Angels hold no capability in the Capability Model — an Angel actor is denied as unknown-actor. Does an Angel's oversight of browser work change that, and may an Angel's workers execute a browser intervention or only report and recommend? | Open | Daniel (Constitution §22.2 item 3) | §3.1, §4 |
| OQ-BM-11 | **CAPTCHA-solving inside an already-authorized task.** Where a CAPTCHA blocks an already-authorized Stage 2 task (§9.3), is resolving it authorised, by whom, through which provider, and at what cost? No standing CAPTCHA-solving capability is built by this MAP. | Open | Daniel, if ever needed | §9.3 |
| OQ-BM-12 | **Browser Automation domain default.** The Constitution sets no domain default for Browser Automation. Is there one, and what level is it — or does every browser action require a level named in its granted scope? (§4.3) | Open | Daniel | §4.3 |
| OQ-BM-13 | **Liquidity versus DEX Division — CARRIED OPEN, NOT SETTLED.** v1.1 named a Liquidity Division under Zebulun; v1.2 lists a DEX Division. Whether the DEX Division is a rename of Liquidity, an umbrella with Liquidity underneath it, or a replacement for Liquidity is unresolved (Constitution §4.1, §22.2 item 12; OS MAP §10 OQ-9). Do not silently drop Liquidity. Until Daniel rules, this MAP records Zebulun's trading Divisions as DEX, Trading, Yield, and Arbitrage per the v1.2 final structure, notes v1.1's Liquidity Division as the unresolved counterpart, and requires the Capability Registry to carry both names as registered entries with a "reconciliation pending" flag — so a browser capability registered under Liquidity is not lost if the ruling goes one way and not duplicated if it goes the other. A browser mission owned by Zebulun's trading Divisions records its Division as assigned and carries a `divisionNote` flag when the assignment is Liquidity/DEX-ambiguous (Ledger MAP §2.3). | Open | Daniel | §5.7 |
| OQ-BM-14 | **Workforce Intelligence Engine versus OS Mission Engine — CARRIED OPEN, NOT SETTLED.** The OS contains a Mission Engine (§3.1 of the OS MAP), which creates missions — and the Workforce Intelligence Engine performs Mission Creation (First Automatic Rule step 5). Does the Intelligence Engine *drive* the OS's Mission Engine, or is the Mission Engine *part of* the Intelligence Engine? (Constitution §22.2 item 4, §15.7; OS MAP §4.3; Mission Engine MAP §2, O-2.) This MAP follows the OS MAP's working assumption — the Intelligence Engine is the brain, the Mission Engine is the machinery, the Engine drives the Mission Engine — and flags it as open. The build must not hard-code either answer: the interface is the same either way (the Engine emits a mission-creation instruction carrying purpose, scope, owning Tribe/Division, required capabilities and ranks, and dependencies; the Mission Engine executes it through the Permission Engine, records it in the Work Ledger, and audits it through the Audit Engine). For browser work the consequence is concrete: a browser mission the Intelligence Engine proposes enters the same pipeline as any other mission — it does not reach the Manager by a shorter path, and its browser scope is granted the same way. | Open | Daniel | §3.2, §12.1 |
| OQ-BM-15 | **Mission Queue trigger.** What "ready" means — the trigger conditions for the Mission Queue to start, and who decides — is undefined and open (OS MAP §10 OQ-2). Building the Manager does not start the queue. | Open | Daniel | §8 |
| OQ-BM-16 | **Automation standing authorization.** Whether any browser automation ever runs under a standing authorization, or always under per-action approval, is open (OS MAP §10 OQ-14). This MAP's position is per-action approval throughout Stage 2 (§7.3); a standing authorization would need its own ruling. | Open | Daniel | §7.3, §8 |
| OQ-BM-17 | **Ladder as property or grant.** Whether the 8-level capability ladder is a property of a bot (capability, earned) or a grant (assigned like a permission) is open (Constitution §22.2 item 15). This MAP follows the Constitution's treatment (capability, earned) and does not assign ladder levels to browser workers. | Open | Daniel | §4 |

---

## 15. Rollout order — where the Manager sits in the sequence

The Manager is **last**. The sequence, from the OS MAP (§7) and the Foundation MAP (§6), with the Manager's place in it:

1. **Foundation first, in Daniel's priority order:** Identity (F1, built), Authority (F2, NOT authorized — the hinge), Audit Integrity (F3, Part 1 built; server half open), Durable State (F4, Work Ledger — open, the most urgent missing foundation), Governance (F5, built), then Browser Capability (F6, deferred — this MAP).
2. **Then the Five Upgrades in order:** (1) Permission Engine, (2) Workforce Registry, (3) Mission Engine, (4) **Browser Manager**, (5) Knowledge & Memory Layer. Each with its own MAP and Daniel's review and authorization. The Browser Manager is #4 and comes LAST among the upgrades that precede the Memory Layer only because the Memory Layer depends on durable state — not because the Manager is less gated. It is the most sensitive component and the most gated.
3. **Inside the Manager: Stage 0, then Stage 1, then Stage 2** (§5–§7), each with its own authorization (§8) and its own exit review (§13.5). No stage is skipped, no stage is assumed from the last.
4. **The CoinGecko key-name fix** (the proxy reads `MTI6_COINGECKO_API_KEY` while Netlify holds `COINGECKO_API_KEY`) sits outside the sequence as the single highest-value one-step fix. It is not a Browser Manager dependency and the Manager does not wait for it — but a Stage 0 fetch of a CoinGecko-backed page that depends on that key will answer 401 AUTH_REQUIRED by design until Daniel puts the Demo key into Netlify (dashboard-to-Netlify only, never in chat), and the fetch's record must say so rather than present the failure as a fetch failure.

**What does not move in the order:**

- Phase 3 (Real Operations) does not begin at any stage in this MAP (§8).
- The Nov 29 blanket authorization (P1–P15 + P-T1) is the AUTHORIZE for workforce packages, but MAP-first still applies: it does not remove the need for Daniel's review of this MAP, and the Living Universe package and the API/DEX one-shot are explicitly NOT covered and still need their own go-ahead.

---

## 16. Risks and failure modes — what can go wrong, and what stops it

| Risk | How it happens | What stops it |
|---|---|---|
| Ungoverned browsing | A worker fetches a URL no mission named, or a fetch runs without a gate decision | Closed allowlist (§5.2) + 7-step gate (§5.3) + binding rule (a DENIED blocks the fetch) + every fetch a Ledger entry (§5.7). A fetch with no mission is refused, not logged as an anomaly and allowed. |
| Scope creep | A Stage 0 scope is used for a Stage 1 navigation, or a Stage 1 scope for a Stage 2 submission | The scope shape names its stage (§11.2); the gate checks the stage at Step 5; a scope that does not name the stage is refused. Widening means revoke plus re-grant. |
| Credential leak | A token or password reaches a log, the Ledger, the Audit Trail, or chat | The vault (§7.4): tokens only, server-side only, never stored in the browser, never visible to the worker; secret-shaped fields refused recursively (§5.4, §5.6); secret scanning in the test suite (§13.1). |
| Audit evasion | A browser action runs without a Ledger or Audit entry, or the log is truncated | No second record (§3.2 item 4); the bot-browser silo is merged (§5.7); append-only by enforcement; the archive tier replaces silent rotation; coverage verification (§13.3) fails the stage on any mismatch. |
| SSRF / internal fetch | A crafted URL or a redirect reaches an internal address | Server-side SSRF guard (§5.2): allowlist before resolution, private-resolution refusal, redirect refusal off-list, non-HTTP(S) refusal. |
| Provider lock-in | The Manager is built around one provider and cannot swap | Capability Registry resolution (§3.2 item 6); the provider is interchangeable; the decision criteria include swappability (§10.2 item 7). |
| CAPTCHA / bot-check escalation | A blocked fetch is retried past the check, or a solver is quietly adopted | The §9.3 line: a check before granted access is a recorded refusal; solving inside an already-authorized task needs its own ruling (OQ-BM-11); no standing solver is built. |
| Financial execution by drift | A "complete transaction" action is treated as an ordinary EXECUTE | §9.2: financial execution is never a bot action; scopes naming a financial tool are refused at creation; `canExecuteTransaction()` stays false; the Opportunity pipeline ends at PREPARED. |

---

## 17. What this MAP does NOT authorize

- No implementation code, no build, no deploy, no `wrangler login`, no secrets entered anywhere, no paid service, no host decision, no key provisioning.
- No browser operations, no automation, no execution agents, no write-capable browser actions, no financial execution, no wallet signatures by bots.
- No Browser Manager build at any stage — Stage 0, Stage 1, and Stage 2 each need Daniel's review of the relevant MAP and his separate authorization (§8).
- No provider adoption, no Browserbase/Browserless signup, no Oracle account, no VPS rental, no Playwright host.
- No credential vault build — the vault needs its own design, review, and authorization before Stage 2 (§7.4).
- No lifting of any reserved gate: main and PR #1, production, money, secrets, repo visibility, destructive ops, Batch C freeze-scope, IndexedDB migration — those still need Daniel's specific yes.
- No ruling on Q1/Q2/Q2a/Q3, the Copilot-above-STAR chain, the no-hardcode-Tribe-roles question, the Liquidity-vs-DEX Division question, or the Workforce Intelligence Engine vs OS Mission Engine question. Those stay open until Daniel rules on exact wording (§14).
- No change to the First Operational Goal: build MTI6 first — do not chase money, do not chase automation, do not chase execution.

---

## Appendix A. Terminology — kept consistent with Constitution v1.2 and the OS MAP

- **Hierarchy:** Daniel → STAR → Seven Angels (Global Oversight) → Workforce OS → Twelve Tribes of Israel → Divisions → Supervisors → Workers → Micro Workers → Citizens.
- **Constitution Principle:** "Angels oversee. STAR coordinates. Tribes govern domains. Divisions organize specialties. Supervisors manage missions. Workers perform work. Micro Workers scale work. Daniel remains sovereign."
- **Constitutional Rule:** "No worker waits for instructions when work is discoverable."
- **The Twelve Tribes of Israel and their Divisions (canonical §4.3):** Judah → Compass; Issachar → Logos, Pathfinder; Zebulun → Cipher, DEX, Trading, Yield, Arbitrage; Dan → Sentinel; Naphtali → Beacon; Gad → Nexus, Foundation; Asher → Treasury, Horizon; Joseph → Forge; Benjamin → Special Operations; Reuben → Atlas Discovery; Simeon → Atlas Relationship; Levi → Governance & Preservation. Liquidity is the unresolved counterpart of the DEX Division (§14, OQ-BM-13) — recorded, not dropped.
- **Rank ladder (ratified):** Trainee → Apprentice → Certified → Trusted → Elite → Master. A rank is earned from the Experience System record and certification, not assigned at creation; a rung can be lost.
- **Capability Model:** 4 verbs (READ / WRITE / EXECUTE / OWNER), 6 levels (NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY), 4 write categories (Knowledge, Infrastructure, Account, Financial — Financial is RESTRICTED, prepare-only).
- **The Five Upgrades, in order:** (1) Permission Engine, (2) Workforce Registry, (3) Mission Engine, (4) Browser Manager, (5) Knowledge & Memory Layer. The Browser Manager is #4 and last in the rollout.
- **Foundation stages:** F1 Identity (built), F2 Authority (NOT authorized), F3 Audit Integrity (Part 1 built; server half open), F4 Durable State / Work Ledger (open), F5 Governance (built), F6 Browser Capability (deferred — this MAP).
- **"Governed"** has the seven-part meaning in §3.4. **"Supervised"** has the five-part meaning in §6.2. **"Per-action approval"** has the meaning in §7.3. No other meaning of any of the three words is used in this MAP.

## Appendix B. Source index

Constitution v1.2 (`MTI6-WORKFORCE-CONSTITUTION-V1-2.md`, esp. §3, §8, §19, §22.2) · OS MAP (`MAP-WORKFORCE-OS.md`, esp. §3.4, §3.10, §3.12, §7, §10) · Work Ledger MAP (`MAP-WORK-LEDGER-W4.md`, esp. §2, §3, §5, §7) · Mission Engine MAP (`MAP-MISSION-ENGINE.md`, esp. §2, §4–§6) · Assessment (`PLATFORM-ASSESSMENT-BROWSER-AUTOMATION.md`, head `ab9f3bb`) · Foundation MAP (`FOUNDATION-ARCHITECTURE-MAP.md`, esp. §2.2–§2.3, §6, §9) · Capability Model (`CAPABILITY-MODEL.md`).

---

*End of MAP. This document proposes; Daniel disposes. No build is authorized by it, at any stage.*
