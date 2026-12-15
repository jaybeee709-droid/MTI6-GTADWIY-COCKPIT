/* Gmail/Drive governed intake panel. Distilled records only —
 * no live Gmail/Drive, no personal mail, no phone material.
 * Spawn = page-open WorkerTask assignments. Email = draft +
 * owner approval only, provider NOT_CONNECTED, nothing sent. */
import { useState } from 'react';
import { SPACE_BG } from '../space-bg';
import {
  INTAKE_AUDIT, createEmailDraft, decideEmailDraft, intakeCandidates,
  loadEmailDrafts, loadIntakeRuns, runGmailDriveIntake,
} from '../gmail-drive-intake';

export function GmailDriveIntakeSection() {
  const [candidates, setCandidates] = useState(intakeCandidates);
  const [runs, setRuns] = useState(loadIntakeRuns);
  const [drafts, setDrafts] = useState(loadEmailDrafts);
  const [to, setTo] = useState(''); const [subject, setSubject] = useState(''); const [body, setBody] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const run = () => {
    const r = runGmailDriveIntake();
    setRuns(loadIntakeRuns()); setCandidates(intakeCandidates());
    setMsg(`Intake ${r.id}: considered ${r.considered}, spawned ${r.spawnedTaskIds.length} page-open task(s), ${r.researchIds.length} research request(s), skipped ${r.skipped.length}. No live Gmail/Drive read.`);
  };
  const draft = () => {
    const { draft: d, error } = createEmailDraft({ to, subject, body });
    if (error) { setMsg(error); return; }
    setDrafts(loadEmailDrafts()); setTo(''); setSubject(''); setBody('');
    setMsg(`Draft ${d?.id} recorded. Provider NOT_CONNECTED — not sent.`);
  };

  return (
    <div className="rounded-xl border border-[#00B7FF]/40 p-4 space-y-3" style={SPACE_BG}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[#00B7FF]">GMAIL / DRIVE INTAKE — DISTILLED RECORDS ONLY</span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">LIVE GMAIL: NOT_CONNECTED · LIVE DRIVE: NOT_CONNECTED · EMAIL SEND: NOT_CONNECTED</span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        BOTS READ CURATED PROJECT-KNOWLEDGE RECORDS FROM GMAIL/DRIVE — NEVER A RAW INBOX, DRIVE FILES,
        PERSONAL MAIL, OR PHONE/SMS MATERIAL. {INTAKE_AUDIT.workerSpawn.toUpperCase()}. {INTAKE_AUDIT.email.toUpperCase()}.
      </p>
      <button type="button" onClick={run} className="min-h-[44px] rounded border border-[#00B7FF]/60 px-3 font-mono text-[10px] text-white">
        RUN INTAKE — SPAWN PAGE-OPEN WORKERS
      </button>
      {msg && <p className="font-mono text-[10px] text-white">{msg}</p>}
      <div className="space-y-1.5">
        {candidates.slice(0, 8).map((c) => (
          <p key={c.recordId} className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
            {c.source.toUpperCase()} · {c.kind} · [{c.lane}] {c.title} → {c.principal} ({c.role})
            {c.eligible ? '' : ` · REFUSED: ${c.refusal}`}
          </p>
        ))}
        {candidates.length === 0 && <p className="font-mono text-[9px] text-[#B8B8B8]">NO CURRENT DISTILLED GMAIL/DRIVE RECORDS.</p>}
      </div>
      {runs.slice(0, 3).map((r) => (
        <p key={r.id} className="font-mono text-[9px] text-[#B8B8B8]">RUN {r.at} · CONSIDERED {r.considered} · TASKS {r.spawnedTaskIds.length} · RESEARCH {r.researchIds.length} · SKIPPED {r.skipped.length}</p>
      ))}
      <div className="grid gap-2 md:grid-cols-3">
        <input value={to} onChange={(e) => setTo(e.target.value)} aria-label="Email draft recipient" placeholder="Email draft recipient" className="min-h-[44px] rounded border border-white/20 bg-[#050505] px-3 font-mono text-[11px] text-white" />
        <input value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject" placeholder="Subject" className="min-h-[44px] rounded border border-white/20 bg-[#050505] px-3 font-mono text-[11px] text-white" />
        <input value={body} onChange={(e) => setBody(e.target.value)} aria-label="Body (no secrets, no personal mail)" placeholder="Body (no secrets, no personal mail)" className="min-h-[44px] rounded border border-white/20 bg-[#050505] px-3 font-mono text-[11px] text-white" />
      </div>
      <button type="button" onClick={draft} className="min-h-[44px] rounded border border-white/30 px-3 font-mono text-[10px] text-white">CREATE EMAIL DRAFT — NOT SENT</button>
      {drafts.slice(0, 5).map((d) => (
        <div key={d.id} className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[9px] text-[#B8B8B8]">DRAFT {d.subject} → {d.to} · {d.state} · PROVIDER {d.provider}</span>
          {d.state === 'DRAFT' && <>
            <button type="button" onClick={() => { decideEmailDraft(d.id, true); setDrafts(loadEmailDrafts()); }} className="min-h-[44px] rounded border border-white/30 px-2 font-mono text-[9px] text-white">OWNER APPROVE — STILL NOT SENT</button>
            <button type="button" onClick={() => { decideEmailDraft(d.id, false); setDrafts(loadEmailDrafts()); }} className="min-h-[44px] rounded border border-white/30 px-2 font-mono text-[9px] text-white">REJECT</button>
          </>}
        </div>
      ))}
    </div>
  );
}
