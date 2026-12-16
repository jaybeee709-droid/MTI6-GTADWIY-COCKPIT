# Independent completion gap audit — 2026-12-16, base 3009c27

Lane `lane-gap-audit`, independent of the Wave 70–97 census chain.
Every headline count below was re-derived from its primary
registry/code, not copied from a census doc. Execution DISABLED,
`canExecute` false, runtime NOT_ACTIVATED, enforcement OFF.
No push, no keys, no money, screens family untouched.

Built by this lane (the safe remainder found):

- `src/gap-audit-completion.ts` — derived-count audit, explicit
  web→mobile section bijection, owner-gated register, injectable
  snapshot so the checker can be mutation-probed.
- `scripts/gap-audit-completion-test.mjs` — harness below
  (sweep suite 441).
- This doc.
- Sweep banner refresh 440→441 in `docs/COUNTS-REFRESH-2026-12-15.md`
  and `docs/START-HERE-2026-12-14.md` (the derived-count FLAG
  this lane's new suite triggers; history chain preserved).

## Verdicts: the six counts

| Claim | Derived from | Result |
|---|---|---|
| screens 25 | `WORLDS` in `src/app-types.tsx` (25 entries, unique, home `globe` = World Map) | **25 ✓** |
| mobile 25/25 | `sections` in `mobile/src/data/sections.ts` (25, unique) joined to web by explicit map | **25/25 structure ✓, device proof UNMEASURED** |
| earning 19 | `BUILT_WALKTHROUGHS_1_TO_19` (#1–#19, no numbering gap) + 18 walkthrough files/panels (Honeygain #1 has neither), web panels == mobile panels, catalogue 101, queue remainder 7 | **19 ✓** |
| API 84+7 | `API_TIER_KEYLESS_COUNT` = Tiers 1–14 × 6 providers in `packages/knowledge-data/src/api-tier-metadata.ts`; `KEYED_SEAMS` = lifi, relay, openaq, nasa-firms, coinmarketcap, helius, locationiq | **84+7 ✓** |
| DEX 58 | `CRYPTO_WORKSPACES` (58 unique) + `dex58Partition()` 53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg; parked flips ai-compute, modular, cex-intelligence, flipsApplied 0 | **58 ✓, never "58 live"** |
| sweep 440 | `scripts/*-test.mjs` discovered by `run-all-tests.mjs --list` at base (runner excludes itself; 441 files on disk incl. the runner) | **440 at base ✓; 441 incl. this audit's harness** |

Totals are per surface, never summed. UNKNOWN ≠ 0, UNMEASURED
≠ passed, KEY STORED ≠ CONNECTED throughout.

## Gaps and conflations found (recorded, not papered over)

1. **Two different 84s.** Tier 15–28 NOT_CONNECTED candidates are
   also 84 (14 tiers × 6, all unique, DeepSeek absent), outside
   the 84+7 panel. Same number, different denominator. Any
   sentence quoting "API 84" without naming which 84 is
   ambiguous; the audit module carries both under distinct
   names (`apiKeylessPanel` vs `apiTier15To28Candidates`) and
   has no combined API total.
2. **Waves 91–97 are literal stubs.** Each `src/wave9{1..7}-*.ts`
   is a ~450-byte constant + claim filter, each doc one line,
   each test a string-contains check (~265 bytes). They assert
   the census; they do not derive it. This audit is the
   derivation those waves name. Waves 77–90 are real modules
   (~3–5.6 KB) by contrast.
3. **Mobile parity is a mapping, not id equality.** 21 section
   ids match web verbatim; 4 are renamed (`crypto`→`crypto-world`,
   `bots`→`bot-ops`, `wallet`→`urban-wallet`,
   `accounts-finance`→`accounts`). The bijection is now pinned
   in code. Mobile also titles the home section "World Globe"
   while web renamed it "World Map" (route id `globe` unchanged
   both sides) — a naming gap in the screens family, recorded
   here, not edited in the background.
4. **CI does not run the sweep.** `.github/workflows/workforce-ci.yml`
   runs tsc + build + 7 workforce harnesses + route-smoke.
   The other ~433 suites are UNMEASURED in CI, not passed.
   Wave 91 scoped the workflow change as prep-only/no-push, so
   this lane records the exact diff prep instead of landing it:
   add after the build step a step
   `node scripts/run-all-tests.mjs --require-dist`
   (build already precedes it, so route-smoke's dist gate is
   satisfied; `--shard k/n` exists if wall-clock needs splitting).
   Landing it is a parent/Daniel call because CI duration and
   any environment-only failures are UNMEASURED until it runs there.
5. **Stale-but-load-bearing earning header.**
   `packages/knowledge-data/src/earning-catalogue-depth.ts` still
   describes walkthroughs #1–#9 built with Fetch parked as #10,
   and its `BUILT_WALKTHROUGH_IDS` expands Surveys #4 into 6
   catalogue ids. Wave 76's queue remainder is computed by
   filtering that queue against the #1–#19 list, so the stale
   header does not corrupt the remainder (7 cashback ids:
   ibotta, upside, rakuten, honey, befrugal,
   capital-one-shopping, lolli; profitability UNKNOWN,
   NOT_CONNECTED, spend-already-planned only). Rewriting the
   built-list would move pinned catalogue counts across many
   suites; recorded here, not silently rewritten.
6. **Historical Gener8-gap notes** in the FaucetCrypto (#16),
   DutchyCorp (#17), and CoinGecko Candy (#18) walkthroughs
   still say Gener8 #15 is an owed gap "in base e95dee7/3f35e5f".
   That was true at those bases; Gener8 #15 and TopCashback #19
   are built at 3009c27 and the sequence has no gap. The notes
   are dated records, left as history.

## Safe remainder: built vs deliberately not built

Built: the three files above. That was the only safe buildable
remainder found that adds evidence rather than count.

Not built, with reason (also in `SAFE_REMAINDER` in code):

- Earning walkthrough #20 (Ibotta): needs web+mobile panels
  (screens family, untouched in background) and vendor terms
  not recorded in this repo — building it would assert
  unverified facts. Profitability stays UNKNOWN.
- API Tier 29 hunt catalog: more UNVERIFIED NOT_CONNECTED
  names add count, not capability; wiring any tier is a
  future authorized wave (docs verify, keyless probe, 429 =
  hard stop, governed fetcher+panel, derived counts same commit).
- CI sweep step: prep recorded in gap 4 above; landing is gated.
- Mobile "World Globe" → "World Map" title: screens-family
  string; recorded in gap 3.
- Earning-catalogue header rewrite: recorded in gap 5.

## Owner-gated remainder, exact

Nothing below is background-buildable. Each row needs Daniel's
specific yes, his device, his dashboard hands, or his money
decision; silence is not approval and a blanket build
instruction covers none of it. (Machine-readable copy:
`OWNER_GATED_REMAINDER` in `src/gap-audit-completion.ts`.)

1. **Push / main / PR #1 / production** — Daniel's tap to push;
   separate specific yes to merge PR #1 (HOLD), touch main
   (frozen), or deploy production.
2. **Keys (Netlify dashboard only, never chat)** — CoinGecko var
   as `MTI6_COINGECKO_API_KEY`; CoinMarketCap and NASA FIRMS
   keys dashboard-to-Netlify; fresh LocationIQ token (the
   revoked one is unusable, `geo.geocode` NOT_CONFIGURED);
   Claude keys lapse 2026-12-18 per Daniel's ruling, no replacement.
3. **Stuck API signups** — Daniel's pick and hands: Reown setup,
   LI.FI/OpenAQ verification, Relay sign-up, Helius.
4. **Galaxy A14 5G device proof (UNMEASURED)** — Deploy Preview
   unlock + Browser Read APPROVE (SHADOW) click, rendered
   360px check, restart persistence proof.
5. **Manasseh/Dan ruling** — code says Manasseh canonical / Dan
   legacy alias; the record says Dan kept / Manasseh reserved.
   Flag only until Daniel rules.
6. **Runtime label + activation** — runtime NOT_ACTIVATED,
   enforcement OFF, F2-OPEN-1 OPEN flag; activation needs its
   own authorization.
7. **DEX flips** — rule each parked flip in his own words:
   ai-compute, modular, cex-intelligence. Partition
   53+2+3+0 and flipsApplied 0 until then.
8. **Browser live fetch** — Stage 0 shadow only
   (WOULD_ALLOW/WOULD_DENY recorded); bots do not browse,
   sign in, or submit forms until Daniel rules live fetch.
9. **API Tier 15–28 wiring** — 84 candidates stay NOT_CONNECTED
   outside the 84+7 panel until a wiring wave is authorized
   per tier.
10. **Earning queue joins** — the 7 cashback remainder members
    are owner-only join decisions outside MTI6; nothing joins,
    spends, or connects from inside the cockpit.
11. **Wallet/money** — public wallet address/chains only if
    Daniel ever connects read-only; execution DISABLED by
    design, `canExecuteTransaction()` always false.
12. **Open Q rulings** — Q1/Q2/Q2a not ruled in Daniel's own
    words (Q2 deferred in code); Q3 worker recall not yet put
    to him.

## Verification

- `node scripts/gap-audit-completion-test.mjs` — derived counts,
  filesystem sweep/candidate measurement, mutation probes
  (dropped ids, API drift, collapsed-live DEX, sweep drift all
  flagged), owner-gated register pin, fetch tripwire.
- `npx tsc --noEmit` clean; `npm run build` clean (dist built
  for route-smoke, icons regenerated by prebuild reverted).
- Full sweep `--require-dist` in 4 parallel shards: first run
  439/441 — the 2 failures were the derived-count FLAGs
  (`i2-sweep-definition`, `preview-browser-depth`) demanding
  the 440→441 banner refresh above; both pass after it
  (7/7 and 95/95). Second run 440/441 — `f3-audit-chain`
  failed one check under 4-shard parallel load and passes
  solo 47/47 (timing flake, unrelated to this lane's files).
  Every suite passed at final code across those runs; no
  single clean 441/441 sweep is claimed.
