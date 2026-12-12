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
    `${bot.name} — Angel, separate registry, never a Tribe member. Dark shiny metal, glowing visor/core.`,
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
interface ParticipantWin { id: string; x: number; y: number; w: number; minimized: boolean; expanded: boolean; dock: Dock; closed: boolean }
const PARTICIPANTS: BotRef[] = [BOTS[0], ...BOTS.slice(1, 4)];
function participantColor(bot: BotRef): string {
  if (bot.kind === 'STAR') return '#8B5CFF';
  return TRIBE_LOOKS.find((t) => t.principalId === bot.id)?.robeTrim ?? '#00B7FF';
}
const ParticipantWindows: React.FC = () => {
  const [wins, setWins] = React.useState<ParticipantWin[]>(() =>
    PARTICIPANTS.map((b, i) => ({ id: b.id, x: 12 + i * 24, y: 8 + i * 34, w: 280, minimized: false, expanded: true, dock: 'none' as Dock, closed: false })));
  const dragRef = React.useRef<{ id: string; dx: number; dy: number; mode: 'move' | 'resize' } | null>(null);
  const patch = (id: string, p: Partial<ParticipantWin>) => setWins((ws) => ws.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const onPointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current; if (!d) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    if (d.mode === 'move') patch(d.id, { x: Math.max(0, e.clientX - rect.left - d.dx), y: Math.max(0, e.clientY - rect.top - d.dy), dock: 'none' });
    else patch(d.id, { w: Math.min(520, Math.max(200, e.clientX - rect.left - d.dx)) });
  };
  return (
    <div className="relative mx-3 mb-3 h-[300px] shrink-0 overflow-hidden rounded-2xl border border-white/12 bg-[#050505]/55"
      aria-label="Multi-bot participant windows" onPointerMove={onPointerMove} onPointerUp={() => { dragRef.current = null; }}>
      <span className="absolute left-2 top-2 z-10 font-mono text-[9px] font-bold text-[#B8B8B8]">
        PARTICIPANT WINDOWS · DRAG HEADER · RESIZE CORNER · DOCK / MINIMIZE / CLOSE
      </span>
      <span className="absolute right-2 top-2 z-10 flex gap-1">
        {PARTICIPANTS.filter((b) => wins.find((w) => w.id === b.id)?.closed).map((b) => (
          <button key={b.id} type="button" onClick={() => patch(b.id, { closed: false, minimized: false })}
            aria-label={`Reopen ${b.name} window`} className="min-h-[36px] rounded-md border border-white/25 px-2 font-mono text-[9px] text-white">+ {b.name}</button>
        ))}
      </span>
      {PARTICIPANTS.map((bot) => {
        const w = wins.find((v) => v.id === bot.id)!;
        if (w.closed) return null;
        const color = participantColor(bot);
        const dockStyle: React.CSSProperties = w.dock === 'left' ? { left: 0, top: 28, bottom: 0, width: w.w }
          : w.dock === 'right' ? { right: 0, top: 28, bottom: 0, width: w.w }
          : w.dock === 'bottom' ? { left: 0, right: 0, bottom: 0, width: 'auto' }
          : { left: w.x, top: w.y + 24, width: w.w };
        return (
          <section key={bot.id} aria-label={`${bot.name} participant window`} data-dock={w.dock}
            className="absolute z-20 overflow-hidden rounded-2xl rounded-bl-sm border bg-[#0b0b12]/96 shadow-2xl"
            style={{ ...dockStyle, borderColor: color, boxShadow: `0 0 22px ${color}55` }}>
            <header className="flex min-h-[40px] cursor-grab touch-none items-center gap-1 px-2 active:cursor-grabbing"
              style={{ background: `${color}33` }}
              onPointerDown={(e) => { const r = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect(); dragRef.current = { id: bot.id, dx: e.clientX - r.left, dy: e.clientY - r.top, mode: 'move' }; }}>
              <span aria-hidden style={{ color }}>●</span>
              <span className="font-mono text-[10px] font-bold text-white">{bot.name}</span>
              <span className="ml-auto flex gap-0.5" onPointerDown={(e) => e.stopPropagation()}>
                <button type="button" aria-label={`${w.expanded ? 'Collapse' : 'Expand'} ${bot.name} bubble`} onClick={() => patch(bot.id, { expanded: !w.expanded })} className="flex h-8 w-8 items-center justify-center rounded border border-white/20 font-mono text-[10px] text-white">{w.expanded ? '▾' : '▸'}</button>
                <button type="button" aria-label={`Minimize ${bot.name} window`} aria-pressed={w.minimized} onClick={() => patch(bot.id, { minimized: !w.minimized })} className="flex h-8 w-8 items-center justify-center rounded border border-white/20 font-mono text-[10px] text-white">—</button>
                {(['left', 'right', 'bottom'] as Dock[]).map((d) => (
                  <button key={d} type="button" aria-label={`Dock ${bot.name} ${d}`} aria-pressed={w.dock === d}
                    onClick={() => patch(bot.id, { dock: w.dock === d ? 'none' : d, minimized: false })}
                    className="flex h-8 items-center rounded border border-white/20 px-1 font-mono text-[8px] text-white">{d[0].toUpperCase()}</button>
                ))}
                <button type="button" aria-label={`Close ${bot.name} window`} onClick={() => patch(bot.id, { closed: true })} className="flex h-8 w-8 items-center justify-center rounded border border-white/20 font-mono text-[10px] text-white">✕</button>
              </span>
            </header>
            {!w.minimized && w.expanded && (
              <div className="max-h-[150px] overflow-y-auto p-2.5">
                {linesFor(bot).slice(0, 2).map((l, i) => <p key={i} className="mb-1 font-mono text-[10px] leading-relaxed text-white">{l}</p>)}
              </div>
            )}
            {!w.minimized && (
              <span role="button" aria-label={`Resize ${bot.name} window`} tabIndex={0}
                className="absolute bottom-0 right-0 flex h-7 w-7 cursor-nwse-resize touch-none items-end justify-end p-0.5 font-mono text-[10px] text-[#B8B8B8]"
                onPointerDown={(e) => { e.stopPropagation(); const r = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect(); dragRef.current = { id: bot.id, dx: r.left - (e.currentTarget.offsetParent as HTMLElement).getBoundingClientRect().left, dy: 0, mode: 'resize' }; }}
                onKeyDown={(e) => { if (e.key === 'ArrowRight') patch(bot.id, { w: Math.min(520, w.w + 24) }); if (e.key === 'ArrowLeft') patch(bot.id, { w: Math.max(200, w.w - 24) }); }}>
                ⤡
              </span>
            )}
          </section>
        );
      })}
    </div>
  );
};

export const BotTalkFullScreen: React.FC<{ onClose: () => void }> = ({ onClose }) => {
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
      role="dialog" aria-label={`Talk full screen with ${bot.name}; prior screen faded behind`}>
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
        <div className="shrink-0">{figure}</div>
        <div className="w-full max-w-xl rounded-2xl border border-[#00B7FF]/40 bg-[#0b0b12]/92 p-4 shadow-[0_0_50px_rgba(0,183,255,.2)]">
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
