/* Talk to STAR / any bot — full screen (Daniel 2026-12-12).
 * Prior screen stays behind, faded + blurred. Bot selector:
 * STAR (he/him, Daniel portrait) + 12 canonical Tribe + 4
 * approved Angels. Lines are recorded state only (assignment,
 * job card, capability honesty); talking animation only while
 * real speech synthesis speaks. Chat itself is the floating
 * STAR orb bottom-right — this stage presents, never executes. */
import React from 'react';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { ANGEL_LOOKS, TRIBE_LOOKS } from '../bot-embodiment';
import { PRINCIPAL_JOBS } from '../principal-jobs';
import { AngelFigure, StarFigure, TribeFigure, speakLines } from './BotEmbodiment';
import {
  CONVERSATION_LAYOUTS, ENTRY_EXIT_STYLES, PARTICIPATION_LEVELS, canSpeak, entryExitMs,
  layoutSeats, loadConversationalPrefs, nextLevel, priorityLabel, responseQueue,
  saveConversationalPrefs, snapDock,
  type ConversationalPrefs, type ParticipationLevel,
} from '../conversational-v3';

type BotRef = { kind: 'STAR' | 'TRIBE' | 'ANGEL'; id: string; name: string };
const BOTS: BotRef[] = [
  { kind: 'STAR', id: 'star', name: 'STAR' },
  ...TRIBE_PRINCIPALS.map((p) => ({ kind: 'TRIBE' as const, id: p.id, name: p.displayName })),
  ...ANGEL_LOOKS.map((a) => ({ kind: 'ANGEL' as const, id: a.id, name: a.name })),
];

function linesFor(bot: BotRef): string[] {
  if (bot.kind === 'STAR') return [
    'STAR — supervisor, he/him, face is Daniel portrait. I command the floor: chat, routing, narration from real state.',
    'Ask me in the floating chat bottom-right. Bots prepare to PREPARED; you approve and sign. Execution DISABLED.',
    'Visuals Phase 1 illustration; photoreal digital-human Phase 2 PLANNED / NOT_CONNECTED.',
  ];
  if (bot.kind === 'ANGEL') return [
    `${bot.name} — Angel, separate registry, never a Tribe member. Sleek humanoid robot, dark glass face shield, glowing eyes and center chest core, golden crown with jewels.`,
    'Alert work only: red only when confirmed and active. No alert is invented for this stage.',
    'Execution DISABLED — Angels guard, they never trade or move funds.',
  ];
  const job = PRINCIPAL_JOBS.find((j) => j.principalId === bot.id);
  return [
    `${bot.name} — canonical Tribe principal. Identity permanent; role/task are owner assignments only.`,
    job ? `Job card: ${job.job}` : 'No job card recorded.',
    job?.apis.length ? `Scout APIs (names only): ${job.apis.join(', ')}.` : 'APIs via gateway while page open.',
    'Practice/research/prepare only. Execution DISABLED — Daniel approves and signs.',
  ];
}


/* Multi-bot participant windows (Daniel spec 2026-12-12):
 * STAR + canonical Tribe participants speak in simultaneous
 * bubbles — expand/collapse, drag, minimize, resize, dock
 * left/right/bottom, close + reopen. Colour = Tribe robe
 * (presentation only). Lines are recorded state; role labels
 * like Risk/Yield are assignments, never bot identities. */
type Dock = 'none' | 'left' | 'right' | 'bottom';
interface ParticipantWin { id: string; x: number; y: number; w: number; minimized: boolean; expanded: boolean; dock: Dock; closed: boolean; joinedAt: number; leaving: boolean }
const ROSTER: BotRef[] = BOTS.filter((b) => b.kind !== 'ANGEL');
function participantColor(bot: BotRef): string {
  if (bot.kind === 'STAR') return '#8B5CFF';
  return TRIBE_LOOKS.find((t) => t.principalId === bot.id)?.robeTrim ?? '#00B7FF';
}
const ParticipantWindows: React.FC = () => {
  const [prefs, setPrefs] = React.useState<ConversationalPrefs>(loadConversationalPrefs);
  const [settingsOpen, setSettingsOpen] = React.useState<boolean>(
    () => typeof window === 'undefined' || window.innerWidth >= 768);
  const [joined, setJoined] = React.useState<string[]>(() => ROSTER.slice(0, 4).map((b) => b.id));
  const stageRef = React.useRef<HTMLDivElement>(null);
  const [wins, setWins] = React.useState<ParticipantWin[]>(() =>
    ROSTER.map((b, i) => ({ id: b.id, x: 12 + i * 24, y: 8 + i * 34, w: 280, minimized: false, expanded: true, dock: 'none' as Dock, closed: false, joinedAt: i, leaving: false })));
  const dragRef = React.useRef<{ id: string; dx: number; dy: number; mode: 'move' | 'resize' } | null>(null);
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const updatePrefs = (next: ConversationalPrefs) => { setPrefs(next); saveConversationalPrefs(next); };
  const patch = (id: string, p: Partial<ParticipantWin>) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const levelOf = (bot: BotRef): ParticipationLevel => prefs.levels[bot.name] ?? (bot.kind === 'STAR' ? 'lead' : 'active');
  const participants = ROSTER.filter((b) => joined.includes(b.id));
  const queue = responseQueue(participants.map((b, i) => ({
    name: b.name, level: levelOf(b), rank: i,
    joinedAt: wins.find((w) => w.id === b.id)?.joinedAt ?? i, urgentAlert: false,
  })));

  const applyLayout = (layout: ConversationalPrefs['layout'], ids: string[] = joined) => {
    const stageW = stageRef.current?.clientWidth ?? 900;
    const seats = layoutSeats(layout, ids.length, stageW);
    setWins((ws) => ws.map((w) => {
      const i = ids.indexOf(w.id);
      return i >= 0 && w.dock === 'none' ? { ...w, x: seats[i].x, y: seats[i].y, w: seats[i].w } : w;
    }));
  };
  React.useEffect(() => { applyLayout(prefs.layout); /* initial seats */ }, []); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    const onResize = () => applyLayout(prefs.layout);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  });

  const join = (bot: BotRef) => {
    const ids = [...joined, bot.id];
    setJoined(ids);
    patch(bot.id, { closed: false, minimized: false, leaving: false, joinedAt: Date.now(), dock: prefs.dock.defaultDock });
    window.setTimeout(() => applyLayout(prefs.layout, ids), 30);
  };
  const leave = (bot: BotRef) => {
    const ms = entryExitMs(prefs.entryExit, reducedMotion);
    if (ms === 0) { setJoined((j) => j.filter((id) => id !== bot.id)); return; }
    patch(bot.id, { leaving: true });
    window.setTimeout(() => { setJoined((j) => j.filter((id) => id !== bot.id)); patch(bot.id, { leaving: false }); }, ms);
  };
  const cycleLevel = (bot: BotRef) => {
    const next = nextLevel(levelOf(bot));
    const levels = { ...prefs.levels };
    if (next === 'lead') for (const k of Object.keys(levels)) if (levels[k] === 'lead') levels[k] = 'active';
    levels[bot.name] = next;
    updatePrefs({ ...prefs, levels });
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current; if (!d) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const win = wins.find((v) => v.id === d.id);
    const winW = Math.min(win?.w ?? 280, Math.max(120, rect.width - 16));
    if (d.mode === 'move') patch(d.id, {
      x: Math.min(Math.max(0, e.clientX - rect.left - d.dx), Math.max(0, rect.width - winW)),
      y: Math.min(Math.max(0, e.clientY - rect.top - d.dy), Math.max(0, rect.height - 64)),
      dock: 'none',
    });
    else patch(d.id, { w: Math.min(520, Math.max(160, Math.min(e.clientX - rect.left - d.dx, rect.width - 16))) });
  };
  const onPointerUp = () => {
    const d = dragRef.current; dragRef.current = null;
    if (!d || d.mode !== 'move') return;
    const stageW = stageRef.current?.clientWidth ?? 900;
    const w = wins.find((v) => v.id === d.id);
    if (w) { const dock = snapDock(w.x, stageW, w.w, prefs.dock); if (dock !== 'none') patch(d.id, { dock }); }
  };
  const animMs = entryExitMs(prefs.entryExit, reducedMotion);
  const selCls = 'min-h-[44px] rounded-md border border-white/20 bg-[#101010] px-1.5 font-mono text-[10px] font-bold text-white';
  return (
    <div className="mx-3 mb-3 shrink-0">
      <style>{`@keyframes mti6-conv-fade{from{opacity:0}to{opacity:1}}@keyframes mti6-conv-slide{from{opacity:0;transform:translateX(-36px)}to{opacity:1;transform:none}}@keyframes mti6-conv-rise{from{opacity:0;transform:translateY(36px)}to{opacity:1;transform:none}}`}</style>
      <button type="button" aria-expanded={settingsOpen}
        aria-label={`${settingsOpen ? 'Collapse' : 'Expand'} conversational settings and roster`}
        onClick={() => setSettingsOpen((o) => !o)}
        className="mb-1.5 flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#8B5CFF]/40 bg-[#050505]/85 px-3 font-mono text-[10px] font-bold text-white sm:w-auto sm:min-w-[280px]">
        CONVERSATIONAL v3 SETTINGS + ROSTER <span aria-hidden>{settingsOpen ? '▾' : '▸'}</span>
      </button>
      {settingsOpen && (<>
      <div aria-label="Conversational v3 settings" className="mb-1.5 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#8B5CFF]/40 bg-[#050505]/85 p-1.5">
        <span className="font-mono text-[10px] font-bold text-white">CONVERSATIONAL v3</span>
        <label className="font-mono text-[10px] text-[#B8B8B8]">LAYOUT
          <select aria-label="Conversation layout" className={selCls} value={prefs.layout}
            onChange={(e) => { const layout = e.target.value as ConversationalPrefs['layout']; updatePrefs({ ...prefs, layout }); applyLayout(layout); }}>
            {CONVERSATION_LAYOUTS.map((l) => <option key={l.id} value={l.id} title={l.note}>{l.label}</option>)}
          </select></label>
        <label className="font-mono text-[10px] text-[#B8B8B8]">ENTRY/EXIT
          <select aria-label="Entry exit style" className={selCls} value={prefs.entryExit}
            onChange={(e) => updatePrefs({ ...prefs, entryExit: e.target.value as ConversationalPrefs['entryExit'] })}>
            {ENTRY_EXIT_STYLES.map((l) => <option key={l.id} value={l.id} title={l.note}>{l.label}</option>)}
          </select></label>
        <label className="font-mono text-[10px] text-[#B8B8B8]">DEFAULT DOCK
          <select aria-label="Default dock" className={selCls} value={prefs.dock.defaultDock}
            onChange={(e) => updatePrefs({ ...prefs, dock: { ...prefs.dock, defaultDock: e.target.value as Dock } })}>
            {(['none', 'left', 'right', 'bottom'] as Dock[]).map((d) => <option key={d} value={d}>{d.toUpperCase()}</option>)}
          </select></label>
        <label className="flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] text-white">
          <input type="checkbox" className="h-5 w-5 shrink-0" checked={prefs.dock.snapToEdge}
            onChange={(e) => updatePrefs({ ...prefs, dock: { ...prefs.dock, snapToEdge: e.target.checked } })} /> SNAP TO EDGE</label>
        <label className="flex min-h-[44px] items-center gap-1.5 font-mono text-[10px] text-white">
          <input type="checkbox" className="h-5 w-5 shrink-0" checked={prefs.dock.autoDockOnMinimize}
            onChange={(e) => updatePrefs({ ...prefs, dock: { ...prefs.dock, autoDockOnMinimize: e.target.checked } })} /> AUTO-DOCK ON MINIMIZE</label>
        <span className="font-mono text-[10px] text-[#00B7FF]" aria-label="Response priority queue">
          RESPONSE ORDER: {queue.length ? queue.map((q) => q.name).join(' → ') : 'NOBODY CAN SPEAK — unmute a participant'}
        </span>
      </div>
      <div aria-label="Participant roster join leave" className="mb-1.5 flex flex-wrap gap-1">
        {ROSTER.map((b) => {
          const isIn = joined.includes(b.id);
          return (
            <button key={b.id} type="button" aria-pressed={isIn} aria-label={`${isIn ? 'Remove' : 'Invite'} ${b.name} ${isIn ? 'from' : 'to'} conversation`}
              onClick={() => (isIn ? leave(b) : join(b))}
              className={`min-h-[44px] rounded-md border px-2.5 font-mono text-[10px] font-bold ${isIn ? 'border-[#8B5CFF] bg-[#8B5CFF]/30 text-white' : 'border-white/20 text-[#B8B8B8]'}`}>
              {isIn ? '−' : '+'} {b.name}
            </button>
          );
        })}
      </div>
      </>)}
    <div ref={stageRef} className="relative h-[360px] overflow-hidden rounded-2xl border border-white/12 bg-[#050505]/55 sm:h-[320px]"
      aria-label="Multi-bot participant windows" onPointerMove={onPointerMove} onPointerUp={onPointerUp}>
      <span className="absolute left-2 top-2 z-10 font-mono text-[10px] font-bold text-[#B8B8B8]">
        PARTICIPANT WINDOWS · {prefs.layout.toUpperCase()} · DRAG OR ARROW KEYS · RESIZE · DOCK / MINIMIZE / LEAVE
      </span>
      {participants.map((bot) => {
        const w = wins.find((v) => v.id === bot.id)!;
        const color = participantColor(bot);
        const level = levelOf(bot);
        const dockW = `min(${prefs.dock.dockWidth}px, calc(100% - 16px))`;
        const dockStyle: React.CSSProperties = w.dock === 'left' ? { left: 0, top: 28, bottom: 0, width: dockW, maxWidth: 'calc(100% - 16px)' }
          : w.dock === 'right' ? { right: 0, top: 28, bottom: 0, width: dockW, maxWidth: 'calc(100% - 16px)' }
          : w.dock === 'bottom' ? { left: 0, right: 0, bottom: 0, width: 'auto', maxHeight: '70%' }
          : { left: w.x, top: w.y + 24, width: w.w, maxWidth: 'calc(100% - 16px)' };
        return (
          <section key={bot.id} aria-label={`${bot.name} participant window`} data-dock={w.dock} data-level={level}
            className="absolute z-20 overflow-hidden rounded-2xl rounded-bl-sm border bg-[#0b0b12]/96 shadow-2xl"
            style={{ ...dockStyle, borderColor: color, boxShadow: `0 0 22px ${color}55`,
              opacity: w.leaving ? 0 : level === 'muted' ? 0.55 : 1,
              transition: animMs ? `opacity ${animMs}ms ease` : undefined,
              animation: animMs && !w.leaving ? `mti6-conv-${prefs.entryExit} ${animMs}ms ease` : undefined }}>
            <header tabIndex={0} aria-label={`${bot.name} window header. Arrow keys move this window.`}
              className="flex min-h-[44px] cursor-grab touch-none flex-wrap items-center gap-1 px-2 py-1 active:cursor-grabbing"
              style={{ background: `${color}33` }}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 24 : 8;
                if (e.key === 'ArrowLeft') { e.preventDefault(); patch(bot.id, { x: Math.max(0, w.x - step), dock: 'none' }); }
                if (e.key === 'ArrowRight') { e.preventDefault(); patch(bot.id, { x: w.x + step, dock: 'none' }); }
                if (e.key === 'ArrowUp') { e.preventDefault(); patch(bot.id, { y: Math.max(0, w.y - step), dock: 'none' }); }
                if (e.key === 'ArrowDown') { e.preventDefault(); patch(bot.id, { y: w.y + step, dock: 'none' }); }
              }}
              onPointerDown={(e) => { const r = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect(); dragRef.current = { id: bot.id, dx: e.clientX - r.left, dy: e.clientY - r.top, mode: 'move' }; }}>
              <span aria-hidden style={{ color }}>●</span>
              <span className="font-mono text-[10px] font-bold text-white">{bot.name}</span>
              <span className="font-mono text-[10px] font-bold text-[#00B7FF]">{priorityLabel({ name: bot.name, level, rank: 0, joinedAt: w.joinedAt, urgentAlert: false }, queue)}</span>
              <span className="ml-auto flex flex-wrap gap-1" onPointerDown={(e) => e.stopPropagation()}>
                <button type="button" aria-label={`Participation level ${bot.name} ${level}, tap to change`}
                  title={PARTICIPATION_LEVELS.find((l) => l.id === level)?.note}
                  onClick={() => cycleLevel(bot)}
                  className="flex min-h-[44px] items-center rounded border border-[#8B5CFF]/60 px-2 font-mono text-[10px] font-bold text-white">{level.toUpperCase()}</button>
                <button type="button" aria-label={`${w.expanded ? 'Collapse' : 'Expand'} ${bot.name} bubble`} aria-expanded={w.expanded} onClick={() => patch(bot.id, { expanded: !w.expanded })} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/20 font-mono text-[10px] text-white">{w.expanded ? '▾' : '▸'}</button>
                <button type="button" aria-label={`Minimize ${bot.name} window`} aria-pressed={w.minimized}
                  onClick={() => patch(bot.id, { minimized: !w.minimized, dock: !w.minimized && prefs.dock.autoDockOnMinimize ? 'bottom' : w.dock })}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/20 font-mono text-[10px] text-white">—</button>
                {(['left', 'right', 'bottom'] as Dock[]).map((d) => (
                  <button key={d} type="button" aria-label={`Dock ${bot.name} ${d}`} aria-pressed={w.dock === d}
                    onClick={() => patch(bot.id, { dock: w.dock === d ? 'none' : d, minimized: false })}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/20 px-1 font-mono text-[10px] text-white">{d[0].toUpperCase()}</button>
                ))}
                <button type="button" aria-label={`${bot.name} leave conversation`} onClick={() => leave(bot)} className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/20 font-mono text-[10px] text-white">✕</button>
              </span>
            </header>
            {!w.minimized && w.expanded && (
              <div className="max-h-[150px] overflow-y-auto p-2.5">
                {canSpeak(level)
                  ? linesFor(bot).slice(0, 2).map((l, i) => <p key={i} className="mb-1 font-mono text-[10px] leading-relaxed text-white">{l}</p>)
                  : <p className="font-mono text-[10px] text-[#B8B8B8]">{level.toUpperCase()} — present, listening. Does not speak until Daniel raises the level.</p>}
              </div>
            )}
            {!w.minimized && (
              <span role="button" aria-label={`Resize ${bot.name} window with left and right arrow keys`} tabIndex={0}
                className="absolute bottom-0 right-0 flex h-11 w-11 cursor-nwse-resize touch-none items-end justify-end p-1 font-mono text-[10px] text-[#B8B8B8]"
                onPointerDown={(e) => { e.stopPropagation(); const r = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect(); dragRef.current = { id: bot.id, dx: r.left - (e.currentTarget.offsetParent as HTMLElement).getBoundingClientRect().left, dy: 0, mode: 'resize' }; }}
                onKeyDown={(e) => { const stageW = stageRef.current?.clientWidth ?? 900; if (e.key === 'ArrowRight') patch(bot.id, { w: Math.min(520, stageW - 16, w.w + 24) }); if (e.key === 'ArrowLeft') patch(bot.id, { w: Math.max(160, w.w - 24) }); }}>
                ⤡
              </span>
            )}
          </section>
        );
      })}
    </div>
    </div>
  );
};

export const BotTalkFullScreen: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  const [bot, setBot] = React.useState<BotRef>(BOTS[0]);
  const [speaking, setSpeaking] = React.useState(false);
  const lines = linesFor(bot);
  const figure = bot.kind === 'STAR'
    ? <StarFigure size={300} expression={speaking ? 'talking' : 'idle'} speaking={speaking} />
    : bot.kind === 'ANGEL'
      ? <AngelFigure angelId={bot.id} size={280} speaking={speaking} active={speaking} />
      : <TribeFigure principalId={bot.id} size={300} expression={speaking ? 'talking' : 'idle'} speaking={speaking} />;
  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#050505]/60 backdrop-blur-md"
      role="dialog" aria-modal="true" aria-label={`Talk full screen with ${bot.name}; prior screen faded behind. Press Escape to close.`}>
      <div className="flex flex-wrap items-center gap-2 px-3 py-2">
        <span className="font-mono text-[11px] font-bold tracking-widest text-white">
          TALK — {bot.name} · FULL SCREEN
        </span>
        <span className="font-mono text-[10px] text-[#B8B8B8]">
          {speaking ? 'SPEAKING NOW (real voice)' : 'NOT SPEAKING'} · PRIOR SCREEN FADED BEHIND · EXECUTION DISABLED
        </span>
        <span className="ml-auto flex gap-2">
          <button type="button" disabled={speaking}
            onClick={() => { if (!speakLines(lines, setSpeaking)) setSpeaking(false); }}
            className="flex min-h-[44px] items-center rounded-lg border border-[#8B5CFF]/60 bg-[#050505]/85 px-3 font-mono text-[10px] text-white disabled:opacity-50">
            ▶ {bot.name} SPEAK ALOUD
          </button>
          <button type="button" onClick={onClose} aria-label="Close talk full screen"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/30 bg-[#050505]/85 font-mono text-white">
            ✕
          </button>
        </span>
      </div>
      <div className="flex gap-1.5 overflow-x-auto px-3 pb-2" role="group" aria-label="Choose bot to talk to">
        {BOTS.map((b) => (
          <button key={b.id} type="button" aria-pressed={bot.id === b.id}
            onClick={() => setBot(b)}
            className={`min-h-[44px] shrink-0 rounded-lg border px-2.5 font-mono text-[10px] font-bold ${bot.id === b.id ? 'border-[#8B5CFF] bg-[#8B5CFF]/25 text-white' : 'border-white/20 bg-[#050505]/80 text-[#B8B8B8]'}`}>
            {b.name}
          </button>
        ))}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 overflow-y-auto px-4 pb-24 sm:flex-row sm:items-end"
        style={{ backgroundImage: 'radial-gradient(720px 420px at 50% 35%, rgba(139,92,255,.28), transparent 65%)' }}>
        <div className="w-[min(72vw,300px)] shrink-0 sm:w-auto [&>div]:!h-auto [&>div]:!w-full [&_svg]:!h-auto [&_svg]:!w-full sm:[&>div]:!w-[300px]">{figure}</div>
        <div className="w-full max-w-xl md:max-w-3xl rounded-2xl border border-[#00B7FF]/40 bg-[#0b0b12]/92 p-4 shadow-[0_0_50px_rgba(0,183,255,.2)]">
          {lines.map((l, i) => (
            <p key={i} className="mb-1.5 font-mono text-[12px] leading-relaxed text-white">{l}</p>
          ))}
          <p className="mt-3 border-t border-white/10 pt-2 font-mono text-[10px] text-[#B8B8B8]">
            CHAT WITH STAR IN THE FLOATING ORB BOTTOM-RIGHT. THIS STAGE PRESENTS RECORDED STATE —
            ILLUSTRATION, NOT PHOTOREAL; TALKING ONLY DURING REAL SPEECH.
          </p>
        </div>
      </div>
      <ParticipantWindows />
    </div>
  );
};
