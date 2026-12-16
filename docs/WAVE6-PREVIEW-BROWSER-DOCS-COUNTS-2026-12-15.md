# Wave 6 PREVIEW-BROWSER-DOCS-COUNTS — 2026-12-15

Base: Wave 5 integration `e2056f6`. Branch
`wave6/preview-browser-docs`, local commit only. Rendered 360px
layout on the live preview and Daniel's live unlock-and-approve
click remain **UNMEASURED** — nothing here claims "preview
verified live", a live fetch, or a Galaxy proof. Browser Read
stays Stage 0 shadow/observe: WOULD_ALLOW / WOULD_DENY recorded,
execution withheld, 0 live fetch (tripwire-pinned).

## Preview / browser shadow depth (beyond Wave 5's 73 checks)

Checker: `scripts/preview-browser-depth-test.mjs` (Wave 6
section; no new suite file, so the sweep count does not move).

- **360px static, stacked variants:** Wave 5's scanner required
  every variant to be `max-*`/`portrait`/arbitrary, so
  `hover:max-sm:w-[500px]`, `dark:w-[500px]`, and
  `group-hover:min-w-[30rem]` were invisible — state variants do
  apply at 360px in that state. Now any variant chain without a
  min-breakpoint (`sm:`/`md:`/`lg:`/`xl:`/`2xl:`/`min-[...]:`/
  `landscape:`/`print:`) applies. Also newly scanned:
  spacing-scale widths under stacked variants (`hover:w-96`),
  `size-[Npx]`, offset/padding spacing scale (`left-96`, `p-96`),
  arbitrary `indent-[Npx]`, `w-[calc(100%+Npx)]`, `w-[110%]`,
  grid fixed tracks **plus same-attribute gap** arithmetic
  (`grid-cols-[170px_170px] gap-8` = 372px), repeat/minmax
  grids with gap, inline `flexBasis`. Planted-shape self-proof
  plus min-breakpoint negatives; no current violations in
  `src/` (572 files).
- **Percent-encoded secrets refused, never recorded:**
  `ghp%5f…` (and double-encoded `ghp%255f…`) is the same
  credential after any downstream decode, but the raw secret
  pattern missed it — it passed the allowlist, was recorded
  verbatim in proposal/page/objective, and at the gateway was
  fetched and echoed. `containsSecretShape()` (client) and its
  gateway twin now bounded-decode (3 passes) for the test only;
  the decoded form is never recorded or returned. Applies to
  URL host/path, question, fetched text, and `capFetchReturn`.
- **Record masking on every record path:** credential/http/
  port/private refusals previously recorded the pathname
  verbatim in `page`, leaking a secret-shaped path on exactly
  the URLs refused for carrying credentials — `page` is now
  `(unrecorded)` whenever host/path is secret-shaped (refusal
  codes unchanged). Direct `requestBrowserFetch` callers (no
  proposal) could land a secret-shaped question, instruction,
  actor id, or mission id in Ledger/audit verbatim; all record
  fields are now masked via `recordSafeText()`. Hand-crafted
  proposal objects past `createBrowserReadProposal` are
  re-sanitized at decide time (DENY and APPROVE). Grant
  scope/reason and permission-denial reasons are masked too.
- **Gateway parity:** encoded-secret path/question refused;
  secret-shaped `missionWorkId` refused (was echoed in the
  envelope); unknown-parameter errors no longer echo the key
  name (it could be credential-shaped); mission/question record
  caps added; encoded secret in fetched text refused
  recursively. Injected deps only — 0 real fetches.

## Docs / counts refresh at Wave 5 state (`e2056f6`), derived

> Integration update: Wave 6 mobile landed parity **25/25**
> (25 sections, gaps none) and Wave 6 lanes moved sweep to
> **246**; living docs (COUNTS / START-HERE / copilot) carry
> those derived values. The 23/25 + 239 set below is the
> at-base lane record, superseded as current.

Canonical set in `docs/COUNTS-REFRESH-2026-12-15.md`, banner in
`docs/START-HERE-2026-12-14.md`, copilot instructions fixed
(mobile 14 sections was stale):

- Web screens **25**; API panel **84 keyless + 7 keyed seams**
  separate (Tier 15/16/17 candidates `NOT_CONNECTED`, outside
  every count, health `UNMEASURED`); assigned-principal
  registry 91 entries / 82 wired (different universe; 84+7=91
  coincidence only); DEX58 **53+2+3+0 = 58** (never collapsed,
  execution DISABLED); mobile **23 sections, parity 23/25**
  (embedded 0, gaps web-bot-work, data-analytics); sweep
  **239 runner-discovered suites at `e2056f6`** ("sweep 190"
  stays RETIRED).
- **Derive, don't hardcode stale:** `count-truth-derivation.mjs`
  now derives screens/API/seams/registry/mobile parity+gaps/
  sweep from code and FLAGs living docs that don't carry the
  derived values; the depth suite derives DEX58 from
  `dex58Counts()`; `mobile-parity-matrix.mjs --check` checks
  structural invariants and prints the derived census instead
  of pinning 23/19/24. If the Wave 6 mobile lane closes the
  last gaps to 25/25, integration updates docs to the derived
  values the scripts print — no code pin hunt, and 25/25 is
  not pre-claimed here before that code lands.

## Still UNMEASURED / parked

Rendered 360px overflow (home/lock + drawer, STAR orb portrait,
GSI button) on the live preview, Daniel's unlock-and-approve
click, Galaxy install/restart persistence, and any live
`browser.fetch` (needs its own Daniel ruling + build; shadow
WOULD_ALLOW grants no execution). Exact next step for Daniel:
after integration + his push tap, open the deploy-preview link
on the Galaxy (or fresh-profile 360px window), unlock, approve
one Browser Read proposal, and file PASS/FAIL/BLOCKED with head
+ screenshot per the preview-gate record header.
