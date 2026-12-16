# Wave 7 HANDOFF / COUNTS — 2026-12-15 (lane I, docs only)

Base: Wave 5 integration `e2056f6` (`integration-wave5`).
Branch `wave7/docs-counts`, local commit only — no push, no
main/PR #1/production, no money, no secrets, no screens, no
code files touched. Every count below was re-derived from code
at `e2056f6` on 2026-12-15, not copied from a prior doc.
Re-verify the live head before citing any of this; sibling
Wave 6/7 lanes may move counts (especially sweep N and mobile
parity) before integration.

## Canonical count set at `e2056f6`

| Count | Value | Derived from (code) | Checker (read-only) |
|---|---|---|---|
| Web screens | **25** | `WORLDS` ids in `src/app-types.tsx` (menu subset 11) | `scripts/count-truth-derivation.mjs` OK |
| API panel | **84 keyless + 7 keyed seams, separate** | 14 tiers × 6 in `packages/knowledge-data/src/api-tier-metadata.ts`; 7 distinct `MTI6_*_KEY` seam env names in the same file | count-truth OK; `api-counts-derivation-test` 17/17; `api-panel-truth-test` 21/21 |
| DEX58 | **53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58** | `workspacePanelCoverage()` / `dex58CountsLine()` (`src/dex58-immersive.ts`) | `honesty-counts-test` 42/42; `dex58-count-derivation-test` 18/18 |
| Mobile parity | **23 sections (4 tab + 19 stack), dedicated parity 23/25, embedded-only 0, gap 2** | `mobile/src/data/sections.ts` vs `WORLDS`; gaps exactly `web-bot-work` + `data-analytics` | count-truth OK; `scripts/mobile-parity-matrix.mjs --check` all PASS (24 screen files, 51 component files, 110 knowledge-data modules/exports) |
| Bots | **58/58 presenters — presentation only, never live** | `CRYPTO_WORKSPACES.length` = 58, `botRegistryAudit()` presentersAssigned 58, presentationOnly 58 (`src/workforce-assignments-audit.ts`, `src/bot-presenter-layer.ts`) | `workforce-assignments-audit-test` 13/13 |
| Angels | **7 APPROVED in registry — approval is not activity** | 7 × `approval: 'APPROVED'`, 0 UNVERIFIED in `packages/knowledge-data/src/angel-registry.ts`; ACTIVE/STANDBY derive from recorded alerts only (`angelApprovalLine`, `src/workforce-truth.ts`) | `wave5-workforce-angels-test` 24/24 (3 PARKED); `wave4-workforce-truth-test` 29/29 (3 PARKED) |
| Sweep | **239 runner-discovered suites at `e2056f6`** | definition below | `i2-sweep-definition-test` 7/7; `run-all-tests.mjs --list` = 239 |

Never collapse or round up: DEX58 is never "58/58 live" and
never "56/58 live" (that was mount arithmetic, retired);
API is never "91" (84 + 7 is two universes — the
assigned-principal registry is a third: **91 entries / 82
wired**, catalogs 19 + 49 + 23 = 91, `wired: true`
19 + 43 + 20 = 82; the arithmetic coincidence is not a
citable total). A keyed seam is a prepared pipeline, not a
connected provider: all 7 (LI.FI, Relay, OpenAQ, NASA FIRMS,
CoinMarketCap, Helius, LocationIQ) stay NOT_CONFIGURED until
Daniel places keys in Netlify env himself, never in chat.
Tier 15/16/17 candidates are NOT_CONNECTED and outside every
count above; provider health is UNMEASURED. DEX execution
stays DISABLED and `canExecute` stays false everywhere.

## Sweep definition (the only citable form)

"Sweep N" means exactly: N = suites discovered by
`scripts/run-all-tests.mjs` at a named commit — files in
`scripts/` matching `/-tests?\.mjs$/` excluding the runner
itself. At `e2056f6` that is **239 discovered**. A sweep
result is reported as passed / failed / skipped-unmeasured
over that N; SKIPPED-UNMEASURED never counts as passed, and
check counts inside a suite (e.g. route-smoke's 89) are a
different denominator. The historical "sweep 190" claim stays
RETIRED (undefined, UNMEASURED — never cite it as measured).
Adding a suite moves N, so always cite the commit with the
number: "sweep 239 discovered at `e2056f6`". This lane added
no suite file, so N does not move here. Note for integration:
fresh worktrees have no `node_modules`, so esbuild-dependent
suites fail with ENOENT until deps are installed/linked —
that is an environment gap, not a suite failure, and must
not be reported as either a pass or a code regression.

## What was stale, and what this lane changed (docs only)

- `docs/COUNTS-REFRESH-2026-12-15.md` and the banner in
  `docs/START-HERE-2026-12-14.md` still carried the Wave 4
  set (mobile 20/25, sweep 232 at `9693a2b`). Wave 5
  integration moved mobile to 23/25 and sweep to 239, but
  only the derivation script and parity matrix were updated
  (`e2056f6`). This lane adds a Wave 7 superseding banner to
  both living docs pointing here. Historical bodies are left
  as record under the banner (policy in COUNTS-REFRESH; also
  pinned by `preview-browser-depth-test`, which checks the
  Wave 4 strings remain present as history).
- This file is the Wave 7 handoff/counts record. Dated
  historical docs elsewhere keep their at-base strings;
  stale strings inside a bannered body are history, not
  current claims.

## Flag only — Daniel rules, nothing changed here

- **W3-4-MANASSEH-FLAG (PARKED):** code seats MANASSEH
  canonical / DAN legacy alias (`e557854`;
  `docs/MANASSEH-CANONICAL-RULING-2026-12-14.md` claims an
  owner ruling 2026-12-14) vs Constitution v1.2 §22.1
  item 19 keep-Dan / Manasseh reserved. Daniel's
  confirmation is not on the parent record. No
  canonicalization, alias, or roster change in this lane.
- **W3-4-RUNTIME-HOLD-FLAG (HOLD):** mission dispatch is
  HOLD (WF-1A-3, `attemptDispatch` always refuses) while
  `RUNTIME_STATE=OPERATIONAL` / `RUNTIME_GATE.state=OPEN`
  labels cite a 2026-12-14 gate opening. Behaviour is HOLD;
  labels conflict. No gate flipped, no runtime activation,
  workers-active stays heartbeat-derived (unmeasured ≠ 0).

These two are the only conflicts flagged by this lane.
Anything else that looks inconsistent in a dated doc is
superseded history unless a checker above says otherwise.

## Still UNMEASURED / parked (not claimed anywhere above)

Rendered 360px overflow on the live preview, Daniel's live
unlock-and-approve Browser Read click (Stage 0 shadow only:
WOULD_ALLOW/WOULD_DENY recorded, 0 live fetch), Galaxy
install/restart persistence, provider health, and any live
worker activity. Exact next steps for Daniel stay: after
integration + his push tap, verify in Deploy Preview on the
Galaxy; rule on Manasseh/Dan and the Runtime labels when
ready; place any API keys dashboard-to-Netlify himself.

## Integration / conflict risk

Docs only, three files, no code: conflict risk is LOW and
limited to the two banner hunks if another lane edits the
same living docs (COUNTS-REFRESH header, START-HERE line 3).
If a sibling lane adds suites or mobile sections, sweep N /
parity in this file are at-`e2056f6` values — re-derive with
the checkers in the table at the integration head and update
the banner numbers rather than merging them blindly.
