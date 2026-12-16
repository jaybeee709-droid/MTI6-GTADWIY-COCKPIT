# Wave 10 DEX + Intel Depth 8 — 2026-12-15

Quote/liquidity observation depth over the same caller-supplied
inputs depth-5/6/7 census. Execution DISABLED, canExecute
false, signing/broadcast DISABLED, workers 0. No numeric
returns, no lane/pool recommendation, nothing fetched or
connected by this lane.

## What depth-8 adds

- Quote robust dispersion (`dexQuoteEvidenceDepth8` in
  `packages/knowledge-data/src/live-data-dexdepth.ts`): per
  size, Q1/Q3, IQR and MAD of measured out-per-USD in bps of
  the median, inside/outside-IQR split. Dispersion needs at
  least 2 measured lanes; below that it reads
  UNMEASURABLE_LT2_MEASURED with nulls, never 0.
- Deviation-sign persistence per lane across sizes
  (ABOVE/BELOW/AT median within flat tolerance, NO_DATA when
  the lane did not answer) with longest same-sign run. Sign is
  order only, never merit.
- Liquidity concentration (`dexLiquidityRiskEvidenceDepth8`):
  per source, median positive record, top-1/top-3 share of
  measured sum, records-to-three-quarters, records at least
  10x the median. Source-reported shapes, not executable
  depth. Absent input is NOT_SUPPLIED with nulls, never zero;
  supplied-but-empty is NO_MEASURED_RECORDS, a distinct state.
- Combined packet (`src/dex-intel-depth8.ts`) carries the
  depth-7 packet whole and adds depth-8 evidence plus
  enumerated canExecute proofs for every touched surface.

## DEX58 + flips

DEX58 partition re-derived at call time: 53+2+3+0 = 58
(53 live-leg + 2 structured + 3 gated/no-feed + 0 no-live-leg),
preserved or drift flagged for Daniel's ruling, never
auto-adopted. The three parked seats are flagged only:
flips are flagged only, flipsApplied stays 0, each row carries
its ruling owed. Flipping a seat is Daniel's ruling alone and
is not done, prepared, or implied here.

## Counts

DEX58 53+2+3+0, screens 25, API panel 84+7, mobile parity
25/25 unchanged. Deliberate moves: sweep suites +1
(dex-intel-depth8-test). The packet is unmounted evidence
code like depth-5/6/7; no bundle surface is added.
