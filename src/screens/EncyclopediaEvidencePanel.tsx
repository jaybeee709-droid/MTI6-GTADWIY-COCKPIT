/* Encyclopedia evidence panel (Lane D, 2026-12-14; governed
 * fetch Lane 24, 2026-12-15) — class-level existence evidence
 * for the structured encyclopedia screen. Recorded candidate
 * mapping renders immediately with counts UNKNOWN; the heavy
 * DefiLlama protocols index (~9.9 MB) is read only on explicit
 * tap, through the governed fetchProtocolIndex() — one governor
 * cache (600 s) + in-flight dedup shared with every other
 * surface, provenance recorded, trimmed to identity fields.
 * No raw fetch, no second cache, no double-fetch of the same
 * index. A failed governed read is NO_DATA/UNKNOWN (the
 * governor does not surface an HTTP code, so no 429 is claimed
 * unobserved) and is never retried automatically. Nothing here
 * verifies or
 * promotes a record: every record stays UNVERIFIED, amber, and
 * promotion waits on an owner ruling per record class. Colour
 * law: navy/cyan structure, gold for measured counts, amber
 * #FFB020 caution/UNVERIFIED, green never (nothing verified),
 * red never (no active alert). */
import React, { useEffect, useState } from 'react';
import {
  EVIDENCE_SOURCE, categoryCoverage, evidenceCoverage, trimProtocolIndex,
  type CategoryCoverage, type EvidenceCoverage, type FamilyEvidence,
} from '../encyclopedia-evidence';
import { depthHeadline, familyDepth } from '../encyclopedia-evidence-depth';
import { fetchProtocolIndex } from '../live-data';

interface EvidenceRead {
  /** Governor observation status for the index read. */
  obsStatus: 'LIVE' | 'CACHED' | 'STALE';
  category: CategoryCoverage;
  records: EvidenceCoverage;
}

const AMBER = '#FFB020';
const GOLD = '#D9A441';
const CYAN = '#00B7FF';

export const EncyclopediaEvidenceSection: React.FC = () => {
  const [read, setRead] = useState<EvidenceRead | null>(null);
  const [state, setState] = useState<'IDLE' | 'FETCHING' | 'NO_DATA'>('IDLE');
  const [note, setNote] = useState<string | null>(null);
  const [selected, setSelected] = useState<FamilyEvidence | null>(null);

  /* W3-5 a11y: modal sheet closes on Escape (backdrop tap and
   * the Close button already worked; keyboard had no exit). */
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [selected]);

  const recorded = categoryCoverage(null);
  const headline = depthHeadline(null);
  const depthByFamily = new Map(familyDepth(null).map((d) => [d.familyId, d]));
  const shown = read?.category ?? recorded;

  const runMatch = async () => {
    setState('FETCHING');
    setNote(null);
    /* Governed read only: fetchProtocolIndex shares the governor
     * cache/in-flight dedup with ProtocolIndexPanel, lending and
     * every other caller — this panel never raw-fetches the same
     * ~9.9 MB index into a private cache (the old double-fetch). */
    const obs = await fetchProtocolIndex();
    if (!obs.value || obs.value.length === 0) {
      setState('NO_DATA');
      setNote(obs.note);
      return;
    }
    const rows = trimProtocolIndex(obs.value);
    const at = obs.fetchedAt
      ? new Date(obs.fetchedAt).toISOString() : new Date().toISOString();
    setRead({
      obsStatus: obs.status === 'NO_DATA' ? 'STALE' : obs.status,
      category: categoryCoverage(rows, at),
      records: evidenceCoverage(rows, at),
    });
    setState('IDLE');
  };

  return (
    <div className="space-y-1.5">
      <p className="font-mono text-[9px]" style={{ color: CYAN }}>
        EVIDENCE LAYER — DEFILLAMA PROTOCOLS INDEX (EXISTENCE EVIDENCE ONLY, NOTHING PROMOTED)
      </p>
      <div className="rounded-lg border border-[#123] bg-[#050B18] px-2 py-1.5 font-mono text-[11px] text-[#B8C8E0]">
        {headline.majorBearingWithEvidence}/{headline.majorBearingTotal} major-bearing +{' '}
        {headline.stubsWithEvidence}/{headline.stubsTotal} stub families carry a class-evidence
        candidate mapping (64 candidate rows) · every record stays{' '}
        <span style={{ color: AMBER }}>UNVERIFIED</span> · promotion needs an owner ruling per
        record class with identity anchors matched one by one.
        <br />
        {read
          ? <>Index read {read.category.matchedAt} ({read.obsStatus} via governed fetchProtocolIndex) · <span style={{ color: GOLD }}>{read.category.indexRows.toLocaleString()}</span> protocol rows ·
              per-record exact match: {read.records.totals.matchCandidate} candidate /{' '}
              {read.records.totals.ambiguous} ambiguous / {read.records.totals.noMatch.toLocaleString()} no-match
              (taxonomy is protocol-neutral — titles are activity names, not protocol names).</>
          : <>Counts UNKNOWN until an index read — recorded probe {EVIDENCE_SOURCE.probedAt}: 9,249 rows, CORS *, limits UNKNOWN.</>}
      </div>
      <button
        type="button"
        onClick={runMatch}
        disabled={state === 'FETCHING'}
        className="min-h-[44px] rounded-lg border border-[#00B7FF]/50 bg-[#071426] px-3 font-mono text-[11px] text-white disabled:opacity-50"
      >
        {state === 'FETCHING' ? 'READING INDEX…' : 'RUN EVIDENCE MATCH (EXPLICIT TAP, GOVERNED FETCH, SHARED 600S CACHE)'}
      </button>
      {state === 'NO_DATA' && (
        <p className="font-mono text-[11px]" style={{ color: AMBER }}>
          Governed index read NO_DATA — evidence state UNKNOWN, never
          zero, never auto-retried. Recorded mapping still shown.
          {note ? <> Governor note: {note}</> : null}
        </p>
      )}
      <div className="grid gap-1.5 sm:grid-cols-2">
        {shown.families.map((f) => (
          <button
            key={f.familyId}
            type="button"
            onClick={() => setSelected(f)}
            className="min-h-[44px] rounded-lg border border-white/10 bg-[#0A1120] px-2 py-1.5 text-left font-mono text-[11px] text-[#B8C8E0]"
          >
            <span className="text-white">{f.title}</span> — {f.records} records ·{' '}
            {depthByFamily.get(f.familyId)?.stub ? 'stub · ' : ''}
            {f.state === 'CLASS_EVIDENCE_CANDIDATE' ? (
              <>
                {f.categories.length} categor{f.categories.length === 1 ? 'y' : 'ies'}
                {f.mappedProtocolCount !== null && (
                  <> · <span style={{ color: GOLD }}>{f.mappedProtocolCount.toLocaleString()}</span> protocols</>
                )}
              </>
            ) : (
              <span style={{ color: AMBER }}>NO_EVIDENCE</span>
            )}
          </button>
        ))}
      </div>
      {read && read.category.unmappedCategories.length > 0 && (
        <p className="break-words font-mono text-[10px] text-[#7E8CA3]">
          UNMAPPED CATEGORIES (no clear family home, never force-fit):{' '}
          {read.category.unmappedCategories.map((c) => `${c.category} ${c.protocolCount}`).join(' · ')}
        </p>
      )}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Evidence detail ${selected.title}`}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-2 sm:items-center"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-xl border border-[#00B7FF]/40 bg-[#050B18] p-3 font-mono text-[11px] text-[#B8C8E0]"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-white">{selected.title}</p>
            <p>
              {selected.records} records · truthState{' '}
              <span style={{ color: AMBER }}>UNVERIFIED</span> · identity anchor UNKNOWN
            </p>
            {selected.categories.length === 0 && (
              <p style={{ color: AMBER }}>
                NO_EVIDENCE — no DefiLlama category maps here. Absence is shown, never filled.
              </p>
            )}
            {selected.categories.map((c) => (
              <p key={c.category} className="mt-1.5 rounded bg-[#0A1120] px-2 py-1.5">
                <span className="text-white">{c.category}</span>
                {c.protocolCount !== null && (
                  <> · <span style={{ color: GOLD }}>{c.protocolCount.toLocaleString()}</span> protocols in index read</>
                )}
                <br />MAPPING_CANDIDATE — {c.rationale}
              </p>
            ))}
            <p className="mt-2 text-[#7E8CA3]">
              Class existence evidence only; it verifies no individual record. Adopting a mapping
              row is an owner ruling.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() => setSelected(null)}
              className="mt-2 min-h-[44px] w-full rounded-lg border border-white/20 bg-[#071426] px-3 text-white"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
