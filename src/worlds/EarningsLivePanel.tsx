import React, { useState } from 'react';
import { ExternalLink, Radio } from 'lucide-react';
import {
  EARNINGS_LIVE_SOURCES, EARNINGS_NOT_CONNECTED, dedupeListings,
  fetchAllEarningsListings, filterListings, listingCensus, listingToRecordInput,
  sortListings, type EarningsListing, type EarningsListingSort,
  type EarningsSourceResult,
} from '../earnings-live';
import { EARNINGS_CATEGORIES } from '../worlds-data';

/* Keyless live listings (track C). Fetch is on-demand only — no
 * auto-polling of third-party APIs. Listings are eligibility
 * listings: they NEVER pin on the map (D4); geography shown is
 * the source's eligibility label. Pay is source-stated or
 * UNKNOWN, never an earnings claim. */
export const EarningsLivePanel: React.FC<{
  onRecordListing?: (input: { category: string; title: string; source: string }) => boolean;
}> = ({ onRecordListing }) => {
  const [results, setResults] = useState<EarningsSourceResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [kind, setKind] = useState<'ALL' | 'JOB' | 'GRANT'>('ALL');
  const [query, setQuery] = useState('');
  const [pay, setPay] = useState<'ALL' | 'STATED' | 'UNKNOWN'>('ALL');
  const [sort, setSort] = useState<EarningsListingSort>('SOURCE_ORDER');
  const [closingSoon, setClosingSoon] = useState(false);
  const [recordCategory, setRecordCategory] = useState('');
  const [recordedIds, setRecordedIds] = useState<Set<string>>(new Set());

  const load = async () => {
    setLoading(true);
    try { setResults(await fetchAllEarningsListings({ keyword })); }
    finally { setLoading(false); }
  };

  const census = results ? listingCensus(results) : null;
  const listings = sortListings(
    filterListings(dedupeListings((results ?? []).flatMap((r) => r.listings)).listings, {
      query, kind, pay,
      closingWithinDays: closingSoon ? 14 : undefined,
    }),
    sort,
  );
  const recordListing = (l: EarningsListing) => {
    if (!onRecordListing || !recordCategory) return;
    if (onRecordListing(listingToRecordInput(l, recordCategory))) {
      setRecordedIds((prev) => new Set(prev).add(l.id));
    }
  };

  return (
    <section className="rounded-xl border border-[#2E7CF6]/20 bg-[#0B1226] p-4 space-y-3" aria-label="Keyless live job and grant listings">
      <div className="flex flex-wrap items-center gap-2">
        <Radio className="h-4 w-4 text-[#00B7FF]" />
        <h2 className="font-mono text-xs text-[#00B7FF]">LIVE LISTINGS — KEYLESS SOURCES (JOBS + GRANTS)</h2>
        <span className="font-mono text-[10px] text-[#B8B8B8]">
          ELIGIBILITY LISTINGS · NO MAP PINS (D4) · UNVERIFIED · READ-ONLY
        </span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        WIRED AFTER LIVE PROBE 2026-12-13: {EARNINGS_LIVE_SOURCES.map((s) => s.label).join(' · ')}.
        GEOGRAPHY IS THE SOURCE'S ELIGIBILITY LABEL, NOT A PLACE PIN. PAY IS SOURCE-STATED OR UNKNOWN —
        NEVER AN EARNINGS CLAIM. APPLY / VERIFY AT THE SOURCE.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={load} disabled={loading}
          className="min-h-[44px] rounded-lg bg-[#00B7FF] px-4 font-mono text-[11px] font-bold text-black disabled:opacity-50">
          {loading ? 'FETCHING…' : results ? 'REFRESH LISTINGS' : 'FETCH LIVE LISTINGS'}
        </button>
        <label className="font-mono text-[10px] text-[#B8B8B8]">GRANT KEYWORD (GRANTS.GOV)
          <input value={keyword} onChange={(e) => setKeyword(e.target.value)}
            placeholder="e.g. education" maxLength={80}
            className="ml-2 min-h-[44px] rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15" />
        </label>
        {(['ALL', 'JOB', 'GRANT'] as const).map((k) => (
          <button key={k} type="button" onClick={() => setKind(k)} aria-pressed={kind === k}
            className={`min-h-[44px] px-3 rounded font-mono text-[10px] ${kind === k ? 'bg-[#00B7FF] text-black font-bold' : 'bg-[#0E1834]/80 text-[#B8B8B8] border border-[#2E7CF6]/20'}`}>
            {k === 'ALL' ? 'ALL' : k === 'JOB' ? 'JOBS' : 'GRANTS'}
          </button>
        ))}
      </div>

      {results && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="font-mono text-[10px] text-[#B8B8B8]">FILTER LISTINGS
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="title, org, tag…" aria-label="Filter fetched listings"
              className="ml-2 min-h-[44px] rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15" />
          </label>
          {(['ALL', 'STATED', 'UNKNOWN'] as const).map((v) => (
            <button key={v} type="button" onClick={() => setPay(v)} aria-pressed={pay === v}
              className={`min-h-[44px] px-3 rounded font-mono text-[10px] ${pay === v ? 'bg-[#00B7FF] text-black font-bold' : 'bg-[#0E1834]/80 text-[#B8B8B8] border border-[#2E7CF6]/20'}`}>
              {v === 'ALL' ? 'PAY: ALL' : v === 'STATED' ? 'PAY STATED' : 'PAY UNKNOWN'}
            </button>
          ))}
          <button type="button" onClick={() => setClosingSoon((v) => !v)} aria-pressed={closingSoon}
            className={`min-h-[44px] px-3 rounded font-mono text-[10px] ${closingSoon ? 'bg-[#FFB020] text-black font-bold' : 'bg-[#0E1834]/80 text-[#B8B8B8] border border-[#2E7CF6]/20'}`}>
            CLOSING ≤14 DAYS (SOURCE DATE ONLY)
          </button>
          <label className="font-mono text-[10px] text-[#B8B8B8]">SORT
            <select value={sort} onChange={(e) => setSort(e.target.value as EarningsListingSort)}
              aria-label="Sort listings"
              className="ml-2 min-h-[44px] rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15">
              <option value="SOURCE_ORDER">SOURCE ORDER</option>
              <option value="NEWEST">NEWEST (UNDATED LAST)</option>
              <option value="CLOSING_SOON">CLOSING SOON (UNDATED LAST)</option>
              <option value="TITLE">TITLE</option>
            </select>
          </label>
          {onRecordListing && (
            <label className="font-mono text-[10px] text-[#B8B8B8]">RECORD INTO LANE (YOUR CHOICE — NEVER AUTO-MAPPED, NO PIN)
              <select value={recordCategory} onChange={(e) => setRecordCategory(e.target.value)}
                aria-label="Earnings lane for recording a listing"
                className="ml-2 min-h-[44px] rounded bg-[#050505] px-2 text-[11px] text-white border border-white/15">
                <option value="">CHOOSE LANE…</option>
                {EARNINGS_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          )}
        </div>
      )}

      {results === null && !loading && (
        <p className="font-mono text-[11px] text-white/50">
          NOT FETCHED YET — NO LISTINGS SHOWN UNTIL A LIVE FETCH RETURNS THEM.
        </p>
      )}

      {results && (
        <>
          <p className="font-mono text-[10px] text-white/50">
            SOURCE HEALTH (MEASURED COUNTS, NO SCORE):{' '}
            {(['LIVE', 'NO_DATA', 'ERROR'] as const)
              .map((state) => `${state} ${results.filter((r) => r.state === state).length}`)
              .join(' · ')}
            {' '}OF {results.length} SOURCES · {results.reduce((sum, r) => sum + r.listings.length, 0)} LISTINGS RETURNED
          </p>
          {census && (
            <p className="font-mono text-[10px] text-white/50">
              LISTING CENSUS (DEDUPED, MEASURED COUNTS): {census.total} UNIQUE · {census.duplicatesRemoved}{' '}
              DUPLICATE(S) REMOVED · JOBS {census.jobs} · GRANTS {census.grants} · PAY STATED{' '}
              {census.payStated} / UNKNOWN {census.payUnknown} · ELIGIBILITY STATED{' '}
              {census.eligibilityStated} / UNKNOWN {census.eligibilityUnknown} · WITH CLOSE DATE{' '}
              {census.withCloseDate} · CLOSING ≤14 DAYS {census.closingWithin14Days} · SHOWING{' '}
              {listings.length} AFTER FILTERS
            </p>
          )}
          <div className="flex flex-wrap gap-1.5">
            {results.map((r) => {
              const src = EARNINGS_LIVE_SOURCES.find((x) => x.id === r.sourceId);
              return (
                <span key={r.sourceId} className="rounded border border-[#2E7CF6]/20 bg-[#0E1834]/80 min-h-[44px] px-2 py-1 font-mono text-[10px] text-[#B8B8B8]">
                  {src?.label}: {r.state}
                  {r.state === 'LIVE' ? ` · ${r.listings.length} shown${r.reportedTotal !== null ? ` of ${r.reportedTotal} reported` : ''}` : ''}
                  {r.error ? ` · ${r.error}` : ''} · {r.fetchedAt.slice(11, 19)}Z
                </span>
              );
            })}
          </div>
          {listings.length === 0 ? (
            <p className="font-mono text-[11px] text-[#FFB020]">NO_DATA — no listings returned for this view. Nothing is invented to fill the gap.</p>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3 max-h-[32rem] overflow-y-auto pr-1">
              {listings.map((l) => (
                <li key={l.id} className="rounded-lg bg-[#0E1834]/80 border border-[#2E7CF6]/20 p-3 space-y-1">
                  <p className="font-mono text-[10px] text-[#00B7FF]">
                    {l.kind} · {l.sourceLabel} · UNVERIFIED · NO PIN
                  </p>
                  <a href={l.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center break-words text-xs font-semibold text-white underline decoration-white/30 hover:decoration-[#00B7FF]">
                    {l.title} <ExternalLink className="inline h-3 w-3" aria-label="opens source listing" />
                  </a>
                  <p className="text-[11px] text-[#B8B8B8]">{l.organization}</p>
                  <p className="font-mono text-[10px] text-white/60">ELIGIBILITY: {l.eligibilityLabel}</p>
                  <p className="font-mono text-[10px] text-white/60">
                    PAY: {l.payLabel ?? 'UNKNOWN (not stated by source)'}
                    {l.postedAt ? ` · POSTED ${l.postedAt.slice(0, 10)}` : ''}
                    {l.closeDate ? ` · CLOSES ${l.closeDate.slice(0, 10)}` : ''}
                  </p>
                  {l.tags.length > 0 && (
                    <p className="font-mono text-[10px] text-white/60">{l.tags.join(' · ')}</p>
                  )}
                  {onRecordListing && (
                    <button type="button" disabled={!recordCategory || recordedIds.has(l.id)}
                      onClick={() => recordListing(l)}
                      className="min-h-[44px] rounded border border-[#00B7FF]/40 bg-[#050505] px-3 font-mono text-[10px] text-white disabled:opacity-40">
                      {recordedIds.has(l.id)
                        ? 'RECORDED UNVERIFIED · NO PIN'
                        : recordCategory
                          ? `RECORD INTO ${recordCategory.toUpperCase()} · NO PIN`
                          : 'CHOOSE A LANE ABOVE TO RECORD'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="font-mono text-[10px] text-white/60">
            {EARNINGS_LIVE_SOURCES.map((s) => s.attribution).join(' ')}
          </p>
        </>
      )}

      <div className="border-t border-[#2E7CF6]/20 pt-2 space-y-1">
        <p className="font-mono text-[10px] text-[#FFB020]">NOT_CONNECTED — NO KEYLESS LAWFUL API, NEVER SCRAPED</p>
        {EARNINGS_NOT_CONNECTED.map((x) => (
          <p key={x.label} className="font-mono text-[10px] text-[#B8B8B8]">
            {x.label} ({x.lane}): {x.reason}
          </p>
        ))}
      </div>
    </section>
  );
};
