/* PocketDeskPanels — desk panels under the Pocket-style trading
 * screen (Daniel 2026-12-24): order book, alerts, journal, risk.
 *
 * WATCH, PLAN, AND PREPARE ONLY. Nothing here places, signs,
 * sends, or settles a trade. Execution is gated OFF.
 *
 * Honest data, panel by panel:
 * - Order book: no venue feed is connected (NOT_CONNECTED), so
 *   bids, asks, and spread are NO DATA. No price levels are
 *   shown and none are made up to look alive.
 * - Alerts: the 6 alert kinds come from the alerts catalogue.
 *   An alert only ever uses real measured numbers; if a number
 *   was not measured, the alert does not fire.
 * - Journal: entries come from props (PLAN / OBSERVE / PREPARE).
 *   An outcome stays UNKNOWN until a measured close is recorded,
 *   and stats are NO DATA when there are no closed measured
 *   entries. Unknown is never counted as zero.
 * - Risk: 91 risks in 13 groups, counted from the risk
 *   catalogue. Live risk right now is UNMEASURED, never guessed.
 *   A risk profile only sets prepare-only planning limits; it
 *   never enables trading, and no profile wins every trade.
 *
 * Vision-impaired first: big bold text, plain words, and every
 * tap target at least 56px tall and wide.
 */
import React, { useState } from 'react';
import {
  ALERT_KIND_CATALOG,
  JOURNAL_STAGES,
  journalStats,
} from '../trading-alerts-journal';
import type {
  AlertKind,
  AlertRule,
  JournalEntry,
  JournalStage,
  JournalStats,
} from '../trading-alerts-journal';
import { ORDER_BOOK_VENUE_FEED } from '../trading-orderbook';
import type { VenueOrderBookResult } from '../trading-orderbook';
import {
  DEFAULT_RISK_PROFILE_ID,
  riskCategorySummariesAZ,
  riskProfileById,
} from '../trading-risk-inventory';
import type {
  RiskCategorySummary,
  RiskProfile,
} from '../trading-risk-inventory';
import { RISK_GUARDS } from '../trading-risk-settings';
import type { RiskGuard, RiskGuardId } from '../trading-risk-settings';

/** Execution is gated off. This is a fixed fact, not a setting. */
export const POCKET_DESK_EXECUTION_STATE = 'DISABLED' as const;
export const POCKET_DESK_CAN_EXECUTE = false as const;

const TAP =
  'min-h-[56px] min-w-[56px] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#00B7FF]';
const PANEL =
  'w-full rounded-2xl border border-white/10 bg-[#151515] p-4 text-white';
const CARD = 'rounded-xl bg-[#101010] p-3';
const MUTED = 'text-[#B8B8B8]';
const PICKED = 'border-[#00B7FF] bg-[#00B7FF]/15 text-white';
const UNPICKED = 'border-white/15 bg-[#202020] text-white';

/** Shared shell: big title plus a 56px hide/show tap target. */
const PanelShell: React.FC<{
  title: string;
  ariaLabel: string;
  children: React.ReactNode;
}> = ({ title, ariaLabel, children }) => {
  const [open, setOpen] = useState(true);
  return (
    <section aria-label={ariaLabel} className={PANEL}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold leading-tight">{title}</h2>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={`${open ? 'Hide' : 'Show'} ${title}`}
          className={`${TAP} shrink-0 rounded-xl border px-4 text-lg font-extrabold ${UNPICKED}`}
        >
          {open ? 'Hide' : 'Show'}
        </button>
      </div>
      {open ? children : null}
      <p className={`mt-4 text-base font-semibold ${MUTED}`}>
        Watch and prepare only. Nothing is placed, signed, or sent.
      </p>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/* Order book — venue NOT_CONNECTED, levels NO_DATA, none made up     */
/* ------------------------------------------------------------------ */

export interface OrderBookPanelProps {
  /** What is being watched, e.g. "BTC / USD". Optional. */
  assetLabel?: string;
  /** Venue name the parent asked about, if any. Display only. */
  venueLabel?: string;
  /** Venue seam result from the parent. It reads NOT_CONNECTED
   *  with empty levels until a feed is governed and connected. */
  book?: VenueOrderBookResult | null;
}

export const OrderBookPanel: React.FC<OrderBookPanelProps> = ({
  assetLabel,
  venueLabel,
  book = null,
}) => {
  const status = book?.status ?? ORDER_BOOK_VENUE_FEED.status;
  const dataState = book?.dataState ?? 'NO_DATA';
  const venue = book?.venue ?? venueLabel ?? null;
  const symbol = book?.symbol ?? assetLabel ?? null;
  return (
    <PanelShell
      title="Order book"
      ariaLabel="Order book. No trading place is connected, so there is no data."
    >
      {symbol ? (
        <p className="mt-2 text-xl font-extrabold">{symbol}</p>
      ) : null}
      <div className={`mt-3 space-y-3 ${CARD}`}>
        <p className="flex flex-wrap items-baseline justify-between gap-2 text-lg">
          <span className="font-bold">Trading place</span>
          <span className="font-extrabold">{status}</span>
        </p>
        <p className={`text-lg ${MUTED}`}>
          {venue
            ? `${venue} is not connected here.`
            : 'No trading place is connected here.'}
        </p>
        <p className="flex flex-wrap items-baseline justify-between gap-2 text-lg">
          <span className="font-bold">Buy orders waiting</span>
          <span className={`font-extrabold ${MUTED}`}>NO DATA</span>
        </p>
        <p className="flex flex-wrap items-baseline justify-between gap-2 text-lg">
          <span className="font-bold">Sell orders waiting</span>
          <span className={`font-extrabold ${MUTED}`}>NO DATA</span>
        </p>
        <p className="flex flex-wrap items-baseline justify-between gap-2 text-lg">
          <span className="font-bold">Gap between buy and sell</span>
          <span className={`font-extrabold ${MUTED}`}>NO DATA</span>
        </p>
        <p className={`text-lg ${MUTED}`}>
          Data state: {dataState}. No price levels are shown, because
          none were measured. None are made up.
        </p>
      </div>
    </PanelShell>
  );
};

/* ------------------------------------------------------------------ */
/* Alerts — 6 kinds from the catalogue, measured numbers only         */
/* ------------------------------------------------------------------ */

export interface AlertsPanelProps {
  /** Alert rules held by the parent. Display only. */
  rules?: readonly AlertRule[];
  /** Kind picked at first, if the parent has one. */
  defaultKind?: AlertKind;
  /** Told when Daniel taps a kind. Picking a kind sets nothing
   *  up by itself and never places a trade. */
  onSelectKind?: (kind: AlertKind) => void;
}

function ruleDetail(rule: AlertRule): string {
  switch (rule.kind) {
    case 'PRICE_CROSS':
      return rule.level !== null && rule.direction
        ? `Level ${rule.level}, going ${rule.direction.toLowerCase()}`
        : 'Level: NO DATA';
    case 'PERCENT_MOVE':
      return rule.thresholdPct !== null
        ? `Move of ${rule.thresholdPct}%`
        : 'Move size: NO DATA';
    case 'VOLUME_SPIKE':
      return rule.multiplier !== null
        ? `Volume ${rule.multiplier} times normal`
        : 'Volume size: NO DATA';
    case 'INDICATOR_CROSS':
      return rule.indicatorName
        ? `Indicator: ${rule.indicatorName}`
        : 'Indicator: NO DATA';
    case 'RISK_DRAWDOWN':
      return rule.thresholdPct !== null
        ? `Fall of ${rule.thresholdPct}% from the high point`
        : 'Fall size: NO DATA';
    case 'STALE_DATA':
      return rule.maxAgeMs !== null
        ? `No new measured data for ${Math.round(rule.maxAgeMs / 60_000)} minutes`
        : 'Wait time: NO DATA';
    default:
      return 'Details: NO DATA';
  }
}

export const AlertsPanel: React.FC<AlertsPanelProps> = ({
  rules = [],
  defaultKind = 'PRICE_CROSS',
  onSelectKind,
}) => {
  const [kind, setKind] = useState<AlertKind>(defaultKind);
  const picked =
    ALERT_KIND_CATALOG.find((info) => info.kind === kind) ??
    ALERT_KIND_CATALOG[0];
  const pick = (next: AlertKind) => {
    setKind(next);
    onSelectKind?.(next);
  };
  return (
    <PanelShell
      title="Alerts"
      ariaLabel="Alerts. Alerts only use real measured numbers and never place a trade."
    >
      <p className={`mt-2 text-lg ${MUTED}`}>
        {ALERT_KIND_CATALOG.length} kinds of alert. Tap one to see
        what it watches.
      </p>
      <div
        className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
        role="group"
        aria-label="Pick an alert kind"
      >
        {ALERT_KIND_CATALOG.map((info) => {
          const isPicked = info.kind === kind;
          return (
            <button
              key={info.kind}
              type="button"
              onClick={() => pick(info.kind)}
              aria-pressed={isPicked}
              aria-label={`Alert kind: ${info.plainName}`}
              className={`${TAP} rounded-xl border px-4 py-3 text-left text-lg font-extrabold ${
                isPicked ? PICKED : UNPICKED
              }`}
            >
              {info.plainName}
            </button>
          );
        })}
      </div>
      {picked ? (
        <div className={`mt-3 ${CARD}`} aria-live="polite">
          <p className="text-xl font-extrabold">{picked.plainName}</p>
          <p className="mt-1 text-lg">{picked.whatItWatches}</p>
          <p className={`mt-2 text-lg ${MUTED}`}>
            Needs measured: {picked.requiredMeasuredInputs.join(', ')}.
          </p>
        </div>
      ) : null}
      <p className={`mt-3 text-lg font-semibold ${MUTED}`}>
        Alerts only use real measured numbers. If a number was not
        measured, the alert does not fire. An alert is only a
        message — it never places a trade.
      </p>
      <h3 className="mt-5 text-xl font-extrabold">Your alerts</h3>
      {rules.length === 0 ? (
        <p className={`mt-2 text-lg ${MUTED}`}>No alerts set up yet.</p>
      ) : (
        <ul className="mt-2 space-y-2">
          {rules.map((rule) => {
            const info = ALERT_KIND_CATALOG.find(
              (entry) => entry.kind === rule.kind,
            );
            return (
              <li
                key={rule.id}
                className={`flex min-h-[56px] flex-col justify-center ${CARD} text-lg`}
              >
                <span className="font-extrabold">
                  {rule.symbol} · {info?.plainName ?? rule.kind} ·{' '}
                  {rule.enabled ? 'ON' : 'OFF'}
                </span>
                <span className={MUTED}>
                  {ruleDetail(rule)} · How loud: {rule.severity}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </PanelShell>
  );
};

/* ------------------------------------------------------------------ */
/* Journal — PLAN / OBSERVE / PREPARE, outcome UNKNOWN, honest stats  */
/* ------------------------------------------------------------------ */

export interface JournalPanelProps {
  /** Journal entries held by the parent. Display only. */
  entries?: readonly JournalEntry[];
  /** Stats from the parent. When left out, counted here from
   *  the entries, closed measured entries only. */
  stats?: JournalStats;
}

export const JOURNAL_STAGE_PLAIN: Record<JournalStage, string> = {
  PLAN: 'Plan',
  OBSERVE: 'Watching',
  PREPARE: 'Prepared',
};

const JOURNAL_SIDE_PLAIN: Record<JournalEntry['side'], string> = {
  LONG_PLAN: 'Plan: price up',
  SHORT_PLAN: 'Plan: price down',
  WATCH_ONLY: 'Watch only',
};

function plannedLine(label: string, value: number | null): string {
  return value !== null && Number.isFinite(value)
    ? `${label}: ${value.toLocaleString('en-US', { maximumFractionDigits: 8 })}`
    : `${label}: NO DATA`;
}

export const JournalPanel: React.FC<JournalPanelProps> = ({
  entries = [],
  stats,
}) => {
  const [filter, setFilter] = useState<'ALL' | JournalStage>('ALL');
  const shown =
    filter === 'ALL'
      ? entries
      : entries.filter((entry) => entry.stage === filter);
  const summary = stats ?? journalStats(entries);
  return (
    <PanelShell
      title="Journal"
      ariaLabel="Journal. Plans, watching notes, and prepared ideas. Outcomes stay unknown until a measured close."
    >
      <p className={`mt-2 text-lg ${MUTED}`}>
        Plans, watching notes, and prepared ideas. Nothing here was
        placed.
      </p>
      <div
        className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
        role="group"
        aria-label="Show journal entries by kind"
      >
        {(['ALL', ...JOURNAL_STAGES] as const).map((stage) => {
          const isPicked = stage === filter;
          const label = stage === 'ALL' ? 'All' : JOURNAL_STAGE_PLAIN[stage];
          return (
            <button
              key={stage}
              type="button"
              onClick={() => setFilter(stage)}
              aria-pressed={isPicked}
              aria-label={`Show ${label} journal entries`}
              className={`${TAP} rounded-xl border px-3 py-3 text-lg font-extrabold ${
                isPicked ? PICKED : UNPICKED
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className={`mt-3 ${CARD}`} aria-live="polite">
        <p className="text-xl font-extrabold">Stats</p>
        {summary.closedMeasuredCount === 0 ? (
          <p className={`mt-1 text-lg ${MUTED}`}>
            Stats: NO DATA. No closed measured entries yet, so there
            are no stats. Unknown outcomes are not counted as zero.
          </p>
        ) : (
          <>
            <p className="mt-1 text-lg">{summary.winRateLabel}</p>
            <p className={`mt-1 text-lg ${MUTED}`}>
              Closed measured entries: {summary.closedMeasuredCount}.
              Still unknown: {summary.unknownOutcomeCount}. Past
              entries do not promise what happens next.
            </p>
          </>
        )}
      </div>

      {shown.length === 0 ? (
        <p className={`mt-3 text-lg ${MUTED}`}>
          {entries.length === 0
            ? 'No journal entries yet.'
            : 'No entries of this kind yet.'}
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {shown.map((entry) => (
            <li key={entry.id} className={`${CARD} text-lg`}>
              <p className="text-xl font-extrabold">
                {entry.symbol} · {JOURNAL_STAGE_PLAIN[entry.stage]}
              </p>
              <p className={MUTED}>{JOURNAL_SIDE_PLAIN[entry.side]}</p>
              <p className="mt-1">
                {entry.thesis.trim()
                  ? entry.thesis
                  : 'No reason written.'}
              </p>
              <p className={`mt-1 ${MUTED}`}>
                {plannedLine('Planned entry', entry.plannedEntry)} ·{' '}
                {plannedLine('Planned stop', entry.plannedStop)} ·{' '}
                {plannedLine('Planned target', entry.plannedTarget)}
              </p>
              {entry.outcome.state === 'MEASURED_CLOSED' &&
              entry.outcome.netPnl !== null ? (
                <p className="mt-1 font-bold">
                  Outcome: measured close, net {entry.outcome.netPnl}
                  {entry.outcome.source
                    ? ` (from ${entry.outcome.source})`
                    : ''}
                </p>
              ) : (
                <p className="mt-1 font-bold">
                  Outcome: UNKNOWN — not closed with measured numbers
                  yet.
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </PanelShell>
  );
};

/* ------------------------------------------------------------------ */
/* Risk — 91 risks in 13 groups, profile prop, guards                 */
/* ------------------------------------------------------------------ */

export interface RiskSummaryPanelProps {
  /** Risk profile Daniel picked, from the risk catalogue.
   *  Left out means the safe default: off, watch only. */
  profile?: RiskProfile | null;
  /** Safety guards to list. Left out means the full guard list. */
  guards?: readonly RiskGuard[];
  /** Which guards are on. Left out means the state is UNKNOWN,
   *  except guards that are always on. */
  enabledGuardIds?: readonly RiskGuardId[];
  /** Risk groups with counts. Left out means the full catalogue:
   *  91 risks in 13 groups. */
  categories?: readonly RiskCategorySummary[];
  /** Told when Daniel taps a risk group. Reading only. */
  onSelectCategory?: (categoryId: RiskCategorySummary['id']) => void;
}

function capLine(label: string, value: number | null, unit: string): string {
  return value !== null && Number.isFinite(value)
    ? `${label}: ${value}${unit}`
    : `${label}: UNKNOWN`;
}

export const RiskSummaryPanel: React.FC<RiskSummaryPanelProps> = ({
  profile,
  guards = RISK_GUARDS,
  enabledGuardIds,
  categories,
  onSelectCategory,
}) => {
  const groups = categories ?? riskCategorySummariesAZ();
  const totalRisks = groups.reduce((sum, group) => sum + group.riskCount, 0);
  const pickedProfile =
    profile ?? riskProfileById(DEFAULT_RISK_PROFILE_ID);
  const [groupId, setGroupId] = useState<RiskCategorySummary['id'] | null>(
    null,
  );
  const pickedGroup = groups.find((group) => group.id === groupId) ?? null;
  const pickGroup = (group: RiskCategorySummary) => {
    setGroupId(group.id);
    onSelectCategory?.(group.id);
  };
  return (
    <PanelShell
      title="Risk"
      ariaLabel={`Risk. ${totalRisks} risks in ${groups.length} groups. Live risk is not measured, and no profile wins every trade.`}
    >
      <p className="mt-2 text-xl font-extrabold">
        {totalRisks} risks in {groups.length} groups
      </p>
      <p className={`mt-1 text-lg ${MUTED}`}>
        Live risk right now: UNMEASURED — not guessed. Tap a group
        to read what it covers.
      </p>
      <div
        className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
        role="group"
        aria-label="Pick a risk group"
      >
        {groups.map((group) => {
          const isPicked = group.id === groupId;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => pickGroup(group)}
              aria-pressed={isPicked}
              aria-label={`Risk group: ${group.plainName}, ${group.riskCount} risks`}
              className={`${TAP} rounded-xl border px-4 py-3 text-left text-lg font-extrabold ${
                isPicked ? PICKED : UNPICKED
              }`}
            >
              {group.plainName}
              <span className={`block text-base font-bold ${MUTED}`}>
                {group.riskCount} risks
              </span>
            </button>
          );
        })}
      </div>
      {pickedGroup ? (
        <div className={`mt-3 ${CARD}`} aria-live="polite">
          <p className="text-xl font-extrabold">{pickedGroup.plainName}</p>
          <p className="mt-1 text-lg">{pickedGroup.plainDescription}</p>
          <p className={`mt-2 text-lg ${MUTED}`}>
            {pickedGroup.riskCount} risks in this group. Live state:
            UNMEASURED.
          </p>
        </div>
      ) : null}

      <h3 className="mt-5 text-xl font-extrabold">Risk profile</h3>
      {pickedProfile ? (
        <div className={`mt-2 ${CARD} text-lg`}>
          <p className="text-xl font-extrabold">{pickedProfile.plainName}</p>
          <p className="mt-1">{pickedProfile.description}</p>
          <ul className={`mt-2 space-y-1 ${MUTED}`}>
            <li>
              {capLine(
                'Biggest planned loss, one trade',
                pickedProfile.caps.perTradeRiskPct,
                '%',
              )}
            </li>
            <li>
              {capLine(
                'Biggest planned loss, one day',
                pickedProfile.caps.dailyLossPct,
                '%',
              )}
            </li>
            <li>
              {capLine(
                'Most open at once',
                pickedProfile.caps.maxOpenPositions,
                '',
              )}
            </li>
            <li>
              {capLine(
                'Cash kept back',
                pickedProfile.caps.minCashReservePct,
                '%',
              )}
            </li>
            <li>
              Stop price needed:{' '}
              {pickedProfile.caps.stopRequired ? 'YES' : 'NO'}
            </li>
          </ul>
        </div>
      ) : (
        <p className={`mt-2 text-lg ${MUTED}`}>
          Risk profile: NO DATA. Watching only until Daniel picks one.
        </p>
      )}
      <p className={`mt-3 text-lg font-semibold ${MUTED}`}>
        A profile only sets planning limits for prepared ideas. It
        never turns trading on. No profile wins every trade —
        losing trades happen.
      </p>

      <h3 className="mt-5 text-xl font-extrabold">Safety guards</h3>
      <ul className="mt-2 space-y-2">
        {guards.map((guard) => {
          const state = guard.mandatory
            ? 'ALWAYS ON'
            : enabledGuardIds === undefined
              ? 'UNKNOWN'
              : enabledGuardIds.includes(guard.id)
                ? 'ON'
                : 'OFF';
          return (
            <li
              key={guard.id}
              className={`flex min-h-[56px] flex-col justify-center ${CARD} text-lg`}
            >
              <span className="font-extrabold">
                {guard.label} · {state}
              </span>
              <span className={MUTED}>{guard.plain}</span>
            </li>
          );
        })}
      </ul>
    </PanelShell>
  );
};

/** All four desk panels together, for one-import wiring. */
export const PocketDeskPanels = {
  OrderBookPanel,
  AlertsPanel,
  JournalPanel,
  RiskSummaryPanel,
} as const;
