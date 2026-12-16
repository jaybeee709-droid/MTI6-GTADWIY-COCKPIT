# Wave 14 DEX + Intel Depth 9 — 2026-12-16

Quote/liquidity observation depth over the same caller-supplied
inputs depth-5/6/7/8 census. Execution DISABLED, canExecute
false, signing/broadcast DISABLED, workers 0. No numeric
returns, no lane/pool recommendation, nothing fetched or
connected by this lane.

## What depth-9 adds

- Quote tail/centre contrast (`dexQuoteEvidenceDepth9` in
  `packages/knowledge-data/src/live-data-dexdepth.ts`): per
  size, nearest-rank p10/p90 tails, tail spread and full range
  in bps of the median, trimmed mean (one min + one max
  dropped, only at >=4 measured) and mean-vs-median skew
  contrast. Tail language needs at least 2 measured lanes;
  below that it reads UNMEASURABLE_LT2_MEASURED with nulls,
  never 0, and trimmed mean stays null below 4 measured.
- Per-lane deviation series across sizes: mean signed
  deviation, population stdev (null below 2 measured), max
  |deviation|, and non-flat sign flips between consecutive
  measured sizes (NO_DATA/AT_MEDIAN breaks the sequence).
  Sign is order only, never merit; a lane that never measured
  reads null deviation, never 0 bps fake agreement.
- Liquidity concentration (`dexLiquidityRiskEvidenceDepth9`):
  per source, mean vs median contrast (median/mean ratio),
  bottom-half share of measured sum, records-to-half, Gini
  coefficient (null below 2 positive records — one record has
  no concentration), largest-to-median multiple.
  Source-reported shapes, not executable depth. Absent input
  is NOT_SUPPLIED with nulls, never zero; supplied-but-empty
  is NO_MEASURED_RECORDS, a distinct state.
- Combined packet (`src/dex-intel-depth9.ts`) carries the
  depth-8 packet whole and adds depth-9 evidence plus
  enumerated canExecute proofs for every touched surface.
  Violations chain depth-9 → depth-8 → earlier depths, so a
  drift at any level surfaces in the packet.

## DEX58 + flips

DEX58 partition re-derived at call time: 53+2+3+0 = 58
(53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg),
preserved or drift flagged for Daniel's ruling, never
auto-adopted. The three parked seats are flagged only:
flips are flagged only, flipsApplied stays 0, each row carries
its ruling owed. Flipping a seat is Daniel's ruling alone and
is not done, prepared, or implied here. Manasseh/Runtime/F2
flags are untouched by this lane.

## Counts

DEX58 53+2+3+0, screens 25, API panel 84+7, mobile parity
25/25 unchanged. Deliberate moves: sweep suites +1
(dex-intel-depth9-test). The packet is unmounted evidence
code like depth-5/6/7/8; no bundle surface is added.
