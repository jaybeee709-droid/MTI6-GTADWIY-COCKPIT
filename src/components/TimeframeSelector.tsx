/* TimeframeSelector — ALL chart timeframes, big tap targets.
 * Daniel 2026-12-24: 1s 2s 3s 5s ... minutes, hours, days,
 * weeks, months, years on the graph. Vision-impaired first:
 * every button is at least 56px tall/wide with large bold labels.
 *
 * Observe-gated truth: picking a timeframe only changes what the
 * graph observes. Sub-minute timeframes need a tick feed that is
 * NOT_CONNECTED, so they carry an honest badge and stay
 * observe-only. Execution is DISABLED — this selector never
 * places, signs, or submits anything.
 *
 * Data comes from lane A's '../timeframe-selector'
 * (TIMEFRAMES / TIMEFRAME_GROUPS / getTimeframe / TimeframeId).
 * Shapes are normalized defensively below so a small shape drift
 * between lanes degrades to the local fallback list instead of
 * breaking the graph; parent reconciles the exact contract. */
import React, { useEffect, useMemo, useState } from 'react';
import {
  TIMEFRAMES,
  TIMEFRAME_GROUPS,
  getTimeframe,
  type TimeframeId,
} from '../timeframe-selector';

/* ---- Local fallback types (defensive; lane A owns the real ones) ---- */

export type TimeframeGroupId =
  | 'SECONDS' | 'MINUTES' | 'HOURS' | 'DAYS' | 'WEEKS' | 'MONTHS' | 'YEARS';

type TimeframeLike = {
  id: string;
  label?: string;
  group?: string;
  state?: string;
  dataAvailability?: string;
  availability?: string;
  seconds?: number;
  durationSeconds?: number;
};

type GroupLike = string | { id?: string; label?: string; name?: string };

export interface TimeframeSelectorProps {
  value: TimeframeId;
  onChange: (id: TimeframeId) => void;
  compact?: boolean;
}

export const TIMEFRAME_GROUP_ORDER: TimeframeGroupId[] = [
  'SECONDS', 'MINUTES', 'HOURS', 'DAYS', 'WEEKS', 'MONTHS', 'YEARS',
];

export const TICK_FEED_BADGE = 'tick feed not connected — observe only';
export const EXECUTION_DISABLED_NOTE =
  'Observe only — execution DISABLED. Picking a timeframe never places a trade.';

/* Full fallback ladder: used only if lane A's list is empty/missing.
 * Sub-minute entries are honestly NOT_CONNECTED (no tick feed). */
const FALLBACK_TIMEFRAMES: TimeframeLike[] = [
  ...['1s', '2s', '3s', '5s', '10s', '15s', '30s', '45s'].map((id) => ({
    id, label: id, group: 'SECONDS', state: 'NOT_CONNECTED',
  })),
  ...['1m', '2m', '3m', '5m', '10m', '15m', '30m', '45m'].map((id) => ({
    id, label: id, group: 'MINUTES', state: 'OBSERVE_ONLY',
  })),
  ...['1h', '2h', '3h', '4h', '6h', '8h', '12h'].map((id) => ({
    id, label: id, group: 'HOURS', state: 'OBSERVE_ONLY',
  })),
  ...['1d', '2d', '3d', '5d'].map((id) => ({
    id, label: id, group: 'DAYS', state: 'OBSERVE_ONLY',
  })),
  ...['1w', '2w', '3w', '4w'].map((id) => ({
    id, label: id, group: 'WEEKS', state: 'OBSERVE_ONLY',
  })),
  ...['1M', '2M', '3M', '6M', '9M', '12M'].map((id) => ({
    id, label: id, group: 'MONTHS', state: 'OBSERVE_ONLY',
  })),
  ...['1y', '2y', '3y', '5y', '10y', 'ALL'].map((id) => ({
    id, label: id, group: 'YEARS', state: 'OBSERVE_ONLY',
  })),
];

/* ---- Normalization helpers ---- */

function normalizeGroup(raw: unknown, id = ''): TimeframeGroupId {
  const g = String(raw ?? '').trim().toUpperCase();
  if (g.startsWith('SECOND') || g === 'SEC' || g === 'S') return 'SECONDS';
  if (g.startsWith('MINUTE') || g === 'MIN') return 'MINUTES';
  if (g.startsWith('HOUR') || g === 'HR' || g === 'H') return 'HOURS';
  if (g.startsWith('DAY') || g === 'D') return 'DAYS';
  if (g.startsWith('WEEK') || g === 'W') return 'WEEKS';
  if (g.startsWith('MONTH') || g === 'MO' || g === 'MON') return 'MONTHS';
  if (g.startsWith('YEAR') || g === 'Y' || g === 'ALL') return 'YEARS';
  /* No usable group: derive from the id suffix. Case matters —
   * '1m' is a minute, '1M' is a month. */
  if (/s$/i.test(id) || /sec/i.test(id)) return 'SECONDS';
  if (/mo$/i.test(id) || /M$/.test(id)) return 'MONTHS';
  if (/m$/.test(id) || /min/i.test(id)) return 'MINUTES';
  if (/h$/i.test(id)) return 'HOURS';
  if (/d$/i.test(id)) return 'DAYS';
  if (/w$/i.test(id)) return 'WEEKS';
  return 'YEARS';
}

type NormalizedTimeframe = {
  id: string;
  label: string;
  group: TimeframeGroupId;
  state: string;
  notConnected: boolean;
  subMinute: boolean;
};

function normalizeTimeframes(): NormalizedTimeframe[] {
  const imported = (TIMEFRAMES as unknown as TimeframeLike[] | undefined) ?? [];
  const source = Array.isArray(imported) && imported.length > 0
    ? imported
    : FALLBACK_TIMEFRAMES;
  const seen = new Set<string>();
  const out: NormalizedTimeframe[] = [];
  for (const t of source) {
    if (!t || typeof t.id !== 'string' || !t.id || seen.has(t.id)) continue;
    seen.add(t.id);
    const group = normalizeGroup(t.group, t.id);
    const state = String(t.state ?? t.dataAvailability ?? t.availability ?? '');
    const duration = t.durationSeconds ?? t.seconds;
    const subMinute = group === 'SECONDS'
      || (typeof duration === 'number' && duration > 0 && duration < 60);
    out.push({
      id: t.id,
      label: t.label?.trim() ? t.label : t.id,
      group,
      state,
      /* Sub-minute is tick-feed dependent: unless lane A explicitly
       * marks it CONNECTED/LIVE/AVAILABLE, never imply a live tick
       * feed exists — NOT_CONNECTED, OBSERVE_ONLY, and unstated all
       * keep the honest badge. */
      notConnected: state.toUpperCase().includes('NOT_CONNECTED')
        || (subMinute && !/^(CONNECTED|AVAILABLE)$|LIVE/.test(state.toUpperCase().trim())),
      subMinute,
    });
  }
  return out.length > 0 ? out : normalizeFallbackOnly();
}

function normalizeFallbackOnly(): NormalizedTimeframe[] {
  return FALLBACK_TIMEFRAMES.map((t) => {
    const group = normalizeGroup(t.group, t.id);
    return {
      id: t.id,
      label: t.label ?? t.id,
      group,
      state: t.state ?? '',
      notConnected: t.state === 'NOT_CONNECTED',
      subMinute: group === 'SECONDS',
    };
  });
}

function normalizeGroups(present: Set<TimeframeGroupId>): TimeframeGroupId[] {
  const imported = (TIMEFRAME_GROUPS as unknown as GroupLike[] | undefined) ?? [];
  const fromLaneA: TimeframeGroupId[] = [];
  if (Array.isArray(imported)) {
    for (const g of imported) {
      const raw = typeof g === 'string' ? g : (g?.id ?? g?.label ?? g?.name);
      if (!raw) continue;
      const group = normalizeGroup(raw);
      if (!fromLaneA.includes(group)) fromLaneA.push(group);
    }
  }
  /* Canonical order, only groups that actually have timeframes;
   * lane A's groups are honoured but never hide a present group. */
  const ordered = TIMEFRAME_GROUP_ORDER.filter((g) => present.has(g));
  return ordered.length > 0 ? ordered : (fromLaneA.length > 0 ? fromLaneA : TIMEFRAME_GROUP_ORDER);
}

function selectedLabel(value: TimeframeId, all: NormalizedTimeframe[]): string {
  try {
    const found = getTimeframe(value) as unknown as TimeframeLike | null | undefined;
    if (found?.label?.trim()) return found.label;
    if (found?.id) return found.id;
  } catch {
    /* Lane A lookup drift must not break the selector. */
  }
  return all.find((t) => t.id === String(value))?.label ?? String(value);
}

/* ---- Component ---- */

export const TimeframeSelector = React.memo(function TimeframeSelector({
  value, onChange, compact = false,
}: TimeframeSelectorProps) {
  const all = useMemo(normalizeTimeframes, []);
  const groups = useMemo(
    () => normalizeGroups(new Set(all.map((t) => t.group))),
    [all],
  );
  const selected = all.find((t) => t.id === String(value));
  const [activeGroup, setActiveGroup] = useState<TimeframeGroupId>(
    () => selected?.group ?? groups[0] ?? 'MINUTES',
  );

  /* Keep the visible group on the selected timeframe when the
   * parent changes the value (e.g. graph preset / restore). */
  useEffect(() => {
    if (selected) setActiveGroup(selected.group);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const visible = all.filter((t) => t.group === activeGroup);
  const label = selectedLabel(value, all);
  const showTickBadge = (t: NormalizedTimeframe) => t.subMinute && t.notConnected;

  return (
    <div
      role="group"
      aria-label="Chart timeframe selector"
      data-timeframe-selector="observe-only"
      className="rounded-2xl border border-white/10 bg-[#151515] p-3"
    >
      {!compact ? (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-base font-bold text-white">Timeframe</span>
          <span
            role="status"
            aria-live="polite"
            className="text-base font-semibold text-[#00B7FF]"
          >
            Selected: {label}
          </span>
        </div>
      ) : (
        <span role="status" aria-live="polite" className="sr-only">
          Selected timeframe: {label}
        </span>
      )}

      {/* Group pills: SECONDS / MINUTES / HOURS / DAYS / WEEKS / MONTHS / YEARS */}
      <div
        role="group"
        aria-label="Timeframe group"
        className="flex gap-2 overflow-x-auto pb-2"
      >
        {groups.map((group) => {
          const isActive = group === activeGroup;
          const hasSelected = selected?.group === group;
          return (
            <button
              key={group}
              type="button"
              aria-pressed={isActive}
              aria-label={`${group} timeframes${hasSelected ? `, contains selected ${label}` : ''}`}
              onClick={() => setActiveGroup(group)}
              className={`min-h-[56px] min-w-[56px] shrink-0 rounded-full border px-4 text-base font-bold tracking-wide focus:outline-none focus-visible:ring-4 focus-visible:ring-[#00B7FF] ${
                isActive
                  ? 'border-[#8B5CFF] bg-[#8B5CFF] text-[#050505]'
                  : 'border-white/20 bg-[#151515] text-[#B8B8B8]'
              }`}
            >
              {group}{hasSelected ? ' ✓' : ''}
            </button>
          );
        })}
      </div>

      {/* Timeframe buttons for the active group — scrollable, 56px targets */}
      <div
        role="group"
        aria-label={`${activeGroup} timeframes`}
        className={compact
          ? 'flex gap-2 overflow-x-auto pb-1'
          : 'grid max-h-72 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4'}
      >
        {visible.map((t) => {
          const isSelected = t.id === String(value);
          const tickBadge = showTickBadge(t);
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`Timeframe ${t.label}${isSelected ? ', selected' : ''}${tickBadge ? `, ${TICK_FEED_BADGE}` : ''}`}
              data-timeframe-id={t.id}
              data-timeframe-state={t.notConnected ? 'NOT_CONNECTED' : (t.state || 'OBSERVE_ONLY')}
              onClick={() => onChange(t.id as TimeframeId)}
              className={`flex min-h-[56px] min-w-[56px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl border px-3 py-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#00B7FF] ${
                isSelected
                  ? 'border-[#00B7FF] bg-[#00B7FF]/20 text-white'
                  : 'border-white/15 bg-[#151515] text-[#B8B8B8]'
              }`}
            >
              <span className="text-lg font-bold leading-tight">
                {isSelected ? '✓ ' : ''}{t.label}
              </span>
              {tickBadge ? (
                <span className="rounded-full border border-[#8B5CFF]/60 px-2 py-0.5 text-center text-[11px] font-semibold leading-tight text-[#B8B8B8]">
                  {TICK_FEED_BADGE}
                </span>
              ) : null}
            </button>
          );
        })}
        {visible.length === 0 ? (
          <p className="text-base text-[#B8B8B8]">
            No {activeGroup.toLowerCase()} timeframes available — NO_DATA, not zero.
          </p>
        ) : null}
      </div>

      {activeGroup === 'SECONDS' ? (
        <p className="mt-2 text-sm font-semibold text-[#B8B8B8]">
          Sub-minute: {TICK_FEED_BADGE}. Seconds can be picked to observe;
          no live tick data is claimed.
        </p>
      ) : null}

      <p className="mt-2 border-t border-white/10 pt-2 text-sm font-semibold text-[#B8B8B8]">
        {EXECUTION_DISABLED_NOTE}
      </p>
    </div>
  );
});

export default TimeframeSelector;
