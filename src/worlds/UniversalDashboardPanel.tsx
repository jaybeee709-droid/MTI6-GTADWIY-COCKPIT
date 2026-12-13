import React, { useMemo, useState } from 'react';
import {
  deriveUniversalDashboard, earningsRecordsToDashboardInput,
  type DashboardFeedId, type DashboardMetric,
  type UniversalDashboardInput, type WorldEngineMapPanelState,
} from '../earnings-universal-dashboard';
import type { EarningsOpportunity } from '../earnings-world';

/**
 * Universal Dashboard — Global Command Deck for ALL Earnings
 * World stores (gold … crypto earnings + future bot-discovered
 * categories). Recorded-only: with no recorded registries handed
 * in, every metric honestly reads UNKNOWN / NO_DATA, feeds read
 * NOT_CONNECTED / NO_RECORDED_EVENTS, and the map seam reads
 * UNKNOWN / NO_PINS. Nothing is invented to fill the deck, and
 * there is no numeric score anywhere — qualitative bands only.
 *
 * Colour law: violet #8B5CFF = STAR/AI/bots, never status;
 * green #32D74B only for a sourced verified net profit figure;
 * red only for CONFIRMED+ACTIVE risk; amber #FFB020 watch;
 * #00B7FF live accent for measured recorded state; absence is
 * grey, never green. Dark base #050505.
 *
 * Map integration: EarningsWorldMap (the World Engine Map
 * earnings surface) already exists above this panel in
 * Earnings World. This panel exposes filter/pin STATE through
 * onMapFilterChange and an optional mapSlot — it creates no new
 * map, fakes no pins, and preserves free-roam.
 */
const btn =
  'min-h-[44px] rounded-lg border px-3 py-2 font-mono text-[10px] font-bold transition motion-reduce:transition-none';

function metricTone(m: DashboardMetric): string {
  if (m.id === 'risk-alerts' && m.alertBand === 'CRITICAL_CONFIRMED') return 'text-[#FF3B30]';
  if (m.id === 'risk-alerts' && m.alertBand === 'WATCH') return 'text-[#FFB020]';
  // Green ONLY for a sourced, verified, net-positive profit figure.
  if ((m.id === 'monthly-earnings' || m.id === 'lifetime-earnings')
    && m.confidenceClass === 'VERIFIED' && (m.value ?? 0) > 0) return 'text-[#32D74B]';
  if (m.value === null) return 'text-[#B8B8B8]'; // absence: grey, never green
  return 'text-[#00B7FF]';
}

export const UniversalDashboardPanel: React.FC<{
  input?: UniversalDashboardInput;
  /** Existing recorded Earnings opportunities, adapted honestly. */
  earningsRecords?: EarningsOpportunity[];
  mapSlot?: React.ReactNode;
  onMapFilterChange?: (state: WorldEngineMapPanelState) => void;
}> = ({ input, earningsRecords, mapSlot, onMapFilterChange }) => {
  const [storeFilter, setStoreFilter] = useState<string | null>(null);
  const [feedId, setFeedId] = useState<DashboardFeedId>('opportunity');

  const effectiveInput = useMemo<UniversalDashboardInput>(
    () => input ?? (earningsRecords
      ? earningsRecordsToDashboardInput(earningsRecords) : {}),
    [input, earningsRecords]);
  const dash = useMemo(
    () => deriveUniversalDashboard(effectiveInput, {}, storeFilter),
    [effectiveInput, storeFilter]);
  const feed = dash.feeds.find((f) => f.id === feedId) ?? dash.feeds[0];
  const visibleStores = storeFilter
    ? dash.stores.filter((s) => s.store.id === storeFilter) : dash.stores;

  const pickStore = (id: string | null) => {
    setStoreFilter(id);
    onMapFilterChange?.(deriveUniversalDashboard(effectiveInput, {}, id).map);
  };

  return (
    <section aria-label="Universal Dashboard — Global Command Deck"
      className="space-y-4 rounded-xl border border-[#00B7FF]/30 bg-[#050505] p-4 text-white">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-mono text-xs font-bold tracking-widest">
          UNIVERSAL DASHBOARD · GLOBAL COMMAND DECK
        </h2>
        <span className="rounded border border-[#8B5CFF]/50 bg-[#8B5CFF]/15 px-2 py-0.5 font-mono text-[10px]">
          STAR + TRIBE · WATCH / ANALYZE / PREPARE ONLY
        </span>
        <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
          EXECUTION {dash.executionState} · DANIEL TAP-SIGNS
        </span>
      </div>
      <p className="text-[11px] leading-relaxed text-[#B8B8B8]">{dash.law}</p>
      <p className="text-[11px] leading-relaxed">
        <span className="font-bold text-[#8B5CFF]">STAR</span> — {dash.starLine.replace(/^STAR:\s*/, '')}
      </p>
      {dash.rejectedRecords > 0 && (
        <p className="font-mono text-[10px] text-[#FFB020]">
          {dash.rejectedRecords} record(s) excluded for missing/invalid provenance or
          non-canonical found-by — never silently repaired.
        </p>
      )}

      {/* Global Command Deck metrics — recorded-only, UNKNOWN never zero */}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
        {dash.metrics.map((m) => (
          <div key={m.id} className="rounded-xl border border-white/10 bg-[#101010] p-3">
            <p className="font-mono text-[10px] tracking-wide text-[#B8B8B8]">
              {m.label.toUpperCase()}
            </p>
            <p className={`mt-1 text-base font-bold ${metricTone(m)}`}>{m.display}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-[#B8B8B8]">{m.detail}</p>
            <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
              {m.state} · evidence {m.evidenceBand.replace(/_/g, ' ')}
              {m.confidenceClass ? ` · ${m.confidenceClass}` : ''}
              {m.alertBand ? ` · risk ${m.alertBand.replace(/_/g, ' ')}` : ''}
            </p>
          </div>
        ))}
      </div>

      {/* Store filter — also the World Engine Map filter seam */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by store">
        <button type="button" aria-pressed={storeFilter === null}
          onClick={() => pickStore(null)}
          className={`${btn} ${storeFilter === null
            ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
            : 'border-white/15 bg-[#101010] text-[#B8B8B8]'}`}>
          ALL STORES
        </button>
        {dash.stores.map((s) => (
          <button key={s.store.id} type="button" aria-pressed={storeFilter === s.store.id}
            onClick={() => pickStore(storeFilter === s.store.id ? null : s.store.id)}
            className={`${btn} ${storeFilter === s.store.id
              ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
              : 'border-white/15 bg-[#101010] text-[#B8B8B8]'}`}>
            {s.store.label.toUpperCase()} · {s.state}
          </button>
        ))}
      </div>

      {/* Per-store summaries — NO_DATA stores stay honestly empty */}
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
        {visibleStores.map((s) => (
          <article key={s.store.id}
            className="rounded-xl border border-white/10 bg-[#101010] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold">{s.store.label}</h3>
              <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                s.state === 'RECORDED'
                  ? 'bg-[#00B7FF]/15 text-[#00B7FF]'
                  : 'bg-[#202020] text-[#B8B8B8]'}`}>
                {s.state}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">{s.detail}</p>
            <dl className="mt-2 space-y-1 font-mono text-[10px] text-[#B8B8B8]">
              <div className="flex justify-between gap-2">
                <dt>OPPORTUNITIES</dt>
                <dd>{s.opportunities === null ? 'UNKNOWN' : `${s.opportunities} recorded`}
                  {s.verifiedOpportunities !== null
                    ? ` · ${s.verifiedOpportunities} verified` : ''}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>EARNINGS (MONTH / LIFETIME)</dt>
                <dd className={
                  s.lifetimeConfidence === 'VERIFIED' && (s.lifetimeEarningsUsd ?? 0) > 0
                    ? 'text-[#32D74B]' : undefined}>
                  {s.monthlyEarningsUsd === null
                    ? 'UNKNOWN' : `$${s.monthlyEarningsUsd.toFixed(2)} net`}
                  {' / '}
                  {s.lifetimeEarningsUsd === null
                    ? 'UNKNOWN' : `$${s.lifetimeEarningsUsd.toFixed(2)} net`}
                  {` · ${s.lifetimeConfidence}`}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>RISK / EVIDENCE / FRESHNESS</dt>
                <dd className={s.riskBand === 'CRITICAL_CONFIRMED'
                  ? 'text-[#FF3B30]'
                  : s.riskBand === 'WATCH' ? 'text-[#FFB020]' : undefined}>
                  {s.riskBand.replace(/_/g, ' ')} · {s.evidenceBand.replace(/_/g, ' ')}
                  {' · '}{s.freshness}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>LOCATION RULE (D4)</dt>
                <dd>{s.store.locationRule.replace(/_/g, ' ')}</dd>
              </div>
              {s.foundByPrincipals.length > 0 && (
                <div className="flex justify-between gap-2">
                  <dt>FOUND BY</dt>
                  <dd className="text-[#8B5CFF]">{s.foundByPrincipals.join(', ')}</dd>
                </div>
              )}
            </dl>
          </article>
        ))}
      </div>

      {/* World Engine Map panel integration point (filter/pin state only) */}
      <div className="rounded-xl border border-white/10 bg-[#101010] p-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-mono text-[11px] font-bold tracking-wide">
            WORLD ENGINE MAP — EARNINGS FILTER
          </h3>
          <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
            {dash.map.pinState} · {dash.map.pins.length} PIN{dash.map.pins.length === 1 ? '' : 'S'}
            {dash.map.storeFilter ? ` · ${dash.map.storeFilter.toUpperCase()}` : ' · ALL STORES'}
          </span>
          <span className="rounded border border-white/20 px-2 py-0.5 font-mono text-[10px] text-[#B8B8B8]">
            FREE-ROAM PRESERVED
          </span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[#B8B8B8]">{dash.map.note}</p>
        {dash.map.pins.length > 0 && (
          <ul className="mt-2 space-y-1 text-[11px]">
            {dash.map.pins.map((p) => (
              <li key={p.recordId}>
                {p.label}{p.placeLabel ? ` — ${p.placeLabel}` : ''}{' '}
                <span className="font-mono text-[10px] text-[#B8B8B8]">
                  ({p.lat}, {p.lon}) · {p.source} · {p.recordedAt} · found by {p.foundBy}
                </span>
              </li>
            ))}
          </ul>
        )}
        {mapSlot}
      </div>

      {/* Feeds — recorded events only, provenance on every item */}
      <div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Dashboard feeds">
          {dash.feeds.map((f) => (
            <button key={f.id} type="button" aria-pressed={feedId === f.id}
              onClick={() => setFeedId(f.id)}
              className={`${btn} ${feedId === f.id
                ? 'border-[#00B7FF] bg-[#00B7FF]/15 text-white'
                : 'border-white/15 bg-[#101010] text-[#B8B8B8]'}`}>
              {f.label.toUpperCase()} · {f.state.replace(/_/g, ' ')}
              {f.totalRecorded !== null ? ` · ${f.totalRecorded}` : ''}
            </button>
          ))}
        </div>
        {feed.items.length === 0 ? (
          <p className="mt-2 rounded-xl border border-white/10 bg-[#101010] p-3 text-[11px] leading-relaxed text-[#B8B8B8]">
            {feed.emptyMessage}
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {feed.items.map((item) => (
              <li key={`${item.feed}-${item.id}`}
                className="rounded-xl border border-white/10 bg-[#101010] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold">{item.title}</p>
                  <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                    item.riskState === 'CONFIRMED_ACTIVE'
                      ? 'bg-[#FF3B30] font-bold text-white'
                      : item.riskState === 'WATCH' || item.riskState === 'UNCONFIRMED'
                        ? 'bg-[#FFB020]/15 text-[#FFB020]'
                        : 'bg-[#202020] text-[#B8B8B8]'}`}>
                    {item.riskState ?? item.confidenceClass ?? item.freshness}
                  </span>
                </div>
                {item.detail && (
                  <p className="mt-1 text-[11px] text-[#B8B8B8]">{item.detail}</p>
                )}
                <p className="mt-1 font-mono text-[10px] text-[#B8B8B8]">
                  {item.storeLabel} · {item.recordedAt} · source: {item.source} · found by{' '}
                  <span className="text-[#8B5CFF]">{item.foundBy}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
