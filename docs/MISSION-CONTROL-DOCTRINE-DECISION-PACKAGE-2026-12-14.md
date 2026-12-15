# Mission Control Full Seam Swap — Owner Decision Package

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

Date: 2026-12-14 · Lane: mc-doctrine · Base: development `f37a53f`
Status: **PAPER ONLY — no code changed, no ruling assumed.**
Every divergence below waits for the owner's own-word ruling before
any build touches it. Recommendations are marked as recommendations;
none is in effect until ruled.

## Why this package exists

Mission Control was built in four tracks on 2026-12-13 (integration `0459b47`: A contract, B UI, C Property Discovery/Roam, D doctrine+mobile; this package covers A/B plus D vocabulary, C out of scope):

- **Track A (contract):** `packages/knowledge-data/src/mission-control.ts`
  (1,030 lines) — the single-home engine. Web shim
  `src/mission-control.ts` (2 lines) re-exports it; Expo mobile is
  meant to import the same file.
- **Track B (UI):** `src/mission-control-data.ts` (196 lines) +
  `src/worlds/MissionControlPanel.tsx` (208 lines) — the Goals &
  Milestones + Sovereign Campus surface.

On 2026-12-14 (commit `0522f92`) a **partial swap** single-sourced
four things from Track A into Track B: `CANONICAL_TRIBE`,
`CAMPUS_TRIGGER_USD`, `COUNTS_LINE` (from `CRYPTO_COUNTS_PRESERVED`),
and `campusUnlocked` (delegating to `evaluateSovereignCampusTrigger`).

The rest could not be swapped mechanically, because the two tracks
disagree on doctrine, not just names. The seam note at the top of
`src/mission-control-data.ts` records five divergences; the UI test
that pins Track B's surface is the sixth. This package turns each
into a decision the owner can rule on in one pass.

**A third vocabulary also exists.** `docs/MISSION-CONTROL.md`
(Master Spec V2 doctrine, 2026-12-13) and
`mobile/src/data/missionControl.ts` (203 lines) use their own status
and category sets (nine statuses incl. `DREAM`, `WAITING_ON_DANIEL`,
`PREPARED`, `PARKED`; eight categories incl. `WEALTH`,
`LAND_PROPERTY`, `SOVEREIGN_CAMPUS`). Any ruling below should say
whether the doctrine/mobile set is (a) display language over the
contract, (b) the canonical set the contract must adopt, or (c)
retired. Divergence 1 and 2 flag where this matters.

## What does NOT change under any ruling

- UNKNOWN is never zero; no 0–100 scores; no fake wealth, progress,
  property, or earnings.
- Bots prepare; the owner approves, signs, and completes. No bot
  completes a mission. Execution stays DISABLED.
- The $3,000,000 Sovereign Campus trigger unlocks only on sourced,
  recorded, VERIFIED wealth at or above the threshold.
- Counts preserved exactly: 53/58 live + 5 structured, modes 31,
  bots 58/58. Mission Control adds no canonical-60 activity and no
  Crypto-58 workspace.
- IndexedDB stays v3; this swap adds no store and no migration.
- STAR above the 12 Tribe principals; Angels a separate registry,
  never assigned as Tribe.

---

## Divergence 1 — Status vocabulary

**Track A (canonical ten):** `LOCKED, AVAILABLE, RESEARCHING,
PLANNING, READY, ACTIVE, WAITING, BLOCKED, COMPLETED, ARCHIVED`,
with a transition table (`MISSION_TRANSITIONS`), legacy aliases
(`NOT_STARTED→AVAILABLE`, `IN_PROGRESS→ACTIVE`), and completion
gated on all requirements met + recorded owner approval.
**Track B (UI five):** `LOCKED, PLANNED, ACTIVE, BLOCKED, COMPLETE`.
No aliases exist for `PLANNED` or `COMPLETE`.
**Doctrine/mobile (nine):** `DREAM, RESEARCHING, PLANNED, ACTIVE,
BLOCKED, WAITING_ON_DANIEL, PREPARED, COMPLETED, PARKED`, each with
a who-may-set-it rule (`COMPLETED/ACTIVE/PARKED` owner-only).

The disagreement is semantic: B's `PLANNED` ("plan exists, not yet
active") sits between A's `PLANNING` (plan being made) and `READY`
(plan approved, awaiting activation). B's `COMPLETE` is a display
state; A's `COMPLETED` is a gated transition. Doctrine's `DREAM`,
`WAITING_ON_DANIEL`, `PREPARED`, `PARKED` have no A counterpart at
all — `WAITING` is closest to `WAITING_ON_DANIEL` but does not say
whose move it is, and `PREPARED` is the terminal bot state used
across MTI6 pipelines.

### Options

- **1A — A wins, B remaps.** `PLANNED→READY` (or `PLANNING`, owner
  picks), `COMPLETE→COMPLETED`. Doctrine nine become display labels
  mapped onto A (`DREAM→LOCKED`/`AVAILABLE`, `PREPARED→READY`,
  `WAITING_ON_DANIEL→WAITING`, `PARKED→ARCHIVED` — each mapping
  owner-confirmed). One vocabulary everywhere.
- **1B — Doctrine wins, A extends.** A adopts the nine doctrine
  statuses (plus `LOCKED`/`ARCHIVED` if kept), transition table and
  who-may-set rules rewritten to match `docs/MISSION-CONTROL.md` §3.
  B remaps `COMPLETE→COMPLETED`; `PLANNED` already matches.
- **1C — Aliases only.** Keep A canonical; add `PLANNED` and
  `COMPLETE` (and optionally the doctrine terms) to
  `MISSION_STATUS_ALIASES`. Cheapest; leaves two vocabularies alive
  in code and docs indefinitely.

### Recommendation

**1A with owner-confirmed display mappings**, because A's transition
table + completion gate is the only enforced lifecycle in code, and
one vocabulary is standing MTI6 law. But if the owner reads
`DREAM / WAITING_ON_DANIEL / PREPARED / PARKED` as the real language
of his Life OS, 1B is the honest choice and the contract should
follow the doctrine, not the reverse. This is the one divergence
where the recommendation is genuinely the owner's call on feel, not
just engineering.

### Blast radius

- 1A: `src/mission-control-data.ts` (type + 8 seeded goals),
  `MissionControlPanel.tsx` (status rendering), UI test pins,
  mobile data file if display mappings are adopted there.
  Track A untouched.
- 1B: Track A status union, transitions, aliases, validation,
  `sovereignCampusMission`, every consumer of `MissionStatus`,
  doctrine/mobile already aligned, B one rename. Largest radius.
- 1C: Track A alias table only (+ tests). Smallest; debt remains.

### Exact code change each ruling unlocks

- 1A: replace B's `MissionStatus` type with the contract type via
  the shim; remap the 8 `MISSION_GOALS` statuses; delete B's local
  type; panel renders contract statuses (display-label map if ruled).
- 1B: rewrite `MISSION_STATUSES`/`MISSION_TRANSITIONS` in Track A;
  B and mobile converge on it; doctrine doc §3 becomes the spec of
  record for the union.
- 1C: two-to-six lines in `MISSION_STATUS_ALIASES` + normalize tests;
  full swap of the type still blocked (B type ≠ A type).

---

## Divergence 2 — Category vocabulary

**Track A (canonical 20):** Financial, Property, Land, Home,
Business, Manufacturing, Robotics, Vehicles, Agriculture,
Aquaculture, Livestock, Technology, Infrastructure, Family, Health,
Security, Knowledge, Lifestyle, Adventure, Dream Projects.
**Track B (8 display strings):** Wealth, Sovereign Campus,
Manufacturing, Food & Fish, Robotics, Vehicles, Platform, Knowledge.
**Doctrine/mobile (8):** `WEALTH, LAND_PROPERTY, SOVEREIGN_CAMPUS,
MOBILITY, EQUIPMENT, MANUFACTURING, DISCOVERY, LIFE_OS`.

Exact matches B↔A: Manufacturing, Robotics, Vehicles, Knowledge.
No exact counterpart: Wealth (→Financial?), Sovereign Campus
(→Dream Projects? Land? Property?), Food & Fish (→Agriculture +
Aquaculture — one B category, two A categories), Platform
(→Technology?). Doctrine's `MOBILITY/EQUIPMENT/DISCOVERY/LIFE_OS`
likewise have no A home.

### Options

- **2A — A canonical-20 wins; B categories map onto it** with a
  recorded mapping table (Wealth→Financial, Sovereign
  Campus→Dream Projects, Food & Fish→Aquaculture, Platform→
  Technology — owner confirms each). Display labels may keep B
  wording over A values.
- **2B — Extend canonical set.** Add the missing life categories
  (e.g. Sovereign Campus, Platform, Food & Fish) to
  `GOAL_CATEGORIES`, making it canonical-23 (or adopt doctrine's
  eight as a second axis: Life-OS area vs goal category).
- **2C — Two-axis model.** A category = what kind of goal; doctrine
  category = which Life-OS area. Both stored; neither renamed.
  Most expressive, most code.

### Recommendation

**2A**, with B's words kept as display labels where the owner likes
them. The canonical-20 already covers the territory; a second
category system is exactly the fragmentation MTI6 law warns against.
Food & Fish is the one mapping that loses information
(Agriculture vs Aquaculture) — if that split matters, rule 2B for
that single addition.

### Blast radius

- 2A: B data file (type + 8 goals), panel category rendering, UI
  test. Track A untouched. Mobile/doctrine categories become
  display-only or mapped.
- 2B: Track A union + validation error string
  (`category-not-canonical-20` renamed), category tests, docs.
- 2C: Track A record shape (new field), B, mobile, panel, tests —
  overlaps Divergence 3.

### Exact code change each ruling unlocks

- 2A: delete B's `MissionCategory`; goals carry `GoalCategory` +
  optional display label; panel groups by contract category.
- 2B: extend `GOAL_CATEGORIES`; B type becomes the contract type.
- 2C: add `lifeOsArea` to `Mission`/`MissionInput`/validation;
  B and mobile populate it.

---

## Divergence 3 — Record shape (9 fields vs 27) and UNASSIGNED

**Track B `MissionGoal` (9 fields):** id, title, category, status,
tasksRecorded, tasksComplete, unlockCondition, assignedTo,
provenance. `assignedTo` may be `'UNASSIGNED'` — 7 of the 8 seeded
goals are.
**Track A `Mission` (28 fields):** id, name, purpose, priority,
category, status, owner, assignedBot, assignmentRole, budget,
budgetProvenance, estimatedCost, progress, dependencies, documents,
research, notes, mapLocations, photos, links, relatedProjects,
opportunities, warnings, completionRequirements, provenance,
truthState, state, execution. `assignedBot` must be STAR or a
canonical Tribe principal — never UNASSIGNED, never an Angel.
`owner` is hard-coded `'Daniel'` in the contract today.

Swapping B onto A means every seeded goal needs 19 more fields (validator defaults fill most)
(mostly honest empties: UNKNOWN budget, UNKNOWN cost range, empty
ref lists, `truthState: 'UNVERIFIED'`) and an assignment decision
for the 7 UNASSIGNED goals.

### Options

- **3A — Full A shape; UNASSIGNED becomes STAR-held.** Seeded goals
  convert via `validateMission`; unassigned goals sit with STAR
  (assignmentRole recorded as e.g. 'Operations') until the owner
  assigns a principal. No fake assignment to a Tribe member.
- **3B — A learns UNASSIGNED.** `assignedBot: MissionBot |
  'UNASSIGNED'` in the contract, validation and boards handle it.
  Honest, but weakens the "every mission has a named bot" invariant
  Track A was built on.
- **3C — B stays a view model.** Keep `MissionGoal` as the panel's
  projection; write an adapter `Mission → MissionGoal`. Swap is
  then one-directional and the panel never edits contract records.

### Recommendation

**3A.** STAR holding unassigned missions matches STAR's coordinating
role, keeps the invariant, and the empty-field conversion is
mechanical once ruled. 3C is the fallback if the owner wants the
panel to stay a read-only board for now.

### Blast radius

- 3A: B data file rewritten as contract records (or generated via
  `validateMission`), panel field access (title→name,
  unlockCondition→completionRequirements/provenance), UI test.
  Track A untouched.
- 3B: Track A type + validation + every `assignedBot` consumer
  (boards, STAR summary, tests).
- 3C: new adapter in B data file; panel unchanged; contract
  unchanged; two shapes persist by design.

### Exact code change each ruling unlocks

- 3A: `MISSION_GOALS: Mission[]` built through `validateMission`;
  delete `MissionGoal`; panel reads `Mission` fields.
- 3B: widen `assignedBot` in Track A; B goals convert as in 3A but
  keep UNASSIGNED.
- 3C: `toMissionGoal(m: Mission): MissionGoal` adapter; seeded
  goals authored as `Mission` and projected.

---

## Divergence 4 — Wealth model and truthState

**Track B:** `MissionControlSnapshot` — six `RecordedMoney` fields
(netWorth, liquidCapital, platformValue, monthlyIncome,
passiveIncome, verifiedWealthForCampus), each
`{amountUsd, source, recordedAt} | null`. No truthState: a recorded
number is implicitly trusted.
**Track A:** `WealthRecord` — amountUsd (`number | 'UNKNOWN'`),
source, provenance, recordedAt, truthState
(`VERIFIED | UNVERIFIED | UNKNOWN`). Trigger states:
`LOCKED_UNKNOWN / LOCKED_UNVERIFIED / LOCKED_BELOW_THRESHOLD /
UNLOCKED`.

Today's adapter asserts `truthState: 'VERIFIED'` for B's
`verifiedWealthForCampus` field because the field name carries that
claim and `RecordedMoney` cannot express UNVERIFIED. That assertion
is the weakest honesty point in the seam: an UNVERIFIED wealth
figure entered into B would be treated as verified by the trigger.
Nothing is recorded today (all six fields null), so no live risk —
but the shape invites the exact Anti-Fake-Win failure the trigger
exists to prevent.

### Options

- **4A — Store WealthRecord directly.** Snapshot fields become
  `WealthRecord` (or `WealthRecord | null`); adapter assertion
  deleted; UNVERIFIED wealth can exist and stays locked.
- **4B — Add truthState to RecordedMoney.** Minimal shape change;
  B keeps its snapshot, gains the honesty axis; adapter passes the
  recorded truthState through instead of asserting.
- **4C — Keep assertion, rename field.** Document that entering a
  value in `verifiedWealthForCampus` is itself the verification act.
  No code safety; relies on discipline.

### Recommendation

**4A** (4B acceptable if the owner wants the smaller diff). This is
the one divergence where the current state is not merely untidy but
a latent honesty hole, and it should be ruled first if the owner
rules only one.

### Blast radius

- 4A: B snapshot type + `EMPTY_SNAPSHOT` + `campusUnlocked`
  signature, panel wealth rendering, UI test snapshot checks.
- 4B: B type + adapter + panel + test; smaller.
- 4C: comment/docs only; hole remains by ruling.

### Exact code change each ruling unlocks

- 4A: `verifiedWealthForCampus: WealthRecord | null`;
  `campusUnlocked` becomes a direct
  `evaluateSovereignCampusTrigger` call; other five fields gain
  truthState rendering (UNVERIFIED labelled, never green).
- 4B: `RecordedMoney` gains `truthState`; adapter forwards it.
- 4C: none (recorded as ruled-accepted risk).

---

## Divergence 5 — Progress: percent vs qualitative band

**Track B:** `missionProgressPercent` — percent from recorded tasks
only (`tasksComplete / tasksRecorded`), null = UNKNOWN, label
"25% of recorded tasks". Never invented; today all UNKNOWN.
**Track A:** `ProgressBand` — UNKNOWN / NOT_STARTED / EARLY /
UNDERWAY / HALFWAY / NEAR_COMPLETE / COMPLETE, derived from
completion-requirement counts, "measured counts, never a
percentage". Doctrine §2 agrees: "never a percentage invented by a
bot; unmeasured progress is UNKNOWN."
**Standing law:** no 0–100 scores. A task-completion percent is a
measured ratio, not a score — but it renders as a number that looks
like one, and the two tracks currently teach opposite rules.

### Options

- **5A — Band wins.** B drops percent; progress renders as
  `ProgressBand` + measured counts ("3 of 12 requirements met").
  Doctrine and contract aligned; panel loses the % figure.
- **5B — Percent wins where measured.** Contract gains an optional
  measured percent alongside the band, only from recorded counts,
  labelled "of recorded tasks/requirements", UNKNOWN otherwise.
  Doctrine §2 amended by ruling.
- **5C — Both, band primary.** Band is the headline everywhere;
  percent shown only inside detail/pop-up with its counts. Needs
  5B's contract change plus display rule.

### Recommendation

**5A**, for one-vocabulary consistency with the no-scores law and
the doctrine as written. The counts themselves ("3 of 12") carry the
same information without a percent. If the owner likes seeing the
percent on his board, 5C keeps it honest and subordinate — his
board, his call.

### Blast radius

- 5A: B progress functions deleted, panel progress rendering, UI
  test two progress checks rewritten. Track A untouched.
- 5B/5C: Track A `MissionProgress` + `progressFromRequirements`,
  B functions, panel, doctrine doc, tests on both sides.

### Exact code change each ruling unlocks

- 5A: panel uses `progressFromRequirements`; `tasksRecorded/
  tasksComplete` fields retire with Divergence 3 conversion.
- 5B: `MissionProgress` gains `percent: number | null` (measured
  only); B percent function delegates to it.
- 5C: 5B + panel display rule (band headline, percent in detail).

---

## Divergence 6 — UI test migration

`scripts/mission-control-ui-test.mjs` — 26 checks pinning Track B's
surface: 14 header fields, all-null snapshot, campus lock/unlock at
$3M, Florida/Texas places, 12 land requirements, 9 campus phases,
15-item overlay, motor tree, equipment program, progress UNKNOWN +
percent-from-tasks, no faked COMPLETE/ACTIVE, Tribe 12, counts line,
mount point, full-screen environment, no-$0-fake-wealth, 44px targets (no 360px check exists — rendered gate required post-swap), STAR he/him, no green/red, violet accent,
seam note present, no property claims.

A full swap changes the surface several checks pin (snapshot shape,
progress functions, status/category values, the seam note itself).
The test must migrate **in the same change** as the swap, or the
suite goes red for the wrong reason / green for the wrong reason.

### Options

- **6A — Migrate in place.** Same file, checks rewritten to pin the
  contract-backed surface; check count preserved or grown, never
  silently shrunk; each removed check named in the commit.
- **6B — Split.** Contract-surface checks move to
  `mission-control-test.mjs`; UI file keeps render/mount/colour
  checks only.
- **6C — Freeze B test, add swap test.** Old file pinned to legacy
  module until B module deleted; new file pins swapped surface.
  Only sensible during a staged swap.

### Recommendation

**6A**, with 6B's split if the file grows past readability. The
non-negotiable part is same-change migration with no silent check
loss — whichever option, the build report lists check counts
before/after.

### Blast radius

Test file(s) only, but it gates every other divergence: no swap
commit is verifiable until its checks describe the new surface.

### Exact code change each ruling unlocks

- 6A: rewrite pinned checks per Divergences 1–5 rulings; seam-note
  check replaced by a full-swap note check.
- 6B: move data checks to contract test; UI test keeps panel checks.
- 6C: new `mission-control-swap-test.mjs`; legacy file deleted with
  legacy module in the final stage.

---

## Ruling sheet (owner marks one per row)

| # | Divergence | Options | Recommendation |
|---|-----------|---------|----------------|
| 1 | Status vocabulary | 1A A-wins remap · 1B doctrine-wins extend · 1C aliases only | 1A (owner's feel call; 1B honest alternative) |
| 2 | Category vocabulary | 2A canonical-20 map · 2B extend set · 2C two-axis | 2A |
| 3 | Record shape / UNASSIGNED | 3A full shape, STAR-held · 3B A learns UNASSIGNED · 3C view-model adapter | 3A |
| 4 | Wealth truthState | 4A store WealthRecord · 4B add truthState · 4C keep assertion | 4A — rule first |
| 5 | Progress percent vs band | 5A band · 5B percent · 5C band headline + percent detail | 5A (5C if owner wants %) |
| 6 | UI test migration | 6A in place · 6B split · 6C staged | 6A |

Also to rule, folded into 1/2: doctrine/mobile vocabulary is
(a) display language over the contract, (b) canonical, or
(c) retired.

## Suggested build sequence once ruled

1. Divergence 4 (wealth truthState) — closes the honesty hole first,
   independent of the rest.
2. Divergences 1+2+3 together — one conversion of B's data module
   onto the contract (status, category, shape are the same edit).
3. Divergence 5 — progress rendering follows the converted shape.
4. Divergence 6 — test migration in the same commit as each stage;
   final stage deletes B's local types and the seam note, replaced
   by a full-swap note.
5. Mobile: `mobile/src/data/missionControl.ts` converges per the
   doctrine-vocabulary ruling (import contract or display-map).
6. Verify each stage: tsc, build, route smoke, mission-control
   tests (contract + doctrine + UI), 360px gate. Push to
   development only, owner approval card, preview gate. No save
   until the 20% usage rule fires or the owner says otherwise.

## Evidence index (read for this package, 2026-12-14)

- `src/mission-control-data.ts` — seam note (5 divergences), B types,
  8 seeded goals, snapshot, progress functions, adapter assertion.
- `packages/knowledge-data/src/mission-control.ts` — statuses,
  transitions, aliases, canonical-20, `Mission` 28 fields,
  `ProgressBand`, `WealthRecord`, trigger evaluation.
- `docs/MISSION-CONTROL.md` — doctrine nine statuses, eight
  categories, progress and completion law (§2–§4, §6, §14).
- `mobile/src/data/missionControl.ts` — doctrine vocabulary in code.
- `scripts/mission-control-ui-test.mjs` — 26 checks pinning B.
- Commit `0522f92` — partial swap (four single-sourced items).
- Consumers of B module: `src/worlds/MissionControlPanel.tsx` and
  the UI test only — blast radius is contained.

---

## Appendix — worker fan-out findings (2026-12-14, six read-only slices)

### A1. Claim audit corrections (applied above)
Mission is **28 fields** (seam note's "27" is the source error; fix
there in the swap change). **7 of 8** seeded goals UNASSIGNED.
UI test has **no 360px check** (44px only) — rendered gate required
post-swap. Also: `validateMission` accepts direct `COMPLETED`
creation without the approval check `canTransitionMission`
enforces (creation-path hole, either ruling should close it); the
wealth adapter also fabricates `provenance = source`; Track A has
live consumers beyond the panel (`earnings-ventures.ts`,
`earnings-discovery-seams.ts`) — blast radius under 1B/2B/3B/5B
includes them.

### A2. Three-way mapping verdicts
Zero statuses identical across A/B/doctrine in label + meaning +
authority. Label-exact: A∩B = LOCKED/ACTIVE/BLOCKED; A∩D =
RESEARCHING/ACTIVE/BLOCKED/COMPLETED; B∩D = PLANNED/ACTIVE/BLOCKED.
`ACTIVE` diverges on who-may-set (doctrine owner-only; A no actor
gate), `BLOCKED` on named-blocker evidence. Categories: only
Manufacturing exact across all three. Information-destroying
collapses: LAND_PROPERTY→Property+Land, Food & Fish→
Agriculture+Aquaculture, LIFE_OS→Family/Home/Health/Lifestyle.
EQUIPMENT/DISCOVERY are axis mismatches (category in doctrine,
record type / activity in A), not renames. Mobile status-owner map
silently drops three doctrine approval steps (DREAM acceptance,
PLANNED plan approval, RESEARCHING assignment).

### A3. Test inventory
Core: UI test 26 checks (only file forced under recommended
rulings, ~6 checks; no category assertion), contract test 28
(anchor, zero forced), doctrine test 24 static / 61 runtime
(forced exactly where contract test is not). Adjacent:
earnings-ventures 2 panel-mount checks. Motor-tree/equipment
`PLANNED` states are not mission statuses — must not be swept by a
Divergence-1 rename.

### A4. Panel consumer audit
Panel consumes 13 values + 1 type; snapshot fields other than
verifiedWealthForCampus never read; wealth renders hard-coded
UNKNOWN regardless of snapshot (4A-full is the expensive honest
form: header mapping + dynamic trigger state). STATUS_ORDER must
list all ten contract statuses or unlisted missions silently vanish.
Net panel diff under recommended rulings ≈ a dozen lines
(15–16, 36, 106–108, 120, 122, 124–126); mount untouched.

### A5. Seeded-goal conversion dry run
No goal converts losslessly: `unlockCondition` has no A field
(notes-park vs structured requirements is an owner ruling; one
unmet requirement flips progress UNKNOWN→NOT_STARTED), `priority`
has no UNKNOWN (validator silently defaults MEDIUM — fabricated
unless owner assigns bands), `assignmentRole` defaults 'Research',
STAR-held erases UNASSIGNED distinction, PLANNED→READY is a
semantic upgrade (motor-tree contradictory: READY + unmet unlock).
Owner input needed: food-fish split-or-primary, workshop/motor
READY-vs-PLANNING, campus Dream Projects vs Land/Home.

### A6. Mobile convergence
Plumbing solved: mobile already imports 38 knowledge-data modules
by relative path, Metro watchFolders set, contract already in
bundle transitively via EarningsVenturesPanel — zero config to
import directly. Blocker is vocabulary: same-named constants with
different values (MISSION_STATUSES 9 vs 10, EQUIPMENT_STATES 8 vs
10), mobile-only content with no contract home, stale header
premise. Recommended: display-map facade over contract with
totality checks — cheap now (no mobile records), a data migration
later. Stay-doctrine viable only as deliberate wait-for-ruling.
