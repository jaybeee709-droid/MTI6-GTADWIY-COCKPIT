# DEX58 Flip Evidence Packet — 2026-12-19 (refresh at base 3377120)

PAPER ONLY. Observation-only evidence packet for the owner flip
ruling on the three gated/no-feed DEX58 seats. It flips nothing,
connects nothing, authorises nothing. Execution **DISABLED** on
every row (`CAN_EXECUTE=false`) — no wallet, key, signing, order,
or numeric return claim. Refresh of
`docs/DEX58-FLIP-EVIDENCE-PACKET-2026-12-15.md` at development
head `3377120`; local commit only, never pushed by this lane.

## Counts truth (derived, not copied)

Derived from code by `dex58Partition()`
(`src/workspace-structured-panels.ts`) via
`node scripts/dex58-flip-evidence-test.mjs --packet` (exit 0):

- **Total 58 = 53 live-leg + 2 structured + 3 gated/no-feed
  (2 gated: ai-compute, modular; 1 no-feed: cex-intelligence)
  + 0 no-live-leg.** `claimedMatchesDerived: true`,
  `claimFlag: null` — the 53+2+3+0 claim still matches code at
  `3377120`. A false claim is flagged `CLAIM_MISMATCH`, never
  adopted (checker-pinned).
- Structured 2 = globe, encyclopedia (RECORDED_ONLY, owner
  ruling owed — separate from this packet's three seats).
- Readiness: 53 ALREADY_LIVE_LEG, 2 STRUCTURED_OWNER_RULING_OWED,
  2 GATED_OWNER_RULING_OWED, 1 NO_FEED_OWNER_RULING_OWED,
  0 NO_LIVE_LEG_NOT_READY, 0 UNKNOWN.
- Hypothetical arithmetic only (no flip taken): flipping one
  seat on its rendered leg would read 54+2+2+0; flipping all
  three would read 56+2+0+0. Neither is claimed anywhere.

## Legs wired — evidence per seat

Each leg is a governed keyless fetcher in
`src/live-data-gated.ts`, rendered in-shell by
`src/screens/Dex58GatedLegPanel.tsx` (mounted in
`CryptoWorkspaces-detail.tsx:320`), labelled observation-only,
classification unchanged. Endpoints re-probed 2026-12-19
~09:35Z (public GET, Origin header; status / bytes / CORS):

### ai-compute (GATED)
- Leg: `fetchAiComputeInference()` — OpenRouter public models
  list. Re-probe: `GET openrouter.ai/api/v1/models` → 200,
  961,649 B, CORS `*`, 479 models (2026-12-15: 470 models,
  936,208 B). Renders model count, priced/free counts, cheapest
  prompt/completion USD-per-1M rows (cheapest ≠ recommendation).
- Gap: inference list pricing only. No browser-usable GPU lease
  price (Akash/Vast CORS-absent, never wired direct). No
  canonical Major Activity invented for this seat.

### modular (GATED)
- Leg: `fetchModularDa()` — Celenium Celestia indexer.
  Re-probe: `GET api.celenium.io/v1/head` → 200, 487 B, CORS
  `*` (chain celestia, DA head reported live at probe time);
  `GET /v1/blob` → 200, 4,192 B, CORS `*`.
- Gap: DA layer only — no sequencing/settlement figure,
  indexer rows are not a DA proof. L2Beat API shut down
  2026-12-15, never wired.

### cex-intelligence (NO_FEED)
- Leg: `fetchCexObservation()` — 5-venue public BTC tickers.
  Re-probe, all 200 CORS-clean: Coinbase 188 B, Kraken 310 B,
  Binance 45 B, OKX 366 B, Gemini 143 B (USDT pairs labelled
  not-USD; Binance bid/ask UNKNOWN, never zero).
- Gap: tickers are not CEX intelligence — no reserves, flows,
  or market structure. CoinGecko trust_score not carried.

All legs FREE_WITH_LIMITS, exact limits UNKNOWN. Missing field
= null = UNKNOWN, never zero. No account/key/order anywhere.

## Flip intelligence (intel rule, this lane)

`src/dex58-flip-intel.ts` + rendered strip in the gated panel:
five shown components per seat — evidence, coverage, source
risk, flip risk, assignment — **no single score**, UNKNOWN
never zero, assignment `PROPOSED_NOT_ASSIGNED`, prepare-only,
owner ruling owed. Headline readings: ai-compute and
cex-intelligence carry HIGH mislabel risk if flipped as-is
(inference≠GPU market; tickers≠intelligence); modular MEDIUM
(DA-only≠whole stack). Source risk: single-source (ai-compute,
modular) vs five-venue (cex), all limits UNKNOWN.

## Ruling options per seat (owner decides; none taken here)

For each of ai-compute / modular / cex-intelligence:
- **A — Flip on rendered leg**, classification LIVE_LEG with
  the observation-only bound kept in the seat label (counts
  move per the hypothetical arithmetic above).
- **B — Keep gated/no-feed** (status quo; leg stays rendered
  evidence, counts stay 53+2+3+0).
- **C — Hold for deeper source first**: proxy ruling for
  Akash/Vast GPU data (ai-compute); sequencing/settlement
  sources per layer (modular); governed canonical CEX source
  with per-venue provenance (cex-intelligence).

Recommendation recorded, not taken: B or C for ai-compute and
cex-intelligence (mislabel risk), A-defensible for modular if
the DA-only bound stays in the label. The ruling is the
owner's; code cannot flip these seats.

## Verification (2026-12-19, this clone, deps borrowed)

`node_modules` symlinked from sibling lane clone
(`lanes-20261215/dex-flip`; package.json differs only by added
scripts + terser) and removed before commit; nothing installed.

- `dex58-flip-intel-test` — **13/13** (new).
- `dex58-flip-evidence-test` — **11/11**, `--packet` exit 0.
- `dex-gated-legs-test` — **21/21**.
- `dex58-count-derivation-test` — **18/18**.
- `honesty-counts-test` — **42/42**.
- Scoped `tsc --noEmit` on the changed files
  (`src/dex58-flip-intel.ts`, `src/screens/Dex58GatedLegPanel.tsx`)
  — clean, exit 0. Full-project `tsc` OOM-killed (exit 137)
  three times under parallel-lane memory contention; not
  claimed.
- `vite build` — all 2,328 modules transform; terser/esbuild
  minify OOM-killed at chunk rendering in this environment.
  `vite build --minify false` (heap capped 1 GB) — **passed**,
  dist emitted, intel strip present in the built bundle.
  Minified build + bundle budget still owed on a quieter slot.
- `node scripts/route-smoke-test.mjs` (jsdom via NODE_PATH
  from `~/workspace/tools/jsdomtest`) — **89/89**.

## Parked / owner steps

1. Flip ruling per seat (options above) — owed, not taken.
2. Structured seats (globe D6 threshold, encyclopedia
   per-record-class promotion) — separate rulings, unchanged.
3. Push / main / PR #1 / production — only on owner's explicit
   say-so; this lane is a local commit only. PAPER ONLY.
