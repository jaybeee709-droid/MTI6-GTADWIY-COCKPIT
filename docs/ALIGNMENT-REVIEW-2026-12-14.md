# MTI6 System Alignment Review — 2026-12-14

> **Historical snapshot — counts superseded 2026-12-15 (options leg + API Tier 14).** Body left as record at its base. Current: DEX58 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58; API panel 84 keyless + 7 keyed seams (separate); assigned-principal registry 91 entries / 82 wired (measured 2026-12-15 — catalog parts 19 + 49 + 23 = 91, `wired: true` 19 + 43 + 20 = 82; the "API_REGISTRY 90/82" in the body is the stale at-base count); mobile 14 sections (4 tab + 10 stack); web screens 25. See `docs/COUNTS-REFRESH-2026-12-15.md`.

> **Superseded in part 2026-12-14 (owner ruling):** MANASSEH is the
> canonical Tribe principal; DAN is a legacy alias auto-resolved
> DAN → MANASSEH — one permission profile, one audit trail, no
> duplicate principals. Any "keep Dan / reconcile the code roster
> to Dan / deny MANASSEH" instruction below is superseded. See
> `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md`. Historical text
> below is kept as record.


Owner directive: inspect MTI6 as one governed ecosystem — every capability, worker, bot, screen, engine, route, tool, registry, and intelligence source isolated, disconnected, duplicated, hardcoded, or bypassing governance. Success criteria: zero fake capabilities, zero hidden permissions, zero orphan workers, zero undocumented tool access, zero unverified globe pins; every capability traceable, every action auditable, every worker governed, every tool routed through Tool Router, every execution governed by Permission Law.

**Base reviewed:** development `1727643` (newer than f37a53f; sibling pushes landed). Counts at base: DEX 53/58 live + 5 structured (claimed — see V-3), modes 31, bots 58/58, API panel 66 keyless + 7 keyed seams, encyclopedia 2,784 UNVERIFIED, Angels 7 approved, Tribe JUDAH..BENJAMIN (roles = assignments, owner ruling Dec 14). **In flight, not reviewed here:** 20+ parallel lanes (Earnings design, mining/gift discovery, DEX mining, encyclopedia evidence, globe/gated, API Tier 12 → panel 72, mobile parity, STAR/Bot Ops, wallet depth 2, gated-three opening, search depth, perf, Mission Control doctrine, audit, Meaning Stars, globe visual, docs, test coverage, a11y, analytics, runtime core/UI, Tool Router equip). Several findings below are already targeted by those lanes; each is marked.

**Method:** five read-only worker slices (Governance / Workforce / Knowledge / Surfaces / Hardcoded-counts+Mock-leaks), plain-text inspection, file:line evidence. No code executed. Small clear fixes were **not** applied in this lane (review-only; fixes need verification at integration) — they are listed as Required Fixes with exact locations.

**Architecture Truth Rules (adopted):** Truth before appearance. Evidence before visualization. Capability before claim. Permission before execution. Audit before trust. Principle: truer dashboard over prettier dashboard.

---

## 1. Current State

**What genuinely works as governed architecture today:**
- Knowledge Layer gate: `checkAccess`/`knowledgeReadSync` (`src/knowledge-layer.ts`), DENIED ≠ NO_DATA correctly separated, financialExecution PROHIBITED and un-editable, secret-shaped-key refusal, existence-neutral denials.
- Audit trail core: append-only, SHA-256 hash chain, protected approval records (`src/audit-trail.ts`).
- Live-data governor: TTL + dedupe + provenance log for API tiers 1–11 (`src/live-data-core.ts`) — the de-facto router for the 66 keyless APIs.
- Single-homed shared data: `packages/knowledge-data` (58 modules) + 56 one-line `src/` shims + mobile relative imports; encyclopedia census guard-tested; DEX/API/roster headline counts mostly derived, not typed.
- Honesty defaults: fail-closed registration, propose ≠ grant, Angels ungranted, TRANSACTIONAL recognized-to-refuse, `CAN_EXECUTE=false`, no signing call anywhere in `src/`, UNKNOWN never $0 in wallet reads, mock/demo/example content visibly labeled almost everywhere (EXAMPLE_STRUCTURE exemplary; PAPER typed and badged; no lorem/mock arrays/sample balances).
- Angel registry is the best-defined bot registry: 7 approved, SARIEL/SARAQAEL one entry, status derived from open alerts.

**The one-sentence verdict:** doctrine is strong and fail-closed on paper; **connection is the gap**. Permission Law is observe-only, Tool Router governs 6 advisory knowledge tools, Capability Registry is empty and never instantiated, Resource Engine is vanilla-only while React connections bypass its pipeline, workforce identity is split (MANASSEH vs DAN), workers exist in four incompatible models, and the governed knowledge read path is bypassed by workforce/STAR-entity/mobile consumers. Actual enforcement today = Knowledge Layer gate + owner lock + `CAN_EXECUTE=false` + live-data governor. Governance claims must name those enforcers until wiring lands — citing Permission Law / Tool Router as enforcement today would itself be a fake capability.

---

## 2. Architecture Violations

### CRITICAL
- **V-1 Tribe identity split: MANASSEH vs DAN.** Live roster (`packages/knowledge-data/src/worlds-data.ts:198-211`) = JUDAH…MANASSEH…BENJAMIN. Parallel layer (`src/workforce/tribes.ts:60-192`, `src/permission-engine.ts:263-286`, `src/work-ledger.ts:78-97`) uses DAN, denies MANASSEH as unknown-principal, permanently ties Tribes to functions (violates roles-as-assignments if canonical). Subsystems accept/reject different principals; records cannot join. Owner-locked names are JUDAH..BENJAMIN — DAN layer must be quarantined/reconciled, not treated as co-canonical.

### HIGH
- **V-2 Tool Router is not the single source of truth.** Only 6 tools registered (K1–K6 knowledge reads, DISABLED/UNAVAILABLE, grant null, `src/tool-router-registrations.ts:55-65`); `grantTool`/`createScope`/`confirmScope` zero callers; sole consumer path advisory-only (caller reads regardless). The 66 APIs, 53 DEX surfaces, bridges, wallet seams, globe sources are hardcoded in ~6 parallel registries (`live-data-tier*.ts`, `api-registry-catalog-*`, `provider-adapters.ts`, DEX/bridge registries, `earnings-live.ts` own 8-source registry, globe camera sources) — router can never see/grant/deny them. *(Tool Router equip lane in flight.)*
- **V-3 DEX58 "53/58 live" overclaims reachable live by 3, and mixes context-only legs.** Coverage is mount-record arithmetic, not render reachability (`src/workspace-structured-panels.ts:101-114`); `ai-compute`, `modular`, `cex-intelligence` mounts are unreachable through detail/surface branching. Reachable live ≤ 50/58. Separately, ≥9 "live" panels are context-only (options/futures/restaking/liquidations/… admit subject legs NOT_CONNECTED in `WEAKEST_LIVE_NOTES`) counted identically to subject-observing panels. Needs render-derived coverage + CONTEXT_ONLY tier. *(Gated-open lane in flight for identity/gamefi/socialfi, still "SEAT NOT OPENED" at base despite Dec 14 ruling.)*
- **V-4 Permission Engine observe-only.** `src/permission-engine.ts` SHADOW/WOULD-DENY, one caller (browser Stage-0), store/audit/ledger modules zero importers, verdicts never persisted. Known/staged — must not be cited as enforcement.
- **V-5 Capability Registry dead; Resource Engine bypassed.** `createCapabilityRegistry` never instantiated (`src/workforce/index.ts` unimported). Resource Engine vanilla-only (`js/resource-engine*.js`); the 66 live APIs reached connected-in-fact without OWNER_APPROVED→CONNECTED pipeline. Pipeline governs a candidate list, not actual connections.
- **V-6 Knowledge read single-path is convention, not enforcement.** Ungated adapters exported; GatePass boundary (`src/knowledge-gate-boundary.ts`) imported by nothing, companion patch outside repo. Live bypasses: workforce executors read `ENCYCLOPEDIA_INDEX`/`ENTITY_UNIVERSE` directly (`src/mission-executors.ts`, `src/worker-runtime-core.ts`), STAR entity reads (entities have no KL domain), `bot-knowledge.ts` claims gate while importing counts directly. Mobile gate decorative: STAR actor + empty rows always READ, query kind mismatched to actual reads; mobile CommandBar has no KL gate.
- **V-7 Four incompatible worker models, no Bot DNA, orphan lineage.** Worker Engine / Workforce Registry / in-page tasks / Netlify server-tick synthetic workers (+ vanilla discovery bots). No unified record (identity/purpose/parent/mission/permission/tool/knowledge/ceiling/reporting/heartbeat/audit). Spawn doesn't check parent permission ceiling (Worker Engine, Workforce Registry), tool IDs free-form strings, mission `workerId` always null, unknown-parent workers silently filtered (no orphan bucket), server worker IDs regenerated per tick (no persistent identity), Bot Ops worker state never populated (`workers: []`). No per-principal worker-count ceiling anywhere (only global MAX 200, unruled supervisor null, server hardcode 1/principal). *(Runtime core/UI lanes in flight — gate opened Dec 14.)*
- **V-8 Three mission authorities, no shared lineage.** WF-2 missions / Mission Control / Workforce Mission Engine (+ wrappers, mobile copy). Different statuses/categories; STAR assignable in one, refused in another; mission permission not checked vs principal ceiling; no tool/knowledge/worker lineage. *(Mission Control doctrine package lane in flight.)*
- **V-9 Primary Wallet surface isolated and invents rails.** `src/worlds/UrbanWallet.tsx` imports nothing canonical, hardcodes settlement rails ("New York Fedwire ↔ Tokyo BOJ-NET") rendered as existing, alarm red for merely-disabled (violates red = verified active alert). Real pipeline buried in Accounts; four wallet surfaces, no shared state. `CAN_EXECUTE=false` local to one module, not a global gate; forbidden-method lists duplicated.
- **V-10 Earnings live bypasses every governed seam.** Own registry + direct fetch, no governor TTL/provenance, no API-registry entry, LIVE = listings>0 at fetch instant (no ageing), Jobs/Grants outside canonical Earnings 20. Same screen hardcodes contradictory NOT_CONNECTED copy + DEMO console.
- **V-11 World Engine graph excludes 70% of encyclopedia; node count drifted four ways.** Graph = 895 nodes (826 encyclopedia + 50 entities + 12 + 7); Batch C + Sub-Actions (1,958/2,784) absent — search finds them, graph returns NO_DATA. UI hardcodes "957 NODES" matching no registry; other numbers 976/892/895 coexist unlabeled. Truer-dashboard principle failing today.
- **V-12 Globe evidence classification unenforced.** No evidence-class field; `businessPin` ignores `truthState` (UNVERIFIED + provenance string + coords pins); `realityClassFor({measured:true}) → 'VERIFIED REAL'` self-asserted; Meaning Stars confirmed/active self-asserted booleans, no expiry. Community-never-verified is prose, not classifier enforcement. (Earnings pins better: category law enforced, UNVERIFIED type-locked — but no visual verified/unverified pin distinction.)

### MEDIUM
- **V-13 Self-grant by string.** `grantTool`/`createScope`/permission grants accept `grantedBy:'owner'` from any caller; mutators default `by:'owner'` (audit asserts owner authorship by default). Latent (zero callers) — must bind to owner-lock session before first grant wiring.
- **V-14 54 direct fetches, none permission-checked.** Governor covers API tiers; globe hooks, earnings-live, wallet RPC, worker-runtime executors, server-bot-runtime, web-harvest fetch direct. Bot/worker/STAR-initiated paths unaudited. Server control-plane auth also OFF.
- **V-15 Audit narrow + fragmented.** 13 `recordAuditEvent` call sites; fetches/tool decisions/grants produce no audit record; ≥7 parallel logs, only audit trail hash-chained, tool decisions/grants plain capped localStorage.
- **V-16 Vocabulary axis collisions.** UNAVAILABLE = permission word + risk tier + tool availability + truth state. No src Truth vocabulary (≥55 local `*Status`/`*State` types; FRESH/AGING absent in live-data; `'NO DATA'` with space vs NO_DATA). PERMISSION_LEVELS triplicated; AssignmentState defined 3× differently; WOULD-DENY vs WOULD_DENY. NOT_CONNECTED vs NO_DATA near-synonyms across 109/124 files.
- **V-17 Duplicate registries everywhere.** ≥10 Tribe/Angel roster definitions; ≥6 API/source registries unreconciled (API_REGISTRY 90/82 wired hardcoded, keyStatus Nov 25 snapshot; tier providers mostly absent from it); three homes for data (js/ claimed canonical but production-dead — 253 vanilla files, ~9 side-effect-imported; packages actual; src shims) + mobile local copies (missionControl/hardAssets despite shared contract landed). Hand-mirrored copies with no generator/checksum. Package exports map unenforced (deep imports; two modules missing from exports).
- **V-18 Hardcoded counts long tail.** Core counts derived + guard-tested (good), but display literals drift: DEX line typed in 3 places claiming "COUNTS MEASURED", mobile `DEX58_COUNTS` literal, 2,784/50 literals, "All 58"/"All 20"/"24 contents"/"22 screens" typed, ApiTierPanel tier list manually enumerated twice (Tier 12 66→72 can be silently forgotten), stale 89/81 comments, stale 4-Angel surfaces (BotPresenceBoard text, BotCapabilityBoard 4 figures, bot-expansion guard, mission-control header, "1+12+4" comment).
- **V-19 Runtime terminology collapse.** Three runtimes (in-page page-open / Netlify server tick / workforce HOLD not-deployed) surfaced as one "Runtime"; `WORKERS ACTIVE` means four things (0 hardcoded on crypto surfaces, running-task count in work queue, 12 server workers, mobile `—` + hardcoded `workersRecorded: 0`). Server NOT_YET_RUN still returns enabledBots 25 before evidence. Capability matrix PAGE_OPEN for all principals even UNASSIGNED.
- **V-20 Isolated static screens + dead affordances.** Analytics/Knowledge/MissionControlTasks/ResourceTracker/WebBotWork placeholder shells not consuming canonical data that exists; "add in Resource Tracker" dead path (no form). Guarded Auto execution selector consumed nowhere (implies execution capability that must not exist). Opportunities 9 tabs, no filtering. No URL routing (24 worlds not addressable; unknown id silently renders Globe).
- **V-21 Mobile structural parity only.** 11 sections vs 24 worlds; no Wallet/Analytics/API/Earnings-live routes; hardcoded preview URL as production transport (`mobile/src/data/moneyRadar.ts:41-42`); section truth states hardcoded contradicting screens; universal search = Canonical-60 only (2.2% of encyclopedia) sliced to 8.
- **V-22 Search fragmented.** Web top bar: worlds + workspace titles + web link-out, no encyclopedia/entities. Full search only inside encyclopedia screens. Vanilla broader search unloaded but precached (246 js files in sw.js).
- **V-23 Generated encyclopedia copy lossy.** Generator strips verificationStatus/source/anchor/aliases per record, empties family definitions; UNVERIFIED exists as header prose only; freeze date wrong for sub-actions (2026-11-24 vs imported 2026-12-12); stale "0 sub-actions" comment.
- **V-24 UNKNOWN-as-zero edges.** Unreadable localStorage → 0 counts rendered as fact (workspace detail, opportunities, EarningsWorld); `circulatingUsd ?? 0` → $0 evidence text. PAPER amount loses provenance into opportunity simulator (output loudly SIMULATION_ONLY — mitigated). TESTNET vocabulary only, no separation machinery. Seeded evidence timestamps = seed day.

---

## 3. Missing Connections (dependency map)

```
Owner ── STAR (coordinator; no canonical STAR record yet)
          │
          ├─ Permission Law ── observe-only, 1 caller ──✗ not between STAR/Tribes/Workers/Runtime/Router
          ├─ Tool Router ── 6 advisory knowledge tools ──✗ 66 APIs / 53 DEX / wallet / globe unregistered
          ├─ Capability Router ── registry empty, never instantiated ──✗
          ├─ Resource Engine ── vanilla only ──✗ React connections bypass OWNER_APPROVED→CONNECTED
          ├─ Runtime Core ── 3 runtimes, 4 worker models ──✗ no Bot DNA, no ceiling, orphan lineage
          │     └─ Tribes (MANASSEH live ═ DAN layer conflict) ─ Workers (workerId always null in missions)
          ├─ World Engine ── 895-node graph, 826/2,784 encyclopedia ──✗ Batch C/Sub-Actions absent
          │     ├─ Encyclopedia (2,784 UNVERIFIED, per-record fields stripped in generation)
          │     ├─ Search (top bar misses encyclopedia; mobile 60/2,784)
          │     ├─ Globe (no evidence class; pin ignores truthState)
          │     └─ Knowledge Layer gate ── bypassed by workforce/STAR-entity/mobile
          ├─ Wallet Watch ── real pipeline buried; UrbanWallet isolated + invented rails
          ├─ Earnings Discovery ── earnings-live own registry, ungoverned fetch
          ├─ DEX58 ── 53 claimed, ≤50 reachable, context-only tier missing
          ├─ Security/Angels ── 7 approved, best registry; stale 4-Angel surfaces remain
          ├─ Audit ── hash chain strong, 13 call sites, 7 fragmented logs
          └─ Command Plane / Bot Ops ── panels over partial truths, workers: [] never populated
Mobile: 11/24 sections, decorative gate, hardcoded counts + preview URL.
Vanilla js/: 253 files production-dead, still declared canonical in headers, precached.
```

Missing joins, explicitly: principal→worker-ceiling; worker→mission; worker→registered tool IDs; principal/worker→asset/network/protocol scope; mission→tool/knowledge scope; tool decision→audit chain; fetch→permission/audit; encyclopedia record→graph node (1,958 records); search→encyclopedia (web top bar, mobile); Analytics→live-data/provenance; API_REGISTRY↔tier providers↔source registry reconciliation; mobile→shared mission-control/hard-assets contracts.

---

## 4. Required Fixes (priority order)

**P0 — truth claims (small, clear; do first):**
1. DEX58 coverage render-derived; add CONTEXT_ONLY tier; correct 53→measured reachable everywhere incl. mobile literal and typed "COUNTS MEASURED" string (render `dex58CountsLine()`).
2. Replace 957 node literals with derived `WORLD_ENGINE_STATS` or labeled run selector (LIVE 976 vs FROZEN 895); fix stale 892 comments.
3. Retire/merge UrbanWallet invented rails + alarm red into wallet-pipeline surface.
4. Remove Guarded Auto selector; wire or remove Opportunities tab filtering claim.
5. Stale 4-Angel surfaces → derive from `ANGEL_REGISTRY` (7); fix "1+12+4" and mission-control header.
6. Scope every runtime claim (`PAGE_OPEN_TASKS_RUNNING`, `SERVER_TICK_WORKERS_RECORDED`, `REGISTERED_WORKERS_ACTIVE`, `WORKFORCE_RUNTIME: HOLD`); retire unscoped `WORKERS ACTIVE`; mobile `workersRecorded` UNKNOWN until sourced; server enabled count only after tick evidence.
7. UNKNOWN-as-zero edges → NO_DATA rendering (workspace detail, opportunities, EarningsWorld, money-radar fmt).

**P1 — identity + governance wiring:**
8. Owner-rule MANASSEH SSoT (already locked); quarantine/reconcile DAN layer; one roster definition, all copies derived.
9. Register real surfaces into Tool Router (66 APIs first, then DEX/bridges/wallet/globe/earnings-live sources); bind grant calls to owner-lock session, kill `grantedBy:'owner'` string + `by:'owner'` defaults.
10. Permission Engine: wire store/audit/ledger or explicitly label observe-only everywhere it's cited; route bot/worker fetch paths through Permission → Router → Runtime with audit records.
11. Capability Registry instantiate or delete; Resource Engine pipeline govern actual connections or retire claim.
12. Knowledge gate enforcement: wire GatePass boundary, remove ungated adapter exports, add entity domain, mobile real actor + provenance.
13. Globe evidence class field; pin/reality classifiers enforce it (community = claim, never verified pin); Meaning Stars expiry + evidence class.

**P2 — workforce/mission unification (runtime lanes in flight):**
14. One Bot DNA record (identity/purpose/authority/parent/mission/ceilings/tool+knowledge grants/reporting/heartbeat/audit) for STAR/Tribes/Angels/staff/workers; per-principal worker-count ceiling; spawn checks parent ceiling + registered tool IDs.
15. One worker registry; orphan surfaces (unknown parent, missionless, workerless ACTIVE, unregistered server workers) — never silently filter.
16. Mission lineage unification or explicit namespacing with cross-reference IDs (doctrine package in flight).
17. Audit: tool decisions/grants into hash chain; fetch/provenance into audit or labeled session-only.

**P3 — duplication/vocabulary/mobile:**
18. Decide vanilla fate: archive `js/` as reference or generate mirrors mechanically; stop calling dead code canonical; prune sw.js precache.
19. One Truth vocabulary in src (map local state types); one PERMISSION_LEVELS; UNAVAILABLE axis-qualified; NO_DATA spelling.
20. API registries reconciled to one; ApiTierPanel tier sum from provider-list array; derive display counts (2,784, categories, widget types).
21. Mobile: derive counts, configured endpoint not preview URL, shared contracts, real search coverage or honest label.
22. Encyclopedia generator: preserve per-record verification/source/anchor; correct freeze dates; graph include Batch C/Sub-Actions or label coverage 826/2,784 wherever graph answers.
23. Static screens wired to canonical data or removed from rail; URL routing for worlds.

---

## 5. AGI Readiness Assessment

| System | A. Existing | B. AGI-Adjacent | C. Future Vision |
|---|---|---|---|
| Shell/Globe/Drawer/Window Mgr | ● | | |
| Encyclopedia 2,784 + census guards | ● (UNVERIFIED) | | |
| World Engine graph | ◐ 826/2,784 coverage | | |
| Knowledge Layer gate | ● (bypassed at edges) | | |
| Search | ◐ fragmented | | |
| Tool Router | ◐ 6 advisory tools | ● equip lane | |
| Capability/Resource | ○ dead/vanilla | ● | |
| Permission Law | ◐ observe-only | ● enforcement wiring | |
| Audit chain | ● narrow | ● full coverage | |
| STAR coordinator | ◐ identity, no canonical record | ● command surface lane | |
| Tribes/Angels | ● roster (DAN split to fix) | | |
| Workers/Runtime | ◐ page-open + server tick real; workforce HOLD | ● runtime lanes (gate open) | |
| Missions | ◐ 3 authorities | ● doctrine package | |
| DEX58/Earnings/Wallet watch | ● with count/surface fixes above | | |
| Long-term memory / planning / delegation / learning | | ● prerequisites | |
| Understand/learn/self-improve/generalize | | | ● vision only |

**Readiness tests (measurable):** Knowledge — entity/relationship/verification/freshness coverage % (today: graph 30% of encyclopedia, verification 0% per-record fields stripped). Tool — 0 fake capabilities (today: fails V-3/V-9/V-19/V-20 items). Planning/Delegation — mission lineage + worker registry (today: fragmented). Learning/Cross-domain/Executive — future; no claim made.

**Truthful conclusion:** MTI6 today = Advanced Command Platform + Knowledge System + Agent Workforce structure + Governance Framework (partially wired). Not AGI. The distinction stays visible. Next alignment step is connection, not new features: one identity SSoT, real surfaces registered in one router, grants bound to owner session, render-derived counts, evidence-class enforcement.

---

*Lane X, Dec 14 2026. Five worker slices integrated. Review-only; no code changed, nothing pushed. Coordinator: commit this doc; P0 fixes are small/clear and verification-ready.*

## P0 fix pass (2026-12-15, lane/align-p0 on e557854)

- **DEX58 honesty (V-3):** coverage is now render-derived. Honest breakdown: **52 live-leg + 2 structured + 3 gated/no-feed shell (ai-compute, modular, cex-intelligence — mounted but never rendered) + 1 no-live-leg (options) = 58**. Prior "56/58 live" was mount arithmetic and overclaimed by 4; literals/pins/mobile updated. Rendering the 3 shells or wiring an options leg needs an owner ruling.
- **Tool Router SSoT (V-2/V-13):** earnings-live-read, globe-read, browser-fetch registered (16 tools total, all disabled/grant-null). Runtime-core grants now owner-only + tool must be registered; `authorizeExecution` computes the router verdict internally (caller-supplied verdict ignored). Still open: owner grant UI + persistence ruling, fetch-path enforcement wiring, owner-session binding beyond the 'owner' string.
- **Knowledge gate (V-6):** 14 ungated adapters de-exported; bot-knowledge counts read through `knowledgeReadSync` (DENIED => named gap, null total). Still open (owner ruling): entity domain, miningKnowledge domain (PROPOSED_NOT_WIRED), full-index audit query kind for executors; mobile gate relabel pending.
- **Worker models (V-7):** `src/worker-adapter.ts` projects canonical runtime workers into the legacy WorkerRecord view with a visible orphan bucket; Bot Ops registry/console consume it (no hardcoded `workers: []`). Still open: spawn wiring on owner approval, dormant engine/registry spawn deprecation, ceiling authority unification, server-tick stable identity.
