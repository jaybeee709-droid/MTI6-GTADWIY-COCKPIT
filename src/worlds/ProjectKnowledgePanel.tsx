/**
 * Project Knowledge Panel — clean distilled-record display.
 * Gmail and Drive are NOT_CONNECTED here: no live inbox/Drive
 * access, no Google OAuth, and cleaning those sources does not
 * rewrite this browser-local distilled store.
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  MAX_PROJECT_KNOWLEDGE,
  MAX_SKIPPED_SOURCES,
  MAX_SUMMARY_CHARS,
  PROJECT_KNOWLEDGE_KINDS,
  PROJECT_KNOWLEDGE_SOURCES,
  addProjectKnowledge,
  loadProjectKnowledge,
  loadSkippedSources,
  projectKnowledgeDisplayState,
  projectKnowledgeDuplicateGroups,
  projectKnowledgeReviewAfter,
  projectKnowledgeSummary,
  seedProjectKnowledge,
  supersedeProjectKnowledge,
  type ProjectKnowledgeDisplayState,
  type ProjectKnowledgeKind,
  type ProjectKnowledgeRecord,
  type ProjectKnowledgeSource,
  type SkippedSource,
} from '../project-knowledge';

const KIND_TONE: Record<string, string> = {
  HANDOFF: 'bg-[#8B5CFF]/15 text-[#B79CFF]',
  MANIFEST: 'bg-[#00B7FF]/15 text-[#7FD4FF]',
  KEY_NOTICE: 'bg-[#FFB020]/15 text-[#FFB020]',
  DEPLOY_NOTICE: 'bg-[#00B7FF]/15 text-[#7FD4FF]',
  PAPER: 'bg-zinc-700/40 text-zinc-300',
  DIRECTIVE: 'bg-[#8B5CFF]/15 text-[#8B5CFF]',
};

const STATE_TONE: Record<ProjectKnowledgeDisplayState, string> = {
  CURRENT: 'bg-[#00B7FF]/15 text-[#7FD4FF]',
  STALE: 'bg-[#FFB020]/15 text-[#FFB020]',
  SUPERSEDED: 'bg-zinc-700/40 text-zinc-400',
};

type StatusFilter = 'CURRENT' | 'STALE' | 'SUPERSEDED' | 'ALL';

function RecordCard({
  record,
  onSupersede,
}: {
  record: ProjectKnowledgeRecord;
  onSupersede: (id: string) => void;
}) {
  const state = projectKnowledgeDisplayState(record);
  return (
    <div className="rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${KIND_TONE[record.kind]}`}>
          {record.kind}
        </span>
        <span className="text-sm font-semibold text-white">{record.title}</span>
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${STATE_TONE[state]}`}>
          {state === 'STALE' ? 'STALE — REVIEW' : state}
        </span>
        <span className="text-[10px] text-zinc-400">
          recorded {new Date(record.recordedAt).toLocaleString()} · review after{' '}
          {new Date(projectKnowledgeReviewAfter(record)).toLocaleDateString()}
        </span>
        {state !== 'SUPERSEDED' ? (
          <button
            type="button"
            onClick={() => onSupersede(record.id)}
            className="rounded border border-[#2a2a3a] px-2 py-0.5 text-[10px] font-bold text-zinc-300"
          >
            SUPERSEDE
          </button>
        ) : null}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-zinc-300">{record.summary}</p>
      <p className="mt-1 text-[11px] text-zinc-400">
        <span className="font-semibold">Source: </span>
        {record.source} — {record.sourceRef}
        {record.supersededBy ? ` · superseded by ${record.supersededBy}` : ''}
      </p>
    </div>
  );
}

export function ProjectKnowledgePanel() {
  const [records, setRecords] = useState<ProjectKnowledgeRecord[]>([]);
  const [skipped, setSkipped] = useState<SkippedSource[]>([]);
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | ProjectKnowledgeSource>('ALL');
  const [kindFilter, setKindFilter] = useState<'ALL' | ProjectKnowledgeKind>('ALL');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('CURRENT');
  const [showAll, setShowAll] = useState(false);
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<ProjectKnowledgeKind>('HANDOFF');
  const [summary, setSummary] = useState('');
  const [source, setSource] = useState<ProjectKnowledgeSource>('build');
  const [sourceRef, setSourceRef] = useState('');
  const [notice, setNotice] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null);

  const refresh = () => {
    setRecords(loadProjectKnowledge());
    setSkipped(loadSkippedSources());
  };

  useEffect(() => {
    seedProjectKnowledge();
    refresh();
  }, []);

  const stats = projectKnowledgeSummary();
  const duplicates = useMemo(() => projectKnowledgeDuplicateGroups(records), [records]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records
      .filter((r) => statusFilter === 'ALL' || projectKnowledgeDisplayState(r) === statusFilter)
      .filter((r) => sourceFilter === 'ALL' || r.source === sourceFilter)
      .filter((r) => kindFilter === 'ALL' || r.kind === kindFilter)
      .filter(
        (r) =>
          !q ||
          `${r.title} ${r.summary} ${r.sourceRef}`.toLowerCase().includes(q),
      )
      .sort((a, b) => Date.parse(b.recordedAt) - Date.parse(a.recordedAt));
  }, [records, query, sourceFilter, kindFilter, statusFilter]);
  const visible = showAll ? filtered : filtered.slice(0, 5);
  const history = records.filter((r) => projectKnowledgeDisplayState(r) === 'SUPERSEDED');

  const onAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const result = addProjectKnowledge({ kind, title, summary, source, sourceRef });
    if (result.ok) {
      setNotice({
        tone: 'ok',
        text: result.deduped
          ? `Already recorded — "${result.record.title}" (duplicate, no second record made).`
          : `Recorded — "${result.record.title}" is now a current distilled record.`,
      });
      setTitle('');
      setSummary('');
      setSourceRef('');
      setStatusFilter('CURRENT');
    } else {
      setNotice({ tone: 'bad', text: result.reason });
    }
    refresh();
  };

  const onSupersede = (id: string) => {
    supersedeProjectKnowledge(id);
    refresh();
  };

  return (
    <div className="rounded-lg border border-[#2a2a3a] bg-[#0b0b12] p-4">
      <div className="mb-1 text-sm font-bold tracking-wide text-white">
        PROJECT KNOWLEDGE — DISTILLED RECORDS
      </div>
      <div className="mb-3 space-y-1 text-xs leading-relaxed text-zinc-400">
        <p>Gmail: <strong className="text-[#FFB020]">NOT_CONNECTED</strong> — no live inbox access.</p>
        <p>Google Drive: <strong className="text-[#FFB020]">NOT_CONNECTED</strong> — no live Drive access.</p>
        <p>
          Distilled feed: {stats.current} current · {stats.stale} stale/review ·{' '}
          {stats.supersededCount} superseded · latest{' '}
          {stats.latestRecordedAt ? new Date(stats.latestRecordedAt).toLocaleString() : 'NO_DATA'} ·{' '}
          {stats.clean ? 'CLEAN' : 'REVIEW NEEDED'}
        </p>
        <p>
          Records {records.length}/{MAX_PROJECT_KNOWLEDGE} · skipped {skipped.length}/
          {MAX_SKIPPED_SOURCES} · seed v{stats.seedVersion} · duplicate groups{' '}
          {duplicates.length}
        </p>
        <p>
          By source: {PROJECT_KNOWLEDGE_SOURCES.map((s) => `${s} ${stats.bySource[s] ?? 0}`).join(' · ')}
          {' · '}By kind: {PROJECT_KNOWLEDGE_KINDS.map((k) => `${k} ${stats.byKind[k] ?? 0}`).join(' · ')}
        </p>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search title, summary, source reference"
          aria-label="Search project knowledge"
          className="min-w-52 flex-1 rounded-md border border-[#2a2a3a] bg-[#12121c] px-3 py-2 text-xs text-white placeholder:text-zinc-400"
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)} aria-label="Status filter" className="rounded-md border border-[#2a2a3a] bg-[#12121c] px-3 py-2 text-xs text-white">
          <option value="CURRENT">CURRENT</option>
          <option value="STALE">STALE — REVIEW</option>
          <option value="SUPERSEDED">SUPERSEDED</option>
          <option value="ALL">ALL</option>
        </select>
        <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)} aria-label="Source filter" className="rounded-md border border-[#2a2a3a] bg-[#12121c] px-3 py-2 text-xs text-white">
          <option value="ALL">ALL SOURCES</option>
          {PROJECT_KNOWLEDGE_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value as typeof kindFilter)} aria-label="Kind filter" className="rounded-md border border-[#2a2a3a] bg-[#12121c] px-3 py-2 text-xs text-white">
          <option value="ALL">ALL KINDS</option>
          {PROJECT_KNOWLEDGE_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
        </select>
      </div>

      {duplicates.length > 0 ? (
        <p className="mb-3 text-xs text-[#FFB020]">
          {duplicates.length} near-duplicate group(s) need owner review; nothing was merged automatically.
        </p>
      ) : null}

      {visible.length === 0 ? (
        <p className="text-xs text-zinc-400">NO_DATA — no records match this view.</p>
      ) : (
        <div className="space-y-3">
          {visible.map((r) => <RecordCard key={r.id} record={r} onSupersede={onSupersede} />)}
        </div>
      )}
      {filtered.length > 5 ? (
        <button type="button" onClick={() => setShowAll(!showAll)} className="mt-3 rounded border border-[#2a2a3a] px-3 py-1.5 text-xs font-bold text-zinc-200">
          {showAll ? 'SHOW LATEST 5' : `SHOW ALL ${filtered.length}`}
        </button>
      ) : null}

      <details className="mt-5 border-t border-[#2a2a3a] pt-4">
        <summary className="cursor-pointer text-sm font-bold text-white">
          HISTORY / SUPERSEDED ({history.length})
        </summary>
        <div className="mt-3 space-y-3">
          {history.length === 0 ? <p className="text-xs text-zinc-400">No superseded history.</p> :
            history.map((r) => <RecordCard key={r.id} record={r} onSupersede={onSupersede} />)}
        </div>
      </details>

      <details className="mt-5 border-t border-[#2a2a3a] pt-4">
        <summary className="cursor-pointer text-sm font-bold text-white">ADD A DISTILLED RECORD</summary>
        <p className="mb-3 mt-2 text-xs text-zinc-400">
          Distilled summary only (max {MAX_SUMMARY_CHARS} chars), source reference only, key names
          never values. Excluded categories are refused and logged.
        </p>
        <form onSubmit={onAdd} className="space-y-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" aria-label="Record title" className="w-full rounded-md border border-[#2a2a3a] bg-[#12121c] px-3 py-2 text-xs text-white placeholder:text-zinc-400" />
          <div className="flex flex-wrap gap-2">
            <select value={kind} onChange={(e) => setKind(e.target.value as ProjectKnowledgeKind)} aria-label="Record kind" className="rounded-md border border-[#2a2a3a] bg-[#12121c] px-3 py-2 text-xs text-white">
              {PROJECT_KNOWLEDGE_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
            <select value={source} onChange={(e) => setSource(e.target.value as ProjectKnowledgeSource)} aria-label="Record source" className="rounded-md border border-[#2a2a3a] bg-[#12121c] px-3 py-2 text-xs text-white">
              {PROJECT_KNOWLEDGE_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <textarea value={summary} onChange={(e) => setSummary(e.target.value)} placeholder={`Distilled summary (max ${MAX_SUMMARY_CHARS} chars)`} aria-label="Distilled summary" rows={3} className="w-full rounded-md border border-[#2a2a3a] bg-[#12121c] px-3 py-2 text-xs text-white placeholder:text-zinc-400" />
          <p className="text-[11px] text-zinc-400">{summary.length}/{MAX_SUMMARY_CHARS} chars</p>
          <input value={sourceRef} onChange={(e) => setSourceRef(e.target.value)} placeholder="Source reference" aria-label="Source reference" className="w-full rounded-md border border-[#2a2a3a] bg-[#12121c] px-3 py-2 text-xs text-white placeholder:text-zinc-400" />
          <button type="submit" className="rounded-md bg-[#8B5CFF] px-4 py-2 text-xs font-bold text-[#050505] hover:bg-[#7a4de8]">
            ADD TO PROJECT KNOWLEDGE
          </button>
        </form>
        {notice ? <p className={`mt-2 text-xs ${notice.tone === 'ok' ? 'text-[#7FD4FF]' : 'text-[#FFB020]'}`}>{notice.text}</p> : null}
      </details>

      <details className="mt-5 border-t border-[#2a2a3a] pt-4">
        <summary className="cursor-pointer text-sm font-bold text-white">
          SKIPPED / EXCLUDED ({skipped.length})
        </summary>
        <div className="mt-3 space-y-2">
          {skipped.length === 0 ? <p className="text-xs text-zinc-400">Nothing skipped yet.</p> :
            skipped.map((s) => (
              <div key={s.id} className="rounded-md border border-[#2a2a3a] bg-[#12121c] p-3">
                <p className="text-xs font-semibold text-white">{s.ref}</p>
                <p className="mt-1 text-xs text-zinc-400">{s.reason}</p>
                <p className="mt-1 text-[11px] text-zinc-400">recorded {new Date(s.recordedAt).toLocaleString()}</p>
              </div>
            ))}
        </div>
      </details>
    </div>
  );
}
