import { useState } from 'react';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { proposeGithubChange, readGithubIntel, type GithubSnapshot } from '../github-intelligence';
import { ciVerdict } from '../hookups-full';

/* GITHUB INTELLIGENCE — bots read development, propose Build Queue
 * changes with evidence. No commit/merge/main/secret path exists. */
export function GithubIntelSection() {
  const [snap, setSnap] = useState<GithubSnapshot | null>(null);
  const [path, setPath] = useState('');
  const [fileText, setFileText] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [spec, setSpec] = useState('');
  const [principal, setPrincipal] = useState(TRIBE_PRINCIPALS[0]?.id ?? '');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const read = async (p = '') => {
    setBusy(true); setMsg('');
    try {
      const data = await readGithubIntel(p);
      if (p) { setFileText(data.text ?? data.note ?? 'METADATA ONLY — content UNKNOWN.'); setMsg(`Read ${p} @ development (read-only).`); }
      else { setSnap(data); setMsg('Development snapshot read. Bots may now propose with evidence.'); }
    } catch (e) { setMsg(e instanceof Error ? e.message : 'GitHub read failed — UNKNOWN.'); }
    setBusy(false);
  };

  const propose = () => {
    const r = proposeGithubChange({ title, spec, principalId: principal || null, snapshot: snap, path: path || undefined });
    setMsg(r.message);
    if (r.ok) { setTitle(''); setSpec(''); }
  };

  const input = 'h-9 rounded-lg border border-white/15 bg-[#050505] px-2 text-xs text-white outline-none placeholder:text-[#9A9A9A] focus:border-[#00B7FF]';
  return (
    <div className="rounded-xl border border-[#00B7FF]/40 bg-[#101010] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[#00B7FF]">GITHUB INTELLIGENCE — READ REPO · PROPOSE CHANGES</span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">development ONLY · READ-ONLY · NO COMMIT/MERGE/MAIN</span>
      </div>
      <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        BOTS READ REPO STATUS, PRS, ISSUES, COMMITS AND DEVELOPMENT FILES, THEN PROPOSE CHANGES INTO THE BUILD QUEUE WITH EVIDENCE.
        MUSE IMPLEMENTS LOCALLY AND VERIFIES; DANIEL APPROVES EVERY PUSH. SECRET-SHAPED PATHS ARE REFUSED.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => void read()} className="min-h-[44px] rounded border border-[#00B7FF]/60 px-3 font-mono text-[10px] text-white disabled:opacity-50">
          {busy ? 'READING…' : '▶ READ DEVELOPMENT'}
        </button>
        <input value={path} onChange={(e) => setPath(e.target.value)} placeholder="File path e.g. src/build-queue.ts" aria-label="GitHub file path" className={`${input} flex-1 min-w-[200px]`} />
        <button type="button" disabled={busy || !path.trim()} onClick={() => void read(path.trim())} className="min-h-[44px] rounded border border-white/20 px-3 font-mono text-[10px] text-white disabled:opacity-50">READ FILE</button>
      </div>
      {snap && (
        <div className="font-mono text-[10px] leading-relaxed text-[#B8B8B8] space-y-1">
          <p>HEAD <span className="text-white">{snap.headSha?.slice(0, 12) ?? 'UNKNOWN'}</span> · {snap.visibility ?? 'UNKNOWN'} · pushed {snap.pushedAt ?? 'UNKNOWN'} · fetched {snap.fetchedAt ?? 'UNKNOWN'}{snap.cached ? ' · CACHED' : ''}</p>
          {(snap.pulls ?? []).map((p) => <p key={`pr-${p.number}`}>PR #{p.number} {p.title} ({p.head} → {p.base})</p>)}
          {(snap.issues ?? []).map((i) => <p key={`is-${i.number}`}>ISSUE #{i.number} {i.title}</p>)}
          {(snap.commits ?? []).slice(0, 5).map((c) => <p key={c.sha}>{c.sha.slice(0, 8)} {c.message}</p>)}
          {(() => { const v = ciVerdict(snap.headSha ?? null, snap.ciRuns ?? undefined);
            return <p>CI workforce-ci @ head: <span className="text-white">{v.verdict}</span>
              {v.run ? ` · run #${v.run.runNumber} ${v.run.headSha.slice(0, 8)} ${v.run.conclusion ?? v.run.status}` : ' · no run measured'}
              {snap.stale ? ` · STALE ${snap.staleAgeSec ?? '?'}s` : ''}
              {snap.rateLimit?.remaining != null ? ` · GitHub rate remaining ${snap.rateLimit.remaining}` : ''}</p>; })()}
          {(snap.branches ?? []).map((b) => <p key={b.name}>BRANCH {b.name} {b.headSha?.slice(0, 8) ?? 'UNKNOWN'}{b.name === 'main' ? ' · DO NOT TOUCH' : ''}</p>)}
        </div>
      )}
      {fileText !== null && <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-white/10 bg-[#050505] p-3 font-mono text-[10px] text-[#B8B8B8]">{fileText.slice(0, 12000)}</pre>}
      <div className="flex flex-wrap gap-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Proposed change title" aria-label="Proposed change title" className={`${input} flex-1 min-w-[180px]`} />
        <select value={principal} onChange={(e) => setPrincipal(e.target.value)} aria-label="Proposal principal" className={input}>
          {TRIBE_PRINCIPALS.map((t) => <option key={t.id} value={t.id}>{t.displayName}</option>)}
        </select>
        <input value={spec} onChange={(e) => setSpec(e.target.value)} placeholder="Spec — what Muse should change and why" aria-label="Proposed change spec" className={`${input} flex-1 min-w-[220px]`} />
        <button type="button" onClick={propose} className="min-h-[44px] rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white">PROPOSE TO BUILD QUEUE</button>
      </div>
      {msg && <p className="font-mono text-[10px] leading-relaxed text-white">{msg}</p>}
    </div>
  );
}
