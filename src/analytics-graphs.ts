/**
 * analytics-graphs.ts — pure, framework-free helpers for honest MTI6 graphs.
 *
 * Self-contained: no imports from app code, no DOM, no React, no fake data.
 * Every function here is a pure transform of caller-supplied points; callers
 * own fetching, provenance, and truth-state assertion.
 *
 * Honesty rules baked into this module:
 *  - A gap is a gap. `v: null` (and any non-finite value) stays null through
 *    normalization, scaling, and projection. Nothing is ever zero-filled,
 *    interpolated, carried forward, or smoothed over.
 *  - Min/max/domain ignore nulls. An all-gap series has NO domain
 *    (min/max are null), never a fabricated 0..0 or 0..1 range.
 *  - SVG line paths break at gaps: each contiguous run of real points is
 *    its own subpath (`M … L … M …`), so the renderer cannot draw a line
 *    across missing data.
 *  - Bars: a null point produces no bar, but its slot is preserved so the
 *    remaining bars keep their true positions.
 *  - Freshness is labelled, never upgraded. Age alone can only classify
 *    FRESH / AGING / STALE / UNKNOWN; LIVE, CACHED, UNAVAILABLE, and
 *    NOT_CONNECTED must be asserted by the data source that knows.
 *  - Colour law (see ANALYTICS_COLOURS): electric blue / cyan for live
 *    telemetry, violet for STAR/AI, gold for value/treasury, green ONLY
 *    for verified/profits, amber for caution, red ONLY for critical.
 */

// ---------------------------------------------------------------------------
// Colour law
// ---------------------------------------------------------------------------

export const ANALYTICS_COLOURS = {
  /** Electric blue — live telemetry, primary series. */
  electricBlue: '#0066FF',
  /** Cyan — live telemetry, secondary series / highlights. */
  cyan: '#00B7FF',
  /** Violet — STAR / AI only. */
  starViolet: '#8B5CFF',
  /** Gold — value / treasury only. */
  gold: '#D9A441',
  /** Green — verified / profits ONLY. Never decorative, never "up" by default. */
  verifiedGreen: '#32D74B',
  /** Amber — caution / aging / stale. */
  cautionAmber: '#FFB020',
  /** Red — critical / verified active alert ONLY. */
  criticalRed: '#FF3B30',
  /** Muted silver-grey — unavailable, not connected, unknown, axes. */
  muted: '#9AA4B0',
  /** Silver — neutral reference lines / grid emphasis. */
  silver: '#C8CFD8',
} as const;

export type AnalyticsColourRole =
  | 'live'
  | 'live-secondary'
  | 'star'
  | 'value'
  | 'verified'
  | 'profit'
  | 'caution'
  | 'critical'
  | 'muted'
  | 'reference';

/** Resolve a semantic role to its colour-law hex value. */
export function colourForRole(role: AnalyticsColourRole): string {
  switch (role) {
    case 'live':
      return ANALYTICS_COLOURS.electricBlue;
    case 'live-secondary':
      return ANALYTICS_COLOURS.cyan;
    case 'star':
      return ANALYTICS_COLOURS.starViolet;
    case 'value':
      return ANALYTICS_COLOURS.gold;
    case 'verified':
    case 'profit':
      return ANALYTICS_COLOURS.verifiedGreen;
    case 'caution':
      return ANALYTICS_COLOURS.cautionAmber;
    case 'critical':
      return ANALYTICS_COLOURS.criticalRed;
    case 'reference':
      return ANALYTICS_COLOURS.silver;
    case 'muted':
    default:
      return ANALYTICS_COLOURS.muted;
  }
}

// ---------------------------------------------------------------------------
// Truth / freshness states
// ---------------------------------------------------------------------------

/**
 * Canonical truth states. A series carries exactly one; rendering must show
 * it (see freshnessLabel) rather than implying liveness from the chart shape.
 */
export type TruthState =
  | 'LIVE'
  | 'FRESH'
  | 'AGING'
  | 'STALE'
  | 'CACHED'
  | 'UNAVAILABLE'
  | 'NOT_CONNECTED'
  | 'NO_DATA'
  | 'UNKNOWN';

/** Freshness is the same vocabulary as truth state for a series. */
export type FreshnessState = TruthState;

const TRUTH_STATE_LABELS: Record<TruthState, string> = {
  LIVE: 'Live',
  FRESH: 'Fresh',
  AGING: 'Aging',
  STALE: 'Stale',
  CACHED: 'Cached',
  UNAVAILABLE: 'Unavailable',
  NOT_CONNECTED: 'Not connected',
  NO_DATA: 'No data',
  UNKNOWN: 'Unknown',
};

/** Human label for a truth/freshness state. Unknown input reads "Unknown". */
export function freshnessLabel(state: TruthState | string | null | undefined): string {
  if (typeof state === 'string' && Object.prototype.hasOwnProperty.call(TRUTH_STATE_LABELS, state)) {
    return TRUTH_STATE_LABELS[state as TruthState];
  }
  return TRUTH_STATE_LABELS.UNKNOWN;
}

/** Alias: truth-state wording for the same label. */
export const truthStateLabel = freshnessLabel;

/** True only for states that assert current data. CACHED is not live. */
export function isLiveState(state: TruthState | string | null | undefined): boolean {
  return state === 'LIVE';
}

/**
 * Colour-law colour for a freshness badge/dot. Green and red are never used
 * here: freshness is neither a profit nor a critical alert.
 */
export function freshnessColour(state: TruthState | string | null | undefined): string {
  switch (state) {
    case 'LIVE':
      return ANALYTICS_COLOURS.cyan;
    case 'FRESH':
      return ANALYTICS_COLOURS.electricBlue;
    case 'AGING':
    case 'STALE':
      return ANALYTICS_COLOURS.cautionAmber;
    case 'CACHED':
      return ANALYTICS_COLOURS.silver;
    case 'UNAVAILABLE':
    case 'NOT_CONNECTED':
    case 'NO_DATA':
    case 'UNKNOWN':
    default:
      return ANALYTICS_COLOURS.muted;
  }
}

export interface FreshnessAgeThresholds {
  /** Age at or below which data is FRESH. Default 60_000 (1 minute). */
  freshMs?: number;
  /** Age at or below which data is AGING; beyond it, STALE. Default 900_000 (15 minutes). */
  agingMs?: number;
}

/**
 * Classify freshness from a timestamp's age — conservatively.
 *
 * Returns only FRESH / AGING / STALE / UNKNOWN. It never returns LIVE:
 * liveness requires evidence of a live connection, which age cannot prove.
 * A missing/invalid/future timestamp is UNKNOWN, never assumed fresh.
 */
export function classifyFreshnessByAge(
  updatedAtMs: number | null | undefined,
  nowMs: number,
  thresholds: FreshnessAgeThresholds = {},
): FreshnessState {
  if (updatedAtMs == null || !Number.isFinite(updatedAtMs) || !Number.isFinite(nowMs)) {
    return 'UNKNOWN';
  }
  const ageMs = nowMs - updatedAtMs;
  if (ageMs < 0) return 'UNKNOWN';
  const freshMs = thresholds.freshMs ?? 60_000;
  const agingMs = thresholds.agingMs ?? 900_000;
  if (ageMs <= freshMs) return 'FRESH';
  if (ageMs <= agingMs) return 'AGING';
  return 'STALE';
}

// ---------------------------------------------------------------------------
// Core types
// ---------------------------------------------------------------------------

/** One observation. `v: null` is an honest gap — no data at time `t`. */
export interface AnalyticsPoint {
  /** Timestamp (epoch ms by convention; any finite monotonic number works). */
  t: number;
  /** Value, or null for a gap. Null is never treated as zero. */
  v: number | null;
}

export interface AnalyticsSeries {
  id: string;
  label: string;
  /** CSS colour; pick via colourForRole / ANALYTICS_COLOURS to obey colour law. */
  colour: string;
  points: AnalyticsPoint[];
  /** Where the data came from, e.g. a provider/endpoint name, or 'UNKNOWN'. */
  provenance: string;
  freshness: FreshnessState;
}

/** True when a point carries a real, finite value. */
export function hasValue(
  point: AnalyticsPoint,
): point is { t: number; v: number } {
  return point.v != null && Number.isFinite(point.v);
}

// ---------------------------------------------------------------------------
// Normalization (gap-preserving)
// ---------------------------------------------------------------------------

/**
 * Normalize raw points without inventing data:
 *  - points with a non-finite `t` are dropped (they cannot be placed);
 *  - non-finite values (NaN, ±Infinity) become null gaps, never zero;
 *  - nulls stay null, in place;
 *  - sorted ascending by `t`; duplicate timestamps keep the LAST point
 *    (the most recent assertion about that instant, gap included);
 *  - input array and points are not mutated.
 */
export function normalizePoints(
  points: readonly AnalyticsPoint[] | null | undefined,
): AnalyticsPoint[] {
  if (!points || points.length === 0) return [];
  const byTime = new Map<number, AnalyticsPoint>();
  for (const point of points) {
    if (!point || !Number.isFinite(point.t)) continue;
    const v = point.v != null && Number.isFinite(point.v) ? point.v : null;
    byTime.set(point.t, { t: point.t, v });
  }
  return [...byTime.values()].sort((a, b) => a.t - b.t);
}

/**
 * Normalize a whole series: points via normalizePoints, blank provenance
 * becomes 'UNKNOWN' (never a guessed source), blank colour falls back to
 * muted (never green/red). Freshness is passed through untouched — this
 * module does not upgrade a caller's truth state.
 */
export function normalizeSeries(series: AnalyticsSeries): AnalyticsSeries {
  return {
    id: series.id,
    label: series.label,
    colour: series.colour?.trim() ? series.colour : ANALYTICS_COLOURS.muted,
    points: normalizePoints(series.points),
    provenance: series.provenance?.trim() ? series.provenance.trim() : 'UNKNOWN',
    freshness: series.freshness ?? 'UNKNOWN',
  };
}

/** Contiguous runs of real (non-null) points, in normalized order. */
export function contiguousSegments(
  points: readonly AnalyticsPoint[] | null | undefined,
): AnalyticsPoint[][] {
  const segments: AnalyticsPoint[][] = [];
  let current: AnalyticsPoint[] = [];
  for (const point of normalizePoints(points)) {
    if (hasValue(point)) {
      current.push(point);
    } else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  }
  if (current.length > 0) segments.push(current);
  return segments;
}

/** Count of gap (null) points after normalization. */
export function countGaps(points: readonly AnalyticsPoint[] | null | undefined): number {
  return normalizePoints(points).filter((p) => !hasValue(p)).length;
}

/** Most recent real point, or null when the series is all gaps/empty. */
export function latestPoint(
  points: readonly AnalyticsPoint[] | null | undefined,
): { t: number; v: number } | null {
  const normalized = normalizePoints(points);
  for (let i = normalized.length - 1; i >= 0; i -= 1) {
    const point = normalized[i];
    if (hasValue(point)) return point;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Domains (min/max ignoring nulls)
// ---------------------------------------------------------------------------

export interface AnalyticsDomain {
  /** Smallest real value, or null when there is no data. Never a fake 0. */
  min: number | null;
  /** Largest real value, or null when there is no data. Never a fake 0. */
  max: number | null;
  /** max - min, or null when there is no data. 0 for a single/flat series. */
  span: number | null;
  /** Number of real (non-null) points the domain was computed from. */
  count: number;
  /** Number of gap points ignored. */
  gapCount: number;
  hasData: boolean;
}

export interface DomainOptions {
  /**
   * Extend the domain to include zero (honest default for bar charts).
   * Only applies when data exists; an all-gap series stays domain-less.
   */
  includeZero?: boolean;
  /** Pad each side by this fraction of the span (0 = raw min/max). */
  padRatio?: number;
}

const EMPTY_DOMAIN: AnalyticsDomain = {
  min: null,
  max: null,
  span: null,
  count: 0,
  gapCount: 0,
  hasData: false,
};

function domainFromValues(values: number[], gapCount: number, options: DomainOptions): AnalyticsDomain {
  if (values.length === 0) return { ...EMPTY_DOMAIN, gapCount };
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (options.includeZero) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  const padRatio = options.padRatio ?? 0;
  if (padRatio > 0 && max > min) {
    const pad = (max - min) * padRatio;
    min -= pad;
    max += pad;
  }
  return { min, max, span: max - min, count: values.length, gapCount, hasData: true };
}

/** Value domain of one point list, ignoring nulls. */
export function valueDomain(
  points: readonly AnalyticsPoint[] | null | undefined,
  options: DomainOptions = {},
): AnalyticsDomain {
  const normalized = normalizePoints(points);
  const values: number[] = [];
  let gapCount = 0;
  for (const point of normalized) {
    if (hasValue(point)) values.push(point.v);
    else gapCount += 1;
  }
  return domainFromValues(values, gapCount, options);
}

/** Combined value domain across series (shared axis), ignoring nulls. */
export function combinedValueDomain(
  seriesList: readonly AnalyticsSeries[] | null | undefined,
  options: DomainOptions = {},
): AnalyticsDomain {
  if (!seriesList || seriesList.length === 0) return { ...EMPTY_DOMAIN };
  const values: number[] = [];
  let gapCount = 0;
  for (const series of seriesList) {
    for (const point of normalizePoints(series?.points)) {
      if (hasValue(point)) values.push(point.v);
      else gapCount += 1;
    }
  }
  return domainFromValues(values, gapCount, options);
}

/** Time domain across the given points (gaps still occupy their instant). */
export function timeDomain(
  points: readonly AnalyticsPoint[] | null | undefined,
): AnalyticsDomain {
  const normalized = normalizePoints(points);
  const gapCount = normalized.filter((p) => !hasValue(p)).length;
  return domainFromValues(
    normalized.map((p) => p.t),
    gapCount,
    {},
  );
}

/** Evenly spaced tick values inside a domain; [] when there is no domain. */
export function linearTicks(domain: AnalyticsDomain, tickCount = 5): number[] {
  if (!domain.hasData || domain.min == null || domain.max == null) return [];
  const count = Math.max(2, Math.floor(tickCount));
  if (domain.min === domain.max) return [domain.min];
  const step = (domain.max - domain.min) / (count - 1);
  return Array.from({ length: count }, (_, i) => domain.min! + step * i);
}

// ---------------------------------------------------------------------------
// Scaling / projection
// ---------------------------------------------------------------------------

/**
 * Linear scale of one value. Null/non-finite in → null out (gap preserved).
 * A degenerate domain (min === max) maps to the range midpoint.
 */
export function scaleLinear(
  value: number | null | undefined,
  domainMin: number,
  domainMax: number,
  rangeMin: number,
  rangeMax: number,
): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  if (![domainMin, domainMax, rangeMin, rangeMax].every(Number.isFinite)) return null;
  if (domainMax === domainMin) return (rangeMin + rangeMax) / 2;
  const ratio = (value - domainMin) / (domainMax - domainMin);
  return rangeMin + ratio * (rangeMax - rangeMin);
}

export interface UnitPoint {
  t: number;
  v: number | null;
  /** 0..1 position within the value domain, or null for a gap. */
  unit: number | null;
}

/**
 * Normalize values to 0..1 against their own domain (or a supplied one).
 * Gaps stay null; an all-gap series yields all-null units, not zeros.
 */
export function normalizeToUnit(
  points: readonly AnalyticsPoint[] | null | undefined,
  domain?: AnalyticsDomain,
): UnitPoint[] {
  const normalized = normalizePoints(points);
  const resolved = domain ?? valueDomain(normalized);
  return normalized.map((point) => ({
    t: point.t,
    v: point.v,
    unit:
      resolved.hasData && resolved.min != null && resolved.max != null
        ? scaleLinear(point.v, resolved.min, resolved.max, 0, 1)
        : null,
  }));
}

export interface PlotBox {
  width: number;
  height: number;
  /** Uniform padding, or per-side padding. Default 0. */
  padding?: number | { top?: number; right?: number; bottom?: number; left?: number };
}

interface ResolvedPlot {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

function resolvePlot(box: PlotBox): ResolvedPlot {
  const p = box.padding ?? 0;
  const top = typeof p === 'number' ? p : p.top ?? 0;
  const right = typeof p === 'number' ? p : p.right ?? 0;
  const bottom = typeof p === 'number' ? p : p.bottom ?? 0;
  const left = typeof p === 'number' ? p : p.left ?? 0;
  const width = Math.max(0, box.width - left - right);
  const height = Math.max(0, box.height - top - bottom);
  return { left, top, right: left + width, bottom: top + height, width, height };
}

export interface ProjectedPoint {
  t: number;
  v: number | null;
  /** X in plot coordinates (time axis). Always finite for normalized points. */
  x: number;
  /** Y in plot coordinates, or null for a gap — render nothing there. */
  y: number | null;
}

export interface ProjectionOptions extends DomainOptions {
  /** Shared value domain (e.g. from combinedValueDomain); computed if omitted. */
  valueDomain?: AnalyticsDomain;
  /** Shared time domain; computed from the points if omitted. */
  timeDomain?: AnalyticsDomain;
}

/**
 * Project points into plot coordinates. X follows time (a lone instant is
 * centred); Y is null exactly where the value is a gap.
 */
export function projectPoints(
  points: readonly AnalyticsPoint[] | null | undefined,
  box: PlotBox,
  options: ProjectionOptions = {},
): ProjectedPoint[] {
  const normalized = normalizePoints(points);
  if (normalized.length === 0) return [];
  const plot = resolvePlot(box);
  const vDomain = options.valueDomain ?? valueDomain(normalized, options);
  const tDomain = options.timeDomain ?? timeDomain(normalized);
  return normalized.map((point) => {
    const x =
      tDomain.min != null && tDomain.max != null
        ? scaleLinear(point.t, tDomain.min, tDomain.max, plot.left, plot.right) ??
          plot.left + plot.width / 2
        : plot.left + plot.width / 2;
    const y =
      vDomain.hasData && vDomain.min != null && vDomain.max != null
        ? scaleLinear(point.v, vDomain.min, vDomain.max, plot.bottom, plot.top)
        : null;
    return { t: point.t, v: point.v, x, y };
  });
}

// ---------------------------------------------------------------------------
// SVG path building (breaks at gaps)
// ---------------------------------------------------------------------------

function coord(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return String(rounded === 0 ? 0 : rounded); // avoid "-0"
}

/**
 * Build an SVG path `d` string for a line series. Each contiguous run of
 * real points is its own subpath, so the line visibly breaks at every gap
 * instead of bridging missing data. An isolated single point emits
 * `M x y L x y` so a round line-cap renders it as a dot. An empty or
 * all-gap series returns '' — render an honest empty state, not a line.
 */
export function buildSvgPath(
  points: readonly AnalyticsPoint[] | null | undefined,
  box: PlotBox,
  options: ProjectionOptions = {},
): string {
  const projected = projectPoints(points, box, options);
  const subpaths: string[] = [];
  let run: ProjectedPoint[] = [];
  const flush = () => {
    if (run.length === 0) return;
    const [first, ...rest] = run;
    let d = `M ${coord(first.x)} ${coord(first.y!)}`;
    if (rest.length === 0) {
      d += ` L ${coord(first.x)} ${coord(first.y!)}`;
    } else {
      for (const p of rest) d += ` L ${coord(p.x)} ${coord(p.y!)}`;
    }
    subpaths.push(d);
    run = [];
  };
  for (const point of projected) {
    if (point.y == null) flush();
    else run.push(point);
  }
  flush();
  return subpaths.join(' ');
}

// ---------------------------------------------------------------------------
// Bar layout (null = no bar, slot preserved)
// ---------------------------------------------------------------------------

export interface BarRect {
  /** Index in normalized point order — gaps keep their slot, so indices skip. */
  index: number;
  t: number;
  v: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BarLayoutOptions extends ProjectionOptions {
  /** Fraction of each slot left as spacing, 0..0.9. Default 0.25. */
  gapRatio?: number;
}

/**
 * Lay out bars in equal time-order slots. A null point produces NO bar but
 * its slot stays empty, so neighbouring bars are not shifted or stretched
 * over missing data. The value domain includes zero by default (bars must
 * start at a truthful baseline); negative values hang below the zero line.
 * Returns [] for empty/all-gap input.
 */
export function barLayout(
  points: readonly AnalyticsPoint[] | null | undefined,
  box: PlotBox,
  options: BarLayoutOptions = {},
): BarRect[] {
  const normalized = normalizePoints(points);
  if (normalized.length === 0) return [];
  const plot = resolvePlot(box);
  const domain =
    options.valueDomain ??
    valueDomain(normalized, { includeZero: options.includeZero ?? true, padRatio: options.padRatio });
  if (!domain.hasData || domain.min == null || domain.max == null) return [];

  const gapRatio = Math.min(0.9, Math.max(0, options.gapRatio ?? 0.25));
  const slotWidth = plot.width / normalized.length;
  const barWidth = slotWidth * (1 - gapRatio);
  const inset = (slotWidth - barWidth) / 2;
  // Baseline: zero when inside the domain, else the nearer domain edge.
  const baselineValue = Math.min(Math.max(0, domain.min), domain.max);
  const baselineY =
    scaleLinear(baselineValue, domain.min, domain.max, plot.bottom, plot.top) ?? plot.bottom;

  const bars: BarRect[] = [];
  normalized.forEach((point, index) => {
    if (!hasValue(point)) return; // gap: no bar, slot preserved
    const valueY =
      scaleLinear(point.v, domain.min!, domain.max!, plot.bottom, plot.top) ?? baselineY;
    bars.push({
      index,
      t: point.t,
      v: point.v,
      x: plot.left + index * slotWidth + inset,
      y: Math.min(valueY, baselineY),
      width: barWidth,
      height: Math.abs(baselineY - valueY),
    });
  });
  return bars;
}

// ---------------------------------------------------------------------------
// Presentation helpers
// ---------------------------------------------------------------------------

/**
 * Format a value for display. Null/non-finite reads "No data" — never "0".
 */
export function formatAnalyticsValue(
  value: number | null | undefined,
  options: Intl.NumberFormatOptions & { locale?: string; noDataLabel?: string } = {},
): string {
  const { locale, noDataLabel = 'No data', ...formatOptions } = options;
  if (value == null || !Number.isFinite(value)) return noDataLabel;
  return new Intl.NumberFormat(locale, formatOptions).format(value);
}

export interface SeriesSummary {
  id: string;
  label: string;
  colour: string;
  provenance: string;
  freshness: FreshnessState;
  freshnessLabel: string;
  freshnessColour: string;
  hasData: boolean;
  pointCount: number;
  gapCount: number;
  domain: AnalyticsDomain;
  latest: { t: number; v: number } | null;
}

/** One-call honest summary for a series header/legend. */
export function summarizeSeries(series: AnalyticsSeries): SeriesSummary {
  const normalized = normalizeSeries(series);
  const domain = valueDomain(normalized.points);
  return {
    id: normalized.id,
    label: normalized.label,
    colour: normalized.colour,
    provenance: normalized.provenance,
    freshness: normalized.freshness,
    freshnessLabel: freshnessLabel(normalized.freshness),
    freshnessColour: freshnessColour(normalized.freshness),
    hasData: domain.hasData,
    pointCount: domain.count,
    gapCount: domain.gapCount,
    domain,
    latest: latestPoint(normalized.points),
  };
}

// ---------------------------------------------------------------------------
// Depth 2 (Lane 20, Dec 15, 2026): derived analysis, still honest.
// Derived values are labelled derived by callers; gaps never become
// zeros, empty input yields null stats (never 0), shares exclude
// null/negative inputs and say how many were excluded.
// ---------------------------------------------------------------------------

export interface SeriesStats {
  count: number;
  gapCount: number;
  min: number | null;
  max: number | null;
  mean: number | null;
  median: number | null;
  /** Population standard deviation of real points; null when none. */
  stdev: number | null;
  first: { t: number; v: number } | null;
  latest: { t: number; v: number } | null;
  /** (latest-first)/first*100; null when either end missing or first=0. */
  changePct: number | null;
}

/** Descriptive stats over real points only. No data => nulls, never 0. */
export function seriesStats(
  points: readonly AnalyticsPoint[] | null | undefined,
): SeriesStats {
  const normalized = normalizePoints(points);
  const real = normalized.filter(hasValue);
  const gapCount = normalized.length - real.length;
  if (real.length === 0) {
    return { count: 0, gapCount, min: null, max: null, mean: null, median: null, stdev: null, first: null, latest: null, changePct: null };
  }
  const values = real.map((p) => p.v).sort((a, b) => a - b);
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const mid = Math.floor(values.length / 2);
  const median = values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
  const first = real[0];
  const latest = real[real.length - 1];
  return {
    count: real.length,
    gapCount,
    min: values[0],
    max: values[values.length - 1],
    mean,
    median,
    stdev: Math.sqrt(variance),
    first,
    latest,
    changePct: first.v !== 0 ? ((latest.v - first.v) / Math.abs(first.v)) * 100 : null,
  };
}

/**
 * Point-to-point percent change (derived). A point whose predecessor
 * is a gap or zero yields a gap — never a fabricated 0% move.
 */
export function percentChangeSeries(
  points: readonly AnalyticsPoint[] | null | undefined,
): AnalyticsPoint[] {
  const normalized = normalizePoints(points);
  return normalized.map((point, i) => {
    if (i === 0 || !hasValue(point)) return { t: point.t, v: null };
    const prev = normalized[i - 1];
    if (!hasValue(prev) || prev.v === 0) return { t: point.t, v: null };
    return { t: point.t, v: ((point.v - prev.v) / Math.abs(prev.v)) * 100 };
  });
}

/**
 * SVG area path: each contiguous run closed down to the plot baseline.
 * Gaps split the area exactly like the line; all-gap input returns ''.
 */
export function buildAreaPath(
  points: readonly AnalyticsPoint[] | null | undefined,
  box: PlotBox,
  options: ProjectionOptions = {},
): string {
  const projected = projectPoints(points, box, options);
  const plot = resolvePlot(box);
  const subpaths: string[] = [];
  let run: ProjectedPoint[] = [];
  const flush = () => {
    if (run.length === 0) return;
    const [first, ...rest] = run;
    let d = `M ${coord(first.x)} ${coord(plot.bottom)} L ${coord(first.x)} ${coord(first.y!)}`;
    for (const p of rest) d += ` L ${coord(p.x)} ${coord(p.y!)}`;
    d += ` L ${coord(run[run.length - 1].x)} ${coord(plot.bottom)} Z`;
    subpaths.push(d);
    run = [];
  };
  for (const point of projected) {
    if (point.y == null) flush();
    else run.push(point);
  }
  flush();
  return subpaths.join(' ');
}

export interface DonutSegment {
  id: string;
  label: string;
  value: number;
  /** Share of the included total, 0..1. */
  share: number;
  /** SVG arc path for a donut centred in a square box of `size`. */
  path: string;
}

export interface DonutResult {
  segments: DonutSegment[];
  /** Sum of included (finite, positive) values; null when none. */
  total: number | null;
  /** Inputs excluded as null/non-finite/non-positive — stated, not hidden. */
  excludedCount: number;
}

/**
 * Donut shares from caller values. Null/negative/non-finite inputs are
 * excluded and counted; they never become a zero slice. No included
 * value => total null and no segments (render NO_DATA).
 */
export function donutSegments(
  inputs: readonly { id: string; label: string; value: number | null | undefined }[],
  size = 120,
  thicknessRatio = 0.32,
): DonutResult {
  const included = inputs.filter(
    (i): i is { id: string; label: string; value: number } =>
      i.value != null && Number.isFinite(i.value) && i.value > 0,
  );
  const excludedCount = inputs.length - included.length;
  if (included.length === 0) return { segments: [], total: null, excludedCount };
  const total = included.reduce((s, i) => s + i.value, 0);
  const rOuter = size / 2;
  const rInner = rOuter * (1 - Math.min(0.9, Math.max(0.05, thicknessRatio)));
  const c = size / 2;
  let angle = -Math.PI / 2;
  const segments = included.map((input) => {
    const share = input.value / total;
    const sweep = share * Math.PI * 2;
    const a0 = angle;
    const a1 = angle + sweep;
    angle = a1;
    const large = sweep > Math.PI ? 1 : 0;
    const pt = (r: number, a: number) => `${coord(c + r * Math.cos(a))} ${coord(c + r * Math.sin(a))}`;
    const path =
      share >= 0.9999
        ? `M ${pt(rOuter, a0)} A ${coord(rOuter)} ${coord(rOuter)} 0 1 1 ${pt(rOuter, a0 + Math.PI)} A ${coord(rOuter)} ${coord(rOuter)} 0 1 1 ${pt(rOuter, a0)} L ${pt(rInner, a0)} A ${coord(rInner)} ${coord(rInner)} 0 1 0 ${pt(rInner, a0 + Math.PI)} A ${coord(rInner)} ${coord(rInner)} 0 1 0 ${pt(rInner, a0)} Z`
        : `M ${pt(rOuter, a0)} A ${coord(rOuter)} ${coord(rOuter)} 0 ${large} 1 ${pt(rOuter, a1)} L ${pt(rInner, a1)} A ${coord(rInner)} ${coord(rInner)} 0 ${large} 0 ${pt(rInner, a0)} Z`;
    return { id: input.id, label: input.label, value: input.value, share, path };
  });
  return { segments, total, excludedCount };
}

export interface HistogramBin {
  lo: number;
  hi: number;
  count: number;
}

/**
 * Equal-width histogram over real points only. Gaps are ignored and
 * counted in gapCount by callers via seriesStats; empty => [].
 */
export function histogramBins(
  points: readonly AnalyticsPoint[] | null | undefined,
  binCount = 8,
): HistogramBin[] {
  const real = normalizePoints(points).filter(hasValue);
  if (real.length === 0) return [];
  const values = real.map((p) => p.v);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const n = Math.max(1, Math.floor(binCount));
  if (min === max) return [{ lo: min, hi: max, count: real.length }];
  const width = (max - min) / n;
  const bins: HistogramBin[] = Array.from({ length: n }, (_, i) => ({
    lo: min + i * width,
    hi: min + (i + 1) * width,
    count: 0,
  }));
  for (const v of values) {
    const idx = Math.min(n - 1, Math.floor((v - min) / width));
    bins[idx].count += 1;
  }
  return bins;
}

/** Compact axis label: 1234567 -> "1.2M"; null -> "No data", never "0". */
export function formatCompactValue(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return 'No data';
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 }).format(value);
}
