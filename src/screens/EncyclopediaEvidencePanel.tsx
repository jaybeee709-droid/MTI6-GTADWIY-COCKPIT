/* Encyclopedia evidence panel (Lane D, 2026-12-14) — class-level
 * existence evidence for the structured encyclopedia screen.
 * Recorded candidate mapping renders immediately with counts
 * UNKNOWN; the heavy DefiLlama protocols index (~9.9 MB) is
 * fetched only on explicit tap, cached 600 s, trimmed to
 * identity fields. 429 is a hard stop. Nothing here verifies or
 * promotes a record: every record stays UNVERIFIED, amber, and
 * promotion waits on an owner ruling per record class. Colour
 * law: navy/cyan structure, gold for measured counts, amber
 * #FFB020 caution/UNVERIFIED, green never (nothing verified),
 * red never (no active alert). */
import React, { useState } from 'react';
import {
  EVIDENCE_SOURCE, categoryCoverage, evidenceCoverage, trimProtocolIndex,
  type CategoryCoverage, type EvidenceCoverage, type FamilyEvidence,
} from '../encyclopedia-evidence';

interface EvidenceRead {
  at: number;
  category: CategoryCoverage;
  records: EvidenceCoverage;
}

let cache: EvidenceRead | null = null;

const AMBER = '#FFB020';
const GOLD = '#E8C15A';
const CYAN = '#00B7FF';

export const EncyclopediaEvidenceSection: React.FC = () => {
  const [read, setRead] = useState<EvidenceRead | null>(cache);
  const [state, setState] = useState<'IDLE' | 'FETCHING' | 'RATE_LIMITED' | 'UNREACHABLE'>('IDLE');
  const [selected, setSelected] = useState<FamilyEvidence | null>(null);

  const recorded = categoryCoverage(null);
  const shown = read?.category ?? recorded;

  const runMatch = async () => {
    if (cache && Date.now() - cache.at < EVIDENCE_SOURCE.cacheTtlSeconds * 1000) {
      setRead(cache);
      return;
    }
    setState('FETCHING');
    try {
      const res = await fetch(EVIDENCE_SOURCE.endpoint);
      if (res.status === 429) {
        setState('RATE_LIMITED');
        return;
      }
      if (res.status !== 200) {
        setState('UNREACHABLE');
        return;
      }
      const rows = trimProtocolIndex(await res.json());
      const at = new Date().toISOString();
      cache = {
        at: Date.now(),
        category: categoryCoverage(rows, at),
        records: evidenceCoverage(rows, at),
      };
      setRead(cache);
      setState('IDLE');
    } catch {
      setState('UNREACHABLE');
    }
  };

  return (
    <div className="space-y-1.5">
      <p className="font-mono text-[9px]" style={{ color: CYAN }}>
        EVIDENCE LAYER — DEFILLAMA PROTOCOLS INDEX (EXISTENCE EVIDENCE ONLY, NOTHING PROMOTED)
      </p>
      <div className="rounded-lg border border-[#123] bg-[#050B18] px-2 py-1.5 font-mono text-[11px] text-[#B8C8E0]">
        {shown.familiesWithEvidence} of {shown.familiesTotal} families carry a class-evidence
        candidate mapping · every record stays{' '}
        <span style={{ color: AMBER }}>UNVERIFIED</span> · promotion needs an owner ruling per
        record class with identity anchors matched one by one.
        <br />
        {read
          ? <>Index read {read.category.matchedAt} · <span style={{ color: GOLD }}>{read.category.indexRows.toLocaleString()}</span> protocol rows ·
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
        {state === 'FETCHING' ? 'READING INDEX…' : 'RUN EVIDENCE MATCH (EXPLICIT TAP, ~9.9 MB, CACHED 600S)'}
      </button>
      {state === 'RATE_LIMITED' && (
        <p className="font-mono text-[11px]" style={{ color: AMBER }}>
          429 RATE LIMITED — hard stop, not retried inside the cache window. Counts stay UNKNOWN.
        </p>
      )}
      {state === 'UNREACHABLE' && (
        <p className="font-mono text-[11px]" style={{ color: AMBER }}>
          Index unreachable — evidence state UNKNOWN, never zero. Recorded mapping still shown.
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
