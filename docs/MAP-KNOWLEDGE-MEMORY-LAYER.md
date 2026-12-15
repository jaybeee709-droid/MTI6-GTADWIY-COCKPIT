# MTI6 — Knowledge & Memory Layer Implementation MAP

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


**Date:** 2026-12-07
**Status:** MAP-phase, READ-ONLY planning document. No code was written, nothing built, deployed, enforced, migrated, or connected by this document. This MAP proposes; Daniel disposes. MAP → REVIEW → AUTHORIZE → BUILD.
**Governing source:** `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` (v1.2, ratified 2026-12-07 22:09 EST; v1.2 organizational resolutions 2026-12-07 22:34 EST). Where this MAP and the Constitution disagree, the Constitution governs.
**Overarching MAP:** `MAP-WORKFORCE-OS.md` (the Workforce OS this Layer is a component of). This MAP is consistent with the OS MAP and cross-references it; it does not duplicate the OS MAP's component inventory or contradict it. Where the two disagree, the OS MAP's frame governs and the disagreement must be named at review, not silently resolved.
**Companion MAPs (do not duplicate their detail):** `MAP-WORK-LEDGER-W4.md` (Work Ledger — the canonical record this Layer learns from and writes Ledger entries to), `MAP-MISSION-ENGINE.md` (Mission Engine — the machinery that creates gap-filling missions). This MAP states the interfaces this Layer needs from each and points to the companion MAP for the internals.
**Foundation sources:** `FOUNDATION-ARCHITECTURE-MAP.md` (F1–F5, the A/B fork, Option A recommendation), `FOUNDATION-KNOWLEDGE-PACK.md` (F1 identity research; the Cloudflare-platform and audit/durable-state deep-dives in that pack did NOT complete and are marked NOT COMPLETED with 24 UNVERIFIED items — this MAP does not lean on them).
**Rulings source:** `W1-W7-OWNER-RULINGS.md` (Daniel, 2026-11-18 ~02:26 EST) — W6 = C (keyword now + vector layer) is the retrieval ruling this MAP implements.
**Heads referenced:** Constitution head `03756a4` (2026-12-07 21:15 EST); Foundation MAP assessed at `ab9f3bb`. No code claim in this MAP was verified against a fresh live head in this pass — this MAP is a planning document built from the sources above, and any build that follows from it must re-verify its code claims against the live head at build time.

---

## 0. Status — read this first

- **The Knowledge & Memory Layer is a TARGET, not a built system.** It is the Knowledge & Memory Layer (Five Upgrades #5) as a Workforce OS component (Constitution §3, §19). Only one half of it exists in any form: the Knowledge Layer's governed read path. The Memory Layer (worker-queryable memory, the Experience System as a running record, the vector layer) does **not** exist. The verification pipeline does **not** exist.
- **Current state (honest): 1 STAR + 12 principals + 0 workers.** STAR is a DEMO brain + key-gated proxy chat. No server-side runtime. The Runtime is on **HOLD**, blocked by **WF-1A-3** per Daniel's own statement of 2026-12-07. No worker is running, no mission is live, no queue auto-starts.
- **F1 Identity is built (gate OFF). F3 Audit Integrity Part 1 is built (in-page hash chain). F5 governance housekeeping is built. F2 Authority is NOT authorized. Enforcement is OFF.** The Control Plane is deployed with its gate OFF and its auth endpoints are scaffolding-only. `permissions.ts` enforces nothing. The Tool Router is advisory only. `canExecuteTransaction()` returns false unconditionally.
- **F4 Durable State is open. The Work Ledger (W4) does not exist.** Missions, assignments, and tasks live in three separate localStorage stores in one browser profile. IndexedDB `mti6_gtadwiy_cockpit` v3 is a read-only store-count probe only; the legacy `js/db.js` read/write code is dead. **IndexedDB migration is owner-gated and NOT authorized.**
- **Financial execution is NOT enabled.** Approval authorizes preparation and observation only, never execution.
- **DeepSeek is REVOKED.** It is not an AI Provider option anywhere in this MAP and must not be mapped or used.
- **Tanod is NOT presented here as a running system.** It is unverified — reported only by another session, never confirmed from Muse's records. Zero occurrences in the repo.
- **All example numbers in this MAP** (worker counts, mission counts, verification percentages, census projections) are **ILLUSTRATIVE, not measured**, unless a sentence says otherwise and cites a recorded census. The recorded census figures in §2 are the exception: they are stated as the recorded census from the First Mission Package synthesis, not as goals and not as live measurements taken in this pass.
- **This MAP does not authorize the build.** It is a plan for Daniel's review. Building needs Daniel's review of this MAP plus his authorization, under the 2026-11-29 blanket authorization (P1–P15 + P-T1) with MAP-first still applying. The reserved gates are unchanged: main and PR #1, production, money, secrets, repo visibility, destructive ops, Batch C freeze-scope, IndexedDB migration.

---

## 1. Scope — what the Knowledge & Memory Layer is and is not

### 1.1 What it is

The Knowledge & Memory Layer is **one OS component with two halves** (Five Upgrades #5; Constitution §3; OS MAP §3.5):

- **The Knowledge Layer** — the governed read path over the platform's knowledge: the Encyclopedia, the World Engine graph, and the Shared Intelligence Layer's knowledge services. It answers "what does the platform know, and may this actor read it?" It never writes and never executes.
- **The Memory Layer** — durable, worker-queryable memory: per-bot experience (the Experience System, Constitution §7) and the platform's knowledge as workers learn from it. It answers "what has this worker done and learned, and what has the platform learned from completed work?" It is built on the W6 model: exact/keyword + structured/entity + vector/semantic → fusion, where the vector layer is retrieval, not canonical truth.

Together they are the component that makes Improvement 1 real: **Task → Learn → Store Knowledge → Build Experience → Reuse Experience.** A bot that has done a task before does it better the second time, and a bot that failed at a task does not repeat the failure silently. Without this Layer, every worker starts from zero and the platform forgets everything it did.

### 1.2 Why it is two halves of one component, not two components

The Knowledge Layer and the Memory Layer share one truth model (§3), one provenance shape (§10), one permission contract (§13), and one canonical record discipline: **the governed Knowledge Layer record is the canonical record; memory is a retrieval and experience layer over it, never a second canonical store.** Splitting them into two components would create two sources of truth — a record that says one thing and a memory that says another, with no rule for which governs. The split inside the Layer is therefore functional, not architectural:

| Half | Reads | Writes | Canonical? |
|---|---|---|---|
| Knowledge Layer | Governed reads through the 7-step gate (§5) | Never writes, never executes | **Yes — the record it returns is the canonical record** |
| Memory Layer | Worker-queryable memory: own experience + permitted platform knowledge | Experience records, lessons, skill derivations, vector indexes | **No — memory is retrieval + experience; the canonical record stays the governed Knowledge Layer record** |

A memory that contradicts the canonical record is wrong, and the canonical record governs. A vector hit that contradicts the canonical record is a retrieval miss, not a fact.

### 1.3 What it is not

- **Not the World Engine.** The World Engine (§11 of the Constitution) is the Shared Brain — Platform Memory, Platform Graph, Platform Relationships, Platform Intelligence. The Layer is the **queryable layer over the graph** and the **governed read/write path into it**; it does not replace the graph, and it does not own the graph. World Engine Command (Reuben + Simeon together) owns the Brain's work (§7).
- **Not the Workforce Intelligence Engine.** The Intelligence Engine (Constitution §15) is the brain that decides WHAT to do — classify, own, assign, allocate. This Layer is the machinery it reads from and writes to: the Engine classifies a new thing against the graph, and the graph gains the new thing and its edges through this Layer's Knowledge Registration step (§9). The Engine-vs-Mission-Engine ownership question (OS MAP §4.3, open) does not change this Layer's interface: whichever layer owns mission creation, Knowledge Registration lands here.
- **Not the Work Ledger.** The Ledger (W4) is the canonical task/work record. This Layer's knowledge changes and memory writes **are Ledger entries** (§11): the Ledger is the record the Layer's writes join on. The Layer learns *from* Ledger records; it is not the Ledger.
- **Not the Permission Engine.** The Permission Engine (F2, not authorized) is the enforcement point. This Layer **asks** it — before every read and every write — and **obeys** a refusal. Until F2 exists, this Layer's permission checks are recorded decisions, not enforced gates (§5.4).
- **Not the Audit Engine.** The Audit Engine records every action with the call envelope and chains it into the Audit Trail (F3 server half). This Layer **emits** an audit entry for every read decision and every memory write; it does not own the chain.
- **Not the Capability Registry.** The Capability Registry holds tools, APIs, devices, services, workflows, and intelligence sources. This Layer does not register capabilities; it **reads** capability usage history (which capabilities a worker has used, and how well) into the Experience System, and it **draws** search/knowledge capabilities from the Registry rather than hard-coding a provider.
- **Not a runtime, a scheduler, or a queue consumer.** The Layer holds no queue and starts no worker. Gap-filling missions it discovers are created through the Mission Engine and land in the Work Ledger (§6.4).
- **Not a permission grant.** A Knowledge Layer read that succeeds does not grant the reader a permission. A memory write that records a skill does not grant the skill's authority. Grants come from Daniel only, through the Permission Engine.
- **Not a financial system.** The Layer never executes, signs, broadcasts, or moves funds. It records knowledge *about* financial preparation (trade plans, bridge plans, staking plans — prepare only) the same way it records any other knowledge: UNVERIFIED until verified, with provenance, never as execution.

### 1.4 The Layer's contract, in one sentence

Every read is permission-checked and audit-logged; every write carries provenance, never upgrades verification, and never invents data; every memory is durable and server-side; and if any step refuses, nothing downstream runs.

---

## 2. Current state — the recorded census, stated plainly

### 2.1 The Knowledge Layer read path — exists, governed, bypassable

The Knowledge Layer's governed read path **exists in code** (Foundation MAP §1.5; OS MAP §3.4):

- **The 7-step gate** (`src/knowledge-layer.ts:557-678`) runs seven steps in frozen order on every read, re-reading Registry rows fresh at decision time and never caching a verdict (:545-556). Denials are existence-neutral. Every return carries provenance (source, sourceRef, fetchedAt, freshness, truth, note). **Secret-shaped records are refused recursively, never returned** (:700-790).
- **It never writes or executes.** The read path is read-only by construction: it returns knowledge, it does not create records, modify records, or perform actions.
- **BUT the gate is bypassable by direct adapter calls.** Per-domain adapters are the Layer's own, but workforce code calling them directly bypasses the gate, and the no-direct-read grep treats that as a defect in the caller, not a second read path (`src/knowledge-layer.ts:11-14`). A grep for direct adapter calls finds **no live caller outside `knowledge-layer.ts` itself** — the only callers of `knowledgeReadSync` are the STAR local brain/snapshot, all going through the gate — so the seam is an **unenforced boundary, not an observed bypass**. It still needs a module boundary, not a grep, before any worker code grows. **This is the Layer's one open defect, and §5 specifies how the Permission Engine closes it.**
- **K6 steps 3–4 are a second, narrower gap.** Mission/task store reads (`resolveMissionRefs`, `heldMissionIds`, `holdsMission`, `holdsTask` in `src/knowledge-layer.ts`) run a held-set ownership check, **not** the full 7-step gate. The registration header saying they are "ungated today" is stale and should be corrected. The residual gap is the missing KL-gate coverage, not an open read (Foundation MAP §0.3).
- **The Tool Router is advisory on its only live path.** `requestKnowledgeRead` (`src/tool-router-registrations.ts:100-130`) computes and logs the decision, then the caller calls `knowledgeReadSync` regardless. The Knowledge Layer gate remains the only enforcer. The file is explicit about why: the tools are ungranted in this build, so every router decision is currently DENIED-not-enabled — gating would break STAR.
- **K1–K6 are all registered DISABLED / UNAVAILABLE, grant null.** The 23 tool classes default 20 to UNAVAILABLE; only `knowledge` and `market-data` default AVAILABLE.

### 2.2 The Encyclopedia — the recorded census (not goals)

The following is the **recorded census** from the First Mission Package synthesis (Constitution §17, §21), stated as the census, not as goals:

| Level | Count (recorded census) |
|---|---|
| Families | 28 |
| Majors | 60 |
| Types | 334 |
| Strategies | 404 |
| Actions | 1,014 |
| Sub-actions | 0 |
| **Total Encyclopedia records** | **1,840** |

The census **checks out exactly** (1,840 records) — the count is honest. The content behind the count is not:

- **8 of 28 families are named shells with zero content.** They have a name and no records beneath them.
- **88 of 334 types are dead-end leaves.** They have no children and no onward path — a type that leads nowhere.
- **198 of 404 strategies have no Exit & Settle action.** Nearly half the strategies describe how to enter and never describe how to exit and settle.
- **0 of 1,890 knowledge records are VERIFIED.** No knowledge record carries a VERIFIED state today. (The 1,890 figure is the knowledge-record count from the same synthesis; the 1,840 figure is the Encyclopedia census. The 50-record difference between the two counts is **not** reconciled in the sources — see open question O-KM-1, §16. This MAP does not merge them, invent a reconciliation, or pick one as the "real" count. Both figures are carried as recorded, from their respective sources, until the census re-run in §14 reconciles them.)
- **The 1,014 action records are absent from the frozen World Engine** (Constitution §17) — the frozen graph holds taxonomy only, not actions.

The Encyclopedia is therefore **complete as a taxonomy and hollow as verified knowledge**: the structure exists, the verification does not. §6 defines the verification pipeline and the gap-filling missions that close the hollow parts. Nothing in this MAP claims the Encyclopedia is verified, live, or complete as knowledge — it is a counted, unverified taxonomy with named gaps.

### 2.3 The World Engine — a taxonomy graph, not a live shared brain

State this plainly, as the Constitution does (§11):

- **Today the World Engine is a taxonomy graph of records, not a live shared brain.** It does not contain bots, missions, opportunities, or risks as nodes; it does not link a bot to the mission it ran, the entity it touched, the protocol it read, the opportunity it tagged, or the risk it found. **74 nodes are isolated, including all 12 principals.** It has no durable cross-device state.
- **Live resolver canonical counts: 976 nodes / 1,026 edges.**
- **Frozen snapshot: 892 nodes / 960 edges.**
- **These are DIFFERENT runs and must never be merged.** The live resolver count and the frozen snapshot count come from different runs of the graph; merging them would fabricate a graph that never existed. §7 specifies how the Layer keeps live and frozen data separate and labelled.
- **The elevation is the target, not current state.** The World Engine as Shared Brain — Platform Memory, Graph, Relationships, Intelligence, with the graph gaining the workforce as first-class nodes (Bot → Mission → Entity → Protocol → Opportunity → Risk) — is what this Layer, on top of the Worker Registry (#2) and the Mission System (#3), under the Permission Engine (#1), builds toward. Do not present the World Engine as a live shared brain today.

### 2.4 The Memory Layer — does not exist

- **No worker-queryable memory exists.** Keyword search only; no vector layer; no worker-queryable memory. The only "memory" a bot has is the in-page Bot Memory record (one per completed executor run, ASSIGNMENT_OUTCOME, UNVERIFIED) and the principal-assignments history (capped at 100). **A worker that completes a task forgets it.**
- **No Experience System record exists.** The Experience System (Constitution §7) is a design: every worker owns Experience, Skill Levels, Mission History, Success Rate, Specializations, Knowledge Contributions, and Years Simulated. No worker exists to own one, and no store holds one.
- **No vector layer exists.** W6 rules keyword search now and a vector layer later. The vector layer is design/vision, not built.
- **Prerequisites: F4 Durable State and the W6 vector layer** (OS MAP §3.5). The Memory Layer is last of the Five Upgrades not because it is least important but because it depends on the durable state the earlier upgrades establish — a memory layer without durable state is a localStorage entry.

---

## 3. Truth discipline — the locked model, restated exactly and enforced in the data model

The locked truth model (owner, 2026-11-17 13:46 EST; confirmed 2026-11-17 14:00 EST; OS MAP §8.6) is restated here **exactly**, and this Layer enforces it in its data model — by tests, not by convention (§14):

> **NULL != UNVERIFIED, UNKNOWN != UNVERIFIED, NOT_APPLICABLE != UNVERIFIED, UNMEASURED != 0, NO_DATA != 0.**

The three freshness states that must never be conflated:

- **"0 stale" is a MEASURED census** — the freshness check ran and found zero stale records.
- **"UNMEASURED stale" means the stale check did not run.**
- **"UNKNOWN freshness" is a PER-RECORD state** — no recorded attestation time or no window.

And the rules that follow from the model, applied to every record this Layer holds or returns:

1. **Zero is claimed only when the detector actually ran.** A count of 0 is a measured result, never a default. A field that has never been measured reads UNMEASURED or NO_DATA, never 0.
2. **An unconnected asset amount is NO DATA, never $0.00.** A wallet, account, or asset the Layer has no connection to has no amount; presenting $0.00 would assert a measured balance of zero, and the Layer asserts nothing. Likewise a worker that has run zero missions has NO DATA for success rate, not 0% — the denominator is zero and the rate is undefined, not zero.
3. **Demo / simulated / unconnected / unmeasured states must be labelled exactly.** No label is ever dropped for brevity, and no state is ever presented as live when it is not.
4. **The Layer must never fabricate live data, balances, trades, or telemetry.** No invented data when all sources fail. A memory retrieved by vector search carries the same provenance and UNVERIFIED-until-verified discipline as a memory retrieved by keyword (§8). A gap in the graph is a gap, recorded as a gap, and turned into a mission (§6.4) — never filled by synthesis, guessing, or backfilling.
5. **UNKNOWN, UNMEASURED, and NO_DATA are distinct enum values** — not nulls, not zeros, not empty strings. A query that cannot distinguish them is a broken query.
6. **Verification state is never upgraded by a read, a test, or a retrieval.** A record is UNVERIFIED until the verification pipeline (§6) verifies it; a test passing, a vector hit, or a worker reading it does not verify it.

These distinctions are enforced by **truth-model tests** (§14.2): a build that conflates NULL with UNVERIFIED, or returns 0 for an unmeasured field, fails the test suite. Convention does not enforce the model; the tests do.

---

## 4. Architecture — two halves, one Layer, one canonical record

### 4.1 The Layer inside the OS

```
Daniel → STAR → Seven Angels (Oversight) → Workforce OS → Twelve Tribes → Divisions → Supervisors → Workers → Micro Workers → Citizens
                                              │
                                              └─ Knowledge & Memory Layer (#5 of the Five Upgrades)
                                                     ├─ Knowledge Layer (governed read path)
                                                     └─ Memory Layer (Experience System + W6 retrieval)
```

The Layer sits inside the Workforce OS (Constitution §3). It is the **fifth** of the Five Upgrades and comes **after** the other four (§11): Permission Engine (#1), Workforce Registry (#2), Mission Engine (#3), Browser Manager (#4). It is last not because it is least important but because it depends on the durable state the earlier upgrades establish.

### 4.2 The read path (Knowledge Layer)

```
Actor → Permission Engine (may this actor read this record, in this domain?)
        → Knowledge Layer 7-step gate (frozen order, fresh rows, never cached)
        → Governed record (with provenance)  OR  existence-neutral denial
        → Audit Engine (the decision is recorded with the call envelope)
```

Every read passes through the Permission Engine **and** the 7-step gate. There is exactly one read path. §5 closes the bypass that today lets code go around it.

### 4.3 The write path (Memory Layer + Knowledge Write)

```
Actor → Permission Engine (may this actor write, in this domain, at this level?)
        → Work Ledger (the write is a Ledger entry — §11)
        → Knowledge / Memory store (record created/updated, UNVERIFIED by default, provenance attached)
        → Audit Engine (the write is recorded with the call envelope, chained into the Audit Trail)
```

Knowledge Write is allowed broadly under the Capability Model (create encyclopedia entries, update world models, create reports, create research notes, tag opportunities, update mission records, generate code drafts) — and it is the write category with the most to prove: **every record is UNVERIFIED with canonical-import provenance, so a bot that creates or modifies a record must carry provenance, must not upgrade verification, and must not invent data** (Constitution §8.4). A write that invents data is refused; a write without provenance is refused; a write that upgrades verification is refused.

### 4.4 The retrieval path (W6 fusion)

```
Canonical knowledge (governed Knowledge Layer records)
        │
        ├── Exact/keyword retrieval      (now — the present capability)
        ├── Structured/entity retrieval  (now — taxonomy, graph position)
        └── Vector/semantic retrieval    (later — the W6 vector layer)
                    ↓
              Retrieval fusion
                    ↓
             STAR / Tribes / Workers
```

W6 = C (Daniel, 2026-11-18): preserve existing exact/keyword retrieval and add semantic/vector retrieval as a complementary layer. **Do not replace the canonical stores with a vector database. Vector data is retrieval infrastructure, not canonical truth.** Both feed the same retrieval layer, rather than bots choosing one arbitrarily. The fusion layer ranks and merges retrieval signals; it never creates a fact. A fused result carries the provenance of its canonical record, and a result with no canonical record behind it is not returned as knowledge — it is returned, if at all, as a retrieval suggestion labelled as such, with no verification state attached.

### 4.5 The Layer's stores (summary — detail in §12)

| Store | Holds | Durable? | Canonical? |
|---|---|---|---|
| Governed Knowledge Layer records | Encyclopedia records, World Engine graph nodes/edges (live and frozen, kept separate), knowledge records with provenance and verification state | Server-side (F4) | **Yes** |
| Experience System records | Per-bot Experience, Skill Levels (derived), Mission History, Success Rate, Specializations, Knowledge Contributions, Years Simulated | Server-side (F4) | No — derived from Ledger + Audit records |
| Vector index | Embeddings over canonical records, for semantic retrieval | Server-side (F4) | **No — retrieval infrastructure only** |
| Census / freshness records | Census runs, stale checks, verification-rate measurements | Server-side (F4) | No — measurements, labelled with run time and method |

No store in this Layer lives in localStorage, sessionStorage, or IndexedDB. The browser is a cockpit, not the Layer's memory server. Any browser-side copy of a Layer record is a **read cache**, labelled with `fetchedAt` and freshness, never the record; the server wins on any disagreement.

---

## 5. The Knowledge Layer — the governed read path, and closing the bypass

### 5.1 What the 7-step gate does (existing, kept)

The 7-step gate (`src/knowledge-layer.ts:557-678`) is the Layer's existing enforcement, and the build **keeps it, does not replace it**:

1. Seven steps run in **frozen order** on every read.
2. Registry rows are **re-read fresh** at decision time; a verdict is **never cached**.
3. Denials are **existence-neutral** — a denial reveals nothing about whether the record exists (actor + domain + axis, never the record).
4. Every return carries **provenance** (source, sourceRef, fetchedAt, freshness, truth, note).
5. **Secret-shaped records are refused recursively, never returned** — a record that looks like a secret, or contains a field that looks like a secret, is refused in full, not redacted and returned.
6. The gate **never writes and never executes** — it returns knowledge or refuses; nothing else.
7. Every gate decision is **recorded** by the Audit Engine with the call envelope (once the F3 server half and read-logging coverage exist — see §5.5).

### 5.2 The bypass — stated as an open defect with a remediation plan

**The defect.** Workforce code calling a per-domain adapter directly bypasses the 7-step gate. Today there is **no live caller** outside `knowledge-layer.ts` itself, so the seam is an unenforced boundary, not an observed bypass — but the moment worker code grows, the seam becomes a live bypass, because nothing in the module system stops it. Enforcement by convention and grep is not enforcement.

**The remediation plan (F2 work — the Permission Engine closes it, this Layer specifies how).** The Permission Engine is the enforcement point for every other component (OS MAP §3.4), and the Knowledge Layer's bypass is F2's to close. This Layer specifies the closure as follows — the F2 build implements it; this MAP does not authorize F2:

1. **Module boundary, not a grep.** Adapters become unreachable from outside the Knowledge Layer module: the adapter functions are not exported from the module that holds them, and the only exported read entry point is the gated read function. A direct adapter call from workforce code becomes a build failure (import error / lint failure), not a grep finding. The boundary is verified by a test that attempts a direct adapter call and is refused (§14.4).
2. **The Tool Router's decision binds on the knowledge-read path first.** `requestKnowledgeRead` stops being advisory: a DENIED or REQUIRES_APPROVAL-without-scope decision **blocks** the live call, and the caller does not proceed to `knowledgeReadSync`. This is the first binding path (Foundation MAP §2.2 item 2; OS MAP §9.2 stage 4), then generally. Until the binding lands, the router's knowledge-read verdicts are recorded and reviewed in shadow/observe mode — every would-deny is reviewed as a true refusal or a false refusal, and false refusals are fixed in the model, the scope, or the grant, never by weakening the gate.
3. **K6 steps 3–4 get full Knowledge Layer gate coverage.** Mission/task store reads (`resolveMissionRefs` and the held-set ownership checks) run the **full 7-step gate**, not only the narrower ownership check. The ownership check is kept as one step inside the gate, not as a substitute for it. The stale registration header saying steps 3–4 are "ungated today" is corrected as part of this work (F5 housekeeping already tracks it; the correction lands with the gate coverage, not as a standalone wording change that implies coverage exists).
4. **The seven-word vocabulary is mapped, not silently replaced.** `permissions.ts` (INFORMATIONAL, NAVIGATIONAL, READ_ONLY, ASSISTED, APPROVAL_REQUIRED, TRANSACTIONAL, UNAVAILABLE) vs the six-level scale (NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY) — whether F2 replaces the vocabulary or maps between them is the F2 MAP's decision (OS MAP OQ-8). This Layer's requirement is only that the mapping be **explicit and tested**: every Knowledge Layer read decision names the six-level permission it was checked against, and a read checked against the seven-word vocabulary alone is not a governed read.
5. **No direct Durable Object / store access from the browser.** Every Layer read goes through the Control Plane Worker (§12). The browser never holds a store binding and never calls the Layer's store directly.
6. **Shadow / observe before enforcement.** The closure follows the OS MAP §9.2 sequence: observe mode (the gate computes the verdict and logs it, the caller proceeds as today), would-deny review, exit criteria (zero unexplained would-deny verdicts over several days, including a fresh login, a tab reload, and the token-expiry boundary; the audit chain verifies end-to-end over the observation window; the direct-adapter seam is closed by a module boundary and verified by test), then enforcement on in stages — knowledge-read path first, then generally. **A flip is Daniel's authorization, not a build step.**

**Until F2 is authorized, the defect stays open and is labelled as such.** This MAP does not claim the bypass is closed. It records the bypass as an open defect with the remediation plan above, and the Layer's build does not start enforcement on the strength of the plan alone.

### 5.3 How the Knowledge Layer integrates with the Permission Engine

Every read is permission-checked and audit-logged. The integration contract:

| Step | Who decides | What is checked |
|---|---|---|
| 1. Actor identity | F1 (built, gate OFF) | The actor is bound to a verified session/token, not a self-asserted string. Until token binding exists, the envelope records the actor kind and the session as claimed, and says so. |
| 2. Permission check | Permission Engine (F2, not authorized) | The actor holds the permission for this record, in this domain, at this level, on the six-level scale. A grant of READ never implies WRITE. |
| 3. Scope check | Permission Engine | The actor's scope is valid: actor, tool set, access kinds, mission/task binding, time bound. Scopes end at mission terminal and narrow tighten-only. |
| 4. Gate check | Knowledge Layer 7-step gate | The seven steps in frozen order, fresh rows, never cached. |
| 5. Secret-shape refusal | Knowledge Layer gate | Secret-shaped records refused recursively, never returned — even to an actor that passed steps 2–4. |
| 6. Audit | Audit Engine | The decision (allow or deny) is recorded with the call envelope. Denials are existence-neutral. |

A refusal at any step stops the chain; it is recorded, not silently skipped. The Knowledge Layer never enforces permissions on its own behalf — it asks the Permission Engine, and a refusal from the Engine stops the read. A component that enforces permissions on its own behalf is a second Permission Engine, and a second Permission Engine is a bypass.

### 5.4 Until F2 is authorized: governed path only, enforcement OFF, shadow/observe mode

F2 is NOT authorized, so the Permission Engine does not exist and no Layer permission above is enforceable today. Until F2 lands:

1. **Read only through the governed path.** Every Layer read goes through the 7-step gate. There is no direct adapter read that claims to be a Layer read.
2. **Enforcement OFF.** The gate reports what it *would* decide; a read the target model would deny is recorded as a would-deny and still performed only if Daniel explicitly authorized that specific read in his own chat turn — never silently allowed on the strength of the shadow log.
3. **Shadow / observe mode.** The Layer runs in observe mode: it records every read, every would-be decision, and every scope check, so that when F2 lands, the enforcement rules can be validated against real observed traffic before the flip.

### 5.5 Read logging — the coverage gap the Layer inherits

Successful Knowledge Layer reads are **deliberately never logged today** (a read log would flood the 200-cap). The cap must go before coverage can grow: the F3 archive tier replaces silent rotation, approval evidence is never evicted, and the bot-browser log (a separate 100-cap silo that never calls `recordAuditEvent`) is merged into the trail. The Layer's server-side store has no such cap, so read logging is a design decision for the F3 build, gated by the Q2/Q2a/Q3 rulings (§16, O-KM-6): self-reads stay denied per the current deferral until Daniel rules. The Layer does not log reads it is not permitted to log, and it does not claim coverage it does not have.

---

## 6. The Encyclopedia — verification pipeline and gap-filling missions

### 6.1 What VERIFIED means

**VERIFIED is a state a record earns through the verification pipeline below — never a label asserted by its author, its reader, or a test run.** The definition, for Daniel to confirm (open question O-KM-2):

- **VERIFIED** — a Verification Worker (or a named verifier — see §6.2) checked the record against its stated source, confirmed the record matches the source, recorded the evidence, and the verification itself is recorded with provenance (who verified, when, against what source, with what evidence). The verification is itself an auditable, chained record.
- **UNVERIFIED** — the default state of every record. A record is UNVERIFIED until the pipeline verifies it. UNVERIFIED is not a failure and not a judgement — it is the honest starting state. All 1,890 knowledge records are UNVERIFIED today, and the Layer says so.
- **DISPUTED** — a verifier (or a worker, or Daniel) found the record does not match its source, or found two sources that contradict each other, and recorded the dispute with evidence. A DISPUTED record is not returned as knowledge until the dispute is resolved; it is returned as a disputed record with the dispute attached, or not returned at all (the pipeline's return rule is Daniel's — see O-KM-2).
- **STALE** — a record that was VERIFIED and whose source has since changed, or whose freshness window has passed without re-verification. STALE is a measured state: the freshness check ran and found the record out of date. It is not the same as UNVERIFIED (never verified) and not the same as UNMEASURED stale (the check did not run) — see §3.
- **NOT_APPLICABLE** — verification does not apply to this record (for example, a record that is itself a question, a placeholder, or a structural node). NOT_APPLICABLE != UNVERIFIED (§3): a record marked NOT_APPLICABLE is not an unverified record awaiting verification; it is a record verification does not apply to. The NOT_APPLICABLE marking itself requires a reason and an actor, recorded with provenance.

Verification is **per record**, not per family, per type, or per batch. Verifying a family does not verify its records. A verification-rate target (§14.5) is a goal measured over records, never a claim about families.

### 6.2 Who can verify

- **Verification Workers** — workers whose assignment is verification, under the Mission Engine, with a scope naming the records (or record set) they may verify. A worker verifies only within its assigned scope and its mission/task binding.
- **Dan (Sentinel Division)** — investigation, verification, risk review, analysis. Dan is the Tribe whose function is verification; verification missions route to Dan's Sentinel Division first, and cross-Tribe verification happens only when Dan lacks the capability, with the reason recorded.
- **Issachar (Logos Division)** — knowledge, understanding, research, analysis, learning. Logos owns Encyclopedia tools (Improvement 11: Issachar Logos Division → Encyclopedia Tools) and is the knowledge-side verifier for content correctness.
- **Daniel** — the owner may verify any record, in his own chat turn, with the verification recorded like any other (actor, evidence, source). Daniel's verification is not a bypass of the pipeline; it is a verification through it, with Daniel as the verifier.
- **Who may NOT verify:** a worker never verifies its own record. A worker that created a record, modified a record, or contributed the knowledge in a record may not verify that record — verification is independent by construction. A worker never verifies a record outside its assigned scope. STAR may propose verification, never grant it and never verify its own proposal. The Certification Center's rules for who certifies apply by analogy: verification, like certification, is never self-issued.

### 6.3 What evidence is required

A verification is not complete without all of the following, recorded on the verification record:

1. **The source checked** — the named source (sourceRef: document, URL, API response, on-chain record, or other named source) the record was checked against. A verification naming no source is incomplete and refused.
2. **The match result** — the record matches the source, or it does not, with the specific fields that match and the specific fields that do not. A verification that says only "looks good" is not evidence and is refused.
3. **The evidence artifact** — a link or reference to the source material as checked (snapshot, quoted excerpt, response record, or artifact ref on the Work Ledger). Evidence is attached to the Work Item, not carried in chat.
4. **The verifier, the time, and the scope** — who verified (Registry identity), when (single timestamp format, §12), and under what mission/scope (Work Ledger workId). A verification without a mission binding is not a verification through the OS.
5. **The prior state** — what the record's verification state was before this verification (UNVERIFIED, STALE, DISPUTED), so the state transition is reviewable. A verification that overwrites state without recording the prior state is refused.
6. **The audit entry** — the verification is recorded with the call envelope and chained into the Audit Trail. A verification with no audit entry did not happen through the OS.

A record whose verification lacks any of the six is **not VERIFIED** — it stays in its prior state, and the incomplete verification is recorded as an incomplete attempt, not silently dropped.

### 6.4 Gap-filling missions — Find Gap → Create Mission

The Constitutional Rule (ratified 2026-12-07 22:09 EST) governs this Layer's gap work:

> **"No worker waits for instructions when work is discoverable."**

Find Gap → Create Mission; Find Missing Data → Create Mission; Find Missing Screen → Create Mission; Find Missing Relationship → Create Mission; Find Missing Documentation → Create Mission.

The Encyclopedia's recorded gaps (§2.2) are discoverable work, and each maps to a mission shape (the missions themselves are created by the Mission Engine, land in the Work Ledger, and are assigned through the Worker Registry — this Layer discovers the gap and specifies the mission; it does not create the mission record itself):

| Recorded gap | Gap-filling mission shape |
|---|---|
| 8 of 28 families are named shells with zero content | **Fill Shell Family** — for each shell family: research the family's domain, create the missing majors/types/strategies/actions beneath it (each UNVERIFIED, with provenance), or record a ruled decision that the family is intentionally empty and mark it NOT_APPLICABLE with a reason. A shell family is never silently deleted and never silently left as a shell once its mission completes — its mission ends with content or with a recorded NOT_APPLICABLE decision. |
| 88 of 334 types are dead-end leaves | **Complete Dead-End Type** — for each dead-end type: either create the children the type implies (strategies, actions) with provenance, or link the type to its onward path (a relationship edge in the World Engine graph), or record that the type is terminal by design (a leaf is legitimate when the domain ends there) with a reason. A dead-end leaf with no recorded decision is still a gap. |
| 198 of 404 strategies have no Exit & Settle action | **Add Exit & Settle** — for each strategy without an Exit & Settle action: research and create the exit/settle action (UNVERIFIED, with provenance), or record why the strategy has no exit (for example, a strategy that is itself an exit). The highest-value gap in the census by count; the mission shape is uniform, so it parallelises by splitting into sub-missions per strategy family (split, don't share — Mission Engine §3.1). |
| 0 of 1,890 knowledge records are VERIFIED | **Verify Records** — the verification pipeline (§6.1–6.3) run as missions: each mission names a bounded record set, a verifier, a source set, and the evidence required. Verification missions are the Layer's standing work until the verification-rate target (§14.5) is met — and the target is a goal, not a claim. |
| 1,014 action records absent from the frozen World Engine | **Register Actions in the Graph** — Knowledge Registration (§9) for the action records: each action becomes a node with edges to its strategy, its type, and its family. This is World Engine Command work (Simeon, relationships/integration) executed through this Layer's registration step. |

**Gap discovery is continuous, not a one-off census.** The Layer re-runs the census (§14.3) on a schedule the build defines (the schedule itself is a build detail, not a ruling): each re-run re-measures the gaps, closes the missions whose gaps are filled, and creates new missions for gaps the re-run discovers. A gap that is discovered and not turned into a mission is a violation of the Constitutional Rule — the Layer records the gap *and* the mission, or records why no mission was created (for example, the gap is owned by a mission already in flight, named by workId).

**Gap-filling missions never invent data.** A mission that fills a shell family researches the domain and records what it finds with provenance; where no source exists, the mission records NO_DATA for that content — it does not synthesize content to fill the shell. A shell filled with invented data is worse than a shell left empty, because it looks complete and is not.


---

## 7. The World Engine — the Shared Brain, served by World Engine Command

### 7.1 What the World Engine is (target)

The World Engine is the **Shared Brain** (Constitution §11):

- **Platform Memory** — what the platform remembers.
- **Platform Graph** — how it all connects (nodes and edges).
- **Platform Relationships** — the relationships between things.
- **Platform Intelligence** — the intelligence drawn from the graph.

Everything feeds into it and draws from it: STAR, Workers, Tribes, Screens, Knowledge, Opportunities, Accounts, Builder, Everything → World Engine. The Shared Intelligence Layer (Search, Knowledge, World Engine, Research, Builder, Opportunity, Risk, Security, Learning) draws from the World Engine and feeds into it. The Capability Registry says what exists; the World Engine says how it all connects.

The largest upgrade in the vision is the Knowledge Graph: every bot connected through the World Engine — **Bot → Mission → Entity → Protocol → Opportunity → Risk**. Everything linked together. The graph gains the workforce as first-class nodes, and every bot action writes an edge. Bot memory lives here too (Lessons Learned, Past Missions, Successes, Failures, Preferences, Dependencies — stored per bot, queryable by other bots, reused as experience).

**Current state is the taxonomy graph (§2.3), not this.** The elevation is the target this Layer builds toward, on top of the Worker Registry (#2) and the Mission System (#3), under the Permission Engine (#1).

### 7.2 Who owns the World Engine's work — the split kept by design

The Reuben/Simeon World Engine split is **kept by design** (Constitution v1.2, 2026-12-07 22:34 EST) and together they form **World Engine Command**:

- **Reuben (Atlas Discovery Division)** — Discovery, Mapping, Exploration, World Surveying. Reuben owns **finding what exists and surveying the world**: discovering new entities, mapping new territory, surveying the graph's coverage, and reporting what is missing. Reuben's work is the discovery half of the Brain.
- **Simeon (Atlas Relationship Division)** — Relationships, Connections, Linkages, World Engine Integration. Simeon owns **how things connect and how the graph is built**: creating edges, linking nodes, integrating new records into the graph, and maintaining the graph's integrity. Simeon's work is the relationship half of the Brain.
- **World Engine Command (Reuben + Simeon together)** — serves the Shared Brain and **jointly owns the World Engine Expansion Plan** (the World Engine Tribe's First Mission, Constitution §17). Joint ownership is the one standing exception to "one mission, one owning principal" (Mission Engine MAP §3.3): the Engine records **both** principals as joint owners of that mission, with Reuben owning discovery/mapping sub-missions and Simeon owning relationship/integration sub-missions. No other mission may claim joint ownership without a ruling.

This Layer does not own the World Engine's work — World Engine Command does. This Layer is the **queryable layer over the graph** and the **governed path through which graph writes happen**: a graph write (a new node, a new edge, a corrected relationship) goes through the Permission Engine, is recorded in the Work Ledger, carries provenance, and is audit-logged — the same write path as any Knowledge Write (§4.3). World Engine Command's workers do the graph work; this Layer is how their work reaches the graph without bypassing governance.

### 7.3 Live and frozen data — separate and labelled, never merged

The live resolver count (**976 nodes / 1,026 edges**) and the frozen snapshot (**892 nodes / 960 edges**) are **different runs and must never be merged**. The Layer keeps them separate by rule:

1. **Separate stores, separate labels.** Live graph data and frozen snapshot data live in separate stores (or separate, labelled partitions of one store) with an explicit `runKind` field on every record: `LIVE` or `FROZEN`, plus a `runId` naming the run that produced it and a `runAt` timestamp. A record with no `runKind` is malformed and refused.
2. **Separate queries, separate answers.** A query names which run it reads: live, frozen, or (explicitly) both with the results labelled per run. A query that does not name a run is refused — there is no default run, because a default would silently merge the two. A combined answer labels each node and edge with its run; a combined count is never presented as a single number without the per-run breakdown.
3. **No cross-run edges.** An edge may not link a LIVE node to a FROZEN node. The two runs are different graphs of the same world at different times; an edge between them would assert a relationship that was never measured in either run.
4. **The frozen snapshot is reference, not truth.** The frozen snapshot is a point-in-time record of the graph as it was. It is kept for comparison, for audit, and for rollback reference — never presented as the current graph. The live resolver is the current graph. When the two disagree, the disagreement is a finding (the graph changed between runs), recorded with both counts, never resolved by averaging or merging.
5. **Census re-runs (§14.3) measure each run separately.** The census reports the live count and the frozen count as separate figures, with the isolated-node count (74 isolated nodes in the recorded state, including all 12 principals) reported per run. A census that reports one merged number is a failed census.

### 7.4 The graph work this Layer enables (in order)

1. **Register the missing nodes.** The 1,014 action records absent from the frozen graph become nodes (§6.4), each with edges to its strategy, type, and family. Simeon's work, through this Layer's registration step (§9).
2. **Connect the isolated nodes.** 74 nodes are isolated, including all 12 principals. Each isolated node gets a mission: find its relationships or record that it is isolated by design (a node with no relationships is a finding, not a defect — but it must be a *recorded* finding, with a reason, not an unexamined gap).
3. **Add the workforce, opportunities, and risks as first-class nodes.** Bot → Mission → Entity → Protocol → Opportunity → Risk. This needs the Worker Registry (#2) and the Mission Engine (#3) to exist first — there are no bots or missions to add as nodes today. The graph gains a bot node when the Registry gains the bot and a mission node when the Ledger gains the mission; it never contains a bot node for a bot that does not exist in the Registry. Opportunity records stop at PREPARED, never EXECUTED — the graph records an opportunity; it never executes one.
4. **Maintain the graph.** Every graph write is a Knowledge Write: permission-checked, provenance-carrying, UNVERIFIED by default, audit-logged. A graph edge created without provenance is not an edge — it is refused at write time.

### 7.5 What the World Engine is not (in this Layer)

- Not a second Knowledge Layer. The graph is the canonical record's structure; the Knowledge Layer is the governed read path over it. A graph query goes through the gate (§5).
- Not a vector store. The vector index (§8) is retrieval infrastructure over the graph's records; the graph is the canonical structure. A vector hit never creates a graph edge.
- Not the Memory Layer. Per-bot experience lives in the Experience System (§8); the graph holds the platform's knowledge and relationships. A bot's Lessons Learned are Experience System records that *reference* graph nodes — they are not graph nodes themselves until World Engine Command registers them as such, through §9.

---

## 8. The Memory Layer — the Experience System and the W6 model

### 8.1 The Experience System — what every worker owns

Every worker owns (Constitution §7):

| Field | What it holds | Source inside the OS |
|---|---|---|
| Experience | What it has done and learned | Mission outcomes + lessons, from the Mission Engine and Work Ledger |
| Skill Levels | Per skill, **derived from recorded experience, not asserted** | Derived from the Experience System record + certification (§13 of the Constitution) |
| Mission History | Every mission it ran, with its outcome | Work Ledger (join on workId) + Audit Engine |
| Success Rate | Missions succeeded over missions run | Performance Tracking, measured from Ledger events — NO_DATA when zero missions run, never 0% (§3) |
| Specializations | The areas it is best at | Derived from Mission History + Success Rate per domain |
| Knowledge Contributions | What it added to the platform's knowledge: records created, verified, corrected, linked | Knowledge Layer write records, with provenance |
| Years Simulated | Simulated years of experience accumulated inside the Simulator | Simulator records — **the exact definition (simulated time vs simulated mission count) is open** (OS MAP OQ-12; §16, O-KM-10) |

The example from the Constitution is **illustrative, not a real worker**: Worker 448 — Research 98, Documentation 88, Protocol Analysis 95, Years Simulated 4.2, Success 97%. No worker with those scores exists. The Layer never presents illustrative scores as measured.

**Rules the Experience System enforces:**

- **Skill levels are derived, never asserted.** The Worker Registry reads experience from this Layer to derive skill levels and rank; the Registry never asserts a skill without the underlying record (OS MAP §3.2). A worker that claims a skill with no Experience System record behind it has no skill — the claim is refused.
- **Rank is earned, not assigned at creation.** Rank (Trainee → Apprentice → Certified → Trusted → Elite → Master) is derived from the Experience System record and from certification. A rank can be lost: a sustained fall in success rate or a failed certification moves it down. What moves a worker from one rung to the next — the thresholds, who certifies, whether a rung can be lost — is defined by the Certification Center and is an open detail (OS MAP OQ-11).
- **History is never deleted.** Retirement is not deletion: a retired worker's identity, assignment, actions, outputs, costs, and evidence become historical records (W3 rule). The Experience System record of a retired worker is archived, never erased.
- **Metrics are written by the OS, never self-asserted by the worker being measured.** Performance Tracking writes the metrics; the worker being measured does not write its own Success Rate. A self-asserted metric is not a metric.
- **Per-bot experience is readable by the owning bot and by its Tribe/Supervisor chain, not by any worker.** A worker reads its own experience and the platform knowledge it is permitted to read; it does not read another worker's experience unless its scope names that read and the Permission Engine allows it (§13).

### 8.2 The W6 model — keyword now, vector layer as a retrieval aid

W6 = C (Daniel, 2026-11-18 ~02:26 EST): **keyword now + vector layer.** Preserve existing exact/keyword retrieval and add semantic/vector retrieval as a complementary layer. Do not replace the canonical stores with a vector database. Vector data is retrieval infrastructure, not canonical truth.

**Stage 1 — keyword now (the present capability).** Exact/keyword retrieval over the governed Knowledge Layer records, plus structured/entity retrieval over the taxonomy and graph position. This is what exists today and what the Layer ships first: a worker asks "what do I know about this?" and gets its own experience plus the platform knowledge it is permitted to read, found by keyword and by entity. Keyword retrieval remains valuable for exact IDs, names, commits, entities, and statuses — the vector layer never replaces it.

**Stage 2 — vector layer (later, as a retrieval aid).** Semantic/vector retrieval is added as a complementary layer feeding the same retrieval fusion (§4.4). The vector layer:

- Is **retrieval, never canonical truth**. The canonical record stays the governed Knowledge Layer record. A vector hit is never presented as a verified fact.
- Is built **over canonical records**: embeddings are computed from governed records, and every vector hit resolves back to the canonical record it came from. A vector hit with no canonical record behind it is not returned as knowledge. It carries the **same provenance and UNVERIFIED-until-verified discipline** as a keyword hit — labelled with its source record, verification state, and freshness.
- Is **rebuilt, not patched, when the canonical record changes**: when a record is created, modified, verified, or disputed, its embedding is recomputed or invalidated; a stale embedding that points at a changed record is a retrieval defect, and the fusion layer must not return it. The rebuild rule (recompute-on-write vs scheduled rebuild) is a build detail; the requirement is that a vector hit never outlives the record it came from.
- Is **permissioned like any other read**. The vector index does not bypass the Permission Engine: a worker that may not read a record may not retrieve it by vector search either. The fusion layer enforces the permission check before returning a hit, not after ranking it — a denied record is never ranked, never shown as a near-miss, and never leaked through a similarity score.

**Stage 3 — fusion (both feeding the same retrieval layer).** Exact/keyword + structured/entity + vector/semantic → fusion. The fusion layer merges the three signals into one ranked result set for STAR / Tribes / Workers. Bots do not choose a retrieval mode arbitrarily; the fusion layer chooses, and its ranking is deterministic and re-checkable: the same query over the same records produces the same ranking. The fusion rule itself (how the three signals are weighted) is a build detail for Daniel to confirm — see open question N-KM-1 (§16). Until it is ruled, the Layer ships Stage 1 only and records Stage 2–3 as designed, not built.

### 8.3 What the Memory Layer learns from, and what it writes back

**Inputs (what the Layer learns from):** mission outcomes and lessons from the Mission Engine and Work Ledger; skill observations from Performance Tracking; knowledge contributions from workers (Knowledge Write, through the Permission Engine, with provenance, never upgrading verification, never inventing data); graph edges from World Engine Command's work; training and simulation records from the Academy and Simulator.

**Outputs (what the Layer writes back):** worker-queryable memory (a worker asks "what do I know about this?" and gets its own experience plus the permitted platform knowledge); skill-level derivations for the Worker Registry; precedent for new missions ("has a mission like this been run before, and what happened?" — answered from Ledger records, not from a worker's recollection); the knowledge the Shared Intelligence Layer draws from.

**The learning loop, stated as a rule:** a completed mission writes its lessons into per-bot experience and into the platform's knowledge; a new mission reads past missions for precedent. A lesson is a record, not a chat message: it names the mission (workId), the outcome, what was learned, and the evidence — and it is UNVERIFIED until the verification pipeline verifies it, like any other knowledge record. A lesson that is never recorded is a lesson the platform never learned.

### 8.4 Memory is durable and server-side — not IndexedDB

The Layer's server-side store (§12) is the **only** durable home for memory. Specifically:

- **Not IndexedDB.** IndexedDB migration is owner-gated and NOT authorized. The Layer must not read from, write to, or migrate IndexedDB. The IndexedDB `mti6_gtadwiy_cockpit` v3 store is a read-only store-count probe; its contents are UNVERIFIED; the Layer treats it as out of scope and does not depend on it.
- **Not localStorage, not sessionStorage.** Seventy files under `src/` touch `localStorage` directly today; no record store has expiry or TTL; there is no cross-device sync. The Layer's memory cannot be durable on localStorage — a memory layer without durable state is a localStorage entry (OS MAP §3.5). No Experience System record, no vector index, and no verification record lives in any browser store.
- **Server-side, cross-device, by construction.** Records written on one device are readable on another — Daniel's phone first, then laptop, then PC, then tablet (his Dec 5 device order) all read the same Layer through the same Control Plane gate. The browser keeps at most a labelled read cache (§4.5).
- **Offline is out of scope for this MAP — stated, not assumed.** Option A is cloud-only: a closed laptop or dead connection means no Control Plane at all (Foundation MAP §5). Daniel's Dec 5 direction includes bots working "off" and "on all devices", but no on-device Layer exists today and running servers on his Galaxy A14 5G is UNVERIFIED as practical. The Layer as designed here is the cloud durable record; an offline/on-device replica is a later MAP (and a point in favour of Option B if Daniel ever re-decides the fork — see §12.3). This MAP does not promise offline behaviour it cannot deliver.

### 8.5 What the Memory Layer does NOT do

- It does not create a second canonical store. The governed Knowledge Layer record is canonical; memory is retrieval + experience.
- It does not store credentials, keys, token values, or signing-key material. Bots never directly own credentials; credential delegation is short-lived, scope-bound, single-purpose tokens issued server-side, revocable, never stored in the browser, never visible to the worker. The Layer may carry a token *reference* for audit binding — never a token value.
- It does not store a wallet address unless Daniel provides one. No wallet address is on record; never invent one.
- It does not present a vector hit as a verified fact, a demo run as live, or a simulated year as a real year. Simulated experience is labelled simulated; Years Simulated is a Simulator measure, not a real-world tenure claim.

---

## 9. The First Automatic Rule — what this Layer does at Knowledge Registration (step 7)

When a Screen, Feature, Protocol, Asset, Strategy, API, Document, Website, Account, or Opportunity is added, the Workforce Intelligence Engine automatically performs eight steps (Constitution §15.5, ratified). This Layer owns **step 7, Knowledge Registration** — and this section specifies exactly what the Layer does at that step. Steps 1–6 and 8 belong to the Engine, the Mission Engine, the Worker Registry, and the Audit Engine respectively (OS MAP §4.2; Mission Engine MAP §5); this Layer does not re-specify them.

### 9.1 The step, in the Engine's sequence

| Step | Name | Owner |
|---|---|---|
| 1 | Classification | Intelligence Engine (decides); Capability Registry + Memory Layer / World Engine (graph position) |
| 2 | Ownership Detection | Intelligence Engine (decides); Worker Registry (Tribe/Division record) |
| 3 | Dependency Mapping | Intelligence Engine (decides); Work Ledger + World Engine graph |
| 4 | Capability Matching | Intelligence Engine (decides); Capability Registry + Worker Registry |
| 5 | Mission Creation | **OPEN** — Engine drives the Mission Engine, or the Mission Engine is part of the Engine (OS MAP §4.3; Mission Engine MAP §2) |
| 6 | Worker Assignment | Worker Registry (supply) + Mission Engine (assign) + Permission Engine (scope check) |
| **7** | **Knowledge Registration** | **This Layer (Memory Layer + World Engine Command's graph work)** |
| 8 | Audit Entry | Audit Engine (call envelope, hash-chained) |

Every step is gated by the Permission Engine and recorded by the Audit Engine. The Engine's automatic assignment is never a grant: a step that requires a permission the actor does not hold is refused at that step, recorded, and escalated — not worked around.

### 9.2 What the Layer creates at step 7

When the Engine reaches Knowledge Registration, this Layer creates **one Knowledge Registration record** per new thing, with the following fields. The record is created **UNVERIFIED by default** — registration is not verification.

| Field | Value at creation |
|---|---|
| `registrationId` | Unique, immutable. The canonical key for the registration. |
| `thingKind` | One of: Screen, Feature, Protocol, Asset, Strategy, API, Document, Website, Account, Opportunity. Exactly the Engine's trigger list — no other kind is registered through this step. |
| `thingRef` | Reference to the thing itself (record id, URL, or Ledger workId — never a bare claim). |
| `classification` | The Engine's step-1 output (type, category, subcategory), copied by reference, not re-decided. If step 1 is missing or stale, registration stops and the item returns to the Engine with the gap named. |
| `owningTribe` / `owningDivision` | The Engine's step-2 output, copied by reference. |
| `graphNodes` | The nodes created in the World Engine graph for this thing (node ids, with `runKind: LIVE`). A thing with no graph node is registered but flagged `GRAPH_PENDING` — registration without a graph node is incomplete, not failed, and the flag is cleared when Simeon's graph work lands the node. |
| `graphEdges` | The edges created (Bot → Mission → Entity → Protocol → Opportunity → Risk shape, where applicable): edges to its category, its dependencies (step 3, by reference), its owning Tribe/Division, and its mission (step 5, by reference). An edge is never invented: an edge with no measured relationship behind it is not created. |
| `ledgerRef` | The Work Ledger workId of the mission created for this thing (step 5). Registration joins to the Ledger; it does not duplicate the mission record. |
| `provenance` | Where every input came from: `{source, sourceRef, fetchedAt, freshness, truth, note}` — the Knowledge Layer's provenance shape. A registration without provenance is refused. |
| `verificationState` | `UNVERIFIED` at creation. Always. Registration never upgrades verification. |
| `createdBy` | `{actorKind, actorId, sessionRef, tokenRef}` — bound to the F1 token/session that authorized the write, not a self-asserted string. Until F1 sessions exist, this records the honest state. |
| `createdAt` | Single timestamp format (§12). |
| `auditRef` | The Audit Trail record id for the registration entry (step 8, by reference). |

### 9.3 What the Layer does NOT do at step 7

- It does not classify, own, or assign. Steps 1, 2, 4, and 6 are the Engine's and the Registries'; this Layer copies their outputs by reference and refuses to proceed when an output is missing — it does not re-decide them.
- It does not create the mission. Step 5 is the Mission Engine's (or the Engine's, per the open ruling). This Layer records the mission's workId by reference.
- It does not verify the thing. A newly registered thing is UNVERIFIED until the verification pipeline (§6) verifies it. Registration is the act of placing the thing in the graph with provenance; verification is a separate, later act by a verifier who did not register it.
- It does not invent a record, a link, or a verification. A thing with no source is registered with NO_DATA for the missing fields, not with synthesized content.
- It does not register a thing twice. A second registration attempt for the same thing (same `thingKind` + same `thingRef`) is refused as a duplicate and the refusal recorded, with a reference to the existing registration. Deduplication is by (`thingKind`, `thingRef`), not by name — two things with the same name are two things until proven otherwise.

**Registration failure modes:** missing classification → registration stops and the item returns to the Engine with the gap named; missing ownership → recorded as DOMAIN_UNCLEAR with STAR as routing owner until classified (Mission Engine MAP §5, step 2); permission refused → refused at that step, recorded, and escalated, never worked around; graph write fails → the registration record is created with `GRAPH_PENDING` and the failure recorded, the graph write retried as a follow-up mission; duplicate → refused, with a reference to the existing registration.

---

## 10. Provenance — record-level (in scope) and field-level (future extension)

### 10.1 Record-level provenance — in this MAP's scope

Every record this Layer holds or returns carries record-level provenance in the Knowledge Layer's shape (Foundation MAP §1.5):

```
{ source, sourceRef, fetchedAt, freshness, truth, note }
```

- **source** — where the record came from (named source: document, URL, API, on-chain record, mission, worker, or other named source). A record with no named source has no provenance and is not returned as knowledge.
- **sourceRef** — a pointer to the source material (link, artifact ref, Ledger workId, or other reference). Never a bare claim.
- **fetchedAt** — when the source was fetched (single timestamp format, §12).
- **freshness** — the record's freshness state: FRESH, STALE (measured — the freshness check ran), UNKNOWN freshness (per-record, no attestation time or no window), or UNMEASURED (the check did not run). See §3 — these are distinct states, never conflated.
- **truth** — the record's truth state under the locked model (§3): the verification state (UNVERIFIED / VERIFIED / DISPUTED / NOT_APPLICABLE) and the data state (NO_DATA where the record holds no data).
- **note** — a human-readable note in words: what this record is, what it is not, and what is missing. A note is required; a record with no note is incomplete.

Knowledge contributions must carry provenance, must not upgrade verification, and must not invent data (Constitution §8.4). A write without provenance is refused. A write that invents data is refused. A write that upgrades verification is refused.

### 10.2 Field-level provenance — a future extension, NOT in this MAP's scope

**Field-level provenance** — provenance recorded per field of a record (which source each field came from, when each field was last verified, which verifier checked each field) — is **separately gated and is a future extension, not in this MAP's scope.** This MAP specifies record-level provenance only (§10.1). It is recorded here as a future extension because it multiplies the provenance store by the number of fields per record (its storage shape — per-field rows vs columns vs a sidecar — needs its own MAP), and because per-field verification is a finer-grained workflow than per-record verification (§6) that must not be confused with it: a record whose fields are individually verified is not automatically a VERIFIED record until the record-level pipeline says so. Building it needs its own MAP, Daniel's review, and authorization. This MAP does not authorize it, design it, or promise it. Until it lands, a record whose fields come from different sources records that fact in its **note** field (§10.1): the note names the fields whose sources differ, so the mixed provenance is visible even though it is not stored per field.

### 10.3 Provenance and the supersedes rule

A corrected record **supersedes** the old one; the old one is preserved, never rewritten (Work Ledger MAP §2.8: `supersedes` / `supersededBy`). The corrected record carries its own provenance (the correction's source, the corrector, the time, the reason) and a `supersedes` pointer to the old record. The old record's verification state is preserved as it was — a correction does not retroactively verify the old record, and a VERIFIED record that is superseded by a correction becomes STALE (its source changed), not UNVERIFIED. History is append-only by enforcement (server-side), not by module convention.

---

## 11. Dependencies — in order

The Layer is **#5 in the Five Upgrades and comes after the other four.** Its dependencies, in order, with the state of each and what the Layer needs from it:

| # | Dependency | State | What this Layer needs from it |
|---|---|---|---|
| F1 | **Identity** | **Built, gate OFF** | Actor identity bound to a verified session/token, not a self-asserted string (Knowledge Pack §1: Google ID token is proof of identity, not a session; session tokens never live in localStorage/sessionStorage; the gate flip must be staged). The Layer's audit WHO field is only true once F1's token binding exists; until then the Layer records the actor kind and session as claimed and says so. STAR routed through the Control Plane is the remaining F1 gap — the Layer's reads go through the Control Plane gate, so STAR's bypass is this Layer's problem too. |
| F3 | **Audit Integrity Part 1** | **Built** (in-page hash chain) | The in-page chain the Layer's audit entries land in today. The Layer needs the F3 **server half** (append-only, hash-chained, server-side AuditTrail store) before its audit coverage is complete — an in-page chain cannot record work that runs while the page is closed. The Layer also needs the F3 archive tier (caps that silently destroy history replaced by archive; approval evidence never evicted) before successful-read logging can grow (§5.5). |
| F2 | **Authority** | **NOT authorized** | **The hinge.** The Layer needs from F2: (a) the Permission Engine itself — every Layer read/write is checked by it (until it exists the checks are recorded decisions, not enforced gates); (b) closure of the direct-adapter bypass with a module boundary (§5.2); (c) binding Tool Router decisions on the knowledge-read path first, then generally; (d) full gate coverage for K6 steps 3–4; (e) durable scopes and grants; (f) credential delegation designed before any session holds an account (short-lived, scope-bound, single-purpose tokens issued server-side, revocable, never in the browser, never visible to the worker). **Nothing in this MAP authorizes F2** — it needs its own MAP and Daniel's review and authorization. |
| F4 | **Work Ledger (W4)** | **Open — the hinge for durability** | The Layer's knowledge changes and memory writes **are Ledger entries**: every Layer write joins on a Work Ledger workId; every gap-filling mission (§6.4) lands in the Ledger; every Knowledge Registration (§9) references the mission's workId; every verification (§6.3) names its mission binding. Without the Ledger there is no canonical record for the Layer's writes to join on, and the Layer's memory has no durable home. The Ledger is F4 Durable State; its MAP is `MAP-WORK-LEDGER-W4.md`. |
| #1 | **Permission Engine** | F2 work, not authorized | The enforcement point for every Layer read and write (§5.3, §13). |
| #2 | **Workforce Registry** | Needs W4 / F4 | The single record of every bot. The Layer reads the Registry to derive skill levels and rank from Experience System records, and to resolve the actor for a read/write. The Registry never asserts a skill without this Layer's record. The code-roster reconciliation (keep Dan; Manasseh reserved; reconcile the code roster to Dan before any Tribe profile is filled from it) must happen before any Tribe profile is filled from the code roster — the Layer does not fill a Tribe profile from an unreconciled roster. |
| #3 | **Mission Engine** | Needs W4 / F4 | The machinery that creates gap-filling missions (§6.4), runs the verification missions, and tracks the mission lifecycle. The Layer discovers gaps; the Mission Engine creates and runs the missions. The Engine-vs-Intelligence-Engine ownership question (§9.1) does not change this Layer's interface. |
| #4 | **Browser Manager** | F6 work, deferred, governed-read-only first | **For web-sourced knowledge.** Knowledge sourced from the web (a Document, a Website, an Opportunity found by browsing) arrives through the Browser Manager, never by a worker browsing directly. The Manager is last (§15), governed-read-only first (READ before any WRITE/EXECUTE). Until it exists, web-sourced knowledge is not sourced by workers at all — the Layer records the absence (NO_DATA for web-sourced fields) rather than inventing a web source. Provider choice (Browserbase vs Playwright vs self-hosted) is decided after the Browser Manager MAP, on verified pricing and fit — not before. Do not create a new Oracle account. |
| — | **Training Academy / Simulator / Certification Center** | Not built | The trio's records (training curricula, simulation results, certification verdicts) are stored in this Layer; certification reads the Experience System record here. The trio depends on this Layer's durable records, and this Layer depends on the trio for the Years Simulated definition and the rank thresholds (both open, §16). |
| — | **Performance Tracking** | Not built | The event source for the Experience System's Success Rate and skill derivations. A metric without a Work Ledger event behind it is not a metric — it is an assertion. |

**What the Layer does not depend on (and must not be blocked by):** the Layer does not depend on the Browser Manager for its non-web knowledge (the Encyclopedia, the World Engine graph, and mission-derived memory are all buildable without any browser work). It does not depend on the Mission Queue auto-starting. It does not depend on the A/B fork being re-decided (§12.3). It does not depend on any single AI provider, any single model, or any paid service — free-first (Daniel, 2026-11-18): a free source is preferred over paying; paid APIs are allowed in principle but free first.

---

## 12. The server-side store

### 12.1 Storage choice: Option A (Cloudflare), with the A/B fork carried openly

**Recommended: Option A — Cloudflare Workers + SQLite Durable Objects** — per the Foundation MAP §6 recommendation, which Daniel's 2026-12-07 delegation took for the foundation build (Option A per the MAP and the earlier D2/U24 rulings). The A/B fork as a standing decision remains open (Constitution §22.2 item 28; §16, O-KM-8), and this MAP does not settle it silently: the Layer's design below is written for Option A, with the Option B equivalent named in §12.3 so the fork can be re-decided without redesigning the record.

Why Option A for the Layer, in the Foundation MAP's terms:

- **It already exists as scaffolding.** Repo-root `wrangler.toml` declares the `WORK_LEDGER`, `RESOURCE_STATE`, and `AUDIT_TRAIL` bindings (SQLite Durable Objects), alongside a `WORKER_JOBS` queue producer and a `[[migrations]] v1` block declaring the three classes. `workers/control-plane.ts:146-180` holds the Durable Object classes as schema-only 503 `NOT_CONFIGURED` stubs with the intended schema in comments. The gap is deployment plus implementation, not a missing file.
- **It costs $0 at this scale** (Workers Free: 100,000 requests/day; Durable Objects free 100k requests / 13,000 GB-s / day; D1 free 5M rows read / 100k rows written / day, 5 GB) under the free-first rule (D2: no paying before needed), with over-limit requests failing safe (refused, not billed). The Free-tier numbers were checked Sep–Nov 2026 and **were not re-verified against the live pricing pages in this pass** — re-verify at provisioning time (Foundation Knowledge Pack §8).
- **It is server-side, durable, and cross-device by construction** (§8.4), which is the whole point of F4: the browser is a cockpit, not the Layer's memory server.
- **It is the shape U24 option (a) was written for** — one Durable Object per worker/session with SQLite state — and the D2 ruling names Cloudflare-first.

Constraints that shape the design (Foundation MAP §3): 10 ms CPU per invocation on the Free plan — long orchestration loops must be split across Durable Objects, Queues, and Workflows, not run in one request; no native child processes; browser automation cannot run inside a Worker (F6, deferred, needs an external browser service). Vendor lock-in is real (Durable Object storage API, Queues, D1 are Cloudflare-specific; leaving means rewriting the state layer).

### 12.2 Which stores hold the Layer

The Layer needs its own Durable Object binding, alongside the three already declared. This MAP proposes the binding name and class as a **proposal for the build MAP to confirm**, not as a settled schema:

| Binding (proposed) | Class (proposed) | Holds | Relation to the neighbours |
|---|---|---|---|
| `KNOWLEDGE_MEMORY` | `KnowledgeMemory` | Governed Knowledge Layer records, Experience System records, vector index, census/freshness records, Knowledge Registration records (§9.2) | This MAP |
| `WORK_LEDGER` | `WorkLedger` | Canonical Work Items (already declared) | The Layer's writes are Ledger entries (§11); the Layer learns from Ledger records |
| `RESOURCE_STATE` | `ResourceState` | Measured availability, measured cost, quota windows per provider | The Layer never measures provider state itself; retrieval cost/availability matches read from here |
| `AUDIT_TRAIL` | `AuditTrail` | Server-side append-only, hash-chained audit store (F3 server half) | The Layer's reads and writes are audit-logged here; each Layer record links into the chain |

**D1 and KV only where a Durable Object is the wrong shape** (Foundation MAP §3): D1 for shared relational state that needs cross-object queries (for example, a read replica / reporting snapshot of the Layer for census re-runs, if the Durable Object's per-object query cost proves too high — a build-time measurement decision, not assumed here); KV for configuration (for example, the verification-rate target, the census schedule, the fusion weights once ruled), never for Layer records. No knowledge record, experience record, or vector embedding lives in KV: KV has no transactional guarantees the Layer's append-only history needs.

**Keying and indexing (proposed):** primary key per record kind (record id for knowledge records; worker id for Experience System records; registration id for Knowledge Registration records). Secondary indexes: `verificationState` (verification missions query UNVERIFIED records); `runKind` + `runId` (live vs frozen graph queries, §7.3); `owningTribe` / `owningDivision`; `thingKind` + `thingRef` (registration deduplication, §9.3); `createdAt` / `updatedAt`; `auditChain.hash` (chain verification lookups). History as append-only rows, not an overwritten field — the same rule as the Ledger (Work Ledger MAP §3.3): one row per transition, append-only by SQLite constraint, enforced at the storage layer, not by application convention. Version / optimistic concurrency on every write: a write naming a stale version is refused and the refusal recorded.

### 12.3 Option B equivalent (if the fork is re-decided)

If Daniel ever rules for Option B (Node.js, Fastify, PostgreSQL, VPS), the Layer's records (§4.5, §6, §8, §9.2), verification pipeline (§6), retrieval model (§8.2), and permissions (§13) are unchanged — only the store changes: PostgreSQL tables for knowledge records, Experience System records, vector embeddings (a vector extension's choice is a build-time decision; the canonical store is never replaced by the vector database), and registration records, with append-only history tables enforced at the database layer, archive partitions replacing silent rotation, the same enforced JWT gate as Fastify middleware failing closed on every route, and PostgreSQL-native backups with a rehearsed restore. The cost of the switch is the host itself ($4–6/month minimum from day one; Oracle Always Free is UNVERIFIED for this project) with OS patching, firewall/SSH hardening, TLS, PostgreSQL administration, and process supervision — all with no CI and no ops runbook in the repo today. The payoff is portability and no per-request CPU caps. **The client contract stays host-agnostic** so the Layer can move hosts without redesign (Foundation MAP §4). The A/B fork is open (O-KM-8). This MAP recommends building the Layer on Option A and keeping the record host-agnostic, so a later fork decision is a store migration, not a redesign.

### 12.4 How reads and writes go through the Control Plane Worker

The intended chain, once F1/F2 land (Foundation MAP §2.1 item 3, §2.2): **STAR / app → Control Plane Worker → `KNOWLEDGE_MEMORY` Durable Object**. Today STAR bypasses the Control Plane entirely (`src/star-client.ts` posts directly to `/api/mti6`); the Layer build is a point at which that bypass ends for Layer traffic — all Layer traffic passes the authenticated gate.

- **Gate first, then route.** The Control Plane entry point runs the JWT gate (U25) before any Layer call. The Layer must not be writable while the gate is OFF (§5.4; §5.2 step 6). Flipping enforcement on only after the client is proven able to pass the gate — flipping early bricks STAR and Transitland, per `workers/README.md`.
- **Write path (one request, one transaction):** authenticate → authorize (Permission Engine, F2 — until then, governed path only, §5.4) → validate against the schema (§14) → check the version → append the history row → write the record row → append the audit entry to `AUDIT_TRAIL` with the call envelope → write the Ledger entry (§11) → return the new version and chain hash. If any step fails, the whole write fails and the failure is recorded — a half-written record must be impossible.
- **Read path:** authenticate → authorize (read scope) → Permission Engine check → 7-step gate → read from `KNOWLEDGE_MEMORY` by key or index → return the record with its provenance. Reads are logged to the Audit Trail once the F3 server half lands and the Q2/Q2a/Q3 rulings allow it (§5.5).
- **No direct Durable Object access from the browser, and no direct-adapter bypass.** The browser never holds a Durable Object binding and never calls `KNOWLEDGE_MEMORY` directly; every Layer call goes through the Control Plane Worker (the Netlify proxy stays for Transitland per U26 and is not a Layer path). No module reads a Layer record except through the gated read function — a direct read is refused at the module boundary (build failure), not merely discouraged in a comment (§5.2).

---

## 13. Permissions — who can read and write the Layer

Governed by the Capability Model (4 verbs READ/WRITE/EXECUTE/OWNER; 6 levels NONE, READ, READ_WRITE, READ_WRITE_APPROVAL, EXECUTE_APPROVAL, OWNER_ONLY). **A permission listed here is not a grant.** No actor holds any Layer capability until F2 implements it and Daniel grants it.

### 13.1 The permission table (target — F2)

| Actor | Layer READ | Layer WRITE | Notes |
|---|---|---|---|
| **Daniel (owner)** | Yes — everything | Yes — everything | OWNER / OWNER_ONLY. The only grantor and only approver. The only actor who can approve a verification-state change by fiat, authorize a migration cutover, or rule a record NOT_APPLICABLE by decision rather than by evidence. |
| **STAR** | Yes — everything | Yes — create, update, register, record lessons (within scope) | Can Read, Write, Delegate, Propose, Route. **STAR may propose, never grant.** It drafts knowledge contributions and proposes verifications — never verifies its own proposal, never grants a scope, never approves an owner-gated decision. Bounded EXECUTE is approved, non-financial actions within scope only. |
| **Seven Angels** | Yes — read-only audit | **No** | Oversight is visibility, not authority to execute or grant. **Angel actor kind is open (RQ5 / Constitution §22.2 item 3):** no Angel actor kind exists in the router and an Angel actor is denied as unknown-actor — while the Knowledge Layer **does** have an Angel actor kind. The disagreement ends with Daniel's ruling, not with a component quietly picking a side. Until he rules, Angels hold no capability — this MAP records them as read-only auditors as a *target*, not as a grant; their workers' intervention authority is undefined until the ruling. |
| **Tribe Principals** | Yes — their Tribe's records; read others' records at READ where the mission requires it | Yes — their Tribe's records, within their granted level | Can Read, Write, Manage Workers, Execute Approved Missions. A principal executes a mission only once it is approved — never approves its own missions, never executes financial actions. Cross-Tribe writes need the owning Tribe's scope or STAR's routing decision naming them. |
| **Supervisors** | Yes — their Tribe's / section's records | Yes — their supervised missions' knowledge contributions (lessons, corrections, links) | Supervisors manage missions. They do not approve verifications, do not grant scopes, and do not write outside their supervised set. |
| **Workers** | Yes — their assigned mission(s) and the platform knowledge their scope permits | Yes — their assigned mission(s) only, within scope | Can Read, Write, Perform Assigned Tasks, Operate Within Scope. **No worker writes the Layer outside its assigned mission.** Scope is five-part (actor, tool set, access kinds, mission/task binding, time bound), ends at mission terminal, narrows tighten-only. A worker never verifies its own record (§6.2), never writes another worker's Experience System record, never changes a verification state, and never touches `approvals` or `ownerGatedDecisions`. |
| **Micro Workers** | Yes — their assigned task only | Yes — their assigned task only, within scope | Same rule as workers, narrower: single-purpose, single-task. |
| **Citizens** | No | No | Citizens (Knowledge Records, Strategies, Assets, Protocols, Entities, Documents, Opportunities) are what the workforce serves. They hold no permissions, spawn no workers, and do not appear in the Layer as actors. A Layer record may *concern* a Citizen (for example, "expand this Knowledge Record"); the Citizen never reads or writes the Layer. |

### 13.2 Write categories on the Layer

Per Capability Model §5, applied to Layer writes:

- **Knowledge Write (broad):** creating encyclopedia entries, updating world models, creating reports, creating research notes, tagging opportunities, updating mission records, generating code drafts. The broadest category — and the one with the most to prove: every record is UNVERIFIED with canonical-import provenance, so a bot that creates or modifies a record must carry provenance, must not upgrade verification, and must not invent data.
- **Infrastructure Write (with controls):** creating GitHub issues, updating project boards, creating documentation, updating deployment metadata — recorded as Layer artifacts/evidence, with the approval card and multi-step rule where they apply (R3, open — OS MAP OQ-15).
- **Account Write (through permissions only):** drafts, posts, support tickets, approved workflows — the actor must hold the permission for that account, inside the permission's scope.
- **Financial Write (RESTRICTED, prepare only):** prepare trade/bridge/staking plan, prepare transaction package. Execute trade, move funds, sign transaction, withdraw assets are never permitted to any bot, Tribe principal, or worker. The Layer records the *preparation*; execution stays OWNER_ONLY and `canExecuteTransaction()` stays false.

### 13.3 Per-domain splits that touch the Layer

Per Capability Model §8.5: **Encyclopedia** — READ: view records; WRITE: create/modify records; EXECUTE: publish canonical changes (a governed act, not a deployment; who may publish, and whether publication needs an approval card, is the F2 MAP's decision — this Layer records publication as a Ledger entry with the approval ref, never as a silent state change). **Knowledge Systems (domain default)** — READ_WRITE. **Default (any domain not listed)** — READ. **Money Movement** — OWNER_ONLY. **Browser Automation** (READ open pages/extract content; WRITE fill forms/enter data; EXECUTE submit forms/trigger workflows/complete transactions) — a **target shape for F6**, not a grant; no browser vocabulary exists in code today and the F5 Approval Matrix refuses browser operation outright, so until F6 lands there is no browser-sourced knowledge path for workers.

### 13.4 Scope rules the Layer enforces (through the Permission Engine)

A worker operates only within its assigned scope — actor, tool set, access kinds, mission/task binding, and time bound. Scopes end at mission terminal and narrow tighten-only (widening means revoke plus re-grant). Any action outside scope is refused. Scopes naming a financial or media tool are refused at creation. `grantTool` forces financial-class availability to UNAVAILABLE even after a grant. Scopes and grants must be **durable** (F2 work): in-memory-only scopes evaporate on reload, and a persisted decision naming a scope id must remain enforceable after reload.

---

## 14. Verification — how the Layer is verified (and how it verifies records)

Verification has two meanings in this MAP and they must never be confused:

- **Verifying the Layer (this section):** deterministic tests, truth-model tests, audit-chain verification, census re-runs — proving the Layer works as specified.
- **Verifying a record (§6):** the verification pipeline — proving a knowledge record matches its source.

A green test suite does not verify a record. A verified record does not prove the Layer works. The two are separate, and this section covers the first.

### 14.1 How the Layer is verified (W5 deterministic tooling)

The Layer is verified the way the foundation is verified: **tests, deterministic checks, audit-chain verification, and shadow/observe mode before enforcement.** AI "looks good" is never a PASS. An AI worker saying "this is allowed" is not a grant. Enforcement, when built in F2, must be deterministic tooling, not model judgement.

- **Unit and integration tests.** Every Layer decision has tests: the 7-step gate's decide function against the Capability Model's matrix (every actor × every domain × every verb — including the refusal cases, which are the load-bearing ones); the verification pipeline's state machine against §6.1 (UNVERIFIED → VERIFIED only with all six evidence items; a missing item refuses the transition); registration deduplication (a second registration for the same `thingKind` + `thingRef` is refused); live/frozen separation (a query naming no run is refused; a cross-run edge is refused).
- **Deterministic checks.** Linting, source/dependency/secret/vulnerability/security scanning, automated accessibility, browser, responsive, UI-regression, and performance checks run on every change (W5). A CI gate is part of durable-state work (F4), not a separate project. No CI exists today — there is no `.github/workflows` directory — and the CI gate must exist before the Layer build lands, not after.
- **Audit-chain verification.** The hash chain is verified independently of the component that wrote it: recompute the chain from the stored records and confirm every link. A chain that does not verify is a failed build, not a warning. The verification covers the in-page chain (F3 Part 1, landed) and the server-side store (F3 server half, Stage 3) separately, and the handover between them.
- **Cross-component contract tests.** The interfaces in §4–§13 are tested as contracts: the Layer never writes a knowledge change except as a Ledger entry; never grants a permission; never resolves a capability to a provider the actor is not permissioned for; never returns a record — or a vector hit for a record — the actor may not read; the Browser Manager path never supplies web-sourced knowledge except through the Manager. A contract test that fails is a build failure.
- **Live-branch verification.** When a MAP is relayed or a build is claimed done, the claim is checked against the live development head, not against a pasted report. If paste and live head conflict, the live head governs.

### 14.2 Truth-model tests (the locked distinctions enforced by tests, not by convention)

The locked model (§3) is enforced by a dedicated truth-model test suite. Each test names the distinction it enforces; a build that fails any of them fails:

1. NULL is not UNVERIFIED — a record with a null verification field and a record with UNVERIFIED are stored differently, queried differently, and reported differently.
2. UNKNOWN is not UNVERIFIED — an UNKNOWN freshness state and an UNVERIFIED verification state are different fields with different meanings; no query conflates them.
3. NOT_APPLICABLE is not UNVERIFIED — a NOT_APPLICABLE record is excluded from the verification-rate denominator (see §14.5), and a query for UNVERIFIED records never returns it.
4. UNMEASURED is not 0 — a field that has never been measured reads UNMEASURED, and no report, view, or API returns 0 for it.
5. NO_DATA is not 0 — an unconnected asset amount reads NO_DATA, never $0.00; a worker with zero missions run reads NO_DATA for success rate, never 0%.
6. Measured "0 stale" is not "UNMEASURED stale" — a census that ran and found zero stale records reports "0 stale (measured)"; a census that did not run reports "UNMEASURED stale"; neither is per-record "UNKNOWN freshness".
7. A demo/simulated/unconnected/unmeasured record is labelled exactly — no test fixture, demo record, or simulated run passes a test that checks for a live label.

### 14.3 Encyclopedia census re-runs

The census (§2.2) is re-run on a schedule the build defines (the schedule itself is a build detail, not a ruling). Each re-run:

- Re-counts every level (families, majors, types, strategies, actions, sub-actions) from the live store, by the same definitions as the recorded census, so re-runs are comparable; re-measures every gap (shell families, dead-end leaves, strategies without Exit & Settle, VERIFIED count, action records absent from the graph, isolated nodes).
- Reconciles the 1,840 vs 1,890 counts (O-KM-1): the re-run names which records are in the 1,890 knowledge-record set and not in the 1,840 Encyclopedia set, or records that the two sets are the same and one figure was wrong, with the correction recorded and the prior figure preserved (supersedes, §10.3).
- Reports live and frozen graph counts separately (§7.3), never merged. The census run itself (run id, run time, method, results) is a Ledger entry and an audit entry, so a census figure is always traceable to the run that produced it — a figure with no run behind it is a claim, not a figure.
- Closes gap-filling missions whose gaps are filled and creates missions for gaps the re-run discovers (§6.4). A re-run that finds a new gap and creates no mission violates the Constitutional Rule.

### 14.4 Bypass-closure tests

- A test attempts a direct adapter call from outside the Knowledge Layer module and is refused (build failure if it succeeds) — §5.2 step 1.
- A test attempts a knowledge read with a DENIED router decision and the live call is blocked — §5.2 step 2.
- A test attempts a mission/task store read through the ownership check alone (without the full 7-step gate) and is refused — §5.2 step 3.
- A test attempts a vector retrieval for a record the actor may not read and receives no hit, no near-miss, and no similarity score — §8.2.

### 14.5 Verification-rate target — a goal, not a claim

**Today: 0 of 1,890 knowledge records are VERIFIED.** That is the recorded state, and this MAP does not claim otherwise.

The verification-rate target is defined here as a **goal** (for Daniel to confirm — open question O-KM-3):

- **Definition (proposed):** verification rate = (records VERIFIED) ÷ (records VERIFIED + UNVERIFIED + DISPUTED + STALE). Records in state NOT_APPLICABLE are **excluded** from the denominator (NOT_APPLICABLE != UNVERIFIED, §3). The denominator is measured from the census re-run (§14.3), never from a stale count.
- **Target (proposed, for Daniel to rule — not claimed as current):** an initial target is set at review time, not invented here. This MAP proposes a **staged goal** (for example — illustrative only, not a commitment — a first milestone covering the highest-value record sets, then a rising target as verification missions complete), recorded with the date it was set and the record set it covers. A target with no record set and no date is not a target.
- **Reporting:** the rate is reported with its measurement (census run id, run time, denominator, numerator) every time it is reported. A rate reported without its measurement is asserted, not reported.
- **What the target does not do:** it does not authorise deleting UNVERIFIED records to raise the rate, verifying records by batch/family/assertion, or a worker verifying its own record.

### 14.6 Shadow / observe mode before enforcement (Layer-specific)

The Layer follows the OS MAP §9.2 sequence (§5.2 step 6). The Layer-specific exit criteria, all of which must hold before the Layer's enforcement flips on: zero unexplained would-deny verdicts over several days — including a fresh login, a tab reload, and the token-expiry boundary; every would-deny verdict in the window is either explained (a true refusal, with the reason recorded) or fixed (the model, scope, or grant corrected and the fix verified by a repeat run); the audit chain verifies end-to-end over the observation window, including the denial records; the direct-adapter seam is closed by a module boundary and verified by test (§14.4); the census re-run (§14.3) reproduces the recorded census (1,840 records; 8 shell families; 88 dead-end leaves; 198 strategies without Exit & Settle; 0 VERIFIED) within a stated tolerance — a re-run that cannot reproduce the recorded census means the census method changed or the store changed, and the difference is investigated before enforcement, not after. **A flip is Daniel's authorization, not a build step.** No flip happens without his tap, in his own chat turn.

---
## 15. Rollout order — where the Layer sits in the sequence

The Layer is **Stage 5** of the OS rollout (OS MAP §7) and **#5 of the Five Upgrades**. Each step needs its own MAP (where one does not already exist) and Daniel's review and authorization before it is built. **No step starts before the previous step's MAP is reviewed and Daniel authorizes the next step.**

- **Stage 0 — Foundation.** F1 (built), F3 Part 1 (built), F5 (built). Then F2 (the hinge — needs its MAP and Daniel's authorization), then F4 / W4 (needs its MAP, `MAP-WORK-LEDGER-W4.md`, and Daniel's authorization). **Nothing in Stage 1 starts until F2 is authorized and F4's Work Ledger exists.**
- **Stage 1 — Work Ledger + Permission Engine, together.** The Ledger without the Engine is a record anyone can write; the Engine without the Ledger is a gate with nothing durable to protect. Built in parallel and verified together.
- **Stage 2 — Worker Registry + Mission Engine, together.** The Registry (who the workers are) and the Mission Engine (what they do). Both depend on Stage 1 and on nothing else in the OS.
- **Stage 3 — Capability Registry, Audit Engine (server half), Performance Tracking.** The Layer's audit coverage (§5.5) and its Success Rate source (§8.1) depend on this stage.
- **Stage 4 — Training Academy, Simulator, Certification Center, together.** They depend on this Layer's durable records — but the trio's *records* are stored durably from the start, in F4 state, even before the full Memory Layer lands; the trio does not wait for the vector layer. The rank thresholds they validate against are Daniel's ruling (O-KM-11) — built with the thresholds as a ruled input, not invented in the build.

### Stage 5 — Memory Layer (Knowledge & Memory Layer) — this MAP

**Fifth: this Layer.** Last of the Five Upgrades not because it is least important but because it depends on the durable state the earlier upgrades establish — a memory layer without durable state is a localStorage entry — and on the W6 vector layer. It holds the Experience System, the skill derivations, and the queryable layer over the World Engine graph. It is the component that makes the workforce learn instead of forget, and it is deliberately last so that what it stores (missions, skills, lessons, costs) already exists in durable, audited form when it starts storing it.

**Inside Stage 5, the Layer's own order is:**

1. **Knowledge Layer hardening first** — close the direct-adapter bypass (§5.2), give K6 steps 3–4 full gate coverage, bind the router's knowledge-read decision. The read path is the Layer's load-bearing wall; it is hardened before anything is built on top of it.
2. **Verification pipeline second** — the pipeline (§6) and the census re-run (§14.3), so the Encyclopedia's gaps are measured by the same method that will measure their closure. Gap-filling missions (§6.4) start here, through the Mission Engine.
3. **World Engine registration third** — Knowledge Registration (§9) and the graph work (§7.4): register the missing action nodes, connect the isolated nodes, keep live and frozen separate.
4. **Experience System fourth** — per-bot experience records, skill derivations, and the Memory Layer's query surface, built on the Ledger and Performance Tracking records that now exist.
5. **Vector layer last** — Stage 2 of the W6 model (§8.2), then fusion (Stage 3), once the canonical records, the verification pipeline, and the permission contract are all proven. The vector layer is never built before the canonical record it retrieves over exists.

- **Stage 6 — Browser Manager, last, governed-read-only first** (F6, deferred). Prerequisites: the Permission Engine (Stage 1) and the Audit Engine's server half (Stage 3). Web-sourced knowledge (§11) waits for it. No browser worker exists until the Manager is built and verified, and no browser EXECUTE happens without a per-use approval card.

**What does not move in the order:** the **Mission Queue does not auto-start** at any stage — it starts when the workforce becomes operational, once Daniel rules what "ready" means (OS MAP OQ-2). **Phase 3 (Real Operations) does not begin** at any stage in this MAP — Phase 3 is earned through the Certification Center, not granted by completing a rollout stage. The First Operational Goal governs throughout: **build MTI6 first.** **Construction Mode** is a screen that reads the OS; it is not an OS component, and it reads whatever the Layer holds, honestly, including NO_DATA where the Layer holds nothing.

---

## 16. Open questions

Carried forward from Constitution §22.2 and the OS MAP §10 where they touch this Layer, plus new ones this MAP raises. **None is resolved silently. The ruling on each is Daniel's.**

### Carried forward (from the Constitution and the OS MAP)

| # | Question | Source | Layer impact |
|---|---|---|---|
| O-KM-1 | **1,840 vs 1,890 — which records are in the knowledge-record set and not in the Encyclopedia census?** The Encyclopedia census counts 1,840 records; the verification figure counts 1,890 knowledge records. The 50-record difference is not reconciled in the sources. | Constitution §17, §21; §2.2 | Census re-run (§14.3) must reconcile the two counts before either is used as the verification-rate denominator. Until reconciled, both figures are carried as recorded and never merged. |
| O-KM-2 | **What VERIFIED means, exactly — and what happens to a DISPUTED record.** This MAP proposes the definition in §6.1 (source checked, match recorded, evidence attached, verifier/time/scope recorded, prior state recorded, audit entry). Daniel to confirm the definition, and to rule whether a DISPUTED record is withheld from reads or returned with the dispute attached. | Constitution §8.4; §6.1 | Verification pipeline (§6). |
| O-KM-3 | **Verification-rate target.** What is the target, over which record set, by when? This MAP proposes the definition (§14.5) and a staged goal set at review time. The target itself is Daniel's. | §14.5 | Verification pipeline, census re-runs. |
| O-KM-4 | **Liquidity Division vs DEX Division — open.** Is the DEX Division a rename of the Liquidity Division, a new umbrella division (with Liquidity underneath it), or a replacement for Liquidity? Do not silently drop Liquidity. | Constitution §4.1, §22.2 item 12; OS MAP OQ-9 | Capability Registry (both names carried with reconciliation-pending flag), Worker Registry (Division attribute), and this Layer's `owningDivision` field on Knowledge Registration records (§9.2) — a registration naming a Liquidity/DEX-ambiguous division carries a `divisionNote` flag, as the Ledger does (Work Ledger MAP §2.3). |
| O-KM-5 | **Workforce Intelligence Engine vs OS Mission Engine.** Does the Intelligence Engine drive the OS's Mission Engine, or is the Mission Engine part of the Intelligence Engine? This MAP's intended division is brain vs machinery (Engine drives), but the ruling is Daniel's. Until he rules, the interface (mission-creation instruction) is fixed and the ownership is flagged in both this MAP and `MAP-MISSION-ENGINE.md`. | Constitution §22.2 item 4; OS MAP §4.3, NQ-1 | Knowledge Registration step 7 (§9): whichever layer owns mission creation, registration lands here — but the mission workId it references comes from the layer that owns creation, and the handover must be defined once the ruling lands. |
| O-KM-6 | **Q1 / Q2 / Q2a / Q3.** Q1 has no Daniel ruling. Q2 is deferred/unruled in code. Q2a remained untapped. Q3 worker recall has not been put to Daniel. The Audit Trail spec and the Tool Router review paper are in neither the repo nor Drive. Q4, Q5, Phase B approval, Comet, Sky, E-Mode, and the watchlist remain open. | Constitution §22.2 item 22; OS MAP OQ-6 | Audit Engine (self-reads stay denied until ruled), Memory Layer (worker recall — a worker's recall of its own experience is a read, and the Q3 ruling decides its scope). |
| O-KM-7 | **K6 steps 3–4.** Mission/task store reads use a narrower held-set ownership check, not the full 7-step gate. Is the narrower check sufficient, or must steps 3–4 be full-gate-gated? This MAP's position is full-gate coverage (§5.2 step 3); the ruling is Daniel's. | Constitution §22.2 item 23; OS MAP OQ-7 | Knowledge Layer gate (§5). |
| O-KM-8 | **A/B fork (standing decision).** The Foundation MAP recommended Option A; Daniel's 2026-12-07 delegation took Option A for the foundation build — but the fork as a standing decision (whether Option B is ever adopted) remains open. | Constitution §22.2 item 28; OS MAP OQ-24 | All components (host-agnostic interfaces; the host decision is Daniel's). This Layer is written for Option A with the Option B equivalent named (§12.3). |
| O-KM-9 | **Angel actor kind (RQ5).** Admit Angels as an actor kind with a ceiling, or record a ruled denial? Until Daniel rules, Angels hold no capability, and their workers' intervention authority is undefined. The Knowledge Layer has an Angel actor kind and the router does not — the disagreement ends with Daniel's ruling. | Constitution §22.2 item 3; OS MAP OQ-1 | Permission Engine, Audit Engine, this Layer's read path (§13.1). |
| O-KM-10 | **"Years Simulated" definition.** Simulated time or simulated mission count? | Constitution §22.2 item 14; OS MAP OQ-12 | Memory Layer (Experience System), Simulator. |
| O-KM-11 | **Rank thresholds.** What moves a worker from one rung to the next — the thresholds, who certifies, and whether a rung can be lost? The Certification Center defines them; the thresholds themselves are open. | Constitution §22.2 item 13; OS MAP OQ-11 | Certification Center, Experience System (skill derivations feed the thresholds). |
| O-KM-12 | **Ladder level vs permission level.** Is the 8-level ladder a property of a bot (capability, earned through the skill system) or a grant (assigned like a permission)? The Constitution treats it as capability, earned, with the permission model as the separate authority layer. Confirm, or rule that ladder level is assigned. | Constitution §22.2 item 15; OS MAP OQ-10 | Certification Center, Worker Registry, Permission Engine — and this Layer's skill derivations, which must not be mistaken for grants. |
| O-KM-13 | **Bottom layer vs Citizens.** Is the Final Model's bottom layer (Assets, Screens, APIs, Knowledge, Opportunities, Devices, World Engine) the platform's contents and the Citizens (§5.4) the knowledge-world entities within it, or are they the same layer? | Constitution §22.2 item 6; OS MAP OQ-3 | Memory Layer, Work Ledger (what the workforce serves and what it records). This Layer's `thingKind` list (§9.2) is the Engine's trigger list, not a ruling on the bottom layer. |
| O-KM-14 | **What starts the Mission Queue?** The queue starts "the moment the workforce becomes operational," but what "ready" means — the trigger conditions, and who decides the workforce is operational — is undefined. | Constitution §22.2 item 5; OS MAP OQ-2 | Mission Engine. Gap-filling missions (§6.4) are created whether or not the queue has started; the queue does not start at any stage in §15 until this is ruled. |
| O-KM-15 | **Browser Manager provider choice.** Browserbase vs Playwright vs self-hosted remote browser. Decided after the Browser Manager MAP, on verified pricing and verified fit — not before. The Oracle VPS question is open; do not create a new Oracle account. | Constitution §22.2 item 27; OS MAP OQ-13 | Browser Manager (§11) — web-sourced knowledge waits for it. |
| O-KM-16 | **Multi-step approval (R3).** Approve the card-plus-second-confirmation rule for financial classes, github-code, device WRITE, and cloud-compute WRITE — or strike it and keep single-card approval? | Constitution §22.2 item 24; OS MAP OQ-15 | Permission Engine; this Layer's Infrastructure Write path (§13.2). |
| O-KM-17 | **Automation standing authorization.** Level 7 (Automate) turns a repeatable operation into a standing automation. Does a standing automation need a fresh approval card per run, per day, or per mission — or does the mission's authorization cover its runs? | Constitution §22.2 item 16; OS MAP OQ-14 | Permission Engine, Mission Engine. A standing automation is never a standing grant — and a standing retrieval (a standing vector query, a standing census) is never a standing read permission. |

### New questions this MAP raises

| # | Question | Layer impact |
|---|---|---|
| N-KM-1 | **Fusion weights.** How are the three W6 retrieval signals (exact/keyword, structured/entity, vector/semantic) weighted in fusion (§8.2 Stage 3)? Is the weighting fixed, per-domain, or learned from measured retrieval success — and who measures retrieval success? Until ruled, the Layer ships Stage 1 (keyword) only. | Memory Layer (W6 fusion). |
| N-KM-2 | **Vector index provider.** Where do embeddings come from — which model, which provider, at what cost, under the free-first rule? No provider is named here: naming one is a build-time decision under the free-first rule, with the 12-provider free-first LLM pool (W1–W7 build order step 6) as the candidate set. A vector layer built around a single model or a single provider violates the no-single-provider rule. | Memory Layer (vector layer). |
| N-KM-3 | **Embedding rebuild rule.** When a canonical record changes, is its embedding recomputed immediately (recompute-on-write) or on a schedule (scheduled rebuild) — and what happens to retrieval in between? The requirement (§8.2) is that a vector hit never outlives the record it came from; the mechanism is open. | Memory Layer (vector layer). |
| N-KM-4 | **Census schedule and owner.** How often does the census re-run (§14.3), and who owns the re-run — a scheduled mission, a standing automation (see O-KM-17), or a manual trigger by STAR? A census with no owner and no schedule does not run. | Verification pipeline, census re-runs. |
| N-KM-5 | **Encyclopedia EXECUTE — who may publish a canonical change?** The per-domain split gives Encyclopedia an EXECUTE level (publish canonical changes). Does publication need an approval card per change, per record set, or per mission — and does verification (VERIFIED state) require publication, or is publication separate from verification? | Knowledge Layer (write categories, §13.3). |
| N-KM-6 | **Field-level provenance — when, and in what shape?** Field-level provenance (§10.2) is a future extension. When it is built, is it per-field rows, per-field columns, or a provenance sidecar — and does per-field verification follow, or does record-level verification remain the only verification state? This MAP does not decide it; the extension's own MAP does. | Provenance (§10). |
| N-KM-7 | **The Layer's own audit of itself.** The Audit Engine audits every component — including this Layer's reads, writes, and verification decisions. Who audits the verifier? Is there a separate verification pass (Angel oversight via Sariel, Observation / Auditing / Monitoring / Compliance) that independently re-verifies a sample of VERIFIED records, or is the audit chain plus the evidence requirement (§6.3) sufficient? | Audit Engine, verification pipeline, Angel oversight. |
| N-KM-8 | **Cross-device state for the Layer vs offline bots.** F4 promises cross-device state (records written on one device readable on another). Daniel's Dec 5 direction includes bots working offline and on all devices, phone first. Does the Layer need an offline-capable mode (a local Layer on the device, syncing when online), or is the Layer cloud-only with the device as a command surface? The Foundation MAP notes Option A is cloud-only and Option B on his own hardware is the only offline route. This MAP does not decide it; it records that the Layer's store boundaries must not assume a single device or a single host. | All components, F4 (§8.4, §12). |
| N-KM-9 | **Simulator fake-capital tiers vs live market reads.** The Simulator uses fake-capital tiers (illustrative: $100–$1,000,000). Does the Simulator read live market data (READ) to price its simulations, or does it run on synthetic markets only? A simulator that reads live prices is still simulation — but the read must be permissioned and the data labelled simulated. The answer decides whether the Memory Layer's simulation records carry live-price provenance. | Simulator, Capability Registry, Permission Engine, Memory Layer. |
| N-KM-10 | **Performance Tracking's "Value Produced" measure.** Tasks Completed, Success Rate, Errors, Cost, and Time are measurable from Work Ledger events. "Value Produced" is not defined anywhere in the sources. Is it a Daniel-defined measure, a STAR-assessed measure, or is it dropped from the metric set until it is defined? A metric that cannot be defined cannot be measured, and an unmeasured metric must read NO_DATA, not 0. Until defined, the Experience System carries no Value Produced field. | Performance Tracking, Experience System (§8.1). |

---

## 17. What this MAP does NOT authorize

- No implementation code, no build, no deploy, no `wrangler login`, no secrets entered anywhere, no paid service, no host decision, no key provisioning.
- No F2 Authority build. No enforcement flip. No Runtime start. No worker spawning. No Mission Queue auto-start.
- No Knowledge & Memory Layer build — no Memory Layer, Experience System, vector layer, verification pipeline, Knowledge Registration implementation, or graph write.
- No grant of any permission or capability to any actor, Angel, Tribe, principal, worker, division, or staff member. No approval card. No execution. No activation of the named roster — the named Angels, Tribe Principals, and STAR Direct Staff are proposed/ratified identities, not running entities.
- No verification of any record. No record's verification state changes by this MAP — every record stays UNVERIFIED until the pipeline (§6) verifies it through a mission.
- No deletion, merging, or rewriting of any Encyclopedia record, World Engine node, or knowledge record. No merging of the live (976/1,026) and frozen (892/960) graph runs. No silent dropping of Liquidity. No adoption of "14 Tribes" or of "Veteran" as a rank.
- No IndexedDB migration, read, or write. No localStorage store for Layer records. No browser-side canonical record.
- No browser automation build (F6, deferred). No Browser Manager. No Browserbase session. No account action. No web-sourced knowledge path for workers.
- No field-level provenance build — a future extension with its own MAP (§10.2). No device agent, device connectivity, smart-device integration, cross-device state beyond what F4 rules, or offline Layer.
- No API integration, provider signup, API key, or credential. No financial execution, wallet signing, transaction submission, or movement of funds. No secret, credential, or key change. No new provider account.
- No main merge, production change, PR #1 change, or repo visibility change. No ruling on any open item in §16 — those stay open until Daniel rules on exact wording.
- No change to the Nov 29 blanket authorization: it covers P1–P15 plus P-T1 as AUTHORIZE with MAP-first and Daniel's review; the Living Universe package and the API/DEX one-shot are explicitly NOT covered and still need their own go-ahead.

---

## 18. Sources

- `MTI6-WORKFORCE-CONSTITUTION-V1-2.md` — governing architecture (ratified 2026-12-07 22:09 EST; v1.2 resolutions 22:34 EST). Cited: §1 hierarchy; §2 Angels; §3 Workforce OS (12 components); §4 Tribes/Divisions; §5 Supervisors/Workers/Micro Workers/Citizens; §6 rank ladder; §7 Experience System; §8 Capability Model; §9 ladder; §10 Intelligence Fabric; §11 World Engine as Shared Brain; §12 Three Phases; §13 Academy/Simulator/Certification; §14 Construction Mode; §15 Intelligence Engine + First Automatic Rule; §16 Section → Tribe Map; §17 First Missions (census synthesis, top finding); §18 15 improvements; §19 Five Upgrades; §20 End-State Goal; §21 Current State; §22 Open Items; §23 what is NOT authorized.
- `MAP-WORKFORCE-OS.md` — overarching OS MAP. Cited: §2 architecture; §3 components (§3.4 Permission Engine, §3.5 Memory Layer, §3.10 Audit Engine, §3.11 Work Ledger, §3.12 Browser Manager); §4 Intelligence Engine and First Automatic Rule; §5 worked example; §6 dependencies; §7 rollout order (Stage 5); §8 security and truth discipline; §9 testing and shadow/observe; §10 open questions.
- `MAP-WORK-LEDGER-W4.md` — Work Ledger MAP (canonical Work Item field set, server-side store, permissions table, Mission Control as a view). This Layer's writes are Ledger entries; the Layer does not re-specify the Ledger's schema.
- `MAP-MISSION-ENGINE.md` — Mission Engine MAP (mission structure, lifecycle, First Automatic Rule steps and Ledger writes, routing, dispatch preconditions, Engine-vs-Intelligence-Engine open question).
- `FOUNDATION-ARCHITECTURE-MAP.md` — Foundation F1–F5 (F1/F3/F5 landed, F2 not authorized, F4 open), the Knowledge Layer 7-step gate and its bypasses, the A/B fork and Option A recommendation, implementation order.
- `FOUNDATION-KNOWLEDGE-PACK.md` — F1 identity research (Google ID token is proof of identity, not a session; session tokens never live in localStorage/sessionStorage; the gate flip must be staged). Its Cloudflare-platform and audit/durable-state deep-dives did NOT complete (NOT COMPLETED, 24 UNVERIFIED items) — this MAP does not lean on them.
- `W1-W7-OWNER-RULINGS.md` (Daniel, 2026-11-18) — W6 = C (keyword now + vector layer; vector is retrieval, not canonical truth); W4 (server-side canonical Work Ledger); W3 (authorized server-side dynamic worker runtime); W5 (deterministic tooling, both).
- `CAPABILITY-MODEL.md` — permission model: four verbs; six levels; four write categories; per-domain splits (including Encyclopedia); domain defaults; example profiles; open questions (including RQ5 Angel actor kind).
- Heads referenced: Constitution head `03756a4` (2026-12-07 21:15 EST); Foundation MAP assessed at `ab9f3bb`. No code claim in this MAP was verified against a fresh live head in this pass — any build that follows must re-verify its code claims against the live head at build time.

*End of MAP. This document proposes; Daniel disposes.*
