# Recall Scope Q3–Q5 Decision Packet — 2026-12-15

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

**Status: DECISION PACKET ONLY. No ruling is made in this document.**
Recommendations are labelled RECOMMENDATION and are not decisions.
Nothing here authorizes a build. Each ruling, when the owner makes it,
is implemented afterwards through the standing pipeline
(Idea → Spec → Review → Build → Local Verification → Owner Review →
Push → Preview Verification → Gates → Freeze).

Base verified for this packet: development `e557854`
(main `f785c45` untouched). Counts at base: DEX58 56/58+2,
API panel 72+7, screens 25, modes 31, bots 58/58, Angels 7,
encyclopedia 2,784 UNVERIFIED. IndexedDB v3, CAN_EXECUTE=false.

Owner queue order (his order, Dec 5–6 walk-through):
Recall Q3 → Q4 → Q5 → Phase B approval → Comet → Sky → E-Mode →
watchlist. This packet refreshes Q3–Q5 with current code evidence
and re-states Comet / Sky / E-Mode / watchlist unchanged in
substance. Phase B remains dormant (no official shutdown date or
actual service failure); it is not re-opened here.

## 1. Already ruled — the floor Q3–Q5 stand on

Source: MTI6-Recall-Scope-Decision-Paper-2026-12-04.md, Rulings
addendum; governance record Dec 5, 2026.

- **Q1 RULED (a) Own records only** (Dec 5 ~02:09 EST): owner all
  records; STAR all records permitted by the Knowledge Layer;
  principal own records only; worker own mission/task scope only;
  Angel authorized operational/security scope only. JUDAH cannot
  recall REUBEN records (and vice versa) unless a separate approved
  rule explicitly grants it. A stored cross-holder ref does NOT
  grant visibility. Denials reveal no record identity
  (existence-neutrality).
- **Q2 RULED (b) Own records only** (Dec 5 ~02:13 EST): a principal
  may read audit records where actor = principal OR
  target = principal, mission/task targets resolved through
  assignment ownership. (a) rejected (breaks Q1); (c) rejected as
  too narrow.
- **Q2a RULED (a)** (Dec 5 ~08:43 EST): approval fields shown as
  recorded on principal self-reads under Q2(b).

Frozen limits that hold under every Q3–Q5 option:
existence-neutrality (denials never name the sought record id),
DENIED ≠ NO_DATA, `knowledgeRead()` is the single read path,
worker ceiling = parent principal ceiling, a stored cross-holder
ref grants no visibility.

## 2. Current code evidence at e557854 (what changed since Dec 4)

- Runtime gate was opened by the owner Dec 14, 2026. Runtime core
  exists: canonical worker store `mti6_workers_v1` (one key, zero
  aliases), missions `mti6_missions_v1`, audit trail
  `mti6_audit_trail_v1`, heartbeat freshness ≤60s, WORKERS ACTIVE
  counts fresh heartbeats only, ships 0 / NOT_CONNECTED.
  Q3 is therefore no longer purely hypothetical: workers can exist
  as records, so the worker read path needs its ruling before any
  worker recall surface is built. No worker recall surface exists
  today; `src/bot-recall.ts` `recallFor()` searches Bot Memory /
  lessons / project knowledge / tasks by relevance with exclusion
  guards, and has no per-worker scoping because it is not a worker
  read path.
- **Stale deferral in code (flagged, not fixed in this lane):**
  `src/permission-engine.ts` `checkAuditRead` still denies
  principal and worker self-reads as `self-read-deferred`, citing
  Q2/Q2a/Q3 as unruled. Q2 and Q2a ARE ruled; only Q3 remains.
  Tests pin the deferral (`scripts/f2-permission-engine-test.mjs`
  N3/N4). Implementing Q2(b)+Q2a(a) is a build through the
  pipeline, not part of this packet; until it lands, principals
  still read nothing from the audit trail. This packet does not
  change that behavior.
- Angel audit reads exist in two widths in
  `src/knowledge-layer.ts`: `angelReadAuditTrail` (audit view,
  newest 20, non-financial, no ownership filter — the Q4 subject)
  and `angelReadOwnAuditTrail` (own records only, actor or
  assigned-alert target, newest 20 — built under Q1/Q2). Both
  exclude financial-target records entirely (excluded, not
  redacted) and denials reveal no record identity.
- STAR read path: `knowledgeRead()` / `knowledgeReadSync()` with
  the same gate; financial-target audit records are
  reserved-and-unused today because CAN_EXECUTE=false, so Q5
  governs a future record class, not live behavior.
- MANASSEH is canonical (Dec 14 ruling); DAN is a legacy alias
  resolving DAN → MANASSEH before permissions/audit. Recall
  scoping must apply to the canonical principal; an alias must
  never widen or split a recall scope.
- **Ruling ≠ enforcement (worker-verified at base):**
  `recallFor()` has no per-principal scoping, and
  `src/worlds/BotIntelligencePanel.tsx` calls `recallFor(question)`
  directly, outside the `knowledgeRead()` gate. Scoped recall must
  not be claimed live until a build enforces Q1 on every recall
  path and is gated. `angelReadOwnAuditTrail` exists exported with
  no caller in `src/` or `mobile/` — Q4 must name which Angel scope
  is canonical rather than leaving a dormant narrower path.
  Audit-trail honesty for any build: 200-cap evictions must be
  stated (honest-empty ≠ clean history); per-profile localStorage
  locality applies to all readers.

## 3. Q3 — Worker recall

**Exact question (Dec 4 paper §11):** May a worker read its own
mission-task records only, with no lateral visibility to other
workers' records and no security-target records?

- (a) Yes — own mission-task records only, no lateral visibility,
  no security targets. **RECOMMENDATION** (unchanged from Dec 4).
- (b) No — a different worker scope (owner states it); the rule is
  not recorded now and is decided when the Runtime lands.
  Note: the Runtime has now landed in governed form (Dec 14), so
  option (b)'s "decide later" trigger has effectively arrived;
  choosing (b) without stating the scope leaves workers reading
  nothing, which is the current enforced state.

Evidence for (a): Q1 already ruled "worker own mission/task scope
only" as the baseline; Q3(a) is that baseline applied to audit /
mission-task records. It matches worker ceiling = parent ceiling,
mission linkage at spawn (C5: first mission required), and
existence-neutrality. A worker's own denials, ref resolutions and
task links are the records it needs to avoid repeating a denied
action; lateral visibility would let one worker probe another's
existence and scope, which Q1 forbids between principals and
therefore a fortiori between their workers.

Risks / open sub-questions if (a) is ruled (for the build spec,
not new rulings unless the owner wants them):
- Parent visibility: Q1/Q2 give the parent principal its own
  records; whether a principal reads its workers' records "as its
  own" was in the Dec 4 recommendation table but is not separately
  ruled. Build spec must state it explicitly.
- Record classes: denials, ref resolutions, task links named in
  Dec 4; heartbeat/lifecycle records and archive bundles are new
  since. Security-target exclusion stands either way.
- Approval fields on worker self-reads: Q2a ruled for principals;
  workers were not named. Default in spec should be stated, not
  assumed.
- Gate evidence: a real worker self-read observed in the view,
  not only a seeded record (Dec 4 discipline).

What (a) unlocks: a worker read-path build through the pipeline.
What it does not unlock: worker execution authority, tool grants,
lateral reads, security-target reads, or any financial read.

## 4. Q4 — Angel audit scope (confirmation)

**Exact question:** Is the Angel's audit scope — audit view only,
newest 20, non-financial, no ownership filter, via
`angelReadAuditTrail` — confirmed as the Angel recall rule?

- (a) Yes — confirm as built. **RECOMMENDATION** (unchanged).
- (b) No — Angels scoped to their own records only
  (actor = the calling Angel); the filter is a build through the
  pipeline.

Evidence update since Dec 4: the narrower own-records read
(`angelReadOwnAuditTrail`) now exists alongside the audit view, so
(b) no longer means building a filter from nothing — it would mean
retiring or gating the wider audit view. Q1's Angel row
("authorized operational/security scope only") is consistent with
(a) but does not rule Q4. Angels are 7 approved (MICHAEL, GABRIEL,
RAPHAEL, URIEL, RAGUEL, SARIEL/SARAQAEL one entry, REMIEL);
unknown Angel ids are denied. RQ5 (Angel as Tool Router actor)
remains separately unruled; Angels hold no execution capability
either way, and Q4 does not change that.

Risk note for (a): the audit view is the widest non-owner,
non-STAR read in the system (newest 20 non-financial records, no
ownership filter). Its justification is oversight visibility, not
authority. If the owner prefers oversight to be own-records-only,
(b) is the honest narrowing and the own-records surface already
proves the shape.

## 5. Q5 — STAR and financial-target records

**Exact question:** Does STAR's full read include financial-target
audit records when they exist (reading ≠ executing)?

- (a) Yes — STAR reads them. **RECOMMENDATION** (unchanged).
- (b) No — financial-target records are owner-only; STAR reads all
  other records.

Evidence: Q1 ruled STAR = all records permitted by the Knowledge
Layer; Q5 asks whether financial-target audit records are inside
that permission when the record class exists. Today the class is
reserved-and-unused (CAN_EXECUTE=false; no live send/swap/bridge/
stake/claim/signing), so either ruling changes no live behavior.
Reading an audit record is not financial execution and grants no
signing or spending authority. Under (b), STAR's answers about
financial history would be NO_DATA/DENIED-shaped even to the owner
in conversation, which the owner should weigh against the
separation benefit. Angel reads exclude financial targets under
both options; Q5 is STAR-only.

## 6. After Q3–Q5, in his order (refreshed, not re-ruled)

### Phase B approval
Supply-feed Phase B (protocol-native adapters) stays DORMANT until
an official shutdown date or actual service failure (D-8 trigger),
or the owner's explicit word. DefiLlama remains primary (Phase A).
Tanod remains a default-OFF fallback candidate, research only,
never pays; keep-observing-or-stop is still unanswered. Nothing in
this packet activates Phase B.

### Comet — partial fit (M3)
Supply leg fits `type-asset-lending-isolated-lending-market`.
Borrow leg fits neither candidate type: single-collateral type
requires one collateral asset (Comet: one loan asset, multiple
collateral); immutable-parameter type requires parameters fixed at
creation (Comet's change by governance). Options on record:
(a) major-level-only mapping (`major-isolated-market-borrowing`,
type NO DATA) — reviewer called this the honest option;
(b) frozen-run amendment route — heavier, definition is not wrong,
it just does not describe Comet; (c) leave open.
Not acceptable: citing either mismatched type. Evidence gaps:
Comet on Base/Arbitrum unmapped; structure facts rest on Dec 4
readings, not a fresh external check. Do not force the fit.

### Sky — savings scope (M4)
`protocol-sky` exists with borrowing identity only; sUSDS Sky
Savings Rate has no taxonomy record at any level; USDS has no
asset entity; DefiLlama `sky-lending` rows mix savings with
lending; Sky Pot on-chain read is NOT YET VERIFIED. Options:
(a) savings stay out of the lending catalog, never presented as
lending supply, watchlist never adds `sky-lending` — report
position; (b) separate savings intake through the proper intake
route; (c) leave open. Not acceptable: typing the sUSDS rate as
lending supply.

### E-Mode — Stablecoin E-Mode Borrowing link
Strategy exists in the frozen taxonomy; parent type linked on
`protocol-sparklend`; strategy linked on neither Morpho nor
SparkLend; SparkLend-only in practice. Options: (a) link strategy
on `protocol-sparklend` (entity-batch amendment + regeneration —
mapping-link change, not taxonomy change); (b) keep type-level
only; (c) leave open. No recommendation on record — that absence
is the honest position. Sibling LST/ETH E-Mode link is a separate
decision.

### Watchlist — D4 revisit
Dec 4 watched set: 8 projects (aave-v3, aave-v2, compound-v3,
lido, yearn-finance, curve-dex, kamino, uniswap-v3); aave-v4,
morpho-blue, sky-lending, sparklend absent. Morpho/SparkLend
blocker is gone (entities exist, joins resolve). D-4(a)
no-expansion stands until ruled. Options: add sparklend +
morpho-blue first, never sky-lending as lending supply; or leave
unchanged. Re-baselining is owner-only with reason recorded (D-6).
Evidence gap: current watched set in Dec 14 code was not
re-verified for this packet; absence of a change record is not
proof of no change. A revisit is a small watched-set build through
the pipeline after the ruling.

## 7. What each ruling unlocks — and what it does not

| Ruling | Unlocks (build, via pipeline) | Does not unlock |
|---|---|---|
| Q3(a) | Worker own mission-task read path | Execution, grants, lateral/security reads |
| Q4(a) | Nothing to build; audit view confirmed | Angel execution capability (RQ5 separate) |
| Q4(b) | Retire/gate wide Angel audit view | — |
| Q5(a)/(b) | Record-class rule for future financial audit records | Financial execution (CAN_EXECUTE=false stands) |
| Comet (a) | Major-level mapping record | Type-level claim |
| Sky (b) | Separate savings intake spec | Lending-supply presentation |
| E-Mode (a) | Entity-batch link amendment | Taxonomy change |
| Watchlist expand | Watched-set build | sky-lending as lending supply |

## 8. Sources

- MTI6-Recall-Scope-Decision-Paper-2026-12-04.md (§§10–11
  questions/recommendations; Rulings addendum Q1/Q2/Q2a).
- MTI6-Three-Lane-Review-2026-12-04.md (queue order; M3/M4/E-Mode/
  D4 options).
- MTI6-Protocol-Mapping-Verified-Report-2026-12-04.md (Comet, Sky,
  E-Mode, watchlist evidence; 46 checks, 0 fail).
- MTI6-Tanod-Reliability-Report-2026-12-11.md (recommendation B,
  default-OFF fallback candidate).
- Code at e557854: `src/knowledge-layer.ts`
  (`angelReadAuditTrail`, `angelReadOwnAuditTrail`,
  `knowledgeRead`), `src/permission-engine.ts`
  (`checkAuditRead` self-read-deferred), `src/bot-recall.ts`,
  `src/runtime-core.ts` (`mti6_workers_v1`),
  `docs/MAP-KNOWLEDGE-MEMORY-LAYER.md` O-KM-6,
  `docs/ROADMAP-DECISION-LOG-2026-12-14.md` owner queue.

Document control: decision packet only. No ruling made, no build
authorized, no behavior changed by this lane.
