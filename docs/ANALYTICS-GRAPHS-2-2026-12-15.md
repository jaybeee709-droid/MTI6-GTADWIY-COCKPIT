# Analytics Graphs 2 — Lane 20 (Dec 15, 2026)

Base e557854. Depth on Lane T graphs; Analytics NOT globally restyled.

## Helpers (`src/analytics-graphs.ts`, pure)
- `seriesStats` — mean/median/stdev/range-move over real points only; no data = nulls, never 0.
- `percentChangeSeries` — derived; gap/zero predecessor stays a gap.
- `buildAreaPath` — area fill breaks at gaps like the line; all-gap = ''.
- `donutSegments` — shares of included total; null/negative excluded and counted; none = total null.
- `histogramBins`, `formatCompactValue` (null = "No data").

## Panels (`DataAnalyticsScreen`, phone 1-col / desktop 2-col, 44px)
- Price history: area fill + DERIVED mean/median/σ/range-move line.
- DEX share donut: top 5 + Other share of returned volume, labelled not whole-market; no violet/green/red category colours.
- Earn pool TVL bars (gold): source observation, not balance/earnings.
- Recorded earnings: owner-entered evidence from `mti6_mining_earnings_v1`, per-unit totals never summed across units; absence = NO_DATA/UNKNOWN, never $0.
- Existing NO_DATA-by-design earnings panel kept.

Colour law: cyan/electric-blue live, gold value, violet STAR, silver/muted neutral, amber stale only, green/red absent.

Worker fold-ins: diverging centre-zero 24h bars, APY bars sorted by APY (plotted metric). Flagged for owner: ProvenanceChip LIVE-green vs cyan-live colour law (global, not changed here).
