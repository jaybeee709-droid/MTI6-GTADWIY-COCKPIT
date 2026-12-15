# Wave4 DEX-INTEL5 — DEX/intelligence depth-5 (2026-12-15)

Base: `37fc125` (integration-wave2). Branch: `wave4/dex5`.
Observation/quote evidence only. Execution DISABLED everywhere,
`canExecute: false`, signing/broadcast DISABLED, workers 0.
No flips, no money, no push, no returns/APY claims.

## What landed

1. **DEX quote evidence depth-5**
   (`packages/knowledge-data/src/live-data-dexdepth.ts`)
   - `dexQuoteEvidenceDepth5(obs)`: per size, median measured
     out-per-USD and each measured lane's signed deviation from
     the median in bps; lanes beyond ±100 bps flagged divergent
     (re-check, not profit; above-median is not "best").
   - NO_DATA deviation is `null`, never 0 bps fake agreement.
     Agreement with <2 measured lanes is
     `UNMEASURABLE_LT2_MEASURED`, max deviation `null`.
   - Per-lane consecutive-size steps classified
     DEGRADED / FLAT_WITHIN_TOLERANCE (≤0.5 bps) /
     INVERTED_ANOMALY / UNMEASURED (changeBps null).
   - `dexQuoteEvidenceDepth5Violations()` recomputes and names
     drift/tamper, including threshold drift and claim text.

2. **Intelligence Fabric depth-5**
   (`packages/knowledge-data/src/intel-fabric-audit.ts`)
   - `tripleUnknown`: joint UNKNOWN census for all 10 component
     triples, bounded by marginals (violation if exceeded).
   - `stateTuples`: distinct five-component state shapes,
     shared-shape records, largest group. Shared shape is
     recorded-state sameness, not corroboration or equal merit.
   - `rankAdjacency`: adjacent ranked pairs split into
     identical-tuple vs first-differing component. Separation
     counts only — states are not distances, no score.
   - `evidenceLengths`: per-component recorded evidence text
     length census (empty counted; length is not strength).
   - `deniedSets`: distinct proposal denied sets + full-required
     count. Proposals stay PROPOSED_NOT_ASSIGNED, live seam
     NOT_CONNECTED, workers 0.

3. **Combined packet** (`src/dex-intel-depth5.ts`)
   - `dexIntelDepth5Packet(ladder?)` re-derives the DEX58
     partition at call time and checks it against the recorded
     derivation: **53 live-leg + 2 structured + 3 gated/no-feed
     (gated 2 + no-feed 1) + 0 no-live-leg = 58**, preserved at
     this base; drift would be flagged, never auto-adopted.
   - Parked seats ai-compute / modular / cex-intelligence are
     **flagged only**: `flipsApplied: 0`, each `PARKED_NO_FLIP`
     with Daniel's ruling owed verbatim. No flip without his
     explicit ruling.
   - Quote evidence measured only from a supplied ladder;
     absent ladder reads `NO_LADDER_SUPPLIED`, never zero.
   - Carries surface census + intel depth-5 censuses; all
     sub-violations aggregated with prefixes.

## Checker

`node scripts/dex-intel-depth5-test.mjs` — 21/21.
Covers median/deviation/divergence fixtures, NO_DATA-null,
single-lane unmeasurable, step classification totals,
all-NO_DATA ladder, tamper detection, packet derivation
53+2+3=58, parked flags, intel depth-5 censuses recomputed
independently in the test, and a source scan (no
eth_send/sign surface, no `canExecute: true`, no APY field).

Related suites re-run green: dex-intel-depth4 21/21,
dex-depth 39/39, dex-execution-disabled 16/16,
dex-gated-legs 21/21, dex58-count-derivation 18/18,
dex58-parked-flips 15/15, dex58-flip-evidence 11/11,
intel-fabric-audit 29/29, intel-fabric 16/16,
dex-practice-evidence 15/15.
Targeted strict `tsc --noEmit` on the three changed/new TS
modules: clean. Full-repo `tsc` was OOM-killed under shared
lane load (UNMEASURED here, not claimed passed).

## Not done / still gated

- No classification flip for ai-compute/modular/cex-intelligence
  (Daniel ruling owed, unchanged).
- No live fetch added; quote evidence consumes a supplied
  ladder observation only.
- No execution, wallet, signing, order, or financial surface.
- Local commit only; no push.
