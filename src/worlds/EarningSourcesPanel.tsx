/* Every Earning Source — comprehensive catalogue (Lane AF,
 * Dec 14 2026, owner: "Add everything single one we can earn
 * off"). Mining, faucets, gift/rewards, sharing, DePIN, play,
 * learn, staking/airdrop discovery, gig, survey, cashback,
 * affiliate, content, browser, social-fi. Every entry
 * DISCOVERED, none VERIFIED; bots catalogue/prepare (PREPARED
 * terminal), owner joins himself via official links out.
 * Scam shapes flagged, never catalogued. Colour law: gold
 * value, amber caution, violet pipeline, cyan link, green
 * verified-only (none here), red closed-warning only. ≥44px,
 * 360px-safe single column + bounded detail sheet. */
import React, { useEffect, useMemo, useState } from 'react';
import {
  EARNING_CATEGORY_LABELS, EARNING_SOURCES, FLAGGED_SCAM_SHAPES,
  earningSourcesSummary, type EarningCategory, type EarningSource,
} from '../earning-sources';
import { earningCatalogueDepth } from '../earning-catalogue-depth';
import {
  EARNINGS_WORLD_CATALOG, EARNINGS_WORLD_CATALOG_CATEGORIES,
  EARNINGS_WORLD_CATALOG_PAYOUT_LABEL, earningsWorldCatalogCounts,
  filterEarningsWorldCatalog, type EarningsWorldCatalogCategory,
} from '../earnings-world-catalog-wiring';
import { CircleIcon, CircleSelectorRow } from '../components/CircleIconSelector';

/* Dec31 sweeps wired into this existing panel (Daniel: apps/
 * websites earn-from in Earnings World): 202 catalogued sources,
 * searchable, filterable by the canonical 20, counts per
 * category, trap + payout + D4 + PREPARED shown, official link
 * out. Connected/live honestly 0, no earnings/balances claimed.
 * Colour law: amber watch, cyan link, gold value; green is
 * profits-only (none claimed), red confirmed-only (none here). */
const SweepCatalogSection: React.FC = () => {
  const counts = earningsWorldCatalogCounts();
  const [cat, setCat] = useState<EarningsWorldCatalogCategory | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const [shownCount, setShownCount] = useState(40);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filtered = filterEarningsWorldCatalog(EARNINGS_WORLD_CATALOG, cat, query);
  const visible = filtered.slice(0, shownCount);
  return (
    <div className={card} aria-label="Dec31 earning sweep catalog">
      <h4 className="text-xs font-semibold text-white">
        Apps &amp; websites you can earn from — {counts.total} catalogued
        (sweep 1: {counts.sweep1} · sweep 2: {counts.sweep2})
      </h4>
      <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
        Every canonical category filled. All rows <span className="text-[#FFB020]">CATALOG /
        NOT_CONNECTED</span> — connected 0, live 0, no earnings or balances claimed.
        Bots prepare up to <span className="text-[#FFB020]">PREPARED</span>; you approve
        and join yourself via the official link. Profits only.
      </p>
      <input type="search" value={query} aria-label="Search earning catalog"
        placeholder="Search name, category, trap…"
        onChange={(e) => { setQuery(e.target.value); setShownCount(40); }}
        className="mt-3 min-h-[44px] w-full rounded bg-[#050505] px-3 text-xs text-white border border-white/15" />
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter sweep catalog by category">
        <button type="button" onClick={() => { setCat('ALL'); setShownCount(40); }}
          className={`${chipBtn} ${cat === 'ALL' ? 'border-[#D9A441] text-[#D9A441]' : 'border-white/15 text-[#B8B8B8]'}`}>
          All 20 · {counts.total}
        </button>
        {EARNINGS_WORLD_CATALOG_CATEGORIES.map((c) => (
          <button key={c} type="button" onClick={() => { setCat(c); setShownCount(40); }}
            className={`${chipBtn} ${cat === c ? 'border-[#D9A441] text-[#D9A441]' : 'border-white/15 text-[#B8B8B8]'}`}>
            {c} · {counts.byCategory[c] ?? 0}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-[#B8B8B8]">{filtered.length} shown by filter/search.</p>
      <ul className="mt-2 space-y-3">
        {visible.map((r) => (
          <li key={`${r.sweep}-${r.id}`} className="border-t border-white/10 pt-2">
            <CircleSelectorRow name={r.name}
              subtitle={`${r.category} · ${r.state} · PREPARED ceiling`}
              meta={<span className="text-[#FFB020]">{r.costClass}<br />D4 {r.pinRule}</span>}
              selected={selectedId === `${r.sweep}-${r.id}`}
              onSelect={() => setSelectedId(`${r.sweep}-${r.id}`)}
              ariaLabel={`${r.name} ${r.category} ${r.state}`} />
            <p className="mt-1 text-[11px] leading-relaxed text-[#FFB020]">⚠ Trap: {r.note}</p>
            <p className="text-[11px] text-[#D9A441]">{EARNINGS_WORLD_CATALOG_PAYOUT_LABEL}</p>
            <a href={r.sourceUrl} target="_blank" rel="noreferrer"
              className="mt-1 inline-flex min-h-[44px] items-center rounded-full border border-[#00B7FF]/60 px-4 py-2 text-xs font-semibold text-[#00B7FF]">
              Official site ↗
            </a>
          </li>
        ))}
      </ul>
      {filtered.length > visible.length ? (
        <button type="button" onClick={() => setShownCount((n) => n + 40)}
          className="mt-3 min-h-[44px] rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white">
          Show more ({filtered.length - visible.length} remaining)
        </button>
      ) : null}
    </div>
  );
};

const card = 'rounded-2xl border border-white/10 bg-[#101010] p-4';
const chipBtn = 'min-h-[44px] rounded-full border px-3 py-2 text-[11px] font-semibold';

export const EarningSourcesPanel: React.FC = () => {
  const summary = earningSourcesSummary();
  const depth = earningCatalogueDepth();
  const categories = useMemo(
    () => (Object.keys(EARNING_CATEGORY_LABELS) as EarningCategory[])
      .filter((c) => (summary.byCategory[c] ?? 0) > 0),
    [summary],
  );
  const [filter, setFilter] = useState<EarningCategory | 'ALL'>('ALL');
  const [selected, setSelected] = useState<EarningSource | null>(null);
  /* W3-5 a11y: modal sheet closes on Escape (backdrop tap and
   * the Close button already worked; keyboard had no exit). */
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  const shown = filter === 'ALL'
    ? EARNING_SOURCES
    : EARNING_SOURCES.filter((s) => s.category === filter);

  return (
    <section className="space-y-4" aria-label="Every earning source catalogue">
      <div className={card}>
        <h3 className="text-sm font-semibold text-white">
          Every Earning Source — {summary.total} catalogued, {summary.joinableByOwner} joinable by you
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
          Mining, faucets, gifts, sharing, DePIN, play, learn, staking and airdrop
          discovery, gigs, surveys, cashback, affiliate, content and more — every
          entry <span className="text-[#FFB020]">DISCOVERED</span>, none verified,
          no amounts promised. Bots catalogue and prepare; you join yourself through
          the official link. {summary.closedDoNotJoin} closed platform(s) flagged
          do-not-join. Checked {EARNING_SOURCES[0]?.checkedAt ?? 'UNKNOWN'}.
        </p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button type="button" onClick={() => setFilter('ALL')}
            className={`${chipBtn} ${filter === 'ALL'
              ? 'border-[#D9A441] text-[#D9A441]'
              : 'border-white/15 text-[#B8B8B8]'}`}>
            All · {summary.total}
          </button>
          {categories.map((c) => (
            <button key={c} type="button" onClick={() => setFilter(c)}
              className={`${chipBtn} ${filter === c
                ? 'border-[#D9A441] text-[#D9A441]'
                : 'border-white/15 text-[#B8B8B8]'}`}>
              {EARNING_CATEGORY_LABELS[c]} · {summary.byCategory[c]}
            </button>
          ))}
        </div>
      </div>

      {/* Catalogue depth beyond #9 (lane earning-catalogue-
          beyond9): preparation queue after Fetch, parked as
          #10 in its own lane. Preparation order only,
          profitability UNKNOWN, observation-only. */}
      <div className={card}>
        <h4 className="text-xs font-semibold text-white">
          Next members after Fetch — preparation queue, not an earnings ranking
        </h4>
        <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">
          Walkthroughs #1–#9 built; Fetch is parked as #10 in its own lane and
          is not queued here. {depth.queueEligible} of {depth.total} catalogued
          members are eligible for preparation after it (the rest are built,
          closed, unconfirmed, capital/hardware, discovery-only, audience/
          skill, wallet-gated, US-excluded, or a dependency hub). Every member
          below is <span className="text-[#FFB020]">DISCOVERED</span>, none
          verified, profitability UNKNOWN, no amounts promised — order means
          no-spend and phone-runnable first, nothing more. Observation-only,
          NOT_CONNECTED; you join yourself only after verifying current terms
          on the official site. Never deposit, never gamble, never spend to
          earn faster.
        </p>
        <ol className="mt-3 space-y-3">
          {depth.queue.map((q) => (
            <li key={q.id} className="border-t border-white/10 pt-2">
              <p className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#D9A441]">#{q.prepOrder}</span>
                <span className="text-sm font-semibold text-white">{q.name}</span>
                <span className="rounded-full border border-[#8B5CFF]/50 px-2 py-0.5 text-[10px] font-semibold text-[#8B5CFF]">
                  {EARNING_CATEGORY_LABELS[q.category]}
                </span>
                <span className="rounded-full border border-[#FFB020]/50 px-2 py-0.5 text-[10px] font-semibold text-[#FFB020]">
                  DISCOVERED · profitability UNKNOWN
                </span>
                <span className="text-[11px] text-[#B8B8B8]">
                  {q.phoneRunnableRecorded ? 'Android recorded' : 'Web recorded — phone use UNVERIFIED'}
                  {q.spendRequiredRecorded ? ' · spend-required shape' : ' · no spend recorded'}
                </span>
              </p>
              <p className="mt-1 text-[11px] text-[#D9A441]">
                Recorded payout route: {q.payoutRouteRecorded}
              </p>
              <p className="text-[11px] leading-relaxed text-[#B8B8B8]">
                {q.whyNext[0]} Eligibility recorded: {q.eligibilityRecorded}.
              </p>
              {q.riskFlags.map((r) => (
                <p key={r} className="text-[11px] text-[#FFB020]">⚠ {r}</p>
              ))}
            </li>
          ))}
        </ol>
      </div>

      <SweepCatalogSection />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {shown.map((s) => (
          <button key={s.id} type="button" onClick={() => setSelected(s)}
            className="min-h-[44px] rounded-2xl border border-white/10 bg-[#101010] p-4 text-left">
            <p className="flex flex-wrap items-center gap-2">
              <CircleIcon name={s.name} selected={selected?.id === s.id} />
              <span className="text-sm font-semibold text-white">{s.name}</span>
              <span className="rounded-full border border-[#8B5CFF]/50 px-2 py-0.5 text-[10px] font-semibold text-[#8B5CFF]">
                {EARNING_CATEGORY_LABELS[s.category]}
              </span>
              {s.state === 'CLOSED_DO_NOT_JOIN' ? (
                <span className="rounded-full border border-[#FFB020]/60 px-2 py-0.5 text-[10px] font-semibold text-[#FFB020]">
                  CLOSED — DO NOT JOIN
                </span>
              ) : (
                <span className="rounded-full border border-[#FFB020]/50 px-2 py-0.5 text-[10px] font-semibold text-[#FFB020]">
                  {s.state}
                </span>
              )}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#B8B8B8]">{s.description}</p>
            <p className="mt-2 text-[11px] text-[#D9A441]">Payouts: {s.payouts}</p>
            <p className="text-[11px] text-[#B8B8B8]">{s.platform}</p>
          </button>
        ))}
      </div>

      <div className={card}>
        <h4 className="text-xs font-semibold text-white">Flagged scam shapes — never catalogued</h4>
        <ul className="mt-2 space-y-2">
          {FLAGGED_SCAM_SHAPES.map((f) => (
            <li key={f.shape} className="text-xs leading-relaxed text-[#B8B8B8]">
              <span className="font-semibold text-[#FFB020]">{f.shape}.</span> {f.why}
            </li>
          ))}
        </ul>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 sm:items-center"
          role="dialog" aria-modal="true" aria-label={`${selected.name} detail`}
          onClick={() => setSelected(null)}>
          <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/15 bg-[#101010] p-4"
            onClick={(e) => e.stopPropagation()}>
            <p className="text-sm font-semibold text-white">{selected.name}</p>
            <p className="mt-1 text-xs text-[#8B5CFF]">
              {EARNING_CATEGORY_LABELS[selected.category]} · {selected.state} · evidence {selected.evidence}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#B8B8B8]">{selected.description}</p>
            <p className="mt-2 text-xs text-[#D9A441]">Payouts: {selected.payouts}</p>
            <p className="text-xs text-[#B8B8B8]">Platform: {selected.platform}</p>
            <p className="mt-2 text-xs leading-relaxed text-[#B8B8B8]">
              Eligibility: {selected.eligibility}
            </p>
            {selected.riskFlags.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {selected.riskFlags.map((r) => (
                  <li key={r} className="text-xs text-[#FFB020]">⚠ {r}</li>
                ))}
              </ul>
            ) : null}
            <p className="mt-2 text-[11px] text-[#B8B8B8]">Checked {selected.checkedAt}. Bots prepare; you join yourself.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {selected.state !== 'CLOSED_DO_NOT_JOIN' && selected.officialUrl ? (
                <a href={selected.officialUrl} target="_blank" rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[#00B7FF]/60 px-4 py-2 text-xs font-semibold text-[#00B7FF]">
                  Official site ↗
                </a>
              ) : (
                <span className="inline-flex min-h-[44px] items-center rounded-full border border-[#FFB020]/60 px-4 py-2 text-xs font-semibold text-[#FFB020]">
                  No join link — closed
                </span>
              )}
              <button type="button" autoFocus onClick={() => setSelected(null)}
                className="min-h-[44px] rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white">
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};
