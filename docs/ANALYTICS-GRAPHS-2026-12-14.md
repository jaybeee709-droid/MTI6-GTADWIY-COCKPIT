# Analytics Graphs — Lane T (2026-12-14)

Status: wired on branch `lane/analytics` in this worktree. This document
records what the Data Analytics screen actually charts, where each series
comes from, and the honesty rules that govern every panel. It describes
the code as read on 2026-12-14:

- Screen: `src/screens/DataAnalyticsScreen.tsx`
- Pure graph helpers: `src/analytics-graphs.ts` (no imports from app code,
  no DOM, no React, no fake data — pure transforms of caller-supplied
  points; callers own fetching, provenance, and truth-state assertion)
- Test: `scripts/analytics-graphs-test.mjs`

Layout: single column on a phone (`grid-cols-1`), two columns on desktop
(`lg:grid-cols-2`), 44px minimum touch targets on pickers and bar rows.

## Panels wired to real data

All four live panels read through the existing governed seams in
`src/live-data` via `useObservation`. No new fetch path, key, or endpoint
was added by this lane.

### 1. Crypto — price history (line)

- Seam: `fetchHistory(coin, range)` — CoinGecko keyed proxy first, then
  Coinbase candles as the fallback in the chain.
- Coins: BTC, ETH, SOL. Ranges: `1d`, `7d`, `30d`.
- Rendering: SVG line built by `buildSvgPath` from
  `src/analytics-graphs.ts`; summary line (point count, low/high from the
  value domain, latest point, gap count) from `summarizeSeries`.
- Labelled read-only, not trading advice:
  `CRYPTO CHARTS: READ-ONLY; NOT TRADING ADVICE`.

### 2. Crypto — 24h change (bars)

- Seam: `fetchPrice(sym)` per coin — each coin is its own observation, so
  one coin's failure never blanks or zeroes the others.
- Coins: BTC, ETH, SOL, DOGE, XRP, LTC, ADA.
- Bar scale: ±10%, capped. A missing `change24h` renders the text
  `NO_DATA` and no bar at all — never a zero-width bar pretending to be a
  0.00% change.

### 3. DEX activity — 24h volume (bars)

- Seam: `fetchDexVolumes()` — DefiLlama DEX Overview.
- Shows the top 8 venues by 24h volume, bar width relative to the largest
  venue in the returned set, with the source's own day-over-day change
  (`changePct`) shown beside the volume. A missing change is labelled
  `Δ NO_DATA`; the volume bar itself is still the source's real number.
- If no volumes load, the panel shows NO_DATA and draws no bars. Absence
  is never charted as zero volume.

### 4. Earn — watched pool APY (bars)

- Seam: `fetchYields()` — DefiLlama Yields, watched pools only.
- Shows up to 8 pools with finite APY, ordered by TVL descending, bar
  width relative to the highest APY in the set, labelled with APY and
  chain.
- APY is a variable rate exactly as the source reports it. The panel
  carries the disclaimer verbatim: "APY is variable and exactly as the
  source reports it — an observation, not earnings and not a promise."
  These bars are market observation, never the owner's earnings.
- If no yields load, the panel shows NO_DATA and draws no bars. A missing
  rate is never charted as 0%.

## Provenance and freshness labelling

Every wired graph carries a `GraphMeta` line directly under it, built
from the panel's own `Observation` — not from the chart shape:

- A `StatusPill` showing the observation status (truth state).
- A mono line: panel label, `obs.source` (or `NO SOURCE`), fetch time
  (`fetched <time>` via `fmtTime`, or `never fetched`), and the full
  source chain joined with `→` (so a fallback, e.g. proxy → Coinbase, is
  visible rather than hidden).
- A compact `ProvenanceChip` for the same observation.

Truth-state vocabulary is canonical and shared with
`src/analytics-graphs.ts`: `LIVE`, `FRESH`, `AGING`, `STALE`, `CACHED`,
`UNAVAILABLE`, `NOT_CONNECTED`, `UNKNOWN`. Freshness is labelled, never
upgraded: age alone can only classify FRESH / AGING / STALE / UNKNOWN;
LIVE, CACHED, UNAVAILABLE, and NOT_CONNECTED must be asserted by the
data source that knows. Nothing on this screen claims LIVE from the mere
presence of a drawn line or bar.

## The NO_DATA rule: never a zero-line, never a zero-bar

This is the load-bearing honesty rule of the screen, enforced in both
the helpers and the panels:

- NO_DATA renders an empty frame and the word NO_DATA. It never renders
  a flat line at zero, a bar of height/width zero presented as a value,
  or a donut of zeros.
- A gap is a gap. In `src/analytics-graphs.ts`, `v: null` (and any
  non-finite value) stays null through normalization, scaling, and
  projection. Nothing is zero-filled, interpolated, carried forward, or
  smoothed over.
- SVG line paths break at gaps: each contiguous run of real points is
  its own subpath (`M … L … M …`), so the renderer cannot draw a line
  across missing data. The price panel states the gap count when gaps
  exist ("gap(s) shown as breaks, never zero-filled").
- Bars: a null point produces no bar, but its slot is preserved so the
  remaining bars keep their true positions.
- Min/max/domain ignore nulls. An all-gap series has no domain
  (min/max are null), never a fabricated 0..0 or 0..1 range; an empty
  series summarizes as `hasData: false` with `latest: null`.
- Per-panel copy says the same thing in plain words, e.g. the price
  panel: "NO_DATA — no … price history could be loaded from the chain,
  so no line is drawn. An empty frame is the truth here; a flat line at
  zero would be a lie."

## Colour law usage

Colours come from `ANALYTICS_COLOURS` / `colourForRole` in
`src/analytics-graphs.ts`; roles are semantic, never decorative:

| Colour | Hex | Role on this screen |
| --- | --- | --- |
| Cyan | `#00B7FF` | Live telemetry: price-history line, DEX volume bars, active picker |
| Electric blue | `#0066FF` | Live telemetry, primary series (helper constant) |
| Gold | `#D9A441` | Value/treasury only: Earn watched-pool APY bars |
| Verified green | `#32D74B` | Verified/profit only: positive 24h change bars. Never "up" by default decoration |
| Caution amber | `#FFB020` | Caution: negative 24h change bars, stale status |
| Violet | `#8B5CFF` | STAR/AI only (helper constant; not used by these panels) |
| Critical red | `#FF3B30` | Critical / verified active alert only — never used on this screen |
| Muted silver-grey | `#9AA4B0` | Unavailable / not connected / unknown / axes |
| Silver | `#C8CFD8` | Neutral reference lines / grid emphasis |

Negative change is amber, not red: a down day is caution, not a critical
alert. Red stays reserved for a verified active alert, of which this
screen has none.

## Panels still NOT_CONNECTED

Three panels have no connected local store in this build. Each shows an
honest empty state with a `NOT_CONNECTED · NO_DATA` mono line; none
shows a zero, a total, or a share:

- **Spending by category (your data)** — the expenses store is
  NOT_CONNECTED, so no category total or share is shown. Copy points the
  owner to Resource Tracker for recording expenses.
  `SPENDING: NOT_CONNECTED · NO_DATA`
- **Your cockpit at a glance** — notes, tasks open, tasks done, projects,
  and expenses are all NO_DATA; the local stores are not connected, so no
  count is claimed ("a donut of zeros would be a lie about an empty
  cockpit").
  `COCKPIT COUNTS: NOT_CONNECTED · NO_DATA`
- **API calls today (this device)** — no API usage is recorded/connected
  in this build; the panel notes that full detail lives in the dashboard
  API Health panel, which also reports NO_DATA in this build.
  `API USAGE: NOT_CONNECTED · NO_DATA`

These become real charts only when their stores are actually connected;
until then the empty panel is the correct rendering, not a placeholder
for invented numbers.

## Earnings chart: NO_DATA by design

The **Earnings** panel is deliberately empty and says so:
`EARNINGS CHART: NO_DATA — BY DESIGN, NOT BY ERROR`.

There are no real earnings to chart until the owner connects a seller
account or records income, and this screen will not invent any. The
watched-pool APY panel above it is market observation, not earnings, and
must not be read as income. This panel stays NO_DATA until real,
recorded earnings exist to chart — that is a design decision, not a
bug or a missing fetch.

## Test

```bash
node scripts/analytics-graphs-test.mjs
```

The test verifies, among other checks: the colour-law constants; that an
empty or all-gap series draws no line (never a zero-line); that a gap
breaks the line into separate subpaths; that summaries count gaps
without zero-filling and ignore them in the domain; that the screen is
wired to `fetchHistory`, `fetchDexVolumes`, and `fetchYields`; that
provenance/freshness labelling (`ProvenanceChip`, fetched time) is
present; that the earnings NO_DATA-by-design and APY-not-earnings copy
is intact; 44px touch targets; phone single-column / desktop
two-column layout; and that no secret shapes appear in the screen.
