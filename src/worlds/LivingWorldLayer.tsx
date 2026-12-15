/* Living World layer UI: voice summon, STAR orchestrator
 * visible work, living workspaces, presence, mode layers. */
import React from 'react';
import {
  LIVING_MODES, LIVING_MODE_KEY, REALITY_RULES, derivePresence, loadLivingMode,
  livingWorkspaces, orchestratorPlan, parseSummon,
  type LivingMode, type PresenceState, type WorkStep,
} from '../living-world';
import { loadAssignments } from '../principal-assignments';
import { ThemedWorkspaces, type ShowTarget } from './ThemedWorkspaces';
import { LivingWorld2Panel } from './LivingWorld2Panel';

export interface LivingWorldProps {
  activeLayers: string[];
  focusedLabel: string;
  level: string;
  zoom: number;
  focusLabel: string | null;
  activityLog: string[];
  onOpenTab: (tab: string) => void;
  onTalk: () => void;
  onCollapse: () => void;
  onCinematic: (on: boolean) => void;
  onBubbles: (on: boolean) => void;
  confirmedActiveAlert?: boolean;
}

export const LivingWorldLayer: React.FC<LivingWorldProps> = (props) => {
  const [mode, setMode] = React.useState<LivingMode>(loadLivingMode);
  const [presence, setPresence] = React.useState<PresenceState>('ACTIVE');
  const [voice, setVoice] = React.useState<'idle' | 'listening' | 'unavailable'>('idle');
  const [command, setCommand] = React.useState('');
  const [work, setWork] = React.useState<WorkStep[]>([]);
  const [lastHeard, setLastHeard] = React.useState<string | null>(null);
  const [showTarget, setShowTarget] = React.useState<ShowTarget | null>(null);
  /* Phone: start as a collapsed pill so the globe stays visible;
   * wider screens start expanded. Toggle works at every size. */
  const [collapsed, setCollapsed] = React.useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 639px)').matches);
  const lastActiveRef = React.useRef(Date.now());
  const pillRef = React.useRef<HTMLButtonElement | null>(null);
  const wasExpanded = React.useRef(false);
  React.useEffect(() => {
    if (!collapsed) { wasExpanded.current = true; return; }
    if (wasExpanded.current) { wasExpanded.current = false; pillRef.current?.focus(); }
  }, [collapsed]);

  React.useEffect(() => {
    const tick = () => setPresence(derivePresence({
      hidden: document.hidden, focused: document.hasFocus(),
      idleMs: Date.now() - lastActiveRef.current, online: navigator.onLine,
    }));
    const bump = () => { lastActiveRef.current = Date.now(); tick(); };
    const id = window.setInterval(tick, 5000);
    window.addEventListener('pointerdown', bump);
    window.addEventListener('keydown', bump);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('online', tick);
    window.addEventListener('offline', tick);
    tick();
    return () => {
      window.clearInterval(id);
      window.removeEventListener('pointerdown', bump);
      window.removeEventListener('keydown', bump);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('online', tick);
      window.removeEventListener('offline', tick);
    };
  }, []);

  const applyMode = (m: LivingMode) => {
    setMode(m);
    try { localStorage.setItem(LIVING_MODE_KEY, m); } catch { /* applies anyway */ }
    props.onBubbles(m !== 'minimal');
    props.onCinematic(m === 'immersive');
  };

  const runCommand = (text: string) => {
    if (!text.trim()) return;
    setLastHeard(text.trim());
    const intent = parseSummon(text);
    const plan = orchestratorPlan(intent, loadAssignments());
    if (intent.action === 'show-bot' || intent.action === 'show-workspace') {
      if (mode === 'minimal') applyMode('activity');
      setShowTarget({ workspace: intent.workspace, botName: intent.botName, nonce: Date.now() });
    }
    else if (intent.action === 'open-tab' && intent.tab) props.onOpenTab(intent.tab);
    else if (intent.action === 'talk') props.onTalk();
    else if (intent.action === 'collapse') props.onCollapse();
    else if (intent.action === 'cinematic') applyMode('immersive');
    else if (intent.action === 'mode' && intent.mode) applyMode(intent.mode);
    /* QUEUED stays QUEUED — routing a summon is not completing
     * the work; nothing is marked DONE without real execution. */
    setWork(plan);
    setCommand('');
  };

  const summonVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string; interimResults: boolean; maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null; onend: (() => void) | null; start: () => void;
      };
      webkitSpeechRecognition?: unknown;
    };
    const Ctor = w.SpeechRecognition ?? (w.webkitSpeechRecognition as typeof w.SpeechRecognition | undefined);
    if (!Ctor) { setVoice('unavailable'); return; }
    try {
      const rec = new Ctor();
      rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
      setVoice('listening');
      rec.onresult = (e) => { setVoice('idle'); runCommand(e.results?.[0]?.[0]?.transcript ?? ''); };
      rec.onerror = () => setVoice('idle');
      rec.onend = () => setVoice('idle');
      rec.start();
    } catch { setVoice('unavailable'); }
  };

  const spaces = livingWorkspaces({ ...props, presence });
  if (collapsed) {
    return (
      <button ref={pillRef} type="button" onClick={() => setCollapsed(false)} aria-expanded={false}
        aria-controls="mti6-living-world-panel"
        aria-label="Expand Living World panel"
        className="absolute left-[calc(0.5rem+env(safe-area-inset-left))] z-40 flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#8B5CFF]/60 bg-[#050505]/90 px-3 font-mono text-[10px] font-bold text-white shadow-[0_0_18px_rgba(139,92,255,.35)] backdrop-blur"
        style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}>
        🌍 LIVING WORLD <span aria-hidden>▸</span>
      </button>
    );
  }
  return (
    <section id="mti6-living-world-panel" aria-label="Living World layer"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setCollapsed(true); } }}
      style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
      className="absolute left-[calc(0.5rem+env(safe-area-inset-left))] z-40 max-h-[72dvh] w-[min(330px,84vw)] md:w-[min(440px,54vw)] xl:w-[min(500px,42vw)] overflow-y-auto rounded-2xl border border-[#8B5CFF]/45 bg-[#050505]/90 p-2.5 shadow-[0_0_26px_rgba(139,92,255,.3)] backdrop-blur">
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={() => setCollapsed(true)} aria-expanded={true}
          aria-label="Collapse Living World panel to pill"
          className="flex min-h-[44px] items-center gap-1 font-mono text-[10px] font-bold text-white">
          🌍 LIVING WORLD <span aria-hidden>▾</span>
        </button>
        <span aria-label={`Presence ${presence}`} className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] text-[#d7f3ff]">
          ● {presence}
        </span>
        <span className="ml-auto flex gap-1" role="group" aria-label="Living layer mode">
          {LIVING_MODES.map((m) => (
            <button key={m.id} type="button" aria-pressed={mode === m.id} title={m.note}
              onClick={() => applyMode(m.id)}
              className={`min-h-[44px] rounded-md border px-1.5 font-mono text-[10px] font-bold ${mode === m.id ? 'border-[#8B5CFF] bg-[#8B5CFF]/30 text-white' : 'border-white/20 text-[#B8B8B8]'}`}>
              {m.label}
            </button>
          ))}
        </span>
      </div>
      <form className="mt-2 flex gap-1.5" onSubmit={(e) => { e.preventDefault(); runCommand(command); }}>
        <button type="button" onClick={summonVoice} aria-label="Voice summon STAR"
          className={`flex min-h-[44px] shrink-0 items-center rounded-lg border px-2 font-mono text-[10px] font-bold text-white ${voice === 'listening' ? 'border-[#00B7FF] bg-[#00B7FF]/30' : 'border-[#8B5CFF]/60 bg-[#8B5CFF]/20'}`}>
          🎙 {voice === 'listening' ? 'LISTENING…' : 'SUMMON STAR'}
        </button>
        <input value={command} onChange={(e) => setCommand(e.target.value)}
          placeholder="“show me Research” · “what is Security doing” · “show Judah”"
          aria-label="Living World command"
          className="h-[44px] min-w-0 flex-1 rounded-lg border border-white/20 bg-[#101010] px-2 font-mono text-[10px] text-white outline-none placeholder:text-[#B8B8B8]/70" />
        <button type="submit" aria-label="Run Living World command"
          className="flex min-h-[44px] shrink-0 items-center rounded-lg bg-[#8B5CFF] px-2.5 font-mono text-[10px] font-bold text-[#050505]">GO</button>
      </form>
      {voice === 'unavailable' && (
        <p className="mt-1 font-mono text-[10px] text-[#FFB020]">VOICE NOT_CONNECTED in this browser — type the summon instead. Nothing pretends to listen.</p>
      )}
      {mode !== 'minimal' && (
        <div className="mt-2 space-y-2">
          <div aria-label="Living workspaces" className="grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2">
            {spaces.map((s) => (
              <div key={s.id} className="rounded-lg border border-white/12 bg-[#101010] p-1.5">
                <p className="font-mono text-[10px] font-bold text-[#00B7FF]">{s.label.toUpperCase()}</p>
                <p className="font-mono text-[10px] leading-snug text-white">{s.state}</p>
              </div>
            ))}
          </div>
          <div aria-label="STAR orchestrator visible work">
            <p className="font-mono text-[10px] font-bold text-[#8B5CFF]">STAR ORCHESTRATOR — VISIBLE WORK</p>
            {work.length === 0
              ? <p className="font-mono text-[10px] text-[#B8B8B8]">No summon yet this session. Work appears here when STAR routes it — never faked activity.</p>
              : work.map((s, i) => (
                <p key={i} className="font-mono text-[10px] leading-snug text-white">
                  [{s.state}] {s.label} <span className="text-[#B8B8B8]">— {s.assignee}</span>
                </p>
              ))}
            {lastHeard && <p className="font-mono text-[10px] text-[#B8B8B8]">LAST SUMMON: “{lastHeard}”</p>}
          </div>
          <ThemedWorkspaces
            showTarget={showTarget}
            collaboratorCount={new Set(work.map((s) => s.assignee).filter((a) => a !== 'STAR')).size}
            onOpenTab={props.onOpenTab}
          />
          <LivingWorld2Panel confirmedActiveAlert={props.confirmedActiveAlert === true} />
          {mode === 'activity' && props.activityLog.length > 0 && (
            <div aria-label="Recent recorded activity">
              {props.activityLog.slice(0, 3).map((l, i) => (
                <p key={i} className="truncate font-mono text-[10px] text-[#B8B8B8]">{l}</p>
              ))}
            </div>
          )}
          {mode === 'immersive' && (
            <div aria-label="Cinematic reality rules" className="rounded-lg border border-[#00B7FF]/30 p-1.5">
              <p className="font-mono text-[10px] font-bold text-[#00B7FF]">🎬 CINEMATIC — REALITY RULES</p>
              {REALITY_RULES.map((r) => <p key={r} className="font-mono text-[10px] leading-snug text-[#d7f3ff]">· {r}</p>)}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
