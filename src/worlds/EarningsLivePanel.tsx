import React, { useState } from 'react';
import { ExternalLink, Radio } from 'lucide-react';
import {
  EARNINGS_LIVE_SOURCES, EARNINGS_NOT_CONNECTED, fetchAllEarningsListings,
  type EarningsSourceResult,
} from '../earnings-live';

/* Keyless live listings (track C). Fetch is on-demand only — no
 * auto-polling of third-party APIs. Listings are eligibility
 * listings: they NEVER pin on the map (D4); geography shown is
 * the source's eligibility label. Pay is source-stated or
 * UNKNOWN, never an earnings claim. */
export const EarningsLivePanel: React.FC = () => {
  const [results, setResults] = useState<EarningsSourceResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [kind, setKind] = useState<'ALL' | 'JOB' | 'GRANT'>('ALL');

  const load = async () => {
    setLoading(true);
    try { setResults(await fetchAllEarningsListings({ keyword })); }
    finally { setLoading(false); }
  };

  const listings = (results ?? [])
    .flatMap((r) => r.listings)
    .filter((l) => kind === 'ALL' || l.kind === kind);

  return (
    <section className="rounded-xl border border-white/10 bg-[#101010] p-4 space-y-3" aria-label="Keyless live job and grant listings">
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
            className={`min-h-[44px] px-3 rounded font-mono text-[10px] ${kind === k ? 'bg-[#00B7FF] text-black font-bold' : 'bg-[#151515] text-[#B8B8B8] border border-white/10'}`}>
            {k === 'ALL' ? 'ALL' : k === 'JOB' ? 'JOBS' : 'GRANTS'}
          </button>
        ))}
      </div>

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
          <div className="flex flex-wrap gap-1.5">
            {results.map((r) => {
              const src = EARNINGS_LIVE_SOURCES.find((x) => x.id === r.sourceId);
              return (
                <span key={r.sourceId} className="rounded border border-white/10 bg-[#151515] px-2 py-1 font-mono text-[10px] text-[#B8B8B8]">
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
                <li key={l.id} className="rounded-lg bg-[#151515] border border-white/10 p-3 space-y-1">
                  <p className="font-mono text-[9px] text-[#00B7FF]">
                    {l.kind} · {l.sourceLabel} · UNVERIFIED · NO PIN
                  </p>
                  <a href={l.url} target="_blank" rel="noopener noreferrer"
                    className="text-xs font-semibold text-white underline decoration-white/30 hover:decoration-[#00B7FF]">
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
                    <p className="font-mono text-[9px] text-white/40">{l.tags.join(' · ')}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="font-mono text-[9px] text-white/40">
            {EARNINGS_LIVE_SOURCES.map((s) => s.attribution).join(' ')}
          </p>
        </>
      )}

      <div className="border-t border-white/10 pt-2 space-y-1">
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
