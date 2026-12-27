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
import {
  ensureNinePmAlert, loadAlerts, loadQueue, loadRecords, markAlertsRead, ninePmSummary, toggleLit,
  type CompletedRecord, type LivingAlert, type QueueItem,
} from '../living-world-alerts';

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
  const [size, setSize] = React.useState<'normal' | 'large' | 'full'>('normal');
  const [tab, setTab] = React.useState<'world' | 'alerts' | 'queue-records'>('world');
  const [alerts, setAlerts] = React.useState<LivingAlert[]>(loadAlerts);
  const [queue, setQueue] = React.useState<QueueItem[]>(loadQueue);
  const [records, setRecords] = React.useState<CompletedRecord[]>(loadRecords);
  const panelRef = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    ensureNinePmAlert(); // 9pm producer: writes tonight's list once
    const refresh = () => { ensureNinePmAlert(); setAlerts(loadAlerts()); setQueue(loadQueue()); setRecords(loadRecords()); };
    window.addEventListener('mti6-living-alerts', refresh);
    const id = window.setInterval(refresh, 30000);
    return () => { window.removeEventListener('mti6-living-alerts', refresh); window.clearInterval(id); };
  }, []);
  const lit = toggleLit(alerts, props.confirmedActiveAlert === true);
  const unread = alerts.filter((a) => !a.read).length;
  const nine = ninePmSummary(records, queue);
  const openPanel = (next: typeof tab) => {
    setTab(next); setCollapsed(false);
    if (next === 'alerts') { markAlertsRead(); setAlerts(loadAlerts()); }
  };
  const goFullscreen = () => {
    setSize('full');
    try { void panelRef.current?.requestFullscreen?.(); } catch { /* CSS full still applies */ }
  };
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
      <button ref={pillRef} type="button" onClick={() => openPanel(lit ? 'alerts' : 'world')}
        aria-expanded={false} aria-controls="mti6-living-world-panel"
        aria-label={lit ? `Open Living World — ${unread} unread alert${unread === 1 ? '' : 's'}` : 'Open Living World'}
        className="absolute left-0 z-[46] flex min-h-[120px] w-[44px] flex-col items-center justify-center gap-1 rounded-r-2xl border border-l-0 font-mono text-[11px] font-black text-white backdrop-blur"
        style={{ top: '38%', writingMode: 'vertical-rl',
          borderColor: lit ? '#FFD479' : 'rgba(139,92,255,.6)',
          background: lit ? 'rgba(122,74,18,.94)' : 'rgba(5,5,5,.9)',
          boxShadow: lit ? '0 0 30px #FFD479, 0 0 12px #FFB020' : '0 0 18px rgba(139,92,255,.35)' }}>
        🌍 LIVING WORLD {lit ? `🔔 ${unread || '!'}` : '▸'}
      </button>
    );
  }
  return (
    <section ref={panelRef} id="mti6-living-world-panel" aria-label="Living World layer"
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); setCollapsed(true); } }}
      style={size === 'full'
        ? { inset: 0 }
        : { bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
      className={`absolute left-[calc(0.5rem+env(safe-area-inset-left))] z-[46] overflow-y-auto border bg-[#050505]/94 p-2.5 backdrop-blur ${
        size === 'full'
          ? 'left-0 max-h-[100dvh] w-full rounded-none border-[#FFD479]/60'
          : size === 'large'
            ? 'max-h-[88dvh] w-[min(720px,94vw)] rounded-2xl border-[#8B5CFF]/45 shadow-[0_0_26px_rgba(139,92,255,.3)]'
            : 'max-h-[72dvh] w-[min(420px,88vw)] md:w-[min(520px,60vw)] rounded-2xl border-[#8B5CFF]/45 shadow-[0_0_26px_rgba(139,92,255,.3)]'}`}>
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
      <div className="mt-1.5 flex flex-wrap gap-1" role="group" aria-label="Living World sections and size">
        {([['world', '🌍 WORLD'], ['alerts', `🔔 ALERTS${unread ? ` (${unread})` : ''}`],
           ['queue-records', `⏳📒 QUEUE + RECORDS (${queue.length}+${records.length})`]] as const).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => openPanel(id)}
            className={`min-h-[44px] rounded-md border px-2 font-mono text-[11px] font-black ${tab === id ? 'border-[#FFD479] bg-[#FFD479]/25 text-white' : 'border-white/20 text-[#B8B8B8]'}`}>
            {label}
          </button>
        ))}
        <span className="ml-auto flex gap-1">
          <button type="button" aria-label="Normal size" onClick={() => setSize('normal')}
            className="min-h-[44px] rounded-md border border-white/20 px-2 font-mono text-[11px] font-bold text-white">▭</button>
          <button type="button" aria-label="Zoom bigger" onClick={() => setSize('large')}
            className="min-h-[44px] rounded-md border border-white/20 px-2 font-mono text-[11px] font-bold text-white">⛶ BIGGER</button>
          <button type="button" aria-label="Full screen" onClick={goFullscreen}
            className="min-h-[44px] rounded-md border border-[#FFD479]/60 px-2 font-mono text-[11px] font-bold text-white">FULL</button>
        </span>
      </div>
      {tab === 'alerts' && (
        <div aria-label="Alerts" className="mt-2 space-y-1.5">
          {nine.due && (
            <div className="rounded-lg border border-[#FFD479]/60 bg-[#FFD479]/10 p-2">
              <p className="font-mono text-[11px] font-black text-[#FFD479]">🕘 9PM PROFIT / LOSS + PLAN</p>
              {nine.lines.map((l) => <p key={l} className="font-mono text-[11px] leading-snug text-white">{l}</p>)}
              {nine.plan.map((l) => <p key={l} className="font-mono text-[11px] leading-snug text-[#d7f3ff]">→ {l}</p>)}
            </div>
          )}
          {alerts.length === 0
            ? <p className="font-mono text-[11px] text-[#B8B8B8]">No alerts recorded. Big profits, 9pm list, and bot results light the edge toggle when they land — never invented.</p>
            : alerts.slice(0, 20).map((a) => (
              <p key={a.id} className="font-mono text-[11px] leading-snug text-white">
                {a.kind === 'BIG_PROFIT' ? '💰' : a.kind === 'NINE_PM' ? '🕘' : a.kind === 'BOT_RESULT' ? '🤖' : '🔔'}{' '}
                <b>{a.title}</b> — {a.detail}
                <span className="text-[#B8B8B8]"> · {new Date(a.at).toLocaleString()}</span>
              </p>
            ))}
        </div>
      )}
      {tab === 'queue-records' && (
        <div aria-label="Queue and records" className="mt-2 space-y-1.5">
          <p className="font-mono text-[11px] font-black text-[#FFD479]">⏳ QUEUE — waiting/loading ({queue.length})</p>
          {queue.length === 0
            ? <p className="font-mono text-[11px] text-[#B8B8B8]">Queue empty — nothing loading, downloading, or waiting. Work appears here when it is really queued.</p>
            : queue.map((q) => (
              <p key={q.id} className="font-mono text-[11px] leading-snug text-white">
                [{q.state}] <b>{q.label}</b> — {q.detail}
                <span className="text-[#B8B8B8]"> · since {new Date(q.at).toLocaleTimeString()}</span>
              </p>
            ))}
        </div>
      )}
      {tab === 'queue-records' && (
        <div aria-label="Records" className="mt-2 space-y-1.5">
          <p className="font-mono text-[11px] font-black text-[#FFD479]">📒 RECORDS — completed ({records.length})</p>
          {records.length === 0
            ? <p className="font-mono text-[11px] text-[#B8B8B8]">NO_DATA — no completed records yet on this device.</p>
            : records.slice(0, 30).map((r) => (
              <p key={r.id} className="font-mono text-[11px] leading-snug text-white">
                ✅ <b>{r.label}</b> — {r.detail}
                {r.amount !== null ? ` · recorded ${r.amount >= 0 ? '+' : ''}${r.amount}` : ''}
                <span className="text-[#B8B8B8]"> · {new Date(r.at).toLocaleString()}</span>
              </p>
            ))}
        </div>
      )}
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
