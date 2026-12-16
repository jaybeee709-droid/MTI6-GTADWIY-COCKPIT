# Wave 5 PREVIEW-DOCS-COUNTS — 2026-12-15

Base: Wave 4 integration `9693a2b`. Branch `wave5/preview-docs`,
local commit only. Rendered 360px layout on the live preview and
Daniel's live unlock-and-approve click remain **UNMEASURED** —
nothing here claims "preview verified live", a live fetch, or a
Galaxy proof. Browser Read stays Stage 0 shadow/observe:
WOULD_ALLOW / WOULD_DENY recorded, execution withheld, 0 live
fetch (tripwire-pinned).

## Preview / browser shadow depth (beyond Wave 4's 46 checks)

Checker: `scripts/preview-browser-depth-test.mjs` (Wave 5 section;
no new suite file, so the sweep count does not move).

- **360px static, scanner holes closed:** `max-sm:` / `max-md:` /
  `portrait:` / arbitrary-variant (`[&>*]:`) widths DO apply at
  360px but were invisible to the Wave 4 regex (hyphenated
  variants); also `grid-cols-[repeat(n,Npx)]` sums,
  `flex-[0_0_Npx]`, `w-[calc(100vw+Npx)]`, important modifiers,
  `columns-[Npx]`, large fixed translate/padding/margin, inline
  rem widths. Planted-shape self-proof included; `sm:`/`md:`
  widths correctly do not flag. No current violations in `src/`.
- **No credentials in records:** refusal reasons no longer echo
  the branch segment or host (both land verbatim in audit/Ledger;
  a subdomain or branch-shaped segment can carry a token).
  Secret-shaped host/path URLs are `REFUSED_SECRET_SHAPED` with
  page `(unrecorded)`; `sanitizeBrowserFetchUrlForRecord` returns
  `(unrecorded)` for them. Secret-shaped questions are refused at
  proposal time (no proposal, nothing recorded) and at gate
  step 7. `capFetchReturn` no longer returns/notes the matched
  secret text (fixed `SECRET_SHAPED` marker), sanitizes the
  provenance source URL, and does not echo a secret-shaped
  question. Decision records never carry a secret-shaped actor id.
- **Encoded-separator path confusion refused:** `%2f` / `%5c` /
  double-encoded `%252f` / `%255c` / `%252e` in the pathname is
  `REFUSED_SSRF_GUARD` client- and gateway-side. Before this,
  raw `.../development/..%2fmain/README.md` passed the prefix
  check (WOULD_ALLOW in shadow; a decoding fetcher could have
  traversed out of the development scope if live fetch were ever
  separately authorized).
- **Gateway parity** (`netlify/functions/mti6-proxy-browser.mjs`,
  the binding guard): non-default port refused; secret-shaped
  URL/question refused; query/fragment stripped before fetch and
  from the envelope record (`requestedUrl` is path-only);
  `isPrivateAddress` widened to client parity (CGNAT 100.64/10,
  link-local fe80::/10 incl. fe81::, unique-local fc00::/7 incl.
  fd12::, IPv4-mapped hex form); `SECRET_SHAPE` widened to
  `src/secret-pattern.ts` parity. Gateway tests use injected
  fetch/DNS only — 0 real fetches.

## Docs / counts refresh at Wave 4 state (`9693a2b`)

Canonical set in `docs/COUNTS-REFRESH-2026-12-15.md`, banner in
`docs/START-HERE-2026-12-14.md`, derivation in
`scripts/count-truth-derivation.mjs`:

- Web screens **25**; API panel **84 keyless + 7 keyed seams**
  separate (Tier 15/16 candidates `NOT_CONNECTED`, outside every
  count, health `UNMEASURED`); assigned-principal registry
  91 entries / 82 wired (different universe; 84+7=91 coincidence
  only); DEX58 **53+2+3+0 = 58** (never collapsed, execution
  DISABLED); mobile **20 sections, parity 20/25** (embedded 1,
  gap 4); sweep **232 runner-discovered suites at `9693a2b`**
  ("sweep 190" stays RETIRED).
- `docs/MOBILE-PARITY-MATRIX-2026-12-15.md` regenerated (107
  knowledge-data modules/exports, 50 component files, truth-label
  census current); `mobile/README.md` component count 45 → 50.
- Dated historical bodies keep at-base strings under superseded
  banners; living surfaces carry the Wave 4 set.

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
