# MTI6 — Permission Engine Implementation MAP

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


**Date:** 2026-12-07
**Status:** MAP-phase, READ-ONLY planning document. No code was written, nothing built, nothing deployed, nothing enforced, no secrets, no signups, no API keys, no money spent. This MAP proposes; Daniel disposes. MAP → REVIEW → AUTHORIZE → BUILD.
**Governing source:** `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` (Constitution v1.2, ratified 2026-12-07 22:09 EST; v1.2 organizational resolutions 2026-12-07 22:34 EST). Where this MAP and the Constitution disagree, the Constitution governs and the disagreement must be named, not silently resolved.
**Overarching MAP:** `MAP-WORKFORCE-OS.md` (the Workforce OS frame this Engine is a component of). This MAP is consistent with the OS MAP and cross-references it; it does not duplicate or contradict it. Where the OS MAP states an interface, this MAP states how the Permission Engine implements its side of it.
**Companion MAPs (do not duplicate their detail):** `MAP-WORK-LEDGER-W4.md` (Work Ledger — the record this Engine writes verdicts to), `MAP-MISSION-ENGINE.md` (Mission Engine — the largest caller this Engine gates).
**Permission source:** `CAPABILITY-MODEL.md` (Daniel, 2026-12-07 20:57/20:58 EST) and `WORKFORCE-CAPABILITY-MODEL.md` — the Capability Model this Engine enforces.
**Foundation source:** `FOUNDATION-ARCHITECTURE-MAP.md` (F1–F5) — the Permission Engine is F2 Authority work, and F2 is the hinge of the whole foundation.

---

## 0. Status — read this first

- **The Permission Engine is a TARGET, not a built system.** It does not exist. It enforces nothing today, because there is nothing to enforce with. No permission has been granted through it, no verdict has been issued by it, no enforcement point is wired to it.
- **F2 Authority is NOT authorized. Enforcement is OFF.** The Control Plane is deployed with its gate OFF and its auth endpoints are scaffolding-only. `permissions.ts` enforces nothing — it is a 66-line vocabulary mirror with no decide / enforce / gate function. The Knowledge Layer 7-step gate is the only enforcer for knowledge reads, and it is bypassable by direct adapter calls. The Tool Router is advisory only — it computes and logs the decision, then the caller reads regardless. `canExecuteTransaction()` returns false unconditionally.
- **F1 Identity is built, gate OFF; F3 Audit Integrity Part 1 is built (in-page hash chain).** Both await Daniel's push taps. Neither is live in production. F2 has not started and is not authorized. F4 Durable State (the Work Ledger) is open. The Runtime is on **HOLD**, blocked by **WF-1A-3** per Daniel's own statement of 2026-12-07.
- **Current state (honest): 1 STAR + 12 principals + 0 workers.** STAR is a DEMO brain + key-gated proxy chat. No server-side runtime. No worker exists to be gated.
- **Financial execution is NOT enabled.** Approval authorizes preparation and observation only, never execution. Executing trades, moving funds, signing transactions, and withdrawing assets remain behind Daniel's owner-authorized workflow and are never permitted to a bot, Tribe principal, or worker.
- **DeepSeek is REVOKED.** It is not an AI Provider option anywhere in this MAP and must not be mapped or used.
- **Tanod is NOT presented here as a running system.** It is unverified — reported only by another session, never confirmed from Muse's records. Zero occurrences in the repo.
- **Temporary permissions and token delegation are MISSING in landed code.** The credential vault is MISSING in landed code. This MAP specifies both as design (§6, §7); it does not claim either exists.
- **All example numbers in this MAP** (verdict counts, percentages, day counts, worker counts) are **ILLUSTRATIVE, not measured**, unless a sentence says otherwise and cites a live measurement. No example number here is evidence.
- **This MAP does not authorize the build.** It is a plan for Daniel's review. Building needs Daniel's review of this MAP plus his authorization. The reserved gates are unchanged: main and PR #1, production, money, secrets, repo visibility, destructive ops, Batch C freeze-scope, IndexedDB migration.
- **Rollout starts with Work Ledger plus Permission Engine.** That is the sequence this MAP is built for: the Ledger is the record, the Engine is the enforcement point, and they land together so that every verdict the Engine issues has a durable record to land in from day one.

---

## 1. Scope — what the Permission Engine is, and what it is not

### 1.1 What it is

The Permission Engine is **the Capability Model made executable** (Constitution §3; Five Upgrades #1; F2 Authority work). It is the single enforcement point for every other Workforce OS component. It decides, per actor and per domain, whether an action is NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, or OWNER_ONLY — and it refuses anything outside the actor's scope. It is the component that turns the Control Plane's policy (W1: the Control Plane is the command / policy / task / identity / audit authority) into decisions that actually block or allow a call.

The Engine's place in the chain, in one sentence:

> STAR issues a command; the Mission Engine decomposes it; **the Permission Engine decides whether each step may happen**; the Audit Engine records the decision; the Work Ledger holds the record; and if the Engine refuses, nothing downstream runs.

### 1.2 Why it is the enforcement point, and the only one

The Workforce OS has twelve components (Constitution §3). Eleven of them do work; this one decides whether the work may be done. The rule, from the OS MAP §2.1, is absolute:

**A component that cannot be reached through the Permission Engine and cannot be recorded by the Audit Engine is not part of the OS — it is a bypass, and bypasses are defects, not features.**

That is why the Engine is Upgrade #1 of the Five Upgrades and why rollout starts with it plus the Work Ledger: every later component (Worker Registry, Mission Engine, Browser Manager, Memory Layer) is built on the assumption that its calls pass through this Engine. A component built first and gated later inherits every bypass the ungated build created, and each bypass then has to be found and closed one by one. The Engine first means the gates are in place before the traffic exists.

### 1.3 What it is not

- **Not a grantor.** The Engine enforces grants; it does not make them. Grants come from Daniel only, in his own chat turn, through the approval mechanism. STAR may propose, never grant. The Engine may enforce, never grant. An Engine that could grant its own permissions would be a second Daniel, and there is no second Daniel.
- **Not the Control Plane.** The Control Plane (W1) is the authority — command, policy, task, identity, audit. The Engine is the machinery that makes that policy executable. Policy lives in the Control Plane; decisions live in the Engine; records live in the Ledger and the Audit Trail. Confusing any two of those is how authority leaks.
- **Not the Audit Engine.** The Audit Engine records every action with the call envelope and chains it into the Audit Trail (F3). The Engine **emits** a verdict record for every check; the Audit Engine **owns** the chain. The Engine never writes the chain directly and never decides what the chain contains beyond its own verdict entries.
- **Not the Work Ledger.** The Ledger is the canonical task/work record (W4 / F4). The Engine writes verdicts **to** the Ledger; it does not own the work record. A verdict naming a permission level does not grant it, and a Ledger field naming a permission level is a record of what was required or granted — never the grant itself.
- **Not the Worker Registry, the Capability Registry, or the Mission Engine.** The Engine **asks** the Worker Registry who an actor is and what grants are recorded for it; it **asks** the Capability Registry what permission class a capability carries; it **gates** the Mission Engine's create / assign / dispatch / transition calls. It owns none of those records.
- **Not a screen.** Bot Operations is the console surface where the Engine's decisions are observed; it is not the Engine. A screen that shows a verdict is not the verdict.
- **Not a build authorization.** This MAP is a plan for Daniel's review. It authorizes nothing.

### 1.4 The layer's contract, in one sentence

Every action, by every actor, in every domain, passes one check — **who, doing what, to which thing, in which domain, under what authority, inside what scope, at what cost, with what result** — and the Engine answers allow, deny, or would-deny, records the answer, and (once enforcement is on) blocks the action on a deny.

---

## 2. The Capability Model it enforces

The Engine enforces the Capability Model (Constitution §8; `CAPABILITY-MODEL.md`). The Model is the policy vocabulary; the Engine is the executable form of it. Nothing in this section grants a permission — a permission listed here is not a grant. No actor holds any capability in this model until F2 implements it and Daniel grants it.

### 2.1 The four verbs — READ, WRITE, EXECUTE, OWNER — remain separate

- **READ** is view information.
- **WRITE** is create or modify information.
- **EXECUTE** is perform actions with consequences.
- **OWNER** is Daniel's sovereign control.

The verbs are never combined into one permission. **A grant of READ never implies WRITE. A grant of WRITE never implies EXECUTE. OWNER is not a capability a bot holds** — it is Daniel's reserved control, and anything at OWNER level is Daniel only.

The Engine enforces the separation structurally, not by convention: a check names exactly one verb, and the decision is made against that verb only. A caller that asks "may I read and write this?" is asking two checks, and each is decided and recorded separately. A check that names no verb is malformed and is refused.

### 2.2 The six permission levels

| Level | Meaning | Approval card? |
|---|---|---|
| **NONE** | No access at all. | — |
| **READ** | View only. | No |
| **READ_WRITE** | View, create, modify. | No per-use card |
| **READ_WRITE_APPROVAL** | View, create, modify. | Yes — an approval card for the write |
| **EXECUTE_APPROVAL** | Perform actions with consequences. | Yes — an approval card for the execution |
| **OWNER_ONLY** | Daniel only. No bot, Tribe principal, worker, screen, or session holds this. | Daniel, per specific action, in his own chat turn |

The scale is ordered by risk. **OWNER_ONLY stands apart — it is not a step a bot can climb to.** There is no ladder, rank, certification, or tenure that moves an actor from EXECUTE_APPROVAL to OWNER_ONLY. The Engine's job for OWNER_ONLY actions is to **refuse and record the refusal**, not to find a path around it.

### 2.3 Domain defaults

The defaults are the starting permission for a domain, not a grant. An actor with no recorded grant in a domain holds the domain default — and the default is itself a decision the Engine records, so that "allowed by default" is never silent.

| Domain | Default level |
|---|---|
| Default (any domain not listed) | **READ** |
| Knowledge Systems | **READ_WRITE** |
| Infrastructure | **READ_WRITE_APPROVAL** |
| Money Movement | **OWNER_ONLY** |

Money Movement at OWNER_ONLY by default means the Engine refuses every money-movement check from every non-owner actor before it ever looks at a grant — there is no grant to look for, because no grant at that level can exist for a bot. The default is the wall, not the door.

### 2.4 Write categories

The four write categories (Constitution §8.4) decide what a WRITE grant may be used for. The Engine checks the category as well as the level: a READ_WRITE grant in the Knowledge category does not authorize an Infrastructure write.

- **Knowledge Write — allowed broadly.** Create encyclopedia entries, update world models, create reports, create research notes, tag opportunities, update mission records, generate code drafts. The broadest write category — and the one with the most to prove: every record is UNVERIFIED with canonical-import provenance, so a bot that creates or modifies a record must carry provenance, must not upgrade verification, and must not invent data.
- **Infrastructure Write — allowed with controls.** Create GitHub issues, update project boards, create documentation, update deployment metadata. Covers repository and project-surface writes, not deployments. Launching or rolling back a deployment is EXECUTE, not WRITE.
- **Account Write — allowed through permissions.** Create drafts, post updates, open support tickets, manage approved workflows. The actor must hold the permission for that account, and the write runs inside the permission's scope.
- **Financial Write — RESTRICTED, prepare only.** Prepare trade plan, prepare bridge plan, prepare staking plan, prepare transaction package. **Execute trade, Move funds, Sign transaction, and Withdraw assets are never permitted to a bot, Tribe principal, or worker.** Approval of a financial-class action authorizes preparation and observation only, never execution. `canExecuteTransaction()` returns false; TRANSACTIONAL is recognised to refuse and never granted; no signing capability exists.

### 2.5 Per-domain READ / WRITE / EXECUTE splits

Daniel's per-domain splits, recorded exactly (Constitution §8.5). The Engine stores these splits as the domain tables it checks against; a domain not listed here falls back to the defaults in §2.3.

- **GitHub** — READ: view repositories, read issues, read code. WRITE: create issue, update issue, commit documentation. EXECUTE: merge PR, trigger deployment.
- **Netlify** — READ: view deploys, read logs. WRITE: update settings, create environment entries. EXECUTE: launch deployment, rollback deployment.
- **Encyclopedia** — READ: view records. WRITE: create records, modify records. EXECUTE: publish canonical changes.
- **Browser Automation** — READ: open pages, extract content. WRITE: fill forms, enter data. EXECUTE: submit forms, trigger workflows, complete transactions. **A target shape for F6, not a grant.** No browser vocabulary exists in code today and the F5 Approval Matrix refuses browser operation outright.

### 2.6 Example profiles (examples, not grants)

These profiles are illustrations of what a grant *could* look like. They grant nothing. Any build that treats an example profile as a grant has misread this MAP.

- **Research Tribe** — Web READ, Encyclopedia READ_WRITE, GitHub READ, Wallet NONE.
- **Builder Tribe** — GitHub READ_WRITE, Netlify READ_WRITE_APPROVAL, Deployments EXECUTE_APPROVAL.
- **Yield Division (Zebulun's Yield Division)** — Market Data READ, Opportunities READ_WRITE, Wallet OWNER_ONLY. The wallet entry means the Yield Division holds no wallet capability at all — OWNER_ONLY on a wallet domain is a refusal for every non-owner actor, stated as a level rather than left as an absence.

### 2.7 The critical rule

Constitution §8.7, the rule that does not change as the workforce grows more capable:

> **Bots can Read. Bots can Write. Bots can Operate. Daniel owns Authority.**

High-impact actions — moving money, signing transactions, deleting critical data, changing security controls, granting privileges — remain owner-gated, auditable, and reversible wherever possible. Owner-gated means the action does not happen unless Daniel authorizes that specific action, in his own chat turn, through the approval mechanism. It is not a standing permission, not a role, and not a default. Capability growth increases what the workforce can do; the rule keeps the authority over high-impact actions exactly where it is: with Daniel.

### 2.8 Owner-gated classes — the Engine refuses and records

The following classes are never granted by the Engine, under any level, to any actor other than Daniel, per specific action, in his own chat turn: production deploy, main merge, secrets, auth, spending, paid plans, wallet, tx signing, financial execution, destructive migrations, disabling security. Approval cards come from Daniel's own chat turn and expire after roughly 30 minutes.

For these classes the Engine's decision path is short and final: the check is evaluated, the verdict is DENY (or WOULD-DENY in observe mode), the refusal is recorded with the class named, and the action does not proceed. There is no fallback route, no alternate capability, and no escalation that converts a refusal into an allowance. Escalation of an owner-gated refusal goes to Daniel as a question, never to another component as a request for a second opinion.

---

## 3. The decision model — how the Engine decides

### 3.1 What a check is

A permission check is a single, pure decision over a fixed set of inputs. The Engine receives the check, evaluates it against the recorded grants, the domain tables, the scope, and the owner-gated classes, and returns a verdict. The decision is deterministic: **the same inputs must produce the same verdict.** A check whose inputs change mid-evaluation is re-evaluated from the start; there is no partially-decided check.

The inputs to a check:

1. **Actor** — who is asking. Resolved from the F1 identity (actor kind, actor id, session reference, token reference), never from a self-asserted string. An actor the Engine cannot resolve from F1 is an unknown actor, and an unknown actor is denied.
2. **Verb** — READ, WRITE, or EXECUTE. Exactly one. OWNER is not a verb a check can request; it is the level a check can be refused at.
3. **Domain** — GitHub, Netlify, Encyclopedia, Browser Automation, Money Movement, Knowledge Systems, Infrastructure, or the default domain.
4. **Resource** — the specific thing being acted on (a repository, a record, a mission, a capability, a session, an account). A check on a domain without a resource is a domain-level check and is decided at the domain level only.
5. **Write category** — for WRITE checks: Knowledge, Infrastructure, Account, or Financial.
6. **Scope** — the actor's assigned scope (§3.3). A check outside scope is refused regardless of the permission level the actor holds.
7. **Authority** — the grant or approval the actor claims: grant reference, approval-card reference, or temporary-permission reference (§6). A claim with no reference is a claim with no authority.
8. **Context** — mission/task binding, time bound, cost, and the calling component (Mission Engine, Work Ledger, Browser Manager, Knowledge Layer, and the rest). Context is part of the inputs so the verdict is re-checkable later.

### 3.2 The three verdicts — allow / deny / would-deny

The Engine returns exactly one of three verdicts. There is no fourth verdict, no "allow with a warning that is actually a deny," and no silent pass-through.

| Verdict | Meaning | When it is returned |
|---|---|---|
| **ALLOW** | The action may proceed. | Enforcement ON, and the check passed every rule. |
| **DENY** | The action must not proceed. | Enforcement ON, and the check failed any rule. The caller must stop. A caller that proceeds after a DENY is a bypass, and a bypass is a defect. |
| **WOULD-DENY** | The action *would have been* denied, but enforcement is OFF, so the action is not blocked by this verdict. | Observe / shadow mode only (§9). The verdict is recorded exactly like a DENY, and the action proceeds only if Daniel explicitly authorized that specific action in his own chat turn — never on the strength of the would-deny log alone. |

WOULD-DENY is the Engine's safe-testing verdict. It exists so that policy can be tested against real traffic without blocking real work and without granting anything: the Engine evaluates the check fully, returns the verdict it *would* have returned under enforcement, records it, and lets the caller continue under the governed path (§9). A WOULD-DENY is not an approval, not a grant, and not evidence that the action was safe — it is evidence that the action would have been refused.

A DENY and a WOULD-DENY carry the same payload: the rule that failed, the level held versus the level required, the scope element that did not match (if any), and the owner-gated class (if any). The only difference between them is whether enforcement is ON. That sameness is deliberate: the shadow log must be directly comparable to the enforcement log, so that flipping enforcement on changes nothing about what the Engine decides — only about whether the caller is stopped.

### 3.3 Scope rules — the five-part scope, and tighten-only

A worker operates only within its assigned scope: **actor, tool set, access kinds, mission/task binding, time bound** (Constitution §5.2; Capability Model). The Engine enforces all five parts on every check:

- **Actor** — the check's actor must be the scope's actor. A scope does not transfer between workers.
- **Tool set** — the capability being used must be inside the scope's tool set. A scope naming a capability the actor does not hold is refused at creation.
- **Access kinds** — the verb and the write category must be inside the scope's access kinds. A scope that names READ does not authorize a WRITE check.
- **Mission/task binding** — the check's mission or task must be the scope's mission or task. A worker never writes the Ledger outside its assigned mission, never writes another worker's item, and never touches `approvals` or `ownerGatedDecisions`.
- **Time bound** — the check must fall inside the scope's time bound, and scopes end at mission terminal. A check after the bound is refused even if every other part passes.

**Scopes narrow tighten-only.** A scope may be narrowed without re-approval; widening means revoke plus re-grant, never silent expansion. A scope change that widens any part is treated as a new grant and needs Daniel's authorization. Scopes naming a financial or media tool are refused at creation. `grantTool` forces financial-class availability to UNAVAILABLE even after a grant.

**Scopes must be durable.** In-memory-only scopes evaporate on reload, and a persisted decision naming a scope id must remain enforceable after reload (F2 work). A scope that cannot survive a reload is not a scope — it is a hope. The Engine stores scopes in durable state alongside the Work Ledger (F4), never in localStorage and never in memory alone.

### 3.4 Ladder level and worker rank NEVER grant a permission level

This is the rule the whole Engine is built to protect, and it is stated here in full because it is the easiest rule to break by accident:

- **The 8-level capability ladder** (Constitution §9: Observe → Research → Analyze → Create → Operate → Coordinate → Automate → Owner-Gated Execution) is **capability maturity — what a bot CAN do**. It is not the permission model. A bot climbs the ladder by gaining capability, and it exercises each level only inside the permission level it has been granted. **A Level 7 bot with a READ permission observes; it does not automate.** Level 8 (Owner-Gated Execution) maps to OWNER / OWNER_ONLY: a bot that reaches Level 8 in capability does not thereby hold Level 8 authority; it may only perform an Owner-Gated Execution when Daniel authorizes that specific execution.
- **The worker rank ladder** (Constitution §6, ratified: Trainee → Apprentice → Certified → Trusted → Elite → Master) is **progression — what a bot has proven**. It is earned from the Experience System record and validated by the Certification Center; a rung can be lost. It is how STAR requests workers by quality ("10 Elite Researchers"), not by authority. **A rank never grants a permission level.** An Elite worker with a READ grant reads; a Trainee with a READ_WRITE grant (if Daniel ever granted one) writes. Rank and permission are orthogonal, and the Engine checks only permission.
- **A Tribe's ladder level never grants it a permission level.** "Every Tribe can do everything" (Constitution §4) is a statement about capability focus, not authority. A Tribe's capability is not limited by its focus, and its focus does not authorize it. The Capability Model is the authority layer (§8 of the Constitution), and the Engine is its enforcer.

The Engine enforces this by construction: **neither the ladder level nor the rank is an input to a permission check.** The check's inputs are §3.1's eight. Ladder level and rank are recorded on the Work Item and the worker profile for routing and matching (the Mission Engine's six-match router uses capability and rank to *choose* a candidate); they are never read by the Engine when it *decides*. If a future build proposes adding ladder or rank to the check inputs, that proposal is a constitutional change, not an implementation detail, and it needs Daniel's ruling.

Levels 1–7 map onto the permission verbs for reference only (Observe and Research are READ; Analyze is READ; Create is WRITE; Operate is WRITE and, where the operation has consequences, EXECUTE; Coordinate is the DELEGATE / COORDINATE actor capability; Automate is EXECUTE under a standing authorization, never a standing grant). The mapping describes what a ladder level *typically exercises*; it does not authorize anything.

### 3.5 Determinism, re-checkability, and the refusal record

Every verdict is re-checkable: given the same inputs (actor, verb, domain, resource, category, scope, authority, context), the Engine must return the same verdict. The Mission Engine's routing rule applies here too — the router is a pure decision over fresh records, logged, then (when F2 lands) binding. The Engine keeps no hidden state that changes a verdict without changing an input. If two identical checks return different verdicts, that is a defect, and the shadow log is the evidence that finds it.

Every DENY and WOULD-DENY is recorded with the reason: which rule failed, what level was held versus required, which scope part did not match, which owner-gated class applied. A refusal without a reason is incomplete. A refusal is never silently skipped — the caller records it, the Audit Engine chains it, and the Work Ledger holds it.

---

## 4. The 8-field call envelope — and how the Engine records every check into the F3 Audit Trail

### 4.1 The envelope

Every action the Engine checks — and every verdict the Engine returns — is recorded with the **8-field call envelope** (Constitution §3; OS MAP §3.10):

1. **WHO** — the actor (actor kind, actor id, session reference, token reference, bound to the F1 token/session that authorized the call — not a self-asserted string).
2. **WHICH BOT** — the bot / Tribe / Division / worker making the call, or the screen / session, where one applies. For a STAR check, STAR. For a worker check, the worker and its Tribe and Division.
3. **WHAT TASK** — the Work Item (`workId`) the action belongs to, or null where the action belongs to no Work Item (in which case the absence is itself recorded, not left blank).
4. **WHICH CAPABILITY** — the capability being drawn, from the Capability Registry, and the verb being exercised on it.
5. **WHICH DATA** — the resource being acted on (repository, record, mission, account, session), by reference — never by value where the value is secret-shaped (§7).
6. **WHAT AUTHORITY** — the grant, approval card, or temporary-permission reference the actor claims, or the domain default the check fell back to. A check with no authority reference records "no authority claimed."
7. **WHAT IT COST** — the cost of the action, recorded as an estimate until measured spend exists. Never presented as measured. UNKNOWN is not zero; UNMEASURED is not zero.
8. **WHAT RESULT** — the verdict (ALLOW / DENY / WOULD-DENY), the rule that decided it, and whether the action proceeded.

### 4.2 How the Engine records every check into the F3 Audit Trail

The Engine emits one audit entry per check. The entry carries the envelope (§4.1) and is chained into the Audit Trail by the Audit Engine (F3). The division of labour:

- **The Engine** decides and emits. It hands the Audit Engine a complete envelope for every check, including DENYs and WOULD-DENYs. A check that is not emitted is a check that did not happen, as far as the record is concerned.
- **The Audit Engine** chains. F3 Part 1 (built, in-page hash chain) gives the chain its shape: each entry carries `prevHash`, `hash`, `chainPosition`, and `chainStatus` (`VALID` | `LEGACY` | `TAMPERED` per `verifyAuditChain`). The F3 server half (the `AUDIT_TRAIL` Durable Object, not yet built) is what makes the chain durable and cross-device. The Engine's entries must be written in a form the server half can chain without re-interpretation — the envelope fields are the entry fields, not a summary of them.
- **The Work Ledger** holds the verdict reference. Each Work Item carries `auditRefs` (the Audit Trail record ids for its entries) and `auditChain` linkage (`prevHash`, `hash`, `chainPosition`, `chainStatus`). A verdict on a Work Item is therefore reachable from the Work Item, from the Audit Trail, and from the worker's own Audit Log field — three views of one record, never three records.

**The Audit Engine's write path is not permissioned per actor.** Every action writes its envelope, including denials. An actor may not read an audit record it is not permitted to read (§8.7 below), but no actor may prevent its own action from being recorded. A DENY that is not recorded is a DENY that cannot be proven, and a permission system that cannot prove its denials cannot be trusted.

**Read logging and the Q2/Q2a/Q3 rulings.** Whether successful reads are logged, and who may read an audit record, is subject to the Q2/Q2a/Q3 rulings once Daniel makes them. Until then, self-reads stay denied per the current deferral (code defers self-reads under OQ-P3-6 to the recall-scope ruling R4-OQ1, unruled). The Engine implements the read gate exactly as ruled when the ruling lands; until then it denies self-reads and records the denial. Q1, Q2, and Q2a are NOT ruled in Daniel's own words, and this MAP does not settle them — see §13, OQ-1.

**Retention.** Approval-carrying records are retention-protected and never evicted. The Ledger and the Trail have no silent-eviction cap: growth is handled by the archive tier, and admission past any future cap is refused with the cap named — never silent eviction. The clear functions that exist today (`clearDecisionLog`, `clearGrantEvents`, `resetRegistry`) must be removed from production paths before verdicts are entrusted to them — a verdict log with a clear function is not a log.

### 4.3 What a verdict record must survive

A verdict record must survive: a tab reload (scopes and grants are durable, §3.3); a fresh login (the F1 session is re-established, the grants are re-read from durable state, the verdicts are re-checkable); a token expiry (the check fails closed on an expired token — see §9.3 — and the failure is recorded, not retried silently); and a device change (the Ledger and the Trail are server-side, so a verdict recorded on Daniel's phone is visible on his laptop). If a verdict cannot survive all four, the Engine's record-keeping is incomplete and enforcement must not be flipped on.

---

## 5. The permission model for every actor kind

A permission listed here is a **target** — what the Engine will enforce once F2 is authorized and Daniel grants it. It is not a grant. No actor holds any capability in this model until F2 implements it and Daniel grants it. The table is the Engine's actor table: the actor kinds it must recognise, the levels each kind may hold, and the hard limits each kind carries.

### 5.1 Daniel — Owner, Governor, Final Authority, Vision Holder, Mission Approver, Strategic Director

Daniel holds OWNER / OWNER_ONLY. He is the only grantor and the only approver. He is the only actor who can approve a mission, cancel a mission, change a priority to CRITICAL, approve an owner-gated decision, grant or revoke a permission, or authorize a migration cutover. His grants are made in his own chat turn, through the approval mechanism; approval cards expire after roughly 30 minutes.

The Engine treats Daniel's checks as the reference case: a Daniel check on an OWNER_ONLY action is the only ALLOW the OWNER_ONLY level ever returns. Every other actor's check on the same action is a DENY, and the Engine records it as such without exception.

### 5.2 STAR — Supreme Coordinator, Chief Intelligence Officer, Chief Workforce Commander, Chief Systems Integrator

STAR's actor capabilities (Constitution §8.3): Can Read, Can Write, Can Delegate, Can Propose Actions, Can Route Actions, plus MONITOR and COORDINATE from the roster directive, and bounded EXECUTE (approved, non-financial actions within scope — never financial execution, never grants, never approves its own actions).

The Engine enforces STAR's limits as hard rules, not as guidance:

- **STAR may propose, never grant.** A STAR-issued grant is refused at the Engine, and the refusal names the rule. Grants carry `grantedBy: owner` and nothing else.
- **STAR never approves its own missions.** STAR-drafted missions start PENDING and stay PENDING until Daniel confirms. The Engine refuses a DRAFT → QUEUED transition on a STAR-drafted mission whose `approvalStatus` is not APPROVED.
- **STAR's bounded EXECUTE is approved, non-financial, within scope only.** An EXECUTE check from STAR without an approval-card reference is a DENY. An EXECUTE check from STAR naming a financial class is a DENY. An EXECUTE check from STAR outside its scope is a DENY.
- **STAR commands through the OS.** STAR issues commands; the OS (Mission Engine, Worker Registry, Permission Engine, Audit Engine, Work Ledger) executes them. STAR does not bypass the Engine: a STAR command that skips the permission check is refused at the component that receives it, and the refusal is recorded.

STAR's Direct Staff (Scheduler, Dispatcher, Architect, Analyst, Historian, Observer, Steward, Herald — Constitution §15.4) are STAR's own workers, recorded in the Worker Registry like any other worker, with their Tribe recorded as STAR Direct Staff, not as a thirteenth Tribe. They do not bypass the OS: the Scheduler plans through the Mission Engine, the Dispatcher assigns through the Worker Registry, the Historian reads and writes through the Memory Layer, the Herald escalates through the Audit Engine's alert path. Their direct reporting line to STAR is an organizational fact; it is not a permission and not a bypass. The Engine checks their calls exactly as it checks any worker's calls.

### 5.3 The Seven Angels — Oversight Layer, NOT Security Layer

The Angels — Michael, Gabriel, Raphael, Uriel, Raguel, Sariel (Saraqael), Remiel — are the Oversight Layer (Constitution §2). They sit above the OS in the chain because they oversee it too: the OS, the Tribes, the workers, and STAR's operations are all inside their oversight.

**Oversight is visibility, not authority to execute or grant.** The Engine enforces that sentence as a permission table:

- **An Angel may inspect** any OS component, any Tribe, any worker, and STAR. Inspection is a READ through the Permission Engine like any other read — and it is audited like any other read. An Angel's read is a check like any other: actor, verb READ, domain, resource, scope, authority. An Angel reading outside its oversight scope is denied like any other actor reading outside its scope.
- **An Angel may spawn** security, protection, audit, recovery, and intervention workers inside its oversight scope. Those workers are recorded in the Worker Registry and governed by the Permission Engine like any other worker. Spawning is not executing: the spawned worker's own actions are checked separately.
- **An Angel may NOT** issue operating commands to the OS, approve a mission, grant a permission, transition a mission, or execute an intervention on its own authority. Every one of those checks returns DENY for an Angel actor, and the denial names the rule.
- **Until Daniel rules, Angels hold no capability in the Capability Model.** The Angel actor kind is open (RQ5 / Constitution §22.2 item 3): no Angel actor kind exists in the router today, and an Angel actor is denied as unknown-actor. The F5 Approval Matrix records that. This MAP does not grant it. The Engine's actor table therefore records Angels as **read-only auditors as a target, not as a grant** — and until the ruling lands, the Engine denies Angel-actor checks as unknown-actor, exactly as the router does today, and records the denial.
- **Whether an Angel's workers may execute an intervention on their own or only report and recommend** is part of the same open ruling. Until Daniel rules, an Angel's workers hold the permissions of ordinary workers inside the Angel's oversight scope — no more. An intervention worker that attempts an execution without an approval card is denied like any other worker.

The Angels are not a security force and must never become a second Operations system. Security is a Tribe (Dan, Sentinel Division); oversight is the Angels. The Engine is what keeps that sentence true in code: if an Angel could execute, the Engine would be the component that allowed it, and it does not.

### 5.4 The Twelve Tribes of Israel — permanent principals

The Tribes govern domains (Constitution §4, §4.3 canonical). A Tribe Principal's actor capabilities (Constitution §8.3): Can Read, Can Write, Can Manage Workers, Can Execute Approved Missions. The Engine enforces the limits:

- A principal may execute a mission **only once it is approved** — never approve its own missions, never execute financial actions.
- A principal reads its own Tribe's items and reads other Tribes' items at READ where the mission requires it. Cross-Tribe writes need the owning Tribe's scope or STAR's routing decision naming them.
- A principal's workers are its workers: it manages them, assigns them, and is accountable for them — but it does not grant them permissions. Grants come from Daniel only.
- A Tribe's ladder level never grants it a permission level (§3.4). A Tribe can do everything; focus differs, not basic capability — and focus is not authority.

The canonical Tribe → Division structure (Constitution §4.3): Judah → Compass; Issachar → Logos, Pathfinder; Zebulun → Cipher, DEX, Trading, Yield, Arbitrage; Dan → Sentinel; Naphtali → Beacon; Gad → Nexus, Foundation; Asher → Treasury, Horizon; Joseph → Forge; Benjamin → Special Operations; Reuben → Atlas Discovery; Simeon → Atlas Relationship; Levi → Governance & Preservation.

**Manasseh reconciliation — a precondition, not a footnote.** The code Tribe Registry still contains **Manasseh** where the Twelve Tribes of Israel list **Dan**. Daniel's v1.2 ruling is: keep Dan; Manasseh is reserved as a possible future Auxiliary House / Expansion House / Sub-Order, not dropped entirely; "Twelve Means Twelve." **The code roster must be reconciled to Dan before any Tribe profile is filled from the code roster** (Constitution §22.1 item 19). The Engine enforces the consequence of that ruling: until the reconciliation is done, the Engine's actor table recognises **Dan** as the Tribe principal and does **not** recognise Manasseh as one. A check naming Manasseh as a Tribe principal is denied as unknown-principal, and the denial names the reconciliation as the reason. No Tribe profile — and therefore no Tribe permission record — is filled from the code roster until the roster is reconciled. The Engine does not silently change the code roster in the meantime, and it does not silently treat Manasseh as Dan. The reconciliation itself is a separate, Daniel-authorized step; this MAP records the Engine's behaviour before, during, and after it (§11, stage P-0).

### 5.5 Divisions — teams inside a Tribe, not principals

A Division is a team inside a Tribe: it has a mission area and its workers, it reports to its Tribe Principal, and **it does not hold its own permissions, its own registry entry, or its own seat in the hierarchy** (Constitution §4.2, §4.3). The Engine records a worker's Division as an attribute of the worker's Registry entry, never as a separate principal. A check naming a Division as the actor is refused as malformed — the actor is the worker (or the Tribe Principal), and the Division is context (§3.1 input 8).

**Liquidity vs DEX Division — carried open, not settled.** v1.1 named a Liquidity Division under Zebulun; v1.2 lists a DEX Division. Whether the DEX Division is a rename of Liquidity, an umbrella with Liquidity underneath it, or a replacement for Liquidity is unresolved (Constitution §4.1, §22.2 item 12). **Do not silently drop Liquidity.** Until Daniel rules, the Engine records the division **as assigned** on every check and every verdict, and carries a `divisionNote` flag when the assignment is Liquidity/DEX-ambiguous — the same flag the Work Ledger carries (W4 MAP §2.3). A capability or permission recorded under Liquidity is not lost if the ruling goes one way and not duplicated if it goes the other: the Capability Registry carries both names as registered entries with a "reconciliation pending" flag (OS MAP §2.4), and the Engine checks against the entry as recorded, with the flag visible on the verdict. See §13, OQ-2.

### 5.6 Supervisors — a role, not a rank

One persistent supervisor per Tribe, plus a small permanent Tribe Council resident in every section (Constitution §5.1). A supervisor is a role, not a rank — the rank ladder applies to workers. The Engine checks a supervisor's calls against the supervisor's **assignment** (which missions it supervises, which workers report to it), not against its appearance band or its rank.

- A supervisor reads its Tribe's / section's items and writes its supervised missions (status, assignment, evidence, escalation).
- A supervisor does not approve missions, does not grant scopes, and does not write outside its supervised set. A supervisor check outside its supervised set is a DENY.
- A supervisor coordinates a **bounded group** of Workers; when the group grows past its bound, the Tribe splits it. The bound per supervisor (and whether it differs by Tribe or Division) is open (Mission Engine MAP §6.5, O-9). Until Daniel rules it, the Engine carries the bound as a named, configurable value with no default silently assumed, and refuses to assign beyond it rather than guessing. When routing would place a worker under a supervisor whose group is at its bound, the verdict is DENY (or the router returns ROUTED_WITH_FALLBACK to a sibling supervisor in the same Division) with the bound named as the reason — never a silent overfill.

### 5.7 Workers — owned by Tribes, borrowed by sections, returned to the pool

A worker's actor capabilities (Constitution §8.3): Can Read, Can Write, Can Perform Assigned Tasks, Operate Within Scope (§5.2). The Engine enforces the scope as the worker's whole authority:

- **No worker writes outside its assigned mission.** A worker's Ledger writes are confined to its assigned mission(s), within scope. A worker never writes another worker's item, never changes `status` except through the transitions its assignment permits, never touches `approvals` or `ownerGatedDecisions`, never cancels a mission, never approves its own mission, never widens its own scope, and never marks its own mission COMPLETE.
- **A worker operates only within its assigned scope** — actor, tool set, access kinds, mission/task binding, time bound (§3.3). Any action outside scope is refused by the Engine, not by convention.
- **A worker's rank is not its authority** (§3.4). A worker is requested by capability, count, and rank; it is permitted by the Capability Model only.
- **A worker's ladder level is not its authority** (§3.4). A worker climbs the ladder by gaining capability; it exercises each level only inside the permission level it has been granted.

Workers are created, assigned, retired, and archived. Retirement is not deletion: a retired worker's identity, assignment, actions, outputs, costs, and evidence become historical records (the W3 rule). A retired worker's grants are revoked at retirement, and the revocation is recorded — a retired worker's scope does not outlive the worker.

### 5.8 Micro Workers — the same rule, narrower

Digital-only, single-purpose task agents; their count scales with workload (Constitution §5.3). A Micro Worker is recorded in the Worker Registry like any worker, with a micro-worker flag and a single-purpose scope. The Engine checks a Micro Worker exactly as it checks a worker, with the scope narrower by construction: single purpose, single task. A Micro Worker that attempts anything outside its single purpose is denied, and the denial names the purpose it exceeded.

The Automations tier (background processes, below Micro Workers in the review's hierarchy) is **not placed** in the Constitution — whether Automations remain a tier or are subsumed into Micro Workers is open (Constitution §22.2 item 7). The Engine does not place it either: until Daniel rules, there is no Automations actor kind, and a check naming one is denied as unknown-actor.

### 5.9 Citizens — what the workforce serves, not actors

Citizens (Constitution §5.4) — Knowledge Records, Strategies, Assets, Protocols, Entities, Documents, Opportunities — are what the workforce serves. **Citizens hold no permissions, spawn no workers, and do not appear in the Engine as actors.** A check naming a Citizen as the actor is refused as malformed. A Work Item may *concern* a Citizen (e.g. "expand this Knowledge Record"); the Citizen never writes the Ledger and never asks the Engine for anything.

### 5.10 Screens and sessions — actors too

The Capability Model applies to every bot, Tribe principal, worker, screen, account, website, API, and future Browserbase session (Constitution §8.6). A screen or a browser session receives its permissions from this model, the same as a worker or a screen — it does not arrive with its own authority. The Engine therefore recognises two further actor kinds:

- **Screens** (Bot Operations, Construction Mode, Mission Control, and every other screen). A screen's checks are READs for display and WRITEs for the actions the screen performs on Daniel's behalf — and a screen performing an action on Daniel's behalf is checked as Daniel's action, with Daniel's session as the authority, not as the screen's own authority.
- **Browser sessions** (F6, deferred). A future Browserbase session receives its permissions from this model. The Engine gates the Browser Manager's session actions (§8.3) per session, per target, per verb. A session never inherits the permissions of the worker that opened it beyond the scope the Engine granted that session.

---

## 6. Temporary permissions and token delegation — design (MISSING in landed code)

Temporary permissions and token delegation are **MISSING in landed code**. No temporary-permission record exists, no delegation flow exists, and no short-lived scope-bound token is issued anywhere in the landed code. This section specifies them as design. It does not claim they exist, and no build may assume they do until this MAP is authorized and the build lands.

### 6.1 Why temporary permissions exist

Some work needs a permission for a bounded time and then needs it gone: a worker that needs WRITE on one repository for one mission; a supervisor that needs READ on another Tribe's items for one review; a Browser Manager session that needs to fill one form. A standing grant for that work would outlive the work and become a standing hole. A temporary permission is the shape that fits: **scoped, time-boxed, revocable, audit-logged.**

### 6.2 The temporary-permission record

A temporary permission is a record, held in durable state alongside the Work Ledger, with exactly these fields:

| Field | Meaning |
|---|---|
| `tempPermissionId` | Unique, immutable, never reused. |
| `actor` | The actor it is granted to (actor kind, actor id). Exactly one actor. |
| `verb` | READ, WRITE, or EXECUTE. Exactly one. |
| `domain` | The domain it applies to. Exactly one. |
| `resource` | The specific resource, by reference. A temporary permission without a resource is refused at creation — there are no domain-wide temporary permissions. |
| `writeCategory` | For WRITE: Knowledge, Infrastructure, Account, or Financial. Financial is refused at creation — there is no temporary Financial Write. |
| `missionBinding` | The `workId` it is bound to. A temporary permission without a mission binding is refused at creation. |
| `grantedBy` | `'owner'` only. STAR may propose a temporary permission, never grant one. |
| `grantedAt` / `expiresAt` | The time box. `expiresAt` is required; a temporary permission without an expiry is refused at creation. The box is short by design — the exact maximum length is an open question (§13, OQ-5). |
| `scopeId` | The scope it belongs to (§3.3). The temporary permission ends when the scope ends, even if `expiresAt` has not yet passed — whichever comes first. |
| `revokedAt` / `revokedBy` / `revocationReason` | Null until revoked. Revocation is a recorded event, never a silent deletion. |
| `status` | `ACTIVE` \| `EXPIRED` \| `REVOKED` \| `CONSUMED`. Derived, never hand-edited. |
| `auditRefs` | The Audit Trail record ids for its grant, each use, its expiry, and its revocation. |

### 6.3 The rules the Engine enforces on temporary permissions

1. **Scoped.** A temporary permission names one actor, one verb, one domain, one resource, one mission. A check that matches on four of the five is a DENY — partial matches do not count.
2. **Time-boxed.** A check after `expiresAt` is a DENY, and the Engine records the expiry as the reason. A check after the mission terminal is a DENY even if `expiresAt` has not passed — scopes end at mission terminal.
3. **Revocable.** Daniel, or Dan (Sentinel Division) for a security revocation, may revoke a temporary permission at any time. Revocation takes effect immediately and is recorded with the reason. A revoked permission is never re-activated; a new one must be granted.
4. **Audit-logged.** The grant, every use, the expiry, and the revocation are each recorded with the call envelope (§4) and chained into the Audit Trail. A temporary permission whose uses are not logged is a defect.
5. **Single-purpose, never standing.** A temporary permission is never renewed by the Engine and never extended silently. Renewal is a new grant, by Daniel, with a new record. A temporary permission that is used as if it were standing — the same permission re-granted on the same resource for the same actor mission after mission — is a pattern the shadow log must surface for Daniel's review, not a pattern the Engine silently supports.
6. **Never financial, never owner-gated.** A temporary permission may not name the Financial write category, may not name an OWNER_ONLY domain, and may not name an owner-gated class (§2.8). Such a request is refused at creation, and the refusal is recorded.
7. **Never a grant of a ladder level or a rank.** A temporary permission grants a permission level for a bounded time. It does not grant capability, rank, or authority beyond the check it names.

### 6.4 Token delegation — short-lived, scope-bound, single-purpose tokens

Credential delegation (Foundation MAP §2.2 item 6) is the token form of the same idea: **short-lived, scope-bound, single-purpose tokens issued server-side, revocable, never stored in the browser, never visible to the worker.** The Engine's design for it:

- **Issued server-side only.** The Control Plane Worker issues the token; the browser never mints one, the worker never mints one, and no token is ever created in client-side code.
- **Bound to the temporary permission.** A delegated token carries the `tempPermissionId` it was issued for, and no more. It authorizes exactly the checks that temporary permission authorizes, and nothing else.
- **Short-lived.** The token's lifetime is the shorter of the temporary permission's remaining time box and a token maximum (an open detail, §13 OQ-5). An expired token fails closed: the check is a DENY, the failure is recorded, and the caller does not retry with the same token.
- **Single-purpose.** One token, one purpose. A token issued for a GitHub issue write does not authorize a Netlify settings write, even for the same actor in the same mission.
- **Revocable.** Revoking the temporary permission revokes every token issued under it, immediately. Revocation is recorded with the reason.
- **Never stored in the browser, never visible to the worker.** The worker never sees the token value. The Ledger and the Audit Trail carry only the token *reference* (`tokenRef`) for audit binding — never the token value (§7). A token value that appears in a log, a chat message, a Work Item, or a document is a leak, and the leak is treated as a security event.
- **The Engine checks the token, not the worker's word.** A check carrying a token reference is evaluated against the temporary permission the token names. A check carrying a token reference for a revoked or expired permission is a DENY. A check carrying a token value (rather than a reference) is refused as malformed.

Until F1 sessions and the F2 Engine exist, there is no delegation flow to use, and no token to issue. The governed path (§9) does not issue tokens. Any code that claims to delegate a credential today is claiming something that does not exist.

---

## 7. The credential vault — design (MISSING in landed code)

The credential vault is **MISSING in landed code**. There is no vault, no vault record, and no vault API in the landed code. Bots never directly own credentials today because there is nothing to own them with — and this MAP does not invent a vault by describing one. It specifies what the Engine requires of a vault, so that the vault's own MAP (a later MAP, needing Daniel's authorization) builds the right thing.

### 7.1 Where keys live

Keys live only in three places, and nowhere else:

1. **Provider dashboards** — the provider's own console, where the key was created.
2. **Daniel's vault** — Daniel's own credential store, outside MTI6.
3. **Netlify env vars behind the proxy** — server-side environment variables, read by the Netlify proxy / Control Plane Worker at call time, never shipped to the browser.

**No key values in any document.** No key value in this MAP, in any MAP, in chat, in GitHub, in source code, in screenshots, or in messages. A document that contains a key value is a document that must be treated as compromised. The Engine never reads a key value, never logs one, never carries one in a Work Item, and never returns one in a verdict.

### 7.2 How the Engine references credentials — by name/handle only, never by value

The Engine never handles a credential value. It handles **references**:

- A credential is referenced by **name / handle only** — e.g. a handle such as `netlify:TRANSITLAND_API_KEY` or a vault handle naming the credential, never the value behind it. The handle names *which* credential; it does not contain it.
- A Work Item, a verdict record, an audit entry, and a scope may carry a credential **handle**. None of them may carry a credential **value**. A write that attempts to store a secret-shaped value in any of those records is refused recursively — the Knowledge Layer's provenance rule applies here too: secret-shaped records are refused, never returned.
- A check that needs a credential names the handle. The Engine verifies that the actor holds the permission for the capability that handle unlocks, and that the scope covers it. The Engine does **not** fetch the credential, does not pass it to the caller, and does not decide whether the credential is valid — validity is the provider's decision at call time. The Engine decides whether the *actor* may make the call.
- The proxy / Control Plane Worker resolves the handle to the value at call time, server-side, and the value never leaves the server. The browser never sees it. The worker never sees it. The verdict record never sees it.

### 7.3 What the vault must provide (requirements for the vault's own MAP)

The Engine needs the following from a vault, whenever the vault is built. This is a requirements list, not a vault design:

1. **Handles, not values, in every record.** Every store the Engine touches (Ledger, Trail, Registry, scope store) holds handles only.
2. **Per-credential permission binding.** Each handle carries the permission class and the domain it unlocks, so the Engine can check "may this actor use this credential for this verb in this domain" without ever seeing the value.
3. **Revocation.** A credential can be revoked at the handle level, and revocation takes effect immediately for every check naming that handle. Revocation is recorded with the reason.
4. **Rotation without re-granting.** Rotating a credential (new value, same handle) does not change any grant. The Engine's checks name the handle; the value behind it is the provider's business.
5. **No broad permanent token in a worker.** W1's constraint stands: do not put a broad permanent GitHub token into individual workers. Delegation is short-lived, scope-bound, single-purpose tokens (§6.4), issued server-side. A worker that holds a broad permanent token is a defect, and the Engine's scope rules (§3.3) must refuse a scope that would require one.
6. **Audit of use, never of value.** Every use of a credential handle is recorded with the envelope (§4) — who, which bot, what task, which capability, which data (the handle, never the value), what authority, what it cost, what result. The value is never in the audit record.

### 7.4 Until the vault exists

Until the vault exists, the Engine's credential posture is: **no credential handling at all.** Checks name capabilities, not credentials. The proxy's existing env-var pattern (keys in Netlify env vars, read server-side) is the only credential path, and it is the proxy's path, not the Engine's. The Engine does not invent a vault, does not store a handle it cannot resolve, and does not grant a permission on the strength of a credential it cannot see. A capability whose credential has no handle is a capability the Engine cannot authorize — and it says so, as a DENY with the reason named, rather than allowing the call on trust.

---

## 8. Enforcement points — how the Engine gates each component

The Engine is the enforcement point for every other component. This section states, per component, what the Engine decides for it, what the check looks like, and what happens on a refusal. The OS MAP §3.4 states the same contract in summary; this MAP states the Engine's side of each interface in the detail the build needs.

### 8.1 Mission Engine — no mission dispatch without a permission check

**The rule: no mission dispatch without a permission check.** The Mission Engine asks the Permission Engine before creating, assigning, dispatching, or transitioning a mission, and obeys a refusal. The checks:

- **Create.** Before a mission record is created on the Work Ledger, the Engine checks: may this actor create a mission in this domain, at this permission level, with this write category? A mission that requires a capability the requesting actor does not hold is refused **at creation**, not discovered at execution. The refusal names the missing capability or level.
- **Assign.** Before a mission is assigned to a Tribe principal or a worker, the Engine checks: may this actor assign this mission, and may the assignee hold the scope the mission requires? A mission with a worker but no principal is malformed and refused. An assignment to a Tribe that lacks the capability is refused with the capability named (capability first, Tribe second).
- **Dispatch.** Before a mission moves QUEUED → ACTIVE, the Engine checks dispatch precondition 6 (Mission Engine MAP §6.7): the scope is valid (actor, tool set, access kinds, mission/task binding, time bound) and was granted by the owner. **If any of the eight dispatch preconditions fails, dispatch is refused and the failure is recorded with the specific precondition named.** Dispatch never partially starts a mission. While Runtime is HOLD, dispatch to a worker is impossible by design — the mission is classified, assigned to a principal, and QUEUED with its dispatch preconditions evaluated and recorded, and it waits.
- **Transition.** Before any mission state transition, the Engine checks: may this actor trigger this transition? A worker may never mark its own mission COMPLETE, never cancel a mission, never approve its own mission, never widen its own scope. An Angel may not transition a mission. STAR may propose and route, never grant. A transition the actor may not trigger is refused, and the refusal is recorded on the Work Item.
- **Priority.** Only Daniel approves a change to CRITICAL. A priority change to CRITICAL without Daniel's approval is refused. Priority is a scheduling input, not a permission — Critical does not skip approval, classification, or dispatch preconditions.

**The Mission Engine's own rule, restated for the Engine:** the Mission Engine is the machinery; the Permission Engine is the gate. The Mission Engine never decides a permission on its own behalf. If the Mission Engine and the Permission Engine disagree, the Permission Engine governs and the Mission Engine is wrong.

### 8.2 Work Ledger — writes gated, reads gated, verdicts recorded

- **Every Ledger write is a checked write.** Create, update, route, schedule, assign, transition, attach evidence, record cost — each is a check (actor, verb WRITE, domain, resource = the Work Item, category, scope, authority). A write the Engine denies does not land in the Ledger. A write that lands without a check is a bypass, and a bypass is a defect.
- **Every Ledger read is a checked read.** A worker reads its assigned mission(s) only. A Tribe Principal reads its Tribe's items and other Tribes' items at READ where the mission requires it. A supervisor reads its supervised set. An Angel reads for oversight, audited like any other read. A Citizen reads nothing.
- **The Ledger's `permissionLevel` and `permissionDomain` fields take their values from this Engine's six-level scale.** The Ledger records the permission a mission *requires* and the scope it was *granted*; it never grants one. A Work Item naming a permission level does not grant it.
- **The Engine writes its verdicts to the Ledger.** Every verdict on a Work Item lands on that Work Item as an audit reference (`auditRefs`) and a chain link (`auditChain`), so that the work record and the verdict record are one joined record, not two records that can disagree.
- **Version / optimistic concurrency is enforced through the Engine.** A write naming a stale version is refused and the refusal recorded — two writers never silently overwrite each other.

### 8.3 Browser Manager — sessions gated per session, per target, per verb

The Browser Manager is an OS component (Constitution §3, ratified), F6 work, deferred behind the foundation, built governed-read-only first. The Engine gates it from the start of its build, not after:

- **A browser session receives its permissions from this model, the same as a worker or a screen.** It does not arrive with its own authority. The Engine checks every session action: actor = the session, verb, domain = Browser Automation, resource = the target (page, form, workflow, transaction), category, scope, authority.
- **Per-domain splits apply** (§2.5): READ = open pages, extract content; WRITE = fill forms, enter data; EXECUTE = submit forms, trigger workflows, complete transactions. A session with READ may open and extract; it may not fill, submit, or transact.
- **The F5 Approval Matrix refuses browser operation outright today.** That refusal stands until F6 lands and Daniel authorizes the governed browser path. The Engine does not soften it.
- **No browser vocabulary exists in code today.** The Engine's browser checks are therefore specified against the target shape (§2.5), and the vocabulary is a build detail for the F6 MAP — this MAP does not invent it.

### 8.4 Knowledge Layer — the direct-adapter bypass must be closed, or flagged as an open defect

**The current state is a bypass, and this MAP names it as one.** The Knowledge Layer has a 7-step governed read gate, and workforce code can call a per-domain adapter directly and skip the gate entirely. Enforcement today is by convention and grep. That is not enforcement.

The Engine must close that bypass. The closure is **a module boundary, not a grep** (Foundation MAP §2.2 item 2): the only path to a knowledge adapter runs through the Engine's check, and the adapter refuses a call that did not arrive through the checked path. The closure has two parts, and both are F2 work:

1. **The check.** Every knowledge read and write is a Permission Engine check: actor, verb, domain (Knowledge Systems, default READ_WRITE), resource (the record), category (Knowledge Write for writes), scope, authority. Per-bot experience is readable by the owning bot and by its Tribe/Supervisor chain, not by any worker. Knowledge Write carries provenance and never upgrades verification.
2. **The boundary.** The adapter layer accepts calls only from the checked path. A direct call is refused at the module boundary, and the refusal is recorded. The boundary is enforced in code (the adapter is not importable from workforce code except through the gated module), not in a comment and not by a grep that someone must remember to run.

**If the bypass cannot be closed in the F2 build, it must be explicitly flagged as an open defect** — named in the build's defect list, with the bypass path described, the risk stated, and Daniel's ruling sought on whether to ship with the defect open or hold the build until it is closed. What the build must never do is ship with the bypass closed by convention and call it closed. The Engine's verification (§12) includes a bypass test: a direct adapter call must be refused, and the refusal must be recorded. If that test fails, enforcement is not on.

The same rule applies to the other known gaps the Engine inherits (OS MAP §3.4): the Tool Router's advisory-only live path (a DENIED or REQUIRES_APPROVAL-without-scope decision must block the live call, first on the knowledge-read path, then generally); K6 steps 3–4 (mission/task store reads run a narrower held-set ownership check, not the full 7-step gate); and the seven-word `permissions.ts` vocabulary versus the six-level scale (mapping them is F2 work — see §13, OQ-6). Each is either closed by the F2 build or flagged as an open defect with Daniel's ruling sought. None is closed by convention.

### 8.5 Capability Registry — no capability without a permission class

- Every capability draw is checked: the actor must hold the permission for that capability in that domain, and the capability's own permission class must allow the verb (READ / WRITE / EXECUTE). **A capability with no permission class is not drawable.** The Engine refuses the draw and records the missing class as the reason.
- The caller names the category and the capability, not the provider. The Registry resolves the capability to a provider at call time. The Engine checks the draw, not the provider — the provider is interchangeable, the permission is not.
- The Liquidity/DEX reconciliation flag (§5.5) is visible on every draw naming either division, so a draw is never silently recorded under the wrong division.

### 8.6 Memory Layer — per-bot experience is not public

- Every memory read and write is checked. Per-bot experience is readable by the owning bot and its Tribe/Supervisor chain, not by any worker. A worker reading another worker's experience is denied, and the denial is recorded.
- Knowledge Write is permissioned per the write categories (§2.4): provenance carried, verification never upgraded, data never invented.
- A vector hit is never presented as a verified fact, and a memory retrieved by vector search carries the same provenance and UNVERIFIED-until-verified discipline as a memory retrieved by keyword. The Engine does not distinguish retrieval methods when it checks — the check is on the read, not on how the read found its target.

### 8.7 Worker Registry, Audit Engine, and the remaining components

- **Worker Registry.** The Engine asks the Registry "who is this actor, what permissions does it hold." The Registry never grants; it records grants Daniel made. The Engine checks whether a grant may be recorded for an actor at all — a grant record for an actor kind that cannot hold that level (e.g. an OWNER_ONLY grant for a worker) is refused at the recording step.
- **Audit Engine.** Whether an actor may read an audit record is a Permission Engine check, subject to the Q2/Q2a/Q3 rulings (§4.2). The Audit Engine's write path is not permissioned per actor: every action writes its envelope, including denials.
- **Training Academy / Simulator / Certification Center.** Whether the actor may enrol, teach, change a curriculum, run a simulation, or certify — and whether a certification may move a rank — are Engine checks. Simulation is the only place a worker touches anything money-shaped, and it is fake by construction (fake capital tiers, fake wallets, fake accounts, fake markets).
- **Performance Tracking.** Whether the actor may read another bot's performance, and whether it may write a metric. Metrics are written by the OS, never self-asserted by the worker being measured. A worker writing its own performance metric is denied.
- **Browser Manager.** See §8.3.

---

## 9. Shadow / observe mode — the Engine runs in observe mode first

### 9.1 What observe mode is

Observe mode (shadow mode) is the Engine's first operating mode, and the only mode it runs in until Daniel flips enforcement on. In observe mode:

- The Engine **evaluates every check fully** and returns a verdict — ALLOW or WOULD-DENY.
- The Engine **records every verdict** with the full envelope (§4), chained into the Audit Trail, and written to the Work Ledger where the check belongs to a Work Item.
- The Engine **does not block anything.** A WOULD-DENY does not stop the caller. The action proceeds only if Daniel explicitly authorized that specific action in his own chat turn — never on the strength of the shadow log alone.
- The Engine **reports what it would have denied.** The shadow log is reviewed (§12.3) as the evidence for whether the policy is right — not as a list of actions that were safe.

Observe mode is how policy is tested safely: the Engine's decisions are exercised against real traffic, the verdicts are compared against what Daniel and STAR expected, and the policy is corrected **before** it has the power to block work. Flipping enforcement on without an observe period would mean the first time the Engine's decisions matter is also the first time they can break work — and a permission system that breaks work on its first day is a permission system Daniel will (rightly) switch off.

### 9.2 How observe mode is built

Observe mode is not a flag that is easy to forget. It is a mode the Engine is **born in**:

- The Engine's decision function returns a verdict and a mode. In observe mode the verdict WOULD-DENY is returned where enforcement would return DENY, and the mode is recorded on the verdict. There is no code path in observe mode that returns DENY and blocks.
- The Control Plane gate pattern is the precedent: `requireControlPlaneAuth` returns `allowed: true` while unenforced, reporting only the would-be decision. The Engine follows the same pattern — would-be decision reported, action not blocked — and the Ledger's shadow rule (§4.3 of the W4 MAP) is the same: a write the target model would deny is recorded as a would-deny and still performed only if Daniel explicitly authorized that specific write.
- The shadow log is a first-class store, not a console dump. It lives in durable state (the Audit Trail / Work Ledger path, §4.2), survives reloads, and is reviewable by Daniel, STAR, and the Angels (read-only, audited). A shadow log that evaporates on reload is not a log.
- Observe mode is **visible**. Every surface that shows an action's state shows whether the Engine is in observe mode or enforcement mode, and shows the WOULD-DENY count for the period. Daniel never has to guess which mode the Engine is in.

### 9.3 Exit criteria — zero unexplained would-deny verdicts over several days

Enforcement is flipped on only when **all** of the following hold. Each criterion is a measurement, not a feeling, and each is checked from the shadow log, not asserted.

1. **Zero unexplained would-deny verdicts over several days.** Every WOULD-DENY in the review window has an explanation recorded against it: either the policy was wrong and has been corrected (with the correction recorded and the re-check showing ALLOW), or the action was genuinely outside the actor's authority and Daniel has confirmed the denial is correct. A WOULD-DENY with no explanation is an open item, and one open item blocks the flip. "Several days" means a multi-day window long enough to cover normal traffic — the exact length is set at review (§13, OQ-4) — and the window must include the three boundary events below.
2. **Fresh login boundary.** The window includes at least one fresh login: Daniel signs in fresh, the F1 session is established, the Engine re-reads grants from durable state, and the verdicts after login match the verdicts before it. No grant is lost across the login, and no check that passed before login fails after it (or vice versa) without a recorded reason.
3. **Tab reload boundary.** The window includes tab reloads: scopes and grants survive reload (durable, §3.3), in-memory-only authority does not reappear, and a verdict issued before a reload is re-checkable after it from the durable record.
4. **Token-expiry boundary.** The window includes at least one token expiry: a token expires, the next check carrying it fails closed (DENY / WOULD-DENY, recorded, not retried silently), and a fresh token restores the correct verdict. An expiry that silently passes a check is a failure of the exit criteria, not a pass.
5. **Bypass tests pass.** The direct-adapter bypass test (§8.4) passes: a direct adapter call is refused and the refusal recorded. The Tool Router advisory-path test passes: a DENIED decision blocks the live call on the knowledge-read path. If either test fails, the exit criteria are not met, whatever the would-deny count says.
6. **Audit-chain verification passes.** The F3 chain verifies over the whole window (`verifyAuditChain` returns VALID for the window's entries, with LEGACY entries identified and TAMPERED entries at zero). A chain that does not verify is not a chain, and enforcement is not flipped on over an unverified chain.
7. **Daniel's tap.** The flip itself needs Daniel's explicit authorization, in his own chat turn, for that specific flip. The exit criteria being met is the *evidence* for the tap; it is not the tap.

**"Zero unexplained" does not mean "zero would-deny."** A system whose policy is correct will still produce WOULD-DENYs — a worker attempting work outside its scope, a Tribe reading outside its domain, an Angel attempting an execution. Those are the Engine working. What must be zero is the *unexplained* count: every would-deny has a recorded explanation, and every explanation has been confirmed. An unexplained would-deny is either a policy error (the Engine would block legitimate work) or a genuine overreach (an actor is attempting work it should not do) — and either way, enforcement must not be flipped on until it is understood.

### 9.4 What happens if the exit criteria are not met

The Engine stays in observe mode. The shadow log keeps growing. The unexplained would-denys are worked through one by one — policy corrected where the policy was wrong, actor scope corrected where the actor was wrong, Daniel asked where the answer is a ruling rather than a fix. There is no deadline pressure in this MAP: **staying in observe mode is safe, and flipping enforcement on early is not.** An observe period that runs long is a cost in review time; an enforcement flip that blocks legitimate work is a cost in trust, and trust is the thing the whole permission model runs on.

---

## 10. Dependencies, in order

The Engine depends on the foundation in order. It must not assume a dependency exists before it does, and it must state what it can do without each one.

| # | Dependency | State | What the Engine needs from it | What the Engine can do without it |
|---|---|---|---|---|
| 1 | **F1 Identity** | Built, gate OFF, awaiting Daniel's push tap | Actor resolution: actor kind, actor id, session reference, token reference, bound to the token/session that authorized the call. Without F1, a check's WHO is a self-asserted string, and a self-asserted WHO is not an identity. | Nothing that requires knowing who is asking. In observe mode without F1, checks are recorded against the best available actor label with the label marked UNVERIFIED — and such checks never count toward the exit criteria (§9.3). |
| 2 | **F3 Audit Integrity Part 1** | Built, in-page hash chain, awaiting Daniel's push tap | The chain shape: `prevHash`, `hash`, `chainPosition`, `chainStatus`, `verifyAuditChain`. The Engine's verdict entries are written in the form the chain expects. | Verdicts can be recorded in the Ledger without the chain, but they are not hash-verified — and an unverified verdict log does not satisfy exit criterion 6 (§9.3). The F3 server half (`AUDIT_TRAIL` Durable Object) is still to build; until it lands, the chain is in-page only and does not survive across devices. |
| 3 | **F2 Authority** | **NOT authorized, not started** | F2 **is** the Engine. There is no Engine without F2. What F2 must deliver is this MAP: the decision function, the actor table, the domain tables, the scope store, the temporary-permission record, the delegation flow, the enforcement points, and the observe-mode machinery. | Nothing. The Engine must NOT assume F2 exists. Until F2 is authorized and built, there is no Engine — only this MAP, the Capability Model it enforces, and the governed path (§9.2) that the Ledger follows in the meantime. This MAP does not authorize F2. |
| 4 | **F4 Work Ledger (W4)** | Open — MAP written, not authorized, not built | The durable record the Engine writes verdicts to, and the canonical Work Item the Engine's checks join on. The Engine's verdicts land on Work Items (`auditRefs`, `auditChain`); without the Ledger, verdicts have nowhere durable to land. | The Engine can decide without the Ledger — a decision is a pure function over its inputs — but it cannot *record* durably without it. That is why rollout starts with Work Ledger **plus** Permission Engine: the decision and the record land together. |
| 5 | **The Five Upgrades, in order** | MAP-phase | The Engine is Upgrade #1. Upgrades #2–#5 (Worker Registry, Mission System, Browser Manager, Knowledge & Memory Layer) are built on the Engine's gates. Each still needs its own MAP and Daniel's review and authorization. | The Engine does not need Upgrades #2–#5 to function. It needs the Ledger (F4) and the foundation (F1, F3). The later upgrades need the Engine; the Engine does not need them. |

**The hinge.** F2 is the hinge of the whole foundation (OS MAP §6): the Permission Engine is F2 work, and nothing in the foundation after F2 can be enforced without it. The Work Ledger is the hinge of the OS's durability: the Registry and the Mission Engine cannot be durable until the Ledger exists. This MAP's rollout order — Ledger plus Engine, together, first — puts both hinges in place before anything is built on top of them.

**The A/B fork, carried openly.** The Foundation MAP recommends Option A (Cloudflare Workers / Durable Objects / D1 / Queues / KV), and Daniel's 2026-12-07 delegation took Option A for the foundation build. The A/B fork as a standing decision remains open (Constitution §22.2 item 28). This MAP is written for Option A — the Engine runs in the Control Plane Worker, its durable state (grants, scopes, temporary permissions, verdict log) lives in Durable Objects alongside `WORK_LEDGER`, `RESOURCE_STATE`, and `AUDIT_TRAIL` — with the record kept host-agnostic so a later fork decision is a store migration, not a redesign. The Engine's decision function is pure over its inputs; only the store changes.

---

## 11. Rollout — shadow / observe first, then enforcement in stages, with Daniel's tap at each stage

### 11.1 The rollout order

Rollout starts with **Work Ledger plus Permission Engine**. Then the Five Upgrades in order (Permission Engine #1, Worker Registry #2, Mission System #3, Browser Manager #4, Knowledge & Memory Layer #5). The Engine's own rollout is staged inside that order:

| Stage | What lands | Mode | Daniel's tap |
|---|---|---|---|
| **P-0 — Reconcile** | The code Tribe Registry is reconciled to Dan (Manasseh reserved as Auxiliary House / Expansion House / Sub-Order). No Tribe profile is filled from the code roster until this is done. The Engine's actor table recognises Dan and denies Manasseh-as-principal until then (§5.4). | — | Daniel authorizes the reconciliation step itself. Do not silently change the code roster. |
| **P-1 — Decide** | The decision function, the actor table, the domain tables, the scope store (durable), the envelope emitter. No enforcement points wired. No caller is gated. The Engine can be asked a question and will answer it — and nothing else. | Observe only | Daniel authorizes the F2 build (this MAP's review). |
| **P-2 — Record** | The Engine's verdicts are written to the Work Ledger and chained into the F3 Audit Trail. The shadow log is live and reviewable. The Mission Engine, Work Ledger, and Knowledge Layer emit checks to the Engine and receive verdicts — and proceed under the governed path regardless. | Observe | Daniel authorizes the Ledger-plus-Engine landing (the rollout this MAP is built for). |
| **P-3 — Observe** | The Engine runs in observe mode against real traffic for several days (§9.3). The shadow log is reviewed. Policy errors are corrected. Unexplained would-denys are worked to zero. The three boundary events (fresh login, tab reload, token expiry) are exercised and recorded. Bypass tests run. | Observe | No tap needed to *stay* in observe mode. The review of the shadow log is Daniel's review, and the corrections are his to approve. |
| **P-4 — Enforce, one point at a time** | Enforcement is flipped on **one enforcement point at a time**, in this order: (1) Knowledge Layer reads — the bypass is closed and the gate blocks; (2) Work Ledger writes; (3) Mission Engine dispatch; (4) Capability Registry draws; (5) Memory Layer reads/writes; (6) Browser Manager sessions (when F6 lands). Each point is flipped only after the shadow log for that point meets the exit criteria (§9.3). | Enforcement, per point | **Daniel's tap at each stage.** One tap per enforcement point. A tap for the Knowledge Layer does not cover the Work Ledger. |
| **P-5 — Enforce, whole Engine** | All enforcement points on. The Engine is the enforcement point for every component. WOULD-DENY no longer occurs — every would-be denial is a DENY, and every DENY blocks. | Enforcement | Daniel's tap for the whole-Engine flip, on the evidence of the per-point flips. |

### 11.2 Rules that bind every stage

- **The enforcement flip is NEVER automatic and NEVER bundled with a deploy.** A deploy that lands the Engine does not flip enforcement on. A deploy that lands a new enforcement point does not flip that point on. The flip is a separate, explicit, Daniel-authorized action, in his own chat turn, for that specific point, on the evidence of the shadow log. A flip bundled into a deploy is a flip Daniel did not authorize, and an unauthorized flip is a defect.
- **A flip can be reversed.** Each enforcement point can be flipped back to observe mode by Daniel, immediately, without a deploy. Reversal is recorded with the reason. A permission system that cannot be switched off is a permission system that cannot be trusted.
- **No stage starts before the previous stage's evidence is reviewed.** P-2 does not start because P-1 was built; it starts because P-1's decision function was verified (§12). P-4 does not start because P-3 ran for several days; it starts because the exit criteria were met and Daniel tapped.
- **Runtime HOLD still applies.** Nothing in this rollout starts a worker, spawns a Tribe, starts the Mission Queue, or authorizes an execution. The Engine gates work; it does not create workers to do it. Worker writes to the Ledger are a runtime behaviour, gated by Runtime HOLD / WF-1A-3, not by this MAP.
- **The Mission Queue does not start now.** The queue starts "the moment the workforce becomes operational," and what "ready" means — the trigger conditions, and who decides — is undefined and open (Constitution §10.5; OS MAP §10, OQ-2). This MAP does not start the queue.

---

## 12. Verification — how Daniel knows the Engine works

Verification is deterministic tests, audit-chain verification, shadow-mode verdict-log review, and the exit criteria of §9.3. Each is a check with a pass/fail answer, not a judgement call.

### 12.1 Deterministic tests

The Engine's decision function is pure over its inputs (§3.5), so it is testable without a runtime, without a network, and without Daniel. The test suite must cover:

- **The six levels, every pair.** For each actor kind, each verb, each domain, each level held versus each level required: the verdict is the one the tables say it is. A test that asserts "a READ grant allows a WRITE check" must fail — and the suite must contain the test that would catch it.
- **The verb separation.** A READ grant never authorizes a WRITE check; a WRITE grant never authorizes an EXECUTE check; an OWNER_ONLY check from any non-owner actor is a DENY. Each separation has a test.
- **The scope rules.** All five scope parts, each tested separately: wrong actor, wrong tool set, wrong access kind, wrong mission binding, expired time bound — each is a DENY with the right reason. Tighten-only: a narrowed scope passes; a widened scope is refused as a new grant.
- **Ladder and rank never grant.** A Level 7 bot with a READ grant is denied an Automate check. An Elite worker with a READ grant is denied a WRITE check. A Trainee with a READ_WRITE grant (if one is recorded in the test fixture) is allowed the WRITE check. The tests assert that ladder level and rank are not inputs to the decision.
- **Owner-gated classes.** Every owner-gated class (§2.8), from every non-owner actor kind, is a DENY. Every one has a test.
- **Temporary permissions.** Scoped (partial match is a DENY), time-boxed (expired is a DENY), revocable (revoked is a DENY, immediately), single-purpose (wrong resource is a DENY), never financial, never owner-gated. Each rule has a test. A temporary permission without an expiry, without a resource, or without a mission binding is refused at creation.
- **Token delegation.** A token bound to a temporary permission authorizes exactly that permission's checks. An expired token fails closed. A revoked permission revokes its tokens. A check carrying a token value (rather than a reference) is refused as malformed.
- **Unknown actors and malformed checks.** An unknown actor is denied. A check with no verb is refused. A check naming a Citizen as actor is refused. A check naming a Division as actor is refused. A check naming Manasseh as a Tribe principal is denied as unknown-principal until the reconciliation (§5.4).
- **Determinism.** The same inputs, twice, return the same verdict — asserted by running the suite's checks twice and comparing.
- **The vocabulary mapping.** The seven-word `permissions.ts` vocabulary mapped onto the six-level scale (§13, OQ-6): every word maps to exactly one level, and the mapping is tested, not assumed.

AI "looks good" is never a PASS. Each test has a PASS/FAIL result, an evidence reference, a run time, and a run-by. Tests run in the deterministic tooling (W5: lint, unit tests, security scan, accessibility, browser/responsive, UI-regression, performance) — and the Engine's tests are part of the evidence a mission needs to COMPLETE.

### 12.2 Audit-chain verification

- The F3 chain verifies over the Engine's verdict entries for the review window: `verifyAuditChain` returns VALID for the window's entries, LEGACY entries are identified by name, TAMPERED entries are zero. A TAMPERED entry is a stop-everything finding, not a warning.
- Every verdict is reachable three ways — from the Work Item (`auditRefs`), from the Audit Trail (the chain), and from the worker's Audit Log field — and the three agree. A verdict reachable one way but not the others is a record-keeping defect.
- The clear functions (`clearDecisionLog`, `clearGrantEvents`, `resetRegistry`) are absent from production paths. Their presence is a test failure, not a style issue.

### 12.3 Shadow-mode verdict-log review

The shadow log is reviewed as the evidence for the enforcement flip (§9.3). The review asks, for each WOULD-DENY in the window:

1. What rule failed, and was the rule right?
2. Was the actor's scope right, and was the actor's expectation right?
3. Is the explanation recorded, and has Daniel confirmed it?
4. Does the same WOULD-DENY recur — and if it recurs after a policy correction, why?

The review's output is a list: every WOULD-DENY explained, every policy correction recorded, every remaining open item named. **Zero unexplained** is the criterion; the review is how zero is counted. The review is Daniel's review — the shadow log is presented to him, not summarized away from him.

### 12.4 The boundary-event checks

The three boundary events from §9.3 are verified as tests, not assumed from the log:

- **Fresh login:** Daniel signs in fresh; grants re-read from durable state; verdicts match pre-login verdicts.
- **Tab reload:** scopes and grants survive reload; a verdict issued before a reload is re-checkable after it.
- **Token expiry:** an expired token fails closed and is recorded; a fresh token restores the correct verdict.

Each boundary has a named test, a recorded result, and a place in the exit-criteria evidence. A boundary that was not exercised is a boundary that was not verified, and the exit criteria are not met.

---

## 13. Open Questions

These are open. This MAP records them; it does not settle them. Each names what is open, what the Engine does until it is ruled, and who rules it.

### OQ-1 — Q2 / Q2a / Q3: who may read an audit record (Constitution §22.2; OS MAP §10)

Q1, Q2, and Q2a are NOT ruled in Daniel's own words. Q2 (who may read an audit record under what scope) is deferred in code to the recall-scope ruling (R4-OQ1, unruled). Q2a (where a principal may read an audit record, the approval scope and approval reason are shown as recorded) is untapped in the ruling widget and would rule Q2a as a CONDITIONAL only — it does not settle Q2. Q3 (worker recall) has not been put to Daniel. The review paper / actual review document is in neither the repo nor Drive. **Until Daniel rules: self-reads stay denied per the current deferral, and the Engine implements the read gate exactly as ruled when the ruling lands.** The Angel actor-kind ruling (RQ5) is part of the same cluster: until Daniel rules, Angels hold no capability and an Angel actor is denied as unknown-actor.

### OQ-2 — Liquidity Division versus DEX Division (Constitution §4.1, §22.2 item 12)

v1.1 named a Liquidity Division under Zebulun; v1.2 lists a DEX Division. Whether the DEX Division is a rename of Liquidity, an umbrella with Liquidity underneath it, or a replacement for Liquidity is unresolved. **Do not silently drop Liquidity.** Until Daniel rules, the Engine records the division as assigned and carries a `divisionNote` flag when the assignment is Liquidity/DEX-ambiguous (§5.5), and the Capability Registry carries both names with a "reconciliation pending" flag. **Ruled by Daniel.**

### OQ-3 — Workforce Intelligence Engine versus OS Mission Engine (Constitution §15.7, §22.2 item 4)

The OS contains a Mission Engine (§3), which creates missions — and the Workforce Intelligence Engine performs Mission Creation (§15.5, step 5). Does the Intelligence Engine **drive** the OS's Mission Engine, or is the Mission Engine **part of** the Intelligence Engine? The intended division is: the Intelligence Engine is the "brain" that decides what to do; the OS is the "machinery" that executes it — and the boundary is the mission proposal the Intelligence Engine hands the Mission Engine. **This MAP follows that reading as its working assumption and does not hard-code either answer:** the Engine gates the Mission Engine's create / assign / dispatch / transition calls whichever way the ruling goes, because the gate is on the calls, not on the organizational boundary. **Ruled by Daniel.**

### OQ-4 — Observe-mode window length and the "several days" definition (§9.3)

"Zero unexplained would-deny verdicts over several days" needs a number: how many days, and how much traffic counts as a representative window? A window too short misses the boundary events; a window too long delays enforcement without adding evidence. The window must include a fresh login, tab reloads, and a token expiry. **Until Daniel rules: the Engine proposes a multi-day window at review time, with the traffic volume and the boundary events named, and Daniel confirms the window before the flip is considered.** The flip is never authorized on a window Daniel has not seen.

### OQ-5 — Temporary-permission maximum length and token maximum lifetime (§6)

The time box for a temporary permission and the maximum lifetime of a delegated token are open details. Too long and a temporary permission becomes a standing grant in practice; too short and legitimate work is interrupted mid-mission. **Until Daniel rules: the Engine carries both as named, configurable values with no default silently assumed, and refuses to create a temporary permission whose time box exceeds the configured maximum.** The values are proposed at review, with the trade-off stated.

### OQ-6 — The seven-word `permissions.ts` vocabulary versus the six-level scale (Constitution §22.2 item 26; OS MAP §10, OQ-8)

The landed `permissions.ts` vocabulary has seven words; the Capability Model has six levels. Mapping them is F2 work. A wrong mapping silently upgrades or downgrades a permission — the most dangerous kind of error in this Engine, because it looks like the Engine is working. **Until Daniel rules (or the F2 build rules it with his review): the mapping is a named table in the build, every word maps to exactly one level, and the mapping is tested (§12.1). No word is mapped by guesswork, and no level is left unmapped.**

### OQ-7 — K6 steps 3–4: mission/task store reads and the full 7-step gate (OS MAP §3.4, §10 OQ-7)

Mission/task store reads run a narrower held-set ownership check, not the full 7-step gate. Whether the full gate applies to those reads, and what the held-set check is allowed to decide on its own, is open. **Until it is ruled: the Engine treats a K6 step 3–4 read as a check like any other (§8.4), and the narrower check is flagged as an open defect alongside the direct-adapter bypass if the F2 build cannot close it.** The Engine does not bless a narrower check by silence.

### OQ-8 — Supervisor group bound (Mission Engine MAP §6.5, O-9)

The bound per supervisor — how many Workers one supervisor coordinates before the Tribe splits the group, and whether the bound differs by Tribe or Division — is open. **Until Daniel rules: the Engine carries the bound as a named, configurable value with no default silently assumed, and refuses to assign beyond it rather than guessing (§5.6).**

### OQ-9 — Angel oversight domains: Stewardship, Communications, Health (Constitution §15.7)

The ratified Angel roster (Michael, Gabriel, Raphael, Uriel, Raguel, Sariel, Remiel) does not map one-to-one onto the earlier locked oversight-domains list (Security, Integrity, Knowledge, Operations, Growth, Discovery, Stewardship): Gabriel (Communications) and Raphael (Health / Recovery) have no counterpart in the earlier list, and Stewardship has no named Angel. Where does Stewardship sit — is it Remiel's Growth / Advancement, or a separate oversight area? Are Communications and Health now formal oversight domains? **Until Daniel rules: the Engine's Angel actor table records the ratified roster's oversight areas as stated in §15.3, and an Angel reading outside its named area is denied like any other out-of-scope read.** The Engine does not invent a Stewardship Angel or a Communications domain.

### OQ-10 — Years Simulated: definition (Constitution §7, §22.2)

"Years Simulated" — simulated years of experience accumulated inside the Simulator — is recorded as a new concept, but its exact definition (simulated time vs simulated mission count) is open. It matters to the Engine only at one point: whether Years Simulated may ever be an input to a permission check. **This MAP's position is no — ladder level and rank are never inputs to a check (§3.4), and Years Simulated is a component of rank, so it is never an input either.** If Daniel rules otherwise, that is a constitutional change, not an implementation detail. **Ruled by Daniel.**

### OQ-11 — Multi-step approval (R3, F5 matrix, PROPOSED)

Card-plus-second-confirmation for financial classes, github-code, device WRITE, and cloud-compute WRITE is PROPOSED in the F5 matrix, not settled (Constitution §22.2 item 24; W4 MAP O-W4-5). **Until Daniel rules: the Engine enforces the single approval card as specified in §2.2 and §2.8, and records multi-step approval as proposed, not as settled.** A build that implements multi-step approval without the ruling has implemented a policy Daniel did not make.

### OQ-12 — The Mission Queue "ready" trigger (Constitution §10.5; OS MAP §10, OQ-2)

What "ready" means — the trigger conditions for the Mission Queue to start, and who decides the workforce is operational — is undefined and open. **This MAP does not start the queue and does not define "ready."** The Engine gates dispatch when the queue exists; it does not decide when the queue starts. **Ruled by Daniel.**

---

## 14. What this MAP concludes

1. **The Permission Engine is the enforcement point for every other Workforce OS component, and it does not exist yet.** F2 is not authorized, `permissions.ts` enforces nothing, the Knowledge Layer gate is bypassable, the Tool Router is advisory, and `canExecuteTransaction()` returns false unconditionally. The honest state is the starting point, and this MAP does not pretend otherwise.
2. **The Capability Model it enforces is settled as policy and unsettled as code.** Four verbs, never combined; six levels, with OWNER_ONLY standing apart; domain defaults (Default READ, Knowledge READ_WRITE, Infrastructure READ_WRITE_APPROVAL, Money Movement OWNER_ONLY); four write categories with Financial Write as preparation only. The policy is Daniel's. The Engine is the machinery that makes it executable, and the machinery is F2 work that has not started.
3. **Rollout starts with Work Ledger plus Permission Engine, and the Engine runs in observe mode first.** Shadow/observe mode is how policy is tested safely: the Engine evaluates and returns allow / deny / would-deny without executing, logs what it would have denied, and enforcement is flipped on — one point at a time, with Daniel's tap at each stage — only when the exit criteria are met: zero unexplained would-deny verdicts over several days, including a fresh login, a tab reload, and a token expiry, with the bypass tests passing and the audit chain verifying. The flip is never automatic and never bundled with a deploy.
4. **Ladder level and worker rank never grant a permission level.** The 8-level capability ladder is capability maturity; the rank ladder is progression. Neither is an input to a permission check. That separation is enforced by construction, and changing it is a constitutional change, not an implementation detail.
5. **Two things are missing in landed code and specified here as design, not claimed as existing:** temporary permissions and token delegation (scoped, time-boxed, revocable, audit-logged; short-lived, scope-bound, single-purpose tokens issued server-side, never stored in the browser, never visible to the worker) and the credential vault (credentials referenced by name/handle only, never by value; keys live only in provider dashboards, Daniel's vault, and Netlify env vars behind the proxy; no key values in any document).
6. **The known bypasses are named as defects to close or flag, not closed by convention.** The Knowledge Layer direct-adapter bypass must be closed with a module boundary or explicitly flagged as an open defect with Daniel's ruling sought. The Tool Router's advisory-only live path, K6 steps 3–4, and the seven-word vocabulary mapping are the same: close them in the F2 build, or flag them openly.
7. **The Manasseh reconciliation is a precondition.** The code Tribe Registry still contains Manasseh rather than Dan. The Engine recognises Dan and denies Manasseh-as-principal until the roster is reconciled, and no Tribe profile is filled from the code roster before then.
8. **The open questions stay open.** Liquidity versus DEX Division and Workforce Intelligence Engine versus OS Mission Engine remain open, recorded as open in §13, and are not settled by this MAP. The Q2/Q2a/Q3 audit-read rulings, the observe-window length, the temporary-permission time boxes, the vocabulary mapping, K6 steps 3–4, the supervisor bound, the Angel oversight domains, Years Simulated, multi-step approval, and the Mission Queue "ready" trigger are open alongside them.

**Next step:** Daniel reviews this MAP. If he authorizes it, the F2 build follows it — Ledger plus Engine first, observe mode first, enforcement one point at a time, each flip on his tap. If he does not, this MAP is revised, not built around. MAP → REVIEW → AUTHORIZE → BUILD.

---

## Appendix A — Terminology (consistent with Constitution v1.2 and the OS MAP)

- **Capability Model** — the authority layer: what a bot MAY do (Constitution §8). Four verbs, six levels.
- **Capability ladder** — capability maturity: what a bot CAN do (Constitution §9). Eight levels, Observe → Owner-Gated Execution.
- **Rank ladder** — progression: what a bot has proven (Constitution §6, ratified). Trainee → Master.
- **Permission Engine** — the Capability Model made executable; F2 Authority work; Five Upgrades #1; the enforcement point for every other OS component.
- **Control Plane (W1)** — the command / policy / task / identity / audit authority. Policy lives here; decisions live in the Engine.
- **Work Ledger (W4 / F4)** — the canonical task/work record; the record verdicts land in.
- **Audit Engine / Audit Trail (F3)** — every action recorded with the 8-field call envelope and chained into the hash-verified Trail.
- **Workforce OS** — the operating layer between STAR and the Tribes (Constitution §3). Twelve components, including this Engine.
- **Constitution Principle (v1.2)** — "Angels oversee. STAR coordinates. Tribes govern domains. Divisions organize specialties. Supervisors manage missions. Workers perform work. Micro Workers scale work. Daniel remains sovereign."
- **Owner-gated** — an action that does not happen unless Daniel authorizes that specific action, in his own chat turn, through the approval mechanism. Not a standing permission, not a role, not a default.

## Appendix B — Illustrative example: one check, end to end (EXAMPLE ONLY, not a real event)

A worker in Zebulun's Yield Division, assigned to a mission to prepare a staking plan, asks to write the prepared plan to the Work Ledger as an artifact. The Engine's check: actor = the worker (resolved from F1); verb = WRITE; domain = Knowledge Systems (default READ_WRITE) with write category Financial (prepare only); resource = the Work Item; scope = the worker's five-part scope for that mission; authority = the mission's recorded grant. The Engine verifies the scope covers the mission and the time bound, verifies the write category is Financial-prepare (not execute), verifies the worker holds READ_WRITE in the domain — and returns ALLOW. The verdict is recorded with the envelope and chained. If the same worker then asked to *execute* the staking plan, the check would be verb EXECUTE, category Financial, domain Money Movement (OWNER_ONLY) — and the verdict would be DENY, recorded with the owner-gated class named. If the Engine were in observe mode, that second verdict would be WOULD-DENY, recorded the same way, and the action would proceed only if Daniel explicitly authorized that specific action — which, for a financial execution, he would not, because execution stays behind his owner-authorized workflow. All counts, workers, and missions in this example are illustrative.
