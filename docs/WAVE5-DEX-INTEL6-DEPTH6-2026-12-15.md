# Wave5 DEX-INTEL6 — DEX/intelligence depth-6 (2026-12-15)

Base: `9693a2b` (integration-wave4). Branch: `wave5/dex6`.
Observation/quote evidence only. Execution DISABLED everywhere,
`canExecute: false`, signing/broadcast DISABLED, workers 0.
No flips (flagged only), no money, no push, no returns claims.

## What landed

1. **DEX quote evidence depth-6**
   (`packages/knowledge-data/src/live-data-dexdepth.ts`)
   - `dexQuoteEvidenceDepth6(obs)`: per size, median absolute
     deviation (MAD, bps; null under 2 measured lanes), sign
     shape around the median (above/below/at within the flat
     tolerance; NO_DATA in none of them), and leave-one-out
     median sensitivity — how far the median itself moves if
     one measured lane is dropped, with the most-sensitive
     lane named. Under 3 measured lanes LOO is
     `UNMEASURABLE_LT3_MEASURED` with null shift, never
     0-as-stable. A median shifting >100 bps on one lane's
     removal is flagged fragile (re-check, not a signal).
   - Per-lane divergent persistence across sizes
     (every/some/never measured, or UNMEASURED_NO_SIZES) and
     the per-size median's own cross-size steps.
   - `dexQuoteEvidenceDepth6Violations()` recomputes and
     names drift/tamper, including MAD/LOO claimed without
     enough measured lanes and sign-shape sums.

2. **DEX liquidity/risk census depth-6** (same module)
   - `dexLiquidityRiskEvidenceDepth6(input)`: structured
     census over caller-supplied DexScreener pairs,
     GeckoTerminal pools, Curve pools, and Honeypot safety
     entries. The row parsers drop records with unreadable
     liquidity; this census counts them — positive-measured,
     reported-zero, and missing/invalid are three separate
     states summing to records seen. Median/min/max and
     top-record share of the measured sum are source-reported
     shapes, not executable depth; 24h-volume/liquidity
     turnover (measured count, above-one count, median) is an
     activity shape, not a return; Curve has no volume field
     in its source shape, so turnover reads
     `NOT_IN_SOURCE_SHAPE` with nulls, never 0.
   - Safety census: answered/NO_DATA, flagged/no-flag/
     unknown-verdict, buy/sell tax measured counts and maxima
     in source units. A simulation is never a verdict.
   - Absent input is `NOT_SUPPLIED` (recordsSeen null);
     supplied-but-unreadable is `NO_MEASURED_RECORDS`. The
     two never collapse.

3. **Intelligence Fabric depth-6**
   (`packages/knowledge-data/src/intel-fabric-audit.ts`)
   Measured at this base (158 records, audit INTACT):
   - `quadUnknown`: all 5 component quadruples; only
     profitability+reliability+effort+hardware is jointly
     UNKNOWN anywhere (9 records); all-five UNKNOWN is 0,
     cross-checked against the gap profile.
   - `stateTuplesByLane`: EARNING 100 records / 9 distinct
     shapes / largest 71; DEX 58 / 3 / largest 50.
   - `rankRuns`: 12 identical-tuple runs in ranked order,
     longest 71, 3 singletons, 155 records in multi-runs.
   - `deniedActions`: each required lock (execute, sign,
     sign-up, wallet-connect, credential-handling) named on
     all 158 records. Proposals stay PROPOSED_NOT_ASSIGNED,
     live seam NOT_CONNECTED, workers 0.
   - `evidenceReuseAcrossComponents`: 790 evidence cells,
     266 distinct texts, 0 texts reused across components.
   - `truthProfitability`: truth × profitability cross-tab
     (e.g. DISCOVERED+UNKNOWN 80, UNVERIFIED+UNKNOWN 55,
     CLOSED_DO_NOT_JOIN+BLOCKED 5); UNKNOWN stays UNKNOWN.

4. **Combined packet** (`src/dex-intel-depth6.ts`)
   - `dexIntelDepth6Packet({ ladder?, liquidityRisk? })`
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
     read back from the actual objects — 9 proofs bare, 12
     with ladder + liquidity input (adds quote depth-5,
     quote depth-6, liquidity/risk) — each required
     DISABLED/false or a violation is raised.
   - Quote/liquidity evidence measured only from supplied
     inputs; absent reads NO_LADDER_SUPPLIED /
     NO_INPUT_SUPPLIED, never zero.

## Checker

`node scripts/dex-intel-depth6-test.mjs` — 27/27.
Covers MAD/sign-shape/LOO fixtures (stable cluster, fragile
few-lane median, single-lane nulls), divergent persistence,
median steps, liquidity positive/zero/missing split, turnover
and Curve NOT_IN_SOURCE_SHAPE, safety census, NOT_SUPPLIED vs
supplied-null, tamper detection, packet derivation
53+2+3+0=58, parked flags, 12 canExecute proofs, intel
depth-6 censuses recomputed independently in the test, and a
source scan (no eth_send/sign surface, no `canExecute: true`,
no return field).

Related suites re-run green: dex-intel-depth5 21/21,
dex-intel-depth4 21/21, dex-depth 39/39,
dex-execution-disabled 16/16, dex-gated-legs 21/21,
dex58-count-derivation 18/18, dex58-parked-flips 15/15,
dex58-flip-evidence 11/11, intel-fabric-audit 29/29,
intel-fabric 16/16, dex-practice-evidence 15/15.
Targeted strict `tsc --noEmit` on the three changed/new TS
modules: clean (exit 0). Full-repo `tsc`/build not run here.

## Not done / still gated

- No classification flip for ai-compute/modular/cex-intelligence
  (Daniel ruling owed, unchanged).
- No live fetch added; depth-6 consumes supplied ladder /
  payloads only. Wiring the liquidity census into a screen
  would be its own slice.
- No execution, wallet, signing, order, or financial surface.
- Local commit only; no push.
