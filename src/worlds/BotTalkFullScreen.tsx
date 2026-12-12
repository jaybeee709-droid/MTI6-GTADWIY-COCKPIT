/* Talk to STAR / any bot — full screen (Daniel 2026-12-12).
 * Prior screen stays behind, faded + blurred. Bot selector:
 * STAR (he/him, Daniel portrait) + 12 canonical Tribe + 4
 * approved Angels. Lines are recorded state only (assignment,
 * job card, capability honesty); talking animation only while
 * real speech synthesis speaks. Chat itself is the floating
 * STAR orb bottom-right — this stage presents, never executes. */
import React from 'react';
import { TRIBE_PRINCIPALS } from '../worlds-data';
import { ANGEL_LOOKS } from '../bot-embodiment';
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
    <div className="absolute inset-0 z-50 flex flex-col bg-[#050505]/72 backdrop-blur-md"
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
    </div>
  );
};
