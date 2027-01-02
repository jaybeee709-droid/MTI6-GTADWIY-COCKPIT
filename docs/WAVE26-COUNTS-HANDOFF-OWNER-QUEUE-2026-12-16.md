# Wave 26 — Counts re-derive, handoff, owner queue (2026-12-16)

> **2027-01-01 laneD2 recount (c32cb4ef):** Web screens **28**; mobile
> **25 sections** (4 tab + 21 stack), parity **25/28**, gaps stocks,
> markets, cameras; device proof UNMEASURED here. Wave26 values above
> are history where they differ.

Base: `a237276` (Waves 10–13 integration, sweep 289). This wave
adds documentation and one derivation test only. It changes no
screen, route, registry, provider, or execution state.
Execution: **DISABLED** (`CAN_EXECUTE = false`); flags only.
No push, main, PR #1, production, money, secrets, or account
action is authorized or performed by this document.

## Counts re-derived from code at base `a237276`

Derivation: `node scripts/count-truth-derivation.mjs` (exit 0 at
base) plus `src/dex58-count-derivation.ts` for DEX58. Counts are
derived, never pinned from prose; if a sibling lane moves one,
update the living docs to the derived value — never hunt a code
pin to make prose true.

- Web screens **25** (`WORLDS` ids in `src/app-types.tsx`;
  menu world ids 11, a different denominator).
- Mobile **25 sections** (4 tab + 21 stack), dedicated parity
  **25/25**, embedded-only 0, gap 0. Section states are honest
  shell states (NOT_CONNECTED / UNVERIFIED / UNAVAILABLE /
  UNKNOWN / UNMEASURED), not live-data claims; Galaxy on-device
  proof is Daniel's and UNMEASURED here.
- API panel **84 keyless + 7 keyed seams** (separate, never
  "91"): 84 = 14 tiers × 6 governed keyless providers; the 7
  keyed seams (LI.FI, Relay, OpenAQ, NASA FIRMS, CoinMarketCap,
  Helius, LocationIQ) are NOT_CONFIGURED until Daniel places
  keys in Netlify env. Tier 15–19 candidates are NOT_CONNECTED
  outside the panel. Assigned-principal registry is a different
  universe: **91 entries / 82 wired** (catalogs 19 + 49 + 23;
  `wired: true` 19 + 43 + 20). That 84 + 7 also equals 91 is
  arithmetic coincidence, never a citable panel total.
- DEX58 **53+2+3+0 = 58**: 53 live-leg + 2 structured (globe,
  encyclopedia, RECORDED_ONLY) + 3 gated/no-feed shell
  (ai-compute, modular OWNER-GATED; cex-intelligence NO
  CANONICAL FEED; mounted, never rendered) + 0 no-live-leg.
  Correct line form: "53/58 LIVE-LEG + 2 STRUCTURED + 3
  GATED/NO-FEED + 0 NO LIVE LEG". STRUCTURED is not LIVE;
  quoted "56/58 live" was mount arithmetic and stays retired.
  Rendering the 3 shells still needs an owner ruling; depth-8
  flips are flagged only, never flipped by a lane.
- Sweep **defined**: "sweep N" = N suites discovered by
  `scripts/run-all-tests.mjs` at a named commit — files in
  `scripts/` matching `/-tests?\.mjs$/` excluding the runner
  itself. At base `a237276` N = **289**. This wave adds 1 suite
  and Wave 27 adds 1, so Waves 26+27 integration re-derives to
  **291** before any Waves 14–25 suites land; the final
  integrator must re-run the derivation and write the then-true
  N with its commit. A sweep result is passed / failed /
  skipped-unmeasured over that N; SKIPPED-UNMEASURED never
  counts as passed, route-smoke's 89 checks are a different
  denominator, and the historical "sweep 190" stays RETIRED
  (undefined, UNMEASURED).
- Unchanged denominators: route smoke 89, interaction modes
  31, bots 58/58 presenters (presentation only, never live),
  Angels 7 APPROVED (approval is not activity), earning
  walkthroughs 10/10, encyclopedia 2,784 UNVERIFIED,
  IndexedDB v3.

Living docs carrying the current set: this file,
`docs/COUNTS-REFRESH-2026-12-15.md` (banner wins over body),
`docs/START-HERE-2026-12-14.md` (counts banner line only; the
dated body is record), `.github/copilot-instructions.md`
(mobile sections/parity). Dated historical docs keep at-base
strings under superseded banners; stale strings inside a
bannered body are history, not current claims.

## Handoff (pickup state)

- main `f785c45` frozen, untouched. PR #1 HOLD, unmerged.
  All real work stacks on development-side integration
  branches; push needs Daniel's tap on the approval card.
- Workflow: MAP → REVIEW → AUTHORIZE → BUILD → VERIFY IN
  PREVIEW. Discussion, decision, review, authorization,
  build, and push are different states; silence is not
  approval; a pasted proposal is not Daniel's ruling.
- Reserved gates, each needing Daniel's explicit specific
  yes: push tap; main / PR #1 / production; money and any
  financial execution (DISABLED by design); secrets, keys,
  credentials, account creation; destructive operations;
  Manasseh/Dan, Runtime, and DEX-flip rulings; IndexedDB
  past v3; Batch C freeze; repo visibility; paid steps.
- Truth discipline: NULL ≠ UNVERIFIED, UNKNOWN ≠ UNVERIFIED,
  NOT_APPLICABLE ≠ UNVERIFIED, UNMEASURED ≠ 0, NO_DATA ≠ 0,
  UNKNOWN is not zero. "0 stale" is a measured census only
  when the check ran. Never fabricate live bot activity,
  earnings, balances, trades, connectivity, deployment, or
  telemetry; demo/simulated stays labelled.
- KEY STORED is not connected: KEY STORED → BACKEND
  CONFIGURED → CONNECTION TESTED → PROVIDER AVAILABLE →
  STAR ROUTING AUTHORIZED. Keys never go in chat, git,
  source, or screenshots — Netlify encrypted env / Secure
  Vault only, placed by Daniel.
- Parallel lanes: isolated worktree + own TMPDIR per lane,
  disjoint files, local commit only; integrator merges,
  re-derives counts (one registry, never two), runs tsc /
  build / smoke / sweep, and reports exact head. Shared
  watch files (counts banner, START-HERE banner, copilot
  instructions, package exports) are touched only by the
  integrator, once, at the end (see Wave 27 census).

## Owner queue — exact (Daniel only; silence ≠ approval)

1. **Push tap** for any integrated stack to reach GitHub
   development, naming the exact head it covers.
2. **Manasseh/Dan ruling**: a commit in the overnight stack
   states Manasseh canonical / Dan legacy alias, reversing
   the earlier Dan-kept / Manasseh-reserved record. Unruled;
   lanes neither extend nor revert it.
3. **7 keyed seams, keys into Netlify env by Daniel only**
   (env names from `api-tier-metadata.ts`): `MTI6_LIFI_API_KEY`,
   `MTI6_RELAY_API_KEY`, `MTI6_OPENAQ_API_KEY`,
   `MTI6_NASA_FIRMS_MAP_KEY`, `MTI6_CMC_API_KEY`,
   `MTI6_HELIUS_API_KEY`, `MTI6_LOCATIONIQ_KEY`. Until placed
   and tested each seam is NOT_CONFIGURED, never fake-live.
   Known wrinkles, stated exactly: CoinMarketCap records
   conflict (one runtime note says key LIVE-VERIFIED, the
   proxy leg says placement pending) — treat as UNKNOWN
   until Daniel confirms; the NASA FIRMS key arrived inside
   its email, so that email is secret-bearing and the key
   still needs moving dashboard-to-Netlify; LocationIQ
   Access Token 1 was revoked 2026-12-11 and a fresh token
   must be created and pasted only into Netlify.
4. **CoinGecko key name**: proxy reads
   `MTI6_COINGECKO_API_KEY`; until Daniel places it under
   that exact name (Builds + Functions scope) and redeploys,
   NO_DATA is the honest price state. No keyless fallback.
5. **Public wallet address** for watch-only reading —
   unanswered, never invented; registration grants no
   signing, connection, or execution authority.
6. **Device/preview proofs (Daniel's Galaxy A14 5G)**:
   rendered 360px check, restart persistence proof, and the
   Deploy Preview unlock + APPROVE (SHADOW) click — all
   UNMEASURED until he does them. Live browser fetch needs
   its own ruling; Browser Manager is Stage 0 shadow only.
7. **Claude keys expiring 2026-12-18**: Daniel's pick —
   let the three keys lapse (STAR never routed to Claude,
   balance $0) or create one uniquely named replacement
   himself before Dec 18. No lane creates/deletes/rotates.
8. **DEX58 gated shells + flips**: rendering ai-compute /
   modular / cex-intelligence and any depth-8 flip needs
   Daniel's ruling; flips are flagged only.
9. **Recall Q1/Q2/Q2a/Q3 and RQ5 Angel actor**: not ruled
   in Daniel's own words; Q2 deferred in code.
10. **Owner lock keep-or-stand-down**, OneDrive sign-in
    (no connector; emailed upload claim UNVERIFIED),
    Dropbox email verification, and the unconfirmed
    account-activity checks of Dec 11–14 — asked, unanswered,
    never assumed to be Daniel.
11. **Earning joins are Daniel's, one by one** (Honeygain
    first, Kryptex last per Dec 14 ruling); bots prepare
    walkthroughs, never sign up, install, mine, or connect
    wallets as him.

Nothing in this queue is agent-doable. Ask once, plainly,
bundled with the work in front of him, then wait.
