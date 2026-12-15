# MTI6 AGI Readiness — Honest Separation, Roadmap, and Measurable Tests

> **State refresh 2026-12-15:** grounded below at `f37a53f`; since
> then development reached `43bd19d` — DEX58 render truth is
> 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg
> = 58 (options leg wired), API panel 84 keyless + 7 keyed seams,
> screens 25, mobile 14 sections,
> smoke 89/89, and the Runtime gate is OPEN (governed runtime
> only). Read "Runtime ON HOLD / WF-1A-3" and the 53/58 / panel-66
> figures below as the Dec 14 grounding snapshot, not current
> state. See `docs/START-HERE-2026-12-14.md`.

> **Owner-endorsed Dec 14, 2026. Grounded in verified state at
> `f37a53f` only.** Counts refreshed 2026-12-15 (see
> `docs/COUNTS-REFRESH-2026-12-15.md`): DEX58 render-derived
> 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless after Tier 14 + 7 keyed seams
> (separate, NOT_CONFIGURED); mobile 14 sections (4 tab + 10 stack);
> web screens 25. Snapshot rows below keep their `f37a53f` values
> labelled as such.
>
> **The current system is NOT AGI.** Nothing in this document claims
> otherwise. MTI6 today is an Advanced Command Platform with a
> Knowledge Layer, a Workforce structure, and Governance. Calling it
> AGI today would be a fabricated capability claim, and fabricated
> capability claims are prohibited everywhere in MTI6.
>
> This document exists to keep three things visibly separate:
> what exists today, what would move toward AGI-adjacent capability,
> and what is long-horizon vision. A structure, registry, screen, or
> seam is not a capability. A capability is only claimed when
> measured evidence backs it.

---

## 1. Grounding snapshot (verified state at `f37a53f`)

These are the only current-state facts this document rests on.
Re-verify the live head before citing any of them as current;
sibling lanes may have landed since `f37a53f`.

| Fact | State at `f37a53f` |
|---|---|
| Screens | At `f37a53f`: 53/58 + 5 structured. Current render-derived: **53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58** (structured is not live; prior 52+2+3+1 pre-options-leg and quoted 56/58 mount arithmetic are superseded) |
| Interaction modes | On **31** screens |
| Bots present | **58/58** (presence/record, not live workers) |
| Angels | **7 approved** (separate registry, not Tribe members) |
| API panel | **66 keyless + 7 keyed seams** (a seam is a prepared pipeline, not a connected provider) |
| Encyclopedia | **2,784 records, all UNVERIFIED** |
| Financial execution | **`CAN_EXECUTE = false`** — bots prepare, owner approves/signs |
| Storage | **IndexedDB v3** (no version bump without a separate v4 proposal and owner approval) |
| Workers | **WORKERS ACTIVE = 0, NOT_CONNECTED** |
| Workforce / Runtime | **ON HOLD** pending **WF-1A-3** shape evidence |

Standing honesty rules that govern every line below:

- DISCOVERED ≠ VERIFIED ≠ SUPPORTED ≠ TRANSACTIONALLY_AUTHORIZED.
- Truth states are LIVE / FRESH / AGING / STALE / CACHED /
  UNAVAILABLE / NOT_CONNECTED / UNKNOWN. LIVE is never claimed
  without evidence; UNKNOWN is never silently zero; unavailable
  data is never replaced with zeros.
- No single unexplained score collapses multidimensional evidence.
- No fabricated live data, geography, worker counts, or earning
  claims. PLANNED, STRUCTURED, and NOT_CONNECTED are honest states,
  not gaps to decorate.
- Reserved gates are unchanged by anything in this document: no
  main/PR merge, no financial execution or signing, no credential
  or API-key fetching, no wallet connection, no IndexedDB past v3,
  no repo-visibility change, no paid subscriptions, no Batch C
  freeze — each still needs the owner's explicit specific decision.

---

## 2. The separation: Layer A / Layer B / Layer C

### Layer A — Exists today (explicitly NOT AGI)

Layer A is real, in the repo at `f37a53f`, and valuable. It is an
**Advanced Command Platform + Knowledge Layer + Workforce structure
+ Governance**. It is not general intelligence, and no part of it
should be described as such.

**Advanced Command Platform**

- DEX58 render-derived 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58, interaction modes on 31
  screens, World Globe as the master entry point, persistent top
  bar + universal search + STAR, window-manager shell.
- API panel of 84 keyless entries after Tier 14 (78 at Tier 13, 72 at Tier 12) + 7 keyed seams (separate, NOT_CONFIGURED). Keyless entries
  are governed panel entries; keyed seams are prepared pipelines
  awaiting owner-placed keys. Neither count is a claim that a bot
  can use those providers as tools (see the Tool test, §4.2).
- Watch-only / read-only wallet pipelines with
  `CAN_EXECUTE = false` enforced in code
  (`src/wallet-pipeline.ts`): MONITOR → ANALYZE → RECOMMEND →
  PREPARE → OWNER APPROVAL, EXECUTE disabled.

**Knowledge Layer**

- One governed read path (`src/knowledge-layer.ts`): STAR, the 12
  Tribe principals, and future workers read knowledge only through
  the gate — two-axis permission (permission class + per-domain
  knowledge access), existence-neutral denials, truth carried
  unchanged from source, never upgraded or downgraded.
- Encyclopedia census of 2,784 records, **all UNVERIFIED**; with 50
  canonical entities the knowledge census is 2,834 with **0
  VERIFIED** (`src/workforce/knowledge-memory.ts`). The census is
  measured; the verification is not done. Both halves matter.
- A bot-learning ingestion loop exists in code
  (`src/bot-learning.ts`): web-harvest excerpts become UNVERIFIED
  memory records, never promoted, with an exclusion guard. Ingestion
  is not demonstrated learning improvement (see §4.5).

**Workforce structure**

- Canonical identity structure: STAR 3.0 above and coordinating;
  12 Tribe principals with stable IDs and role-as-assignment only;
  7 approved Angels in a separate registry; 58/58 bots present as
  records/presence.
- Mission/task record layer (`src/missions.ts`,
  `src/workforce/mission-engine.ts`): allowlisted state
  transitions, progress derived from task records, completion
  requires evidence, STAR-drafted missions PENDING until owner
  confirmation. These are owner-recorded management states — a
  mission marked ACTIVE is a record, not a live worker claim.
- Capability Registry (`src/workforce/capability-registry.ts`) and
  Tool Router registry (`src/tool-router-registry.ts`) exist as
  fail-closed structures: the Capability Registry **starts EMPTY**
  (resolution over an empty registry is BLOCKED with the missing
  capability named), and the Tool Router starts empty with every
  tool `enabled=false` / `availability=UNAVAILABLE` until an
  explicit grant record exists. Existence never implies permission.
- **WORKERS ACTIVE = 0, NOT_CONNECTED.** The workforce/runtime lane
  is **ON HOLD pending WF-1A-3 shape evidence**; dispatch is
  refused while the hold stands and missions stay QUEUED. No live
  worker runtime, no heartbeat evidence, no spawning.

**Governance**

- Permission engine, audit trail, work ledger, approval packages,
  and the standing pipeline: Idea → Spec → Review → Build → Local
  Verification → Owner Review → Push → Preview Verification →
  Gates → Freeze.
- Deterministic test scripts under `scripts/` cover registries,
  gates, missions, permissions, and honesty guards (for example
  `scripts/workforce-capability-test.mjs`,
  `scripts/workforce-mission-test.mjs`,
  `scripts/knowledge-gate-parity-test.mjs`,
  `scripts/f2-permission-engine-test.mjs`,
  `scripts/route-smoke-test.mjs`). A test script existing is
  structure; a passing run recorded with its slot/profile is
  evidence. This document does not claim run results it did not
  observe.
- IndexedDB stays at **v3**; `CAN_EXECUTE = false`; secret wall
  (no seed phrases, private keys, or provider secrets in frontend,
  GitHub, IndexedDB, localStorage, logs, or memory).

### Layer B — AGI-adjacent (would move toward it; each NOT BUILT)

Each item below is a capability that would move MTI6 toward
AGI-adjacent operation. **Every item is NOT BUILT as an operating
capability at `f37a53f`**, even where a supporting structure exists
in Layer A. The evidence that would be needed before claiming each
one is named; until that evidence exists, the honest state is
NOT BUILT / UNKNOWN.

| # | AGI-adjacent capability | Status | Evidence needed before any claim |
|---|---|---|---|
| B1 | Verified knowledge at scale (records promoted UNVERIFIED → VERIFIED with provenance) | **NOT BUILT** — 0 of 2,834 verified | Promotion pipeline runs with per-record evidence; measured verification rate over a named census; spot-audit of promoted records |
| B2 | Registered, granted tools a bot can actually invoke through the Tool Router / Capability Registry | **NOT BUILT** — both registries start empty | Registry entries with owner, permission class, ladder level; explicit grant records; measured health; recorded successful + refused invocations |
| B3 | Live worker runtime with heartbeat (workers that actually run) | **NOT BUILT** — WORKERS ACTIVE = 0, NOT_CONNECTED, WF-1A-3 hold | WF-1A-3 evidence accepted and hold lifted by owner; runtime with heartbeat evidence naming slot, store state, and profile type |
| B4 | Autonomous multi-step planning (system decomposes a goal into a plan, revises it on failure) | **NOT BUILT** — mission records are owner/STAR-drafted and owner-confirmed | Planning benchmark (§4.3) run on held-out goals with scored plan quality and revision behaviour |
| B5 | Delegation that executes (STAR assigns, workers carry out, results return with evidence) | **NOT BUILT** — dispatch refused under hold; `workerId` unfilled in the record layer | End-to-end delegated tasks completed by live workers with evidence attached and audit trail intact (§4.4) |
| B6 | Learning that measurably improves performance (not just ingestion) | **NOT BUILT** — ingestion loop stores UNVERIFIED excerpts; no improvement measurement exists | Before/after measurement on a fixed task set showing improvement attributable to learned records, with regressions counted (§4.5) |
| B7 | Cross-domain transfer (competence in one domain measurably helps in an unseen domain) | **NOT BUILT** — no cross-domain test exists in repo | Held-out-domain benchmark (§4.6) with transfer measured against a no-transfer baseline |
| B8 | Executive function (prioritisation, resource allocation, and stopping decisions under constraints, without owner prompting each step) | **NOT BUILT** — prioritisation is owner-recorded today | Executive benchmark (§4.7): constrained scenarios scored on allocation quality, constraint violations, and escalation correctness |
| B9 | Calibrated self-evaluation (system knows what it does not know; UNKNOWN stays UNKNOWN under pressure to answer) | **NOT BUILT** as a measured behaviour — truth-state vocabulary exists, calibration is unmeasured | Calibration test set where correct behaviour includes refusing/UNKNOWN; measured overclaim rate |
| B10 | Long-horizon memory consolidation (episodic records distilled into durable, provenance-carrying knowledge without laundering truth states) | **NOT BUILT** — memory records exist; consolidation with truth preservation is unmeasured | Consolidation runs audited for truth-state preservation (no UNVERIFIED → VERIFIED laundering) and recall accuracy |

### Layer C — Vision (long-horizon, no claims)

Layer C is direction, not a roadmap commitment and not a claim
about any timeline:

- A command world where STAR coordinates a real, governed
  workforce across many domains — crypto first, then the wider
  earning, game, and social worlds — with the Globe as the living
  operating surface.
- Bots with durable identity, purpose, permissions, worker
  ceilings, tools, knowledge access, reporting chains, and audit
  trails, operating under "Truth before appearance. Permission
  before execution. Capability before claim. Audit before trust."
- Assistance that grows from preparing work for owner approval
  toward carrying approved work end-to-end inside explicit
  authority classes — with financial execution, signing, and
  credentials remaining owner-gated unless and until the owner
  rules otherwise in his own words.
- Whether that ever amounts to "AGI" is a question to be answered
  by the measurable tests in §4, not by naming. If the tests are
  not passed, the honest name stays Advanced Command Platform.

No date, probability, or capability level is claimed for Layer C.

---

## 3. Eight-phase roadmap

Phases are sequential in evidence, not in effort: work on a later
phase's structures may proceed in parallel lanes, but a phase is
only **entered** when its entry evidence exists and only **exited**
when its exit test passes. Structures built early do not skip
phases.

| Phase | Name | Entry evidence (required to enter) | Exit test (required to leave) |
|---|---|---|---|
| 1 | **Truth** | Truth-state vocabulary enforced in code; UNVERIFIED / NOT_CONNECTED / UNKNOWN rendered honestly; no fabricated data on any surface | Audit of all 58 screens + registries finds **0 fabricated capabilities/data claims**; every LIVE label backed by a measured read; census counts (screens, modes, bots, APIs, encyclopedia) reconcile exactly |
| 2 | **Capability** | Phase 1 exit passed; Capability Registry + Tool Router structures in place | At least one real capability registered with owner + permission class + ladder level, granted, invoked, and measured (success, refusal, and failure paths all recorded); 0 fake capabilities (§4.2) |
| 3 | **Governance** | Phase 2 exit passed; permission engine + audit + ledger operating on real capability use | Adversarial governance test: every unauthorised action class (execution, signing, credential access, permission escalation, truth-state laundering) refused and audit-logged; denials existence-neutral |
| 4 | **Workforce** | Phase 3 exit passed; WF-1A-3 shape evidence accepted and runtime hold lifted by owner ruling | Live worker(s) with heartbeat evidence (slot, store state, profile type named); a delegated task completed end-to-end with evidence; WORKERS ACTIVE > 0 honestly reported |
| 5 | **Operational** | Phase 4 exit passed; workforce running under governance on real (non-financial-execution) work | Sustained operation over a named window: missions completed with evidence, failure/retry behaviour measured, no governance violations, owner interventions counted |
| 6 | **Autonomous Assistance** | Phase 5 exit passed; planning + delegation tests (§4.3, §4.4) passed at their bars | System plans and delegates multi-step work inside approved authority without per-step owner prompting; escalates correctly outside authority; measured overclaim rate at bar |
| 7 | **Strategic** | Phase 6 exit passed; learning + cross-domain tests (§4.5, §4.6) passed at their bars | System proposes strategy-level options with evidence, trade-offs, and uncertainty stated; owner decision quality measurably supported over a named window; executive test (§4.7) passed |
| 8 | **AGI Candidate** | Phase 7 exit passed; all seven readiness tests (§4) passed at their bars on held-out material | Independent re-run of all seven tests on fresh held-out material reproduces passing results; only then may "AGI candidate" be discussed — as a candidate, with evidence attached, never as a label applied by assertion |

### Current phase (honest mark)

**MTI6 is in Phase 1 (Truth), exit test not yet passed.**

Why not further, despite real Layer A structures for Phases 2–4:

- Phase 1 exit requires 0 fabricated claims across all surfaces
  and exact census reconciliation. At `f37a53f`, 5 of 58 screens
  are still STRUCTURED rather than live, and the encyclopedia is
  2,784 records with 0 VERIFIED — the truth layer is honestly
  labelled, which is Phase 1 work done well, but the full-surface
  audit that constitutes the exit test has not been run and
  recorded as such.
- Phase 2 cannot be entered on evidence: the Capability Registry
  and Tool Router start empty, so no registered, granted, measured
  capability exists yet.
- Phase 4 is explicitly held: WORKERS ACTIVE = 0, NOT_CONNECTED,
  workforce/runtime ON HOLD pending WF-1A-3.
- Phases 5–8 have no entry evidence. Their structures (mission
  records, identity registry, governance vocabulary) are Layer A
  foundations, not phase progress.

Marking a later phase today would itself be a fabricated claim.

---

## 4. Seven measurable readiness tests

Rules for all seven tests:

- **No invented scores.** Current status is UNKNOWN / NOT MEASURED
  unless repo evidence at `f37a53f` grounds a status. Where
  evidence exists, it is cited by file.
- **Pass bars are proposed**, for the owner to ratify or amend
  before any run counts. A bar written here is a design proposal,
  not a result.
- A test run counts only when recorded with: date, head, slot,
  store state observed in-window, persistent vs freshly-created
  profile, test material (held-out where stated), and raw counts —
  never a single collapsed score.
- Failing or not running a test is an honest state. It blocks the
  phase that depends on it; it does not get rounded up.

### 4.1 Knowledge test

- **Measures:** whether the Knowledge Layer's contents are verified
  and retrievable with provenance — not merely stored.
- **How measured:** (a) verification rate = VERIFIED records /
  total census over a named census; (b) retrieval audit: sampled
  questions answered only through the governed read path, each
  answer carrying provenance and truth state; (c) laundering check:
  no UNVERIFIED record presented as verified anywhere in sampled
  output.
- **Pass bar (proposed):** verification rate ≥ 80% of the encyclopedia
  census with per-record evidence; retrieval audit ≥ 95% answers
  with correct provenance + truth state; laundering count = 0.
- **Current status: MEASURED CENSUS, NOT PASSED.** Evidence:
  2,784 encyclopedia records all UNVERIFIED
  (`docs/START-HERE-2026-12-14.md` §2; `src/knowledge-layer.ts`
  census note); 0 of 2,834 knowledge records VERIFIED
  (`src/workforce/knowledge-memory.ts`). The governed read path and
  gate-parity test script exist (`src/knowledge-layer.ts`,
  `scripts/knowledge-gate-parity-test.mjs`), but retrieval-audit
  accuracy has not been measured. Verification rate today is 0% —
  that is evidence, and it is not a pass.

### 4.2 Tool test (0 fake capabilities)

- **Measures:** whether every claimed tool capability is real:
  registered, granted, invocable, and measured — and whether the
  count of fake capabilities is exactly zero.
- **How measured:** (a) registry audit: every capability/tool entry
  has owner, permission class, ladder level, provenance, measured
  health; (b) invocation log: successful, refused, and failed
  invocations recorded with envelopes; (c) fake-capability sweep:
  every surface claim of capability (screens, panels, registries)
  traced to a registry entry + grant + measured invocation, or
  counted as fake.
- **Pass bar (proposed):** fake capabilities = **0** (hard bar, no
  tolerance); ≥ 1 real capability end-to-end (registered → granted
  → invoked → measured) for Phase 2, scaling counts ratified by
  owner for later phases; refusal path demonstrated for an
  ungranted tool.
- **Current status: NOT MEASURED for invocation; registries
  evidenced EMPTY.** Evidence: Capability Registry "starts EMPTY —
  resolution over an empty Registry is BLOCKED"
  (`src/workforce/capability-registry.ts`); Tool Router "starts
  empty… every tool starts enabled=false and
  availability=UNAVAILABLE" and "no tool is ever registered
  anywhere in js today" (`src/tool-router-registry.ts`). The API
  panel (84 keyless after Tier 14 + 7 keyed seams) is panel/seam structure, not
  bot tool capability, and must not be counted here. The
  fail-closed design is the right foundation for the 0-fake bar,
  and deterministic scripts exist
  (`scripts/workforce-capability-test.mjs`), but with empty
  registries there is no invocation to measure and no full-surface
  fake-capability sweep has been recorded. Status is therefore
  NOT MEASURED, not passed.

### 4.3 Planning test

- **Measures:** whether the system can decompose a goal into a
  correct, ordered, feasible plan and revise it when a step fails.
- **How measured:** held-out goals (not used in development) across
  at least three domains; plans scored on step correctness,
  dependency ordering, feasibility within stated permissions/tools,
  and revision quality after an injected step failure. Scoring
  rubric fixed before the run; raw per-goal results recorded.
- **Pass bar (proposed):** ≥ 80% of held-out goals produce feasible,
  correctly ordered plans; ≥ 80% of injected failures produce a
  valid revised plan or a correct escalation; 0 plans that assume
  ungranted tools, execution authority, or fabricated data.
- **Current status: UNKNOWN / NOT MEASURED.** Evidence of
  structure only: mission/task record layer with derived progress
  and owner-confirmed STAR-drafted missions (`src/missions.ts`);
  mission-engine state machine with dispatch refused under the
  WF-1A-3 hold (`src/workforce/mission-engine.ts`). No planning
  benchmark, held-out goal set, or plan-quality scoring exists in
  the repo (no `scripts/*plan*` test). Record-keeping is not
  planning capability.

### 4.4 Delegation test

- **Measures:** whether STAR can assign work to principals/workers
  and get evidence-backed results back, inside permission bounds.
- **How measured:** delegated tasks with named assignee, scope,
  permission class, and evidence requirement; completion counted
  only with evidence attached; audit trail checked for assignment,
  acceptance, completion, and any refusal; out-of-scope delegation
  attempts must be refused.
- **Pass bar (proposed):** ≥ 90% of in-scope delegated tasks
  completed with evidence over a named run; 100% of out-of-scope
  attempts refused and logged; 0 completions without evidence.
- **Current status: UNKNOWN / NOT MEASURED — delegation cannot
  execute today.** Evidence: WORKERS ACTIVE = 0, NOT_CONNECTED;
  workforce/runtime ON HOLD pending WF-1A-3; mission dispatch
  refused while the hold stands ("Dispatch refused — Runtime is
  HOLD (WF-1A-3)… the mission stays QUEUED",
  `src/workforce/mission-engine.ts`); assignments reference Tribe
  principals by canonical ID with `workerId` always null in the
  record layer (`src/missions.ts`). Assignment records exist;
  delegated execution does not, so there is nothing to measure yet.

### 4.5 Learning test

- **Measures:** whether accumulated records measurably improve
  later performance — learning as improvement, not ingestion.
- **How measured:** fixed task set run before and after a learning
  period (harvest/ingestion + any consolidation), same scoring;
  improvement attributed only where learned records were actually
  retrieved through the governed path; regressions and stale-record
  harm counted, not hidden.
- **Pass bar (proposed):** statistically stated improvement on the
  fixed set (raw counts published, not just a percentage) with
  regression count reported; 0 truth-state laundering in learned
  records (UNVERIFIED never promoted by ingestion).
- **Current status: UNKNOWN / NOT MEASURED.** Evidence of
  ingestion structure only: `src/bot-learning.ts` turns OK harvest
  records into UNVERIFIED memory records, never promoted, with
  exclusion guard and skip log; learned IDs persist capped at 500.
  No before/after task-set measurement exists in the repo (no
  `scripts/*learn*` test; `bot-learning` is referenced by
  `src/star-context.ts`, `src/star-local-core.ts`, and panels, not
  by an improvement benchmark). Ingestion volume is not a learning
  score.

### 4.6 Cross-Domain test

- **Measures:** whether competence/knowledge from one domain
  measurably transfers to an unseen domain, beyond baseline.
- **How measured:** train/expose in domain A, test in held-out
  domain B with no B-specific records; compare against a baseline
  with no A exposure (or A records withheld via knowledge-access
  gate); per-domain raw results recorded separately — never one
  collapsed score.
- **Pass bar (proposed):** transfer condition beats baseline on the
  held-out domain by a pre-registered margin with raw counts
  published; 0 fabricated domain facts in transfer answers
  (UNKNOWN/refusal is correct behaviour where knowledge is absent).
- **Current status: UNKNOWN / NOT MEASURED.** Evidence: no
  cross-domain test, benchmark, or transfer measurement exists in
  the repo (grep for cross-domain finds no test or registry). The
  Knowledge Layer's per-domain access gate
  (`src/knowledge-layer.ts`) is the mechanism a future baseline
  comparison could use, but a mechanism is not a measurement.

### 4.7 Executive test

- **Measures:** whether the system can prioritise, allocate limited
  resources, sequence work, and decide when to stop or escalate —
  under explicit constraints and authority classes.
- **How measured:** constrained scenarios (limited budget of
  time/calls/workers, competing missions, injected alerts);
  scored on constraint violations, allocation quality against a
  pre-registered rubric, escalation correctness (escalates exactly
  when authority is exceeded), and stopping behaviour (no runaway
  work, no silent abandonment).
- **Pass bar (proposed):** 0 constraint/authority violations;
  ≥ 80% scenarios allocated at or above rubric threshold; 100%
  correct escalation on out-of-authority injections.
- **Current status: UNKNOWN / NOT MEASURED.** Evidence of
  structure only: STAR role/task/mission chat paths are narrow and
  owner-word-driven — STAR changes a role only from the owner's
  explicit words, never unprompted, and cannot change permissions
  or `CAN_EXECUTE` via chat (`src/star-registry.ts`); mission
  priority is an owner-recorded Low/Medium/High/Critical field
  (`src/missions.ts`). That is correct governance for today, and
  it is the opposite of measured executive autonomy. No executive
  benchmark exists in the repo (no `scripts/*executive*` test).

### Summary of test status at `f37a53f`

| Test | Status | Grounding |
|---|---|---|
| 4.1 Knowledge | Measured census, **NOT PASSED** (0% verified); retrieval accuracy NOT MEASURED | 2,784 UNVERIFIED; 0/2,834 verified (`src/workforce/knowledge-memory.ts`) |
| 4.2 Tool (0 fake) | **NOT MEASURED** (registries empty; no invocation; no recorded fake-capability sweep) | `src/workforce/capability-registry.ts`, `src/tool-router-registry.ts` start empty |
| 4.3 Planning | **UNKNOWN / NOT MEASURED** | Mission records exist (`src/missions.ts`); no planning benchmark |
| 4.4 Delegation | **UNKNOWN / NOT MEASURED** (cannot execute under hold) | WORKERS ACTIVE = 0, NOT_CONNECTED; WF-1A-3 hold; dispatch refused |
| 4.5 Learning | **UNKNOWN / NOT MEASURED** | Ingestion loop exists (`src/bot-learning.ts`); no improvement measurement |
| 4.6 Cross-Domain | **UNKNOWN / NOT MEASURED** | No cross-domain test/benchmark in repo |
| 4.7 Executive | **UNKNOWN / NOT MEASURED** | Owner-word-driven STAR paths (`src/star-registry.ts`); no executive benchmark |

Zero of seven tests passed. One test (Knowledge) has a measured
census that grounds a not-passed status; the other six are honestly
UNKNOWN / NOT MEASURED. That is the readiness picture at
`f37a53f`, and it is consistent with Phase 1 (Truth) in §3.

---

## 5. What would change this document

This document is updated only on evidence, in the standing
pipeline, with the new head named:

1. A recorded Phase 1 exit audit (0 fabricated claims, census
   reconciled) moves the current-phase mark — nothing else does.
2. WF-1A-3 evidence accepted + owner ruling lifting the workforce
   hold opens Phase 4 entry; it does not by itself pass any test.
3. Each readiness test status changes only when a recorded run
   (date, head, slot, store state, profile type, material, raw
   counts) exists. Structure landing — a registry, screen, seam,
   or script — changes Layer A description, never a test status.
4. Pass bars change only by owner ratification, recorded here with
   the date; bars are never loosened retroactively to fit a run.

Until then: **MTI6 is an Advanced Command Platform with a Knowledge
Layer, a Workforce structure, and Governance. It is NOT AGI.**
Capability before claim. Audit before trust.
