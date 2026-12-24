// Data Analytics — migrated from js/modules/analytics.js
//
// Graphs from real data only, never invented numbers (Lane T,
// Dec 14, 2026 — graphs wired to the existing governed seams):
// - Crypto: price line chart (fetchHistory: CoinGecko keyed proxy
//   → Coinbase candles) + 24h change bars (fetchPrice chain).
// - DEX activity: 24h volume bars (fetchDexVolumes, DefiLlama DEX
//   Overview) with the source's own day-over-day change.
// - Earn: watched-pool APY bars (fetchYields, DefiLlama Yields) —
//   variable rates exactly as reported, never a promise, and never
//   the owner's earnings. The earnings chart itself stays NO_DATA
//   by design until real income is recorded.
// - Spending / cockpit counts / API usage: local stores still
//   NOT_CONNECTED in this build — honest empty panels, no zeros.
//
// Every graph carries provenance + freshness from its Observation.
// NO_DATA renders an empty frame and the word NO_DATA — never a
// zero-line, never a bar of height zero pretending to be a value.
// Colour law: cyan/electric-blue live series, gold value (Earn),
// direction in cyan/silver, amber caution (stale only), red never used here. Layout is single
// column on a phone, two columns on desktop (as in vanilla).

import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { EmptyState, MonoLine, Panel, ScreenHeader, StatusPill } from './shared';
import { ScreenControlDeckStrip } from './ScreenControlDeckStrip';
import {
  fetchDexVolumes,
  fetchHistory,
  fetchPrice,
  fetchYields,
  fmtTime,
  fmtUsd,
  useObservation,
  type Observation,
} from '../live-data';
import { ProvenanceChip } from '../ProvenanceChip';
import {
  ANALYTICS_COLOURS,
  buildAreaPath,
  buildSvgPath,
  donutSegments,
  formatCompactValue,
  seriesStats,
  summarizeSeries,
  type AnalyticsPoint,
} from '../analytics-graphs';
import { loadMiningEarnings, MINING_APP_CARDS } from '../mining-apps';
import { TimeframeSelector } from '../components/TimeframeSelector';
import { loadTimeframeSettings, saveTimeframeSettings, withManualTimeframe } from '../timeframe-settings';

const COINS = ['BTC', 'ETH', 'SOL'] as const;
const CHANGE_COINS = ['BTC', 'ETH', 'SOL', 'DOGE', 'XRP', 'LTC', 'ADA'] as const;

/** Provenance + freshness line under every graph. Source and fetch
 *  time come from the Observation itself; NO_DATA says so plainly. */
const GraphMeta: React.FC<{ obs: Observation<unknown>; label: string }> = ({ obs, label }) => (
  <div className="mt-2 flex flex-wrap items-center gap-2">
    <StatusPill status={obs.status} tone={obs.status === 'STALE' ? 'warn' : 'neutral'} />
    <span className="min-w-0 break-words font-mono text-[11px] text-[#B8B8B8]">
      {label}: {obs.source ?? 'NO SOURCE'} ·{' '}
      {obs.fetchedAt ? `fetched ${fmtTime(obs.fetchedAt)}` : 'never fetched'} · chain {obs.chain.join(' → ')}
    </span>
    <ProvenanceChip obs={obs} compact />
  </div>
);

const Picker: React.FC<{
  options: readonly string[];
  active: string;
  onSelect: (v: string) => void;
  label: string;
}> = ({ options, active, onSelect, label }) => (
  <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label={label}>
    {options.map((o) => (
      <button
        key={o}
        onClick={() => onSelect(o)}
        className={`flex min-h-[44px] items-center rounded-lg px-3 text-xs font-medium transition ${
          active === o
            ? 'bg-[#00B7FF] font-semibold text-black'
            : 'bg-[#151515] text-[#B8B8B8] hover:bg-[#202020] hover:text-white'
        }`}
      >
        {o}
      </button>
    ))}
  </div>
);

/** Price line from fetchHistory. Gaps break the line (buildSvgPath);
 *  NO_DATA draws no line at all — an honest empty frame. */
const PriceChart: React.FC = () => {
  const [coin, setCoin] = useState<string>('BTC');
  const [range, setRange] = useState<string>(() => loadTimeframeSettings().manualId);
  const pickRange = (id: string) => { setRange(id); saveTimeframeSettings(withManualTimeframe(loadTimeframeSettings(), id)); };
  const { obs, loading } = useObservation(
    () => fetchHistory(coin, range),
    [coin, range],
  );
  const raw = obs.value?.points ?? [];
  // Insert explicit null gaps where candle spacing exceeds 3x the
  // median step, so outages break the line instead of interpolating.
  const points: AnalyticsPoint[] = [];
  const steps = raw.slice(1).map((pt, i) => pt.t - raw[i].t).filter((d) => d > 0).sort((a, b) => a - b);
  const medianStep = steps.length ? steps[Math.floor(steps.length / 2)] : 0;
  raw.forEach((pt, i) => {
    if (i > 0 && medianStep > 0 && pt.t - raw[i - 1].t > medianStep * 3) {
      points.push({ t: raw[i - 1].t + medianStep, v: null });
    }
    points.push({ t: pt.t, v: pt.p });
  });
  const summary = summarizeSeries({
    id: `price-${coin}-${range}`,
    label: `${coin} price`,
    colour: ANALYTICS_COLOURS.cyan,
    points,
    provenance: obs.source ?? 'UNKNOWN',
    freshness: obs.status,
  });
  const path = buildSvgPath(points, { width: 320, height: 120, padding: 6 });
  const area = buildAreaPath(points, { width: 320, height: 120, padding: 6 });
  const stats = seriesStats(points);
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <Picker options={COINS} active={coin} onSelect={setCoin} label="Coin" />
        <TimeframeSelector value={range} onChange={pickRange} compact />
      </div>
      {loading && !path ? (
        <EmptyState>LOADING — fetching {coin} price history; no verdict yet, this is not NO_DATA.</EmptyState>
      ) : path ? (
        <>
          <svg
            viewBox="0 0 320 120"
            className="h-32 w-full sm:h-40"
            role="img"
            aria-label={`${coin} price line, ${range}, source ${obs.source ?? 'unknown'}`}
            preserveAspectRatio="none"
          >
            {area ? <path d={area} fill={ANALYTICS_COLOURS.cyan} fillOpacity="0.14" stroke="none" /> : null}
            <path d={path} fill="none" stroke={ANALYTICS_COLOURS.cyan} strokeWidth="2" strokeLinecap="round" />
          </svg>
          <MonoLine>
            {coin}/USD {range}: {summary.pointCount} points
            {summary.domain.min !== null && summary.domain.max !== null
              ? ` · low ${fmtUsd(summary.domain.min)} · high ${fmtUsd(summary.domain.max)}`
              : ''}
            {summary.latest !== null ? ` · latest ${fmtUsd(summary.latest.v)}` : ''}
            {summary.gapCount > 0 ? ` · ${summary.gapCount} gap(s) shown as breaks, never zero-filled` : ''}
          </MonoLine>
          {stats.mean !== null && stats.median !== null ? (
            <MonoLine>
              DERIVED from shown points: mean {fmtUsd(stats.mean)} · median {fmtUsd(stats.median)}
              {stats.changePct !== null ? ` · range move ${stats.changePct >= 0 ? '+' : ''}${stats.changePct.toFixed(2)}%` : ' · range move NO_DATA'}
              {stats.stdev !== null ? ` · σ ${fmtUsd(stats.stdev)}` : ''}
            </MonoLine>
          ) : null}
        </>
      ) : (
        <EmptyState>
          NO_DATA — no {coin} price history could be loaded from the chain, so no line is drawn. An empty
          frame is the truth here; a flat line at zero would be a lie.
        </EmptyState>
      )}
      <GraphMeta obs={obs} label="PRICE HISTORY" />
    </div>
  );
};

/** One 24h-change bar row; each coin is its own observation so a
 *  missing change renders NO_DATA, never a zero bar. */
const ChangeRow: React.FC<{ sym: string; scale: number }> = ({ sym, scale }) => {
  const { obs, loading } = useObservation(() => fetchPrice(sym), [sym]);
  const change = obs.value?.change24h ?? null;
  const width = change !== null && scale > 0 ? Math.min(100, (Math.abs(change) / scale) * 100) : 0;
  return (
    <div className="flex min-h-[44px] items-center gap-2">
      <span className="w-12 shrink-0 font-mono text-xs font-semibold">{sym}</span>
      <div className="relative h-3 min-w-0 flex-1 overflow-hidden rounded bg-[#151515]" aria-hidden="true">
        <div className="absolute left-1/2 top-0 h-full w-px bg-[#3A3A3A]" />
        {change !== null ? (
          <div
            className="absolute top-0 h-full rounded"
            style={{
              left: change >= 0 ? '50%' : `${50 - width / 2}%`,
              width: `${width / 2}%`,
              backgroundColor: obs.status === 'STALE' ? ANALYTICS_COLOURS.cautionAmber : change >= 0 ? ANALYTICS_COLOURS.cyan : ANALYTICS_COLOURS.silver,
            }}
          />
        ) : null}
      </div>
      <span className="w-24 shrink-0 text-right font-mono text-[11px] text-[#B8B8B8]">
        {loading && change === null ? 'LOADING' : change !== null ? `${change > 0 ? '+' : ''}${change.toFixed(2)}%` : 'NO_DATA'}
      </span>
      <span className="hidden w-36 shrink-0 truncate text-right font-mono text-[10px] text-[#B8B8B8] sm:block" title={`${obs.source ?? 'no source'} · ${obs.status}`}>
        {obs.source ?? 'NO SOURCE'} · {obs.status}
      </span>
    </div>
  );
};

const ChangeBars: React.FC = () => (
  <div>
    {CHANGE_COINS.map((sym) => (
      <ChangeRow key={sym} sym={sym} scale={10} />
    ))}
    <MonoLine>24H CHANGE: diverging from centre zero · per-coin price chain · bar scale ±10% capped (beyond cap reads same length, sign+% exact) · missing change = NO_DATA, no bar</MonoLine>
  </div>
);

/** DEX activity: top 24h volumes, cyan bars, source's own change. */
const DexActivity: React.FC = () => {
  const { obs, loading } = useObservation(() => fetchDexVolumes(), []);
  const rows = (obs.value ?? []).slice(0, 8);
  const max = rows.reduce((m, r) => Math.max(m, r.total24h), 0);
  return (
    <div>
      {loading && rows.length === 0 ? (
        <EmptyState>LOADING — fetching DEX volumes; no verdict yet, this is not NO_DATA.</EmptyState>
      ) : rows.length > 0 ? (
        rows.map((r) => (
          <div key={r.slug} className="flex min-h-[44px] items-center gap-2">
            <span className="w-28 shrink-0 truncate text-xs font-medium" title={r.name}>
              {r.name}
            </span>
            <div className="h-3 min-w-0 flex-1 overflow-hidden rounded bg-[#151515]">
              <div
                className="h-full rounded"
                style={{
                  width: `${max > 0 ? (r.total24h / max) * 100 : 0}%`,
                  backgroundColor: ANALYTICS_COLOURS.cyan,
                }}
              />
            </div>
            <span className="w-32 shrink-0 text-right font-mono text-[11px] text-[#B8B8B8]">
              {fmtUsd(r.total24h)}
              {r.changePct !== null ? ` · ${r.changePct >= 0 ? '+' : ''}${r.changePct.toFixed(1)}%` : ' · Δ NO_DATA'}
            </span>
          </div>
        ))
      ) : (
        <EmptyState>
          NO_DATA — DEX volumes could not be loaded, so no bars are drawn. Absence is never charted as zero
          volume.
        </EmptyState>
      )}
      <GraphMeta obs={obs} label="DEX 24H VOLUME" />
    </div>
  );
};

/** Earn: watched-pool APY bars in gold. Rates are the source's
 *  variable observations — not earnings, not a promise. */
const EarnYieldBars: React.FC = () => {
  const { obs, loading } = useObservation(() => fetchYields(), []);
  const rows = [...(obs.value ?? [])]
    .filter((p) => Number.isFinite(p.apy))
    .sort((a, b) => b.apy - a.apy)
    .slice(0, 8);
  const max = rows.reduce((m, r) => Math.max(m, r.apy), 0);
  return (
    <div>
      {loading && rows.length === 0 ? (
        <EmptyState>LOADING — fetching pool yields; no verdict yet, this is not NO_DATA.</EmptyState>
      ) : rows.length > 0 ? (
        rows.map((p, i) => (
          <div key={`${p.project}-${p.symbol}-${p.chain}-${i}`} className="flex min-h-[44px] items-center gap-2">
            <span className="w-28 shrink-0 truncate text-xs font-medium" title={`${p.project} ${p.symbol} ${p.chain}`}>
              {p.project} {p.symbol}
            </span>
            <div className="h-3 min-w-0 flex-1 overflow-hidden rounded bg-[#151515]">
              <div
                className="h-full rounded"
                style={{
                  width: `${max > 0 ? (p.apy / max) * 100 : 0}%`,
                  backgroundColor: ANALYTICS_COLOURS.gold,
                }}
              />
            </div>
            <span className="w-32 shrink-0 text-right font-mono text-[11px] text-[#B8B8B8]">
              {p.apy.toFixed(2)}% APY · {p.chain}
            </span>
          </div>
        ))
      ) : (
        <EmptyState>
          NO_DATA — pool yields could not be loaded, so no APY bars are drawn. A missing rate is never
          charted as 0%.
        </EmptyState>
      )}
      <MonoLine>APY is variable and exactly as the source reports it — an observation, not earnings and not a promise.</MonoLine>
      <GraphMeta obs={obs} label="POOL YIELDS" />
    </div>
  );
};


const DONUT_COLOURS = [
  ANALYTICS_COLOURS.cyan,
  ANALYTICS_COLOURS.electricBlue,
  ANALYTICS_COLOURS.gold,
  ANALYTICS_COLOURS.silver,
  ANALYTICS_COLOURS.muted,
];

/** DEX share donut: share of the SHOWN top-8 total only — labelled
 *  as such, never claimed as whole-market share. */
const DexShareDonut: React.FC = () => {
  const { obs, loading } = useObservation(() => fetchDexVolumes(), []);
  const all = obs.value ?? [];
  const top = all.slice(0, 5);
  const otherTotal = all.slice(5).reduce((sum, r) => sum + r.total24h, 0);
  const donut = donutSegments(
    [
      ...top.map((r) => ({ id: r.slug, label: r.name, value: r.total24h })),
      ...(otherTotal > 0 ? [{ id: 'other', label: `Other (${all.length - 5} protocols)`, value: otherTotal }] : []),
    ],
    120,
  );
  return (
    <div>
      {loading && donut.total === null ? (
        <EmptyState>LOADING — fetching DEX volumes; no verdict yet, this is not NO_DATA.</EmptyState>
      ) : donut.total !== null ? (
        <div className="flex flex-wrap items-center gap-4">
          <svg viewBox="0 0 120 120" className="h-32 w-32 shrink-0" role="img" aria-label="DEX 24h volume share of shown total">
            {donut.segments.map((seg, i) => (
              <path key={seg.id} d={seg.path} fill={DONUT_COLOURS[i % DONUT_COLOURS.length]} fillOpacity="0.85" />
            ))}
          </svg>
          <div className="min-w-[180px] flex-1 space-y-1">
            {donut.segments.map((seg, i) => (
              <div key={seg.id} className="flex min-h-[44px] items-center gap-2 text-xs sm:min-h-0">
                <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: DONUT_COLOURS[i % DONUT_COLOURS.length] }} />
                <span className="min-w-0 flex-1 truncate" title={seg.label}>{seg.label}</span>
                <span className="shrink-0 font-mono text-[11px] text-[#B8B8B8]">{(seg.share * 100).toFixed(1)}% · {formatCompactValue(seg.value)}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <EmptyState>NO_DATA — DEX volumes could not be loaded, so no share donut is drawn.</EmptyState>
      )}
      <MonoLine>SHARE OF RETURNED DEX VOLUME (TOP 5 + OTHER) — NOT WHOLE-MARKET SHARE{donut.excludedCount > 0 ? ` · ${donut.excludedCount} excluded (no positive volume)` : ''}</MonoLine>
      <GraphMeta obs={obs} label="DEX SHARE" />
    </div>
  );
};

/** Earn depth: watched-pool TVL bars (gold value) beside APY panel. */
const EarnTvlBars: React.FC = () => {
  const { obs, loading } = useObservation(() => fetchYields(), []);
  const rows = [...(obs.value ?? [])].filter((p) => Number.isFinite(p.tvlUsd)).sort((a, b) => b.tvlUsd - a.tvlUsd).slice(0, 8);
  const max = rows.reduce((m, r) => Math.max(m, r.tvlUsd), 0);
  return (
    <div>
      {loading && rows.length === 0 ? (
        <EmptyState>LOADING — fetching pool TVL; no verdict yet, this is not NO_DATA.</EmptyState>
      ) : rows.length > 0 ? (
        rows.map((p, i) => (
          <div key={`${p.project}-${p.symbol}-${p.chain}-${i}`} className="flex min-h-[44px] items-center gap-2">
            <span className="w-28 shrink-0 truncate text-xs font-medium" title={`${p.project} ${p.symbol} ${p.chain}`}>{p.project} {p.symbol}</span>
            <div className="h-3 min-w-0 flex-1 overflow-hidden rounded bg-[#151515]">
              <div className="h-full rounded" style={{ width: `${max > 0 ? (p.tvlUsd / max) * 100 : 0}%`, backgroundColor: ANALYTICS_COLOURS.gold }} />
            </div>
            <span className="w-32 shrink-0 text-right font-mono text-[11px] text-[#B8B8B8]">{fmtUsd(p.tvlUsd)} TVL</span>
          </div>
        ))
      ) : (
        <EmptyState>NO_DATA — pool TVL could not be loaded, so no bars are drawn. Missing TVL is never charted as $0.</EmptyState>
      )}
      <MonoLine>TVL IS THE SOURCE'S OBSERVATION OF POOL SIZE — NOT YOUR BALANCE, NOT EARNINGS.</MonoLine>
      <GraphMeta obs={obs} label="POOL TVL" />
    </div>
  );
};

/** Recorded earnings (owner-entered evidence only). Absence reads
 *  UNKNOWN/NO_DATA — never a $0 balance. Units never summed across. */
const RecordedEarnings: React.FC = () => {
  const records = loadMiningEarnings();
  const byUnit = new Map<string, { total: number; count: number }>();
  for (const r of records) {
    const cur = byUnit.get(r.unit) ?? { total: 0, count: 0 };
    cur.total += r.amount;
    cur.count += 1;
    byUnit.set(r.unit, cur);
  }
  const nameOf = (appId: string) => MINING_APP_CARDS.find((c) => c.id === appId)?.name ?? appId;
  return (
    <div>
      {records.length === 0 ? (
        <EmptyState>
          NO_DATA — no payout has been recorded yet, so there is nothing honest to chart. Record a real
          payout in the Mining Store and it appears here as evidence. Absence is UNKNOWN, never $0.
        </EmptyState>
      ) : (
        <>
          {[...byUnit.entries()].map(([unit, agg]) => (
            <div key={unit} className="flex min-h-[44px] items-center gap-2 text-xs">
              <span className="w-28 shrink-0 truncate font-medium">{unit}</span>
              <span className="min-w-0 flex-1 font-mono text-[11px] text-[#B8B8B8]">{agg.count} recorded payout(s)</span>
              <span className="shrink-0 font-mono text-[11px]" style={{ color: ANALYTICS_COLOURS.gold }}>{agg.total} {unit}</span>
            </div>
          ))}
          <MonoLine>
            LATEST: {records[records.length - 1].amount} {records[records.length - 1].unit} · {nameOf(records[records.length - 1].appId)} · {records[records.length - 1].recordedAt}
          </MonoLine>
        </>
      )}
      <MonoLine>RECORDED EVIDENCE ONLY · UNITS NEVER SUMMED ACROSS · SOURCE mti6_mining_earnings_v1 (THIS DEVICE)</MonoLine>
    </div>
  );
};

export const DataAnalyticsScreen: React.FC = () => {
  return (
    <div className="space-y-5 text-white">
      <ScreenHeader
        icon={BarChart3}
        title="Data Analytics"
        subtitle="Charts from real data only — line + bar panels with provenance"
        note="Crypto from live public prices and DEX volumes, Earn from live pool-yield observations, spending and counts from your own cockpit data on this device. Nothing here is projected or estimated; NO_DATA draws no line and no bar."
      />

      <ScreenControlDeckStrip screenId="data-analytics" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Crypto — price history">
          <PriceChart />
          <MonoLine>CRYPTO CHARTS: READ-ONLY; NOT TRADING ADVICE</MonoLine>
        </Panel>

        <Panel title="Crypto — 24h change">
          <ChangeBars />
        </Panel>

        <Panel title="DEX activity — 24h volume">
          <DexActivity />
        </Panel>

        <Panel title="Earn — watched pool APY">
          <EarnYieldBars />
        </Panel>

        <Panel title="DEX share — returned volume">
          <DexShareDonut />
        </Panel>

        <Panel title="Earn — watched pool TVL">
          <EarnTvlBars />
        </Panel>

        <Panel title="Recorded earnings (your evidence)">
          <RecordedEarnings />
        </Panel>

        <Panel title="Spending by category (your data)">
          <EmptyState>
            No expenses recorded yet — add one in Resource Tracker and it will chart here. The expenses store is
            NOT_CONNECTED in this build, so no category total or share is shown.
          </EmptyState>
          <MonoLine>SPENDING: NOT_CONNECTED · NO_DATA</MonoLine>
        </Panel>

        <Panel title="Your cockpit at a glance">
          <EmptyState>
            Notes, tasks open, tasks done, projects, and expenses are all NO_DATA in this build — the local
            stores are not connected, so no count is claimed (a donut of zeros would be a lie about an empty
            cockpit).
          </EmptyState>
          <MonoLine>COCKPIT COUNTS: NOT_CONNECTED · NO_DATA</MonoLine>
        </Panel>

        <Panel title="API calls today (this device)">
          <EmptyState>
            No API calls recorded on this device today yet. Refresh a price or load news and the bars appear
            here. Full detail lives in the API Health panel on the dashboard — which also reports NO_DATA in this
            build.
          </EmptyState>
          <MonoLine>API USAGE: NOT_CONNECTED · NO_DATA</MonoLine>
        </Panel>

        <Panel title="Earnings">
          <EmptyState>
            Earn has no earnings chart yet on purpose: there are no real earnings to chart until you connect a
            seller account or record income, and this screen will not invent any. The pool-APY panel above is
            market observation, not your earnings.
          </EmptyState>
          <MonoLine>EARNINGS CHART: NO_DATA — BY DESIGN, NOT BY ERROR</MonoLine>
        </Panel>
      </div>
    </div>
  );
};
