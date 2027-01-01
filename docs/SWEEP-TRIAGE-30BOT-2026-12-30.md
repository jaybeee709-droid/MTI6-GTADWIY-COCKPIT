> REPLAY 2027-01-01 onto c27e294: dated Dec 30 history only; measurements/pins superseded, recount before citing.

# Sweep triage — 30-bot run, 2026-12-30 (Bot 30/30)

## What was measured (evidence, not a claim about a clean tree)

- Base head at sweep start: `4bac5fd`, in the shared integrate
  worktree, **dirty with concurrent lanes** (modified
  `src/LiveFeedsPanel.tsx`, untracked lane files). Other bots kept
  landing suites during the run: 798 suites discovered at start,
  814 `scripts/*-test.mjs` on disk minutes after it finished, and
  pins inside the run already saw 814/815. Any count below is a
  dated snapshot of a moving tree, not a freeze count.
- Command: 4 parallel shards,
  `node scripts/run-all-tests.mjs --shard k/4 --timeout 60 --json …`
  (node_modules and dist/ present; route-smoke therefore ran).
- Result: **721 passed / 77 failed / 0 skipped-unmeasured /
  798 discovered** (shards 185/15, 177/23, 175/24, 184/15).
- Reconciliation with the "72": Dec 29 closed at 687/759 with
  **72 pre-existing grouped** (`docs/SWEEP-TRIAGE-2026-12-29.md`:
  86 = 13 fixed + 22 identified-owed + 51 unidentified). Dec 30
  is +39 suites and **77 failed, i.e. +5 net**. The 51 were never
  named, so nobody can honestly claim the current 77 is "the 72
  plus 5 specific suites". What is provable: **all 22
  identified-owed suites from Dec 29 are still in the failing
  list** (wave26, mobile-proof-25, honesty-depth2,
  wave41-docs-census-depth2, wave9-provider-preservation,
  animation-api-keys, honesty-colour-law, honesty-gates,
  honesty-secret-wall, batch-c-census, dex-practice-evidence,
  wallet-depth, wallet-strategy, globe-land,
  paper-engines-dex-venues, globe-view-modes,
  mobile-tablet-parity, angel-security-depth,
  wave9-pwa-offline-honesty, dex-intel-depth10/12/14).
  This plan therefore groups **all 77 measured failures**, each
  suite exactly once; fixing by these groups closes the 72 and
  the +5 together. Execution stays DISABLED; this lane edited
  no src, no shared files, and weakened no assertion.

## Group table (parts sum to 77)

| Group | Fix kind | Count |
|-------|----------|-------|
| A | Silent suite: exit 0, no pass evidence (harness) | 11 |
| B | Count / pin / census drift (recount LAST, at freeze) | 19 |
| C | Honesty / security assertions (src review, never weaken) | 9 |
| D | A11y / perf / PWA baselines (fix src/config, not ceilings) | 11 |
| E | UI placement / shell / copy drift (src fix or ruled re-pin) | 16 |
| F | Real logic / validator failures (fix code first) | 7 |
| G | DEX-intel depth recheck pins (integration recheck, re-pin) | 3 |
| H | Route-smoke timeout under shard load (UNMEASURED, re-run alone) | 1 |
|   | Total | 77 |

11+19+9+11+16+7+3+1 = 77.

## Fix order (why this sequence)

0. **Freeze before counting.** With 30 bots adding suites, every
   Group B pin bumped now is stale before it lands (798 → 814
   during this one sweep). Do A/C/D/E/F/G first, then one Group B
   recount commit at freeze citing the exact head + discovered
   count. Never bump a pin to a number measured on a dirty tree.
1. **A + G + H first** — cheapest, scripts-only / re-measure,
   removes 15 from the board with zero src risk.
2. **F next** — the only group that may be real product bugs.
3. **C, then D, then E** — src fixes; each needs review, none is
   a pin edit. Shared roots first (see cross-group roots below):
   one vite precache fix clears 7 suites, two unlabelled inputs
   clear 2, the screens=28 ruling unblocks 4–5.
4. **B last, in one commit** — recount everything from source
   (registry/census/screen derivations), cite the recount per
   pin, refresh START-HERE banner + gap-audit + docs census in
   the same commit. Screens/parity sub-group needs the owner's
   canonical screen count ruling before its pins move.

## Cross-group roots (fix once, clear many)

- **Vite precache**: world/walletconnect chunks back in precache
  fails lazy-perf, wave9-pwa-offline-honesty, wave13-pwa-offline,
  wave3, wave4, wave5-a11y, wave6-a11y (7 suites, Group D).
  One config fix; do not raise bundle/precache ceilings.
- **Unlabelled inputs**: `src/worlds/BuiltSystemsPanel.tsx:231`
  and `src/worlds/SecureCredentialsPanel.tsx:95` fail both
  a11y-audit and wave9-test-ci-a11y-perf (Group D).
- **Screens = 28, mobile parity 25/28**: wave26, mobile-proof-25,
  inventory-dashboard, preview-browser-depth, honesty-depth2
  (Group B). One ruling (canonical screens + parity target),
  then mechanical re-pin. Do not edit pins to 28 before ruling —
  25/28 may be a real parity gap, not drift.
- **Suite-count pins**: gap-audit (794 vs 814), test-hardening
  (794 vs 815), wave41 banner (562 vs 815), i2-sweep-definition
  (count-truth derivation child fails), preview-browser-depth
  (Group B) — all the same moving count; freeze, then one bump.

## Group A — silent suites, harness only (11)

Exit 0 with no pass evidence = UNMEASURED per runner law, not
passed. Fix per suite: confirm the checks actually run (a suite
that silently skips everything must not just gain a banner),
then print an `x/y checks passed` summary / PASS line. No check
deleted, no assertion changed. Scripts-only, one commit.

| Suite | Evidence |
|-------|----------|
| all-lane-d-test.mjs | silent, exit 0 |
| all-lanes-integration-test.mjs | silent, exit 0 |
| appearance-modes-test.mjs | silent, exit 0 |
| design-assistant-test.mjs | silent, exit 0 |
| graphics-mode-test.mjs | silent, exit 0 |
| live-video-test.mjs | silent, exit 0 |
| settings-appearance-modes-test.mjs | silent, exit 0 |
| social-living-world-test.mjs | silent, exit 0 |
| trading-pro-integration-test.mjs | silent, exit 0 |
| trading-risk-integration-test.mjs | silent, exit 0 |
| wireless-connectors-test.mjs | silent, exit 0 |

## Group B — count / pin / census drift, recount at freeze (19)

Mechanical recount from the derived source each pin cites; if
the derived number is wrong, the bug is in src, not the pin.
Sub-group B-ruling (screens/parity) waits for the owner ruling
above; the rest is one freeze commit.

| Suite | Evidence |
|-------|----------|
| gap-audit-completion-test.mjs | sweep pin 794, measured 814 |
| test-hardening-adopt-test.mjs | stale-pin 794 vs discovered 815 |
| wave41-docs-census-depth2-test.mjs | START-HERE banner 562 vs derived 815 |
| i2-sweep-definition-test.mjs | count-truth-derivation child process fails |
| preview-browser-depth-test.mjs | counts/banner/matrix parity 25/28, mobile 25/25 pins |
| inventory-dashboard-test.mjs | screens 25 derived pin |
| wave26-counts-handoff-owner-queue-test.mjs | screens=28, parity 25/28 vs pin 25/25 |
| mobile-proof-25-test.mjs | 28 web worlds vs pin 25 |
| honesty-depth2-test.mjs | stale count copy src/world-camera-engine.ts:17 (6 fails) |
| fill-everything-test.mjs | free-class counts do not sum to seed |
| dated-probes-get2b-test.mjs | matrix 161 pin vs integrated rows |
| api-live-prep-seams-test.mjs | census 58 pin vs 59, group counts moved (7 fails) |
| lanes9-12-test.mjs | 8 ids mirror registry candidates pin |
| universal-connector-acquisition-test.mjs | census total 312, action counts moved |
| wave9-provider-preservation-test.mjs | proxy env-name inventory grew (names only) |
| animation-api-keys-test.mjs | "4 providers wired" pin vs current src |
| batch-c-census-test.mjs | 2,784+50=2,834 census line gone from src |
| wave6-workforce-angels-f2-test.mjs | encyclopedia importer set pin (16) vs live set |
| wave5-security-f2-test.mjs | sibling-shim importer set pin vs live set |

## Group C — honesty / security, never weaken (9)

Each is a law doing its job. Fix src/copy, or get a reviewed
baseline change with the reason recorded — never edit the test
to match unreviewed src. Secret-wall and gates first.

| Suite | Evidence |
|-------|----------|
| honesty-secret-wall-test.mjs | seed-word-array hits src/bot-embodiment.ts:56-57 |
| honesty-gates-test.mjs | 21 canExecuteTransaction():false impls + extra CAN_EXECUTE defs (all false; dedupe vs pin is integrator call) |
| honesty-colour-law-test.mjs | green+absence 9 > baseline 5 (3 fails) |
| dex-practice-evidence-test.mjs | qualitative-only + PREPARE cap note missing |
| wallet-depth-test.mjs | revoke PREPARE-only, owner signs |
| wallet-strategy-test.mjs | Galaxy counter-tap NOT_CONNECTED |
| angel-security-depth-test.mjs | alert created at DETECTED, no evidence claimed |
| api-tier7-test.mjs | Lido note law: variable, not guaranteed, observation only |
| api-tier8-test.mjs | NASA POWER note law: not a yield promise |

## Group D — a11y / perf / PWA baselines (11)

Fix the src/config; baselines are ratchets that may only shrink.
Precache root (7 suites) and unlabelled inputs (2) above.

| Suite | Evidence |
|-------|----------|
| a11y-audit-test.mjs | 2 unlabelled inputs, dim text x8, tiny text 355 > 352, violet contrast |
| wave9-test-ci-a11y-perf-test.mjs | focus:outline-none w/o ring, 8px text 21 > 19, same 2 inputs, role=button keyboard |
| visual-a11y-test.mjs | drawer targets 44px, no 9px drawer text |
| wave3-a11y-perf-appearance-test.mjs | lazy/async thumbs + precache guards |
| wave4-a11y-perf-appearance-test.mjs | stream iframe lazy/title, precache, img decode |
| wave5-a11y-perf-appearance-star-test.mjs | aria-modal Escape (22 files), img alt/async, iframe title/lazy, precache |
| wave6-a11y-perf-appearance-test.mjs | aria-modal Escape+label, precache/es2022 |
| lazy-perf-test.mjs | world chunks stay out of precache |
| wave9-pwa-offline-honesty-test.mjs | world chunks excluded from precache, CacheFirst 30d |
| wave13-pwa-offline-test.mjs | API NetworkOnly + world/walletconnect out of precache |
| preview-360-test.mjs | fixed width >360px (512px, min-w-[680px] table w/o overflow-x-auto) |

## Group E — UI placement / shell / copy drift (16)

Placement law and shell structure: fix src to the ruled
placement, or re-pin only where a later ruling superseded the
pin (cite the ruling in the commit). MAPS/GPS on the map edge,
not screen top-right, is already ruled — that one is a src fix.

| Suite | Evidence |
|-------|----------|
| paper-engines-dex-venues-test.mjs | MAPS/GPS top-right only Free-Roam/Drone |
| globe-land-test.mjs | asset bright/faded availability |
| globe-view-modes-test.mjs | web orb far-right, 44px+, dialog |
| mobile-tablet-parity-test.mjs | tablet widen / tiny-phone collapse |
| earnings-immersive-shell-test.mjs | EarningsWorld mounts shell first |
| gtadwiy-test.mjs | presence honest, smoke route 25 |
| town-cameras-test.mjs | earnings big GPS map + live/satellite/movement |
| wireless-live-test.mjs | earnings map bigger + layers |
| world-map-shell-test.mjs | living panel collapsed pill on phone, QUEUED not DONE |
| worldmap-entry-test.mjs | CesiumGlobe map-first viewport, EarningsWorld autoOpen |
| settings-roadmap-test.mjs | Roadmap first/default tab, scrollable selector |
| settings-roadmap-progress-test.mjs | snapshot counts at efa9b50 pin |
| cloud-continuity-test.mjs | UI star failover honest labels |
| living-town-test.mjs | 7 fails: towns/districts, click-only pedestrians, heat, weather, inheritance, intelligence labels, no-execute |
| store-ordering-test.mjs | for-sale honest NO_DATA pins |
| project-knowledge-clean-test.mjs | STAR text current-only |

## Group F — real logic / validator failures (7)

Treat as bugs until proven pin drift; reproduce singly first.

| Suite | Evidence |
|-------|----------|
| all-lane-c-test.mjs | bare assertion failure |
| api-outage-proof-test.mjs | Across down -> deBridge fallback; TTL cache governor (2 fails) |
| ungate-llama-shared-test.mjs | exactly-1 protocols call pin, 0 calls, then TypeError on null |
| wave2-oracle-flights-openaq-test.mjs | bare assertion failure |
| platform-inventory-completeness-test.mjs | method parsers + fallback engine: built, no consumer |
| blueprint-interface-test.mjs | validator not clean |
| encyclopedia-adoption-test.mjs | validator clean / not wired / execution disabled |

## Group G — DEX-intel depth recheck pins (3)

Each pins "previous depth assumed parallel, recheck at
integration". Integration has happened: verify the previous
depth is in base, then re-pin to the verified fact.

| Suite | Evidence |
|-------|----------|
| dex-intel-depth10-test.mjs | depth9 not in base a237276, recheck owed |
| dex-intel-depth12-test.mjs | depth11 assumed parallel, recheck owed |
| dex-intel-depth14-test.mjs | depth13 assumed parallel, recheck owed |

## Group H — UNMEASURED, re-run alone (1)

| Suite | Evidence |
|-------|----------|
| route-smoke-test.mjs | timeout >60s under 4-shard load on a shared machine; not proven failing. Re-run alone with the runner default 180s on a fresh dist before counting it either way |

## Done definition

A group is done only when its suites pass under
`node scripts/run-all-tests.mjs --only <suite>` on the commit
that claims the fix, and the final freeze sweep (single count,
clean tree, node_modules + fresh dist present, route-smoke
measured) reports 0 failed with discovered == pinned. Until
then the honest number is the last measured one: 77 failed /
798 discovered at `4bac5fd` (dirty, Dec 30), superseding the
Dec 29 72/759. No group above is fixed by this document.
