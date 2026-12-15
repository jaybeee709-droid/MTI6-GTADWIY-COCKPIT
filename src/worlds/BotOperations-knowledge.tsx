/* Bot Knowledge — unified governed read index over existing stores.
 * No new store, no copied encyclopedia, nothing promoted or invented. */
import { useMemo, useState } from 'react';
import { buildBotKnowledgeIndex, retrieveBotKnowledge } from '../bot-knowledge';

export function BotKnowledgeSection() {
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<string>('STAR');
  const index = useMemo(() => buildBotKnowledgeIndex(), [refresh]);
  const retrieval = useMemo(
    () => (query.trim() ? retrieveBotKnowledge(query, scope) : null),
    [query, scope, refresh],
  );
  const s = index.summary;
  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-[#0A0A0A] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[#8B5CFF]">BOT KNOWLEDGE · GOVERNED FRAMEWORK</span>
        <span className="font-mono text-[10px] text-white">
          {s.totalEntries} ENTRIES · {s.scopedEntries} PER-BOT · {s.sharedEntries} SHARED
        </span>
      </div>
      <p className="mt-2 font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        MEMORY + LESSONS {s.activeLessons} ACTIVE · STALE MEMORIES {s.staleMemories} · RESEARCH
        ANSWERS UNKNOWN {s.researchUnknownAnswers} · CANDIDATES WITH GAPS {s.candidatesWithGaps} ·
        ENCYCLOPEDIA {s.encyclopediaTotal ?? "NO_DATA"} UNVERIFIED (REFERENCE ONLY, NOT COPIED)
      </p>
      <div className="mt-2 grid gap-1.5 md:grid-cols-2">
        {index.scopes.map((sc) => (
          <p key={sc.scope} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
            <span className="text-white">{sc.identity}</span> · ROLE {sc.role} · {sc.scopedEntries} scoped
            {sc.gaps.length > 0 && <span className="text-[#FFB020]"> · {sc.gaps.join(', ')}</span>}
          </p>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <select
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          className="min-h-[44px] rounded border border-white/15 bg-[#12121c] px-2 font-mono text-[10px] text-white"
          aria-label="Knowledge scope"
        >
          {index.scopes.map((sc) => (
            <option key={sc.scope} value={sc.scope}>{sc.identity}</option>
          ))}
        </select>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Retrieve recorded knowledge…" placeholder="Retrieve recorded knowledge…"
          className="min-h-[44px] min-w-[220px] flex-1 rounded border border-white/15 bg-[#12121c] px-3 font-mono text-[11px] text-white"
        />
        <button
          type="button"
          onClick={() => setRefresh((n) => n + 1)}
          className="min-h-[44px] rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white"
        >
          REFRESH INDEX
        </button>
      </div>
      {retrieval && (
        <div className="mt-2 space-y-1.5">
          {retrieval.gap && (
            <p className="font-mono text-[10px] leading-relaxed text-[#FFB020]">{retrieval.gap}</p>
          )}
          {retrieval.results.map(({ entry, why }) => (
            <p key={entry.key} className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
              <span className="text-white">{entry.title}</span> · {entry.sourceKind} · scope {entry.scope} ·
              {' '}{entry.truthState} · {why} · source {entry.provenance.source}
              {entry.gaps.length > 0 && <span className="text-[#FFB020]"> · gaps {entry.gaps.join(', ')}</span>}
            </p>
          ))}
        </div>
      )}
      <div className="mt-3 space-y-1">
        {index.unknownGaps.map((g) => (
          <p key={g} className="font-mono text-[9px] leading-relaxed text-[#FFB020]">UNKNOWN GAP · {g}</p>
        ))}
      </div>
      <p className="mt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        ATTRIBUTION ONLY FROM EXPLICIT RECORDED FIELDS — NEVER INFERRED. SHARED KNOWLEDGE IS
        LABELLED SHARED. NO FABRICATED LEARNING, NO LIVE-ACTIVITY CLAIM, NOTHING PROMOTED TO VERIFIED.
      </p>
    </div>
  );
}
