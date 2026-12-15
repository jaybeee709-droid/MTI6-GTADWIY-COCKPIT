# Workforce / Bots Registry Truth — Lane 10 (2026-12-15)

Base `4e16124`, branch `lane/10-workforce-truth`. Checker:
`node scripts/workforce-registry-truth-test.mjs` (plain Node, no
esbuild/node_modules needed) — 23/23 hard checks, 2 PARKED ruling
conflicts. This lane changes **no canonicalization** and flips **no
Runtime gate**; it fixes honesty defects and flags conflicts with
evidence for Daniel.

## MAP — where workforce truth lives

| Layer | Single home | What it holds | Live state |
|---|---|---|---|
| Tribe/Angel identity | `packages/knowledge-data/src/principal-registry.ts` | `CANONICAL_TRIBE` 12 (Revelation-7 order), `CONSTITUTION_TRIBE_ORDER` (same 12, §4.3 order), derived `APPROVED_ANGELS`, `ROLE_LABELS` 12 + legacy `Analysis`, approved worker names Solomon/Jacob/David, `ROSTER_COUNTS` 1+12+7=20 derived | Recorded identity only |
| Angels (rich records) | `packages/knowledge-data/src/angel-registry.ts` (`src/angel-registry.ts` shim) | 7 entries, provenance/source tier/role, `angelStatus(alerts)` derivation | ACTIVE only holding open alerts, else STANDBY — derived, never stored |
| Tribe divisions/functions | `src/workforce/tribes.ts` | §4.3 Tribe→Division records, STAR Direct Staff, Angel oversight rows | Recorded structure |
| Assignments (roles) | `src/principal-assignments.ts`, key `mti6_principal_assignments_v1` | Owner/STAR role+task records per principal, history | Records, not activity; web-local only |
| Registry join | `src/tribe-registry.ts` | Roster identity + assignment snapshot + permissions/knowledge + derived missions/tasks/workers | `liveCount: 0`, `runtimeState: NOT_CONNECTED` hardcoded |
| Worker profiles | `src/workforce/worker-registry.ts` | In-memory 12-field profiles, spawn/retire/alerts, derived status | Starts empty; profile alone never derives ACTIVE |
| Worker runtime records | `src/runtime-core.ts`, key `mti6_workers_v1` | Spawn/archive, heartbeat, tool grants, enforcement verdicts | `workersActive` = fresh heartbeat ≤60s only, else NOT_CONNECTED |
| Mission dispatch | `src/workforce/mission-engine.ts` | 8 dispatch preconditions, `attemptDispatch` | **Always refuses — Runtime HOLD (WF-1A-3)** |
| In-page task engine | `src/worker-runtime*.ts` | Owner-triggered executors while page open | Real in-page runs; remote runtime NOT_CONNECTED. Distinct from workforce Runtime — same word, three meanings (see P2) |
| Bots 58/58 presenter | `src/bot-presenter-layer.ts` + `src/dex58-immersive.ts` | Embodied presenter per Crypto workspace, STAR supervises | Presentation presence only, `presentationOnly: true` |
| Mobile registry | `mobile/src/data/registry.ts` | Read-only facade over shared package | Assignments/workers NOT_CONNECTED / — (not mirrored) |

## Claim vs code

| Claim | Code evidence | Verdict |
|---|---|---|
| 7 Angels approved | `ANGEL_REGISTRY` 7 entries, all `APPROVED` + `canBeAssigned`; `APPROVED_ANGELS` derived; SARIEL/SARAQAEL one entry; RAGUEL/SARIEL/REMIEL `sourceBook: UNKNOWN` kept | **TRUE as registry approval.** Approval ≠ activity: status derives from recorded alerts. Mobile asserted STANDBY from an unmirrored alert store — fixed to NOT_CONNECTED (below) |
| Bots 58/58 | `presenterFor()` assigns a presenter to each of 58 workspaces; `presenterLayerViolations()` pins it. But `dex58Counts().bots` was copied from `cov.total` (tautology) | **TRUE as presentation presence, FALSE as live bots.** Fixed: bots now derived per-screen from `presenterFor()`. Never collapse into "58 live"; workers active is a separate heartbeat count |
| Assignments | Web: `mti6_principal_assignments_v1` records, role ≠ identity, legacy `Analysis` loadable-not-assignable. Mobile: not mirrored | **Web TRUE (records). Mobile NOT_CONNECTED** — but mobile claimed `workersRecorded: 0` and STAR said "Workers recorded: 0", zero-as-measured for an unmirrored store. Fixed to `—` |
| Workers active 0/— | `runtime-core.workersActive()` fresh-heartbeat only; STAR board `ASSIGNED_NO_HEARTBEAT` ≠ ACTIVE; tribe registry `liveCount: 0` | **TRUE.** No surface may claim active without ≤60s heartbeat evidence; checker scans for fabricated phrases |
| Runtime HOLD | `attemptDispatch` always `dispatched: false`, "Runtime is HOLD (WF-1A-3)"; workforce barrel/ports/mission headers say HOLD; mobile build record HOLD | **Behaviour TRUE, label conflicted** — see P2 |
| No live bot activity fabrication | Presenter lines, STAR board, bot-ops depth all label NOT_CONNECTED/0; in-page engine runs are owner-triggered and labelled in-page | **TRUE after fixes.** STAR said "the 7 Angels are active…" even at 0 ACTIVE — fixed to approved + derived counts |

## Honesty defects fixed in this lane

1. `mobile/src/data/registry.ts` — `workersRecorded: 0` → `'—'`
   (unmirrored = unmeasured); note names NOT_CONNECTED / dispatch HOLD.
2. `mobile/src/star/localBrain.ts` — "Workers recorded: 0 — Runtime
   is held" → "Workers recorded: — (not mirrored; NOT_CONNECTED)".
3. `mobile/src/screens/SecurityScreen.tsx` — Angel STANDBY/active
   counts asserted from empty unmirrored alerts → "live status
   unmeasured on mobile (alert store NOT_CONNECTED)"; per-row
   `status NOT_CONNECTED`.
4. `src/star-local-core.ts` — "the 7 Angels are active" → "approved
   for security/alert work… Derived from recorded alerts: X ACTIVE,
   Y STANDBY. Approval is not activity."
5. `src/dex58-immersive.ts` — `bots: cov.total` tautology → derived
   count of workspaces with an assigned presenter.
6. Test pins updated: `scripts/mobile-star-laneb-test.mjs`,
   `scripts/mobile-registry-l2-test.mjs`.
7. New checker `scripts/workforce-registry-truth-test.mjs`.

## PARKED — Daniel ruling needed (nothing changed here)

### P1 Manasseh / Dan conflict

- Recorded ruling: **keep Dan; Manasseh reserved** as possible
  future Auxiliary/Expansion House/Sub-Order, "Twelve Means
  Twelve", reconcile code roster to Dan before filling Tribe
  profiles — Constitution v1.2 §22.1 item 19 (Daniel,
  2026-12-07 22:34 EST; `docs/MTI6-WORKFORCE-CONSTITUTION-V1-2.md`,
  MAP-WORKFORCE-REGISTRY §2.2, MAP-PERMISSION-ENGINE §5.4). Pre-
  `e557854` code enforced it: `dan` canonical, `RESERVED_MANASSEH_ENTRY`,
  `manasseh-unreconciled` denial.
- Reversal claim: commit `e557854` (2026-12-14 23:19 EST)
  "MANASSEH canonical, DAN legacy alias" +
  `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md` asserting an owner
  ruling superseding §22.1 item 19. Current code seats MANASSEH
  (order 6), DAN alias-only via `principal-aliases`.
- **Daniel has NOT confirmed the reversal** (Lane 10 task record).
  This lane changed no canonicalization, alias, roster, or test pin
  for either side.
- Consequence already in code: `loadAssignments()` drops saved rows
  whose id is not canonical, so any legacy `tribe-dan` assignment
  row silently vanishes on load (checker pins this).
- **Ruling needed:** confirm MANASSEH canonical / DAN alias (and
  record it in Daniel's own words), or revert to Dan kept /
  Manasseh reserved. Either way it is a separate authorized change,
  not a silent edit.

### P2 Runtime gate label vs behaviour

- Behaviour: mission dispatch is HOLD (`attemptDispatch` never
  dispatches); no worker is active without fresh heartbeat;
  server/remote runtime NOT_CONNECTED.
- Label claim: `worker-registry.ts` `RUNTIME_STATE = 'OPERATIONAL'`,
  `runtime-core.ts` `RUNTIME_GATE.state = 'OPEN'`, STAR/mobile
  BotOps surfaces cite owner ruling 2026-12-14 17:36 EST "Open the
  runtime gate" — while workforce barrel, mission-engine, ports,
  mobile registry/build record, and BotOps workbench still say HOLD.
- Three different things share the word "runtime": workforce
  mission dispatch (HOLD), runtime-core registry/heartbeat (gate
  claimed OPEN, label only — spawn/grant paths do not check it),
  in-page task executors (real, page-open only).
- This lane flipped nothing. **Ruling needed:** confirm the Dec 14
  gate opening and which runtime it meant, or reaffirm HOLD; then
  align labels in one authorized pass. Workers active stays
  heartbeat-derived 0/— under either ruling.

## Not done / boundaries

No push, main, PR #1, production, Netlify, secrets, money, accounts,
or paid services. No node_modules/dist committed. Counts elsewhere
(DEX partition, modes, encyclopedia, API panel) untouched.
