// Split from src/App.tsx (v265) — move-only refactor, no behaviour change.
// The public API is unchanged: see src/App.tsx (barrel).
import { useEffect, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import { useStarAvatar } from './star-avatar-data';
import { type AppState } from './app-core';
import { StarBrowserSurface } from './app-star-browser';
import { isVerifiedActiveAlert, loadAngelStore } from './angel-security';
import { loadOrbLayout, miniOrbItems, miniOrbPositions, nextOrbLayout, saveOrbLayout, ORB_LAYOUTS, type MiniOrbItem, type OrbLayout } from './orb-mini-orbs';
import type { WorldId } from './app-types';
import { listenOnce, type ListenHandle } from './listen-once';
import { speakAs } from './voice-profiles';

export function StarOrb({ app }: { app: AppState }) {
  const starAvatar = useStarAvatar();
  const { activeWorld, executionMode, sendStar, setActiveWorld, setStarCorrection, setStarFeedbackFor, setStarInput, setStarOrbOpen, starBusy, starConfigured, starCorrection, starFeedbackFor, starInput, starLastReply, starModel, starOrbOpen, starThread, submitStarCorrection } = app;
  // Floating states (Daniel spec): purple idle, electric blue
  // listening/talking (open or busy), red ONLY a verified active
  // alert (canonical isVerifiedActiveAlert: ACTIVE + CONFIRMED
  // history + recorded evidence),
  // amber for CONFIRMED-but-not-active.
  const alerts = loadAngelStore().alerts;
  const urgent = alerts.some((a) => isVerifiedActiveAlert(a));
  const confirmed = !urgent && alerts.some((a) => a.state === 'CONFIRMED');
  const orbState = urgent ? 'urgent' : confirmed ? 'confirmed' : starBusy || starOrbOpen ? 'active' : 'idle';
  const orbColor = orbState === 'urgent' ? '#FF3B30' : orbState === 'confirmed' ? '#FFB020' : orbState === 'active' ? '#00B7FF' : '#8B5CFF';
  const [miniOpen, setMiniOpen] = useState(false);
  const [orbLayout, setOrbLayout] = useState<OrbLayout>(() => loadOrbLayout());
  const orbRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const orbWasOpen = useRef(false);
  useEffect(() => {
    if (!starOrbOpen) {
      if (orbWasOpen.current) { orbWasOpen.current = false; orbRef.current?.focus(); }
      return;
    }
    orbWasOpen.current = true;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setStarOrbOpen(false); setMiniOpen(false); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [starOrbOpen, setStarOrbOpen]);
  const miniRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!miniOpen) return;
    miniRef.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMiniOpen(false); orbRef.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [miniOpen]);
  // STAR button talk (owner Dec 26): hit Talk, just talk, STAR
  // responds out loud. Mic opens only from Daniel's tap.
  const [starListening, setStarListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const listenHandle = useRef<ListenHandle | null>(null);
  const speakNextReply = useRef(false);
  const spokenCount = useRef(0);
  useEffect(() => {
    if (!speakNextReply.current) return;
    const last = [...starThread].reverse().find((m) => m.role === 'assistant');
    if (last && starThread.length > spokenCount.current) {
      speakNextReply.current = false;
      spokenCount.current = starThread.length;
      speakAs('STAR', last.content.slice(0, 600));
    }
  }, [starThread]);
  const talkToStar = () => {
    setStarOrbOpen(true);
    if (starListening) { listenHandle.current?.stop(); setStarListening(false); return; }
    setVoiceNote('🎤 Listening… just talk, STAR responds.');
    setStarListening(true);
    listenHandle.current = listenOnce({
      onInterim: (t) => setStarInput(t),
      onFinal: (t) => {
        setStarListening(false);
        if (!t) { setVoiceNote('Did not catch that — tap 🎤 and try again.'); return; }
        setStarInput(t);
        speakNextReply.current = true;
        spokenCount.current = starThread.length;
        setVoiceNote('');
        sendStar(t);
      },
      onError: (e) => {
        setStarListening(false);
        setVoiceNote(e === 'DENIED' ? 'Mic blocked — allow the mic, or type.'
          : e === 'UNSUPPORTED' ? 'No mic listening here — type to STAR.'
          : 'Did not catch that — tap 🎤 and try again.');
      },
    });
    if (!listenHandle.current) setStarListening(false);
  };
  const miniItems = miniOrbItems({ activeWorld, alertState: urgent ? 'ACTIVE' : confirmed ? 'CONFIRMED' : 'NONE', starBusy, starOpen: starOrbOpen });
  const miniPos = miniOrbPositions(orbLayout, miniItems.length);
  const runMini = (item: MiniOrbItem) => {
    setMiniOpen(false);
    if (item.id === 'collapse') return;
    if (item.id === 'chat') { setStarOrbOpen((v) => !v); return; }
    if (item.id === 'voice') { talkToStar(); return; }
    if (item.world) { setActiveWorld(item.world as WorldId); return; }
    if (item.prompt) { setStarOrbOpen(true); sendStar(item.prompt); }
  };
  return (
    <>
      {/* Persistent Lower-Right STAR Orb */}
      {(starOrbOpen || miniOpen) && <div aria-hidden className="fixed inset-0 z-[69] bg-black/65 backdrop-blur-[6px]" onClick={() => { setStarOrbOpen(false); setMiniOpen(false); }} />}
      <div data-star-orb="preserved-above-sheets" className="mti6-star-orb fixed z-[70] flex flex-col items-end gap-2" style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom))', right: 'calc(1.25rem + env(safe-area-inset-right))' }}>
        {starOrbOpen && (
          <div id="mti6-star-panel" role="dialog" aria-modal="true" aria-label="STAR quick chat" className="mti6-star-panel max-h-[calc(100dvh-7rem)] w-[min(560px,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border border-[#00B7FF]/40 bg-[#101010] p-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
              <span className="font-semibold text-[#00B7FF] flex items-center gap-1.5">
                {/* STAR's face is the owner's designated portrait
                    (2026-11-16 rulings). Expression mirrors real UI
                    state only: thinking while a reply is in flight,
                    smile while the panel is open and idle — never
                    faked timing (Embodiment Build 1 honesty bound). */}
                {starAvatar ? (
                  <img
                    src={starBusy ? starAvatar.expressions.thinking : starAvatar.expressions.smile}
                    alt="STAR"
                    decoding="async"
                    className="h-8 w-8 rounded-full border border-[#8B5CFF]/60 object-cover"
                  />
                ) : (
                  <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full border border-[#8B5CFF]/60 bg-[#8B5CFF]/20 text-[#8B5CFF]">★</span>
                )}{' '}
                STAR Core Assistant · QUICK CHAT
              </span>
              <button onClick={() => setStarOrbOpen(false)} aria-label="Close STAR quick chat" className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#B8B8B8] hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-[#B8B8B8]">
              Active World: <strong className="text-white">{activeWorld}</strong> · Mode:{' '}
              <strong className="text-[#8B5CFF]">{executionMode}</strong>.{' '}
              {starConfigured === null
                ? 'STAR — checking the gateway… Execution disabled by design.'
                : starConfigured
                  ? `STAR — CONNECTED · ${starModel ?? 'model unknown'} · via the MTI6 gateway. Execution disabled by design.`
                  : 'STAR demo / NOT_CONNECTED — no provider key is configured on the server. Execution disabled by design.'}
            </p>
            <StarBrowserSurface />
            {starThread.length > 0 && (
              <div aria-live="polite" aria-label="STAR conversation" className="mt-2 max-h-64 space-y-2 overflow-y-auto border-t border-white/10 pt-2 pr-1">
                {starThread.map((m, i) => (
                  <div
                    key={i}
                    className={`rounded-lg px-2.5 py-2 leading-relaxed ${
                      m.role === 'user'
                        ? 'ml-5 border border-[#00B7FF]/40 bg-[#00B7FF]/10'
                        : m.kind === 'error'
                          ? 'mr-5 border border-[#FFB020]/50 bg-[#FFB020]/10'
                          : m.kind === 'demo'
                            ? 'mr-5 border border-white/15 bg-[#151515] text-[#B8B8B8]'
                            : 'mr-5 border border-[#8B5CFF]/40 bg-[#8B5CFF]/10'
                    }`}
                  >
                    <div className="mb-0.5 font-mono text-[10px] text-[#B8B8B8]">
                      {m.role === 'user' ? 'YOU' : 'STAR'}
                      {m.kind === 'demo' ? ' · DEMO' : ''}
                      {m.kind === 'error' ? ' · ERROR' : ''}
                    </div>
                    <div className="whitespace-pre-wrap text-white">{m.content}</div>
                    {/* v247 direction #9 — the owner flags a wrong
                        answer with the correction; an instant lesson
                        + owner alert are recorded at once. */}
                    {m.role === 'assistant' && (
                      <div className="mt-1.5">
                        {starFeedbackFor === i ? (
                          <span className="flex items-center gap-2">
                            <input
                              value={starCorrection}
                              onChange={(e) => setStarCorrection(e.target.value)}
                              placeholder="What is the correct answer?"
                              aria-label="Correct answer for STAR"
                              className="min-h-[44px] min-w-0 flex-1 rounded border border-white/20 bg-[#050505] px-2 text-[11px] text-white outline-none placeholder:text-[#B8B8B8]/70"
                            />
                            <button
                              type="button"
                              onClick={() => submitStarCorrection(i)}
                              className="min-h-[44px] shrink-0 rounded bg-[#8B5CFF] px-2 font-mono text-[10px] font-bold text-[#050505]"
                            >
                              RECORD CORRECTION
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setStarFeedbackFor(null);
                                setStarCorrection('');
                              }}
                              className="min-h-[44px] shrink-0 rounded border border-white/20 px-2 font-mono text-[10px] text-[#B8B8B8]"
                            >
                              Cancel
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setStarFeedbackFor(i);
                              setStarCorrection('');
                            }}
                            className="flex min-h-[44px] items-center font-mono text-[10px] text-[#B8B8B8] underline"
                          >
                            This answer was wrong
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                {starBusy && (
                  <p role="status" className="font-mono text-[10px] text-[#B8B8B8]">STAR IS THINKING…</p>
                )}
              </div>
            )}
            {/* v247 direction #8 — the last reply's measured
                provider + round-trip ms (never invented). */}
            {starLastReply && (
              <p className="mt-2 font-mono text-[10px] text-[#B8B8B8]">
                Last reply: {starLastReply.provider} · {starLastReply.ms} ms
                {starLastReply.provider === 'local' ? ' — local brain is instant' : ''}
              </p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendStar(starInput);
              }}
              className="mt-2 flex items-center gap-2 border-t border-white/10 pt-2"
            >
              <input
                ref={inputRef}
                value={starInput}
                onChange={(e) => setStarInput(e.target.value)}
                placeholder="Ask STAR…"
                aria-label="Message STAR"
                className="min-h-[44px] min-w-0 flex-1 rounded-lg border border-[#8B5CFF]/40 bg-[#050505] px-2.5 text-xs text-white outline-none placeholder:text-[#B8B8B8]/70 focus:border-[#8B5CFF]"
              />
              <button
                type="button"
                onClick={talkToStar}
                aria-label="Talk to STAR — mic"
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg bg-[#00B7FF] text-base text-[#04121f] transition hover:opacity-90"
              >
                {starListening ? '🔴' : '🎤'}
              </button>
              <button
                type="submit"
                disabled={starBusy || starInput.trim().length === 0}
                aria-label="Send to STAR"
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg bg-[#8B5CFF] text-[#050505] transition hover:opacity-90 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
            {voiceNote && <p aria-live="polite" className="mt-2 text-[11px] text-[#00B7FF]">{voiceNote}</p>}
          </div>
        )}

        {miniOpen && (
          <div ref={miniRef} role="menu" aria-label={`STAR mini-orbs ${orbLayout} layout`} className="pointer-events-none absolute bottom-7 right-7">
            {miniItems.map((item, i) => (
              <button key={item.id} type="button" role="menuitem" aria-label={item.label} title={item.label}
                onClick={() => runMini(item)}
                className="pointer-events-auto absolute flex min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 bg-[#101010] px-1 font-mono text-[10px] font-bold text-white shadow-2xl transition hover:scale-110"
                style={{ left: miniPos[i].x, top: miniPos[i].y, borderColor: item.color, boxShadow: `0 0 16px ${item.color}66`, width: orbLayout === 'wheel' ? 60 : 48, height: orbLayout === 'wheel' ? 60 : 48 }}>
                <span aria-hidden className="text-sm leading-none">{item.glyph}</span>
                <span className="max-w-full truncate">{item.label.toUpperCase()}</span>
              </button>
            ))}
            <button type="button" aria-label={`Orb layout ${orbLayout}, tap to change`}
              onClick={() => { const n = nextOrbLayout(orbLayout); setOrbLayout(n); saveOrbLayout(n); }}
              className="pointer-events-auto absolute flex min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#151515] px-2 font-mono text-[10px] font-bold text-white"
              style={{ left: orbLayout === 'dock' ? 0 : -150, top: orbLayout === 'vertical' ? 0 : -150 }}>
              {ORB_LAYOUTS.find((l) => l.id === orbLayout)?.label.toUpperCase()} ⇄
            </button>
          </div>
        )}
        <button
          ref={orbRef}
          onClick={() => { if (starOrbOpen) { setStarOrbOpen(false); setMiniOpen(false); } else setMiniOpen((v) => !v); }}
          aria-label="STAR Orb"
          aria-expanded={starOrbOpen}
          aria-haspopup="dialog"
          aria-controls="mti6-star-panel"
          data-orb-state={orbState}
          title={`STAR mini-orbs (${orbLayout}) — ${orbState}`}
          className="relative flex h-14 w-14 items-center justify-center overflow-visible rounded-full border-2 bg-[#101010] transition hover:scale-105"
          style={{ borderColor: orbColor, boxShadow: `0 0 25px ${orbColor}88` }}
        >
          {starAvatar ? (
            <img src={starAvatar.portrait} alt="STAR" decoding="async" className="h-full w-full rounded-full object-cover" />
          ) : (
            <span aria-hidden className="flex h-full w-full items-center justify-center rounded-full bg-[#8B5CFF]/20 text-xl text-[#8B5CFF]">★</span>
          )}<span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded px-1 font-mono text-[10px] font-bold text-white" style={{ background: orbColor }}>✨ CHAT</span>
        </button>
      </div>
    </>
  );
}
