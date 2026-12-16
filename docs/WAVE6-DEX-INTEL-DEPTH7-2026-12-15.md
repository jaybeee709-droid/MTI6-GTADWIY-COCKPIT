# Wave6 DEX-INTEL DEPTH7 — DEX/intelligence depth-7 (2026-12-15)

Base: `e2056f6` (integration-wave5). Branch: `wave6/dex-intel`.
Observation/quote evidence only. Execution DISABLED everywhere,
`canExecute: false`, signing/broadcast DISABLED, workers 0.
No flips (flagged only), no money, no push, no numeric
returns claims.

## What landed

1. **DEX quote evidence depth-7**
   (`packages/knowledge-data/src/live-data-dexdepth.ts`)
   - `dexQuoteEvidenceDepth7(obs)`: per size, the pairwise
     agreement census — every measured lane pair's symmetric
     gap in bps, within/beyond the 100 bps divergence
     threshold, max pair gap (null under 2 measured), and
     pairs lost to a NO_DATA side counted as unmeasured,
     never as agreement. Deviation bands around the median
     (within flat tolerance / within threshold / beyond)
     sum to measured lanes. Mean-vs-median gap names outlier
     pull on the mean (null under 2 measured). Trimmed
     median drops one min + one max and needs >=4 measured
     lanes, else `UNMEASURABLE_LT4_MEASURED` with nulls.
   - Per-lane coverage/rank transitions across sizes:
     stayed-measured / dropped-to-NO_DATA /
     returned-from-NO_DATA / stayed-NO_DATA counted
     separately, with observed rank (order among
     simultaneous quotes, ties share a rank) and rank
     change only where both sides measured. Rank is order
     only, never merit.
   - `dexQuoteEvidenceDepth7Violations()` recomputes and
     names drift/tamper, including pair/band/transition
     sums and gaps claimed without enough measured lanes.

2. **DEX liquidity/risk census depth-7** (same module)
   - `dexLiquidityRiskEvidenceDepth7(input)`: concentration
     depth over caller-supplied DexScreener pairs,
     GeckoTerminal pools, and Curve pools — top-two share,
     sum of squared shares, fewest largest records reaching
     half the measured sum, above/at-or-below-median split —
     plus source-reported liquidity bands
     (<1k/1k–10k/10k–100k/100k–1m/>=1m) summing to
     positive-measured. Concentration and bands are shapes
     of source-reported figures, not executable depth or a
     quality score.
   - Volume counted on its own census (positive / reported
     zero / missing-or-invalid, median, top share), never
     merged into liquidity; Curve has no volume field in its
     source shape, so volume reads `NOT_IN_SOURCE_SHAPE`
     with nulls, never 0.
   - Safety depth: source-reported risk texts counted as
     recorded with missing text counted separately, tax
     asymmetry (buy above sell / sell above buy / equal
     among both-measured), and zero-tax counts. A simulation
     is never a verdict.
   - Absent input is `NOT_SUPPLIED` (recordsSeen null);
     supplied-but-unreadable is `NO_MEASURED_RECORDS`. The
     two never collapse.

3. **Intelligence Fabric depth-7**
   (`packages/knowledge-data/src/intel-fabric-audit.ts`)
   Measured at this base (159 records, audit INTACT):
   - `blockedHistogram` [154,0,0,5,0,0] and `coBlocked`
     (10 pairs; only profitability+reliability,
     profitability+risk, reliability+risk jointly BLOCKED,
     5 each).
   - `nonMeasuredHistogram` (UNKNOWN+BLOCKED per record)
     [0,72,0,73,14,0]; UNKNOWN and BLOCKED stay distinct
     states, only their combined count is censused.
   - `truthByLane`: DEX STRUCTURED 3 + UNVERIFIED 55 = 58;
     EARNING DISCOVERED 94 + UNCONFIRMED 2 +
     CLOSED_DO_NOT_JOIN 5 = 101.
   - `tribeByLane`: all 12 canonical seats x 2 lanes = 24
     measured proposal rows (zeros measured), summing to
     159; proposals stay PROPOSED_NOT_ASSIGNED, live seam
     NOT_CONNECTED, workers 0.
   - `tupleGroupSizes`: 12 distinct state tuples; group
     sizes 1x3, 2, 3x2, 5x2, 8, 9, 50, 71.
   - `evidenceLengthShape`: median/total chars per
     component (e.g. profitability median 76, total 13544);
     length is presence/shape, not strength.
   - `deniedExtraActions`: measured empty — no record names
     a denied action beyond the required five.

4. **Combined packet** (`src/dex-intel-depth7.ts`)
   - `dexIntelDepth7Packet({ ladder?, liquidityRisk? })`
     re-derives the DEX58 partition at call time and checks
     it against the recorded derivation: **53 live-leg + 2
     structured + 3 gated/no-feed (gated 2 + no-feed 1) + 0
     no-live-leg = 58**, preserved at this base; drift would
     be flagged, never auto-adopted.
   - Parked seats ai-compute / modular / cex-intelligence
     **flagged only**: `flipsApplied: 0`, each
     `PARKED_NO_FLIP` with Daniel's ruling owed. Flips are
     Daniel's explicit ruling alone.
   - `canExecuteProofs`: every execution surface touched,
     read back from the actual objects — 9 proofs bare, 14
     with ladder + liquidity input (adds quote depth-5/6/7,
     liquidity/risk depth-6/7) — each required
     DISABLED/false or a violation is raised.
   - Quote/liquidity evidence measured only from supplied
     inputs; absent reads NO_LADDER_SUPPLIED /
     NO_INPUT_SUPPLIED, never zero.

## Checker

`node scripts/dex-intel-depth7-test.mjs` — 29/29.
Covers pairwise/band/mean-gap/trimmed-median fixtures,
single-lane nulls, dropout/return/rank transitions,
concentration/bands/volume census and Curve
NOT_IN_SOURCE_SHAPE, safety risk-text/tax-asymmetry,
NOT_SUPPLIED vs supplied-null, tamper detection, packet
derivation 53+2+3+0=58, parked flags, 14 canExecute proofs,
intel depth-7 censuses recomputed independently in the
test, and a source scan (no eth_send/sign surface, no
`canExecute: true`, no return field).

Related suites re-run green: dex-intel-depth6 27/27,
dex-intel-depth5 21/21, dex-intel-depth4 21/21,
dex-depth 39/39, dex-execution-disabled 16/16,
dex-gated-legs 21/21, dex58-count-derivation 18/18,
dex58-parked-flips 15/15, dex58-flip-evidence 11/11,
intel-fabric-audit 29/29, intel-fabric 16/16,
dex-practice-evidence 15/15.
Targeted strict `tsc --noEmit` on the three changed/new TS
modules: clean (exit 0). Full-repo `tsc`/build not run here.

## Not done / still gated

- No classification flip for ai-compute/modular/cex-intelligence
  (Daniel ruling owed, unchanged).
- No live fetch added; depth-7 consumes supplied ladder /
  payloads only. Wiring these censuses into a screen would
  be its own slice.
- No execution, wallet, signing, order, or financial surface.
- Local commit only; no push.
