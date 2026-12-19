# Docs Truth Refresh — 2026-12-19 (docs-truth lane)

Base: `3377120` on development. Docs only; no code, registry,
route, provider, queue-state, or execution change in this lane.
Local commit only — integrator/owner decides any push.
No secrets in this file.

## Head truth (verified in-lane 2026-12-19)

- Development head at lane base: `3377120`
  ("Docs save everything + next chat start here 2026-12-19"),
  a docs commit on `d38432c` (world feeds). Docs that said
  "head was `d38432c`" were stale by their own landing commit;
  corrected in `docs/NEXT-CHAT-START-HERE-2026-12-19.md` and
  by addendum in `docs/HANDOFF-2026-12-19-SAVE-EVERYTHING.md`.
- Main: `f785c45`, frozen, untouched.
- PR #1: head = development tip `3377120` at lane check
  (`git ls-remote origin refs/pull/1/head`), HOLD, unmerged.
  Production untouched.
- Older living-banner base `a237276` (Wave 14 counts banner)
  is not an object in this repository — it was a lane-local
  integrator base cherry-picked onward. It stays in dated
  bodies as history; cite `3377120` (or a re-verified newer
  head) as the repo head, never `a237276`.

## Counts re-derived from code at `3377120`

Method: `node scripts/count-truth-derivation.mjs` plus the
named source counts below. Derived, never copied from prose.
Totals are parts that sum to the stated total; different
universes are never summed together.

| Surface | Derived count | Source |
| --- | --- | --- |
| Web screens | 25 (menu world ids 11) | `WORLDS` / `MENU_WORLD_IDS` in `src/app-types.tsx` |
| Mobile | 25 sections = 4 tab + 21 stack; parity 25/25, gaps none | `mobile/src/data/sections.ts` vs `WORLDS` |
| API panel | 84 keyless = 14 tiers x 6, + 7 keyed seams separate | `packages/knowledge-data/src/api-tier-metadata.ts` |
| Assigned-principal registry | 91 entries = 19 + 49 + 23; 82 wired = 19 + 43 + 20 | `api-registry-catalog-1/2/3.ts` |
| DEX58 | 53 live-leg + 2 structured + 3 gated/no-feed shell + 0 no-live-leg = 58 | `dex58Counts()`; flips flagged only, flipsApplied 0 |
| Sweep | 519 runner-discovered suites (of 546 files in `scripts/`) | `/-tests?\.mjs$/` excluding `run-all-tests.mjs` |
| Gateway | 76 `case` actions | `netlify/functions/mti6-proxy.mjs` |
| Connection Control Center seed | 57 rows = 20 LIVE + 1 DELAYED + 1 STALE + 2 DISCONNECTED + 21 NOT_CONNECTED + 11 NO_DATA + 1 ERROR | `CONNECTION_SEED` in `src/connection-control-center.ts` |
| Netlify functions | 39 files | `netlify/functions/` |
| Docs | 367 files in `docs/` after this file (365 Markdown) | directory listing at lane base + this file |
| Earning walkthroughs | 19 built, #1-#19 complete | `src/wave76-final-census.ts` sequence |
| Encyclopedia | 2,784 records, all UNVERIFIED | census pins in `src/encyclopedia-adoption.ts` |

Notes on honesty:

- Sweep 519 is discovered, not passed. A sweep result is
  passed / failed / skipped-unmeasured over 519 at a named
  commit; SKIPPED-UNMEASURED never counts as passed, and
  route-smoke's 89 checks are a different denominator. The
  previous living value 483 (wallet-api-key-seams `260713d`)
  and every earlier value are history.
- API panel 84 + 7 and registry 91 are different universes;
  84 + 7 = 91 is arithmetic coincidence, never a panel total.
  Tier 15-28 candidates stay NOT_CONNECTED outside the panel.
- CCC 57-row statuses are recorded statuses dated
  2026-12-18/19 in code. This docs lane did not re-probe any
  provider, so no row is re-claimed LIVE by this refresh.
  The handoff snapshot line "catalog 503 rows, 18-19 LIVE,
  gateway ~75 actions" is an earlier, different-universe
  snapshot: gateway is now derived as 76 actions; the 503-row
  catalog figure was UNMEASURED by this lane and must not be
  cited as current without a fresh derivation.
- Bots 58/58 are presenters (presentation only, never live);
  Angels 7 APPROVED (approval is not activity); mobile
  device proof remains UNMEASURED.
- Execution truth in code: `CAN_EXECUTE = false`, flash kill
  HALTED, $10 total test cap, $0 spent, paper Arena A/B is
  PAPER. An owner policy cap is not code execution authority;
  no doc in this refresh flips any execution state.

## Queue truth

Current queue = the pending-taps list in
`docs/NEXT-CHAT-START-HERE-2026-12-19.md`, snapshot
2026-12-19 at `3377120`, one tap at a time, each item to be
re-checked live before acting. Dated queue docs
(`docs/ACQUISITION-QUEUE-2026-12-15.md`,
`docs/FREE-SIGNUP-QUEUE-2026-12-16.md`,
`docs/WAVE26-COUNTS-HANDOFF-OWNER-QUEUE-2026-12-16.md`) are
snapshots: where they differ from the 2026-12-19 snapshot
(e.g. Groq/OpenWeather/Finnhub/Alpha Vantage moved from
queued to measured-LIVE recorded rows; DexPaprika, OpenAQ,
AssemblyAI, Coinbase view-only, Railway relay, Cloudflare
redeploy, Mapbox/NVIDIA/Pyth, watch-only wallet address,
Tailscale, OneDrive, preview unlock still pending taps),
the 2026-12-19 snapshot wins and the dated body is record.
Parked stays parked (AWS, Uphold full-access, Google prepay)
with no reminders until Daniel raises it. Silence is not
approval; a stored key/seam is not a connected provider.

## What this lane changed (docs only)

- `docs/NEXT-CHAT-START-HERE-2026-12-19.md` — head corrected
  to `3377120`, counts section added, queue snapshot dated,
  execution policy vs code truth separated.
- `docs/COUNTS-REFRESH-2026-12-15.md` — 2026-12-19 banner
  (sweep 519) over the Wave 14 banner; dated addendum;
  body kept as history.
- `docs/START-HERE-2026-12-14.md` — counts banner line only
  refreshed to `3377120` / sweep 519; dated body untouched.
- `docs/HANDOFF-2026-12-19-SAVE-EVERYTHING.md` — addendum
  naming `3377120` as its landing head; snapshot body kept.
- `.github/copilot-instructions.md` — section 5 refreshed to
  `3377120`, sweep 519, pickup-doc pointer updated; mobile
  25 sections / parity 25/25 pins preserved verbatim.
- `README.md` — start-here pointer, development-only rule.
- This file.

## Verification

- `node scripts/count-truth-derivation.mjs`: exit 0 after
  refresh (was 2 FLAGs: sweep 519 missing from COUNTS and
  START-HERE banner). All living docs carry the derived set.
- Doc-pin / counts suites, all exit 0 in this lane:
  wave96-docs-census 3/3, wave41-docs-census-depth2 14/14,
  wave55-docs-counts-census-preservation 8/8,
  wave68-docs-counts-census-preservation-depth2 5/5,
  wave26-counts-handoff-owner-queue 21/21,
  wave27-census-hardening 13/13 (first run timed out at
  120s under parallel-lane load, passed on retry),
  api-panel-truth 21/21, api-counts-derivation 17/17,
  dex58-count-derivation 18/18, honesty-counts 42/42
  (first run timed out at 120s under load, passed on
  retry), preview-browser-depth 95/95 (includes the Wave 6
  derived-counts doc pins).
- Build/smoke: NOT completed in this lane — contention, not
  a code result. `npm run build` was OOM-killed (exit 137)
  in `tsc` and a capped-heap `npx vite build` retry timed
  out at 540s in transform, with sibling lanes holding load
  average 18-35 on the shared machine. This lane changes
  docs only (app code byte-identical to base `3377120`,
  whose parent `d38432c` commit message records smoke
  89/89); the integrator must still run build + route
  smoke 89 + bundle budget on the combined stack in a quiet
  window before any push is called done. Smoke is owed,
  not passed, by this lane.
- Diff inventory: docs/instructions only (see list above);
  prebuild-generated tracked icons were restored, generated
  public assets and `node_modules` symlink are not committed.


## Unmeasured / owed

- Full 519-suite sweep result at `3377120`: not run by this
  docs lane (integrator, quiet window). Discovered 519 must
  not be reported as passed.
- Live provider re-probes, Deploy Preview 360px rendered
  check, Galaxy on-device proof: UNMEASURED here, owed by
  their lanes; preview unlock is still a pending owner tap.
- 503-row catalog figure: UNMEASURED, needs a named
  derivation before anyone cites it again.
