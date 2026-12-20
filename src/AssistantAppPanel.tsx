/* STAR App (owner Dec 19): an assistant app inside MTI6, in the
 * pinned strip + Settings — sessions like a real assistant app,
 * big one-tap controls, voice in/out where the browser supports
 * it. Replies: real STAR gateway when configured, else STAR's
 * local brain — labelled either way, never faked. Sessions stay
 * on this device. Prepare-only: CAN_EXECUTE=false, no accounts,
 * no credentials, no money movement from chat. */
import { useEffect, useRef, useState } from 'react';
import { Mic, Plus, Send, Trash2, Volume2, X } from 'lucide-react';
import {
  ASSISTANT_QUICK_ACTIONS, loadAssistant, newSession, saveAssistant, titleFrom,
  type AssistantSession, type AssistantStore,
} from './assistant-app';
import { fetchStarStatus, starChat } from './star-client';
import { speakAs } from './voice-profiles';
import { voiceInputSupported } from './star-assist';

const btn = 'flex min-h-[56px] items-center justify-center gap-2 rounded-xl border px-4 text-base font-bold';

export function AssistantAppPanel({ onClose, onDesign, embedded = false }: {
  onClose?: () => void; onDesign?: () => void; embedded?: boolean;
}) {
  const [store, setStore] = useState<AssistantStore>(() => {
    const s = loadAssistant();
    if (!s.sessions.length) { const first = newSession(); return { sessions: [first], activeId: first.id }; }
    return s;
  });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [speakReplies, setSpeakReplies] = useState(false);
  const [listening, setListening] = useState(false);
  const [showChats, setShowChats] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const active: AssistantSession = store.sessions.find((s) => s.id === store.activeId) ?? store.sessions[0];

  useEffect(() => { saveAssistant(store); }, [store]);
  useEffect(() => { fetchStarStatus().then((s) => setConfigured(s.configured)).catch(() => setConfigured(false)); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [active?.messages.length, busy]);

  const patchActive = (fn: (s: AssistantSession) => AssistantSession) =>
    setStore((prev) => ({ ...prev, sessions: prev.sessions.map((s) => (s.id === prev.activeId ? fn(s) : s)) }));

  async function send(textRaw: string) {
    const text = textRaw.trim();
    if (!text || busy || !active) return;
    setInput(''); setBusy(true);
    const history = [...active.messages, { role: 'user' as const, content: text, at: Date.now() }];
    patchActive((s) => ({ ...s, title: s.messages.length ? s.title : titleFrom(text), updatedAt: Date.now(), messages: history }));
    let reply = ''; let source: 'gateway' | 'local' | 'error' = 'local';
    try {
      const r = await starChat(history.slice(-20).map((m) => ({ role: m.role, content: m.content })));
      reply = r.reply; source = 'gateway';
    } catch {
      try {
        const { answerLocally } = await import('./star-local');
        reply = answerLocally(text) ?? 'STAR here. My live brain is not connected right now, and my local records do not cover that yet — ask me about your bots, the paper race, earning, or design, or tap a quick action below.';
        source = 'local';
      } catch {
        reply = 'STAR could not answer just now — nothing was sent anywhere else. Try again in a moment.';
        source = 'error';
      }
    }
    patchActive((s) => ({ ...s, updatedAt: Date.now(), messages: [...s.messages, { role: 'assistant', content: reply, source, at: Date.now() }] }));
    setBusy(false);
    if (speakReplies) speakAs('STAR', reply);
  }

  const listen = () => {
    const w = window as unknown as { SpeechRecognition?: new () => { lang: string; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void } };
    const Ctor = w.SpeechRecognition ?? (window as unknown as { webkitSpeechRecognition?: typeof w.SpeechRecognition }).webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor(); rec.lang = 'en-US'; setListening(true);
    rec.onresult = (e) => { const t = e.results[0]?.[0]?.transcript ?? ''; if (t) void send(t); };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const shell = embedded ? 'rounded-2xl border p-3' : 'fixed z-50 flex flex-col overflow-hidden rounded-2xl border shadow-2xl';
  return (
    <div role="dialog" aria-label="STAR App — your assistant inside MTI6" className={shell}
      style={{
        ...(embedded ? {} : { left: 8, right: 8, bottom: 8, top: 64 }),
        background: 'var(--mti6-design-assistant-bg, #0A0A0A)', color: 'var(--mti6-text, #fff)',
        borderColor: 'var(--mti6-design-assistant-accent, #8B5CFF)',
      }}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xl font-extrabold">★ STAR App</h2>
        <span className="font-mono text-xs" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>
          {configured === null ? 'CHECKING STAR BRAIN…' : configured ? 'STAR BRAIN CONNECTED' : 'LOCAL BRAIN — live provider NOT_CONNECTED'} · prepare-only · CAN_EXECUTE=false
        </span>
        <span className="ml-auto flex flex-wrap gap-2">
          <button type="button" className={`${btn} border-white/25`} aria-expanded={showChats} onClick={() => setShowChats(!showChats)}>💬 Chats ({store.sessions.length})</button>
          <button type="button" className={btn} style={{ borderColor: 'var(--mti6-design-assistant-accent, #8B5CFF)' }}
            onClick={() => { const s = newSession(); setStore((p) => ({ sessions: [s, ...p.sessions], activeId: s.id })); setShowChats(false); }}>
            <Plus className="h-5 w-5" /> New chat
          </button>
          {onClose && <button type="button" onClick={onClose} aria-label="Close STAR App" className={`${btn} border-white/25`}><X className="h-5 w-5" /> Close</button>}
        </span>
      </div>

      {showChats && (
        <div className="mt-2 grid gap-2" role="list" aria-label="Your chats on this device" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))' }}>
          {store.sessions.map((s) => (
            <div key={s.id} className="flex gap-2">
              <button type="button" aria-pressed={s.id === active?.id}
                onClick={() => { setStore((p) => ({ ...p, activeId: s.id })); setShowChats(false); }}
                className={`${btn} flex-1 justify-start text-left`} style={{ borderColor: s.id === active?.id ? 'var(--mti6-design-assistant-accent, #8B5CFF)' : 'rgba(255,255,255,.25)' }}>
                {s.title}
              </button>
              <button type="button" aria-label={`Delete chat ${s.title}`} className={`${btn} border-white/25 px-3`}
                onClick={() => setStore((p) => {
                  const sessions = p.sessions.filter((x) => x.id !== s.id);
                  if (!sessions.length) { const f = newSession(); return { sessions: [f], activeId: f.id }; }
                  return { sessions, activeId: p.activeId === s.id ? sessions[0].id : p.activeId };
                })}>
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex-1 overflow-y-auto pr-1" style={{ minHeight: embedded ? 240 : undefined }} aria-live="polite" aria-label="Conversation with STAR">
        {active && active.messages.length === 0 && (
          <div className="p-4 text-center">
            <p className="text-2xl font-extrabold">★ How can I assist you?</p>
            <p className="mt-1 text-base" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>Talk, type, or tap — I run your platform with you, paper money now, you approve anything real.</p>
          </div>
        )}
        {active?.messages.map((m, i) => (
          <div key={i} className={`mt-2 flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className="max-w-[88%] rounded-2xl border border-white/10 px-4 py-3 text-base leading-relaxed"
              style={{ background: m.role === 'user' ? 'var(--mti6-design-assistant-user, #0b2a3a)' : 'var(--mti6-design-assistant-bubble, #17112b)' }}>
              <span className="mb-1 block font-mono text-[11px] font-bold tracking-widest">
                {m.role === 'user' ? 'YOU' : `★ STAR${m.source === 'local' ? ' · LOCAL BRAIN' : m.source === 'error' ? ' · COULD NOT ANSWER' : ''}`}
              </span>
              {m.content}
              {m.role === 'assistant' && (
                <button type="button" aria-label="Read this reply aloud" onClick={() => speakAs('STAR', m.content)}
                  className="mt-2 flex min-h-[44px] items-center gap-2 rounded-lg border border-white/25 px-3 text-sm font-bold">
                  <Volume2 className="h-4 w-4" /> Hear it
                </button>
              )}
            </div>
          </div>
        ))}
        {busy && <p role="status" className="mt-3 text-base font-bold">★ STAR is thinking…</p>}
        <div ref={endRef} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quick actions">
        {ASSISTANT_QUICK_ACTIONS.map((a) => (
          <button key={a.id} type="button" className={`${btn} border-white/25`}
            onClick={() => (a.id === 'design' && onDesign ? onDesign() : void send(a.prompt))}>
            {a.label}
          </button>
        ))}
        <button type="button" aria-pressed={speakReplies} onClick={() => setSpeakReplies(!speakReplies)}
          className={btn} style={{ borderColor: 'var(--mti6-design-assistant-accent, #8B5CFF)', background: speakReplies ? 'rgba(139,92,255,.25)' : 'transparent' }}>
          <Volume2 className="h-5 w-5" /> STAR speaks replies {speakReplies ? 'ON' : 'OFF'}
        </button>
      </div>

      <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); void send(input); }}>
        <label className="sr-only" htmlFor="star-app-input">Message STAR</label>
        <input id="star-app-input" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Message STAR…" autoComplete="off"
          className="min-h-[64px] flex-1 rounded-xl border border-white/25 px-4 text-lg"
          style={{ background: 'var(--mti6-design-input, #000)', color: 'var(--mti6-text, #fff)' }} />
        {typeof window !== 'undefined' && voiceInputSupported(window) && (
          <button type="button" onClick={listen} aria-label="Talk to STAR" aria-pressed={listening}
            className={btn} style={{ minHeight: 64, borderColor: 'var(--mti6-design-assistant-accent, #8B5CFF)' }}>
            <Mic className="h-6 w-6" /> {listening ? 'Listening…' : 'Talk'}
          </button>
        )}
        <button type="submit" disabled={busy || !input.trim()} aria-label="Send message to STAR"
          className={`${btn} disabled:opacity-50`} style={{ minHeight: 64, borderColor: 'var(--mti6-design-assistant-accent, #8B5CFF)', background: 'rgba(139,92,255,.25)' }}>
          <Send className="h-6 w-6" /> Send
        </button>
      </form>
      <p className="mt-2 text-sm" style={{ color: 'var(--mti6-muted, #B8B8B8)' }}>
        Chats save on this device only. STAR prepares and reports — you approve and sign anything real. Never type a password, seed phrase, or card number here.
      </p>
    </div>
  );
}
