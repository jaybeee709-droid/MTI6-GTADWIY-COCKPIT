/* Universal Search Phase 2 — BOT RESEARCH panel.
 * Separate workflow from MANUAL SEARCH (top bar, Phase 1): origin
 * label on every record, legitimate access only, Browser Manager
 * Stage 0 shadow gate per source after Daniel approves. No live
 * fetch, no excerpt, no .onion, no auth/CAPTCHA bypass. */
import { useState } from 'react';
import { SPACE_BG } from '../space-bg';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import {
  addResearchSource,
  createBotResearchRequest,
  evaluateResearchSourceShadow,
  loadBotResearch,
  saveBotResearch,
  summarizeResearch,
  type BotResearchRequest,
} from '../bot-research';

export function BotResearchSection() {
  const [requests, setRequests] = useState<BotResearchRequest[]>(loadBotResearch);
  const [question, setQuestion] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [principal, setPrincipal] = useState<string>(TRIBE_PRINCIPALS[0]?.displayName ?? '');
  const [msg, setMsg] = useState<string | null>(null);

  const persist = (next: BotResearchRequest[]) => setRequests(saveBotResearch(next));

  const create = () => {
    const { request, error } = createBotResearchRequest({
      question,
      requestedBy: 'owner',
      assignedPrincipal: principal || null,
      sourceUrls: sourceUrl.trim() ? [sourceUrl.trim()] : [],
    });
    if (!request) { setMsg(error); return; }
    persist([request, ...requests]);
    setQuestion('');
    setSourceUrl('');
    setMsg(request.state === 'REFUSED'
      ? `ORIGIN: BOT RESEARCH — ${request.refusalReason}`
      : `ORIGIN: BOT RESEARCH — request ${request.id} ${request.state}. Sources need your approval before the shadow gate runs.`);
  };

  const addSource = (id: string) => {
    if (!sourceUrl.trim()) { setMsg('Type a source URL first.'); return; }
    persist(requests.map((r) => {
      if (r.id !== id) return r;
      const copy = { ...r, sources: [...r.sources] };
      const { error } = addResearchSource(copy, sourceUrl.trim(), 'owner');
      if (error) setMsg(error);
      return copy;
    }));
    setSourceUrl('');
  };

  const approveSource = (id: string, url: string) => {
    persist(requests.map((r) => {
      if (r.id !== id) return r;
      const copy = { ...r, sources: [...r.sources] };
      const { error } = evaluateResearchSourceShadow(copy, url, true);
      if (error) setMsg(error);
      else setMsg(`ORIGIN: BOT RESEARCH — shadow gate recorded for ${url}. Execution withheld; no live fetch ran.`);
      return copy;
    }));
  };

  return (
    <div className="rounded-xl border border-[#8B5CFF]/40 p-4 space-y-3" style={SPACE_BG}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-[#8B5CFF]">UNIVERSAL SEARCH PHASE 2 — BOT RESEARCH</span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">ORIGIN: BOT RESEARCH · SHADOW/OBSERVE · LIVE FETCH: NOT AUTHORIZED</span>
      </div>
      <p className="font-mono text-[10px] leading-relaxed text-[#B8B8B8]">
        MANUAL SEARCH (TOP BAR) AND BOT RESEARCH ARE SEPARATE WORKFLOWS — ONE NEVER SILENTLY
        BECOMES THE OTHER. TYPE <span className="text-white">bot: your question</span> IN THE TOP BAR OR
        PLAN IT HERE. LEGITIMATE ACCESS ONLY: NO AUTH/CAPTCHA BYPASS, NO SIGN-IN, NO FORMS, NO
        .ONION (PHASE 4). EACH SOURCE RUNS THE BROWSER MANAGER 7-STEP SHADOW GATE ONLY AFTER YOU
        APPROVE IT; VERDICTS RECORD WOULD_ALLOW / WOULD_DENY WITH EXECUTION WITHHELD AND NO
        EXCERPT. ANSWERS STAY UNKNOWN UNTIL YOU RULE LIVE FETCH.
      </p>
      <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto_auto]">
        <input value={question} onChange={(e) => setQuestion(e.target.value)}
          aria-label="Research question (origin: BOT RESEARCH)" placeholder="Research question (origin: BOT RESEARCH)"
          className="min-h-[44px] rounded border border-white/20 bg-[#050505] px-3 font-mono text-[11px] text-white" />
        <input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)}
          aria-label="Source URL (https, provenance recorded)" placeholder="Source URL (https, provenance recorded)"
          className="min-h-[44px] rounded border border-white/20 bg-[#050505] px-3 font-mono text-[11px] text-white" />
        <select aria-label="Research principal" value={principal} onChange={(e) => setPrincipal(e.target.value)}
          className="min-h-[44px] rounded border border-white/20 bg-[#050505] px-2 font-mono text-[11px] text-white">
          {TRIBE_PRINCIPALS.map((p) => <option key={p.id} value={p.displayName}>{p.displayName} · Research</option>)}
        </select>
        <button type="button" onClick={create}
          className="min-h-[44px] rounded border border-[#8B5CFF]/60 px-3 font-mono text-[10px] text-white">
          PLAN BOT RESEARCH
        </button>
      </div>
      {msg && <p className="font-mono text-[10px] text-white">{msg}</p>}
      <div className="space-y-2">
        {requests.slice(0, 6).map((r) => {
          const summary = summarizeResearch(r);
          return (
            <div key={r.id} className="rounded border border-white/10 bg-[#050505] px-3 py-2 space-y-1.5">
              <p className="font-mono text-[11px] text-white">{r.question}</p>
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                ORIGIN: BOT RESEARCH · {r.id} · {r.state} · ASSIGNED {r.assignedPrincipal ?? 'UNASSIGNED'} ({r.role} role)
                {r.refusalReason ? ` · ${r.refusalReason}` : ''}
              </p>
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                PLAN: {r.plan.map((s) => `${s.step} [${s.state}]`).join(' → ')}
              </p>
              {r.sources.map((s) => (
                <div key={s.url + s.addedAt} className="flex flex-wrap items-center gap-2">
                  <span className="min-w-0 break-all font-mono text-[9px] text-[#B8B8B8]">
                    SOURCE {s.url} · {s.sourceClass} · UNVERIFIED · ADDED BY {s.addedBy} {s.addedAt}
                    {s.duplicateOf ? ' · DUPLICATE — NOT INDEPENDENT CONFIRMATION' : ''}
                    {' · GATE '}{s.gate.verdict ?? 'NOT_EVALUATED'} · {s.gate.execution}
                    {s.gate.refusalCode ? ` · ${s.gate.refusalCode}` : ''}
                  </span>
                  {!s.gate.verdict && r.state !== 'REFUSED' && (
                    <button type="button" onClick={() => approveSource(r.id, s.url)}
                      className="min-h-[44px] rounded border border-white/20 px-2 font-mono text-[9px] text-white">
                      APPROVE (SHADOW)
                    </button>
                  )}
                </div>
              ))}
              {r.state !== 'REFUSED' && (
                <button type="button" onClick={() => addSource(r.id)}
                  className="min-h-[44px] rounded border border-white/20 px-2 font-mono text-[9px] text-white">
                  ADD SOURCE URL ABOVE
                </button>
              )}
              <p className="font-mono text-[9px] leading-relaxed text-[#B8B8B8]">
                STAR SUMMARY — ANSWER: {summary.answer} · FRESHNESS: {summary.freshness}
                {' · UNKNOWNS: '}{summary.unknowns.join(' ')}
                {summary.rejected.length ? ` · REJECTED: ${summary.rejected.join(' ')}` : ''}
              </p>
            </div>
          );
        })}
        {requests.length === 0 && (
          <p className="font-mono text-[10px] text-[#B8B8B8]">NO BOT RESEARCH REQUESTS RECORDED. MANUAL SEARCH RESULTS NEVER APPEAR HERE.</p>
        )}
      </div>
    </div>
  );
}
