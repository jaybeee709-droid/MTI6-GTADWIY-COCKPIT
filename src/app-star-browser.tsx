// Chat-area Browser surface (Daniel, 2026-12-08 08:38 EST) —
// Stage 0 shadow/observe inside the STAR chat panel:
// propose a browser read → Daniel approves or denies → the
// Browser Manager gate records WOULD_ALLOW / WOULD_DENY with
// execution withheld. No live fetch runs from here, no
// excerpt exists in shadow, and none is fabricated. Stage
// 1/2 (navigate/click/type, sign-in, forms) remain refused.
// Appearance only: this card changes how the verdict looks,
// never what it is or what authority it carries.
import { useState } from 'react';
import { Ban, Check, Eye, Globe, ShieldCheck } from 'lucide-react';
import {
  browserChatCounters,
  createBrowserReadProposal,
  decideBrowserReadProposal,
  getBrowserChatSession,
  getBrowserFetchClassState,
  recordBrowserChatDecision,
  BROWSER_FETCH_RATE_LIMITS,
  type BrowserReadDecision,
  type BrowserReadProposal,
} from './workforce/browser-chat-surface';

const DEFAULT_URL =
  'https://github.com/jaybeee709-droid/MTI6-GTADWIY-COCKPIT/tree/development/src';

function verdictStyle(decision: BrowserReadDecision): string {
  if (decision.verdict === 'WOULD_ALLOW') return 'border-[#00B7FF]/60 bg-[#00B7FF]/10 text-[#00B7FF]';
  if (decision.verdict === 'WOULD_DENY') return 'border-[#FFB020]/60 bg-[#FFB020]/10 text-[#FFB020]';
  return 'border-white/25 bg-white/5 text-[#B8B8B8]';
}

function verdictLabel(decision: BrowserReadDecision): string {
  if (decision.verdict) return decision.verdict;
  return 'DENIED BY YOU';
}

export function StarBrowserSurface() {
  const [url, setUrl] = useState(DEFAULT_URL);
  const [question, setQuestion] = useState('');
  const [proposal, setProposal] = useState<BrowserReadProposal | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<BrowserReadDecision[]>(
    () => getBrowserChatSession().history,
  );
  const classState = getBrowserFetchClassState();

  const propose = () => {
    const { proposal: next, error: err } = createBrowserReadProposal({ url, question });
    setError(err);
    setProposal(next);
  };

  const decide = (ownerDecision: 'APPROVE' | 'DENY') => {
    if (!proposal) return;
    const session = getBrowserChatSession();
    const decision = decideBrowserReadProposal(
      proposal,
      ownerDecision,
      session.ports,
      browserChatCounters(session, proposal.url),
    );
    recordBrowserChatDecision(session, decision);
    setHistory(session.history);
    setProposal(null);
    setError(null);
  };

  return (
    <section
      aria-label="Browser read, Stage 0 shadow"
      className="mt-2 rounded-xl border border-[#00B7FF]/30 bg-gradient-to-b from-[#00B7FF]/[0.07] to-transparent p-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 font-semibold text-white">
          <Globe className="h-3.5 w-3.5 text-[#00B7FF]" /> Browser Read
        </span>
        <span className="flex items-center gap-1 rounded-full border border-[#FFB020]/50 bg-[#FFB020]/10 px-2 py-0.5 font-mono text-[9px] font-bold text-[#FFB020]">
          <Eye className="h-3 w-3" /> {classState.status}
        </span>
        <span className="font-mono text-[9px] text-[#B8B8B8]">execution withheld</span>
      </div>
      <p className="mt-1.5 leading-relaxed text-[#B8B8B8]">
        STAR proposes a governed read; you approve; the gate records the
        shadow verdict. No live fetch runs yet, so there is no excerpt —
        live fetch needs its own ruling. Allowlist: this repo,
        development only.
      </p>

      {!proposal && (
        <div className="mt-2 space-y-2">
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="URL to read…"
            aria-label="Browser read URL"
            inputMode="url"
            className="h-9 w-full min-w-0 rounded-lg border border-white/15 bg-[#050505] px-2.5 font-mono text-[11px] text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#00B7FF]"
          />
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Question this read must answer…"
            aria-label="Question the browser read must answer"
            className="h-9 w-full min-w-0 rounded-lg border border-white/15 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#00B7FF]"
          />
          {error && <p className="text-[#FFB020]">{error}</p>}
          <button
            type="button"
            onClick={propose}
            className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#00B7FF]/50 bg-[#00B7FF]/10 font-mono text-[11px] font-bold text-[#00B7FF] transition hover:bg-[#00B7FF]/20"
          >
            <ShieldCheck className="h-3.5 w-3.5" /> PROPOSE BROWSER READ
          </button>
        </div>
      )}

      {proposal && (
        <div className="mt-2 rounded-lg border border-[#8B5CFF]/50 bg-[#8B5CFF]/[0.08] p-2.5">
          <div className="font-mono text-[9px] text-[#B8B8B8]">
            PROPOSAL · STAR proposes, you decide
          </div>
          <div className="mt-1 break-all font-mono text-[11px] text-white">{proposal.url}</div>
          <div className="mt-1 text-white">“{proposal.question}”</div>
          <div
            className={`mt-2 inline-block rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold ${
              proposal.allowlistPreview.ok
                ? 'border-[#00B7FF]/50 bg-[#00B7FF]/10 text-[#00B7FF]'
                : 'border-[#FFB020]/50 bg-[#FFB020]/10 text-[#FFB020]'
            }`}
          >
            {proposal.allowlistPreview.ok
              ? 'ALLOWLIST PREVIEW: IN SCOPE'
              : `ALLOWLIST PREVIEW: ${proposal.allowlistPreview.code ?? 'REFUSED'}`}
          </div>
          <p className="mt-1 text-[#B8B8B8]">
            {proposal.allowlistPreview.reason} Preview only — the binding
            gate runs after your approval, in shadow.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => decide('APPROVE')}
              className="flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#00B7FF] font-mono text-[11px] font-bold text-black transition hover:opacity-90"
            >
              <Check className="h-3.5 w-3.5" /> APPROVE (SHADOW)
            </button>
            <button
              type="button"
              onClick={() => decide('DENY')}
              className="flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/25 font-mono text-[11px] font-bold text-[#B8B8B8] transition hover:text-white"
            >
              <Ban className="h-3.5 w-3.5" /> DENY
            </button>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div className="mt-2 space-y-2 border-t border-white/10 pt-2">
          {history.slice(0, 3).map((d) => (
            <article
              key={`${d.proposalId}-${d.decidedAt}`}
              className="rounded-lg border border-white/10 bg-[#0A0A0A] p-2.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold ${verdictStyle(d)}`}
                >
                  {verdictLabel(d)}
                </span>
                {d.refusalCode && (
                  <span className="font-mono text-[9px] text-[#FFB020]">{d.refusalCode}</span>
                )}
                <span className="font-mono text-[9px] text-[#B8B8B8]">
                  {d.execution === 'WITHHELD_SHADOW'
                    ? 'execution withheld'
                    : d.execution === 'NOT_REQUESTED'
                      ? 'gate not run'
                      : d.execution}
                </span>
              </div>
              <div className="mt-1 break-all font-mono text-[10px] text-[#B8B8B8]">{d.url}</div>
              <p className="mt-1 leading-relaxed text-white">{d.reason}</p>
              <div className="mt-1.5 rounded-md border border-dashed border-white/20 px-2 py-1.5 text-[#B8B8B8]">
                Excerpt: none —{' '}
                {d.excerptState === 'NONE_OWNER_DENIED'
                  ? 'you denied the proposal; nothing was fetched.'
                  : 'execution withheld in shadow; no live fetch ran.'}
              </div>
              <p className="mt-1.5 break-all font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                audit BROWSER_FETCH recorded (in-page hash chain)
                {d.missionWorkId ? ` · mission ${d.missionWorkId}` : ''}
                {d.subtaskWorkId ? ` · subtask ${d.subtaskWorkId}` : ''}
                {` · ledger: ${d.ledgerDurability}`}
              </p>
            </article>
          ))}
        </div>
      )}

      <p className="mt-2 font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
        limits {BROWSER_FETCH_RATE_LIMITS.perMissionPerHour}/mission/hr ·{' '}
        {BROWSER_FETCH_RATE_LIMITS.perActorPerDay}/actor/day ·{' '}
        {BROWSER_FETCH_RATE_LIMITS.perHostPerHour}/host/hr · counters ESTIMATE,
        not measured · navigate/click/type, sign-in, forms refused
      </p>
    </section>
  );
}
